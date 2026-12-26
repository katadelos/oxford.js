import * as T from 'three'
import {placed,retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {basin,berth,canalLevel} from '../../water/valley.js'
import {narrowboat,moor,boatman} from '../../water/narrowboat.js'

const oak='#614934',tar='#453c33',iron='#363638',rope='#978166'
const ash=material('weatheredAshlar','#ac9c81')

// The survey marks cranes at three changes of direction. Tackle,
// slewing pin and the ratchet winch on the two cheeks are inferred.
// Keep the tie back to the post head when the far winding gear drops.
function derrick(a,b,angle,reach){
  const frame=site(0,0,a,b,angle),f=retain(placed(frame,0,0,0,canalLevel+.51-frame.datum),'wharf-crane')
  f.cyl(0,-.12,0,.89,.94,.61,ash,12)
  f.cyl(0,.205,0,.54,.57,.12,iron,12)
  f.cyl(0,2.72,0,.175,.258,5,tar,10)
  f.cyl(0,5.27,0,.246,.246,.31,iron,10)
  f.obstacle(0,0,1.61,1.61)
  for(const k of sides){
    f.beam(.03,.77,k*.195,reach,4.55,k*.093,.187,oak)
    f.beam(0,5.32,k*.159,reach,4.55,k*.093,.061,iron)
    f.beam(-.82,.422,k*.42,0,2.01,k*.212,.129,iron)
    f.beam(-.93,.422,k*.42,.56,.422,k*.25,.134,iron)
    f.cyl(-.54,1.16,.534*k,.39,.39,.066,iron,14,0,Math.PI/2)
    f.cyl(-.54,1.16,.58*k,.304,.304,.063,'#726451',12,0,Math.PI/2)
    f.beam(-.54,1.16,.649*k,-.81,1.39,.649*k,.066,iron)
    f.beam(-.81,1.39,.64*k,-.81,1.39,.9*k,.071,oak)
  }
  f.cyl(-.54,1.16,0,.183,.183,1.32,tar,10,0,Math.PI/2)
  f.cyl(reach,4.57,0,.173,.173,.26,iron,12,0,Math.PI/2)
  f.beam(-.54,1.36,0,-.18,5.37,0,.035,rope)
  f.beam(-.18,5.37,0,reach,4.75,0,.035,rope)
  f.beam(reach+.15,4.58,0,reach+.15,2.65,0,.04,rope)
  f.cyl(reach+.15,2.63,0,.123,.123,.119,iron,9,0,Math.PI/2)
  for(const [x,y,X,Y] of [[.15,2.56,.15,2.35],[.15,2.35,.28,2.31],[.28,2.31,.34,2.44]])
    f.beam(reach+x,y,0,reach+X,Y,0,.053,iron)
}

// OXWOCPBA figs 21–23: individual low heaps, some against a short
// timber stop, a considerable apron and a through cart track. Use
// angular facets on the broken slopes, the big lumps along the toe.
const coal=['#29292b','#343437','#393639','#494447','#272628'].map(c=>new T.Color(c))
function heap(a,b,w,d,h,angle,stop=false){
  const f=site(0,0,a,b,angle),draw=mouldings(f,640)
  let seed=Math.floor((a+200)*1087+b*5003)
  const chip=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const shade=()=>coal[Math.floor(5*chip())]
  const count=Math.ceil(w*2.6+d*1.9)
  function ring(r,y,noise){
    return Array.from({length:count},(_,i)=>{
      const t=i*2*Math.PI/count
      const u=Math.cos(t),v=Math.sin(t),scale=r*(.92+chip()*.08)
      return [u*(w-d)*.5+u*scale*d*.5,y+(chip()-.5)*noise,v*scale*d*.5]
    })
  }
  const toe=ring(1,.09,.15),foot=toe.map(([x,,z])=>[x,-.78,z])
  function course(p,q){
    for(let i=0;i<count;i++){
      const j=(i+1)%count
      draw(shade(),p[i],p[j],q[i])
      draw(shade(),p[j],q[j],q[i])
    }
  }
  const belt=ring(.71,h*.57,.37),top=ring(.26,h,.26)
  course(foot,toe)
  course(toe,belt)
  course(belt,top)
  for(let i=0;i<count;i++){
    const j=(i+1)%count
    draw(shade(),top[i],top[j],[0,h+.07,0])
    if(i%3===0){
      const [x,y,z]=toe[i]
      f.box(x,y,z,.29,.244,.31,shade(),i,.52,.17)
    }
  }
  if(stop){
    for(let j=0;j<5;j++)f.box(0,.129+.269*j,-d*.42,w+.29,.253,.149,oak)
    for(const k of [-1,0,1])f.box(k*w*.48,.652,-d*.42-.14,.159,1.64,.176,tar)
  }
  f.obstacle(0,0,w,d)
}

function deals(a,b,w,rows,angle){
  const f=site(0,0,a,b,angle)
  for(let j=0;j<rows;j++){
    for(const k of [-1,0,1])f.box(k*w*.37,.244*j+.041,0,.176,.093,1.97,tar)
    for(let i=-3;i<=3;i++)
      f.box(.023*i,.244*j+.161,.262*i,w-.2*(j%3),.151,.245,i%2?'#a9744b':'#bc9165')
  }
  f.obstacle(0,0,w,1.97)
}

function carrier(s,[a,b],[A,B],u,v,colour,bank,loaded){
  const ref=s.level(a,b)
  const axis=placed(ref,a,b,Math.atan2(b-B,A-a),canalLevel-ref.height)
  const f=placed(axis,u,v,0,0)
  narrowboat(f,colour,loaded,!loaded)
  moor(f,bank)
  if(!loaded)boatman(f,true)
}

export function trade(s){
  // 1901: a single carrier against the north coping,
  // well short of the basin head. A second timber boat under the
  // Merchandise Wharf hoist is an interpretation of the unloading.
  carrier(s,basin[7],basin[8],19.94,-3.47,'#874337',-1.67,true)
  carrier(s,berth[2],berth[3],3.8,-1.69,'#24554e',-1.72,false)
  derrick(-129.57,169.58,2.48,4.21)
  derrick(-111.6,190.74,2.2,4.36)
  derrick(-125.65,196.43,-.84,4.01)
  for(const p of [
    [-64,215.59,6.1,3.63,1.22,.39],[-51,219.58,7.72,3.86,1.43,.27,true],
    [-40,222.19,6.4,3.24,1.11,.26],[-37,206.38,6.81,3.69,1.69,.15],
    [-25,216.56,9.4,4.83,1.46,.14,true],[-13.3,218.06,8.5,3.93,1.07,.23],
    [-1,222.5,6.96,3.41,1.32,.32,true],[8,222.7,5.74,3.48,1.19,.29],
    [14.4,233.7,8.61,4.12,1.36,.4],[26,250.3,7.79,3.52,1.16,.42],
    [-17.71,251.79,6.68,3.46,1.36,.44],[-4,258.93,6.85,2.82,.96,.34],
    [-83.3,226.85,6.02,2.12,.92,.29],[-72.51,230.52,8.25,2.66,1.36,.4,true],
    [-62.22,235.62,6.89,2.21,1.08,.39],[-44.84,242.92,4.66,2.2,.88,.414],
    [-28.57,250.14,7.06,2.36,1.15,.46]
  ])heap(...p)
  deals(35.7,249,10.4,7,.44)
  deals(37.8,253.4,8.64,4,.44)
  deals(18.85,266.47,8.8,5,.46)
  deals(-98.9,181.7,6.84,4,-.22)
  // Two legs and the long empty board in the near left of fig 21.
  const board=site(0,0,-62.7,211.6,.42)
  for(const k of sides){
    board.box(k*1.87,1.36,0,.158,3.19,.172,tar)
    board.obstacle(k*1.87,0,.16,.17)
    board.beam(k*1.87,2.16,0,k*1.39,2.63,0,.091,tar)
  }
  board.box(0,2.74,0,4.61,.52,.097,'#998468')
  for(const k of sides)board.box(0,2.74+k*.296,0,4.68,.093,.17,tar)
}
