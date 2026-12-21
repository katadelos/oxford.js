import {marketGround} from './wallingfordPlanting.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {facingDepth} from '../../core/facade.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {portals} from '../../architecture/portal.js'
import {hoodMould} from '../../architecture/hood.js'
import {run,face,pi,sides,stone,trim,iron,brick,slate,pane,oak,sash,arch,pitch,pediment,stack,brickHead,passage} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {clock} from '../../architecture/clock.js'
import {material} from '../../architecture/materials.js'

// OS 25 inch SU6089SE. Coordinates below are pixels in the market
// inset at (1720,1330) on the 4096 px E460000 N190000 square.
const tile='#855649',wash='#e2d6bf',flint='#827d72',cream='#ede3ca',green='#36463d'
function line(x,y,X,Y){
  const p=(a,b)=>[9000+(1720+a)*1500/4096,16500+(1330+b)*1500/4096]
  return run(...p(x,y),...p(X,Y))
}
function spec(id,depth,eaves,rise,c,cover,source=''){
  const role=c===flint?'rubble':c===brick?'brick':c===stone?'ashlar':'render'
  return {id:'wallingford/market/'+id,period:1905,source:'OS SU6089SE '+source,
    inferred:'Heights, colours, rear elevations and unidentified shop fittings',
    depth,eaves,wall:material(role,c),roof:{rise,cover}}
}
function light(f,x,y,w=1.1,h=1.9,kind='sash',lights=3){
  f.opening({id:'window-'+x+'-'+y,kind,x,y,width:w,height:h,lights,rows:4})
}

// Market face and arcade before the west stair. POX0128152 (1910) and
// Taunt POX0119842 (1914), both small. NHLE 1368477 and Geograph 3773261,
// 4597146 for surviving joinery. The dotted OS apron is wider than the
// hatched rear rooms. EA 1 m DSM gives c.9 m to eaves, c.13 m to ridge.
function townHall(){
  const s=line(245,415,220,409),w=s.w,d=18,h=9.17,r=4.16
  const paint='#eee4cc',lead='#69605a',cover='#754938'
  const data=spec('town-hall',d,h,r,'#e6d8b6',cover,'POX0128152, POX0119842, NHLE 1368477')
  const m=building(s,{...data,width:w,base:3.86,period:1910,
    inferred:'Colour, balcony scrolls, rear fenestration, undercroft joinery and beam layout'})
  s.footprint(0,-d/2,w,d)
  s.box(0,(h+3.86)/2,-d/2,w-2*facingDepth,h-3.86,d-2*facingDepth,data.wall)
  for(const [y,over,depth,c] of [[3.55,.04,.14,paint],[3.75,.12,.28,wash],
    [3.91,.26,.09,paint],[3.98,.33,.06,lead],[8.89,.2,.13,wash],[9.09,.5,.15,paint],[h,.56,.06,lead]])
    s.box(0,y,-d/2,w+over,depth,d+over,c)
  hip(face(s,0,-d/2,pi/2),d+.3,w+.3,h,r,cover)
  stack(s,0,13.02,-12.32,2,brick)
  const vane=face(s,0,-w/2,-.23),forged={ornament:iron}
  vane.cyl(0,13.39,0,.083,.16,.34,lead,8)
  vane.box(0,14.13,0,.043,1.36,.043,forged)
  vane.ball(0,13.78,0,.106,.144,.106,'#9f8250')
  for(const a of [0,pi/2])vane.box(0,14.15,0,.77,.033,.035,forged,a)
  vane.box(0,14.57,0,1.17,.034,.034,forged)
  vane.box(-.36,14.57,0,.38,.19,.04,forged)
  for(const k of sides)vane.beam(.36,14.57+k*.11,0,.59,14.57,0,.035,forged)

  const front=m.elevation('front',s,{skin:true})
  const rear=m.elevation('rear',face(s,0,-d,pi),{skin:true})
  for(const x of [-2.85,0,2.85])light(rear,x,6.22,1.28,2.12)
  // Hipped roof behind a projecting, lead-cheeked Venetian dormer.
  const attic=crossGable(front,'attic',{x:0,z:.135,width:2.53,base:h,eaves:10.64,
    rise:1.19,depth:3.53,wall:data.wall,cover,coping:lead})
  attic.opening({id:'centre',kind:'fan',x:0,y:10.2725,width:1.23,height:1.705,rows:2})
  for(const k of sides){
    attic.box(k*1.21,9.905,-1.01,.088,1.47,1.76,lead)
    attic.opening({id:'side'+k,kind:'fixed',x:k*.94,y:9.965,width:.47,height:1.09,lights:1,rows:2})
  }
  hoodMould(attic,{spring:10.51,radius:.67,rise:.67,thickness:.104,colour:paint})
  front.opening({id:'centre',kind:'fan',x:0,y:5.77,width:1.56,height:3.23,lights:4})
  hoodMould(front,{spring:6.605,radius:.916,rise:.916,thickness:.24,colour:paint})
  for(const k of sides){
    front.opening({id:'side'+k,kind:'sash',x:k*1.31,y:5.29,width:.48,height:2.25,lights:1})
    for(const u of [.936,1.684]){
      front.box(k*u,5.25,.13,.24,2.31,.31,paint)
      front.box(k*u,4.24,.14,.31,.27,.38,wash)
      front.box(k*u,6.4,.14,.314,.107,.382,paint)
    }
    front.box(k*1.31,6.61,.13,1.06,.32,.32,wash)
    front.box(k*1.37,6.8,.165,1.15,.106,.45,paint)
  }
  hallBalcony(front)
  for(const k of sides){
    const f=m.elevation('return'+k,face(s,k*w/2,-d/2,k*pi/2),{skin:true,width:d})
    for(let i=-2;i<=2;i++){
      const x=i*3.39
      light(f,x,6.2,1.24,2.14)
      hoodMould(f,{x,spring:7.33,radius:.69,drop:2.21,thickness:.126,colour:paint})
      f.box(x,7.53,.06,1.52,.29,.16,wash)
      f.box(x,7.7,.081,1.72,.1,.28,paint)
    }
    for(const g of [k<0?front:rear,f]){
      for(let i=0;i<15;i++){
        const a=i%2?.37:.55
        for(const edge of sides)g.box(edge*(g.w-a)/2,4.16+i*.32,.022,a,.296,.067,wash)
      }
      const n=Math.round(g.w/.59)
      for(let i=0;i<=n;i++)g.box((i/n-.5)*g.w,8.974,.131,.113,.127,.216,paint)
    }
    for(const x of [-3.39,3.39]){
      const dormer=f.elevation('dormer'+x,face(f,x,-.23),{skin:true,base:9.47,top:10.89,width:1.93})
      dormer.box(0,10.18,-.99,1.93,1.42,1.66,lead)
      light(dormer,0,10.32,1.59,1.06,'casement',4)
      hip(face(dormer,0,-1.26,pi/2),2.52,1.97,10.89,.77,cover)
    }
  }
  hallArcade(s,m,w,d,data.wall)
}

function hallBalcony(f){
  f.box(0,3.944,.62,4.38,.277,1.32,cream)
  f.box(0,4.095,.62,4.45,.067,1.37,'#655c54')
  const rail={ornament:iron}
  for(const y of [4.2,5.24]){
    f.box(0,y,1.21,4.15,.061,.068,rail)
    for(const k of sides)f.box(k*2.04,y,.6,.065,.062,1.21,rail)
  }
  for(const k of sides){
    for(const x of [.67,2.04]){
      f.box(k*x,4.74,1.21,.071,1.25,.072,rail)
      f.ball(k*x,5.387,1.21,.06,.06,.06,iron)
    }
    for(let i=1;i<8;i++)f.box(k*2.04,4.695,i*.151,.029,1.139,.03,rail)
  }
  for(let i=-13;i<=13;i++){
    if(Math.abs(i)===8||Math.abs(i)===10)continue
    f.box(i*.146,4.695,1.21,.027,1.139,.03,rail)
  }
  // Paired scrolls in the two outer panels of Geograph 3773261.
  const quad=mouldings(f),colour=new Color(iron)
  for(const k of sides)for(const hand of sides)for(let j=0;j<4;j++){
    const path=[]
    for(let i=0;i<=15;i++){
      const t=i/15,a=t*2.52*pi
      path.push([k*1.314+hand*(.133-(.133-.1*t)*Math.cos(a)),4.334+j*.255+.114*Math.sin(a)])
    }
    section(path,[[-.012,1.217],[.012,1.217]],(...p)=>quad(colour,...p))
  }
}

// Hatched rear two bays on SU6089SE. D E Pedgley, Wallingford's
// Restoration Town Hall, describes the enclosed part below the chamber.
// Use the old partition and omit the c.1933 stairs and west extension.
function hallArcade(s,m,w,d,wall){
  const base='#605750',shaft='#e4dbc7',edge=w/2-.49,bay=(d-.98)/5
  const room=2*bay+.49,back=d-room
  s.box(0,1.49,-back-room/2,w-1.02-2*facingDepth,4.03,room-2*facingDepth,wall)
  s.block(0,-back-room/2,w-1.02,room,false)
  const skin={base:-.56,top:3.49,skin:true,width:w-1.02}
  const entry=m.elevation('entry',face(s,0,-back),skin)
  entry.door({id:'stairs',x:0,width:1.52,height:2.42,sill:.23,paired:true,paint:oak,trim})
  entry.box(0,2.8,.094,2.02,.17,.283,cream)
  const lower=m.elevation('south',face(s,0,-d,pi),skin)
  lower.door({id:'store',x:0,width:2.11,height:2.71,sill:.17,paired:true,kind:'boarded',paint:green})
  for(const k of sides){
    for(const g of [entry,lower])light(g,k*2.68,1.92,1.29,1.99)
    const side=m.elevation('ground'+k,face(s,k*(w/2-.51),-back-room/2,k*pi/2),{...skin,width:room})
    for(const x of [-bay/2,bay/2])light(side,x+k*.245,1.92,1.23,1.99)
    side.box(0,.03,.037,room,.91,.104,base)
  }
  function column(x,z){
    s.block(x,z,.89,.89,false)
    s.box(x,-.053,z,.89,.694,.89,base)
    s.cyl(x,.374,z,.363,.438,.165,base,12)
    s.cyl(x,.493,z,.363,.363,.082,shaft,12)
    s.cyl(x,1.895,z,.275,.318,2.73,shaft,16)
    s.cyl(x,3.272,z,.32,.32,.084,shaft,12)
    s.cyl(x,3.366,z,.391,.321,.118,shaft,12)
    s.box(x,3.461,z,.82,.11,.82,cream)
  }
  for(let i=0;i<6;i++){
    const z=-.49-i*bay
    for(const k of sides)column(k*edge,z)
    if(i<=3)s.box(0,3.535,z,w-.45,.172,.32,'#645143')
  }
  for(const k of sides){
    column(k*edge/3,-.49)
    s.box(k*edge/3,3.56,-(back+.49)/2,.31,.156,back-.49,oak)
  }
  parcel([[-w/2-.65,.79],[w/2+.65,.79],[w/2+.65,-d],[-w/2-.65,-d]]
    .map(p=>s.survey(...p)),{...gravel,colour:'#a89d89',priority:23})
}

