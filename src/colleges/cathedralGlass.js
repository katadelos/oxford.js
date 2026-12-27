import {costs} from '../core/inspection.js'
import {face,sides} from '../architecture/range.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {circle,light,buff,dark,pane,plate} from './houseStone.js'

// Scott's east wheel. Dearmer (1899) p.42 and Street View 12c1FD0_Dh7VUTu-EYTkFQ,
// June 2015. One trefoiled sector traced on the vertical axis. The little
// diamonds in the outer roll and the bosses over the shafts are blind.
const sector=[[-.054,.45],[-.068,.54],[-.112,.56],[-.35,1.34],[-.318,1.42],
  [-.409,1.462],[-.402,1.563],[-.362,1.627],[-.282,1.65],[-.195,1.613],
  [-.202,1.71],[-.16,1.795],[-.089,1.846]]
export function wheel(f,id){
  if(costs)f=costs.part(f,id)
  const y=8.87,r=2.53,quad=mouldings(face(f,0,0))
  const {plane,bevel}=stoneTrace(quad)
  const ring=(radius,n=80)=>circle(0,y,radius,n)
  const rim=ring(r)
  for(const k of sides)for(const j of sides){
    const i=k>0?(j>0?0:60):(j>0?20:40)
    plane(buff,0,[[k*r,y+j*r],...rim.concat([rim[0]]).slice(i,i+21)])
  }
  const p=(angle,u,v)=>[u*Math.cos(angle)+v*Math.sin(angle),y+v*Math.cos(angle)-u*Math.sin(angle)]
  const holes=[ring(.337,32)]
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const cut=[...sector,[0,1.859],...sector.map(([x,v])=>[-x,v]).reverse(),[0,.456]]
    holes.push(cut.map(([u,v])=>p(a,u,v)))
  }
  plane(buff,-.165,ring(2.08),holes)
  for(const hole of holes){
    const back=insetContour(hole,.026)
    bevel(light,hole,-.165,back,-.21)
    bevel(dark,back,-.21,back,-.355)
  }
  bevel(light,ring(.35,32),-.164,ring(.39,32),-.065)
  bevel(buff,ring(.39,32),-.065,ring(.445,32),-.166)
  bevel(buff,rim,0,ring(2.48),.12)
  bevel(light,ring(2.48),.12,ring(2.41),.148)
  bevel(dark,ring(2.41),.148,ring(2.39),.071)
  bevel(buff,ring(2.39),.071,ring(2.18),.071)
  const teeth=Array.from({length:120},(_,i)=>p(Math.PI/2-i*Math.PI/60,0,i%2?2.02:2.12))
  bevel(light,ring(2.18,120),.071,teeth,.105)
  bevel(dark,teeth,.105,ring(2.08,120),-.165)
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30
    for(const k of sides){
      const points=[[-.105*k,2.195],[-.05*k,2.195],[.105*k,2.375],[.05*k,2.375]]
      quad(light,...points.map(([u,v])=>[...p(a,u,v),.09]))
    }
  }
  for(let i=0;i<10;i++){
    const a=(i+.5)*Math.PI/5
    for(const [v,w,h] of [[.523,.122,.058],[1.405,.094,.046],[1.564,.157,.068]]){
      const rect=(w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,b])=>p(a,x,b+v))
      bevel(buff,rect(w,h),-.165,rect(w*.91,h*.8),-.078)
      plane(light,-.078,rect(w*.91,h*.8))
    }
  }
  pane(f,id,0,y,2*r,2*r,r,10,.354,1,'wheel')
}

// Latin Chapel, Dearmer p.103. Three cusped lights. A fork above each
// trefoil rises between the outer vesicas and the central diamond.
export function latinLight(f,id,x){
  if(costs)f=costs.part(f,id)
  const b=1.2,w=2.97,h=7.07,t=b+h,s=t-2.38
  const holes=[]
  for(const u of [-.87,0,.87]){
    const side=k=>[[.394,-.18],[.37,-.04],[.29,.035],[.176,.032],[.197,.11],[.147,.238]]
      .map(([a,v])=>[u+k*a,s+v])
    holes.push([[u-.394,b+.18],...side(-1),[u,s+.36],...side(1).reverse(),[u+.394,b+.18]])
    holes.push([[u,s+.48],[u-.31,s+.245],[u-.244,s+.45],[u-.094,s+.601],
      [u-.082,s+.84],[u,s+1.002],[u+.082,s+.84],[u+.094,s+.601],[u+.244,s+.45],[u+.31,s+.245]])
  }
  for(const k of sides)holes.push([[.444,.27],[.377,.72],[.178,1.15],[.43,1.622],
    [.694,1.269],[.555,.884]].map(([u,v])=>[u*k,s+v]))
  holes.push([[0,s+1.271],[-.329,s+1.732],[0,s+2.091],[.329,s+1.732]])
  plate(f,id,x,b,w,h,2.38,3,holes,'latin')
}

