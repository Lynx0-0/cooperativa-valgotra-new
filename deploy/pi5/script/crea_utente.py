"""Usato da crea-admin.sh: legge segreto, email e password da stdin e stampa l'id del nuovo utente."""
import base64, hashlib, hmac, json, sys, time, urllib.error, urllib.request

segreto, email, password = sys.stdin.buffer.read().decode().split("\n", 2)
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
testo = ".".join(b64(json.dumps(x).encode()) for x in (
    {"alg": "HS256", "typ": "JWT"}, {"role": "service_role", "exp": int(time.time()) + 60}))
jwt = testo + "." + b64(hmac.new(segreto.encode(), testo.encode(), hashlib.sha256).digest())
richiesta = urllib.request.Request(
    "http://127.0.0.1:9999/admin/users",
    data=json.dumps({"email": email, "password": password, "email_confirm": True}).encode(),
    headers={"Authorization": f"Bearer {jwt}", "Content-Type": "application/json"})
try:
    with urllib.request.urlopen(richiesta, timeout=20) as r:
        print(json.load(r)["id"])
except urllib.error.HTTPError as e:
    sys.exit(f"Errore {e.code}: {e.read().decode(errors='replace')[:300]}")
except OSError as e:
    sys.exit(f"Servizio di login non raggiungibile: {e}")
