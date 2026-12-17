import {site} from '../core/site.js'
import {run,face,shell,pitch,opening,door,arch,sash,stack,stone,trim,slate,iron,brick,pi,sides} from '../districts/central/highSouthStone.js'

// Museum precinct, autumn 1914. OS north 25-inch, checked against
// Earth L20 493,-370 and L21 487,-386 (plan and obliques from S and NW).
// EA DSM minus DTM at 478,-371 gives an 18 m lantern. The present
// chemistry court includes 1929 and 1972 changes, so follow the old plan.
const bath='#cdb993',lead='#737878',dark='#3b4649',red='#974c3b',R=pi/2

// NHLE 1369432. The Abbot’s Kitchen has a square lower storey with
// clipped corner turrets, an octagonal hood and a high ventilating cap.
function kitchen(){
  const g=site(0,0,478.4,-370.8,-.35)
  g.box(0,3.14,0,10.84,8.16,10.84,bath)
  g.block(0,0,10.84,10.84)
  for(const a of [0,R,pi,-R]){
    const f=face(face(g,0,0,a),0,5.42)
    for(const y of [1,4.25,7.23])f.box(0,y,0,10.88,.23,.49,trim)
    for(const x of [-2.88,0,2.88]){
      opening(f,x,2.66,1.64,2.2,2)
      opening(f,x,5.67,1.69,1.76,2)
    }
    f.cyl(4.51,3.44,-.91,1.22,1.22,8.3,stone,8)
    f.cyl(4.51,7.64,-.91,1.32,1.32,.31,trim,8)
    f.cyl(4.51,9.7,-.91,.074,1.46,3.93,slate,8)
    const dormer=face(f,0,-.18)
    pitch(face(dormer,0,-1.12,R),0,8,0,2.58,2.7,2.56,slate,trim)
    dormer.gable(0,8.09,.22,.09,2.13,2.32,dark,R)
    for(let i=-2;i<=2;i++){
      const h=2.14-.66*Math.abs(i)
      dormer.box(i*.35,8.09+h/2,.31,.08,h,.089,trim)
    }
  }
  for(const [y,r,b,h,c] of [[7.5,6.04,6.06,.57,bath],[10.71,1.87,6.28,5.94,slate],
    [13.68,2.12,2.12,.24,lead],[14.37,1.69,1.69,1.21,dark],[15,2.01,2.01,.21,trim],
    [16.43,.15,2.19,2.91,slate],[18.15,.052,.12,.91,iron]]){
    g.cyl(0,y,0,r,b,h,c,8,0,0,pi/8)
  }
  for(let i=0;i<8;i++){
    const f=face(g,0,0,pi/8+i*pi/4)
    f.beam(0,7.76,6.29,0,13.67,1.89,.13,lead)
    f.box(0,14.35,1.76,.17,1.38,.22,trim)
  }
}

// Bay counts on the lost service elevations and roof vents inferred.
function range(a,b,A,B,d,h,r,n,c=bath){
  const f=run(a,b,A,B),rear=shell(f,d,h,r,c,slate)
  for(const g of [f,rear]){
    for(let j=0;j<n;j++){
      const x=g===f?f.w*((j+.5)/n-.5):f.w*(.5-(j+.5)/n)
      if(j===Math.floor(n/2)&&g===f)door(g,x,1.52,2.97)
      else sash(g,x,2.42,Math.min(1.97,.59*f.w/n),2.72)
      if(h>7)opening(g,x,h-2.14,Math.min(2.22,.61*f.w/n),2.71,3)
    }
    g.box(0,h-.51,.08,f.w,.19,.34,trim)
    if(h>7)g.box(0,4.37,.08,f.w,.21,.39,stone)
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*R)
    for(const x of [-d*.23,d*.23]){
      opening(g,x,2.43,d*.22,2.47,2)
      if(h>7)opening(g,x,h-2.14,d*.22,2.65,2)
    }
    g.cyl(0,h+r*.33,.095,.52,.52,.21,trim,16,0,R)
    g.cyl(0,h+r*.33,.23,.38,.38,.091,dark,16,0,R)
  }
  return f
}

