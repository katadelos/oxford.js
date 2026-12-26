import {Color,Vector3} from 'three'
import {placed} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,iron} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {wallInfill} from '../../architecture/gable.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {section,archPath} from '../../architecture/profiles.js'
import {revolve,loft} from '../../architecture/geometry/surfaces.js'
import {blindPanel,gothicOrder} from '../../architecture/gothic/orders.js'
import {cuspedHead,roundel} from '../../architecture/gothic/traceryLayout.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {world,grid} from '../../survey/southRoads.js'
import {parcel,path} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {dryWall} from './duckWalls.js'

export const rubble=material('rubble','#beaf94'),slates=material('slate','#766f60')
export const ash='#cfbea0',bed='#a7997f',timber=material('wood','#60432f')
const pale=new Color(ash),dark=new Color('#a7977f'),lime=new Color('#d8cfba')
const outerPane=new Color('#465051'),innerPane=new Color('#bdbda8')
const shift=(cut,x,y)=>cut.map(([a,b])=>[x+a,y+b])
function opening(w,h,rise,round=false){
  const r=w/2
  return [[-r,0],...(rise?archPath(0,h-rise,r,rise,!round,10):[[-r,h],[r,h]]),[r,0]]
}

// Both churches have inhabited reveals. Cut the rubble and inner limewash
// independently, then splay the throat to the wider opening in the room.
export function churchFace(model,id,frame,width,h,rise=0,depth=.56,base=-1.2,{rake=0,soffit=[]}={}){
  const f=model.elevation(id,frame,{width,base,top:h+rise+Math.abs(rake),wall:rubble})
  const outer=[[-width/2,base],[-width/2,h-rake]]
  if(rise)outer.push([0,h+rise])
  outer.push([width/2,h+rake],[width/2,base],...soffit.slice().reverse())
  const front=[],rear=[]
  f.depth=depth
  f.order=model.order
  f.pierce=(cut,inside=cut)=>{
    front.push(cut)
    if(inside)rear.push(inside)
  }
  // Register each hole before laying the two leaves. Preserve the
  // rubble bond on the gable too, even where the glass crosses the eaves.
  model.walls.push(()=>{
    const {vertices,pose}=wallInfill(f,rubble),v=new Vector3()
    const shell=stoneTrace((_,...p)=>{
      for(const q of p.length===3?p:[p[0],p[1],p[2],p[0],p[2],p[3]])
        v.fromArray(q).applyMatrix4(pose).toArray(vertices,vertices.length)
    })
    shell.plane(null,0,outer,front)
    const lining=stoneTrace(mouldings(f,1500))
    shell.bevel(null,outer,0,outer,-depth)
    lining.plane(lime,-depth,outer,rear)
  })
  return f
}

export function churchSite(a,b,angle,extent){
  const c=Math.cos(angle),s=Math.sin(angle),floor=heightAt(...world(a,b))
  // Local foundation only. Blend out under the grass, leaving the
  // field, churchyard walks and the wall on their varying levels.
  gradeTerrain(a-23,b-20,a+23,b+20,(x,z,h)=>{
    const [e,n]=grid(x,z),u=c*(e-a)+s*(n-b),v=c*(n-b)-s*(e-a)
    const t=Math.min(1,Math.max(0,(extent(u,v)-3.65)/4.5))
    return floor+t*t*(3-2*t)*(h-floor)
  })
  return site(0,0,a,b,angle)
}

