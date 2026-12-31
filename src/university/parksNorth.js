import {framedSash,stoneWindow} from '../core/sash.js'
import {electricalLaboratory} from './electricalLaboratory.js'
import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'
import {tree} from '../landscape/trees.js'

// Deane's Clarendon Laboratory and the first museum laboratories. OS revised
// c.1898, plate 2.2 in Insall's Townsend Building heritage assessment.
// Heights from EA 1 m surface minus terrain where fabric survives. Site
// c.1914, including Jackson’s 1910 building on former parkland.
export function parksNorth(s){
  electricalLaboratory(s)
  const ash='#c3ae8b',trim='#dfd1b3',brick='#a46048',pane='#394346',slate='#626064'
  const D=[-1,1],pi=Math.PI
  function plot(x,z,a=.342){return placed(s.level(x,z),x,z,a,0)}
  function sash(f,x,y,w,h,pointed){
    if(pointed){
      const rise=w*.42
      stoneWindow(f,x,y+rise/2,w,h+rise,2,trim,pane,{kind:'pointed',rise})
    }else{
      framedSash(f.box,x,y,0,w,h,pane,trim,trim,2,2)
      f.box(x,y+h/2+.092,.027,w+.222,.179,.169,trim)
    }
  }
  function block(f,w,d,h,r,n,m,c=ash){
    masonry(f,0,h/2-.51,0,w,h+1.02,d,c,0,c===brick?'brick':'ashlar')
    f.block(0,0,w,d)
    f.box(0,.11,0,w+.27,1.33,d+.27,'#a28e74')
    f.box(0,h-.21,0,w+.47,.38,d+.47,trim)
    for(const k of D)f.gable(k*(w/2-.1),h,0,.21,r,d,c)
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
  // The short wings turn across the ends of the two longer ranges.
  // Set the cheek against the end, stop the cross wall at the long face
  // and run the ridge back into the higher roof. Dimensions and sash
  // stations derived from the former full rectangles.
  function crossWing(parent,half,depth,x,front,back,w,h,r,c){
    const k=Math.sign(x),side=Math.sign(front),pointed=c===brick
    const p=placed(parent,x,front,side<0?pi:0,0)
    const meet=Math.abs(front)-depth,span=Math.abs(front-back)
    const extra=Math.abs(x)+w/2-half
    function wall(u,z,a,d){
      masonry(p,u,h/2-.51,z,a,h+1.02,d,c,0,pointed?'brick':'ashlar')
      p.block(u,z,a,d)
    }
    wall(0,-meet/2,w,meet)
    wall(k*side*(w-extra)/2,-(span+meet)/2,extra,span-meet)
    p.box(0,.066,-meet/2,w+.143,1.208,meet+.167,'#a28e74')
    p.gable(0,h,-.11,.22,r,w,c,pi/2)
    for(const t of D){
      const edge=placed(p,t*w/2,0,t*pi/2,0)
      const run=t===k*side?span:meet
      p.box(t*w/2,h-.147,-run/2,.237,.244,run+.117,trim)
      p.box(t*w/4,h+r/2,-span/2,Math.hypot(r,w/2)+.184,.144,span+.33,slate,0,-t*Math.atan2(2*r,w))
      p.beam(t*w/2,h,.113,0,h+r,.113,.178,trim)
      for(const y of [h*.287,h*.743]){
        if(w>4)sash(p,t*w*.231,y,w*.274,h*.269,pointed)
        if(run>3.81)for(const a of [.246,.739])sash(edge,t*run*a,y,1.319,h*.286,pointed)
      }
    }
    p.box(0,h+r+.051,-span/2,.208,.131,span+.359,trim)
  }
  const physiology=plot(470.72,-462.99)
  block(physiology,23.54,8.51,8.73,2.62,6,2,brick)
  crossWing(physiology,11.77,4.255,-11.639,5.937,-1.974,4.29,6.21,1.67,brick)
  crossWing(physiology,11.77,4.255,10.744,5.735,-2.586,5.37,7.22,2.19,brick)
  const north=plot(462.41,-487.63)
  block(north,18.73,7.82,8.91,2.62,5,2)
  crossWing(north,9.365,3.91,-7.65,-13.304,3.866,5.17,6.35,1.86,ash)
  block(plot(455.82,-478.36,-1.23),7.03,3.39,4.38,1.53,2,0)
  block(plot(498.13,-492.39,-1.23),39.56,9.29,11.73,4.47,11,2,brick)
  block(plot(483.92,-504.11),15.04,7.94,10.55,3.43,4,1,brick)
  block(plot(488.68,-480.77,-1.23),15.48,6.55,8.73,2.53,4,1,brick)
  // 1907 plan and 1911 OS, Insall Townsend report plates 2.3, 2.8.
  // Pitt Rivers conservation plan (2012), annexe 1. Morphology and
  // Zoology, 1898–1901. The side and back windows are inferred.
  block(plot(424.4,-519.35),32.93,8.36,12.35,3.57,8,2,brick)
  block(plot(420.64,-505.48,-1.23),18.39,8.73,10.97,3.29,5,2,brick)
  block(plot(432.88,-509.67,-1.23),18.41,15.78,10.97,4.79,5,3,brick)
  block(plot(447.31,-522.56,-1.23),17.66,3.11,3.26,1.11,6,1)
  // Physiology's new east wing. OS marks the narrow link on its
  // southern extremity and the angular service yard on the west.
  block(plot(536.05,-507.93,-1.23),33.24,18.23,10.32,4.28,8,4,brick)
  block(plot(522.45,-485.71),13.91,11.72,8.35,3.11,4,2,brick)
  block(plot(512.58,-480.22),7.05,3.98,5.34,1.48,2,1)
  block(plot(467.06,-475.99),10.48,3.93,4.38,1.04,3,1)
  block(plot(475.85,-483.44,-1.23),10.25,3.24,4.83,1.74,3,0)
  block(plot(482.68,-513.93),11.54,6.97,7.44,2.04,3,2,brick)
  // Gate and boundary of the recreation ground
  function run(pts,fn){
    for(let j=1;j<pts.length;j++){
      const [x,z]=pts[j-1],[X,Z]=pts[j]
      fn((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),Math.atan2(z-Z,X-x))
    }
  }
  function rail(...pts){
    run(pts,(x,z,d,a)=>{
      const f=plot(x,z,a)
      for(const y of [.45,1.12])f.box(0,y,0,d,.075,.076,'#3c3930')
      for(let i=0;i<=Math.ceil(d/2.2);i++)f.box(d*(i/Math.ceil(d/2.2)-.5),.43,0,.113,1.91,.117,'#443c2d')
      f.block(0,0,d,.113)
    })
  }
  rail([386,-456],[380,-479],[379,-482])
  rail([376,-489],[371,-506],[365,-523],[351,-545],[323,-568])
  rail([347,-559],[373,-574])
  rail([380,-578],[428,-595],[456,-605],[470,-579])
  for(const k of D){
    const p=plot(377.9+k*.93,-485.53+k*3.01)
    masonry(p,0,1.11,0,.79,3.17,.79,ash,0,'ashlar')
    p.box(0,2.66,0,1.01,.19,1.01,trim)
    p.ball(0,3.09,0,.33,.37,.33,trim)
    p.block(0,0,.84,.84)
  }
  for(const [x,z,h] of [[391,-456,9],[388,-468,8],[383,-499,7],[373,-523,8],[353,-550,11],[342,-561,9],[378,-531,7],[387,-535,8],[411,-543,7],[436,-548,10],[442,-536,11],[456,-563,12],[473,-537,10],[481,-538,8],[502,-535,10],[513,-526,14],[526,-531,11],[553,-503,12],[549,-496,11],[437,-490,7],[444,-496,9],[467,-507,10],[449,-477,6],[471,-479,5]])tree(s,x,z,h)
}
