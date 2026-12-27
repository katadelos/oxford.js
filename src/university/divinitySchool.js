import {Group,LOD} from 'three'
import {retain} from '../core/placement.js'
import {workshop} from '../core/scene.js'
import {face} from '../architecture/range.js'
import {artsEnd,selden} from './divinityEnds.js'
import {hallInterior,hallWalls,seatsPlan} from './divinityHall.js'
import {proscholium} from './divinityPorch.js'
import {pale} from './schoolsFabric.js'
import {dukeHumfrey} from './dukeHumfrey.js'

// c.1905. Registered 25-inch OS city inset and RCHME Oxford (1939),
// Bodleian ground and first floor plans. Keep the surveyed 26 x 9.5 m
// clear between Convocation House and the Proscholium. The library
// boards start at 8 m, just above the crowns of the two stone vaults.
// Schools datum .46 plus .112 to flags is schoolsHeight's walking plane.
function pavement(f,x,w,d,n,m){
  // The hall and the covered walk are roofed ground on the OS sheet.
  // The walls own the adjoining strips and their collision separately.
  f.footprint(x,0,w,d)
  const flags=['#b6a791','#c6b79c','#c2ae98','#b1a38d','#a99881']
  f.box(x,.006,0,w,.178,d,'#7c715d')
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const end=j===0||j===m-1
    const c=flags[(i*3+j*7+i*j)%flags.length]
    f.box(x+w*((i+.5)/n-.5),.078,d*((j+.5)/m-.5),w/n-.009,.068,d/m-.009,end?'#a59885':c)
  }
}

// Culling the lower work separately keeps the outer casings and all
// their transmitting windows present from the courts and upper galleries.
function interior(f,x,build){
  const group=new Group(),room=workshop(group,true)
  build(retain(face(room,0,0),'divinity-fittings'))
  room.finish()
  const lod=new LOD()
  lod.addLevel(group,0)
  lod.addLevel(new Group(),65)
  face(f,x,0).add(lod)
}

export function divinitySchool(s,facade){
  const f=face(s,0,-25.25),m=face(f,-19.1,0)
  // The Schools parapet callback measures from the original site datum.
  const cap=(x,z,yaw)=>{
    const g=facade(x,z-25.25,yaw)
    return {parapet:(l,r,pins,y)=>g.parapet(l,r,pins,y+s.height)}
  }
  artsEnd(f,cap)
  hallWalls(m)
  selden(f,cap)
  seatsPlan(m)
  f.obstacle(-4.27,-7.12,1.06,1.144)
  f.obstacle(-4.65,9.81,.649,2.49)
  f.obstacle(.18,5.31,.385,4.27)
  interior(f,-19.1,hallInterior)
  interior(f,0,proscholium)
  dukeHumfrey(f)

  pavement(f,-19.1,26,9.5,27,11)
  pavement(f,-2.335,5.41,26.7,6,30)
  for(const [x,z,w,d] of [[-5.57,0,1.06,2.22],[.94,0,1.14,2.22],[-5.57,-10.68,1.06,2.08]]){
    f.footprint(x,z,w,d)
    f.box(x,.049,z,w,.126,d,pale)
  }
  f.footprint(-19.1,-5.11,2.02,.72)
  for(const z of [-5.02,-5.56])f.box(-19.1,.045,z,.542,.134,2.02,pale,Math.PI/2)
}
