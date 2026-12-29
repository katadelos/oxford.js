import {retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,sides,pi} from '../architecture/range.js'
import {carving,blade,crocket,rosette} from '../architecture/ornament/relief.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {samples,revolve,loft} from '../architecture/geometry/surfaces.js'
import {archPath,section} from '../architecture/profiles.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {gothicProfiles} from '../architecture/gothic/orders.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {hinge} from '../architecture/craft/wrought.js'

export const bath=material('ashlar','#dfcba9'),lichen=material('weatheredAshlar','#b59f7c')
export const gibraltar=material('rubble','#c2ac88'),dark=material('iron','#303638')
const red=material('ashlar','#a4624c'),grey=material('ashlar','#877569')
const cedar=material('wood','#523023'),stain=reliefColour('#30393e')
const liver=reliefColour('#632e2d'),honey=reliefColour('#8d6c3c'),cobalt=reliefColour('#253146')

// The six-light window crosses the pitch line. Cut around the pointed
// head itself, not its enclosing rectangle. The same method lets each
// aisle gable stop at the true point of intersection with the main pitch.
export function stoneFace(model,id,s,width,base,eaves,rise=0,depth=.411,ridge=0){
  const f=model.elevation(id,s,{width,base,top:eaves+rise,wall:gibraltar})
  const a=width/2,outline=[[-a,base],[-a,eaves],[a,eaves],[a,base]]
  if(rise)outline.splice(2,0,[ridge,eaves+rise])
  const holes=[]
  const fill=masonryFaces(f,gibraltar)
  const trace=stoneTrace((_,...p)=>fill(...p))
  model.shell.push(()=>{
    trace.plane(gibraltar,0,outline,holes)
    // The interior lining follows all the apertures, including those
    // whose pointed heads carry up into a gable.
    if(depth<1&&id!=='north-porch'){
      const plaster=material('paint','#ebdcbd'),draw=stoneTrace(mouldings(f,520))
      draw.plane(plaster,-.293,outline,holes)
      for(const cut of holes)draw.bevel(plaster,cut,-.293,cut,-.104)
    }
  })
  // Bonded arrises are separate from the skin. No unpierced sheet
  // behind the glazing. End caps stop on the adjoining face.
  for(let j=0;j<outline.length-1;j++){
    const p=outline[j],q=outline[j+1]
    fill([...p,0],[...q,0],[...q,-depth],[...p,-depth])
  }
  f.pierce=(x,sill,path)=>holes.push(path.map(([u,v])=>[x+u,sill+v]))
  return f
}

export function mould(f,path,profile,colour=bath){
  const draw=mouldings(f,1200)
  section(path,profile,(...points)=>draw(colour,...points))
}
export function rake(f,w,h,r,cap=bath){
  mould(f,[[-w/2-.063,h-.067],[0,h+r+.018],[w/2+.063,h-.067]],
    [[-.092,-.272],[-.092,.094],[-.063,.119],[.042,.119],[.08,.066],[.08,-.272]],cap)
}
function rose(holes,x,y,r,n){
  // The point of each petal faces the eye. Keep the open spandrels
  // between the shoulders, especially on the two matching lower roses.
  const spin=(angle,t,u)=>[x+r*(Math.sin(angle)*t+Math.cos(angle)*u),y+r*(Math.cos(angle)*t-Math.sin(angle)*u)]
  holes.push(roundel(x,y,r*.118))
  for(let i=0;i<n;i++){
    const a=i*2*pi/n,h=Math.sin(pi/n)*.537
    const side=samples(9,t=>spin(a,.21+t*.664,h*Math.sin(t*pi)**.78*(.583+t*.72)))
    const other=samples(9,t=>spin(a,.21+t*.664,-h*Math.sin(t*pi)**.78*(.583+t*.72)))
    holes.push([...side,...other.slice(1,-1).reverse()])
    const b=a+pi/n
    holes.push([spin(b,.55,0),spin(b,.74,h*.423),spin(b,.849,h*.546),
      spin(b,.883,0),spin(b,.849,-h*.546),spin(b,.74,-h*.423)])
  }
}

function lancet(holes,x,r,h,rise){
  holes.push([[x-r,.107],...cuspedHead(x,h-rise,r,rise),[x+r,.107]])
}

