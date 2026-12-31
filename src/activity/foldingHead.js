import {row} from './coachMetal.js'
import {black,iron,gold,trim,sides} from './coachGear.js'
import {leather} from './coachTrim.js'

// The Carriage Foundation, canoe-landau-maidstone. The lift lies
// between the head cloth and leather. Victoria NT 272903 has exposed
// joints instead. Stowed bow spacing and the retaining straps inferred.
export function foldingHead(s,sign,pivot,end,lining=leather){
  const landau=lining!==leather
  const hoop=(i,t,d)=>{
    const reach=Math.min(1,t/.53),a=Math.max(0,(t-.53)/.47)*Math.PI/2
    const corner=Math.sin(a),across=Math.cos(a)
    const fold=.5-.5*Math.cos(i*Math.PI*2)
    const x=pivot+(end-pivot)*reach+sign*(.085*corner-(.012*i+.047*fold)*reach*corner)
    const z=d*(.626-.005*i*reach+.014*Math.sin(reach*Math.PI)-.043*fold*reach)*across
    const y=1.496+reach*(.051+i*.054-.022*fold+.008*Math.sin(i*Math.PI*2))
      +.032*corner+.018*(1-across)
    return [x,y,z,1-.66*fold]
  }
  // The same skin turns from side to crown above each squab. Close
  // the rolled top around the tucked-away window frame. The lining
  // hangs a little lower between the two rounded quarters.
  const path=i=>row(56,t=>hoop(i,1-Math.abs(2*t-1),t<=.5?1:-1))
  const folds=row(40,t=>path(t*4))
  const inside=folds.map(r=>r.map(([x,y,z,k])=>{
    const reach=Math.min(1,Math.abs(x-pivot)*2)
    return [x-sign*.017*reach,y-.019*reach,z*.979,k*.86]
  }))
  const sheet=(colour,rings)=>s.sheet(colour,sign<0?rings.slice().reverse():rings)
  sheet(black,folds)
  sheet(lining,inside.slice().reverse())
  sheet(black,[inside[0],folds[0]])
  const cap=folds.at(-1)
  const lip=cap.map(([x,y,z])=>[x-sign*.029,y+.008,z*.967])
  const fall=cap.map(([x,y,z],j)=>{
    const drop=.039+.016*Math.cos(j*Math.PI/7)
    const w=Math.min(1,Math.abs(x-pivot)*3)
    return [x-sign*.036*w,y-drop*w,z*(1-.045*w),.87]
  })
  sheet(black,[cap,lip,fall])
  sheet(lining,[fall,inside.at(-1)])
  s.pipe(fall,.006,'#664432',6,82)
  for(let i=0;i<=4;i++){
    const seam=path(i)
    s.pipe(seam,i===4?.013:.008,i===4?leather:black,8,84)
    s.pipe(seam.map(([x,y,z])=>[x+sign*.004,y-.007,z*1.006]),.0025,'#664432',5,76)
  }
  // The cloth doubled around each bow produces a deep shadow between
  // the rolls. Lay the strap over the crests, keeping it clear of that
  // shadow, then turn it back through a pierced buckle on the outside.
  for(const d of sides){
    const hinge=[pivot,1.49,d*.648]
    if(!landau){
      const elbow=[pivot+sign*.334,1.596,d*.658]
      const [x,y]=hoop(4,.443,d)
      for(const [a,b] of [[hinge,elbow],[elbow,[x,y,d*.645]]]){
        s.bar(a,b,.015,iron,10)
        s.bar(a.map((v,i)=>i===2?v+d*.013:v),b.map((v,i)=>i===2?v+d*.013:v),.003,trim,6)
      }
      s.turn(elbow,[0,0,d],gold,[[-.014,.026],[.015,.026],[.019,.021],[.023,0]],14)
    }
    s.box(pivot,1.448,d*.655,.058,.121,.015,iron)
    s.turn([pivot,1.489,d*.628],[0,0,d],iron,
      [[0,.039],[.04,.047],[.052,.046],[.053,.028],[.065,.023]],20)
    s.turn(hinge,[0,0,d],gold,[[.03,.033],[.036,.034],[.041,.026],[.048,.019],[.051,0]],18)
    s.ring(hinge.map((v,i)=>i===2?v+d*.033:v),[0,0,d],.042,.004,trim,20,6)
    const x=pivot+sign*.247
    const t=.53*.247/Math.abs(end-pivot)
    const h=hoop(4,t,d)[1]+.027
    const centre=[[1.429,.662],[1.47,.678],[h-.031,.665],[h-.008,.649],
      [h,.627],[h-.004,.597],[h-.023,.568],[1.479,.577],[1.428,.604]]
    const strap=centre.map(([y,z])=>[[-.021,0],[-.018,.004],[.018,.004],[.021,0],[.018,-.004],[-.018,-.004]]
      .map(([a,b])=>[x+a,y+b*(z<.655?1:0),d*(z+b)]))
    s.sheet('#3a2920',d>0?strap:strap.reverse(),true)
    for(const k of sides)s.pipe(centre.map(([y,z])=>[x+k*.016,y+.002,d*(z+.004)]),.0016,'#bd874e',5,22)
    const buckle=[[-.028,1.467],[.028,1.467],[.028,1.519],[-.028,1.519]]
    s.pipe(buckle.map(([a,b])=>[x+a,b,d*.684]),.004,gold,7,24,true)
    s.bar([x,1.466,d*.686],[x,1.522,d*.69],.003,gold)
    for(const y of [1.441,1.456])s.ball(x,y,d*.673,.003,.003,.004,iron)
  }
}
