export function scaricaTesto(nome: string, testo: string, tipo = "text/plain") {
  const url = URL.createObjectURL(new Blob([testo], { type: `${tipo};charset=utf-8` }))
  const a = document.createElement("a")
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
