import {marketLight} from './marketGlazing.js'
import * as THREE from 'three'
import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {marketGrid,marketAngle,aisles,edge,north} from '../../survey/marketSurvey.js'
import {avenues,depth,trussCount,upperShops} from './marketPlan.js'
import {building} from '../../architecture/building.js'
import {face,sides,pi} from '../../architecture/range.js'
import {eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {timber} from '../../architecture/craft/timber.js'
import {scroll,ironBar} from '../../architecture/craft/wrought.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {profile,course} from '../../architecture/geometry/moulding.js'

const evidence='Oxford City Council, Covered Market Heritage Statement, figs 9, 14–16, 21, 24–25. Taunt HT11025, 1909.'
const iron='#344641',oak='#805337',cream='#eedbb7',stone='#d5c19d',slate='#525658'
const lining='#bb7152',paint='#e1c8a3',cast='#ece3ce'
const wood=material('wood',oak),timberPaint=material('paint',paint),shaftPaint=material('iron',iron)
const span=3.04
const survey=()=>site(0,35,...marketGrid(0,35),marketAngle)

function describe(s){
  return building(s,{id:'covered-market/roofs',period:1909,source:evidence,
    inferred:'Scantlings, paint and exact truss stations. Surviving boarding informs the lining colour.',
    width:2*edge,depth:27-north(edge),eaves:7.28,rise:1.83,wall:paint,
    outline:[[-edge,27],[-edge,north(-edge)],[edge,north(edge)],[edge,27]].map(([x,z])=>s.survey(x,z))})
}

// A worked knee is deepest at the seat. A single sweep keeps the two
// arrises continuous from the upright into the underside of the tie.
function knee(f,x,y,z,dx,dz,drop,colour){
  const path=samples(10,t=>{
    const a=t*pi/2,r=1-Math.cos(a)
    return [x+r*dx,y-drop*(1-Math.sin(a)),z+r*dz]
  })
  sweep(f,reliefColour(colour,'paint'),path,[[-.073,-.06],[.073,-.06],[.073,.06],[-.073,.06]],
    {up:dx?[0,0,1]:[1,0,0],closed:true,range:250,scale:t=>1+.36*(2*t-1)**4})
}

function post(f,x,tie,head){
  // Splay the foot for the two strut mortises, keep a shoulder at the head.
  const ring=(y,w)=>[[-w,-.082],[w,-.082],[w,.082],[-w,.082]].map(([u,z])=>[x+u,y,z])
  loft(f,reliefColour(paint,'paint'),[ring(tie+.084,.131),ring(tie+.31,.131),
    ring(tie+.53,.076),ring(head-.29,.076),ring(head-.13,.115),ring(head,.115)],
    {smooth:false,range:250})
}

// Council fig.16. Flanged cast tie, diagonal rods meeting its centre.
// Fig.15 shows pierced scrollwork only at the northern termination.
function ironFrame(f,{ridge,eaves,tie}){
  const section=[[-.1,-.084],[.1,-.084],[.1,-.06],[.02,-.06],[.02,.06],[.1,.06],
    [.1,.084],[-.1,.084],[-.1,.06],[-.02,.06],[-.02,-.06],[-.1,-.06]]
  sweep(f,reliefColour(cast,'paint'),[[-3,tie,0],[3,tie,0]],section,
    {closed:true,caps:true,range:250})
  const bar=(a,h,b,y,width)=>ironBar(f,[[a,h,0],[b,y,0]],{width,depth:width,colour:cast})
  ironBar(f,[[-3,eaves-.16,0],[0,ridge-.16,0],[3,eaves-.16,0]],{width:.114,depth:.114,colour:cast})
  for(const d of sides){
    bar(d*3,tie,d*3,eaves-.16,.116)
    bar(d*2.16,tie,d*3,eaves-.16,.09)
    bar(0,tie,d*2.46,ridge-(ridge-eaves)*.81-.16,.044)
    bar(d*.062,tie,d*.062,ridge-.15,.032)
  }
}

function woodFrame(f,{ridge,eaves,tie,queen}){
  const rake=u=>ridge-.16-(ridge-eaves)*u/3
  const beam=(a,y,b,h,width,depth=.15)=>timber(f,[a,y,0],[b,h,0],{width,depth,colour:material('paint',paint),chamfer:.011,stop:0})
  // Mitre the underside and both external chamfers through the apex.
  const section=[[-.084,-.075],[.084,-.075],[.095,-.064],[.095,.064],
    [.084,.075],[-.084,.075],[-.095,.064],[-.095,-.064]]
  sweep(f,reliefColour(paint,'paint'),[[-3,rake(3),0],[0,rake(0),0],[3,rake(3),0]],section,
    {up:[0,0,1],closed:true,caps:true,range:250})
  beam(-3.08,tie,3.08,tie,.212,.196)
  if(queen)beam(-1.26,rake(1.26)-.095,1.26,rake(1.26)-.095,.156)
  else post(f,0,tie,rake(0))
  for(const d of sides){
    const seat=queen?1.26:0
    if(queen)post(f,d*seat,tie,rake(seat))
    beam(d*3,tie,d*3,rake(3),.154)
    beam(d*seat,tie+.184,d*(queen?2.65:1.5),rake(queen?2.65:1.5),.135)
    beam(d*2.16,3.702,d*2.16,tie,.178,.175)
    beam(d*2.08,3.62,d*2.62,3.62,.147)
    knee(f,d*2.16,tie-.088,0,-d*(queen?1.15:1.63),0,queen?1.29:.88,paint)
  }
}

function principal(f,part,section,stations){
  const {ridge,wyatt}=section
  f.part(part,{x:0,y:(ridge+3.47)/2,width:6.2,height:ridge-3.47,kind:'truss'})
  repeatRelief(f,stations,g=>(wyatt?ironFrame:woodFrame)(g,section))
}

function section(row,index){
  const [start,end,ridge,eaves,kind]=avenues[row][index]
  const wyatt=kind==='wyatt',queen=kind==='queen'
  const part=wyatt?'iron':queen?'queen':'king'
  const sample=row===0&&index===1||row===1&&index===2||row===3&&index===1
  const id=sample?(wyatt?'front':part):'avenue-'+(row+1)+'-'+index
  const bays=trussCount(end-start)
  return {start,end,ridge,eaves,kind,bays,tie:eaves-1.25,wyatt,queen,part,id,x:aisles[row]}
}

function support(f,{wyatt,tie},x){
  if(wyatt){
    f.box(x,(tie-.63)/2,0,.41,tie-.63,.44,material('ashlar',stone))
    const square=(y,w)=>[[-w,-w],[w,-w],[w,w],[-w,w]].map(([u,v])=>[x+u,y,v])
    loft(f,reliefColour(cream,'ashlar'),[square(tie-.65,.22),square(tie-.58,.26),
      square(tie-.51,.26),square(tie-.45,.33),square(tie-.38,.33),
      square(tie-.11,.142),square(tie-.083,.142)],{smooth:false,range:250})
  }else{
    // Fig. 9, HT11025. The iron columns occur less often than the
    // principals. The beam above the capital carries the intermediate
    // feet. Return its shoe up both sides of the painted timber.
    const bearing=retain(f,'market-post')
    bearing.box(x,3.5,0,.34,.052,.34,shaftPaint)
    for(const d of sides){
      bearing.box(x+d*.134,3.613,0,.025,.197,.194,shaftPaint)
      bearing.cyl(x+d*.157,3.636,0,.028,.028,.04,shaftPaint,8,pi/2)
    }
  }
  f.block(x,0,wyatt?.41:.22,.42)
}

function shaft(f){
  revolve(f,reliefColour(iron,'iron'),[[.023,.155],[.136,.155],[.18,.128],[.65,.126],
      [.693,.142],[.735,.142],[.78,.099],[3.22,.073],[3.24,.096],[3.298,.096],
      [3.39,.148],[3.46,.148],[3.49,.165]],{steps:10,creases:[1,3,5,7,9,10,11],range:250})
}

function spandrels(f,eaves){
  const head=eaves-.055
  for(const d of sides){
    knee(f,3*d,head,.08,-d*1.41,0,1.18,cast)
    for(const [u,h,r] of [[2.78,.21,.148],[2.86,.49,.082],[2.45,.108,.068]]){
      scroll(f,{x:d*u,y:head-h,z:.08,radius:r,hand:d,start:pi/2,
        width:.026,depth:.04,colour:cast,to:[d*u,head,.08]})
    }
  }
}

function frames(s,model,q,shafts){
  const {id,part,x,start,end,ridge,eaves,tie,bays,wyatt}=q
  const f=model.elevation(id,face(s,x,end),{width:6.2,base:3.47,top:ridge})
  const stations=samples(bays,t=>({z:(start-end)*t}))
  principal(f,part,q,shafts?stations:[stations[0]])
  if(wyatt&&x===aisles[0]){
    f.box(0,tie,0,1.32,.44,.22,cast)
    f.sign('DEWER LONDON\n1839',0,tie,.12,1.29,.42,cast,iron)
  }
  if(!shafts)return
  if(wyatt)spandrels(face(f,0,start-end),eaves)
  else for(const d of sides){
    const z=(start-end)/2
    f.box(d*2.16,3.622,z,.245,.195,end-start,timberPaint)
    f.box(d*2.16,3.694,z,.293,.059,end-start,timberPaint)
    f.box(d*2.531,3.547,z,.455,.075,end-start,wood)
  }
  for(let j=0;j<=bays;j++){
    const at=face(f,0,stations[bays-j].z)
    if(j%2===0||j===bays)for(const d of sides){
      support(at,q,d*2.16)
      if(!wyatt)shafts.push({x:x+d*2.16,z:end+stations[bays-j].z})
    }
    if(j%3===1)pendant(at,tie)
  }
}

export function marketRoofDetail(part){
  const s=survey(),model=describe(s)
  if(part.startsWith("casement-"))return gallery(s,model,section(0,2),-1)
  frames(s,model,section(...{iron:[0,1],king:[1,2],queen:[3,1]}[part]))
}

function pendant(f,y){
  const metal={ornament:iron}
  f.cyl(0,y-.53,0,.018,.018,1.19,metal)
  f.cyl(0,y-1.15,0,.062,.31,.19,metal,8)
  f.cyl(0,y-1.4,0,.247,.158,.39,{gas:'#ffe8ba'},8)
  f.cyl(0,y-1.64,0,.19,.072,.095,metal,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    f.beam(.246*Math.sin(a),y-1.205,.246*Math.cos(a),.16*Math.sin(a),y-1.595,.16*Math.cos(a),.021,metal)
  }
}

function gallery(s,model,q,d){
  const {x,id,start,end,bays}=q,len=end-start
  const g=model.elevation(id+(d<0?'-west':'-east'),face(s,x+d*2.54,(start+end)/2,-d*pi/2),
    {width:len,base:3.51,top:4.86,wall:paint,skin:true})
  const pitch=len/(2*bays)
  for(let j=0;j<2*bays;j++){
    const spec={id:'casement-'+j,kind:'casement',x:(j+.5)*pitch-len/2,
    y:4.18,width:pitch-.099,height:1.13,lights:3,rows:2,sill:false,trim:cream,bars:1}
    if(x===aisles[0]&&q.kind==='gallery')marketLight(g,spec)
    else g.opening(spec)
  }
  const cap=profile(0,0).projection(.07).ovolo(.048,.06).fillet(.032).projection(.041).fillet(.037)
  for(const y of [3.477,4.776])course(g,reliefColour(cream,'paint'),[[-len/2,y,0],[len/2,y,0]],cap.points)
  g.box(0,5.08,-.23,len,.52,.56,paint)
  g.box(0,5.31,-.03,len,.095,.34,cream)
}

// A pair of troughs, one each side of the party board. The aisle
// sections change height independently. Keep the two beds and their
// lining separate through those steps. Hidden valley profile inferred.
const leadValley=stockSection('market-valley',[
  [-.5,.5],[-.5,-.42],[.5,-.5],[.5,.37],[.416,.33],[.388,-.32],[-.387,-.27],[-.414,.5]
])(material('lead','#686962'))

export function marketRoofs(){
  const s=survey(),model=describe(s)
  const mullions=retain(s,'market-aisle-lights')
  const shafts=[]
  const glass=new THREE.MeshBasicMaterial({color:'#cfdfdf',side:THREE.DoubleSide,transparent:true,opacity:.28,depthWrite:false})
  glass.forceSinglePass=true
  function panes(x,y,z,w,h,angle){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,Math.ceil(w/2),1),glass)
    m.rotation.y=angle
    m.position.set(x,y,z)
    s.add(m)
  }
  for(const [row,sections] of avenues.entries())for(const index of sections.keys()){
    const q=section(row,index)
    const {x,start,end,ridge,eaves,kind,wyatt,queen,bays,tie}=q
    const z=(start+end)/2,len=end-start,rise=ridge-eaves
    const trim=wyatt?material('iron',cast):timberPaint,low=kind==='low'
    const glazed=kind==='gallery'||kind==='king'
    const pitch=Math.atan(rise/span)
    frames(s,model,q,shafts)
    roofPlanes(s,{wings:[{x,z,y:eaves+.07,width:len,depth:2*span,yaw:pi/2,rise}],
      colour:material('slate',slate),thickness:.18,lining:wyatt?'#544537':lining})
    for(const d of sides){
      const X=t=>x+d*t,back=depth(x,d),run=(back-3)/2
      // Keep the ridge, lifting the inferred plate over the occupied
      // first avenue. The store partitions meet a flat boarded soffit.
      const rooms=upperShops.filter(b=>b.x===x&&b.d===d&&b.z>start&&b.z<end)
      const plate=rooms.length?4.94:4.45,pitchRise=5.44-plate
      roofPlanes(s,{wings:[{x:X(3+run),z,y:plate,width:len,depth:2*run,yaw:pi/2,rise:pitchRise}],
        colour:material('slate',slate),thickness:.14,lining:oak})
      const fill=(a,b)=>s.box(X(3+run),4.02,(a+b)/2,run*2,.78,b-a,material('wood','#73543c'))
      if(rooms.length){
        const first=rooms[0],last=rooms.at(-1)
        fill(start,first.z-first.len/2)
        fill(last.z+last.len/2,end)
      }else fill(start,end)
      for(const v of [start,end])s.gable(X(3+run),plate-.07,v,.14,pitchRise,run*2,wood,pi/2)
      s.box(X(back-.147),plate-.042,z,len,.188,.292,leadValley,d*pi/2)
      s.box(X(back-.141),plate-.169,z,len,.092,.278,material('wood',oak),d*pi/2)
      eavesGutter(face(s,X(3),z,d*pi/2),len,eaves-.035,.142)
      s.box(X(1.5),ridge-rise/2-.21,z,.145,.185,len,wyatt?wood:trim,0,-d*pitch)
      s.box(X(3),eaves,z,.2,.22,len,trim)
      s.box(X(3),5.43,z,.21,.21,len,trim)
      if(wyatt){
        for(let j=0;j<8;j++)s.box(X(3),5.45+j*(eaves-5.39)/8,z,.17,.054,len,{ornament:oak},0,d*.52)
      }else if(queen&&d===1){
        // The east return has an arcade of shuttered openings with
        // vertical louvres over horizontal boards (fig. 25).
        for(let j=0;j<10;j++)s.box(X(2.63),3.63+j*.183,z,.16,.199,len,stone,0,d*.42)
        for(let j=0;j<bays*10;j++)s.box(X(3),(eaves+5.42)/2,start+(j+.5)*len/(10*bays),.18,eaves-5.42,.17,trim,.7)
        for(let j=0;j<=bays;j++){
          const v=start+j*len/bays
          s.box(X(2.52),4.43,v,.15,1.92,.145,trim)
          for(const k of sides)if(j+k>=0&&j+k<=bays)knee(s,X(2.49),5.28,v,0,k*len/(2*bays),1.35,trim)
        }
        s.box(X(2.54),5.31,z,.24,.17,len,trim)
      }else if(!glazed&&!queen){
        panes(X(3),(eaves+5.42)/2,z,len,eaves-5.42,pi/2)
        for(let j=0;j<2*bays;j++)mullions.box(X(3),(eaves+5.42)/2,start+j*len/(2*bays),.096,eaves-5.42,.08,trim)
      }
      if(glazed||queen&&d<0)gallery(s,model,q,d)
      else if(!queen){
        panes(X(2.6),4.45,z,len,1.77,pi/2)
        for(const y of [3.62,low?4.45:4.86,5.29])s.box(X(2.6),y,z,.13,.1,len,trim)
        for(let j=0;j<=bays*4;j++)s.box(X(2.6),4.45,start+j*len/(bays*4),.12,1.77,j%2?.04:.09,trim)
      }
      s.box(X(2.16),tie,z,.19,.23,len,trim)
    }
    for(const v of [start,end]){
      s.gable(x,eaves,v,.12,rise,2*span,wood,Math.PI/2)
      sweep(s,reliefColour(cream,'paint'),[[x-span,eaves,v],[x,ridge,v],[x+span,eaves,v]],
        [[-.09,-.09],[.09,-.09],[.09,.09],[-.09,.09]],{up:[0,0,1],closed:true,caps:true,range:250})
      for(const d of sides)mullions.box(x+d*3,eaves-.106,v,.152,.24,.16,trim)
      panes(x,(tie+eaves)/2,v,6,eaves-tie,0)
      for(let i=-5;i<=5;i++)s.box(x+i*.53,(tie+eaves)/2,v,.069,eaves-tie,.13,trim)
      s.box(x,eaves,v,6,.16,.15,trim)
    }
  }
  repeatRelief(s,shafts,shaft)
}
