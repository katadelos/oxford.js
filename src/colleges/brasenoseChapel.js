import {perimeter} from '../architecture/geometry/perimeter.js'
import {parcel,lawn,surround} from '../landscape/cover.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {run,face,pitch,pi,sides,lead,slate,oak,iron,groundLevel} from '../architecture/range.js'
import {facingDepth} from '../core/facade.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {carving} from '../architecture/ornament/relief.js'
import {shield,carvedFace} from '../architecture/ornament/sculpture.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'

const honey='#c7aa7e',cream='#dfc89e',shade='#a88d66'
const wall=material('ashlar',honey),trim=material('ashlar',cream)
const edge=new Color(cream),bed=new Color(honey),hollow=new Color(shade)
const source='OS 25-inch, EA 1 m DSM sections. Google Street View Aug 2018 (592.68,198.82 and 581.59,196.07).'
const rectangle=(x,y,r,h)=>[[x-r,y],[x-r,y+h],[x+r,y+h],[x+r,y]]
const oval=(x,y,a,b,n=24)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(2*pi*i/n),y+b*Math.sin(2*pi*i/n)])
const cusp=[[0,1],[.31,.89],[.51,.69],[.55,.53],[.5,.44],[.68,.48],[.87,.37],[.97,.2],[1,0]]
function lancet(x,y,r,t,h){
  const half=k=>cusp.map(([u,v])=>[x+k*r*u,t-h+h*v])
  return [[x-r,y],...half(-1).reverse(),...half(1).slice(1),[x+r,y]]
}
function sweep(f,path,profile,c=edge){
  const quad=mouldings(f)
  section(path,profile,(...p)=>quad(c,...p))
}
function range(id,s,depth,eaves,rise,inferred,stone=wall){
  const width=s.w,r=width/2,d=depth/2,j=facingDepth
  const model=building(s,{id,width,depth,eaves,wall:stone,base:-1,period:1914,source,inferred,roof:{rise}})
  s.box(0,(eaves-1)/2,-d,width-2*j,eaves+1,depth-2*j,stone)
  s.block(0,-d,width,depth)
  const front=model.elevation('front',s,{skin:true})
  const back=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const [left,right]=sides.map(k=>model.elevation(k>0?'right':'left',face(s,k*r,-d,k*pi/2),
    {width:depth-2*j,top:id==='brasenose/chapel'?11.08:eaves,skin:true}))
  if(rise)pitch(s,0,eaves,-d,width,depth,rise,slate,stone,id==='brasenose/chapel'?[]:sides)
  return {front,back,left,right,model}
}

// The glass is one continuous leaded sheet behind the tracery. A single
// stone face with through cuts keeps the slender webs between the petals.
function pierced(f,id,x,bottom,w,h,holes,lights,rise=0,pointed=true,arris=.032){
  const r=w/2,y=bottom+h/2,t=bottom+h
  f.opening({id,x,y,width:w,height:h,kind:'tracery',rise,lights,bars:0,trim},item=>{
    const sheet={...item,kind:'square',rise:0,lights:1,bars:0,rows:Math.round(h/.34),
      width:w-.04,height:h-.04,sill:false,record:f.describe&&item}
    f.box(x,y,-.021,w-.04,h-.04,.06,{window:sheet})
  })
  const g=face(f,x,0),{plane,bevel}=stoneTrace(mouldings(g))
  const outline=rectangle(0,bottom,r,h)
  plane(bed,-.025,outline,holes)
  for(const hole of holes){
    const rebate=insetContour(hole,arris)
    bevel(edge,hole,-.025,rebate,-.071)
    bevel(hollow,rebate,-.071,rebate,-.145)
  }
  if(rise){
    const curve=archPath(0,t-rise,r,rise,pointed)
    for(const k of sides)plane(bed,.013,[...curve.filter(([u])=>k*u>=0),[k*r,t]])
  }
  const path=rise?[[-r,bottom],...archPath(0,t-rise,r,rise,pointed),[r,bottom]]:outline
  sweep(g,path,[[0,-.027],[0,.026],[.034,.052],[.075,.052],[.095,.012],[.123,.075],[.15,.075],[.15,-.01]])
  g.box(0,bottom-.05,.049,w+.31,.113,.226,trim)
}

