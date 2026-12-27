import {storeBlocks} from './cameraRoomStore.js'
import {galleryBlocks} from './cameraRoomGallery.js'
import {readingBlocks} from './cameraRoomReading.js'
import {cameraCentre,cameraYaw} from '../../survey/radcliffeSurvey.js'
import {world,angle} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {spatialIndex} from '../../core/spatial.js'
import {cameraStairHeight,doorPlane} from './cameraExteriorStair.js'
import {stairs,spiral,mouth,store,entrance,reading,aisle,gallery,stepRadius,well,rx,rz,south,cut,consoleShelf} from './cameraFloor.js'

const [X,Z]=world(...cameraCentre),yaw=cameraYaw-angle,c=Math.cos(yaw),s=Math.sin(yaw),pi=Math.PI
export const cameraDatum=()=>heightAt(X,Z)
const view=(name,x,z,h,y,p)=>['Radcliffe Camera '+name,X+x*c+z*s,Z+z*c-x*s,h-yaw*180/pi,y,p]
export const cameraViews=[
  view('entrance',0,-15.67,180,entrance,3),
  view('bookstore',0,-5.7,169,store,9),
  view('oval stair',-.24,well-2.16,247,entrance,8),
  view('reading room',0,-5.64,182,reading,14),
  view('dome',0,1.14,0,reading,77),
  view('gallery',8.14,.08,272,gallery,-9)
]

export function nearCamera(x,z){
  return Math.abs(x-X)<16&&z>Z-23&&z<Z+16
}

// Compiled districts do not execute the geometry builders. Index the same
// setting-out data directly, separately for each occupied floor.
function level(){
  const index=spatialIndex(3)
  return {
    obstacle(x,z,w,d,a=0){
      const u=w/2+.23,v=d/2+.23,r=Math.hypot(u,v)
      index.add([x,z,u,v,Math.cos(a),Math.sin(a)],x-r,z-r,x+r,z+r)
    },
    clear(x,z){
      const items=index.at(x,z)
      if(items)for(const [u,v,w,d,C,S] of items){
        if(Math.abs((x-u)*C-(z-v)*S)<w&&Math.abs((x-u)*S+(z-v)*C)<d)return false
      }
      return true
    }
  }
}
const main=level(),upper=level(),lower=level(),landing=level()
storeBlocks(lower)
landing.obstacle(...consoleShelf)
landing.obstacle(1.32,-8.024,.718,.14,.365)
galleryBlocks(main,upper)
readingBlocks(main,upper)
function windingLevel(steps,angle,feet,limit){
  for(const {a,b,y} of steps){
    if(Math.abs(feet-y)>=limit)continue
    const t=angle+2*pi*Math.round(((a+b)/2-angle)/(2*pi))
    if(t>=a&&t<b)return y
  }
  return null
}
function localFloor(x,z,feet,limit){
  const u=Math.abs(x),r=Math.hypot(x,z)
  const reach=y=>Math.abs(feet-y)<limit
  if(z<=-doorPlane){
    const y=cameraStairHeight(x,z)
    if(y!==null){
      if(u>(z< -20.45?1.37:1.15)||z> -15.12&&u>.65)return null
      return reach(y)?y:null
    }
    if(feet>.27&&u<2)return null
    return
  }
  if(z< -13&&u<1.36){
    // The pulls project past the folded leaves just inside the arch.
    const clearance=Math.abs(z+13.81)<.29?.55:.65
    return u<clearance&&reach(entrance)?entrance:null
  }
  if(r>13.2)return
  if(z< -7.09&&u< -z*Math.tan(pi/8)+.19){
    if(u<.51&&z> -8.1){
      if(reach(reading))return reading
      if(reach(store))return store
    }
    const a=x/rx,b=(z-well)/rz,rho=Math.hypot(a,b)
    if(rho<.62||rho>.919&&!(u<.71&&z<well-2.2&&reach(entrance)))return null
    const y=windingLevel(stairs,Math.atan2(-a,-b),feet,limit)
    return y>reading-1&&!landing.clear(x,z)?null:y
  }
  if(reach(store))return r<12.91&&lower.clear(x,z)?store:null
  if(r>12.74)return null
  if(Math.abs(z-south)<1.65&&u<1.65){
    const d=Math.hypot(x,z-south),a=Math.atan2(z-south,x)
    if(d<.37)return null
    if(d<=cut+.21&&Math.abs(a)>mouth-.17){
      if(d>cut-.19)return null
      if(Math.abs(a)<mouth)return a>0&&reach(aisle)?aisle:reach(gallery)?gallery:null
      return windingLevel(spiral,a,feet,limit)
    }
  }
  if(reach(gallery))return r>7.79&&upper.clear(x,z)?gallery:null
  const y=r>stepRadius?aisle:reading
  return reach(y)&&main.clear(x,z)?y:null
}

export function cameraFloor(x,z,feet,snap=false){
  if(!nearCamera(x,z))return
  const datum=cameraDatum(),dx=x-X,dz=z-Z
  const y=localFloor(dx*c-dz*s,dx*s+dz*c,feet-datum,snap?.64:.23)
  return y==null?y:y+datum
}
