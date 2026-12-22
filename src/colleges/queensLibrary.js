// Upper Library, c.1910. From Back Quad the library is on the west,
// so the original north-to-south survey line is the GARDEN elevation.
// POX0065016 (c.1890) shows the west door and statues. POX0411007/8
// (1987–89) show the eastern order and iron glazing. Oxford City Council,
// 11 Dec 2007, planning report 07/01231/LBC §§5–6: Cockerell closed the loggia
// in 1843–45, leaving lights high in the arch heads. The low windows,
// central grille and formal east terrace belong to the 1930s.
import {ivy} from '../landscape/shoots.js'
import {Color} from 'three'
import {run,face,pi,sides} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {entablature,pediment,sill} from '../architecture/classical/portico.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {carving,festoon,acanthusSpray,scroll} from '../architecture/ornament/relief.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'

const depth=11.59,eaves=13.54
const wall=material('ashlar','#c9b799'),trim='#decdac'

const ash=new Color('#c9b799'),edge=new Color(trim),shade=new Color('#988264')
const iron=new Color('#373936'),glass=new Color('#697776')
const upper={width:1.91,sill:7.56,head:12.094,rise:.955}
const bars={width:2.084,sill:2.327,head:4.721,rise:1.042}
const niche={width:1.258,sill:.913,head:3.265,rise:.629}

// A rectangular cut takes the two dressed spandrels. Use the same
// contour at the rebate and the glass so no light leaks at the spring.
function aperture(f,id,x,spec,kind){
  const {width,sill,head,rise}=spec
  const r=width/2,sy=head-rise,g=face(f,x,0)
  f.opening({id,x,y:(head+sill)/2,width,height:head-sill,kind:'segmental',
    rise,lights:1,rows:kind==='upper'?15:4,bars:0,blind:kind==='niche'},()=>{
    const hole=openingContour(spec),arc=hole.slice(1,-1)
    const trace=stoneTrace(mouldings(g,960)),middle=(arc.length-1)/2
    trace.plane(ash,0,[...arc.slice(0,middle+1),[-r,head]])
    trace.plane(ash,0,[...arc.slice(middle),[r,head]])
    trace.bevel(shade,hole,0,hole,-.153)
    if(kind==='niche'){
      trace.plane(shade,-.151,hole)
      return
    }
    const glassFace=stoneTrace(glassFaces(g,960))
    if(kind==='barred'){
      glassFace.plane(new Color('#465255'),-.145,[[-r,3.31],...arc,[r,3.31]])
      glassFace.plane(new Color('#91a3a4'),-.145,[[-r,sill],[r,sill],[r,3.31],[-r,3.31]])
    }else glassFace.plane(glass,-.145,hole)
    const draw=mouldings(g,185),n=kind==='upper'?6:7
    for(let j=1-n;j<n;j++){
      const u=r*j/n,h=sy+Math.sqrt(r*r-u*u)
      const d=kind==='upper'&&j%3?.006:.017
      draw(iron,[u-d,sill,-.116],[u+d,sill,-.116],[u+d,h,-.116],[u-d,h,-.116])
    }
    const step=(sy-sill)/(kind==='upper'?12:2)
    for(let y=sill+step;y<head-.018;y+=step){
      const u=Math.sqrt(r*r-Math.max(0,y-sy)**2),d=Math.abs(y-sy)<.01?.025:.011
      draw(iron,[-u,y-d,-.097],[u,y-d,-.097],[u,y+d,-.097],[-u,y+d,-.097])
    }
  })
}

function upperFrame(g){
  const path=openingContour({...upper,steps:8})
  sweep(g,edge,path.map(([u,v])=>[u,v,0]),[[-.017,-.08],[-.017,.052],[.041,.052],
    [.063,.084],[.106,.084],[.126,.128],[.167,.128],[.167,-.01]],{up:[0,0,1]})
  const stone=carving(g,{range:185})
  for(const k of sides){
    const x=k*1.045,y=upper.head-upper.rise
    stone.block(x,y-.064,-.021,.298,.114,.226,.012)
    stone.block(x,y-.153,-.01,.245,.074,.176,.01)
  }
  stone.slab([[-.114,11.996],[.114,11.996],[.189,12.43],[-.189,12.43]],0,.19,.018)
}

