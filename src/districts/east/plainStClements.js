import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,stack,brickHead} from '../../architecture/range.js'
import {rain} from './stClementsHouses.js'

// The commercial rows take the Plain before the widening of Black
// Horse Yard. Preserve the trade, handedness and each change in skew.
// HE 1047127: three plastered storeys at 89–94, one sash in the
// narrow houses and two in each of 93–94. No.92 altered in 1971.
const source='OS 25-inch East. Kelly 1895 pp.208,222–3, 1891/93 Cowley numbering. HE 1047127. St Clement’s Street View Aug 2026 at 1447.31,496.64.'
const inferred='Roof heights, earlier shop cases, contents, paint, lettering and back openings. Unnamed shops are indicative.'
const dress=material('ashlar','#d1bd99')
const joinery={kind:'sash',lights:3,rows:4}

export function mixedFront(from,to,depth,eaves,rise,finish,bays,name,kind,paint,style,hand,options){
  const store=name!==undefined,tall=eaves>7.68,n=tall?2:1
  const wall=material(options.role,finish)
  const id='plain/lot-'+from.map(x=>Math.round(x*100)).join('-')
  const {model,front:f,rear,ends}=streetRange({id,from,to,depth,eaves,wall,period:1899,source,inferred,
    roof:{kind:'pitched',rise,cover:options.cover},frontDepth:store ? .389 : .16,
    gableEnds:!store&&options.ends?.length?options.ends:undefined})
  const w=f.w,head=store?3.774:2.87,step=(eaves-head)/n
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5)
    for(let j=0;j<n;j++){
      const y=head+step*(j+.468),height=Math.min(step*.645,j?1.385:1.74)
      const width=Math.min(1.267,w/bays*.592)
      const spec={...joinery,id:'sash-'+j+'-'+i,x,y,width,height}
      if(style==='stone')Object.assign(spec,{kind:'square',lights:2,bars:1})
      f.opening(spec)
      if(options.role==='brick')brickHead(f,x,y+height/2,width)
      if(w>4.8||!i)rear.opening({...joinery,id:'back-'+j+'-'+i,x:-x,y,width:1.03,
        height:height*.88,lights:2})
    }
  }
  if(store){
    // The plate turns back into a recess in the wall. The forward
    // edge stays inside the projection of the old timber sill.
    f.aperture({width:w,top:3.717})
    const shop=model.elevation('case',face(f,0,-.335),{width:w,top:3.724,base:-.32})
    const trade=kind==='papers'?'paper':kind==='herbs'?'drugs':kind
    shop.shop({name,entry:hand,tint:paint,trade,return:w<4.1?'square':'splay',
      awning:options.blind?'striped':false,awningTint:'#bba175',...(kind==='fruit'?{shelves:0}:{})})
    if(kind==='fruit')options.goods(retain(face(shop,0,.112),'produce'),-hand*.653,w-2.187,kind)
  }else{
    const x=hand*(w/2-.953),sill=gradedSill(f,x,1.015,.093)
    f.door({id:'house',x,width:1.015,height:2.07,sill,z:-.092,fanHeight:.39,fanlight:'square',paint})
    const width=Math.min(1.645,w-2.186)
    f.opening({...joinery,id:'parlour',x:-hand*.689,y:1.527,width,height:1.574})
    if(options.role==='brick'){
      brickHead(f,x,sill+2.46,1.015)
      brickHead(f,-hand*.689,2.314,width)
    }
    if(options.role==='render')f.box(0,2.794,.031,w,.147,.172,paint)
  }
  const back=hand*(w/2-.916)
  rear.door({id:'service',x:back,width:.896,height:2.021,sill:gradedSill(rear,back,.896),
    kind:'boarded',paint:'#493727'})
  rear.opening({...joinery,id:'scullery',x:-hand*.713,y:1.471,width:1.032,height:1.302,lights:2})
  for(const k of options.ends??[]){
    if(!ends)continue
    const end=ends[k]
    for(const y of [1.61,4.26])end.opening({...joinery,id:'return-'+y,x:0,y,width:1.11,height:1.4})
  }
  if(style==='band')f.box(0,head+.046,.057,w,.137,.226,dress)
  if(style!=='gable')rain(f,eaves,[hand*(w/2-.138)])
  rain(rear,eaves,[-w/2+.132])
  stack(f,w/2-.611,eaves+rise-.44,-depth*.496,w>7.18?3:2,material('brick','#96533c'))
  return f
}
