import * as T from 'three'
import {placed} from '../core/placement.js'
import {tree} from '../landscape/trees.js'

function railing(s,line){
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[X,Z]=line[j]
    const p=placed(s,x,z,Math.atan2(z-Z,X-x),0)
    const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/2.39)
    for(let i=0;i<=n;i++){
      const u=i*d/n
      p.box(u,.55,0,.09,1.65,.09,'#363932')
      p.ball(u,1.39,0,.078,.096,.078,'#4c4c40')
    }
    for(const y of [.29,.74,1.19])p.box(d/2,y,0,d,.052,.055,'#394039')
    p.obstacle(d/2,0,d,.08)
  }
}

// The photograph labelled c.1909 in University Parks' “Gardeners restore
// Museum lawn” shows a striped cut on the open lawn. Sections follow the
// inside edge of the two curving drives in gilesSurvey, in facade metres.
function lawn(m){
  const edges=[[-25.6,19.5],[-19.4,14.5],[-7.4,11.8],
    [.72,9.97],[7.03,6.1],[16.8,5.9],[21.47,6.78],
    [25.32,10.49],[30.55,21.43],[33.5,35.7]]
  const vertices=[],colours=[]
  const turf=['#778446','#7d8a4e'].map(c=>new T.Color(c))
  // Short strips keep the grass close to the sampled ground around
  // the turn at the south gate. Fade the cut at the railings.
  for(let j=1;j<edges.length;j++){
    const [l,a]=edges[j-1],[r,b]=edges[j]
    const strips=Math.ceil((r-l)/1.75)
    for(let i=0;i<strips;i++){
      const col=turf[i%2]
      for(let k=0;k<12;k++)for(const [u,v] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]]){
        const t=(i+u)/strips,x=l+(r-l)*t,z=a+(b-a)*t,q=(k+v)/12
        vertices.push(x,.047,z+(44-z)*q)
        const c=col.clone().lerp(turf[0],q**4)
        colours.push(c.r,c.g,c.b)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.computeVertexNormals()
  const grass=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
  grass.receiveShadow=true
  m.add(grass)
}

// The Baxter receipt of 1861 records three sequoias. Two smaller
// conifers appear beyond the redwood in the SW photograph. Heights,
// species of the smaller specimens and growth by 1914 are inferred.
export function museumGrounds(s){
  railing(s,[[386,-456],[395,-428]])
  railing(s,[[397,-423],[406,-397],[416,-369]])
  for(const [x,z] of [[395,-428],[397,-423]]){
    const f=placed(s.level(x,z),x,z,.35,0)
    f.box(0,.76,0,.62,2.45,.62,'#b59f7c')
    f.box(0,1.99,0,.79,.19,.79,'#dbcaa4')
    f.box(0,2.14,0,.66,.15,.66,'#cab699')
    f.ball(0,2.39,0,.25,.25,.25,'#d3bf96')
    f.block(0,0,.62,.62,false)
  }
  tree(s,426,-398,12.4,0,true)
  tree(s,427,-419,3.24,0,true)
  tree(s,407,-424,3.81,0,true)
  for(const [x,z,h] of [[397,-439,10],[402,-419,9],[407,-409,8],[411,-399,10],[416,-389,9],[420,-381,8],
    [554,-478,8],[560,-463,9],[559,-450,7],[561,-443,9],[574,-447,9],[580,-458,8],
    [585,-471,11],[594,-464,8],[594,-452,9],[601,-433,8],[589,-428,11],[575,-420,7],
    [609,-460,12],[616,-452,11],[612,-468,10],[581,-478,8],[572,-475,10],
    [651,-442,9],[662,-444,7],[671,-461,11],[683,-450,9],[690,-462,7],[701,-473,10],
    [564,-526,9],[579,-535,8],[587,-551,11],[643,-594,10],[651,-605,9],[666,-615,11]]){
    if(s.free(x,z))tree(s,x,z,h)
  }
  for(const [x,z,h] of [[574,-437,7],[577,-429,9],[599,-444,8],[602,-458,9],[607,-454,7],
    [674,-451,9],[683,-459,10],[694,-474,7],[638,-611,9]])tree(s,x,z,h,0,true)
  // The avenue and the shrub bank on the eastern edge of the Parks.
  for(let j=0;j<10;j++)tree(s,675+j*10.9,-579-j*4.97,9.2+2.5*Math.sin(j*3.78))
  function shrubs(x,z,X,Z,n){
    for(let i=0;i<n;i++){
      const t=i/n,h=.86+.36*Math.sin(i*8+x)
      const a=x+t*(X-x),b=z+t*(Z-z)
      if(i%2===0)tree(s,a,b,h*2.18)
      s.ball(a,h*.41,b,1.13,h*.65,1.19,['#58683b','#415634','#62713f'][i%3])
      s.ball(a+.73,.53,b+.29,.98,h*.79,.83,'#586c39')
    }
  }
  const m=placed(s,448,-416,-1.208,0)
  lawn(m)
  // Frith 1922 shows separated banks beneath groups of windows, with a
  // broad opening onto the path and a narrow margin at the south return.
  for(const [x,X,z,n] of [[-28,-20,1.82,8],[-18,-13,1.56,6],[-10,-6,1.74,5],
    [6,10,.71,4],[17,21,.81,4],[25,28,1.44,4]])shrubs(...m.point(x,z),...m.point(X,z),n)
  shrubs(397,-443,400,-433,8)
  shrubs(409,-439,422,-441,9)
  shrubs(572,-482,591,-476,13)
  shrubs(590,-475,604,-465,11)
  shrubs(586,-434,600,-441,11)
  shrubs(665,-460,689,-471,15)
  railing(s,[[634,-419],[656,-429],[679,-440]])
  // OS boundary and the open approach to the University Observatory.
  railing(s,[[603,-548],[596,-548],[591,-555],[591,-582],[605,-587],[644,-586],[648,-575],[647,-548],[639,-544],[615,-547]])
}
