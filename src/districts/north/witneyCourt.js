import {carving} from '../../architecture/ornament/relief.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {hippedRange} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {face,sides,pi,stack} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'

const pale='#d6c3a2',ash='#c7b08f',wall=material('ashlar',ash)

// Royal Arms, NHLE 1053078. May 2025 view from -15126.12,-3815.67.
// The two tails, voids below the flanks and shield are legible
// against the sky. Leave the charges and lettering indistinct.
function royalArms(f){
  f.part('royal-arms',{kind:'sculpture',x:0,y:7.27,width:2.82,height:2.21})
  f.box(0,6.29,.06,3.424,.324,.813,wall)
  const g=carving(f,{y:6.42,z:.058,colour:ash,range:540})
  g.slab([[-1.34,0],[-1.18,.176],[-.91,.211],[-.59,.362],[.59,.362],
    [.91,.211],[1.18,.176],[1.34,0]],-.19,.429,.022)
  const shield=[[-.51,1.161],[.51,1.161],[.491,.778],[.337,.522],[0,.329],[-.337,.522],[-.491,.778]]
  g.slab(shield,-.21,.537,.039)
  g.tube(shield.map(([x,y])=>[x,y,.32]),.041,{loop:true})
  g.block(0,.788,.32,.042,.722,.038)
  g.block(0,.854,.32,.948,.036,.038)
  for(const k of sides){
    const p=(x,y,z)=>[k*x,y,z]
    const limb=(points,r)=>g.tube(points.map(x=>p(...x)),r,{caps:true})
    g.oval(k*.969,.572,0,.223,.19,.184)
    g.oval(k*.798,.873,.016,.183,.305,.173)
    limb([[1,.632,0],[.876,.706,0],[.782,1.131,.06]],.133)
    limb([[1.013,.542,.024],[1.243,.387,.067],[1.321,.075,.012]],.063)
    limb([[.929,.581,.131],[.799,.45,.142],[.755,.194,.149]],.061)
    for(const y of [.69,.913])limb([[.782,y,.075],[.619,y+.017,.263],[.496,y+.163,.296]],.059)
    const tail=[[1.075,.61,0],[1.264,.626,0],[1.34,.721,0],[1.324,.803,0],
      [1.114,.928,0],[1.086,1.028,0],[1.144,1.096,0],[1.236,1.044,0]]
    limb(tail,.024)
    g.oval(k*1.248,1.038,.008,.055,.033,.034,7)
    g.oval(k*.765,1.167,.049,.135,.177,.134)
    g.oval(k*.657,1.138,.17,.106,.082,.073)
    g.oval(k*.709,1.207,.18,.019,.018,.017,6)
    if(k<0){
      for(let j=0;j<5;j++)g.oval(k*(.867+.047*Math.sin(j*.78)),1.272-j*.078,.077,.081,.082,.098,7)
      g.block(-.778,1.35,.063,.269,.097,.234)
      for(const x of [-.882,-.778,-.675])g.oval(x,1.42,.081,.04,.072,.045,7)
    }else{
      limb([[.739,1.261,.069],[.62,1.459,.066]],.029)
      g.oval(.842,1.322,.076,.04,.079,.045,7)
    }
    limb([[0,.152,.253],[.612,.243,.272],[.83,.17,.247],[1.195,.114,.179]],.073)
    limb([[0,1.609,0],[k*.189,1.523,0],[.366,1.44,0],[.288,1.284,0]],.069)
  }
  g.oval(0,1.268,.032,.441,.151,.238)
  g.block(0,1.446,.071,.691,.109,.297)
  g.oval(0,1.767,.054,.135,.221,.149)
  g.oval(-.087,1.967,.068,.108,.135,.113)
  g.tube([[.054,1.708,.051],[.239,1.829,.04],[.177,2.028,.023]],.032)
}

// One semicircular head, two raised blocks and the longer key.
// NB the rectangular sash stops below the fan on the same
// springing all the way across the front.
function order(f,x,entry){
  const spring=3.51,r=entry?.742:.671
  const u=face(f,x,entry?.224:0)
  for(const k of sides){
    u.box(k*(r+.143),2.193,.054,.283,2.634,.173,pale)
    if(!entry)u.box(k*(r+.211),3.272,.123,.394,.203,.265,pale)
  }
  const section=profile(.014,-.011).projection(.089).fillet(.045).cavetto(.084,.093)
    .fillet(.031).projection(-.039).fillet(.094).ovolo(.052,.048).fillet(.038).points
  const arc=Array.from({length:23},(_,i)=>[r*Math.cos(i*pi/22),spring+r*Math.sin(i*pi/22),0])
  runMoulding(u,{path:arc,section,plane:'elevation',colour:pale})
  for(const k of sides){
    const block=carving(u,{x:k*.67,y:spring+.56,z:.126,angle:-k*.879,colour:pale})
    block.slab([[-.112,-.193],[.112,-.193],[.176,.214],[-.176,.214]],0,.136,.015)
  }
  carving(u,{y:spring+r,z:.097,colour:pale}).slab(
    [[-.129,-.084],[.129,-.084],[.237,.618],[-.237,.618]],0,.274,.019)
}