// Parker, A B C of Gothic Architecture, singles out the ovals here.
// East rose, read clockwise from the August panorama. Eight cusped
// petals round the eye, and a second little pierced field at either side.
function eastRose(f){
  const holes=[],cy=9.12
  for(let i=-2;i<=2;i++)holes.push(lancet(i*1.034,2.93,.466,7.68+.095*i*i,.81))
  holes.push(oval(0,cy,.406,.347))
  for(let i=0;i<8;i++){
    const a=i*pi/4,s=Math.sin(a),c=Math.cos(a)
    const petal=lancet(0,.51,.335,1.324,.46).map(([x,y])=>[x*Math.min(1,y),y])
    holes.push(petal.map(([u,v])=>[u*c+v*s,cy+.92*(v*c-u*s)]))
  }
  for(const k of sides){
    const mirror=p=>p.map(([u,v])=>[u*k,v])
    holes.push(mirror([[1.09,7.91],[1.33,8.15],[1.5,8.47],[1.65,8.25],[1.89,8.08],[1.57,7.78],[1.51,7.54],[1.35,7.78]]),
      mirror([[1.72,8.92],[1.86,9.13],[2.03,8.99],[2,8.85],[2.15,8.88],[2.23,8.65],[2.1,8.36],[1.86,8.56]]),
      mirror([[.25,7.79],[.82,7.95],[.57,7.61]]))
  }
  pierced(f,'rose',0,2.77,5.47,8.22,holes,5,3.69,true,.046)
}

function band(f,y,h=.135,d=.18){
  f.course({y,height:h,z:d*.25,depth:d,material:trim})
}
function festoon(f,x,y,z,w){
  const g=carving(f,{x,y,z,colour:'#b0956c',range:84})
  const arc=Array.from({length:13},(_,i)=>[w*(i/12-.5),-.189*Math.sin(i*pi/12),.014])
  g.tube(arc,.076,{steps:5,scale:t=>.5+.62*Math.sin(t*pi)})
  for(let i=0;i<13;i+=2)g.oval(...arc[i],.079,.094,.082,5)
}
const listel=[[0,-.02],[0,.09],[.063,.15],[.117,.15],[.117,.083],[.211,.18],[.255,.18],[.255,-.02]]
function finial(f,x,y,z,scale=1){
  const rows=[[0,.203],[.17,.194],[.28,.119],[.44,.196],[.57,.16],[.63,.089],[.754,.136],[.891,.084],[1.03,.022]]
  for(let i=1;i<rows.length;i++){
    const [a,b]=rows[i-1],[u,v]=rows[i]
    f.cyl(x,y+scale*(a+u)/2,z,scale*v,scale*b,scale*(u-a),trim,8)
  }
}
function gableEnd(f,east){
  const top=east?15.24:15.66
  const side=k=>Array.from({length:14},(_,i)=>{
    const t=i/13
    return [k*5.8*t,top-(top-11.74)*(east?1-(1-t)**1.64:t)]
  })
  const cap=[...side(-1).reverse(),...side(1).slice(1)]
  carving(f,{colour:honey}).slab([[-5.8,11.08],...cap,[5.8,11.08]],-.46,.46)
  sweep(f,cap,listel)
  if(east){
    const arch=archPath(0,7.13,3.16,4.92,true,22)
    const path=[[-5.81,9.34],...arch.filter(([,y])=>y>=9.34),[5.81,9.34]]
    sweep(f,path,listel)
    sweep(f,path,[[.21,.08],[.37,.28],[.48,.28],[.49,-.02]],bed)
    for(const k of sides){
      const g=carving(f,{z:.23})
      g.tube(Array.from({length:27},(_,i)=>{
        const t=i/26,a=t*2.51*pi,r=.48-.401*t
        return [k*(.736-r*Math.cos(a)),11.727+r*Math.sin(a),.036]
      }),.108)
      festoon(f,2.32*k,12.16,.051,1.52)
      festoon(f,4.336*k,8.942,.036,1.47)
    }
    shield(f,{y:12.91,z:.106,size:1.29,colour:'#c5c4b7',charge:g=>{
      const black=g.child(0,0,.017,1,0,.23)
      black.slab([[-.346,.356],[-.345,.209],[.237,-.331],[.3,-.209]],0,.026)
      black.oval(.17,.223,0,.064,.067,.031)
    }})
  }
  for(const k of sides){
    const x=5.52*k
    f.box(x,5.48,-.036,.832,12.67,.694,wall)
    for(const y of [.64,8.77,9.43,11.81])f.box(x,y,-.023,.978,.175,.871,trim)
    if(east)finial(f,x,11.88,-.02,1.52)
    else{
      f.cyl(x,13.4,-.02,.026,.391,3.12,trim,8)
      for(let i=0;i<7;i++){
        const w=.36-i*.044
        for(const j of sides)f.ball(x+j*w,12.09+.391*i,-.024,.09,.104,.088,cream)
      }
    }
  }
  finial(f,0,top+.088,.001,1.509)
  band(f,.453,.46,.33)
  band(f,.787,.138,.41)
  band(f,2.565,.188,.336)
}

