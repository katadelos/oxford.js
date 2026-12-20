import {blanketBale} from '../../architecture/industrial.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {weatherboard} from '../../architecture/station.js'
import {face,run,pi,pitch,slate,iron,sides,trim} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'
import {hippedRange} from '../../architecture/hipped.js'

const period='1912–13',inferred='Heights, paint, earlier joinery and loading gear inferred from later views.'
const brown='#563d32',cream='#e1d6b8',board=material('wood',cream)
const brick=material('brick','#914e38'),stone=material('rubble','#b9a789'),cap='#867969'
const source='OS 25-inch SP3508, M. Loader 18 May 1979 and 18 April 1980, Along the Fairford Branch (9 April 2013)'

// Malachi Bartlett's 1861 terminus. The yard face, double brick
// stacks and hip agree in POX0069764 and Tony Doyle's c.1960 view.
// Keep the fascia but omit the later coal merchant's lean-to and
// lettering of uncertain date. Loader shows the lower rear addition.
function goodsOffice(){
  const f=run(-15271,-2620.5,-15264.75,-2613.25),width=f.w,depth=5.4,eaves=3.51
  const {model,front,rear,left,right}=hippedRange({id:'witney-goods/office',period,
    source:source+', POX0069764, Tony Doyle c.1960',inferred,
    depth,eaves,wall:board,roof:{rise:1.45,cover:slate}},f)
  f.box(0,-.39,-depth/2,width+.09,1.01,depth+.09,brick)
  f.box(0,eaves-.23,-depth/2,width+.27,.12,depth+.26,brown)
  front.door({id:'office',height:2.18,width:1.09,fanlight:'square',fanHeight:.41,paint:brown,trim})
  for(const k of sides){
    front.opening({id:'sash-'+k,x:k*2.46,y:1.68,width:1.42,height:2.03,kind:'sash',lights:2,rows:4})
    const end=k<0?left:right
    weatherboard(end,{base:.12,top:3.24,spacing:.241})
    end.opening({id:'light',x:-k*1.46,y:1.66,width:1.09,height:1.34,kind:'casement',lights:2,rows:2})
    end.box(0,1.44,0,1.18,4.06,.7,brick)
    end.box(0,4.49,0,.89,3.14,.61,brick)
    for(const y of [3.48,4.63,5.88,6.06])end.box(0,y,0,1.01,.144,.76,brick)
  }
  weatherboard(front,{base:.12,top:3.24,spacing:.241})
  front.box(0,2.99,.095,5.79,.51,.17,brown)
  for(const k of sides)front.box(0,2.99+k*.237,.176,5.85,.047,.063,trim)
  weatherboard(rear,{base:2.89,top:3.24})
  const back=face(rear,0,1.79)
  back.box(0,.97,-.86,width-.42,3.94,1.72-facingDepth,board)
  back.block(0,-.86,width-.42,1.72)
  back.box(0,2.94,-.86,width-.23,.13,2.02,slate,0,0,.14)
  const parcels=model.elevation('parcels',back,{width:width-.42,top:2.82,base:-1,skin:true})
  parcels.door({id:'loading',x:2.61,width:1.4,height:1.61,sill:1.09,paired:true,kind:'boarded',paint:brown})
  weatherboard(parcels,{base:.12,top:2.82})
  rear.box(0,.25,2.18,width,1.68,1.03,stone)
  rear.block(0,2.18,width,1.03)
}

// SP3508 shows the narrow store south of the old platform. Loader's
// two views give its raised sill, high glazing and corrugated lining.
// Date of the surviving sheet cladding uncertain.
function platformStore(){
  const {front,rear,ends}=streetRange({id:'witney-goods/platform-store',period,source,inferred,
    from:[-15247.6,-2595.5],to:[-15240.18,-2586.37],depth:4.37,eaves:4.86,
    wall:material('iron','#b7ae95'),roof:{rise:1.33,cover:cap},gableEnds:[-1,1]})
  for(const f of [front,rear]){
    f.box(0,.16,.06,f.w,1.98,.24,stone)
    for(const k of sides){
      f.opening({id:'high-'+k,x:3.64*k,y:4.34,width:2.07,height:.61,lights:4,rows:1,kind:'fixed'})
      for(let i=0;i<19;i++)f.box(k*(1.58+i*.23),2.57,.023,.045,2.84,.058,'#978e7a')
    }
    f.door({id:'sliding',kind:'boarded',paired:true,width:2.63,height:2.77,sill:1.15,paint:'#847b6d'})
    f.box(0,4,.11,f.w,.11,.23,brown)
  }
  for(const k of sides){
    const g=ends[k]
    g.box(0,.16,.06,g.w,1.98,.24,stone)
    for(let i=-9;i<=9;i++)g.box(i*.22,3.03,.025,.052,3.77,.06,'#978e7a')
  }
}

