import {planMesh,drawMesh} from './plan-mesh.js'
import {useHousePlans} from '../src/architecture/housePlan.js'
import {stock,keyPart} from './construction-forms.js'
import {packForms,unpackForms} from './form-columns.js'

// Thousands of sashes repeat the same few joinery specifications. Give
// each plan local paint indices so it can move between palettes intact.
function pack(entries){
  const ids=new Map(),palette=[]
  function index(value){
    const key=JSON.stringify(value,function(k,v){
      // Optional door records and aperture depths may be absent.
      return v===undefined&&k&&!Array.isArray(this)?undefined:keyPart.call(this,k,v)
    })
    if(!ids.has(key)){
      ids.set(key,palette.length)
      palette.push(key)
    }
    return ids.get(key)
  }
  const rows=entries.map(([key,{values,end,paints,meshes}])=>
    [key,{values,end,meshes,paints:Uint32Array.from(paints,index)}])
  return packForms([['palette',palette],...rows])
}
export function unpack(bytes){
  const entries=unpackForms(bytes),palette=entries.get('palette').map(value=>JSON.parse(value))
  entries.delete('palette')
  for(const plan of entries.values())plan.paints=Array.from(plan.paints,i=>palette[i])
  return entries
}

// Store local doubles before the first survey transform. Replaying into
// the actual frame keeps the workshop's rotation, the graded datum and
// the district's ordering for footprints, doors and adjoining wall cuts.
const BOX=1,GABLE=2,CYL=3,BEAM=4,BLOCK=5,OBSTACLE=6,FOOTPRINT=7,FLUE=8,BALL=9
const LEVEL=10,FRAME=11,SIGN=12,TREE=13,SHRUB=14,DEFER=15,STANDARD=16,MESH=17,POLYGON=18
function members(data,paint,meshes,beforeBatch){
  return {
    yaw:0,datum:0,survey:(x,z)=>[x,z],
    add(mesh){data.push(MESH,meshes.push(planMesh(mesh))-1)},
    footprintPolygon(points){data.push(POLYGON,paint(points))},
    box(x,y,z,w,h,d,c,a=0,b=0,r=0){data.push(BOX,x,y,z,w,h,d,paint(c),a,b,r)},
    gable(x,y,z,w,h,d,c,a=0){data.push(GABLE,x,y,z,w,h,d,paint(c),a)},
    cyl(x,y,z,r,R,h,c,n=10,b=0,t=0,a=0){data.push(CYL,x,y,z,r,R,h,paint(c),n,b,t,a)},
    ball(x,y,z,w,h,d,c,a=0){data.push(BALL,x,y,z,w,h,d,paint(c),a)},
    beam(x,y,z,X,Y,Z,w,c){data.push(BEAM,x,y,z,X,Y,Z,w,paint(c))},
    block(x,z,w,d,trace=true){data.push(BLOCK,x,z,w,d,+trace)},
    obstacle(x,z,w,d,a=0){data.push(OBSTACLE,x,z,w,d,a)},
    footprint(x,z,w,d,a=0){data.push(FOOTPRINT,x,z,w,d,a)},
    flue(x,y,z){data.push(FLUE,x,y,z)},
    sign(label,x,y,z,w,h,bg,fg,a=0,style){data.push(SIGN,x,y,z,w,h,a,paint({label,bg,fg,style}))},
    beforeBatch
  }
}

