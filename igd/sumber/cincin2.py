from cincin import *
KEP,MUL,ER,EL=13333,14516,5740,12945
def daerah():
    ok=lambda v: KEP in vi[v]
    m=bfs([v for v in vi if KEP in vi[v] and MUL in vi[v]],ok); r=bfs([v for v in vi if KEP in vi[v] and ER in vi[v]],ok); l=bfs([v for v in vi if KEP in vi[v] and EL in vi[v]],ok); return m,r,l
if __name__=='__main__':
    m,r,l=daerah(); print(len([v for v in m if m[v]==0]),len([v for v in r if r[v]==0]))
    bersih(); warna=[(1,0,0),(1,.5,0),(1,1,0),(.2,.9,.1),(0,.8,.9),(.1,.3,1),(.7,.1,1),(1,.3,.7),(.5,.5,.5),(.9,.9,.9),(.4,.2,.1),(0,.3,.1),(.1,.1,.1),(.6,.6,.2),(.2,.5,.5),(1,1,1),(.7,.5,.4)]
    mats=[bahan(f'r{i}',c,.6) for i,c in enumerate(warna)]; tri=[];mi=[]
    for f,s in zip(F,isl):
        if s!=KEP: continue
        k=min(max(d.get(v,16) for v in f) for d in (m,r,l)); tri+=[(f[0],f[1],f[2]),(f[0],f[2],f[3])]; mi+=[k,k]
    o=jala('h',P,np.array(tri),halus=False)
    for x in mats: o.data.materials.append(x)
    o.data.polygons.foreach_set('material_index',mi); c=P[[v for v in m if m[v]==0]].mean(0); e=P[[v for v in l if l[v]==0]].mean(0); t=(0,-c[2],(c[1]+e[1])/2)
    kamera((0,-1.2,t[2]),(0,0,t[2]),8,1200,900,16); lampu((-.8,-1.4,1.6),20,.8,t=t); w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=6; bpy.context.scene.view_settings.view_transform='Standard'; simpan('./cincin.png')
