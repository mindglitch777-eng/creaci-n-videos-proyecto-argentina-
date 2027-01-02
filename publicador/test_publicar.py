import sys, unittest
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from publicar import AR, decidir

P = {"id": "a", "fecha": "2027-01-02", "hora": "12:00", "redes": ["instagram", "tiktok"], "ok": True}
en = lambda h, m=0: datetime(2027, 1, 2, h, m, tzinfo=AR)


class Decidir(unittest.TestCase):
    def test_sin_ok_no_sale(self):
        for ok in (False, None, "si"):
            self.assertEqual(decidir([{**P, "ok": ok}], {}, en(12, 5)), ([], []))

    def test_antes_de_hora_no_sale(self):
        self.assertEqual(decidir([P], {}, en(11, 59)), ([], []))

    def test_a_su_hora_sale_en_las_dos(self):
        self.assertEqual([r for _, r in decidir([P], {}, en(12))[0]], ["instagram", "tiktok"])

    def test_nunca_repite(self):
        for e in ("intentando", "publicado", "fallo", "enviado", "vencido"):
            self.assertEqual([r for _, r in decidir([P], {"a/instagram": {"estado": e}}, en(12, 30))[0]], ["tiktok"])

    def test_muy_tarde_se_vence(self):
        toca, vencido = decidir([P], {}, en(15, 1))
        self.assertEqual((toca, len(vencido)), ([], 2))


if __name__ == "__main__":
    unittest.main()
