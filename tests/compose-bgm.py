#!/usr/bin/env python3
"""Render original 月芽守夜 game loops. Requires Python 3, NumPy, and FFmpeg with libmp3lame."""
import io
import json
from pathlib import Path
import subprocess
import wave

import numpy as np

RATE = 44100
TAU = 2 * np.pi
ROOT = Path(__file__).resolve().parents[1]

# (bass MIDI, close-position voicing). Opening/ending D–F/F♯–A–E from film-audio.js.
VILLAGE = [
    (38, (57, 62, 66, 64)), (35, (57, 62, 66, 69)),
    (43, (55, 62, 66, 69)), (45, (57, 61, 64, 71)),
    (42, (57, 62, 66, 69)), (43, (55, 59, 62, 69)),
    (40, (55, 59, 62, 66)), (45, (57, 62, 64, 67)),
    (35, (54, 59, 62, 69)), (42, (54, 57, 61, 68)),
    (43, (55, 59, 62, 66)), (38, (54, 57, 62, 64)),
    (40, (55, 59, 62, 66)), (43, (55, 59, 62, 69)),
    (45, (57, 62, 64, 67)), (45, (57, 61, 64, 67)),
]
# (beat, MIDI, length in beats), written in 4/4. Upper phrase blooms in bars 9–12.
V_LEAD = [
    [(0,62,.9),(1,66,.66),(1.75,69,1),(3,76,.88)],
    [(.25,74,.82),(1.25,69,.6),(2,71,1.55)],
    [(0,67,1.1),(1.5,69,.46),(2,74,1.3),(3.5,73,.43)],
    [(0,71,.9),(1,69,.65),(2,64,1.5)],
    [(.5,66,.6),(1.25,69,.54),(2,74,1.22),(3.5,76,.4)],
    [(0,78,.95),(1.25,74,.68),(2,71,1.5)],
    [(.25,67,.65),(1,71,.47),(1.75,74,1.08),(3,78,.8)],
    [(0,76,1.2),(1.5,74,.62),(2.5,69,1.25)],
    [(0,71,.67),(1,74,.64),(1.75,78,1.1),(3,81,.8)],
    [(0,80,.95),(1,76,.49),(1.75,73,.55),(2.5,69,1.3)],
    [(0,71,.72),(1,74,.45),(1.5,79,1.56),(3.25,78,.6)],
    [(0,76,.9),(1,74,.55),(1.75,69,1.35)],
    [(.5,67,.88),(1.5,71,.65),(2.25,74,1.4)],
    [(0,74,.52),(1,78,.55),(1.75,76,.55),(2.5,71,1.2)],
    [(0,69,1.4),(2,74,1),(3.25,71,.54)],
    [(0,69,.9),(1.5,67,.6),(2.25,64,1.25)],
]

