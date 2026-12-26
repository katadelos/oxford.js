import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {path} from '../../landscape/cover.js'
import {crossGable} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {hip} from '../../architecture/hipped.js'
import {throughRange} from '../../architecture/passage.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,pitch,stack,trim,pi,sides,iron,gradedSill} from '../../architecture/range.js'

const rubble=material('rubble','#c4b296'),stoneSlate='#827766',brick='#925a45',oak='#493325',green='#264739'
const period=1905
const inferred='OS SP3509 street divisions, heights and rear openings approximate. Paint, stock and ground joinery conjectural.'

function windowAt(f,id,x,y,width,height,lights=2,rows=3,kind='sash'){
  f.opening({id,kind,x,y,width,height,lights,rows})
}

// Keep the sash cill above the stone slates. The cheek starts
// behind the cut leaf and dies where its ridge meets the main roof.
function dormer(f,x,h,width=1.32,slope=.66){
  const g=face(f,x,-.54)
  const foot=h+.54*slope,top=foot+1.39,d=1.96/slope
  g.box(0,foot+.614,-d/2-.08,width,1.552,d-.16,rubble)
  pitch(face(g,0,-d/2,pi/2),0,top,0,d,width,.57,stoneSlate,rubble)
  const sash=f.elevation('dormer-'+x,g,{width,base:foot-.162,top,wall:rubble,skin:true})
  windowAt(sash,'light',0,foot+.72,width-.31,1.14,2,2)
  for(const k of sides)g.beam(k*(width/2+.031),top,.082,0,top+.61,.082,.096,trim)
}

function threshold(f,id,x,width,height,paint,options={}){
  const sill=gradedSill(f,x,width,.111)
  f.door({id,x,width,height,sill,paint,...options})
  f.box(x,sill-.27,.12,width+.14,.527,.379,trim)
}

// Leicester p16445coll4/180080 p.613 lists the Royal Oak on High Street.
// NHLE 1213265, No.17. POX0571973 and courtyard POX0571972 (1974).
// Retain the C19 sash dormers and timber-headed carriage way. The
// rendered bar projection is C20, so the earlier bar line is inferred.
function royalOak(){
  const s=run(-15394.79,-3331.98,-15392.5,-3339.5)
  const d=8.58,h=5.66,r=2.83,w=s.w,clear=2.94,post=.24,head=2.83
  const gate=post-w/2+clear/2,bar=(post+clear)/2
  const {ends}=throughRange(s,{id:'witney-high/17',period,source:'NHLE 1213265, POX0571973 and POX0571972 (1974)',inferred,
    depth:d,eaves:h,wall:rubble,roof:{rise:r,cover:stoneSlate}},
    {id:'yard',x:gate,width:clear,height:head,lintel:oak})
  pitch(s,0,h,-d/2,w,d,r,stoneSlate,rubble)
  for(const [i,{upper,flanks}] of ends.entries()){
    const k=i?-1:1
    upper.box(0,h-.09,.04,w,.18,.29,trim)
    for(const j of sides){
      const x=j*2.22
      if(i){
        windowAt(upper,'sash-'+j,x,4.09,1.23,1.15,2,2,'casement')
        upper.box(x,4.797,.041,1.57,.24,.184,oak)
      }else{
        windowAt(upper,'sash-'+j,x,4.32,1.13,1.72,3,4)
        upper.box(x,5.273,.021,1.62,.186,.151,rubble)
      }
    }
    const lower=flanks[1]
    threshold(lower,'entry',k*1.6,.99,2.29,green,{trim})
    for(const j of sides)windowAt(lower,'bar-'+j,-k*.66+j*.79,1.57,1.31,1.69,3,4)
    if(k===1)for(const j of sides)dormer(upper,j*2.22,h)
    stack(s,k*(w/2-.52),h+r-.5,-d/2,2,brick)
  }
  // The roof in POX0571972 clears the low yard window. Carry
  // the dark timber through both reveals and keep the view open.
  for(const z of [-.46,-1.84,-3.42,-4.94,-6.62,-8.21])
    s.box(gate,head-.088,z,clear,.18,.154,oak)
  for(const j of sides){
    s.box(gate+j*(clear/2-.041),head-.132,-d/2,.102,.271,d,oak)
    const leaf=face(s,gate+j*(clear/2-.063),-1.19,-j*pi/2)
    leaf.box(0,1.37,0,1.42,2.51,.089,oak)
    for(const y of [.46,2.22])leaf.box(0,y,.062,1.36,.069,.041,iron)
    leaf.obstacle(0,0,1.42,.089)
  }
  s.sign('ROYAL OAK',bar,2.99,.19,w-post-clear,.39,green,trim)
  s.box(-.26,4.91,.63,.07,.07,1.36,iron)
  s.beam(-.26,5.34,.06,-.26,4.91,.84,.051,iron)
  for(const z of [.77,1.27])s.box(-.26,4.829,z,.043,.183,.043,iron)
  const board=face(s,-.26,1.02,pi/2)
  board.box(0,4.18,0,.74,1.18,.095,green)
  for(const k of sides)board.sign('OAK',0,4.18,k*.057,.68,.23,green,trim,k===1?0:pi)
}

