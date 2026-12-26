import {Color} from 'three'
import {site} from '../core/site.js'
import {material} from '../architecture/materials.js'
import {brickHead,face,pi,sides,stack} from '../architecture/range.js'
import {hippedRange} from '../architecture/hipped.js'
import {mouldings} from '../architecture/nearby.js'
import {building} from '../architecture/building.js'
import {gableFace} from '../architecture/gable.js'
import {roofLight} from '../architecture/roofs/leadwork.js'
import {roofFootprint,roofPlanes,roofWing} from '../architecture/roofs/roofPlanes.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'

const stone=material('weatheredAshlar','#c2b292'),dress='#dfcfae',slate='#50535b'
const buff=material('brick','#bd9467'),red=material('brick','#9c6449')
const record={period:1900,source:'OS 25-inch north. Somerville College through the decades, 1879–1912 plate 3. Somerville College Library, October 1915, image-122 c.1900. OXSCW17 §1.3.18. NHLE 1046619.'}
const bath=new Color(dress)

function frame(datum,[x,z],[X,Z]){
  const f=face(datum,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.w=Math.hypot(X-x,Z-z)
  return f
}

// Cut the square of the outer fillet first. The four spandrels close
// back to that cut, with the glazing behind the throat of the ring.
function roundel(f,x){
  const y=5.91,r=.404
  f.opening({id:x<0?'west-eye':'east-eye',kind:'fixed',x,y,width:2*r,height:2*r,lights:1,rows:1},()=>{
    const draw=mouldings(f,640),ash=new Color(stone.tint)
    const ring=(a,d,z)=>[x+Math.cos(a)*d,y+Math.sin(a)*d,z]
    const square=a=>ring(a,r/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),0)
    const profile=[[r,0],[r,.047],[.379,.064],[.367,.062],[.348,.027],[.322,.026],[.31,.052],[.295,.052],[.282,-.117]]
    for(let i=0;i<32;i++){
      const a=i*pi/16,b=(i+1)*pi/16
      draw(ash,square(a),square(b),ring(b,r,0),ring(a,r,0))
      for(let j=1;j<profile.length;j++){
        const p=profile[j-1],q=profile[j]
        draw(bath,ring(a,...p),ring(b,...p),ring(b,...q),ring(a,...q))
      }
    }
    f.cyl(x,y,-.128,.299,.299,.024,'#354447',32,0,pi/2)
    f.box(x,y,-.104,.559,.032,.038,{ornament:'#968a70'})
  })
}

function porch(f){
  f.part('portico',{kind:'porch',x:0,y:1.9,width:4.18,height:3.8,projection:2.23})
  f.door({id:'house-door',width:1.59,height:2.36,sill:.21,paired:true,paint:'#493226',fanlight:'round',fanHeight:.61})
  f.box(0,.049,1.05,3.91,.32,2.28,stone)
  f.box(0,-.185,2.358,3.99,.54,.336,stone)
  for(const k of sides){
    const x=k*1.45,z=1.65
    f.box(x,1.693,.103,.443,2.97,.207,dress)
    f.box(x,.322,z,.591,.226,.591,dress)
    revolve(f,bath,[[.435,.272],[.473,.272],[.515,.217],[.54,.228],[.57,.213],
      [.593,.191],[2.872,.156],[2.89,.184],[2.931,.18],[2.946,.163],[3,.182],[3.067,.245],[3.096,.245]],
      {x,z,steps:20,creases:[2,5,6,8,9]})
    f.box(x,3.154,z,.54,.116,.54,dress)
    f.obstacle(x,z,.591,.591)
    roundel(f,k*1.531)
  }
  f.box(0,3.391,1.02,3.85,.359,2.04,stone)
  f.box(0,3.623,1.079,4.02,.105,2.158,dress)
  f.box(0,3.73,1.115,4.18,.11,2.23,dress)
  f.box(0,3.801,1.11,4.2,.034,2.24,'#706c66')
}

function sash(f,id,x,y,w=1.28,h=1.97,trim='#ece0c5'){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights:3,rows:4,trim})
}

function course(f,y,h,d,colour){
  f.moulding({y,colour,mitres:[1,1],profile:[[-.02,-h/2],[d,-h/2],[d,h/2-.023],[.012,h/2],[-.02,h/2]]})
}