// Three reticulated lights at St Oswald, the two vaulted lower
// lights in St Mary's west wall and flat-headed domestic glazing.
function lights(w,h,rise,count,design){
  const rim=count===1?.059:.095,bar=count===5?.111:.098
  const step=(w-2*rim+bar)/count,r=(step-bar)/2,holes=[]
  const cut=(x,base,top,cusps=0,d=r*1.12)=>{
    const head=cusps?cuspedHead(x,top-d,r,d,cusps):[[x-r,top],[x+r,top]]
    holes.push([[x-r,base],...head,[x+r,base]])
  }
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*step
    if(design==='cross'){
      const y=h*.558
      cut(x,rim,y-.05)
      cut(x,y+.05,h-rim)
    }else if(design==='mesh'){
      const y=h-rise+.093
      cut(x,rim,y,3)
      if(i<count-1)holes.push(roundel(x+step/2,y+(count===2?.224:.128),r*.723,4))
      if(i===1&&count===3)holes.push(roundel(0,y+.502,r*.785,4))
    }else if(design==='panel'){
      const y=h-rise-.205
      cut(x,rim,y,5)
      const arc=archPath(0,h-rise,w/2-rim,rise-rim,true,26)
      for(const k of sides){
        if(i===0&&k<0||i===count-1&&k>0)continue
        const u=x+k*(r+.035)/2,p=(r-.035)/2
        const a=Math.min(Math.abs(u)+p,w/2-rim),j=arc.findIndex(([t])=>t>=a-1e-8)
        const [l,b]=arc[j-1],[m,t]=arc[j],top=b+(a-l)*(t-b)/(m-l)
        const bottom=y+.067
        const head=Math.min(h-rise+.816,top)
        holes.push([[u-p,bottom],...cuspedHead(u,head-.161,p,.161,3),[u+p,bottom]])
        if(top>head+.287)holes.push([[u-p,head+.069],...cuspedHead(u,top-.172,p,.172,3),[u+p,head+.069]])
      }
    }else if(design==='plain')cut(x,rim,h-rim)
    else cut(x,rim,h-rim,3,rise?rise-rim:r*1.13)
  }
  return holes
}

export function light(f,id,x,sill,width,height,rise,n=1,design='cusp',hood=false){
  const shape=opening(width,height,rise)
  const blocked=design==='blocked',d=f.depth
  const spread=n===1&&width<.55?.204:.103
  const back=shift(opening(width+2*spread,height+.188,rise?rise+.092:0),0,-.078)
  f.pierce(shift(shape,x,sill),blocked?null:shift(back,x,sill))
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',rise,lights:n,bars:design==='cross'?1:0,
    pattern:design},item=>{item.depth=-.108})
  const make=g=>{
    const draw=mouldings(g,1260),trace=stoneTrace(draw)
    section(shape,[[0,-.116],[0,-.054],[.049,.023],[.101,.023],[.131,-.008]],(...p)=>draw(pale,...p))
    draw(pale,[-width/2,0,0],[width/2,0,0],[width/2,0,-.11],[-width/2,0,-.11])
    const holes=lights(width,height,rise,n,design)
    const glass=!blocked&&stoneTrace(glassFaces(g,1261))
    trace.plane(pale,-.108,shape,holes)
    if(!blocked){
      trace.plane(lime,-.271,shape,holes)
      trace.bevel(lime,shape,-.271,back,-d)
    }
    const pitch=design==='panel'?.258:.198
    const at=(outline,z)=>outline.map(([x,y])=>[x,y,z])
    for(const cut of holes){
      const throat=insetContour(cut,.017)
      const bands=[at(cut,-.108),at(throat,-.146),at(throat,-.219)]
      if(!blocked)bands.push(at(cut,-.271))
      loft(g,pale,bands,{range:1260,smooth:cut.length>4})
      if(blocked)trace.plane(dark,-.219,throat)
      else{
        glass.plane(outerPane,-.18,throat)
        glass.plane(innerPane,-.185,throat)
        for(const z of [-.174,-.191])diamondQuarries(g,throat,{z,pitch,gauge:.011,range:23})
      }
    }
  }
  if((n<=2&&design==='cusp')||design==='mesh'||design==='panel')
    f.order.repeat(f,x,sill,0,['light',width,height,rise,d,n,design],make)
  else make(placed(f,x,0,0,sill))
  f.box(x,sill-.043,.045,width+.258,.106,.205,bed,0,0,.138)
  if(hood)f.order.label(f,{x,spring:sill+height-rise+.085,rise:rise?rise+.044:0,
    width:width+.218,drop:rise?.04:.398})
}

