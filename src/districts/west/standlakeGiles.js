import {Color} from 'three'
import {posts,yardWall} from './standlakeEnd.js'
import {paving} from './standlakeFabric.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,iron,gradedSill,groundLevel} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {cuspedHead} from '../../architecture/gothic/tracery.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {spire} from '../../architecture/roofs/crowns.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {openingContour,wallOpening,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {archPath,section} from '../../architecture/profiles.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// Standlake OS 25-inch, 188, BM 222.2. The stair is on the SOUTH face
// of an octagon. Measure from its centre to the east gable, not along
// the road or the churchyard wall. Nave ridge after EA SP397036 DSM.
// Taunt 1895 POX0105097: TWO large windows west of the porch. The last
// southern light tucks behind the porch before the short transept.
const stone='#bfb499',edge='#ae9f82',trim='#d6caad',oak='#5b412c'
const wall=material('rubble',stone),dress=material('ashlar',trim)
const body=new Color(stone),rim=new Color(trim)
const base=-1.35

function plane(b,f,id,width,top,rise=0,low=base){
  if(rise)gableFace(f,{width,eaves:top,rise,base:low,wall})
  return b.elevation(id,f,{base:low,width,top:top+rise,skin:!rise})
}

function props(order,f,axes){
  order.buttresses(f,{axes,base,stages:[
    {width:.694,depth:.742,top:2.74,weather:.255},
    {width:.592,depth:.432,top:3.65,weather:.251}]})
}

function light(order,f,id,x,sill,width,height,rise,design={}){
  order.window(f,{id,x,sill,width,height,rise,design,glass:'#566364',pitch:.214,depth:.142,
    jamb:width<1.4?.086:.119,mullion:.114})
  f.box(x,sill-.061,.031,width+.196,.137,.281,dress)
  order.label(f,{x,spring:sill+height-rise,width:width+.239,rise:rise+.129,drop:.105})
}

function transept(g,b,order){
  const f=plane(b,face(g,20.5,10.66),'south-transept',6.62,5.77,1.03)
  g.footprint(20.5,1.05,6.62,19.22)
  f.obstacle(0,-.184,6.62,.368)
  props(order,f,[-2.893,2.893])
  // Early C14 intersecting work. The arches from the two outer
  // jambs spring beside the centre light, and make a lozenge above it.
  light(order,f,'crossing',0,1.457,2.618,4.303,1.72,{ribs:[
    {from:0,to:2/3,spring:2.55,rise:1.29,width:.127},
    {from:1/3,to:1,spring:2.55,rise:1.29,width:.127}]})
  for(const k of sides)f.beam(k*3.359,5.82,.028,0,6.85,.028,.177,dress)
}

export function stGiles(s,id){
  const g=site(0,0,-11286.17,2885,-.681)
  const outline=[[1.49,7.1],[9.375,7.1],[9.375,10.71],[13.165,10.71],[13.165,7.1],
    [17.19,7.1],[17.19,10.66],[23.81,10.66],[23.81,3.68],
    [35.04,3.68],[35.04,-3.68],[23.81,-3.68],[23.81,-12.57],[17.19,-12.57],[17.19,-7.1],[1.49,-7.1],
    [1.49,-1.25],[.803,-1.939],[-.803,-1.939],[-1.939,-.803],[-1.939,.803],[-.803,1.939],[.803,1.939],[1.49,1.25]]
  const b=building(g,{id,period:1910,width:35.04,depth:23.23,base,eaves:8.047,
    outline:outline.map(p=>g.survey(...p)),wall,roof:{type:'cross',rise:1.69},
    source:'OS 25-inch 188. NHLE 1367885, Taunt POX0105097, POX0118567, POX0200402, POX0200451 and POX0200390.',
    inferred:'Post-Rolfe church. Lead transepts, nave covering before C20 tile uncertain. Individual glazing, north elevations, slopes and dimensions estimated.'})
  const order=gothicOrder(g,{stone,trim,edge,style:'decorated'})
  transept(g,b,order)
  nave(g,b,order)
  crossing(g,b,order)
  chancel(g,b,order)
  yard(s,g,porch(g,b))
  tower(g,b,order)
  interior(g)
  order.finish()
}

