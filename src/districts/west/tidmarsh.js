import * as T from 'three'
import {masonry} from './castle.js'

// Oxford Archaeology, Worcester Street Car Park, figs 10, 39 and 40.
// Trace the 1900 sheet in BNG metres. The February 1911 photographs
// record the school before replacement, and the drill hall behind it.
// Side elevations and yard fittings are interpreted.
const limestone='#b9aa8e',dress='#d4c4a4',brick='#985f49',slate='#545257'
const lead='#474844',wood='#584637',glass='#39484c',sides=[-1,1]

export function tidmarsh(lots){
  const s=lots
  // Local u follows the ridge. The front faces negative v.
  function axes(x,z,a,s=lots.level(x,z)){
    const c=Math.cos(a),t=Math.sin(a)
    const point=(u,v)=>[x+u*c-v*t,z+u*t+v*c]
    function box(u,y,v,w,h,d,col,roll=0,pitch=0){
      const [X,Z]=point(u,v)
      s.box(X,y,Z,w,h,d,col,-a,roll,pitch)
    }
    function mass(u,v,w,h,d,col,style){
      const [X,Z]=point(u,v)
      masonry(s,X,h/2-.13,Z,w,h+.26,d,col,-a,style)
      s.footprint(X,Z,w,d,-a)
      const n=Math.ceil(w/2),m=Math.ceil(d/2)
      for(let i=0;i<n;i++)for(let j=0;j<m;j++)
        s.block(...point(u+w*((i+.5)/n-.5),v+d*((j+.5)/m-.5)),w/n,d/m,false)
    }
    function window(u,y,v,w,h,panes){
      const k=Math.sign(v)
      box(u,y,v,w+.32,h+.31,.22,dress)
      box(u,y,v+k*.13,w,h,.09,glass)
      for(let i=1;i<panes;i++)box(u+w*(i/panes-.5),y,v+k*.18,.091,h,.15,dress)
      for(let j=-1;j<=1;j++)box(u,y+h*j*.25,v+k*.2,w,.045,.07,lead)
      box(u,y-h/2-.14,v+k*.08,w+.56,.17,.44,dress)
      box(u,y+h/2+.17,v+k*.08,w+.47,.16,.38,dress)
    }
    function door(u,v,w,h){
      const k=Math.sign(v)
      box(u,h/2,v,w+.48,h+.29,.29,dress)
      for(let i=0;i<12;i++)box(u+w*((i+.5)/12-.5),h/2,v+k*.13,w/12-.012,h,.17,i%2?wood:'#4b3d33')
      for(const y of [.48,h-.48])box(u,y,v+k*.25,w-.21,.11,.09,lead)
      box(u-w*.29,1.17,v+k*.3,.11,.13,.11,'#bc9e6a')
      box(u,.09,v+k*.29,w+.62,.18,.66,limestone)
    }
    return {point,box,mass,window,door,s}
  }
  function range(x,z,w,d,h,rise,a,col,school=false){
    const f=axes(x,z,a),s=f.s
    f.mass(0,0,w,h,d,col,col===brick?'brick':'rubble')
    const run=Math.hypot(d/2,rise),pitch=Math.atan2(rise,d/2)
    const triangle=new T.Shape()
    triangle.moveTo(-d/2,0)
    triangle.lineTo(0,rise)
    triangle.lineTo(d/2,0)
    const end=new T.Mesh(new T.ExtrudeGeometry(triangle,{depth:w,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:col}))
    end.rotation.y=Math.PI/2-a
    end.position.set(x-w/2*Math.cos(a),h,z-w/2*Math.sin(a))
    end.castShadow=end.receiveShadow=true
    s.add(end)
    for(const k of sides){
      f.box(0,h+rise/2,k*d/4,w+.21,.17,run+.49,slate,0,k*pitch)
      f.box(0,h,k*d/2,w+.39,.21,.34,lead)
      f.box(0,.46,k*d/2,w,.8,.25,'#998b77')
      for(const j of sides){
        f.box(j*w/2,h+rise/2+.1,k*d/4,.22,.25,run+.42,dress,0,k*pitch)
        f.box(j*(w/2-.35),h/2,k*(d/2+.17),.11,h,.12,lead)
      }
      const [X,Z]=f.point(k*w/2,0)
      const endFace=axes(X,Z,a+Math.PI/2,s)
      endFace.window(0,h+.49,k*.06,school?.6:1.04,school?1.61:1.77,school?1:2)
      if(school){
        s.cyl(X,h+rise+.3,Z,.11,.2,.83,dress,8)
        s.ball(X,h+rise+.8,Z,.14,.18,.14,dress)
      }
    }
    f.box(0,h+rise+.1,0,w+.3,.18,.26,lead)
    return f
  }
  function stack(f,u,v,y){
    const s=f.s
    f.box(u,y,v,1.12,3.14,.72,brick)
    for(const h of [1.26,1.55])f.box(u,y+h,v,1.29,.14,.86,dress)
    for(const k of sides){
      const [x,z]=f.point(u+k*.29,v)
      s.cyl(x,y+1.96,z,.14,.21,.82,'#925337',9)
      s.cyl(x,y+2.4,z,.2,.2,.13,'#9b6245',9)
    }
  }

  // St Peter-le-Bailey's former school was bought from the parish in
  // 1897 (Oxford Archaeology, OXTL94). Its later advertising is omitted.
  // North wall follows the New Road frontage on the OS city plate.
  const school=range(-92.9,250.15,18.52,8.34,6.34,5.15,.143,brick,true)
  for(const u of [-5.9,-2.24,2.24,5.9]){
    school.window(u,3.59,-4.17,2.17,3.39,3)
    school.box(u,1.31,-4.24,2.64,.17,.31,dress)
  }
  school.door(0,-4.17,1.52,2.95)
  stack(school,4.17,1.08,10.26)
  const side=range(-98.15,255.47,14.35,5.49,5.89,3.86,1.183,brick,true)
  for(const u of [-3.9,3.85])side.window(u,3.4,2.745,1.51,2.62,2)
  side.door(.26,2.745,1.57,2.88)
  stack(side,3.8,-.64,9.35)

  // J. C. Buckler's 1854 militia hall and county police headquarters.
  const hall=range(-62.1,262.13,25.34,10.77,8.41,5.07,.403,limestone)
  for(const u of [-10.48,-7.28,-4.08,4.08,7.28,10.48]){
    hall.window(u,5.94,-5.385,1.36,2.76,2)
    hall.window(u,2.12,-5.385,1.28,1.93,2)
    hall.window(u,5.67,5.385,1.34,2.64,2)
  }
  hall.mass(0,-5.7,4.6,11.27,3.1,limestone,'ashlar')
  hall.door(0,-7.25,2.33,3.25)
  hall.window(0,6.29,-7.25,1.52,2.33,2)
  for(const y of [4.03,8.58,10.9,11.29])hall.box(0,y,-5.7,4.92,.23,3.43,dress)
  for(const k of sides){
    for(let i=-1;i<=1;i++)hall.box(i*1.91,11.67,-5.7+k*1.3,.93,.77,.47,limestone)
    hall.box(k*2,11.67,-5.7,.48,.77,.65,limestone)
    hall.box(k*1.81,5.31,-7.35,.58,10.62,.51,dress)
    hall.box(k*1.81,1.36,-7.61,.83,2.72,.71,limestone)
    for(const u of [-8.89,-5.68,5.68,8.89]){
      hall.box(u,3.96,k*5.45,.39,7.92,.53,limestone)
      hall.box(u,1.18,k*5.62,.53,2.36,.77,dress)
    }
  }
  const yard=range(-69.4,273.13,14.52,7.48,7.94,4.57,.403,limestone)
  for(const u of [-5.34,-2.61,.19,3.05,5.44])yard.window(u,5.69,3.74,1.03,1.92,2)
  yard.door(-2.58,3.74,1.91,3.24)
  for(const u of [.45,3.31,5.55])yard.window(u,2.07,3.74,1.06,1.88,2)
  hall.mass(-5,6.9,5.81,7.92,5.42,limestone,'rubble')
  for(const [u,v,h,spire] of [[-9,5.34,13.6,true],[6,4.32,12.1,false]]){
    const [x,z]=hall.point(u,v),s=hall.s
    s.cyl(x,h/2,z,1.63,1.84,h,limestone,12)
    for(const y of [4.08,h-.57,h])s.cyl(x,y,z,1.84,1.86,.21,dress,12)
    if(spire)s.cyl(x,h+1.9,z,.04,1.98,4,slate,12)
    else for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      s.box(x+1.44*Math.sin(a),h+.41,z+1.44*Math.cos(a),.69,.82,.38,limestone,a)
    }
    s.block(x,z,3.5,3.5)
  }

  const lodge=range(-90.73,270.4,11.49,5.12,5.46,2.42,1.168,limestone)
  lodge.door(-2.46,2.56,1.35,2.47)
  for(const u of [.61,3.63]){
    lodge.window(u,1.74,2.56,1.14,1.53,2)
    lodge.window(u,4.11,2.56,1.14,1.48,2)
  }
  const gate=range(-68.74,321.26,9.23,5.7,5.67,2.68,1.169,limestone)
  gate.door(1.72,2.85,1.38,2.61)
  for(const u of [-2.56,.18,2.73])gate.window(u,4.24,2.85,1.2,1.46,2)
  stack(gate,-2.15,0,7.61)
  // Keep the drill ground open. The long shed on the later sheet postdates
  // the footprint on the OS revision nearest the simulation date.
  function boundary(points,h){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      const w=Math.hypot(X-x,Z-z),f=axes((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
      f.mass(0,0,w+.18,h,.48,limestone,'rubble')
      f.box(0,h+.08,0,w+.24,.18,.66,dress)
      f.box(-w/2,h*.51,0,.71,h*1.02,.71,limestone)
    }
  }
  boundary([[-89.6,276],[-85,286],[-78,304],[-73.8,315.7],[-58.2,324]],1.97)
  boundary([[-63,279],[-65.8,289],[-66.5,301],[-64,313],[-58.2,324]],1.74)
  boundary([[-71.7,316],[-64,313]],1.54)
  boundary([[-95,261.4],[-91,260],[-81,255],[-75,256]],1.44)
  const [x,z]=[-103.79,243.4]
  s.cyl(x,1.93,z,.069,.145,3.86,lead)
  s.cyl(x,4.23,z,.34,.19,.76,'#e5d7b9',4)
  s.cyl(x,4.8,z,.055,.43,.37,lead,4)
  s.block(x,z,.31,.31)
}
