import {lip,surround,roofLight} from './wallingfordJoinery.js'
import {bowWindow} from '../../architecture/bow.js'
import {marketGround} from './wallingfordPlanting.js'
import {Color,Vector3} from 'three'
import {entablature} from '../../architecture/classical/portico.js'
import {mouldings,profiledSupport} from '../../architecture/nearby.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {flatArch,brickPanel} from '../../architecture/masonry/brickwork.js'
import {section,archPath} from '../../architecture/profiles.js'
import {facingDepth} from '../../core/facade.js'
import {crossGable,gableFace,wallInfill} from '../../architecture/gable.js'
import {portals} from '../../architecture/portal.js'
import {hoodMould} from '../../architecture/hood.js'
import {run,face,pi,sides,stone,trim,iron,brick,slate,pane,oak,arch,pitch,pediment,stack,brickHead,passage} from '../../architecture/range.js'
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
  const role=c===flint?'flint':c===brick?'brick':c===stone?'ashlar':'render'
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
  // NHLE 1182404 distinguishes Brandon's knapped flint from the
  // mixed stone and flint of the earlier tower, approximated by rubble.
  const cover='#695445',wall=material('flint',flint)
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
  site.wall=material('rubble',flint)
  const tower=hippedRange(site,f)
  for(const p of [tower.front,tower.left,tower.right,tower.rear]){
    // Paired squared belfry lights and a continuous parapet behind the merlons.
    p.opening({id:'belfry',kind:'square',x:0,y:16.1,width:1.82,height:2.68,lights:2,bars:0})
    hoodMould(p,{spring:17.61,radius:1.08,drop:.46,colour:stone})
    for(const k of sides)for(let i=0;i<9;i++)
      p.box(k*.46,14.96+i*.282,-.024,.78,.139,.16,oak,0,0,.42)
    for(const y of [10.44,14.17,17.93])p.box(0,y,.06,p.w,.16,.29,stone)
    p.box(0,18.56,-.16,p.w,.59,.48,site.wall)
    p.box(0,18.85,-.16,p.w,.12,.58,stone)
    for(let i=-2;i<=2;i++){
      const x=i*p.w/5.7
      p.box(x,19.18,-.16,.69,.69,.48,site.wall)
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
// St Martin's Street, OS SU6089SE. The Market Place numbering continues
// along the west pavement. Use 1907 with the Feathers still trading.
const martinView='Google Street View Aug 2025, SODC App A p12'
const redDress='#a45237',greyStock='#8a8073',ivory='#ece4d4',soot='#413a32'
const bond=tint=>material('brick',tint)

// Flush rubbed semicircle. The brickwork outside the ring fills the
// square corners of the cut. Use a solid tympanum on the yard doorway.
function roundHead(f,x,y,r,band,field,blind=false,tint=redDress){
  const R=r+band,draw=mouldings(f,1600)
  if(f.cut(x,y+R/2,2*R,R)>=0)throw Error('Round head outside elevation')
  const arc=(v,t)=>[x+v*Math.sin(t),y+v*Math.cos(t),0]
  const clay=new Color(tint),dark=clay.clone().multiplyScalar(.79)
  // Follow the host bond right to the curved bed. Clip both the
  // spandrels and any blind infill to the same voussoir stations.
  const {vertices,pose}=wallInfill(f,field===wash?material('render',field):bond(field))
  const point=new Vector3()
  function panel(...points){
    for(const p of points)point.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
  }
  const mortar=new Color('#ab9078')
  const n=2*Math.round(r*21)+1
  const curve=Array.from({length:n+1},(_,i)=>arc(r,Math.PI*(i/n-.5)).slice(0,2))
  for(let i=0;i<n;i++){
    const a=Math.PI*(i/n-.5),b=a+Math.PI/n
    const p=arc(R,a),q=arc(R,b)
    const l=[p[0],y+R,0],u=[q[0],y+R,0]
    panel(p,q,u,p,u,l)
    if(blind)panel([x,y,0],arc(r,b),arc(r,a))
    draw(i%4?clay:dark,arc(r,a),arc(R,a),arc(R,b-.009/R),arc(r,b-.009/r))
    draw(mortar,arc(r,b-.009/r),arc(R,b-.009/R),q,arc(r,b))
  }
  if(!blind){
    const paint=new Color(ivory)
    stoneTrace(glassFaces(f,1600)).plane(new Color('#789492'),-.115,curve)
    section(curve,[[0,0],[0,-.038],[-.053,-.038],[-.062,-.115]],
      (...p)=>draw(paint,...p))
  }
}

// No.4. NHLE 1048507 and 9715.44,17064.84 looking west. Raise the
// left three bays and retain the relieving arch beyond the shop case.
function westDrapery(){
  const s=line(208.6,242,214.91,201),w=s.w
  const wall=bond(greyStock),eaves=7.01,split=2.46
  const model=building(s,{...spec('west-corner',8,eaves,2.97,brick,tile,'NHLE 1048507, '+martinView),
    width:w,wall,period:1907,inferred:'Pre-C20 cases and stock, roof covering and depth of step, original colours'})
  s.block(0,-4,w,8)
  s.box(0,(eaves-1.3)/2,-4,w,eaves+1.3,8-2*facingDepth,wall)
  const f=model.elevation('front',s,{base:-1.3,skin:true})
  const rear=model.elevation('rear',face(s,0,-8,pi),{base:-1.3,skin:true})
  const left=w/2+split,right=w-left
  s.box(-right/2,7.2,-4,left,.38,8,wall)
  pitch(s,-right/2,7.39,-4,left,8,3.11,tile,wall)
  pitch(s,left/2,7.01,-4,right,8,2.89,tile,wall,[1])
  lip(f,7.205,left,soot,-right/2)
  lip(f,6.825,right,soot,left/2)
  const shopWidth=w-2.68
  for(const k of sides)f.shop({...display,id:'case-'+k,width:shopWidth/2-.04,x:-1.28+k*shopWidth/4,
    tint:ivory,entry:-k,return:'splay',lights:3,style:'oak',trade:k<0?'cloth':'parcels'})
  lip(f,3.66,shopWidth+.08,ivory,-1.28)
  const x=w/2-1.32
  f.door({id:'yard',x,width:1.51,height:2.59,paint:'#34434b',trim:soot,kind:'glazed'})
  roundHead(f,x,2.71,.77,.162,greyStock,true)
  const positions=[-6.03,-3.61,-1.19,1.23,3.65]
  for(const u of positions){
    light(f,u,5.16,1.31,2.04)
    light(rear,-u,4.96,1.08,1.63)
  }
  for(const k of sides)brickPanel(f,{width:.228,rows:27,positions:positions.map(u=>({x:u+k*.769,y:4.128})),
    pattern:['A','aa'],palette:{a:redDress}})
  flatArch(f,{positions:positions.map(x=>({x,y:6.18})),width:1.31,field:greyStock,brick:redDress,camber:.045})
  brickPanel(f,{width:w,positions:[{x:0,y:6.453}],rows:2,pattern:['A','aA'],palette:{a:redDress}})
  for(const u of [-5.16,-1.03])roofLight(model,f,u,7.39)
  rear.door({id:'service',x:-x,width:1.29,height:2.31,paint:green,kind:'boarded'})
  stack(s,6.56,9.53,-4,3,brick)
}

// Grey brick either side of the painted pilaster strips. 9712.09,
// 17084.26 and 9710.92,17094.39 show the separate upper floor rhythms
// and the flat-topped dormers. Restore cases below the surviving work.
function westShops(){
  const s=line(198.6,308,203,283)
  const {front:f,rear,model}=streetRange({...spec('west-inn-north',10,6.84,3.3,brick,slate,martinView),
    wall:bond(greyStock)},s)
  f.shop({...display,entry:1,tint:green,lights:4,return:'splay'})
  for(const x of [-2.07,2.07]){
    light(f,x,5.12,1.55,1.93)
    light(rear,-x,4.61,1.17,1.48)
    roofLight(model,f,x,6.84,1.73)
    for(const k of sides){
      const u=x+k*.889
      f.cut(u,5.12,.228,1.93)
      f.box(u,5.12,-.08,.228,1.93,.16,bond(redDress))
    }
  }
  flatArch(f,{positions:[{x:-2.07,y:6.085},{x:2.07,y:6.085}],width:1.55,field:greyStock,brick:redDress})
  lip(f,6.67,s.w,soot)
  stack(s,-3.62,9.82,-5,3,brick)

  // Nos.20–21. Each pilaster has a recessed circular upper panel.
  const {front:p,rear:b,model:m}=streetRange(spec('martin-panels',9,6.89,3.05,wash,slate,martinView),
    line(203,283,206.1,260.3))
  p.shop({...display,x:-.8,width:p.w-1.66,tint:green,lights:4,entry:-1})
  p.door({id:'rooms',x:p.w/2-.79,width:1.09,height:2.41,fanlight:'square',fanHeight:.42,paint:oak})
  for(const x of [-2.02,2.02]){
    light(p,x,5.2,1.62,1.83)
    surround(p,x,4.285,1.62,6.115,ivory)
    light(b,x,4.98,1.25,1.62)
    roofLight(m,p,x,6.89)
  }
  const relief=mouldings(p),rim=new Color(ivory)
  const mould=[[-.021,.061],[-.021,.094],[.009,.094],[.022,.061]]
  for(const x of [-3.71,0,3.71]){
    p.box(x,5.21,.022,.651,3.01,.098,ivory)
    section(Array.from({length:25},(_,i)=>[x+.194*Math.sin(i*pi/12),6.217+.194*Math.cos(i*pi/12)]),
      mould,(...q)=>relief(rim,...q))
    section([[x-.183,3.94],[x-.183,5.86],[x+.183,5.86],[x+.183,3.94],[x-.183,3.94]],mould,(...q)=>relief(rim,...q))
  }
  lip(p,6.71,p.w,soot)
  stack(p,3.34,9.59,-4.5,2,brick)

  // Later shop on the short red stretch. Only the earlier plot width
  // and the adjoining eaves guide this elevation.
  const {front:v,rear:q}=streetRange(spec('martin-link',8,6.69,2.91,brick,tile,
    'pitch and joinery inferred from Nos.20–21'),line(206.1,260.3,208.6,242))
  v.shop({...display,entry:-1,tint:'#63372b',lights:3,style:'oak'})
  for(const x of [-1.79,0,1.79]){
    light(v,x,5.03,1.16,1.71)
    light(q,x,4.62,1.04,1.54)
  }
  flatArch(v,{positions:[-1.79,0,1.79].map(x=>({x,y:5.885})),field:brick,brick:redDress,width:1.16})
  lip(v,6.51,v.w,trim)
  stack(v,2.71,9.21,-4,2,brick)
}

// No.4, NHLE 1048507 (SU60705 89431). The ashlar wing faces
// south into the yard. Window spacing, eaves and end stacks inferred.
function martinStone(){
  const s=run(9683.6,17065.8,9697,17067.2)
  const {front:f,rear}=streetRange(spec('return-martin-west',4.57,9.01,1.96,stone,slate,
    'NHLE 1048507, rear range'),s)
  for(const k of [-2,-1,0,1,2]){
    const x=k*2.59
    for(const [y,h] of [[1.72,1.86],[4.93,1.82],[7.57,1.46]]){
      if(!k&&y<2)continue
      light(f,x,y,1.21,h)
      surround(f,x,y-h/2,1.21,y+h/2,trim)
    }
    light(rear,-x,4.77,1.09,1.59)
  }
  f.door({id:'court',x:0,width:1.24,height:2.41,fanlight:'square',fanHeight:.37,paint:green})
  surround(f,0,.12,1.24,2.9,trim)
  lip(f,3.06,1.83,trim)
  lip(f,8.81,s.w,trim)
  for(const k of sides)stack(s,k*5.88,10.53,-2.28,2,brick)
}

// The small island between St Martin's and St Mary's. August 2025
// from 9725.69,17033.61 and 9722.11,17044.42. The shallow tiled
// wings have yard doors. Leave the gap in the hatching at y=183–191.
function islandYards(){
  const s=line(274,115,266,129)
  const {front:f,rear}=streetRange(spec('island-stair',5.41,5.83,2.18,brick,slate,martinView),s)
  f.door({id:'house',x:1.24,width:1.07,height:2.41,paint:green,fanlight:'square',fanHeight:.37})
  light(f,-1.23,1.68,1.48,1.72)
  for(const x of [-1.28,1.23]){
    light(f,x,4.41,1.09,1.58)
    light(rear,-x,4.19,1.04,1.49)
  }
  flatArch(f,{positions:[{x:-1.28,y:5.2},{x:1.23,y:5.2}],width:1.09,field:brick,brick:redDress})
  stack(s,-1.98,7.63,-2.71,2,brick)

  const half=[257.33,156.54]
  const low=hippedRange(spec('island-northwest',5.26,3.16,1.96,brick,tile,martinView),
    line(266,129,...half))
  const g=low.front
  g.door({id:'stores',x:0,width:1.87,height:2.38,paired:true,kind:'boarded',paint:green})
  for(const k of sides){
    light(g,k*3.06,1.64,2.41,1.46,'fixed',5)
    light(low.rear,k*3.13,1.59,1.34,1.29,'casement',2)
  }
  lip(g,2.97,g.w,soot)
  const end=hippedRange(spec('island-workroom',4.48,3.03,1.94,brick,tile,martinView),
    line(...half,249,183))
  const v=end.front
  v.door({id:'shop',x:-3.67,width:1.15,height:2.21,paint:green,kind:'glazed'})
  light(v,-.95,1.66,3.54,1.64,'fixed',6)
  v.box(-.95,.39,.03,3.71,.83,.161,green)
  light(end.right,0,1.71,1.23,1.09,'casement',2)
  end.rear.door({id:'yard',x:2.12,width:1.22,height:2.19,kind:'boarded',paint:oak})
  lip(v,2.84,v.w,soot)
}

// Four adjoining cases on the straight run to the Market Place.
// 9718.87,17054.14 to 9713.43,17074.51. The first parapet has
// blind centre panels, then paired gables and two red parapets.
function islandShops(){
  const at=t=>[246-7*t,191+54*t]
  function plot(id,t,u,h,r,c,cover=slate){
    const data=spec('island-'+id,8,h,r,c,cover,martinView)
    data.inferred='Display stock, shop joinery, yard doors and roof depths'
    if(t===0||u===1)data.gableEnds=t===0?[-1]:[1]
    const range=streetRange(data,line(...at(t),...at(u)))
    if(range.ends){
      const end=range.ends[t===0?-1:1]
      const x=t===0?-1.93:1.93
      end.door({id:'yard',x,width:1.11,height:2.21,paint:oak,kind:'boarded'})
      light(end,-x,4.83,1.12,1.41,'casement',2)
      light(end,x,4.83,1.12,1.41,'casement',2)
      if(t===0)light(end,0,7.57,1.06,1.24,'casement',2)
    }
    return range
  }
  const {front:f,rear}=plot('southwest',0,.265,8.96,2.19,brick)
  f.shop({...display,tint:'#51382c',entry:1,lights:3,style:'oak'})
  shopBlind(f,{id:'blind',width:f.w-.24,rail:[2.57,1.56]})
  for(const k of sides){
    const x=k*1.37
    for(const [y,h] of [[5.21,1.79],[7.81,1.23]]){
      light(f,x,y,1.06,h)
      light(rear,x,y,1.01,h-.16)
      flatArch(f,{width:1.06,field:brick,brick:'#d49368',positions:[{x,y:y+h/2}]})
    }
    for(let i=0;i<14;i++){
      const w=i%2?.31:.439
      f.box(k*(f.w-w)/2,3.89+.382*i,.032,w,.367,.113,stone)
    }
  }
  for(const y of [5.26,7.81]){
    f.cut(0,y,.72,1.13)
    f.box(0,y,-.097,.72,1.13,.105,bond(brick))
  }
  f.course({y:6.78,height:.121,depth:.139,material:bond(redDress)})
  f.box(0,9.155,-.03,f.w,.55,.31,stone)
  lip(f,9.37,f.w,trim)
  stack(f,-1.86,10.74,-4,2,brick)

  const {front:p,rear:b,model}=plot('gables',.265,.544,6.48,3.47,wash)
  p.shop({...display,entry:0,tint:'#5e332c',lights:2,return:'square'})
  for(const x of [-1.79,0,1.79]){
    light(p,x,4.94,x?1.12:.66,1.58,'casement',x?2:1)
    light(b,x,4.76,.96,1.33,'casement',2)
  }
  for(const x of [-1.41,1.41]){
    const d=face(p,x,-.27)
    const a=projection(model,'attic-'+x,d,{width:1.55,base:6.55,top:8.09,depth:2.03,wall:slate})
    light(a,0,7.42,1.19,1.08,'casement',2)
    pitch(face(d,0,-1.13,pi/2),0,8.09,0,2.51,1.66,.54,slate,slate,[-1])
    for(const k of sides)d.beam(k*.88,8.07,.121,0,8.64,.121,.092,ivory)
  }
  lip(p,6.32,p.w,trim)

  for(const [id,t,u,h,height,tint,entry] of [
    ['tall',.544,.803,6.74,2.04,'#4c3024',0],['short',.803,1,6.62,1.61,green,-1]]){
    const a=plot(id,t,u,h,2.88,brick,tile)
    const v=a.front,step=v.w*.219
    v.shop({...display,tint,entry,return:'splay',lights:entry?3:2,style:entry?'paint':'oak',
      trade:entry?'books':'jars',shelves:2})
    for(const x of [-step,step]){
      light(v,x,5.12,1.08,height,'sash',entry?2:3)
      light(a.rear,x,4.87,1.02,1.48)
      roofLight(a.model,v,x,h,1.39)
    }
    flatArch(v,{positions:[-step,step].map(x=>({x,y:5.12+height/2})),width:1.08,field:brick,brick:'#c58053'})
    v.box(0,h+.21,-.018,v.w,.66,.258,bond(brick))
    v.box(0,h+.577,-.021,v.w,.086,.336,redDress)
    v.course({y:h-.18,height:.089,depth:.146,material:bond(redDress)})
    stack(v,step,h+2.52,-4,2,brick)
  }
}

// Lost north-west bend, before the supermarket. OS SU6089SE fixes
// the break at 218,181 and the High Street return. The short frontages,
// sash spacing, joinery, roof heights and shop divisions are conjectural.
function martinBend(){
  const lost='north-west bend, elevation and display stock inferred from surviving market ranges'
  const corner=line(245,89,204,93)
  const {front:f,left,rear}=hippedRange(spec('high-martin',10.7,9.56,2.83,wash,slate,lost),corner)
  const split=-1.43
  for(const k of sides){
    const w=corner.w/2-k*split
    f.shop({...display,id:'case-'+k,x:split+k*w/2,width:w-.086,entry:k,tint:k<0?'#67382c':green,lights:k<0?2:4})
  }
  for(const x of [-5.96,-3.17,.31,3.17,5.96]){
    light(f,x,5.22,1.32,2.01)
    light(f,x,8.01,1.21,1.56)
    surround(f,x,4.215,1.32,6.225,ivory)
    light(rear,-x,7.92,1.15,1.47)
  }
  for(const x of [-3.64,-1.19,1.21,3.61]){
    light(left,x,5.22,1.23,2.01)
    light(left,x,8.01,1.19,1.56)
    if(x<0)light(left,x,1.78,1.46,1.84)
  }
  // Service entrance at the turn behind the two shop cases.
  rear.door({id:'service',x:-5.89,width:1.14,height:2.33,paint:green,kind:'boarded'})
  for(const x of [-5.96,-3.17,.31,3.17,5.96])light(rear,x,4.99,1.16,1.71)
  left.shop({...display,id:'return',x:2.42,width:5.27,tint:'#67382c',entry:-1,return:'square'})
  for(const g of [f,left]){
    g.course({y:3.89,height:.164,depth:.178,material:trim})
    lip(g,9.24,g.w,ivory)
  }
  stack(corner,4.11,11.84,-5.35,4,brick)

  const a=line(214.91,201,218,181)
  const {front:p,rear:q,model}=streetRange(spec('martin-south',9.65,6.51,3.68,wash,tile,lost),a)
  p.shop({...display,x:-.84,width:a.w-1.76,tint:green,style:'oak',lights:3,entry:1,trade:'boots'})
  const x=a.w/2-.79
  p.door({id:'house',x,width:1.05,height:2.29,paint:oak,fanlight:'square',fanHeight:.37})
  surround(p,x,.12,1.05,2.78,trim)
  for(const u of [-1.92,1.87]){
    light(p,u,4.98,1.58,1.75,'casement',3)
    light(q,u,4.49,1.15,1.51)
  }
  lip(p,6.32,p.w,soot)
  roofLight(model,p,-.14,6.51,1.91)
  stack(a,-2.94,9.72,-4.83,3,brick)

  const mid=[228.2,151]
  const s=line(218,181,...mid)
  const {front:n,rear:b}=streetRange({...spec('martin-north',8.75,8.89,2.56,brick,slate,lost),
    wall:bond(greyStock)},s)
  n.shop({...display,width:s.w-.122,entry:'both',trade:'trunks',tint:'#374754',return:'splay',lights:5,style:'iron'})
  for(const [y,h] of [[5.07,1.86],[7.51,1.39]]){
    const xs=[-4.21,-1.45,1.45,4.21]
    for(const x of xs){
      light(n,x,y,1.23,h)
      light(b,-x,y-.14,1.07,h-.17)
    }
    flatArch(n,{positions:xs.map(x=>({x,y:y+h/2})),width:1.23,field:greyStock,brick:redDress})
  }
  n.course({y:6.45,height:.134,depth:.092,material:bond(redDress)})
  lip(n,8.71,n.w,trim)
  for(const k of sides)stack(s,k*4.79,11.09,-4.38,3,brick)

  // A short yard throat opens behind the corner. Keep this return
  // below the upper windows of the High Street block.
  const t=line(...mid,239,125)
  const {front:g,rear:r}=streetRange(spec('martin-turn',7.51,6.37,3.19,brick,tile,lost),t)
  g.door({id:'door',x:-2.04,width:1.18,height:2.23,paint:green,fanlight:'round',fanHeight:.59})
  surround(g,-2.04,.12,1.18,2.35,trim,.59)
  g.shop({...display,x:2.1,width:t.w-4.37,tint:oak,entry:-1,style:'oak',lights:3})
  for(const x of [-3.76,-.11,3.43]){
    light(g,x,4.94,1.31,1.63)
    light(r,-x,4.54,1.04,1.32)
  }
  light(g,-3.94,1.56,1.38,1.71)
  flatArch(g,{positions:[-3.76,-.11,3.43].map(x=>({x,y:5.755})),width:1.31,field:brick,brick:redDress})
  lip(g,6.21,t.w,soot)
  stack(t,-4.22,9.18,-3.75,2,brick)
}

// SODC App A p13, looking north along Nos 8–11. Four separate
// fascias, two shallow oriels under the projecting rafter ends.
// Opposite backs of the island are poorly seen from either end of
// the pedestrian section. Divisions, finishes and glazing inferred.
function maryNorth(){
  const red='#6b332b',blue='#304553'
  const east=(t)=>[326-9*t,202+56*t]
  const west=(t)=>t<=1?[290+10*t,252-62*t]:[300+10*(t-1),190-64*(t-1)]
  function plot(id,path,a,b,d,h,r,c,paint,entry,bays,oriel=false){
    const s=line(...path(a),...path(b))
    const o=spec(id,d,h,r,c,c===brick?tile:slate,path===east?'SODC 2018 App A p13, Nos 8–11':'SODC App A p15, island east, divisions inferred')
    const {front:f,rear,model}=streetRange(o,s)
    f.shop({...display,tint:paint,entry,lights:bays,arched:id==='island-southeast',style:oriel?'oak':'iron',return:oriel?'splay':'square'})
    const xs=Array.from({length:bays},(_,j)=>s.w*((j+.5)/bays-.5))
    if(oriel){
      f.bay({id:'oriel',x:0,width:2.93,frontWidth:2.18,projection:.59,base:3.88,top:6.31,
        y:5.14,height:1.92,lights:3,columns:1,returnLights:1,brackets:true,surround:ivory,trim:cream})
      for(let j=-4;j<=4;j++){
        const x=j*(s.w-.56)/8
        f.box(x,h-.16,.17,.112,.19,.49,cream)
        f.box(x,h-.28,.083,.119,.09,.298,ivory)
      }
      f.box(0,h-.023,.18,s.w,.086,.553,tile)
    }else{
      for(const x of xs)light(f,x,5.14,1.18,1.78,'sash',c===brick?3:2)
      if(c===brick)flatArch(f,{width:1.18,positions:xs.map(x=>({x,y:6.03})),field:c,brick:redDress})
      lip(f,h-.206,s.w,trim)
    }
    for(const x of xs){
      light(rear,x,4.82,1.04,1.5)
      if(h>8){
        light(f,x,7.81,1.1,1.45)
        light(rear,x,7.74,.98,1.32)
      }
    }
    if(h>8)lip(f,6.37,s.w,cream)
    else if(path===west&&c===brick)roofLight(model,f,0,h)
    stack(s,s.w/2-.58,h+r-.37,-d/2,bays,brick)
  }
  plot('mary-centre',east,0,.26,8,8.98,2.43,brick,green,-1,2)
  plot('mary-nine-oriel',east,.26,.48,8,6.79,3.11,brick,soot,1,2,true)
  plot('mary-ten',east,.48,.71,8,6.79,3.11,brick,blue,-1,2,true)
  plot('mary-eleven',east,.71,1,8,9.37,2.49,wash,ivory,1,2)
  plot('island-southeast',west,0,.39,9,9.17,2.87,wash,red,-1,3)
  plot('island-lower',west,.39,.68,9,8.93,2.51,wash,soot,1,2)
  plot('island-middle',west,.68,1,9,7.25,2.51,wash,green,0,2)
  plot('island-northeast',west,1,1.41,7.4,9.21,2.62,brick,blue,1,3)
  plot('island-upper',west,1.41,1.73,7.4,8.69,2.21,wash,soot,0,2)
  plot('island-head',west,1.73,2,7.4,6.86,2.78,brick,green,-1,2)
}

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
  path([[9705,17101.8],[9702.3,17101.51],[9693,17099.88],[9679,17099]],2.47,gravel)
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
    flatArch(f,{positions:[{x,y:5.545}],width:1.31,field:grey.tint,brick:redDress})
    light(rear,-x,4.55,1.07,1.51)
  }
  rear.door({id:'back',x:1.54,width:1.22,height:2.25,paint:oak,kind:'boarded'})
  stack(a,2.44,9.69,-4.5,2,brick)
  const b=line(180,405.6,182.56,394.2)
  const {front:n}=streetRange({...spec('market-13',9,9.39,2.56,brick,slate,'NHLE 1368478'),wall:grey},b)
  n.shop({tint:oak,entry:-1,lights:2,trade:'parcels'})
  for(const y of [5.08,7.74]){
    n.opening({id:'room-'+y,x:0,y,width:1.38,height:1.93,kind:'sash',lights:2,rows:2})
    flatArch(n,{positions:[{x:0,y:y+.965}],width:1.38,field:grey.tint,brick:redDress})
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
  westDrapery()
  feathers()
  westShops()
  venetianPair()
  churchLaneInns()

  // High Street. Leave both mouths of the island and the lane north
  // of the Corn Exchange open. Depths stop at the first yard.
  shop('high-inn',[164,97,108,101],7.36,9.59,wash,7,green,1)
  redLion()
  martinBend()
  islandFront()
  seedShop()
  woodFront()
  woodCorner()

  islandYards()
  maryNorth()
  islandShops()
  maryInns()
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
  // App A p12. The rusticated piers stand clear of the shop cases.
  function piers(f){
    for(const k of sides){
      const x=k*(f.w/2-.25)
      for(let j=0;j<10;j++)f.box(x,.144+j*.355,.31,.494,.339,.655,stone)
      lip(face(f,x,.573),3.53,.54,cream)
      f.obstacle(x,.31,.491,.639)
    }
  }
  const source='SODC 2018 Appendix A p.12, EA DSM'
  const s=line(283,439,278.5,466)
  const {front:f,ends,rear}=streetRange({...spec('mary-south',11,10.94,1.71,brick,tile,source),gableEnds:[-1]},s)
  piers(f)
  f.shop({width:s.w-1,entry:0,tint:'#423631',trade:'cloth',style:'oak',lights:2})
  for(const x of [-2.89,0,2.89]){
    for(const [y,h] of [[4.99,1.93],[7.59,1.89],[9.83,.97]]){
      f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:1.44,height:h,lights:4,rows:y>9?2:4})
      flatArch(f,{width:1.44,positions:[{x,y:y+h/2}],field:brick,brick:redDress})
    }
    light(rear,x,5.09,1.21,1.59)
  }
  for(const k of sides)stack(s,k*4.47,12.22,-5.51,k<0?2:4,brick)
  for(const y of [6.29,8.89,10.62])lip(f,y,s.w,trim)
  const lane=ends[-1]
  lane.door({id:'lane',x:-2.89,width:1.27,height:2.31,kind:'boarded',paint:oak})
  for(const x of [-3.03,.15,3.26])light(lane,x,5.14,.92,1.42,'casement',2)
  for(const k of sides){
    const l=k<0?line(278.5,466,275,487):line(275,487,271.04,507)
    const {front:g,rear:r}=streetRange(spec(k<0?'mary-seven':'mary-eight',9,9.82,2.15,wash,slate,source),l)
    piers(g)
    g.shop({width:l.w-1,entry:k,tint:k<0?'#313e4c':green,trade:k<0?'paper':'books',shelves:1})
    for(const x of [-2.36,0,2.36]){
      light(g,x,5.27,1.37,2.02)
      light(g,x,8.17,1.36,1.59)
      light(r,x,5.18,1.09,1.61)
    }
    g.box(0,9.89,.056,l.w,.748,.33,wash)
    lip(g,10.21,l.w,trim)
    lip(g,9.32,l.w,trim)
    for(let j=-12;j<=12;j++)g.box(j*.293,9.24,.084,.123,.145,.201,cream)
  }
  const h=line(271.04,507,267.68,524)
  const {front:m}=streetRange({...spec('mary-nine',9,8.51,2.36,brick,tile,'NHLE 1182375, Street View Aug 2025'),wall:bond(greyStock)},h)
  m.shop({...display,entry:1,tint:soot,width:h.w-1.22,x:-.61})
  m.door({id:'house',x:h.w/2-.6,width:.92,height:2.29,paint:green})
  for(const [y,height] of [[5.02,1.87],[7.37,1.46]]){
    for(const x of [-1.54,1.54]){
      m.opening({id:'sash-'+x+'-'+y,x,y,width:1.26,height,lights:4,rows:y>6?2:4,kind:'sash'})
      for(const k of sides)brickPanel(m,{width:.171,rows:Math.floor(height/.076),positions:[{x:x+k*.716,y:y-height/2}],
        pattern:['R','rR'],palette:{r:redDress}})
    }
    flatArch(m,{positions:sides.map(k=>({x:k*1.54,y:y+height/2})),width:1.26,field:greyStock,brick:redDress})
  }
  stack(h,2.4,10.56,-4.51,3,brick)

  // From 9726,17175, paired gabled dormers and thin close studding.
  // Compress the intermediate shop into the short OS plot at the bend.
  const a=line(267.68,524,264.18,541.7)
  const {front:v}=streetRange(spec('mary-hart',9,6.23,2.94,wash,tile,'Street View Aug 2025, 9726,17175'),a)
  v.shop({...display,entry:0,tint:soot,style:'oak',lights:2})
  for(let j=-4;j<=4;j++)v.box(j*(a.w-.13)/8,4.96,.024,.091,2.42,.114,'#756b5d')
  for(const k of sides){
    const x=k*1.64
    light(v,x,4.96,1.46,1.82,'casement',2)
    const attic=crossGable(v,'attic-'+k,{x,width:1.63,eaves:7.79,base:6.38,rise:.66,
      z:-.46,depth:3.17,cover:slate,wall:material('render',wash)})
    light(attic,0,7.13,1.18,1.03,'casement',2)
    for(const t of sides)v.box(x+t*.747,7.08,-1.85,.112,1.41,2.75,slate)
  }
  lip(v,6.04,a.w,soot)
  // Nos 14–15. Early C20 group taken as in place by 1914.
  // App A p13 and 9722,17196 looking back towards the church.
  const b=line(264.18,541.7,257,578)
  const {model,front:c,ends:t}=streetRange({...spec('mary-hart-corner',9,6.65,2.68,brick,tile,
    'SODC App A p13, early C20 (completion date uncertain)'),period:1914,gableEnds:[1]},b)
  const mid=-1.64
  const posts=[-6.57,-3.13,-.17,6.57]
  for(const [j,x] of posts.entries()){
    if(j){
      const left=posts[j-1]
      c.shop({...display,id:'shop-'+j,x:(x+left)/2,width:x-left-.378,entry:j===2?1:-1,
        tint:j===2?soot:green,style:'oak',lights:2})
    }
    const pier=projection(model,'pier-'+j,face(c,x,.637),{width:.38,base:-.28,top:3.16,depth:.66,wall:bond('#365141')})
    brickPanel(pier,{positions:[{x:0,y:.08}],width:.374,rows:40,pattern:['Gg','gG'],palette:{g:'#315140'}})
    c.obstacle(x,.316,.378,.64)
    c.box(x,3.48,.31,.37,.86,.69,cream)
    c.box(x,3.61,.679,.27,.44,.19,stone)
    pediment(face(c,x,.558),0,3.91,.48,.29,stone)
  }
  crossGable(c,'parapet',{x:mid,width:2.94,base:6.65,eaves:7.17,rise:.93,depth:2.91,cover:tile,wall:bond(brick),coping:stone})
  c.bay({id:'oriel',x:1.66,width:2.83,frontWidth:2.03,projection:.56,base:3.96,top:6.44,
    y:5.21,height:1.99,lights:3,columns:1,rows:3,brackets:true,surround:cream})
  for(const x of [-4.97,mid,4.97]){
    light(c,x,5.17,1.92,1.83,'casement',3)
    flatArch(c,{positions:[{x,y:6.085}],width:1.92,field:brick,brick:redDress,camber:.062})
  }
  for(const x of [-4.37,1.69,4.99])roofLight(model,c,x,6.65,1.98,3)
  for(const k of sides)c.box(mid+k*1.46,6.84,.043,.14,.94,.247,bond(redDress))
  c.box(mid,6.47,.04,.126,.359,.13,stone)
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
  martinStone()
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
  const left=hippedRange(spec('island-west',10,8.61,2.67,wash,tile,'POX0119843, Street View 2025-08, 9711,17094'),line(...ends[0],...ends[1]))
  const dark='#302a26',rust='#8a543e',ochre='#bfaa85'
  const l=left.front
  l.shop({trade:'parcels',spacing:.79,tint:'#536458',entry:-1,lights:3,return:'square'})
  for(const x of [-1.31,1.35]){
    light(l,x,4.91,1.05,1.71)
    light(l,x,7.26,.98,1.21,'sash',2)
  }
  // The west return from 9710.92,17094.39. The upper triplet has a
  // square head, the lower one a round head with a broad stone key.
  const v=left.left
  v.shop({...display,id:'return',x:.82,width:8.16,tint:'#536458',entry:0,lights:3})
  v.door({id:'lodging',x:-4.14,width:1.08,height:2.35,paint:green,fanlight:'square',fanHeight:.41})
  const x=.05
  for(const [base,head,rise] of [[4.04,5.54,.621],[6.96,8.15,0]]){
    light(v,x,(base+head)/2,1.24,head-base)
    if(rise)roundHead(v,x,head,rise,.167,wash,false,trim)
    for(const k of sides){
      const u=x+k*1.088
      light(v,u,(base+head)/2,.59,head-base,'sash',1)
      surround(v,u,base,.59,head,trim)
    }
    surround(v,x,base,1.24,head,trim,rise)
    v.box(x,base-.094,.066,3.11,.135,.18,trim)
  }
  v.box(x,6.178,.064,.22,.29,.176,trim)
  for(const g of [v,l]){
    const k=g===v?1:-1
    for(let i=0;i<13;i++){
      const w=i%2?.51:.641
      g.box(k*(g.w-w)/2,3.97+i*.379,.026,w,.365,.089,trim)
    }
    g.box(0,6.59,.037,g.w,.111,.168,trim)
    g.box(0,8.88,-.04,g.w,.84,.32,material('render',wash))
    lip(g,9.24,g.w,trim)
  }

  shopBlind(l,{id:'linen',width:l.w-.32,rail:[2.46,2.12]})
  const mid=line(...ends[1],...ends[2])

  // Field & Hawkins, No.23. SODC App A p13 and 9711,17094.
  // Paired consoles and incised joints in the outer stone piers.
  const {front:f,rear}=streetRange(spec('island-centre',10,10.48,2.46,stone,slate,
    'Taunt POX0119843 and POX0119846, SODC App A p13'),mid)
  f.shop({...display,tint:dark,spacing:.73,entry:0,lights:2,style:'iron',return:'square'})
  for(const k of sides){
    stack(mid,k*(f.w/2-.44),12.49,-5,2,rust)
    for(let j=0;j<17;j++)f.box(k*(f.w/2-.26),3.91+j*.385,.018,.508,.369,.117,cream)
  }
  for(const x of [-2.34,0,2.34]){
    for(const [y,h] of [[5.21,1.97],[8.53,1.69]]){
      const w=x?1.02:1.58
      light(f,x,y,w,h,'sash',2)
      surround(f,x,y-h/2,w,y+h/2,cream)
      light(rear,x,y,1.09,1.71)
      if(!x){
        lip(f,y+h/2+.21,2.24,trim)
        for(const k of sides){
          f.box(k*.932,y+h/2+.04,.106,.178,.352,.27,cream)
          f.cyl(k*.932,y+h/2+.089,.248,.089,.089,.19,trim,10)
        }
      }
    }
  }
  f.box(0,7.17,.13,1.97,.085,.33,stone)
  for(let j=-6;j<=6;j++)f.box(j*.142,7.36,.251,.032,.34,.032,iron)
  f.box(0,7.53,.25,1.81,.047,.051,iron)
  for(let j=-15;j<=15;j++)f.box(j*.246,10.07,.134,.12,.172,.29,cream)
  lip(f,10.14,f.w+.15,cream)
  f.box(0,10.43,.116,f.w+.28,.174,.59,stone)
  lip(f,10.51,f.w+.31,trim)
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
  // NHLE 1284569, 9734,17091. Keep the period jewellery display.
  for(const y of [3.99,7.18,10.09])lip(f,y,a.w+.11,trim)
  for(let j=-22;j<=22;j++)f.box(j*.24,3.944,.119,.123,.106,.154,cream)
  for(const x of [-3.38,0,3.38]){
    for(const [y,h,rows] of [[5.65,2.39,4],[8.62,1.28,2]]){
      f.opening({id:'payne-'+x+'-'+rows,kind:'sash',x,y,width:1.44,height:h,lights:3,rows})
      surround(f,x,y-h/2,1.44,y+h/2,cream)
      f.box(x,y-h/2-.064,.1,1.81,.128,.28,trim)
    }
  }
  f.box(0,10.6,.012,a.w,.62,.32,stone)
  lip(f,10.88,a.w,stone)
  // SODC Appendix A p12 and June 2017 views from 9734,17091 and
  // 9738,17104. Bow lights and the shallow iron balcony are retained.
  const b=line(310.3,297,303.8,333)
  const bank=hippedRange(spec('east-inn',9,9.73,2.73,brick,slate,'No.2, App A p12, Street View June 2017'),b)
  const i=bank.front
  i.door({id:'bank',x:0,width:1.53,height:2.48,paired:true,paint:oak,fanlight:'square',fanHeight:.69})
  surround(i,0,.1,1.67,3.31,stone)
  for(const k of sides){
    bowWindow(i,{id:'bow-'+k,x:k*3.92,width:3.36,projection:.57,lights:7,rows:5,
      base:-.28,sill:.5625,head:3.1875,top:3.49,paint:stone,frame:ivory})
    i.box(k*1.23,1.77,.105,.41,3.54,.32,stone)
    lip(i,3.25,.63,cream,k*1.23)
  }
  for(const y of [5.14,8.06])for(const x of [-2.02,1.87])light(bank.left,x,y,1.23,1.5)
  i.box(0,3.55,.41,3.13,.21,1.01,stone)
  for(const y of [3.71,4.48])i.box(0,y,.85,2.93,.077,.081,iron)
  for(let j=-8;j<=8;j++){
    const x=j*.177
    i.box(x,4.066,.86,.078,.828,.078,iron)
    i.cyl(x,4.29,.86,.047,.027,.12,iron,6)
  }
  for(const k of sides)for(const y of [3.71,4.48])i.box(k*1.44,y,.43,.046,.05,.85,iron)
  for(const x of [-3.92,0,3.92]){
    light(i,x,5.03,1.58,2.56)
    light(i,x,8.07,1.54,1.67)
    surround(i,x,3.75,1.58,6.31,stone)
    flatArch(i,{positions:[{x,y:8.905}],width:1.54,field:brick,brick:redDress})
  }
  i.box(0,9.91,.04,b.w,.57,.42,bond(brick))
  lip(i,10.14,b.w,stone)
  stack(b,4.46,12.14,-4.5,4,brick)

  // No.3, 9735.58,17114.77. Both groups have a central fan
  // beneath a raised hood. Leave air between the parapet balusters.
  const c=line(303.8,333,300,354)
  const {front:m}=streetRange(spec('east-centre',10,10.27,3.17,wash,slate,'Taunt HT11494, Street View June 2017'),c)
  m.shop({...display,tint:'#41463a',entry:0,return:'square',style:'iron',awning:true})
  for(const [base,head] of [[4.13,6.11],[7.48,8.93]]){
    light(m,0,(base+head)/2,1.49,head-base,'sash',2)
    roundHead(m,0,head,.745,.14,wash,false,cream)
    surround(m,0,base,1.49,head,ivory,.745)
    for(const k of sides){
      light(m,k*1.18,(base+head)/2,.56,head-base,'sash',1)
      surround(m,k*1.18,base,.56,head,ivory)
      lip(m,head,.89,cream,k*1.23)
    }
    m.box(0,base-.09,.071,3.49,.139,.29,trim)
  }
  for(const k of sides)m.box(k*(c.w/2-.25),7.12,.081,.44,6.76,.24,stone)
  lip(m,10.12,c.w+.15,ivory)
  for(let j=-13;j<=13;j++){
    const x=j*(c.w-.52)/26
    const turn=profiledSupport(m,(y,r)=>Array.from({length:9},(_,k)=>
      [x+r*Math.cos(k*pi/4),y,.066+r*Math.sin(k*pi/4)]))
    turn(new Color(stone),[[10.27,.091],[10.4,.091],[10.56,.052],[10.72,.074],[10.79,.049],[10.87,.094]])
  }
  m.box(0,10.94,.06,c.w,.16,.37,stone)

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

