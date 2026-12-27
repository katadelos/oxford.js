import {Color} from 'three'
import {run,face,sides,gradedSill,groundLevel,slate,iron,pitch} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'
import {material} from '../../architecture/materials.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {brickPanel,flatArch} from '../../architecture/masonry/brickwork.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {brace,corbel,bargeboard} from '../../architecture/craft/timber.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'

// Wallingford Conservation Area Appraisal, 2018, pp.39–40 and
// Appendix A pp.2–4. Use the late end of the period for the early C20
// terraces. The OS sheet predates the northern red-brick group.
const source='OS 25-inch SU6089, Wallingford CAA (2018) Appendix A, Google Street View August 2025'
const period=1914,grey='#99918a',red='#ab533c',buff='#dec28a',stone='#c9a779',paint='#eee4cd'
const brick=tint=>material('brick',tint)
const green='#354a40',wine='#623428',clay='#a75436'
const gauge=.076

// Roll over a shallow sunk panel. The two rounded shoulders stop at
// a small central keyhole. DdBwzVR0NsPo95lXh2ok7w shows the same cut
// repeated on both short splays, on the porch and over the upper sashes.
function carvedHead(f,x,y,w,h,width=w+.27,recess=.016){
  const r=w/2,quad=mouldings(f,1600),trace=stoneTrace(quad)
  const bed=new Color(stone),shadow=bed.clone().multiplyScalar(.52)
  const edge=[[-r,0],[-r+.009,.023],[-r+.03,.043],[-r+.069,.05],
    [-.056,.05],[-.028,.058],[-.019,.075],[-.034,.108],[-.031,.127],[-.019,.141]]
  const cut=[...edge,[0,.146],...edge.slice().reverse().map(([u,v])=>[-u,v])]
    .map(([u,v])=>[x+u,y+v])
  const l=-width/2,a=width/2
  for(const [u,v] of [[l,x-r],[x+r,a]])
    quad(shadow,[u,y,0],[v,y,0],[v,y,-recess],[u,y,-recess])
  trace.plane(bed,0,[[l,y],...cut,[a,y],[a,y+h],[l,y+h]])
  trace.plane(bed.clone().multiplyScalar(.86),-recess,cut)
  for(let i=1;i<cut.length;i++){
    const u=cut[i-1],v=cut[i]
    quad(shadow,[...u,0],[...v,0],[...v,-recess],[...u,-recess])
  }
}

// A rectangular stone replaces the corresponding area of brick leaf.
// Only the carved underside retreats from the plane of the jambs.
function stoneLintels(f,xs,y,w,h){
  const width=w+.27
  for(const x of xs){
    if(f.cut(x,y+h/2,width,h)>=0)throw Error('Lintel outside wall')
    f.box(x,y+h/2,-.093,width,h,.134,stone)
  }
  if(xs.length===1)carvedHead(face(f,xs[0],0),0,y,w,h)
  else repeatRelief(f,xs.map(x=>({x,y})),g=>carvedHead(g,0,0,w,h))
}

function margin(f,x,y,w,h,topOnly=false){
  const quad=mouldings(f),c=new Color(paint)
  function bar(a,b,u,v,z){
    quad(c,[a,b,z],[u,b,z],[u,v,z],[a,v,z])
  }
  const l=x-w/2+.084,r=x+w/2-.084,t=y+h/2-.073
  for(const k of sides){
    const u=x+k*(topOnly?w/6:w/2-.193)
    bar(u-.011,y+.038,u+.011,t,-.055)
    if(!topOnly)bar(u-.011,y-h/2+.104,u+.011,y-.023,-.104)
  }
  const v=topOnly?y+h*.25:t-.118
  bar(l,v-.011,r,v+.011,-.055)
}

function jambs(f,positions,width,rows,palette){
  for(const k of sides)brickPanel(f,{width:.342,rows,pattern:['Aa','Ab'],palette,mirror:k<0,
    positions:positions.map(({x,y})=>({x:x+k*(width+.342)/2,y}))})
}

