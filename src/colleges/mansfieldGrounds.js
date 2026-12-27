import {Color} from 'three'
import {site} from '../core/site.js'
import {face,run,wall,pi,sides} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {ironwork} from '../architecture/railings.js'
import {mansfieldAt as at} from '../survey/centralStreetSurvey.js'

const ash=material('ashlar','#c9b792'),dress=material('ashlar','#e2d1af')
const glass=material('glass','#354044'),tile='#785b49',stone=new Color(ash.tint)
const source='Mansfield College Heritage Assessment, Part 1 (MBA, 2025), pp.38, 50–51, 1919 NE and c.1961 SE photographs. OS 25-inch north sheet.'

function arcade(f){
  for(const x of [-2.89,-1.37]){
    const g=face(f,x,0)
    const layers=[[0,1.41],[.074,1.26],[.43,1.26]].map(([depth,width])=>({depth,
      cut:openingContour({width,sill:1.88,head:2.76+width*.29,rise:.92,pointed:true})}))
    wallOpening(g,{width:1.52,top:3.65,base:1.88,depth:.43,layers,front:stone,back:stone})
    g.box(0,3.84,-.215,1.52,.38,.43,ash)
  }
  for(const x of [-3.65,-2.13,-.61]){
    revolve(f,stone,[[-.35,.194],[.17,.194],[.22,.155],[.27,.16],[.32,.124],
      [1.68,.102],[1.72,.133],[1.75,.104],[1.83,.172],[1.89,.172]],{x,z:-.21,caps:true})
    f.box(x,1.91,-.21,.39,.073,.421,dress)
    f.obstacle(x,-.21,.32,.34)
  }
  f.box(-1.37,.29,-.22,1.39,.88,.38,ash)
  f.box(-1.37,.76,-.22,1.42,.093,.45,dress)
  f.block(-1.37,-.22,1.42,.39)
}

function roundStair(b,f){
  const s=face(f,-3.55,-3.76,-pi/2)
  s.block(0,.57,2.12,1.34)
  s.cyl(0,1.39,0,1.28,1.28,4.66,ash,32)
  for(const k of sides){
    const a=k*.42,g=face(s,1.276*Math.sin(a),1.276*Math.cos(a),a)
    g.box(0,2.05+k*.39,.013,.242,.74,.045,glass)
    g.box(0,1.65+k*.39,.028,.32,.086,.12,dress)
  }
  revolve(s,new Color(tile),[[3.61,1.51],[3.72,1.52],[4.19,1.32],[4.26,1.32],[4.32,1.09],
    [5.58,1.09],[5.64,1.51],[6.36,.36],[6.59,.19],[6.82,.043]],{creases:[1,2,3,4,5,6,7]})
  s.cyl(0,4.28,0,1.3,1.3,.16,dress,32)
  s.cyl(0,5.57,0,1.31,1.31,.14,dress,32)
  s.ball(0,6.87,0,.106,.126,.106,dress)
  for(let j=-4;j<=4;j++){
    const a=j*pi/8
    const p=b.elevation('lantern-'+j,face(s,1.32*Math.sin(a),1.32*Math.cos(a),a),
      {width:.526,base:4.31,top:5.54,skin:true})
    stoneLight(p,'light',0,4.93,.419,1.04,1,0,{glass,trim:dress})
  }
}

