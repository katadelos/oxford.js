import * as T from 'three'
import {coachParts} from './coachwork.js'
import {axis} from './coachMetal.js'
import {gold,trim,iron} from './coachGear.js'
import {capePump} from '../survey/cape.js'
export {beerPivots,gripHeight} from './people/pumpStroke.js'

// One working motion per case. The other pulls and all the spouts
// stay with the building. Local origin is the through-pin between the
// stationary cheeks. All servers face +Z in the upright frame.
// Match the neighbouring pulls' silhouettes at rest. Finishes and
// construction are inferred, with no beer names or pump clips.
const plate='#cc9e53',porcelain='#f4e7cd'
const foot=[0,0,0]
function turn(f,c,line){
  f.turn(foot,axis.y,c,line,24)
}

function tongue(f){
  f.turn(foot,axis.x,iron,[[-.02,0],[-.02,.016],[-.016,.018],[.016,.018],[.02,.016],[.02,0]],16)
  turn(f,trim,[[0,.015],[.018,.015],[.023,.019],[.041,.019]])
}

// Lamb & Flag. A pair of rolled collars at the foot and a broad,
// almost spherical cap with the screw head showing above it.
function lamb(f){
  turn(f,gold,[[.018,.015],[.021,.026],[.026,.037],[.031,.038],
    [.034,.036],[.037,.033],[.046,.031],[.051,.03]])
  for(const y of [.027,.039,.287])
    f.ring([0,y,0],axis.y,y>.2?.042:y<.03?.037:.032,.003,trim,24)
  turn(f,porcelain,[[.042,.029,.62],[.049,.031,.83],[.067,.025,.87],[.083,.024,.91],
    [.115,.027,.91],[.18,.036,.91],[.224,.043,.91],[.25,.045,.91],
    [.271,.044,.88],[.297,.041,.8],[.31,.035,.68]])
  turn(f,gold,[[.298,.04],[.302,.041],[.305,.038],[.317,.038],[.322,.036],
    [.326,.031,.71],[.334,.037],[.344,.042],[.354,.043],[.365,.041],
    [.376,.033],[.385,.023],[.389,.012],[.389,0]])
  f.cyl(0,.39,0,.01,.011,.004,trim,18)
  f.box(0,.392,0,.014,.001,.002,iron,.25)
}

// Eagle & Child. The long plated shank sets the grip above the
// comparatively low case. The shade deepens towards the ferrules.
function eagle(f){
  turn(f,plate,[[.019,.018],[.024,.023],[.029,.023],[.034,.018],[.081,.018],
    [.086,.032],[.091,.034],[.095,.032],[.099,.021],[.113,.021],
    [.118,.028],[.121,.034],[.134,.039],[.141,.033],[.148,.03]])
  f.ring([0,.105,0],axis.y,.021,.002,trim,24)
  turn(f,porcelain,[[.138,.033,.54],[.154,.023,.61],[.167,.022,.68],
    [.197,.027,.68],[.276,.037,.68],[.32,.041,.68],[.353,.038,.67],
    [.369,.032,.61],[.382,.026,.5]])
  for(const y of [.149,.384])f.cyl(0,y,0,.03,.03,.018,plate,12)
  turn(f,gold,[[.39,.022],[.393,.022],[.396,.026],[.402,.026],
    [.407,.021],[.412,.012],[.413,0]])
}

// Roebuck. A small button above a waisted neck, picked out by
// two fine rings matching the pale fourth grip on the same engine.
function roebuck(f){
  turn(f,plate,[[.018,.016],[.028,.017],[.031,.022],[.039,.025],[.045,.026]])
  turn(f,porcelain,[[.032,.024,.7],[.052,.028,.97],[.079,.02,.97],[.144,.024,.97],
    [.191,.033,.97],[.226,.039,.97],[.24,.039,.97],[.258,.037,.92],[.287,.023,.74]])
  for(const [y,r] of [[.065,.026],[.266,.035]])
    turn(f,plate,[[y-.005,r-.003],[y-.003,r+.001],[y,r+.001],[y+.004,r-.002]])
  turn(f,plate,[[.285,.025],[.291,.028],[.296,.029],[.301,.026],[.313,.019,.72],
    [.317,.022],[.326,.031],[.335,.031],[.346,.025],[.352,.011],[.352,0]])
}

function cape(f){
  turn(f,plate,capePump.foot)
  turn(f,porcelain,capePump.handle)
  turn(f,plate,capePump.cap)
  f.ring([0,.043,0],axis.y,.024,.002,trim,24)
  f.box(0,.3032,0,.009,.0008,.001,iron)
}

const handles=[lamb,eagle,roebuck,cape]
export function beerLever(index){
  const [{geometry}]=coachParts(f=>{
    tongue(f)
    handles[index](f)
  })
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={ACTOR:1,SADDLERY:1}
  const lever=new T.Mesh(geometry,material)
  lever.userData.level=true
  return lever
}