// POX0571974 (1974), No.15. A narrower central sash and service
// opening separate the two shop windows. POX0571975 shows the lower
// rear wing and its different roof pitch. No tenant attribution.
function pairedShops(){
  // The X on SP3509N falls under the narrow centre sash. Keep
  // POX0571974's paired planks open against the cheeks for access.
  const s=run(-15398.9,-3319,-15394.79,-3331.98)
  const {ends:[street,back]}=throughRange(s,{id:'witney-high/15',period,
    source:'OS SP3509N, POX0571974, POX0571975 (1974)',inferred,
    depth:9.33,eaves:6.39,wall:rubble,roof:{rise:3.43,cover:stoneSlate}},
    {id:'stores',x:0,width:1.88,height:2.91,lintel:rubble})
  pitch(s,0,6.39,-4.665,s.w,9.33,3.43,stoneSlate,rubble)
  const f=street.upper,rear=back.upper
  windowAt(f,'centre',0,4.92,1.12,1.87,1,2)
  jointedArch(face(f,0,.126),{width:1.88,spring:2.52,rise:.237,band:.212,depth:.32,
    base:-.338,count:11,rows:8,scale:'medium'})
  for(const z of [-.47,-2.18,-3.89,-5.6,-7.31,-8.97])s.box(0,2.793,z,1.88,.239,.147,oak)
  path([s.point(0,1.43),s.point(0,-9.33),s.point(0,-23.4)],1.68)
  for(const k of sides){
    const leaf=face(s,k*.894,-.983,-k*pi/2)
    leaf.box(0,1.309,0,.936,2.39,.098,oak)
    for(const y of [.39,2.26])leaf.box(0,y,.071,.85,.082,.051,iron)
    leaf.obstacle(0,0,.936,.098)
    const x=k*4.41
    street.flanks[k].shop({id:'case-'+k,width:5.42,entry:-k,style:'oak',tint:k<0?oak:green,return:'square'})
    // POX0571974. The upper window is one sash between two
    // narrower sashes, each with its own meeting rail and box.
    windowAt(f,'upper-'+k,x,4.92,1.09,1.87,2,2)
    for(const j of sides){
      windowAt(f,'side-'+k+'-'+j,x+j*.924,4.92,.433,1.87,1,2)
      f.box(x+j*.626,4.92,.037,.157,1.92,.18,trim)
    }
    f.box(x,5.95,.04,2.69,.15,.21,trim)
    f.box(x,3.911,.059,2.62,.127,.27,trim)
    dormer(f,x,6.39,1.51,.735)
    stack(f,k*6.12,9.55,-4.67,3,brick)
    windowAt(rear,'upper-'+k,k*4.46,4.87,1.21,1.52)
  }
  threshold(back.flanks[-1],'yard',-1.56,1.06,2.14,oak)
  windowAt(back.flanks[-1],'stores',.69,1.69,1.28,1.47)
  dormer(rear,3.89,6.39,1.48,.735)
  // Look east along the south court, as in POX0571975. The return
  // on the left has a high two-light casement, then a lower sash.
  // The Oak approach sees the opposite, plainer side.
  const wing=streetRange({id:'witney-high/15-wing',period,source:'POX0571975 (1974), OS SP3509',inferred,
    from:[-15403.69,-3334.53],to:[-15413.69,-3337.69],depth:4.89,eaves:5.29,
    wall:material('render','#d6c9b4'),roof:{rise:2.05,cover:stoneSlate},gableEnds:[1]})
  const wall=wing.rear
  for(const [i,x] of [-3.64,.34,3.71].entries()){
    windowAt(wall,'service-'+i,x,1.61,i===1?1.31:.97,1.39,2,2,'casement')
    windowAt(wall,'loft-'+i,x,i===2?3.96:4.47,i===2?1.35:1.19,i===2?1.61:1.22,2,3,i===2?'sash':'casement')
    if(i===2)for(const j of sides)wall.box(x+j*.744,3.96,.078,.135,1.84,.25,trim)
  }
  wall.cyl(-2.45,2.49,.126,.053,.053,5.47,iron,8)
  windowAt(wing.front,'loft-1',2.66,4.11,1.06,1.23,2,2,'casement')
  windowAt(wing.front,'lower-1',2.71,1.62,1.2,1.49,2,3,'casement')
  windowAt(wing.ends[1],'store',0,3.87,.96,1.16,2,2,'casement')
  threshold(wing.front,'entry',0,.95,2.06,oak)
}

