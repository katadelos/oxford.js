import {churchPlots,apron} from './churchSouthPlots.js'
import {retain} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {Color} from 'three'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {gableFace} from '../../architecture/gable.js'
import {hippedRange} from '../../architecture/hipped.js'
import {run,face,groundLevel,iron,slate,stack,pitch,pi,sides,oak,stone} from '../../architecture/range.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {mouldings} from '../../architecture/nearby.js'
import {entry,light,lintel,throughHouse,rain,paving,housing,source,plum,stock,green,umber,clay,lime,tile,ochre} from './churchSouthFabric.js'

// Looking north from the turn in Penson's Gardens, July 1909. Taunt
// POX0109140 is a clearer print of Paine pl.XIV A. Follow the striped
// blind out over the sill, then back down in front of the cellar grille.
function shopBlind(f,x){
  const cloth=mouldings(f),cream=new Color('#efe2c3'),stripe=new Color('#a28b72')
  const folds=[[2.55,.081],[1.32,.112],[1.04,.272],[.65,.28]]
  const n=12,w=1.24/n
  for(let j=0;j<n;j++){
    const u=x+w*(j-n/2)
    for(let i=1;i<folds.length;i++){
      const [a,b]=folds[i-1],[c,d]=folds[i]
      for(const [l,r,col] of [[0,.76,cream],[.76,1,stripe]]){
        const v=u+l*w,t=u+r*w,z=l?.013:0,Z=r===1?0:.013
        cloth(col,[v,a,b+z],[v,c,d+z],[t,c,d+Z],[t,a,b+Z])
      }
    }
  }
  f.box(x,2.59,.073,1.36,.067,.124,iron)
  f.part('striped-blind',{kind:'blind',x,y:1.6,z:.18,width:1.24,height:1.9})
}

// A square lantern on a tapered cast socket against the first sash.
function lantern(f,x){
  const z=1.01,y=groundLevel(f,x,z),metal=new Color(iron)
  revolve(f,metal,[[-.04,.16],[.08,.16],[.11,.133],[.43,.123],[.53,.091],[.62,.074],
    [.69,.085],[.73,.057],[2.87,.039],[2.92,.074],[2.99,.064],[3.09,.097]].map(([h,r])=>[h+y,r]),
    {x,z,steps:10,range:380})
  f.cyl(x,y+1.51,z,.036,.048,3.21,iron,8)
  f.cyl(x,y+3.37,z,.225,.132,.48,{gas:'#f5d18b'},4,0,0,pi/4)
  const cage=retain(f,'lantern')
  for(const k of sides)for(const j of sides)
    cage.beam(x+k*.097,y+3.115,z+j*.097,x+k*.167,y+3.62,z+j*.167,.024,iron)
  cage.box(x,y+3.112,z,.235,.08,.235,iron)
  cage.box(x,y+3.626,z,.389,.047,.389,iron)
  f.cyl(x,y+3.725,z,.061,.269,.17,iron,4,0,0,pi/4)
  cage.ball(x,y+3.86,z,.107,.154,.107,iron)
  f.part('lantern',{kind:'lamp',x,y:y+1.96,z,width:.41,height:3.94})
  f.obstacle(x,z,.23,.23)
}

