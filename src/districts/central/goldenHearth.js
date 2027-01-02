// Pantin pp 52–54, figs 15–16. The two northern stacks are inserted
// *within* the timber frame. The third runs across it, behind the kitchen
// range. The gather, flue offsets, room grates, pot profiles and the
// spacing of the cockloft trusses between known divisions are inferred.
import {face,pi,sides} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {bedFloor,hotelFloor,chimneys,joint,screens} from '../../survey/goldenNorth.js'
import {oak,mahogany,brass,joinery,glaze} from './goldenHotel.js'

const clay=material('brick','#8c5340'),black=material('iron','#2c2723')
const lime=material('render','#e2d6b8'),slate=material('slate','#655e55')
const pot=reliefColour('#a65737','brick'),soot=reliefColour('#342925','brick')
const floorBase=bedFloor-.226,ceiling=6.12,deck=6.288,shaft=.664
const upperDepth=c=>c.yaw?.938:.731
const shaftBack=c=>c.yaw?.145:.033
const box=(l,r,a,b)=>({l,r,a,b})
function footprint(c,width,back,d){
  return c.yaw?box(c.x-back-d,c.x-back,c.z-width/2,c.z+width/2)
    :box(c.x-width/2,c.x+width/2,c.z+back,c.z+back+d)
}
const holes=chimneys.map(c=>footprint(c,c.width,shaftBack(c),shaft))
const hearths=chimneys.map(c=>footprint(c,c.w,0,upperDepth(c)))

// Rectangular trimmers round each penetration, including the blind side.
// Split the floorboards at exactly the same cheeks as the ceiling.
function pieces(p,rect,openings,base,top,colour){
  const {l,r,a,b}=rect
  if(r-l<.0002||b-a<.0002)return
  const cut=openings.find(q=>q.l<r&&q.r>l&&q.a<b&&q.b>a)
  if(!cut){
    p.box((l+r)/2,(base+top)/2,(a+b)/2,r-l,top-base,b-a,colour)
    return
  }
  const u=Math.max(cut.l,l),v=Math.min(cut.r,r)
  for(const q of [box(l,u,a,b),box(v,r,a,b),box(u,v,a,cut.a),box(u,v,cut.b,b)])
    pieces(p,q,openings,base,top,colour)
}
export function cutFloor(p,l,r,a,b,base,top,colour){
  pieces(p,box(l,r,a,b),top>hotelFloor?hearths:[],base,top,colour)
}
function atticFloor(p){
  const trap=box(23.021,24.143,-10.965,-9.705),openings=[...holes,trap]
  pieces(p,box(6.36,31.25,-10.96,-5.43),openings,ceiling,deck-.026,lime)
  p.box(31.375,deck-.013,axis,.25,.026,5.53,oak)
  for(let i=0;i<32;i++){
    const z=-10.96+i*5.53/32
    for(let x=6.36;x<31.25;){
      const r=Math.min(31.25,x+(x===6.36?1.92+i%4*.69:4.715))
      pieces(p,box(x,r-.002,z,z+5.53/32-.002),openings,deck-.026,deck,oak)
      x=r
    }
  }
  for(const {l,r,a,b} of holes){
    for(const k of sides){
      p.box(k===1?r+.046:l-.046,6.219,(a+b)/2,.092,.157,b-a+.184,mahogany)
      p.box((l+r)/2,6.219,k===1?b+.046:a-.046,r-l,.157,.092,mahogany)
    }
  }
}

