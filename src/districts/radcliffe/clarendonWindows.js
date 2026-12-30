import {Color} from 'three'
import {sides,pi,face} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {samples,sweep,loft} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {carving} from '../../architecture/ornament/relief.js'
import {sill} from '../../architecture/classical/portico.js'

export const wall=material('weatheredAshlar','#c9b18b'),trim=material('ashlar','#dbc6a1')
export const bed=material('ashlar','#b9a07d'),iron=material('iron','#2b302e')
export const stone=reliefColour(trim),half=16.88,depth=7.02,bearing=12.343
const paint=reliefColour('#4b372c','paint'),edge=reliefColour('#725543','paint')
const pane=new Color('#405055')
export const arch=(x,y,r,rise,n=32)=>samples(n,t=>{
  const R=(rise*rise+r*r)/(2*rise),a=(2*t-1)*Math.asin(Math.min(1,r/R))
  return [x+R*Math.sin(a),y+rise-R*(1-Math.cos(a))]
})
const contour=(x,b,s,r,h)=>[[x-r,b],...arch(x,s,r,h),[x+r,b]]

// Keep the coursed facing on one plane. Only the cut surface, reveal
// stones and the shadowed wall of a blind niche lose the horizontal beds.
export function ashlar(f,outline,holes=[],z=0){
  const draw=masonryFaces(f,wall)
  stoneTrace((_,...p)=>draw(...p)).plane(wall,z,outline,holes)
}

// Street View InWUWjLn1NjHgF-bOZf64A, Broad St (April 2026).
// Five lights across. The low segment is part of the sliding upper sash.
// In the portico a fixed fan sits over the pair of rectangular sashes.
function sash(f,x,b,s,r,h,fan,n,rows){
  const g=face(f,x,-.54),glass=stoneTrace(glassFaces(g,1600))
  const joint=b+(s-b+(fan?0:h*.54))/2
  const y0=b+.079,y1=joint-.037,y2=joint+.036,y3=s+(fan?-.04:h*.58)
  function bar(path,width,z,c=paint){
    const a=width/2
    sweep(g,c,path.map(([u,y])=>[u,y,z]),[[-a,-.013],[-a,.011],[-a+.006,.018],
      [-a+.006,.026],[a-.006,.026],[a-.006,.018],[a,.011],[a,-.013]],
      {up:[0,0,1],range:380,closed:true,caps:true})
  }
  const R=(h*h+r*r)/(2*h)
  const head=u=>s+h-R+Math.sqrt(R*R-u*u)
  for(const k of sides){
    const u=k*(r-.031)
    bar([[u,b],[u,s]],.062,.103)
    bar([[k*(r-.069),b],[k*(r-.069),s]],.014,.063,edge)
  }
  const lip=arch(0,s,r,h)
  bar(lip,.085,.075)
  if(fan){
    glass.plane(pane,0,lip)
    for(let j=1;j<6;j++){
      const a=j*pi/6
      bar([[0,s],[r*Math.cos(a),s+r*Math.sin(a)]],.026,.034)
    }
    bar(arch(0,s,r*.45,r*.45),.028,.034)
    bar([[-r,s],[r,s]],.088,.07)
  }
  const w=r-.09
  for(const upper of [false,true]){
    const z=upper?.059:.003,low=upper?y2:y0,top=upper?y3:y1
    const curved=upper&&!fan,cap=curved?lip:[[-r,top+.035],[r,top+.035]]
    glass.plane(pane,z,[[ -r,low-.037],...cap,[r,low-.037]])
    for(const k of sides){
      const u=k*(w+.017)
      bar([[u,low-.018],[u,curved?head(u):top+.018]],.057,z+.021)
    }
    bar([[-w,low-.029],[w,low-.029]],upper?.064:.098,z+.022)
    bar(curved?lip:[[-w,top+.024],[w,top+.024]],.068,z+.028)
    for(let i=1;i<n;i++){
      const u=w*(2*i/n-1)
      bar([[u,low],[u,curved?head(u):top]],.033,z+.012)
    }
    for(let j=1;j<rows;j++){
      const y=low+j*(top-low)/rows
      for(let i=0;i<n;i++)bar([[w*(2*i/n-1),y],[w*(2*(i+1)/n-1),y]],.034,z+.011)
    }
  }
  bar([[-r,joint+.005],[r,joint+.005]],.024,.122,edge)
  bar([[-r,b+.033],[r,b+.033]],.061,.101,edge)
}

