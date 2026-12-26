import {retain} from '../../core/placement.js'
import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,trim,oak} from '../../architecture/range.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {ashlar,honey,wash,rubble,stoneRoof} from './burfordStone.js'

export const lime=material('ashlar',ashlar),gold=material('weatheredAshlar',honey)
export const render=material('render',wash),walling=material('rubble',rubble)
export const clay=material('brick','#985943'),putty='#e1d8bd',lead='#575854'

export function plot(f,id,depth,eaves,rise,wall,source,inferred,cover=stoneRoof){
  return {id:'burford/civic/'+id,period:1913,width:f.w,depth,eaves,wall,
    source:'OS 25-inch SP2512, EA DSM/DTM 1m. '+source,inferred,roof:{rise,cover}}
}

export function light(f,id,x,y,width,height,kind='sash',lights=3,rows=4,options={}){
  f.opening({id,x,y,width,height,kind,lights,rows,...options})
}

export function entry(f,id,x,width,paint=oak,height=2.08,options={}){
  const sill=options.sill??gradedSill(f,x,width,.085,.29)
  f.door({id,x,width,sill,height,paint,...options})
  const foot=Math.min(...[-.5,0,.5].map(k=>groundLevel(f,x+k*width,.29)))-.17
  f.box(x,(sill+foot)/2,.144,width+.19,sill-foot,.452,trim)
  return sill
}

// Bed, cyma and oversailing drip. Return at the exposed ends.
export function cornice(f,x,y,z,width,c=trim,scale=1){
  const a=x-width/2,b=x+width/2
  sweep(f,new Color(c),[[a,y,z-.084],[a,y,z],[b,y,z],[b,y,z-.084]],
    [[0,-.17],[.069,-.17],[.069,-.121],[.1,-.12],[.105,-.089],[.13,-.062],
      [.178,-.048],[.178,-.02],[.23,-.02],[.23,.048],[0,.074]].map(p=>p.map(u=>u*scale)),
    {caps:true,closed:true,range:380})
}

export function stoneChimney(f,x,y,z,w,d,wall=gold){
  f.box(x,y-.92,z,w,2.94,d,wall)
  for(const [offset,out] of [[.12,.072],[.37,.18],[.49,.092]])f.box(x,y+offset,z,w+out,.124,d+out,lime)
  f.box(x,y+.56,z,w-.16,.036,d-.16,'#474038')
}

// Continuous low cap over all the lights and both canted returns.
export function timberOriel(f,id,x,y,width,height,projection,joinery,brackets){
  const cap=y+height/2+.125
  f.bay({id,x,y,width,frontWidth:width-.524,projection,joinery,lights:4,returnLights:1,rows:6,
    height,brackets,surround:'#78664d',trim:'#897656',base:y-height/2-.118,top:cap,
    roof:{colour:stoneRoof,y:cap+.027,out:.077,ridge:[[-width/2+.181,cap+.294,0],[width/2-.181,cap+.294,0]]}})
  const fillets=retain(f,id)
  const span=width-.684
  for(const k of [-1,1])fillets.box(x+k*span/4,y,projection-.017,.049,height,.068,'#745e43')
}

export function shutter(f,x,y,z,width,height,colour=oak){
  const step=width/Math.ceil(width/.166),a=face(f,x,z)
  a.box(0,y,-.055,width,height,.109,colour)
  for(let u=-width/2+step;u<width/2-.01;u+=step)a.box(u,y,.002,.012,height,.013,'#43372b')
  for(const k of [-1,1])a.box(0,y+k*height*.277,.025,width,.081,.061,colour)
}
