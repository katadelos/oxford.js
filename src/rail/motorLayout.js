import {motorDimensions} from './dimensions.js'

// GWR diagrams Q (Gloucester), Q1 and R (Swindon). R: GWR photograph
// of 87 reproduced in Friends of the Valley, Tyseley Station p.4, and
// interior of 93 at Didcot, citytransport.info/Steam-MU.htm P1260298.
// 36 seats in the big saloon, 16 in the smoker. Shorter Q1 divisions
// after Tutton (GSIA 1993, pp.29–36) as tabulated by Locobase. Exact
// positions and differences of trim between these cars are inferred.
export function motorLayout(number){
  const {half,datum,pivot}=motorDimensions(number)
  const short=number==='82',gloucester=number==='76'
  const rear=datum-half+.96,front=datum+half-(short?5.62:5.58)
  const luggage=front-2.02,smoker=luggage-(short?2.59:3.52)
  const width=gloucester?1.05:short?1.24:1.53
  const entry=smoker-width/2,main=smoker-width
  const rows=[],benches=[]
  function transverse(a,b,n){
    const pitch=(b-a)/n
    for(let i=0;i<n;i++)for(const side of [-1,1]){
      const z=a+(i+.5)*pitch,dir=i<n/2?1:-1
      rows.push({x:side*.762,z,dir,fixed:i===0||i===n-1})
    }
  }
  function longitudinal(a,b,count){
    for(const side of [-1,1])benches.push({x:.953*side,a,b,count})
  }
  const dividing=main-(short?2.7:2.83)
  transverse(rear,dividing,short?4:6)
  longitudinal(dividing,main,6)
  if(short)longitudinal(smoker,luggage,6)
  else transverse(smoker,luggage,4)

  // Keep the moving bench backs free of other travellers. On fixed
  // rows they have the window place and the aisle seat remains free.
  const seats=[],occupied=[]
  for(const row of rows){
    const k=Math.sign(row.x)
    const place={x:k*.548,z:row.z,get forward(){return row.dir>0?Math.PI:0}}
    if(row.fixed){
      if(k===row.dir)occupied.push({x:k*.984,z:row.z,yaw:row.dir>0?0:Math.PI})
    }else place.turn=()=>{row.dir*=-1}
    seats.push(place)
  }
  // One place on the bench alongside the vestibule exchanges at stops.
  let exchange
  for(const {a,b,x,count} of benches)for(let i=0;i<count;i++){
    const z=a+(i+.5)*(b-a)/count,forward=-Math.sign(x)*Math.PI/2
    if(b===main&&i===count-1&&x>0)exchange={x,z}
    else seats.push({x,z,forward})
  }
  function nearest(x,z,heading){
    const hand=Math.sign(Math.sin(heading))||Math.sign(x)||1
    let best,range=.49
    for(const seat of seats){
      if(seat.x*hand<0)continue
      const dz=Math.abs(seat.z-z)
      if(dz<range){best=seat;range=dz}
    }
    return best
  }

  // Window, screen, ceiling vent, lamp and blind stations all refer to
  // these spaces. The motor room has solid plating either side of the
  // water filler. The trailing and power cabs each have their own door.
  const panels=[],lights=[]
  function span(a,b,n,type){
    const w=(b-a)/n
    for(let i=0;i<n;i++)panels.push({z:a+(i+.5)*w,w,type})
  }
  function lit(a,b,n){
    for(let i=0;i<n;i++)lights.push(a+(i+.5)*(b-a)/n)
  }
  span(datum-half,rear,1,'door')
  span(rear,dividing,short?3:5,'window')
  span(dividing,main,3,'window')
  span(smoker,luggage,short?3:4,'smoking')
  span(luggage,front,2,'luggage')
  span(front,front+.47,1,'blank')
  span(front+.47,front+1.14,1,'filler')
  span(front+1.14,datum+half-1,3,'louvre')
  span(datum+half-1,datum+half,1,'door')
  lit(rear,main,short?3:4)
  lights.push(entry)
  lit(smoker,luggage,2)
  lit(luggage,front,1)
  function free(x,z,open,lavs,side){
    const u=Math.abs(x)
    if(u>1.045)return open&&x*side>0&&u<=1.7&&Math.abs(z-entry)<width/2-.2
    if(z<rear+.19||z>front-.19)return false
    return u<=.178||Math.abs(z-entry)<width/2-.19||
      u<.47&&benches.some(b=>z>b.a+.23&&z<b.b-.23)||
      u<.44&&z>luggage+.22&&z<front-.22
  }
  return {number,half,datum,pivot,short,gloucester,rear,front,luggage,smoker,entry,width,
    main,dividing,rows,benches,panels,lights,free,nearest,occupied,exchange}
}