function key(f,x,y,deep){
  const g=carving(f,{x,y,z:.015,colour:trim,range:640})
  const h=deep?.946:.637
  for(const k of sides){
    const cheek=g.child(0,0,0,1,0,.92)
    cheek.slab([[k*.12,0],[k*.266,-.015],[k*.422,h-.055],[k*.216,h]],0,.173,.01)
    if(deep){
      cheek.slab([[k*.213,.082],[k*.849,-.088],[k*.849,h],[k*.264,h]],0,.073,.012)
      cheek.block(k*.577,h-.06,.067,.693,.104,.146,.011)
      for(let i=0;i<5;i++)cheek.oval(k*(.354+i*.109),.147-i*.03,.096,.035,.036,.037,6)
    }
  }
  g.slab([[-.131,-.068],[.131,-.068],[.247,h],[-.247,h]],0,.233,.013)
  if(deep)g.block(0,h+.026,.014,1.912,.098,.245,.012)
}

function cellar(f,x,holes,small){
  const w=small?.99:1.48,s=.496,b=-1.29,h=small?.11:.021
  const rim=contour(x,b,s,w/2,h)
  holes.push(rim)
  stoneTrace(mouldings(f,640)).bevel(bed,rim,0,rim,-.404)
  stoneTrace(glassFaces(f,900)).plane(pane,-.404,rim)
  for(let j=-3;j<=3;j++)f.box(x+j*w/7,(b+s)/2,-.119,.026,s-b,.028,iron)
  for(const y of [-.865,-.304,.226])f.box(x,y,-.135,w,.028,.028,iron)
  if(small)return
  f.box(x,.759,.048,w+.84,.494,.119,bed)
  for(const k of sides){
    const u=x+k*(w/2+.344)
    f.box(u,.747,.092,.348,.598,.214,trim)
    f.box(u,.956,.173,.397,.093,.103,trim)
  }
  carving(f,{x,y:s,colour:trim}).slab([[-.154,-.053],[.154,-.053],[.238,.524],[-.238,.524]],0,.252,.012)
}

// EdWa0NCIfujMI79Hh_yXTA, June 2022. A second, lower arc cuts the
// soffits on the east. The corresponding west bay, 7rkQ7hrf6v28EoxLWVxErQ,
// shows the return and curved back. Use the same section for both ends,
// omitting the late plinth and fixing holes in the upper west niche.
function niche(f,trace,opening,x,b,s,r,h,z){
  const a=r-.182,lip=arch(x,s-.151,a,h-.067)
  const inner=[[x-a,b],...lip,[x+a,b]]
  trace.plane(stone,z,[...opening,...inner.reverse()])
  const back=u=>z-.038-.557*Math.sqrt(Math.max(0,1-((u-x)/a)**2))
  const front=lip.map(([u,y])=>[u,y,z]),top=lip.map(([u,y])=>[u,y,back(u)])
  const base=ring=>ring.map(([u,,w])=>[u,b,w])
  for(const rings of [[front,top],[top,base(top)],[base(top),base(front)]])
    loft(f,reliefColour(bed),rings,{closed:false,range:1600})
  for(const j of [0,lip.length-1]){
    const [u,y,w]=top[j]
    mouldings(f,1600)(stone,[u,b,z],[u,y,z],[u,y,w],[u,b,w])
  }
}

// The rainwater head is fed through the wall below the architrave.
// The gutter is hidden. Socket joints, straps and bolt heads inferred.
function downpipe(f,x){
  f.box(x,5.566,.008,.244,12.652,.031,iron)
  f.cyl(x,5.523,.068,.084,.084,12.742,iron,18)
  f.box(x,11.838,.089,.236,.185,.198,iron)
  for(const y of [11.759,11.914])f.box(x,y,.091,.259,.032,.218,iron)
  for(const y of [.38,2.16,4.28,6.442,8.56,10.723]){
    f.cyl(x,y,.068,.103,.088,.088,iron,18)
    f.cyl(x,y+.041,.068,.107,.107,.017,iron,18)
    f.box(x,y,.024,.302,.055,.044,iron)
    for(const k of sides)f.ball(x+k*.126,y,.047,.011,.011,.007,iron)
  }
}

