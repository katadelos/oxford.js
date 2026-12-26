import {range,window,crossLight,chimney,shed,door,stone,slab,oak} from './swinbrookStone.js'
import {sides,iron,groundLevel,arch} from '../../architecture/range.js'
import {ivy} from '../../landscape/shoots.js'
import {broadleaf,gardenTree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {dryWall} from './duckWalls.js'
import {gate} from './swinbrookWalls.js'

const source='OS SP2812, Elford 15 May 1906 POX0165967, POX0579986–87, POX0579990'
const inferred='Plan handed from ford and street wall. Window widths, cupboards, desk count and yard use inferred'

// Elford's street photograph resolves four gabled dormers, the small
// middle light and a blind stone end above the dropping yard wall.
export function endowedSchool(s){
  const {front:f,ends}=range('swinbrook/school-house',[-22902.3,-5685.3,-22899.18,-5671.04],
    5.89,5.45,2.95,{source,inferred,lights:[[-5.21,1.19,1.09],[-1.88,1.16,1.09],[1.8,1.16,1.09],[5.04,1.22,1.09]]})
  for(const x of [-5.21,-1.88,1.8,5.04]){
    window(f,'chamber-'+x,x,4.03,1.02,1.73,2,'cross')
    arch(f,x,4.95,.622,.097,.05,.112,stone)
    if(x===1.8)door(f,x,1.07,'panelled',2.21)
    else window(f,'room-'+x,x,1.46,1.13,1.73,2,'cross')
  }
  window(f,'landing',-.019,3.91,.48,.94,1)
  for(const k of sides)chimney(f,k*(f.w/2-.46),-2.95,8.4,.91,1.51)
  chimney(f,-.41,-2.95,8.4,.84,1.01)
  ivy(f,[[-6.53,1.91,.03,.43,1.64],[-3.45,1.91,.04,.96,1.77],[3.56,1.64,.04,.84,1.09],[6.49,1.81,.04,.39,1.39]])
  door(ends[1],.8,1.02)
  // The second gable is a separate lower classroom, with a cross
  // above the lintel and a short flue by the valley.
  const {front:c,rear,ends:e}=range('swinbrook/classroom',[-22896.44,-5686.58,-22893.32,-5672.32],
    6.84,3.64,3.31,{source,inferred,room:{end:-1,x:2.02,width:1.15,ceiling:3.31}})
  crossLight(e[-1],'end-lights',-.64,2.03,2.14,1.75,3)
  e[-1].box(.09,5.87,.03,.059,.59,.06,iron)
  e[-1].box(.09,5.98,.03,.331,.061,.06,iron)
  for(const x of [-4.23,-.31,3.77])crossLight(rear,'east-'+x,x,2.09,1.94,1.92,2)
  for(const x of [-2.28,1.74])rear.box(x,1.69,.014,.218,.36,.049,iron)
  chimney(c,-5.37,-.53,4.85,.59,1.91)
  c.cyl(.54,7.31,-3.42,.286,.31,.79,oak,8)
  c.cyl(.54,7.94,-3.42,.03,.46,.62,slab,8)
  c.cyl(.54,8.33,-3.42,.027,.041,.22,iron,6)
  // POX0579990. Long benches with crossed iron feet, the dark
  // wainscot, a bank of cupboards and suspended oil lamp.
  for(const f of [c,rear]){
    f.box(0,.585,-.439,13.77,1.14,.052,oak)
    f.box(0,1.17,-.482,13.77,.073,.097,'#866346')
  }
  for(const x of [-3.54,-1.82,-.1,1.62,3.34]){
    const y=groundLevel(c,x,-3.8)
    for(const [offset,h,d] of [[0,.76,.459],[.56,.434,.29]]){
      c.box(x+offset,y+h,-3.74,d,.057,3.49,oak)
      for(const u of [-5.01,-2.52])for(const k of sides)
        c.beam(x+offset+k*d*.36,y,u,x+offset-k*.127,y+h,u,.038,iron)
    }
    c.obstacle(x+.23,-3.76,1.02,3.35)
  }
  e[1].box(-.54,1.31,-.66,3.34,2.51,.46,oak)
  for(let i=0;i<4;i++)e[1].box(-1.756+i*.81,1.76,-.91,.706,1.31,.064,'#4c5349')
  e[1].obstacle(-.54,-.66,3.34,.52)
  c.cyl(-.64,2.94,-3.48,.016,.016,.74,iron,7)
  c.cyl(-.64,2.58,-3.48,.128,.293,.15,'#e8dbb7',12)
  c.ball(-.64,2.414,-3.48,.073,.17,.073,'#dfd3aa')
  shed('swinbrook/school-store',[-22886,-5673,-22877,-5674],3.3,2.51,1.55)
  parcel([[-22906,-5686],[-22858,-5699],[-22853,-5659],[-22899,-5662]],lawn)
  parcel([[-22887,-5684],[-22874,-5688],[-22870,-5675],[-22884,-5673]],gravel)
  path([[-22911,-5689],[-22904,-5689],[-22895.32,-5689.12],[-22894.99,-5686.9]],1.93)
  path([[-22908,-5673],[-22903,-5673],[-22900.94,-5676.17]],1.39)
  dryWall([[-22906,-5691.9],[-22882,-5693],[-22857,-5699],[-22853,-5684],[-22855,-5658],[-22899,-5662],[-22902,-5671]],1.04)
  dryWall([[-22903,-5675],[-22906,-5686]],.92)
  gate([-22902,-5671],[-22903,-5675],-1,true)
  broadleaf(s,-22860,-5682,9.3)
  gardenTree(s,-22869,-5664,4.51)
}
