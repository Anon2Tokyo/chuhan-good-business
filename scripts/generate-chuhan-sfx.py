#!/usr/bin/env python3
"""
Procedural Qin-Han Battlefield & Caravan SFX Synthesizer
Replaces all 27 modern gun/diesel/jet WAVs in `src/sfx/` with cohesive ancient
Chinese war sounds (bow twangs, repeating crossbows, bronze blades, war drums,
horse hooves & creaking wooden wheels, trebuchet releases, fire-dragon rockets,
Mohist bamboo-whistle gliders, bronze chimes) at compact 22050Hz 16-bit mono WAV.
"""
import math
import random
import struct
import wave
from pathlib import Path

SFX_DIR = Path(r"e:\soyo-github\chuhan-good-business\src\sfx")
SR = 22050
TWO_PI = 2.0 * math.pi


def make_buf(seconds: float):
    return [0.0] * max(1, int(round(seconds * SR)))


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def lowpass(buf, cutoff_hz):
    rc = 1.0 / (TWO_PI * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = [0.0] * len(buf)
    prev = 0.0
    for i, x in enumerate(buf):
        prev = prev + alpha * (x - prev)
        out[i] = prev
    return out


def highpass(buf, cutoff_hz):
    rc = 1.0 / (TWO_PI * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    alpha = rc / (rc + dt)
    out = [0.0] * len(buf)
    prev_y = 0.0
    prev_x = 0.0
    for i, x in enumerate(buf):
        y = alpha * (prev_y + x - prev_x)
        out[i] = y
        prev_y = y
        prev_x = x
    return out


def bandpass(buf, lo_hz, hi_hz):
    return highpass(lowpass(buf, hi_hz), lo_hz)


def mix_into(dst, src, start_sec=0.0, gain=1.0):
    off = int(round(start_sec * SR))
    for i, s in enumerate(src):
        idx = off + i
        if 0 <= idx < len(dst):
            dst[idx] += s * gain


def normalize_and_write(name: str, buf, peak=0.86):
    # Apply gentle 5ms fade-in/out to prevent clicks
    fade = min(int(0.006 * SR), len(buf) // 6)
    for i in range(fade):
        w = i / max(1, fade)
        buf[i] *= w
        buf[-1 - i] *= w
    mx = max((abs(x) for x in buf), default=1e-6)
    scale = peak / max(mx, 1e-6)
    frames = bytearray()
    for x in buf:
        v = math.tanh(x * scale * 1.15) * peak
        frames += struct.pack("<h", int(clamp(v, -1.0, 1.0) * 32767))
    out_path = SFX_DIR / f"{name}.wav"
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(frames)
    return out_path.stat().st_size


# --- Acoustic Primitives ---

def synth_bow_twang(dur=0.22, f0=195.0, seed=1):
    rng = random.Random(seed)
    b = make_buf(dur)
    # Sharp release click + plucked string pitch drop + arrow whoosh
    for i in range(len(b)):
        t = i / SR
        env = math.exp(-t * 22.0)
        freq = f0 * (1.0 + 0.55 * math.exp(-t * 45.0))
        twang = math.sin(TWO_PI * freq * t) + 0.45 * math.sin(TWO_PI * freq * 2.02 * t)
        snap = (rng.uniform(-1, 1)) * math.exp(-t * 140.0) * 0.9
        whoosh = (rng.uniform(-1, 1)) * math.exp(-((t - 0.045) / 0.032) ** 2) * 0.55
        b[i] = twang * env * 0.7 + snap + whoosh
    return bandpass(b, 120, 4800)


def synth_blade_clash(dur=0.28, pitch=1.0, seed=2):
    rng = random.Random(seed)
    b = make_buf(dur)
    modes = [980 * pitch, 1520 * pitch, 2390 * pitch, 3410 * pitch, 4620 * pitch]
    for i in range(len(b)):
        t = i / SR
        s = 0.0
        for k, f in enumerate(modes):
            s += math.sin(TWO_PI * f * t + k * 0.7) * math.exp(-t * (10.0 + k * 4.5)) / (k + 1)
        s += rng.uniform(-1, 1) * math.exp(-t * 120.0) * 0.7
        b[i] = s
    return highpass(b, 420)


def synth_war_drum(dur=0.55, f0=96.0, seed=3):
    rng = random.Random(seed)
    b = make_buf(dur)
    phase = 0.0
    for i in range(len(b)):
        t = i / SR
        f = f0 * (1.0 + 1.1 * math.exp(-t * 28.0))
        phase += TWO_PI * f / SR
        skin = math.sin(phase) * math.exp(-t * 7.2)
        over = 0.35 * math.sin(phase * 1.58) * math.exp(-t * 14.0)
        slap = rng.uniform(-1, 1) * math.exp(-t * 85.0) * 0.65
        b[i] = skin + over + slap
    return lowpass(b, 900)


def synth_hoof_clop(dur=0.11, pitch=1.0, seed=4):
    rng = random.Random(seed)
    b = make_buf(dur)
    for i in range(len(b)):
        t = i / SR
        env = math.exp(-t * 52.0)
        wood = math.sin(TWO_PI * 360 * pitch * t) + 0.6 * math.sin(TWO_PI * 740 * pitch * t)
        grit = rng.uniform(-1, 1) * math.exp(-t * 75.0) * 0.8
        b[i] = (wood * 0.65 + grit) * env
    return bandpass(b, 180, 2600)


def synth_wood_creak(dur=0.65, base_hz=260.0, seed=5):
    rng = random.Random(seed)
    b = make_buf(dur)
    for i in range(len(b)):
        t = i / SR
        env = math.sin(math.pi * t / dur) ** 0.7
        # Stick-slip wagon axle creak
        mod = 1.0 + 0.18 * math.sin(TWO_PI * 6.5 * t)
        s = math.sin(TWO_PI * base_hz * mod * t) * 0.5
        s += 0.35 * math.sin(TWO_PI * base_hz * 2.04 * mod * t)
        s += 0.2 * rng.uniform(-1, 1)
        b[i] = s * env
    return bandpass(b, 180, 1600)


def synth_bronze_bell(dur=0.65, f0=520.0):
    b = make_buf(dur)
    # Ancient Bianzhong bronze chime ratios
    ratios = [(1.0, 1.0, 4.5), (2.41, 0.45, 7.5), (3.85, 0.25, 11.0), (5.12, 0.14, 15.0)]
    for i in range(len(b)):
        t = i / SR
        s = 0.0
        for r, amp, dec in ratios:
            s += amp * math.sin(TWO_PI * f0 * r * t) * math.exp(-t * dec)
        b[i] = s
    return b


def synth_war_horn(dur=0.95, f0=155.0):
    b = make_buf(dur)
    phase = 0.0
    for i in range(len(b)):
        t = i / SR
        atk = min(1.0, t / 0.14)
        rel = min(1.0, (dur - t) / 0.22)
        env = atk * rel
        vib = 1.0 + 0.015 * math.sin(TWO_PI * 5.2 * t)
        f = f0 * vib * (0.94 + 0.06 * min(1.0, t / 0.18))
        phase += TWO_PI * f / SR
        s = (
            math.sin(phase)
            + 0.65 * math.sin(2 * phase)
            + 0.4 * math.sin(3 * phase)
            + 0.22 * math.sin(4 * phase)
        )
        b[i] = s * env * 0.45
    return lowpass(b, 1200)


def synth_rocket_whoosh(dur=0.72, seed=6):
    rng = random.Random(seed)
    b = make_buf(dur)
    raw = [rng.uniform(-1, 1) for _ in range(len(b))]
    hiss = bandpass(raw, 900, 4600)
    whistle_p = 0.0
    for i in range(len(b)):
        t = i / SR
        env = min(1.0, t / 0.06) * math.exp(-t * 2.6)
        wf = 1400.0 - 650.0 * (t / dur)
        whistle_p += TWO_PI * wf / SR
        b[i] = (hiss[i] * 1.1 + 0.24 * math.sin(whistle_p)) * env
    return b


def synth_kite_wind(dur=2.2, f_whistle=420.0, flutter_hz=18.0, seed=7):
    # Steady mid-section (>1.95s) so audio.js motorLoop() crossfades cleanly!
    rng = random.Random(seed)
    b = make_buf(dur)
    raw = [rng.uniform(-1, 1) for _ in range(len(b))]
    wind = bandpass(raw, 220, 1750)
    for i in range(len(b)):
        t = i / SR
        env = min(1.0, t / 0.12) * min(1.0, (dur - t) / 0.15)
        flap = 0.65 + 0.35 * math.sin(TWO_PI * flutter_hz * t)
        # Traditional Chinese bamboo pigeon-whistle harmonic drone
        whistle = (
            0.35 * math.sin(TWO_PI * f_whistle * t)
            + 0.18 * math.sin(TWO_PI * f_whistle * 1.5 * t)
        )
        b[i] = (wind[i] * flap * 0.9 + whistle * 0.48) * env
    return lowpass(b, 2600)


# --- Build All 27 Chu-Han Unit SFX ---

def build_all():
    outputs = {}

    # 1. Infantry volleys (Chu vs Han slightly different pitch/timbre)
    for idx, (name, f0, clash_p) in enumerate([
        ("east-rifle", 185.0, 0.94),
        ("west-rifle", 215.0, 1.08),
    ]):
        b = make_buf(0.52)
        mix_into(b, synth_bow_twang(0.2, f0, 10 + idx), 0.00, 0.95)
        mix_into(b, synth_bow_twang(0.2, f0 * 1.07, 20 + idx), 0.11, 0.85)
        mix_into(b, synth_blade_clash(0.24, clash_p, 30 + idx), 0.17, 0.45)
        outputs[name] = b

    for idx, (name, f0) in enumerate([("east-powered", 230.0), ("west-powered", 260.0)]):
        b = make_buf(0.62)
        for k in range(3):
            mix_into(b, synth_bow_twang(0.18, f0 + k * 14, 40 + idx * 5 + k), k * 0.095, 0.88)
        mix_into(b, synth_bronze_bell(0.32, 680.0 + idx * 70), 0.02, 0.25)
        outputs[name] = b

    for idx, (name, f0) in enumerate([("east-suit", 138.0), ("west-suit", 156.0)]):
        b = make_buf(0.72)
        mix_into(b, synth_war_drum(0.45, 88.0 + idx * 10, 60 + idx), 0.00, 0.7)
        mix_into(b, synth_bow_twang(0.24, f0, 65 + idx), 0.07, 0.95)
        mix_into(b, synth_blade_clash(0.32, 0.82 + idx * 0.1, 70 + idx), 0.14, 0.72)
        outputs[name] = b

    # 2. Siege War Chariots / Battering Rams (east-tank, west-tank)
    for idx, name in enumerate(["east-tank", "west-tank"]):
        b = make_buf(0.95)
        mix_into(b, synth_war_drum(0.65, 72.0 + idx * 8, 80 + idx), 0.00, 1.0)
        mix_into(b, synth_bow_twang(0.32, 118.0 + idx * 12, 85 + idx), 0.03, 0.85)
        mix_into(b, synth_wood_creak(0.55, 190.0 + idx * 25, 90 + idx), 0.12, 0.45)
        outputs[name] = b

    # 3. Rapid-fire Fortress Crossbow Turrets (east-ciws, west-ciws, ciws-burst)
    for idx, (name, f0) in enumerate([("east-ciws", 265.0), ("west-ciws", 295.0), ("ciws-burst", 280.0)]):
        b = make_buf(0.72)
        for k in range(6):
            mix_into(b, synth_bow_twang(0.11, f0 + (k % 2) * 18, 100 + idx * 10 + k), k * 0.075, 0.85)
        outputs[name] = b

    # 4. Aocang Horse-Drawn Supply Wagons (4 trucks)
    wagon_specs = [
        ("truck-logistics", 1.00, 580.0),
        ("truck-weapons", 1.08, 760.0),
        ("truck-protection", 0.92, 490.0),
        ("truck-firepower", 0.88, 410.0),
    ]
    for idx, (name, hp, bell_hz) in enumerate(wagon_specs):
        b = make_buf(0.92)
        # Galloping horse hooves (da-da-da-da) + creaking wooden wagon + bronze merchant bell
        for k, t0 in enumerate([0.02, 0.15, 0.29, 0.45, 0.59, 0.72]):
            mix_into(b, synth_hoof_clop(0.1, hp * (0.95 + 0.1 * (k % 2)), 130 + idx * 10 + k), t0, 0.82)
        mix_into(b, synth_wood_creak(0.68, 230.0 + idx * 18, 180 + idx), 0.08, 0.58)
        mix_into(b, synth_bronze_bell(0.42, bell_hz), 0.14, 0.32)
        if name == "truck-weapons":
            mix_into(b, synth_blade_clash(0.24, 1.15, 199), 0.34, 0.35)
        outputs[name] = b

    # 5. Trebuchets & Fire-Dragon Rockets (mortar, howitzer, himars)
    b = make_buf(0.78)
    mix_into(b, synth_wood_creak(0.26, 210.0, 201), 0.00, 0.8)
    mix_into(b, synth_war_drum(0.55, 86.0, 202), 0.10, 0.95)
    mix_into(b, synth_bow_twang(0.26, 130.0, 203), 0.10, 0.65)
    outputs["mortar"] = b

    b = make_buf(0.98)
    mix_into(b, synth_war_drum(0.78, 62.0, 210), 0.00, 1.05)
    mix_into(b, synth_wood_creak(0.35, 165.0, 211), 0.02, 0.75)
    mix_into(b, synth_rocket_whoosh(0.55, 212), 0.12, 0.5)
    outputs["howitzer"] = b

    b = make_buf(1.15)
    for k in range(4):
        mix_into(b, synth_rocket_whoosh(0.58, 220 + k), k * 0.13, 0.75)
    mix_into(b, synth_war_drum(0.52, 84.0, 229), 0.0, 0.55)
    outputs["himars"] = b

    # 6. Mohist Gliders & Sky Airships (drone, swarm, swarm-carrier, gunship, jet, medevac, airlift)
    outputs["drone"] = synth_kite_wind(1.15, f_whistle=510.0, flutter_hz=22.0, seed=240)
    # swarm MUST be >= 2.0s so audio.js motorLoop(offset=0.673, len=1.09, fade=0.187) succeeds!
    outputs["swarm"] = synth_kite_wind(2.25, f_whistle=440.0, flutter_hz=26.0, seed=241)

    b = make_buf(1.25)
    mix_into(b, synth_wood_creak(0.45, 200.0, 242), 0.0, 0.65)
    for k in range(3):
        mix_into(b, synth_bow_twang(0.18, 220.0 + k * 25, 245 + k), 0.08 + k * 0.15, 0.75)
    mix_into(b, synth_kite_wind(0.95, 470.0, 20.0, 250), 0.22, 0.75)
    outputs["swarm-carrier"] = b

    b = make_buf(1.45)
    mix_into(b, synth_kite_wind(1.42, 310.0, 13.5, 260), 0.0, 0.9)
    mix_into(b, synth_war_horn(0.75, 148.0), 0.15, 0.52)
    outputs["gunship"] = b

    b = make_buf(1.35)
    mix_into(b, synth_rocket_whoosh(1.1, 265), 0.05, 0.85)
    mix_into(b, synth_war_horn(0.9, 175.0), 0.08, 0.6)
    outputs["jet"] = b

    b = make_buf(1.25)
    mix_into(b, synth_kite_wind(1.2, 390.0, 11.0, 270), 0.0, 0.75)
    mix_into(b, synth_bronze_bell(0.65, 660.0), 0.18, 0.58)
    outputs["medevac"] = b

    b = make_buf(1.45)
    mix_into(b, synth_kite_wind(1.4, 245.0, 9.5, 275), 0.0, 0.85)
    mix_into(b, synth_war_drum(0.55, 76.0, 276), 0.1, 0.45)
    outputs["airlift"] = b

    # 7. Mohist Ground Automata (rover = 木牛流马, medic = 机关药傀)
    b = make_buf(0.88)
    mix_into(b, synth_wood_creak(0.75, 245.0, 280), 0.04, 0.82)
    for k in range(5):
        mix_into(b, synth_hoof_clop(0.08, 1.25, 285 + k), 0.06 + k * 0.14, 0.65)
    outputs["rover"] = b

    b = make_buf(0.78)
    mix_into(b, synth_bronze_bell(0.45, 780.0), 0.02, 0.72)
    mix_into(b, synth_bronze_bell(0.42, 980.0), 0.24, 0.65)
    mix_into(b, synth_wood_creak(0.35, 340.0, 295), 0.08, 0.35)
    outputs["medic"] = b

    total = 0
    for name, buf in sorted(outputs.items()):
        sz = normalize_and_write(name, buf)
        total += sz
    print(f"[sfx-chuhan] Synthesized {len(outputs)} Qin-Han WAVs ({total / 1024:.1f} KB total, avg {total / 1024 / len(outputs):.1f} KB)")


if __name__ == "__main__":
    build_all()