// Square-headed Perpendicular lights. Five cusps on each clerestory
// light under a label which returns before the next bay begins.
function square(order,f,id,x,y,width,h,n,blind=false){
  const t=(width-.095)/n,r=(t-.105)/2
  f.opening({id,x,y:y+h/2,width,height:h,kind:'square',lights:n,bars:0,trim:dress},()=>{
    order.repeat(f,x,y,0,['flat',width,h,n,blind],g=>{
      const trace=stoneTrace(mouldings(g,850))
      const glass=blind?null:stoneTrace(glassFaces(g,851))
      const holes=Array.from({length:n},(_,i)=>{
        const u=t*(i-(n-1)/2)
        return [[u-r,.105],...cuspedHead(u,h-.486,r,.38,5),[u+r,.105]]
      })
      trace.plane(rim,0,[[-width/2,0],[-width/2,h],[width/2,h],[width/2,0]],holes)
      for(const hole of holes){
        trace.bevel(body,hole,0,hole,-.143)
        if(blind)trace.plane(new Color(edge),-.143,hole)
        else glass.plane(new Color('#4b5558'),-.143,hole)
      }
    })
  })
  f.box(x,y-.047,.027,width+.175,.128,.241,dress)
  order.label(f,{x,spring:y+h+.051,width:width+.259,drop:.226})
}

function leaves(n,rise=.435){
  return {lights:Array.from({length:n},()=>({rise,cusps:3}))}
}

function portal(f,order,id,x,width,h=2.09){
  const sill=Math.max(.043,gradedSill(f,x,width)),spring=sill+h,r=width/2
  f.door({id,x,width,height:h,sill,paint:oak,trim:oak,kind:'boarded',walkThrough:'left'})
  const head=archPath(x,spring,r,.842,true)
  f.aperture({part:id,x,width,base:spring,top:spring+.842})
  const draw=mouldings(f,800),trace=stoneTrace(draw)
  trace.plane(new Color(oak),-.077,head)
  for(const k of sides)trace.plane(body,0,[...head.filter(([a])=>k*(a-x)>=0),[x+k*r,spring+.842]])
  section([[x-r,sill],...head,[x+r,sill]],[[0,-.162],[0,-.069],[.075,.007],
    [.108,.007],[.162,.063],[.223,.063],[.223,-.009]],(...pts)=>draw(rim,...pts))
  order.label(f,{x,width:width+.374,rise:1.02,spring,drop:.069})
  f.box(x,sill-.176,.085,width+.262,.341,.524,dress)
  for(const k of sides){
    const d=f.w/2-width/2-k*x
    f.obstacle(x+k*(width+d)/2,-.183,d,.366)
  }
}

// The chamfers turn onto the inner face. Only the pier bases and
// the ends of the arcade interrupt the route across the aisles.
function archway(f,width,span,spring,rise,top,depth){
  const cut=(d,w)=>({depth:d,cut:openingContour({width:span+w,sill:0,head:spring+rise+w/2,
    rise:rise+w/2,pointed:true,steps:10})})
  wallOpening(f,{width,top,depth,front:body,back:body,lining:rim,
    layers:[cut(0,.334),cut(.093,.148),cut(.155,.148),cut(.226,0),
      cut(depth-.226,0),cut(depth-.155,.148),cut(depth-.093,.148),cut(depth,.334)]})
}

