import {rim,spandrels} from './kebleTracery.js'
import {arc,combine,sample} from '../architecture/geometry/sketch.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {nicheStatue} from './kebleStatues.js'
import {Color} from 'three'
import {posedStatue,figureRelief} from '../architecture/ornament/figureRelief.js'
import {scroll} from '../architecture/craft/wrought.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {face,stone,buff,blue,red} from './kebleDetail.js'

const dress=new Color(stone),edge=new Color(buff),brick=new Color(red)
const iron='#393537',crest={ornament:iron},sides=[-1,1]

// A projecting stop beds the descending label on the sill.
export function chapelLabel(f,order,x,width,spring,rise,sill){
  order.label(f,{x,width,spring,rise,drop:spring-sill,stops:false})
  for(const k of sides)f.box(x+k*(width/2+.107),sill-.045,.082,.238,.13,.243,{ornament:buff})
}

// Landow, Victorian Web Butterfield 1m. The centre light springs
// higher, between two small trefoils, below a five-lobed eye.
export function chapelLight(f,order,paint,id,x,sill,width,height,lights){
  const rise=width*.676,spring=sill+height-rise
  const arch=archPath(x,spring,width/2,rise,true,18)
  const outline=[[x-width/2,sill],...arch,[x+width/2,sill]]
  const pitch=(width-.14)/lights,r=(pitch-.142)/2
  const holes=[],rings=[],heads=[],eyes=[]
  const saddle=mouldings(f,210),metal=new Color(iron)
  for(let i=0;i<lights;i++){
    const u=x+(i-(lights-1)/2)*pitch
    const h=spring+(lights===3&&i!==1?-.25:.1)*pitch
    const crown=lights===3&&i===1?archPath(u,h,r,r*1.12,true):cuspedHead(u,h,r,r*.98,3)
    heads.push([u,h,r+.133,Math.max(...crown.map(p=>p[1]))-h+.113])
    holes.push([[u-r,sill+.12],...crown,[u+r,sill+.12]])
    for(let v=sill+.62;v<h-.05;v+=.61){
      saddle(metal,[u-r,v-.016,-.08],[u+r,v-.016,-.08],[u+r,v+.016,-.08],[u-r,v+.016,-.08])
      saddle(metal,[u-r,v-.016,-.08],[u+r,v-.016,-.08],[u+r,v-.016,-.117],[u-r,v-.016,-.117])
    }
    if(lights===3&&i!==1){
      holes.push(roundel(u,spring+.52*pitch,.234*pitch,3))
      eyes.push([u,spring+.52*pitch,.234*pitch+.102])
    }
  }
  if(lights===7){
    for(let i=-1;i<=1;i++){
      const u=x+i*pitch*1.87
      holes.push(roundel(u,spring+pitch*1.46,.697*pitch,4))
      eyes.push([u,spring+pitch*1.46,.697*pitch+.113])
    }
    eyes.push([x,spring+rise*.634,rise*.177+.123])
    holes.push(roundel(x,spring+rise*.634,rise*.177,5))
  }else{
    const y=spring+rise*.57,r=rise*(lights===3?.255:.212)
    holes.push(roundel(x,y,r,lights===3?5:4))
    rings.push(roundel(x,y,r+.058))
    eyes.push([x,y,r+.128])
  }
  const main=holes.length
  holes.push(...spandrels(x,spring,width,rise,heads,eyes,.135))
  f.opening({id,kind:'tracery',x,y:sill+height/2,width,height,lights,rise,bars:0},()=>{
    const draw=mouldings(f,1350),trace=stoneTrace(draw)
    trace.plane(dress,.013,outline,holes)
    for(const ring of rings)rim(trace,ring,1.28,.013)
    for(const [i,mouth] of holes.entries()){
      if(i<main)rim(trace,mouth,.91,.013)
      const throat=i<main?insetContour(mouth,.023):mouth
      diamondQuarries(f,throat,{z:-.114,pitch:.263,gauge:.014})
      trace.bevel(edge,mouth,.013,throat,-.036)
      trace.bevel(dress,throat,-.036,throat,-.126)
    }
    for(const k of sides)trace.plane(brick,0,[...arch.filter(([u])=>k*(u-x)>=0),[x+k*width/2,sill+height]])
    paint.add(f,outline,x,sill,width,height,lights===7?'east':'choir',undefined,-.125)
  })
  chapelLabel(f,order,x,width,spring,rise,sill)
  f.box(x,sill-.085,.064,width+.53,.21,.39,buff)
}

