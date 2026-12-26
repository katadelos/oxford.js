import {face,gradedSill,groundLevel,sides,stack,iron,oak,brick} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'

const buff='#cdbb9c',weather='#847762',timber='#5b4736',paint='#e3dbc9'
const stone=material('rubble','#bcad90'),dress=material('ashlar',buff)
const lightFrame=material('paint',paint)

// SP3510. Door heads step with the slope, upstairs sills stay level.
// Take a second riser down to the low jamb on the steeper plots.
export function entrance(f,id,x,width,paint,options={}){
  const sill=gradedSill(f,x,width+.17,.096,.19)
  const low=Math.min(...sides.map(k=>groundLevel(f,x+k*width/2,.24)))
  f.door({id,x,width,sill,paint,height:2.13,...options})
  f.box(x,sill-.16,.117,width+.23,.29,.32,dress)
  if(sill-low>.215)f.box(x,sill-.305,.286,width+.27,.262,.33,dress)
  return sill
}

// The cheek runs back to the parent roof, the two rakes die into it
// further uphill. Set out the roof cut from these same intersections.
export function cottageRange(site,bays=[]){
  if(!bays.length)return streetRange(site)
  const host=streetRange({...site,gableEnds:[]},undefined,()=>{})
  atticRoof(host.front,site,bays)
  if(site.hip){
    const {front:s}=host
    const end=face(s,s.w/2+.16,-site.depth/2,Math.PI/2)
    host.ends[1]=host.model.elevation('right',end,{width:site.depth,base:-1.42,skin:true})
    end.obstacle(0,-.08,site.depth,.16)
  }
  return host
}

export function atticRoof(s,site,bays){
  const {depth,eaves,roof:{rise,cover:colour}}=site
  const width=s.w
  for(const k of site.hip?[-1]:sides)
    s.gable(k*(width/2-.096),eaves,-depth/2,.2,rise,depth,site.wall)
  const slope=rise*2/depth
  const openings=bays.map(({x,w=1.56,setback=.45,lift=1.24,head=.63,loading=false,hipped=false})=>{
    const y=eaves+slope*setback,top=y+lift,run=lift/slope,end=(lift+head)/slope
    const g=face(s,x,-setback)
    const draw=mouldings(g,780),lime=new Color('#d6ccb7'),a=w/2
    const ridge=hipped?-a+.13:.17
    for(const u of [-a,a]){
      draw(lime,[u,y-.065,0],[u,top,0],[u,top,-run-.08])
      if(!hipped)g.beam(u*1.08,top-.032,.126,0,top+head,.126,.116,timber)
    }
    const faces=[-a,a].map(u=>[[u,top,.17],[u,top,-run],[0,top+head,-end],[0,top+head,ridge]])
    if(hipped)faces.push([[-a,top,.17],[a,top,.17],[0,top+head,ridge]])
    roofPlanes(g,{colour,thickness:.077,faces})
    const wall=material('render','#d6ccb7')
    gableFace(g,{width:w,base:y-.069,eaves:top,rise:hipped?.01:head,wall})
    const openingW=w-.26,height=lift-(loading?.59:.23)
    const pane=s.elevation('dormer-'+x,g,{width:w,base:y-.069,top:top+head,wall})
    pane.opening({id:'attic',x:0,y:top-height/2-.095,width:openingW,height,lights:2,rows:2,
      kind:hipped?'sash':'casement',trim:loading?material('wood',timber):lightFrame,
      sill:loading?material('wood',timber):dress})
    if(loading){
      g.box(0,y+.218,.024,w,.56,.089,timber)
      for(const k of sides)g.box(k*(a-.061),y+lift/2,.02,.122,lift,.1,timber)
      g.box(0,top-.04,.036,w,.103,.126,timber)
    }
    return {plan:[[-a,0],[a,0],[a,-run],[0,-end],[-a,-run]].map(([u,v])=>[u+x,v-setback]),
      upstand:.065}
  })
  roofPlanes(s,{colour,wings:[{z:-depth/2,y:eaves-.084*slope,width:width+.13,
    depth:depth+.168,rise:rise+.084*slope,hip:[0,site.hip??0]}],thickness:.1,openings})
}

// SP3510–3610, stores at the end of long plots, and narrow returns
// facing the working court. Do not presume a light on a party wall.
export function yardRoom(id,from,to,depth,eaves,rise,order,{source,wall=stone,cover=weather,
    ends=[],work=false,loft,chimney}={}){
  const {front,rear,ends:gables}=streetRange({
    id:'witney/'+id,period:1905,source,inferred:'Yard door positions, loft use and glazing',
    from,to,depth,eaves,wall,roof:{rise,cover},gableEnds:ends
  })
  const pitch=front.w/order.length
  function light(f,key,x,y,width,height){
    f.opening({id:key,x,y,width,height,kind:work?'segmental':'fixed',lights:work?4:2,
      rows:work?4:2,trim:work?material('iron',iron):lightFrame,sill:dress,bars:0,rise:work?.166:0})
    if(!work)f.box(x,y+height/2+.077,.049,width+.31,.154,.162,timber)
  }
  for(const [i,bay] of [...order].entries()){
    const x=(i+.5)*pitch-front.w/2
    if(bay==='c'||bay==='d'){
      const cart=bay==='c',w=cart?Math.min(2.61,pitch-.47):1.03
      const sill=entrance(front,'door-'+i,x,w,oak,{paired:cart,kind:'boarded',height:cart?2.27:2.04})
      front.box(x,sill+(cart?2.38:2.15),.051,w+.4,.192,.177,timber)
    }else if(bay==='w'){
      const h=eaves>4.8?1.38:.92
      light(front,'lower-'+i,x,groundLevel(front,x)+1.47,Math.min(work?1.72:1.31,pitch-.54),h)
    }
    if(i===loft){
      const sill=eaves-2.03
      front.door({id:'loft',x,width:1.45,height:1.78,sill,paired:true,kind:'boarded',paint:timber})
      for(const k of sides)front.box(x,sill+.89+k*.648,.066,1.53,.065,.076,iron)
      front.box(x,eaves+.03,.81,.198,.2,1.91,timber)
      front.beam(x,eaves-.46,.16,x,eaves-.067,1.28,.104,iron)
    }else if(eaves>4.06&&bay!=='-')light(front,'loft-'+i,x,eaves-.964,work?1.56:1.08,work?1.27:.931)
    if(work&&bay==='w')light(rear,'back-'+i,-x,groundLevel(rear,-x)+1.66,1.64,1.42)
  }
  for(const f of Object.values(gables)){
    if(eaves>4.2)light(f,'loft',0,eaves-.89,1.07,.93)
    else light(f,'vent',0,eaves+.341,.66,.51)
  }
  if(chimney)stack(front,chimney*(front.w/2-.62),eaves+rise-.36,-depth/2,2,brick)
  return front
}