// St Mary-le-More, 1905. OS SU6089SE stepped east end and north porch.
// POX0128152 (1910) and Taunt POX0119847 (1890) show the lost pinnacles,
// pale dial and belfry. Geograph 2060761 confirms the two east gables,
// north chancel door and dressings. NHLE 1182404 for bay counts and lights.
function church(){
  const root=line(230,494,184,487.43),origin=face(root,-root.w/2,0)
  const cover='#695445',wall=material('rubble',flint)
  const portal=portals({stone,trim})
  function plan(id,x,z,w,d,h,r){
    const f=face(origin,x+w/2,z)
    f.w=w
    const site=spec(id,d,h,r,flint,cover,'NHLE 1182404, POX0128152, POX0119847, Geograph 2060761')
    site.inferred='EA surface heights rounded. South lights, roof pitches, dormer positions and pinnacle profiles estimated.'
    return {site,f}
  }
  function range(...args){
    const {site,f}=plan(...args)
    // The east windows rise into the gables. Keep the eaves course on
    // the long walls so it cannot run across the heads of the lights.
    const {depth:d,eaves:h,roof:{rise}}=site,w=f.w,base=-1.42
    const model=building(f,{...site,width:w,base}),ends={}
    f.box(0,(h+base)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,wall)
    f.block(0,-d/2,w,d)
    pitch(f,0,h,-d/2,w,d,rise,cover,wall,[])
    for(const k of sides){
      const end=face(f,k*w/2,-d/2,k*pi/2)
      gableFace(end,{width:d,base,eaves:h,rise,wall})
      ends[k]=model.elevation(k<0?'left-gable':'right-gable',end,{width:d,top:h+rise})
      f.box(0,h-.11,-d/2+k*d/2,w,.19,.19,stone)
    }
    return {ends,front:model.elevation('front',f,{skin:true}),
      rear:model.elevation('rear',face(f,0,-d,pi),{skin:true})}
  }
  const nave=range('nave',0,-4.35,10.35,7.94,8.13,3.94)
  const north=range('north-aisle',0,0,17.08,4.35,6.17,3.24)
  const south=range('south-aisle',-4,-12.29,21.08,5.18,6.17,3.24)
  const choir=range('chancel',-7.04,-5.72,7.04,6.57,6.57,4.19)
  const chapel=range('chancel-north',-4,-2.66,4,3.06,6.17,2.68)
  function glass(f,x,y,width,height,lights,pattern='geometric'){
    const rise=width*.6
    f.opening({id:'light-'+x,x,y,kind:'tracery',pattern,width,height,rise,lights,bars:0})
    hoodMould(f,{x,spring:y+height/2-rise,radius:width/2+.13,rise:rise+.15,pointed:true,drop:.17,colour:stone})
  }
  function verge(f,h,r){
    for(const k of sides)f.beam(k*f.w/2,h+.05,.03,0,h+r+.12,.03,.2,stone)
    f.box(0,h+r+.14,.01,.33,.22,.37,trim)
  }
  function buttress(f,x){
    f.box(x,1.13,.43,.63,3.68,.93,wall)
    f.box(x,3.87,.26,.59,1.99,.62,wall)
    for(const [y,z,d] of [[2.98,.45,1.03],[4.88,.31,.79]])
      f.box(x,y,z,.72,.2,d,stone,0,0,.58)
    for(const y of [.52,1.86,3.8])f.box(x,y,y>3?.27:.44,.66,.24,y>3?.65:.96,stone)
  }
  for(const f of [north.front,south.rear]){
    for(let i=0;i<=4;i++)buttress(f,(f.w-.74)*(i/4-.5))
    for(const i of [-1.5,-.5,.5,1.5]){
      if(f===north.front&&i===.5)continue
      const wide=f===north.front&&i===-1.5
      glass(f,i*(f.w-.74)/4,3.42,wide?2.68:2.09,3.92,wide?3:2,wide?'intersecting':'geometric')
    }
  }
  for(const [f,h,r,w,y,t,n] of [
    [north.ends[-1],6.17,3.24,2.6,4.27,5.12,3],
    [north.ends[1],6.17,3.24,2.19,3.5,4.08,2],
    [south.ends[-1],6.17,3.24,2.76,4.18,5.06,3],
    [south.ends[1],6.17,3.24,2.4,3.5,4.23,2],
    [choir.ends[-1],6.57,4.19,3.62,4.88,6.24,4],
    [chapel.ends[-1],6.17,2.68,1.83,3.8,4.45,2]
  ]){
    verge(f,h,r)
    glass(f,0,y,w,t,n,f===north.ends[-1]?'intersecting':'geometric')
  }
  for(const f of [south.rear,choir.front,choir.ends[-1],south.ends[-1]]){
    f.course({y:.39,height:.78,depth:.21,material:wall})
    f.course({y:.82,height:.13,depth:.32,material:stone})
  }
  // Leave both thresholds free of the projecting flint plinth.
  for(const [f,x,r] of [[north.front,2.36,1.15],[chapel.front,1.08,.84]])for(const k of sides){
    const w=f.w/2-k*x-r
    if(w<.14)continue
    const u=x+k*(r+w/2)
    f.box(u,.39,0,w,.78,.21,wall)
    f.box(u,.82,0,w,.13,.32,stone)
  }
  glass(choir.front,-2.03,3.66,1.95,3.81,2)
  glass(chapel.front,-.69,3.48,1.66,3.68,2)
  portal(chapel.front,{id:'priest-door',x:1.08,width:1.03,height:2.56,spring:1.82})
  verge(nave.ends[-1],8.13,3.94)
  // Four-light clerestory dormers spring from the aisle valleys.
  for(const f of [nave.front,nave.rear])for(const x of [-3.4,0,3.4]){
    const dormer=crossGable(f,'dormer-'+x,{x,width:2.5,eaves:9.64,rise:.72,depth:2.41,wall,cover,base:8.13})
    dormer.opening({id:'clerestory',kind:'square',x:0,y:8.94,width:2.08,height:1.09,lights:4,bars:0})
    dormer.box(0,8.86,-.935,2.5,1.55,1.54,wall)
  }

  // Open stone porch. Only the two cheeks obstruct walking to the oak door.
  const porch=crossGable(north.front,'porch',{x:2.36,z:3.21,width:3.54,eaves:3.64,rise:2.24,depth:3.21,wall,cover})
  for(const k of sides){
    porch.box(k*1.44,1.32,-1.605,.66,4.64,3.21,wall)
    porch.block(k*1.44,-1.605,.66,3.21)
    porch.box(k*1.44,.38,-1.58,.77,.8,3.26,stone)
  }
  porch.box(0,3.5,-1.61,2.22,.28,3.21,wall)
  portal(porch,{id:'outer-arch',width:2.22,height:3.36,spring:2.04,depth:3.21})
  portal(north.front,{id:'north-door',x:2.36,width:1.67,height:2.91,spring:1.9})
  porch.box(0,5.97,0,.14,.81,.16,stone)
  porch.box(0,6.08,0,.56,.14,.16,stone)

  const {site,f}=plan('west-tower',10.35,-4.35,7.05,7.94,18.32,0)
  const tower=hippedRange(site,f)
  for(const p of [tower.front,tower.left,tower.right,tower.rear]){
    // Paired squared belfry lights and a continuous parapet behind the merlons.
    p.opening({id:'belfry',kind:'square',x:0,y:16.1,width:1.82,height:2.68,lights:2,bars:0})
    hoodMould(p,{spring:17.61,radius:1.08,drop:.46,colour:stone})
    for(const k of sides)for(let i=0;i<9;i++)
      p.box(k*.46,14.96+i*.282,-.024,.78,.139,.16,oak,0,0,.42)
    for(const y of [10.44,14.17,17.93])p.box(0,y,.06,p.w,.16,.29,stone)
    p.box(0,18.56,-.16,p.w,.59,.48,wall)
    p.box(0,18.85,-.16,p.w,.12,.58,stone)
    for(let i=-2;i<=2;i++){
      const x=i*p.w/5.7
      p.box(x,19.18,-.16,.69,.69,.48,wall)
      p.box(x,19.55,-.16,.76,.12,.57,stone)
    }
  }
  for(const p of [tower.front,tower.right,tower.rear])
    p.opening({id:'ringing-room',kind:'square',x:0,y:12.42,width:.71,height:1.77,lights:1,bars:0})
  clock(tower.front,16.12,.28,1.31,{rim:iron,face:cream,marks:iron})
  for(const k of sides)for(const z of [-.15,-7.79]){
    const x=k*(f.w/2-.18)
    f.cyl(x,9.37,z,.55,.62,20.7,stone,8)
    f.block(x,z,1.18,1.18)
    for(const y of [10.44,14.17,17.93,19.62])f.cyl(x,y,z,.66,.63,.19,trim,8)
    f.cyl(x,19.94,z,.44,.69,.43,stone,8)
    f.cyl(x,21.7,z,.066,.45,3.19,stone,8)
    for(const y of [20.31,21.14,21.97,22.8]){
      const r=.55-(y-20.31)*.124
      f.cyl(x,y,z,r-.03,r,.14,trim,8)
    }
    f.ball(x,23.33,z,.13,.21,.13,stone)
  }
}

// Taunt HT11494 (POX0119846, 1914) and NHLE 1048499. Model the
// ironwork facing the market, omit the later cinema fittings.
function exchange(){
  // Paul Farmer, Geograph 5402831 (2017), for cornice-to-sill ratios
  // and carved work. The cross-braced rail, full door and plain street
  // face follow Taunt. EA DSM reads ~9.4 m at the ridge. The relief
  // of the mask and tympanum, dial colour and side lights are inferred.
  const s=line(292,399,290.7,425.6),w=s.w
  const source='POX0119846, NHLE 1048499, Geograph 5402831'
  const {rear:f}=streetRange(spec('corn-exchange',9.74,6.47,2.96,brick,slate,source),
    line(373,403,293.3,399.06))
  const bath='#cfbd9c',shadow='#ad9876'
  const a=building(s,{...spec('exchange-portico',.45,6.47,2.96,stone,slate,source),
    width:w,wall:material('ashlar',bath)}).elevation('front',s,{skin:true,base:-1})
  a.box(0,2.76,-.32,w,7.36,.34,bath)
  pediment(a,0,6.47,w,2.96,bath)
  for(const [y,h,z] of [[5.97,.082,.36],[6.11,.21,.45],[6.29,.113,.63],[6.39,.081,.72]])
    a.box(0,y,.116,w+z*.48,h,z,trim)
  clock(a,7.72,.319,.49,{face:'#333c4b',marks:cream})
  a.sign('CORN EXCHANGE ERECTED A.D. 1856',0,6.74,.247,5.57,.289,bath,oak)
  a.door({id:'doors',x:0,width:1.61,height:3.72,sill:.12,paired:true,paint:oak,trim})
  a.box(0,3.97,.105,2.27,.186,.32,trim)
  hoodMould(a,{x:0,spring:4.055,radius:1.03,rise:1.03,thickness:.196,drop:3.95})
  hoodMould(a,{x:0,spring:4.055,radius:.848,rise:.848,thickness:.084,colour:shadow})
  const relief=mouldings(a),warm=new Color(trim),bronze=new Color(iron)
  // Shallow carved shield with paired sprays of corn.
  relief(warm,[-.24,4.68,.162],[.24,4.68,.162],[.19,4.34,.162],[-.19,4.34,.162])
  relief(warm,[-.19,4.34,.162],[.19,4.34,.162],[0,4.16,.169])
  a.box(0,5.21,.139,.32,.33,.31,{ornament:trim})
  a.cyl(0,5.43,.256,.196,.196,.197,{ornament:bath},10,0,pi/2)
  a.box(0,5.41,.369,.074,.137,.082,{ornament:trim})
  for(const k of sides){
    for(let i=0;i<6;i++){
      const u=.207+i*.071,y=4.19+.05*i
      relief(warm,[k*u,y,.13],[k*(u+.078),y+.128,.148],[k*(u+.053),y+.21,.13],[k*(u+.017),y+.119,.148])
    }
    a.box(k*.078,5.49,.347,.097,.036,.054,{ornament:shadow})
    a.box(k*.923,1.99,.079,.16,3.85,.27,bath)
    a.box(k*1.414,3.44,.091,.394,4.16,.32,trim)
    const edge=k*(w/2-.46)
    for(let n=0;n<13;n++)a.box(edge,1.53+n*.324,.092,.917,.302,.32,bath)
    for(const [x,b] of [[k*1.414,.51],[edge,.919]]){
      a.box(x,.66,.088,b,1.59,.421,bath)
      a.box(x,.794,.303,b-.128,.784,.065,stone)
      a.box(x,5.701,.097,b,.389,.337,bath)
      for(const y of [.27,1.34,5.49,5.91])a.box(x,y,.147,b+.092,.122,.391,{ornament:trim})
      for(let j=-2;j<=2;j++){
        const u=x+b*j*.169
        relief(warm,[u-.045,5.583,.267],[u+.045,5.583,.267],[u+.078,5.814,.362],[u,5.884,.407])
      }
    }
    for(const x of [2.266,3.415]){
      light(a,x*k,2.964,.949,3.024,'fan',2)
      hoodMould(a,{x:x*k,spring:4.002,radius:.559,rise:.559,thickness:.151,drop:2.6})
      a.box(k*x,4.002,.083,1.153,.104,.221,trim)
    }
    const u=k*2.84
    a.cyl(u,5.19,.081,.39,.39,.192,trim,20,0,pi/2)
    a.cyl(u,5.19,.188,.289,.289,.062,pane,20,0,pi/2)
    a.box(u,5.64,.179,.196,.342,.163,{ornament:trim})
    for(const y of [.29,1.321])a.box(u,y,.061,2.49,.184,.34,trim)
    for(let n=-4;n<=4;n++)a.cyl(u+n*.251,.808,.076,.057,.095,.847,bath,6)
    // Full X lattice in the opaque relief batch, including on touch.
    for(let i=0;i<=8;i++){
      const x=k*(1.167+i*.449)
      if(i%4===0)a.box(x,.623,.874,.078,1.324,.082,iron)
      if(i===8)continue
      for(const t of sides)section([[x,.64+t*.454],[x+k*.449,.64-t*.454]],
        [[-.023,.873],[.023,.873]],(...q)=>relief(bronze,...q))
    }
    for(const y of [.183,1.114])a.box(k*2.96,y,.874,3.62,.066,.069,iron)
    a.obstacle(k*2.96,.874,3.63,.111)
  }
  for(const x of [-11,-6,0,5,10])light(f,x,3.36,1.49,3.41,'fan')
}