function lowerOrder(f,pitch){
  const head=bars.head,sy=head-bars.rise
  const row=Array.from({length:11},(_,i)=>({x:(i-5)*pitch}))
  repeatRelief(f,row,g=>{
    jointedArch(face(g,0,.14),{width:bars.width,spring:sy,base:.42,
      band:.248,depth:.169,count:11,rows:7,range:185,scale:'medium'})
    const arc=openingContour({...bars,steps:8}).slice(1,-1)
    sweep(g,edge,arc.map(([x,y])=>[x,y,.133]),[[0,0],[0,.038],[.071,.051],[.099,0]],{up:[0,0,1]})
  })
  for(let i=0;i<=11;i++){
    const x=(i-5.5)*pitch,w=i===0||i===11?.5:1
    const u=x+(i===0?.244:i===11?-.244:0)
    for(let j=0;j<7;j++){
      const h=(sy-.42)/7
      f.box(u,.42+h*(j+.5),.06,.922*w,h-.021,.153,wall)
    }
    f.box(u,sy-.064,.09,1.114*w,.129,.25,trim)
  }
  f.course({y:.235,z:.047,height:.47,depth:.22,material:wall})
  f.course({y:.509,z:.102,height:.096,depth:.195,material:trim})
  sill(f,{y:5.057,width:f.w+.14,style:'continuous',height:.272,colour:trim})
}
function robe({joint,loft,line}){
  joint(0,1.04)
  loft([[.012,.233,.169],[.062,.273,.18],[.33,.211,.182,.021],
    [.77,.182,.146],[1.041,.154,.148],[1.332,.232,.114],[1.426,.089,.081]],
    'white',49,(p,t,j)=>{
      p[0]+=.017*Math.cos(t*7+j*.34)
      p[2]+=.031*Math.sin(7*t+.54*j)
    })
  for(const k of sides)line('white',.032,[[k*.066,1.416,.052],[k*.139,1.339,.092],
    [k*.096,1.208,.138],[k*.041,1.077,.149],[k*.128,.618,.125],[k*.18,.057,.161]])
}

function gardenBay(f,x,i){
  const g=face(f,x,0)
  if(i===0){
    f.door({id:'garden-door',paired:true,width:1.879,height:2.904,sill:.117,paint:'#473528'})
    entablature(g,{width:2.56,y:3.052,depth:.243,height:.319,colour:trim})
    pediment(g,{width:2.716,y:3.371,z:.288,rise:.512,depth:.338,colour:trim})
    return
  }
  aperture(f,'niche-'+(i+5),x,niche,'niche')
  const path=openingContour({...niche,steps:8})
  sweep(g,edge,path.map(([u,v])=>[u,v,.023]),[[-.023,-.104],[-.023,.04],
    [.052,.095],[.119,.095],[.119,-.035]],{up:[0,0,1]})
  sill(g,{width:1.74,y:.762,height:.15,style:'georgian'})
  g.box(0,.998,.032,.849,.17,.33,trim)
  g.box(0,.836,.018,1.411,.156,.226,wall)
  const k=Math.sign(i)
  figureRelief(g,{x:0,y:2.792,z:.01,bed:-.14,scale:1.08,compression:.694,
    yaw:-k*.181,look:i*.064,dress:tailor=>{
      robe(tailor)
      const {joint,line,loft}=tailor
      joint(0,.82)
      for(const j of sides)line('white',.042,[[j*.082,1.408,.022],[j*.218,1.324,-.009],
        [j*.206,1.074,-.071],[j*(.211+.009*i),.594,-.035],[j*.269,.059,.038]],.132)
      if(i%2)loft([[1.674,.112,.11],[1.703,.115,.116],[1.756,.079,.096]],'white',27)
      else line('white',.027,[[.153,1.338,.093],[.128,1.119,.161],[-.117,.89,.152],[-.243,.797,.042]])
    },range:110,
    hands:i%2?[[-.156,1.106,.248],[.185,.918,.201]]:[[-.263,.898,.186],[.061,1.188,.235]]})
}

function eagle(f){
  const g=carving(f,{y:eaves+2.283,z:.137,range:185})
  g.block(0,.074,-.287,.561,.148,.487,.022)
  g.oval(0,.503,0,.213,.354,.214)
  g.oval(0,.824,.071,.144,.139,.146)
  g.tube([[.022,.845,.16],[.164,.816,.233],[.192,.77,.221]],.055,{scale:t=>1-t*.83})
  for(const k of sides){
    g.tube([[k*.089,.366,0],[k*.105,.174,.026],[k*.107,.153,.136]],.047)
    g.oval(.194*k,.519,-.079,.085,.254,.147)
    for(let j=0;j<4;j++)g.tube([[.214*k,.615,.018-j*.038],
      [(.273+.016*j)*k,.439,-.019-j*.057],[(.275+.028*j)*k,.208,-.21-j*.028]],
      .041,{scale:t=>1-.832*t})
  }
}