// PRN 6424 gives four five-room houses. Nos.4 and 5 share a garden.
// The ads belong to the near pair, not to a second shop by the school.
// The exact party line, paint colours and rear joinery are inferred.
function shopPair(){
  const p=run(91.55,528.95,89.12,539.08),d=7.71,h=8.26
  const {front:f,rear,end}=throughHouse(p,{id:'church-south/penson',depth:d,eaves:h,wall:stock,returnFace:true,
    period:1909,source:housing,inferred:'Door positions, cellar vents, rear divisions, roof and colours',
    roof:{rise:2.1,cover:slate}},0,1.74,2.04,.82)
  for(const k of sides){
    const x=k*2.49
    for(const [i,y] of [1.72,4.51,7.02].entries()){
      const ht=i===2?1.34:1.51
      light(f,'sash-'+k+'-'+i,x,y,1.17,ht)
      lintel(f,x,y+ht/2,1.17,stock)
      light(rear,'yard-'+k+'-'+i,-x,y-.13,1.07,ht-.13)
    }
    entry(f,'entry-'+k,k*4.29,green,.91,k>0?'glazed':'panelled')
    entry(rear,'scullery-'+k,-k*4.24,umber,.91,'boarded',0)
    f.box(x,.32,.066,.67,.251,.046,iron)
    for(let j=-2;j<=2;j++)f.box(x+j*.106,.32,.099,.022,.25,.024,'#61564d')
    stack(p,k*4.42,10.13,-d/2,3,plum)
  }
  f.course({y:.018,z:.013,height:.92,depth:.096,material:'#d7caaf'})
  rain(f,h,-4.99)
  rain(rear,h,4.93)
  downpipe(f,{head:false,path:[[.19,h-.08,.13],[.19,3.47,.13],[1.02,3.32,.13],
    [1.02,.21,.13],[1.02,.105,.29]],radius:.047})
  shopBlind(f,2.49)
  const box=retain(f,'flower-box')
  f.part('flower-box',{kind:'planter',x:2.49,y:3.655,z:.2,width:1.49,height:.68})
  box.box(2.49,3.65,.19,1.49,.218,.39,green)
  for(const k of sides)box.beam(2.49+k*.46,3.33,.036,2.49+k*.46,3.56,.36,.054,iron)
  for(let j=-4;j<=4;j++){
    box.ball(2.49+j*.154,3.79+(j%2)*.046,.221,.203,.251,.259,j%2?'#536134':'#384528')
    if(j%2)box.ball(2.49+j*.154,3.94,.249,.074,.091,.08,'#ba604a')
  }
  const paper='#e8dabc',ink='#363739'
  f.box(1.025,4.25,.024,1.29,1.04,.073,paper)
  f.sign("COLMAN'S",1.025,4.46,.067,1.21,.457,paper,ink)
  f.sign('STARCH',1.025,4.017,.067,1.21,.422,paper,ink)
  f.box(2.49,3.143,.016,1.11,.604,.069,blueInk)
  f.box(3.461,1.88,.016,.584,.43,.05,umber)
  f.sign("RECKITT'S",2.49,3.284,.058,1.08,.29,blueInk,paper)
  f.sign('BLUE',2.49,3.002,.058,1.08,.286,blueInk,paper)
  f.sign('HOT TEA',3.461,1.981,.05,.566,.205,umber,paper)
  f.sign('& COFFEE',3.461,1.782,.05,.566,.19,umber,paper)
  entry(end,'side-entry',-1.66,green,1.02,'panelled',.31)
  for(const y of [1.62,4.49,7.01])light(end,'return-'+y,1.31,y,1.14,1.4)
  lantern(f,-2.49)
  apron(f,1.06,1.11)
  paving(88.92,533.68,98.31,535.93,1.68)
  paving(98.31,535.93,103.39,535.12,1.49)
}
const blueInk='#424966'

// No openings on the long east back. The one vertical file is on the
// southern hip, seen above a board shed, left of centre in the photograph.
function paradisePlace(){
  const p=run(79.42,537.61,85.1,515.67),d=5.42,h=8.09
  const {front,rear,left,right}=hippedRange({id:'church-south/paradise-place',period:1909,
    source:housing+' '+source,wall:plum,depth:d,eaves:h,roof:{rise:1.49,cover:slate},cornice:'#57463b',
    blindWalls:{front:'Unpierced back in POX0109140'},
    inferred:'West entrances, north windows, chimneys beyond the near hip'},p)
  rain(front,h,p.w/2-.18)
  for(const y of [1.39,4.38,6.91]){
    light(left,'end-'+y,-.47,y,1.35,1.38,'sash',2,4)
    light(right,'north-'+y,.41,y,1.16,1.33)
  }
  for(const k of sides)stack(p,k*(p.w/2-3.48),9.31,-d/2,4,plum)
  for(let j=-2;j<=2;j++){
    const x=j*p.w/5
    entry(rear,'door-'+j,x+1.09,green)
    for(const y of [1.52,4.27,6.88])light(rear,'room-'+j+'-'+y,x-.83,y,1.04,1.22)
  }
  rain(rear,h,2.31)
}

export function churchSouth(){
  shopPair()
  schoolEnd()
  tenements()
  churchPlots()
  paradisePlace()
  smithy()
  boardShed()
}