// OS party lines. Upper floors and awnings on the east and island
// fronts follow HT11494. West side and back buildings provisional.
function shop(id,ends,d,h,c,n,tint,entry=0,awning=false){
  const s=line(...ends),rise=Math.min(d*.38,3.2)
  const {front:f,rear}=streetRange(spec(id,d,h,rise,c,c===brick?tile:slate,'POX0119846 (east and north only)'),s)
  if(n<6||awning)f.shop({tint,entry,awning,trade:'parcels',shelves:1,spacing:.91})
  else{
    const width=f.w*Math.floor(n/2)/n
    f.shop({id:'left',x:(width-f.w)/2,width,tint,entry,trade:'parcels',shelves:1,spacing:.91})
    f.shop({id:'right',x:width/2,width:f.w-width,tint:green,entry:1,trade:'parcels',shelves:1,spacing:.99})
  }
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    light(f,x,5.17,1.15,1.85)
    if(h>8)light(f,x,8,1.12,1.61)
    light(rear,x,4.77,1,1.6)
  }
  if(h>8)f.box(0,6.57,.043,f.w,.16,.17,trim)
  stack(s,s.w/2-.79,h+rise-.36,-d/2,3,brick)
  return f
}
// Kelly's Berkshire 1907, Wallingford (via PubWiki, Feathers,
// OxfordHotel and EightBells). Keep the three documented houses open
// together. The nameboards and bar joinery are interpretations.
function innBoard(s,x,y,paint,plumes){
  const gold='#e2bd78'
  s.box(x,y+1.07,.86,.074,.085,1.81,iron)
  s.beam(x,y+1.73,0,x,y+1.07,1.49,.053,iron)
  for(const z of [.64,1.48])s.box(x,y+.83,z,.04,.46,.04,iron)
  s.box(x,y,1.06,.094,1.28,1.14,paint)
  for(const dy of [-.65,.65])s.box(x,y+dy,1.06,.17,.075,1.24,oak)
  // Painted emblems stay flat in the board plane and share a relief batch.
  for(const k of sides){
    const q=mouldings(face(s,x+.067*k,1.06,k*pi/2),86)
    const gilt=new Color(gold),white=new Color(cream)
    const panel=(c,points)=>q(c,...points.map(([a,b])=>[a,y+b,.002]))
    section([[-.51,-.58],[.51,-.58],[.51,.58],[-.51,.58],[-.51,-.58]],
      [[-.014,.001],[.014,.001]],(...p)=>q(gilt,...p.map(([a,b,z])=>[a,y+b,z])))
    if(plumes){
      for(const j of [-1,0,1]){
        const u=j*.31,h=.445-j*j*.16
        panel(white,[[0,-.25],[u-.096,h-.12],[u,h],[u+.096,h-.12]])
        panel(white,[[u-.086,h-.03],[u+.04,h-.076],[u+.1,h-.16],[u,h]])
      }
      panel(gilt,[[-.13,-.33],[.13,-.33],[.2,-.13],[-.2,-.13]])
      panel(gilt,[[-.13,-.4],[.13,-.4],[.13,-.36],[-.13,-.36]])
    }else{
      for(const b of [-.22,.22])for(const a of [-.33,-.11,.11,.33]){
        panel(gilt,[[a-.09,b-.09],[a+.09,b-.09],[a+.056,b+.08],[a-.056,b+.08]])
        panel(gilt,[[a-.058,b+.08],[a+.058,b+.08],[a,b+.134]])
        panel(gilt,[[a-.03,b-.134],[a+.03,b-.134],[a+.03,b-.09],[a-.03,b-.09]])
      }
    }
  }
}

// Feathers, Nos.17–19. SODC Conservation Area Appraisal, Appendix A
// (2018), p.12, and PubWiki, May 2013, looking south down St Martin's.
// Keep the unbroken return below four high windows along the yard entry.
// The stationer's fascia cuts across the lower sashes in the modern view.
function feathers(){
  const s=line(192.15,344.2,197,317),wine='#5d2724',gold='#edce89',blue='#455b61'
  const {front:f,right:r,rear}=hippedRange({...spec('west-inn',10,8.91,.88,wash,slate,
    'Feathers Hotel, Kelly 1907, PubWiki Feathers.jpg, SODC App A p12'),cornice:blue},s)
  for(const x of [-3.06,0,3.06]){
    for(const [y,h] of [[4.65,1.84],[7.33,1.66]]){
      f.opening({id:'room-'+x+'-'+y,x,y,width:1.24,height:h,kind:'sash',trim:material('paint',blue)})
      arch(f,x,y+h/2,.644,.147,.08,.094,blue)
      light(rear,x,y,1.03,h-.21)
    }
    if(x)light(f,x,1.69,2.17,2.05,'sash',4)
  }
  for(const x of [-3.78,-1.73,.71,3.61])light(r,x,7.38,1.04,1.57)
  f.door({id:'hotel',x:0,width:1.51,height:2.34,paired:true,paint:wine,fanlight:'square',fanHeight:.44})
  rear.door({id:'court',x:-2.16,width:1.27,height:2.2,paint:green})
  light(rear,1.68,1.61,1.54,1.72)
  for(const k of sides){
    for(let i=0;i<11;i++){
      const y=3.76+i*.461,w=i%2?.4:.59
      f.box(k*(f.w-w)/2,y,.03,w,.439,.08,cream)
      if(k===1)r.box((w-r.w)/2,y,.03,w,.439,.08,cream)
    }
    f.box(k*1.01,1.54,.126,.21,2.98,.32,wine)
    f.box(k*1.01,2.93,.18,.4,.17,.44,trim)
    f.box(k*1.01,.26,.15,.31,.56,.4,stone)
  }
  f.box(0,3.22,.143,s.w,.5,.346,wine)
  f.sign('F E A T H E R S    H O T E L',0,3.22,.323,7.44,.45,wine,gold,0,{style:'oak',font:'roman'})
  f.box(0,3.54,.172,s.w+.09,.127,.47,cream)
  f.box(0,8.61,.054,s.w,.1,.19,blue)
  r.box(0,8.61,.054,r.w,.1,.19,blue)
  innBoard(s,1.54,5.24,wine,true)
  path([[9705,17101.8],[9690,17099.8],[9679,17099]],2.47,gravel)
}

// No.12 Oxford House and No.13, NHLE 1284537 and 1368478.
// PubWiki OxfordHouse.jpg (May 2013) shows the fanlight, painted
// return and the alley line. Restore the bar before the travel agency.
function oxfordHouse(){
  const a=line(176,423,180,405.6),grey=material('brick','#897f71')
  const {front:f,rear}=streetRange({...spec('oxford-house',9,6.38,3.76,brick,tile,
    'NHLE 1284537, Kelly 1907, PubWiki OxfordHotel'),wall:grey,gableWall:wash,gableEnds:[-1]},a)
  f.course({y:1.39,height:3.9,z:.01,depth:.065,material:cream})
  f.door({id:'bar',x:-1.95,width:1.35,height:2.21,paint:green,trim:cream,fanlight:'round',fanHeight:.73})
  f.box(-1.95,3.13,.116,.28,.34,.166,trim)
  light(f,1.1,1.57,2.55,1.67,'sash',4)
  f.box(1.1,2.8,.106,3.9,.53,.235,green)
  f.sign('OXFORD HOUSE',1.1,2.8,.23,3.75,.44,green,'#ecc882')
  for(const x of [-.38,2.19]){
    f.opening({id:'room-'+x,kind:'sash',x,y:4.59,width:1.31,height:1.91,lights:2,rows:2})
    brickHead(f,x,5.58,1.37)
    light(rear,-x,4.55,1.07,1.51)
  }
  rear.door({id:'back',x:1.54,width:1.22,height:2.25,paint:oak,kind:'boarded'})
  stack(a,2.44,9.69,-4.5,2,brick)
  const b=line(180,405.6,182.56,394.2)
  const {front:n}=streetRange({...spec('market-13',9,9.39,2.56,brick,slate,'NHLE 1368478'),wall:grey},b)
  n.shop({tint:oak,entry:-1,lights:2,trade:'parcels'})
  for(const y of [5.08,7.74]){
    n.opening({id:'room-'+y,x:0,y,width:1.38,height:1.93,kind:'sash',lights:2,rows:2})
    brickHead(n,0,y+1,1.42)
    n.box(0,y+1.15,.046,.22,.33,.11,trim)
  }
  stack(b,1.41,11.21,-5.33,2,brick)
}
// No.34 Red Lion. PubWiki RedLion, Kelly 1907 and 1911 census.
// The OS 'Inn' is over the deep plot behind High Street. Assume the
// yard entrance through the range opposite the label. The site was
// redeveloped for the supermarket, so the elevation is conjectural.
function redLion(){
  const s=line(203.75,93,164,97),d=8.3,h=8.92,base=3.47,red='#752a20'
  const data=spec('high-west',d,h,3.48,wash,tile,'Red Lion, Kelly 1907, PubWiki RedLion')
  const m=building(s,{...data,width:s.w,inferred:'Plot assignment, arch, elevation, roof and fittings'})
  m.part('coachway',{kind:'passage',x:0,y:base/2,width:3.6,height:base,spring:2.61,rise:.79})
  const f=projection(m,'front',s,{width:s.w,base,top:h,depth:d-facingDepth,wall:data.wall})
  const rear=m.elevation('rear',face(s,0,-d,pi),{base,skin:true})
  pitch(s,0,h,-d/2,s.w,d,3.48,tile,data.wall)
  // Keep the barrel confined to the coach entrance. Independent cheeks
  // take recessed bar doors and sashes on both sides of the vault.
  const opening=face(s,0,0)
  opening.w=4.24
  passage(opening,d,base,1.8,2.61,.79,wash)
  const w=s.w/2-2.12
  for(const k of sides){
    const x=k*(2.12+w/2)
    const p=projection(m,'bar-'+k,face(s,x,0),{width:w,base:-1.22,top:base,depth:d-facingDepth,wall:data.wall})
    const yard=m.elevation('service-'+k,face(s,x,-d,pi),{width:w,base:-1.22,top:base,skin:true})
    yard.door({id:'service',x:k*1.4,width:1.07,height:2.24,kind:'boarded',paint:green})
    light(yard,-k*.96,1.56,1.46,1.53,'casement',2)
    s.block(x,-d/2,w,d)
    p.door({id:'entrance',x:-1.32*k,width:1.16,height:2.25,paint:red,fanlight:'square',fanHeight:.43})
    light(p,.85*k,1.68,2.11,2.04,'sash',4)
    p.box(0,3.13,.08,w,.43,.21,red)
    p.sign(k>0?'STABLING':'WINES  &  SPIRITS',0,3.13,.195,3.85,.35,red,'#f2dcad')
    stack(s,k*6.44,11.83,-d/2,4,brick)
  }
  for(const x of [-5.6,-2.81,0,2.81,5.6]){
    light(f,x,5.34,1.31,1.92)
    light(f,x,7.78,1.19,1.37)
    light(rear,x,5.1,1.13,1.73)
    light(rear,x,7.73,1.11,1.25)
  }
  f.box(0,6.69,.071,s.w,.52,.22,red)
  f.sign('R E D    L I O N    H O T E L',0,6.69,.19,8.34,.49,red,'#efd292',0,{style:'iron',font:'roman'})
  f.box(0,h-.09,.043,s.w+.18,.17,.31,cream)
  path([[9696.9,17018],[9698.34,17033],[9684,17032],[9674,17031.5]],2.88,gravel)
}

