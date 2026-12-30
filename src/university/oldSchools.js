import {schoolsOrigin,schoolsAngle} from '../survey/radcliffeSurvey.js'
import {librarySteps} from './libraryPlan.js'
import {fiveOrders} from './fiveOrders.js'
import {placed} from '../core/placement.js'
import {divinitySchool} from './divinitySchool.js'
import {schoolParapet} from './oldSchoolsWindows.js'
import {curve} from './schoolsFabric.js'
import {face as plane,sides} from '../architecture/range.js'
import {masonry} from '../architecture/materials.js'
import {site} from '../core/site.js'
import {passage} from './oldSchoolsGates.js'
import {schoolsRanges} from './oldSchoolsRanges.js'
import {oldSchoolsCorners} from './oldSchoolsCorners.js'

// South-west corner of Schools Quadrangle. NLS 25-inch plan, EA 1 m
// DSM minus DTM and the 2013 Old Bodleian Conservation Plan §§3.3.1–2.
// The openings are set out from the end walls, not the centre of the quad.
const stone='#bea988',light='#dac8a3',pale='#e3d4af',shadow='#857455'
const honey='#c7af84',glass='#303c40',iron='#342f27',right=Math.PI/2
export function oldSchools(){
  librarySteps.length=0
  const s=site(0,0,...schoolsOrigin,-schoolsAngle)
  function face(x,z,a){
    const c=Math.cos(a),t=Math.sin(a)
    const X=(u,f)=>x+c*u+t*f,Z=(u,f)=>z-t*u+c*f
    const box=(u,y,f,w,h,d,col)=>s.box(X(u,f),y,Z(u,f),w,h,d,col,a)
    const line=(u,y,v,Y,f,w,col)=>s.beam(X(u,f),y,Z(u,f),X(v,f),Y,Z(v,f),w,col)
    function band(l,r,y,h,d,col){box((l+r)/2,y,0,r-l,h,d,col)}
    function parapet(l,r,pins,y=16.3){
      schoolParapet(local,l,r,pins,y-.62)
    }
    const local=plane(s,x,z,a)
    function pane(u,y,w,h,n=4,bars=2,f=0){
      box(u,y,f+.027,w+.43,h+.42,.159,shadow)
      box(u,y,f+.074,w+.316,h+.297,.18,light)
      box(u,y,f+.148,w+.11,h+.1,.055,shadow)
      box(u,y,f+.179,w,h,.04,glass)
      for(let i=1;i<n;i++)box(u+w*(i/n-.5),y,f+.221,.092,h,.136,light)
      for(let i=1;i<=bars;i++)box(u,y+h*(i/(bars+1)-.5),f+.22,w,.11,.13,light)
      for(let i=0;i<n;i++){
        const v=u+w*((i+.5)/n-.5),top=y+h/2
        curve(local,v,top-.29,f+.23,w/(2*n),.287,.068,light,.13,6)
        for(const k of sides)line(v+k*w/(2*n),top-.11,v+k*.08,top-.217,f+.225,.044,pale)
      }
      if(n>=4)for(let i=1;i<=2*bars+1;i+=2)box(u,y+h*(i/(2*bars+2)-.5),f+.207,w,.025,.026,iron)
      box(u,y-h/2-.135,f+.12,w+.48,.15,.36,pale)
      box(u,y+h/2+.21,f+.155,w+.58,.12,.32,pale)
      for(const k of [-1,1])box(u+k*(w/2+.235),y+h/2+.045,f+.17,.106,.36,.22,light)
    }
    function arch(u,r){
      for(let i=0;i<18;i++){
        const p=i*Math.PI/18,q=(i+1)*Math.PI/18
        for(const [v,f,w,col] of [[r+.12,.12,.32,light],[r+.34,.25,.094,pale]]){
          line(u+v*Math.cos(p),2.15+v*Math.sin(p),u+v*Math.cos(q),2.15+v*Math.sin(q),f,w,col)
        }
      }
      for(const k of [-1,1]){
        box(u+k*(r+.14),1.02,.075,.32,2.3,.28,light)
        box(u+k*(r+.17),2.13,.16,.47,.17,.34,pale)
        box(u+k*(r+.34),1.03,.25,.095,2.2,.12,pale)
      }
    }
    function front(l,r,bays,pins,gate){
      for(const y of [5.14,10.48])band(l,r,y,.19,.48,light)
      for(const [p,q] of gate===undefined?[[l,r]]:[[l,gate-1.22],[gate+1.22,r]]){
        band(p,q,.21,.78,.36,shadow)
        band(p,q,.64,.18,.49,light)
      }
      parapet(l,r,pins)
      for(const u of bays){
        pane(u,2.79,2.17,2.46,4,1)
        pane(u,7.89,2.17,3.12)
        pane(u,13.18,2.17,3.27)
      }
      if(gate!==undefined){
        arch(gate,1.22)
        for(const k of sides){
          local.ball(gate+k*1.19,3.42,.213,.279,.262,.126,shadow)
          for(let i=0;i<5;i++)local.ball(gate+k*1.19+.17*Math.sin(i*1.257),3.42+.167*Math.cos(i*1.257),.323,.082,.094,.073,pale)
        }
        box(gate,3.98,.128,3.48,.211,.52,light)
        local.ball(gate,4.47,.16,.48,.479,.213,shadow)
        local.ball(gate,4.47,.29,.338,.381,.211,honey)
      }
    }
    return {box,pane,front,parapet,arch}
  }
  schoolsRanges(s,oldSchoolsCorners(s))
  for(const z of [-5,-45.5])passage(s,18.65,z,2.44,10)
  // Clark, A Bodleian Guide for Visitors (1906), p.5. Commemoration
  // is one of the two occasions on which the Great Gate stood open.
  // The cheeks and stone vault belong to the gate hall. Both orders
  // and the labels of both mouths are carried by fiveOrders.
  passage(s,39.75,-25.25,3.9,9.5,true)
  masonry(s,39.75,15.2,-25.25,9.5,21.68,9.3,stone,0,'ashlar')
  fiveOrders(s,face(44.5,-25.25,right),face(35,-25.25,-right),face)
  divinitySchool(placed(s,0,0,0,.46-s.height),face)
}