// The muntins continue up from the meeting rail to the three pointed
// divisions of the head. Stop each outer branch at the circular rebate.
function gothick(f,x,y,r){
  const quad=mouldings(f),paint=new Color(ivory)
  const span=(r-.05)*2/3
  for(const j of [-1,0,1]){
    const mid=j*span,peak=Math.sqrt((r-.054)**2-mid**2)
    for(const k of sides){
      const path=[]
      for(let i=0;i<=8;i++){
        const t=i/8
        path.push([x+mid+k*span*(1-t*t)/2,y+t*peak])
      }
      section(path,[[-.013,-.061],[.013,-.061]],(...p)=>quad(paint,...p))
    }
  }
}

function venetian(f,x,base,spring,r,side,gothic){
  const h=spring-base,y=base+h/2,w=2*r+2*side+.16
  const id='venetian-'+x+'-'+base
  f.opening({id,kind:gothic?'sash':'casement',x,y,width:2*r,height:h,lights:gothic?3:2,
    rows:h>1.6?4:2,trim:ivory,sill:false})
  for(const k of sides){
    const u=x+k*(r+.08+side/2)
    f.opening({id:id+'-side-'+k,kind:'sash',x:u,y,width:side,height:h,lights:1,rows:h>1.6?4:2,trim:ivory,sill:false})
    f.box(x+k*(r+.04),y,-.037,.081,h,.113,ivory)
    f.box(x+k*(r+.08+side/2),spring+.036,.011,side+.16,.072,.114,ivory)
    f.box(x+k*(w/2+.084),y,-.071,.168,h,.142,bond(redDress))
    f.cut(x+k*(w/2+.084),y,.168,h)
    const len=side+.08
    const head=x+k*(r+.168+len/2)
    f.cut(head,spring+.09,len,.18)
    f.box(head,spring+.09,-.08,len,.18,.16,bond(redDress))
  }
  roundHead(f,x,spring,r,.168,greyStock)
  if(gothic)gothick(f,x,spring,r)
  else{
    const quad=mouldings(f)
    for(const k of sides)section([[x,spring],[x+k*r*.64,spring+r*.64]],
      [[-.014,-.061],[.014,-.061]],(...p)=>quad(new Color(ivory),...p))
  }
  f.box(x,base-.058,.038,w+.23,.116,.234,trim)
}

