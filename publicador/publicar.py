"""Publicador de En Acción IA: sube a su hora lo que está en cola.json con "ok": true.

Corre en GitHub Actions, sin Claude. Uso:
  python publicador/publicar.py --probar   revisa la clave y las cuentas, no publica
  python publicador/publicar.py            publica lo que toca ahora

Para no repetir nunca un video, cada intento se anota y se sube al repo ANTES de publicar.
Si una corrida se corta a la mitad, queda "intentando" y no se reintenta solo.
"""
import json, os, subprocess, sys, tempfile, time, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

AQUI = Path(__file__).parent
COLA, ESTADO = AQUI / "cola.json", AQUI / "estado.json"
AR = timezone(timedelta(hours=-3))
MARGEN = timedelta(hours=3)  # más tarde que esto ya no se publica
CUENTA = {"instagram": "en_accion_ia", "tiktok": "En acción IA"}


def leer(p, vacio):
    return json.loads(p.read_text("utf-8")) if p.exists() else vacio


def decidir(cola, estado, ahora):
    """Devuelve (lo que hay que publicar, lo que se venció). Cada elemento es (post, red)."""
    toca, vencido = [], []
    for post in cola:
        if post.get("ok") is not True:
            continue
        hora = datetime.strptime(f"{post['fecha']} {post['hora']}", "%Y-%m-%d %H:%M").replace(tzinfo=AR)
        for red in post["redes"]:
            if f"{post['id']}/{red}" in estado or ahora < hora:
                continue
            (vencido if ahora - hora > MARGEN else toca).append((post, red))
    return toca, vencido


def guardar(estado, mensaje):
    ESTADO.write_text(json.dumps(estado, ensure_ascii=False, indent=1) + "\n", "utf-8")
    if os.environ.get("GITHUB_ACTIONS") != "true":
        return
    g = lambda *a: subprocess.run(["git", *a], check=True)
    g("add", str(ESTADO))
    g("commit", "-m", mensaje)
    for i in range(4):
        if subprocess.run(["git", "push"]).returncode == 0:
            return
        time.sleep(2 ** i)
        g("pull", "--rebase")
    raise RuntimeError("No pude guardar el estado: no publico para no repetir videos.")