function porch(g,b){
  const f=face(g,11.27,10.71)
  const a=b.elevation('porch',f,{width:3.79,base,top:4.017})
  archway(a,3.79,1.991,1.844,1.043,3.158,.587)
  a.part('arch',{kind:'arch',x:0,width:1.991,y:1.443,height:2.887})
  a.gable(0,3.158,-.292,.586,.859,3.79,wall,pi/2)
  for(const k of sides){
    a.box(k*1.574,.951,-2.093,.639,4.414,3.037,wall)
    a.obstacle(k*1.46,-1.806,.864,3.611)
    a.box(k*1.062,.245,-1.982,.39,.481,2.487,wall)
    a.box(k*1.062,.516,-1.982,.449,.105,2.567,dress)
    a.beam(k*1.981,3.173,.042,0,4.099,.042,.165,dress)
    a.box(k*1.898,3.069,-1.775,.159,.23,3.727,dress)
  }
  a.footprint(0,-1.807,3.79,3.614)
  roofPlanes(f,{wings:[{z:-1.808,y:3.113,width:3.663,depth:4.037,rise:.958,yaw:pi/2}],
    colour:'#897969',thickness:.143})
  return f
}

function nave(g,b,order){
  const x=9.34,w=15.7
  g.footprint(x,0,w,14.2)
  for(const k of sides){
    const south=k>0,name=south?'south':'north',yaw=south?0:pi
    const aisle=plane(b,face(g,x,k*7.1,yaw),name+'-aisle',w,4.898)
    const cl=plane(b,face(g,x,k*3.375,yaw),name+'-clerestory',w,8.05,0,5.92)
    const end=plane(b,face(g,1.49,k*5.238,-pi/2),name+'-west',3.725,4.898)
    end.obstacle(0,-.135,3.725,.37)
    const r=mouldings(end,1200),a=1.8625*k
    r(body,[-a,4.898,0],[-a,6.031,0],[a,4.898,0])
    end.beam(-a,6.081,.043,a,4.936,.043,.168,dress)
    if(south)square(order,end,'perpendicular',0,1.189,2.394,2.869,4)
    else light(order,end,'quatrefoil',0,1.259,1.997,2.89,1.043,
      {tiers:[{head:1.754,...leaves(2)},{roundel:{y:2.291,radius:.294,foils:4}}]})
    for(const [i,u] of [-5.89,-1.966,1.93,5.855].entries()){
      square(order,cl,'pair-'+i,k*u,6.331,1.352,1.366,2)
      if(i===(south?2:1))portal(aisle,order,'door',k*u,1.41)
      else light(order,aisle,'bay-'+i,k*u,1.151,1.952,2.915,1.111,leaves(3,.407))
      const arc=face(g,x+(i-1.5)*3.925,3.375*k,yaw)
      order.repeat(arc,0,0,0,['arcade'],p=>archway(p,3.925,3.318,2.672,1.931,5.92,.64))
      arc.box(0,5.906,-.391,3.927,.114,.492,wall)
      for(let j=-1;j<=1;j++)arc.box(1.308*j,5.386,1.858,.122,.13,4.178,oak,0,0,.282)
      arc.box(0,5.389,1.853,3.938,.164,.16,oak)
    }
    props(order,aisle,[-7.45,-3.93,0,3.92,7.49])
    cl.box(0,8.06,-.063,15.816,.135,.45,dress)
    cl.box(0,7.871,-.078,15.718,.327,.286,wall)
    cl.box(0,6.142,.038,15.71,.098,.177,dress)
    aisle.box(0,4.922,.038,15.79,.161,.297,dress)
    for(let j=0;j<5;j++){
      const px=1.49+j*3.925,z=k*3.052,n=south?16:8
      g.cyl(px,1.081,z,.292,.325,2.732,dress,n,0,0,pi/n)
      for(const [y,a,d,h] of [[.124,.391,.466,.447],[.37,.324,.416,.11],[2.274,.369,.319,.086],
        [2.414,.426,.331,.214],[2.596,.459,.456,.157]])g.cyl(px,y,z,a,d,h,dress,n,0,0,pi/n)
      g.obstacle(px,z,.797,.796)
    }
    const z=7.271*k,Z=3.28*k
    roofPlanes(g,{faces:[[[1.4,4.88,z],[17.21,4.88,z],[17.21,6.08,Z],[1.4,6.08,Z]]],
      colour:'#80796d',thickness:.126})
  }
  const west=plane(b,face(g,1.49,0,-pi/2),'west',6.75,8.05,1.683)
  west.obstacle(0,-.105,6.75,.265)
  for(let i=0;i<=8;i++){
    const x=1.55+i*1.939
    g.box(x,7.728,0,.162,.19,6.688,oak)
    for(const k of sides){
      g.beam(x,7.91,k*3.338,x,9.607,0,.126,oak)
      g.beam(x,6.764,k*3.094,x,7.748,k*1.975,.153,oak)
    }
  }
}

