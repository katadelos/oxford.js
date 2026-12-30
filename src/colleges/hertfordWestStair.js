import {Color} from 'three'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {loft,samples,revolve} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {wallOpening,glassFaces} from '../architecture/masonry/deepOpening.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {scroll} from '../architecture/ornament/heraldry.js'
import {arms} from '../architecture/ornament/sculpture.js'

// Jackson's east elevation and stair plan (Insall 2021, pls 42, 45).
// POX0122867 shows the diagonal *inside* the lights, a grated basement
// window below it and the unbroken horizontal bed over the entrance.
// The entrance cuts out the first rake. Above it the rakes run through
// and the final lights diminish against a common cornice (POX0122856).
// Pitch, hidden last landing, joinery sections and urn profiles inferred.
const wall=material('ashlar','#d1bb94'),dress=material('ashlar','#e0cea9')
const stone=reliefColour(dress),iron=material('iron','#413e36')
const paint=reliefColour('#9d8d73','paint'),pane=new Color('#3b4849')
const r=2.623,w=2*r*Math.tan(pi/8),top=12.10,rate=.716
const rake=(i,j)=>[3.398,6.164,8.973][i]+rate*(i===2?Math.min(1.5,j):j)
const string=profile(-.026).projection(.094).astragal(.009).projection(.015).fillet(.016)
  .ovolo(.039,.042).projection(.021).drip(.018,.008).projection(.031).fillet(.072).weather(.218,.061).points
const hood=[[0,-.016],[0,.051],[.024,.051],[.024,.067],[.04,.072],[.044,.068],
  [.048,.068],[.056,.083],[.071,.093],[.083,.093],[.083,.102],[.105,.122],
  [.126,.124],[.134,.116],[.144,.116],[.144,-.019]]
const sash=[[-.078,-.179],[-.078,-.16],[-.068,-.146],[-.068,-.129],[-.063,-.125],
  [-.059,-.125],[-.059,-.12],[-.017,-.12],[-.017,-.108],[.001,-.108],[.001,-.179]]
const bar=[[-.021,-.16],[-.012,-.149],[-.012,-.135],[-.008,-.131],
  [.008,-.131],[.012,-.135],[.012,-.149],[.021,-.16]]

// Carry the glass rebate past each cut end of a vertical. The bottoms
// and the grille heads come from the same two string arrises as the stone.
function light(f,id,foot,spring,round=true){
  const radius=round?.711:.625
  const outline=d=>{
    const u=radius-d
    const head=round?archPath(0,spring,u,u,false,16):[[-u,spring(-u)-d],[u,spring(u)-d]]
    return [[-u,foot(-u)+d],...head,[u,foot(u)+d]]
  }
  const cut=outline(0),throat=outline(.023),sheet=outline(.068)
  const low=foot(-radius),high=round?spring+radius:spring(radius)
  f.opening({id,x:0,width:2*radius,y:(low+high)/2,height:high-low,kind:round?'segmental':'fixed',rise:round?radius:0,bars:0,lights:4,rows:2},()=>{
    const width=2*radius+.066,base=low-.037,top=high+.037
    f.cut(0,(top+base)/2,width,top-base)
    const {draw}=wallOpening(f,{width,base,top,front:wall,depth:.317,lining:stone,layers:[
      {depth:0,cut},{depth:.032,cut:throat},{depth:.217,cut:throat},{depth:.317,cut:outline(-.018)}]})
    const stroke=(path,shape,c=paint)=>section(path,shape,(...p)=>draw(c,...p))
    loft(f,paint,sash.map(([d,z])=>outline(-d).map(p=>[...p,z])),{range:920,smooth:false})
    stoneTrace(glassFaces(f,920)).plane(pane,-.161,sheet)
    for(let k=-1;k<=1;k++){
      const x=k*(radius-.068)/2
      stroke([[x,foot(x)+.063],[x,round?spring-.024:spring(x)-.065]],bar)
    }
    if(round){
      const u=radius-.064
      stroke([[-u,spring],[u,spring]],[[-.034,-.16],[-.026,-.132],[-.026,-.115],
        [.026,-.115],[.026,-.132],[.034,-.16]])
      const inner=.217
      for(let j=1;j<6;j++){
        const p=q=>[q*Math.cos(j*pi/6),spring+q*Math.sin(j*pi/6)]
        stroke([p(inner),p(u)],bar)
      }
      stroke(archPath(0,spring,inner,inner,false),bar)
      stroke(cut.slice(1,-1),hood,stone)
      f.box(0,high+.104,.069,.133,.196,.159,dress)
      for(const k of sides)f.box(k*(radius+.067),spring,.052,.196,.092,.182,dress)
    }else{
      const ironwork=reliefColour(iron)
      for(let k=-4;k<=4;k++){
        const x=k*.131
        f.cyl(x,(spring(x)+foot(x))/2,-.058,.012,.012,spring(x)-foot(x),iron,8)
      }
      for(const t of [.22,.74]){
        const line=sides.map(k=>[k*radius,foot(0)*(1-t)+spring(k*radius)*t])
        stroke(line,[[-.017,-.073],[-.017,-.039],[.017,-.039],[.017,-.073]],ironwork)
      }
    }
  })
}

