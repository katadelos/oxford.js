import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {carving} from '../../architecture/ornament/relief.js'
import {armorialShield,scroll} from '../../architecture/ornament/heraldry.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {runMoulding,profile} from '../../architecture/geometry/moulding.js'
import {vane} from '../../architecture/roofs/crowns.js'
import {keyedSurround} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,run,gradedSill,sides,pi,trim,iron,gilt} from '../../architecture/range.js'

const ash=material('ashlar','#c0af91'),dress=material('ashlar','#d2c3a6')
const tile='#847866',oak='#503829',paint=material('paint','#e0d9c4')

// No. 100, March 1905. POX0070153 (1900–08), POX0122148 and POX0069801, NHLE 1212999. Compare
// Geograph 1010325 (2008) and 1834546/68 (2010) for the clock, keyed
// openings and open pediment. EA 1 m DSM gives a ridge along the street.
// The later business boards don't establish an occupier for this date.
export function blanketHall(){
  const f=run(-15239.38,-3617.07,-15240.34,-3605.61)
  const {front,rear,ends}=streetRange({id:'witney/blanket-hall',period:1905,
    source:'OS SP3510SE, NHLE 1212999, POX0070153, POX0122148, Blanket Hall virtual tour, Geograph 1010325, 1834546, 1834568',
    inferred:'Rear bays, bell frame and paint estimated. Carving shape before recutting conjectural.',
    depth:11.51,eaves:8.15,wall:ash,roof:{rise:2.64,cover:tile},gableEnds:[1]},f)
  function light(p,x,y,w,h){
    const rise=.17
    p.opening({id:'light-'+x+'-'+y,kind:'segmental',x,y,width:w,height:h,
      lights:x?3:4,bars:5,rows:6,rise,trim:paint,sill:dress})
    keyedSurround(p,{x,base:y-h/2,width:w,spring:y+h/2-rise,rise,colour:dress})
  }
  for(const k of sides){
    const x=k*3.39
    light(front,x,2,1.44,2.41)
    light(front,x,5.82,1.44,2.57)
    light(rear,k*3.06,5.71,1.47,2.41)
    for(let i=0;i<18;i++){
      const w=i%2?.65:.47
      front.box(k*(f.w-w)/2,.234+i*.445,.024,w,.434,.135,dress)
    }
  }
  front.box(0,3.74,.057,f.w,.154,.23,dress)
  front.course({y:.18,height:.31,depth:.19,material:dress})
  const sill=gradedSill(front,0,2.31,.11)
  front.door({id:'gates',width:2.31,height:2.54-sill,sill,paint:oak,trim:oak,kind:'boarded',paired:true})
  front.opening({id:'overlights',kind:'segmental',x:0,y:2.943,width:2.31,height:.797,
    lights:4,rows:1,bars:0,rise:.21,trim:material('wood',oak)})
  keyedSurround(front,{base:0,width:2.45,spring:3.14,rise:.21,thickness:.22,colour:dress})
  light(front,0,5.82,1.93,2.57)
  rear.door({id:'garden',width:2.02,height:2.12,paint:oak,kind:'boarded',paired:true,fanlight:'round',fanHeight:1.01})
  for(const x of [-2.89,.1,2.82])ends[1].opening({id:'upper-'+x,kind:'sash',x,y:6.57,width:1.03,height:1.58,lights:3,rows:4})
  front.box(0,sill-.23,.09,2.43,.448,.31,dress)
  for(const k of sides)for(const y of [.47,2.12])
    front.box(k*.819,y,.015,.66,.061,.035,iron)
  front.box(0,3.798,.078,f.w,.051,.32,dress)
  pediment(front)
  bellTurret(f)

  // Lateral rubble breast with the narrow brick shaft seen in
  // Geograph 1834546. The Plough has a separate triple stack.
  const flue=face(f,5.26,-5.08)
  flue.box(0,9.31,0,.97,2.82,1.43,ash)
  flue.box(0,10.72,0,1.08,.18,1.52,dress)
  const red=material('brick','#894d38')
  flue.box(0,11.68,0,.71,1.79,.91,red)
  for(const y of [12.43,12.57])flue.box(0,y,0,.82,.112,1.04,red)
  flue.cyl(0,12.72,0,.171,.218,.21,'#623e2f',10)
  flue.flue(0,12.83,0)
}

