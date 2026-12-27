import * as T from 'three'
import {placed} from '../../core/placement.js'
import {lazyTexture} from '../../core/lazyTextures.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {reading,aisle,gallery,south,cut} from './cameraFloor.js'

// Clark, A Bodleian Guide for Visitors (1906), pp.38, 79. Four cases for
// the duplicate catalogue, 48 places under the gallery, 30 on it. The
// grouping is inferred. Keep the floor between door and portrait clear.
// Gibbs III, IV, XIV give the returns and divisions of the wainscot presses.
// The gallery opened to readers in 1889. Electricity came in 1905.
const {PI,sin,cos}=Math,sides=[-1,1]
const oak='#73452b',rail='#8c5531',lip='#b67d46',shade='#321e19',walnut='#4f2c1c'
const brass='#bd9248',paper='#ead8af',mahogany='#6e3425',baize='#37504a'
const cabinets=[],tables=[],presses=[]
const desk=south-cut-1.33,screen=south-cut-.17,deskWidth=2.07
for(const x of sides)for(const z of sides)cabinets.push({x:x*1.85,z:z*2.24})
for(let bay=-3;bay<=3;bay++){
  const a=bay*PI/4
  if(bay)tables.push({a,bay})
  // Three straight carcasses take up the arc on either side of each
  // window, leaving a wide stile against the architrave.
  for(const side of sides)for(let j=0;j<3;j++)presses.push(a+side*(.145+j*.098))
}

function table(upper){
  return upper?{y:gallery,r:10.02,length:2.61}:{y:aisle,r:9.83,length:3.4}
}

// The same layout also runs when the city was loaded from packed meshes.
export function readingBlocks(f,upper){
  for(const g of [f,upper]){
    const {r,length}=table(g===upper)
    for(const {a} of tables)g.obstacle(r*sin(a),r*cos(a),2.24,length,a)
    for(const a of presses)g.obstacle(12.65*sin(a),12.65*cos(a),1.25,.52,a)
  }
  for(const {x,z} of cabinets)f.obstacle(x,z,1.27,2.74)
  f.obstacle(0,desk,deskWidth,.79)
  f.obstacle(0,desk+.65,.49,.54)
  f.obstacle(0,screen,2.92,.13)
}

// Books share a single strip per shelf. Gilt labels have no legible titles.
// The large folios have the same format throughout the duplicate catalogue.
function paint(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d')
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const calf=['#854a2b','#603425','#7e5735','#49382b','#4b3229','#b58c56','#562624']
  const cloth=['#293d39','#5f2725','#30333e','#715430','#4e4028','#3e2920']
  const gilt='#e6be6c'
  rect('#231912',0,0,1024,512)
  function spine(x,b,w,h,c,label){
    const y=b-h
    rect(c,x,y,w-1,h)
    rect('#ffffff30',x+1,y+1,1.3,h-2)
    rect('#160d0a77',x+w-3,y,2,h)
    rect(label?'#d7bb81':'#331e17',x+1,y+14,w-3,13)
    for(const u of [5,12,28,h-13,h-7]){
      rect('#271711',x,y+u,w-1,2.4)
      rect(gilt,x+1,y+u,w-3,1)
    }
    for(let j=0;j<3;j++)rect(label?'#502f1b':gilt,x+3,y+17+3*j,w-6-j,1)
  }
  let i=0
  for(let row=0;row<4;row++){
    let x=0
    while(x<766){
      const series=(i+row)%7===0,count=series?5:1
      const colours=i%3?calf:cloth,c=colours[(i*13+row*3)%colours.length]
      const w=10+(i*7+row)%12,h=series?83:67+(i*17+row*2)%24
      for(let n=0;n<count&&x<766;n++,x+=w)spine(x,94+row*96,w,h,c,series)
      i++
    }
  }
  for(let k=0;k<33;k++)spine(23*k,510,23,120,k%4?'#663822':'#57311f',true)
  g.save()
  g.translate(770,0)
  portrait(g)
  g.restore()
  return canvas
}

