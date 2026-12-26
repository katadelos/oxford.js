import {Color} from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {panels} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,pi,sides,groundLevel} from '../../architecture/range.js'
import {section} from '../../architecture/profiles.js'
import {hoodMould} from '../../architecture/hood.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {carving} from '../../architecture/ornament/relief.js'
import {beastHead,carvedFace} from '../../architecture/ornament/sculpture.js'
import {glassFaces,wallOpening,openingContour} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {path,parcel} from '../../landscape/cover.js'

// Cogges, St Mary, 1913. OS SP3609 fixes the porch, east end and west
// stair. Blair & Steane, Oxoniensia XLVII, figs 20–22 (especially the
// 10 m bar on fig 21), pls 12–16, 19–21, 35–36 and 41. The north chapel
// has two pairs under ONE straight lintel, agreeing with Buckler 1821
// POX0122535 and the two two-light windows in NHLE 1053065. Aperture
// heights scaled from plates, glass, timber finish and floor inferred.
const stone='#bbae97',edge='#cfbf9f',slate='#766d60',oak='#614631'
const wall=material('rubble',stone),dress=material('ashlar',edge)
const paint=new Color(edge),shade=new Color('#ac9879'),glass=new Color('#49585b')
const source='OS SP3609, NHLE 1053065, Blair & Steane 1982 figs 20–21, POX0122535, POX0170813'
const inferred='Roof and aperture heights, piers, leading, interior fittings and finishes.'

// Split the actual wall, not a facing on a solid core. A low aperture is
// either open at its foot or retains an explicit obstacle (north door).
function leaf(model,id,p,width,top,depth=.55,base=-1,finish=wall,gap){
  const cuts=[]
  p.cut=(x,y,w,h)=>{
    cuts.push({left:x-w/2,right:x+w/2,bottom:y-h/2,head:y+h/2})
    return -.19
  }
  p.beforeBatch(()=>panels(width,base,top,cuts,(x,y,w,h)=>{
    p.box(x,y,-depth/2,w,h,depth,finish)
  }))
  if(base<.45){
    if(!gap)p.obstacle(0,-depth/2,width,depth)
    else for(const k of sides){
      const u=gap[0]+k*gap[1]/2,v=k*width/2
      p.obstacle((u+v)/2,-depth/2,Math.abs(v-u),depth)
    }
  }
  return model.elevation(id,p,{width,base,top,wall:finish})
}

function host(p,id,width,depth,eaves){
  p.footprint(0,-depth/2,width,depth)
  const outline=[[-1,0],[1,0],[1,1],[-1,1]].map(([x,z])=>p.survey(x*width/2,-z*depth))
  parcel(outline,{colour:'#9c8d78',height:0,priority:32})
  return building(p,{id,width,depth,eaves,wall,period:1913,source,inferred})
}

// The droplet has an ogee on each side of the pointed end. The two
// mirror leaves below it share their root with the main mullion.
function drop(x,y,w,h,angle=0){
  const l=[[0,1],[-.11,.79],[-.32,.61],[-.48,.4],[-.48,.25],[-.37,.106],[-.22,.029],[0,0]]
  return [...l,...l.slice(1,-1).reverse().map(([u,v])=>[-u,v])].map(([u,v])=>
    [x+w*u*Math.cos(angle)+h*v*Math.sin(angle),y+h*v*Math.cos(angle)-w*u*Math.sin(angle)])
}