function tympanum(f,garden){
  const y=eaves,z=.366
  const g=carving(f,{y,z,range:110})
  // Geoffrey Tyack, Country Life, 2014: Wisdom, putti, books and
  // mathematical instruments face the quad. On the west the dark areas
  // in POX0065016 establish the group but not its precise attributes.
  const pose={compression:.694,bed:.297,dress:robe,range:110}
  figureRelief(f,{...pose,x:0,y:y+1.527,z,scale:.926,lady:true,
    hands:[[-.412,1.265,.236],[.176,1.114,.234]]})
  for(const k of sides){
    figureRelief(f,{...pose,x:k*1.006,y:y+.957,z,scale:.769,yaw:-k*.447,lean:k*.869,
      hands:[[-.251,1.232,.222],[.292,1.289,.257]]})
    // Fan the feathers out towards the diminishing ends of the rakes.
    for(let i=0;i<6;i++){
      const rail=samples(9,t=>[k*(1.139+.097*i+t*(.962+.178*i)),
        .831-.094*i+(.756-.118*i)*(Math.sin(pi*t)*.384-t),.082+.078*Math.sin(pi*t)])
      g.tube(rail,.089,{scale:t=>.193+.94*Math.sin(pi*t)**.62})
    }
    for(let i=0;i<4;i++){
      const x=k*(1.805+i*.45)
      acanthusSpray(g.child(x,.078,-.025,.497-i*.079,-k*.833),{fine:false})
    }
  }
  if(!garden){
    for(let j=0;j<3;j++)g.child(-.648,.101+j*.147,.076,1,.053*(j-1)).block(0,0,0,.61,.124,.182,.017)
    for(const k of sides)g.tube([[.614,.673,.175],[.611+k*.233,.098,.23]],.029,{scale:t=>1-.81*t})
    g.oval(.614,.687,.174,.057,.057,.057)
  }
  eagle(f)
}

// The centre three bays form an engaged temple front. The wall behind
// the order remains unbroken between the windows. A common string is
// the sill of the lights and cap of the festooned pedestals below.
function pilaster(g){
  const b=carving(g,{range:640})
  b.block(0,9.878,-.032,.509,4.563,.233,.014)
  for(const [y,w,h,d] of [[7.601,.768,.103,.308],[7.69,.686,.078,.276],
    [7.771,.61,.091,.24],[12.042,.581,.068,.237],[12.113,.639,.066,.254],
    [12.416,.63,.568,.219],[12.644,.826,.079,.304],[12.734,.902,.093,.348]])
    b.block(0,y,-.02,w,h,d,.014)
  const capital=carving(g,{z:.19,y:12.103,range:110})
  for(const k of sides){
    acanthusSpray(capital.child(k*.146,.011,.012,.32,-k*.29),{fine:false})
    scroll(g,{x:k*.293,y:12.54,z:.252,size:.25,angle:k*.59,range:110})
  }
  acanthusSpray(capital.child(0,.117,.058,.451),{fine:false})
}

function attic(f,pitch){
  const length=f.w/2
  const faces=[-1.5,-.5,.5,1.5].map(i=>({x:pitch*i}))
  repeatRelief(f,faces,pilaster)
  const panel=carving(f,{range:185})
  for(let i=-5;i<=5;i++){
    const x=i*pitch
    if(Math.abs(i)<=1){
      f.box(x,6.361,.054,2.12,1.534,.146,wall)
      festoon(f,{x,y:6.738,z:.136,size:.746,width:2.12,drop:.591,count:7,folds:3,range:85})
    }else{
      panel.block(x,6.362,.012,2.28,1.053,.068,.033)
      panel.block(x,6.362,.074,2.076,.841,.061,.023)
    }
    if(Math.abs(i)>1){
      panel.block(x,14.267,.002,2.89,1.231,.044,.018)
      panel.block(x,14.267,.044,2.71,1.064,.038,.024)
    }
  }
  for(const {x} of faces){
    f.box(x,6.378,.072,.658,1.785,.295,wall)
    f.box(x,5.546,.114,.793,.209,.389,trim)
    f.box(x,5.706,.096,.724,.108,.329,trim)
  }
  for(const [y,h,style] of [[5.302,.168,'plain'],[7.293,.264,'georgian']])
    sill(f,{width:f.w+.067,y,height:h,style,colour:trim})
  for(const k of sides){
    panel.block(k*5.427,14.279,.017,.816,1.277,.104,.024)
    shield(f,{x:k*5.427,y:14.343,z:.121,size:.597,range:110})
  }
  const w=1.5*pitch+.162
  entablature(f,{path:[[-length,12.76,0],[-w,12.76,0],[-w,12.76,.136],
    [w,12.76,.136],[w,12.76,0],[length,12.76,0]],depth:.181,height:.78,colour:trim})
  f.box(0,14.247,-.221,f.w,1.49,.442,wall)
  f.box(0,15.009,-.171,f.w+.08,.147,.644,trim)
  pediment(f,{width:3*pitch+.51,y:eaves,z:.33,rise:2.04,depth:.49,colour:trim})
  f.part('pediment',{kind:'pediment',x:0,y:14.741,width:3*pitch+.51,height:2.91})
}