function crossing(g,b,order){
  const n=plane(b,face(g,20.5,-12.57,pi),'north-transept',6.62,5.77,1.03)
  g.footprint(20.5,-10.565,6.62,4.01)
  n.obstacle(0,-.193,6.62,.394)
  light(order,n,'flowing',0,1.466,2.803,4.27,1.68,{tiers:[
    {head:2.492,...leaves(3,.582)},{roundel:{radius:.456,foils:4,y:3.22}}]})
  props(order,n,[-2.895,2.895])
  for(const k of sides){
    n.beam(k*3.359,5.82,.028,0,6.85,.028,.177,dress)
    const end=k<0?-12.57:10.66,id=k<0?'north':'south'
    const w=Math.abs(end)-7.1,d=Math.abs(end)-3.68
    const west=plane(b,face(g,17.19,end-k*w/2,-pi/2),id+'-return',w,5.77)
    const east=plane(b,face(g,23.81,end-k*d/2,pi/2),id+'-east',d,5.77)
    east.obstacle(0,-.185,d,.37)
    if(k<0){
      portal(west,order,'side-door',1.26,1.129,1.893)
      light(order,west,'lancet',-1.091,1.367,.971,3.467,.962)
      for(const j of sides)light(order,east,'lancet-'+j,j*2.014,1.479,.977,3.463,.934)
    }else{
      west.obstacle(0,-.186,w,.375)
      light(order,west,'trefoils',0,1.234,1.988,3.276,1.264,leaves(2,.642))
      light(order,east,'perpendicular',-.82,1.356,2.099,3.328,1.153,leaves(2,.567))
    }
    // Each former chapel arch is blind beneath later work.
    const mould=mouldings(east,650)
    section(archPath(k<0?0:-.82,2.754,2.232,2.583,true),
      [[0,-.009],[0,.053],[.083,.053],[.168,.116],[.246,.116],[.246,-.012]],(...p)=>mould(body,...p))
    for(const j of sides)east.box((k<0?0:-.82)+j*2.344,1.259,.053,.232,2.998,.134,dress)
    archway(face(g,20.5,3.375*k,k<0?pi:0),6.62,5.321,3.019,2.574,6.83,.787)
    g.box(20.5,7.44,2.982*k,6.62,1.229,.786,wall)
    for(const x of [17.58,23.42]){
      g.box(x,1.45,k*3.063,.767,3.78,.845,wall)
      g.box(x,2.98,k*3.063,.935,.19,.943,dress)
      g.obstacle(x,k*3.063,.744,.83)
    }
  }
  // Cut the reduced-height lead arms back to the high side wall.
  roofPlanes(g,{wings:[{x:12.65,y:8.04,width:22.48,depth:6.991,rise:1.741},
    {x:29.425,y:5.843,width:11.594,depth:7.641,rise:2.801}],
    colour:'#837b6e',thickness:.159})
  roofPlanes(g,{wings:[{x:20.5,y:5.734,z:6.987,width:7.517,depth:6.93,rise:1.108,yaw:pi/2},
    {x:20.5,y:5.734,z:-7.942,width:9.438,depth:6.93,rise:1.108,yaw:pi/2}],
    colour:'#747579',thickness:.137})
  const east=face(g,23.81,0,pi/2)
  archway(east,7.36,4.73,3.103,2.432,8.067,.81)
  for(const k of sides)east.obstacle(3.029*k,-.379,1.317,.751)
  east.gable(0,8.054,-.367,.736,1.676,6.75,wall,pi/2)
}

