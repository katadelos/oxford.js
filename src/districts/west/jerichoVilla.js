import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {doorstep,dressHead} from '../../architecture/terraceDetails.js'
import {border,flaggedPath,spearFence} from '../../landscape/townGarden.js'
import {material} from '../../architecture/materials.js'
import {standard} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {gradedSill,iron,slate,sides,trim} from '../../architecture/range.js'
import {gutter,partyStack,yardWall,scullery} from './jerichoWharfYards.js'

const limestone=material('ashlar','#c6b897'),stone=material('ashlar','#d6c7a6')
const cover=material('slate',slate),stock=material('brick','#ad8d5e')
const sash={kind:'sash',lights:2,rows:2,sill:stone}
const paints=['#39493e','#403738','#41433a','#674035','#373e41','#444b43']

// No.7 Allam. Jericho Study p.41. Google Street View from Mount
// (May 2026, scaffolding) and Allam (June 2022, garden obscured).
// The stone gate pier and iron return are visible. Keep the earlier
// twin gable interpretation. Attic, bay sections and garden inferred.
export function allamVilla(p){
  const eaves=5.92,depth=7.31,wall=limestone,w=p.w
  const site={id:'jericho/allam/villa',period:1901,depth,eaves,storeys:2,wall,gableEnds:[1],
    source:'OS Jericho. Jericho Study p.41. Mount Street and Allam Street, May 2026.',
    inferred:'Bay and gable geometry, garden and service side.',
    roof:{type:'pitched',rise:2.43,cover}}
  const wings=sides.map(k=>joinedGable(site,{id:'gable-'+k,x:k*2.601,width:3.8,rise:2.21,
    wall,coping:stone,z:.074}))
  site.roof.crossings=wings.map(g=>g.wing)
  const {front,rear,right}=streetRange(site,p),g=p.ground
  const sill=gradedSill(front,0,1.44,.208)
  front.door({id:'entry',x:0,width:1.106,sill,height:2.223-sill,fanlight:'round',fanHeight:.592,
    paint:paints[0],z:-.089,trim})
  doorstep(front,0,sill,1.11,1,true)
  front.box(0,sill-.235,.455,1.576,.212,.335,stone)
  front.opening({...sash,id:'landing',x:0,y:4.312,width:.86,height:1.367})
  dressHead(front,0,4.996,.86,{n:3})
  for(const [i,k] of sides.entries()){
    const x=k*2.601,id=k<0?'south':'north'
    front.bay({id,x,width:2.706,frontWidth:1.496,projection:.896,
      lights:1,columns:2,rows:2,aperture:1.112,returnAperture:.611,
      base:-.718,top:2.773,tiers:[{y:1.612,height:1.693}],surround:stone,trim,courses:[.492,2.737],
      roof:{colour:slate,y:2.843,out:.093,ridge:[[0,3.173,0]]}})
    p.block(x,.429,1.911,.862,false)
    front.opening({...sash,id:id+'-upper',x,y:4.393,width:1.338,height:1.571})
    dressHead(front,x,5.179,1.338,{rise:.148,n:9,ring:.195})
    const attic=wings[i].build(front)
    attic.opening({...sash,id:'attic',x:0,y:eaves+.705,width:.728,height:.864})
    dressHead(attic,0,eaves+1.137,.728,{n:3,ring:.134})
    partyStack(p,k*3.833,eaves+2.43,-depth/2,false)
    for(const [name,y] of [['kitchen',1.51],['bedroom',4.364]])
      rear.opening({...sash,id:id+'-'+name,x:-x,y,width:1.138,height:1.492})
    const a=k*(w/2-.169),b=k*.789
    yardWall(g,a,3.93,b,3.93,.461,limestone)
    g.box(b,.481,3.93,.314,1.78,.344,limestone)
    g.box(b,1.431,3.93,.386,.131,.413,stone)
    spearFence(g,(a+b)/2,3.93,Math.abs(a-b),.863,.54,iron)
    border(p.scene,g,x,2.459,2.74,2.459,k<0?'box':'shrubs',k)
    yardWall(g,k*w/2,0,k*w/2,3.93,.842,limestone)
  }
  standard(p.scene,...g.survey(-3.63,2.85),4.87,'maple',{spread:.77})
  standard(p.scene,...g.survey(3.52,2.18),3.16,'holly')
  flaggedPath(p,0,.612,4.033,1.243,.13,.093)
  const returns=[-1.531,-.188,2.328]
  for(const [i,x] of returns.entries()){
    right.opening({...sash,id:'upper-'+i,x,y:4.43,width:.939,height:1.462})
    right.box(x,5.252,.042,1.122,.181,.152,stone)
  }
  right.opening({...sash,id:'room',x:-.867,y:1.662,width:1.035,height:1.578})
  rear.door({id:'service',x:0,width:.941,height:1.957,sill:gradedSill(rear,0,1.07),kind:'boarded'})
  for(const f of [front,rear])gutter(f,eaves,-w/2,w/2,[-w/2+.119,w/2-.119])
}