// Google 2024-09, 135.40,191.35. Count from the sill upwards. The two
// groups of three rise to separate eight-petal wheels. Their centre
// mullion dies into a third wheel with a differently divided centre.
function design(type){
  const holes=[],rings=[],labels=[]
  if(type==='great'){
    for(const k of sides){
      const x=k*1.268
      for(let j=-1;j<=1;j++)lancet(holes,x+j*.788,.345,j===0?3.538:3.846,.539)
      rings.push([x,4.561,1.028,8])
      labels.push([x,3.241,1.211,2.615])
      holes.push([[k*.101,4.714],[k*.233,4.903],[k*.436,5.185],[k*.237,5.114],[k*.101,5.027]])
      holes.push([[k*2.354,4.134],[k*2.279,4.96],[k*2.401,4.788],[k*2.459,4.397]])
    }
    rings.push([0,6.204,1.135,6])
  }else if(type==='aisle'){
    for(let j=-1;j<=1;j++)lancet(holes,j*.894,.397,j===0?2.927:2.688,.632)
    for(const k of sides){
      holes.push(roundel(k*.748,3.272,.477,4))
      holes.push([[k*.081,3.06],[k*.292,2.732],[k*.391,2.659],[k*.444,2.836],[k*.223,3.126]])
      holes.push([[k*1.366,2.51],[k*1.165,2.714],[k*1.318,3.052],[k*1.378,2.835]])
    }
    holes.push(roundel(0,4.089,.659,5))
    holes.push(roundel(0,3.279,.169,4))
  }else if(type==='pair'){
    for(const k of sides)lancet(holes,k*.311,.257,1.261,.391)
    holes.push(roundel(0,1.598,.383,4))
  }else if(type==='bell'){
    holes.push([[-.587,.077],...archPath(0,3.516,.587,.429,true),[.587,.077]])
    holes.push(roundel(0,4.456,.443,3))
  }else if(type==='low'){
    lancet(holes,0,.359,1.922,.398)
    holes.push(roundel(0,2.254,.322,4))
  }
  for(const ring of rings)rose(holes,...ring)
  return {holes,rings,labels}
}

function bars(f,width,height,rise,type){
  const r=width/2
  const edge=openingContour({width,sill:0,head:height,rise,pointed:true,steps:18})
  const inner=insetContour(edge,Math.min(.044,.045*width))
  const {holes,rings,labels}=design(type)
  if(!holes.length)holes.push([[.111-r,.122],...cuspedHead(0,height-rise,r-.111,rise-.132),[r-.111,.122]])
  const draw=mouldings(f,1200),trace=stoneTrace(draw),pane=stoneTrace(glassFaces(f,1201))
  trace.bevel(lichen,edge,0,inner,-.093)
  trace.plane(bath,-.093,inner,holes)
  // The outline is also the return of the hood. Place the pipe mould
  // on a common setting line from the jamb all the way round the point.
  mould(f,edge,[[0,-.01],[0,.028],[.024,.058],[.049,.064],[.078,.042],[.08,-.034]])
  for(const [i,path] of holes.entries()){
    const long=path[0][1]<.13
    const inset=insetContour(path,long?.027:.013)
    trace.bevel(bath,path,-.093,inset,-.137)
    trace.bevel(lichen,inset,-.137,inset,-.26)
    if(type==='bell'||type==='vent'){
      trace.plane(reliefColour('#191817'),-.26,inset)
    }else{
      const colour=long?stain:i%2?cobalt:liver
      pane.plane(colour,-.26,inset)
      if(long){
        const field=insetContour(inset,.04)
        // Turn the coloured border through the cusps. Keep the iron
        // saddle bars ahead of the lead, ending in the stone reveals.
        trace.bevel(i%2?liver:cobalt,inset,-.254,field,-.253)
        diamondQuarries(f,field,{z:-.238,pitch:.157,gauge:.014,range:225})
        diamondQuarries(f,field,{z:-.277,pitch:.157,gauge:.014,range:170})
        const [[a,b],[,h]]=inset,c=inset.at(-1)[0]
        for(let y=b+.31;y<h;y+=.552){
          draw(dark,[a,y-.015,-.221],[c,y-.015,-.221],[c,y+.015,-.221],[a,y+.015,-.221])
          draw(dark,[a,y-.015,-.281],[c,y-.015,-.281],[c,y+.015,-.281],[a,y+.015,-.281])
          for(const u of [a+.023,c-.023])
            draw(honey,[u-.023,y-.023,-.216],[u+.023,y-.023,-.216],[u+.023,y+.023,-.216],[u-.023,y+.023,-.216])
        }
      }
    }
  }
  for(const [x,y,a] of rings){
    const path=samples(48,t=>[x+a*Math.sin(t*2*pi),y+a*Math.cos(t*2*pi)])
    mould(f,path,[[-.047,-.098],[-.047,-.039],[-.028,-.013],[.013,-.013],[.039,-.043],[.039,-.098]])
  }
  for(const [x,y,a,h] of labels)mould(f,[[x-a,0],...archPath(x,y,a,h,true,18),[x+a,0]],
    [[-.043,-.095],[-.043,-.015],[-.028,.017],[.032,.017],[.052,-.036],[.052,-.096]])
  if(type==='bell')for(let i=0;i<13;i++){
    const y=.188+i*.271
    loft(f,material('wood','#403a33'),[-.569,.569].map(u=>[[u,y,-.047],[u,y+.05,-.047],
      [u,y+.218,-.212],[u,y+.161,-.212]]),{smooth:false,caps:true})
  }
}

