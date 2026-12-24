import {carving} from '../../architecture/ornament/relief.js'
import {posedStatue} from '../../architecture/ornament/figureRelief.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {face,pitch,slate} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

const stone='#c9b28a',trim='#dbc79e',shade='#a18b6e',ashlar='#bba681'
const dark='#302f29',iron='#383a35',lead='#666560',green='#28433c'
const sides=[-1,1],pi=Math.PI
const a=-7109,b=-9916,angle=1.004,c=Math.cos(angle),s=Math.sin(angle)

// OS 25 inch SP 439 164, Vanbrugh's Grand Bridge (NHLE 1052917).
// EA 1 m DSM along its axis, from the park down to the palace side.
// The DTM drops to lake level through the centre of the crossing.
const levels=[[-60,22.93],[-45,23.14],[-25,23.78],[-6,24.52],[0,24.46],
  [16,23.92],[37,23.36],[49,23.21],[60,23.16]]
function surface(x){
  for(let i=1;i<levels.length;i++){
    const [u,h]=levels[i-1],[v,H]=levels[i]
    if(x<=v)return h+(x-u)*(H-h)/(v-u)
  }
  return levels.at(-1)[1]
}
export function blenheimDeck(A,B){
  const x=c*(A-a)+s*(B-b),z=c*(B-b)-s*(A-a)
  if(Math.abs(x)>60||Math.abs(z)>5.86)return null
  return Math.max(surface(x),heightAt(...world(A,B)))
}

// Ring of cut stones around a circular opening. The spandrel sits
// behind the projecting voussoirs. Negative springs lie below water.
function arch(f,x,y,z,r,half,top,depth,thick,n){
  const sweep=Math.asin(half/r),step=2*sweep/n
  for(let i=0;i<n;i++){
    const t=(i+.5)*step-sweep,xx=x+r*Math.sin(t),yy=y+r*Math.cos(t)
    const w=2*r*Math.tan(step/2)
    f.box(xx,yy,z,w+.012,thick,depth,i%2?ashlar:stone,0,-t)
    const l=x+r*Math.sin(t-step/2),u=x+r*Math.sin(t+step/2)
    const low=yy+thick*.24
    if(top>low)f.box((l+u)/2,(top+low)/2,z,u-l+.02,top-low,depth-.16,stone)
  }
}
function blind(f,x,y,z,r,h,side){
  f.box(x,y+h/2,z,2*r,h,.09,dark)
  f.cyl(x,y+h,z,r,r,.09,dark,20,0,pi/2)
  for(const k of sides)f.box(x+k*(r+.12),y+h/2,z+side*.04,.23,h,.21,trim)
  for(let j=-5;j<=5;j++){
    const t=j*pi/11
    f.box(x+(r+.12)*Math.sin(t),y+h+(r+.12)*Math.cos(t),z+side*.04,(r+.12)*.295,.24,.2,trim,0,-t)
  }
}
function grandBridge(){
  const f=site(0,0,a,b,angle),lake=12.88-f.height
  // Both elevations, including the submerged side arches, follow the
  // 2011 Getty lake view. Balusters from Historic Houses' repair view.
  arch(f,0,lake-7.73,0,16.22,14.6,lake+10.96,11.72,1.37,51)
  for(const side of sides){
    arch(f,side*35,lake-.1,0,3.51,3.51,lake+9.71,11.72,.79,21)
    for(const [x,w,h] of [[23.05,16.95,10.6],[42.75,8.55,9.72],[53.5,13,9.67]]){
      f.box(side*x,lake+(h-2)/2,0,w,h+2,11.55,stone)
    }
    for(const k of sides){
      const x=side*22.8,z=k*9.87
      f.box(x,lake+4.94,k*7.78,6.52,12.19,4.21,stone)
      for(const [h,w,d] of [[.26,6.82,.52],[6.52,6.94,.48],[7.06,7.15,.34],[11.24,7.01,.4]]){
        f.box(x,lake+h,k*7.83,w,d,4.61,trim)
      }
      blind(f,x,lake+1.23,z,.86,2.56,k)
      f.box(x,lake+8.72,z,1.51,1.95,.14,dark)
      for(const j of sides){
        f.box(x+j*1.02,lake+8.71,z,.42,2.09,.4,trim)
        f.box(x+j*1.19,lake+6.03,z,.41,.71,.54,ashlar)
        f.box(x+j*2.41,lake+6.03,z,.41,.71,.54,ashlar)
      }
      f.box(x,lake+9.84,z,2.8,.44,.48,trim)
      f.box(x,lake+10.2,z,.58,.72,.52,trim)
      blind(f,side*16.74,lake+3.87,k*5.84,1.03,.25,k)
      f.cyl(side*27.41,lake+8.23,k*5.83,.67,.67,.29,trim,16,0,pi/2)
      f.cyl(side*27.41,lake+8.23,k*6,.39,.39,.12,dark,16,0,pi/2)
      for(let j=0;j<14;j++)f.box(side*41.81,lake+.35+j*.67,k*5.82,1.13,.61,.29,ashlar)
      for(const t of [.43,.9]){
        f.box(side*16.22*Math.sin(t),lake-7.73+16.22*Math.cos(t),k*5.89,.62,2.72,.64,trim,0,-side*t)
      }
    }
  }
  for(let i=-60;i<60;i++){
    const x=i+.5,y=surface(x)-f.height,slope=Math.atan(surface(i+1)-surface(i))
    f.box(x,y-.57,0,1.015,1.14,11.64,'#ac9675',0,slope)
    for(const k of sides){
      const z=k*5.69
      f.box(x,y-.61,z,1.015,1.54,.57,stone,0,slope)
      f.box(x,y+.21,z,1.015,.21,.7,trim,0,slope)
      f.box(x,y+1.08,z,1.01,.18,.66,trim,0,slope)
      if(Math.abs(x)<15||Math.abs(x)>43){
        for(const j of sides){
          f.cyl(x+j*.25,y+.51,z,.156,.11,.43,trim,8)
          f.cyl(x+j*.25,y+.844,z,.124,.086,.33,stone,8)
        }
      }else f.box(x,y+.64,z,1.015,.76,.51,stone,0,slope)
    }
  }
  for(const k of sides)f.obstacle(0,k*5.69,120,.58)
}

