import * as T from 'three'
import {world} from '../../survey/southRoads.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'

// Gibbs, Bibliotheca Radcliviana (1747), plates III–VIII. The 30 ft scale
// on VI sets the impost, pediments and order. The actual lead roof follows
// the EA radial profile, including the raised curb beneath the lantern.
// The seven glazed gates and north stair replace Gibbs's open arcade in 1863.
export function* radcliffeCamera(s,x,z,angle){
  const m=site(0,0,x,z,-angle)
  const pi=Math.PI,sides=[-1,1],bay=pi/8
  const wall='#d4b888',stone='#dfc99c',trim='#ebd5a9',shade='#a68b63',joint='#75604b'
  const rustics=['#b49b74','#c2a87c','#bca17b','#c9af86','#b6976f']
  const lead='#828b93',roll='#abb0b1',seam='#626970',iron='#211e1b',brass='#bc8e47',glass='#2d383f',sash='#795639'

  // Cull the basement, order and roof separately. Above the surrounding
  // courts the dome can be visible while the arcades are fully hidden.
  // Write directly into the final attribute format. The dome contains
  // thousands of quads, all with the same two-triangle index pattern.
  const bands=Array.from({length:3},()=>({xyz:new Float32Array(12*4096),colors:new Float32Array(12*4096),used:0}))
  const shades=new Map()
  let yaw=0
  function quad(color,...points){
    const height=(points[0][1]+points[1][1]+points[2][1]+points[3][1])/4
    const band=bands[height<8?0:height<22?1:2]
    if(band.used===band.xyz.length){
      for(const key of ['xyz','colors']){
        const data=new Float32Array(band.used*2)
        data.set(band[key])
        band[key]=data
      }
    }
    if(!shades.has(color))shades.set(color,new T.Color(color))
    const tint=shades.get(color),c=Math.cos(yaw),t=Math.sin(yaw)
    const {xyz,colors}=band
    for(const [u,y,v] of points){
      const i=band.used
      xyz[i]=c*u+t*v;xyz[i+1]=y;xyz[i+2]=c*v-t*u
      tint.toArray(colors,i)
      band.used+=3
    }
  }
  function strip(n,section,color){
    let [p,q]=section(0)
    for(let j=1;j<=n;j++){
      const [r,s]=section(j/n)
      quad(color,p,q,s,r)
      p=r;q=s
    }
  }
  function turn(profile,color,n=80,x=0,y=0,z=0,scale=1){
    for(let i=1;i<profile.length;i++)strip(n,f=>{
      const point=([r,h])=>[x+scale*r*Math.sin(2*pi*f),y+scale*h,z+scale*r*Math.cos(2*pi*f)]
      return [point(profile[i-1]),point(profile[i])]
    },color)
  }
  function ring(y,z,r,R,d,color,start=-pi/2,end=pi/2,n=18){
    const point=(a,r,z)=>[r*Math.sin(a),y+r*Math.cos(a),z]
    strip(n,t=>{
      const a=start+t*(end-start)
      return [point(a,r,z),point(a,R,z)]
    },color)
    if(d)for(const radius of [r,R])strip(n,t=>{
      const a=start+t*(end-start)
      return [point(a,radius,z),point(a,radius,z-d)]
    },color)
  }
  function vase(u,y,v,size=1){
    turn([[.24,0],[.24,.07],[.105,.2],[.14,.29],[.25,.35],[.3,.56],[.24,.68],
      [.16,.73],[.19,.77],[.085,.87],[.07,.92],[0,.98]],stone,10,u,y,v,size)
  }
  function baluster(u,y,v,h){
    turn([[.113,0],[.113,.1],[.06,.19],[.123,.34],[.064,.6],[.073,.74],
      [.102,.79],[.082,.92],[.11,1]],stone,7,u,y,v,h)
  }
  function pediment(f,w,y,v,h,d){
    // Triangular face and two sloping courses of moulding.
    f.gable(0,y,v-d/2,d,h,w,wall,pi/2)
    f.box(0,y,v-d/2,w+.08,.115,d+.1,stone)
    for(const side of sides){
      const angle=side*Math.atan2(h,w/2)
      for(const [dy,dz,thick,col] of [[0,0,.18,shade],[.065,.08,.082,trim],[.143,.04,.068,lead]])
        f.box(-side*w/4,y+h/2+dy,v-d/2+dz,Math.hypot(w/2,h)+.15,thick,d+.09,col,0,angle)
    }
  }
  function grille(f,v){
    // Plate VIII. Three rails, radial iron fan and gilt points. The small
    // scrolls are suggested by the bright collars at each crossing.
    f.box(0,2.16,v-.04,2.73,3.82,.05,glass)
    ring(4,v-.015,0,1.35,0,glass)
    for(let i=-10;i<=10;i++){
      const u=i*.13
      f.box(u,2.03,v, i===0?.066:.033,3.62,.059,iron)
      for(const y of [.64,1.42,1.75,3.62])f.box(u,y,v+.013,.052,.085,.064,brass)
      const a=i*pi/20
      f.beam(.16*Math.sin(a),4+.16*Math.cos(a),v,1.34*Math.sin(a),4+1.34*Math.cos(a),v,.035,iron)
      if(i%2===0)f.box(.91*Math.sin(a),4+.91*Math.cos(a),v+.02,.05,.075,.055,brass,0,-a)
    }
    for(const y of [.35,.59,1.48,1.69,3.72,3.97])f.box(0,y,v+.009,2.73,.065,.067,iron)
    for(const r of [.2,.43,.76,1.18,1.32])ring(4,v+.035,r-.046,r,0,iron)
  }
  function stairs(f){
    // North door, its inner archivolt and the curved apron of the flight.
    f.box(0,2.85,14.49,2.74,2.3,.39,stone)
    ring(4,14.69,0,1.38,0,stone)
    f.box(0,2.84,14.7,1.87,2.32,.04,'#4a3020')
    ring(4,14.73,0,.945,0,'#4a3020')
    for(const [r,t,d,c] of [[.94,.14,14.93,trim],[1.08,.22,14.82,stone],[1.29,.08,14.91,trim]]){
      ring(4,d,r,r+t,d-14.65,c)
      for(const side of sides)f.box(side*(r+t/2),2.85,(14.65+d)/2,t,2.3,d-14.65,c)
    }
    for(const side of sides)for(const y of [2.37,3.37]){
      f.box(side*.44,y,14.74,.74,.86,.054,'#60432d')
      f.box(side*.44,y,14.775,.61,.73,.028,'#492f21')
    }
    for(let i=0;i<11;i++){
      const y=1.87-.17*i,v=16.44+.32*i
      f.box(0,y-.115,i===0?15.42:v-.17,3.04,.23,i===0?2.07:.34,stone)
      f.box(0,y/2-.31,v-.17,3,y+.2,.33,joint)
      if(i>=6){
        const w=1.51+.05*(i-6),r=.21+.208*(i-6)
        const arc=(a,h)=>[w*Math.sin(a),h,v+r*Math.cos(a)]
        strip(20,t=>[arc((t-.5)*pi,y),arc((t-.5)*pi,y-.25)],wall)
        strip(20,t=>[arc((t-.5)*pi,y),[0,y,v-.02]],stone)
      }
    }
    for(const sign of sides){
      const u=sign*1.65
      const path=t=>[u,1.05+.96*(1-t)**2,16.12+3.39*t]
      for(let j=0;j<=10;j++){
        const [a,y,v]=path(j/10)
        if(j>0&&j<10)baluster(a,y-.016,v,.65)
        if(j===10)break
        const [b,h,w]=path((j+1)/10)
        f.beam(a,y+.65,v,b,h+.65,w,.215,stone)
        f.beam(a,y-.21,v,b,h-.21,w,.475,wall)
      }
      for(const [v,y] of [[15.65,2],[16.1,2],[19.52,1.05]]){
        f.box(u,y/2-.14,v,.53,y+.28,.55,wall)
        f.box(u,y+.32,v,.42,.65,.46,stone)
        f.box(u,y+.69,v,.61,.13,.62,trim)
      }
      for(let i=0;i<28;i++){
        const [,y,v]=path((i+1)/29)
        f.box(u*1.046,y/2-.24,v,.066,y+.05,.116,joint)
        f.box(u*1.081,y/2-.24,v,.051,y+.07,.031,iron)
      }
    }
    f.obstacle(0,17.44,3.88,4.87,0)
    f.obstacle(0,20.14,2.65,1.44,0)
    f.footprint(0,17.99,3.88,5.81,0)
  }
  function basement(f,i){
    const gate=i%2===0,r=gate?1.37:1.03,v=gate?15.24:14.82,w=gate?3.04:2.96
    const pier=(w-r)/2,u=r+pier
    if(i<8)f.block(0,0,w*2,v*2,false)
    for(const side of sides){
      f.box(side*u,2.57,v-.735,2*pier,6.64,1.24,joint)
      f.box(side*u,-.06,v-.55,2*pier+.04,1.42,1.16,stone)
      for(let j=0;j<14;j++){
        const y=.65+(j+.5)*.375
        const inner=y>4?r+.61:r
        const split=inner+(w-inner)*(j%2?.64:.35)
        const course=(a,b,k)=>f.box(side*(a+b)/2,y,v-.136,b-a-.026,.344,.273+.02*((k+i+j)%3),rustics[(i+3*j+k)%5])
        course(inner,split,0);course(split,w,1)
      }
      f.box(side*u,3.94,v-.48,2*pier+.075,.127,1.24,stone)
      f.box(side*u,3.83,v-.48,2*pier+.045,.14,1.15,wall)
    }
    // Staggered rustication continues across the spandrels. Each voussoir
    // runs from the curved soffit to the rectangular outer edge of its course.
    const head=(a,d)=>[d*Math.sin(a),4+d*Math.cos(a)]
    const surround=(a)=>Math.min((r+.61)/Math.abs(Math.sin(a)),1.91/Math.cos(a))
    for(let j=0;j<11;j++){
      const a=pi*(j/11-.5),b=a+pi/11,front=v+(j===5?.116:.036)
      const edge=t=>[...head(t,r),front]
      const outer=t=>[...head(t,surround(t)),front]
      const col=j===5?stone:rustics[(i+j)%5]
      strip(5,t=>{const k=a+.006+t*(b-a-.012);return [edge(k),outer(k)]},col)
      strip(5,t=>{const k=a+t*(b-a);return [edge(k),[...head(k,r),v-1.07]]},shade)
    }
    strip(40,t=>{
      const a=pi*(t-.5)
      return [[...head(a,r),v-.04],[...head(a,surround(a)),v-.04]]
    },joint)
    f.box(0,5.91,v-.6,w*2+.06,.115,1.43,shade)
    f.box(0,6.03,v-.6,w*2+.24,.128,1.66,stone)
    if(gate){
      pediment(f,6.39,6.1,v+.24,1.29,1.28)
      if(i===8)stairs(f)
      else{
        grille(f,v-.68)
        for(let j=0;j<3;j++)f.box(0,.19-j*.095,v-.55+j*.255,2.73,.195,.27,shade)
      }
    }else{
      f.box(0,.23,v-.6,2*r,1.79,1.19,stone)
      f.box(0,1.47,v-.72,2*r,.76,.83,wall)
      f.box(0,1.84,v-.55,2*r,.122,.98,stone)
      f.box(0,2.93,v-.97,2*r,2.18,.19,shade)
      ring(4,v-.87,0,r,0,shade)
      ring(4,v-.58,.74,r,.32,wall)
      for(const side of sides)f.box(side*.889,2.91,v-.75,.283,2.19,.35,wall)
    }
  }
  function sashWindow(f,v,y,w,h,nx,ny){
    f.box(0,y+h/2,v-.052,w,h,.105,glass)
    for(let j=0;j<=nx;j++)f.box(w*(j/nx-.5),y+h/2,v+.024,.042,h,.067,sash)
    for(let j=0;j<=ny;j++)f.box(0,y+h*j/ny,v+.025,w,j*2===ny?.076:.042,.07,sash)
  }
  function column(f,u){
    const v=13.98
    f.box(u,7.85,v,1.17,.176,1.17,wall)
    turn([[.57,7.91],[.56,8],[.46,8.065],[.51,8.124],[.485,8.18],[.444,8.22],
      [.448,10.07],[.372,15.68],[.41,15.7],[.41,15.77],[.36,15.82],[.518,16.65],[.6,16.79]],
      stone,18,u,0,v)
    // The capitals carry two tiers of leaves and a projecting corner volute.
    for(let i=0;i<8;i++){
      const a=pi*i/4,s=Math.sin(a),c=Math.cos(a)
      for(let j=0;j<2;j++){
        const r=.39+j*.08,y=15.8+j*.345
        f.beam(u+s*r,y,v+c*r,u+s*(r+.116),y+.33,v+c*(r+.116),.168,wall)
        f.beam(u+s*(r+.116),y+.33,v+c*(r+.116),u+s*(r+.172),y+.26,v+c*(r+.172),.136,stone)
      }
      if(i%2)f.ball(u+s*.694,16.616,v+c*.694,.15,.155,.15,trim)
    }
    f.box(u,16.812,v,1.16,.145,1.16,stone)
  }
  function order(f,i){
    const window=i%2===0
    // Recessed ashlar bays. The architraves overlap the reveals but leave
    // the sashes and back of each blind niche in shadow.
    const face=13.78,back=13.36
    function panel(left,right,low,high){
      const depth=u=>Math.sqrt(face*face-u*u)
      strip(5,t=>{
        const u=left+t*(right-left)
        return [[u,low,depth(u)],[u,high,depth(u)]]
      },wall)
      for(const u of [left,right])quad(shade,[u,low,back],[u,high,back],[u,high,depth(u)],[u,low,depth(u)])
    }
    const w=window?.706:.553
    const end=face*Math.sin(bay/2)
    panel(-end,-w,7.76,16.95);panel(w,end,7.76,16.95)
    panel(-w,w,7.76,8.97);panel(-w,w,10.37,12.18)
    panel(-w,w,window?15.06:14.99,16.95)
    const spiral=i===7||i===9
    if(window){
      sashWindow(f,13.48,8.97,w*2,1.4,3,2)
      sashWindow(f,13.48,12.18,w*2,2.88,3,5)
      for(const d of sides){
        f.box(d*.859,13.64,13.72,.274,3.14,.38,stone)
        f.box(d*.755,13.64,13.9,.068,2.97,.095,trim)
        f.box(d*.867,11.855,13.83,.31,.28,.42,wall)
        f.box(d*.965,15.245,13.88,.21,.51,.33,wall)
      }
      f.box(0,15.309,13.716,1.761,.49,.38,stone)
      f.box(0,15.393,13.94,.8,.31,.156,trim)
      pediment(f,2.52,15.58,14.23,.5,.68)
    }else{
      f.box(0,9.67,13.418,1.16,1.41,.05,shade)
      if(spiral)sashWindow(f,13.465,9.37,.41,.68,1,2)
      strip(10,t=>{
        const a=(t-.5)*pi,x=w*Math.sin(a),v=13.73-.364*Math.cos(a)
        return [[x,12.18,v],[x,14.47,v]]
      },'#bda177')
      ring(14.47,13.59,0,w,0,shade)
      ring(14.47,13.765,w,.85,.24,wall)
      ring(14.47,13.89,w,.698,.224,stone)
      for(const d of sides){
        f.box(d*.622,13.34,13.75,.148,2.36,.28,stone)
        f.box(d*.629,14.43,13.79,.236,.34,.22,trim)
        f.box(d*.629,12.32,13.79,.236,.34,.22,trim)
      }
      if(spiral)ring(14.5,13.605,0,.228,0,glass)
      f.box(0,15.123,13.815,.45,.131,.24,stone)
      for(let j=-5;j<=5;j++){
        const u=j*.163,h=16.25+.23*u*u
        f.box(u,h,13.86,.211,.222,.21,shade,0,.4*u)
        f.box(u,h+.069,13.966,.143,.182,.139,wall,0,.8*u)
      }
    }
    f.box(0,12.117,13.729,window?2.22:1.71,.15,.786,trim)
    for(const d of sides){
      f.box(d*(w+.093),9.66,13.722,.183,1.66,.34,stone)
      for(const h of [9.06,10.32])f.box(d*(w+.137),h,13.771,.246,.21,.336,trim)
      column(f,d*1.995)
    }
    for(const h of [8.89,10.47])f.box(0,h,13.66,2*w+.47,.17,.701,stone)
    f.box(0,10.51,13.986,.866,.18,.109,trim)
    // Square dies directly over the coupled columns, with a short solid
    // return between each pair, and unequal runs of turned balusters.
    for(const d of sides){
      f.box(d*1.991,20.02,13.88,.84,1.59,.84,wall)
      f.box(d*1.991,20.79,13.88,1.036,.135,1.015,trim)
      f.box(d*2.576,20.03,13.788,.535,1.417,.44,wall)
      vase(d*1.991,20.845,13.88,1.37)
    }
    const count=window?10:7
    for(let j=0;j<count;j++){
      const u=((j+.5)/count-.5)*3.12
      baluster(u,19.781,Math.sqrt(14.018**2-u*u),.84)
    }
  }
  function drum(f){
    // Six lights across, arched head and keystone. The original opening is
    // segmental, unlike the round heads of the niches immediately below it.
    sashWindow(f,8.59,19.97,2.1,3.28,6,6)
    for(const d of sides){
      f.box(d*1.183,21.56,8.45,.279,3.42,.57,stone)
      f.box(d*1.11,21.6,8.734,.101,3.33,.146,trim)
      f.beam(0,23.4,8.75,d*1.33,23.23,8.75,.21,stone)
    }
    f.box(0,19.913,8.451,2.73,.16,.819,trim)
    f.box(0,23.412,8.744,.445,.486,.364,stone)
  }
  function buttress(f){
    const outer=t=>8.94+3.41*(1-t)**2,level=t=>19.3+5.14*t
    const arris=(d,t)=>[d*.6,level(t),outer(t)]
    strip(12,t=>[arris(-1,t),arris(1,t)],wall)
    for(const d of sides)strip(12,t=>[[d*.6,level(t),8.15],arris(d,t)],stone)
    for(const [y,w,h,v,c] of [[24.47,1.62,.18,9.2,stone],[24.63,2.03,.165,9.5,trim],
      [24.77,2.1,.095,9.55,lead],[25.3,1.24,1.06,8.99,wall],[25.83,1.38,.145,9.11,stone],
      [26.07,.87,.34,8.95,stone]])f.box(0,y,(v+7.69)/2,w,h,v-7.69,c)
    vase(0,26.24,8.487,1.85)
  }
  function oculus(f){
    const y=29.13,v=8.205
    ring(y,v-.016,0,.692,0,iron,0,2*pi,32)
    ring(y,v,.64,.82,.793,roll,0,2*pi,32)
    ring(y,v+.033,.598,.672,.065,seam,0,2*pi,32)
    ring(y,v+.174,.728,.902,.755,roll,-1.16,1.16)
    for(let j=-5;j<=5;j++)f.box(0,y+.105*j,v+.007,2*Math.sqrt(.6**2-(.105*j)**2),.044,.03,'#745443')
  }
  function lantern(f){
    const v=1.42
    for(const d of sides){
      f.box(d*.438,39.05,v,.332,1.56,.314,lead)
      f.box(d*.484,39.05,v+.113,.153,1.685,.218,roll)
      f.box(d*.484,39.77,v+.12,.225,.126,.253,roll)
      f.beam(d*.64,38.33,1.52,d*.727,37.38,1.77,.219,roll)
    }
    ring(39.412,1.591,.277,.414,.359,lead)
    f.box(0,39.85,1.415,1.24,.326,.315,lead)
    f.box(0,40.018,1.415,1.47,.18,.655,roll)
  }
  // Surface profile in metres from the median EA 1 m returns on annuli,
  // with the lantern and lead rolls separated from the body of the dome.
  const roof=[[8.255,25.75],[8.21,27.22],[8.034,28.714],[7.71,30.069],[7.231,31.46],
    [6.666,32.421],[5.77,33.59],[4.768,34.56],[3.58,35.56],[2.42,36.41],[2.187,36.69]]
  function domePanel(a,b,offset,color){
    function point([r,y],angle){
      return [(r+offset)*Math.sin(angle),y+offset*(y-25.75)/11,(r+offset)*Math.cos(angle)]
    }
    for(let i=1;i<roof.length;i++)quad(color,point(roof[i-1],a),point(roof[i-1],b),point(roof[i],b),point(roof[i],a))
  }
  turn([[14.633,6],[14.633,6.65],[14.36,6.68],[14.36,7.72],[14.44,7.72],
    [14.44,7.794],[13.345,7.794],[13.345,16.91]],wall)
  turn([[13.148,16.85],[14.34,16.85],[14.34,16.982],[14.45,16.982],[14.45,17.16],
    [14.611,17.213],[14.611,17.304],[14.325,17.304],[14.325,18.04],[14.51,18.086],
    [14.51,18.25],[14.98,18.39],[14.98,18.548],[15.24,18.615],[15.24,18.719]],stone)
  turn([[15.24,18.719],[15.24,18.772],[8.12,19.974]],lead)
  turn([[14.353,18.86],[14.353,19.67],[14.201,19.677],[14.201,19.808],[13.776,19.808],[13.776,18.99]],wall)
  turn([[13.767,20.56],[14.267,20.56],[14.267,20.71],[13.767,20.71],[13.767,20.56]],trim)
  for(let j=0;j<144;j++){
    const a=j*pi/72
    m.box(14.65*Math.sin(a),18.249,14.65*Math.cos(a),.214,.184,.473,stone,a)
  }
  turn([[8.35,19.831],[8.35,24.18],[8.46,24.23],[8.46,24.39],[8.683,24.427],[8.683,24.53],
    [8.875,24.577],[8.875,24.716],[8.264,24.716],[8.264,25.684],[8.373,25.702],[8.373,25.855],[8.19,25.855]],wall)
  turn([[2.14,36.643],[2.65,36.643],[2.65,36.819],[2.554,36.835],[2.554,37.114],
    [1.7,37.277],[1.7,38.292],[0,38.292]],lead,40)
  turn([[0,39.981],[1.731,39.981],[1.731,40.193],[1.481,40.193],[1.469,40.55],
    [1.368,40.983],[1.134,41.437],[.764,41.823],[.353,42.028],[.359,42.153],[0,42.29]],lead,32)
  turn([[.291,42.13],[.373,42.164],[.171,42.393],[.117,42.506],[.254,42.616],[.259,42.803],
    [.069,42.998],[.163,43.076],[.057,43.113],[0,43.62]],brass,16)
  // One perimeter for the OS overlay and contact shadow. The alternating
  // faces advance and retreat at the rusticated corners.
  const perimeter=[]
  for(let i=0;i<16;i++){
    if(i%2===0)yield
    yaw=i*bay
    const f=placed(m,0,0,yaw,0)
    for(const k of sides)perimeter.push(world(...f.point(k*(i%2?2.96:3.04),i%2?14.82:15.24)))
    basement(f,i)
    order(f,i)
    if(i%2){
      buttress(f)
      domePanel(-.046,.046,.096,lead)
      for(const d of sides)domePanel(d*.037,d*.053,.18,roll)
    }else{
      drum(f);lantern(f);oculus(f)
      for(let j=-6;j<6;j++){
        const a=j*bay/6,b=(j+1)*bay/6
        domePanel(a,b,0,[lead,'#8a9197','#858e97'][(j+6)%3])
        if(j!==-6)domePanel(a-.00275,a+.00275,.022,seam)
      }
    }
  }
  s.footprints.push(perimeter)
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  for(const {xyz,colors,used} of bands){
    yield
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(xyz.slice(0,used),3))
    geometry.setAttribute('color',new T.BufferAttribute(colors.slice(0,used),3))
    const index=used/3>=65536?new Uint32Array(used/2):new Uint16Array(used/2)
    for(let i=0,j=0;i<used/3;i+=4){
      index[j++]=i;index[j++]=i+1;index[j++]=i+2
      index[j++]=i;index[j++]=i+2;index[j++]=i+3
    }
    geometry.setIndex(new T.BufferAttribute(index,1))
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,material)
    mesh.castShadow=mesh.receiveShadow=true
    m.add(mesh)
  }
}