export function wallingfordMarket(g){
  // SU6089SE circular mark north of the hall and the tall light in
  // POX0128152, before the war memorial. Lantern framing inferred.
  const standard=line(245,375,247,375)
  standard.cyl(0,.02,0,1.08,1.08,.37,stone,8)
  standard.cyl(0,.272,0,.89,.89,.14,trim,8)
  standard.cyl(0,.79,0,.51,.51,.91,stone,8)
  standard.cyl(0,1.287,0,.59,.5,.117,trim,8)
  standard.cyl(0,1.411,0,.664,.664,.138,stone,8)
  standard.cyl(0,1.89,0,.155,.234,.84,green,10)
  standard.cyl(0,3.42,0,.071,.115,2.38,green,10)
  standard.cyl(0,1.53,0,.27,.27,.083,iron,10)
  for(const y of [2.26,2.39,4.29,4.55])standard.cyl(0,y,0,.168,.168,.083,iron,10)
  standard.box(0,4.28,0,.94,.056,.055,iron)
  standard.cyl(0,4.93,0,.37,.228,.73,{gas:cream},6)
  for(let i=0;i<6;i++){
    const x=Math.cos(i*pi/3),z=Math.sin(i*pi/3)
    standard.beam(x*.233,4.56,z*.233,x*.373,5.31,z*.373,.037,{ornament:iron})
  }
  standard.cyl(0,5.412,0,.111,.454,.264,green,6)
  standard.cyl(0,5.612,0,.068,.14,.19,iron,8)
  standard.ball(0,5.768,0,.088,.123,.088,'#a88856')
  standard.block(0,0,2.12,2.12)
  marketGround(g)
  townHall()
  church()
  exchange()
  oxfordHouse()
  courts()
  returns()
  const red='#6b332b',blue='#304553'
  island()
  exchangeRow()
  drinkingFountain()
  shop('west-corner',[203,283,208.6,242],8,7.15,brick,5,green,-1)
  feathers()
  shop('west-inn-north',[198.6,308,202.8,284],10,7.42,brick,3,green,1)
  venetianPair()
  churchLaneInns()

  // High Street. Leave both mouths of the island and the lane north
  // of the Corn Exchange open. Depths stop at the first yard.
  shop('high-inn',[164,97,108,101],7.36,9.59,wash,7,green,1)
  redLion()
  shop('high-martin',[245,89,204,93],10.7,9.56,wash,5,red,0)
  shop('high-island',[316,88,278,91],8.25,7.26,brick,5,green,1)
  seedShop()
  shop('high-wood',[416,84,369,87],7,7.47,brick,5,green,-1)
  shop('high-east',[492,73,439,77],10.6,9.12,wash,6,red,0)

  shop('martin-north',[218,181,235,131],9,7.28,brick,5,blue,-1)
  shop('martin-south',[208.6,242,218,181],10,7.64,wash,6,green,0)
  shop('island-northwest',[266,129,249,183],6.1,7.34,wash,5,red,-1)
  shop('island-northeast',[300,190,310,126],7.4,9.21,brick,6,blue,1)
  shop('island-southwest',[246,191,239,245],8,9.51,brick,5,green,0)
  shop('island-southeast',[290,252,300,190],9,7.19,wash,6,red,-1)
  maryInns()
  shop('mary-centre',[326,202,317,258],8,7.28,wash,5,blue,1)
  mouseyLane()
  shop('wood-west',[436,165,420,108],8,7.21,brick,6,blue,0)
  shop('wood-corner',[454,229,440,173],8,7.41,wash,6,red,1)
  shop('wood-east',[475,189,487,254],5,7.13,brick,6,green,0)
  shop('wood-south',[453,354,457,317],7.76,7.43,wash,4,green,-1)
  shop('wood-yard',[445,424,453,355],11,6.82,brick,6,blue,0)
  shop('wood-hart',[433,579,449,507],6.2,7.29,wash,7,green,1)
}

// No.3–4 and No.6 St Mary's, SU6089SE. Stephen Harris, May 2013,
// Dolphin.jpg and WhiteHart.jpg on PubWiki, for the surviving upper
// work. PubWiki transcriptions of 1901 census (Ford), 1907 Kelly's
// and 1911 census (Simmons). Bar glazing, colours, signs, No.5's trade
// and the division of the Dolphin from the adjoining house inferred.
function maryInns(){
  const source='NHLE 1048510, 1048511, PubWiki St Marys Street, EA DSM'
  const at=y=>339-9*(y-117)/73
  const front=(y,Y)=>line(at(y),y,at(Y),Y)
  const gold='#dfc78c',bottle='#21392f',wine='#603129',wood='#553a2d'
  // Two arched heads over square sashes. The house with the iron
  // balcony is treated as a separate tenancy in this period.
  const d=front(117,133)
  const {front:f,rear}=streetRange(spec('mary-north',9,6.7,1.81,wash,tile,source),d)
  // NHLE 1048510. A shallow pair of shop windows flanking the porch.
  // Keep the bar fronts tucked behind the bend of the east kerb.
  const paint=material('paint',bottle)
  f.door({id:'bar',x:0,width:1.24,height:2.44,kind:'glazed',paint:bottle,
    fanlight:'square',fanHeight:.36,trim:wood})
  for(const k of sides){
    const x=k*1.86
    f.opening({id:'tap-'+k,kind:'fixed',x,y:1.6,width:1.81,height:1.98,lights:3,rows:3,
      trim:paint,sill:paint})
    f.box(x,.34,.06,1.87,.58,.14,bottle)
    for(const j of sides){
      f.box(x+j*.98,1.39,.074,.14,2.83,.184,bottle)
      f.box(x+j*.98,2.68,.126,.21,.17,.21,wood)
    }
  }
  f.box(0,3.09,.096,d.w,.54,.21,bottle)
  f.sign('THE DOLPHIN',0,3.09,.211,3.84,.44,bottle,gold)
  f.box(0,3.39,.163,d.w+.046,.113,.38,wood)
  f.box(0,6.909,-.049,d.w,.52,.254,wash)
  f.box(0,7.19,.02,d.w,.13,.43,slate)
  for(const k of sides){
    const x=k*1.61
    light(f,x,4.75,1.2,1.61)
    hoodMould(f,{x,spring:5.57,radius:.73,rise:.73,thickness:.21,colour:'#867867'})
    f.box(x,6.29,.116,.21,.277,.21,{ornament:trim})
    for(const j of sides)f.box(x+j*.72,5.57,.081,.27,.14,.18,{ornament:stone})
    light(rear,x,4.39,1.17,1.45)
  }
  rear.door({id:'service',x:0,width:1.14,height:2.22,paint:bottle})
  stack(d,2.44,8.12,-4.5,2,brick)
  const h=front(133,146)
  const {front:home}=hippedRange(spec('mary-balcony',9,8.51,1.57,wash,tile,source),h)
  home.door({id:'entry',x:1.42,width:1.05,height:2.37,paint:green})
  for(let i=-1;i<=1;i++)light(home,-.76+i*.925,1.61,.84,1.86)
  light(home,0,4.38,1.59,2.28,'casement',2)
  home.box(0,5.68,.16,2.08,.19,.47,wood)
  home.box(0,3.14,.33,2.43,.19,.87,trim)
  home.box(0,4.12,.737,2.4,.072,.082,iron)
  const bars=mouldings(home),metal=new Color(iron)
  for(let i=-8;i<=8;i++){
    const x=i*.145
    bars(metal,[x-.019,3.21,.737],[x+.019,3.21,.737],[x+.019,4.12,.737],[x-.019,4.12,.737])
  }
  for(const k of sides){
    home.box(k*1.16,4.12,.39,.061,.072,.74,iron)
    light(home,k*1.25,7.04,1.23,1.55,'sash',4)
  }
  const n=front(146,166)
  const {front:next}=streetRange(spec('mary-five',9,8.06,1.84,brick,slate,source),n)
  next.shop({entry:1,tint:wood,trade:'parcels',style:'oak'})
  for(const x of [-2.31,0,2.31])light(next,x,5.61,1.31,2.06)

  // White Hart. The twin projecting gables have pendants on the
  // ends of the shallow arch braces. Keep the old studded side door
  // separate from the entrance to the bar.
  const s=front(166,190),w=s.w
  const {front:p,rear:back}=streetRange(spec('white-hart',9,5.69,2.51,wash,tile,source),s)
  for(const k of sides){
    const x=k*w/4
    const g=crossGable(p,'jetty-'+k,{x,z:.39,width:w/2,eaves:5.69,rise:2.15,
      depth:4.88,cover:tile,wall:material('render',cream),coping:wood})
    light(g,0,6.74,1.04,.76,'casement',3)
    p.box(x,5.62,.19,w/2,.19,.56,wood)
    const path=archPath(x,5.36,w/4-.12,.21,false,9)
    const quad=mouldings(p),timber=new Color(wood)
    section(path,[[-.067,.07],[-.067,.4],[.044,.415],[.072,.32],[.072,.06]],(...q)=>quad(timber,...q))
    light(p,x,4.28,1.87,1.57,'casement',3)
    p.box(x,3.45,.084,2.08,.154,.23,wood)
    for(const u of [-.72,.72])p.box(x+u,3.34,.062,.143,.17,.19,wood)
    for(const y of [1.62,4.25])light(back,x,y,1.19,1.44,'casement',2)
    stack(s,k*(w/2-.39),7.91,-4.5,2,brick)
    for(const j of sides){
      const u=x+j*(w/4-.12)
      p.box(u,5.49,.23,.21,.44,.45,wood)
      p.cyl(u,5.23,.31,.128,.071,.18,wood,8)
      p.cyl(u,5.081,.31,.079,.027,.143,wood,8)
    }
  }
  back.door({id:'service',x:0,width:1.21,height:2.19,kind:'boarded',paint:oak})
  p.door({id:'bar',x:-.36,width:1.02,height:2.19,paint:wine,kind:'glazed',trim:wood})
  for(const x of [-2.53,1.54]){
    light(p,x,1.51,2.31,1.74,'fixed',4)
    for(const j of sides)p.box(x+j*1.24,1.24,.081,.142,2.59,.19,wine)
    p.box(x,.32,.046,2.43,.61,.13,wine)
    p.box(x,.599,.082,2.59,.119,.23,wood)
  }
  p.door({id:'studded',x:3.62,width:1.045,height:2.17,kind:'boarded',trim:wood,paint:oak})
  hoodMould(p,{x:3.62,spring:2.15,radius:.57,rise:.19,colour:wood})
  const stud=mouldings(p,36),brass=new Color('#b2965e')
  for(let i=-2;i<=2;i++)for(let j=0;j<7;j++){
    const x=3.62+i*.193,y=.29+j*.272
    stud(brass,[x-.019,y,.034],[x,y+.021,.034],[x+.019,y,.034],[x,y-.021,.034])
  }
  p.box(0,2.77,.079,w,.559,.21,wine)
  p.box(0,3.11,.15,w+.08,.133,.39,wood)
  p.sign('THE WHITE HART',0,2.77,.192,5.16,.404,wine,gold)
  // Projecting board hangs clear of the bar and the casements.
  p.box(-.31,4.26,.7,.067,.073,1.53,iron)
  p.beam(-.31,4.87,.04,-.31,4.26,1.09,.062,{ornament:iron})
  for(const z of [.52,1.28])p.box(-.31,4.11,z,.061,.267,.061,{ornament:iron})
  p.box(-.31,3.53,.9,.1,.95,1.09,wood)
  for(const k of sides){
    const panel=face(p,-.31+k*.054,.9,k*pi/2)
    panel.sign('WHITE HART',0,3.17,.003,.97,.16,wine,gold)
    // Pale stag with branching antlers on a dark field.
    const relief=mouldings(panel,58),ivory=new Color(cream)
    const limb=(x,y,u,v,r)=>section([[x,y],[u,v]],[[-r,.009],[r,.009]],(...q)=>relief(ivory,...q))
    limb(-.2,3.55,.17,3.56,.092)
    limb(.11,3.52,.21,3.755,.066)
    limb(.163,3.755,.342,3.718,.04)
    for(const j of sides){
      limb(.19,3.76,.18+j*.12,3.95,.016)
      limb(.18+j*.067,3.85,.18+j*.17,3.883,.012)
      limb(.137*j,3.54,.22*j,3.31,.022)
      limb(.105*j,3.54,.071*j,3.308,.017)
    }
  }
}