export function light(order,f,id,type,x,sill,width,height,rise){
  const path=openingContour({width,sill:0,head:height,rise,pointed:true,steps:18})
  f.pierce(x,sill,path)
  f.opening({id,kind:'tracery',x,y:sill+height/2,width,height,rise,
    lights:type==='great'?6:type==='aisle'?3:type==='pair'?2:1,bars:0,pattern:type},
    ()=>order.repeat(f,x,sill,0,['wesley',width,height,rise,type],g=>bars(g,width,height,rise,type)))
  const small=width<1.6
  order.label(f,{x,spring:sill+height-rise,width:width+(small?.129:.226),rise:rise+(small?.089:.131),
    profile:small?gothicProfiles.earlyEnglish:gothicProfiles.decorated,stops:!small})
  f.box(x,sill-.079,.033,width+.243,.158,.241,bath)
}

// Shafts stop under a carved bell. A capital on an inner order has to
// be narrower than the difference in radii of the two enclosing arches.
export function shaft(f,x,z,b,h,r,paint){
  revolve(f,paint,[[b,1.174*r],[b+.091,r],[h-.301,r*.924],[h-.225,r*1.11]],{x,z,steps:14,creases:[1,2]})
  for(const [y,k] of [[b,1],[h,-1]]){
    revolve(f,bath,[[0,1.473],[.05,1.473],[.074,1.16],[.112,1.391],[.157,1.178],[.176,1.03],[.222,1.05]]
      .map(([v,a])=>[y+k*v,r*a]),{x,z,steps:14,creases:[1,2,4]})
  }
  const seats=Array.from({length:5},(_,j)=>{
    const yaw=(j-2)*.737
    return {x:x+r*Math.sin(yaw),y:h-.245,z:z+r*Math.cos(yaw),yaw}
  })
  repeatRelief(f,seats,g=>blade(carving(g,{size:.187,colour:bath}),{width:.49,curl:.34,lobes:2}))
}

function door(f,r,spring,b,depth){
  const t=retain(f,'wesley-doors',380)
  const paint=carving(f,{colour:cedar,z:-depth})
  const cut=[[-r,b],...cuspedHead(0,spring-.124,r,r*.741),[r,b]]
  // Back the chamfer at the stop so no daylight leaks around its cusp.
  stoneTrace(mouldings(f,950)).plane(cedar,-depth-.01,cut)
  paint.slab(cut,-.101,.105,.019)
  for(const k of sides){
    const g=face(f,-k*(r-.057),-depth+.012,k<0?pi:0)
    for(const y of [b+.381,spring-.464])hinge(g,{y,length:r*.739,colour:dark})
    t.box(k*.036,(b+spring)/2,-depth+.032,.062,spring-b,.062,cedar)
    for(let j=1;j<=6;j++)t.box(k*(r*j/7),(b+spring-.247)/2,-depth+.005,.011,spring-.247-b,.014,'#2f221d')
    t.ball(k*.137,b+.833,-depth+.059,.054,.062,.048,'#b88944')
  }
}

