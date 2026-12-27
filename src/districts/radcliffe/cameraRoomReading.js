import * as T from 'three'
import {placed} from '../../core/placement.js'
import {bindings} from './cameraPaint.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {reading,aisle} from './cameraFloor.js'
import {sides,cabinets,tables,presses,desk,screen,deskWidth,table} from './cameraRoomPlan.js'

const {PI,sin,cos}=Math
const oak='#73452b',rail='#8c5531',lip='#b67d46',shade='#321e19',walnut='#4f2c1c'
const brass='#bd9248',paper='#ead8af',mahogany='#6e3425',baize='#37504a'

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
