import {compileWalks,walkingSurvey} from '../src/activity/walks.js'
import {walkingSpace} from '../src/activity/walkingSpace.js'
import {captureLevels} from '../src/survey/levelState.js'
import {roads,roadSurfaces} from '../src/survey/plan.js'
import {siteBlocks,yardBlocks,southBlocks} from '../src/world/obstacles.js'

function rectangles(rows){
  const data=new Float64Array(rows.length*6)
  let i=0
  for(const [x,z,w,d,c=1,s=0] of rows){
    data[i++]=x;data[i++]=z;data[i++]=w;data[i++]=d;data[i++]=c;data[i++]=s
  }
  return data
}

// Preserve the identity of each surveyed path. Two walks can follow
// identical points but connect to different sides of the carriageway.
function inputs({lines,crossings},index,blocks,grade){
  const ids=new Map()
  lines.forEach(([path],i)=>ids.set(path,i))
  const metadata=JSON.stringify({
    grade,west:captureLevels(true),oxford:captureLevels(false),
    lines,ids:lines.map(([path])=>ids.get(path)),
    crossings:crossings.map(pair=>pair.map(path=>ids.get(path))),
    roadCount:roadSurfaces.length,
    roads:roads.map(([line,width,,sections])=>[line,width,sections?.map(s=>s.width)])
  })
  // The foot mesh cuts obstacles and paving in survey order. Frame each
  // input separately so a moved wall cannot alias an adjacent collection.
  const columns=[index.cells,new Float64Array(index.surfaces),blocks.fittings,
    ...[blocks,siteBlocks,yardBlocks,southBlocks].map(rectangles)]
  return new Blob([Uint32Array.from(columns,c=>c.byteLength),...columns,metadata])
}

function unpack(bytes){
  const [vertices,edges,fittings]=new Uint32Array(bytes,0,3)
  if(vertices%6||edges%3||fittings%6||bytes.byteLength!==(3+vertices+edges+fittings)*4)
    throw Error('Invalid walking graph')
  return [new Float32Array(bytes,12,vertices),new Float32Array(bytes,12+vertices*4,edges),
    new Float32Array(bytes,12+(vertices+edges)*4,fittings)]
}

export async function walkArchive(plots,ground,grade,post){
  const plan=walkingSurvey(plots.footways)
  const input=inputs(plan,plots.index,ground.blocks,await grade)
  const response=await post('/walks',input)
  if(response.status===200){
    const graph=unpack(await response.arrayBuffer())
    plots.index.fittings=graph[2]
    plots.index.space=walkingSpace(graph[2])
    return graph
  }
  const graph=compileWalks(plots,ground,plan)
  await post('/walks/save',new Blob([Uint32Array.from(graph,c=>c.length),...graph]))
  return graph
}