// North side of Great Clarendon. Google Street View looking NW,
// May 2026 (PHjpK5p3S5qlOHE_uqjSaA and neighbours). Count from the
// court entrance: one low bay, raised pair with squat top sashes,
// then the low red heads. Ivy traces the piers and the band between
// floors. The 1901 spread, colours and party lines are choices.
export function chapelHouses(range,s){
  const plots=[
    [112.73,118.86,5.686,stock,'bay'],
    [118.86,128.4,7.784,material('render','#d8cdb3'),'high'],
    [128.4,137.21,5.529,material('brick','#9d573c'),'vine'],
    [137.21,141.62,5.507,material('render','#dacfb7'),'end']
  ]
  const at=u=>[u,66.97-1.51*(u-112.73)/28.89]
  let plot=0
  for(const [l,r,eaves,wall,kind] of plots){
    const p=range(s,...at(l),...at(r)),depth=7.57,high=kind==='high',bay=kind==='bay'
    const n=high||kind==='vine'?2:1,w=p.w/n,rise=2.262
    const {model,front,rear}=streetRange({id:'jericho/clarendon/chapel'+(bay?'':'-'+kind),
      period:1901,depth,eaves,wall,storeys:high?3:2,roof:{type:'pitched',rise,cover},
      source:'Jericho Study p.39. OS Jericho 25-inch. Street View Great Clarendon, May 2026.',
      inferred:'Earlier joinery and finishes, garden and wing depths, extent of climbers.'},p)
    for(let i=0;i<n;i++,plot++){
      const x=(i-(n-1)/2)*w,hand=plot%2?-1:1,a=x+hand*(w/2-.946),u=x-hand*(bay?.779:.814)
      const id='plot-'+(plot+1),sill=gradedSill(front,a,1.19,.156)
      front.door({id:id+'-entry',x:a,width:.96,sill,height:2.126-sill,
        fanlight:'square',fanHeight:.311,paint:paints[plot],trim:high?'#3b3731':trim})
      doorstep(front,a,sill,.96,-hand,true)
      const dress=bay||kind==='vine'?{body:'#9e4f36',key:'#b2593d',n:13}:{n:3}
      dressHead(front,a,2.437,.96,dress)
      if(bay){
        front.bay({id:id+'-bay',x:u,width:2.64,frontWidth:1.274,projection:.826,lights:1,
          aperture:.913,returnAperture:.571,base:-.51,y:1.562,height:1.606,top:2.631,
          surround:stock,moulded:false,courses:[.553],
          roof:{colour:slate,y:2.717,out:.133,ridge:[[0,3.124,0]]}})
        front.obstacle(u,.403,2.07,.819)
        front.course({y:3.218,height:.077,depth:.039,material:material('brick','#994b39')})
      }
      for(const [name,c,y,h] of [
        ...bay?[]:[['room',u,1.567,1.53]],['upper',u,4.266,1.449],
        ...bay?[['landing',a-.379,4.266,1.449]]:high?[['garret',u,6.864,.914]]:[]]){
        front.opening({...sash,id:id+'-'+name,x:c,y,width:1.111,height:h,
          lights:bay?2:3,rows:h<1?2:4,trim:high?'#413a31':trim})
        dressHead(front,c,y+h/2,1.111,dress)
      }
      if(kind==='vine'){
        if(!i)ivy(front,[
          [-4.22,2.41,.062,.252,2.516],[-3.77,3.108,.083,.742,.468],
          [-3.26,4.911,.078,1.139,.408],[-2.185,5.269,.081,2.229,.204],
          [-1.824,2.71,.08,.406,2.597],[-1.518,4.129,.083,.418,1.217],
          [-1.44,2.952,.09,1.968,.438],[.045,4.788,.085,.674,.524],
          [1.326,4.172,.087,.549,1.459],[1.027,2.79,.071,2.079,.262],
          [1.896,1.847,.094,.292,1.379],[3.96,3.041,.093,.537,.41],
          [4.192,4.369,.087,.289,1.097]
        ])
      }
      rear.door({id:id+'-yard',x:-a,width:.89,height:1.971,kind:'boarded',sill:gradedSill(rear,-a,1.09)})
      rear.opening({...sash,id:id+'-back',x:-u,y:4.17,width:1.035,height:1.28})
      if(high)rear.opening({...sash,id:id+'-loft',x:-u,y:6.839,width:.926,height:.87})
      scullery(model,rear,id,-x+hand*(w/2-1.03),hand,2.06,bay?4.91:3.82,wall)
      const g=p.ground
      yardWall(g,x-w/2,-depth,x-w/2,-depth-17.88,1.56,stock)
      yardWall(g,x-w/2,-depth-17.88,x+w/2,-depth-17.88,1.61,stock)
      flaggedPath(p,a,-depth-7.14,-depth,.964,.043,.081)
      border(s,g,x-hand*.629,-depth-10.75,w-2.082,6.614,['fruit','box','canes','fruit','shrubs','box'][plot])
    }
    partyStack(p,n===2?0:-w/2+.347,eaves+rise,-depth/2,n===2)
    gutter(front,eaves,-p.w/2,p.w/2,[-p.w/2+.144])
    gutter(rear,eaves,-p.w/2,p.w/2,[p.w/2-.144])
  }
}