function band(f,y,pattern,palette){
  brickPanel(f,{width:f.w,positions:[{x:0,y}],rows:pattern.length,pattern,palette})
}

function chimney(f,x,y,z){
  f.box(x,y,z,1.15,2.14,.61,brick(red))
  for(const h of [.72,.96])f.box(x,y+h,z,1.31,.13,.74,brick(red))
  for(const k of sides){
    f.cyl(x+k*.27,y+1.284,z,.126,.149,.53,buff,10)
    f.cyl(x+k*.27,y+1.522,z,.146,.146,.07,buff,10)
    f.flue?.(x+k*.27,y+1.56,z)
  }
}

function sash(f,id,x,y,width,height,lights=1,rows=2){
  f.opening({kind:'sash',id,x,y,width,height,lights,rows,trim:paint})
}

function back(f,plot){
  const {id,door,window}=plot
  f.door({id:id+'-yard',x:-door,width:.94,height:2.04,kind:'boarded',paint:green,sill:gradedSill(f,-door,.94)})
  for(const y of [1.56,4.45])sash(f,id+'-rear-'+y,-window,y,1.09,1.39,2)
}

// The stone cap mitres around the three facets. The single header
// course above it alternates red and grey under the timber soffit.
function bay(f,id,x,plinths){
  const width=2.68,frontWidth=1.44,projection=.83,top=2.868
  const faces=f.bay({id,x,width,frontWidth,projection,base:-.36,top,y:1.66,height:1.81,
    lights:1,columns:1,aperture:1.08,returnAperture:.64,rows:2,head:{height:.193,recess:.016,draw:carvedHead},
    surround:stone,plinth:'#876757',trim:paint})
  f.obstacle(x,.397,2.48,.85)
  const rail=[[-1.34,0],[-.72,.83],[.72,.83],[1.34,0]]
  const cap=profile(-.016,0,.004).projection(.037).ovolo(.029,.032)
    .fillet(.033).projection(.023).fillet(.032)
  course(f,new Color(stone),rail.map(([u,z])=>[x+u,2.758,z]),cap.points)
  for(const [i,g] of faces.entries()){
    const w=i?.64:1.08
    // Keep the return angles and offsets from the actual bay mitres.
    const [u,z]=g.point(0,0)
    const group=plinths.get(g.w)??[]
    group.push({x:x+u,y:-.267,z,yaw:g.yaw-f.yaw})
    plinths.set(g.w,group)
    margin(g,0,1.66,w,1.81)
    const quad=mouldings(g),n=Math.round(g.w/.114),a=new Color(red),b=new Color(grey)
    for(let j=0;j<n;j++){
      const u=g.w*(j/n-.5),v=u+g.w/n-.008
      quad(j%2?a:b,[u,2.86,.037],[v,2.86,.037],[v,2.94,.037],[u,2.94,.037])
    }
  }
}

function plinthBrickwork(f,plinths){
  for(const [width,poses] of plinths)repeatRelief(f,poses,g=>{
    brickPanel(g,{width,rows:12,surface:true,positions:[{x:0,y:0}],
      pattern:['aB','Ba','A','ab'],palette:{a:red,b:grey}})
  })
}

function canopy(f,plots){
  const w=f.w
  f.box(0,2.985,.51,w,.112,1.08,'#b6ab95')
  f.box(0,3.212,.527,w+.08,.097,1.226,slate,0,0,.278)
  gutter(f,{path:[[-w/2,3.022,1.065],[w/2,3.022,1.065]]})
  const seats=plots.flatMap(({door})=>[door-.69,door+.69].map(x=>({x})))
  repeatRelief(f,seats,g=>{
    brace(g,[0,2.15,.115],[0,2.72,.264],[0,2.873,.942],{width:.085,depth:.09,colour:paint})
    corbel(g,{y:2.19,width:.156,height:.156,depth:.173,colour:clay})
  })
  for(const {x} of seats){
    f.box(x,2.54,.073,.099,.78,.131,paint)
    f.box(x,2.886,.51,.097,.097,1.02,paint)
  }
}