export function passage(f,id,x,width,h,rise,kind='clear'){
  const round=kind==='round',blind=round||kind==='blind'
  const path=shift(opening(width,h+.066,rise,round),x,-.066)
  const depth=blind?.112:f.depth
  f.part(id,{kind:blind?'reveal':'passage',x,y:h/2,width,height:h,depth})
  f.pierce(path,blind?null:path)
  const draw=mouldings(f,1140),trace=stoneTrace(draw)
  trace.bevel(dark,path,0,path,-depth)
  section(path,[[0,-.054],[0,.012],[.049,.084],[.099,.084],[.122,.044],[.184,.044],[.184,-.01]],
    (...p)=>draw(pale,...p))
  if(blind)trace.plane(new Color('#b7aa92'),-depth,path)
  else section(path,[[0,.033],[0,-.016],[.071,-.047],[.112,-.047],[.14,.01]]
    .map(([a,b])=>[a,b-depth]),(...p)=>draw(pale,...p))
  if(kind==='door'){
    // Hinged into the church, clear of the narrow entry.
    const leaf=face(f,x-width/2+.037,-depth-width/2,pi/2)
    for(let i=0;i<9;i++){
      const u=(i-4)*width/9,top=h-rise+rise*Math.sqrt(1-(2*u/width)**2)-.065
      leaf.box(u,.09+top/2,0,width/9-.004,top-.08,.064,timber)
    }
    for(const y of [.351,1.449]){
      leaf.box(0,y,-.051,width,.097,.058,timber)
      leaf.box(-.131*width,y,.043,width*.86,.059,.023,iron)
      for(const a of [-.41,-.14,.156])leaf.ball(width*a,y,.059,.021,.021,.012,iron)
    }
    leaf.box(width*.36,1.031,.04,.119,.166,.031,iron)
    leaf.ball(width*.36,1.031,.099,.047,.049,.052,iron)
    leaf.obstacle(0,0,width,.087)
  }
}

export function wallRun(f,gap=0,x=0){
  const add=(a,b)=>f.obstacle((a+b)/2,-f.depth/2,b-a,f.depth)
  if(!gap)add(-f.w/2,f.w/2)
  else{
    add(-f.w/2,x-gap/2)
    add(x+gap/2,f.w/2)
  }
}

// Stone slates diminish towards the ridge. The laps are shallow
// enough to leave the underside of the eaves open to the rafters.
export function slope(f,x0,x1,z0,z1,top,low){
  const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2
  const rise=top-low,len=Math.hypot(rise,d),slope=Math.atan(rise/d)
  f.box(x,(top+low)/2,z,w,.166,len+.094,slates,0,0,slope)
  f.box(x,(top+low)/2-.139,z,w,.075,len,'#9d8971',0,0,slope)
  const lip=new Color('#736e63'),slate=new Color('#80786a')
  const quad=mouldings(f,49),n=Math.round(len/.215)
  const at=(u,t,h)=>[u,top-t*rise+h,z0+d*t]
  const base=.083/Math.cos(slope)
  for(let i=0;i<n;i++){
    const a=(i/n)**1.26,b=((i+1)/n)**1.26
    const l=at(x0,b,base+.016),r=at(x1,b,base+.016)
    quad(slate,at(x0,a,base+.006),at(x1,a,base+.006),r,l)
    quad(lip,l,r,at(x1,b,base+.006),at(x0,b,base+.006))
  }
  f.box(x,low-.062,z1,w,.147,.138,bed)
  f.box(x,low-.162,z1-Math.sign(d)*.4,w-.224,.156,.19,timber)
}
export function ridge(f,x0,x1,w,h,rise,bays,ends=sides){
  for(const k of sides){
    slope(f,x0,x1,0,k*(w/2+.118),h+rise,h-rise*.236/w)
    for(const side of ends){
      const u=side<0?x0:x1
      f.beam(u,h+rise+.145,0,u,h+.042,k*(w/2+.126),.202,bed)
    }
    for(let i=1;i<bays;i++){
      const x=x0+(x1-x0)*i/bays
      f.beam(x,h-.1,k*(w/2-.31),x,h+rise-.291,0,.165,timber)
      f.beam(x,h-.29,k*(w/2-.49),x,h+rise*.408,k*w*.183,.13,timber)
      if(k>0)f.box(x,h+rise*.408,0,.16,.158,w*.406,timber)
    }
  }
  f.box((x0+x1)/2,h+rise+.091,0,x1-x0+.112,.199,.248,bed)
  f.box((x0+x1)/2,h+rise-.262,0,x1-x0-.224,.169,.177,timber)
}