function chancel(g,b,order){
  g.footprint(29.425,0,11.23,7.36)
  const end=plane(b,face(g,35.04,0,pi/2),'east',7.36,5.917,2.684)
  end.obstacle(0,-.189,7.36,.378)
  // The pointed heads on Taunt's 1895 east plate POX0118567 line up.
  // The horizontal string is interrupted at each jamb, not at the sill.
  for(let j=-1;j<=1;j++)light(order,end,'lancet-'+(j+2),1.38*j,1.307,.918,3.846,.875)
  for(const k of sides){
    end.box(k*2.823,4.284,.059,1.637,.109,.158,dress)
    end.beam(k*3.79,5.907,.046,0,8.718,.046,.169,dress)
  }
  props(order,end,[-3.289,3.289])
  end.box(0,8.942,.032,.107,.742,.111,dress)
  end.box(0,9.06,.032,.527,.107,.111,dress)
  const front=plane(b,face(g,29.425,3.68),'chancel-south',11.23,5.917)
  const back=plane(b,face(g,29.425,-3.68,pi),'chancel-north',11.23,5.917)
  portal(front,order,'priest',-.071,1.068,1.779)
  square(order,front,'blocked',-.071,2.95,2.61,2.158,4,true)
  for(const k of sides){
    light(order,front,'triple-'+k,k*3.259,1.23,2.129,3.318,1.298,leaves(3,.515))
    light(order,back,'lancet-'+k,k*3.362,1.309,1.057,3.604,.947)
  }
  light(order,back,'blocked',0,1.385,2.671,3.36,1.41,
    {lights:Array.from({length:3},()=>({rise:.54,cusps:3,blind:true}))})
  back.obstacle(0,-.171,11.23,.345)
  for(const f of [front,back]){
    f.box(0,5.754,.022,11.28,.184,.186,dress)
    for(const k of sides)f.box(4.894*k,3.27,.04,1.108,.119,.178,dress)
    props(order,f,[5.292*(f===front?1:-1)])
  }
  const tomb=face(front,1.687,.168)
  const draw=mouldings(tomb,308),trace=stoneTrace(draw)
  const cut=[[-.471,.168],...archPath(0,.891,.471,.513,true),[.471,.168]]
  trace.plane(new Color('#8b7b63'),-.162,cut)
  section(cut,[[0,-.17],[0,.017],[.055,.073],[.14,.073],[.168,-.128]],(...p)=>draw(rim,...p))
  for(const k of sides){
    tomb.cyl(k*.544,.548,.071,.042,.051,.629,dress,10)
    tomb.cyl(k*.544,.848,.071,.094,.053,.127,dress,10)
  }
}