// The mantle, lintel and fireback frame a real recess. Splay both
// cheeks inwards to the throat. Each fireplace opens on the same axis
// as its shaft. The hearth stone sits proud of the floorboards.
function fireplace(p,w,d,h,upper){
  const a=upper?.288:.476,b=upper?.763:.924,t=d-.368
  const skin=upper?lime:material('render','#dfcaa4')
  p.box(0,h/2,t/2,w,h,t,skin)
  p.box(0,(h+b)/2,t+.184,w,h-b,.368,skin)
  p.box(0,b/2,t+.008,2*a,b,.016,black)
  for(const k of sides){
    p.box(k*(a+w/2)/2,b/2,t+.184,w/2-a,b,.368,skin)
    const cheek=([z,x])=>[[k*a,.023,z],[k*x,.023,z],[k*x,b,z],[k*a,b,z]]
    loft(p,reliefColour(black),[[t+.018,a-.114],[d+.003,a-.005]].map(cheek),{caps:true,smooth:false})
  }
  const f=face(p,0,d),m=a+.214,plinth=b+.196
  f.box(0,.019,-.04,m*2+.152,.038,.692,slate)
  f.box(0,b-.042,.013,a*2,.089,.034,black)
  const tile=upper?.105:.127,n=upper?6:7
  for(const k of sides){
    const u=k*(a+tile/2)
    f.box(u,b*.5,.009,tile+.025,b,.028,black)
    for(let j=0;j<n;j++){
      const y=.06+(j+.5)*(b-.078)/n
      f.box(u,y,.025,tile-.005,(b-.078)/n-.004,.016,j%2?'#654831':'#665c41')
      revolve(f,glaze(j%2?'#915942':'#68827b'),[[y-.034,.004],[y-.027,.006],[y,.021],
        [y+.027,.006],[y+.034,.004]],{x:u,z:.034,steps:8,caps:true})
    }
    const x=k*(m-.019)
    joinery(f,[x,.033,.066],[x,plinth,.066],.117,.122,oak)
    f.box(x,.105,.071,.153,.165,.152,mahogany)
    f.box(x,plinth-.076,.071,.149,.149,.152,mahogany)
    for(const u of [-.027,0,.027])f.cyl(x+u,plinth/2,.125,.006,.006,plinth-.338,mahogany,10)
    f.cyl(x,plinth-.075,.149,.043,.046,.019,brass,20,0,pi/2)
    f.ball(x,plinth-.075,.159,.027,.027,.008,mahogany)
    f.box(k*(a-.055),.233,-.008,.028,.389,.031,black)
    f.ball(k*(a-.055),.439,-.008,.023,.033,.023,black)
    for(const z of [-.233,-.023])f.box(k*(a-.098),.094,z,.029,.134,.031,black)
  }
  joinery(f,[-m+.039,b+.088,.058],[m-.039,b+.088,.058],.188,.111,mahogany)
  for(const [y,r,z] of [[b+.022,.009,.114],[plinth-.017,.027,.132],[plinth+.006,.012,.159]])
    f.cyl(0,y,z,r,r,m*2+.174,oak,16,pi/2)
  joinery(f,[-m-.138,plinth+.044,.117],[m+.138,plinth+.044,.117],.058,.247,oak)
  for(let i=0;i<10;i++)f.box((i-4.5)*(a-.078)/5,.154,-.149,.014,.022,.279,black)
  for(let i=0;i<5;i++)f.cyl(0,.154+i*.053,-.008,.011,.011,2*a-.103,black,12,pi/2)
  for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)
    f.ball(i*(a-.14)/3,.21+.021*((j+i+6)%3),-.198+j*.099,(a-.09)/7,.056,.068,black)
}

function stock(p,c){
  const ground=placed(p,c.x,c.z,c.yaw,hotelFloor),h=floorBase-hotelFloor
  if(c.yaw){
    // Lower part is the range backing. Successive brick oversails
    // carry the deeper hearth of the chamber above it.
    for(let i=0;i<8;i++){
      const d=c.d+(i+1)*(upperDepth(c)-c.d)/8
      ground.box(0,h-(7.5-i)*.079,(d+c.d)/2,c.w,.079,d-c.d,clay)
    }
  }else{
    fireplace(ground,c.w,c.d,h-.316,false)
    ground.obstacle(0,(c.d+.194)/2,c.w,c.d+.194)
    for(let i=0;i<4;i++){
      const d=c.d-(i+1)*(c.d-upperDepth(c))/4
      ground.box(0,h-(3.5-i)*.079,d/2,c.w,.079,d,lime)
    }
  }
  const d=upperDepth(c)
  ground.box(0,h+.113,d/2,c.w,.226,d,clay)
  fireplace(placed(p,c.x,c.z,c.yaw,bedFloor),c.w,d,ceiling-bedFloor,true)
  const q=face(p,c.x,c.z,c.yaw),z=shaftBack(c)+shaft/2
  const head=c.yaw?10.572:8.415
  const w=c.width
  function tube(r,s,base,top,colour){
    const t=shaft/2+s,u=w/2+r
    for(const k of sides){
      q.box(0,(base+top)/2,z+k*(t-.052),2*u,top-base,.104,colour)
      q.box(k*(u-.052),(base+top)/2,z,.104,top-base,2*t-.208,colour)
    }
    for(let i=1;i<c.n;i++)
      q.box((i/c.n-.5)*w,(base+top)/2,z,.079,top-base,2*t-.208,colour)
  }
  tube(0,0,ceiling,head,clay)
  tube(.026,.026,head,head+.076,clay)
  tube(.053,.053,head+.076,head+.222,clay)
  tube(.041,.041,head+.222,head+.28,slate)
  for(let i=0;i<c.n;i++){
    const x=((i+.5)/c.n-.5)*w,y=head+.28
    q.box(x,y-.017,z,w/c.n-.002,.035,shaft-.083,slate)
    const trace=[[0,.164],[.026,.168],[.037,.145],[.072,.141],[.089,.157],[.112,.156],
      [.119,.141],[.486,.123],[.501,.134],[.532,.135],[.549,.12],[.55,.102]]
    const draw=(profile,paint)=>revolve(q,paint,profile.map(([h,r])=>[y+h,r]),{x,z,steps:32})
    draw(trace,pot)
    draw([[.55,.102],[.53,.099],[.042,.116],[.003,.116]],soot)
    q.cyl(x,y+.004,z,.117,.117,.005,black,24)
    if(!i)q.flue(x,y+.55,z)
  }
}

