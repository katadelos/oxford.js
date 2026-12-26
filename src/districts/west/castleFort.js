import {Color} from 'three'
import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {run,face,pi,sides,groundLevel} from '../../architecture/range.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {castleGrille} from './castleFortScreen.js'

const id='oxford-castle/fort/'
const rubble=material('rubble','#998d75'),bed=material('rubble','#afa185')
const stone=material('weatheredAshlar','#bfaf90'),iron='#342e27'
const limestone=new Color('#b7a786'),shade=new Color('#827863'),core=new Color('#9d917a')
const rect=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]]
function round(x,sill,w,h,rise){
  const r=w/2
  const path=[[x-r,sill],[x+r,sill]]
  for(let i=0;i<=10;i++)path.push([x+r*Math.cos(i*pi/10),sill+h-rise+rise*Math.sin(i*pi/10)])
  return path
}

function pierce(f,name,x,sill,width,height,depth){
  f.aperture({x,width,base:sill,top:sill+height,part:name})
  f.part(name,{kind:'embrasure',x,y:sill+height/2,z:-depth/2,width,height,depth})
}

// The cross has a shallow throat opening to a round-headed embrasure
// on the walk. Use the full wall depth for cuts in each stage.
function cross(f,name,x){
  const sill=21.5,height=2.09,width=1.39,axis=22.57
  pierce(f,name,x,sill,width,height,.94)
  const trace=stoneTrace(mouldings(f,1600))
  const slot=(r,c,a)=>[[x-r,sill+.18],[x+r,sill+.18],[x+r,axis-c],[x+a,axis-c],
    [x+a,axis+c],[x+r,axis+c],[x+r,sill+1.91],[x-r,sill+1.91],
    [x-r,axis+c],[x-a,axis+c],[x-a,axis-c],[x-r,axis-c]]
  const panel=rect(x,sill,width,height),lip=slot(.081,.081,.333),cut=slot(.059,.06,.31)
  const back=slot(.095,.085,.36),arch=round(x,sill+.08,1.09,1.95,.55)
  // Short sill and hood blocks, paired jambs until the horizontal
  // arms require the two deeper side stones.
  trace.plane(core,0,panel,[lip])
  function course(path){
    trace.plane(limestone,.012,path)
    trace.bevel(limestone,path,.012,path,0)
  }
  const beds=[sill,sill+.18,21.96,22.24,axis-.081,axis+.081,22.92,23.23,sill+1.91,sill+height]
  for(let i=1;i<beds.length;i++){
    const y=beds[i-1]+.006,h=beds[i]-y-.006
    if(i===1||i===9)course(rect(x,y,.74,h))
    else for(const k of sides){
      const inner=i===5?.333:.081,outer=i===5?.65:(i+k*.5)%2<1?.459:.333
      course(rect(x+k*(inner+outer)/2,y,outer-inner,h))
    }
  }
  trace.bevel(limestone,lip,0,cut,-.045)
  trace.bevel(shade,cut,-.045,back,-.24)
  trace.plane(shade,-.24,arch,[back])
  trace.bevel(core,arch,-.24,arch,-.94)
  trace.plane(core,-.94,panel,[arch])
}

