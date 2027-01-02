import json, os, sys, tempfile, unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).parent))
import radar as r

AHORA = datetime(2027, 1, 10, tzinfo=timezone.utc)
CFG = r.leer("config.json", {})


def video(i, titulo="Le pedí a la IA esto", v=100000, canal="UCa", dur="PT40S", idioma="es-419", likes=5000):
    return {"id": i, "snippet": {"title": titulo, "description": "", "defaultAudioLanguage": idioma, "channelId": canal, "channelTitle": canal,
                                 "publishedAt": "2027-01-08T00:00:00Z"}, "statistics": {"viewCount": str(v), "likeCount": str(likes)},
            "contentDetails": {"duration": dur}}


def propio(t, v, dias, molde="pregunta", **k):
    return {"titulo": t, "link": t, "vistas": v, "publicado": (AHORA - timedelta(days=dias)).isoformat(), "molde": molde, **k}


class Radar(unittest.TestCase):
    def test_filtro(self):
        self.assertTrue(r.sirve(video("a")))
        self.assertFalse(r.sirve(video("a", idioma="en")))
        self.assertFalse(r.sirve(video("a", titulo="Receta de la torta que hacía mi abuela")))
        self.assertFalse(r.sirve(video("a", dur="PT10M")))
        self.assertEqual(r.segundos("PT1H2M3S"), 3723)

    def test_buscar_mide_contra_el_canal(self):
        base = {f"n{i}": video(f"n{i}", v=1000) for i in range(6)}
        todos = {"rompe": video("rompe"), "flojo": video("flojo", v=30000, canal="UCb"), **base}
        grandes = {f"g{i}": video(f"g{i}", v=20000, canal="UCb") for i in range(6)}
        todos.update(grandes)

        def yt(m, **p):
            if m == "search":
                return [{"id": {"videoId": x}} for x in ("rompe", "flojo")]
            if m == "playlistItems":
                return [{"contentDetails": {"videoId": x}} for x in (["rompe", *base] if p["playlistId"] == "UUa" else grandes)]
            return [todos[x] for x in p["id"].split(",")]
        with mock.patch.object(r, "yt", yt):
            s = r.buscar(CFG, AHORA)
        self.assertEqual([(x["id"], x["veces"]) for x in s], [("rompe", 100)])

    def test_evaluar_corrige_con_lo_nuestro(self):
        af = [{"cuenta": c, "veces": 100, "molde": m} for c in "ab" for m in ("pregunta", "foto")]
        pr = [propio(f"n{i}", 100, 5, "humor") for i in range(5)] + [propio("bien", 1000, 5, "foto"), propio("mal", 20, 5, "pregunta"),
              propio("recien", 5, .2, "foto"), propio("pago", 90000, 5, "pregunta", pauta=True)]
        ev = r.evaluar(af, pr, CFG, AHORA)
        self.assertEqual(ev["normal_propio"], 100)
        t = {x["molde"]: x for x in ev["tabla"]}
        self.assertGreater(t["foto"]["puntaje"], t["pregunta"]["puntaje"])
        self.assertEqual(t["foto"]["propios"], 1)
        self.assertEqual([p["titulo"] for p in ev["rompieron"]], ["bien"])
        h, m = r.repartir(ev, AHORA)
        self.assertEqual(h, {"bien": 5})
        self.assertEqual(sum(h.values()) + sum(m.values()), 21)

    def test_sin_datos_no_se_rompe(self):
        ev = r.evaluar([], [], CFG, AHORA)
        self.assertEqual(r.repartir(ev, AHORA), ({}, {}))
        r.informe([], ev, CFG, AHORA, ["x"])

    def test_gemini_molde_raro_y_segundo_modelo(self):
        ok = {"candidates": [{"content": {"parts": [{"text": json.dumps({"molde": "inventado"})}]}}]}
        with mock.patch.dict(os.environ, GEMINI_API_KEY="x"), mock.patch.object(r, "pedir", side_effect=[RuntimeError("404"), ok]):
            self.assertEqual(r.desarmar("l", CFG)["molde"], "otro")

    def test_corrida_entera_guarda_y_borra_lo_viejo(self):
        analisis = {"molde": "foto", "gancho_dicho": "g", "pregunta_abierta": "p", "segundo_de_la_respuesta": 30, "angulos": ["1", "2"]}
        hoy = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        nuevo = {"id": "n", "red": "youtube", "link": "l", "cuenta": "c", "titulo": "t", "vistas": 9, "veces": 9, "visto": hoy}
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            (d / "config.json").write_text(json.dumps(CFG))
            (d / "afuera.json").write_text(json.dumps([{**nuevo, "id": "v", "visto": "2026-01-01"}, {**nuevo, "id": "ig", "red": "instagram", "molde": "foto", "visto": "2026-01-01"}]))
            with mock.patch.object(r, "AQUI", d), mock.patch.object(r, "buscar", return_value=[nuevo]), mock.patch.object(r, "desarmar", return_value=analisis), \
                    mock.patch.dict(os.environ, {"YOUTUBE_API_KEY": "a", "GEMINI_API_KEY": "b", "COMPOSIO_API_KEY": ""}):
                r.main()
            g = {a["id"]: a for a in json.loads((d / "afuera.json").read_text())}
            self.assertEqual(set(g), {"n", "ig"})
            self.assertEqual(g["n"]["molde"], "foto")
            self.assertIn("segundo 30", (d / "informe.md").read_text())


if __name__ == "__main__":
    unittest.main()