// Hawksmoor's Woodstock Gate, 1723 (NHLE 1203507). OS Triumphal
// Arch, not the Park Street entrance to the forecourt. EA DSM attic
// c.11 m. Proportions from Geograph 3401692. Relief simplified and
// weathered inscription panel left unlettered.
function woodstockGate(){
  const f=site(0,0,-6736,-10216,-.31)
  arch(f,0,4.48,0,1.97,1.97,7.43,3.24,.43,25)
  for(const k of sides){
    f.box(k*3.02,3.51,0,2.34,7.97,2.95,stone)
    f.block(k*3.02,0,2.34,4.48)
    f.box(k*1.9,4.46,0,.34,.24,3.48,trim)
    for(const j of sides){
      const z=j*1.79
      f.box(k*3.06,.83,z,2.62,2.33,1.01,stone)
      f.box(k*3.06,1.06,z+j*.51,2.04,.98,.08,shade)
      f.box(k*3.06,1.06,z+j*.56,1.91,.86,.08,trim)
      for(const h of [.24,1.84,2.02,7.58,8.35,8.63])f.box(k*3.06,h,z,2.84,.16,1.21,trim)
      for(const u of [2.34,3.78]){
        const x=k*u
        f.cyl(x,4.56,z,.239,.317,4.68,stone,16)
        for(const h of [2.16,2.29,6.79,7.27])f.cyl(x,h,z,.374,.384,.127,trim,16)
        f.cyl(x,7.06,z,.432,.253,.44,trim,12)
        for(const l of sides)f.cyl(x+l*.277,7.16,z+j*.264,.128,.128,.176,shade,10,0,pi/2)
      }
      f.box(k*3.06,7.96,z,2.51,1.31,1.03,stone)
      for(let i=0;i<7;i++)f.box(k*(1.92+i*.38),8.18,z+j*.58,.19,.21,.21,trim)
    }
    // Lower wings and the pair of timber doors.
    for(let i=0;i<9;i++)f.box(k*6.58,i*.47+.03,0,5.01,.452,1.43,i%3?stone:ashlar)
    f.box(k*6.58,4.11,0,5.16,.27,1.62,trim)
    f.cyl(k*9,1.95,0,.72,.72,4.56,stone,20)
    for(const h of [.26,3.19,4.18])f.cyl(k*9,h,0,.83,.83,.19,trim,20)
    f.block(k*6.78,0,5.72,1.61)
    for(const j of sides){
      blind(f,k*5.96,0,j*.733,.64,1.99,j)
      f.box(k*5.96,1,j*.82,1.19,2,.09,green)
      for(const h of [.55,1.48])f.box(k*5.96,h,j*.89,.87,.73,.088,'#334a3d')
      f.ball(k*5.96,2.94,j*.88,.26,.35,.23,trim)
    }
  }
  f.box(0,7.95,0,8.41,1.29,3.23,stone)
  f.box(0,8.71,0,8.82,.26,3.51,trim)
  f.box(0,9.79,0,5.35,2.01,2.98,stone)
  for(const k of sides){
    f.box(0,9.77,k*1.53,4.25,1.04,.14,trim)
    f.cyl(0,6.99,k*1.68,.38,.22,.84,ashlar,6)
    f.ball(0,7.1,k*1.97,.24,.34,.17,trim)
  }
  f.box(0,10.87,0,5.91,.27,3.38,trim)
  f.box(0,5.92,0,.056,.89,.056,iron)
  f.cyl(0,5.36,0,.19,.14,.39,iron,8)
}