// POX0571973: the house abuts the Oak. NHLE 1213223 dates the
// shop conversion to the C20. Keep a domestic ground floor here.
// SP3509: the party line lies on the straight run between the Oak
// and the covered yard. Preserve both endpoints and the bay division.
export const northParty19=[-15389.376,-3347.2]
function house(){
  const {front:f,rear}=streetRange({id:'witney-high/19',period,source:'NHLE 1213223, POX0571973 (1974)',inferred,
    from:[-15392.5,-3339.5],to:northParty19,depth:8.9,eaves:5.83,wall:rubble,roof:{rise:2.76,cover:stoneSlate}})
  for(const k of sides){
    const x=k*2.42
    windowAt(f,'upper-'+k,x,4.37,1.53,1.63,3,2)
    windowAt(f,'lower-'+k,x,1.62,1.59,1.61,3,2)
    windowAt(rear,'yard-'+k,x,4.31,1.24,1.53)
    f.box(x,5.29,.056,1.88,.14,.16,oak)
    for(let n=0;n<13;n++){
      const w=n%2?.31:.49
      f.box(k*(f.w-w)/2,.21+.43*n,.02,w,.411,.09,trim)
    }
  }
  threshold(f,'entry',0,1.14,2.36,green)
  threshold(rear,'yard-entry',0,1.05,2.19,oak)
  f.box(0,2.605,.051,6.99,.178,.191,oak)
  f.box(0,2.709,.091,7.04,.069,.279,trim)
  dormer(f,1.48,5.83,1.27,.62)
  stack(f,f.w/2-.59,8.21,-4.45,2,brick)
}

export function witneyHigh(){
  crossGables()
  printingWorks()
  gasLane()
  pairedShops()
  royalOak()
  house()
}

// NHLE 1213224 and POX0571979 (1974, looking south): one added
// south bay, three early C17 cross gables and two wider north bays.
// The C20 shop fittings and signs are not evidence of Edwardian use.
// Twin gables on the south return after BLB 101213224-102453.
function crossGables(){
  const wall=material('ashlar','#cab99c'),h=6.36,d=9.74
  const {front:f,rear,ends}=streetRange({id:'witney-high/1-5',period,source:'NHLE 1213224, POX0571979 (1974)',inferred,
    from:[-15420.27,-3256.08],to:[-15412.34,-3279.03],depth:d,eaves:h,wall,roof:{rise:3.81,cover:stoneSlate},gableEnds:[-1]})
  const breaks=[-f.w/2,-8.14,-4.64,-1.05,2.56,7.34,f.w/2]
  for(let i=0;i<6;i++){
    const x=(breaks[i]+breaks[i+1])/2,w=breaks[i+1]-breaks[i],rise=i<4?3.28:3.86
    const attic=crossGable(f,'gable-'+i,{x,width:w,eaves:h,rise,wall,cover:stoneSlate,z:.155,depth:4.91})
    if(i<2||i>=4){
      f.cyl(x,h+rise+.17,.14,.08,.143,.36,trim,8)
      f.ball(x,h+rise+.41,.14,.115,.128,.115,trim)
    }
    const width=i<4?1.15:1.41
    windowAt(attic,'mullions',0,7.23,width,1.35,2,4,'square')
    hood(attic,0,8,width)
    windowAt(f,'upper-'+i,x,4.97,width*1.54,1.66,3,4,'square')
    hood(f,x,5.9,width*1.54)
    windowAt(rear,'upper-'+i,-x,4.77,1.39,1.57,2,4,'square')
    if(i===2||i===5)rear.door({id:'service-'+i,x:-x,width:1.12,height:2.23})
    else windowAt(rear,'lower-'+i,-x,1.65,1.31,1.47,2,4,'square')
  }
  // Kelly’s Oxfordshire p.359, Leicester p16445coll4/52064: Walker & Co., grocers, No.5.
  for(const [i,j] of [[2,4],[4,6]]){
    f.shop({id:'shop-'+i,x:(breaks[i]+breaks[j])/2,width:breaks[j]-breaks[i]-.29,
      ...(i===4?{name:'WALKER & CO.',trade:'jars',number:'5'}:{}),
      entry:0,tint:i===2?oak:green,style:i===2?'oak':'paint',return:'splay'})
  }
  for(const x of [-11.09,-5.52]){
    f.door({id:'entry-'+x,x,width:1.21,height:2.43,paint:oak,kind:'boarded'})
    hood(f,x,2.89,1.72)
    for(const k of sides){
      f.box(x+k*.739,1.27,.045,.167,2.63,.23,trim)
      f.beam(x+k*.739,2.57,.072,x+k*.52,2.76,.072,.15,trim)
      f.beam(x+k*.52,2.76,.072,x,2.81,.072,.15,trim)
    }
  }
  for(const x of [-9.13,-7.12])windowAt(f,'lower-'+x,x,1.69,1.42,1.69,2,4,'square')
  const end=ends[-1]
  for(const k of sides){
    const x=k*d/4
    const g=crossGable(end,'peak-'+k,{x,width:d/2,eaves:h,rise:3.81,depth:3.98,wall,cover:stoneSlate,z:.24})
    windowAt(g,'attic',0,7.41,1.41,1.53,2,4,'square')
    for(const y of [1.67,4.85]){
      windowAt(end,'return-'+k+'-'+y,x,y,2.15,1.72,3,4,'square')
      hood(end,x,y+.97,2.15)
    }
  }
  stack(f,3.21,10.04,-d/2,4,brick)
}

