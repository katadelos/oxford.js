// The foot, stair well and direction come from Hall's 67/C/6/2. The
// upper flight is steeper to finish within the tall part of the house.
import {placed} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {housedStair} from '../../architecture/circulation/housedStair.js'
import {second,stair,attic,clearances} from '../../survey/chequers.js'

const oak=material('wood','#593622'),deal=material('wood','#956442'),rub=material('wood','#ab7952')
const brass=material('brass','#ab874d'),dark=material('wood','#3b261c')
function newel(f,x,y,z){
  const p=placed(f,x,z,0,y)
  p.box(0,.437,0,.094,1.142,.094,oak)
  for(const h of [.156,.19,.844,.953,1.012])p.box(0,h,0,.112,.025,.112,deal)
  revolve(p,reliefColour(oak),[[1.024,.046],[1.046,.039],[1.061,.026],[1.09,.047],
    [1.114,.051],[1.144,.041],[1.163,.017],[1.166,.003]],{caps:true,tolerance:.00022,creases:[1,2]})
}
export function stairs(f){
  for(const {height,point,tread} of clearances)
    if(height<1.95)throw Error('Chequers stair overhead obstruction at tread '+tread+', '+point.join(', '))
  for(const flight of [stair,attic])
    housedStair(f,flight,{board:deal,string:oak,metal:brass,lip:rub,grip:dark})
  const {foot,top,front}=attic,z=front+.031
  for(const x of [foot,top])newel(f,x,second,z)
  for(const [h,w,d,c] of [[.038,.088,.073,oak],[.902,.079,.063,oak],[.937,.093,.024,deal],[.956,.077,.021,rub]])
    f.box((foot+top)/2,second+h,z,foot-top,d,w,c)
  for(let i=1;i<22;i++){
    const p=placed(f,top+i*(foot-top)/22,z,0,second)
    for(const h of [.167,.789])p.box(0,h,0,.037,.185,.037,oak)
    revolve(p,reliefColour(oak),[[.259,.018],[.279,.024],[.301,.019],[.345,.011],[.406,.02],
      [.457,.024],[.497,.017],[.519,.026],[.536,.026],[.539,.015],[.656,.012],
      [.677,.023],[.697,.018]],{caps:true,tolerance:.00018,creases:[1,2,7,8,9]})
  }
}