function railing(f,x,z,w,h){
  for(const y of [.24,h*.74,h*.91])f.box(x,y,z,w,.063,.057,iron)
  const n=Math.ceil(w/.18)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    f.box(u,h/2,z,.035,h,.035,iron)
    f.cyl(u,h+.056,z,.004,.059,.18,iron,5)
  }
  f.obstacle(x,z,w,.1)
}

// Hensington Gate, NHLE 1368005, including late C19 iron leaves.
// OS at entrance to the avenue. Vase forms and swept rail lengths
// estimated from the Historic England entrance photograph.
function gatePier(f,k,outer){
  const width=outer?1.39:2.91,z=outer?-5.12:0,x=k*(outer?15.44:4.21)
  const p=face(f,x,z+width/2),wall=material('ashlar',ashlar)
  const name=(outer?'post-':'pier-')+(k<0?'north':'south')
  const model=building(p,{id:'woodstock/hensington-'+name,period:1905,
    source:'OS 25-inch SP4416NE, NHLE 1368005',inferred:'Vases, swept railing lengths and rustication',
    width,depth:width,eaves:outer?3.205:6.695,wall,base:outer?-.025:-.52})
  p.block(0,-width/2,width,width)
  if(outer){
    const post=model.elevation('road',p)
    for(let i=0;i<9;i++){
      const w=i%2?1.27:1.39,y=.15+i*.36
      post.part('course-'+i,{kind:'course',x:0,y,width:w,height:.349,depth:w})
      post.box(0,y,-width/2,w,.349,w,stone)
    }
    return
  }
  p.box(0,1.77,-width/2,2.53,4.58,2.53-2*facingDepth,wall)
  for(const j of sides){
    const plane=face(f,x,z+j*1.265,j<0?pi:0)
    const side=model.elevation(j<0?'road':'park',plane,{skin:true,width:2.53,top:4.06})
    for(const l of sides){
      const u=l*1.2
      side.part('column-'+l,{kind:'column',x:u,y:1.91,width:.84,height:4.32})
      side.cyl(u,.37,-.065,.55,.55,1.24,stone,8)
      for(let i=0;i<10;i++)side.cyl(u,1.12+i*.28,-.065,.39,.42,.261,i%2?ashlar:stone,12)
      side.cyl(u,3.91,-.065,.57,.42,.33,trim,8)
    }
    const attic=model.elevation(j<0?'road-attic':'park-attic',face(plane,0,-.185),{width:2.16,base:4.41})
    attic.part('panel',{kind:'panel',x:0,y:4.94,width:.55,height:.68})
    attic.box(0,4.94,.01,.55,.68,.08,dark)
    attic.part('upper',{kind:'panel',x:0,y:6.14,width:.32,height:.53})
    attic.box(0,6.14,-.27,.32,.53,.09,shade)
  }
  for(const [y,w,h] of [[.29,3.42,.39],[4.1,3.64,.24],[4.34,3.92,.22],[4.96,2.16,1.1],
    [5.57,2.43,.21],[6.11,1.6,.91],[6.62,1.87,.15]])f.box(x,y,0,w,h,w,stone)
  for(const j of sides){
    f.cyl(x+j*1.36,4.75,0,.33,.33,1.98,trim,12,0,pi/2)
    f.beam(x+j*1.47,4.83,0,x+j*.86,5.54,0,.31,stone)
  }
  f.cyl(x,7.06,0,.63,.23,.82,trim,12)
  for(let i=0;i<8;i++)f.ball(x+.4*Math.cos(i*pi/4),7.61,.4*Math.sin(i*pi/4),.28,.38,.28,stone)
  f.ball(x,7.95,0,.39,.48,.39,trim)
}

