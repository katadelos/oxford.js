import * as T from 'three'
import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'
import {face,pitch,pi,sides,trim,lead,iron,oak} from '../../architecture/range.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {hoodMould} from '../../architecture/hood.js'
import {buttress as offsetPier,niche} from '../../architecture/gothic/stonework.js'
import {finial,vane} from '../../architecture/roofs/crowns.js'
import {blade,carving} from '../../architecture/ornament/relief.js'
import {traceryWindow} from '../../architecture/gothic/tracery.js'
import {gargoyle,carvedFace,beastHead} from '../../architecture/ornament/sculpture.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {ledge,mullions} from './witneyDressings.js'
import {churchLight} from './witneyTracery.js'

const gilt='#caab65',stone='#b3a489',dressed='#cebd9e',shade='#a59378',tile='#796f60'

// NHLE 1053046 after Street's 1865–69 work; north transept and porch
// in British Listed Buildings 102823, Britain Express 7475 and Geograph
// 868862. Witney District Museum gives 156 ft to the spire tip. Tracery,
// carving and lucarnes summarised, lead pitches from the DSM sections.
// OS SP3509S, EA SP35NE. Geograph 7936553 (west), 7936554 (north),
// 5326451 (north chapel), 7004995 (chancel), 8009774 (south doorway).
// Retain the pre-clock north face seen in the Simms photograph POX0170213.
const masonry=material('rubble',stone)
function range(p,name,x,z,w,d,h,r,cover=lead,lean=false){
  const origin=face(p,x,z+d/2)
  const model=building(origin,{id:'witney/st-mary/'+name,period:1905,width:w,depth:d,eaves:h,base:-1.52,
    source:'OS SP3509S, NHLE 1053046, Geograph 7936553/4, 5326451, 7004995, POX0440509',
    inferred:'EA SP35NE roof sections. Subsidiary glazing, leadwork and carving estimated.',wall:masonry})
  p.box(x,(h-1.52)/2,z,w-2*facingDepth,h+1.52,d-2*facingDepth,masonry)
  p.block(x,z,w,d)
  if(lean){
    p.box(x,h+r/2+.044,z,Math.hypot(w,r)+.24,.151,d+.225,cover,0,Math.atan2(r,w))
    for(const k of sides){
      const a=z+k*d/2
      mouldings(p)(new T.Color(stone),[x-w/2,h,a],[x+w/2,h,a],[x+w/2,h+r,a])
      p.beam(x-w/2-.08,h+.13,a,x+w/2,h+r+.13,a,.218,dressed)
    }
  }else pitch(p,x,h,z,w,d,r,cover,masonry)
  const ends={}
  for(const k of sides){
    const a=k<0?'north':'south',b=k<0?'west':'east'
    ends[a]=model.elevation(a,face(p,x,z+k*d/2,k<0?pi:0),{skin:true})
    ends[b]=model.elevation(b,face(p,x+k*w/2,z,k*pi/2),{skin:true,width:d})
    for(const f of [ends[a],ends[b]]){
      f.moulding({y:.51,colour:dressed,mitres:[1,1],profile:[[0,-.105],[.148,-.105],[.148,.049],[0,.105]]})
      ledge(f,h-.22,f.w,0,0,true)
    }
  }
  return ends
}

// NHLE 1053046. Empty niches, their shafts standing on a common
// oversailing sill. POX0440534: stiff leaves below the square abaci.
// The distribution and expressions of the human and animal masks
// on the C14 table are conjectural, as are the details of the foliage.
function tabernacle(f,width,y,spring){
  f.box(0,y+.201,-.22,width+.168,.21,.609,dressed)
  f.box(0,y+.068,-.22,width+.061,.13,.498,shade)
  niche(f,{width,depth:.44,y,spring,figure:null})
}
function corbelTable(side){
  const heads=[],masks=[]
  for(let i=-8;i<=8;i++){
    const x=i*.888
    side.box(x,9.234,.082,.191,.249,.257,stone)
    side.box(x,9.326,.142,.314,.116,.347,dressed)
    if(i%2)(i%4===1||i%4===-3?heads:masks).push({x,y:9.147,z:.197})
  }
  for(const [places,carve] of [[heads,carvedFace],[masks,beastHead]]){
    repeatRelief(side,places,f=>carve(carving(f,{size:.394,colour:dressed,range:106})))
  }
}