// SODC Conservation Area Appraisal (2018), Appendix A p.12, nos.
// 5 and 7–8. Four storeys with squat attic sashes at Mousey Lane,
// then the long rendered parapet. Maintain the change of bearing
// through that row. Hatching and EA DSM for the fall to Hart Street.
// Shop divisions, fittings and all uses behind the frontage inferred.
function mouseyLane(){
  const source='SODC 2018 Appendix A p.12, EA DSM'
  const s=line(283,439,278.5,466)
  const {front:f,ends,rear}=streetRange({...spec('mary-south',11,10.94,1.71,brick,tile,source),gableEnds:[-1]},s)
  f.shop({entry:0,tint:'#423631',trade:'cloth',style:'oak',lights:2})
  for(const x of [-2.89,0,2.89]){
    for(const [y,h] of [[4.99,1.93],[7.59,1.89],[9.83,.97]]){
      f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:1.44,height:h,lights:4,rows:y>9?2:4})
      f.box(x,y+h/2+.121,.042,1.66,.176,.131,stone)
    }
    light(rear,x,5.09,1.21,1.59)
  }
  for(const k of sides)stack(s,k*4.47,12.22,-5.51,k<0?2:4,brick)
  for(const y of [6.29,8.89,10.67])f.box(0,y,.08,s.w,.11,.232,trim)
  const lane=ends[-1]
  lane.door({id:'lane',x:-2.89,width:1.27,height:2.31,kind:'boarded',paint:oak})
  for(const x of [-3.03,.15,3.26])light(lane,x,5.14,.92,1.42,'casement',2)
  for(const k of sides){
    const l=k<0?line(278.5,466,275,487):line(275,487,271.04,507)
    const {front:g,rear:r}=streetRange(spec(k<0?'mary-seven':'mary-eight',9,9.82,2.15,wash,slate,source),l)
    g.shop({entry:k,tint:k<0?'#313e4c':green,trade:k<0?'paper':'books',shelves:1})
    for(const x of [-2.36,0,2.36]){
      light(g,x,5.27,1.37,2.02)
      light(g,x,8.17,1.36,1.59)
      light(r,x,5.18,1.09,1.61)
    }
    g.box(0,9.89,.056,l.w,.748,.33,wash)
    g.box(0,10.269,.086,l.w,.132,.42,trim)
    g.box(0,9.46,.119,l.w,.19,.474,trim)
  }
  const h=line(271.04,507,267.68,524)
  const {front:m}=streetRange(spec('mary-nine',9,8.51,2.36,brick,tile,source),h)
  m.shop({entry:-1,tint:oak,trade:'parcels'})
  for(const x of [-1.54,1.54]){
    light(m,x,5.02,1.26,1.87)
    light(m,x,7.37,1.14,1.46)
  }
  stack(h,2.4,10.56,-4.51,3,brick)
  const a=line(267.68,524,262.93,548)
  const {front:v}=streetRange(spec('mary-hart',9,6.23,2.44,wash,tile,source),a)
  v.shop({entry:1,tint:'#653e31',trade:'cloth',style:'oak'})
  for(const x of [-3.12,0,3.12])light(v,x,4.97,1.28,1.61)
  const b=line(262.93,548,257,578)
  const {front:c,ends:t}=streetRange({...spec('mary-hart-corner',9,6.65,2.68,brick,tile,source),gableEnds:[1]},b)
  c.shop({entry:0,trade:'boots',tint:green,style:'oak',lights:3})
  for(const x of [-4.03,-1.34,1.34,4.03])light(c,x,5.12,1.29,1.84)
  for(const x of [-2.75,.12,2.94])light(t[1],x,5.14,1.21,1.69)
  t[1].door({id:'hart-street',x:1.91,width:1.12,height:2.38,paint:green})
  light(t[1],-1.34,1.63,1.68,1.73)
  stack(b,4.67,9.02,-4.53,3,brick)
}

// Narrow service ranges on the OS hatching. Keep the yards between
// projecting wings open. Ridge direction, lower storeys and doors inferred.
function courts(){
  function wing(id,ends,d,h,n,c=brick){
    const s=line(...ends)
    const rise=Math.min(2.8,d*.46)
    const data=spec('court-'+id,d,h,rise,c,h<4.8?tile:slate)
    const {front:f,rear}=streetRange(data,s)
    for(let i=0;i<n;i++){
      const x=s.w*((i+.5)/n-.5)
      if(!i)f.door({id:'yard-door',x,width:1.48,height:2.32,kind:'boarded',paired:true,paint:oak})
      else light(f,x,1.72,1.1,1.22,'fixed',2)
      if(h>5){
        light(f,x,h-1.21,1.03,1.4,'casement',2)
        light(rear,x,h-1.21,.95,1.31,'casement',2)
      }
    }
    if(h>5)stack(s,s.w/2-.69,h+rise-.35,-d/2,2,brick)
  }
  // East side of St Martin's. The OS leaves small courts down the
  // centre of the island, between the backs of the two shop rows.
  wing('island-north',[282,123,295,122],3.04,5.21,2)
  wing('island-link',[271,174,281,176],3.41,3.77,1)
  // North of Church Lane, from the inn yard down to the bank.
  wing('inn-mews',[111,158,161,158],6.4,4.64,6)
  wing('inn-return',[174,148,185,149],2.64,3.56,1)
  wing('martin-rear',[175,178,189,182],5.83,5.64,2,wash)
  wing('corner-store',[182,244,157,242],2.1,3.68,3)
  wing('west-stable',[117,267,116,243],2.08,3.75,2)
  wing('west-store',[115,281,171,284],3.75,3.62,5)
  wing('inn-west',[143,295,168,301],3.65,4.51,3)
  wing('inn-south',[96,327,163,334],7.1,5.88,7,wash)
  wing('west-centre',[121,346,151,348],3.68,4.27,3)
  wing('bank-north',[117,382,157,383],4.74,4.21,4)
  wing('bank-south',[98,405,128,409],4.27,4.35,3)
  wing('public-house',[133,418,122,446],5.89,5.81,4)
  // East side. Two open lanes link the market to Wood Street.
  wing('high-mary',[364,118,396,118],4.12,3.83,4)
  wing('wood-mews',[368,143,403,143],5.01,4.52,4)
  wing('wood-stores',[365,162,407,161],3.94,4.56,5)
  wing('mary-north',[375,185,413,174],4.5,5.73,4,wash)
  wing('mary-lane',[352,211,424,219],3.24,3.66,8)
  wing('mary-centre',[350,241,387,240],3.78,3.67,4)
  wing('mary-return',[388,256,386,245],3.16,3.71,1)
  wing('corner',[337,287,365,292],5.35,5.62,3)
  wing('east-inn',[337,325,386,326],8.16,5.92,5,wash)
  wing('east-yard',[333,369,359,369],4.84,3.74,3)
  wing('east-store',[331,399,368,399],4.01,4.22,4)
  // Between the Corn Exchange and Hart Street.
  wing('mary-mews',[317,461,349,461],3.17,3.79,3)
  wing('wood-stable',[449,499.4,451,434.8],7.21,5.69,8)
  wing('hayloft',[384,466,383,487],4.65,5.4,2)
  wing('hart-north',[307,498,358,505],4.83,4.45,6)
  wing('hart-store',[306,524,341,529],3.86,3.86,4)
  wing('hart-return',[359,509,356,535],6.35,5.26,3,wash)
  wing('hart',[287,580,389,591],8.04,5.95,11)
}

// Small returns surveyed directly in metres on SU6089SE. The long
// face looks into its court. Most have no street exposure, so fittings
// are estimates and no particular occupier or trade is assigned.
function dependency(id,a,b,A,B,depth,eaves,bays,c=brick){
  const s=run(a,b,A,B),rise=Math.min(depth*.43,2.85)
  const data=spec('return-'+id,depth,eaves,rise,c,eaves>5?slate:tile)
  const {front,rear}=streetRange(data,s)
  const pitch=s.w/bays
  for(let i=0;i<bays;i++){
    const x=(i+.5-bays/2)*pitch
    if(i===0)front.door({id:'yard',x,width:Math.min(1.74,pitch-.54),height:2.18,
      paired:pitch>2.04,kind:'boarded',paint:oak})
    else light(front,x,1.63,1.04,1.23,'fixed',2)
    if(eaves>5){
      light(front,x,eaves-1.3,1.02,1.44,'casement',2)
      if(i%2===0)light(rear,-x,eaves-1.34,.98,1.29,'casement',2)
    }
  }
  if(eaves>5)stack(s,s.w/2-.83,eaves+rise-.29,-depth/2,2,brick)
}