// Two deeply recessed doorways meet in the centre of the darker pair.
// Each outer file has a plain lintel and a shallow, separate blind box.
function schoolEnd(){
  const from=[93.68,517.95],to=[91.55,528.95],d=7.36,h=7.97
  const {front:f,rear}=mitredRange({id:'church-south/school-pair',period:1909,
    from,to,leftBoundary:[108.65,521.48],rightBoundary:[99.05,530.75],
    source:housing,depth:d,eaves:h,wall:plum,roof:{rise:1.94,cover:slate},
    inferred:'Rear, slate pitch, assignment of house numbers'})
  for(const k of sides){
    const x=k*3.06
    for(const [i,y] of [1.54,4.26,6.82].entries()){
      light(f,'room-'+k+'-'+i,x,y,1.13,1.4)
      f.box(x,y+.798,.013,1.47,.182,.178,'#bb9f77')
      light(rear,'room-'+k+'-'+i,-x,y-.05,1.01,1.22,'sash',2)
    }
    const top=entry(f,'door-'+k,k*.75,green,.94)
    f.box(k*.75,top+.14,.126,1.39,.15,.41,stone)
    for(const j of sides)f.beam(k*.75+j*.556,top-.137,.038,k*.75+j*.556,top+.07,.264,.09,oak)
    entry(rear,'yard-'+k,-k*.95,umber,.89,'boarded',0)
  }
  apron(f,1.51,1.06)
  stack(f,0,h+1.8,-d/2,4,plum)
  f.course({y:.01,height:.75,z:.018,depth:.082,material:stone})
  rain(f,h,-.05)
  rain(rear,h,4.59)
  // The low former British School is set across the join of the sheets.
  // The pair of round heads sits in the street gable. The longer span
  // behind it and the narrow yard ranges are read from fig.62.
  const g=run(94.99,512.39,...from),length=15.38
  const hall=face(g,g.w/2,-length/2,pi/2),base=-1.42,eaves=3.91,rise=2.26
  const school=building(hall,{id:'church-south/british-school',period:1909,source:housing+' '+source,
    wall:clay,width:length,depth:g.w,base,eaves,roof:{rise,cover:slate},
    inferred:'Length at sheet edge, sill, bars and rear use'})
  hall.block(0,-g.w/2,length,g.w)
  hall.box(0,(base+eaves)/2,-g.w/2,length-2*facingDepth,eaves-base,g.w-2*facingDepth,clay)
  pitch(hall,0,eaves,-g.w/2,length,g.w,rise,slate,clay,[])
  const [end,yard]=sides.map(k=>{
    const plane=face(hall,k*length/2,-g.w/2,k*pi/2)
    gableFace(plane,{base,eaves,rise,width:g.w,wall:clay})
    return school.elevation(k<0?'left-gable':'right-gable',plane,{width:g.w,top:eaves+rise})
  })
  apron(end,1.76,1.51,[-1.6,1.6,.2])
  for(const k of sides){
    end.opening({id:'round-'+k,x:k*.79,y:3.04,width:1.32,height:2.99,kind:'fan',lights:3,rows:5})
    end.box(k*.79,1.44,.061,1.61,.15,.27,stone)
    end.beam(k*(g.w/2+.05),3.91,.103,0,6.2,.103,.122,umber)
  }
  // The wall plate runs into the houses. Only the last two bays of
  // the south wall can light the room from the yard.
  const south=school.elevation('front',hall,{skin:true})
  const north=school.elevation('rear',face(hall,0,-g.w,pi),{skin:true})
  for(const x of [1.63,5.13])light(south,'high-'+x,x,2.81,1.68,1.43,'fixed',4,3)
  for(const x of [-5.13,-1.63,1.63,5.13])light(north,'high-'+x,x,2.81,1.68,1.43,'fixed',4,3)
  rain(north,eaves,7.5)
  rain(south,eaves,7.5)
  entry(yard,'yard-door',.85,green,1.3,'boarded',0,2.34)
  light(yard,'yard-light',-1,2.36,1.25,1.69,'fixed')
}

// The change in depth of the houses immediately east of the Castle
// Street turn is clear on the stippled sheet. The overhang itself is a
// reading of this narrow plot using the nearby No.20 as an analogue.
// The unbroken bressummer returns to the post at either end. There is
// no projection onto the ground plan along the lane.
function tenements(){
  const p=run(69.85,462.49,59.18,461.36),d=6.78,h=5.57,deck=2.67,out=.338,w=p.w
  const roof={rise:2.37,cover:tile}
  const m=building(p,{id:'church-south/jetty',width:w,depth:d,wall:lime,eaves:h,roof,
    period:1907,source:source+' Phipson POX0077887 (1901) for local render and bressummer.',
    inferred:'Jetty, divided doors and paired casements. Position from the two plot lines.'})
  const ground=m.elevation('front',p,{base:-1.48,top:deck,skin:true,wall:ochre})
  const upper=m.elevation('jetty',face(p,0,out),{base:deck,skin:true})
  const back=m.elevation('rear',face(p,0,-d,pi),{base:-1.48,skin:true})
  p.box(0,(h-1.48)/2,-d/2,w,h+1.48,d-2*facingDepth,lime)
  p.box(0,(h+deck)/2,out/2-facingDepth,w,h-deck,out,lime)
  p.block(0,-d/2,w,d)
  p.box(0,deck-.102,out/2,w,.209,out+.112,oak)
  pitch(p,0,h,(out-d)/2,w,d+out,roof.rise,tile,lime)
  m.part('bressummer',{kind:'beam',x:0,y:deck-.102,z:out/2,width:w,height:.209,depth:out+.112})
  for(const x of [-w/2+.13,0,w/2-.13]){
    p.box(x,1.032,.041,.172,2.87,.168,umber)
    p.beam(x,2.1,.074,x,deck-.168,out,.143,oak)
  }
  for(const k of sides){
    const x=k*3.26
    entry(ground,'leaf-'+k,k*.98,k<0?green:umber,.92,'boarded',.215,1.91)
    light(ground,'room-'+k,x,1.48,1.69,1.12,'casement',3,3)
    light(upper,'chamber-'+k,k*2.96,4.1,k<0?1.67:1.41,1.28,'casement',3,4)
    upper.box(k*2.96,3.357,.041,k<0?1.89:1.63,.114,.229,umber)
    ground.box(x,2.137,.025,1.94,.143,.168,oak)
    entry(back,'scullery-'+k,-k*1.11,green,.87,'boarded',0)
    light(back,'back-'+k,-x,1.47,1.06,1.05,'casement',2,3)
    light(back,'loft-'+k,-x,3.98,1.02,1.17,'casement',2,3)
  }
  apron(ground,2.91,3.3)
  upper.box(0,h-.08,.047,w,.128,.193,iron)
  downpipe(p,{head:false,path:[[.205,h-.13,out+.09],[.205,2.46,out+.09],[.205,2.21,.096],[.205,.12,.096]]})
  stack(p,-.43,h+2.23,(out-d)/2,3,plum)
}