function buttress(f,x,height,depth=1.04){
  const g=face(f,x,0)
  offsetPier(g,{height,width:.93,depth,stages:height<4?2:3})
  g.box(0,-.49,depth/2,.93,1,depth,masonry)
  g.obstacle(0,depth/2,.93,depth)
}

// The bell lights have roll mouldings and boarded lower stages. The
// narrower pair under each spire gable has a pierced quatrefoil above.
function shutter(f,x,b,w,h,rise,blind=false){
  const top=b+h,spring=top-rise
  const draw=mouldings(f,760),trace=stoneTrace(draw)
  const arch=[[x-w/2,b],...archPath(x,spring,w/2,rise,true),[x+w/2,b]]
  trace.plane(new T.Color(blind?shade:'#282723'),.019,arch)
  const t=w<1?.52:1
  const paint=new T.Color(dressed)
  section(arch,[[0,0],[0,.16],[.036,.202],[.085,.216],[.13,.176],[.145,.08],[.184,.081],
    [.204,.163],[.25,.193],[.286,.16],[.31,.001]].map(([u,z])=>[u*t,z*t]),
    (...a)=>draw(paint,...a))
  if(blind)return
  const base=b+(w>1?3.36:0)
  if(w>1){
    f.box(x,b+1.68,.047,w,3.36,.06,shade)
    for(const y of [b,b+1.66,base])f.box(x,y,.129,w+.11,.134,.22,dressed)
  }
  for(let y=base+.12;y<spring;y+=w>1?.235:.207)
    f.box(x,y,.078,w-.019,.098,.146,'#857e6c',0,0,.42)
}
function quatrefoil(f,x,y,r){
  const trace=stoneTrace(mouldings(f,440))
  const ring=Array.from({length:48},(_,j)=>{
    const a=j*pi/24,d=r*(.79+.21*Math.cos(4*a))
    return [x+d*Math.cos(a),y+d*Math.sin(a)]
  })
  const outer=ring.map(([u,v])=>[x+(u-x)*1.22,y+(v-y)*1.22])
  trace.plane(new T.Color(iron),.024,ring)
  trace.bevel(new T.Color(shade),ring,.024,ring,.122)
  trace.bevel(new T.Color(dressed),ring,.122,outer,.058)
  trace.bevel(new T.Color(stone),outer,.058,outer,0)
}

function crossing(f){
  f.box(0,11.18,0,8.51,24.96,8.51,masonry)
  f.block(0,0,8.51,8.51)
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,4.255)
    for(const y of [13.91,22.96,23.39])ledge(side,y,8.93,0,.02,true)
    for(const x of [-1.96,0,1.96]){
      shutter(side,x,14.68,1.39,7.64,1.36,i===0&&x===0)
      hoodMould(side,{x,spring:20.96,radius:.98,rise:1.65,pointed:true,drop:.28,colour:dressed})
    }
    for(const k of sides){
      side.box(k*3.91,18.57,.076,.68,8.86,.176,masonry)
      for(const y of [14.35,20.82,22.81])side.box(k*3.91,y,.13,.75,.14,.27,dressed)
    }
    for(let j=-6;j<=6;j++)side.box(j*.63,23.22,.112,.24,.285,.39,dressed)
    const g=face(side,0,-.115)
    g.box(0,26.61,-1.03,2.27,6.04,2.06,masonry)
    pitch(face(g,0,-1.18,pi/2),0,29.56,0,2.36,2.27,2.89,shade,masonry)
    for(const k of sides){
      shutter(g,k*.427,24.11,.679,5.84,.62)
      g.beam(1.21*k,29.5,.056,0,32.57,.056,.177,dressed)
      g.box(k*.976,26.97,.072,.175,5.86,.225,dressed)
    }
    quatrefoil(g,0,30.52,.298)
    g.box(0,27.02,.119,1.87,.131,.19,dressed)
    finial(g,{y:32.35,height:.74,radius:.164})
  }
  for(const x of sides)for(const z of sides){
    const u=3.57*x,v=3.57*z
    f.box(u,24.52,v,1.34,2.07,1.34,masonry)
    f.cyl(u,25.56,v,.74,.94,.32,dressed,8,0,0,pi/8)
    f.cyl(u,27.47,v,.71,.74,3.61,stone,8,0,0,pi/8)
    for(const y of [25.77,29.16])f.cyl(u,y,v,.821,.849,.161,dressed,8,0,0,pi/8)
    f.cyl(u,31.27,v,.061,.76,4.12,stone,8,0,0,pi/8)
    finial(face(f,u,v),{y:33.19,radius:.216,height:.619})
  }
  // The scalloped band divides the two stages of the spire.
  f.cyl(0,29.34,0,2.279,4.47,11.46,'#998d76',8,0,0,pi/8)
  f.cyl(0,40.75,0,.071,2.279,11.36,'#aa9c83',8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4
    f.beam(4.49*Math.sin(t),23.61,4.49*Math.cos(t),0,46.47,0,.119,dressed)
  }
  // Scalloped change of stage on the spire (Taunt POX0116186,
  // 1900 and POX0440509). Heights estimated against the pinnacles.
  for(let i=0;i<8;i++){
    const facet=face(f,0,0,i*pi/4)
    facet.box(0,35.026,2.127,1.791,.093,.135,dressed)
    mouldings(facet,640)(new T.Color('#786d59'),[-.87,35.02,2.143],[.87,35.02,2.143],[0,35.78,2.014])
    for(const k of sides)facet.beam(0,35.78,2.035,k*.876,35.02,2.162,.119,dressed)
  }
  f.ball(0,46.42,0,.19,.25,.19,gilt)
  vane(f,{y:46.48,size:.77})
}