// In Wallman's Deer Park view (Brasenose College 14266) the flat head
// contains two circles and a little pointed diamond above four lights.
// Below it the oak door sits inside a broken curved pediment.
function porch(f){
  const holes=[-1.5,-.5,.5,1.5].map(i=>lancet(i*.841,5.13,.365,8.47,.547))
  for(const k of sides)holes.push(oval(k*.841,8.857,.397,.397))
  holes.push([[0,8.512],[-.24,8.873],[0,9.246],[.24,8.873]])
  pierced(f,'porch-head',0,5.01,3.62,4.394,holes,4)
  const y=groundLevel(f,0,.18)+.16
  f.aperture({x:0,width:2.106,base:y,top:y+3.72,part:'chapel-door'})
  const door=[[-1.053,y],...archPath(0,y+2.667,1.053,1.053,false),[1.053,y]]
  const g=carving(f,{colour:oak})
  g.slab(door,-.143,.089)
  for(const k of sides){
    const p=door.filter(([x,v])=>x*k>=0&&v>y)
    stoneTrace(mouldings(f)).plane(bed,0,[...p,[1.053*k,y+3.72]])
    f.box(1.433*k,y+.295,.272,.54,.635,.758,trim)
    f.cyl(1.433*k,y+1.961,.316,.17,.207,2.74,trim,14)
    for(const v of [.67,3.26,3.47])f.cyl(1.433*k,y+v,.316,.273,.273,.148,trim,12)
    for(const v of [.54,2.61])f.box(.682*k,y+v,.002,.76,.062,.055,iron)
    f.ball(k*.129,y+1.19,.021,.053,.053,.064,'#9e7636')
    sweep(f,archPath(0,y+3.724,2.07,.87,false).filter(([x])=>x*k>.281),listel)
  }
  for(let i=-5;i<=5;i++){
    const x=.173*i,h=2.66+Math.sqrt(1.053**2-x*x)
    f.box(x,y+h/2,-.041,.019,h,.035,'#352319')
  }
  sweep(f,door,listel)
  f.box(0,y+3.735,.207,4.106,.297,.927,trim)
  f.box(0,y-.094,.29,3.876,.198,.752,trim)
  for(const k of sides){
    f.box(k*3.989,4.992,.145,.664,10.74,.424,wall)
    for(const v of [.61,4.62,9.18,9.82,10.2])f.box(k*3.989,v,.136,.833,.183,.677,trim)
    festoon(f,k*2.818,9.128,.086,1.399)
    finial(f,k*3.989,11.9,.023,1.59)
  }
  for(const v of [.66,4.613,9.705,10.08])band(f,v,.213,.505)
  const crown=Array.from({length:25},(_,i)=>{
    const u=(i-12)/12
    return [u*4.3,13.35-1.68*(1-(1-Math.abs(u))**2)]
  })
  carving(f,{colour:honey}).slab([[-4.3,10.08],...crown,[4.3,10.08]],-.646,.417)
  sweep(f,crown,listel)
  sweep(f,[[-3.367,10.263],[0,11.572],[3.367,10.263]],listel)
  shield(f,{y:11.542,z:.128,size:1.05})
  finial(f,0,13.45,.036,1.62)
}