function portal(f){
  f.door({id:'entry',width:1.328,height:2.256,sill:.162,z:-.14,paired:true,paint:'#4e382a',
    trim:'#604832',fanlight:'round',fanHeight:.664})
  const draw=mouldings(f,660),spring=2.418,r=.699
  const path=[[-r,.106],...archPath(0,spring,r,r,false),[r,.106]]
  section(path,[[0,-.149],[0,.08],[.013,.099],[.049,.099],[.055,.106],[.059,.106],
    [.066,.122],[.082,.133],[.103,.133],[.132,.177],[.164,.177],[.164,-.033]],(...p)=>draw(stone,...p))
  const axes=sides.map(k=>({x:k*.927,z:.206}))
  for(const {x,z} of axes){
    f.box(x,.265,z,.379,.53,.459,dress)
    f.box(x,spring,z,.371,.135,.411,dress)
    f.box(x,3.463,z,.373,.232,.429,wall)
  }
  columnRow(f,axes,{base:.53,bearing:3.347,order:'ionic',radius:.12,colour:wall.tint,trim:dress.tint})
  f.box(0,3.475,.149,2.17,.257,.4,wall)
  course(f,stone,[[-1.178,3.528,0],[1.178,3.528,0]],
    profile(-.016).projection(.338).ovolo(.061,.064).projection(.021).drip(.018,.007)
      .projection(.029).fillet(.08).weather(.483,.065).points)
  // Open loops against the window. Keep the central badge below its sill.
  arms(f,{x:0,y:3.982,z:.187,size:.483,colour:dress,crest:null})
  for(const k of sides){
    const g=carving(f,{x:k*.635,y:3.949,z:.124,colour:dress,range:450})
    scroll(g.child(0,0,0,.818),{side:k})
    g.tube(samples(16,t=>[k*(.199-.588*t),.215*Math.sin(t*pi),.046]),.038)
    for(let i=0;i<3;i++)blade(g.child(k*.17,-.147,.047,.258,k*(.212-i*.612)),{lobes:2,curl:.24})
  }
}

export function urn(f,x,y,z){
  f.box(x,y+.06,z,.343,.12,.343,dress)
  revolve(f,stone,[[.119,.157],[.15,.156],[.17,.092],[.203,.082],[.225,.123],
    [.266,.159],[.321,.171],[.381,.164],[.447,.123],[.477,.108],[.493,.141],
    [.526,.143],[.54,.119],[.586,.048],[.618,.04],[.654,.056],[.704,.008]]
    .map(([h,r])=>[y+h,r]),{x,z,creases:[1,3,9,10,11,13],range:760,caps:true})
}