function hood(f,x,y,width){
  hoodMould(f,{x,spring:y,radius:width/2+.18,drop:.24,thickness:.11})
}

// Kelly's Oxfordshire pp.355, 359, Leicester p16445coll4/49412 and
// /52064. Knight published the Gazette at 20. Ravenor had offices at
// 22. The 1915 flood (POX0132814) shows the projecting printer's sign,
// two ranks of tall sashes and round-headed entrance next door.
// POX0065679 shows 22 before demolition. Upper lettering and unequal
// glazing at 20 still legible in POX0571963 (1974).
function printingWorks(){
  const boundary=[-15386.48,-3304.03],corner=[-15388.41,-3297.93]
  const offices=streetRange({id:'witney-high/22',period,source:'Kelly p.355, POX0132814 (1915), POX0065679',inferred,
    from:[-15383.49,-3313.47],to:boundary,depth:10.32,eaves:10.37,
    wall:material('ashlar','#d5c6aa'),roof:{rise:2.07,cover:'#747277'},gableEnds:[-1]})
  const f=offices.front
  for(const x of [-3.28,0,3.28]){
    windowAt(f,'upper-'+x,x,8.54,1.27,1.97,2,2)
    windowAt(f,'middle-'+x,x,5.37,1.34,2.21,2,2)
    if(x)windowAt(f,'lower-'+x,x,1.91,1.41,2.31,2,2)
    for(const y of [1.71,5.28,8.44])windowAt(offices.rear,'yard-'+x+'-'+y,x,y,1.14,1.57)
  }
  f.door({id:'office',width:1.58,height:2.43,fanlight:'round',fanHeight:.79,paint:oak,paired:true})
  for(const [y,height,depth] of [[3.65,.21,.28],[6.97,.14,.2],[10.23,.36,.52],[10.53,.21,.63]]){
    f.box(0,y,depth/3,f.w,height,depth,trim)
    offices.ends[-1].box(0,y,depth/3,10.32,height,depth,trim)
  }
  f.box(0,10.76,-.12,f.w,.37,.4,trim)
  const side=offices.ends[-1]
  for(const y of [5.37,8.54])windowAt(side,'stair-'+y,-2.85,y,1.17,1.94)
  stack(f,-3.84,12,-5.16,3,brick)

  const print=streetRange({id:'witney-high/20',period,source:'Kelly pp.355, 359, POX0132814 (1915), POX0571963 (1974)',inferred,
    from:boundary,to:corner,depth:10.1,eaves:8.32,wall:rubble,roof:{rise:1.77,cover:'#717174'}})
  const p=print.front
  for(const [x,w,n] of [[-.94,1.21,3],[2.16,.91,2]]){
    windowAt(p,'office-'+x,x,4.93,w,1.87,n,4)
    windowAt(p,'attic-'+x,x,7.46,w,1.03,n,2)
    for(const y of [4.93,7.27])windowAt(print.rear,'works-'+x+'-'+y,-x,y,w,1.4,n,2)
  }
  p.shop({name:'J. E. & B. KNIGHT',trade:'paper',tint:'#3f3026',style:'oak',number:'20',entry:1})
  p.sign('GAZETTE OFFICE',0,6.37,.054,p.w-.24,.57,'#b7a485','#43392f')
  const sign=face(p,2.88,.76,pi/2)
  for(const y of [4.01,6.61])p.box(2.88,y,.73,.081,.09,1.52,'#373738')
  sign.box(0,5.31,0,1.29,2.54,.1,trim)
  for(const k of sides){
    const board=face(sign,0,k*.056,k<0?pi:0)
    for(const [text,y] of [['KNIGHT',6.01],['PRINTING',5.49],['WORKS',4.97],['GAZETTE',4.45]])
      board.sign(text,0,y,.01,1.23,.35,trim,oak)
  }
  print.rear.door({id:'delivery',width:1.79,height:2.54,kind:'boarded',paired:true})
  stack(p,2.41,9.78,-5.05,2,brick)

  // The four upper windows and deep cornice survive in POX0571962.
  const next=streetRange({id:'witney-high/18',period,source:'POX0571962 (1974), POX0065679',inferred,
    from:corner,to:[-15390.93,-3290.16],depth:10.1,eaves:6.82,wall:material('ashlar','#c9b596'),roof:{rise:2.88,cover:stoneSlate}})
  for(const x of [-3,-1,1,3]){
    windowAt(next.front,'sash-'+x,x,5.06,1.08,1.88,3,4)
    windowAt(next.rear,'sash-'+x,x,4.84,1.08,1.51)
  }
  next.front.box(0,6.45,.13,next.front.w,.2,.38,trim)
  next.front.shop({entry:0,tint:green,return:'square'})
  next.rear.door({id:'service',width:1.13,height:2.23})
}