// Picture Oxon POX0440534 (undated) shows the boarded gates and open
// lattice. POX0064629 (c.1947) shows the same orders with gates open.
// Gate survival in 1905 and depth of the inner threshold are uncertain.
function northPortal(entry){
  entry.part('gates',{kind:'entrance',x:0,y:1.775,width:2.48,height:3.55,spring:2.31})
  const path=archPath(0,2.31,1.24,1.24,false,16).reverse()
  const quad=mouldings(entry),stonework=new T.Color(dressed)
  const profile=[[0,-.59],[0,-.43]]
  for(let j=0;j<4;j++){
    const r=-j*.21,z=-.43+j*.15
    profile.push([r-.04,z+.034],[r-.17,z+.034],[r-.21,z],[r-.21,z+.15])
    for(const k of sides){
      const x=k*(1.345+j*.21)
      entry.box(x,.62,(z-.62)/2,.21,3.36,z+.62,stone)
      entry.cyl(x,1.13,z+.039,.094,.105,2.06,dressed,10)
      entry.cyl(x,2.2,z+.039,.146,.094,.16,trim,8)
      const bell=carving(entry,{x,y:2.097,z:z+.128,size:.156,colour:'#d7c9ad',range:75})
      for(const a of [-1,0,1])blade(bell.child(a*.185,0,0,1.03,-a*.371),{curl:.427,lobes:2,veins:false})
      entry.box(x,2.298,z+.039,.26,.09,.29,trim)
      entry.box(x,.076,z+.039,.23,.19,.25,shade)
    }
  }
  profile.push([-.91,.17],[-.91,-.02])
  section(path,profile,(a,b,c,d)=>quad(stonework,a,b,c,d))
  const edge=archPath(0,2.31,2.08,2.08,false,16),fill=new T.Color(stone)
  for(let i=1;i<edge.length;i++){
    const [x,y]=edge[i-1],[u,v]=edge[i]
    quad(fill,[x,y,0],[u,v,0],[u,4.4,0],[x,4.4,0])
  }
  // A dark inner leaf behind the lattice and the deep round soffit.
  entry.cyl(0,2.31,-.62,1.25,1.25,.085,'#30271f',32,0,pi/2)
  entry.box(0,1.03,-.62,2.51,2.61,.1,'#30271f')
  // Short lattice rails fall below the compact scene's individual
  // fitting threshold. Keep them together with the gate at street level.
  const lattice={ornament:'#c9ab7e'},strap={ornament:iron},boards='#896848'
  for(const k of sides){
    const x=k*.62
    entry.box(x,.88,-.482,1.225,1.99,.096,boards)
    for(let j=-2;j<=2;j++)entry.box(x+j*.203,.93,-.43,.023,1.83,.015,strap)
    for(const y of [.31,1.88,2.54])entry.box(x,y,-.413,1.22,.072,.061,y<1?strap:boards)
    for(const u of [-.57,.57])entry.box(x+u,1.24,-.399,.081,2.59,.084,boards)
    for(const sign of sides)for(let j=-3;j<=3;j++){
      const t=j*.246,a=Math.max(-.295,-.54-t),b=Math.min(.295,.54-t)
      entry.beam(x+t+a,2.21+sign*a,-.435,x+t+b,2.21+sign*b,-.435,.053,lattice)
    }
    entry.ball(k*.168,1.65,-.373,.051,.09,.056,strap)
  }
  entry.box(0,-.045,-.13,2.55,.133,.99,dressed)
  entry.obstacle(0,-.48,2.48,.12)
}

