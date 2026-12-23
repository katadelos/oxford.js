import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {site} from '../core/site.js'
import {garden,gardenBearing} from '../survey/botanicSurvey.js'
import {face,stack,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange,projection} from '../architecture/stoneRange.js'
import {building} from '../architecture/building.js'
import {column} from '../architecture/classical/orders.js'
import {runMoulding,profile} from '../architecture/geometry/moulding.js'
import {glasshouse} from '../architecture/glasshouse.js'

const wall=material('weatheredAshlar','#c5af8b'),trim=material('ashlar','#dbc7a2')
const source='OS 25-inch Botanic Gardens, plot 1916. Minn POX0103510 from south, Taunt POX0093749 from court.'
const inferred='Window dimensions, returns and rear openings estimated. Before the 1902 and 1910 extensions.'
const cornice=profile(-.02).projection(.09).fillet(.035).ovolo(.067,.063).projection(.068)
  .drip(.044,.013).fillet(.092).cymaRecta(.058,.084).fillet(.036).weather(.27,.045).points
function string(f,y){
  runMoulding(f,{path:[[-f.w/2,y,0],[f.w/2,y,0]],colour:trim.tint,section:cornice})
}
function sash(f,id,x,y,width,height){
  f.opening({id,kind:'sash',x,y,width,height,lights:3,rows:height>2?6:4,trim:material('paint','#d9d4b9')})
  f.box(x,y+height/2+.064,.017,width+.22,.125,.135,trim)
  f.box(x,y+height/2+.097,.063,.207,.201,.14,wall)
}
function entrance(f,height){
  f.door({id:'door',width:1.52,height:height-.53,paired:true,fanlight:'square',fanHeight:.41,paint:'#49392b'})
}
function libraryBay(model,f){
  const points=[[-6.211,0],[-3.745,2.636],[3.745,2.636],[6.211,0]]
  for(let i=0;i<3;i++){
    const [x,z]=points[i],[u,v]=points[i+1],width=Math.hypot(x-u,z-v)
    const plane=face(f,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    const front=projection(model,'bay-'+i,plane,{width,base:-1.42,top:8.49,depth:.868,wall})
    plane.block(0,-.434,width,.868)
    if(i===1){
      entrance(front,3.12)
      for(const k of sides){
        sash(front,'lower-'+k,k*2.42,2.08,1.248,2.85)
        sash(front,'upper-'+k,k*2.42,6.08,1.275,2.41)
      }
    }else sash(front,'lower',0,2.136,1.32,2.69)
    sash(front,'upper',0,6.18,1.39,2.44)
    for(const y of [4.01,8.14])string(front,y)
  }
  f.box(0,8.395,1.312,7.49,.18,2.65,'#868780')
  for(const k of sides)f.box(k*4.35,8.395,.71,1.63,.18,1.45,'#868780')
}

// Townesend ranges and three service buildings, centres in the garden grid.
const ranges=[
  ['west',-32.21,-52.26,17.42,14.88,9.57,.996],
  ['east',31.99,-52.54,18.36,9.88,8.49,.996],
  ['lodge',18.44,-53.66,7.615,4.36,3.636,1.332],
  ['cottage',-39.232,54.978,17.424,5.411,3.497,2.155],
  ['service',58.809,44.316,15.18,5.627,3.848,1.564,pi/2]
]
export function botanicRanges(){
  for(const [name,x,z,width,depth,eaves,rise,turn=0] of ranges){
    const east=name==='east',large=east||name==='west'
    const s=face(site(0,0,...garden(x,z),gardenBearing+turn),0,depth/2)
    s.w=width
    const {front,rear,ends,model}=streetRange({id:'botanic/'+name,depth,eaves,wall,
      period:1901,source,inferred,roof:{kind:'pitched',cover:'#68686a',rise},gableEnds:sides},s)
    for(const f of [front,rear]){
      if(!large){
        if(name!=='lodge'||f===rear)entrance(f,2.37)
        for(const k of sides)sash(f,'room-'+k,k*width*.31,1.767,1.08,1.507)
        string(f,eaves-.31)
        continue
      }
      const library=east&&f===rear
      for(let i=-2;i<=2;i++){
        if(east&&!library&&Math.abs(i)<2)continue
        const u=width*i/5.1
        if(!east&&!i)entrance(f,3.12)
        else sash(f,'lower-'+i,u,library?1.432:2.118,1.487,library?1.512:2.715)
        sash(f,'upper-'+i,u,library?5.353:6.347,1.455,library?3.042:2.443)
        if(library)f.box(u,7.124,.264,2.005,.181,.493,trim)
        if(!east)f.box(u,4.688,.045,1.45,.407,.116,material('rubble','#ad9876'))
      }
      if(library){
        for(let j=0;j<7;j++)f.course({y:j*.386+.156,height:.027,depth:.063,material:wall})
        for(const i of [-1.5,-.5,.5,1.5])column(f,{x:i*width/5.1,z:.13,y:3.14,height:4.71,radius:.293,order:'doric'})
      }
      string(f,library?2.79:3.96)
      f.box(0,eaves+.112,0,width,.527,.32,wall)
      string(f,eaves-.33)
      string(f,eaves+.237)
    }
    if(east)libraryBay(model,s)
    for(const k of sides){
      if(large){
        for(let j=-1;j<=1;j++)for(const y of [2.164,6.214])sash(ends[k],'room-'+y+'-'+j,j*2.764,y,1.21,2.418)
        string(ends[k],eaves-.33)
      }
      if(large||k===1)stack(s,k*(width/2-1.16),eaves+rise,-depth/2,2)
    }
  }
}

// OS cross-hatching distinguishes glass from masonry. POX0560742 (1904)
// shows low hips beside the river. Lantern stages, pots and trusses inferred.
const houses=[
  ['north',49.12,-47.291,15.795,6.113,2.31,1.48,0,2.8],
  ['lodge-glass',17.65,-49.582,11.139,2.572,2.006,.858,0,0],
  ['palm',60.421,-13.85,22.393,8.512,3.872,3.42,pi/2,4.256],
  ['river',62.929,13.278,16.06,13.771,2.981,2.978,pi/2,6.4],
  ['link',58.13,24.255,5.897,4.153,2.496,.926,pi/2,0],
  ['cross',62.861,31.206,13.433,7.952,2.428,2.271,0,3.7],
  ['long',65.49,46.944,15.675,4.051,2.122,1.225,pi/2,1.9],
  ['south',57.02,60.1,10.616,10.239,2.469,1.952,0,4.85]
]
export function botanicHouses(){
  for(const [name,x,z,length,width,eave,rise,turn,hip] of houses){
    const f=site(0,0,...garden(x,z),gardenBearing+turn)
    const front=face(f,0,width/2)
    const model=building(front,{id:'botanic/'+name,period:1901,width:length,depth:width,eaves:eave,
      wall:material('iron','#d4d6be'),roof:{kind:hip?'hipped':'pitched',rise},
      source:'OS 25-inch plot 1916, Cherwell view POX0560742 (1904)',inferred:'Heights, lantern, framing and collections.'})
    model.elevation('front',front,{top:eave+rise}).part('frame',{x:0,y:(eave+rise)/2,width:length,height:eave+rise,kind:'glasshouse'})
    glasshouse(f,{length,width,eave,rise,hip,lantern:name==='palm'})
    f.block(0,0,length,width)
    benches(f,length,width,eave)
  }
}
function benches(f,length,width,eave){
  const count=Math.floor(length/1.35),leaf=mouldings(f,90)
  const shades=['#628634','#46713c','#779741','#34592f'].map(c=>new Color(c))
  for(const k of sides){
    const z=k*(width/2-.72)
    f.box(0,.53,z,length-.55,.085,.86,'#715034')
    for(let i=0;i<count;i++){
      const x=length*((i+.5)/count-.5),h=(eave-.85)*(.37+.18*(i%4))
      f.box(x,.26,z,.09,.55,.58,'#444939')
      f.cyl(x,.76,z,.254,.157,.38,'#aa6447',8)
      f.cyl(x,.94,z,.28,.28,.072,'#bd7956',8)
      f.cyl(x,.97+h/2,z,.033,.076,h,'#665e34',6)
      for(let j=0;j<9;j++){
        const a=i+j*2.4,u=Math.sin(a),v=Math.cos(a),y=.97+h-.046*j
        const stem=[x,y,z],rib=[x+u*.37,y+.26,z+v*.37],tip=[x+u*.65,y-.07,z+v*.65]
        for(const side of sides){
          const edge=[rib[0]+side*.128*v,rib[1]-.095,rib[2]-side*.128*u]
          const colour=shades[(j+i+(side+1)/2)%4]
          leaf(colour,stem,rib,edge)
          leaf(colour,edge,rib,tip)
        }
      }
    }
  }
}
