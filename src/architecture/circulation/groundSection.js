// A flight is set out from the upper landing. Keep the station equations
// available to the walk code even when the masonry comes from compiled tiles.
// A varying half-width describes cheeks. A fan turns from -X towards +Z.
export function groundSection({x,z,run,count,halfWidth,fan,first=0,last=count}){
  if(!Number.isInteger(count)||count<1||!Number.isFinite(x+z+run)||!run||
    !(last>0&&first>=0&&first+count-1<last)||!(fan>0||halfWidth>0||typeof halfWidth==='function'))
    throw Error('Invalid ground section')
  const edge=typeof halfWidth==='function'?halfWidth:()=>halfWidth
  const station=t=>(fan??z)+run*t
  const fraction=i=>(first+i)/last
  const at=(a,b)=>(fan?Math.hypot(x-a,b-z)-fan:b-z)/run
  function locate(a,b,margin=0){
    const t=at(a,b)
    if(t<0||t>1)return
    if(fan?(a>x-margin||b<z+margin):Math.abs(a-x)>edge(t)-margin)return
    return fraction(Math.min(count-1,Math.floor(t*count)))
  }
  function level(a,b,top,foot,margin=0){
    const t=locate(a,b,margin)
    if(t!==undefined)return top+t*((typeof foot==='function'?foot():foot)-top)
  }
  function point(t,u){
    const d=station(t)
    if(fan)return [x-d*Math.cos(u*Math.PI/2),z+d*Math.sin(u*Math.PI/2)]
    return [x+edge(t)*u,d]
  }
  function flights(top,foot,draw){
    for(let i=0;i<count;i++){
      const a=i/count,b=(i+1)/count
      const y=top+(foot-top)*fraction(i),next=i===count-1?foot:top+(foot-top)*fraction(i+1)
      draw(a,b,y,next)
    }
  }
  // Cap height is the walking plane. Extend the risers down to the
  // foundation, keeping the nosing clear of the next shoulder test.
  function masonry(f,top,foot,{base,wall,stone,thickness=.07,overhang=.02,nosing=.009}){
    if(fan||!(base+thickness<Math.min(top,foot)))throw Error('Expected a straight flight with a buried foot')
    flights(top,foot,(a,b,y)=>{
      const t=(a+b)/2,w=2*edge(t),d=Math.abs(run)/count
      f.box(x,(base+y-thickness)/2,station(t),w,y-thickness-base,d,wall)
      f.box(x,y-thickness/2,station(t),w+overhang*2,thickness,d+2*nosing,stone)
    })
  }
  function sweep(surface,stone,top,foot,segments,base=foot-.35){
    const row=(t,y)=>Array.from({length:segments+1},(_,i)=>{
      const [a,b]=point(t,i/segments)
      return [a,y,b]
    })
    flights(top,foot,(a,b,y,next)=>{
      surface(stone,[row(a,y),row(b,y)])
      surface(stone,[row(b,y),row(b,b===1?base:next-.04)])
      for(const i of [0,segments]){
        const [x,z]=point(a,i/segments),[X,Z]=point(b,i/segments)
        surface(stone,[[[x,y,z],[X,y,Z]],[[x,base,z],[X,base,Z]]])
      }
    })
    return row
  }
  function obstacle(f,margin=.23){
    // A walker block already carries a shoulder margin. Keep the free
    // approach flush with the last riser, including its full going.
    if(fan||typeof halfWidth==='function'||Math.abs(run)<=margin)throw Error('Expected a straight stairwell')
    f.obstacle(x,station(.5)-Math.sign(run)*margin/2,halfWidth*2,Math.abs(run)-margin)
  }
  return {x,z,count,run,edge,at,station,point,locate,level,masonry,sweep,obstacle}
}