function chapel(){
  const s=run(551.25,223.85,574.93,220.36),d=11.93
  const {front,back,left,right,model}=range('brasenose/chapel',s,d,10.08,4.48,
    'Gable scroll profiles, lower glazing, obscured south side and north porch projection.')
  // OA fig. 7. South arm of the ante-chapel, beyond the narrower
  // choir. Return the blank lower wall and parapet up to the west gable.
  const arm=face(front,-7.816,3.397)
  arm.w=8.239
  const wing=range('brasenose/ante-chapel',arm,3.397,10.082,0,'South projection from RCHME. Roof return estimated.')
  const belt=perimeter([wing.left,wing.front,wing.right],{closed:false})
  for(const y of [.672,3.93,10.087])belt.moulding({y,profile:[[0,-.07],[.13,-.07],[.13,.04],[0,.08]],colour:cream})
  for(const p of [wing.front,wing.left,wing.right]){
    p.box(0,10.69,-.11,p.w,1.213,.364,wall)
    p.box(0,11.306,-.11,p.w,.154,.529,trim)
  }
  for(const k of sides){
    wing.front.box(k*3.846,5.174,.069,.537,12.325,.463,wall)
    finial(wing.front,k*3.846,11.308,.091,1.32)
  }
  roofPlanes(arm,{wings:[{width:8.239,depth:5.1,y:10.08,z:-2.55,rise:1.744,hip:2.531}],colour:slate,thickness:.11})
  eastRose(right)
  eastRose(left)
  gableEnd(right,true)
  gableEnd(left,false)
  // The porch projects into the Park. Three two-light bays between
  // porch and library. Paired ovals and a door below (ACNY chapel view).
  const g=face(back,7.552,1.316)
  g.box(0,4.55,-.795,8.6,11.06,1.27,wall)
  g.block(0,-.658,8.6,1.316)
  porch(model.elevation('porch',g,{skin:true,width:8.6}))
  for(const f of [front,back]){
    const north=f===back
    for(const v of [.672,3.932,4.114,9.83,10.087])band(f,v,.166,.334)
    f.box(0,10.696,-.114,s.w,1.18,.396,wall)
    f.box(0,11.306,-.114,s.w,.151,.54,trim)
    const w=north?2.824:3.584,n=north?3:4,x0=north?-3.849:-2.949
    for(let i=0;i<n;i++){
      const x=x0+i*w,r=.357*w
      const holes=sides.map(k=>lancet(k*r*.477,4.553,.406*r,8.08,.68))
      holes.push(oval(0,8.477,.447*r,.447*r))
      pierced(f,'side-'+i,x,4.417,r*2,4.973,holes,2,1.61)
      if(north){
        if(i===1)f.door({id:'under-chapel',x,width:1.118,height:2.34,sill:.067})
        else pierced(f,'oval-'+i,x,1.109,2.136,1.476,sides.map(k=>oval(k*.495,1.844,.427,.591,18)),2)
        for(const k of sides)festoon(f,x+k*.473,3.502,.055,.904)
      }
    }
    for(let i=0;i<=n;i++){
      const x=x0+(i-.5)*w
      f.box(x,5.277,.068,.427,12.189,.377,wall)
      for(const h of [.676,3.967,9.434,10.047,11.321])f.box(x,h,.093,.586,.174,.541,trim)
      finial(f,x,11.38,.076,1.362)
    }
  }
}
export function chapelCourt(ground){
  chapel()
  library()
  hall()
  kitchens()
  deerPark()
}

function square(f,id,x,y,width,height,lights=2,bars=0){
  f.opening({id,x,y,width,height,lights,bars,kind:'square',trim})
}
function parapet(f,y,n,high=.465,continuous=false){
  f.box(0,y+.226,-.123,f.w,.48,.347,wall)
  const p=f.w/(n-.47)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*p
    f.box(x,y+.46+high/2,-.123,p*.53,high,.347,wall)
    f.box(x,y+.46+high,-.123,p*.53+.065,.085,.461,trim)
  }
  if(!continuous)band(f,y+.451,.093,.236)
}
function chimney(f,x,z,y,w,n=2){
  f.box(x,y-2,z,w,4,.824,wall)
  for(const h of [y-1.34,y-.235,y])f.box(x,h,z,w+.178,.174,.979,trim)
  for(let i=0;i<n;i++)f.cyl(x+(i-(n-1)*.5)*.388,y+.387,z,.142,.169,.641,'#914e32',8)
}