export function churchGate(a,b,angle,width,white=false,hinge=-1){
  const g=site(0,0,a,b,angle)
  const colour=white?'#e7ddc4':'#645039'
  for(const k of sides){
    const x=k*width/2
    g.box(x,.445,0,.182,1.606,.182,colour)
    g.box(x,1.21,0,.224,.081,.215,colour)
    g.obstacle(x,0,.185,.18)
  }
  const span=width-.24
  const leaf=face(g,hinge*(width/2-.114),-.098-span/2,pi/2)
  leaf.obstacle(0,0,span,.093)
  for(const k of sides)leaf.box(k*(span-.072)/2,.604,0,.077,1.09,.071,colour)
  for(const y of [.255,.982]){
    leaf.box(0,y,0,span,.092,.052,colour)
    leaf.box(-span*.302,y,.042,span*.412,.048,.026,iron)
  }
  if(white)for(let j=-4;j<=4;j++)leaf.box(j*span/10,.616,-.044,.062,1.042,.049,colour)
  else leaf.beam(-span*.46,.249,-.04,span*.46,.98,-.04,.081,colour)
  return [g.survey(-width/2,0),g.survey(width/2,0)]
}

// Taunt POX0132447 (1897) locates the opening near the SW corner.
// POX0550331 (Vernon, 1938) resolves the two rails and white pales.
// Keep the old trees behind the ridge, absent in the 2001 photographs.
function graveyard(s,f){
  const corners=[[-23674.8,-5593.6],[-23652.1,-5608.4],[-23646,-5602.2],
    [-23641.5,-5595.5],[-23638.72,-5588.03],[-23664.2,-5574.9]]
  const gate=[-23665.95,-5577.95]
  const [north,south]=churchGate(...gate,1.055,1.69,true)
  dryWall([north,...corners,south],1.165)
  parcel(corners,{colour:'#83914e',height:.14,priority:8})
  const walk={colour:'#a29b68',height:.025,priority:22}
  path([[-23638,-5587],[-23649.1,-5581.16],[-23661,-5574.9],[-23664.15,-5573.92],
    [-23666.48,-5575.72],[-23667.5,-5576.4],gate],1.08,walk)
  path([gate,[-23663.7,-5579.14],f.survey(-3.25,4.24),f.survey(-3.25,2.41)],1.17,walk)
  // No lines of modern memorials. A few low slabs in the grass
  // north of the nave stand for the burials recorded here by Kelly.
  for(const [x,z,w] of [[-5,-5.8,1.55],[-2.1,-5.6,1.73],[2.8,-6.72,1.41],[5.05,-6.71,1.62]]){
    const a=site(0,0,...f.survey(x,z),-.427)
    a.box(0,-.08,0,w,.298,.681,bed)
    a.box(0,.056,0,w+.032,.087,.725,'#aaa188')
  }
  tree(s,-23671.32,-5591.36,8.014,1,true)
  broadleaf(s,-23667.41,-5597.2,11.51)
  broadleaf(s,-23660.67,-5601.72,13.62)
  broadleaf(s,-23649.25,-5599.4,11.42)
  broadleaf(s,-23652.34,-5581.76,10.38)
}

// Kelly's Oxfordshire 1911 p.352, age of the single bell. Its
// timber axle sits immediately below the little triangular light
// between the two raking stones in Vernon POX0550331.
function bellcote(f){
  const g=face(f,1.218,0,pi/2)
  g.box(0,6.376,0,1.498,1.628,.613,rubble)
  g.box(0,7.185,0,1.636,.113,.774,ash)
  for(const k of sides){
    g.box(k*.564,7.649,0,.368,.878,.572,rubble)
    g.box(k*.566,8.057,0,.445,.107,.704,ash)
    g.beam(k*.795,8.051,0,0,8.858,0,.218,ash)
    g.beam(k*.644,8.027,0,0,8.691,0,.227,bed)
  }
  g.box(0,8.047,0,1.113,.11,.122,timber)
  g.box(0,8.867,0,.186,.165,.245,ash)
  g.ball(0,9.008,0,.079,.102,.083,bed)
  revolve(g,new Color('#534a39'),[[7.45,.227],[7.481,.239],[7.567,.182],[7.731,.143],
    [7.782,.124],[7.82,.059],[7.941,.051],[8.031,.067]],{steps:16,caps:true})
  g.cyl(0,7.407,0,.018,.017,.092,iron,8)
  g.ball(0,7.355,0,.037,.045,.037,iron)
}