// Stone pierced and glazed all the way through. Profile and rebates
// run round each light separately, visible from inside the chapel too.
function screen(f,id,x,sill,w,h,n,type,depth=.55){
  const rise=type==='great'?1.49:type==='west'?1.38:type==='lancet'?.39:0
  f.opening({id,x,y:sill+h/2,width:w,height:h,kind:rise?'tracery':'square',
    rise,lights:n,bars:0,trim:dress,glass:material('glass','#49585b')},()=>{
    const p=placed(f,x,0,0,sill)
    const draw=mouldings(p,1200),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(p,1201))
    const box=[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]],holes=[]
    const surround=rise?openingContour({width:w,sill:0,head:h,rise,pointed:true}):box
    function light(u,r,start,lift,cusps=3){
      holes.push([[u-r,.094],...cuspedHead(u,start,r,lift,cusps),[u+r,.094]])
    }
    const bay=(w-.111)/n,r=(bay-.099)/2
    if(type==='grey'||type==='aisle'){
      // Pl.20. The rising rib forks twice on the way to the lintel.
      const paired=type==='grey',a=paired?1.15:.66
      for(const centre of paired?[-bay,bay]:[0]){
        for(const k of sides){
          light(centre+k*bay/2,r,h-a-.29,.31)
          if(paired)holes.push(drop(centre+k*bay*.49,h-a+.064,bay*.78,.465,-k*.45))
        }
        holes.push(drop(centre,h-a+(paired?.51:.132),bay*.597,paired?.493:.431))
        for(const k of sides){
          const X=centre+k*(bay-.053)
          holes.push([[X,h-.102],[X,h-a*.447],[centre+k*.244,h-.19],[centre+k*.193,h-.097]])
        }
      }
    }else if(type==='great'){
      // Pl.16. Three ogee heads below the three quatrefoils.
      for(let j=-1;j<=1;j++)light(j*bay,r,h-2.027,.474)
      for(const k of sides)holes.push(roundel(k*.38,h-1.236,.322,4))
      holes.push(roundel(0,h-.623,.321,4))
    }else if(type==='west'){
      for(let j=-1;j<=1;j++){
        light(j*bay,r,h-1.827,.35)
        for(const k of sides){
          const X=j*bay+k*bay*.239,R=r*.45,Y=h-.54*Math.abs(j+k*.24)-.46
          holes.push([[X-R,h-1.367],...cuspedHead(X,Y,R,.219),[X+R,h-1.367]])
        }
      }
    }else for(let j=0;j<n;j++)light((j-(n-1)/2)*bay,r,h-.54,.401,type==='lancet'?3:5)
    if(rise){
      const mid=(surround.length-1)/2
      trace.plane(shade,0,[box[1],...surround.slice(1,mid+1)])
      trace.plane(shade,0,[box[2],...surround.slice(mid,-1)])
    }
    trace.bevel(paint,surround,0,surround,-.121)
    trace.plane(paint,-.121,surround,holes)
    trace.plane(shade,-.28,surround,holes)
    trace.bevel(shade,surround,-.28,surround,-depth)
    if(rise){
      const mid=(surround.length-1)/2
      trace.plane(paint,-depth,[box[1],...surround.slice(1,mid+1)])
      trace.plane(paint,-depth,[box[2],...surround.slice(mid,-1)])
    }
    for(const mouth of holes){
      const throat=insetContour(mouth,.021)
      trace.bevel(paint,mouth,-.121,throat,-.166)
      trace.bevel(shade,throat,-.166,throat,-.237)
      trace.bevel(paint,throat,-.237,mouth,-.28)
      glaze.plane(glass,-.214,throat)
      if(mouth[0][1]<.11)diamondQuarries(p,throat,{z:-.201,pitch:.198,range:135})
    }
    p.box(0,-.039,.041,w+.142,.122,.244,dress)
    section(surround,[[0,-.04],[.032,.055],[.095,.058],[.114,-.017]],(...q)=>draw(paint,...q))
  })
}

