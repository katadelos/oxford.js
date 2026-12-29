import {reliefColour} from './materials.js'
import {cap} from './geometry/surfaces.js'
import {section,archPath} from './profiles.js'
import {mouldings} from './nearby.js'
import {trim} from './range.js'

// Project a weathered label above a squared or arched opening. The
// spring and radius follow the outside of the frame, in elevation metres.
export function hoodMould(f,{x=0,spring,radius,rise=0,pointed=false,drop=0,thickness=.14,colour=trim}){
  const path=rise?archPath(x,spring,radius,rise,pointed):[[x-radius,spring],[x+radius,spring]]
  if(drop){
    path.unshift([x-radius,spring-drop])
    path.push([x+radius,spring-drop])
  }
  const t=thickness,quad=mouldings(f),paint=reliefColour(colour,'ashlar')
  const profile=[[-t/2,-.01],[-t/2,.092],[-t*.44,.105],[-t*.31,.112],
    [-t*.23,.126],[-t*.21,.135],[-t*.18,.143],[-t*.15,.146],[-t*.23,.155],
    [-t*.25,.177],[-t*.196,.183],[t*.22,.183],[t*.27,.179],[t/2,.105],[t/2,-.01]]
  section(path,profile,(a,b,c,d)=>quad(paint,a,b,c,d),end=>cap(quad,paint,end))
}

// Raised stone surround of a segmental light or carriage entrance.
// The spring height refers to the clear opening, below the key.
export function keyedSurround(f,{x=0,base,width,spring,rise=.18,thickness=.155,colour=trim}){
  const t=thickness,r=(width+t)/2
  hoodMould(f,{x,spring,radius:r,rise:rise+t/2,drop:spring-base,thickness:t,colour})
  f.box(x,spring+rise+t*.86,.113,t*2.1,t*2.37,.239,colour)
  f.box(x,spring+rise+t*2,.12,t*2.48,.067,.27,colour)
}