// Reduced painted study of Kneller's 1712 John Radcliffe, Bodleian Poole
// 222 (The Bodleian Library, Oxford, p.9). The portrait
// hung over the Superintendent. The supporting screen is conjectural.
function portrait(g){
  const shape=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))}
  const oval=(c,x,y,w,h)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()
  }
  const glow=g.createRadialGradient(126,90,1,126,90,151)
  glow.addColorStop(0,'#906248');glow.addColorStop(1,'#201817')
  g.fillStyle=glow;g.fillRect(0,0,252,284)
  shape('#271b18','M75 116Q42 120 43 181L83 194L103 284H241L216 216Q222 150 168 130Z')
  shape('#573c2b','M62 127Q73 115 101 120L91 145L104 200L151 211L184 265L132 219L105 223L116 278L83 197L70 185Z')
  shape('#38251e','M73 120Q83 140 92 175L70 167L86 195L58 201Q49 182 52 167Z M164 126Q188 135 209 163L194 213L170 190Z')
  shape('#916545','M73 130L83 162Q79 167 66 165Q88 169 93 165Z M174 158Q203 142 204 165Q201 148 174 158Z M116 209Q163 214 179 254Q162 208 116 209Z')
  shape('#b88a61','M58 141Q61 121 90 119Q61 115 58 141Z M166 216L125 196Q152 204 166 216Z M94 211L104 253L101 218Z')
  shape('#9a4931','M0 198L92 207L97 284H0Z')
  shape('#562921','M81 205L73 284H77L86 210L92 284H96L91 206Z')
  shape('#cfab76','M14 195L64 197L72 202L31 201Z')
  for(const [x,y,w,h] of [[122,76,23,24],[141,74,16,23],[112,93,15,24],[142,100,22,40],
    [114,109,16,16],[94,117,15,8],[159,129,19,26],[165,147,14,18]]){
    oval('#80604b',x,y,w,h)
    for(let j=0;j<9;j++){
      const u=x+w*.76*sin(j*4),v=y+h*.72*cos(j*2)
      const r=3.3+sin(j*x)
      oval(y<100?'#d1aa79':'#ae8460',u,v,r,r+1);oval('#89644e',u+1,v+2,r-.7,r)
    }
  }
  const skin=g.createRadialGradient(122,77,2,125,85,21)
  skin.addColorStop(0,'#ffdcad');skin.addColorStop(.8,'#dc9261');skin.addColorStop(1,'#854028')
  oval('#7f4428',125,89,14,20);oval(skin,126,87,13,19)
  for(const x of [117,128]){
    oval('#835034',x,82,3.6,1);oval('#40251b',x,85,1.8,1.2)
  }
  shape('#ad623e','M122 84L118 91L124 92L121 90Z')
  oval('#8e4735',123,96,5,.9)
  shape('#e5d6b6','M119 107L135 106L151 159L135 159Z M87 161L115 166L110 196L87 199Z M184 199L196 202L187 225L174 220Z')
  shape('#a27b53','M126 108L141 156L144 156Z M95 165L103 170L91 195Z M189 204L186 221L181 218Z')
  shape('#fef3d5','M125 109L135 155L129 141Z M109 171Q110 186 92 194Q115 192 109 171Z')
  shape('#edb083','M112 166L128 151L129 158L149 157L151 160L135 163L153 164L153 167L137 168L150 172L146 174L126 174L114 178Z')
  shape('#a46b47','M197 208Q206 205 202 218L210 227L199 224L204 235L192 223Z')
  for(let i=0;i<8;i++)oval('#ce9253',146+i*3.5,182+11*i,2.1,2.6)
}

// The store and reading room switch independently. Share one lazy upload
// and let the district release the drawing when it leaves the scene.
let atlas
const bindings=lazyTexture('radcliffe-presses',mesh=>{
  if(!atlas){
    atlas=new T.Texture()
    atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
    atlas.addEventListener('dispose',e=>{if(e.target===atlas)atlas=null})
  }
  const map=mesh.material.map=atlas
  mesh.onBeforeRender=()=>{
    if(!map.image){map.image=paint();map.needsUpdate=true}
  }
})

export function cameraBindings(){
  const xyz=[],uv=[],indices=[]
  function face(f,x,y,z,w,h,u,v,du,dv){
    const n=xyz.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      // Store presses may be nested in a run, then turned on each side.
      // The atlas mesh is attached once to the root of this workshop.
      const [X,Z]=f.survey(x+(a-.5)*w,z)
      xyz.push(X,f.datum+y+h*b,Z)
      uv.push((u+a*du)/1024,1-(v+(1-b)*dv)/512)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(f){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial())
    mesh.receiveShadow=true
    bindings(mesh)
    f.add(mesh)
  }
  return {face,finish}
}

function press(g,art,i,upper){
  const w=1.23,h=upper?2.71:2.94,base=.26,rows=upper?8:9,dy=(h-base)/rows
  g.box(0,h/2,-.073,w,h,.396,shade)
  for(const s of sides)g.box(.59*s,h/2,.081,.065,h,.367,oak)
  g.box(0,.111,.094,w,.222,.395,walnut)
  for(let j=0;j<rows;j++){
    const y=base+j*dy
    g.box(0,y-.021,.182,w,.042,.136,rail)
    art.face(g,0,y,.213-.009*((i+j)%4),1.13,dy-.042,
      8+(i*117+89*j)%352,96*((i*3+j)%4)+2,383,92)
  }
  g.box(0,h+.038,.102,w,.076,.364,oak)
  g.box(0,h+.092,.126,w+.012,.041,.387,lip)
  g.box(0,h+.143,.034,w+.023,.064,.612,walnut)
}