// Stage setbacks carry the same horizontal courses around both cheeks.
// The statue is recessed between shafts under its own weathered gable.
export function chapelPier(f,order,x,index,top=19.93){
  const stages=[
    {width:1.06,depth:1.21,top:7.34},
    {width:.96,depth:.969,top:14.64},
    {width:.89,depth:.82,top:16.96},
    {width:.76,depth:.683,top}
  ]
  order.buttresses(f,{axes:[x],base:-.72,id:'spur-'+index,stages,
    pinnacle:{z:.31,width:.692,shaft:.83,height:1.64,crockets:3,panel:false}})
  for(const [y,h,c] of chapelBands){
    const stage=stages.find(s=>y<s.top)
    if(stage)f.box(x,y,stage.depth/2,stage.width+.043,h,stage.depth+.049,c)
  }
  const g=face(f,x,.82)
  g.box(0,15.72,.032,.591,1.916,.084,blue)
  for(const k of sides)g.cyl(k*.34,15.54,.134,.062,.066,1.67,buff,8)
  order.label(face(g,0,.469),{width:.635,spring:16.23,rise:.49,stops:false})
  for(const k of sides){
    g.cyl(k*.34,16.291,.134,.091,.063,.123,{ornament:stone},8)
    g.box(k*.34,16.387,.273,.185,.095,.532,buff)
  }
  g.gable(0,16.42,.318,.54,.58,.852,stone,Math.PI/2)
  nicheStatue(g,index,order)
  f.part('niche-'+index,{kind:'statue',x,y:15.54,width:.68,height:1.74,projection:1.36})
  f.cyl(x,top+2.824,.31,.018,.031,.81,crest,6)
  f.box(x,top+2.99,.31,.378,.038,.042,crest)
}

export const chapelBands=[
  [.58,.265,blue],[.803,.188,stone],[2.11,.25,stone],[5.947,.188,buff],
  [6.47,.104,stone],[7.91,.198,buff],[8.83,.113,stone],[10.16,.27,buff],
  [11.34,.149,stone],[12.18,.121,buff],[13.09,.202,stone],[14.1,.142,buff],
  [17.42,.19,stone],[18.41,.16,blue],[19.2,.198,stone]
]