function returns(){
  // Behind the Priory. Keep the notch in the rear wall and the two
  // open fields between the garden walls and Church Lane.
  dependency('priory-west',9562.8,17049.8,9562.8,17058.7,3.6,4.21,2)
  dependency('priory-west-back',9582.2,17056.2,9588.3,17056,5.28,5.52,2,wash)
  dependency('priory-link',9588.4,17052.4,9593.3,17052.4,2.09,3.31,1)
  dependency('priory-east-back',9593.5,17055.9,9601.2,17055.8,5.6,5.43,2,wash)
  dependency('priory-tail',9602.4,17055.9,9602.4,17062,2.9,3.5,2)
  dependency('priory-store',9611.8,17054,9612.1,17073,6.48,5.66,5)
  dependency('priory-chambers',9623.4,17050.9,9639.1,17051.5,3.84,4.69,4)
  dependency('inn-north',9645.7,17039,9645.8,17051.8,6.12,5.91,4)
  dependency('inn-east',9656.82,17056.71,9656.42,17038.81,4.22,5.28,5)
  dependency('inn-corner',9640.6,17042.8,9644.4,17042.9,4.41,4.64,1)
  dependency('inn-garden',9645.6,17081.5,9650.9,17081.5,4.59,3.34,1)
  dependency('west-loft',9566.5,17085.8,9566.5,17076.6,2.56,4.12,2)
  dependency('lane-store',9567.8,17123,9571.2,17123,7.6,3.57,1)
  dependency('lane-middle',9620.4,17116,9626,17116,2.7,3.28,1)
  dependency('lane-yard',9632,17135.2,9636.3,17135.7,5.42,4.27,1)
  dependency('lane-south',9573.8,17155,9576.1,17170,3.74,5.36,4)
  dependency('south-shed',9607.8,17184.5,9612.9,17184.7,9.27,3.82,1)
  dependency('south-loft',9614,17176,9618.8,17176.1,11.52,4.32,1)
  // West of the market. Set the narrow wings back from the yard
  // entrances. The school side of Church Lane remains open.
  dependency('high-inn-west',9665.2,17044.1,9670.2,17044.4,4.81,4.6,2)
  dependency('martin-west',9683.6,17065.8,9697,17067.2,4.57,5.68,4)
  dependency('martin-link',9674.1,17063.3,9683.7,17064,2.85,3.94,3)
  dependency('west-yard',9673.6,17078.3,9686.6,17078.5,2.94,3.83,3)
  dependency('inn-back',9664.2,17092,9664.1,17099.3,3.19,4.62,3)
  dependency('inn-store',9671.6,17095.4,9678.6,17095.7,3.62,4.14,2)
  dependency('bank-west',9652.4,17113.2,9666.7,17113.9,4.02,3.64,4)
  dependency('bank-side',9666.5,17117.2,9666.5,17114.1,1.96,3.51,1)
  dependency('public-house-west',9658,17138.6,9658.3,17136,2.77,3.11,1)
  dependency('church-lane',9655,17136.6,9655.6,17131,3.3,4,1)
  dependency('church-corner',9653,17146,9654,17140,2.38,3.84,1)
  // South of Church Lane. The eastern plot turns to the churchyard;
  // leave the narrow through passage next to the rear service range.
  dependency('churchyard-north',9662,17160.6,9681,17163.5,3.83,4.46,5)
  churchyardMews()
  dependency('churchyard-south',9681,17185,9678.7,17199,6.23,5.7,4)
  dependency('churchyard-tail',9653,17196,9669,17198,6.47,4.53,4)
  // Wood Street and the two courts behind the exchange.
  dependency('mary-arc',9764.1,17057.8,9773,17057.1,2.8,3.68,2)
  dependency('mary-east',9776,17056.7,9782.6,17053.9,2.15,4.46,2)
  dependency('mary-shops',9753.9,17085.8,9761,17086,3.13,3.52,2)
  dependency('wood-cross',9773.7,17070.8,9786.8,17071.4,2.74,3.67,3)
  dependency('wood-gate',9791.8,17084.8,9799.8,17084,3.29,4.53,2)
  dependency('exchange-yard',9745.2,17152.4,9750.1,17152.6,6.3,5.32,2)
  dependency('hart-link',9767.3,17182.6,9776.9,17184.3,7.16,4.33,3)
  dependency('hart-shed',9738.3,17190.5,9750,17191.4,4.09,4.82,3)
  // East of Wood Street. Leave the open approaches and the long
  // passage between the returns behind St Peter's Street unobstructed.
  dependency('wood-shops',9792.1,17027.6,9795.2,17038,6.23,5.87,4)
  dependency('wood-bend',9795.6,17039,9800.5,17049.6,8.03,5.45,3,wash)
  dependency('wood-barn',9800.7,17049.9,9803.7,17055.8,8.73,4.67,2)
  dependency('high-east',9811.6,17020.2,9813.4,17026.3,2.45,3.91,2)
  dependency('east-mews',9825,17020.6,9825.3,17030.3,2.34,4.41,3)
  dependency('east-shops',9839.4,17020,9839.7,17030.3,3.89,5.36,3)
  dependency('chapel-yard',9840,17040.1,9853.4,17040.4,2.77,3.29,4)
  dependency('chapel-barn',9847.8,17028,9849,17037.2,4.69,5.37,3)
  dependency('thames-north',9870,17041.5,9882.3,17045.1,5.11,5.36,3)
  dependency('thames-lodge',9882.5,17045.4,9888.5,17047.5,4.21,3.53,2)
  dependency('peters-wood',9811.8,17065.6,9818,17063.7,4.63,4.67,2)
  dependency('peters-court',9812.5,17071.3,9821.9,17069.3,4.26,4.14,2)
  dependency('peters-inner',9831.5,17058.3,9833.4,17074.4,4.67,5.19,4)
  dependency('peters-shop',9858.8,17055,9856.6,17064.1,3.79,3.65,3)
  dependency('peters-stable',9863.5,17061.4,9878.2,17065.2,2.82,3.81,4)
  dependency('peters-gable',9878.6,17068,9882.1,17068.9,3.49,4.25,1)
  dependency('peters-west',9819.6,17102.8,9822,17102.6,4.1,3.63,1)
  dependency('peters-middle',9831.7,17099.1,9842.8,17102,5.07,4.84,3)
  dependency('peters-east',9843,17102.3,9849.2,17104,8.16,5.29,2)
  dependency('wood-lodge',9827.9,17121.1,9846.2,17122.6,3.02,4.27,5)
  dependency('wood-loft',9840.4,17130.5,9841.6,17122.8,2.16,4.51,2)
  dependency('wood-back',9815.2,17130,9821.4,17130.5,3.85,4.17,2)
  dependency('wood-storehouse',9813.4,17138.6,9830.1,17140.1,3.26,4.4,4)
  dependency('orchard-yard',9813,17140.6,9811.3,17154,3.98,5.26,4)
  dependency('orchard-corner',9816.7,17146.5,9819.3,17147.1,3.42,3.4,1)
  dependency('orchard-lodge',9826.3,17174.2,9834.1,17175.1,3.43,3.51,2)
  dependency('orchard-end',9828.4,17184.5,9834.2,17185.3,3.49,4.13,2)
  // Separate rear projections along Church Lane. Do not bridge the
  // alley on the south side or the opening to the bank garden.
  dependency('lane-corner',9588.7,17135.2,9593,17135.2,5,4.21,1)
  dependency('lane-return',9619.8,17136,9624.4,17136,5.8,4.62,1)
  dependency('lane-end',9625.4,17136,9630.3,17136,4.26,4.67,1)
  dependency('lane-stairs',9610.3,17135.8,9613.2,17135.8,2.57,3.2,1)
  dependency('lane-south-court',9569.6,17185.7,9576.5,17185,4.18,4.56,2)
  dependency('south-alley',9576,17177.5,9579.1,17177.2,3.6,3.53,1)
  dependency('bank-yard',9680.3,17132.2,9685.2,17132.6,2.41,3.36,1)
  dependency('bank-tail',9672.5,17132,9677.3,17132.2,3.79,4.18,1)
  dependency('public-house-store',9669.8,17165.9,9673.9,17166.4,3.17,3.28,1)
  dependency('churchyard-lodge',9672.4,17196.6,9678,17197.4,6.01,4.8,2)
  dependency('inn-west-link',9689.1,17046.3,9695.4,17045.8,3.03,4.15,2)
  dependency('martin-mews',9695.3,17057.1,9698.3,17058,4.15,4.73,1)
  dependency('island-court',9733.9,17035.2,9734.3,17032.8,2.09,3.35,1)
  dependency('island-back',9733,17046.8,9734.9,17038,1.95,4.39,2)
  dependency('mary-store',9757.1,17067.9,9764.2,17068.3,2.88,3.5,2)
  dependency('mary-side',9764,17085.5,9767.3,17085.9,4.36,3.87,1)
  dependency('exchange-link',9753.5,17097.5,9761.7,17097.8,3.74,4.93,2)
  dependency('exchange-loading',9747.8,17164.6,9750.3,17164.8,3.75,3.81,1)
  dependency('hart-east',9773.2,17198.6,9779.1,17199.5,5.78,5.4,2)
  dependency('hart-west',9750.2,17191.9,9758.8,17192.8,4.19,4.33,2)
  dependency('hart-mews',9773.7,17187.3,9779.2,17188.3,3.31,3.76,1)
  dependency('hart-court',9774.9,17173.3,9784.1,17175,4.04,3.74,2)
  dependency('wood-stairs',9780,17165.5,9786,17166,6.98,4.72,2)
  dependency('thames-store',9895.2,17122.6,9899.7,17123.1,9.91,4.21,1)
}

// The island looking north. Taunt POX0119843 (1891) gives the shop
// division and both short balconies; HT11494 (1914) shows the same
// three ranges with blinds down. Preserve a gap of sky over No.24.
function island(){
  const ends=[[236,277],[251,279.33],[272,282.6],[286,284.8]]
  const left=hippedRange(spec('island-west',10,8.61,2.67,wash,tile,'POX0119843'),line(...ends[0],...ends[1]))
  const dark='#302a26',rust='#8a543e',ochre='#bfaa85'
  const l=left.front
  l.shop({trade:'parcels',spacing:.79,tint:'#536458',entry:-1,lights:3,return:'square'})
  for(const x of [-1.31,1.35]){
    light(l,x,4.91,1.05,1.71)
    light(l,x,7.26,.98,1.21,'sash',2)
  }
  for(const x of [-3.11,0,3.11]){
    light(left.left,x,5.03,1.08,1.69)
    light(left.left,x,7.27,.97,1.24)
    light(left.left,x,1.85,1.36,1.86)
  }
  shopBlind(l,{id:'linen',width:l.w-.32,rail:[2.46,2.12]})
  const mid=line(...ends[1],...ends[2])
  const {front:f,rear}=streetRange(spec('island-centre',10,10.48,2.46,brick,slate,'Taunt POX0119843 and POX0119846'),mid)
  f.shop({tint:dark,trade:'parcels',spacing:.59,lodging:true,entry:0,lights:2,style:'iron',return:'square'})
  f.box(0,10.62,.09,f.w,.76,.42,rust)
  f.box(0,10.18,.13,f.w+.15,.22,.53,ochre)
  for(const k of sides){
    stack(mid,k*(f.w/2-.44),12.49,-5,2,rust)
    f.box(k*(f.w/2-.2),7.21,.06,.39,7.43,.21,rust)
    for(const y of [5.31,8.68]){
      light(f,k*2.54,y,1.01,1.95)
      f.box(k*2.54,y+1.11,.073,1.32,.18,.21,ochre)
      light(rear,k*2.54,y,1.14,1.79)
    }
  }
  for(const y of [5.31,8.68]){
    light(f,0,y,1.64,2.03)
    f.box(0,y+1.22,.17,2.17,.23,.44,ochre)
    f.box(0,y-1.19,.34,2.6,.21,.77,stone)
    f.box(0,y-.37,.67,2.5,.07,.08,iron)
    for(let i=-7;i<=7;i++)f.box(i*.17,y-.73,.67,.082,.79,.088,iron)
    for(const k of sides){
      f.box(k*1.19,y-.37,.34,.07,.07,.67,iron)
      f.box(k*.92,y-1.38,.21,.26,.34,.44,ochre)
    }
  }
  // No.24: NHLE 1048498. Two tiers of blind segmental heads
  // between incised pilasters, over the small-paned double showcase.
  const right=hippedRange(spec('island-east',10,9.21,2.19,stone,slate,
    'NHLE 1048498; Taunt POX0119843'),line(...ends[2],...ends[3]))
  const r=right.front
  r.door({id:'entry',x:0,width:1.02,height:2.25,paint:dark,fanlight:'square',fanHeight:.5})
  for(const k of sides){
    const x=k*1.46
    light(r,x,1.76,1.5,2.04,'fixed',4)
    r.box(x,.41,.11,1.68,.69,.26,wash)
    r.box(x,.37,.245,.39,.19,.063,iron)
    for(const y of [4.54,7.32]){
      light(r,x,y,1.14,1.54)
      r.box(x,y+1.01,.087,1.16,.45,.183,ochre)
      arch(r,x,y+1.0,.71,.37,.21,.14,trim)
    }
    for(const u of [-3.39,0,3.39])light(right.right,u,k===1?7.32:4.54,1.05,1.65)
  }
  for(const x of [-2.37,0,2.37]){
    r.box(x,6.03,.07,.31,5.71,.19,trim)
    r.box(x,6.03,.17,.099,5.32,.046,ochre)
  }
  for(const y of [3.21,5.97,8.92])r.box(0,y,.13,r.w+.14,.22,.41,trim)
  r.box(0,9.37,.04,r.w,.65,.29,stone)
  r.box(0,3.02,.17,r.w,.3,.39,dark)
}