function chemistry(){
  kitchen()
  const lab=range(475,-377.41,485.64,-381.35,8.42,8.1,4.02,3)
  stack(lab,-3.56,12.65,-4.21,4,stone)
  const wing=range(502.6,-356.57,488.32,-395.11,7.22,8.64,4.23,10)
  for(const x of [-13,0,13]){
    const g=face(wing,x,0)
    pitch(face(g,0,-1.89,R),0,8.54,0,3.97,3.82,3.67,slate,bath)
    opening(g,0,9.51,1.61,1.38,2,0)
  }
  range(475.08,-386.3,471.62,-395.44,4.32,6.48,2.21,3)
  range(481.56,-354.99,478.37,-364.02,6.54,6.65,2.74,2)
}

// Jackson's 1901 Drapers' gift (JOJ 22 June 1901 p8, NHLE 1047093).
// Eight tall reading-room bays. Omit Worthington's 1933–34 return to
// Parks Road, present on the later OS mosaic. EA ridge 14–16 m.
function library(){
  const f=run(446.9,-328.2,493.3,-344.63)
  const rear=shell(f,11.1,11.46,3.21,'#d2c1a4','#83918b')
  for(const g of [f,rear]){
    for(const y of [.83,4.29,7.41,10.89,11.47])g.box(0,y,.1,f.w+.22,.21,.48,trim)
    for(let i=-4;i<=4;i++){
      const x=i*4.81
      g.box(x,5.24,.16,.57,11.48,.49,bath)
      for(const y of [1.13,4.52,10.53])g.box(x,y,.24,.83,.28,.65,trim)
      if(i===4)continue
      const u=x+2.405
      opening(g,u,2.67,2.93,2.31,3,1)
      opening(g,u,7.41,3.13,5.08,3,3)
      for(let j=-1;j<=1;j++)arch(g,u+j*1.04,9.44,.5,.46,.24,.1)
      arch(g,u,9.87,1.77,.62,.19,.2)
    }
    for(const k of sides){
      const p=face(g,k*21.92,.59)
      p.box(0,5.37,-.25,5.31,12.48,.73,bath)
      for(const y of [.91,4.32,11.64])p.box(0,y,.08,5.44,.29,.52,trim)
      if(k>0&&g===f){
        door(p,0,2.32,3.13)
        arch(p,0,3,1.32,.83,.24,.24)
      }else opening(p,0,2.63,2.75,2.47,3)
      opening(p,0,7.49,3.33,4.78,3,3)
      p.gable(0,11.69,-.43,1.17,2.72,5.47,bath,R)
      for(const j of sides)p.beam(j*2.93,11.72,.25,0,14.57,.25,.24,trim)
      p.cyl(0,12.62,.26,.52,.52,.21,stone,12,0,R)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-5.55,k*R)
    for(const y of [2.6,7.45])for(const x of [-2.59,2.59])opening(end,x,y,3.17,y>5?4.86:2.41,3,2)
  }
}