// Landow 1l. The moulded entrance frames a second, lower arch.
// Keep the wrought straps in the plane of the oak, behind both shafts.
export function chapelDoor(f,order){
  const width=2.23,sill=.725,height=3.16,y=sill+height/2
  f.part('west-doors',{kind:'entrance',leaf:'boarded',paired:true,x:0,y,width,height,sill,
    leafHeight:height,depth:f.cut(0,y,width,height)})
  f.box(0,y,-.109,width,height,.072,'#774830')
  for(let j=-6;j<=6;j++)f.box(j*width/14,y,-.068,.018,height,.02,'#4a3028')
  f.box(0,y,-.037,.095,height,.056,iron)
  for(const v of [sill+.063,1.341,1.968,2.499,3.382]){
    f.box(0,v,-.044,width,v===1.968?.143:.084,.05,iron)
    if(v<1||v===1.968)continue
    for(const x of [-.818,-.317,.317,.818]){
      f.cyl(x,v,.003,.034,.034,.038,iron,8,0,Math.PI/2)
      for(const k of sides)for(const h of sides)
        scroll(f,{x:x+.139*k,y:v+.136*h,z:-.026,radius:.057,turns:.88,
          hand:k*h,start:h*Math.PI/2,to:[x,v,-.026],colour:iron})
    }
  }
  for(const k of sides){
    f.cyl(k*1.235,y,.118,.093,.093,height,stone,12)
    f.cyl(k*1.46,y,.225,.107,.107,height,buff,12)
    for(const v of [sill+.16,sill+height-.079])f.cyl(k*1.235,v,.118,.129,.142,.174,buff,12)
    f.cyl(.68*k,4.21,.057,.165,.165,.063,blue,12,0,Math.PI/2)
  }
  const tympanum=stoneTrace(mouldings(f,260))
  const eyes=sides.map(k=>roundel(.68*k,4.21,.146,4))
  const field=[[-1.173,3.871],...archPath(0,3.887,1.173,1.517,true),[1.173,3.871]]
  tympanum.plane(edge,.116,field,eyes)
  for(const eye of eyes){
    rim(tympanum,eye,.56,.116)
    tympanum.bevel(dress,eye,.116,eye,.037)
  }
  f.cyl(0,4.562,.101,.406,.406,.129,stone,24,0,Math.PI/2)
  f.box(0,4.562,.163,.862,.076,.076,blue)
  f.box(0,4.562,.166,.076,.897,.082,blue)
  order.label(f,{width:2.41,spring:sill+height,rise:1.566})
  order.label(face(f,0,.133),{width:2.782,spring:sill+height,rise:1.874})
  order.label(face(f,0,.122),{width:3.465,spring:7.076,rise:2.372,drop:6.36})
  for(const k of sides){
    f.cyl(k*1.782,3.855,.101,.123,.153,6.34,buff,12)
    f.beam(k*2.016,8.404,.193,0,10.823,.193,.193,stone)
  }
  for(let i=0;i<5;i++)f.box(0,sill*(i+1)/5-.455,1.363-i*.303,
    3.985-i*.073,.91,.307,stone)
  f.box(0,.475,.071,3.648,.5,.146,stone)
  const plate=stoneTrace(mouldings(f,225)),holes=[]
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)holes.push(roundel(.342*i,6.022+j*.324,.146,4))
  const border=[[-1.568,5.845],[-1.568,6.842],[1.568,6.842],[1.568,5.845]]
  plate.plane(edge,.079,border,holes)
  for(const hole of holes){
    rim(plate,hole,.29,.079)
    plate.bevel(edge,hole,.079,insetContour(hole,.012),.031)
  }
  f.box(0,6.339,.012,3.15,1.023,.056,blue)
  // AD 62/3/27 and Landow 1f show a low group either side of a
  // taller central figure. The drapery, gestures and attributes are
  // estimates. Keep the side figures below the turning mouldings.
  const fieldTop=[[-1.689,6.859],...archPath(0,7.076,1.689,2.319,true),[1.689,6.859]]
  plate.plane(new Color('#846651'),.072,fieldTop)
  f.box(0,6.926,.122,3.432,.135,.265,buff)
  for(const k of [-1,0,1]){
    const scale=k?.69:1.07,x=k*.828,y=6.992+1.58*scale
    f.cyl(x,y,.101,.216*scale,.216*scale,.092,buff,18,0,Math.PI/2)
    figureRelief(f,{x,y,z:.187,scale,compression:.44,look:-.417*k,bow:k?.135:0,colour:stone,
      hands:k?[[-.056,1.188,.313],[.051,1.198,.315]]:[[-.357,1.251,.256],[.326,1.119,.326]],
      range:145,bed:.069,dress({joint,loft}){
        joint(0,.96)
        loft([[0,.342,.189],[.132,.323,.177],[.58,.264,.179],[1.08,.169,.151],
          [1.348,.229,.164],[1.448,.094,.082]],'white',34,
          (p,t,j)=>{p[2]+=.032*Math.sin(8*t+j*.312)})
      }})
    if(k)for(let j=0;j<4;j++)
      f.beam(x,7.326+j*.056,.142,k*(1.506-.108*j),7.909+.091*j,.118,.119,stone)
  }
  f.part('tympanum',{x:0,y:8.121,width:3.416,height:2.519,projection:.351,kind:'relief'})
}

// Landow 1g shows the saint's upper hand left of the shaft, spear
// falling to viewer's right into the upturned jaws. Reverse inferred.
export function chapelFigure(f,base){
  f.box(0,base+.212,-.071,1.016,.756,.819,buff)
  const statue=posedStatue(f,{x:-.074,y:base+.584,z:-.112,height:1.866,
    hands:[[-.155,1.619,.261],[.055,1.029,.27]],look:.37,bow:.318,colour:stone})
  const [a,b]=statue.hands
  const grip=t=>a.map((v,i)=>v+t*(b[i]-v))
  const jaw=grip(2.358)
  f.beam(...grip(-.485),...jaw,.042,blue)
  f.ball(0,base+.471,.083,.424,.156,.238,buff)
  f.ball(...jaw,.132,.145,.144,buff)
  f.beam(.233,base+.411,.161,...jaw,.153,buff)
  for(let i=0;i<4;i++)f.cyl(-.315+i*.102,base+.657+.062*i,.109,.008,.083,.312,stone,5,-.77)
}

