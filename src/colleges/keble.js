import {placed} from '../core/placement.js'

// Liddon and Pusey before the later infill. OS plot, EA roof profiles and
// Butterfield's polychromy, from heritage.keble.ox.ac.uk/history-features/architecture/.
export function keble(s){
  const P=Math.PI,R=P/2,D=[-1,1],face=(b,x,z,a=0)=>placed(b,x,z,a,0)
  const ground=face(s,367,-455,.31),datum=(x,z)=>face(s.level(...ground.point(x,z)),367,-455,.31)
  let p=datum(-21,-18)
  const brick='#ad5137',red='#963f2f',black='#493d3b',cream='#e2cd9f',buff='#c69a69',slate='#52545a',glass='#293438',oak='#573528'
  function range(x,X,z,Z,e,h,ns=false,c=brick){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z,b=face(p,u,v,ns?R:0),l=ns?d:w,r=ns?w:d
    p.box(u,e/2-.9,v,w,e+1.8,d,c)
    p.block(u,v,w,d)
    if(!h)return
    b.gable(0,e,0,l,h,r,c)
    for(const k of D){
      b.box(0,e+h/2,k*r/4,l+.22,.18,Math.hypot(r/2,h)+.22,slate,0,0,k*Math.atan2(h,r/2))
      b.box(0,e,k*r/2,l,.24,.32,black)
    }
    b.box(0,e+h,0,l+.22,.23,.27,red)
  }
  function belt(b,w,y){
    b.box(0,y,0,w,.39,.13,black)
    b.box(0,y,.02,w,.17,.142,cream)
  }
  function diaper(b,w,y,r=.41){
    for(let i=0;i<Math.floor(w/1.11);i++){
      const x=i*1.11-w/2+.56
      b.box(x,y,.077,r,r,.132,i%2?black:cream,0,P/4)
    }
  }
  function window(b,x,y,w,h,n=2,point=false){
    const t=y+h/2
    b.box(x,y,.058,w+.32,h+.28,.19,cream)
    b.box(x,y,.179,w,h,.083,glass)
    for(let j=1;j<n;j++)b.box(x+w*(j/n-.5),y,.254,.092,h,.13,cream)
    b.box(x,y+h*.13,.244,w,.091,.13,cream)
    b.box(x,y-h/2-.121,.146,w+.49,.155,.36,buff)
    if(!point)return
    b.gable(x,t,.15,.22,w*.64,w+.17,cream,R)
    b.gable(x,t,.279,.085,w*.55,w,glass,R)
    for(let i=1;i<h/.72;i++)b.box(x,t-.72*i,.228,w,.047,.035,black)
    for(const k of D){
      b.beam(x,t+w*.72,.28,x+k*(w/2+.24),t,.28,.17,black)
      b.beam(x,t+w*.52,.337,x+k*w*.29,t-.06,.337,.104,cream)
    }
    for(let i=0;i<n;i++)for(const k of D){
      const u=x+w*((i+.5)/n-.5)
      b.beam(u,t,.276,u+k*w/n/2,t-.55,.276,.084,cream)
    }
  }
  function arch(b,w,h,open=false){
    if(!open){
      b.box(0,h*.36-.45,.104,w,h*.72+.9,.18,oak)
      b.gable(0,h*.72,.11,.18,h*.28,w,oak,R)
    }
    for(const k of D){
      b.box(k*(w/2+.12),h*.34-.33,.14,.33,h*.69+.82,.42,cream)
      for(let i=0;i<9;i++){
        const pt=j=>[k*(w/2+.13)*(1-(j/9)**1.56),h*(.69+.34*j/9),.25]
        b.beam(...pt(i),...pt(i+1),.31,i%2?black:cream)
      }
    }
  }
  function stack(x,z,y){
    p.box(x,y-1,z,2.12,5.61,1.16,red)
    for(const h of [1.21,1.9])p.box(x,y+h,z,2.41,.23,1.42,black)
    for(let i=-1;i<=1;i++)p.cyl(x+i*.66,y+2.33,z,.19,.24,.79,red,9)
  }
  function house(b,w,n,doors=[],e=10.62){
    const pitch=w/n
    for(const y of [.58,3.38,3.81,6.86,7.38,e-.43])belt(b,w,y)
    diaper(b,w,7.09,.317)
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5)-w/2
      for(let j=0;j<3;j++){
        if(!j&&doors.includes(i))arch(face(b,x,0),1.59,3.02)
        else window(b,x,2+3.49*j,Math.min(pitch-.88,1.98),j===1?2.32:1.96,j===1?3:2)
      }
      if(i%3===1){
        b.gable(x,e,-1.01,2.18,2.98,3.26,brick,R)
        for(const k of D)b.beam(x,e+3.01,.154,x+k*1.72,e,.154,.226,cream)
        window(b,x,e+.83,1.14,1.47,2,true)
      }
      if(i%4===0)b.cyl(x-pitch*.43,e/2,.22,.071,.071,e,black,7)
    }
  }
  // Virginia creeper and ivy documented on the walls by 1893.
  function creeper(b,x,h){
    let last=x
    for(let i=0;i<h/.43;i++){
      const y=i*.43,u=x+.33*Math.sin(i*.62+x)
      b.beam(last,y,.31,u,y+.43,.31,.046,'#5b5236')
      for(const k of D){
        const size=.23+.12*Math.cos(x+i*3.21+k)
        b.ball(u+k*size,y,.34,size*1.3,.32,.13,k===1?'#485632':'#626836')
      }
      last=u
    }
  }
  // Open Parks Road arch between the student's ranges.
  range(-5.1,4.73,-62,-3,10.62,3.86,true)
  range(-6.61,4.73,3,56.7,10.62,3.77,true)
  for(const k of D){
    house(face(p,k===1?4.73:-5.1,-32.5,k*R),59,16,k===1?[]:[1,6,11,14])
    house(face(p,k===1?4.73:-6.61,29.85,k*R),53.7,14,k===1?[]:[1,5,9,12])
    range(-6,5.32,k<0?-3:1.86,k<0?-1.86:3,15.9,0)
    const b=face(p,k===1?5.32:-6,0,k*R)
    arch(b,3.72,4.95,true)
    for(const y of [5.38,9.2,10.02,14.3,15.3])belt(b,6,y)
    window(b,0,7.43,3.08,2.96,4)
    window(b,0,11.98,2.56,2.16,3,true)
    diaper(b,6,14.85)
    for(const j of D){
      b.box(j*2.77,7.84,.28,.63,16.97,.73,red)
      b.cyl(j*2.77,16.97,.28,.047,.54,1.48,slate,4)
    }
    for(let i=0;i<9;i++){
      const d=.09+1.77*(i/8)**1.5
      p.box(-.34,3.47+.18*i,k*(1.86-d/2),11.32,.2,d,brick)
    }
  }
  p.box(-.34,10.43,0,11.32,10.96,3.72,brick)
  for(const u of [-21.85,-7.37,3.69,18.44])creeper(face(p,-5.1,-32.5,-R),u,6.6+Math.sin(u)*2.5)
  for(const z of [-55,-41,-24,-10,12,29,47])stack(-.31,z,14.5)

  // The tall chapel and transverse projection. Recessed lights between
  // stepped piers, sill courses and dark brick lozenges under the eaves.
  p=datum(-36,-61)
  function great(b,w,e,n){
    const pitch=w/n
    for(const y of [.77,3.27,4.34,e-2.2,e-.49])belt(b,w,y)
    diaper(b,w,e-1.34,.64)
    diaper(b,w,3.83,.41)
    for(let j=0;j<=n;j++){
      const x=pitch*j-w/2
      b.box(x,e*.456,.38,.85,e*.961,.91,red)
      b.box(x,e*.215,.87,1.04,e*.51,.75,brick)
      for(const y of [1.09,4.34,e*.462,e*.93])b.box(x,y,.52,1.17,.25,1.57,cream)
      if(j<n){
        const u=x+pitch/2
        window(b,u,(e+.42)/2,pitch*.59,e-9.44,3,true)
        window(b,u,1.97,1.62,1.36,2)
      }
    }
  }
  function end(b,w,e,r){
    for(const y of [1.19,3.91,e-2,e])belt(b,w,y)
    for(const k of D){
      b.beam(0,e+r+.08,.17,k*w/2,e,.17,.28,cream)
      b.box(k*w*.44,e/2,.24,.88,e,.72,red)
      window(b,k*w*.358,e*.53,1.34,e*.52,1,true)
    }
    window(b,0,e*.61,w*.51,e*.65,6,true)
    b.box(0,e+r+.39,0,.18,1.63,.184,cream)
    b.box(0,e+r+.68,0,1.09,.18,.18,cream)
  }
  range(-42.7,-4.22,-78,-64.3,19.78,7.12)
  end(face(p,-4.22,-71.15,R),13.7,19.78,7.12)
  great(face(p,-23.46,-78,P),38.48,19.78,7)
  great(face(p,-34.9,-64.3),15.59,19.78,3)
  great(face(p,-6.95,-64.3),5.45,19.78,1)
  range(-22.57,-9.68,-64.3,-59.04,15.54,6.31,true)
  end(face(p,-16.125,-59.04),12.89,15.54,6.31)
  range(-42.72,-37,-78,-61.23,26.83,2.48,true)
  for(const k of D){
    const b=face(p,-39.86,k===1?-61.23:-78,k===1?0:P)
    for(const y of [3.98,12.31,18,21.6,25.44,26.25])belt(b,5.72,y)
    for(const j of D)window(b,j*1.19,23.34,1.46,2.41,2,true)
    window(b,0,9.39,2.79,5.02,3,true)
  }
  range(-77,-42.72,-75.4,-65.71,9.95,3.19)
  for(const k of D)house(face(p,-59.86,k===1?-65.71:-75.4,k===1?0:P),34.28,9,[1,5],9.95)
  p=datum(-57,11)
  range(-80,-70,-59,4.69,10.62,3.53,true)
  range(-91.1,-17,4.69,17.35,13.31,6.04,false,red)
  range(-51.24,-36.38,17.35,22.94,12.42,5.04,true)
  end(face(p,-17,11.02,R),12.66,13.31,6.04)
  great(face(p,-43.5,4.69,P),53,13.31,10)
  great(face(p,-26.7,17.35),19.4,13.31,4)
  great(face(p,-71.17,17.35),39.86,13.31,7)
  end(face(p,-43.81,22.94),14.86,12.42,5.04)
  for(const k of D)house(face(p,k===1?-70:-80,-27.155,k*R),63.69,17,[2,5,9,14])
  for(const u of [-22.49,-7.49,7.49,26.22])creeper(face(p,-70,-27.155,R),u,7.9+Math.sin(u)*2.1)
  for(const z of [-52,-34,-15])stack(-75,z,14.22)
  range(-91.08,-81.34,17.35,24.4,8.66,3.78)
  range(-48,-36.1,29.7,55.5,10.62,3.47,true)
  range(-44.51,-32,55.5,82,10.62,3.31,true)
  for(const k of D){
    house(face(p,k===1?-36.1:-48,42.6,k*R),25.8,7,[0,5])
    house(face(p,k===1?-32:-44.51,68.75,k*R),26.5,7,[2,6])
  }
  range(-47,-37,29.7,37.5,17.18,3.77,true)
  end(face(p,-42,29.7,P),10,17.18,3.77)
  p=datum(-7,90)
  range(-14.12,4.1,86.25,102.13,12.61,6.01)
  house(face(p,-5.01,102.13),18.22,5,[2])
  for(const k of D)house(face(p,k===1?4.1:-14.12,94.19,k*R),15.88,4)
  stack(-10.21,93.81,18.49)

  function strip(w,pts,wall=false){
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i],a=(x+X)/2,d=(z+Z)/2,l=Math.hypot(X-x,Z-z),r=Math.atan2(z-Z,X-x)
      if(wall){
        ground.box(a,1.16,d,l+.12,3.07,w,red,r)
        ground.box(a,2.64,d,l+.23,.26,w+.16,cream,r)
        ground.obstacle(a,d,l,w,r)
      }else ground.box(a,.071,d,l+.47,.077,w,'#baaa8f',r)
    }
  }
  for(const pts of [
    [[-6,-62],[-6,-65]],[[4,56],[4,86]],[[4,86],[-33,86],[-33,81]],
    [[-77,-75],[-131,-75],[-133,-28],[-107,6],[-80,-.4]],
    [[-107,6],[-92,29],[-59,22],[-59,17]], [[-47,30],[-47,22]]
  ])strip(.49,pts,true)
  const grass='#708640'
  for(const [x,z,w,d] of [[-37.55,-30.5,64.9,69],[-21.47,51,29,57],[-103,-38,44,66],[-71,-62,33,5]]){
    ground.box(x,.019,z,w,.117,d,grass)
  }
  strip(3.14,[[-70,-24],[-10,-24]])
  strip(3.14,[[-50,-62],[-50,0]])
  strip(5.89,[[-67,-25],[-67,-52],[-62,-60],[-29,-60],[-15,-55],[-10,-51],[-10,-8],[-15,0],[-56,0],[-64,-6],[-67,-25]])
  strip(4.11,[[5,0],[-10,0],[-10,48],[-30,58],[-30,30],[-25,24],[-10,24]])
  strip(2.39,[[-10,48],[-10,80],[-15,83],[-28,83],[-30,58]])
  strip(2.38,[[-84,-1],[-106,4],[-131,-28],[-131,-61],[-84,-61],[-84,-1]])
}