// The south annexe and glazed connection to the Pitt Rivers follow
// the north sheet. Roof pitch and internal yard elevations approximate.
// Bodleian MU 4, introductory building chronology, JOJ 19 Oct 1901
// pp4e–g for Souttar's Pathological Laboratory. Do not project Warren's
// later school of pathology back onto the earlier small detached ranges.
function courts(){
  const south=range(518.4,-413.7,533.6,-419.14,13.02,7.63,3.05,4)
  for(const x of [-4.06,4.06])stack(south,x,10.91,-6.49,3,brick)
  const link=run(529.44,-428,541.37,-432.4)
  shell(link,8.64,5.86,1.76,stone,'#8d9e9c')
  for(let i=-6;i<=6;i++)for(const k of sides)
    link.box(i*.92,6.79,-4.32+k*2.17,.09,.12,4.78,iron,0,0,k*.39)
  const east=range(553.32,-399.34,543.14,-427.81,12.36,9.53,3.28,7,red)
  for(const x of [-10.22,8.07])stack(east,x,13.32,-6.18,4,red)
  range(562.6,-406.3,552.3,-428.44,7.49,6.11,2.59,5,brick)
  range(545.86,-428.92,543.63,-434.43,5.94,5.52,2.74,2)
  range(535.2,-389.95,529.67,-406.05,5.62,4.41,1.88,4,stone)
  for(const z of [-406,-411])range(519,z,534,z-5.4,3.1,3.56,1.16,5,brick)
  range(522.1,-364.9,513,-389,10.78,8.03,3.57,6,brick)
  range(516,-380.79,526.2,-384.44,8.17,7.61,3.44,3)
  range(512,-389,526,-394.04,4.13,5.61,2.26,4,brick)
  range(546.5,-374.8,542.36,-386.97,7.68,4.65,2.62,3,brick)
  range(561,-372,571,-377.2,5.68,4.07,1.88,3,stone)
  range(617,-435.36,609.19,-450.31,8.92,4.84,2.31,4,brick)
}

// Oxford Chronicle, 9 Oct 1914 p8 records work well under way on
// Waterhouse’s chemistry laboratory. Follow its OS footprint but stop at
// open walls. Scaffold heights, stage of works and materials inferred.
function works(){
  const f=run(575.95,-379.56,630.22,-407.88)
  const w=f.w
  function screen(g,n){
    const bay=w/n
    g.box(0,.16,0,w,2.24,.64,red)
    g.box(0,4.68,0,w,1.21,.64,red)
    g.box(0,4.14,0,w,.22,.79,trim)
    g.block(0,0,w,.64,false)
    for(let i=0;i<=n;i++){
      const x=(i-n/2)*bay
      g.box(x,2.69,0,1.32,3.05,.75,red)
      const h=i<=7?3.28:i<=11?2.11:.64
      g.box(x,5.26+h/2,0,1.32,h,.72,red)
      if(i===n)break
      g.box(x+bay/2,5.39,0,bay,.49,.68,brick)
      if(i<7)g.box(x+bay/2,8.68,0,bay,.61,.69,red)
    }
  }
  screen(f,15)
  screen(face(f,0,-13.5,pi),15)
  for(const k of sides){
    f.box(k*w/2,2,-6.75,.75,6.04,13.5,red)
    f.block(k*w/2,-6.75,.75,13.5,false)
  }
  f.footprint(0,-6.75,w,13.5)
  const wood='#876649'
  for(let i=0;i<=16;i++){
    const x=i*2.69-w/2,h=i<11?10.51:7.5
    for(const z of [.71,2.44])f.cyl(x,h/2-.49,z,.067,.088,h+1,wood,7)
    if(i===16)break
    for(const y of [1.83,4.95,7.97]){
      if(y>h||i===10&&y>7)continue
      f.box(x,y,1.57,.15,.13,2.36,wood)
      f.box(x+1.345,y+.14,1.54,2.69,.14,1.59,'#aa885f')
      f.box(x+1.345,y+1.07,2.44,2.69,.11,.13,wood)
      if(i%2===0)f.beam(x,y+.21,2.49,x+2.69,Math.min(h-.13,y+2.97),2.49,.113,wood)
    }
  }
  f.block(21,-18.46,12,3.38,false)
  for(let i=0;i<9;i++)for(let j=0;j<5;j++)
    f.box(21,.13+i*.215,-17.26-j*.54,11.51,.177,.46,wood)
  range(575,-389,571,-397,7.06,3.64,1.31,2,brick)
}

export function museumLabs(){
  chemistry()
  library()
  courts()
  works()
}