// No.14, NHLE 1284529. Two Venetian lights with rubbed red heads.
// Ground-floor joinery before the later shop conversion is conjectural.
function venetianPair(){
  const a=line(182.56,394.2,185.85,379.5)
  const {front:f,rear:r}=streetRange({...spec('west-centre',9,9.32,3.31,brick,tile,'NHLE 1284529, '+martinView),
    wall:bond(greyStock)},a)
  venetian(f,0,3.93,5.97,.81,.66,false)
  venetian(f,0,7.16,8.14,.74,.61,false)
  f.door({id:'entry',x:-1.66,width:1.18,height:2.2,paint:green,fanlight:'square',fanHeight:.53})
  light(f,.82,1.65,2.5,2.09,'sash',4)
  for(const y of [4.93,7.96])light(r,0,y,1.21,1.61)
  lip(f,9.15,a.w,soot)
  stack(a,-2.14,12.34,-4.5,3,brick)

  // No.15, NHLE 1048501. The Bath stone ground floor and parapet are C20.
  const s=line(185.85,379.5,189.21,361.4)
  const {front:n,rear:back}=streetRange({...spec('west-centre-north',9,9.69,3.14,brick,tile,
    'NHLE 1048501, '+martinView),wall:bond(greyStock),inferred:'Entrance and parlour sashes before conversion, roof pitch'},s)
  for(const k of sides){
    const x=k*1.64
    venetian(n,x,4.06,6.06,.59,.445,true)
    venetian(n,x,7.42,8.48,.56,.438,true)
    light(n,k*2.04,1.88,1.52,2.26)
    for(const y of [1.78,5.01,8.16])light(back,x,y,1.19,1.62)
  }
  flatArch(n,{width:1.52,positions:sides.map(k=>({x:k*2.04,y:3.01})),field:greyStock,brick:redDress})
  n.door({id:'entry',x:0,width:1.24,height:2.43,paint:green,fanlight:'round',fanHeight:.62})
  surround(n,0,.12,1.24,2.55,trim,.62)
  for(const y of [3.61,6.99,9.36])n.course({y,height:.153,depth:.109,material:bond(redDress)})
  lip(n,9.52,n.w,redDress)
  stack(s,2.59,12.38,-4.5,3,brick)

  // No.16. Two attic lights and a separate house entrance.
  const {front:b,rear,model}=streetRange(spec('market-16',9,6.55,3.42,brick,slate,martinView),
    line(189.21,361.4,192.15,344.2))
  b.shop({...display,id:'shop',x:.855,width:b.w-1.76,tint:'#49352a',entry:-1,style:'oak',lights:3})
  const x=-b.w/2+.85
  b.door({id:'house',x,width:1.14,height:2.36,fanlight:'square',fanHeight:.35,paint:oak})
  surround(b,x,.12,1.14,2.83,trim)
  lip(b,2.95,1.65,trim,x)
  for(const x of [-1.47,1.47]){
    light(b,x,4.84,1.26,1.76)
    light(rear,-x,4.6,1.08,1.62)
    roofLight(model,b,x,6.55,1.77)
  }
  flatArch(b,{width:1.26,positions:sides.map(k=>({x:k*1.47,y:5.72})),field:brick,brick:redDress})
  lip(b,6.38,b.w,trim)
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

// No.7, MOX17656, South Oxon list 11/134. View from 9692.47,
// 17173.82. Roughcast gable with a single tier of 16, 16 and 12 panes.
function churchyardMews(){
  const s=run(9670.7,17181.4,9686.39,17183.64)
  const {front:f,ends}=streetRange({...spec('return-churchyard-mews',8.34,5.56,3.42,'#d1cabd',tile,
    'MOX17656, Street View Aug 2025, yard inferred'),gableEnds:[1]},s)
  const end=ends[1]
  for(const [y,w,h,n] of [[1.57,1.58,1.87,4],[4.31,1.43,1.79,4],[6.76,1.11,1.27,3]]){
    light(end,0,y,w,h,'sash',n)
    end.box(0,y+h/2+.053,.041,w+.19,.106,.206,soot)
  }
  end.door({id:'street',x:-2.61,width:1.17,height:2.22,paint:green,trim,fanlight:'square',fanHeight:.38})
  surround(end,-2.61,.12,1.17,2.72,green)
  lip(end,2.82,1.67,green,-2.61)
  end.course({y:.082,height:.49,depth:.095,material:soot})
  for(const k of sides)end.beam(0,9.03,.083,k*4.26,5.5,.083,.118,soot)
  for(const x of [-5.24,-.24,4.69])light(f,x,4.08,1.28,1.67,'sash',4)
  f.door({id:'carriage',x:-4.3,width:2.84,height:2.72,paired:true,kind:'boarded',paint:green})
  f.door({id:'court',x:4.4,width:1.06,height:2.21,paint:oak})
  for(const x of [-1.21,1.22])light(f,x,1.64,1.04,1.36,'fixed',2)
  stack(s,-6.47,8.77,-4.17,3,brick)

  // SU6089SE, facing the churchyard. Split the long dependency at
  // the change in eaves visible from 9690.94,17183.66. Domestic
  // joinery below the low tiled roof and the shop fittings inferred.
  const mid=[9686.16,17191.19]
  const low=streetRange(spec('return-churchyard-south',6.23,5.16,2.87,wash,tile,martinView),
    run(...mid,9687.14,17185.99))
  for(const x of [-1.04,1.04])light(low.front,x,4.02,1.05,1.24,'casement',2)
  light(low.front,-.93,1.54,2.32,1.61,'casement',3)
  low.front.door({id:'house',x:1.42,width:1.03,height:2.24,paint:green})
  low.rear.door({id:'yard',x:1.01,width:1.14,height:2.17,paint:oak,kind:'boarded'})
  const {front:v,rear}=streetRange(spec('churchyard-case',6.23,6.21,2.43,wash,slate,martinView),
    run(9684.82,17199.97,...mid))
  for(const k of sides){
    const x=k*2.38
    light(v,x,4.64,1.38,1.77,'casement',2)
    light(v,x,1.61,2.28,2.08,'fixed',4)
    surround(v,x,.57,2.28,2.65,ivory)
    light(rear,x,4.48,1.28,1.54)
  }
  v.door({id:'shop',x:0,width:1.19,height:2.17,kind:'glazed',fanlight:'square',fanHeight:.36,paint:ivory})
  surround(v,0,.12,1.19,2.65,ivory)
  v.box(0,3.03,.073,v.w-.24,.49,.194,green)
  lip(v,3.28,v.w-.16,ivory)
  lip(v,6.035,v.w,trim)
  stack(v,3.47,8.34,-3.12,2,brick)
}

// South side of High Street. Keep the OS SU6089SE yard and street
// returns. Google Street View August 2025 gives the surviving upper
// lights and roof breaks. Shop cases and stock are inferred for 1905.
const highView='Google Street View 2025-08 '
const display={trade:'parcels',shelves:1,spacing:.84}

function islandFront(){
  // 9737,17009 and 9747,17008. The two taller sashes next to the
  // junction contrast with the blind second-floor recess at the east.
  const s=line(316,88,278,91)
  const {front:f,right,rear}=hippedRange(spec('high-island',8.25,9.18,2.34,wash,slate,
    highView+'9737,17009 and 9747,17008'),s)
  const west=s.w-7.76
  for(const [id,x,width,tint,entry] of [['east',-s.w/2+1.95,3.9,green,1],
    ['centre',-s.w/2+5.83,3.86,'#534033',-1],['west',3.88,west,green,1]]){
    f.shop({...display,id,x,width:width-.058,tint,entry,lights:width>5?3:2,arched:id==='west'})
  }
  const east=-s.w/2+1.95,centre=east+3.88
  light(f,east,5.18,1.29,1.89,'sash',2)
  f.cut(east,7.91,1.29,1.38)
  f.box(east,7.91,-.108,1.29,1.38,.11,material('render',wash))
  f.box(east,7.16,.04,1.43,.12,.21,trim)
  for(const y of [5.21,7.89])light(f,centre,y,1.83,1.16,'casement',3)
  for(const x of [3.88-west*.225,3.88+west*.225]){
    light(f,x,5.32,1.48,2.21)
    light(f,x,7.96,1.46,1.64)
    for(const y of [6.56,8.89])hoodMould(f,{x,spring:y,radius:.86,thickness:.094})
  }
  for(const x of [3.88-west/2+.12,s.w/2-.15])f.box(x,6.36,.04,.27,5.23,.15,cream)
  for(const x of [-2.41,.24,2.58]){
    light(right,x,5.28,1.32,1.94)
    light(right,x,7.91,1.23,1.52)
    light(right,x,1.77,1.32,1.91)
  }
  for(const x of [-5,-1.61,1.7,5.13])light(rear,x,5.17)
  entablature(f,{y:8.96,width:f.w,height:.25,depth:.17,colour:oak})
  stack(s,-2.31,11.31,-4.13,3,brick)
}

// Opposite the George. Two gabled dormers above the long shop and
// a flat light above the narrower house, looking south from 9777,17005.
function woodFront(){
  const s=line(416,84,369,87)
  const {model,front:f,rear:r}=streetRange(spec('high-wood',7,6.58,2.83,wash,tile,
    highView+'9767,17006 and 9777,17005'),s)
  const w=s.w-5.34,x=-s.w/2+2.67
  f.shop({...display,id:'narrow',x,width:5.27,tint:cream,entry:0,lights:1,return:'splay'})
  f.shop({...display,id:'long',x:2.67,width:w-.08,tint:green,entry:0,lights:4,return:'square'})
  for(const u of [x-1.23,x+1.23])light(f,u,5.09,1.42,1.79)
  const loft=projection(model,'attic',face(f,x,-.14),{width:1.69,base:6.51,top:8.05,depth:2.12,
    wall:material('render',cream)})
  light(loft,0,7.29,1.36,1.23,'sash',2)
  loft.box(0,8.09,-1.04,1.87,.12,2.42,slate)
  for(const k of sides){
    const u=2.67+k*w*.243
    light(f,u,5.04,2.39,1.51,'casement',4)
    const dormer=projection(model,'roof-'+k,face(f,u,-.11),
      {width:1.93,base:6.53,top:7.89,depth:2.61,wall:material('render',wash)})
    light(dormer,0,7.22,1.67,1.14,'casement',4)
    crossGable(dormer,'head',{x:0,width:1.93,eaves:7.89,rise:.76,depth:2.69,
      wall:material('render',wash),cover:tile,coping:oak})
  }
  for(const u of [-6.51,-3.12,.1,3.08,6.51])light(r,u,4.96,1.22,1.57)
  entablature(f,{width:f.w,y:6.29,height:.29,depth:.19,colour:oak})
  stack(s,-s.w/2+5.34,9.26,-3.51,4,brick)
}

// Looking east from Wood Street (9789,17011), then back west
// (9803,17003). The corner has brick gablets rising through its
// parapet. The adjoining grey brick house retains a fanlight.
function woodCorner(){
  const joint=[472,74.51]
  const home=line(492,73,...joint)
  const {front:h,model}=streetRange({...spec('high-east-house',10.6,6.53,2.68,brick,tile,
    highView+'9813,17003'),wall:material('brick','#918071')},home)
  h.door({id:'entry',width:1.07,height:2.31,paint:'#692f24',fanlight:'round',fanHeight:.535})
  hoodMould(h,{spring:2.43,radius:.652,rise:.652,drop:2.32,colour:brick})
  for(const x of [-2.39,0,2.39]){
    light(h,x,4.99,1.34,1.83)
    brickHead(h,x,5.91,1.34)
    if(x){
      light(h,x,1.77,1.45,1.94)
      brickHead(h,x,2.74,1.45)
      const g=projection(model,'attic-'+x,face(h,x,-.19),{width:1.55,base:6.49,top:7.85,
        depth:3.14,wall:material('render',wash)})
      light(g,0,7.18,1.29,1.11)
      g.box(0,7.92,-1.53,1.71,.14,3.41,slate)
    }
  }
  entablature(h,{width:h.w,y:6.26,height:.26,depth:.13,colour:brick,dentils:.205})
  const s=line(...joint,439,77)
  const {front:f,rear:r,ends}=streetRange({...spec('high-east',10.6,6.92,2.74,brick,tile,
    highView+'9789,17011 and 9793,17003'),gableEnds:[1]},s)
  const w=s.w/3
  for(const i of [-1,0,1]){
    const x=i*w
    f.shop({...display,id:'case-'+i,x,width:w-.071,tint:i<0?'#692f24':'#293a37',entry:i===1?-1:1,
      lights:2,return:i?'splay':'square'})
    light(f,x,5.02,1.42,1.86,'sash',2)
    brickHead(f,x,5.95,1.42)
    light(r,x,5.04,1.24,1.62)
    const g=crossGable(f,'gable-'+i,{x,width:2.42,base:6.92,eaves:8.13,rise:.79,
      z:.18,depth:4.04,wall:material('brick',brick),cover:tile,coping:brick})
    light(g,0,7.74,1.32,1.32,'casement',2)
    for(const k of sides)f.box(x+k*(w+2.42)/4,7.21,.013,(w-2.42)/2,.76,.31,brick)
  }
  entablature(f,{width:f.w,y:6.46,height:.27,depth:.12,colour:brick})
  const side=ends[1]
  for(const x of [-2.21,2.87]){
    light(side,x,1.78,1.48,1.89,'fixed',2)
    light(side,x,5.09,1.31,1.77,'sash',2)
    for(const y of [2.73,5.99])brickHead(side,x,y,1.46)
  }
  side.door({id:'service',x:.49,width:1.12,height:2.34,paint:green})
  stack(s,3.49,9.36,-5.32,4,brick)
}
