#!/usr/bin/env python3
"""Genera la voz en off de un video a partir de su guion JSON, usando VoiceStudio.

Salida en public/voz/<id>/:
  tramos/<tramo>.wav   un audio por tramo
  voz.wav              todo unido (lo que suena en el video)
  timeline.json        inicio/fin de cada tramo + tiempo de cada palabra (para subtítulos)

Motores (--motor):
  voicestudio  (por defecto) la app VoiceStudio abierta en esta PC. Usa su API local compatible con
               ElevenLabs (http://127.0.0.1:3900/elevenlabs) y trae el tiempo de cada palabra.
  gemini       Voz de Google Gemini (API gratuita de AI Studio). Necesita GEMINI_API_KEY en el entorno.
               Voz por defecto "Charon" con indicación de acento argentino. Sin tiempos por palabra (se estiman).
  archivos     No genera nada: usa los WAV/MP3 que pongas en public/voz/<id>/tramos/<tramo>.wav
               (exportados a mano de VoiceStudio, una grabación tuya, etc.).
  prueba       Silencio con la duración estimada. Solo para probar el pipeline.

Ejemplos:
  python3 tts/generar_voz.py --listar-voces
  python3 tts/generar_voz.py content/videos/a3-peluqueria-24h.json --voz <voice_id>
  python3 tts/generar_voz.py content/videos/a3-peluqueria-24h.json --voz <voice_id> --solo golpe,cta
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
SR = 24000  # todo se normaliza a 24 kHz mono
PAUSA_MS = 180  # aire entre tramos


def texto_hablado(vo: str) -> str:
    """Lo que se le pasa al TTS: sin comillas ni corchetes de datos a completar."""
    t = vo.replace("“", "").replace("”", "").replace('"', "")
    if "[" in t:
        print(f"  ⚠ el tramo tiene datos sin completar: {re.findall(r'\[[^]]+\]', t)}", file=sys.stderr)
    return re.sub(r"[\[\]]", "", t).strip()


def a_mono_sr(audio: np.ndarray, sr: int) -> np.ndarray:
    audio = np.asarray(audio, dtype=np.float32)
    if audio.ndim > 1:
        audio = audio.mean(axis=0 if audio.shape[0] < audio.shape[-1] else 1)
    if sr != SR:
        n = int(len(audio) * SR / sr)
        audio = np.interp(np.linspace(0, len(audio) - 1, n), np.arange(len(audio)), audio).astype(np.float32)
    return audio


def recortar_silencio(audio: np.ndarray, umbral=0.01, margen_ms=60) -> np.ndarray:
    idx = np.where(np.abs(audio) > umbral)[0]
    if len(idx) == 0:
        return audio
    m = int(SR * margen_ms / 1000)
    return audio[max(0, idx[0] - m): idx[-1] + m]


def guardar_wav(ruta: Path, audio: np.ndarray) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def leer_wav(ruta: Path) -> np.ndarray:
    import soundfile as sf

    audio, sr = sf.read(str(ruta), dtype="float32")
    return a_mono_sr(audio.T if audio.ndim > 1 else audio, sr)


# ---------- motores ----------

class VoiceStudio:
    """Cliente mínimo de la API local de VoiceStudio (compatible con ElevenLabs). Solo usa la librería estándar."""

    def __init__(self, url: str, voz: str, modelo: str, velocidad: float, semilla: int | None):
        self.base = url.rstrip("/") + "/elevenlabs"
        self.voz, self.modelo, self.velocidad, self.semilla = voz, modelo, velocidad, semilla
        self.key = os.environ.get("OMNIVOICE_API_KEY")

    def _pedir(self, metodo: str, ruta: str, cuerpo: dict | None = None) -> dict:
        req = urllib.request.Request(self.base + ruta, method=metodo, data=json.dumps(cuerpo).encode() if cuerpo else None)
        req.add_header("Content-Type", "application/json")
        if self.key:
            req.add_header("xi-api-key", self.key)
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            raise SystemExit(f"VoiceStudio respondió {e.code}: {e.read().decode(errors='ignore')[:400]}")
        except urllib.error.URLError as e:
            raise SystemExit(f"No encuentro VoiceStudio en {self.base} ({e.reason}). ¿Está la app abierta? Podés cambiar la dirección con --url.")

    def voces(self) -> list[dict]:
        return self._pedir("GET", "/v1/voices").get("voices", [])

    def decir(self, texto: str) -> tuple[np.ndarray, list[dict]]:
        cuerpo = {"text": texto, "model_id": self.modelo, "language_code": "es", "voice_settings": {"speed": self.velocidad}}
        if self.semilla is not None:
            cuerpo["seed"] = self.semilla
        r = self._pedir("POST", f"/v1/text-to-speech/{self.voz}/with-timestamps?output_format=pcm_{SR}", cuerpo)
        pcm = np.frombuffer(base64.b64decode(r["audio_base64"]), dtype="<i2").astype(np.float32) / 32768
        return pcm, palabras_desde_caracteres(r.get("alignment") or r.get("normalized_alignment"))


def palabras_desde_caracteres(al: dict | None) -> list[dict]:
    """Convierte la alineación por caracter de la API en palabras con inicio/fin en ms."""
    if not al:
        return []
    out, actual = [], None
    for ch, ini, fin in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if actual:
                out.append(actual)
            actual = None
            continue
        if actual is None:
            actual = {"text": ch, "startMs": round(ini * 1000), "endMs": round(fin * 1000)}
        else:
            actual["text"] += ch
            actual["endMs"] = round(fin * 1000)
    if actual:
        out.append(actual)
    return out


class Gemini:
    """Gemini TTS por la API de AI Studio. Devuelve WAV 24 kHz mono."""

    URL = "https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent"

    def __init__(self, voz: str, modelo: str, estilo: str, voces: dict[str, str] | None = None):
        self.voces = voces or {}
        # varias claves separadas por coma: si una llega a su cupo diario, pasa a la siguiente
        self.claves = [k.strip() for k in os.environ.get("GEMINI_API_KEY", "").split(",") if k.strip()]
        self.key = self.claves[0] if self.claves else None
        if not self.key:
            raise SystemExit("Falta GEMINI_API_KEY (creala gratis en https://aistudio.google.com/apikey).")
        self.voz, self.modelo, self.estilo = voz, modelo, estilo

    def partes(self, texto: str) -> list[dict]:
        if not self.voces:
            return [{"text": f"{self.estilo} {texto}".strip()}]
        lineas = [l.split(":", 1) for l in texto.splitlines() if ":" in l]  # diálogo: una parte por línea, con su personaje
        return [{"text": (self.estilo + " " if i == 0 else "") + t.strip(), "speechMetadata": {"speaker": n.strip()}} for i, (n, t) in enumerate(lineas)]

    def decir(self, texto: str) -> np.ndarray:
        import io
        import time

        if self.voces:  # diálogo: cada línea "Nombre: texto" sale con la voz de ese personaje
            speech = {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [{"speaker": n, "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for n, v in self.voces.items()]}}
        else:
            speech = {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": self.voz}}}
        cuerpo = {
            "contents": [{"parts": self.partes(texto)}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": speech},
        }
        for intento in range(12):
            req = urllib.request.Request(self.URL.format(m=self.modelo), data=json.dumps(cuerpo).encode(), method="POST")
            req.add_header("Content-Type", "application/json")
            req.add_header("x-goog-api-key", self.key)
            try:
                with urllib.request.urlopen(req, timeout=300) as r:
                    d = json.loads(r.read())
                break
            except urllib.error.HTTPError as e:
                if e.code == 429 and len(self.claves) > 1:
                    self.claves.pop(0)
                    self.key = self.claves[0]
                    print("  … cupo agotado en esa clave, paso a la siguiente", file=sys.stderr)
                    continue
                if e.code in (429, 500, 503) and intento < 5:
                    espera = 15 * (intento + 1)
                    print(f"  … Gemini respondió {e.code}, reintento en {espera} s", file=sys.stderr)
                    time.sleep(espera)
                    continue
                raise SystemExit(f"Gemini respondió {e.code}: {e.read().decode(errors='ignore')[:400]}")
        datos = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        if datos[:4] == b"RIFF":
            with wave.open(io.BytesIO(datos)) as w:
                sr = w.getframerate()
                pcm = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")
        else:  # PCM crudo 24 kHz
            sr, pcm = 24000, np.frombuffer(datos, dtype="<i2")
        return a_mono_sr(pcm.astype(np.float32) / 32768, sr)


class Archivos:
    def __init__(self, carpeta: Path):
        self.carpeta = carpeta

    def decir_tramo(self, tramo_id: str) -> np.ndarray:
        for ext in ("wav", "flac", "mp3"):
            p = self.carpeta / f"{tramo_id}.{ext}"
            if p.exists():
                return leer_wav(p)
        raise SystemExit(f"Falta el audio del tramo '{tramo_id}' en {self.carpeta}")


class Prueba:
    def decir(self, texto: str) -> np.ndarray:
        segundos = max(0.6, len(texto.split()) / 2.7)  # ~2,7 palabras/seg, ritmo de video corto
        audio = np.zeros(int(SR * segundos), dtype=np.float32)
        audio[:: SR // 4] = 0.2  # clics para no ser silencio absoluto
        return audio


def cortar_por_silencios(audio: np.ndarray, largos: list[int]) -> list[np.ndarray]:
    """Corta una locución completa en N tramos: estima dónde cae cada corte según el largo del texto
    y lo ajusta al silencio más cercano."""
    ventana = int(SR * 0.02)
    energia = np.array([np.abs(audio[i:i + ventana]).mean() for i in range(0, len(audio), ventana)])
    silencio = energia < max(0.004, np.percentile(energia, 20) * 1.5)
    # tramos de silencio (inicio, fin) en ventanas, de al menos 120 ms
    huecos, i = [], 0
    while i < len(silencio):
        if silencio[i]:
            j = i
            while j < len(silencio) and silencio[j]:
                j += 1
            if j - i >= 6:
                huecos.append((i, j))
            i = j
        else:
            i += 1
    total = sum(largos)
    cortes, acum, usados = [], 0, set()
    for n in largos[:-1]:
        acum += n
        objetivo = len(energia) * acum / total
        candidatos = [(abs((a + b) / 2 - objetivo) - (b - a) * 0.5, k) for k, (a, b) in enumerate(huecos) if k not in usados]
        if not candidatos:
            cortes.append(int(objetivo))
            continue
        _, k = min(candidatos)
        usados.add(k)
        a, b = huecos[k]
        cortes.append((a + b) // 2)
    cortes = sorted(cortes)
    bordes = [0] + [c * ventana for c in cortes] + [len(audio)]
    return [audio[bordes[i]:bordes[i + 1]] for i in range(len(largos))]


# ---------- palabras aproximadas (motores sin tiempos) ----------

def palabras_aproximadas(tramos: list[dict], textos: dict[str, str]) -> list[dict]:
    """Reparte las palabras del guion dentro de cada tramo, ponderando por largo de palabra."""
    out = []
    for t in tramos:
        palabras = textos[t["id"]].split()
        pesos = np.array([len(p) + 2 for p in palabras], dtype=float)
        cortes = np.concatenate([[0], np.cumsum(pesos) / pesos.sum()])
        dur = t["finMs"] - t["inicioMs"]
        for i, p in enumerate(palabras):
            out.append({"text": p, "startMs": round(t["inicioMs"] + cortes[i] * dur), "endMs": round(t["inicioMs"] + cortes[i + 1] * dur)})
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("guion", type=Path, nargs="?")
    ap.add_argument("--motor", choices=["voicestudio", "gemini", "archivos", "prueba"], default=os.environ.get("VOZ_MOTOR", "voicestudio"))
    ap.add_argument("--url", default=os.environ.get("VOICESTUDIO_URL", "http://127.0.0.1:3900"), help="dirección de VoiceStudio")
    ap.add_argument("--voz", default=os.environ.get("VOICESTUDIO_VOZ", "default"), help="voice_id del perfil de voz (ver --listar-voces)")
    ap.add_argument("--modelo", default=os.environ.get("VOICESTUDIO_MODELO", "voxcpm2"), help="motor de VoiceStudio (voxcpm2 = Apache-2.0, uso comercial)")
    ap.add_argument("--estilo", default="[acento argentino rioplatense, serio, seguro, enérgico]", help="Gemini: indicación de cómo leer (entre corchetes no se lee en voz alta)")
    ap.add_argument("--velocidad", type=float, default=1.08, help="1.0 normal; 1.05-1.12 ritmo de video corto")
    ap.add_argument("--semilla", type=int, help="fija la toma para que salga igual cada vez")
    ap.add_argument("--solo", help="regenerar solo estos tramos (ids separados por coma); el resto se reutiliza")
    ap.add_argument("--una-llamada", action="store_true", help="Gemini: genera todo el guion en 1 sola llamada y lo corta por silencios (ahorra cupo diario gratis)")
    ap.add_argument("--voces", help='Gemini, diálogo: "Marta=Kore,Claudio=Charon". En el guion cada línea va "Marta: texto"')
    ap.add_argument("--listar-voces", action="store_true", help="muestra las voces de VoiceStudio y sale")
    args = ap.parse_args()

    vs = VoiceStudio(args.url, args.voz, args.modelo, args.velocidad, args.semilla)
    if args.listar_voces:
        for v in vs.voces():
            print(f"{v.get('voice_id'):<40} {v.get('name', '')}  {v.get('category', '')}")
        return
    if not args.guion:
        ap.error("falta el guion (ej: content/videos/a3-peluqueria-24h.json)")

    data = json.loads(args.guion.read_text(encoding="utf-8"))
    vid = data["id"]
    salida = RAIZ / "public" / "voz" / vid
    carpeta_tramos = salida / "tramos"
    solo = set(args.solo.split(",")) if args.solo else None
    cache_palabras = salida / "palabras_tramos.json"
    palabras_tramo: dict[str, list[dict]] = json.loads(cache_palabras.read_text(encoding="utf-8")) if cache_palabras.exists() else {}

    archivos = Archivos(carpeta_tramos)
    if args.motor == "gemini":
        voz = args.voz if args.voz != "default" else "Charon"
        modelo = args.modelo if args.modelo != "voxcpm2" else "gemini-3.8-flash-tts"
        voces = dict(x.split("=", 1) for x in args.voces.split(",")) if args.voces else None
        gemini = Gemini(voz, modelo, args.estilo, voces)
        args.voz, args.modelo = voz, modelo
    prueba = Prueba()
    textos: dict[str, str] = {}
    audios: list[np.ndarray] = []
    if args.motor == "gemini" and args.una_llamada:
        for t in data["tramos"]:
            textos[t["id"]] = texto_hablado(t["vo"])
        print(f"  · todo el guion en 1 llamada ({args.modelo})…")
        completo = gemini.decir("\n\n".join(textos[t["id"]] for t in data["tramos"]))
        if gemini.voces:  # para los subtítulos y el reparto no cuentan los nombres de los personajes
            patron = r"(^|\n)\s*(" + "|".join(map(re.escape, gemini.voces)) + r")\s*:\s*"
            textos = {k: re.sub(patron, r"\1", v).replace("\n", " ").strip() for k, v in textos.items()}
        partes_audio = cortar_por_silencios(completo, [len(textos[t["id"]]) for t in data["tramos"]])
        for t, a in zip(data["tramos"], partes_audio):
            a = recortar_silencio(a)
            guardar_wav(carpeta_tramos / f"{t['id']}.wav", a)
            palabras_tramo[t["id"]] = []
            audios.append(a)
    for t in ([] if audios else data["tramos"]):
        texto = texto_hablado(t["vo"])
        textos[t["id"]] = texto
        destino = carpeta_tramos / f"{t['id']}.wav"
        reutilizar = args.motor == "archivos" or (solo is not None and t["id"] not in solo and destino.exists())
        if reutilizar:
            audio = archivos.decir_tramo(t["id"])
            if args.motor == "archivos":
                palabras_tramo.pop(t["id"], None)
        else:
            print(f"  · {t['id']}: {texto[:60]}…")
            if args.motor == "prueba":
                audio, pals = prueba.decir(texto), []
            elif args.motor == "gemini":
                audio, pals = recortar_silencio(gemini.decir(texto)), []
            else:
                audio, pals = vs.decir(texto)
                # recorta silencio inicial y corre las palabras en consecuencia
                idx = np.where(np.abs(audio) > 0.01)[0]
                corte = max(0, int(idx[0]) - int(SR * 0.06)) if len(idx) else 0
                audio = recortar_silencio(audio)
                pals = [{**p, "startMs": max(0, p["startMs"] - round(corte / SR * 1000)), "endMs": max(0, p["endMs"] - round(corte / SR * 1000))} for p in pals]
            guardar_wav(destino, audio)
            palabras_tramo[t["id"]] = pals
        audios.append(audio)

    pausa = np.zeros(int(SR * PAUSA_MS / 1000), dtype=np.float32)
    tramos, partes, cursor, palabras = [], [], 0, []
    for t, a in zip(data["tramos"], audios):
        ini = cursor
        fin = ini + round(len(a) / SR * 1000)
        tramos.append({"id": t["id"], "inicioMs": ini, "finMs": fin})
        propias = palabras_tramo.get(t["id"]) or palabras_aproximadas([tramos[-1]], textos)
        palabras += [{**p, "startMs": p["startMs"] + (ini if palabras_tramo.get(t["id"]) else 0), "endMs": p["endMs"] + (ini if palabras_tramo.get(t["id"]) else 0)} for p in propias]
        partes += [a, pausa]
        cursor = fin + PAUSA_MS
    total = np.concatenate(partes)
    pico = np.abs(total).max() or 1
    total = total * (0.89 / pico)  # normaliza a ~-1 dBFS
    ruta_voz = salida / "voz.wav"
    guardar_wav(ruta_voz, total)
    cache_palabras.write_text(json.dumps(palabras_tramo, ensure_ascii=False), encoding="utf-8")

    timeline = {"audio": f"voz/{vid}/voz.wav", "motor": args.motor, "voz": args.voz, "modelo": args.modelo, "tramos": tramos, "palabras": palabras}
    (salida / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Listo: {ruta_voz.relative_to(RAIZ)} ({cursor / 1000:.1f} s) + timeline.json")


if __name__ == "__main__":
    main()