// West pair lighting the lower stage. POX0089619 (1903), surviving
// OxfordCastle_StGeorgesTower_WestWindows.jpg. The bar ends turn into
// the jambs, across the face of the upper arch.
function grille(f,name,x,y,w,h,rise,n){
  pierce(f,name,x,y,w+.48,h+.43,2.74)
  const trace=stoneTrace(mouldings(f,800))
  const surround=rect(x,y,w+.48,h+.43),inner=round(x,y+.18,w,h,rise)
  const outside=round(x,y+.13,w+.1,h+.1,rise+.05)
  const splay=round(x,y+.09,w+.46,h+.23,rise+.1)
  trace.plane(limestone,0,surround,[outside])
  trace.bevel(core,outside,0,inner,-.059)
  trace.bevel(shade,inner,-.059,inner,-.56)
  trace.bevel(shade,inner,-.56,splay,-2.74)
  trace.plane(core,-2.74,surround,[splay])
  const bars=retain(f,name)
  for(let i=0;i<n;i++){
    const a=y+.18+h*(i+1)/(n+1)
    bars.box(x,a,.017,w+.29,.043,.043,iron)
    for(const k of sides)bars.box(x+k*(w+.29)/2,a,-.044,.041,.041,.157,iron)
  }
  bars.box(x,y+.18+h/2,-.033,.041,h+.11,.041,iron)
  f.box(x,y+.18+h/2,-.69,w+.27,h+.23,.058,'#3b3530')
  for(const k of sides)bars.box(x+k*w/4,y+.18+h/2,-.568,.029,h,.029,iron)
}
function mullions(f,name,y,w,h,n,depth){
  pierce(f,name,0,y,w,h,depth)
  const bars=retain(f,name)
  f.box(0,y+h/2,-.76,w+.02,h,.066,'#322f29')
  for(const k of sides){
    f.box(k*(w+.138)/2,y+h/2,-.166,.154,h,.391,stone)
    f.box(0,y+(k>0?h+.079:-.079),-.146,w+.41,.158,.406,stone)
  }
  for(let i=1;i<n;i++)bars.box(-w/2+w*i/n,y+h/2,-.159,.101,h,.188,stone)
  for(let i=0;i<n*2;i++)bars.box(w*((i+.5)/(2*n)-.5),y+h/2,-.356,.032,h,.032,iron)
}

// OS XXXIII.15.21, POX0582104, AHC/10019 fig.7, checked against the
// D-wing axis and stream. Keep the 1 m EA height. POX0089619 records
// the stopped central arch on the northern parapet.
function tower(){
  const s=site(0,0,-63.35,366.44,-.399)
  const width=11.05,eaves=23.92
  const model=building(face(s,0,width/2),{id:id+'tower',width,depth:width,eaves,wall:rubble,
    period:'1907',source:'NHLE 1369490. POX0089619, POX0102438 July 1907, POX0555520, POX0144197.',
    inferred:'Heights of the offsets, interior floor levels and bars, east windows from surviving fabric.'})
  s.block(0,0,width,width)
  const stages=[[-2,8.24,width,2.74],[8.24,15.83,10.67,2.29],[15.83,21.18,10.31,1.83],[21.18,eaves,9.96,.94]]
  for(const [j,[base,top,size,depth]] of stages.entries()){
    const half=size/2
    for(const [side,name] of ['south','east','north','west'].entries()){
      const p=face(face(s,0,0,side*pi/2),0,half)
      const f=model.elevation(name+'-'+j,p,{width:size,base,top})
      f.cut=facade(f,size-(side%2?2*depth:0),top,base,rubble,depth)
      if(j===0&&name==='west'){
        grille(f,'low-barred-light',-.27,4.03,.719,1.05,.12,5)
        grille(f,'high-barred-light',-.27,5.51,.726,1.37,.41,4)
      }
      if(name==='east'){
        // The former chapel crypt is entirely under D Wing. Its re-set
        // Romanesque columns and vault are hidden below the yard levels.
        if(j===1)mullions(f,'lower-prison-light',10.32,1.28,1.68,1,depth)
        if(j===2)mullions(f,'upper-prison-light',16.97,1.61,1.467,3,depth)
      }
      if(j===3){
        cross(f,'left-loop',-2.22)
        cross(f,'right-loop',2.22)
        if(name==='north'){
          const trace=stoneTrace(mouldings(f,800)),arc=round(0,21.45,1.3,2.02,.65)
          const outer=round(0,21.41,1.68,2.264,.84)
          trace.plane(limestone,.018,outer,[arc])
          trace.bevel(core,arc,.018,arc,-.158)
          pierce(f,'stopped-arch',0,21.398,1.43,2.124,.94)
          trace.plane(core,0,rect(0,21.398,1.43,2.124),[arc])
          f.box(0,22.46,-.549,1.43,2.124,.782,bed)
          for(const u of [-3.28,3.28]){
            f.box(u,21.02,.299,.31,.213,1.04,rubble)
            f.beam(u,20.66,.175,u,20.96,.588,.213,rubble)
          }
        }
        // Upright rough stones along the parapet in the Taunt photographs.
        for(let i=0;i<23;i++){
          if((side===0&&i>=19)||(side===1&&i<=3))continue
          const h=[.151,.201,.182,.135,.156,.217,.172][i%7]
          p.box((i-11)*size/23,top+h/2-.036,-.16,size/23-.014,h,.32,bed)
        }
      }
    }
    const inner=size-2*depth
    s.box(0,base-.103,0,inner+.49,.207,inner+.49,j===3?'#65615b':'#544432')
  }
  stair(s,model)
}

