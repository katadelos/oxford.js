import {row,axis,arc} from './coachMetal.js'

export const sides=[-1,1],iron='#202125',gold='#d8a651',oak='#956138',trim='#b77f39',
  silver='#bfbeb0',ivory='#edddb9',black='#16181a',red='#b74331'

export function axle(s,joint,x,r,paint,line){
  if(x>0)joint(12)
  s.box(x,r,0,.111,.103,1.48,iron)
  for(const k of sides){
    s.turn([x,r,k*.68],[0,0,k],iron,[[0,.067],[.043,.067],[.063,.045],[.207,.038]],16)
  }
  joint(x<=0?1:11)
  wheelPair(s,x,r,paint,.85,x>0?12:line?14:16,line)
  joint(0)
}

// NT 272903 (Chevening, 1903). Twelve and fourteen spokes, wired-on
// rubber tyres and lined rims. Keep the dray's heavier iron tyres.
// The rim is dished in from the stock. Follow the stripe down each
// elliptical spoke to the shoulder where it widens into the mortise.
export function wheelPair(s,x,r,paint,offset,count,line){
  for(const k of sides){
    const z=k*offset
    const rim=(colour,section,n=64)=>s.turn([x,r,z],[0,0,k],colour,section,n)
    if(line){
      rim(iron,[[-.031,r-.033],[-.034,r-.029],[-.032,r-.021],[.032,r-.021],
        [.034,r-.029],[.031,r-.033]])
      rim('#353332',[[-.03,r-.025],[-.029,r-.013],[-.022,r-.004],[-.015,r],
        [.015,r],[.022,r-.004],[.029,r-.013],[.03,r-.025]])
    }else{
      rim(iron,[[-.041,r-.023],[-.041,r-.004],[-.037,r],[.037,r],[.041,r-.004],[.041,r-.023]])
    }
    const w=line?.031:.037
    rim(paint,[[-w+.004,r-.077],[-w,r-.073],[-w,r-.023],[w,r-.023],
      [w,r-.073],[w-.004,r-.077],[-w+.004,r-.077]])
    if(line){
      // Chevening's medium line flanked by two fine ones. Keep
      // Forder's restrained white line off the wheel's inner face.
      const bands=line===red?[[.035,.0016],[.046,.0046],[.057,.0016]]:[[.045,.0024]]
      for(const [mid,width] of bands)
        rim(line,[[w+.0006,r-mid+width],[w+.0006,r-mid-width]])
    }
    for(const [a,i] of arc(count,(t,i)=>[t,i])){
      const c=Math.cos(a),d=Math.sin(a)
      const spoke=[[.097,.03,.023],[.13,.032,.022],[.163,.025,.018],
        [r-.132,.016,.012],[r-.096,.018,.014],[r-.069,.023,.016]]
      const point=(rho,u,v)=>[x+c*rho-d*u,r+d*rho+c*u,z+k*.056*(r-.073-rho)+v]
      s.sheet(paint,spoke.map(([rho,u,v])=>arc(10,t=>point(rho,u*Math.cos(t),v*Math.sin(t)))),true)
      if(line){
        s.sheet(line,spoke.slice(1,-1).map(([rho,u,v])=>
          sides.map(j=>point(rho,-k*j*u*(line===red?.166:.092),k*(v+.0004)))))
      }
      s.turn([x+c*(r-.061),r+d*(r-.061),z+k*w],[0,0,k],iron,[[0,.005],[.003,.004],[.004,0]],7)
      const mid=a+Math.PI/count
      // One felloe carries two spokes.
      if(i%2===0){
        const at=rho=>[x+Math.cos(mid)*rho,r+Math.sin(mid)*rho,z+k*w]
        s.beam(...at(r-.074),...at(r-.025),.0024,iron)
      }
    }
    rim(paint,[[-.132,0],[-.132,.073],[-.087,.092],[-.04,.112],[-.009,.123],
      [.047,.119],[.073,.103],[.083,.091],[.128,.083],[.14,.078],[.14,0]],24)
    for(const [h,radius] of [[-.073,.104],[.076,.108],[.114,.09]]){
      rim(iron,[[h-.009,radius-.015],[h-.009,radius],[h+.009,radius],[h+.009,radius-.015]],24)
    }
    rim(line??iron,[[.093,.092],[.1,.091]],24)
    rim(line?gold:iron,[[.13,.068],[.139,.079],[.147,.079],[.152,.072],[.152,.059],
      [.158,.057],[.162,.046],[.162,0]],24)
    rim(iron,[[.161,.035],[.17,.036],[.177,.031],[.177,0]],8)
    if(line){
      rim(trim,[[.176,.019],[.179,.018],[.179,0]],16)
      rim(gold,[[.159,.049],[.163,.053],[.166,.051],[.166,.048],[.162,.046]],32)
      rim(line,[[.061,.113],[.066,.111]],28)
      for(const a of arc(6,t=>t)){
        const c=[x+.065*Math.cos(a),r+.065*Math.sin(a),z+k*.152]
        s.turn(c,[0,0,k],trim,[[-.001,.005],[.002,.005],[.004,.003],[.004,0]],6)
      }
    }
  }
}