export function parishChurch(){
  const p=site(0,0,-15376.74,-2745.61,-.376)
  crossing(p)
  const nave=range(p,'nave',-13.68,0,18.85,8.51,12.78,1.54)
  const choir=range(p,'chancel',10.73,0,12.95,8.49,8.97,3.75,tile)
  for(const x of [-2.02,0,2.02])churchLight(choir.east,'lancet-'+x,x,2.14,1.24,x?5.71:6.54,1,x?1.29:2.12)
  for(const k of sides){
    buttress(choir.east,k*3.78,8.33)
    choir.east.beam(k*4.34,8.98,.062,0,12.87,.062,.21,dressed)
    const flank=k<0?choir.north:choir.south
    for(const x of k<0?[-4.46,-1.75,1.02]:[.83,4.24])
      churchLight(flank,'lancet-'+x,x,2.37,.91,5.04,1,1.04)
    if(k<0)churchLight(flank,'chapel',4.15,1.87,2.25,5.22,3,1.42)
    else{
      flank.door({id:'priest',x:2.44,width:1.12,height:2.19,paint:oak})
      hoodMould(flank,{x:2.44,spring:2.14,radius:.73,rise:.83,pointed:true,drop:2.12})
    }
    ledge(flank,1.93,flank.w-2.3,k<0?0:-1.15)
    const front=face(p,0,k*20.125,k<0?pi:0)
    const arm=face(p,0,k*12.19,pi/2)
    const transept=building(front,{id:'witney/st-mary/'+(k<0?'north':'south')+'-transept',
      source:k<0?'POX0170213, POX0116186 (1900), Geograph 7936554, Street View M7HZPfp-WqDv8aHVj_UCzg (April 2025)':'POX0440512, POX0440514',
      inferred:'Upper tracery and subsidiary light divisions estimated from oblique views.',
      period:1905,width:8.51,depth:15.87,eaves:10.51,base:-1.635,wall:masonry})
    arm.box(facingDepth*k/2,4.44,0,15.87-facingDepth,12.15,8.51-2*facingDepth,masonry)
    arm.block(0,0,15.87,8.51)
    pitch(arm,0,10.51,0,15.87,8.51,1.61,lead,stone,[])
    const end=transept.elevation('end',front,{skin:true})
    churchLight(end,'great-window',0,2.33,k<0?5.82:5.16,7.71,k<0?7:5,k<0?3.783:2.93,k<0?'north':'south')
    ledge(end,2.02,8.65,0,.053,true)
    ledge(end,.59,8.65)
    const draw=mouldings(end),coping=new T.Color(dressed)
    for(const j of sides){
      const rake=[[0,12.18],[j*4.37,10.53]]
      section(rake,[[0,.026],[0,.118],[j*.052,.176],[j*.144,.18],[j*.168,.033],[j*.168,-.041]],
        (...p)=>draw(coping,...p))
      buttress(front,j*3.83,k<0?9.36:2.73)
      front.beam(j*4.37,11.14,.07,0,12.79,.07,.207,dressed)
      if(k<0){
        tabernacle(face(front,j*3.83,1.08),.83,4.52,6.27)
        gargoyle(front,{x:j*3.48,y:10.7,z:.09,size:.41,length:.78})
      }
    }
    front.gable(0,11.03,-.08,.36,1.65,8.51,stone,pi/2)
    front.box(0,10.77,-.08,8.51,.52,.36,stone)
    // POX0440514 looks NW past the blocked eastern arch.
    const outer=transept.elevation('east',face(p,4.255,k*12.19,pi/2),{width:15.87,skin:true})
    const inner=transept.elevation('west',face(p,-4.255,k*12.19,-pi/2),{width:15.87,skin:true})
    if(k<0){
      churchLight(outer,'lancet',-5.44,2.21,1.04,4.79,1,1.17)
      churchLight(outer,'curvilinear',-.77,1.95,2.69,5.13,3,1.8,'flowing')
      churchLight(outer,'perpendicular',4.44,1.96,2.57,5.05,3,1.47)
      churchLight(inner,'west-light',-5.51,1.85,2.61,5.27,3,1.81,'flowing')
      for(const x of [-1.29,4.08])mullions(outer,'upper-'+x,x,8.56,1.37,1.31,2,{rise:.32})
    }else{
      for(const x of [-1.26,1.26])churchLight(outer,'lancet-'+x,x,3.71,1.07,4.03,1,1.16)
      // Both openings are blocked in the surviving masonry (NHLE 1053046).
      for(const [x,r,h,s] of [[-5.32,1.37,1.92,3.51],[4.46,.81,.81,2.11]]){
        hoodMould(outer,{x,radius:r,rise:h,spring:s,pointed:r>1,drop:s,thickness:.205})
        hoodMould(outer,{x,radius:r-.2,rise:h-.2,spring:s,pointed:r>1,drop:s,thickness:.134})
      }
    }
    for(const x of [-3.14,1.98,6.76])buttress(outer,x,7.64)
    // Clerestory and the projecting corbel table below the parapet.
    if(k>0)for(const x of [-6.22,-3.11,0,3.11,6.22])quatrefoil(outer,x,8.61,.448)
    for(const x of [-6.99,6.99])gargoyle(outer,{x,y:10.99,size:.42,length:1.03})
    if(k<0)for(const x of [-7.27,-4.11,-.33,3.45,7.27])gargoyle(inner,{x,y:9.5,size:.28,length:.73})
    for(const side of [inner,outer]){
      if(k<0)corbelTable(side)
      side.box(0,10.78,0,15.98,.63,.35,stone)
      for(const y of [9.42,11.12])side.box(0,y,.08,16.12,.18,.44,dressed)
    }
    const clerestory=k<0?nave.north:nave.south
    for(let i=-2;i<=2;i++)churchLight(clerestory,'light-'+i,i*3.66,9.11,2.01,3.09,3,1.07)
    clerestory.box(0,12.99,0,18.92,.632,.42,masonry)
    ledge(clerestory,13.28,19.05)
    const aisleD=k<0?6.28:5.23
    const wing=range(p,k<0?'north-aisle':'south-aisle',-13.68,k*(4.255+aisleD/2),18.85,aisleD,7.15,1.05)
    const aisle=k<0?wing.north:wing.south
    churchLight(wing.west,'west',0,2.72,2.62,3.86,3,1.4)
    if(k<0){
      for(const x of [-1.1,7.12])mullions(aisle,'chapel-'+x,x,4.24,2.22,3.58,3,{hood:true})
      buttress(aisle,.77,6.38)
      buttress(aisle,8.91,6.38)
      gargoyle(aisle,{x:.73,y:7.12,size:.52})
    }else for(const x of [-6.77,-1.69]){
      churchLight(aisle,'south-'+x,x,1.85,2.49,4.57,3,1.38)
      buttress(aisle,x-2.08,6.38)
    }
    aisle.box(0,7.52,.02,18.91,.78,.43,stone)
    aisle.box(0,7.99,.02,19.06,.204,.665,trim)
  }
  // POX0440512 and POX0440509 from the Leys. Three-light chapel
  // below a single slope running down from the transept's west wall.
  const chapel=face(p,-6.78,20.52)
  const chapelModel=building(chapel,{id:'witney/st-mary/south-chapel',period:1905,width:5.05,
    depth:10.96,eaves:7.83,base:-1.67,wall:masonry,source:'POX0440512, POX0440509',inferred:'Slope and west bays estimated.'})
  chapel.box(.08,3.08,-5.56,4.89,9.5,10.8,masonry)
  chapel.block(0,-5.48,5.05,10.96)
  const chapelWest=chapelModel.elevation('west',face(chapel,-2.525,-5.48,-pi/2),{width:10.96,skin:true})
  const chapelEnd=chapelModel.elevation('south',chapel,{skin:true})
  for(const x of [-2.69,2.69])churchLight(chapelWest,'bay-'+x,x,2.84,2.51,3.97,3,1.31)
  buttress(chapelWest,0,6.67)
  chapel.box(0,8.61,-5.48,5.39,.19,11.2,lead,0,.299)
  for(const z of [0,-10.96]){
    mouldings(chapel)(new T.Color(stone),[-2.525,7.83,z],[2.525,7.83,z],[2.525,9.39,z])
    chapel.beam(-2.66,7.96,z,2.66,9.6,z,.24,dressed)
  }
  churchLight(chapelEnd,'south',0,2.84,2.51,3.97,3,1.31)
  chapel.box(0,2.63,.072,5.11,.18,.33,dressed)
  buttress(chapel,-2.14,5.95)
  const north=range(p,'north-chapel',-6.38,-12.76,4.25,4.45,6.56,1.409,lead,true)
  churchLight(north.north,'head',0,1.84,2.56,4.32,3,1.64,'flowing')
  mullions(north.west,'pair',0,3.65,1.77,2.72,2,{hood:true})
  const south=range(p,'chancel-chapel',7.21,6.14,5.91,3.79,6.69,.41)
  churchLight(south.south,'head',0,1.83,2.55,4.14,3,1.32)
  churchLight(south.east,'east',0,1.87,1.49,3.89,2,1.12)
  const porch=face(p,-17.33,-10.54,pi)
  porch.box(0,5.46,1.954,5.09,2.12,3.908,masonry)
  porch.box(0,1.62,1.725,5.09,5.49,3.45,stone)
  porch.footprint(0,2.03,5.09,4.09)
  porch.obstacle(0,1.725,5.09,3.45)
  for(const k of sides){
    porch.box(k*2.312,1.62,3.76,.466,5.49,.63,stone)
    porch.obstacle(k*1.892,3.76,1.306,.63)
  }
  const plane=face(porch,0,4.068)
  const model=building(plane,{id:'witney/st-mary/north-porch',period:1905,width:5.09,
    source:'OS SP3509, POX0440534, POX0064629',
    inferred:'Arch mouldings and gate proportions estimated. Date of gate removal unknown.',
    depth:4.068,eaves:6.52,wall:masonry})
  const entry=gableFace(model.elevation('north',plane,{top:8.34}),
    {width:5.09,base:4.4,eaves:6.52,rise:1.82,wall:masonry})
  northPortal(entry)
  pitch(face(porch,0,2.05,pi/2),0,6.52,0,4.49,5.39,1.82,tile,stone,[1])
  for(const k of sides){
    traceryWindow(entry,{id:'porch-light-'+k,x:k*1.21,sill:4.89,width:.756,height:1.44,
      rise:.395,jamb:.073,design:{cusps:3,rise:.358},stone:dressed,depth:.134,pitch:.191})
    entry.box(k*1.21,4.844,.057,.983,.116,.223,dressed)
    entry.beam(k*2.71,6.5,.127,0,8.47,.127,.224,dressed)
    buttress(entry,k*2.22,4.29,.67)
  }
  tabernacle(face(entry,0,.44),.961,4.55,6.24)
  finial(entry,{y:8.39,radius:.153,height:.68})
  const west=nave.west
  churchLight(west,'west',0,3.58,5.77,8.54,6,3.27,'west')
  for(const k of sides){
    buttress(west,k*3.55,3.83,1.68)
    west.beam(k*4.35,13.13,.092,0,14.71,.092,.227,dressed)
  }
  west.gable(0,13.01,-.09,.33,1.62,8.51,masonry,pi/2)
  west.box(0,12.91,-.06,8.51,.33,.32,masonry)
  finial(west,{y:14.66,height:.72})
  west.door({id:'entrance',width:1.88,height:2.58,paired:true,paint:oak})
  for(const r of [1.04,1.25])hoodMould(west,{spring:2.31,radius:r,rise:r*.69,drop:2.31,colour:dressed})
  hoodMould(west,{spring:3.38,radius:1.44,drop:3.38,colour:dressed})
}