// POX0079507. The middle pane continues up into a round head between
// carved panels. Thin side lights return to the wall under a lead hood.
function venetian(f,x){
  const bay=facetedBay(f,face(f,x,0),{id:'venetian',base:4.392,top:10.317,front:1,wall,
    plan:[[-1.646,0],[-.595,.652],[.595,.652],[1.646,0]],
    support:{strips:[[[3.849,.69,.044],[3.983,.769,.285],[4.188,.9,.756],[4.296,1.016,1.034],[4.392,1,1]]]},
    roof:{ridge:[[0,10.838,-.07]],colour:lead,thickness:.089}})
  for(const p of bay.leaves){
    const middle=p===bay.front
    p.opening({kind:middle?'segmental':'square',id:'light',x:0,y:middle?7.198:6.934,width:p.w-.223,
      height:middle?3.322:2.794,rise:middle?.492:0,lights:1,bars:0,rows:11,trim})
    festoon(p,0,5.107,.05,.922)
    if(!middle)festoon(p,0,8.967,.052,.876)
  }
  for(const y of [4.466,5.34,9.595,10.254])bay.weather({y,rise:.081,out:.102,thickness:.104,colour:cream})
}

// The enclosed walk looks outward through small, square-headed windows,
// inward through ovals between the pilasters. Count nine upper pairs
// from the north door to the projecting light (also POX0079480, 1833).
function library(){
  const s=run(573.13,208.54,568.4,185.6)
  const {front,back}=range('brasenose/library',s,7.47,10.52,1.904,
    'Rebate profiles, cloister door and oval widths estimated. Oxford Heritage Walks book 2 ch. 5.')
  for(const f of [front,back]){
    const east=f===front,k=east?1:-1
    for(const y of [1.037,1.552,4.347,4.49,9.924,10.387])band(f,y,.159,.312)
    parapet(f,10.48,20,.536)
    for(let i=0;i<5;i++){
      const x=k*(-9.633+4.433*i)
      f.box(x,11.216,-.07,2.341,1.497,.424,wall)
      f.gable(x,11.944,-.07,.428,.44,2.341,wall,pi/2)
      sweep(face(f,0,.155),[[x-1.244,11.923],[x,12.418],[x+1.244,11.923]],listel)
      if(i<4){
        f.cyl(x+k*2.131,4.946,.178,.058,.058,10.881,lead,8)
        for(const y of [1.685,5.332,8.884])f.cyl(x+k*2.131,y,.178,.084,.084,.143,lead,8)
      }
    }
    for(let i=0;i<9;i++){
      const x=k*(-7.061+2.188*i)
      const holes=[]
      for(const j of sides){
        holes.push(lancet(j*.309,6.838,.264,9.059,.612),rectangle(j*.309,5.319,.264,1.41))
      }
      holes.push([[0,9.172],[-.117,9.078],[0,8.826],[.117,9.078]])
      pierced(f,'reading-'+i,x,5.2,1.371,4.112,holes,2,.784,false,.022)
      f.box(x,9.427,.082,.186,.573,.229,trim)
      f.box(x,9.747,.146,.255,.129,.33,trim)
      carving(f,{x,y:5.11,colour:cream}).slab([[-.683,0],[-.469,-.037],[-.302,-.159],[0,-.246],[.302,-.159],[.469,-.037],[.683,0]],-.013,.127,.014)
      if(east&&i%2===1){
        square(f,'low-'+i,x,2.367,1.143,1.312)
        sweep(f,[[x-.774,2.93],[x-.774,3.202],[x+.774,3.202],[x+.774,2.93]],listel)
      }else if(!east&&i%2===0){
        if(i===8)f.door({id:'north-door',x,width:1.287,height:2.63,sill:.107})
        else pierced(f,'round-'+i,x,1.193,2.261,1.568,sides.map(j=>oval(.556*j,1.977,.448,.657,16)),2)
        for(const j of sides)festoon(f,x+j*.566,3.763,.043,.962)
      }
      if(!east&&i%2===1){
        f.box(x,2.063,.132,.402,4.807,.422,wall)
        for(const y of [.754,3.912,4.431])f.box(x,y,.143,.557,.153,.561,trim)
      }
    }
    if(east){
      venetian(f,-9.876)
      f.door({id:'library-door',x:10.42,width:1.432,height:2.793,sill:.173,paint:oak})
      for(const j of sides)f.box(10.42+j*.965,1.534,.089,.309,3.079,.307,trim)
      f.box(10.42,3.177,.101,2.424,.267,.381,trim)
      f.box(10.42,4.027,.101,2.529,.153,.381,trim)
      shield(f,{x:10.42,y:3.703,z:.096,size:.681,colour:'#94908a'})
      for(const j of sides)festoon(f,10.42+j*.718,3.803,.043,.648)
    }else{
      square(f,'turn',10.077,7.014,1.879,3.652,3,1)
      pierced(f,'turn-ovals',10.077,1.193,2.213,1.568,sides.map(j=>oval(.54*j,1.977,.448,.657,16)),2)
    }
  }
}

