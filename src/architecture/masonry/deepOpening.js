import {indexedSurface} from '../../core/indexedSurface.js'
import {Color,BufferGeometry,Float32BufferAttribute,Mesh,Vector3} from 'three'
import {mouldings,nearby} from '../nearby.js'
import {masonryFaces} from '../mitredRange.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {archPath,section} from '../profiles.js'
import {loft} from '../geometry/surfaces.js'
import {placed} from '../../core/placement.js'
import {leadedGlass} from '../craft/leaded.js'
import {panel} from '../craft/oak.js'

const stone=new Color('#c6b18c'),dress=new Color('#e2cfae'),shadow=new Color('#988163')
const plaster=new Color('#e7ddcb'),oak='#654127',glass=new Color('#7d9896')

// A double-sided sheet may follow several chords of a bow. Keep the
// glass in its own daylight pass even where its edge matches the stone.
export const cutGlass=leadedGlass()
export function glassFaces(f,range){
  const {vertices,colours,indices,pose}=nearby(f,'cut-glass/'+range,b=>{
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(b.vertices,3))
    g.setAttribute('color',new Float32BufferAttribute(b.colours,3))
    g.setIndex(b.indices)
    indexedSurface(g)
    const mesh=new Mesh(g,cutGlass)
    mesh.userData.maxRange=range
    return mesh
  })
  const v=new Vector3()
  return (colour,...points)=>{
    const start=vertices.length/3
    for(const p of points){
      v.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
      colour.toArray(colours,colours.length)
    }
    for(let i=2;i<points.length;i++)indices.push(start,start+i-1,start+i)
  }
}

// Supply local [x,y] points, starting at the left sill, up the left
// jamb and over the head. Corresponding corners on successive orders
// must have the same index. Depth increases into the wall.
export function openingContour({x=0,width,sill,head,rise=0,pointed=false,steps=12}){
  if(!(width>0&&rise>=0&&head>sill+rise&&Number.isInteger(steps)&&steps>0))throw Error('Invalid aperture dimensions')
  const r=width/2,y=head-rise
  const arch=rise?archPath(x,y,r,rise,pointed,steps):
    Array.from({length:2*steps+1},(_,i)=>[x+r*(i/steps-1),head])
  return [[x-r,sill],...arch,[x+r,sill]]
}

// This builder owns the entire rectangular host, including both faces.
// Omit the last section at full depth to leave a blind cut. A material
// change in the reveals continues round the exposed ends of the wall.
export function wallOpening(f,{width,top,base=0,depth,layers,front=stone,back=plaster,endCaps=true,
    id,range=1200,lining=stone,blindColour=shadow}){
  if(!(width>0&&top>base&&depth>0&&layers.length>=2&&layers[0].depth===0))throw Error('Invalid wall or reveal')
  const draw=mouldings(f,range),trace=stoneTrace(draw),w=width/2
  const frame=[[-w,base],[-w,top],[w,top],[w,base]]
  const first=layers[0],last=layers.at(-1),blind=last.depth<depth
  function skin(z,colour,cut){
    // Carry the wall bond through the spandrels without putting courses
    // on the dressed lining. The triangulator faces +z on both sides.
    const fill=colour.role&&masonryFaces(f,colour)
    const face=fill?stoneTrace((_,a,b,c,d)=>{
      if(d)fill(a,b,c,d)
      else if(z<0)fill(a,c,b)
      else fill(a,b,c)
    }):trace
    if(!cut){
      face.plane(colour,z,frame)
      face.bevel(colour,frame,-last.depth,frame,z)
    }else if(cut[0][1]===base&&cut.at(-1)[1]===base){
      face.plane(colour,z,[...frame,...cut.slice().reverse()])
    }else face.plane(colour,z,frame,[cut])
  }
  function ends(a,b,c){
    for(let j=0;j<4;j++){
      if(!endCaps&&(j===0||j===2))continue
      const p=frame[j],q=frame[(j+1)%4]
      if(j===3&&a.cut[0][1]===base&&b.cut[0][1]===base){
        for(const [i,k] of [[0,0],[3,-1]]){
          draw(c,[...frame[i],-a.depth],[...a.cut.at(k),-a.depth],[...b.cut.at(k),-b.depth],[...frame[i],-b.depth])
        }
      }else draw(c,[...p,-a.depth],[...q,-a.depth],[...q,-b.depth],[...p,-b.depth])
    }
  }
  for(const [i,b] of layers.entries()){
    if(!(b.depth<=depth&&(!i||b.depth>layers[i-1].depth)&&b.cut.length>=3)||
      b.cut.some(([x,y])=>!(Math.abs(x)<w&&y>=base&&y<top)))throw Error('Reveal outside host')
    if(!i)continue
    const a=layers[i-1],colour=b.colour??lining
    ends(a,b,colour)
    const door=a.cut[0][1]===base&&b.cut[0][1]===base
    if(!door&&a.cut.length===b.cut.length)trace.bevel(colour,a.cut,-a.depth,b.cut,-b.depth)
    else loft(f,colour,[a,b].map(row=>row.cut.map(p=>[...p,-row.depth])),{closed:!door,smooth:false,range})
  }
  skin(0,front,first.cut)
  skin(-depth,back,blind?null:last.cut)
  if(blind)trace.plane(blindColour,-last.depth,last.cut)
  if(id)f.part(id,{kind:'reveal',x:0,y:(top+base)/2,width,height:top-base,depth,blind,layers})
  return {draw,trace,first,last,blind}
}