// POX0200390 from the field shows an unbroken middle stage and
// alternating blank belfry faces. The parapet is pierced right through.
function tower(g,b,order){
  const flat=1.939,r=flat/Math.cos(pi/8),w=2*flat*Math.tan(pi/8)
  g.block(0,0,3.819,3.819)
  for(let i=0;i<8;i++){
    const root=face(g,0,0,i*pi/4)
    const f=plane(b,face(root,0,flat),'tower-'+i,w,13.751)
    if(i%2===0){
      f.aperture({part:'louvres',width:.468,base:11.134,top:13.297})
      f.part('louvres',{kind:'louvres',width:.468,x:0,height:2.163,y:12.215})
      f.box(0,12.215,-.189,.544,2.233,.083,'#322e29')
      for(let j=0;j<8;j++)f.box(0,11.27+j*.264,-.051,.477,.071,.317,'#665841',0,0,.689)
      for(const k of sides)f.box(.294*k,12.21,-.011,.105,2.404,.176,dress)
      f.box(0,11.11,.021,.731,.142,.207,dress)
    }
    if(i===5||i===6)f.opening({id:'slit',x:0,y:4.292,kind:'square',width:.319,height:1.711,
      lights:1,rows:4,bars:0,trim:dress})
    if(i!==2){
      const pier=b.elevation('angle-'+i,face(face(g,0,0,(i+.5)*pi/4),0,r-.099),
        {width:.69,base,top:6.843})
      order.buttresses(pier,{axes:[0],base,stages:[{width:.579,depth:.692,top:3.47,weather:.216},
        {width:.471,depth:.5,top:6.747,weather:.278}]})
    }
    order.repeat(f,0,13.773,.165,['ogees'],p=>{
      const leaf=stoneTrace(mouldings(p,1200)),a=(flat+.166)*Math.tan(pi/8)
      const outline=[[-a,0],[-a,.814],[a,.814],[a,0]]
      const holes=[-1,0,1].map(j=>{
        const x=j*.557
        const half=[[.219,.108],[.219,.287],[.2,.412],[.169,.481],[.09,.541],[.043,.587],[0,.681]]
        return [...half.map(([u,v])=>[x-u,v]),...half.slice(0,-1).reverse().map(([u,v])=>[x+u,v])]
      })
      for(const z of [0,-.174])leaf.plane(body,z,outline,holes)
      for(const hole of holes)leaf.bevel(rim,hole,0,hole,-.174)
    })
    f.box(w/2,14.661,.054,.184,.321,.249,dress)
  }
  for(const [y,dr,h] of [[.36,.129,.22],[6.837,.107,.127],[10.627,.118,.137],[13.69,.166,.192],[14.625,.184,.108]])
    g.cyl(0,y,0,r+dr,r+dr+.028,h,dress,8,0,0,pi/8)
  spire(g,{y:13.78,height:6.58,radius:1.493})
  g.cyl(-.11,2.811,1.972,.689,.729,8.117,wall,8,0,0,pi/8)
  g.cyl(-.11,7.191,1.972,.088,.778,.703,dress,8,0,0,pi/8)
  g.obstacle(-.11,2.146,1.387,1.184)
  for(const y of [1.818,4.218,6.121])g.box(-.123,y,2.646,.134,.672,.038,iron)
}

// POX0200391 baptistry (1890–1900): suspended crocketed octagonal
// font cover over stone. POX0200408 is later (1930s), used only with
// NHLE's attribution of the pews and stalls to Hems in the 1880s.
function interior(g){
  paving(g,1.49,-7.05,15.7,14.1,'#a9977f')
  paving(g,17.19,-12.51,6.62,23.12,'#a9977f')
  paving(g,23.81,-3.62,11.18,7.24,'#aa947b')
  paving(g,9.39,7.05,3.75,3.63,'#b8a98e')
  for(const k of sides){
    for(const [lo,count,width] of [[3.62,7,1.787],[12.65,5,1.787],[24.41,4,1.462]]){
      const z=k*(width/2+.867)
      g.obstacle(lo+(count-1)*.99/2-.041,z,(count-1)*.99+.495,width+.082)
      for(let j=0;j<count;j++){
        const x=lo+j*.99
        g.box(x,.444,z,.453,.092,width,oak)
        g.box(x-.247,.467,z,.069,.924,width,'#493322')
        g.box(x-.247,.931,z,.111,.076,width+.117,oak)
        for(const p of sides){
          g.box(x,.335,z+p*width/2,.571,1.251,.092,oak)
          g.cyl(x-.156,1.029,z+p*width/2,.117,.117,.104,oak,8,0,pi/2)
        }
      }
    }
    for(let i=0;i<5;i++){
      const x=24.193+2.539*i
      g.beam(x,5.861,3.48*k,x,8.439,0,.176,oak)
      g.beam(x,4.973,3.461*k,x,6.867,1.859*k,.143,oak)
    }
  }
  g.box(33.597,.953,0,.857,.196,2.351,oak)
  for(const k of sides)g.box(33.597,.32,k*.973,.717,1.103,.172,oak)
  g.obstacle(33.597,0,.884,2.38)
  const font=face(g,3.843,-5.08)
  for(const [y,r,d,h] of [[.088,.893,1.012,.224],[.295,.656,.862,.186],[.539,.341,.468,.437],[.931,.589,.435,.418]])
    font.cyl(0,y,0,r,d,h,dress,8)
  font.cyl(0,1.709,0,.321,.603,.996,oak,8)
  font.cyl(0,2.65,0,.014,.324,.902,oak,8)
  font.cyl(0,4.123,0,.018,.018,2.079,iron,6)
  for(let i=0;i<8;i++)face(font,0,0,i*pi/4).beam(0,1.215,.608,0,2.304,.326,.052,'#815d37')
  font.obstacle(0,0,1.439,1.439)
}