function grey(f,order,id){
  const p=face(f,6.39,-4.67),model=host(p,id,9.54,5.55,4.96)
  const north=leaf(model,'north',face(p,0,-5.55,pi),9.54,4.96)
  const east=leaf(model,'east',face(p,4.77,-2.5,pi/2),5,4.96)
  const west=leaf(model,'west',face(p,-4.77,-2.5,-pi/2),5,4.96,.55,-1,wall,[.53,1.8])
  entrance(west,.53,1.8,2.07,1.13)
  screen(east,'paired',0,1.64,2.67,3.048,4,'grey')
  repeatRelief(east,[-1.358,0,1.358].map(x=>({x,y:4.768,z:.061})),g=>carvedFace(carving(g,{size:.255,colour:edge,range:72})))
  for(const x of [-3.06,-.037,3.03])screen(north,'light-'+x,x,1.81,1.364,2.79,2,'aisle')
  order.buttresses(north,{axes:[-1.45,1.47],base:-.54,stages:[
    {width:.72,depth:.624,top:1.53},{width:.626,depth:.54,top:3.767}]})
  for(const k of sides){
    const corner=model.elevation(k<0?'north-west':'north-east',face(p,k*4.625,-5.408,k*3*pi/4),{width:.683})
    order.buttresses(corner,{axes:[0],base:-.52,stages:[
      {width:.696,depth:.949,top:1.5},{width:.583,depth:.817,top:4.41}]})
  }
  for(const side of [east,north,west])side.moulding({y:1.535,colour:edge,
    profile:[[0,-.075],[.108,-.074],[.163,-.032],[.16,.045],[.049,.092],[0,.094]]})
  pitch(p,0,4.96,-2.775,9.54,5.55,2.882,slate,wall)
  // The frieze runs inside, over the lights, punctuated at the bay
  // divisions by the musician corbels (pp.94–95). Head forms simplified.
  p.box(0,5.019,-2.789,9.38,.137,5.194,oak)
  p.box(0,4.831,-4.92,8.976,.224,.28,dress)
  for(const x of [-4.156,-1.46,1.45,4.139]){
    p.box(x,4.871,-2.7,.174,.237,4.672,oak)
    p.box(x,4.59,-4.846,.459,.444,.334,dress)
  }
  for(const z of [-3.608,-2.361,-1.114])p.box(0,4.933,z,8.604,.154,.145,oak)
  repeatRelief(p,[-4.156,-1.46,1.45,4.139].map(x=>({x,y:4.556,z:-4.622})),g=>{
    const cut=carving(g,{size:.459,range:58,colour:edge})
    beastHead(cut)
    const drum=cut.child(0,-.486,.19)
    drum.oval(0,0,0,.32,.291,.103,14)
    for(const k of sides)drum.tube([[k*.081,.093,.148],[k*.29,.202,.104],[k*.42,.261,.011]],.039)
  })
}

// Spandrels and two orders of the intrados continue to the rear of
// every arch. Base extends below grade so no threshold crosses the nave.
function arch(p,w,h,rise,top,depth=.55,pointed=true){
  const sectionAt=(d,r)=>({depth:d,cut:openingContour({
    width:w-2*r,sill:-1,head:h+rise-r,rise:rise-r,pointed,steps:8})})
  wallOpening(p,{width:w+.027,top,base:-1,depth,front:paint,back:paint,lining:shade,
    layers:[sectionAt(0,0),sectionAt(.08,.068),sectionAt(.15,.068),
      sectionAt(.19,.124),sectionAt(depth-.08,.124),sectionAt(depth,0)]})
}
function entrance(f,x,w,h,rise){
  const top=h+rise+.16
  f.part('passage',{kind:'passage',x,y:top/2,width:w,height:top,spring:h,rise})
  f.cut(x,(top-1)/2,w,top+1)
  arch(face(f,x,0),w,h,rise,top)
}
function cross(f,x,y,z){
  f.box(x,y,z,.134,.962,.153,dress)
  f.box(x,y+.184,z,.578,.122,.144,dress)
}
function string(f,y){
  f.moulding({y,colour:edge,profile:[[-.024,-.12],[.039,-.117],[.143,-.036],[.149,.054],[.01,.127],[-.02,.127]]})
}

