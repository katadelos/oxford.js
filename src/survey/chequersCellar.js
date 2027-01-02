import {floorPlate,rectangle} from './floorPlates.js'
import {hallSheets,cellarBed} from './chequersDrawing.js'
export {cellarBed}

const stores=hallSheets.level('stores')
export const [beer,wine,drop]=stores.lines.map(t=>t.points)
export const wineDoor=stores.point(505,771)[1]
export const crossCut=hallSheets.section('stores',[420,837],[550,837])

export const stairWell=rectangle(-8.04,-6.22,-6.2,-5.13)
export const storePlate=floorPlate([beer,wine,drop,stairWell])

// At the head, two straight goings before three radiating treads.
// Nine risers are down by the trimmer under the lounge hearth.
const treads=[]
function step(points){treads.push({points,top:cellarBed*(treads.length+1)/10})}
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
for(let i=0;i<2;i++)step(rect(-7.32,-5.14-.15*i,-6.55,-5.29-.15*i))
const pivot=[-7.32,-5.44],a=[-6.55,-5.44],b=[-6.55,-5.885],c=[-6.87,-6.22],d=[-7.32,-6.22]
step([pivot,a,b])
step([pivot,b,[-6.55,-6.22],c])
step([pivot,c,d])
for(let i=0;i<4;i++)step(rect(-7.32-.18*i,-6.22,-7.5-.18*i,-5.44))
export {treads}

export function cellarLevel(x,z){
  if(!storePlate.contains(x,z))return
  for(const {points,top} of treads){
    if(points.every(([a,b],i)=>{
      const [c,d]=points[(i+1)%points.length]
      return (c-a)*(z-b)<=(d-b)*(x-a)+1e-7
    }))return top
  }
  if(z>beer[0][1]-.24||x>beer[0][0]-.23||z<beer[2][1]+.21)return null
  if(Math.abs(x-beer[3][0])<.32&&Math.abs(z-wineDoor)>.255)return null
  if(x<beer[3][0]-.32&&(x<wine[2][0]+.35||z>wine[0][1]-.65))return null
  if(z> -3.93&&x> -9.64||z< -5.3&&x> -8.29)return null
  return cellarBed
}