class Redes:
    def __init__(self, tmp):
        from composio import Composio

        self.tmp = tmp
        self.c = Composio(
            api_key=os.environ["COMPOSIO_API_KEY"],
            dangerously_allow_auto_upload_download_files=True,
            file_upload_dirs=[tmp],
        )
        self.ids = {}

    def usar(self, slug, args, red, cuenta=None):
        cuenta = cuenta or self.ids[red]
        r = self.c.tools.execute(slug, args, connected_account_id=cuenta[0], user_id=cuenta[1],
                                 dangerously_skip_version_check=True)
        if not r["successful"]:
            raise RuntimeError(f"{slug}: {r['error']}")
        return r["data"]

    def verificar(self, red):
        """Busca la cuenta por su nombre real, para no publicar nunca en la de otro proyecto."""
        vistas = []
        for a in self.c.connected_accounts.list(toolkit_slugs=[red], statuses=["ACTIVE"]).items:
            cuenta = (a.id, a.user_id)
            if red == "instagram":
                n = self.usar("INSTAGRAM_GET_USER_INFO", {"ig_user_id": "me", "fields": "id,username"}, red, cuenta).get("username")
            else:
                d = self.usar("TIKTOK_GET_USER_STATS", {"fields": ["display_name"]}, red, cuenta)
                n = d["data"]["user"].get("display_name")
            if n == CUENTA[red]:
                self.ids[red] = cuenta
                return
            vistas.append(n)
        raise RuntimeError(f"No encontré la cuenta {CUENTA[red]} de {red}. Conectadas con esta clave: {vistas}")

    def ya_esta(self, p, red):
        """True si en el perfil ya hay un video con el mismo comienzo de texto (por si se subió a mano)."""
        if red == "instagram":
            d = self.usar("INSTAGRAM_GET_IG_USER_MEDIA", {"ig_user_id": "me", "limit": 50, "fields": "id,caption"}, red)
            textos = [m.get("caption") for m in d["data"]]
        else:
            d = self.usar("TIKTOK_LIST_VIDEOS", {"max_count": 20}, red)
            textos = [m.get("video_description") or m.get("title") for m in d["data"]["videos"]]
        inicio = lambda t: " ".join((t or "").lower().split())[:60]
        return inicio(p["texto"]) in map(inicio, textos)

    def instagram(self, p):
        c = self.usar("INSTAGRAM_POST_IG_USER_MEDIA", {
            "ig_user_id": "me", "media_type": "REELS", "video_url": p["video"], "cover_url": p["portada"],
            "caption": p["texto"], "share_to_feed": True}, "instagram")
        m = self.usar("INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH", {
            "ig_user_id": "me", "creation_id": c["id"], "max_wait_seconds": 300, "poll_interval_seconds": 10}, "instagram")
        nota = {"estado": "publicado", "media": m["id"]}
        if p.get("comentario"):
            try:  # el video ya salió: si falla el comentario, se anota y no se repite nada
                self.usar("INSTAGRAM_POST_IG_MEDIA_COMMENTS", {"ig_media_id": m["id"], "message": p["comentario"]}, "instagram")
            except Exception as e:
                nota["comentario"] = f"falló: {e}"[:200]
        return nota

    def tiktok(self, p):
        f = str(Path(self.tmp) / f"{p['id']}.mp4")
        urllib.request.urlretrieve(p["video"], f)
        # TikTok no deja publicar en público desde una app sin auditar (403, 31/12): va a la bandeja
        # y el usuario lo publica desde la notificación, pegando el texto.
        d = self.usar("TIKTOK_UPLOAD_VIDEO", {"file_to_upload": f, "publish": False}, "tiktok")
        pid = d.get("publish_id") or d.get("data", {}).get("publish_id")
        for i in range(12):
            time.sleep(10)
            s = self.usar("TIKTOK_FETCH_PUBLISH_STATUS", {"publish_id": pid}, "tiktok")
            s = s.get("data", s)
            if s.get("status") in ("SEND_TO_USER_INBOX", "PUBLISH_COMPLETE"):
                return {"estado": "en la bandeja", "media": pid}
            if s.get("status") == "FAILED":
                raise RuntimeError(f"TikTok lo rechazó: {s.get('fail_reason')}")
        return {"estado": "enviado", "media": pid}


def main():
    if not os.environ.get("COMPOSIO_API_KEY"):
        print("Falta la clave COMPOSIO_API_KEY en los secretos del repositorio. No hago nada.")
        return 1 if "--probar" in sys.argv else 0
    with tempfile.TemporaryDirectory() as tmp:
        if "--probar" in sys.argv:
            r = Redes(tmp)
            for red in CUENTA:
                r.verificar(red)
                print(f"{red}: cuenta {CUENTA[red]} encontrada. No publiqué nada.")
            return 0
        estado = leer(ESTADO, {})
        toca, vencido = decidir(leer(COLA, []), estado, datetime.now(AR))
        sello = lambda: datetime.now(AR).isoformat(timespec="minutes")
        for p, red in vencido:
            estado[f"{p['id']}/{red}"] = {"estado": "vencido", "cuando": sello()}
        if vencido:
            guardar(estado, "Publicador: anota videos que pasaron su hora")
        if not toca:
            print("Nada para publicar ahora.")
            return 0
        r, fallas = Redes(tmp), 0
        for p, red in toca:
            clave = f"{p['id']}/{red}"
            try:
                if red not in r.ids:
                    r.verificar(red)
                repetido = r.ya_esta(p, red)
            except Exception as e:  # todavía no se intentó: la próxima corrida vuelve a probar
                print(f"{clave}: {e}")
                fallas += 1
                continue
            if repetido:
                estado[clave] = {"estado": "ya estaba", "cuando": sello()}
                guardar(estado, f"Publicador: {clave} ya estaba en el perfil")
                continue
            estado[clave] = {"estado": "intentando", "cuando": sello()}
            guardar(estado, f"Publicador: intenta {clave}")
            try:
                nota = getattr(r, red)(p)
            except Exception as e:
                nota, fallas = {"estado": "fallo", "detalle": str(e)[:300]}, fallas + 1
            estado[clave] = {**nota, "cuando": sello()}
            guardar(estado, f"Publicador: {nota['estado']} {clave}")
            print(clave, nota["estado"], nota.get("detalle", ""))
        return 1 if fallas else 0


if __name__ == "__main__":
    sys.exit(main())
