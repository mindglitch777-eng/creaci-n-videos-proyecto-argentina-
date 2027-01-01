"""Manda a Buffer los TikTok de cola.json: quedan programados allá y salen solos, en público.

Corre en GitHub Actions, sin Claude, cuando cambia publicador/orden.json:
  {"accion": "probar"}                  revisa la clave y el canal, no carga nada
  {"accion": "cargar", "ids": ["i02"]}  programa esos videos (sin "ids", todos los que entren)
  {"accion": "estado"}                  anota si ya salieron y con qué enlace

Lo que entra a Buffer queda anotado como "id/tiktok" en estado.json, así el publicador
no lo manda también a la bandeja de TikTok.
"""
import json, os, sys, time, urllib.error, urllib.request
from datetime import datetime, timedelta, timezone

from publicar import AQUI, AR, COLA, ESTADO, guardar, leer

API, SUBIR = "https://api.buffer.com", "https://uploads.buffer.com/uploads/url"
CANAL = {"en.accin.ia", "en acción ia"}  # nunca otro: el usuario tiene más cuentas
TOPE = 10  # programados a la vez en el plan gratis


def pedir(url, cuerpo):
    r = urllib.request.Request(url, json.dumps(cuerpo).encode(), {
        "Authorization": "Bearer " + os.environ["BUFFER_API_KEY"].strip(), "Content-Type": "application/json",
        "User-Agent": "publicador/1.0"})
    try:
        with urllib.request.urlopen(r, timeout=120) as x:
            return json.load(x)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Buffer respondió {e.code}: {e.read().decode('utf-8', 'replace')[:300]}")


def gql(q, **v):
    r = pedir(API, {"query": q, "variables": v})
    if r.get("errors"):
        raise RuntimeError("Buffer: " + "; ".join(e["message"] for e in r["errors"])[:400])
    return r["data"]


def elegir(canales):
    """El único TikTok de este proyecto; si no está, o hay dudas, no se sigue."""
    bien = [c for c in canales if c["service"] == "tiktok"
            and {(c.get(k) or "").lower().lstrip("@") for k in ("name", "displayName")} & CANAL]
    if len(bien) != 1:
        raise RuntimeError(f"No encontré el TikTok @en.accin.ia en este Buffer. Redes: {[(c['service'], c['name']) for c in canales]}")
    if bien[0].get("isDisconnected"):
        raise RuntimeError("El TikTok está desconectado en Buffer.")
    return bien[0]


def canal():
    todos = []
    for o in gql("{account{organizations{id}}}")["account"]["organizations"]:
        # el id va como texto entre comillas: así no hay que saber el tipo de la variable
        for c in gql("{channels(input:{organizationId:%s}){id name displayName service isDisconnected isQueuePaused}}" % json.dumps(o["id"]))["channels"]:
            todos.append({**c, "org": o["id"]})
    return elegir(todos)


def hora(p):
    return datetime.strptime(f"{p['fecha']} {p['hora']}", "%Y-%m-%d %H:%M").replace(tzinfo=AR)


def faltan(cola, estado, ahora, ids=None):
    """Lo aprobado para TikTok, todavía a futuro y sin mandar, en orden de salida."""
    return sorted((p for p in cola if p.get("ok") is True and "tiktok" in p["redes"] and (not ids or p["id"] in ids)
                   and f"{p['id']}/tiktok" not in estado and hora(p) > ahora + timedelta(minutes=5)), key=hora)


def subir(p, org):
    a = pedir(SUBIR, {"url": p["video"], "metadata": {"filename": p["video"].split("/")[-1], "organizationId": org}})
    espera = 5
    while a["status"] == "processing" and espera <= 60:
        time.sleep(espera)
        espera *= 2
        n = gql("{assets(input:{organizationId:%s,ids:[%s]}){edges{node{id status}}}}" % (json.dumps(org), json.dumps(a["id"])))
        a = (n["assets"]["edges"] or [{"node": a}])[0]["node"]
    if a["status"] != "ready":
        raise RuntimeError(f"Buffer no terminó de recibir el video ({a['status']}).")
    return a["id"]


def programar(p, c, asset):
    r = gql("""mutation($i:CreatePostInput!){createPost(input:$i){__typename
      ...on PostActionSuccess{post{id dueAt}} ...on MutationError{message}}}""", i={
        "channelId": c["id"], "text": p["texto"], "schedulingType": "automatic", "mode": "customScheduled",
        "dueAt": hora(p).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z"),
        "assets": [{"video": {"id": asset}}], "metadata": {"tiktok": {"isAiGenerated": True}}})["createPost"]
    if "post" not in r:
        raise RuntimeError(f"{r['__typename']}: {r.get('message')}")
    return r["post"]


def mirar(pid):
    return gql("{post(input:{id:%s}){id status sentAt externalLink error{message}}}" % json.dumps(pid))["post"]


def main():
    if not os.environ.get("BUFFER_API_KEY"):
        print("Todavía no está la clave BUFFER_API_KEY en los secretos del repositorio. No hago nada.")
        return 0
    orden, estado = leer(AQUI / "orden.json", {"accion": "probar"}), leer(ESTADO, {})
    sello = lambda: datetime.now(AR).isoformat(timespec="minutes")
    c = canal()
    print(f"Canal correcto: {c['service']} {c['name']}")
    if orden["accion"] == "probar":
        for t in ("PostInput", "PostPublishingError", "CreatePostInput", "PostInputMetaData", "TikTokPostMetadataInput", "PostStatus"):
            x = gql('{__type(name:"%s"){name fields{name} enumValues{name} inputFields{name type{name kind ofType{name}}}}}' % t)["__type"]
            print(t, x and {k: [(f["name"], (f.get("type") or {}).get("name") or ((f.get("type") or {}).get("ofType") or {}).get("name")) for f in v] for k, v in x.items() if isinstance(v, list)})
        return 0
    enviados = {k: v for k, v in estado.items() if v.get("estado") == "en buffer"}
    fallas = 0
    for k, v in enviados.items():
        s = mirar(v["post"])
        print(k, s)
        if s["status"] in ("sent", "error"):
            estado[k] = {"estado": "publicado" if s["status"] == "sent" else "fallo", "post": v["post"],
                         "enlace": s.get("externalLink"), "detalle": (s.get("error") or {}).get("message"), "cuando": sello()}
            fallas += s["status"] == "error"
    if enviados and orden["accion"] == "estado":
        guardar(estado, "Buffer: anota qué salió")
    if orden["accion"] != "cargar":
        return 1 if fallas else 0
    lugar = TOPE - sum(v.get("estado") == "en buffer" for v in estado.values())
    for p in faltan(leer(COLA, []), estado, datetime.now(AR), orden.get("ids"))[:max(0, lugar)]:
        k = f"{p['id']}/tiktok"
        try:
            asset = subir(p, c["org"])
        except Exception as e:  # todavía no se programó nada: se puede volver a pedir
            print(f"{k}: {e}")
            fallas += 1
            continue
        estado[k] = {"estado": "intentando", "cuando": sello()}
        guardar(estado, f"Buffer: intenta {k}")
        try:
            r = programar(p, c, asset)
            estado[k] = {"estado": "en buffer", "post": r["id"], "sale": r["dueAt"], "cuando": sello()}
        except Exception as e:
            estado[k] = {"estado": "fallo", "detalle": str(e)[:300], "cuando": sello()}
            fallas += 1
        guardar(estado, f"Buffer: {estado[k]['estado']} {k}")
        print(k, estado[k])
    return 1 if fallas else 0


if __name__ == "__main__":
    sys.exit(main())