// Leave the whole gate clear. Grade each low wall to the garden.
function garden(f,{x,width,door,hand}){
  const z=2.94,y=groundLevel(f,x,z),end=x-hand*width/2,gate=door-hand*.76
  const span=Math.abs(end-gate),mid=(end+gate)/2
  path([f.survey(door,0),f.survey(door,z)],1.19,{colour:'#ad6448',height:0,priority:20})
  f.obstacle(mid,z,span,.24)
  f.box(mid,y+.165,z,span,.55,.23,brick(red))
  f.box(mid,y+.464,z,span,.069,.285,clay)
  for(const u of [gate-hand*.15,end+hand*.15]){
    f.box(u,y+.47,z,.3,1.16,.3,brick(red))
    f.box(u,y+1.09,z,.362,.093,.362,clay)
  }
  for(const h of [.57,.916])f.box(mid,y+h,z,span,.032,.037,iron)
  const count=Math.floor((span-.6)/.123)
  repeatRelief(f,Array.from({length:count},(_,i)=>({x:mid+(i-(count-1)/2)*.123,y,z})),g=>{
    const quad=mouldings(g),c=new Color(iron)
    for(const [a,b] of [[.011,0],[0,.011]]){
      quad(c,[-a,.484,-b],[a,.484,b],[a,.991,b],[-a,.991,-b])
      quad(c,[0,.96,0],[3*a,.998,3*b],[0,1.09,0],[-3*a,.998,-3*b])
    }
  })
}

// Nos.30–46. Looking west from 9385,17208 and north from South View.
// Doors are paired towards the north end. The roof over the bays
// continues across the paired porches. Buff pots on the shared stacks.
function southView(){
  const s=run(9373.8,17226.9,9375.8,17175.3)
  const {front:f,rear,plots}=pairedTerrace(s,{id:'wallingford/croft-even',source:source+' p.4, Nos.30–46',
    period,inferred:'Garden depths, rear rooms, paint and carving sections',width:s.w,depth:11.8,
    houses:9,firstHand:-1,eaves:5.98,base:-1.4,wall:brick(grey),roof:{rise:3.24,cover:slate},
    doorInset:.98,windowFraction:.124})
  const palette={a:red,b:grey},plinths=new Map()
  const upper=plots.flatMap(({window,door})=>[window,door].map(x=>({x,y:3.8})))
  const doors=plots.map(({door})=>({x:door,y:.14}))
  jambs(f,upper,1.1,22,palette)
  jambs(f,doors,1.19,33,palette)
  stoneLintels(f,doors.map(p=>p.x),2.66,1.16,.241)
  stoneLintels(f,upper.map(p=>p.x),5.472,1.1,.228)
  brickPanel(f,{width:f.w,rows:3,pattern:['A','ab','A'],palette,positions:[{x:0,y:3.572},{x:0,y:5.7}]})
  for(const p of plots){
    const {id,window,door,party}=p
    const sill=gradedSill(f,door,1)
    f.door({id:id+'-door',x:door,width:1,height:2.12,fanlight:'square',fanHeight:.54-sill,
      sill,paint:p.index%3?green:wine})
    bay(f,id+'-bay',window,plinths)
    for(const x of [door,window]){
      sash(f,id+(x===door?'-hall':'-upper'),x,4.636,1.1,1.672)
      margin(f,x,4.636,1.1,1.672)
    }
    garden(f,p)
    if(p.hand<0){
      const u=p.x+p.width/2-.07
      downpipe(f,{head:false,path:[[u,2.99,1.09],[u,2.79,1.09],[u,2.39,.116],[u,.12,.116]]})
    }
    back(rear,p)
    if(party!==null)chimney(f,party,9.04,-5.9)
  }
  f.course({y:.55,height:.213,depth:.036,material:brick(red)})
  chimney(f,-f.w/2+.71,9.04,-5.9)
  plinthBrickwork(f,plinths)
  canopy(f,plots)
}

export function wallingfordCroft(){
  southView()
  eastRow()
  northRow()
  villa()
}