// The stair sits in the SE corner with a convex return towards the
// mill (POX0102438). The narrow lights climb past the blocked way on
// to the former curtain. NHLE 1369490 and Oxford History, City Wall,
// The Castle (c.1905). Angle of the doorway and shutter inferred.
function stair(s,model){
  const stair=face(s,4.63,4.64,pi/4)
  const r=1.65,h=24.18,back=-1.48
  stair.block(0,0,2.92,3.18)
  // Two long cheeks, a flat door face and the two canted arrises.
  for(const [i,angle] of [-pi/2,-pi/4,0,pi/4,pi/2].entries()){
    const side=Math.abs(angle)===pi/2,half=r*Math.tan(pi/8)
    const width=side?half-back:half*2
    const p=face(face(stair,0,0,angle),side?Math.sign(angle)*(-back-half)/2:0,r)
    const f=model.elevation('turn-'+i,p,{width,base:-1.1,top:h})
    const depth=side||i===2?.62:.247
    f.cut=facade(f,width,h,-1.1,rubble,depth)
    if(i===2){
      pierce(f,'curtain-door',0,8.08,1.04,2.03,.62)
      f.box(0,9.095,-.445,1.06,2.03,.14,'#483528')
      for(let j=-2;j<=2;j++)f.box(.206*j,9.095,-.357,.199,2.02,.042,'#68513a')
      for(const y of [8.44,9.74])f.box(-.08,y,-.317,.88,.091,.043,iron)
      for(const k of sides)f.box(k*.591,9.095,-.094,.143,2.03,.23,stone)
      f.box(0,10.223,-.091,1.33,.229,.217,stone)
      f.box(0,7.979,.094,1.35,.21,.582,stone)
    }
    const heights=[[12.64,16.28],[],[18.69],[14.23,17.27],[20.12]][i]
    for(const [j,y] of heights.entries()){
      const w=j?.31:.22
      pierce(f,'stair-light-'+j,0,y,w,.306,depth)
      f.box(0,y+.153,-depth+.04,w,.306,.12,'#322d26')
      for(const k of sides)f.box(0,y+.153+k*.224,-.06,w+.23,.142,.132,bed)
    }
    f.box(0,h+.055,-.147,width,.11,.307,bed)
  }
  stair.cyl(0,h-.059,0,1.769,1.769,.124,'#8e826a',8,0,0,pi/8)
}

// AHC/10019 fig.7, traced from POX0582104. Retain the broader
// footing on the line of the defences by St George's. The exposed
// parapets are the prison's (Taunt, POX0102494 and POX0089619).
function wall(name,points,high){
  for(let i=1;i<points.length;i++){
    const s=run(...points[i-1],...points[i]),w=s.w,d=high?.88:.52
    const base=-2.6,h=high?5.38:2.15
    const p=face(s,0,d/2)
    const model=building(p,{id:id+name+'-'+i,width:w,depth:d,eaves:h+(high?1.1:0),wall:rubble,
      period:'1907',source:'POX0582104. POX0102494, POX0089619. OXCAMO01 pl.9 for western retaining wall.',
      inferred:'Wall sections, pier spacing and thickness.'})
    model.elevation('outer',p,{base})
    s.box(0,(h+base)/2-.09,0,w+.11,h-base-.18,d,rubble)
    s.box(0,h-.09,0,w+.18,.18,d+.14,stone)
    s.block(0,0,w,high?1.5:d)
    if(high){
      s.box(0,.31,0,w+.27,2.82,1.41,bed)
      s.box(0,1.79,0,w+.29,.168,1.5,stone)
      const n=Math.ceil(w/5.6),step=w/n
      for(let j=0;j<n;j++){
        const x=-w/2+j*step
        s.box(x,(h+base)/2,0,.433,h-base,1.217,bed)
        s.box(x,h-.157,0,.581,.238,1.33,stone)
        s.box(x,h+.48,0,.25,1.017,.34,bed)
      }
      castleGrille(s,w,h)
    }
  }
}