SEA = [
    (38,(57,62,65,64)), (34,(53,57,62,65)), (41,(57,60,64,67)), (36,(55,60,62,64)),
    (38,(57,62,65,69)), (43,(55,58,62,65)), (34,(57,58,62,65)), (33,(57,61,64,67)),
    (41,(57,60,64,67)), (36,(55,60,62,64)), (38,(57,62,65,69)), (34,(57,58,62,65)),
    (43,(55,58,62,69)), (36,(55,60,62,64)), (41,(57,60,64,67)), (33,(57,61,64,67)),
    (38,(57,62,65,64)), (34,(53,57,62,65)), (41,(57,60,64,67)), (36,(55,60,62,64)),
    (43,(55,58,62,69)), (34,(53,57,62,65)), (33,(57,62,64,67)), (33,(57,61,64,67)),
]
# Two dotted-quarter beats per measure; thirds are the eighth-note waves.
S_LEAD = [
    [(0,62,.45),(2/3,65,.29),(1,69,.57),(5/3,76,.55)],
    [(1/3,74,.45),(1,72,.58),(5/3,69,.28)],
    [(0,69,.53),(2/3,72,.32),(1,76,.73)],
    [(0,74,.57),(1,72,.4),(5/3,67,.31)],
    [(0,62,.53),(2/3,65,.28),(1,69,.62),(5/3,76,.59)],
    [(0,77,.56),(2/3,74,.32),(1,70,.8)],
    [(1/3,69,.42),(1,70,.32),(4/3,72,.32),(5/3,74,.45)],
    [(0,73,.61),(1,69,.72)],
    [(0,72,.41),(2/3,76,.36),(1,81,.83)],
    [(0,79,.4),(2/3,76,.3),(1,74,.75)],
    [(0,77,.6),(2/3,76,.35),(1,74,.89)],
    [(1/3,70,.47),(1,74,.44),(5/3,77,.48)],
    [(0,81,.59),(2/3,79,.35),(1,77,.77)],
    [(0,76,.58),(1,74,.52),(5/3,72,.32)],
    [(0,72,.53),(2/3,69,.32),(1,67,.73)],
    [(1/3,64,.55),(1,73,.55),(5/3,69,.33)],
    [(0,62,.42),(2/3,65,.31),(1,69,.55),(5/3,76,.52)],
    [(0,74,.62),(1,77,.38),(5/3,76,.32)],
    [(0,72,.48),(2/3,69,.32),(1,76,.91)],
    [(1/3,74,.5),(1,72,.58),(5/3,67,.34)],
    [(0,70,.58),(2/3,74,.33),(1,77,.81)],
    [(0,76,.58),(2/3,74,.45),(4/3,70,.59)],
    [(0,69,.69),(1,74,.67)],
    [(0,73,.7),(1,64,.72)],
]