// College Library & Archives, The Carved Figures of Brasenose College,
// 6 Nov 2025. Eroded reliefs at the screens, crowned Alfred at left,
// bearded Eriugena at right. The 1635 founders are half figures under
// paired round heads in the parapet. Their lost inscriptions are omitted.
function heads(f,x,y,founders){
  f.part(founders?'founders':'alfred-eriugena',{kind:'relief',x,y,width:founders?2.11:2.56,height:1.024})
  for(const k of sides){
    const u=x+k*(founders?.514:1.086)
    if(founders){
      const hood=[[u-.479,y-.649],...archPath(u,y-.051,.479,.486,false,10),[u+.479,y-.649]]
      carving(f,{colour:'#7e694d'}).slab(hood,-.016,.046)
      sweep(f,hood,[[0,.026],[0,.131],[.042,.181],[.103,.172],[.103,0]])
      f.box(u,y-.693,.106,1.093,.142,.382,trim)
    }else{
      f.box(u,y,.09,.37,.402,.207,wall)
      f.box(u,y-.302,.094,.482,.114,.221,trim)
    }
    const g=carving(f,{x:u,y,z:founders?.134:.211,size:founders?.542:.407,colour:'#c0a57e',range:76})
    carvedFace(g,{gaze:-k*.016,brow:k*.014})
    if(founders){
      g.oval(0,-.98,-.068,.782,.442,.344)
      g.oval(0,-.497,-.032,.203,.238,.141)
      g.tube([[-.515,-.709,.107],[-.113,-.854,.237],[.04,-1.112,.274]],.043)
      g.tube([[.515,-.709,.107],[.113,-.854,.237],[-.04,-1.112,.274]],.043)
    }
    if(k<0){
      if(founders)g.slab([[-.265,.133],[-.331,.393],[0,.715],[.331,.393],[.265,.133]],-.139,.302,.044)
      else g.slab([[-.252,.16],[-.318,.437],[-.129,.297],[0,.482],[.124,.296],[.318,.437],[.252,.16]],-.121,.306,.027)
    }else{
      g.oval(0,.255,-.02,.331,.177,.279)
      if(!founders)for(let i=-1;i<=1;i++)g.oval(i*.108,-.34+.038*Math.abs(i),.125,.097,.182,.117)
    }
  }
}
function hallLight(f,id,x,w,n){
  const pitch=(w-.106)/n,holes=[]
  for(let i=0;i<n;i++){
    const a=(i-(n-1)/2)*pitch
    holes.push(rectangle(a,1.918,pitch*.429,1.865),lancet(a,3.893,pitch*.429,5.53,.427))
  }
  pierced(f,id,x,1.822,w,3.87,holes,n,0,false,.024)
}
function hallBay(f,x,south){
  const g=face(f,x,0),top=south?6.937:6.309,d=south?1.217:.88
  const bay=facetedBay(f,g,{id:'dais',base:-1,top,wall,front:1,plan:[[-1.919,0],[-1.306,d],[1.306,d],[1.919,0]]})
  g.block(0,d/2,3.174,d)
  for(const p of bay.leaves){
    hallLight(p,'banquet',0,p.w-.144,p===bay.front?4:2)
    if(south)parapet(p,top,p===bay.front?4:2,.294,true)
  }
  if(south)bay.weather({y:top+.465,rise:.043,out:.089,thickness:.074,colour:cream})
  for(const y of [.591,1.732,5.812,top-.114])bay.weather({y,rise:.071,out:.13,thickness:.106,colour:cream})
}
function hall(){
  // Oxford Archaeology 2012, Brasenose College figs 7 (RCHME) and 8.
  // The eastern passage beside the Lecture Room reaches the lawn.
  // The west screens lead to the buttery and the old kitchen instead.
  const axis=run(558.65,179.35,514.65,186.3),w=axis.w,d=8.692,pass=3.318
  const g=face(axis,-w/2+pass/2,0)
  g.w=pass
  const model=building(g,{id:'brasenose/deer-passage',width:pass,depth:d,eaves:9.124,wall,period:1914,
    source:'Oxford Archaeology 2012 fig 8, POX0079485 and POX0064982.',inferred:'Vault rise, lining and rear surround.'})
  const passage=jointedPassage(model,g,{wall,width:1.854,depth:d,eaves:9.124,spring:2.045,rise:.483,
    ring:{count:9,band:.258,depth:.344}})
  for(const p of passage){
    square(p,'chamber',0,5.314,1.474,1.817)
    band(p,7.23)
  }
  // East corner changes alignment at the library. Continue the right jamb
  // up to the arris without crossing the passage's line of travel.
  g.box(-1.854,4.08,-d*.715,.566,10.09,d*.57,wall)
  const span=(a,b)=>Object.assign(face(axis,(a+b-w)/2,0),{w:b-a})
  const lecture=range('brasenose/lecture-room',span(pass,10.416),d,9.124,0,'Roof return and upper sills.')
  for(const p of [lecture.front,lecture.back]){
    for(const [i,x] of [-2.144,.142,2.233].entries()){
      square(p,'upper-'+i,x,5.278,i===1?1.807:1.145,1.962,i===1?3:2)
      square(p,'lower-'+i,x,1.963,1.297,1.837)
    }
    band(p,.568)
    band(p,7.23)
    parapet(p,9.071,7)
  }
  pitch(axis,-w/2+5.208,9.124,-d/2,10.416,d,1.515,slate,wall)
  chimney(axis,-w/2+4.082,-6.913,12.576,1.223,3)
  const hall=range('brasenose/hall',span(10.416,26.513),d,8.209,1.984,
    'POX0079483 and POX0079485 oriels, Howes 2025 heads. Sills, portraits and passage fittings inferred.')
  for(const p of [hall.front,hall.back]){
    const south=p===hall.back,k=south?-1:1
    hallBay(p,-5.579*k,south)
    for(const x of [-1.345,2.604])hallLight(p,'hall-'+x,x*k,2.356,4)
    for(const x of [-7.726,-3.423,.617,4.359]){
      p.box(x*k,3.262,.141,.474,7.724,.526,wall)
      for(const y of [.676,5.942,7.114])p.box(x*k,y,.168,.608,.205,.629,trim)
    }
    band(p,.618,.18,.292)
    band(p,7.134,.192,.325)
    parapet(p,8.172,15,.561)
    if(!south){
      p.door({id:'screens',x:6.069,width:1.91,height:2.508,paired:true,paint:oak})
      square(p,'over-screens',6.069,5.288,2.563,2.719,4,1)
      heads(p,6.069,3.497,false)
      heads(p,-.921,7.879,true)
      p.box(6.069,3.277,.326,.214,.419,.238,'#d2c6af')
      p.cyl(6.069,3.547,.326,.046,.168,.138,iron,8)
      p.beam(6.069,3.587,.326,6.069,3.817,.041,.043,iron)
    }
  }
  chimney(axis,-w/2+13.159,-4.437,12.54,1.061)
  const {front,back}=range('brasenose/buttery',span(26.513,w),d,8.091,2.184,
    'OA §4.1.4 flanking pair and shuttered south light. Upper dormers estimated.')
  front.door({id:'buttery',x:-4.909,width:1.21,height:2.274})
  square(front,'staff',-7.471,1.892,1.525,1.685)
  square(front,'buttery-room',-2.488,1.892,1.652,1.685)
  for(const [i,x] of [-7.443,-4.877,-1.491].entries())square(front,'upper-'+i,x,5.222,1.567,1.882,3)
  front.door({id:'west-stair',x:.592,width:1.034,height:2.195})
  square(back,'shutter',3.68,2.049,1.389,1.254)
  for(const p of [front,back]){
    band(p,.592)
    band(p,7.132)
    for(const x of (p===front?[-6.948,-3.228,.344]:[-6.757,-3.324,0,3.33,6.721])){
      const g=face(p,x,.21)
      g.box(0,8.447,-.987,2.937,1.429,1.648,wall)
      g.gable(0,9.146,-1.116,2.24,1.972,2.942,wall,pi/2)
      const attic=p.elevation('gable-'+x,g,{width:2.936,skin:true,base:7.73,top:9.148})
      square(attic,'attic',0,8.471,2.21,1.213,4)
      for(const k of sides)g.beam(1.533*k,9.108,.039,0,11.222,.039,.133,trim)
    }
  }
  for(const x of [-7.253,4.399])chimney(front,x,-3.84,12.231,1.377,3)
}