function record(draw,inputs){
  const data=[],paints=[],meshes=[],ids=new Map(),pending=[]
  function paint(value){
    if(!ids.has(value)){
      ids.set(value,paints.length)
      paints.push(value)
    }
    return ids.get(value)
  }
  if(inputs){
    draw(members(data,paint,meshes,fn=>pending.push(fn)),...inputs)
  }else{
    // Survey origins and rotations are fixed. The terrain datum and the
    // identity shared by a building's openings belong to the live level.
    let active=0,count=0
    function frame(id){
      function push(...args){
        if(active!==id)data.push(FRAME,active=id)
        data.push(...args)
      }
      return members({push},paint,meshes,fn=>{
        push(DEFER,0,0)
        const at=data.length-2
        pending.push(()=>{
          active=0
          data[at]=data.length
          fn()
          data[at+1]=data.length
        })
      })
    }
    const root=frame(0)
    root.level=(x,z)=>{
      data.push(LEVEL,x,z)
      return frame(++count)
    }
    root.tree=(...args)=>data.push(TREE,paint(args))
    root.shrub=(...args)=>data.push(SHRUB,paint(args))
    root.standard=(...args)=>data.push(STANDARD,paint(args))
    draw(root)
  }
  const end=data.length
  for(const finish of pending)finish()
  if(!data.every(Number.isFinite))throw Error('Invalid plan dimension')
  return {values:new Float64Array(data),paints,meshes,end}
}
export function districtBytes(id,draw){
  return pack([[id,record(draw)]])
}
export function placeDistrict(s,plan,parent,plants){
  if(s===parent)return place(s,plan,0,plan.end,[s],plants)
  // Plant geometry remains in the shared canopy. Flush preceding walls
  // before claiming a bole so the collision survey retains author order.
  function plant(kind,args){
    s.plantings.push([kind,s.blocks.length,s.footprints.length,...args])
    if(s.publish){
      s.publish()
      plants[kind](parent,...args)
    }
  }
  place(s,plan,0,plan.end,[s],{
    tree:(_, ...args)=>plant('tree',args),
    shrub:(_, ...args)=>plant('shrub',args),
    standard:(_, ...args)=>plant('standard',args)
  })
}
function place(f,plan,i,end,frames,plants){
  const {values:d,paints:p}=plan
  while(i<end)switch(d[i++]){
    case MESH:f.add(drawMesh(plan.meshes[d[i++]]));break
    case POLYGON:f.footprintPolygon(p[d[i++]]);break
    case BOX:f.box(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++],p[d[i++]],d[i++],d[i++],d[i++]);break
    case GABLE:f.gable(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++],p[d[i++]],d[i++]);break
    case CYL:f.cyl(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++],p[d[i++]],d[i++],d[i++],d[i++],d[i++]);break
    case BALL:f.ball(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++],p[d[i++]],d[i++]);break
    case BEAM:f.beam(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++],d[i++],p[d[i++]]);break
    case BLOCK:f.block(d[i++],d[i++],d[i++],d[i++],!!d[i++]);break
    case OBSTACLE:f.obstacle(d[i++],d[i++],d[i++],d[i++],d[i++]);break
    case FOOTPRINT:f.footprint(d[i++],d[i++],d[i++],d[i++],d[i++]);break
    case FLUE:f.flue(d[i++],d[i++],d[i++]);break
    case SIGN:{
      const {label,bg,fg,style}=p[d[i+6]]
      f.sign(label,d[i],d[i+1],d[i+2],d[i+3],d[i+4],bg,fg,d[i+5],style)
      i+=7
      break
    }
    case LEVEL:frames.push(frames[0].level(d[i++],d[i++]));break
    case FRAME:f=frames[d[i++]];break
    case TREE:plants.tree(frames[0],...p[d[i++]]);break
    case SHRUB:plants.shrub(frames[0],...p[d[i++]]);break
    case STANDARD:plants.standard(frames[0],...p[d[i++]]);break
    case DEFER:{
      const start=d[i++],stop=d[i++]
      f.beforeBatch(()=>place(frames[0],plan,start,stop,frames,plants))
      break
    }
    default:throw Error('Unknown plan member')
  }
}

export async function houseArchive(post,surveying){
  const library=await stock(post,'/houses',{pack,unpack})
  const recipes=globalThis.houseRecipes
  let count=0
  useHousePlans((frame,name,inputs,draw)=>{
    const recipe=recipes[name.split('#')[0]]
    if(!recipe)throw Error('Unknown house plan owner '+name)
    const plan=library.get(name,[recipe,...inputs],()=>record(draw,inputs))
    place(frame,plan,0,plan.end)
    if(plan.end<plan.values.length)frame.beforeBatch(()=>place(frame,plan,plan.end,plan.values.length))
    count++
  })
  return ()=>{
    useHousePlans(null)
    return library.finish('House plans ('+count+' buildings)',surveying)
  }
}