// Fish-scale hanging tiles stop at the two roof intersections.
function attic(b,f,{window:x,id}){
  const g=face(f,x,.025),base=6.09,top=7.45,rise=.71,w=1.43,r=w/2
  // Stop the box lining inside the tiled cheeks. A narrow corner
  // bead closes the joint and finishes forward of the hanging tiles.
  for(const k of sides)g.box(k*(r-.013),base+.68,.012,.028,1.36,.024,paint)
  const a=projection(b,id+'-attic',g,{width:w-.052,base,top,depth:.31,wall:paint})
  sash(a,'sash',0,6.78,1.19,1.19)
  margin(a,0,6.78,1.19,1.19,true)
  const draw=mouldings(g,1600),tile=new Color(clay),dark=new Color('#833e28')
  const faces=[]
  draw(dark,[-r,top,0],[r,top,0],[0,top+rise,0])
  g.box(0,5.975,-.134,w-.052,.23,.321,paint)
  const run=(top-5.81)*4.2/3.23+.025
  for(const k of sides){
    draw(dark,[k*r,5.81,0],[k*r,top,0],[k*r,top,-run])
    faces.push([[k*r,top,.13],[k*r,top,-run],[0,top+rise,-run-rise*4.2/3.23],[0,top+rise,.13]])
    g.beam(k*(r+.04),top-.04,.091,0,top+rise-.04,.091,.116,paint)
  }
  roofPlanes(g,{faces,thickness:.065,colour:slate})
  const quad=mouldings(g)
  function scales(y,n,point){
    for(let j=0;j<n;j++){
      const u=j*.143
      quad(tile,point(u,y+.127),point(u+.14,y+.127),point(u+.14,y+.032),point(u,y+.032))
      quad(tile,point(u,y+.032),point(u+.035,y),point(u+.105,y),point(u+.14,y+.032))
    }
  }
  for(let i=0;i<5;i++)scales(top+i*.13,9-2*i,(u,y)=>[u-(9-2*i)*.0715,y,.006])
  for(const k of sides)for(let i=0;i<10;i++)
    scales(base+i*.13,2+i,(u,y)=>[k*(r+.006),y,-u])
}

// Nos.17–31. The eight divisions and rear pairs follow SU6089.
// Restore the altered front from its neighbours, including the red
// aprons and six-over-one sash pattern. Dormer spacing from 9389,17126.
function eastRow(){
  const s=run(9391.1,17116.6,9390.6,17155)
  const {building:b,front:f,rear,plots}=pairedTerrace(s,{id:'wallingford/croft-odd',period,source,
    inferred:'Rear lean-tos, original openings of the refaced house, dormer dimensions',
    width:s.w,depth:8.4,houses:8,doorInset:.97,windowFraction:.156,base:-1.4,
    eaves:5.81,roof:{rise:3.23,cover:slate},wall:brick(grey)})
  const heads=[],doors=[]
  for(const p of plots){
    const {door,window,id,index,party}=p
    const sill=gradedSill(f,door,1)
    f.door({id:id+'-door',x:door,width:1,sill,height:2.11,fanlight:'square',fanHeight:2.51-sill-2.11,
      trim:paint,paint:index%3?green:wine})
    doors.push({x:door,y:2.51})
    for(const [key,x,y,h] of [['lower',window,1.69,1.64],['upper',window,4.48,1.52],['hall',door,4.48,1.52]]){
      sash(f,id+'-'+key,x,y,1.1,h)
      margin(f,x,y,1.1,h,true)
      heads.push({x,y:y+h/2})
      if(key==='lower')continue
      f.box(x,3.552,.014,1.205,.208,.105,brick(red))
      for(const k of sides)f.box(x+k*.451,3.417,.031,.201,.089,.155,brick(red))
    }
    if(index<3)attic(b,f,p)
    for(const y of [1.58,4.46])sash(rear,id+'-rear-'+y,-window,y,1.06,1.38,2)
    if(party!==null){
      chimney(f,party,8.88,-4.2)
      const wing=face(rear,-party,4.83)
      wing.w=4.08
      wing.block(0,-2.415,wing.w,4.83)
      wing.box(0,1.18,-2.495,wing.w,4.44,4.67,brick(grey))
      pitch(face(wing,0,-2.415,Math.PI/2),0,3.4,0,4.83,wing.w,1.38,slate,brick(grey))
      const yard=b.elevation(id+'-wing',wing,{width:wing.w,base:-1.04,top:3.4,skin:true})
      for(const k of sides)yard.door({id:'yard-'+k,x:k*1.03,width:.93,height:2.06,
        kind:'boarded',sill:gradedSill(yard,k*1.03,.93),paint:green})
    }else if(index<7){
      const u=p.x+p.width/2
      downpipe(f,{path:[[u,5.77,.124],[u,.09,.124]],head:false})
    }
  }
  flatArch(f,{width:1.1,positions:heads,field:grey,brick:red})
  flatArch(f,{width:1,positions:doors,field:grey,brick:red})
  band(f,2.738,['A','aA','A'],{a:red})
  f.course({y:.293,height:.56,depth:.058,material:brick(red)})
  f.course({y:2.987,height:.05,depth:.101,material:brick(red)})
  gutter(f,{path:[[-f.w/2,5.815,.066],[f.w/2,5.815,.066]]})
}

