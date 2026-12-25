# kemas.py [bagian/dari] [nama...] | gabung : pahat semua benda lalu kemas jadi satu berkas. Benda dari game lain diambil dari paketnya.
import sys,os,json,gzip,glob,importlib; sys.dont_write_bytecode=True; AKU=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AKU)
from tumbuh import *
for m in('barang','ikan','perabot3','alam'):
    if os.path.exists(f'{AKU}/{m}.py'): importlib.import_module(m)
KJ=os.environ.get('KERJA','/tmp/pulang-kerja'); os.makedirs(KJ,exist_ok=True); O=AKU+'/../aset/'
# versi ringan untuk bayangan dan jarak jauh
RINGAN=[k for k in BD if sum(q[6] for q in BD[k])>700]
for k in RINGAN: BD[k+'_r']=[(f,lo,hi,w,m,max(34,int(res*.6)),max(24,int(tri*.22)),wf) for f,lo,hi,w,m,res,tri,wf in BD[k] if tri>=200]
def pinjam():
    A=AKU+'/../../'; H={}
    def ambil(js,gz,nama,bV=None,bI=None,bagi=0):
        d=json.load(open(A+js)); b=gzip.open(A+gz).read(); bV=d.get('bendaV',0) if bV is None else bV; bI=d.get('bendaI',d.get('o')) if bI is None else bI
        for asal,n in nama.items():
            q=d['benda'][asal]; I=np.frombuffer(b,'<u2',q[1],bI+q[0]*2); nv=int(I.max())+1; r=np.frombuffer(b,np.dtype([('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4)]),nv,bV+q[2]*16).copy()
            if bagi: mm,t=r['m']//16,r['m']%16; r['m']=np.array([0,1,2,3,4,7,6,7]+[0]*8,np.uint8)[mm]
            H[n]=(r,I.copy(),q[3])
    W_='bangku bangkutinggi bantal buku gelas gelaskecil h_boni h_bulan h_bulu h_gambar h_hati h_jala h_kaktus h_kapal h_katana h_lampu h_lonceng h_radio h_tengkorak koin kompor mangkok meja miegoreng mug nampan nasigoreng nasiputih panci piring pisanggoreng sambal teko telurceplok toples tusuksate wajan cendol'.split()
    ambil('warung/aset/warung.json','warung/aset/warung.bin.gz',{k:'w_'+k.replace('h_','') for k in W_},bagi=1)
    ambil('balap-senja/aset/benda.json','balap-senja/aset/benda.bin.gz',{k:k for k in 'perahu sofa ayam kerbau orangsawah lentera jamur layang batukarang jukung payungpantai angkot lampion gerobak durian ketupat sandal kopi sate gerobakbakso balon'.split()})
    ambil('tarung/aset/dunia2.json','tarung/aset/benda2.bin.gz',{'vas':'vas','jam':'jam','kerang':'kerangT','kardus':'kardus'})
    return H
if __name__=='__main__':
    if sys.argv[1]!='gabung':
        i,n=map(int,sys.argv[1].split('/')); L_=[k for k in BD if len(sys.argv)<3 or k in sys.argv[2:] or (k.endswith('_r') and k[:-2] in sys.argv[2:])][i::n]; tot=0
        for k in L_:
            try: P,N,C,A,I,M=kerja(k); np.savez(f'{KJ}/{k}.npz',P=P,N=N,C=C,A=A,I=I,M=M); tot+=len(I)
            except Exception as e: import traceback; print('GAGAL',k,traceback.format_exc()[-400:],flush=True)
        print('bagian',i,len(L_),'benda',tot,'segitiga',flush=True)
    else:
        V=[];J=[];info={};nv=ni=0
        def tambah(k,r,I,h):
            global nv,ni; lo=r['p'].min(0)/32767*h; hi=r['p'].max(0)/32767*h; V.append(r.tobytes()); J.append(I.astype('<u2').tobytes()); info[k]=[ni,int(I.size),nv,round(h,5),[round(float(x),3) for x in lo],[round(float(x),3) for x in hi]]; nv+=len(r); ni+=I.size
        for k in BD:
            if not os.path.exists(f'{KJ}/{k}.npz'): print('belum ada',k); continue
            d=np.load(f'{KJ}/{k}.npz'); P,N,C,A,I,M=[d[q] for q in 'PNCAIM']; n=len(P); h=float(np.abs(P).max()); r_=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4)]); r_['p']=np.round(P/h*32767); r_['m']=M; r_['a']=np.round(A*255); r_['n'][:,:3]=np.round(N*127); r_['c'][:,:3]=np.round(C*255); assert n<65536; tambah(k,r_,I,h)
        for k,(r_,I,h) in pinjam().items(): tambah(k,r_,I,h)
        b=b''.join(V); o=len(b); b+=b''.join(J); z=gzip.compress(b,9); open(O+'benda.bin.gz','wb').write(z); json.dump(dict(benda=info,nv=nv,ni=ni,o=o),open(O+'benda.json','w'),separators=(',',':')); print(len(info),'benda',ni//3,'segitiga',round(len(z)/1e3),'KB')
