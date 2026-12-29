// Prova schema e permessi su un Postgres in memoria: npm run test:db
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'

const db = new PGlite()
const dir = new URL('../deploy/pi5/db/', import.meta.url)
const ruoli = readFileSync(new URL('00-ruoli.sh', dir), 'utf8').split("<<'SQL'\n")[1].split('\nSQL')[0]
await db.exec(ruoli.replaceAll(":'pw'", "'test'"))
await db.exec(readFileSync(new URL('10-schema.sql', dir), 'utf8'))

const admin = '11111111-1111-1111-1111-111111111111'
const estraneo = '22222222-2222-2222-2222-222222222222'
await db.query('insert into private.admins values ($1)', [admin])
const { rows: [prod] } = await db.query("insert into products (name, price) values ('Compost', 5.50) returning id")

async function come(ruolo, sql, params = [], sub) {
  await db.exec('begin')
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: ruolo, sub })])
    await db.exec(`set local role ${ruolo}`)
    const r = await db.query(sql, params)
    await db.exec('commit')
    return r
  } catch (e) { await db.exec('rollback'); throw e }
}
const nega = (...a) => assert.rejects(come(...a), /permission denied|row-level security|Non autorizzato/)
let n = 0
const prova = async (nome, fn) => { await fn(); n++; console.log('ok -', nome) }

await prova('il pubblico legge prodotti e lavori', async () => {
  assert.equal((await come('anon', 'select * from products')).rows.length, 1)
  await come('anon', 'select * from projects')
})
await prova('il pubblico non legge dati personali', async () => {
  for (const t of ['calls', 'contact_messages', 'orders', 'withdrawals', 'private.admins']) await nega('anon', `select * from ${t}`)
})
await prova('il pubblico non scrive nelle tabelle', async () => {
  await nega('anon', "insert into products (name, price) values ('x', 1)")
  await nega('anon', 'update products set price = 0')
  await nega('anon', "insert into contact_messages (name, email, message) values ('a','a@b.it','x')")
})
await prova('messaggi: invio valido, rifiuto dei non validi', async () => {
  await come('anon', "select invia_messaggio('Anna','anna@esempio.it','Ciao')")
  await assert.rejects(come('anon', "select invia_messaggio('Anna','non-email','Ciao')"), /non validi/)
  await assert.rejects(come('anon', "select invia_messaggio(null,'a@b.it','Ciao')"), /non validi/)
})
const giorno = new Date(Date.now() + 7 * 864e5)
while ([0, 6].includes(giorno.getUTCDay())) giorno.setUTCDate(giorno.getUTCDate() + 1)
const data = giorno.toISOString().slice(0, 10)
const prenota = (d, f) => come('anon', "select prenota_chiamata('Anna','Rossi','333123456',$1,$2,'anna@esempio.it')", [d, f])
await prova('chiamate: una sola prenotazione per fascia', async () => {
  await prenota(data, '09:00 - 10:00')
  await assert.rejects(prenota(data, '09:00 - 10:00'), /unique|duplicate/)
  assert.equal((await come('anon', 'select * from fasce_occupate($1)', [data])).rows.length, 1)
})
await prova('chiamate: rifiuta passato, fascia inventata e campi nulli', async () => {
  await assert.rejects(prenota(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }), '16:00 - 17:00'), /non valida/)
  await assert.rejects(prenota('2020-01-07', '09:00 - 10:00'), /non valida/)
  await assert.rejects(prenota(data, '03:00 - 04:00'), /non valida/)
  await assert.rejects(prenota(data, null), /non valida/)
})
const cliente = { name: 'Anna', surname: 'Rossi', phone: '333123456', email: 'anna@esempio.it' }
const ordina = (ruolo, items) => come(ruolo, 'select crea_ordine($1,$2,$3) o', [cliente, items, '1'])
await prova('ordini: prezzo dal database, non dal browser', async () => {
  const { rows: [{ o }] } = await ordina('sito_server', [{ product_id: prod.id, quantity: 3, price: 0.01 }])
  assert.equal(Number(o.total), 16.5); assert.equal(o.number, 1001)
})
await prova('ordini: rifiuta quantità e prodotti non validi', async () => {
  await assert.rejects(ordina('sito_server', [{ product_id: prod.id, quantity: -1 }]), /non sono disponibili/)
  await assert.rejects(ordina('sito_server', [{ product_id: estraneo, quantity: 1 }]), /non sono disponibili/)
  await assert.rejects(ordina('sito_server', []), /non validi/)
})
await prova('ordini e recessi non richiamabili dal browser', async () => {
  await nega('anon', "select crea_ordine('{}','[]','1')")
  await nega('anon', "select registra_recesso('a','a@b.it','1')")
  await nega('sito_server', 'select * from orders')
})
await prova('recesso: collegato all\'ordine solo con la stessa email', async () => {
  const recedi = (e) => come('sito_server', 'select registra_recesso($1,$2,$3) r', ['Anna Rossi', e, 'n. 1001'])
  await recedi('ANNA@esempio.it'); await recedi('altro@esempio.it')
  const { rows } = await db.query('select order_id from withdrawals order by created_at')
  assert.ok(rows[0].order_id); assert.equal(rows[1].order_id, null)
})
await prova('un utente registrato ma non admin non vede né modifica nulla', async () => {
  for (const t of ['calls', 'contact_messages', 'orders', 'withdrawals'])
    assert.equal((await come('authenticated', `select * from ${t}`, [], estraneo)).rows.length, 0)
  await nega('authenticated', "insert into products (name, price) values ('x', 1)", [], estraneo)
  await nega('authenticated', "select privacy_esporta('anna@esempio.it')", [], estraneo)
  assert.equal((await come('authenticated', 'select sono_admin() s', [], estraneo)).rows[0].s, false)
})
await prova('l\'admin gestisce i dati, ma non riscrive gli ordini', async () => {
  assert.equal((await come('authenticated', 'select * from orders', [], admin)).rows.length, 1)
  await come('authenticated', "insert into products (name, price) values ('Vaso', 9)", [], admin)
  await come('authenticated', "update orders set status = 'completed'", [], admin)
  assert.ok((await db.query('select completed_at from orders')).rows[0].completed_at)
  await nega('authenticated', 'update orders set total = 0', [], admin)
})
await prova('esportazione e cancellazione privacy', async () => {
  const { rows: [{ d }] } = await come('authenticated', "select privacy_esporta('anna@esempio.it') d", [], admin)
  assert.equal(d.ordini.length, 1); assert.equal(d.messaggi.length, 1); assert.equal(d.chiamate.length, 1)
  const { rows: [{ c }] } = await come('authenticated', "select privacy_cancella('anna@esempio.it') c", [], admin)
  assert.deepEqual(c, { messaggi: 1, chiamate: 1 })
  assert.equal((await db.query('select * from orders')).rows.length, 1)
})
await prova('conservazione: elimina solo i dati scaduti', async () => {
  await db.exec("insert into contact_messages (name,email,message,created_at) values ('v','v@v.it','v',now()-interval '13 months'),('n','n@n.it','n',now())")
  await nega('authenticated', 'select private.pulizia_dati()', [], admin)
  await db.exec('select private.pulizia_dati()')
  assert.deepEqual((await db.query('select name from contact_messages')).rows, [{ name: 'n' }])
})
await prova('limite anti-abuso sui messaggi', async () => {
  await assert.rejects(async () => { for (let i = 0; i < 25; i++) await come('anon', "select invia_messaggio('A','a@b.it','x')") }, /Troppe richieste/)
})
console.log(`${n} prove superate`)