// NHLE 1284569, Payne and Son, No.1, and POX0119843. Firm and
// jewellery trade from Payne's history; the lettering is inferred.
function exchangeRow(){
  const dark='#34302a',warm='#cbb58b'
  const a=line(316,264,310.8,294)
  const first=streetRange(spec('east-corner',8,10.28,2.85,stone,tile,'NHLE 1284569; Payne & Son history'),a)
  const f=first.front
  for(let i=0;i<9;i++)f.course({y:.36+i*.394,height:.345,depth:.093,material:warm})
  f.door({id:'house',x:-4.48,width:1.08,height:2.29,fanlight:'square',fanHeight:.54,paint:dark})
  f.door({id:'shop',x:.5,width:1.61,height:2.41,kind:'glazed',paired:true,fanlight:'square',fanHeight:.58,paint:green})
  for(const x of [-2.06,3.11]){
    light(f,x,1.91,2.27,2.66,'fan',3)
    arch(f,x,2.105,1.25,1.23,.16,.2,trim)
    f.box(x,.49,.11,2.54,.21,.28,trim)
    f.box(x,1,.095,2.09,.12,.15,dark)
    for(let i=-2;i<=2;i++){
      const u=x+i*.366
      f.cyl(u,1.18,.092,.061,.097,.27,'#b8b7ae',8)
      f.cyl(u,1.33,.092,.101,.073,.05,cream,8)
    }
  }
  f.sign('PAYNE & SON',0,3.74,.131,6.6,.48,green,'#d9b56a')
  for(const y of [4.08,7.29,10.18])f.box(0,y,.1,a.w+.17,.19,.34,trim)
  for(const x of [-3.46,0,3.46]){
    for(const [y,h] of [[5.66,2.18],[8.69,1.52]]){
      light(f,x,y,1.44,h)
      f.box(x,y+h/2+.13,.1,.32,.36,.26,trim)
      f.box(x,y-h/2-.07,.1,1.81,.16,.28,trim)
    }
  }
  f.box(0,10.52,.05,a.w,.62,.37,stone)
  // HT11494: a short run of high parapets, then the lower, shuttered
  // gable next to the Exchange. The two blinds meet above the doors.
  const b=line(310.3,297,303.8,333)
  const {front:i}=hippedRange(spec('east-inn',9,9.73,2.73,brick,slate,'Taunt HT11494, SODC Appendix A p.12'),b)
  i.shop({tint:'#553831',entry:1,width:5.32,x:(5.32-b.w)/2,style:'oak',trade:'parcels',lights:2})
  i.shop({id:'next',tint:'#263c3f',entry:-1,width:b.w-5.32,x:2.66,arched:true,lights:4})
  shopBlind(i,{id:'blind',x:2.66,width:b.w-5.55,rail:[2.46,2.26]})
  for(const x of [-5.11,-2.52,.45,2.83,5.14]){
    light(i,x,5.17,1.16,2.1)
    light(i,x,8.3,1.14,1.63)
  }
  i.box(0,9.91,.04,b.w,.57,.42,material('brick',brick))
  i.box(0,9.59,.14,b.w,.21,.43,trim)
  stack(b,4.46,12.14,-4.5,4,brick)
  const c=line(303.8,333,300,354)
  const {front:m}=streetRange(spec('east-centre',10,10.27,3.17,wash,slate,'Taunt HT11494'),c)
  m.shop({trade:'parcels',tint:'#41463a',entry:0,return:'square',style:'iron',awning:true})
  m.box(0,9.85,.21,c.w+.23,.28,.68,trim)
  m.box(0,10.31,.13,c.w,.67,.48,wash)
  for(const x of [-2.43,0,2.43]){
    light(m,x,5.63,1.22,2.22)
    light(m,x,8.53,1.09,1.63)
    m.box(x,6.89,.1,1.57,.19,.25,trim)
  }
  for(const k of sides)m.box(k*(c.w/2-.25),7.12,.081,.44,6.76,.24,stone)
  pediment(m,0,9.55,2.73,1.54,warm)
  const g=line(299.9,354.45,293,395.4)
  const {front:p}=streetRange(spec('exchange-neighbour',10,7.36,3.54,wash,slate,
    'NHLE 1182362, pre-bank frontage in Taunt HT11494'),g)
  p.shop({entry:0,trade:'cloth',spacing:.87,tint:dark,style:'oak',lights:4})
  for(const k of sides)shopBlind(p,{id:'awning-'+k,x:k*3.78,width:7.5,head:[3.57,.95],rail:[2.54,2.62]})
  for(const x of [-6.13,-3.16,3.16,6.13]){
    light(p,x,5.39,1.17,2.19)
    for(const k of sides){
      p.box(x+k*.93,5.39,.079,.53,2.21,.15,green)
      for(const y of [4.85,5.91])p.box(x+k*.93,y,.16,.37,.83,.059,'#465b4e')
    }
  }
  // HT11494 and Geograph 5402831. Two small dormers behind a
  // dentilled gable, plaster flower rather than a glazed roundel.
  light(p,0,5.67,1.63,2.71,'fan',3)
  hoodMould(p,{spring:6.21,radius:.913,rise:.913,drop:1.91})
  pitch(face(g,0,-2.56,pi/2),0,7.36,0,5.1,4.36,3.51,slate,wash,[])
  pediment(p,0,7.36,4.36,3.51,wash)
  const petal=mouldings(p),pale=new Color(cream)
  for(let j=0;j<8;j++){
    const t=j*pi/4
    const tip=(a,r)=>[Math.sin(a)*r,8.39+Math.cos(a)*r,.245+r*.14]
    petal(pale,tip(t,.063),tip(t-.354,.31),tip(t,.453),tip(t+.354,.31))
  }
  for(const k of sides){
    for(let j=1;j<11;j++)p.box(k*2.2*(1-j/11),7.32+3.56*j/11,.26,.17,.16,.22,{ornament:stone})
    const x=k*5.07
    const attic=crossGable(p,'dormer-'+k,{x,z:-1.57,width:1.49,eaves:9.71,base:8.33,rise:.77,
      depth:2.96,cover:slate,wall:material('render',cream)})
    light(attic,0,9.084,1.07,1.056,'casement',2)
    for(const t of sides)g.box(x+t*.695,9.076,-2.462,.102,1.305,1.81,slate)
    stack(g,k*5.67,10.51,-5,2,brick)
  }
}

// No.14, NHLE 1284529. Two Venetian lights with rubbed red heads.
// Ground-floor joinery before the later shop conversion is conjectural.
function venetianPair(){
  const a=line(182.56,394.2,185.85,379.5)
  const grey=material('brick','#877e70'),red='#9d5137'
  const {front:f}=streetRange({...spec('west-centre',9,9.32,3.31,brick,tile,'NHLE 1284529'),wall:grey},a)
  for(const y of [4.81,7.84]){
    for(const k of sides)light(f,k*1.36,y-.24,.83,1.72,'sash',2)
    light(f,0,y,1.54,2.22,'fan',2)
    arch(f,0,y+.34,.94,.91,.17,.23,red)
    f.box(0,y-1.22,.1,3.99,.18,.26,trim)
  }
  f.door({id:'entry',x:-1.66,width:1.18,height:2.2,paint:green,fanlight:'square',fanHeight:.53})
  light(f,.82,1.65,2.5,2.09,'sash',4)
  stack(a,-2.14,12.34,-4.5,3,red)
  const n=shop('west-centre-north',[185.85,379.5,189.21,361.4],9,9.31,brick,2,green,1)
  // SODC Appendix A, p.12, No.16. Paired dormers and brick fronts
  // frame the southern edge of the Feathers. Earlier shop inferred.
  const {front:b,rear}=streetRange(spec('market-16',9,6.55,3.42,brick,slate,'SODC App A p12'),
    line(189.21,361.4,192.15,344.2))
  b.shop({tint:'#49352a',entry:-1,style:'oak',trade:'parcels',lights:3})
  for(const x of [-1.47,1.47]){
    light(b,x,4.84,1.26,1.76)
    brickHead(b,x,5.76,1.32)
    light(rear,-x,4.6,1.08,1.62)
    const d=face(b,x,-.53)
    d.box(0,7.34,-1.17,1.77,1.74,2.34,cream)
    d.box(0,8.21,-1.16,1.89,.12,2.53,slate)
    pediment(d,0,8.22,1.86,.47,trim)
    sash(d,0,7.47,1.28,1.14,2)
  }
  n.box(0,3.99,.08,n.w,.18,.19,trim)
}

// NHLE 1182318, SU60728 89401. Hawkins's Macfarlane drinking fountain.
// Cast-iron scrolls, gilding and bowl section interpreted at street scale.
function drinkingFountain(){
  const s=run(9726.65,17098.8,9729.35,17099.2)
  const paint='#28423b',gold='#c8a466'
  s.cyl(0,.034,0,1.92,1.96,.22,stone,8)
  s.cyl(0,.61,0,.18,.36,1.01,paint,12)
  s.cyl(0,1.09,0,.59,.23,.29,paint,24)
  s.cyl(0,1.23,0,.6,.6,.08,gold,24)
  s.cyl(0,1.28,0,.52,.52,.034,'#627676',24)
  s.cyl(0,1.47,0,.09,.14,.43,paint,10)
  s.obstacle(0,0,1.22,1.22)
  for(let i=0;i<4;i++){
    const f=face(s,0,0,i*pi/2)
    f.cyl(1.07,1.65,1.07,.071,.094,3,paint,10)
    for(const [y,r,h] of [[.44,.145,.63],[.81,.13,.12],[2.85,.129,.13],[3.03,.15,.19]])
      f.cyl(1.07,y,1.07,r,r,h,y===.81?gold:paint,12)
    f.obstacle(1.07,1.07,.31,.31)
    f.box(0,3.11,1.07,2.33,.17,.18,paint)
    arch(f,0,2.48,1.04,.59,1.07,.081,paint)
    for(const k of sides)f.cyl(k*.85,2.91,1.07,.14,.14,.07,gold,12,0,pi/2)
  }
  for(const [y,r,R,h] of [[3.23,1.49,1.64,.19],[3.49,1.21,1.49,.33],
    [3.81,.75,1.21,.31],[4.08,.23,.75,.23],[4.33,.07,.2,.27]])
    s.cyl(0,y,0,r,R,h,paint,8)
  s.ball(0,4.54,0,.16,.22,.16,gold)
}