class Loop:
    def __init__(self, beats, bpm, seed):
        self.beat = 60 / bpm
        self.n = round(beats * self.beat * RATE)
        self.dry = np.zeros((self.n, 2), dtype=np.float32)
        self.send = np.zeros_like(self.dry)
        self.rng = np.random.default_rng(seed)

    def note(self, beat, midi, length, gain, pan, kind, timing=.008):
        r = self.rng
        duration = length * self.beat
        attack, release, send = {
            "wood": (.007,.23,.29), "gut": (.011,.21,.23),
            "felt": (.016,.32,.29), "bow": (.21,.32,.29),
            "bass": (.019,.16,.11), "flute": (.057,.24,.34),
            "brush": (.012,.04,.19), "drum": (.006,.091,.15),
        }[kind]
        t = np.arange(round((duration + release) * RATE)) / RATE
        hz = 440 * 2 ** ((midi - 69) / 12 + r.uniform(-.0008, .0008))
        p = TAU * hz * t
        phi = r.uniform(-.16, .16)
        if kind == "wood":
            y = (.84*np.sin(p + phi)*np.exp(-2.9*t) +
                 .25*np.sin(2.004*p + phi)*np.exp(-7*t) +
                 .21*np.sin(3.994*p + .4)*np.exp(-20*t) +
                 .076*np.sin(9.18*p)*np.exp(-54*t))
        elif kind == "gut":
            y = sum(np.sin(k*p + phi + .16*k) * a * np.exp(-(2.0 + 1.9*k)*t)
                    for k, a in enumerate((0,.78,.42,.23,.16,.075,.04)) if k)
            y += .1*np.sin(p * 1.003 - .4)*np.exp(-3.5*t)
        elif kind == "felt":
            y = sum(np.sin(p*k*(1+.00021*k*k)+phi)*a*np.exp(-(1.6+k*.94)*t)
                    for k,a in enumerate((0,.81,.27,.15,.09,.052)) if k)
        elif kind == "bow":
            p += .17*np.sin(TAU*r.uniform(3.6,4.5)*t + phi)
            y = (.53*np.sin(p+phi) + .27*np.sin(2*p+.4) +
                 .15*np.sin(3*p+1.4) + .09*np.sin(4*p+.1) +
                 .18*np.sin(p*1.003+1.4)) * (.85+.13*np.sin(TAU*1.2*t+phi))
        elif kind == "bass":
            y = (.71*np.sin(p+phi) + .33*np.sin(2*p+.65)*np.exp(-1.9*t) +
                 .23*np.sin(3*p+.14)*np.exp(-4*t) +
                 .095*np.sin(4*p)*np.exp(-7*t)) * np.exp(-1.05*t)
        elif kind == "flute":
            p += .22*(1-np.exp(-3*t))*np.sin(TAU*4.65*t+phi)
            white = r.normal(0, .055, t.size)
            air = np.convolve(white, np.r_[np.ones(4)/4,-np.ones(15)/15], "same")
            y = (.82*np.sin(p+.1) + .24*np.sin(2*p+.3) +
                 .065*np.sin(3*p+phi) + air) * (.85+.14*np.sin(TAU*1.7*t+.8))
        elif kind == "brush":
            white = r.normal(0, .64, t.size)
            y = np.convolve(white, np.r_[np.ones(4)/4,-np.ones(10)/10], "same")
            y *= np.exp(-17*t) * (.74+.26*np.cos(TAU*47*t))
        else:
            white = r.normal(0, .32, t.size)
            y = .85*np.sin(TAU*(68*t+.64*(1-np.exp(-43*t))))*np.exp(-19*t)
            y += .32*np.sin(TAU*143*t)*np.exp(-32*t)
            y += np.convolve(white, np.ones(7)/7, "same") * np.exp(-27*t)
        env = np.sin(.5*np.pi*np.minimum(1, t/attack)) ** 1.6
        env *= np.cos(.5*np.pi*np.clip((t-duration)/release, 0, 1)) ** 2
        start = round((beat*self.beat + r.uniform(-timing,timing))*RATE) % self.n
        angle = (np.clip(pan + r.uniform(-.055,.055),-1,1)+1)*np.pi/4
        frames = (y*env*gain*r.uniform(.9,1.09))[:,None] * [np.cos(angle),np.sin(angle)]
        first = min(len(t), self.n - start)
        for output, level in ((self.dry,1), (self.send,send)):
            output[start:start+first] += frames[:first]*level
            output[:len(t)-first] += frames[first:]*level

    def mix(self, sea):
        # Circular reflections are both the stereo room and the loop-seam treatment:
        # no end fade or silence, and late notes can ring into the next pass.
        taps = [(28,.21),(43,.28),(65,.22),(89,.21),(113,.19),(157,.15),
                (201,.14),(257,.11),(329,.08),(401,.066),(497,.050),(607,.035)]
        for ch in (0,1):
            for j,(ms,v) in enumerate(taps):
                x = self.send[:,ch if j % 3 == 0 else 1-ch]
                # Windowed low pass for darker distant reflections.
                blur = 7 + j*3
                x = sum(np.roll(x, k*blur) for k in (-1,0,1))/3
                lag = round(RATE*(ms + ch*(4+4*(j%3)))*(1.35 if sea else 1)/1000)
                self.dry[:,ch] += np.roll(x,lag)*v
        # Place the file boundary in the quiet pick-up before the next downbeat.
        return np.roll(self.dry, round(.121*RATE), axis=0)


def village():
    l = Loop(64, 72, 62831)
    n = l.note
    for i, ((root, chord), melody) in enumerate(zip(VILLAGE, V_LEAD)):
        b = 4*i
        n(b, root, 1.56, .24, -.05, "bass")
        n(b+2, root+7 if i not in (1,8,9) else root+12, 1.08, .15, .02, "bass")
        if i in (3,7,11,15):
            n(b+3.25, root+12, .55, .12, -.03, "bass")
        for k, (off, idx) in enumerate(((0,0),(.5,1),(1.5,2),(2,0),(2.75,3),(3.5,1))):
            if i == 15 and off == 3.5:
                continue
            n(b+off, chord[idx], .64 if k < 5 else .43,
              [.19,.15,.12,.16,.13,.10][k], -.45, "gut")
        for k,m in enumerate(chord[:3]):
            n(b+.065*k, m, 2.96, (.038 if i < 4 else .047), .37+.11*(k-1), "bow")
        for j,(off,m,d) in enumerate(melody):
            n(b+off+.028, m,d, [.29,.24,.30,.24][j%4], .16, "wood")
            if (i in (4,6,8,10,12,14) and j == len(melody)-1):
                n(b+off+.014, m-12, d*.81, .115, -.14, "felt")
        if i in (1,3,5,7,9,11,13,15):
            n(b+3.02, chord[2]+12, .48, .084, .47, "felt")
        for off,g in ((.55,.054),(1.52,.068),(2.56,.050),(3.53,.067)):
            if 2 <= i <= 13:
                n(b+off, 0, .15,g,.24,"brush")
        if 5 <= i <= 12:
            n(b+.035,0,.20,.089,.04,"drum")
    return l.mix(False)