// Paired blind recesses occupy the middle bay of each short elevation.
// InWUWjLn1NjHgF-bOZf64A and z0sQKiCOzhrC8riiXXI3zQ. The two lower
// portico recesses on Broad have much smaller iron lights inside.
export function pressLights(f,holes,{north,end}){
  const trace=stoneTrace(mouldings(f,1600))
  function light(i,upper,x,r,fan,blind,largeKey){
    const b=upper?6.78:1.18,top=upper?11.138:5.682
    const h=fan?r:.357,s=top-h
    const opening=contour(x,b,s,r,h)
    holes.push(opening)
    const id=(upper?'upper-':'lower-')+(i+(end?2:5))
    const depth=blind?-.272:-.54
    trace.bevel(bed,opening,0,opening,depth)
    // The little chamfer carries all the way under the tapered head.
    const path=opening.map(([u,y])=>[u,y,0])
    sweep(f,stone,path,[[0,-.019],[0,.004],[-.007,.011],[-.216,.011],[-.229,-.006]],
      {up:[0,0,1],range:640,caps:true,closed:true})
    for(let j=1;j<8;j++){
      const p=path[j*4+1],X=p[0]-x,Y=p[1]-s+(r*r-h*h)/(2*h)
      const a=.217/Math.hypot(X,Y)
      f.beam(p[0],p[1],.012,p[0]+X*a,p[1]+Y*a,.012,.006,bed)
    }
    if(blind){
      f.part(id,{kind:'niche',x,y:(b+top)/2,width:r*2,height:top-b,depth})
      if(end)niche(f,trace,opening,x,b,s,r,h,depth)
      else{
        trace.plane(bed,depth,opening)
        f.box(x,s-.621,-.263,.655,1.134,.027,iron)
        for(let j=1;j<6;j++)f.box(x,s-1.183+j*.185,-.233,.664,.035,.042,bed)
        trace.plane(iron,-.246,arch(x,s+.056,.337,.331))
      }
    }else{
      const lights=fan?(i?4:5):5,rows=upper?3:4
      f.opening({id,kind:fan?'fan':'segmental',x,y:(b+top)/2,width:r*2,height:top-b,
        rise:h,lights,rows:rows*2,glass:material('glass','#405055'),trim:material('paint','#4b372c')},
        o=>{o.depth=depth;sash(f,x,b,s,r,h,fan,lights,rows)})
    }
    sill(f,{x,y:b,width:2*r+.58,projection:.166,height:.171,colour:trim})
    if(fan){
      for(const k of sides)f.box(x+k*(r+.102),s,.034,.254,.115,.16,trim)
      if(i)key(f,x,top,false)
    }
    if(largeKey)key(f,x,top,true)
  }
  const stations=end?[-3.68,0,3.68]:[-14.424,-11.012,-7.602,-3.57,0,3.57,7.602,11.012,14.424]
  for(const [j,x] of stations.entries()){
    const i=j-(end?1:4),inner=!end&&Math.abs(i)<2
    if(!end&&!i){
      if(north)light(i,true,x,.956,true,false,false)
      continue
    }
    const r=inner?.799:1.052
    cellar(f,x,holes,inner)
    light(i,false,x,r,inner,end?!i:inner&&north,false)
    light(i,true,x,r,inner,end&&!i,!end&&Math.abs(i)===3)
    if(inner)continue
    // Raised strips flank the middle light of the long wings. On
    // the ends the field drops back around the blind centre instead.
    if(end?!i:Math.abs(i)!==3){
      const W=end?3.251:2.957
      for(const k of sides)f.box(x+k*(W/2+.127),6.571,.054,.254,10.991,.111,wall)
      f.box(x,11.941,.054,W,.253,.111,wall)
    }
  }
  if(!end)f.box(0,6.679,.055,9.523,.148,.176,trim)
  else for(const k of sides)downpipe(f,k*5.871)
}

export function openingRing(f,y,r,z=0){
  const path=arch(0,y,r,r,40).map(([u,v])=>[u,v,z])
  sweep(f,stone,path,[[0,-.04],[0,.036],[-.022,.059],[-.123,.059],[-.136,.078],
    [-.156,.083],[-.162,.069],[-.183,.068],[-.196,.109],[-.218,.121],[-.247,.119],[-.251,-.04]],
    {up:[0,0,1],closed:true,caps:true,range:900})
  for(const k of sides)course(f,stone,[[r*k-.167,y-.218,z],[r*k+.167,y-.218,z]],
    [[-.102,0],[.006,0],[.024,.032],[.044,.035],[.051,.062],[.069,.062],
      [.073,.132],[.104,.161],[.111,.218]])
}