function hensington(){
  const f=site(0,0,-6238,-10065,1.02)
  for(const k of sides){
    gatePier(f,k,false)
    gatePier(f,k,true)
    // Open leaves lie parallel to the carriageway.
    const leaf=site(0,0,...f.point(k*2.48,1.22),1.02+pi/2)
    railing(leaf,0,0,2.46,2.65)
    for(let i=0;i<4;i++){
      const r=site(0,0,...f.point(k*(5.8+i*2.41),-i*i*.32),1.02-k*Math.atan((2*i+1)*.32/2.41))
      const w=Math.hypot(2.41,(2*i+1)*.32)
      r.box(k*w/2,.11,0,w,.61,.42,ashlar)
      railing(r,k*w/2,0,w,1.98)
    }
  }
}

// F. B. Osborn, 1876–77, HER 1031481. The catalogue pin is on the
// road. Follow the named OS footprint inside plot 69 and EA DSM T ridges.
// Pediments and porch from the entrance view. Rear offices conjectural.
function lodge(){
  const f=site(0,0,-6236,-10046,1.01)
  function wing(id,s,w,d,ends){
    s.w=w
    const part=streetRange({id:'woodstock/hensington-lodge-'+id,period:1905,
      source:'OS 25-inch plot 69, HER 1031481, EA 1 m DSM',inferred:'Rear offices and joinery',
      depth:d,eaves:4.07,wall:material('ashlar',stone),gableEnds:ends,
      roof:{kind:'pitched',rise:1.76,cover:material('slate',slate)}},s)
    for(const k of ends){
      const end=part.ends[k]
      end.box(0,4.17,.11,d+.46,.19,.27,trim)
      for(const j of sides)end.beam(j*(d/2+.21),4.17,.16,0,5.97,.16,.23,trim)
      end.opening({id:'light',kind:'casement',x:0,y:2.22,width:1.29,height:2.07,lights:2,rows:3})
    }
    return part.front
  }
  // Stop both returns at the central walls. Only the cross roof
  // continues over the centre of the lodge.
  const entry=wing('main',face(f,-.55,4.91),12.17,6.1,sides)
  entry.door({id:'entry',x:-4,width:1.19,height:2.6,paint:green})
  const cross=face(f,0,2.6,pi/2)
  wing('garden',face(cross,-4.475,2.885),4.33,5.77,[-1])
  wing('road',face(cross,5.215,2.885),2.85,5.77,[1])
  pitch(cross,.74,4.07,0,6.1,5.77,1.76,slate,stone,[])
  for(const [p,w,d] of [[face(f,-.55,1.86),12.17,6.1],[cross,13.28,5.77]]){
    p.box(0,.31,0,w+.21,.41,d+.21,ashlar)
    p.box(0,3.98,0,w+.34,.26,d+.34,trim)
  }
  const front=face(f,-6.76,1.86,-pi/2)
  front.box(0,.19,.84,6.46,.28,1.85,trim)
  for(const k of sides){
    front.cyl(k*2.48,2.17,1.4,.19,.25,3.87,stone,14)
    for(const h of [.42,3.82])front.box(k*2.48,h,1.4,.62,.24,.62,trim)
  }
  front.box(0,4.05,.88,6.46,.33,1.72,trim)
  for(const k of sides){
    f.box(k*2.16,5.42,1.3,1.14,3.15,.87,stone)
    f.box(k*2.16,6.96,1.3,1.43,.22,1.16,trim)
    for(const j of sides)f.cyl(k*2.16+j*.26,7.33,1.3,.174,.209,.62,ashlar,8)
  }
}

// NHLE 1368002 identifies the Duke in Roman dress and the four eagles.
// The pleated skirt, mantle clasp and angle of the baton are inferred.
function caesar({joint,loft,oval,surface}){
  joint(0,.91)
  for(const k of sides){
    const x=.09*k,z=k*.063
    oval('white',x,.049,z+.043,.058,.066,.14)
    loft([[.024,.05,.058,z,x],[.12,.044,.047,z,x],[.35,.067,.076,z*.63,x],
      [.455,.053,.061,z*.45,x],[.77,.086,.104,0,x]],'white',24)
  }
  joint(0,1)
  loft([[.602,.23,.183],[.655,.23,.183],[.961,.156,.134]],'white',96,
    (p,a)=>{p[2]+=.014*Math.cos(14*a)})
  loft([[.868,.16,.133],[.95,.165,.131],[1.046,.154,.127],[1.247,.227,.162],
    [1.339,.215,.143],[1.418,.129,.109],[1.461,.061,.067]],'white',32)
  joint(0,.81)
  surface(24,6,(u,v)=>{
    const a=(u-.5)*pi,r=.118+.165*Math.min(1,6*v)+.032*v+.017*Math.cos(10*a+v)
    return [r*Math.sin(a),1.372-v*(1.106+.09*Math.sin(a)),-r*Math.cos(a)-.051*v,'white']
  })
  oval('white',.175,1.326,.106,.069,.069,.051)
}

