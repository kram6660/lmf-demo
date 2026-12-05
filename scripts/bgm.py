# synthesize BGM + SFX deterministically (no copyrighted music)
import json, numpy as np, wave
tl = json.load(open('timeline.json')); fps = tl['fps']; SR = 48000; N = int(tl['frames'] / fps * SR)
t = np.arange(N) / SR; rng = np.random.default_rng(1)
def env(a, b, fade=1.0):
    e = np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1); return e
def lp(x, k):
    y = np.convolve(x, np.ones(k) / k, mode='same'); return y
F = lambda fr: fr / fps
out = np.zeros((N, 2))
# rain: filtered noise, ducks during freeze
noise = rng.standard_normal(N)
rain = lp(noise, 6) - lp(noise, 60)
rainEnv = np.ones(N); fz0, fz1 = F(360), F(545)
rainEnv *= np.where(t < fz0, 1, np.where(t < fz1, 0.04, 1.2)) ; rainEnv = lp(rainEnv, 4000)
rainEnv *= np.clip((F(786) - t) / 0.3, 0, 1)
out += (rain * rainEnv * 0.10)[:, None]
# drone pad: Dm cluster, minor feel, slow tremolo
def pad(freqs, a, b, amp):
    s = sum(np.sin(2 * np.pi * f * t + i) * (1 + .3 * np.sin(2 * np.pi * .13 * t + i)) for i, f in enumerate(freqs))
    return s / len(freqs) * env(a, b, 1.5) * amp
out[:, 0] += pad([73.4, 110, 146.8, 174.6], 0, F(600), .18); out[:, 1] += pad([73.5, 110.2, 146.6, 220], 0, F(600), .18)
# ritual: shimmering high fifths
sh = pad([587.3, 880, 1174.7], fz0, fz1, .05) * (1 + .5 * np.sin(2 * np.pi * 6 * t))
out += sh[:, None]
# climax: low pulse 2 beats/s + brass-like saw
cl0, cl1 = F(600), F(786)
beat = (np.sin(2 * np.pi * 2 * (t - cl0)) > .6).astype(float); beat = lp(beat, 900)
saw = sum(np.sin(2 * np.pi * k * 55 * t) / k for k in range(1, 9))
out += (saw * .10 * env(cl0, cl1, .4) + np.sin(2 * np.pi * 45 * t) * beat * .35 * env(cl0, cl1, .2))[:, None]
# title: soft piano-ish plucks
for i, (fr, f0) in enumerate([(F(796), 293.7), (F(820), 349.2), (F(844), 440), (F(868), 392)]):
    d = np.clip(t - fr, 0, None); m = (t >= fr)
    out += (np.sin(2 * np.pi * f0 * d) * np.exp(-d * 2.2) * m * .22 + np.sin(2 * np.pi * f0 * 2 * d) * np.exp(-d * 4) * m * .06)[:, None]
# hits
def boom(at, amp, f0=55, dec=3):
    d = np.clip(t - at, 0, None); m = t >= at
    return np.sin(2 * np.pi * f0 * d * (1 + .8 * np.exp(-d * 8))) * np.exp(-d * dec) * m * amp
for h in tl['hits']:
    a = F(h['frame'])
    if h['kind'] == 'freeze':  # reverse whoosh into silence
        w = lp(rng.standard_normal(N), 20) * np.clip((t - (a - 1.2)) / 1.2, 0, 1) ** 3 * (t < a)
        out += (w * .5)[:, None] + boom(a, .4, 80, 5)[:, None]
    elif h['kind'] == 'shatter':
        d = np.clip(t - a, 0, None); m = t >= a
        glass = (rng.standard_normal(N) - lp(rng.standard_normal(N), 4)) * np.exp(-d * 5) * m
        out += (glass * .35 + boom(a, .6, 48, 2.5))[:, None]
    elif h['kind'] == 'boom':
        out += boom(a, .9, 40, 1.8)[:, None]
    elif h['kind'] == 'flash':
        out += boom(a, .7, 60, 3)[:, None]
        out *= np.where((t > a + .05) & (t < a + .2), .1, 1)[:, None]
out = np.tanh(out * 1.2) * .8
pcm = (out * 32767).astype(np.int16)
with wave.open('audio/bgm.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('bgm', N / SR, 's')