// Nicholson objected to readers having to face one another (K. A. Manley,
// E.W.B. Nicholson and his importance to librarianship, pp.118–9). The exact
// screens, electric lamp fittings and chair pattern are inferred.
const opal={pendant:'#fff0c4'}
function lamp(g,x,y,z){
  g.box(x,y+.112,z,.028,.237,.028,brass)
  g.box(x,y+.214,z,.508,.028,.032,brass)
  for(const k of sides){
    const u=x+k*.237
    g.box(u,y+.166,z,.046,.12,.046,brass)
    g.cyl(u,y+.088,z,.042,.115,.11,opal,10)
  }
}

function chair(g){
  // Raked back standards spring from the rear feet.
  g.box(0,.441,0,.432,.046,.414,oak)
  g.box(0,.467,0,.39,.012,.375,'#613622')
  for(const s of sides){
    const x=s*.182
    g.box(x,.215,.169,.039,.43,.04,walnut)
    g.beam(x,0,-.161,x,.921,-.223,.041,walnut)
    g.box(x,.232,0,.023,.038,.36,oak)
  }
  g.box(0,.882,-.222,.437,.103,.058,oak)
  g.box(0,.619,-.202,.352,.05,.03,rail)
  g.box(0,.734,-.211,.093,.224,.023,walnut,0,0,-.067)
}

function volume(g,x,y,z,cover,open=false){
  if(open){
    for(const k of sides){
      g.box(x+k*.097,y+.008,z,.204,.016,.275,cover)
      g.box(x+k*.096,y+.03,z,.185,.034,.259,paper,0,.071*k)
      g.box(x+k*.097,y+.049,z,.183,.008,.253,'#f9e9bf',0,.071*k)
      for(let i=-2;i<=2;i++)g.box(x+k*.097,y+.054,z+.032*i,.137,.002,.011,'#bba984',0,.071*k)
    }
  }else{
    g.box(x,y+.03,z,.174,.04,.24,paper)
    g.box(x-.084,y+.03,z,.025,.06,.248,cover)
    for(const h of [.005,.055])g.box(x,y+h,z,.193,.01,.254,cover)
  }
}

// A wedge ends flush on the desk between two baize panels. Cut its long
// foot on the level and scribe the high end into the central screen.
function divider(f,g,k,z){
  const side=t=>[[.034,.786],[.49,.786],[.49,.809],[.034,.962]].map(([x,y])=>{
    const [u,v]=g.point(k*x,z+t)
    return [u,g.height+y,v]
  })
  const a=side(-.022),b=side(.022)
  f.quad(rail,...a)
  f.quad(rail,...b)
  f.quad(oak,a[1],b[1],b[2],a[2])
  f.quad(lip,a[2],b[2],b[3],a[3])
}

function readers(f,g,length,bay,upper){
  g.box(0,.754,0,1.275,.066,length,oak)
  g.box(0,1.047,0,.073,.532,length-.015,walnut)
  g.box(0,1.327,0,.114,.046,length+.013,rail)
  g.box(0,.243,0,.082,.109,length-.24,walnut)
  const half=length/2
  for(const k of sides){
    g.box(.546*k,.68,0,.076,.092,length-.118,mahogany)
    g.box(.636*k,.762,0,.021,.034,length,lip)
    for(const z of [-half+.12,0,half-.12])
      g.box(k*.525,.367,z,.083,.734,.084,mahogany)
    const count=upper?(k*bay<0?3:2):4
    const pitch=length/count
    for(let j=0;j<count;j++){
      const z=(j+.5)*pitch-half
      g.box(.343*k,.792,z,.487,.01,pitch-.048,baize)
      if(j)divider(f,g,k,z-pitch/2)
      chair(placed(g,k*.873,z,-k*PI/2,0))
    }
    lamp(g,0,1.35,k*length*.25)
  }
  for(const z of [-half+.12,0,half-.12])g.box(0,.259,z,1.096,.072,.087,walnut)
  const side=bay<0?1:-1
  const work=placed(g,.351*side,upper?0:(bay%2?.425:-.425),-side*PI/2,.797)
  if(Math.abs(bay)!==2)volume(work,0,0,0,mahogany,bay%3!==0)
  if(!upper&&bay===1){
    work.box(.287,.007,.042,.153,.014,.214,paper)
    work.box(.308,.021,.042,.01,.009,.167,walnut,.36)
    work.box(.259,.029,.177,.052,.058,.052,shade)
    work.box(.259,.064,.177,.04,.012,.04,brass)
  }
}