// Taunt POX0119867, 1911, east towards the George. The bank opposite
// and the George sign locate the bend. West end of the High Street range
// at St Mary's assumed. Only the visible part of the name is transcribed.
// The paired upper sashes and the display follow the same curved corner.
function seedShop(){
  const s=line(367.8,78,344,80),w=s.w,d=10.13,r=2.36
  const data=spec('high-mary',d,10.16,2.97,brick,slate,'Taunt POX0119867, 1911')
  const model=building(s,{...data,period:1911,width:w})
  const dark='#312824',gold='#e3c382',wall=data.wall
  const edge=w/2-r,n=12,step=pi/(2*n),arc=face(s,edge,-r)
  s.box(-r/2,4.71,-d/2-.08,w-r,10.91,d-.16,wall)
  s.box(edge+r/2-.08,4.71,-(d+r)/2,r-.16,10.91,d-r,wall)
  s.block(-r/2,-d/2,w-r,d)
  s.block(edge+r/2,-(d+r)/2,r,d-r)
  const front=model.elevation('front',face(s,-r/2,0),{width:w-r,skin:true,base:-.85})
  const side=model.elevation('mary',face(s,w/2,-(d+r)/2,pi/2),{width:d-r,skin:true,base:-.85})
  front.shop({tint:dark,entry:-1,trade:'parcels',lights:3,return:'square',spacing:.65})
  side.shop({tint:dark,entry:1,trade:'parcels',lights:4,spacing:.72})
  front.sign('SEED MERCHANT',0,3.26,.755,4.7,.38,dark,gold)
  for(const f of [front,side]){
    for(const x of [-f.w*.26,f.w*.26]){
      light(f,x,5.64,1.36,2.49)
      light(f,x,8.6,1.34,1.98)
      for(const y of [7.02,9.74])f.box(x,y,.073,1.65,.21,.19,'#764737')
    }
    f.box(0,10.06,.061,f.w,.24,.32,trim)
    f.box(0,10.38,0,f.w,.43,.28,wall)
    f.box(0,10.65,.046,f.w,.12,.37,stone)
  }
  // The high parapet hides the lower edge of the hipped roof. Close
  // the corner with a solid drum behind the thin, faceted window wall.
  arc.cyl(0,4.84,0,r-.17,r-.17,10.76,brick,32)
  hip(face(s,0,-d/2,pi/2),d,w,10.19,2.97,slate)
  stack(s,-w/2+.82,11.38,-d/2,3,brick)
  const chord=2*r*Math.sin(step/2),name='WALTER C'
  for(let i=0;i<n;i++){
    const plane=face(face(arc,0,0,(i+.5)*step),0,r*Math.cos(step/2))
    const width=chord+.013
    plane.box(0,4.87,-.095,width,11.28,.21,wall)
    for(const [y,z,h,depth,c] of [[.19,.31,.87,.62,dark],[.61,.33,.11,.76,dark],
      [3.26,.36,.69,.75,dark],[2.94,.34,.12,.83,dark],[3.62,.39,.17,.95,dark],
      [10.06,.061,.24,.32,trim],[10.38,0,.43,.28,wall],[10.65,.046,.12,.37,stone]])
      plane.box(0,y,z,width+(z+depth/2)*step,h,depth,c)
    plateGlass(plane,0,chord+.144,{tint:dark,return:'square'},false,false)
    plane.box(0,1.79,.05,width,2.29,.12,'#232728')
    if(i%4===0)plane.box(-.18,1.75,.59,.095,2.23,.091,dark)
    for(let j=0;j<2;j++){
      const y=.69+j*.69
      plane.box(0,y,.35,width+.062,.079,.48,oak)
      plane.box(0,y+.214,.36,.29,.386,.33,{ornament:(i+j)%3?cream:'#b89666'})
      plane.box(0,y+.21,.49,.17,.13,.044,(i+j)%2?green:'#773a2b')
    }
    if(i<name.length&&name[i]!==' ')plane.sign(name[i],0,3.25,.751,.391,.39,dark,gold,0,{font:'roman',style:'iron'})
    for(const y of [5.64,8.6]){
      const height=y<7?2.44:1.97
      plane.box(0,y,.06,width+.018,height,.068,pane)
      for(const dy of [-height/2,0,height/2])plane.box(0,y+dy,.148,width+.038,.108,.133,cream)
      if(i%3===0)plane.box(-chord/2,y,.15,.118,height,.151,cream)
    }
    if(i===3||i===8){
      plane.sign(i===3?'CANARY':'GUANO',0,2.24,.53,.8,.15,dark,cream)
      plane.obstacle(0,.18,1.97,.87)
    }
  }
}

// SU6089SE marks a PH on either side of the lane. Taunt POX0119842
// (1914, small preview) shows the low, pitched ranges beyond the hall.
// Geograph 2114054 shows the 1936 post office which replaced the northern
// corner. The pub joinery, signboards and exact bay positions are inferred.
function churchLaneInns(){
  // The marketplace narrows between the hall and the north porch.
  // Infer worn gravel under the porch and beside the priest's door.
  path([[9704.3,17159.2],[9703.77,17163.26],[9703.44,17165.6]],2.07,gravel)
  path([[9715.8,17163],[9714.65,17170.73]],1.26,gravel)
  // The worn apron follows the splay of St Martin's, folding into
  // the narrow open passage between the south inn and the white range.
  parcel([[9680,17159],[9694.5,17160.9],[9691.3,17172],[9687,17200],
    [9683,17199],[9684,17181],[9679,17174],[9681,17163]],gravel)
  parcel([[9662,17161],[9682,17163],[9684,17177],[9669,17174]],gravel)
  parcel([[9674,17149],[9684,17150],[9693,17152],[9693,17155.5],[9674,17153]],gravel)
  // OS returns into the open strip south of No.12. The opposite house
  // on the north corner of Church Lane was lost to the later post office.
  // No.10 Church Lane (PubWiki FrenchHorn) cannot be securely placed
  // within this block, so leave the house name off the sign.
  path([[9696,17144.6],[9684.46,17142.21],[9683.53,17147.68]],1.57,gravel)
  const dark='#45332a',red='#682d25'
  const s=run(9690.37,17155.33,9692.66,17145.3)
  const {front:f,ends,rear}=streetRange({...spec('west-ph',6.79,5.94,3.39,wash,tile,
    'OS PH, Taunt POX0119842'),gableEnds:sides},s)
  for(const x of [-3.62,-1.16,1.16,3.62]){
    light(f,x,4.49,1.16,1.54)
    light(rear,-x,4.43,.99,1.39,'casement',2)
  }
  for(const x of [-3.6,0,3.6]){
    light(f,x,1.64,2.11,1.97,'sash',4)
    f.box(x,2.74,.09,2.33,.16,.24,trim)
    for(const k of sides)f.box(x+k*1.16,1.38,.095,.13,2.8,.24,dark)
    f.box(x,.32,.055,2.21,.61,.16,red)
  }
  for(const x of [-1.8,1.8])f.door({id:'bar-'+x,x,width:.94,height:2.43,paint:red,trim})
  f.box(0,3.1,.1,s.w,.56,.27,dark)
  f.box(0,3.44,.14,s.w,.13,.39,trim)
  for(const x of [-3.6,0,3.6])f.sign(x?'ALES':'WINES',x,3.1,.25,1.64,.32,dark,'#e1be84')
  const lane=ends[-1]
  for(const x of [-1.98,1.98]){
    light(lane,x,1.69,1.33,1.83)
    light(lane,x,4.67,1.19,1.61)
    light(ends[1],x,4.55,.96,1.34,'casement',2)
  }
  light(lane,0,7.17,.94,1.21,'casement',2)
  lane.door({id:'lane',x:-.17,width:1.34,height:2.31,paint:green,kind:'boarded'})
  lane.box(-.17,2.56,.32,1.97,.16,.84,oak)
  ends[1].door({id:'yard',x:.9,width:1.18,height:2.15,kind:'boarded',paint:oak})
  for(const k of sides)stack(s,k*4.32,8.98,-3.4,3,brick)

  // Eight Bells. NHLE 1048508 at SU60685 89337, four sashes including
  // the older 16-pane right light, rendered upper floor and off-centre
  // stack. The modern hip and OS return guide the pre-retiling outline.
  const t=run(9687.53,17174.13,9689.4,17162.02),blue='#253e48'
  const {front:p,right:l,left:yard,rear:back}=hippedRange(spec('return-churchyard-east',6.51,5.44,2.71,
    wash,tile,'Eight Bells, NHLE 1048508, PubWiki EightBells, Kelly 1907'),t)
  for(const x of [-4.59,-1.47,1.51,4.44]){
    const n=x>4?4:2
    p.opening({id:'chamber-'+x,x,y:4.08,width:1.22,height:1.53,kind:'sash',lights:n,rows:n})
    light(back,-x,4.03,1.04,1.37,'casement',2)
  }
  for(const wall of [p,l]){
    wall.course({y:1.03,z:.02,height:3.62,depth:.066,material:'#ceb895'})
    wall.box(0,2.9,.052,wall.w,.14,.167,oak)
    wall.course({y:.21,height:.68,z:.038,depth:.12,material:'#65554a'})
  }
  for(const x of [-4.38,0,4.38]){
    light(p,x,1.54,x?2.12:2.55,1.73,'sash',x?4:5)
    p.box(x,2.47,.105,x?2.37:2.77,.13,.26,cream)
  }
  for(const k of sides){
    p.door({id:k>0?'public-bar':'saloon',x:k*2.15,width:1.08,height:2.24,paint:blue,trim})
    p.box(k*2.15,2.49,.29,1.44,.125,.73,blue)
    for(const j of sides)p.beam(k*2.15+j*.612,2.01,.06,k*2.15+j*.612,2.44,.57,.082,oak)
  }
  p.box(0,2.95,.152,5.34,.49,.195,blue)
  p.sign('THE  EIGHT  BELLS',0,2.95,.258,5.22,.441,blue,'#f0cf83',0,{style:'oak',font:'roman'})
  innBoard(t,3.01,3.98,blue,false)
  for(const x of [-1.88,1.88]){
    light(l,x,4.09,1.06,1.34,'casement',2)
    light(l,x,1.56,1.41,1.62)
  }
  l.door({id:'lane',x:0,width:1.19,height:2.21,paint:blue})
  yard.door({id:'cellar',x:0,width:1.39,height:2.1,paint:oak,kind:'boarded'})
  light(yard,0,3.99,1.13,1.34,'casement',2)
  stack(t,-1.92,7.98,-3.25,3,brick)
}

// The narrow white range beyond the post office in Geograph 2114054.
// Turn the entrance back towards the court, away from the churchyard.
function churchyardMews(){
  const s=run(9670.7,17181.4,9686.39,17183.64)
  const {front:f,ends}=streetRange({...spec('return-churchyard-mews',8.34,5.56,3.12,wash,slate,
    'Geograph 2114054, south neighbour; court inferred'),gableEnds:[1]},s)
  const end=ends[1]
  light(end,-1.87,4.24,1.45,1.78)
  light(end,1.83,4.24,1.25,1.78)
  light(end,-1.87,1.61,2.53,1.66,'sash',4)
  end.door({id:'street',x:1.84,width:1.16,height:2.32,paint:green,trim})
  end.box(1.84,2.48,.23,1.67,.15,.67,trim)
  for(const x of [-5.7,-2.04,1.97,5.63])light(f,x,4.08,1.07,1.44,'casement',2)
  f.door({id:'carriage',x:-4.3,width:2.84,height:2.72,paired:true,kind:'boarded',paint:green})
  f.door({id:'court',x:4.4,width:1.06,height:2.21,paint:oak})
  for(const x of [-1.21,1.22])light(f,x,1.64,1.04,1.36,'fixed',2)
  stack(s,-6.47,8.41,-4.17,3,brick)
}