function chancel(f,order,id){
  const p=face(f,7.915,1.87),m=host(p,id,11.67,6.54,6.26)
  const south=leaf(m,'south',p,11.67,6.26,.55,-1,material('render','#c6b89f'))
  const east=leaf(m,'east',face(p,5.835,-3.27,pi/2),5.44,6.26)
  leaf(m,'north',face(p,4.54,-6.54,pi),2.59,6.26)
  pitch(p,0,6.26,-3.27,11.67,6.54,3.36,slate,wall)
  screen(east,'great',0,1.969,2.575,4.021,3,'great')
  hoodMould(east,{spring:4.5,radius:1.466,rise:1.69,pointed:true,colour:edge})
  string(east,1.321)
  cross(east,0,9.921,-.086)
  for(const k of sides){
    const pier=m.elevation('angle-'+k,face(p,5.72,-3.27+k*3.14,k>0?pi/4:3*pi/4),{width:.72})
    order.buttresses(pier,{axes:[0],base:-.6,stages:[
      {top:1.379,width:.77,depth:.891},{top:4.37,width:.609,depth:.729}]})
    east.beam(3.39*k,6.24,.05,0,9.717,.05,.165,dress)
  }
  for(const [x,n,w] of [[-4.04,3,1.914],[3.448,2,1.447]]){
    screen(south,'label-'+n,x,1.724,w,2.577,n,'panel')
    const r=w/2+.143
    hoodMould(south,{x,spring:4.44,radius:r,drop:.323,colour:edge})
    repeatRelief(south,sides.map(k=>({x:x+k*r,y:4.08,z:.114})),
      g=>carvedFace(carving(g,{size:.283,colour:edge,range:72})))
  }
  historicDoor(south,{id:'priest',x:-1.49,sill:groundLevel(south,-1.49)+.042,width:1.024,
    height:2.32,rise:.391,paint:oak,trim:edge,hardware:'scroll'})
  string(south,1.321)
  for(const x of [3.56,7.85,12.46]){
    p.box(x-7.915,6.12,-3.27,.187,.281,6.28,oak)
    for(const k of sides){
      p.beam(x-7.915,6.14,-3.27+k*2.79,x-7.915,9.27,-3.27,.188,oak)
      p.beam(x-7.915,6.26,-3.27+k*2.77,x-7.915,8.565,-3.27-k*.624,.138,oak)
    }
  }
  // The tomb fits the western bay in fig.21 and pl.21. The surviving
  // chest's shield positions are disputed (p.94), so keep them plain.
  f.box(4.6,.414,-4.53,2.285,.793,.939,dress)
  f.obstacle(4.6,-4.53,2.29,.954)
  for(const y of [.112,.811])f.box(4.6,y,-4.53,2.389,.121,1.07,dress)
  for(let i=-1;i<=1;i++)for(const k of sides){
    const panel=face(f,4.6+i*.739,-4.53+.476*k,k<0?pi:0)
    const trace=stoneTrace(mouldings(panel,80)),foil=roundel(0,.453,.293,4)
    trace.plane(shade,.01,foil)
    trace.bevel(paint,foil,.01,foil,.042)
    trace.plane(paint,.024,[[-.12,.585],[.12,.585],[.108,.412],[0,.297],[-.108,.412]])
  }
  const a=carving(face(f,4.6,-4.53),{colour:'#dbceba',range:85})
  a.block(-.731,.902,0,.45,.14,.549,.036)
  a.oval(-.72,1.096,0,.164,.153,.149)
  a.oval(.095,1.008,0,.746,.164,.227)
  for(const k of sides)a.tube([[-.49,1.035,k*.19],[-.16,1.035,k*.228],[-.306,1.214,k*.029]],.058)
  for(const x of [2.08,6.24])arch(face(f,x+2.08,-4.126),4.16,2.593,1.663,5.161)
  f.cyl(6.24,1.205,-4.395,.337,.376,2.826,dress,8)
  f.obstacle(6.24,-4.395,.71,.688)
  f.box(10.78,2.379,-4.395,.76,5.563,.55,wall)
  f.obstacle(10.78,-4.395,.76,.55)
  f.box(6.62,5.711,-4.395,9.08,1.102,.55,wall)
  f.box(12.014,.932,-1.434,.971,.141,2.79,oak)
  f.obstacle(12.014,-1.434,.971,2.79)
  for(const k of sides)for(const j of sides)f.box(12.014+k*.331,.429,-1.434+j*1.192,.164,.973,.164,oak)
  cross(f,12.331,1.483,-1.434)
}

