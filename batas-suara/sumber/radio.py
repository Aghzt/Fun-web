# radio.py KELUARAN MODEL : membuat suara radio dari naskah di js/misi.js dan js/papan.js.
# Suara: Piper id_ID news_tts (data s-sakti/data_indsp_news_tts, CC BY-NC-SA 4.0). Tiap tokoh diberi tinggi nada dan tempo sendiri.
import re, sys, os, json, subprocess, numpy as np
from piper_tts import PiperVoice, SynthesisConfig
OUT, M = sys.argv[1], sys.argv[2]; J = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/'); os.makedirs(OUT, exist_ok=True)
T = PiperVoice.load(f'{M}/id_ID-news_tts-medium.onnx', config_path=f'{M}/id_ID-news_tts-medium.onnx.json')
TOKOH = dict(mercu=(1.0, 1.10), kelana=(.84, 1.08), bara=(.90, 1.16), menara=(1.05, 1.1), dek=(.80, 1.12), wening=(.95, 1.02), nokturno=(.72, .98), ratri=(1.06, 1.02)) # tinggi nada, tempo
SR = 22050
def ucap(t, k):
    p, v = TOKOH[k]; x = np.concatenate([np.r_[c.audio_float_array, np.zeros(int(.10 * SR))] for c in T.synthesize(t, SynthesisConfig(length_scale=p / v, noise_scale=.5, noise_w_scale=.333))]).astype(np.float32); n = int(len(x) / p); x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x); e = np.abs(x); i = np.where(e > .015)[0]; x = x[max(0, i[0] - 300):i[-1] + 900] if len(i) else x; return x / max(.05, np.abs(x).max()) * .82
s = open(J + 'misi.js').read(); LK = {}
for m in re.finditer(r"\{ id: '(\w+)', n: '", s): LK[m.start()] = m.group(1)
awal = sorted(LK); G = {}
def tambah(g, t, k, bunyi=None): G.setdefault(g, {}).setdefault(t, (bunyi or t, k))
for m in re.finditer(r"M\.kata\('(\w+)', '([^']+)'", s): p = [a for a in awal if a < m.start()]; tambah(LK[p[-1]], m.group(2), m.group(1))
for m in re.finditer(r"M\.kata\('(\w+)', `([^`]+)`", s): print('dilewati (kalimat berubah):', m.group(2)[:70])
b = open(J + 'papan.js').read()
for m in re.finditer(r"'((?:Dimengerti|Bebas menyerang|Masuk menyerang|Merapat|Pulang duluan)[^']*)'", b): tambah('umum', m.group(1), 'kelana')
sat = 'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split(); bil = lambda n: sat[n] if n < 12 else sat[n - 10] + ' belas' if n < 20 else sat[n // 10] + ' puluh' + (' ' + sat[n % 10] if n % 10 else '')
for i in range(10): tambah('umum', f'_d{i}', 'mercu', sat[i])
for i in range(1, 71): tambah('umum', f'_n{i}', 'mercu', bil(i))
for i in range(1, 9): tambah('umum', f'_kontak{i}', 'mercu', f'{sat[i]} kontak.')
for t in ('haluan', 'jarak', 'tinggi', 'ribu'): tambah('umum', '_' + t, 'mercu', t)
IDX = {}; tot = 0
for g, L in G.items():
    P = []; o = 0; IDX[g] = {}
    for t, (bn, k) in L.items(): x = ucap(bn, k); IDX[g][t] = [round(o / SR, 3), round(len(x) / SR, 3)]; P += [x, np.zeros(int(.12 * SR), np.float32)]; o += len(x) + int(.12 * SR)
    y = (np.concatenate(P) * 32767).astype('<i2'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '34k', f'{OUT}/{g}.m4a'], input=y.tobytes(), check=True); tot += os.path.getsize(f'{OUT}/{g}.m4a'); print(g, len(L), 'kalimat', round(o / SR), 'dtk', os.path.getsize(f'{OUT}/{g}.m4a') // 1024, 'KB', flush=True)
json.dump(IDX, open(f'{OUT}/daftar.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('total', tot // 1024, 'KB')
open(f'{OUT}/LISENSI.txt', 'w').write('Suara radio di folder ini dibuat dengan Piper (https://github.com/rhasspy/piper), suara id_ID news_tts,\nyang dilatih dari data "Indonesian news TTS" (https://github.com/s-sakti/data_indsp_news_tts).\nLisensi berkas suara di folder ini: CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/).\nArtinya: boleh dipakai dan dibagikan dengan menyebut sumber, tidak untuk tujuan komersial, dan turunannya memakai lisensi yang sama.\nNada dan tempo tiap tokoh sudah diubah dari suara aslinya.\n')