// Mitre the bead around each field. Sweep into the room's shared mesh,
// including the ends seen edge-on along the axial aisle.
const bead=profile().ovolo(.012,.012).fillet(.006).weather(.016,.011).points
function frame(f,g,x,y,z,w,h,colour){
  let previous
  for(const [d,t] of bead){
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const [a,b]=g.point(x+u*(w/2+t),z+d)
      return [a,g.height+y+v*(h/2+t),b]
    })
    if(previous)for(let i=0;i<4;i++){
      const j=(i+1)%4
      f.quad(colour,previous[i],previous[j],ring[j],ring[i])
    }
    previous=ring
  }
}

// Clark counted 792 folios in the original in March 1906. Allow the same
// capacity in the copy, in 4 x 2 faces of 3 x 33. The middle shelf extends
// each way as a reading ledge. End panels keep the folios off the paving.
function catalogue(f,art,x,z){
  for(const k of sides){
    const g=placed(f,x,z,k*PI/2,reading)
    g.box(0,.762,.056,2.65,1.492,.113,shade)
    g.box(0,.108,.18,2.74,.216,.365,walnut)
    for(const s of sides)g.box(1.302*s,.774,.175,.082,1.46,.35,oak)
    for(let j=0;j<3;j++){
      const y=.244+j*.418
      g.box(0,y-.019,.206,2.616,.04,.296,rail)
      art.face(g,0,y,.318,2.526,.376,0,386,759,124)
    }
    g.box(0,1.069,.481,2.717,.064,.33,oak)
    g.box(0,1.105,.485,2.635,.009,.28,baize)
    if(x<0&&z<0&&k>0){
      volume(g,.31,1.11,.491,mahogany,true)
      g.box(-.027,1.113,.509,.123,.006,.172,paper,-.21)
    }
    for(const s of sides){
      g.beam(1.198*s,.801,.344,1.198*s,1.045,.602,.053,walnut)
      g.box(0,1.497+s*.025,.18,2.745,.051,.357,s>0?rail:walnut)
    }
    const end=placed(f,x,z+k*1.34,k>0?0:PI,reading)
    end.box(0,.874,0,.682,1.16,.039,walnut)
    end.box(0,.874,.022,.57,1.054,.022,oak)
    frame(f,end,0,.874,.032,.508,.992,rail)
    end.box(0,1.228,.044,.298,.131,.024,brass)
    end.box(0,1.228,.059,.254,.094,.011,paper)
  }
}

function superintendent(f,art){
  const g=placed(f,0,desk,PI,aisle)
  g.box(0,.416,.275,deskWidth-.132,.83,.118,walnut)
  for(let j=-1;j<=1;j++){
    g.box(.626*j,.436,.344,.546,.566,.041,oak)
    g.box(.626*j,.436,.368,.45,.466,.013,rail)
    frame(f,g,.626*j,.436,.373,.44,.456,rail)
  }
  for(const k of sides)g.box(k*.927,.423,0,.094,.846,.677,walnut)
  g.box(0,.071,.311,deskWidth-.086,.142,.172,oak)
  g.box(0,.84,0,deskWidth,.084,.79,oak)
  g.box(0,.888,0,1.652,.014,.659,baize)
  chair(placed(g,0,-.65,0,0))
  volume(g,.07,.895,-.056,walnut,true)
  for(let j=0;j<3;j++)volume(g,-.709,.895+j*.06,.081,j%2?walnut:mahogany)
  g.box(-.613,1.08,.08,.093,.01,.179,paper,.24)
  lamp(g,.625,.895,.049)
  const wall=placed(f,0,screen,PI,aisle)
  wall.box(0,1.58,0,2.92,3.16,.134,walnut)
  for(const k of sides){
    wall.box(k*1.365,1.573,.09,.118,3.146,.089,rail)
    wall.box(k*.739,2.072,.118,.093,1.731,.1,brass)
    wall.box(0,2.072+k*.812,.118,1.405,.107,.1,brass)
    wall.box(k*.688,2.072,.158,.017,1.538,.038,'#e8bb60')
  }
  wall.box(0,3.155,.063,2.99,.11,.27,rail)
  frame(f,wall,0,2.072,.166,1.464,1.626,'#e2b754')
  art.face(wall,0,1.298,.119,1.408,1.549,772,2,248,280)
}

export function cameraReading(f){
  const art=cameraBindings()
  for(const upper of [false,true]){
    const {y,r,length}=table(upper)
    for(const [i,a] of presses.entries())
      press(placed(f,12.65*sin(a),12.65*cos(a),a+PI,y),art,i,upper)
    for(const {a,bay} of tables)readers(f,placed(f,r*sin(a),r*cos(a),a,y),length,bay,upper)
  }
  for(const {x,z} of cabinets)catalogue(f,art,x,z)
  superintendent(f,art)
  art.finish(f)
}