function porch(f,x,z){
  const p=face(f,x,z+2.46)
  for(const k of sides){
    p.box(k*1.24,.989,-1.23,.459,3.683,2.46,wall)
    p.obstacle(k*1.24,-1.23,.459,2.46)
    p.box(k*1.24,1.93,-.203,.566,.152,.532,dress)
    p.beam(k*1.529,2.849,.052,0,4.369,.052,.151,dress)
  }
  p.footprint(0,-1.23,2.94,2.46)
  arch(p,2.025,1.939,.756,2.821)
  hoodMould(p,{spring:1.92,radius:1.134,rise:1.021,drop:.02,colour:edge})
  pitch(face(p,0,-1.23,pi/2),0,2.821,0,2.46,2.94,1.463,slate,wall)
  cross(p,0,4.539,-.054)
}
function nave(f,id){
  const p=face(f,-3.235,4.46),m=host(p,id,10.63,14.19,7.92)
  // POX0170813, pl.12. Blind parapet above the aisle and a single
  // trefoiled light to the west of the porch. Pl.35 gives the blocked door.
  const south=leaf(m,'south',p,10.63,5.81,.55,-1,wall,[-1.219,1.429])
  const west=leaf(m,'west',face(f,-8.55,-2.635,-pi/2),13.09,5.81)
  const north=leaf(m,'north',face(f,-2.432,-9.73,pi),8.11,5.62)
  leaf(m,'choir-return',face(f,2.08,2.3115,pi/2),3.197,5.81)
  const x=-4.454
  entrance(south,-1.219,1.429,2.029,.672)
  hoodMould(south,{x:-1.219,spring:2.029,radius:.866,rise:.849,drop:1.93,colour:edge})
  for(const k of sides)south.box(-1.219+k*.803,2.034,.088,.283,.098,.209,dress)
  const open=face(f,x-.582,3.919,pi/2)
  historicDoor(open,{id:'porch-door',x:.618,sill:.052,width:1.227,height:2.58,rise:.673,
    hardware:'scroll',boards:9,paint:oak,trim:oak,profile:[[0,-.029],[0,.018],[.029,.018],[.031,-.029]]})
  open.obstacle(.618,0,1.233,.071)
  porch(f,x,4.46)
  screen(south,'trefoil',-3.36,1.891,.718,1.756,1,'lancet')
  screen(south,'pair',2.961,2.09,1.258,2.424,2,'aisle')
  screen(west,'gridiron',.762,1.816,2.107,3.761,3,'west')
  hoodMould(west,{x:.762,spring:4.197,radius:1.244,rise:1.596,pointed:true,colour:edge})
  for(const x of [-2.642,1.184])screen(north,'pair-'+x,x,1.92,1.284,2.389,2,'aisle')
  hoodMould(north,{x:3.191,radius:.526,spring:1.831,rise:.582,drop:1.838,pointed:true,colour:edge})
  for(const side of [north,south,west]){
    const h=side===north?5.62:5.81
    if(side!==west)for(const y of [h-.461,h])string(side,y)
    if(side!==west){
      string(side,side===north?1.793:4.684)
      for(const u of side===south?[-3.804,1.799]:[-1.531,2.286]){
        side.cyl(u,2.667,.113,.053,.059,5.42,'#857969',9)
        side.cyl(u,5.16,.113,.168,.084,.248,dress,8)
      }
    }
  }
  // Fig.20. The west coping rises over the aisle pitches, with the
  // old nave standing proud between them.
  for(const [a,b] of [[-6.545,-2.09],[6.545,3.609]]){
    const h=.668
    const draw=mouldings(west,1200)
    for(const z of [0,-.54])draw(shade,[a,5.81,z],[b,5.81+h,z],[b,5.81,z])
    west.beam(a,5.85,.013,b,5.85+h,.013,.187,dress)
    west.beam(a,5.47,.052,b,5.47+h,.052,.137,dress)
  }
  for(const k of sides){
    const z=k>0?.723:-4.447,d=k>0?3.74:5.283
    const span=10.63/(k>0?2:3),n=k>0?2:3
    for(let i=0;i<n;i++)arch(face(f,-8.55+(i+.5)*span,z+.273),span,2.39,k>0?2.231:1.72,5.42)
    for(let i=1;i<n;i++){
      const x=-8.55+i*span
      f.cyl(x,1.081,z,.296,.318,2.594,dress,k>0?16:8)
      for(const [y,r,R,h] of [[.139,.432,.464,.289],[.346,.324,.426,.152],[2.24,.419,.296,.191],[2.374,.464,.466,.116]])
        f.cyl(x,y,z,r,R,h,dress,k>0?16:8)
      f.obstacle(x,z,.69,.69)
    }
    f.box(-3.235,6.689,z,10.63,2.54,.562,wall)
    for(const y of [7.45,7.92])f.box(-3.235,y,z,10.74,.157,.748,dress)
    f.box(-3.235,5.425,z+k*d/2,10.64,.164,d+.167,slate,0,0,k*.092)
    const g=face(f,k<0?-8.55:2.08,-1.862,k*pi/2)
    g.box(0,6.86,-.278,5.695,2.104,.556,wall)
    g.gable(0,7.91,-.278,.556,.794,5.695,wall,pi/2)
    g.box(0,7.45,-.278,5.885,.168,.739,dress)
    for(const j of sides)g.beam(j*2.911,7.94,.071,0,8.728,.071,.153,dress)
  }
  pitch(f,-3.235,7.737,-1.862,10.49,5.257,.743,slate,wall,[])
  arch(face(f,2.08,-1.862,pi/2),5.17,2.831,2.454,5.822)
  for(const x of [-7.78,-4.65,-1.39,1.43]){
    f.box(x,7.278,-1.862,.201,.261,5.156,oak)
    for(const k of sides)f.beam(x,6.379,-1.862+k*2.32,x,7.261,-1.862+k*1.396,.17,oak)
  }
  // Buckler POX0122538 and fig.21. Plain tub bowl on a later octagon.
  for(const [y,r,R,h,n] of [[.121,.59,.625,.241,8],[.366,.316,.399,.273,8],
    [.55,.481,.317,.131,8],[.776,.519,.486,.401,24],[.995,.522,.522,.069,24]])
    f.cyl(-6.25,y,.577,r,R,h,dress,n)
  f.cyl(-6.25,1.032,.577,.414,.414,.015,'#655d4f',24)
  f.obstacle(-6.25,.577,1.093,1.093)
  for(const k of sides)for(const x of [-2.09,-1.159,-.229,.701]){
    const z=-1.862+k*1.622
    f.box(x,.424,z,.422,.083,1.51,oak)
    f.box(x-.188,.662,z,.071,.471,1.51,oak)
    for(const j of sides)f.box(x,.279,z+j*.656,.381,.673,.087,oak)
    f.obstacle(x,z,.463,1.531)
  }
  path([f.survey(x,3.698),f.survey(x,7.9),[-14895,-3114],[-14878,-3124],[-14857,-3138]],1.73)
}