// Somerville College Library, Through the decades, 1879–1912 plate 3,
// lower right. One upper sash between two eyes, one clear on either
// side and an obscured outer pair. Five axes inferred from the two
// lower left sashes. Rear and side lights and hip pitches are estimates.
function house(datum){
  const from=[-.32,-508.16],to=[15.46,-515.39]
  const s=frame(datum,from,to)
  const width=s.w,depth=9.68,eaves=7.84,base=-1.3
  const model=building(s,{id:'somerville/walton',...record,
    inferred:'Outer bays, side lights, column section and attic lighting.',
    from,to,width,wall:stone,eaves,base,depth})
  s.box(0,(eaves+base)/2,-depth/2,width-.32,eaves-base,depth-.32,stone)
  s.block(0,-depth/2,width,depth)
  s.box(0,eaves-.1,-depth/2,width+.32,.22,depth+.32,dress)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const left=model.elevation('left',face(s,-width/2,-depth/2,-pi/2),{skin:true,width:depth})
  const right=model.elevation('right',face(s,width/2,-depth/2,pi/2),{skin:true,width:depth})

  // OXSCW17 §1.3.18 gives five rooms in a raised roof. Its “1985”
  // reads 1895 in NHLE 1046619. One low light per room is a choice,
  // keeping the unbroken cornice and low skyline of the drive photo.
  const roof={z:-depth/2,width:width+.28,depth:depth+.28,hip:3.61,rise:2.31,y:eaves}
  const bearing=roofWing(roof)[1]
  const openings=[-6.07,-3.26,0,3.26,6.07].map((x,i)=>{
    const z=-2.06
    model.part('attic-'+i,{kind:'roof-light',x,y:8.97,z,width:1.04,depth:1.27})
    return roofLight(s,{bearing,plan:roofFootprint({x,z,width:1.04,depth:1.27}),cover:'#8b8071',glass:'#485c62'})
  })
  for(const k of sides)openings.push({plan:roofFootprint({x:k*6.41,z:-4.84,width:1.334,depth:.736})})
  roofPlanes(s,{wings:[roof],colour:slate,thickness:.105,openings})
  porch(front)
  for(const [i,x] of [-6.77,-3.73,0,3.73,6.77].entries()){
    sash(front,'chamber-'+i,x,5.91,1.37,2.17)
    if(x)sash(front,'parlour-'+i,x,2,1.37,2.31)
  }
  for(const [i,x] of [-3.11,0,3.11].entries()){
    for(const f of x<0?[right]:[left,right]){
      sash(f,'lower-'+i,x,2,1.32,2.31)
      sash(f,'upper-'+i,x,5.91)
    }
  }
  sash(rear,'lower',-6.61,2.12)
  sash(rear,'upper',-6.61,5.91)
  for(const f of [front,rear,left,right]){
    course(f,.258,.658,.065,stone)
    course(f,3.949,.164,.122,dress)
    course(f,7.495,.132,.103,dress)
  }
  for(const k of sides)stack(s,k*6.41,9.04,-4.84,3,stone)
  return s
}

const eaves=10.93,depth=16.41
function chamber(f,id,x,y){
  sash(f,id,x,y,1.21,1.97,'#d9c6a6')
  brickHead(f,x,y+.986,1.21,'#d6bd90')
  f.box(x,y+1.147,.037,.167,.335,.103,dress)
}

// Roll the coping down the shoulders of each attic. The slender
// pilasters descend to the keys of the upper pair.
function crowningGable(f,x){
  const g=face(f,x,0)
  const side=[[2.12,0],[2.12,.23],[2.07,.42],[1.95,.56],[1.77,.66],
    [1.62,.79],[1.52,.97],[1.49,1.17],[1.49,1.41],[1.19,1.41],[0,2.82]]
  const path=[...side.slice(0,-1).map(([a,b])=>[-a,b]),...side.slice().reverse()]
  const outline=z=>path.map(([a,b])=>[a,eaves+b,z])
  loft(g,new Color(buff.tint),[outline(-.28),outline(.032)],{caps:true,smooth:false})
  sweep(g,bath,outline(-.12),[[-.05,-.2],[-.05,.2],[.04,.2],[.08,.15],[.08,-.2]],
    {up:[0,0,1],closed:true,caps:true})
  for(const k of sides)g.box(k*1.13,11.36,.054,.152,1.89,.126,buff)
  g.box(0,12.25,.085,3.21,.106,.23,dress)
  g.box(0,11.55,.092,.225,1.39,.187,buff)
  g.cyl(0,13.849,-.112,.052,.102,.318,dress,9)
}