// East gables in the same panorama. The Latin Chapel has paired
// six-lobed wheels below an oculus. The Lady Chapel has branching
// stems with smaller open leaves between them.
export function chapelEast(f,id,latin){
  if(costs)f=costs.part(f,id)
  const w=latin?3.72:3.06,h=latin?7.56:6.48,rise=latin?3.08:2.16
  const b=1.18,s=b+h-rise,a=(w-.31)/8,holes=[]
  for(const i of [-3,-1,1,3]){
    const x=i*a,r=a-.047
    holes.push([[x-r,b+.18],[x-r,s-.18],[x-.91*r,s+.04],[x-.62*r,s+.24],
      [x,s+.47],[x+.62*r,s+.24],[x+.91*r,s+.04],[x+r,s-.18],[x+r,b+.18]])
  }
  if(latin){
    for(const k of sides){
      holes.push(Array.from({length:48},(_,i)=>{
        const t=i*Math.PI/24,r=.442+.119*Math.cos(6*t)
        return [k*.747+r*Math.cos(t),s+1.034+r*Math.sin(t)]
      }))
      holes.push([[.234,1.463],[.38,1.76],[.57,1.83],[.48,1.59]].map(([x,y])=>[k*x,s+y]))
    }
    holes.push(circle(0,s+2.079,.43,32,.498),circle(0,s+1.306,.106,12,.142))
  }else{
    for(const k of sides){
      for(const path of [
        [[.686,.34],[.432,.654],[.437,.845],[.561,1.003],[.687,.927],[.818,1.019],[.943,.81],[.903,.623]],
        [[.067,.293],[.121,.494],[.294,.679],[.256,.509],[.129,.295]],
        [[.071,.782],[.234,.88],[.414,1.185],[.22,1.12]],
        [[.042,1.23],[.164,1.402],[.393,1.45],[.251,1.591],[.083,1.546]]
      ])holes.push(path.map(([x,y])=>[k*x,s+y]))
    }
    holes.push([[0,s+1.62],[-.127,s+1.724],[0,s+1.85],[.127,s+1.724]])
  }
  plate(f,id,0,b,w,h,rise,4,holes,latin?'frideswide':'lady')
}

// Taunt POX0116465 and POX0116511 (1907). The main branches spring
// from the mullions. Subdivision of the upper panels is interpretive.
export function northLight(f,id){
  if(costs)f=costs.part(f,id)
  const holes=[],s=8.94
  for(let j=-2;j<=2;j++){
    const x=j*.952,y=s+(2-Math.abs(j))*.263
    const half=k=>[[.42,-.47],[.398,-.316],[.3,-.226],[.19,-.249],[.19,-.128],[.154,-.061]]
      .map(([a,b])=>[x+k*a,y+b])
    holes.push([[x-.42,2.21],...half(-1),[x,y],...half(1).reverse(),[x+.42,2.21]])
  }
  for(const k of sides){
    for(const path of [
      [[2.023,9.147],[2.245,8.981],[2.26,9.421],[2.054,9.919],[1.783,9.474]],
      [[1.391,8.906],[1.128,9.376],[1.224,9.784],[1.544,10.362],[1.807,10.06],[1.641,9.58]],
      [[.49,9.193],[.164,9.734],[.246,10.054],[.712,10.844],[.91,10.483],[.944,9.916]],
      [[1.027,10.328],[.856,11.01],[1.06,11.381],[1.398,10.849]],
      [[.092,10.193],[.071,10.983],[.377,11.503],[.6,11.066]]
    ])holes.push(path.map(([x,y])=>[x*k,y]))
  }
  holes.push([[0,11.184],[-.334,11.779],[0,12.519],[.334,11.779]])
  plate(f,id,0,2,5.18,10.89,3.95,5,holes,'north')
}
