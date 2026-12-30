import {costs} from '../core/inspection.js'
import {face,gradedSill,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {archPath,section} from '../architecture/profiles.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {sweep} from '../architecture/geometry/surfaces.js'

const trim='#e0cea9',dress=reliefColour(trim,'ashlar'),bed=reliefColour('#bda985','ashlar')
const iron=material('iron','#44423c'),dark=material('wood','#493526')
const sheet=reliefColour('#696e6c','lead')
const lip=profile(-.021).projection(.102).fillet(.032).ovolo(.026,.027).projection(.018)
  .fillet(.012).projection(-.006).fillet(.004).projection(.019).drip(.019,.009)
  .projection(.021).fillet(.051).weather(.18,.033).points
const edge=[[0,-.013],[0,.062],[.018,.079],[.032,.079],[.032,.068],[.062,.068],
  [.066,.063],[.074,.063],[.078,.068],[.086,.087],[.117,.087],[.117,.076],[.136,.076],[.136,-.012]]
const surround=(f,path,sectionPoints=edge)=>{
  const draw=mouldings(f,640)
  section(path,sectionPoints,(...points)=>draw(dress,...points))
}

// POX0122856: wide joints on the ground storey, finer radiating
// joints immediately over each sash. The key projects only at the door.
export function gauged(f,x,top,width){
  const {stone}=stoneBed(f,{joint:.009,arris:.005})
  for(let j=0;j<7;j++){
    const wedge=t=>[x+t*width,top+.008],back=t=>[x+t*(width+.462),top+.316]
    const a=j/7-.5,b=(j+1)/7-.5
    stone([wedge(a),wedge(b),back(b),back(a)],.056,.079,dress)
  }
}

// The low attic sashes sit independently of the three Venetian groups.
// Two corbels under the centre and one under each wing (POX0122845).
export function venetian(f,x,id){
  const r=.555,spring=6.282,sill=4.508
  f.opening({id:id+'-centre',x,y:(sill+spring+r)/2,width:2*r,height:spring+r-sill,
    kind:'fan',lights:3,rows:4,trim})
  surround(f,archPath(x,spring,r+.013,r+.013,false,22))
  const key=stoneBed(f,{arris:.005})
  key.block([[x-.073,6.811],[x+.073,6.811],[x+.118,7.051],[x-.118,7.051]],.121,.137,trim)
  for(const k of sides){
    f.opening({id:id+'-'+k,x:x+k*1.133,y:(sill+spring)/2,width:.678,height:spring-sill,
      kind:'sash',lights:2,rows:4,trim})
    for(const u of [.676,1.566]){
      const a=x+k*u
      f.box(a,5.387,.048,.195,1.76,.162,dress)
      for(const s of sides)f.box(a+s*.078,5.385,.13,.021,1.473,.029,dress)
      for(const y of [4.493,6.139])course(f,dress,[[a-.133,y,.047],[a+.133,y,.047]],lip)
    }
    course(f,dress,[[x+k*1.156-.591,spring,.029],[x+k*1.156+.591,spring,.029]],lip)
    for(const a of [.529,1.551]){
      const g=face(f,x+k*a,0)
      sweep(g,dress,[[0,4.043,.019],[0,4.109,.052],[0,4.144,.121],[0,4.204,.159],[0,4.34,.164]],
        [[-.073,-.163],[.073,-.163],[.073,-.019],[.063,0],[-.063,0],[-.073,-.019]],
        {up:[0,0,1],closed:true,caps:true})
      g.box(0,4.321,.074,.231,.071,.223,dress)
    }
  }
  course(f,dress,[[x-1.799,4.344,.008],[x+1.799,4.344,.008]],lip)
}

export function gate(f,x,{id='door',width=1.38,height=2.248,round=false,boarded=false}={}){
  const sill=gradedSill(f,x,width,.119),top=sill+height,r=width/2
  f.door({x,id,sill,width,height,paint:dark.tint,trim,kind:boarded?'boarded':'panelled',
    fanlight:round?'round':undefined,fanHeight:round?r:0})
  const g=face(f,x,0)
  if(round){
    const {stone}=stoneBed(g,{joint:.007,arris:.004})
    const arc=t=>archPath(0,top,r+t,r+t,false,22)
    const inner=arc(.099),outer=arc(.289)
    for(let j=0;j<44;j+=4)stone([...inner.slice(j,j+5),...outer.slice(j,j+5).reverse()],.062,.082)
    surround(g,arc(.002),[[0,-.01],[0,.08],[.023,.08],[.03,.086],[.063,.086],[.079,.063],[.104,.063],[.104,-.014]])
    for(const k of sides)g.box(k*(r+.128),top,.048,.322,.105,.176,dress)
  }else{
    const a=r+.104
    surround(g,[[-a,sill],[-a,top+.107],[a,top+.107],[a,sill]])
    course(g,dress,[[-a-.245,top+.242,.015],[a+.245,top+.242,.015]],lip)
  }
  // The front nosing dies against the two jambs. Bed the back of
  // the tread under the threshold even on the sloping service ground.
  course(g,bed,[[-r-.178,sill-.169,0],[r+.178,sill-.169,0]],
    [[-.026,-.235],[.328,-.235],[.328,.066],[.356,.087],[.356,.112],[.349,.12],[.117,.139],[-.026,.139]])
}

// The square lights and transoms are carried by individual sunk
// chamfers. Iron latches, quarry gauges and the rear divisions inferred.
export function hallLight(f,id,x,y,width,height,n=3,transom=false){
  const bottom=y-height/2,top=y+height/2
  const rows=Math.round(height/.188)
  f.opening({id,x,y,width,height,kind:'square',lights:n,rows,bars:transom?1:0},()=>{
    const g=face(costs?costs.part(f,id):f,x,0)
    const a=width/2,pitch=width/n
    const glass=stoneTrace(glassFaces(g,1200))
    const mullion=[[-.079,-.151],[-.079,-.044],[-.05,-.015],[-.036,.029],[-.036,.041],
      [-.032,.047],[.032,.047],[.036,.041],[.036,.029],[.05,-.015],[.079,-.044],[.079,-.151]]
    const arris=stoneBed(g,{joint:.007,arris:.004})
    for(const k of sides){
      const lift=height/Math.ceil(height/.357)
      for(let j=0;j<height/lift-.01;j++){
        const d=j%2?.165:.224,b=bottom+j*lift
        arris.stone([[k*a,b],[k*(a+d),b],[k*(a+d),b+lift],[k*a,b+lift]],.037,.074,bed)
      }
    }
    for(let i=0;i<n;i++){
      const u=-a+pitch*(i+.5),r=pitch/2
      glass.plane(reliefColour('#566364'),-.127,[[u-r,bottom],[u+r,bottom],[u+r,top],[u-r,top]])
      for(let j=1;j<rows;j++)g.box(u,bottom+j*height/rows,-.113,pitch,.013,.017,iron)
      for(let j=-1;j<2;j++)g.box(u+j*pitch/4,y,-.114,.012,height,.018,iron)
      if(i===0){
        const v=bottom+.458
        // The latch pin passes through the closing stile, clear of the lead.
        for(const k of sides)g.box(u+k*(r-.083),y,-.096,.026,height,.049,iron)
        g.box(u+r-.156,v,-.067,.179,.011,.037,iron)
        g.cyl(u+r-.083,v,-.057,.013,.013,.108,iron,10,0,pi/2)
        for(const h of [bottom+.22,top-.22])g.box(u-r+.09,h,-.076,.064,.084,.039,iron)
      }
      if(i)surround(g,[[u-r,bottom],[u-r,top]],mullion)
    }
    if(transom)surround(g,[[-a,bottom+height*.628],[a,bottom+height*.628]],mullion)
    surround(g,[[-a,bottom],[-a,top],[a,top],[a,bottom]],
      [[-.061,-.141],[-.061,-.065],[-.018,.022],[0,.042],[.03,.042],[.03,.027],[.092,.027],[.092,-.023]])
    course(g,dress,[[-a-.189,bottom-.159,0],[a+.189,bottom-.159,0]],lip)
    surround(g,[[-a-.201,top-.108],[-a-.201,top+.117],[a+.201,top+.117],[a+.201,top-.108]],
      [[0,-.014],[0,.065],[.026,.101],[.044,.101],[.044,.094],[.056,.094],[.059,.105],[.084,.105],[.091,-.008]])
  })
}

// The old hood seen nearly end-on in POX0122845. Board joints return
// under the lead nose. The rake and the two knee braces are inferred.
export function hallHood(f){
  const h=2.97
  for(const k of sides){
    const x=k*.867
    f.box(x,h-.375,.109,.136,.755,.172,dark)
    f.box(x,h-.085,.367,.126,.129,.772,dark)
    f.beam(x,h-.671,.138,x,h-.126,.673,.092,dark)
    for(const v of [.217,.643])f.cyl(x,h-v,.203,.019,.019,.026,iron,8,0,pi/2)
  }
  for(let i=-6;i<=6;i++)f.box(i*.166,h,.364,.163,.056,.779,dark)
  course(f,sheet,[[-1.107,h,.007],[1.107,h,.007]],
    [[0,.147],[.017,.147],[.017,.089],[.793,.028],[.793,-.051],[.781,-.056],[.772,-.048],[.772,.014],[0,.075]])
  for(const i of [-1,0,1])f.beam(i*.682,h+.092,.015,i*.682,h+.037,.781,.024,sheet)
}

export function rain(f,y,pipes){
  const width=f.w-.073,z=.119
  eavesGutter(f,width,y-.054,z)
  for(const x of pipes)fallPipe(f,x,y-.054,groundLevel(f,x,.231),z,.164)
}
