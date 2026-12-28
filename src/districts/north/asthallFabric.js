import {face,run,pi,sides,pitch,groundLevel,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {flashBreast} from '../../architecture/roofs/chimney.js'
import {gaugedHead} from '../../architecture/masonry/gaugedHead.js'
import {vent} from '../../architecture/barn.js'
import {panels} from '../../core/facade.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'

export const stone=material('rubble','#bdaf94'),dress=material('ashlar','#d4c29f')
export const slab='#797267',timber='#69513a',cream='#e0d8bc',green='#445548'
export const village='OS 25-inch SP2811, plots 57–68, 128–132'
const inferred='Openings, wall heights, heating and unrecorded returns estimated'

export function range(id,line,depth,eaves,rise,options={}){
  const {cover=slab,wall=stone,source=village,frame=run(...line),roof}=options
  return streetRange({id,depth,eaves,period:1908,wall,roof:{rise,cover},source,
    inferred:options.inferred??inferred,gableEnds:options.ends??sides,gableBase:-2.2},frame,roof)
}

// Local floor pad. Preserve the long fall across the street and turn
// the grade out beyond the masonry rather than stepping a room in two.
export function pad(f,depth,level,margin=1){
  const [a,b]=f.survey(0,-depth/2),r=Math.hypot(f.w,depth)/2+5+margin
  const c=Math.cos(f.yaw),s=Math.sin(f.yaw)
  gradeTerrain(a-r,b-r,a+r,b+r,(X,Z,h)=>{
    const [A,B]=grid(X,Z),x=c*(A-a)-s*(B-b),z=s*(A-a)+c*(B-b)
    const d=Math.max(Math.abs(x)-f.w/2,Math.abs(z)-depth/2)
    const u=Math.min(1,Math.max(0,(d-margin)/3.8))
    return level+(h-level)*u*u*(3-2*u)
  })
}

// The classroom, public room and mill floor have a lining following
// every cut, a continuous floor, and collision only in the actual piers.
// Opening positions belong to the exterior of each plane.
export function room(id,f,depth,eaves,rise,source,estimate,{roof,cover=slab,ceiling,wall=stone}={}){
  const width=f.w,base=-2.2
  const model=building(f,{id,width,depth,eaves,base,wall,period:1908,source,
    inferred:estimate,roof:{rise,cover}})
  f.footprint(0,-depth/2,width,depth)
  function plane(name,g,w,end){
    if(end)gableFace(g,{width:w,base,eaves,rise,wall})
    const p=model.elevation(name,g,{width:w,skin:!end,top:end?eaves+rise:eaves})
    const cut=p.cut,holes=[],gaps=[]
    p.cut=(x,y,W,H)=>{
      const bottom=y-H/2,head=y+H/2,left=x-W/2,right=x+W/2
      if(bottom<eaves)holes.push({left,right,bottom,head:Math.min(head,eaves)})
      if(bottom<.25&&head>1.85)gaps.push([left,right])
      return cut(x,y,W,H)
    }
    p.beforeBatch(()=>{
      panels(w,0,eaves,holes,(x,y,W,H)=>p.box(x,y,-.255,W,H,.19,'#d5cbb6'))
      let edge=-w/2
      for(const [a,b] of gaps.sort(([a],[b])=>a-b).concat([[w/2,w/2]])){
        if(a>edge)p.obstacle((edge+a)/2,-.17,a-edge,.34)
        edge=b
      }
    })
    return p
  }
  const front=plane('front',f,width),rear=plane('rear',face(f,0,-depth,pi),width)
  const ends={}
  for(const k of sides)ends[k]=plane(k<0?'left-gable':'right-gable',face(f,k*width/2,-depth/2,k*pi/2),depth,true)
  f.box(0,-1.08,-depth/2,width-.34,2.24,depth-.34,'#826748')
  if(ceiling)f.box(0,ceiling,-depth/2,width-.57,.19,depth-.57,'#b5a383')
  if(roof)roof(f)
  else pitch(f,0,eaves,-depth/2,width,depth,rise,cover,wall,[])
  return {front,rear,ends,model}
}

// Shallow relieving arch behind the flat timber, after Packer
// POX0179861. Number of stones and spring are inferred.
const shortArch=gaugedHead('asthall-arch',9,t=>[[.422*t,-.5+.33*(1-t*t)],[.5*t,.5-.41*t*t]])(dress)
function head(f,x,y,width,arched){
  f.box(x,y+.081,.008,width+.32,.16,.155,material('wood',timber))
  if(arched)f.box(x,y+.197,-.016,width+.47,.263,.174,shortArch)
}
export function light(f,id,x,y,width,height,lights=2,rows=3,kind='casement',arched=false){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:material('paint',cream)})
  head(f,x,y+height/2,width,arched)
}

// Deep timber frame with a continuous transom and recessed clear panes.
// The school has top-hung ventilators instead of equal rows of squares.
export function glazed(f,id,x,y,width,height,lights,transom,paint=cream){
  f.opening({id,x,y,width,height,kind:'fixed',lights,rows:2},()=>{
    clearPane(f,x,y,width,height)
    const w=(width-.084)/lights
    for(let i=0;i<=lights;i++)f.box(x+(i-lights/2)*w,y,-.134,.084,height,.177,paint)
    for(const v of [y-(height-.08)/2,transom,y+(height-.08)/2])
      f.box(x,v,-.135,width,.083,.174,paint)
    for(const k of sides)f.box(x+k*(width/2-.031),y,-.247,.062,height,.21,paint)
    f.box(x,y-height/2-.063,-.086,width+.18,.125,.55,dress)
    f.box(x,y-height/2-.013,.142,width+.23,.058,.148,dress,0,0,.14)
  })
}
export function entry(f,id,x,width=1.04,height=2.08,open=false,paint=green,arched=false){
  const sill=open?.04:gradedSill(f,x,width,.105)
  f.door({id,x,width,height,kind:'boarded',sill,paint,trim:timber,paired:width>1.5,walkThrough:open})
  const h=Math.max(.19,sill-groundLevel(f,x,.31)+.32)
  f.box(x,sill-h/2,.035,width+.18,h,.81,dress)
  head(f,x,sill+height,width,arched)
}
export function chimney(f,x,y,z,n=2,body=stone){
  const w=.36*n+.23
  f.box(x,y-.36,z,w,3.13,.715,body)
  flashBreast(f,x,y,z,w)
  for(const v of [.93,1.22])f.box(x,y+v,z,w+.135,.123,.85,dress)
  for(let i=0;i<n;i++){
    const u=x+.36*(i-(n-1)/2)
    f.cyl(u,y+1.51,z,.127,.144,.514,'#92664e',9)
    f.cyl(u,y+1.75,z,.152,.152,.091,'#9c795f',9)
    f.cyl(u,y+1.799,z,.101,.101,.011,'#352f2a',9)
  }
  f.flue(x,y+1.8,z)
}

export function store(id,line,d,h,r,source=village,cover=slab,cart=false){
  const {front,rear,ends}=range(id,line,d,h,r,{source,cover})
  const w=front.w,x=w>6?-w*.21:0
  entry(front,'doors',x,Math.min(w*.61,cart?2.69:1.24),Math.min(h-.32,cart?2.68:2.07),false,timber)
  if(w>6)light(front,'yard',w*.249,h-.91,1.16,.91,2,2,'fixed')
  if(h>3.4)light(ends[1],'loft',0,h+.31,1.1,1.03,2,2,'fixed')
  if(w>8)for(const k of sides)vent(rear,k*w*.3,h-.81,'vent'+k)
  return front
}
