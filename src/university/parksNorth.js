import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// Deane's Clarendon Laboratory and the first museum laboratories. OS revised
// c.1898, plate 2.2 in Insall's Townsend Building heritage assessment.
// Heights from EA 1 m surface minus terrain where fabric survives. The
// later Electrical Laboratory and twentieth-century physics ranges are absent.
export function parksNorth(s){
  const ash='#c3ae8b',trim='#dfd1b3',brick='#a46048',pane='#394346',slate='#626064'
  const D=[-1,1],pi=Math.PI
  function plot(x,z,a=.342){return placed(s.level(x,z),x,z,a,0)}
  function sash(f,x,y,w,h,pointed){
    f.box(x,y,.082,w+.25,h+.21,.194,trim)
    f.box(x,y,.194,w,h,.077,pane)
    for(const k of D)f.box(x,y+k*h/6,.251,w,.065,.043,trim)
    f.box(x,y,.252,.069,h,.05,trim)
    f.box(x,y-h/2-.09,.168,w+.45,.16,.42,trim)
    if(pointed){
      f.gable(x,y+h/2,.19,.09,w*.42,w,pane,pi/2)
      for(const k of D)f.beam(x+k*w/2,y+h/2,.21,x,y+h/2+w*.46,.21,.19,trim)
    }else f.box(x,y+h/2+.11,.112,w+.35,.21,.33,trim)
  }
  function block(f,w,d,h,r,n,m,c=ash){
    masonry(f,0,h/2-.51,0,w,h+1.02,d,c,0,c===brick?'brick':'ashlar')
    f.block(0,0,w,d)
    f.box(0,.11,0,w+.27,1.33,d+.27,'#a28e74')
    f.box(0,h-.21,0,w+.47,.38,d+.47,trim)
    f.gable(0,h,0,w,r,d,c)
    for(const k of D){
      f.box(0,h+r/2,k*d/4,w+.16,.19,Math.hypot(r,d/2)+.21,slate,0,0,k*Math.atan2(2*r,d))
      f.box(0,h,k*d/2,w+.21,.216,.39,'#564e44')
      for(const j of D)f.beam(k*w/2,h,j*d/2,k*w/2,h+r,0,.23,trim)
      const a=placed(f,0,k*d/2,k===1?0:pi,0)
      const floors=h>=10?3:h>=6?2:1
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*w/n
        for(let j=0;j<floors;j++){
          if(i===Math.floor(n/2)&&j===0){
            a.box(x,1.39,.099,1.6,2.97,.24,'#533929')
            a.box(x,2.93,.14,1.91,.21,.32,trim)
            a.box(x,.132,.51,1.91,.32,.95,trim)
          }else sash(a,x,(j+.56)*h/floors,Math.min(1.74,w/n*.52),h/floors*.52,c===brick)
        }
      }
      for(let j=1;j<floors;j++)a.box(0,j*h/floors,.06,w,.175,.32,trim)
      for(const u of [-w/2+.27,w/2-.27])a.box(u,h*.48,.02,.49,h,.51,trim)
      if(m){
        const end=placed(f,k*w/2,0,k*pi/2,0)
        for(let i=0;i<m;i++)for(let j=0;j<floors;j++)sash(end,(i+.5-m/2)*d/m,(j+.56)*h/floors,1.33,h/floors*.53,c===brick)
        if(r>3.2)end.cyl(0,h+1.29,.113,.71,.71,.21,pane,14,0,pi/2)
      }
    }
    f.box(0,h+r,0,w+.23,.172,.24,trim)
  }
  // Seven bays towards Keble, three on the return. The lower centre of
  // the original plan is flanked by the two higher laboratory ranges.
  const clar=plot(415.14,-466.54)
  for(const k of D){
    const wing=placed(clar,k*9.56,0,-pi/2,0)
    block(wing,24.46,9.38,13.24,1.04,7,3)
    for(const j of D)wing.box(0,13.57,j*4.66,24.64,.81,.31,'#aa9879')
    for(const u of [-8.56,8.56])wing.box(u,6.43,4.73,.52,13.52,.61,trim)
  }
  block(placed(clar,0,0,-pi/2,0),23.24,9.78,7.69,1.39,6,3)
  clar.box(0,9.21,0,4.87,.52,11.51,'#909b99')
  for(let i=-4;i<=4;i++)clar.box(0,9.51,i*1.24,4.97,.083,.077,slate)
  const lodge=plot(390.04,-480.25)
  block(lodge,10.48,6.53,4.46,2.93,3,2)
  lodge.box(-2.19,6.13,0,1.12,4.08,.76,brick)
  lodge.box(-2.19,8.19,0,1.34,.19,.93,trim)
  // Connectors around the small chemical courts. The Physiology Laboratory
  // retains the L-shaped 1880s plan before the later north extensions.
  block(plot(441.62,-463.11),9.42,8.64,9.62,2.11,3,1)
  block(plot(435.03,-461.01),5.43,3.68,4.11,1.22,2,0)
  block(plot(447.89,-454.16,-1.23),9.71,3.26,4.49,1.14,3,0)
  block(plot(470.72,-462.99),23.54,8.51,8.73,2.62,6,2,brick)
  block(plot(460.42,-457.22,-1.23),7.91,4.29,6.21,1.67,2,0,brick)
  block(plot(481.37,-465.11,-1.23),8.32,5.37,7.22,2.19,2,0,brick)
  block(plot(462.41,-487.63),18.73,7.82,8.91,2.62,5,2)
  block(plot(455.82,-478.36,-1.23),7.03,3.39,4.38,1.53,2,0)
  block(plot(498.13,-492.39,-1.23),39.56,9.29,11.73,4.47,11,2,brick)
  block(plot(483.92,-504.11),15.04,7.94,10.55,3.43,4,1,brick)
  block(plot(488.68,-480.77,-1.23),15.48,6.55,8.73,2.53,4,1,brick)
  // Curving park walks through the pre-expansion recreation ground
  function run(pts,fn){
    for(let j=1;j<pts.length;j++){
      const [x,z]=pts[j-1],[X,Z]=pts[j]
      fn((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),Math.atan2(z-Z,X-x))
    }
  }
  function path(w,...pts){
    run(pts,(x,z,d,a)=>s.box(x,.054,z,d+.56,.124,w,'#bca989',a))
  }
  function rail(...pts){
    run(pts,(x,z,d,a)=>{
      const f=plot(x,z,a)
      for(const y of [.45,1.12])f.box(0,y,0,d,.075,.076,'#3c3930')
      for(let i=0;i<=Math.ceil(d/2.2);i++)f.box(d*(i/Math.ceil(d/2.2)-.5),.43,0,.113,1.91,.117,'#443c2d')
      f.block(0,0,d,.113)
    })
  }
  for(let z=-638;z< -490;z+=2){
    const left=z< -552?356+(z+552)*1.14:356+(z+552)*.465
    const right=z< -525?559:z< -510?474:437-(z+510)*2.27
    s.box((left+right)/2,.005,z,right-left,.112,2,z%6?'#77864b':'#78884d')
  }
  path(3.51,[379,-488],[391,-501],[413,-515],[434,-524],[462,-530],[481,-532],[501,-527],[530,-509],[544,-488])
  path(2.6,[441,-507],[422,-514],[417,-518],[424,-521])
  path(2.82,[384,-495],[392,-513],[402,-542],[406,-567],[403,-586],[393,-610],[375,-640])
  path(2.54,[381,-553],[404,-547],[439,-545],[467,-548],[486,-546],[509,-532],[533,-507])
  rail([386,-456],[380,-479],[379,-482])
  rail([376,-489],[371,-506],[365,-523],[351,-545],[323,-568])
  rail([394,-486],[440,-503],[481,-522])
  for(const k of D){
    const p=plot(377.9+k*.93,-485.53+k*3.01)
    masonry(p,0,1.11,0,.79,3.17,.79,ash,0,'ashlar')
    p.box(0,2.66,0,1.01,.19,1.01,trim)
    p.ball(0,3.09,0,.33,.37,.33,trim)
    p.block(0,0,.84,.84)
  }
  for(const [x,z,h] of [[391,-456,9],[388,-468,8],[383,-499,7],[373,-521,10],[369,-531,9],[353,-550,11],[342,-561,9],[386,-551,9],[396,-553,13],[412,-549,8],[431,-551,10],[446,-541,11],[456,-563,12],[473,-537,10],[481,-542,8],[502,-535,10],[512,-521,14],[529,-520,11],[538,-503,12],[546,-496,11],[432,-494,7],[444,-498,9],[467,-507,10],[449,-477,6],[470,-480,5]])tree(s,x,z,h)
}