function pews(f,x0,x1,k,n){
  // Packer POX0172128. High panelled enclosures with separate
  // shutting leaves, against the aisle. The central crossway stays free.
  const len=x1-x0,w=len/n
  const g=face(f,(x0+x1)/2,k*.717,k>0?pi:0),wood=material('wood','#825e3d')
  for(const y of [.183,1.013,1.311])g.box(0,y,0,len,.081,.103,timber)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-len/2
    g.box(x,.718,-.033,w-.026,1.211,.058,wood)
    for(const j of sides)g.box(x+j*(w/2-.058),.736,.013,.078,1.195,.07,timber)
    g.ball(x+w*.318,.965,.11,.046,.048,.047,iron)
    g.box(x-w*.43,.715,-.813,.064,1.225,1.54,wood)
    g.box(x-w*.43+.218,.508,-.81,.431,.052,1.5,timber)
  }
  g.obstacle(0,-.81,len,1.62)
}

function fittings(f){
  for(const k of sides){
    pews(f,-7.8,-4.57,k,2)
    pews(f,-2.33,k>0?.728:-.733,k,2)
    // POX0172128 shows plain framed boards flanking the arch.
    f.box(.894,3.115,k*1.761,.096,1.638,1.095,timber)
    f.box(.837,3.115,k*1.761,.022,1.539,.984,material('wood','#846848'))
  }
  // Pulpit, POX0550330. The visible joinery is reused screen
  // work. The concealed reverse is left plain.
  const p=face(f,-.023,-1.561)
  p.cyl(0,.556,0,.442,.452,.933,timber,6)
  for(let i=0;i<6;i++){
    const panel=face(face(p,0,0,i*pi/3),0,.425)
    panel.box(0,1.369,0,.505,.905,.069,timber)
    const draw=mouldings(panel,42),bead=new Color('#896343')
    for(const k of sides){
      const head=cuspedHead(k*.106,1.58,.081,.113)
      section([[k*.106-.081,1.019],...head,[k*.106+.081,1.019]],
        [[-.016,.036],[-.016,.062],[.017,.062],[.017,.036]],(...pts)=>draw(bead,...pts))
    }
    for(const y of [.956,1.852])panel.box(0,y,0,.542,.067,.138,'#876548')
  }
  p.obstacle(0,0,1.022,1.02)
  // A plain cylindrical bowl as drawn by Buckler, POX0122753 (1820).
  const font=face(f,-5.391,1.107)
  revolve(font,new Color(bed),[[.062,.413],[.17,.36],[.24,.368],[.77,.413],[.802,.396],
    [.802,.342],[.721,.337],[.388,.22],[.332,.003]],{steps:18})
  font.obstacle(0,0,.818,.81)
  // The perforated silhouette is cut on both edges of each flat
  // baluster. The altar rail stands short of the side walls.
  const rail=face(f,5.572,0,pi/2)
  for(const y of [.156,.835,.896])rail.box(0,y,0,3.1,.069,.111,timber)
  for(let i=-6;i<=6;i++){
    const x=i*.248
    const outline=[[.043,.178],[.08,.276],[.036,.35],[.087,.465],[.026,.602],[.084,.708],[.051,.816]]
    const cut=[...outline,...outline.slice().reverse().map(([a,b])=>[-a,b])].map(([a,b])=>[a+x,b])
    const trace=stoneTrace(mouldings(rail,75)),wood=new Color(timber.tint)
    for(const z of [-.021,.021])trace.plane(wood,z,cut)
    trace.bevel(wood,cut,-.021,cut,.021)
  }
  rail.obstacle(0,0,3.1,.151)
  f.box(7.451,.927,0,.875,.102,2.193,timber)
  for(const k of sides)for(const x of [7.147,7.775])f.box(x,.493,k*.918,.105,.863,.119,timber)
  f.obstacle(7.451,0,.875,2.193)
  for(const k of sides){
    const recess=placed(f,6.087,k*2.16,k>0?pi:0,1.02)
    blindPanel(recess,{width:.485,height:.552,depth:.069,rise:.183,stone:ash,recess:bed})
    recess.box(0,.035,.021,.624,.103,.243,ash)
  }
}

