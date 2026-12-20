import {face,pitch,sash,pi,trim,ash,stone,pane,iron,gilt} from '../../architecture/range.js'

// Stephen Salter's two phases, 1901 and 1902–03. Oxford History,
// The High 1–5: Jackson's Oxford Journal, 1 Dec 1900 drawing, the c.1920
// postcard and 2018 photograph. Only Nos 2–3 were banking rooms in 1909.
// Office joinery, mouldings, shop lettering and the rear roof are inferred.
const limestone='#d5c7ae',lead='#53545a',bronze='#4d7166'
function archLight(s,x,y,r){
  s.cyl(x,y,.38,r,r,.13,pane,24,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/12,b=a+pi/12
    s.beam(x+r*Math.cos(a),y+r*Math.sin(a),.47,x+r*Math.cos(b),y+r*Math.sin(b),.47,.14,trim)
    if(i%3===0)s.beam(x,y,.46,x+r*Math.cos(a),y+r*Math.sin(a),.46,.048,trim)
  }
}
function bay(s,w,shop){
  for(const y of [4.36,7.41,10.72,11.13])s.box(0,y,.23,w,.19,.65,trim)
  for(const y of [5.76,9.1]){
    s.box(0,y,.14,w-.34,2.57,.41,stone)
    archLight(s,0,y+.34,.82)
    for(const x of [-1.48,0,1.48]){
      const width=x===0?1.64:.89
      s.box(x,y-.41,.41,width,1.46,.14,pane)
      for(const d of [-1,1])s.box(x+d*width/6,y-.41,.51,.045,1.48,.05,trim)
      s.box(x,y+.33,.49,width,.084,.15,trim)
      if(x)s.box(x,y+.77,.41,width,.74,.13,pane)
    }
    for(const x of [-.96,.96])s.cyl(x,y,.53,.074,.093,2.37,trim)
    for(const dy of [-1.24,1.24])s.box(0,y+dy,.32,w-.24,.16,.62,trim)
  }
  for(let j=-2;j<=2;j++){
    const x=j*.69
    s.box(x,7.41,.57,.62,.55,.11,ash)
    s.ball(x,7.4,.65,.22,.21,.11,trim)
    s.ball(x,7.4,.74,.087,.1,.059,stone)
  }
  for(const d of [-1,1])for(let j=0;j<14;j++)s.box(d*(w/2-.16),4.65+j*.445,.21,.32,.41,j%2?.39:.55,ash)
  if(shop){
    s.box(0,1.92,.11,w-.28,4.12,.29,iron)
    s.box(0,1.92,.28,w-.55,2.47,.13,{display:pane})
    for(let j=-3;j<=3;j++)s.box(j*w/8,1.92,.39,.064,2.54,.067,trim)
    s.sign(shop,0,3.58,.34,w-.26,.49,iron,gilt)
    s.box(0,3.15,1.04,w-.34,.09,1.94,trim,0,0,.42)
    s.box(0,2.69,1.92,w-.34,.22,.09,ash)
  }else{
    archLight(s,0,2.49,1.36)
    s.box(0,1.23,.36,2.69,2.54,.2,iron)
    for(let j=-2;j<=2;j++)s.box(j*.47,1.55,.5,.051,2.23,.05,ash)
    for(const d of [-1,1])for(let j=0;j<8;j++)s.box(d*1.73,.21+j*.341,.34,.61,.31,.61,ash)
  }
}