// The detached lodge of 1910 stood south of the carriage entrance.
// Keep the covered walk inset behind the north wall and open to the drive.
function lodge(){
  const f=site(0,0,706.22,-274.68,pi-.21)
  const width=7.8,depth=8.38,eaves=4.03,rise=2.87
  const b=building(f,{id:'mansfield/lodge',width,depth,eaves,period:1911,source,wall:ash,
    roof:{rise,cover:tile},inferred:'Rear and garden lights, ridge, stack and stair dimensions.'})
  const cut={base:-.92,skin:true}
  const front=b.elevation('front',f,cut)
  front.cut(-2.13,2.015,3.04,4.03)
  front.bay({id:'watch',x:1.63,width:3.29,frontWidth:1.74,projection:.53,
    base:.06,top:3.41,y:2.06,height:2.34,lights:2,returnLights:1,joinery:'square',
    aperture:1.54,returnAperture:.62,bars:1,rows:7,trim:dress.tint,surround:ash,courses:[.18,.85,3.29]})
  f.block(1.63,.22,2.56,.58)
  arcade(f)
  const entry=b.elevation('porch',face(f,-2.13,-1.49),{...cut,width:3.04})
  entry.door({id:'door',x:-.66,width:1.06,height:2.28,paint:'#47362c'})
  stoneLight(entry,'porter',.77,1.66,1.04,1.49,2)
  for(const [x,z,w,d] of [[0,-4.94,7.8,6.88],[1.645,-.75,4.51,1.5],[-3.775,-.75,.25,1.5]]){
    f.block(x,z,w,d)
    f.box(x,1.5,z,w-.32,5.06,d-.32,ash)
  }
  f.box(-.61,1.51,-.82,.18,5.02,1.41,ash)
  f.box(-2.13,3.92,-.78,3.18,.21,1.56,ash)
  const rear=b.elevation('garden',face(f,0,-depth,pi),cut)
  for(const k of sides){
    const g=b.elevation(k<0?'road':'court',face(f,k*3.9,-4.19,k*pi/2),{...cut,width:8.06})
    stoneLight(rear,'room-'+k,k*1.98,1.9,2.07,1.72,3)
    stoneLight(g,'south',k*2.52,1.87,1.67,1.49,3)
    if(k>0)stoneLight(g,'north',-2.14,1.91,1.58,1.72,2)
    f.box(0,3.977,k<0?-8.38:0,8.05,.149,.24,dress)
    f.box(k*3.9,3.977,-4.19,.24,.149,8.38,dress)
  }
  const pitch=rise/4.36
  const openings=sides.map(k=>dormer(f,{x:k*1.49,z:-.21,y:eaves+.38*pitch,pitch,
    opening:1.35,lift:1.86,rise:.44,lights:2,transom:.92,headRise:0}))
  openings.push(roofStack(f,{x:-.24,z:-4.19,width:1.29,depth:.94,base:4.1,
    shoulder:5.21,sill:6.84,top:7.61,flues:3,pots:true}))
  roofPlanes(f,{wings:[{width:8.16,depth:8.72,z:-4.19,y:eaves,rise,hip:2.18}],openings,colour:tile,thickness:.09})
  roundStair(b,f)
}

function service(){
  for(const [id,f,depth,eaves,rise] of [
    ['yard',run(681.99,-334.02,692.21,-338.16),6.16,3.96,2.28],
    ['shed',run(669.17,-331.82,681.18,-336.85),3.31,2.63,1.05]]){
    const {front,rear,ends}=streetRange({id:'mansfield/'+id,depth,eaves,period:1911,wall:ash,
      roof:{rise,cover:'#56565a'},gableEnds:sides,source:'OS 25-inch northern service yard',
      inferred:'Service use, roof form and opening schedule.'},f)
    if(id==='yard'){
      front.door({id:'cart',x:-2.24,width:3.03,height:3.15,paired:true})
      stoneLight(front,'yard',2.21,1.92,2.08,1.38,3)
      stoneLight(ends[1],'loft',0,4.16,1.05,1.12,2)
    }else{
      front.door({id:'store',width:1.36,height:2.13})
      for(const k of sides)stoneLight(front,'store-'+k,k*3.66,1.42,2.42,1.25,3,0)
    }
    for(const k of sides)stoneLight(rear,'vent-'+k,k*2.96,eaves-.79,1.24,.72,2,0)
  }
}

function pier(f,x,gate=false){
  const h=gate?2.77:2.04,w=gate?.79:.52
  f.box(x,h/2-.48,0,w,h+.96,w,ash)
  f.block(x,0,w,w)
  for(const y of [.41,h-.28,h])f.box(x,y,0,w+.135,.123,w+.135,dress)
  f.cyl(x,h+.16,0,w*.36,w*.783,.242,dress,4,0,0,pi/4)
  if(gate)f.ball(x,h+.47,0,.195,.26,.195,dress)
}

// MBA part 1 §6.4 and p.51 show the low plinth, rails and square piers.
function screen(line){
  for(let i=1;i<line.length;i++){
    const f=wall(...line[i-1],...line[i],.59,ash)
    const n=Math.round(f.w/5.8),span=f.w/n
    for(let j=0;j<n;j++){
      const x=j*span-f.w/2
      pier(f,x,!j&&i===1)
      ironwork(f,{x,width:span,height:1.83,spacing:.154,rails:[.73,1.53,1.68]})
      const count=Math.round(span/.154)
      for(let a=1;a<count;a++)f.cyl(x+a*span/count,1.88,0,.006,.044,.143,'#373839',4)
    }
  }
}

export function mansfieldGrounds(){
  service()
  lodge()
  screen([[711.94,-281.44],[703.4,-312],[696.6,-331.68]])
  screen([[713.42,-275.31],[717.25,-257.04],[721,-231]])
  for(const line of [
    [[609,-306],[617.5,-284],[599,-274],[605,-254],at(-44.13,39.29),[638,-235],[721,-231]],
    [[694.32,-339.89],[691.5,-345],[609,-306]]
  ])for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],1.52,ash)
}
