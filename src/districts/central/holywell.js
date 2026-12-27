import {northCentre,northEast,kingsArms,southernPlots} from './holywellStreet.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {run,face,shell,wall,sash,door,pediment,arch,trim,stone,slate,pane,iron,cream,sides,pi,surface} from '../../architecture/range.js'

const plaster='#ded7c4',chalk='#e7dfca',paint='#25433d'
// The listed Music Room is 65 by 32 feet, 30 feet high. Its forecourt,
// two round-headed lower lights, three upper sashes, blind oculus and
// enclosed northern apse are distinct from the neighbouring houses.
function music(g){
  const f=run(633.966,-40.046,643.921,-40.451)
  shell(f,17.998,9.144,2.793,plaster)
  f.cyl(0,3.781,-16.461,4.027,4.027,9.694,stone,24)
  f.cyl(0,9.719,-16.461,.423,4.205,2.471,slate,24)
  f.block(0,-17.912,6.242,4.714)
  f.box(0,2.006,1.121,10.113,6.298,2.439,chalk)
  f.block(0,1.21,10.171,2.412)
  for(const y of [5.094,9.004])f.box(0,y,y>8?.091:.991,10.346,.25,y>8?.623:3.074,trim)
  pediment(f,0,9.219,10.266,2.668)
  for(const [c,r,z] of [[trim,.562,.251],[stone,.434,.263],[plaster,.351,.277]])f.cyl(0,10.251,z,r,r,.097,c,28,0,pi/2)
  for(const x of [-3.027,0,3.027])sash(f,x,6.241,1.294,1.61)
  const entrance=face(f,0,2.341)
  door(entrance,0,1.928,3.171,paint)
  pediment(entrance,0,3.511,2.996,.797)
  function light(w,x,y,r){
    w.box(x,y-1.372,.056,r*2+.31,3.036,.124,trim)
    w.box(x,y-1.384,.149,r*2,2.852,.098,pane)
    w.cyl(x,y,.142,r,r,.099,pane,24,0,pi/2)
    arch(w,x,y,r+.038,r+.044,.215,.134)
    for(const k of sides)w.box(x+k*r*.352,y-1.093,.212,.057,3.366,.093,cream)
    for(let i=0;i<5;i++)w.box(x,y-i*.579,.213,r*2,.058,.077,cream)
  }
  for(const k of sides){
    light(entrance,k*3.318,3.464,.674)
    const side=face(f,k*f.w/2,-9.103,k*pi/2)
    for(let i=-2;i<=2;i++)light(side,3.415*i,6.824,1.037)
  }
  for(const [x,X] of [[631.032,639.985],[642.651,652.918]]){
    const edge=wall(x,-27.784,X,-27.938,.352)
    edge.box(0,1.543,.015,edge.w,.094,.079,iron)
    const n=Math.floor(edge.w/.181)
    for(let i=0;i<=n;i++){
      const u=edge.w*(i/n-.5)
      edge.box(u,1.076,0,.032,1.58,.042,iron)
      edge.cyl(u,1.936,0,.008,.063,.214,iron,5)
    }
  }
  for(const x of [639.985,642.651]){
    f.box(x-638.974,.704,12.572,.496,2.613,.508,stone)
    f.ball(x-638.974,2.211,12.572,.243,.268,.243,trim)
  }
  surface(g,642,-32.653,21.876,10.306,-.023,.058,'#bcaa8e')
  surface(g,636.517,-32.149,6.024,8.531,-.023,.082,'#818648')
  tree(g,...world(633.548,-32.592),7.628)
}

function north(g){
  northCentre()
  northEast()
  for(const edge of [
    [680.441,-33.871,674.896,-69.773],
    [686.292,-47.871,681.896,-73.431],[696.233,-40.892,691.117,-69.935],
    [704.232,-43.712,696.124,-73.163],[737.872,-54.442,709.112,-53.319],
  ])wall(...edge,2.331)
  for(const [x,z,h] of [[644,-71,9],[664,-60,8],[718,-44,7],[737,-51,8],[786,-51,9],[809,-35,6],[826,-49,9],[846,-31,9],[870,-40,7],[897,-38,11],[909,-34,8],[916,-46,11]])tree(g,...world(x,z),h)
}
export function holywell(s){
  kingsArms()
  music(s)
  north(s)
  southernPlots()
}