// SP3509N. The fire station lies behind the west arch in Millin's
// Yard. The OS supplies the shed and approach, not the door design.
export function engineHouse(){
  const {front:f,rear}=streetRange({id:'witney/millins-yard-engine-house',period:1905,
    source:'OS SP3509N, Firestations.org.uk Witney old fire station 1 (2016)',
    inferred:'Paired doors, glazing, paint, loft and ridge height.',
    from:[-15289.9,-3637.9],to:[-15288.8,-3644.8],depth:6.49,eaves:4.64,
    wall:material('rubble','#b9a68a'),roof:{rise:2.59,cover:tile},gableEnds:[-1,1]})
  f.door({id:'appliance',width:3.74,height:3.09,sill:.06,paint:'#753a31',trim:oak,paired:true,kind:'boarded'})
  for(const k of sides){
    for(const y of [.53,2.69])f.box(k*.934,y,.067,1.78,.09,.08,iron)
    f.opening({id:'side-'+k,x:k*2.61,y:2,width:.53,height:1.32,kind:'fixed',lights:1,rows:2})
    rear.opening({id:'rear-'+k,x:k*1.67,y:2,width:1.31,height:1.72,kind:'casement',lights:2,rows:3})
  }
  f.box(0,3.28,.16,4.33,.22,.33,oak)
  f.opening({id:'loft',x:0,y:3.95,width:1.62,height:.68,kind:'fixed',lights:3,rows:1})
}

// Geograph 1834568, POX0122148. The chapter ring has IIII, dots
// between hours and just one hand with a forked counterweight.
// The Blanket Hall virtual tour confirms hour-only operation.
function dial(f){
  const y=9.86,r=.845,gold='#e3bf73'
  f.part('clock',{kind:'dial',x:0,y,z:.25,width:2*r,height:2*r})
  f.cyl(0,y,.137,r+.058,r+.058,.151,dress,40,0,pi/2)
  f.cyl(0,y,.22,r,r,.061,'#222324',40,0,pi/2)
  // The dial is painted. Keep the lettering on one face so the
  // narrower strokes are not miniature pieces of metalwork.
  const quad=mouldings(f),paint=new Color(gold)
  function stroke(a,x,u,X,v,w){
    const k=w/(2*Math.hypot(X-x,v-u)),dx=k*(u-v),dy=k*(X-x)
    const p=(b,h)=>[b*Math.cos(a)+h*Math.sin(a),y+h*Math.cos(a)-b*Math.sin(a),.259]
    quad(paint,p(x+dx,u+dy),p(X+dx,v+dy),p(X-dx,v-dy),p(x-dx,u-dy))
  }
  for(let i=0;i<48;i++){
    const a=i*pi/24
    stroke(a,0,.462,0,.506,.013)
    for(const r of [.506,.813])stroke(a,-r*Math.tan(pi/48),r,r*Math.tan(pi/48),r,.015)
    if(i%4===2)stroke(a,-.019,.648,.019,.686,.053)
  }
  for(const [i,text] of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].entries()){
    const widths=[...text].map(c=>c==='I'?.053:.108)
    let u=-widths.reduce((sum,w)=>sum+w,0)/2
    for(const [j,w] of widths.entries()){
      const a=i*pi/6+(u+w/2)/.667
      if(text[j]==='I'){
        stroke(a,0,.559,0,.766,.023)
        for(const h of [.56,.766])stroke(a,-.021,h,.021,h,.014)
      }else{
        stroke(a,-.046,.77,text[j]==='V'?0:.048,.556,.024)
        stroke(a,.046,.77,text[j]==='V'?0:-.048,.556,.014)
      }
      u+=w
    }
  }
  const g=carving(f,{y,z:.254,colour:gold})
  // Hand position chosen, with the pointer over the engraved divisions.
  const hand=g.child(0,0,.039,1,-5*pi/6)
  hand.slab([[0,.53],[-.052,.36],[-.027,.19],[-.042,.08],[-.02,-.29],[-.116,-.398],
    [0,-.351],[.116,-.398],[.02,-.29],[.042,.08],[.027,.19],[.052,.36]],0,.03)
  for(const v of [-.23,0,.22])hand.oval(0,v,.027,.062,.073,.032,7)
}

