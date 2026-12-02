#!/usr/bin/env python3
"""Beat grid for camera snapping: librosa beats, then a least-squares straight-line fit (constant tempo).
usage: python3 beats.py <music.mp3> <out beats.js> [seconds=80] [every=1]"""
import sys, numpy as np, librosa
src, out = sys.argv[1], sys.argv[2]
dur = float(sys.argv[3]) if len(sys.argv) > 3 else 80
every = int(sys.argv[4]) if len(sys.argv) > 4 else 1
y, sr = librosa.load(src, sr=22050, duration=dur)
tempo, fr = librosa.beat.beat_track(y=y, sr=sr)
t = librosa.frames_to_time(fr, sr=sr)
i = np.arange(len(t)); a, b = np.polyfit(i, t, 1)
grid = [round(float(b + a * k), 3) for k in range(-int(b / a), int((dur - b) / a) + 1, every)]
open(out, 'w').write('export default ' + str(grid) + ';\n')
print('tempo', float(np.atleast_1d(tempo)[0]), 'period', round(a, 4), 'offset', round(b, 3), 'n', len(grid))