function endBay(f,x){
  const depth=.89,cut=.79,w=2.01
  const mid=face(f,x,depth)
  const bay=f.elevation('canted',mid,{width:w,base:-.67,top:eaves,skin:true})
  mid.box(0,5.13,-.536,w,11.6,.752,buff)
  mid.block(0,-depth/2,w,depth)
  const faces=[bay]
  for(const k of sides){
    const side=face(f,x+k*(w+cut)/2,depth/2,k*Math.atan2(depth,cut))
    const width=Math.hypot(depth,cut)
    side.box(0,5.13,-.08,width,11.6,.16,buff)
    side.obstacle(0,0,width,.17)
    faces.push({...side,w:width})
  }
  for(const p of faces){
    for(const y of [.39,3.56,7.21,10.84])p.box(0,y,.053,p.w+.094,.18,.122,red)
  }
  const hip=[[x-w/2-cut,0],[x-w/2,depth],[x+w/2,depth],[x+w/2+cut,0]]
  const draw=mouldings(f,640),lead=new Color('#6a6661')
  for(let i=1;i<hip.length;i++){
    const p=j=>[hip[j][0],eaves,hip[j][1]]
    draw(lead,p(i-1),p(i),[x,11.67,-.02])
  }
  for(const [i,y] of [1.94,5.45,9.07].entries())chamber(bay,'side-'+i,0,y)
}