// The Hall describes three leopards with shuttles between their
// jaws. Geograph 1834568 shows the recut carving. Keep the relief
// shallow and the original date key independent of the shield.
function leopard(g){
  g.slab([[-.45,.45],[-.15,.34],[.16,.34],[.45,.45],[.41,.15],[.31,-.25],
    [0,-.44],[-.31,-.25],[-.41,.15]],0,.142)
  const shade=g.tint('#613c26')
  for(const k of sides)shade.block(.17*k,.083,.145,.129,.071,.021)
  g.oval(0,-.072,.144,.19,.16,.108,6)
  g.tint('#ad6432').slab([[-.6,-.244],[-.29,-.177],[.39,-.177],[.6,-.244],[.38,-.322],[-.39,-.322]],.146,.086)
}
function arms(f){
  f.part('weavers-arms',{kind:'cartouche',x:0,y:8.27,z:.209,width:.96,height:1.11})
  const g=carving(f,{y:8.27,z:.11,colour:dress.tint})
  g.slab([[-.22,.421],[.22,.421],[.378,.212],[.334,-.241],[.167,-.388],[-.167,-.388],
    [-.334,-.241],[-.378,.212]],-.05,.117,.029)
  for(const k of sides){
    g.tube([[.056*k,.438,.08],[.29*k,.246,.074],[.41*k,-.072,.045],[.29*k,-.321,.048],[.061*k,-.417,.066]],.044)
    scroll(g.child(.121*k,.396,.037,.475),{side:k})
    scroll(g.child(.348*k,.017,.019,.532),{side:k})
    scroll(g.child(.116*k,-.414,.019,.438,pi),{side:-k})
  }
  armorialShield(f,{y:8.27,z:.185,colour:dress.tint,field:'#3a5986',size:.45,
    charges:[[-.227,.215],[.227,.215],[0,-.186]].map(([x,y])=>({kind:leopard,x,y,colour:gilt,size:.31}))})
  g.slab([[-.157,-1.03],[-.212,-.587],[.212,-.587],[.157,-1.03]],-.054,.216,.011)
  for(const [i,text] of ['ROBERT','COLLIER','MASTER','1721'].entries())
    inscription(f,{text,colour:'#735c40',height:.059,y:7.581-i*.088,z:.277})
}

const section=profile(-.06).projection(.16).ovolo(.04,.06).fillet(.06).projection(.093)
  .fillet(.067).cymaRecta(.051,.087).fillet(.063).weather(.29,.045).points
function pediment(f){
  // The horizontal cornice dies on two half-H aprons. Keep the
  // opening between them clear down to the key over the fourth light.
  const h=8.15,top=11.11
  f.gable(0,h-.046,-.081,.38,top-h+.046,f.w,ash,pi/2)
  runMoulding(f,{path:[[-5.83,h-.096,.132],[0,top,.132],[5.83,h-.096,.132]],
    section:section.map(([out,y])=>[-y,out]),colour:dress.tint,plane:'elevation'})
  for(const k of sides){
    const x=k*3.98
    runMoulding(f,{path:[[x-1.83,h-.168,.124],[x+1.83,h-.168,.124]],section,colour:dress.tint})
    f.box(x,h-.301,.061,3.04,.348,.185,dress)
    for(const j of sides)f.box(x+j*1.368,h-.638,.061,.304,.327,.185,dress)
  }
  dial(f)
  arms(f)
  for(const x of [-5.48,0,5.48]){
    const y=x?8.41:11.447
    revolve(f,new Color(dress.tint),[[y,.29],[y+.062,.29],[y+.096,.221],[y+.23,.113],[y+.285,.147]],
      {steps:32,x,z:.162,creases:[1,3],radius:(r,a,h)=>r+(h>y+.07&&h<y+.24?.023*Math.cos(a*8):0)})
    revolve(f,new Color(dress.tint),samples(7,t=>[y+.494-.235*Math.cos(t*pi),.235*Math.sin(t*pi)]),
      {x,z:.162,steps:12})
  }
  const rod=face(f,0,.162)
  vane(rod,{y:12.06,size:1.19,colour:new Color(iron)})
  rod.box(0,12.75,0,1.29,.029,.029,{ornament:iron})
  for(const [k,text] of [[-1,'N'],[1,'S']])inscription(rod,{x:k*.67,y:12.668,height:.166,text,colour:iron,z:.018})
  for(const k of sides)carving(rod,{colour:iron}).tube([[0,12.41,.014],[k*.149,12.463,.014],
    [k*.199,12.574,.014],[k*.141,12.641,.014],[k*.112,12.576,.014]],.014,{steps:4})
}

function bellTurret(f){
  const bell=face(f,0,-5.76)
  bell.box(0,10.72,0,1.46,.47,1.46,trim)
  for(const i of sides)for(const j of sides)bell.box(i*.513,11.53,j*.513,.082,1.22,.082,iron)
  revolve(bell,new Color('#846444'),[[11.32,.365],[11.375,.354],[11.54,.243],[11.82,.202],
    [11.925,.144],[11.969,.06]],{steps:14})
  bell.ball(0,11.315,0,.082,.084,.082,iron)
  revolve(bell,new Color('#797c83'),[[12.06,.79],[12.16,.778],[12.56,.611],
    [13.024,.493],[13.217,.356],[13.286,.153],[13.327,.02]],{steps:20,
    radius:(r,a)=>r*(1+.028*Math.cos(5*a)),creases:[1]})
}