// The map labels the low cross range against the square "Smithy".
// Put the hearth near the blind west head. The broad pair of doors,
// louvred ridge ventilator and strap hinges are deductions from use.
function smithy(){
  const p=run(68.96,543.54,70.34,538.15),length=13.13
  const q=face(p,p.w/2,-length/2,pi/2)
  q.w=length
  const {front,rear,ends}=streetRange({id:'church-south/smithy',period:1907,source,
    inferred:'Structure above wall plate, working lights, stack and ventilator',
    wall:plum,depth:p.w,eaves:3.49,roof:{rise:1.56,cover:tile},gableEnds:[-1]},q)
  const gate=ends[-1]
  gate.door({id:'forge',sill:.087,width:2.09,height:2.5,kind:'boarded',paired:true,paint:oak})
  gate.box(0,2.69,.014,2.41,.196,.19,umber)
  for(const k of sides){
    for(const y of [.36,2.34]){
      gate.box(k*.627,y,.009,.857,.085,.054,iron)
      gate.cyl(k*1.08,y,.056,.047,.047,.212,iron,7)
    }
    gate.beam(k*.954,.46,.006,k*.12,2.22,.006,.077,umber)
    gate.beam(0,5.1,.092,k*2.84,3.52,.092,.111,umber)
  }
  light(gate,'over-door',0,4.106,1.15,.684,'fixed',3,2)
  for(const x of [-4.1,0,4.1])light(front,'forge-'+x,x,2.26,2.25,1.22,'fixed',5,2,'#574138')
  light(rear,'high',1.35,2.64,1.56,.78,'fixed',4,2)
  stack(q,4.46,5.47,-p.w/2,2,plum)
  const ridge=face(q,0,-p.w/2)
  ridge.box(0,4.94,0,4.32,.92,1.09,iron)
  for(const k of sides)for(let i=0;i<4;i++)
    ridge.box(0,4.95+i*.114,k*.571,4.38,.049,.173,umber,0,0,k*.38)
  pitch(ridge,0,5.36,0,4.62,1.34,.274,slate,umber)
}

// The tall end window in Taunt is partly hidden by the weatherboarded
// shed. A pale pair of gates stands across the near side of the yard.
function boardShed(){
  const p=run(74.56,541.48,79.13,542.73),d=4.37
  const q=face(p,p.w/2,-d/2,pi/2)
  q.w=d
  const {ends,front}=streetRange({id:'church-south/board-shed',period:1909,source:housing,
    inferred:'Gate spacing and depth against Paradise Place',depth:p.w,eaves:3.13,
    wall:plum,roof:{rise:1.07,cover:slate},gableEnds:[-1]},q)
  for(const f of [ends[-1],front]){
    for(let i=0;i<23;i++){
      const y=.18+i*.177
      const w=y>3.13?(f===front?0:p.w*(1-(y-3.13)/1.07)):f.w
      if(w>.15)f.box(0,y,.064,w,.189,.067,'#564137',0,0,-.149)
    }
  }
  const g=run(74.32,542.19,79.17,543.54)
  for(const k of sides){
    const leaf=face(g,k*g.w/4,0)
    for(let j=-3;j<=3;j++)leaf.box(j*g.w/14,.93,.031,g.w/14-.01,2.2,.098,j===1?umber:'#91816a')
    for(const y of [.288,1.84])leaf.box(0,y,.097,g.w/2,.104,.076,oak)
    leaf.beam(-k*1.07,1.83,.104,k*1.07,.29,.104,.086,oak)
    leaf.box(k*1.154,.936,.012,.19,2.41,.224,umber)
  }
  g.block(0,0,g.w,.16)
}