// The surveyed wing line continues 1.6 m into the villa. End its skin
// on the villa flank. Plate 3 and image-122 give two pairs of upper
// sashes on each floor, two shaped heads, two tall stacks, one timber
// bay and a three-storey masonry cant on the return. The orientation
// of the photo and the division of the roof behind it are inferred.
function addition(datum,villa){
  const from=[-12.12,-509.61],to=[-1.43,-514.49]
  const surveyed=frame(datum,from,to)
  const [a,b]=villa.survey(-villa.w/2,0)
  const dx=a-from[0],dz=b-from[1],c=Math.cos(surveyed.yaw),t=Math.sin(surveyed.yaw)
  const width=dx*c-dz*t,step=dx*t+dz*c
  const s=face(surveyed,(width-surveyed.w)/2,0)
  const model=building(s,{id:'somerville/walton-wing',...record,width,depth,eaves,wall:buff,base:-1,
    joins:[{to:'somerville/walton',step}],
    inferred:'Garden orientation, return spacing beyond cant, twin pitches, rear fenestration.'})
  s.box(0,(eaves-1)/2,-depth/2,width-.32,eaves+1,depth-.32,buff)
  s.block(0,-depth/2,width,depth)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const left=model.elevation('west',face(s,-width/2,-depth/2,-pi/2),{width:depth,skin:true})
  const right=model.elevation('east',face(s,width/2,-depth/2,pi/2),{width:depth,skin:true})
  for(const f of [front,rear,left,right]){
    for(const y of [.39,3.56,7.21,10.84])course(f,y,.18,.095,red)
    for(const y of [3.71,7.36])course(f,y,.067,.125,buff)
  }
  for(const k of sides){
    const x=k*2.47
    crowningGable(front,x)
    for(const j of sides){
      const u=x+j*1.13
      chamber(front,'top-'+u,u,9.07)
      chamber(front,'middle-'+u,u,5.45)
      if(k===1||j===1)chamber(front,'lower-'+u,u,1.94)
      else{
        front.bay({id:'timber',x:u,width:2.53,projection:.77,frontWidth:2.02,
          base:.21,top:3.03,lights:2,columns:2,rows:4,y:1.84,height:2.07,surround:'#c7af87',trim:'#eadab8'})
        front.box(u,-.184,.353,2.06,.811,.72,buff)
        front.box(u,.14,.368,2.13,.16,.784,stone)
        front.block(u,.37,2.15,.74)
        roofPlanes(front,{wings:[{x:u,z:.33,y:3.04,width:2.62,depth:1.07,rise:.45,hip:.45}],colour:'#746c5a',thickness:.065})
      }
      for(const y of [1.94,5.45,9.07])sash(rear,'room-'+u+'-'+y,u,y,1.18,1.86)
    }
    const z=-depth/4
    s.box(x,14.04,z,1.11,4.83,1.56,buff)
    for(const dx of sides)for(const dz of sides)s.box(x+dx*.516,14.04,z+dz*.735,.188,4.83,.189,red)
    for(const y of [15.92,16.46])s.box(x,y,z,1.39,.173,1.84,buff)
  }
  for(const k of sides)front.box(k*(width/2-.098),5.38,.02,.197,10.82,.116,red)
  endBay(left,5.84)
  for(const [i,x] of [-6.75,-3.74,-.63,2.48].entries()){
    for(const y of [1.94,5.45,9.07])chamber(left,'return-'+i+'-'+y,x,y)
  }
  for(const x of [4.49,6.68])for(const y of [2.04,5.44,9.07])sash(right,'yard-'+x+'-'+y,x,y,1.1,1.81)
  // Short transverse ridges terminate against the front pitch. Each
  // meets the stepped parapet inside its two curved shoulders.
  const wings=sides.map(k=>({x:k*2.47,z:-1.802,y:eaves,width:3.46,
    depth:3.97,rise:2.61,yaw:pi/2}))
  for(const z of [-depth/4,-3*depth/4]){
    wings.push({z,width:width+.16,depth:depth/2,rise:3.27,y:eaves})
    s.gable(width/2-.105,eaves,z,.21,3.27,depth/2,buff)
    // Long narrow attic light above the canted end in image-122.
    const g=face(s,-width/2,z,-pi/2)
    if(z===-depth/4){
      gableFace(g,{width:depth/2,eaves,base:eaves,rise:3.27,wall:buff})
      const attic=model.elevation('west-attic',g,{width:depth/2,base:eaves,top:eaves+3.27})
      attic.opening({id:'loft',kind:'fixed',x:0,y:12.38,width:.43,height:1.17,lights:1,rows:3,trim:'#735643'})
    }else s.gable(-width/2+.105,eaves,z,.21,3.27,depth/2,buff)
    for(const k of sides)g.beam(k*depth/4,eaves,.01,0,eaves+3.33,.01,.16,dress)
  }
  const openings=sides.map(k=>({plan:roofFootprint({x:k*2.47,z:-depth/4,width:1.11,depth:1.56})}))
  roofPlanes(s,{wings,openings,colour:slate,thickness:.108})
}

function link(villa){
  // Lane's NE addition and advanced east front (OXSCW17 §1.3.18).
  // Return to the villa flank one bay east of the original link survey
  // (-3.02,-515.47)–(6,-519.56). The precise east projection is unknown.
  const w=6.32*Math.cos(villa.yaw)+11.4*Math.sin(villa.yaw)+3.21
  const s=face(villa,(w-villa.w)/2,-9.68)
  s.w=w
  const {right,rear}=hippedRange({id:'somerville/walton-link',...record,
    inferred:'Rear stair and service lights, eaves and roof form.',depth:7.06,wall:material('brick','#b78763'),
    eaves:9.13,cornice:'#9a694b',roof:{rise:2.33,cover:slate}},s)
  for(const x of [-5.01,-2.48,0,2.48,5.01]){
    sash(rear,'upper-'+x,x,7.32,1.08,1.66)
    if(x===0){
      rear.door({id:'yard',width:1.08,height:2.19,sill:.13,paint:'#4f4437'})
      sash(rear,'landing',0,3.94,1.08,1.94)
    }else sash(rear,'lower-'+x,x,2.16,1.12,1.93)
  }
  for(const x of [-1.62,1.62])for(const y of [2.16,6.63])sash(right,'service-'+x+'-'+y,x,y,1.12,1.93)
}

export function somervilleWalton(){
  const datum=site(7.57,-511.775,7.57,-511.775)
  const villa=house(datum)
  addition(datum,villa)
  link(villa)
}
