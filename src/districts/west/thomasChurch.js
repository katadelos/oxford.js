import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {face,run,pitch,pi,sides,iron} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {clock} from '../../architecture/clock.js'
import {portals} from '../../architecture/portal.js'

// POX0106344, 0106358 and 0134017 (1906), SE stereo POX0087568.
// Keep the earlier tower head (before Dale's 1936 repairs). The two
// shuttered lights face south, but the dial looks down the street.
const source='OS 25-inch, EA DSM, POX0106344, POX0106358, POX0087568 and POX0134017. Church Heritage Record 627228 and HE 1047122.'
const shell={period:1907,source,inferred:'Moulding profiles, glass, north return and vestry depth estimated from plan and description.'}
const stone='#bcae92',trim='#d4c6a8',edge='#ad9f86'
const wall=material('rubble','#b2a58e'),dress=material('ashlar',stone),roof=material('slate','#766e62')
const base=-1.24

// An open throat with a vaulted soffit. The outer skin runs up the
// gable so the surround, drip and jamb all share the same opening.
export function archedPorch(f,{id,depth,eaves,rise,width,height,spring,stone,trim,wall,cover,source}){
  const b=building(f,{...shell,id:'st-thomas/'+id,width:f.w,base,depth,eaves,wall,
    roof:{type:'cross-gabled',rise,cover},source,inferred:'Clearance and section of the order, thickness of cheeks.'})
  const front=b.elevation('front',f,{skin:true}),rear=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  const side=(f.w-width)/2
  for(const k of sides){
    const x=k*(width+side)/2
    f.box(x,(eaves+base)/2,-depth/2,side,eaves-base,depth-2*facingDepth,wall)
    f.block(x,-depth/2,side,depth)
    front.beam(k*f.w/2,eaves+.09,.044,0,eaves+rise+.13,.044,.185,trim)
  }
  f.box(0,(height+eaves)/2,-depth/2,width,eaves-height,depth-2*facingDepth,wall)
  portals({stone,trim})(front,{id:'arch',cut:true,rear,width,height,spring,depth})
  pitch(face(f,0,-depth/2,pi/2),0,eaves,0,depth,f.w,rise,cover,wall)
  return front
}

function tower(s,order,portal){
  const f=face(s,-417,351.73),depth=6.4,width=6,eaves=14.18
  const b=building(f,{...shell,id:'st-thomas/tower',base,depth,width,eaves,wall,roof:{type:'flat',cover:iron}})
  f.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
  f.block(0,-depth/2,width,depth)
  for(const [id,x,z,yaw,w] of [['south',0,0,0,width],['east',3,-3.2,pi/2,depth],
    ['north',0,-depth,pi,width],['west',-3,-3.2,-pi/2,depth]]){
    const g=b.elevation(id,face(f,x,z,yaw),{width:w,skin:true})
    if(id==='east'){
      clock(g,12.52,.08,1.05,{rim:'#90846e',marks:'#eddca6'})
      retain(g,'dial-boss').cyl(0,12.52,.152,.081,.081,.369,'#b89556',12,0,pi/2)
    }else{
      g.opening({id:'belfry',kind:'square',x:0,y:12.55,width:1.68,height:2.14,lights:2,rows:1,bars:0})
      const shutters=retain(g,'belfry-louvres')
      for(const k of sides){
        for(const j of sides)shutters.box(k*.403+j*.339,12.55,.013,.058,2.01,.155,iron)
        for(let i=0;i<11;i++)shutters.box(k*.403,11.68+i*.174,.014,.673,.072,.152,iron,0,0,.48)
      }
      order.label(g,{width:1.76,spring:13.69,drop:.32})
    }
    if(id==='west'){
      portal(g,{id:'west-door',width:1.57,height:2.77,cut:true})
      g.opening({id:'west-window',x:0,y:5.65,width:2.32,height:4.57,kind:'tracery',pattern:'panel',lights:3,bars:0,rise:1.41})
    }else if(id!=='east')g.opening({id:'ringing-room',x:0,y:8.39,width:1.06,height:1.56,kind:'square',lights:2,bars:0})
    g.box(0,14.08,.035,w+.24,.23,.31,trim)
    order.battlement(g,{from:[-w/2,14.16],to:[w/2,14.16],count:3,low:.66,high:1.22,fraction:.5})
    for(const k of sides)g.box(k*(w/2-.22),15.12,-.174,.44,.58,.35,stone)
  }
  for(const k of sides){
    const spur=b.elevation('spur-'+k,face(f,-2.88,k>0?-.1:-6.3,k>0?-pi/4:-3*pi/4),{width:.94})
    order.buttresses(spur,{axes:[0],base:-.45,stages:[
      {top:3.41,width:.95,depth:1.45},{top:7.64,width:.82,depth:1.05},{top:11.23,width:.72,depth:.69,weather:.53}]})
  }
}