function crest(f,j){
  const outline=samples(32,t=>[(t-.5)*w,top+.976-.715*Math.sin(pi*t)**.634])
  const cut=[[-w/2,top-.061],...outline,[w/2,top-.061]]
  const draw=mouldings(f,780),trace=stoneTrace(draw)
  trace.plane(reliefColour(wall),.012,cut)
  trace.plane(reliefColour(wall),-.193,cut)
  trace.bevel(stone,cut,.012,cut,-.193)
  section(outline,[[0,-.2],[0,.039],[.023,.059],[.043,.059],[.051,.097],
    [.11,.097],[.122,.081],[.122,-.223]],(...p)=>draw(stone,...p))
  for(const k of sides){
    f.box(k*(w/2-.064),top+.454,-.065,.139,1.039,.286,wall)
    if(k<0&&j!==-2)continue
    urn(f,k*(w/2-.031),top+1.02,-.071)
  }
}

export function staircase(b,s,band,cornice){
  const faces=[]
  for(let j=-2;j<=2;j++){
    const a=j*pi/4
    const f=b.elevation('stair-'+(j+2),face(s,r*Math.sin(a),r*Math.cos(a),a),{width:w,top,skin:true})
    faces.push(f)
    if(j===0)portal(f)
    else light(f,'lower',()=>.748,x=>rake(0,j+x/w)-.224,false)
    for(let i=0;i<3;i++){
      const sill=x=>!i&&!j?4.231:rake(i,j+x/w)+.358
      light(f,'landing-'+i,sill,i===2?10.548:4.803+2.766*i+rate*j)
    }
    crest(f,j)
  }
  const stub=1.19-w/2
  s.footprintPolygon([[-r,-1.19],[-r,w/2],[-w/2,r],[w/2,r],[r,w/2],[r,-1.19]])
  for(let j=0;j<4;j++)s.obstacle(0,0,w,2*r,j*pi/4)
  s.obstacle(0,-1.19+stub/2,2*r,stub)
  for(const k of sides){
    const end=face(s,k*r,-1.19+stub/2,k*pi/2)
    const g=b.elevation('stair-return-'+k,end,{width:stub,top,skin:true})
    if(k<0)faces.unshift(g)
    else faces.push(g)
  }
  for(let i=0;i<3;i++){
    // The inner and outer edges meet separately on the arris bisector.
    const corner=j=>string.map(([d,v])=>{
      const a=j*pi/4,radius=(r+d)/Math.cos(pi/8)
      return [radius*Math.sin(a),rake(i,j)+v,radius*Math.cos(a)]
    })
    const ends=k=>string.map(([d,v])=>[k*(r+d),rake(i,k*2.5)+v,-1.19])
    const left=[ends(-1),corner(-2.5),corner(-1.5),corner(-.5)]
    const right=[corner(.5),corner(1.5),corner(2.5),ends(1)]
    for(const rows of i?[left.concat(right)]:[left,right])
      loft(s,stone,rows,{smooth:false,caps:true,range:780})
  }
  const path=perimeter(faces,{closed:false})
  path.moulding({y:.438,profile:band,colour:dress})
  path.moulding({y:top-.32,profile:cornice,colour:dress})
  // A low cover behind the scalloped parapet. POX0064485, from above.
  const rim=(y,q)=>samples(8,t=>[q*Math.sin(2*pi*t+pi/8),y,q*Math.cos(2*pi*t+pi/8)],true)
  const lead=reliefColour('#676866','lead')
  const eaves=rim(top-.045,2.736),peak=rim(top+.337,.146)
  loft(s,lead,[eaves,peak],{smooth:false,caps:true,range:1400})
  for(let i=0;i<8;i++)s.beam(...eaves[i],...peak[i],.036,lead)
}