// The stone core straddles a siding, with smaller extensions at
// the road corners on SP3508. Tony Doyle's distant gable has a
// circular vent. Sliding doors, boarding and dock construction inferred.
function transferShed(){
  const f=run(-15200,-2524,-15189,-2512.4),depth=11.35,eaves=5.55
  const g=face(f,-f.w/2,-depth/2,-pi/2)
  g.w=depth
  // OS SP3508 and Fairford Branch, Route, Witney Goods. Leave the
  // through siding under the ridge. Both road openings give onto one
  // raised handling floor. Sliders, tackle and travel are inferred.
  const model=building(g,{id:'witney-goods/shed',period,width:depth,
    source:'SP3508, Tony Doyle c.1960, Fairford Branch route account (Witney Goods)',inferred,
    depth:f.w,eaves,wall:stone,roof:{rise:2.67,cover:slate}})
  model.part('rail',{kind:'passage',x:depth/2-8,y:2.455,width:4.21,height:4.91})
  f.box(0,2.07,-10.7275,f.w,6.96,1.245,stone)
  f.block(0,-10.7275,f.w,1.245)
  f.box(0,.13,-2.9475,f.w,2.27,5.895,stone)
  f.block(0,-2.9475,f.w,5.895)
  f.box(0,4.945,-.19,f.w,1.21,.38,stone)
  f.box(0,2.8,-.19,5.02,3.08,.38,stone)
  for(const k of sides){
    const width=f.w/2-5.73
    f.box(k*(5.73+width/2),2.8,-.19,width,3.08,.38,stone)
    f.box(k*(f.w/2-.19),5.23,-8,.38,.64,4.21,stone)
    f.box(k*(f.w/2-.19),4.99,-8,.44,.16,4.54,brown)
    f.box(k*(f.w/2-.19),3.4,-3.14,.38,4.28,5.51,stone)
  }
  pitch(f,0,eaves,-depth/2,f.w+.27,depth+.31,2.67,slate,stone)
  const dock=model.elevation('road',f,{width:f.w})
  blanketBale(dock,-5.17,1.265,1.06,.05)
  blanketBale(dock,-3.84,1.265,1.06,-.1)
  blanketBale(dock,-4.72,2.14,1.04,-.06)
  for(const k of sides){
    const upper=model.elevation(k<0?'front':'rear',face(f,k*f.w/2,-depth/2,k*pi/2),{width:depth})
    upper.cyl(0,6.55,.33,.54,.54,.16,trim,18,0,pi/2)
    upper.cyl(0,6.55,.43,.42,.42,.08,iron,18,0,pi/2)
    for(let j=-2;j<=2;j++)upper.box(0,6.55+j*.142,.49,.76-.09*Math.abs(j),.052,.08,brown)
    upper.opening({id:'light',x:-k*3.47,y:3.43,width:1.33,height:1.69,lights:3,rows:3,kind:'fixed'})
    for(const j of sides)upper.box(k*2.325+j*2.21,2.46,.09,.19,4.93,.18,brown)
    const x=k*4.12
    dock.part('load-'+k,{kind:'passage',x,y:2.8,width:3.22,height:3.08})
    // Leaves parked against the jambs, outside the clear width.
    for(const side of sides){
      const u=x+side*2.43
      dock.box(u,2.8,.06,1.61,3.08,.11,brown)
      for(const y of [1.52,4.08])dock.box(u,y,.141,1.62,.088,.058,iron)
      dock.beam(u-.69,1.59,.132,u+.69,4.03,.132,.087,brown)
    }
    if(k>0){
      dock.box(x,4.26,1.46,.14,.22,3.96,iron)
      dock.beam(x,4.35,3.36,x,5.23,.14,.089,iron)
      dock.cyl(x,4.09,2.42,.135,.135,.093,iron,10,0,pi/2)
    }
    dock.box(x,4.56,.11,4.67,.22,.3,trim)
    dock.box(x,.21,.91,4.51,1.84,1.92,stone)
    dock.box(x,1.19,.91,4.71,.15,2.08,cap)
    dock.block(x,.91,4.51,1.92)
    for(const j of sides){
      dock.box(x+j*1.98,2.85,1.69,.165,3.35,.165,brown)
      dock.beam(x+j*1.98,3.68,1.69,x+j*1.98,4.67,.54,.136,brown)
    }
    dock.box(x,4.69,1.05,4.64,.16,2.46,slate,0,0,.155)
  }
}

// The small cross-gabled brick hut and its single chimney appear
// left in Loader's 1980 panorama. Deck and ironwork inferred at WM.
function weighbridge(){
  const {front,ends}=streetRange({id:'witney-goods/weigh',period,source,inferred,
    from:[-15229.9,-2514.5],to:[-15232.86,-2521.07],depth:3.79,eaves:2.89,
    wall:brick,roof:{rise:1.34,cover:slate},gableEnds:[-1,1]})
  front.door({id:'entry',x:-1.95,width:1.06,height:2.11,paint:brown})
  front.opening({id:'scale',x:1.14,y:1.76,width:2.33,height:1.26,kind:'fixed',lights:4,rows:2})
  for(const k of sides)ends[k].opening({id:'end',x:0,y:1.65,width:.99,height:1.44,kind:'segmental',lights:2,rows:3})
  front.box(-2.42,3.94,-1.81,.59,2.17,.56,brick)
  front.box(-2.42,5.01,-1.81,.73,.22,.71,brick)
  front.box(0,.05,4.37,6.84,.17,3.16,iron)
  for(let i=-6;i<=6;i++)front.box(i*.51,.146,4.37,.465,.04,2.94,'#69635c')
}

export function witneyGoods(){
  goodsOffice()
  platformStore()
  transferShed()
  weighbridge()
}