// The longest leaf turns round a pin at each end. Shorter leaves back
// it where the bending moment is greatest, under the two axle clips.
function springs(s,x,y,z,front,hansom,paint){
  const l=front?.388:.53,depth=front?.103:.083,bed=y+.097
  const side=Math.sign(z)
  for(const k of hansom?[1]:sides){
    const height=(u,i)=>bed+depth+k*(depth*((u/l)**2-1)-i*.011)
    for(let i=0;i<5;i++){
      const half=l-i*l*.157
      s.sheet(i===0?paint:iron,row(14,t=>{
        const u=half*(2*t-1)
        const h=height(u,i)
        return [[x+u,h,z-.033],[x+u,h,z+.033],[x+u,h-.009,z+.033,.52],[x+u,h-.009,z-.033,.52]]
      }),true)
    }
    // The clips straddle the first three leaves. Leave the outer
    // ends free to slide as the sprung body settles on the axle.
    const line=hansom?ivory:red
    s.sheet(line,row(14,t=>{
      const u=l*(2*t-1),y=height(u,0)-.004
      return sides.map(j=>[x+u,y-.0026*j*side,z+.034*side])
    }))
    for(const end of sides){
      const u=end*l*.566,y=height(u,1)-.004
      const angle=Math.atan(2*depth*u*k/(l*l))
      s.box(x+u,y,z,.032,.044,.078,paint,0,angle)
      s.box(x+u,y,z+.04*side,.007,.044,.003,line,0,angle)
      s.turn([x+u,y,z+.041*side],[0,0,side],silver,[[0,.007],[.004,.007],[.006,0]],6)
    }
  }
  for(const end of sides){
    const eyes=x+l*end,h=bed+depth
    s.turn([eyes,h,z],axis.z,iron,[[-.037,.022],[.037,.022],[.037,0]],14)
    s.turn([eyes,h,z],[0,0,side],silver,[[-.042,.01],[.046,.01],[.048,0]],8)
    if(hansom)s.beam(eyes,h,z,eyes,h-.05,side*.59,.039,iron)
    const a=x+end*.041
    s.pipe([[a,y-.066,z-.043],[a,bed,z-.043],[a,bed+.011,z],
      [a,bed,z+.043],[a,y-.066,z+.043]],.007,iron,6,12)
    s.box(a,y-.061,z,.025,.012,.11,iron)
    for(const k of sides)s.turn([a,y-.073,z+.044*k],axis.y,silver,[[0,0],[0,.011],[.012,.011]],6)
  }
  if(!hansom){
    const h=bed+2*depth
    s.box(x,h+.007,z,.147,.039,.087,paint)
    if(front)s.beam(x,h,z,x,.912,z,.062,iron)
    else s.beam(x,h,z,x,.917,side*.58,.055,iron)
  }
}

function wing(s,x,k,hansom,paint){
  // Leather over the wheel irons. The hem is curled under, leaving the
  // crease just inboard of the outer welt visible along the whole sweep.
  const point=(t,z,r)=>[x+r*Math.sin(t),.73+r*Math.cos(t),k*z]
  const end=hansom?1.16:.534
  const angles=row(25,u=>-1.21+(end+1.21)*u)
  s.sheet(black,angles.map(t=>{
    const section=[[.742,.792],[.751,.808],[.811,.814],[.902,.812],[.93,.808],
      [.939,.799],[.939,.781],[.928,.779],[.924,.791],[.826,.799],[.742,.787]]
    const ring=section.map(([z,r])=>point(t,z,r))
    return k>0?ring:ring.reverse()
  }),true)
  for(const z of [.755,.934])s.pipe(angles.map(a=>point(a,z,.805)),.006,paint,6,28)
  for(const a of [-1.21,end])s.bar(point(a,.747,.797),point(a,.936,.797),.009,iron)
  for(const d of sides){
    const anchor=[x+d*.19,1.103,k*.625],t=d<0?-.71:.453
    s.pipe([anchor,[x+d*.226,1.166,k*.698],point(t,.744,.795),point(t,.917,.79)],.013,iron,8,14)
    s.turn(point(t,.775,.808),[Math.sin(t),Math.cos(t),0],silver,[[0,.009],[.006,.01],[.009,0]],10)
  }
}

export function runningGear(s,joint,body,paint,hansom,rear){
  const line=hansom?ivory:red
  axle(s,joint,rear,.73,paint,line)
  if(!hansom){
    axle(s,joint,1.38,.47,paint,line)
    // Axle bed, wheel plate and pivot under the driving box.
    s.box(1.38,.811,0,.108,.083,1.157,body)
    s.turn([1.31,.842,0],axis.y,iron,[[-.025,.192],[-.025,.247],[-.009,.248],
      [.004,.239],[.014,.246],[.028,.246],[.028,.19],[-.025,.192]],36)
    s.turn([1.31,.794,0],axis.y,silver,[[-.042,0],[-.042,.034],[-.021,.034],[-.009,.021],[.114,.021]],8)
  }
  for(const k of sides){
    springs(s,rear,.73,k*.679,false,hansom,paint)
    wing(s,rear,k,hansom,body)
    if(!hansom){
      springs(s,1.38,.47,k*.539,true,false,paint)
      s.pipe([[.614,.754,k*.501],[.867,.68,k*.502],[1.2,.79,k*.46],
        [1.378,.814,k*.392]],.033,body,10,14)
    }
  }
}