// Column of Victory, NHLE 1368002. OS axis and EA DSM square base.
// The DSM omits the shaft: use the recorded 41 m overall height
// and proportions in Wikimedia Commons, Blenheim Column of Victory.
// The lead figure, trophies and fluting are simplified at this scale.
function victory(){
  const f=site(0,0,-7480,-10495,-.567)
  f.block(0,0,7.48,7.48)
  for(const [y,w,h,col] of [[.19,7.48,1.16,ashlar],[1.33,6.55,1.26,stone],
    [2.01,6.86,.27,trim],[4.87,5.62,5.58,stone],[7.68,6.3,.36,ashlar],
    [7.99,7.03,.37,trim],[8.37,6.43,.4,stone],[8.72,5.12,.39,ashlar],
    [34.07,4.35,.59,stone],[34.52,4.19,.35,trim],[35,3.1,.63,ashlar]]){
    f.box(0,y,0,w,h,w,col)
  }
  for(let i=0;i<4;i++){
    const face=site(0,0,-7480,-10495,-.567+i*pi/2)
    face.box(0,4.86,2.825,4.83,4.75,.12,trim)
    face.box(0,4.86,2.897,4.61,4.53,.047,stone)
    railing(face,0,7.54,15.08,2.17)
    for(let j=-3;j<=3;j++)face.box(j*2.51,1.07,7.54,.077,2.31,.077,iron)
  }
  for(const [y,r,R,h] of [[9.04,2.52,2.52,.33],[9.39,2.11,2.41,.41],
    [9.71,2.25,2.25,.23],[21.02,1.48,1.98,22.49],[32.4,1.64,1.64,.31],
    [32.83,1.55,1.54,.63],[33.36,1.97,1.54,.49],[33.72,2,2,.19]]){
    f.cyl(0,y,0,r,R,h,stone,32)
  }
  for(let i=0;i<24;i++){
    const x=Math.sin(i*pi/12),z=Math.cos(i*pi/12)
    f.beam(1.97*x,9.88,1.97*z,1.47*x,32.22,1.47*z,.125,trim)
  }
  // Four corner eagles with spread wings.
  for(const k of sides)for(const l of sides){
    const g=carving(face(f,1.22*k,1.22*l,Math.atan2(k,l)),{y:35.3,colour:lead,range:1600})
    g.skin([[.05,.13,.12,-.16],[.26,.23,.24,-.07],[.59,.32,.26,.01],
      [.84,.24,.198,.035],[.95,.126,.14,.062],[1.08,.138,.153,.096],[1.15,.04,.042,.11]]
      .map(([y,w,d,z])=>Array.from({length:10},(_,i)=>[w*Math.sin(i*pi/5),y,z+d*Math.cos(i*pi/5)])),
      true,true,true)
    g.tube([[0,1.04,.22],[.083*k,1.03,.35],[.088*k,.945,.355]],.063,{scale:t=>1-.78*t})
    for(const j of sides){
      g.tube([[j*.12,.32,0],[j*.144,.041,.015],[j*.158,.024,.19]],.052)
      for(let i=0;i<7;i++){
        const tip=.99-i*.062
        g.tube([[j*.16,.67,-.02],[j*.496,.86-i*.058,-.096],[j*tip,1.07-i*.135,-.182]],
          .104,{scale:t=>1-.88*t*t,caps:true})
      }
    }
  }
  f.cyl(0,35.55,0,1.07,1.13,.66,shade,12)
  const {onPanel}=posedStatue(f,{x:0,y:35.88,z:0,height:4.22,look:.124,yaw:-.08,
    hands:[[-.4,1.741,.204],[.104,.851,.197]],colour:lead,dress:caesar,range:1600,detail:0})
  // Both ends pass through the same transform as the raised right hand.
  f.beam(...onPanel([-.48,1.581,.236]),...onPanel([-.23,2.081,.136]),.12,dark)
}

export function hensingtonGate(){
  hensington()
  lodge()
}

export function blenheimPark(){
  grandBridge()
  woodstockGate()
  hensingtonGate()
  victory()
}