// Separate pierced plates at the two arrises. Their glass, when
// fitted, lies behind the inner bevel rather than across the surround.
export function piercedOrder(trace,{cut,holes,depth,thickness=.086,bevel=.031,colour=dress,glaze,inside=false}){
  const z=-depth,Z=z+(inside?thickness:-thickness)
  const inner=holes.map(hole=>insetContour(hole,bevel))
  trace.plane(colour,z,cut,holes)
  trace.plane(stone,Z,cut,inner)
  for(const [i,hole] of holes.entries()){
    trace.bevel(shadow,hole,z,inner[i],Z)
    if(glaze)glaze.plane(glass,Z,inner[i])
  }
}

function lights(inside){
  // The inner order opens out towards the room. Keep its centre shaft
  // aligned with the outer mullion and clear the glazed quatrefoil.
  if(inside)return [
    ...[-1,1].map(k=>openingContour({x:k*.426,width:.771,sill:.991,head:3.116,rise:.724,pointed:true})),
    Array.from({length:32},(_,i)=>[.301*Math.cos(i*Math.PI/16),3.253+.304*Math.sin(i*Math.PI/16)])
  ]
  const holes=[-1,1].map(k=>openingContour({x:k*.414,width:.719,sill:1.034,head:3.067,rise:.659,pointed:true}))
  holes.push(Array.from({length:32},(_,i)=>{
    const a=i*Math.PI/16,r=.237+.045*Math.cos(a*4)
    return [r*Math.cos(a),3.253+r*Math.sin(a)]
  }))
  return holes
}

