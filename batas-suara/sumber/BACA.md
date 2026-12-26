# Batas Suara: cara membuat ulang aset dan menguji

Semua aset dibuat dengan kode di folder ini. Folder kerja boleh di mana saja, di bawah ini disebut `kerja/`.

## Aset
Python 3 dengan `numba numpy scipy pillow`:

```
python dunia.py kerja            # tinggi tanah, erosi, kota, jalan, pangkalan, tutupan lahan (tambah kata `ulang` untuk erosi dari awal)
python tekstur.py kerja          # tekstur udara 8 jenis lahan dan daftar bangunan
python asap.py kerja             # gumpalan awan dan ledakan
python paket_dunia.py kerja      # kemas ke ../aset/
```

Python dengan `bpy` (Blender) dan `numba`:

```
python model_pesawat.py ../aset/m elang rajawali ...   # 11 pesawat, sekaligus tekstur catnya
python model_benda.py x daftar                          # daftar nama kapal, bangunan, kendaraan, senjata, kokpit
python model_benda.py ../aset/m induk fregat ...
```

Kalau daftar bahan di `jet.py` berubah, bangun ulang semua `model_benda.py` karena letak warna di palet ikut bergeser.
`js/gantung.js` dibuat dari data di dalam berkas pesawat (titik senjata, mata pilot, lubang mesin).

Suara radio: `python radio.py ../aset/suara FOLDER_MODEL_PIPER` dengan paket `piper-tts`. Jalankan lagi kalau naskah radio di `js/misi.js` berubah.

## Uji (Node)
Dari folder `uji/`:

```
node kinerja.js                  # laju, panjat, belok dibandingkan kelasnya
node kendali.js                  # terbang lurus, tarikan G, guling, batas angkat, lepas landas, mendarat
node otomatis.js                 # lepas landas dan mendarat otomatis, darat dan dek
node taksi_uji.js                # jalan dari apron ke landasan
node tempur.js duel|sam|serang   # AI lawan AI, rudal darat, serangan darat dan laut
node misi_uji.js [id misi]       # semua misi dimainkan pilot komputer di kursi pemain. R=1 mencetak radio dan kejadian, B=7 mengganti benih acak
node acak_uji.js 1               # pemain ngawur di semua misi, mencari galat dan angka rusak
node angin_uji.js                # lepas landas dengan angin samping
node angin_mendarat_uji.js       # mendarat otomatis dengan angin samping, darat dan dek
node putar_uji.js                # mendarat, isi ulang, putar balik, berangkat lagi di tiap pangkalan
node manual_uji.js 8             # pemain tiruan yang tangannya goyang mendarat di mode Arahkan
node kena_uji.js 20 taring       # peluang kena rudal menurut jarak, arah, dan kemahiran sasaran
node kapal_uji.js                # rudal anti kapal terhadap kapal diam dan bergerak
```

Perlu server lokal di `http://localhost:8765/Fun-web/` dan Playwright:

```
node main_uji.js pc|hp|monyet    # papan ketik, sentuhan, pencet acak
node misi_buka.js 0 16           # buka semua pelajaran dan misi di browser
node layar_uji.js 844 390        # semua layar menu
node radio_uji.js                # tiap kalimat radio punya suara
node suara_uji.js                # keras suara tiap keadaan
node darat_uji.js fajar|dek      # mendarat lewat putaran utama game
node susul_uji.js susul|ganti|buruk|muat|empat   # main bareng: pemain telat, ganti pesawat, jaringan jelek, keluar saat memuat, empat pemain
node bareng_uji.js duel 2        # dua browser atau lebih lewat perantara lokal (balap-senja/sumber/uji/perantara.js)
```

`uji/lihat.html` menampilkan satu model atau satu sudut dunia untuk pemeriksaan gambar.
