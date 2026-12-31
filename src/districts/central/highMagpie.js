import {Color} from 'three'
import {face,pi,oak,iron,stone,trim,cream,brick,sides} from '../../architecture/range.js'
import {sash,slateRoof} from '../../architecture/streetHouse.js'
import {material} from '../../architecture/materials.js'
import {timber,bressummer,corbel} from '../../architecture/craft/timber.js'
import {arms} from '../../architecture/ornament/sculpture.js'
import {carving} from '../../architecture/ornament/relief.js'
import {entablature} from '../../architecture/classical/portico.js'
import {repeatRelief,mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {architrave,oldBank} from './oldBank.js'

const pale='#dfd2b8',paint=material('paint',pale)
const render=material('render','#d8c9ad')

// Oxford History 094_old (c.1905), Salter's 1902 elevation. Retain
// the Elizabethan arms and braced framing for the Hall brothers in 1911.
// Magpie Lane return lights, timber section and fabrics inferred.
function cornerHouse(premises){
  const {front:f}=premises({
    id:'high-street/94',period:1911,source:'094_old c.1905, Stephen Salter 1902, Hall Bros tailors 1909–31.',
    from:[636.08,256.88],to:[629.9,257.8],depth:10.169,eaves:11.964,
    wall:render,roof:{...slateRoof,rise:2.03,chimney:brick},bays:2,
    storeys:[{kind:'projection'},{kind:'projection'},{kind:'projection'}],
    shop:{name:'HALL  BROS',tint:oak,trade:'tailor',arched:true,lights:1,style:'oak'},
    side:{id:'magpie-lane',end:1,z:-5.0845,bays:3,spacing:2.937,levels:[5.09,8.09,10.928],width:1.264,height:1.595}
  })
  const w=f.w
  for(const y of [3.711,6.069,7.005,8.996,9.955,11.853])
    bressummer(f,{y,width:w,z:.078,height:.184,depth:.239})
  for(const k of sides){
    for(const x of [.337,w/2-.126])timber(f,[x*k,3.715,.109],[x*k,11.832,.109],{width:.179,depth:.219})
    for(const [i,y] of [4.927,8.018,10.899].entries()){
      const x=k*1.564,height=i===0?1.915:1.584,width=i===2?1.673:2.013
      f.opening({id:'floor-'+(i+1)+'-bay-'+(k<0?1:2),kind:'fixed',width,height,x,y,lights:4,rows:6,trim:paint})
      f.box(x,y+height*.231,.074,width+.092,.088,.158,pale)
      for(const t of sides)f.box(x,y+t*(height/2+.047),.106,width+.193,.09,.237,oak)
      const end=k*(x*k+width/2+.114)
      timber(f,[end,y-height/2,.099],[end,y+height/2,.099],{width:.133,depth:.149})
      if(i===2)timber(f,[end,y-.789,.095],[k*(w/2-.172),y+.526,.095],{width:.124,depth:.155})
    }
    for(const y of [6.535,9.472])for(let j=0;j<4;j++)
      f.box(k*(.816+j*.579),y,.076,.104,.845,.159,oak)
    for(const y of [6.02,8.956,11.819])corbel(f,{x:k*2.911,y,width:.254,height:.571,depth:.364})
  }
  arms(f,{y:7.984,z:.131,size:.608,colour:'#c6ab77'})
  entablature(f,{y:11.935,width:w,height:.276,depth:.18,dentils:.148,colour:oak})
  f.box(0,12.434,.021,w,.441,.222,render)
  for(let i=-6;i<=6;i++)f.box(i*.48,12.447,.149,.076,.476,.081,oak)
}

function unionBank(premises){
  const {front:f}=premises({
    id:'high-street/91',period:1911,source:'Union of London & Smiths Bank from 1908, dentist Arthur Chaundy above. 091_in_2018 for four lower bays and five upper.',
    // The bank tapers against the longer return of Spencer’s at the bend.
    party:{end:-1,along:[678.91,249.61]},from:[667.5,251.23],to:[656.77,253.13],depth:13.036,eaves:12.683,
    wall:render,roof:{...slateRoof,rise:2.172,stacks:sides,chimney:brick},
    bays:5,storeys:[{...sash,width:1.139,height:2.227},{...sash,width:1.153,height:1.972},{...sash,width:1.132,height:1.473}],rearWindows:false
  })
  const draw=mouldings(f,420),archStone=new Color(stone)
  for(const k of sides){
    const x=k*3.454
    f.door({id:k===1?'door':'surgery',x,width:1.226,height:2.364,sill:.14,fanlight:'round',fanHeight:.613,paint:iron,trim:stone})
    section(archPath(x,2.504,.616,.613,false),[[0,.022],[0,.14],[.172,.14],[.191,-.011]],
      (...p)=>draw(archStone,...p))
    f.opening({...sash,id:k===1?'ground-3':'ground-2',x:k*1.251,y:1.819,width:1.208,height:2.067,trim:material('paint',iron)})
    f.box(x,.107,.138,1.411,.1,.37,stone)
  }
  f.course({y:1.32,height:4.219,z:.019,depth:.111,material:material('ashlar','#b39a78')})
  f.sign('UNION  OF  LONDON  &  SMITHS  BANK',0,3.232,.114,4.82,.176,'#474036','#d5bd88')
  for(let i=-2;i<=2;i++){
    const g=face(f,i*f.w/5,0)
    architrave(g,1.154,4.008,6.245)
    entablature(g,{y:6.327,width:1.478,height:.119,depth:.151,colour:pale})
  }
  for(const y of [3.452,12.353])entablature(f,{y,width:f.w,height:.281,depth:.105,colour:pale})
}

// A safety bicycle in each display. Oxford History dates the cycle
// agency, not the stock or its arrangement. Spokes stay behind the glass.
export function bicycle(f){
  const g=carving(f,{y:1.193,z:.447,colour:'#2e2b25',range:105})
  const wire=g.child(0,0,.004,1,0,5.2)
  for(const x of [-.597,.597]){
    const rim=Array.from({length:24},(_,i)=>[x+.364*Math.cos(i*pi/12),.364*Math.sin(i*pi/12),0])
    g.tube(rim,.025,{loop:true})
    for(let i=0;i<12;i+=2)wire.tube([rim[i],rim[i+12]],.009,{steps:3})
  }
  const saddle=[-.241,.558,0],crank=[-.076,-.035,0],fork=[.434,.557,0],axle=[-.597,0,0]
  for(const path of [[axle,saddle,crank,axle],[saddle,fork,[.597,0,0]],[crank,[.472,.438,0]],[[.433,.565,0],[.407,.684,0],[.54,.699,0]]])
    g.tube(path,.021)
  g.tube([[-.338,.591,0],[-.154,.591,0]],.041)
  wire.tube(Array.from({length:16},(_,i)=>[crank[0]+.113*Math.cos(i*pi/8),crank[1]+.113*Math.sin(i*pi/8),.033]),.011,{loop:true})
}

function spencer(premises){
  const {front:f}=premises({
    id:'high-street/90',period:1911,source:'Oxford History 090_in_2018. Spencer, Son & Co cycle agents, lodgings above. Display layout inferred.',
    from:[678.91,249.61],to:[667.5,251.23],depth:18.426,eaves:12.47,
    wall:render,roof:{...slateRoof,rise:1.806,stacks:sides,chimney:brick},bays:2,
    storeys:[{kind:'bay',width:2.993,frontWidth:1.209,projection:.432,lights:1,columns:3,
      returnColumns:2,rows:4,surround:render,base:3.677,top:13.22,courses:[6.52,12.447],
      tiers:[{height:2.372},{height:2.166},{height:1.472}]}],
    shop:{width:6.851,name:'SPENCER,  SON  &  CO.',tint:iron,style:'oak',lights:1,shelves:0}
  })
  repeatRelief(f,[{x:-1.977},{x:1.977}],bicycle)
  for(const k of sides){
    const x=k*4.586
    f.door({id:k<0?'lodging-east':'lodging-west',x,width:1.153,height:2.419,sill:.127,kind:'panelled',paint:oak,fanlight:'square',fanHeight:.448})
    for(const j of sides)f.box(x+j*.84,1.496,.179,.28,3.242,.441,iron)
  }
  for(const y of [3.51,6.415,12.353])entablature(f,{y,width:f.w,height:.163,depth:.059,colour:y<4?iron:pale})
}

export function magpieShops(premises){
  cornerHouse(premises)
  oldBank(premises)
  unionBank(premises)
  spencer(premises)
}