// Queen's Lane, Google ZmjuNMWJoPl_LmDxQdY5vg and EIXjyFQsqf70H8nB0fU70A,
// July 2022. One central light, sunk panels either side, a projecting
// strip on the east and iron stacks close against the two corners.
function lane(f){
  aperture(f,'north-light',0,upper,'upper')
  upperFrame(f)
  sill(f,{width:2.67,y:7.337,style:'georgian',height:.224})
  entablature(f,{width:depth,y:12.76,depth:.199,height:.78,colour:trim})
  sill(f,{width:depth,y:7.097,style:'continuous',height:.214})
  const field=carving(f,{range:185})
  for(const [x,w] of [[-3.684,2.226],[0,3.176],[3.704,2.23]]){
    for(const [base,top] of [[.45,6.71],[7.611,12.441]]){
      if(!x&&base>1)continue
      const path=[[-w/2,base],[w/2,base],[w/2,top],[-w/2,top]]
      const rail=path.map(([u,y])=>[x+u,y,.015])
      sweep(f,ash,rail,[[-.11,-.021],[-.11,.072],[.067,.072],[.088,.052],[.088,-.017]],
        {up:[0,0,1],loop:true})
    }
  }
  field.block(-2.033,6.213,-.025,.529,13.131,.424,.022)
  for(const k of sides){
    const x=k*(depth/2-.472)
    downpipe(f,{path:[[x,12.592,.178],[x,7.578,.178],[x,7.35,.38],
      [x,7.091,.38],[x,6.886,.147],[x,.286,.147],[x,.124,.336]]})
  }
}

// Frith, POX0070133 (1900–05). The transom divides a dark fan
// from a short run of four pale panes. The ivy bridges the heads and
// runs down the piers, leaving the panes free of growth.
function loggia(f,pitch){
  const leaves=[]
  for(let i=-5;i<=5;i++){
    const x=i*pitch
    sill(face(f,x,0),{y:2.167,height:.164,width:2.287,colour:trim})
    for(const j of [-1,0,1])f.box(x+j*bars.width/4,2.838,-.044,.052,1.026,.122,'#493f35')
    for(const y of [2.366,3.314])f.box(x,y,-.052,bars.width,.078,.124,'#534739')
    leaves.push([x,4.872,.186,pitch*.59,.379])
    if(i===5)continue
    const h=2.174+.144*Math.cos(i*2.33)
    leaves.push([x+pitch/2,4.587-h,.182,.415,h],
      [x+pitch/2,4.403,.21,.761,.524])
    if(i%3===0)leaves.push([x+pitch*.727,1.743,.146,.527,.658])
  }
  ivy(f,leaves)
}

function elevation(f,garden){
  const pitch=f.w/11
  const upperFrames=[]
  for(let i=-5;i<=5;i++){
    const x=i*pitch
    aperture(f,'upper-'+(i+5),x,upper,'upper')
    upperFrames.push({x})
    if(garden)gardenBay(f,x,i)
    else aperture(f,'light-'+(i+5),x,bars,'barred')
  }
  repeatRelief(f,upperFrames,upperFrame)
  lowerOrder(f,pitch)
  if(!garden)loggia(f,pitch)
  attic(f,pitch)
  tympanum(f,garden)
}

export function queensLibrary(){
  const garden=run(766.96,125.29,765.43,159.46)
  const court=face(garden,0,-depth,pi)
  const width=garden.w
  const model=building(court,{id:'queens/library',width,depth,eaves,base:-1.16,period:1910,wall,
    source:'OS 25-inch, EA DSM. POX0065016 garden, Frith POX0070133 and POX0411007/8 court. Oxford City Council 11 Dec 2007 07/01231/LBC §§5–6. Earth plan and obliques at 790,139. Queen’s Lane, July 2022.',
    inferred:'Glazing divisions, height of Cockerell infill, relief and individual poses.'})
  const front=model.elevation('front',court,{skin:true})
  const rear=model.elevation('garden',garden,{skin:true})
  const north=model.elevation('lane',face(court,width/2,-depth/2,pi/2),
    {skin:true,width:depth-2*facingDepth})
  front.box(-facingDepth/2,(eaves-1.16)/2,-depth/2,width-facingDepth,eaves+1.16,depth-2*facingDepth,wall)
  front.block(0,-depth/2,width,depth)
  for(const k of sides){
    front.box(k*(width/2-.197),14.245,-depth/2,.394,1.49,depth-.884,wall)
    front.box(k*(width/2-.171),15.009,-depth/2,.421,.147,depth-.986,trim)
  }
  roofPlanes(front,{wings:[{x:0,z:-depth/2,y:eaves,width:width-.31,depth:depth-.35,rise:2.39,hip:[3.3,3.3]}],
    colour:'#717679'})
  elevation(front,false)
  elevation(rear,true)
  lane(north)
}
