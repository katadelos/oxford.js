import {placed,retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {canalWharfLevel} from './canalWharfLevels.js'
import {sides,groundLevel} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {basin,berth,canalLevel} from '../../water/valley.js'
import {narrowboat,moor,alongside,unloadingBoat} from '../../water/narrowboat.js'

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

// OXWOCPBA figs 21–23, c.1900. Individual tipped heaps, low and
// spreading on the clear side of the quay, banked up against short
// stops beyond. Infer the scoops taken out by the cartmen and the
// larger lumps rolled to the toe. Keep the track clear between heaps.
const coal=['#26252a','#35353a','#3c3839','#4b494a','#2b2b2f','#545357']
  .map(c=>reliefColour(c,'rubble'))
function heap(a,b,w,d,h,angle,stop=false){
  const f=site(0,0,a,b,angle),draw=mouldings(f,640)
  let seed=Math.floor((a+200)*1087+b*5003)
  const chip=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const shade=()=>coal[Math.floor(5*chip())]
  function floor(x,z){
    const ground=groundLevel(f,x,z)+f.height
    return (canalWharfLevel(...f.survey(x,z),ground)??ground)-f.height
  }
  // A broken cleat. Bury its heel, leave one light-catching split on
  // top and a steep, chipped face looking out from under that split.
  function lump(x,y,z,r){
    const yaw=chip()*Math.PI,c=r*Math.cos(yaw),s=r*Math.sin(yaw)
    const height=r*(.46+.63*chip()),width=.52+.4*chip()
    const point=(u,v,w)=>[x+u*c-w*s*width,y+v*height,z+u*s+w*c*width]
    const p=point(-1,-.72,-.84),q=point(.82,-.92,-1),l=point(1,-.69,.66),m=point(-.63,-.94,1)
    const u=point(-.86,.58,-.52),v=point(.36,1,-.69),j=point(.93,.39,.54),k=point(-.49,.67,.81)
    const colour=shade()
    draw(colour,p,q,v,u)
    draw(coal[4],q,l,j,v)
    draw(colour,l,m,k,j)
    draw(coal[0],m,p,u,k)
    draw(chip()>.68?coal[5]:shade(),u,k,v)
    draw(colour,v,k,j)
  }
  const count=2*Math.ceil(2.5*w+3*d),rows=Math.ceil(3*d)
  const scoop=chip()*2-1,offset=chip()*.16-.08,phase=chip()*5
  const ridge=Array.from({length:count/2+1},(_,i)=>{
    const u=Math.cos(i*2*Math.PI/count)
    return [d*offset+u*(w-d)*.42,h*(.87+.087*Math.sin(6*u+phase)+chip()*.076)*(1-.21*u**4),-d*(stop?.172:offset)]
  })
  const rays=Array.from({length:count},(_,i)=>{
    const t=i*2*Math.PI/count,u=Math.cos(t),v=Math.sin(t)
    const scale=.91+.089*chip()
    const x=u*(w-d+d*scale)*.5
    const z=Math.max(stop?-.406*d:-d,v*scale*d*.5)
    const cut=Math.max(0,1-4*Math.abs(u-scoop))*Math.max(0,v)
    const [X,Y,Z]=ridge[Math.min(i,count-i)]
    const y=floor(x,z)
    if(!stop||z>-.33*d){
      // Bands of screenings taper out to individual pieces in the
      // cartway. Seat each one on the actual apron or inclined yard.
      for(let k=0;k<3;k++){
        const r=chip()**2*.68,U=x+u*r,V=z+v*r
        lump(U,floor(U,V),V,(.05+.103*chip())*(1-r))
      }
    }
    return {x,y,z,X,Y,Z,cut}
  })
  let previous=rays.map(({x,y,z})=>[x,y-.28,z])
  for(let row=0;row<=rows;row++){
    const ring=rays.map(({x,y,z,X,Y,Z,cut})=>{
      if(row===rows)return [X,Y,Z]
      const t=row?(row+.68*(chip()-.5))/rows:0
      const slope=t*(1-.45*cut*(1-t))
      return [x+(X-x)*t,y+(Y-y)*slope+(chip()-.37)*(row?.15:.09),z+(Z-z)*t]
    })
    for(let i=0;i<count;i++){
      const j=(i+1)%count,p=previous[i],q=previous[j],u=ring[i],v=ring[j]
      draw(shade(),p,u,q)
      draw(shade(),q,u,v)
      if(!row||chip()>.37)continue
      const radius=.074+.077*chip()
      lump((p[0]+q[0]+u[0])/3,(p[1]+q[1]+u[1])/3,(p[2]+q[2]+u[2])/3,radius)
    }
    previous=ring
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

function carrier(s,[a,b,yaw],colour,bank,loaded){
  const ref=s.level(a,b)
  const f=placed(ref,a,b,yaw,canalLevel-ref.height)
  narrowboat(f,colour,loaded,!loaded)
  moor(f,bank)
}

export function trade(s){
  // 1901: a single carrier against the north coping,
  // well short of the basin head. A second timber boat under the
  // Merchandise Wharf hoist is an interpretation of the unloading.
  carrier(s,alongside(basin[7],basin[8],19.94,-3.47),'#874337',-1.67,true)
  carrier(s,unloadingBoat(berth),'#24554e',-1.72,false)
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