// The oculus over the door is a cinquefoil with louvres behind it.
// In the transept each satellite is a separate circular hole.
export function chapelRose(f,y,r,vent=false,transept=false){
  const trace=stoneTrace(mouldings(f,1020))
  const border=roundel(0,y,r),holes=vent?[roundel(0,y,r*.81,5)]:[roundel(0,y,r*.264)]
  if(!vent){
    // Plate 1m. The five little spaces against the outer ring are
    // open too. Subtract the backs of the rolls to recover their arcs.
    const disc=(x,y,r)=>[[arc([x,y],r,0)]]
    let gaps=combine(disc(0,y,.913*r),disc(0,y,.39*r),'difference')
    for(let j=0;j<5;j++){
      const a=2*Math.PI*j/5,x=Math.sin(a)*.612*r,v=y+Math.cos(a)*.612*r
      holes.push(roundel(x,v,.277*r))
      gaps=combine(gaps,disc(x,v,.373*r),'difference')
    }
    for(const path of gaps)holes.push(sample(path))
  }
  trace.plane(dress,.114,border,holes)
  trace.bevel(edge,border,.114,border.map(([u,v])=>[u*1.09,y+(v-y)*1.09]),-.01)
  const panes=stoneTrace(glassFaces(f,1021))
  for(const [i,mouth] of holes.entries()){
    if(i<6)rim(trace,mouth,.72,.114)
    const throat=i<6?insetContour(mouth,.023):mouth
    trace.bevel(edge,mouth,.114,throat,.052)
    trace.bevel(dress,throat,.052,throat,.014)
    if(!vent)panes.plane(new Color('#394654'),.014,throat)
  }
  if(vent){
    trace.plane(new Color(blue),.014,holes[0])
    for(let j=-2;j<3;j++)f.box(0,y+j*r*.218,.057,r*1.29,.039,.047,'#766758')
  }
  if(transept){
    // 1m. Unlike the glass below, the upper cinquefoil is blind,
    // with the brick beds of the rake visible right through it.
    const foil=roundel(0,y+2.074,.432,5)
    trace.bevel(edge,foil,.09,foil,.002)
    rim(trace,foil,1.54,.09)
    for(const k of sides){
      const x=1.978*k,v=y-.736
      const flower=roundel(x,v,.263,8)
      trace.plane(edge,.078,roundel(x,v,.357),[flower])
      trace.bevel(dress,flower,.078,flower,.012)
      rim(trace,roundel(x,v,.313),1.11,.078)
      f.cyl(x,v,.023,.31,.31,.045,buff,20,0,Math.PI/2)
      f.ball(x,v,.069,.103,.103,.086,{ornament:stone})
    }
  }
  f.part('rose',{x:0,y,width:2*r,height:2*r,kind:'roundel',projection:.114})
}

export function chapelScreen(f,order,x=0){
  const width=2.72,height=7.31,sill=11.92,y=sill+height/2
  f.part('screen',{x,y,width,height,kind:'louvres',depth:f.cut(x,y,width,height)})
  f=face(f,x,0)
  const plate=stoneTrace(mouldings(f,565)),holes=[]
  const border=[[-1.36,sill],[-1.36,19.23],[1.36,19.23],[1.36,sill]]
  for(const k of sides){
    for(let j=0;j<5;j++){
      const v=sill+.555+j*1.041
      holes.push(roundel(.64*k,v,.412,4))
      f.box(.64*k,v+.52,.053,1.28,.083,.134,buff)
    }
    const x=k*.626
    holes.push([[x-.503,17.258],...archPath(x,17.43,.503,.614,true),[x+.503,17.258]])
  }
  holes.push(roundel(0,18.49,.484,4))
  plate.plane(dress,.021,border,holes)
  for(const mouth of holes){
    rim(plate,mouth,.96,.021)
    const throat=insetContour(mouth,.026)
    plate.bevel(edge,mouth,.021,throat,-.034)
    plate.bevel(dress,throat,-.034,throat,-.088)
  }
  f.box(0,y,-.115,width,height,.059,blue)
  f.box(0,y-.954,.041,.121,height-1.908,.135,stone)
  order.label(f,{width,spring:17.344,rise:1.886,drop:17.344-sill})
}