// The three arches deliberately differ. The principal portal has a
// broader tympanum and the tower has three shafts to each jamb, with a
// much steeper field of little four-petalled bosses above the hood.
export function portal(f,id,x,width,spring,rise,depth,count,open=false){
  const r=width/2,b=.229,h=spring+rise
  const g=face(f,x,0),draw=mouldings(g,1200),trace=stoneTrace(draw)
  const clear=r-count*.193,spacing=depth/(count+.58)
  const arch=(u,v)=>openingContour({sill:b,width:2*u,head:v,rise:v-spring,pointed:true,steps:20})
  const path=arch(r,h)
  f.pierce(x,0,path)
  f.part(id,{kind:'entrance',x,y:(h+b)/2,width,height:h-b,depth})
  let last=path,z=0
  for(let i=0;i<count;i++){
    const d=.193*(i+1),a=r-d,next=arch(a,h-d*1.19),Z=-spacing*(i+1)
    const step=arch(a+.084,h-d*1.19+.09)
    trace.bevel(bath,last,z,step,Z+.096)
    trace.bevel(lichen,step,Z+.096,next,Z)
    const curve=archPath(0,spring,a+.084,h-d*1.19+.09-spring,true,20)
    mould(g,curve,[[-.081,Z],[-.081,Z+.043],[-.055,Z+.099],[-.02,Z+.132],[.019,Z+.132],
      [.051,Z+.103],[.072,Z+.13],[.089,Z+.083]],bath)
    for(const k of sides){
      const u=k*(a+.096)
      g.box(u,(b+.783)/2,Z+.073,.211,.783-b,.243,lichen)
      shaft(g,u,Z+.162,.783,spring,.089,red)
    }
    z=Z;last=next
  }
  const innerR=clear-.113
  const inside=[[-innerR,b],...cuspedHead(0,spring-.124,innerR,innerR*.741),[innerR,b]]
  trace.plane(bath,z,[...last,...inside.slice().reverse()])
  trace.bevel(lichen,inside,z,inside,-depth)
  mould(g,inside,[[0,z-.015],[0,z+.032],[.041,z+.068],[.094,z+.083],[.116,z+.017]])
  if(open){
    // The glazed head stays in the frame above the open door leaves.
    const hand=spring-.135
    const head=inside.slice(1,-1)
    trace.bevel(bath,[[ -innerR,hand],...head,[innerR,hand]],-depth,
      [[-innerR,hand],...head,[innerR,hand]],-1.55)
    trace.plane(cedar,-depth,[[-innerR,hand],...head,[innerR,hand]])
    for(const k of sides){
      g.box(k*(innerR+.083),(b+hand)/2,-1.213,.174,hand-b,.667,cedar)
      const leaf=face(g,k*(innerR-.015),-1.483,-k*pi/2)
      leaf.box(-k*innerR/2,(b+hand)/2,0,innerR,hand-b,.077,cedar)
      for(let j=0;j<7;j++)leaf.box(-k*(j+.5)*innerR/7,(b+hand)/2,.051,innerR/7-.006,hand-b,.039,cedar)
      const hook=k<0?leaf:face(leaf,-innerR,0)
      for(const y of [.532,1.786])hinge(face(hook,0,.085),{y,length:.654,colour:dark})
      leaf.ball(-k*.865,.996,.117,.044,.041,.044,'#c69b54')
    }
    g.box(0,hand-.013,-1.219,innerR*2,.094,.686,cedar)
  }else door(g,innerR,spring,b,depth)
  const centre=(h-count*.226+spring+innerR*.72)/2
  rosette(g,{y:centre,z,size:.362,colour:lichen})
  for(const k of sides){
    blade(carving(g,{x:0,y:centre-.185,z,size:innerR*.617,colour:bath,angle:k*1.977}),
      {width:.527,lobes:4})
    for(let n=1;n<=3;n++)
      rosette(g,{x:k*n*innerR*.187,y:centre+.148-.184*n,z,size:.171,colour:lichen})
  }
  mould(g,archPath(0,spring,r+.011,rise+.014,true,22),gothicProfiles.decorated)
  const line=archPath(0,spring,r+.095,rise+.118,true,11)
  repeatRelief(g,line.slice(1,-1).map(([x,y])=>({x,y,z:.135})),
    t=>rosette(t,{size:.115,colour:bath,petals:4}))
  for(let j=0;j<2;j++)g.box(0,b-.079-j*.113,-depth/2+.117*j,width+.05,.159,depth+.249+j*.226,bath)
}

export function gableCarving(f,x,base,span,rise,bosses){
  const g=face(f,x,.043)
  rake(g,span,base,rise)
  if(bosses){
    const sites=[]
    for(let j=0;j<7;j++)for(let i=-6+j;i<=6-j;i++){
      const u=i*.158,v=base+rise-1.219+.151*j
      if(Math.abs(u)<(1.23-j*.151)*span/(2*rise)-.03&&
        (span<4||Math.hypot(u,v-5.157)>.295))sites.push({x:u,y:v,z:-.013})
    }
    repeatRelief(g,sites,t=>rosette(t,{colour:lichen,size:.136,petals:4}))
  }
  for(const k of sides)for(let j=1;j<8;j++){
    const t=j/8
    crocket(g,{x:k*span*(1-t)/2,y:base+t*rise,z:.069,colour:lichen,size:.185,angle:k*.39})
  }
  for(const k of sides)crocket(g,{x:0,y:base+rise+.012,z:.04,angle:k*.575,colour:bath,size:.321})
  revolve(g,bath,[[base+rise,.117],[base+rise+.24,.073],[base+rise+.338,.115],[base+rise+.492,.015]],{steps:8,caps:true})
}

export function jambs(f,x,y,h,width){
  for(const k of sides){
    const u=x+k*(width/2+.15)
    shaft(f,u,.053,y,h,.097,grey)
    f.cyl(u,(y+h)/2,.053,.136,.136,.101,bath,10)
  }
}