def sea():
    l = Loop(48, 49, 66126)
    n = l.note
    for i,((root,chord), melody) in enumerate(zip(SEA,S_LEAD)):
        b = 2*i
        open_water = 8 <= i < 16
        calm = i in (0, 1, 16, 22, 23)
        n(b+.015, root, .73, .3, -.04, "bass")
        n(b+1, root+7 if i not in (1,6,9,11,13,17,21) else root+12, .53,.202,.02,"bass")
        if i in (2,5,7,10,13,15,18,21):
            n(b+5/3, root+12, .24, .12, .00, "bass")
        for j in range(6):
            if j == 5 and i == 23:
                continue
            m = chord[(0,1,2,0,3,1)[j]]
            n(b+j/3+.02, m, .39, (.188,.126,.145,.166,.132,.094)[j], -.46, "gut")
        for k,m in enumerate(chord[:3]):
            n(b+.1*k,m,1.54,.054 if open_water else .04, .48-.13*k,"bow")
        for j,(off,m,d) in enumerate(melody):
            n(b+off+.016,m,d,[.23,.195,.252,.186][j%4],.21,"felt")
            if open_water or (i in (3,5,7,17,19,21) and j == 0):
                n(b+off+.044,m,d*.85,.087 if open_water else .105,-.12,"flute")
            elif j == 2 and i not in (22,23):
                n(b+off+.016,m-12,d,.091,-.08,"wood")
        for j in (1,2,3,4,5) if not calm else (2,4):
            n(b+j/3,0,.18,(.047,.08,.067,.10,.051,.074)[j],.39,"brush",.011)
        n(b+.013,0,.20,.19 if not calm else .11,.01,"drum")
        if not calm:
            n(b+1.02,0,.17,.10,-.14,"drum")
    return l.mix(True)


def wav_bytes(samples):
    result = io.BytesIO()
    with wave.open(result, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(np.rint(np.clip(samples,-1,32767/32768)*32768).astype("<i2").tobytes())
    return result.getvalue()


def render(name, samples):
    source = ["ffmpeg", "-hide_banner", "-nostdin", "-i", "pipe:0"]
    # Measure with headroom first; use fixed gain (not adaptive normalization),
    # so timing, dynamics, and the cyclic boundary all survive mastering.
    headroom = .66 / np.max(np.abs(samples))
    measured = subprocess.run(source + ["-af","loudnorm=print_format=json","-f","null","-"],
                              input=wav_bytes(samples*headroom), capture_output=True, check=True)
    log = measured.stderr.decode()
    info = json.loads(log[log.rindex("{"):log.rindex("}")+1])
    gain_db = min(-21-float(info["input_i"]), -2-float(info["input_tp"]))
    target = ROOT / "audio" / f"{name}.mp3"
    subprocess.run(source + ["-loglevel","error","-y","-c:a","libmp3lame","-b:a","160k",str(target)],
                   input=wav_bytes(samples*headroom*10**(gain_db/20)), check=True)
    print(f"{target.relative_to(ROOT)}: {len(samples)/RATE:.3f}s; linear gain {gain_db:+.2f} dB")


if __name__ == "__main__":
    render("village", village())
    render("sea", sea())