// Five C19 sashes, three hipped dormers and earlier gabled wing at
// 16/16a. NHLE 1213157 and POX0571961 (1974). Place the exposed
// end on Gas House Lane; rear wing extent and shop split inferred.
function gasLane(){
  const {front:f,rear,ends}=streetRange({id:'witney-high/16',period,source:'POX0571961 (1974), NHLE 1213157',inferred,
    from:[-15390.93,-3290.16],to:[-15394.6,-3278.56],depth:10.12,eaves:6.11,wall:rubble,
    roof:{rise:3.24,cover:stoneSlate},gableEnds:[1]})
  for(const x of [-5.12,-3.38,-.94,1.65,3.72]){
    windowAt(f,'sash-'+x,x,4.88,1.11,1.69,1,2)
    f.box(x,5.81,.05,1.42,.13,.16,oak)
  }
  for(const x of [-4.63,-.93,3.66]){
    const d=face(f,x,-.83)
    d.box(0,7.27,-1.13,1.44,1.43,1.94,rubble)
    hip(face(d,0,-1.05,pi/2),2.09,1.52,7.99,.52,stoneSlate)
    const attic=f.elevation('dormer-'+x,d,{base:6.55,top:7.99,width:1.44,skin:true,wall:rubble})
    windowAt(attic,'light',0,7.34,1.13,1.05,2,2,'casement')
  }
  f.shop({id:'north',x:-2.83,width:6.24,entry:-1,tint:'#65423a',awning:'striped'})
  f.shop({id:'south',x:3.13,width:5.48,entry:-1,tint:oak,style:'oak'})
  stack(f,-5.46,9.16,-5.06,3,brick)
  windowAt(ends[1],'attic',0,7.36,1.13,1.31)
  for(const x of [-2.62,2.62])windowAt(ends[1],'lane-'+x,x,4.47,1.16,1.53)
  ends[1].door({id:'lane-entry',x:2.62,width:1.08,height:2.23})
  rear.door({id:'rear-entry',x:-2.55,width:1.08,height:2.21})
  windowAt(rear,'sash',-2.55,4.69,1.17,1.52)
  const wing=streetRange({id:'witney-high/16-wing',period,source:'OS SP3509, NHLE 1213157',inferred,
    from:[-15383.5,-3280.02],to:[-15373.92,-3276.99],depth:5.39,eaves:5.14,wall:rubble,roof:{rise:2.12,cover:stoneSlate},gableEnds:[1]})
  for(const x of [-2.97,.04,3.06])windowAt(wing.front,'room-'+x,x,3.98,1.15,1.38,2,3,'casement')
  wing.front.door({id:'stores',x:-1.82,width:1.39,height:2.11,kind:'boarded'})
  windowAt(wing.ends[1],'loft',0,5.47,1.04,1.16,2,2,'casement')
}