// Magazine on the Drill Ground side of the mound. OA OXWOCPBA figs
// 9a, 10, 1878 and 1900. The enclosure turns *behind* the chamber.
// Door, vents and low slate roof conjectural, public access excluded.
function magazine(){
  const s=run(-63.14,306.86,-62.38,310.43)
  const width=s.w,depth=4.21,eaves=2.87
  const model=building(s,{id:id+'magazine',width,depth,eaves,wall:bed,period:'1907',
    source:'POX0582104. OXWOCPBA figures 9a and 10.',inferred:'Wall and roof section, door and high vents.'})
  const f=model.elevation('front',s,{base:-1.6})
  f.cut=facade(f,width,eaves,-1.6,bed,.43)
  const floor=Math.max(groundLevel(f,0,.1),0)+.061
  pierce(f,'store',0,floor,1.07,1.98,.43)
  const door=retain(f,'store')
  door.box(0,floor+.99,-.29,1.08,1.99,.14,'#3b342c')
  for(let i=-3;i<=3;i++)door.box(i*.151,floor+.99,-.195,.144,1.965,.063,'#61523e')
  for(const k of sides){
    door.box(.617*k,floor+.99,-.065,.172,2.02,.18,stone)
    door.box(-.046,floor+.99+k*.67,-.14,.943,.081,.046,iron)
    pierce(f,'vent-'+k,k*1.224,2.289,.295,.227,.43)
    door.box(k*1.224,2.407,-.37,.34,.256,.172,iron)
    door.box(k*1.224,2.58,0,.46,.128,.209,stone)
    for(const j of sides)door.box(k*1.224+.061*j,2.407,-.04,.028,.235,.027,iron)
    s.box(k*(width/2-.24),(eaves-1.6)/2,-(depth+.43)/2,.48,eaves+1.6,depth-.43,bed)
  }
  s.box(0,floor+2.08,-.132,1.49,.2,.367,stone)
  s.box(0,floor-.107,.107,1.43,.214,.576,stone)
  s.box(0,(eaves-1.6)/2,-depth+.24,width-.96,eaves+1.6,.48,bed)
  s.block(0,-depth/2,width,depth)
  s.box(0,eaves-.09,-depth/2,width+.11,.18,depth+.14,stone)
  const gable=face(s,0,-depth/2,pi/2)
  for(const k of sides){
    gable.gable(k*(depth/2-.13),eaves,0,.26,.662,width,bed)
    gable.box(0,eaves+.334,k*width/4,depth+.23,.123,Math.hypot(width/2,.662)+.19,'#555256',0,0,k*Math.atan2(.662,width/2))
  }
  s.box(0,eaves+.674,-depth/2,.176,.118,depth+.26,'#605d58')
}

export function castleFort(){
  tower()
  wall('north-curtain',[[-70.17,363.58],[-71.31,361.2],[-60.42,346.16]],true)
  wall('south-curtain',[[-66.09,373.01],[-61.96,382.99],[-56.36,388.03],[-51.9,393.12]],true)
  wall('drill-ground',[[-48.04,275.58],[-52.67,278.11],[-60.82,285.97],[-64.2,294.15],
    [-65.27,299.16],[-63.94,306.14],[-58.46,305.27],[-57.43,310.36],[-62.51,311.58],
    [-59.99,316.02],[-55.84,326.44],[-47.95,334.62]],false)
  magazine()
}
