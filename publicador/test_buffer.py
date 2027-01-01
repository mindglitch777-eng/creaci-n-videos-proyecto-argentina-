import json, os, sys, unittest
from datetime import datetime
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).parent))
import buffer
from publicar import AR

C = {"id": "1", "service": "tiktok", "name": "en.accin.ia", "displayName": "En acción IA", "org": "o"}
P = {"id": "a", "fecha": "2027-01-02", "hora": "12:00", "redes": ["instagram", "tiktok"], "ok": True, "video": "https://x/a.mp4", "texto": "hola"}
T = datetime(2027, 1, 2, 9, 0, tzinfo=AR)


class Buffer(unittest.TestCase):
    def test_solo_la_cuenta_del_proyecto(self):
        self.assertEqual(buffer.elegir([{**C, "service": "instagram"}, C]), C)
        for malo in ([], [{**C, "name": "en.escala3", "displayName": "En Escala"}], [C, C], [{**C, "isDisconnected": True}]):
            with self.assertRaises(RuntimeError):
                buffer.elegir(malo)

    def test_que_falta(self):
        f = lambda p=P, e={}, t=T, i=None: len(buffer.faltan([p], e, t, i))
        self.assertEqual([f(), f({**P, "ok": False}), f({**P, "redes": ["instagram"]}), f(e={"a/tiktok": {}}), f(t=datetime(2027, 1, 2, 12, tzinfo=AR)), f(i=["b"])], [1, 0, 0, 0, 0, 0])

    def corrida(self, respuesta, estado=None, accion="cargar"):
        est, pedidos = estado or {}, []

        def pedir(url, c):
            pedidos.append((url, c))
            if url == buffer.SUBIR:
                return {"id": "v1", "status": "processing"}
            q = c["query"]
            d = ({"account": {"organizations": [{"id": "o"}]}} if "account" in q else {"channels": [C]} if "channels" in q
                 else {"assets": {"edges": [{"node": {"id": "v1", "status": "ready"}}]}} if "assets(" in q
                 else {"post": {"id": "p1", "status": "sent", "externalLink": "L", "error": None}} if "post(" in q else {"createPost": respuesta})
            return {"data": d}

        class Reloj(datetime):
            now = classmethod(lambda cls, tz=None: T)
        lee = lambda r, v: {"orden.json": {"accion": accion}, "cola.json": [P]}.get(r.name, est)
        with mock.patch.multiple(buffer, pedir=pedir, leer=lee, guardar=lambda *a: None, datetime=Reloj), \
                mock.patch.object(buffer.time, "sleep"), mock.patch.dict(os.environ, BUFFER_API_KEY="x"):
            return buffer.main(), est, pedidos

    def test_programa_una_vez(self):
        r, est, ped = self.corrida({"__typename": "PostActionSuccess", "post": {"id": "p1", "dueAt": "D"}})
        i = ped[-1][1]["variables"]["i"]
        self.assertEqual((r, est["a/tiktok"]["estado"], i["dueAt"], i["text"], i["channelId"]), (0, "en buffer", "2027-01-02T15:00:00.000Z", "hola", "1"))
        self.assertEqual(self.corrida(None, {"a/tiktok": {"estado": "intentando"}})[0], 0)

    def test_falla_y_estado(self):
        r, est, _ = self.corrida({"__typename": "InvalidInputError", "message": "no"})
        self.assertEqual((r, est["a/tiktok"]["estado"]), (1, "fallo"))
        r, est, _ = self.corrida(None, {"a/tiktok": {"estado": "en buffer", "post": "p1"}}, "estado")
        self.assertEqual((r, est["a/tiktok"]["estado"], est["a/tiktok"]["enlace"]), (0, "publicado", "L"))


if __name__ == "__main__":
    unittest.main()