const creamBond={a:'#e3ca98',b:red}
const stripe=['A','AB','A']

// Stop the three-course band at the carved heads. The jambs tooth
// into the field by one header every other course.
function dressed(f,windows,doors=[]){
  // The south stripes and quoins wrap over the ends of the front and
  // rear leaves. Keep the bond continuous across both masonry joints.
  const surface=!!(f.facing?.left||f.facing?.right)
  const spans=[]
  for(const {x,id,width=1.18} of windows){
    const h=21*gauge
    sash(f,id,x,1.026+h/2,width,h)
    jambs(f,[{x,y:1.026}],width,21,creamBond)
    spans.push({x,width})
  }
  for(const {x,id} of doors){
    const sill=gradedSill(f,x,1)
    f.door({id,x,width:1,sill,height:2.09,fanlight:'square',fanHeight:2.622-sill-2.09,paint:green,trim:paint})
    jambs(f,[{x,y:.114}],1,33,creamBond)
    spans.push({x,width:1})
  }
  let left=-f.w/2
  function fill(end){
    if(end>left)brickPanel(f,{surface,width:end-left-.0001,rows:3,positions:[{x:(end+left)/2,y:2.622}],
      pattern:stripe,palette:creamBond})
  }
  for(const {x,width} of spans.sort((a,b)=>a.x-b.x)){
    fill(x-width/2-.135)
    stoneLintels(f,[x],2.622,width,.228)
    left=x+width/2+.135
  }
  fill(f.w/2)
  brickPanel(f,{surface,width:f.w,rows:3,pattern:stripe,palette:creamBond,positions:[{x:0,y:3.496},{x:0,y:5.548}]})
  for(const k of sides){
    for(const [y,rows] of [[.114,33],[2.85,8],[3.724,24]])
      brickPanel(f,{surface,width:.228,rows,pattern:['A','ab'],mirror:k>0,palette:creamBond,
        positions:[{x:k*(f.w/2-.114),y}]})
  }
  f.course({y:.381,height:gauge,depth:.024,material:brick(buff)})
}

function dressedUpper(f,lights){
  jambs(f,lights.map(({x})=>({x,y:3.724})),1.09,21,creamBond)
  for(const {x,id} of lights)sash(f,id,x,4.522,1.09,1.596)
  stoneLintels(f,lights.map(p=>p.x),5.32,1.09,.228)
}