export function church(){
  // Nave, lower chancel and side aisle are on one level. A wall cap
  // across the whole chancel would pass straight through the east glass.
  const s=site(0,0,-400,349),level=face(s,400,-349)
  const order=gothicOrder(level,{stone,trim,edge,style:'decorated'}),portal=portals({stone,trim})
  function ridge(id,x,z,length,depth,eaves,rise){
    const f=face(level,x,z),spec={...shell,id:'st-thomas/'+id,width:length,depth,eaves,base,wall,roof:{type:'pitched',rise,cover:roof}}
    const b=building(f,spec)
    f.box(0,(base+eaves)/2,-depth/2,length-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
    f.block(0,-depth/2,length,depth)
    pitch(f,0,eaves,-depth/2,length,depth,rise,roof,wall,[])
    const front=b.elevation('south',f,{skin:true}),rear=b.elevation('north',face(f,0,-depth,pi),{skin:true})
    const ends=sides.map(k=>{
      const g=face(f,k*length/2,-depth/2,k*pi/2)
      gableFace(g,{width:depth,base,eaves,rise,wall})
      return b.elevation(k<0?'west':'east',g,{width:depth,top:eaves+rise})
    })
    for(const g of id==='nave'?[front]:id==='aisle'?[rear]:[front,rear]){
      g.course({y:.43,height:.92,depth:.17,material:dress})
      g.course({y:.91,height:.114,depth:.26,material:trim})
      g.box(0,eaves-.14,.063,length,.23,.24,stone)
      g.box(0,eaves-.066,.233,length,.123,.12,iron)
    }
    return {front,rear,west:ends[0],east:ends[1]}
  }
  function traceried(f,id,x,sill,width,height,rise){
    order.window(f,{id,x,sill,width,height,rise,design:{lights:[{rise:.53},{rise:.53}]},pitch:.25})
    order.label(f,{x,spring:sill+height-rise,width:width+.21,rise:rise+.135,drop:.16})
  }
  function pier(f,axes,top){
    order.buttresses(f,{axes,base:-.46,stages:[{top:top*.58,width:.74,depth:.82},{top,width:.61,depth:.56,weather:.37}]})
  }
  const nave=ridge('nave',-401.75,353.35,24.5,8,6.96,4.1)
  const aisle=ridge('aisle',-401.75,345.35,24.5,4.9,6.49,2.41)
  const chancel=ridge('chancel',-384.75,353.35,9.5,7.12,5.68,3.24)
  const east=chancel.east
  order.window(east,{id:'east-window',x:0,sill:1.56,width:2.88,height:5.33,rise:1.86,
    design:{tiers:[{head:3.77,arch:.58,lights:[{rise:.6,cusps:3},{rise:.69,cusps:3},{rise:.6,cusps:3}]},
      {roundel:{y:4.43,radius:.53,foils:4}}]}})
  order.label(east,{spring:5.03,width:3.08,rise:2.01,drop:.23})
  for(const k of sides)east.beam(0,9.01,.045,k*3.62,5.76,.045,.24,trim)
  east.box(0,9.34,.045,.14,.96,.17,trim)
  east.box(0,9.54,.045,.61,.15,.17,trim)
  pier(east,[-3.11,3.11],5.13)
  for(const x of [-2.91,3.14])chancel.rear.opening({id:'lancet-'+x,x,y:3.59,width:.82,height:2.41,kind:'pointed',lights:1,bars:0,rise:.51})
  chancel.front.opening({id:'lancet',x:3.32,y:3.59,width:.82,height:2.41,kind:'pointed',lights:1,bars:0,rise:.51})
  chancel.front.opening({id:'western',x:-2.52,y:3.26,width:2.16,height:2.63,kind:'square',lights:3,bars:0,rows:6})
  portal(chancel.front,{id:'priest',x:.6,cut:true,width:1.02,height:2.38,spring:1.64})
  pier(chancel.front,[-.66,1.91],4.54)
  for(const x of [-9.11,-3.47])traceried(nave.front,'west-'+x,x,2.13,1.94,3.97,1.12)
  for(const [x,n] of [[5.21,3],[9.81,2]]){
    const width=.76*n+.18
    nave.front.opening({id:'east-'+n,x,y:4.03,width,height:3.46,kind:'square',lights:n,bars:0,rows:7})
    order.label(nave.front,{x,spring:5.82,width:width+.12,drop:.4})
  }
  pier(nave.front,[-11.75,-6.21,7.61,11.81],5.48)
  for(const x of [-8.1,0,8.1])traceried(aisle.rear,'aisle-'+x,x,1.81,1.92,3.87,1.13)
  for(const end of [aisle.east,aisle.west])traceried(end,'end',0,1.81,1.92,3.87,1.13)
  pier(aisle.rear,[-11.79,-4.05,4.05,11.79],5.41)
  tower(level,order,portal)
  // The OS notch to the north of the tower takes Hutchinson's vestry
  // (1898). Flat lead behind its plain parapet, clear of the north walk.
  const vestry=face(level,-417,345.33)
  const b=building(vestry,{...shell,id:'st-thomas/vestry',width:6,depth:4.33,eaves:3.82,base,wall,roof:{type:'flat',cover:iron}})
  vestry.box(0,1.29,-2.085,6,5.06,4.17,wall)
  vestry.block(0,-2.165,6,4.33)
  const back=b.elevation('north',face(vestry,0,-4.33,pi),{skin:true})
  for(const k of sides)back.opening({id:'light-'+k,x:1.32*k,y:2.15,width:1.39,height:1.63,kind:'square',lights:2,bars:0})
  vestry.box(0,3.85,-2.165,6.21,.16,4.56,trim)
  const porch=face(level,-399.56,355.5)
  porch.w=4.21
  const arch=archedPorch(porch,{id:'burton-porch',depth:2.15,eaves:3.57,rise:1.79,width:1.94,height:2.91,spring:1.84,stone,trim,wall,cover:roof,source})
  portal(nave.front,{id:'south-door',x:2.19,cut:true,width:1.63,height:2.76})
  arch.box(0,3.77,.086,.58,.56,.25,stone)
  arch.box(0,4.1,.133,.72,.117,.27,trim)
  arch.sign('1621',0,3.8,.222,.51,.21,stone,'#685b47')
  order.finish()
}

// In Taunt's view along the street the churchyard wall is low, the
// railing continues across the top and one leaf stands back from it.
export function churchyard(){
  const outline=[[-360.24,348.54],[-361.8,324.4],[-431.2,327.1],[-430.35,344.9]]
  const south=[[-429.94,352.42],[-428.2,380.65],[-380.4,380.65],[-380.4,374.1],[-372.5,374.1],[-370.5,355.44],[-360.66,355.44]]
  for(const line of [outline,south])for(let i=1;i<line.length;i++){
    const f=run(...line[i-1],...line[i])
    f.box(0,.04,0,f.w,2,.41,wall)
    f.box(0,1.08,0,f.w,.139,.56,trim)
    f.block(0,0,f.w,.42,false)
    if(i===1&&line===outline||i===south.length-1&&line===south){
      const rail=retain(f,'churchyard-iron')
      for(const y of [1.26,1.99])rail.box(0,y,0,f.w,.065,.067,iron)
      for(let j=0;j<f.w/.18;j++)rail.box(j*.18-f.w/2,1.63,0,.031,1.03,.031,iron)
    }
  }
  for(const [x,z] of [outline[0],south.at(-1),outline.at(-1),south[0]]){
    const f=site(0,0,x,z)
    f.box(0,.66,0,.69,3.14,.69,dress)
    f.box(0,2.24,0,.91,.17,.91,trim)
    f.box(0,2.39,0,.65,.14,.65,stone)
    f.block(0,0,.7,.7,false)
  }
  // The photographs show coped plots, freestanding crosses, low
  // rounded tablets and a taller churchyard cross south of the porch.
  for(const [x,z,n,step] of [[-425,333,9,5.64],[-425,363.6,9,5.47],[-422,369,8,5.73],[-425,375.3,8,5.17]]){
    for(let i=0;i<n;i++){
      const g=site(0,0,x+i*step,z),h=1.14+(i%3)*.127
      g.box(.85,.064,0,1.91,.21,.86,edge)
      if(i%4===1){
        g.box(0,.29,0,.61,.39,.59,dress)
        g.box(0,1.06,0,.135,1.47,.16,trim)
        g.box(0,1.47,0,.143,.15,.79,trim)
      }else{
        g.box(0,h/2,0,.18,h,.75,dress)
        g.ball(0,h,0,.09,.31,.375,stone)
      }
      g.block(.85,0,1.91,.86,false)
    }
  }
  // Bourne chest tomb by the priest's door, and the 1905 crucifix on
  // the east approach (Heritage Walks IV p.26). Keep both paths clear.
  const chest=site(0,0,-384.13,354.83)
  chest.box(0,.49,0,1.84,.96,.71,dress)
  chest.box(0,1,0,2.1,.134,.94,trim)
  chest.block(0,0,2.12,.96,false)
  const rood=site(0,0,-375.35,349.65)
  for(let j=0;j<3;j++)rood.box(0,.095+j*.176,0,1.51-.29*j,.198,1.51-.29*j,stone)
  rood.box(0,2.08,0,.192,3.31,.21,'#60483a')
  rood.box(0,3.02,0,.2,.16,1.56,'#60483a')
  rood.block(0,0,1.51,1.51,false)
  const cross=site(0,0,-396.16,360.34)
  for(let i=0;i<3;i++)cross.box(0,.105+i*.185,0,1.45-i*.31,.216,1.45-i*.31,dress)
  cross.cyl(0,1.97,0,.099,.205,3.06,trim,8)
  cross.box(0,3.92,0,.22,1.41,.25,trim)
  cross.box(0,4.08,0,.23,.25,1.14,trim)
  cross.block(0,0,1.46,1.46,false)
}