export function deepOpening(f,{style='splay',width=4.2,top=4.65,depth=1.8,id,outerLights,innerLights}={}){
  const pass=style==='passage'||style==='doorway'
  const blind=style==='blind'||style==='niche',end=blind?depth*.65:depth
  const shape=(w,head,rise,pointed=true)=>openingContour({width:w,sill:pass?0:.914,head,rise,pointed})
  const mouth=shape(2.31,4.03,1.21),throat=shape(1.844,3.712,1.14)
  const rear=style==='doorway'?shape(2.74,3.58,0):shape(2.852,4.144,1.394,false)
  const layers=[{depth:0,cut:mouth},{depth:.074*end,cut:shape(2.16,3.928,1.2),colour:dress},
    {depth:.14*end,cut:throat,colour:shadow},{depth:.26*end,cut:throat,colour:stone}]
  if(style==='stepped'||style==='layered'||style==='passage'){
    for(let j=0;j<3;j++){
      const cut=shape(2.03+.244*j,3.79+.117*j,1.23)
      layers.push({cut,depth:(.29+j*.22)*end,colour:dress},{cut,depth:(.48+j*.22)*end,colour:j===1?stone:shadow})
    }
  }
  if(style==='tracery')layers.push({depth:.874*end,cut:throat})
  if(style==='shutters')layers.push({depth:.875*end,cut:rear,colour:plaster})
  layers.push({depth:end,cut:blind?throat:rear,colour:style==='layered'?new Color('#9a5e43'):plaster})
  const result=wallOpening(f,{width,top,depth,id,layers})
  const {draw,trace}=result
  const surround=(path,z,k)=>section(path,[[0,z],[.02,z+.1*k],[.068,z+.139*k],
    [.117,z+.091*k],[.164,z+.163*k],[.21,z+.145*k],[.24,z]],
    (a,b,c,d)=>draw(dress,a,b,c,d))
  surround(mouth,0,1)
  if(!blind)surround(rear,-depth,-1)
  const glazing=!pass&&!blind&&stoneTrace(glassFaces(f,1200))
  if(style==='tracery'){
    const thickness=Math.min(.086,.105*end)
    piercedOrder(trace,{cut:throat,holes:outerLights??lights(false),depth:.15*end,thickness,glaze:glazing})
    piercedOrder(trace,{cut:throat,holes:innerLights??lights(true),depth:.746*end+thickness,thickness,inside:true,bevel:.018})
  }else if(glazing){
    glazing.plane(glass,-.211*end,throat)
    const i=throat.findIndex(([x])=>x>=.32)
    const [a,b]=throat[i-1],[u,v]=throat[i]
    const height=b+(v-b)*(.32-a)/(u-a)-.914
    for(const k of [-1,1])f.box(k*.32,.914+height/2,-.211*end,.063,height,.096,'#dbccb2')
    f.box(0,2.284,-.211*end,1.831,.084,.12,'#dbccb2')
  }
  if(style==='seat'){
    // Follow both splays right up to the flat overhanging seat rail.
    const slab=(b,t,h,out,paint)=>{
      const d=Math.min(h,.64*depth),r=1.42-.504*d/(.74*depth)
      const plan=[[-r,d],[r,d],[1.42,0],[1.42,-out],[-1.42,-out],[-1.42,0]]
      loft(f,new Color(paint),[b,t].map(y=>plan.map(([x,z])=>[x,y,z-depth])),{smooth:false,caps:true})
    }
    slab(.914,1.113,.522,.127,oak)
    slab(1.113,1.178,.566,.158,'#946845')
    for(const k of [-1,1])f.box(k*1.22,.457,-depth-.06,.169,.914,.12,oak)
  }
  if(style==='shutters'){
    for(const k of [-1,1]){
      // Fold the leaves into the square heel of the reveal.
      const heel=Math.min(.214,depth*.119),back=-depth+heel-.053
      f.box(k*1.381,1.81,-depth-.053+heel/2,.09,1.792,heel,oak)
      for(const y of [.945,2.675])f.box(k*1.175,y,-depth-.053+heel/2,.322,.062,heel,oak)
      for(let i=0;i<2;i++){
        const x=k*(1.255-i*.161),z=back-.116+i*.051
        for(let j=0;j<3;j++)panel(placed(f,x,z,Math.PI,.976+j*.556),
          {width:.16,height:.556,style:'fielded',colour:oak})
      }
      for(const y of [1.17,2.45]){
        const iron={ornament:'#42392c'}
        f.cyl(k*1.175,y,back-.101,.017,.017,.083,iron,8)
        f.box(k*1.175,y,back-.071,.014,.069,.063,iron)
      }
    }
  }
  if(style==='niche'){
    f.box(0,1.131,-end*.63,1.267,.434,.748,'#ab9170')
    f.box(0,1.402,-end*.63,1.42,.115,.818,'#d6be99')
    f.cyl(0,1.658,-end*.63,.393,.532,.418,'#c4a783',12)
  }
  return result
}