// SP2712 plot 58, 1913 after the 1904 repair. The 17.2 × 5.8 m
// diagonal survives above the Windrush on the EA 1 m DSM. Align to
// the hatch, not to the cross printed beyond its western end.
// Limewash still covered the murals in Kelly's 1911 account. The
// buried Roman fragments stay beneath the chancel flags.
export function widfordChurch(s){
  const f=churchSite(-23659,-5588.2,-.427,(x,z)=>Math.max(Math.abs(x)-8.6,Math.abs(z)-2.9))
  const outline=[[-8.6,-2.9],[1.54,-2.9],[1.54,-2.73],[8.6,-2.73],
    [8.6,2.73],[1.54,2.73],[1.54,2.9],[-8.6,2.9]]
  const points=outline.map(p=>f.survey(...p))
  const model=building(f,{id:'widford/church',width:17.2,depth:5.8,eaves:3.98,wall:rubble,period:1913,
    outline:points,source:'SP2712 plot 58, Taunt POX0132447 (1897), NHLE 1300619, Kelly 1911 p.352',
    inferred:'Wall and mullion sections, roof truss sizes, individual fittings and grave positions'})
  const order=gothicOrder(f,{stone:ash,trim:ash,edge:bed,style:'decorated'})
  model.order=order
  model.walls=[]
  f.footprintPolygon(outline)
  const east=churchFace(model,'east',face(f,8.6,0,pi/2),5.46,3.91,2.31)
  wallRun(east)
  light(east,'reticulated',0,1.362,1.949,2.785,.989,3,'mesh',true)
  const west=churchFace(model,'west',face(f,-8.6,0,-pi/2),5.8,3.98,2.377)
  wallRun(west)
  light(west,'transom',0,1.183,1.901,2.194,0,3,'cross')
  const cross=churchFace(model,'chancel-arch',face(f,1.54,0,pi/2),5.8,3.98,2.377,.612)
  wallRun(cross,1.938)
  passage(cross,'arch',0,1.938,3.093,1.139)
  for(const k of sides){
    const side=k>0?'south':'north'
    const nave=churchFace(model,side,face(f,-3.556,k*2.9,k>0?0:pi),9.008,3.98)
    const choir=churchFace(model,'chancel-'+side,face(f,4.79,k*2.73,k>0?0:pi),6.5,3.91)
    wallRun(choir)
    if(k>0){
      for(const j of sides){
        light(nave,j<0?'west-light':'east-light',j*2.98,1.32,.51,1.648,.328)
        light(choir,j<0?'left':'right',j*1.744,1.269,.516,1.676,.344,1,'cusp',true)
      }
      wallRun(nave,1.293,.306)
      passage(nave,'south-door',.306,1.293,2.297,.517,'door')
    }else{
      wallRun(nave)
      passage(nave,'sealed-norman',-.199,1.116,2.22,.558,'round')
      light(nave,'pair',-2.89,1.383,1.174,1.57,0,2)
      light(choir,'single',1.432,1.295,.521,1.732,.348)
    }
    f.cyl(1.515,1.952,k*2.954,.04,.041,3.899,bed,8)
  }
  ridge(f,-8.6,1.54,5.8,3.98,2.377,3)
  ridge(f,1.54,8.6,5.46,3.91,2.31,2,[1])
  bellcote(f)
  f.box(-3.56,-.053,0,10.049,.241,5.657,'#a59b89')
  f.box(4.988,-.041,0,7.036,.244,5.403,'#aea18a')
  for(let i=-10;i<=9;i++)f.box(i*.76,.069,0,.015,.004,1.393,'#726c5d')
  fittings(f)
  for(const wall of model.walls)wall()
  order.finish()
  graveyard(s,f)
  parcel(points,{colour:'#948668',height:0,priority:25})
}
