import {threshold} from './cameraExteriorStair.js'

// Gibbs, Bibliotheca Radcliviana (1747), III, X, XV. The two turns are
// interrupted at the north window by the 1863 entrance. Guide for Visitors
// (1906), pp.78–80, counts the three remaining half flights, in order.
// Levels fit X to the existing shell. The store floor and the short flight
// below the inserted platform are estimated from the section.
export const store=.32,entrance=threshold,reading=7.62,stepRadius=7.4,aisle=reading+.152,gallery=11.3
const pi=Math.PI
export const well=-10.4,rx=3.17,rz=2.7
export const storeSill=-7.08
export const consoleShelf=[-1.74,-8.195,.414,.266,-.51]
export const south=10.65,cut=1.31
export const stairs=[],spiral=[]
function flight(list,from,to,low,high,count){
  for(let i=0;i<count;i++){
    const a=from+(to-from)*i/count,b=from+(to-from)*(i+1)/count
    list.push({a,b,y:low+(high-low)*(i+1)/count,rise:(high-low)/count})
  }
}
const half=.37,rise=(reading-entrance)/37
for(const [i,n,base,end] of [[-1,12,store,entrance],[0,13,entrance,entrance+13*rise],
  [1,12,entrance+13*rise,entrance+25*rise],[2,12,entrance+25*rise,reading]]){
  stairs.push({a:i*pi-half,b:i*pi+half,y:base,rise:0})
  flight(stairs,i*pi+half,(i+1)*pi-half,base,end,n)
}
stairs.push({a:3*pi-half,b:3*pi+half,y:reading,rise:0})
export function oval(t,y,inside=false){
  const r=inside?.535:1
  return [-rx*r*Math.sin(t),y,well-rz*r*Math.cos(t)]
}
// The guide places the readers' gallery stair behind the Superintendent.
// Its exact diameter, hand and going are inferred.
export const mouth=.52
flight(spiral,mouth,2*pi-mouth,aisle,gallery,21)
spiral.push({a:2*pi-mouth,b:2*pi+mouth,y:gallery,rise:0})
export function winding(t,y,inside=false){
  const r=inside?.145:cut
  return [r*Math.cos(t),y,south+r*Math.sin(t)]
}