// Scrolled parapets step up to the segmental crowns.
function crown(s,w,r){
  for(const k of [-1,1]){
    s.box(k*w*.36,11.5,.1,w*.28,1.32,.25,limestone)
    s.beam(k*w*.5,11.57,.34,k*w*.25,12.03,.34,.18,trim)
    s.beam(k*w*.25,12.03,.34,k*w*.16,12.5+r,.34,.18,trim)
    s.box(k*w*.19,11.69+r/2,.12,w*.17,1.59+r,.32,limestone)
  }
  s.box(0,11.71+r/2,.09,w*.32,1.88+r,.36,limestone)
  s.cyl(0,12.57+r,.12,w*.16,w*.16,.39,limestone,28,0,pi/2)
  for(let j=0;j<12;j++){
    const a=j*pi/12,b=a+pi/12
    s.beam(w*.16*Math.cos(a),12.57+r+w*.16*Math.sin(a),.39,w*.16*Math.cos(b),12.57+r+w*.16*Math.sin(b),.39,.15,trim)
  }
  if(r>1){
    for(const x of [-2.16,2.16])archLight(s,x,11.63,1.11)
    s.cyl(0,13.34,.43,.69,.69,.17,trim,20,0,pi/2)
    s.cyl(0,13.34,.56,.47,.47,.13,pane,20,0,pi/2)
  }else{
    s.box(0,11.76,.38,2.38,1.09,.15,pane)
    for(let j=-2;j<=2;j++)s.box(j*.55,11.76,.51,.079,1.11,.09,trim)
  }
}
export function salterBank(yard){
  // Recess the corner three metres from the earlier Savage frontage.
  const s=face(yard,-3.1,0),side=face(s,0,0,-pi/2)
  const eaves=11.07
  for(const [x,z,w,d] of [[11.62,-8.875,17.24,17.75],[1.5,-10.375,3,14.75]]){
    s.box(x,(eaves-.89)/2,z,w,eaves+.89,d,limestone)
    s.block(x,z,w,d)
  }
  // Return of the northern party wall follows the last Cornmarket plot.
  s.box(5.18,4.63,-17.87,10.36,10.7,.74,limestone,.072)
  s.obstacle(5.18,-17.87,10.36,.74,.072)
  pitch(s,11.62,eaves,-8.875,17.24,17.75,3.37,lead,limestone)
  // Negative x runs north along Cornmarket, from the turret to No. 1A.
  pitch(side,-6.35,eaves,-2.55,6.7,5.1,2.71,lead,limestone)
  for(let j=4;j<7;j++)for(const y of [2,5.8,9.04])sash(face(s,11,-17.75,pi),2.57*(j-3),y,1.26,1.95,2)
  for(const f of [side,s]){
    bay(face(f,f===s?6.64:-6.64,0),6.15,f===s?'CARFAX TOBACCO CO.':'H. SAMUEL   •   JEWELLER')
    crown(face(f,f===s?6.64:-6.64,0),6.15,.51)
  }
  // Oxford History, Cornmarket 1 and 1A. Samuel at No. 1 (1905–16).
  // No. 1A retained the 1876 half-timbering of the former Jolly Farmers.
  const timber=face(side,-13.69,.18)
  timber.box(0,5.21,0,8.02,11.64,.46,trim)
  timber.gable(0,11,.02,.52,3.48,8.02,trim,pi/2)
  timber.gable(0,11,-5.21,.18,3.48,8.02,limestone,pi/2)
  for(const k of [-1,1]){
    timber.beam(0,14.48,.38,k*4.02,11,.38,.25,iron)
    timber.box(k*2.02,12.74,-2.41,5.57,.16,5.8,lead,0,-k*.71)
    timber.beam(k*2.89,11,.29,k*1.39,12.91,.29,.15,iron)
  }
  for(const y of [3.73,6.58,9.41,11])timber.box(0,y,.32,7.99,.2,.25,iron)
  for(let i=-3;i<=3;i++)timber.box(i*1.26,7.4,.31,.15,7.32,.17,iron)
  for(const x of [-2.47,0,2.47])for(const y of [5.12,7.97,10.18]){
    timber.box(x,y,.44,2.17,2.11,.53,iron)
    timber.box(x,y,.73,1.93,1.82,.13,pane)
    timber.box(x,y+.24,.81,2.05,.097,.12,trim)
    for(const d of [-1,1])timber.box(x+d*.34,y,.81,.071,1.83,.12,trim)
  }
  timber.box(0,1.48,.31,7.86,3.89,.29,iron)
  for(const k of [-1,1]){
    timber.box(2.25*k,1.67,.52,2.88,2.16,.21,{display:pane})
    for(let j=-2;j<=2;j++)timber.box(2.25*k+j*.57,1.71,.66,.062,2.29,.11,ash)
  }
  timber.sign('1A    CORNMARKET',0,3.14,.54,6.33,.53,iron,gilt)
  sash(face(timber,0,.29),0,12.21,1.39,1.57,2)
  for(const x of [12.32,17.58])bay(face(s,x,0),5.26,'')
  s.sign('LLOYDS   BANK   LIMITED',14.96,4.24,.79,10.44,.56,iron,gilt)
  crown(face(s,14.96,0),10.52,1.5)
  s.cyl(3,5.17,-3,3,3,11.89,limestone,24)
  s.block(1.95,-1.95,2.88,2.88)
  const turret=face(s,1,-1,-pi/4)
  turret.box(0,1.87,.21,2.99,4.2,.84,ash)
  turret.box(0,1.51,.68,1.76,3.22,.19,iron)
  for(const d of [-1,1])turret.cyl(d*1.03,1.89,.77,.15,.21,3.95,trim)
  turret.cyl(0,8.63,-.19,1.52,1.52,9.67,limestone,8)
  for(const y of [4.26,7.38,10.63,13.46])turret.cyl(0,y,-.19,1.77,1.72,.26,trim,8)
  for(const d of [-1,0,1]){
    const f=face(turret,0,-.19,d*pi/4)
    for(const y of [5.75,9.12,12.12]){
      f.box(0,y,1.53,1,1.87,.14,pane)
      f.box(0,y,1.62,.07,1.87,.06,trim)
      f.box(0,y,1.63,1.04,.069,.07,trim)
    }
  }
  for(const [y,r,R,h] of [[13.97,1.11,1.78,.85],[14.78,.94,1.11,.78],[15.47,.16,1.08,.61],[16.35,.045,.045,1.19]])turret.cyl(0,y,-.19,r,R,h,bronze,8)
  turret.ball(0,16.97,-.19,.123,.123,.123,gilt)
}