// The path forks just inside the east gate, and the western circuit
// passes *outside* the tower. Grave groups from Taunt, individual
// spacing and profiles estimated. Keep both approaches to the porch.
function yard(s,g,porch){
  const perimeter=[[-11332.4,2884.7],[-11305,2865.4],[-11286,2852.4],[-11269,2846.3],
    [-11261,2847.5],[-11244,2856.3],[-11232,2866.2],[-11232,2869],[-11274.8,2930.7],[-11332.4,2884.7]]
  parcel(perimeter,lawn)
  const a=[-11235.8,2865.59],b=[-11232,2868.6],c=[-11282.6,2924.4],d=[-11285.6,2922]
  yardWall([...perimeter.slice(0,6),a],1.089)
  yardWall([b,perimeter[8],c],1.068)
  yardWall([d,perimeter[0]],1.026)
  posts(a,b)
  posts(c,d,1.238)
  path([[-11234,2867],[-11249,2883],[-11266,2895],porch.survey(0,0),porch.survey(0,-3.58)],1.709,gravel)
  path([[-11266,2895],[-11281,2917],[-11284,2924]],1.521,gravel)
  path([[-11234,2867],[-11252,2859],[-11269,2851],[-11285,2861],[-11300,2882],
    [-11290,2898],[-11281,2917]],1.388)
  path([[-11249,2883],g.survey(29.35,6),g.survey(29.35,3.68)],1.31)
  for(const [x,z] of [[33.5,-5.46],[4.49,10.24]]){
    const y=groundLevel(g,x,z)
    g.box(x,y+.476,z,2.116,1.239,1.105,wall)
    g.box(x,y+1.141,z,2.32,.161,1.369,dress)
    if(z>0)g.cyl(x,y+1.297,z,.285,.285,1.717,dress,12,pi/2)
    g.obstacle(x,z,2.245,1.211)
  }
  for(const [x,z,n] of [[-5,-6,5],[-8.1,-5,4],[-6.5,7,5],[-2.6,7.45,5],[.6,10.25,4],
    [4.9,13.3,3],[7.61,10.66,4],[15.1,12.18,2],[19.6,13,2],[26.7,5.17,3],[32.1,5.54,3]]){
    for(let j=0;j<n;j++){
      const u=z+j*1.875,y=groundLevel(g,x,u),h=.709+.104*((j+n)%4),col=j%3?dress:wall
      g.box(x,y+h/2-.12,u,.148,h+.24,.65,col)
      if(j%3!==1)g.cyl(x,y+h,u,.324,.324,.148,col,10,pi/2)
      else g.box(x,y+h+.028,u,.196,.137,.779,col)
      g.obstacle(x,u,.181,.676)
    }
  }
  for(const [a,b,h] of [[-11322,2884,12.4],[-11309,2876,14.5],[-11258,2852,11.34],
    [-11301,2899,9.65],[-11299,2870,10.3]])broadleaf(s,a,b,h)
}