const axis=-8.195,crest=9.777,slope=(crest-6.212)/3.245
const soffit=z=>crest-.143-slope*Math.abs(z-axis)
function rafters(p){
  // Nine bays here and the tenth over the passage. Paired principals
  // clasp the upper purlin. Stop the lowest tier short of the inserted
  // stacks with trimmers bearing on the adjacent uncut couples.
  const trusses=[6.483,8.693,11.318,joint,15.094,screens,22.253,25.87,28.525,30.238]
  for(const k of sides){
    const e=axis+k*3.013
    p.box(18.93,6.346,e,25.14,.112,.118,oak)
    for(const u of [.917,1.972]){
      const z=axis+k*u,y=soffit(z)-.234
      pieces(p,box(6.36,31.5,z-.068,z+.068),holes,y-.066,y+.066,oak)
    }
    for(let i=0;i<trusses.length;i++){
      const x=trusses[i],tip=axis+k*.917,y=soffit(tip)-.288
      if(k===1)p.box(x,6.392,axis,.189,.197,5.992,oak)
      p.box(x,(y+6.49)/2,tip,.142,y-6.49,.161,oak)
      for(const h of [6.471,y-.071])p.cyl(x,h,tip,.016,.016,.205,mahogany,12,pi/2)
      p.beam(x,6.468,axis+1.564*k,x,7.284,tip,.098,oak)
      if(k===1)p.box(x,y-.042,axis,.154,.148,1.924,oak)
      for(const j of sides){
        if(i+j<0||i+j===trusses.length)continue
        const a=axis+1.818*k,b=axis+1.019*k
        const dx=Math.min(.976,.467*Math.abs(trusses[i+j]-x))
        p.beam(x,soffit(a)-.253,a,x+j*dx,soffit(b)-.253,b,.093,oak)
        p.cyl(x+j*.042,soffit(a)-.226,a,.012,.012,.116,mahogany,10,pi/2)
        p.cyl(x+j*dx,soffit(b)-.251,b,.012,.012,.118,mahogany,10,0,pi/2)
      }
      const right=trusses[i+1]??31.5,n=Math.round((right-x)/.372)
      for(let j=0;j<n;j++){
        const X=j?x+(right-x)*j/n:x,r=j?.082:.17
        const atRidge=axis+k*.026
        const foot=axis+k*(X<9.1&&k===1?3.034:3.151)
        const a=Math.min(atRidge,foot),b=Math.max(atRidge,foot)
        const cut=holes.find(c=>X+r/2>c.l&&X-r/2<c.r&&b>c.a&&a<c.b)
        const timber=(l,h)=>{
          if(h-l<.05)return
          const ring=z=>[[X-r/2,soffit(z),z],[X+r/2,soffit(z),z],
            [X+r/2,soffit(z)-(j?.172:.26),z],[X-r/2,soffit(z)-(j?.172:.26),z]]
          loft(p,reliefColour(oak),[ring(l),ring(h)],{smooth:false,caps:true})
        }
        if(cut){timber(a,cut.a-.066);timber(cut.b+.066,b)}
        else timber(a,b)
      }
    }
  }
  for(const c of holes){
    for(const k of sides){
      const x=k>0?c.r+.058:c.l-.058
      const web=z=>[[x-.051,soffit(z),z],[x+.051,soffit(z),z],
        [x+.051,soffit(z)-.186,z],[x-.051,soffit(z)-.186,z]]
      const stations=[c.a-.242,c.b+.242]
      if(c.a<axis&&c.b>axis)stations.splice(1,0,axis)
      loft(p,reliefColour(mahogany),stations.map(web),{smooth:false,caps:true})
      const z=k>0?c.b+.043:c.a-.043
      p.box((c.l+c.r)/2,soffit(z)-.129,z,c.r-c.l+.414,.129,.086,mahogany)
    }
  }
  pieces(p,box(6.36,31.5,axis-.034,axis+.034),holes,crest-.362,crest-.169,oak)
}

export function northRoof(p){
  for(const c of chimneys)stock(p,c)
  atticFloor(p)
  rafters(p)
  p.gable(6.235,6.29,axis,.25,3.369,6.11,lime)
  const tile=material('tile','#90583d')
  const openings=holes.map(({l,r,a,b})=>({
    plan:roofFootprint({x:(l+r)/2,z:(a+b)/2,width:r-l,depth:b-a}),apron:.11,upstand:.156}))
  openings.push({plan:[[6,-5.14],[9.10,-5.14],[9.10,-4.9],[6,-4.9]],apron:.087,upstand:.128})
  roofPlanes(p,{wings:[{x:18.805,z:axis,width:25.39,y:6.212,depth:6.49,rise:crest-6.212}],
    colour:tile,thickness:.143,lining:oak,openings})
}
