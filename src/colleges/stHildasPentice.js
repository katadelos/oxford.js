import {material,reliefColour} from '../architecture/materials.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'

const lead=material('lead','#767571'),fascia=material('paint','#54483c')
const slate=reliefColour('#59595c','cutSlate'),edge=reliefColour('#353539','cutSlate')

// College history fig 6 shows a chequer of diagonal tails on the broad
// lower hood. Lay the points on alternate centres, trimming each course
// to the hip and to the brick abutment. Type and gauge of slate inferred.
function pitch(f,i,foot,head){
  const draw=mouldings(f,380)
  // The ends of the two sloping cheeks run into the wall, so cut off
  // the exposed tips in the plane of the pitch before turning to 3D.
  const [x,y,z]=foot[i],[u,,v]=foot[i+1]
  const span=Math.hypot(u-x,v-z),c=(u-x)/span,s=(v-z)/span
  const station=([a,,b])=>(a-x)*c+(b-z)*s
  const left=station(head[i]),right=station(head[i+1])
  const rise=head[i][1]-y,run=(head[i][0]-x)*s-(head[i][2]-z)*c
  const point=(d,t,h)=>[x+d*c+t*run*s,y+t*rise+h,z+d*s-t*run*c]
  const rows=Math.round(Math.hypot(rise,run)/.128),gauge=.213
  // Clip a point against the two sloping sides and the eaves line.
  function clip(loop,inside){
    const result=[]
    for(let j=0;j<loop.length;j++){
      const p=loop.at(j-1),q=loop[j],a=inside(...p),b=inside(...q)
      if((a<0)!==(b<0)){
        const t=a/(a-b)
        result.push(p.map((v,k)=>v+(q[k]-v)*t))
      }
      if(b>=0)result.push(q)
    }
    return result
  }
  for(let row=0;row<rows;row++){
    const a=row/rows,b=(row+1)/rows,g=gauge/2-.0015
    for(let j=-1;j<=Math.ceil(span/gauge);j++){
      const d=(j+row%2/2)*gauge
      let tile=[[d-g,a+.32/rows],[d,a-.37/rows],[d+g,a+.32/rows],[d+g,b],[d-g,b]]
      tile=clip(tile,(d,t)=>d-left*t)
      tile=clip(tile,(d,t)=>span+(right-span)*t-d)
      tile=clip(tile,(_,t)=>t)
      if(tile.length<3)continue
      const top=tile.map(([d,t])=>point(d,t,.012+.009*(row+1-t*rows)))
      const bed=tile.map(([d,t])=>point(d,t,.005))
      for(let k=2;k<tile.length;k++)draw(slate,top[0],top[k-1],top[k])
      for(let k=0;k<tile.length;k++)draw(edge,top.at(k-1),top[k],bed[k],bed.at(k-1))
    }
  }
}

export function pentice(f,bay,band){
  const y=4.503,out=.511,rise=.559
  bay.weather({y,out,rise,thickness:.083,colour:'#444445',lining:'#514437'})
  const foot=bay.rail(y,out),head=bay.rail(y+rise)
  for(let i=0;i<3;i++)pitch(f,i,foot,head)
  for(const i of [1,2]){
    sweep(f,lead,[foot[i],head[i]],[[-.09,-.012],[-.024,.021],[-.015,.034],
      [-.015,.047],[-.01,.055],[0,.058],[.01,.055],[.015,.047],[.015,.034],[.024,.021],[.09,-.012]])
  }
  // Chase the apron in above the final row. Its edge is turned under,
  // clear of the changing pitch at both mitres.
  band(y+rise,lead,[[0,.098],[.013,.098],[.013,.034],[.094,-.071],
    [.094,-.085],[.099,-.085],[.099,-.068],[.02,.037],[.02,.106],[-.004,.106]])
  band(y,fascia,[[out-.102,-.123],[out-.055,-.123],[out-.045,-.114],
    [out-.045,-.106],[out-.038,-.106],[out-.032,-.098],[out-.032,-.09],
    [out-.011,-.09],[out-.011,-.086],[out+.004,-.086],[out+.004,-.04],[out-.102,-.04]])
  band(y,lead,[[out-.02,-.043],[out+.01,-.043],[out+.01,-.051],
    [out+.016,-.051],[out+.016,-.005],[out+.011,.002],[out-.01,.02],[out-.02,.02]])
  // The underside is boarded in parallel runs which intersect on the
  // same mitres as the slates. Recess the joints above the two arrises.
  for(let j=0;j<4;j++){
    const a=j*.105
    band(y,fascia,[[a,-.083],[a+.004,-.092],[a+.101,-.092],[a+.105,-.083],[a,-.073]])
  }
}