// Square ground stage set obliquely, stopped corners, then the
// louvred octagon and pale upper stage below the oversailing stone
// cap (pl.41, POX0161501 1929). The west flight rises behind a solid
// parapet in fig.20. The stair and bell chamber are closed to traffic.
function tower(f,id){
  const t=face(f,-8.79,-8.537,-.435),m=host(face(t,0,1.844),id,3.688,3.688,11.36)
  t.box(0,2.53,-.08,3.688,7.13,3.528,wall)
  const step=m.elevation('stair',face(t,0,1.844),{base:-1,top:6.095,skin:true})
  historicDoor(step,{id:'bell-door',x:.14,sill:2.215,width:.91,height:1.963,rise:.456,trim:edge,paint:oak})
  step.opening({id:'pair',kind:'pointed',x:.14,y:5.257,width:.773,height:1.171,rise:.36,lights:2,bars:0})
  t.obstacle(0,0,3.688,3.688)
  t.cyl(0,6.306,0,1.959,2.296,1.141,wall,8,0,0,pi/8)
  t.cyl(0,8.883,0,1.772,1.772,4.72,wall,8,0,0,pi/8)
  t.box(0,1.761,0,3.839,.131,3.839,dress)
  for(let i=0;i<8;i++){
    const p=face(face(t,0,0,i*pi/4),0,1.817)
    const side=m.elevation('bell-'+i,p,{skin:true,base:6.521,top:9.544,width:1.508})
    if(i%2===0){
      side.opening({id:'lancet',kind:'pointed',lights:1,x:0,y:8.276,width:.579,height:1.443,
        rise:.409,bars:0,trim:dress,glass:material('paint','#292826')})
      for(let j=0;j<8;j++)side.box(0,7.733+j*.118,-.029,.439,.062,.101,'#564638',0,0,.551)
    }
  }
  t.cyl(0,10.437,0,2.052,1.976,1.881,material('render','#cabea6'),8,0,0,pi/8)
  t.cyl(0,9.513,0,2.065,2.094,.148,dress,8,0,0,pi/8)
  t.cyl(0,13.079,0,.066,2.263,3.484,slate,8,0,0,pi/8)
  t.cyl(0,11.341,0,2.267,2.267,.146,slate,8,0,0,pi/8)
  t.cyl(0,15.161,0,.029,.053,.939,'#4d463c',8)
  t.ball(0,14.986,0,.134,.134,.134,dress)
  const stair=face(t,.762,3.443,-pi/2)
  for(let i=0;i<10;i++){
    const h=(10-i)*.219
    stair.box(-1.46+i*.278,h/2-.22,.62,.28,h+.44,1.376,wall)
    stair.box(-1.46+i*.278,h+.037,.618,.313,.104,1.296,dress)
  }
  stair.obstacle(-.209,.62,2.819,1.379)
}

export function coggesChurch(){
  const f=site(0,0,-14896.85,-3126.4,-.325)
  const order=gothicOrder(f,{stone,trim:edge,style:'decorated'})
  grey(f,order,'cogges/grey-chapel')
  nave(f,'cogges/nave')
  chancel(f,order,'cogges/chancel')
  tower(f,'cogges/bell-tower')
  order.finish()
}