export function countyCourt(){
  // Kelly’s Oxfordshire p.354 (1858), NHLE 1053078 (1848).
  // OS SP3510SE labels the adjacent garden. The deep block on
  // its SW edge is the court. Four arched margin lights and an
  // independent door under an open parapet crest. SV May 2025
  // from -15134.04,-3809.26 and -15126.12,-3815.67. Omit later
  // office signs, grilles, lamps and alarms.
  const site={period:1905,source:'OS SP3510SE, NHLE 1053078, Kelly’s p.354',
    inferred:'Courtroom return and stacks, carving and depths',wall,roof:{rise:0,cover:'#656764'}}
  const {front:f,left,right}=hippedRange({...site,id:'witney/county-court',
    from:[-15119.61,-3808.1],to:[-15130.91,-3798.16],depth:8.49,eaves:5.769})
  const centre=face(f,0,.224)
  centre.w=3.39
  const door=f.elevation('portal',centre,{width:3.39,base:-1.19,top:5.072,skin:true,wall})
  f.box(0,1.917,.027,3.39,6.303,.085,wall)
  door.door({id:'hall',width:1.453,height:2.932,sill:.576,paint:'#292c29',paired:true,
    fanlight:'round',fanHeight:.741})
  for(let j=0;j<3;j++)door.box(0,.48-.187*j,.074+j*.288,1.781,.189,.334,ash)
  order(f,0,true)
  for(const x of [-5.298,-2.918,2.918,5.298]){
    f.opening({id:'margin-'+x,x,y:2.67,width:1.341,height:3.02,kind:'fan',lights:1,rows:3})
    for(const k of sides)f.box(x+k*.352,2.359,.011,.032,2.249,.043,'#dfd8bd')
    order(f,x,false)
  }
  for(const k of sides){
    for(const x of [2.007,4.106,6.936]){
      const w=x===6.936?1.083:.657
      for(const y of [.839,2.233,3.401,4.518])f.box(k*x,y,.087,w,.289,.198,pale)
      f.box(k*x,3.281,.145,w+.067,.248,.282,pale)
    }
    for(let j=0;j<8;j++)door.box(k*1.283,j*.539+.639,.05,.792,.506,.151,ash)
  }
  for(const x of [-2.421,2.421])left.opening({id:'office-'+x,x,y:3.536,
      width:1.231,height:1.39,kind:'sash',lights:3,rows:3})
  for(const [s,mitres] of [[left,[0,1]],[f,[1,1]],[right,[1,0]]]){
    s.moulding({y:5.461,mitres,profile:profile(-.041,0).projection(.212)
      .ovolo(.089,.083).fillet(.055).cavetto(.148,.09).fillet(.108).weather(.42,.064).points,colour:pale})
    s.box(0,6.008,-.165,s.w,.568,.439,wall)
    s.box(0,6.284,-.155,s.w+.134,.073,.549,pale)
    const n=s===f?23:13
    for(let j=0;j<n;j++){
      const x=s.w*((j+.5)/n-.5)
      s.box(x,5.278,.133,.187,.498,.314,ash)
      s.box(x,5.421,.22,.311,.133,.414,pale)
    }
  }
  for(const y of [.792,3.508,4.979])f.course({y,height:.118,depth:.336,material:pale})
  royalArms(f)
  const court=face(f,1.296,-8.49)
  court.w=12.452
  const hall=hippedRange({...site,id:'witney/court-house',depth:19.33,eaves:5.289},court)
  for(const s of [hall.right,hall.left])for(let i=0;i<6;i++)
    s.opening({id:'light-'+i,x:(i-2.5)*3.043,y:4.112,width:1.331,height:1.109,
      kind:'sash',lights:3,rows:2})
  for(const k of sides)stack(hall.front,k*5.209,5.699,-13.771,2,ash)
  hall.rear.door({id:'court',width:1.157,height:2.199,paint:'#394138'})
  path([f.survey(0,2.882),f.survey(0,1.148)],1.881)
}