// Oxford Archaeology figs 7–8. The servery is the earlier kitchen, set
// obliquely off the hall. Oxford Men and their Colleges, New Quadrangle,
// shows a plain gable between flues and a lower hipped glazed return.
// The unseen service elevations and the levels of the link are estimates.
function kitchens(){
  const s=run(535.199,209.594,542.739,208.142)
  const {front,left,right}=range('brasenose/kitchen',s,14.079,7.473,0,
    'OA fig 8. South gable, smaller lean-to and hip from the view looking north.')
  const roof=face(s,0,-7.0395,pi/2)
  pitch(roof,0,7.473,0,14.079,s.w,3.117,slate,wall)
  for(const k of sides){
    front.beam(k*s.w/2,7.48,.078,0,10.667,.078,.159,trim)
    chimney(s,k*3.189,-2.34,12.576,1.033,2)
    s.box(k*3.189,7.831,-2.34,1.033,2.05,.824,wall)
    square(right,'kitchen-'+k,k*2.721,3.518,2.179,2.62,3,1)
  }
  band(front,7.478)
  left.door({id:'service',width:1.289,height:2.348})
  const lean=face(front,-2.592,1.224)
  lean.box(0,1.11,-.691,2.166,3.23,1.074,wall)
  lean.block(0,-.612,2.166,1.224)
  lean.box(0,3.092,-.561,2.384,.151,1.688,slate,0,0,.44)
  square(front.elevation('scullery',lean,{width:2.166,base:-.8,top:2.793,skin:true}),'pair',0,1.693,1.44,1.141)
  const link=run(523.39,201.63,533.258,199.856)
  const {front:f,back:b}=range('brasenose/kitchen-link',link,5.17,6.749,0,
    'Oxford Men and their Colleges, New Quadrangle. Glazing centres and ridge estimated.')
  roofPlanes(link,{wings:[{width:link.w,depth:5.17,y:6.749,z:-2.585,rise:2.518,hip:2.394}],colour:slate,thickness:.13})
  for(const k of sides){
    square(f,'windows-'+k,2.305*k,5.036,3.824,2.376,5,1)
    square(b,'service-'+k,2.47*k,4.759,1.752,1.944,3)
    square(f,'below-'+k,2.711*k,1.846,1.814,1.626,3)
  }
  f.door({id:'yard',width:1.296,height:2.356})
  for(const h of [.569,3.537,6.644])band(f,h)
  // The narrower neck below the screens. Keep the passage to its east.
  const neck=run(526.39,195.79,540.103,193.283)
  const n=range('brasenose/screens-return',neck,2.804,5.639,1.556,'Short service return under the hall eaves.')
  for(const x of [-5.243,-1.724,2.513,5.291])square(n.front,'service-'+x,x,3.872,1.375,1.791)
}

function deerPark(){
  parcel([[540,191],[561,187],[566,208.6],[543,211.8],[523,215],[522,196]],surround)
  // OS 25 inch. College history, Bradford's description of the post
  // and chain enclosure in 1886. Keep the eastern passage clear.
  const grass=[[544.76,194.321],[557.927,192.033],[561.024,205.973],[548.431,208.032]]
  parcel(grass,lawn)
  for(const [i,[a,b]] of grass.entries()){
    const [A,B]=grass[(i+1)%4],f=run(a,b,A,B),n=Math.round(f.w/2.18)
    for(let j=0;j<n;j++){
      const x=f.w*(j/n-.5),step=f.w/n
      const y=groundLevel(f,x,0)+.593,Y=groundLevel(f,x+step,0)+.593
      f.cyl(x,y-.341,0,.033,.046,.852,{ornament:iron},8)
      f.ball(x,y+.097,0,.056,.059,.056,{ornament:iron})
      for(let k=0;k<6;k++){
        const point=t=>[x+step*t,y+(Y-y)*t-.581*t*(1-t),0]
        f.beam(...point(k/6),...point((k+1)/6),.018,{ornament:iron})
      }
    }
  }
}
