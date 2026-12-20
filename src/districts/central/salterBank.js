import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,pi,trim,ash,stone,pane,iron,gilt,sides} from '../../architecture/range.js'

// Stephen Salter's two phases, 1901 and 1902–03. The drawing shows the
// pair of side entrances flanking a single broad banking hall window.
// The corner remained two shops, only Nos 2–3 were banking rooms in 1909.
const source='Oxford History, The High 1–5. Jackson’s Oxford Journal, 1 Dec 1900 drawing, c.1920 postcard and 1909 occupiers.'
const limestone=material('ashlar','#d5c7ae'),lead='#53545a',bronze='#4d7166'
const fitting={kind:'sash',lights:2,rows:4,trim,sill:stone}

function bay(model,id,s,w,shop,trade){
  const lights=model.elevation(id+'-bay',face(s,0,.345),{width:w-.34,base:4.475,top:10.385,wall:stone})
  for(const y of [4.36,7.41,10.72,11.13])s.box(0,y,.23,w,.19,.65,trim)
  for(const [j,y] of [5.76,9.1].entries()){
    s.box(0,y,.14,w-.34,2.57,.41,stone)
    lights.opening({...fitting,id:'fan-'+j,kind:'fan',x:0,y,width:1.64,height:2.28,lights:3})
    for(const k of sides){
      lights.opening({...fitting,id:(k<0?'left-':'right-')+j,x:k*1.48,y,width:.89,height:2.28})
      s.cyl(k*.96,y,.42,.087,.087,2.37,trim,8)
      s.box(k*.96,y+.91,.44,.226,.132,.239,trim)
      s.box(0,y+k*1.24,.32,w-.24,.16,.62,trim)
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*.69
    s.box(x,7.41,.57,.62,.55,.11,ash)
    s.box(x,7.4,.65,.326,.326,.107,trim,0,pi/4)
    s.cyl(x,7.4,.74,.093,.093,.091,stone,8,0,pi/2)
  }
  for(const d of sides)for(let j=0;j<14;j++)s.box(d*(w/2-.16),4.65+j*.445,.21,.32,.41,j%2?.39:.55,ash)
  if(shop){
    const f=model.elevation(id,id==='cornmarket'?face(s,0,-.37):s,{width:w,top:4.12})
    f.shop({name:shop,trade,tint:iron,style:'stone',return:'bow',spacing:.61,awning:true})
  }
}
function bankingHall(model,s){
  const ground=model.elevation('front',s,{top:4.12})
  ground.opening({id:'hall',kind:'segmental',x:0,y:2.15,width:4.64,height:2.96,
    lights:5,rows:2,bars:1,rise:.87,trim})
  for(const k of sides){
    const x=k*3.83
    ground.door({id:k<0?'west':'east',x,width:1.68,height:2.56,sill:.134,paint:iron,trim,
      kind:'panelled',paired:true,fanlight:'round',fanHeight:1.03})
    for(const d of sides){
      for(let j=0;j<8;j++)s.box(x+d*1.14,.21+j*.341,.17,.411,.317,.425,ash)
      s.box(x+d*1.14,2.813,.213,.566,.138,.489,trim)
    }
    for(let j=0;j<12;j++){
      const t=pi*(j+.5)/12
      s.box(x+1.157*Math.cos(t),2.79+1.05*Math.sin(t),.164,.273,.359,.312,j===5||j===6?trim:ash,0,t-pi/2)
    }
  }
  for(const y of [.31,1.19])s.box(0,y,.313,4.96,.151,.412,ash)
  for(let i=-7;i<=7;i++)s.cyl(i*.307,.742,.327,.062,.062,.811,iron,8)
  s.sign('LLOYDS   BANK   LIMITED',0,4.24,.79,10.44,.56,iron,gilt)
}

// Scrolled parapets step up to the segmental crowns.
function crown(model,id,s,w,r){
  for(const k of [-1,1]){
    s.box(k*w*.36,11.5,.1,w*.28,1.32,.25,limestone)
    s.beam(k*w*.5,11.57,.34,k*w*.25,12.03,.34,.18,trim)
    s.beam(k*w*.25,12.03,.34,k*w*.16,12.5+r,.34,.18,trim)
    s.box(k*w*.19,11.69+r/2,.12,w*.17,1.59+r,.32,limestone)
  }
  s.box(0,11.71+r/2,.09,w*.32,1.88+r,.36,limestone)
  s.cyl(0,12.57+r,.12,w*.16,w*.16,.39,limestone,24,0,pi/2)
  for(let j=0;j<12;j++){
    const a=j*pi/12,b=a+pi/12
    s.beam(w*.16*Math.cos(a),12.57+r+w*.16*Math.sin(a),.39,w*.16*Math.cos(b),12.57+r+w*.16*Math.sin(b),.39,.15,trim)
  }
  if(r>1){
    const attic=model.elevation(id,face(s,0,.48),{width:6.91,base:11.06,top:12.98,skin:true})
    for(const x of [-2.16,2.16])
      attic.opening({...fitting,id:x<0?'left':'right',kind:'fan',x,y:12.01,width:2.22,height:1.78,lights:4,rows:2})
    s.cyl(0,13.34,.43,.69,.69,.17,trim,24,0,pi/2)
    s.cyl(0,13.34,.56,.47,.47,.13,pane,24,0,pi/2)
  }else{
    const attic=model.elevation(id,face(s,0,.48),{width:2.74,base:11.06,top:12.48,skin:true})
    attic.opening({...fitting,id:'attic',kind:'fixed',x:0,y:11.81,width:2.38,height:1.09,lights:4,rows:2})
  }
}
export function salterBank(yard){
  // Recess the corner three metres from the earlier Savage frontage.
  const s=face(yard,-3.1+4.85,0),side=face(s,-4.85,0,-pi/2)
  const eaves=11.07
  const salter={period:1909,source,base:-.89,eaves,wall:limestone,storeys:4,
    inferred:'Office joinery, parapet relief, shop displays and rear roof.',roof:{kind:'pitched',rise:3.37,cover:lead}}
  const corner=building(s,{...salter,id:'high-street/1',width:9.7,depth:9.69})
  const hall=face(yard,-3.1+14.96,0)
  const bank=building(hall,{...salter,id:'high-street/2-3',width:10.52,depth:17.75})
  corner.part('turret',{kind:'turret',x:-3.85,y:8.48,z:-1,width:3.04,height:16.97})
  // Split at the rear of the Cornmarket shops so that their doors can
  // open into a clear recess. Retain the original return and curved corner.
  for(const [frame,x,z,w,d] of [[hall,-2.49,-8.875,15.54,17.75],[s,-1,-1.5,1.7,3]]){
    frame.box(x,(eaves-.89)/2,z,w,eaves+.89,d,limestone)
    frame.block(x,z,w,d)
  }
  s.box(-2.5,(eaves+3.81)/2,-10.375,4.7,eaves-3.81,14.75,limestone)
  s.box(-2.315,1.46,-10.375,4.33,4.7,14.75,limestone)
  s.block(-2.315,-10.375,4.33,14.75)
  // Return of the northern party wall follows the last Cornmarket plot.
  s.box(.33,4.63,-17.87,10.36,10.7,.74,limestone,.072)
  s.obstacle(.33,-17.87,10.36,.74,.072)
  // The roof over the banking hall continues over the corner shops.
  pitch(hall,-3.34,eaves,-8.875,17.24,17.75,3.37,lead,limestone)
  // Negative x runs north along Cornmarket, from the turret to No. 1A.
  pitch(side,-6.35,eaves,-2.55,6.7,5.1,2.71,lead,limestone)
  // The rear lights follow the splayed party wall above the court.
  const rear=corner.elevation('rear',face(face(s,.33,-17.87,pi+.072),0,.37),{width:10.36,top:9.98})
  for(let j=-1;j<=1;j++)for(const [i,y] of [2,5.8,8.93].entries())
    rear.opening({...fitting,id:'floor-'+i+'-'+(j+2),x:2.57*j,y,width:1.13,height:i?1.52:1.97})
  for(const [id,f,x,shop,trade] of [['front',s,1.79,'CARFAX TOBACCO CO.','cigars'],['cornmarket',side,-6.64,'H. SAMUEL   •   JEWELLER','silver']]){
    const plane=face(f,x,0)
    bay(corner,id,plane,6.15,shop,trade)
    crown(corner,id+'-attic',plane,6.15,.51)
  }
  // Oxford History, Cornmarket 1 and 1A. Samuel at No. 1 (1905–16).
  // No. 1A retained the 1876 half-timbering of the former Jolly Farmers.
  const timber=face(side,-13.69,.18)
  const inn=building(timber,{...salter,id:'cornmarket/1a',source:'Oxford History, Cornmarket 1 and 1A. Former Jolly Farmers, 1876. Vivian’s stationers in 1901 and c.1915.',
    width:8.02,depth:5.39,eaves:11,wall:material('render',trim),roof:{kind:'gable',rise:3.48,cover:lead}})
  const front=inn.elevation('front',face(timber,0,-.55))
  timber.box(0,7.37,0,8.02,7.32,.46,trim)
  timber.gable(0,11,.02,.52,3.48,8.02,trim,pi/2)
  timber.gable(0,11,-5.21,.18,3.48,8.02,limestone,pi/2)
  for(const k of [-1,1]){
    timber.beam(0,14.48,.38,k*4.02,11,.38,.25,iron)
    timber.box(k*2.02,12.74,-2.41,5.57,.16,5.8,lead,0,-k*.71)
    timber.beam(k*2.89,11,.29,k*1.39,12.91,.29,.15,iron)
  }
  for(const y of [3.73,6.58,9.41,11])timber.box(0,y,.32,7.99,.2,.25,iron)
  for(let i=-3;i<=3;i++)timber.box(i*1.26,7.4,.31,.15,7.32,.17,iron)
  const windows=inn.elevation('casements',face(timber,0,.705),{base:4.05,top:11.235,wall:iron})
  for(const [i,x] of [-2.47,0,2.47].entries())for(const [j,y] of [5.12,7.97,10.18].entries()){
    timber.box(x,y,.44,2.17,2.11,.53,iron)
    windows.opening({...fitting,id:'light-'+i+'-'+j,kind:'casement',x,y,width:1.93,height:1.72,lights:3,rows:2})
  }
  front.shop({name:'VIVIAN   •   STATIONER',trade:'stationer',spacing:.54,tint:iron})
  const loft=inn.elevation('gable',face(timber,0,.455),{width:1.7,base:11.3,top:13.11,skin:true})
  loft.opening({...fitting,id:'loft',x:0,y:12.21,width:1.13,height:1.52})
  for(const k of sides)bay(bank,k<0?'west':'east',face(hall,k*2.63,0),5.26)
  bankingHall(bank,hall)
  crown(bank,'attic',hall,10.52,1.5)
  s.cyl(-1.85,5.17,-3,3,3,11.89,limestone,24)
  s.block(-2.9,-1.95,2.88,2.88)
  const turret=face(s,-3.85,-1,-pi/4)
  turret.box(0,1.87,.091,2.99,4.2,.602,ash)
  const lobby=corner.elevation('corner',face(turret,0,.392),{width:2.99,top:3.97})
  lobby.door({id:'entrance',kind:'glazed',paired:true,width:1.63,height:2.53,fanlight:'square',fanHeight:.61,paint:iron,trim})
  for(const d of [-1,1])turret.cyl(d*1.03,1.89,.441,.157,.157,3.95,trim,8)
  turret.cyl(0,8.63,-.19,1.52,1.52,9.67,limestone,8)
  for(const y of [4.26,7.38,10.63,13.46])turret.cyl(0,y,-.19,1.88,1.88,.26,trim,8)
  for(const d of [-1,0,1]){
    const plane=face(face(turret,0,-.19,d*pi/4),0,1.676)
    const f=corner.elevation('turret-'+(d+2),plane,{width:1.389,top:13.46,base:4.26,skin:true})
    for(const [j,y] of [5.75,9.12,12.12].entries())
      f.opening({...fitting,id:'light-'+j,x:0,y,width:1.13,height:1.97,rows:2})
  }
  for(const [y,r,R,h] of [[13.97,1.11,1.78,.85],[14.78,.94,1.11,.78],[15.47,.16,1.08,.61],[16.35,.045,.045,1.19]])turret.cyl(0,y,-.19,r,R,h,bronze,8)
  turret.ball(0,16.97,-.19,.123,.123,.123,gilt)
}