// Nos.14–22, from 9395,17054 and 9393,17064. Blank exposed north
// gable on the lane. The visible dentils alternate with red stretchers.
function northRow(){
  const s=run(9386.4,17075.4,9390.25,17049.5)
  const {front:f,rear,plots}=pairedTerrace(s,{id:'wallingford/croft-buff',period,source,
    inferred:'Approximate date within early C20, depth, rear elevation and paint',
    width:s.w,depth:8.8,houses:5,doorInset:1.18,windowFraction:.138,base:-1.4,
    eaves:5.84,roof:{rise:2.96,cover:slate},wall:brick(red)})
  dressed(f,plots.map(p=>({x:p.window,id:p.id+'-lower'})),plots.map(p=>({x:p.door,id:p.id+'-door'})))
  dressedUpper(f,plots.flatMap(p=>[{x:p.window,id:p.id+'-upper'},{x:p.door,id:p.id+'-hall'}]))
  gutter(f,{path:[[-f.w/2,5.835,.066],[f.w/2,5.835,.066]]})
  for(const p of plots){
    back(rear,p)
    if(p.party!==null)chimney(f,p.party,8.6,-4.4)
    else{
      const x=p.x+p.width/2-.36
      downpipe(f,{head:false,path:[[x,5.79,.131],[x,.097,.131]]})
    }
  }
  chimney(f,f.w/2-.66,8.61,-4.4)
}

// No.12, south return and street elevation seen together from 9395,17054.
// The side bay has its own hipped roof, clear of the corner dressings.
function villa(){
  const {front:f,rear,ends}=streetRange({id:'wallingford/croft-12',period,source,
    inferred:'Garden line, porch glazing, rear and crest profile',from:[9387.5,17045.5],to:[9389.25,17034],
    depth:8.2,eaves:5.99,wall:brick(red),gableEnds:[-1,1],roof:{rise:2.91,cover:slate}})
  const south=ends[-1]
  dressed(f,[-3.37,2.2,4.06].map(x=>({x,id:'lower-'+x})))
  dressedUpper(f,[-3.37,-.52,2.2,4.06].map(x=>({x,id:'upper-'+x})))
  f.door({id:'door',x:-.52,width:1.08,sill:gradedSill(f,-.52,1.08),height:2.06,
    fanlight:'square',fanHeight:.35,paint:green})
  const porch=face(f,-.52,.98)
  pitch(face(porch,0,-.51,Math.PI/2),0,2.53,0,1.14,2.26,.86,slate,paint)
  bargeboard(porch,{width:2.31,base:2.52,rise:.88,z:.074,colour:paint})
  for(const k of sides){
    porch.box(k*.948,1.19,0,.128,2.63,.128,paint)
    porch.box(k*.948,.36,0,.278,.88,.278,brick(red))
    f.obstacle(-.52+k*.948,.98,.278,.278)
    brace(porch,[k*.948,1.93,0],[k*.9,2.45,0],[k*.37,2.46,0],{width:.084,depth:.09,colour:paint})
  }
  dressed(south,[])
  dressedUpper(south,[{x:0,id:'upper'}])
  const plinths=new Map()
  bay(south,'bay',0,plinths)
  plinthBrickwork(south,plinths)
  const edge=[[-1.46,2.935,0],[-.77,2.935,.98],[.77,2.935,.98],[1.46,2.935,0]]
  roofPlanes(south,{faces:edge.slice(1).map((p,i)=>[edge[i],p,[0,3.46,0]]),colour:slate,thickness:.082})
  for(const k of sides){
    bargeboard(ends[k],{width:8.32,base:5.95,rise:2.95,z:.076,colour:paint})
    f.cyl(k*f.w/2,9.17,-4.1,.044,.114,.54,clay,8)
    f.ball(k*f.w/2,9.34,-4.1,.094,.094,.094,clay)
  }
  for(let i=0;i<42;i++)f.ball(f.w*((i+.5)/42-.5),8.967,-4.1,.126,.132,.077,clay)
  chimney(f,-2.67,8.83,-4.1)
  for(const x of [-3.65,0,3.65])for(const y of [1.76,4.54])sash(rear,'rear-'+x+'-'+y,x,y,1.1,1.44,2)
  for(const [x,w] of [[-3.51,4.51],[3.02,5.55]]){
    f.obstacle(x,3.06,w,.43)
    f.box(x,.19,3.06,w,.62,.32,brick(red))
    f.box(x,.996,3.06,w,1.1,.46,'#53602c')
  }
  path([f.survey(-.52,0),f.survey(-.52,3.6)],1.36)
}
