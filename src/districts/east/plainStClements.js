import {plainCase,rail} from './plainCases.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {gradedSill,stack,brickHead,sides} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {rain} from './stClementsHouses.js'

// The commercial rows take the Plain before the widening of Black
// Horse Yard. Preserve the trade, handedness and each change in skew.
// HE 1047127: three plastered storeys at 89–94, one sash in the
// narrow houses and two in each of 93–94. No.92 altered in 1971.
const source='OS 25-inch East. Kelly 1895 pp.208,222–3, 1891/93 Cowley numbering. HE 1047127. St Clement’s Street View Aug 2026 at 1447.31,496.64 and 1437.75,499.06. Cowley Road July 2026 at 1310.19,551.13 and 1326.58,563.05. Nash fig.3, Oxoniensia 1998.'
const inferred='Roof heights, earlier shop cases, contents, paint, lettering and back openings. Unnamed shops are indicative.'
const dress=material('ashlar','#d1bd99')
const joinery={kind:'sash',lights:3,rows:4}

// 3 & 5 Cowley, the four closely fitted dormers behind the long
// pale fascia. Paired boards meet against a vertical centre joint.
// Frame dimensions and the persistence of this roof in 1900 inferred.
function cowleyAttics(f,eaves,fall){
  const paint=material('paint','#e1dbc6'),lead=material('lead','#5d5f62')
  const base=eaves+.463*fall,head=base+1.303
  for(let i=0;i<4;i++){
    const x=f.w*((i+.5)/4-.5)
    const g=crossGable(f,'bedroom-'+i,{x,width:1.542,base,eaves:head,rise:.837,
      z:-.463,depth:2.141/fall,wall:paint,cover:lead,coping:lead})
    g.opening({id:'light',kind:'casement',x:0,y:base+.678,width:1.207,height:1.173,lights:2,rows:4,trim:paint})
    for(const k of sides){
      g.box(k*.72,base+.637,-.61,.104,1.333,1.22,lead)
      for(let j=0;j<6;j++){
        const h=.069+j*.126
        g.beam(k*.654,h+head,.032,k*(.654-.83*(.764-h)),head+.764,.032,.011,paint)
      }
    }
    rail(g,0,head-.058,.033,1.502,paint,[[-.042,0],[.062,0],[.07,.008],[.07,.031],[.026,.062]])
  }
  f.box(0,eaves-.217,.035,f.w,.309,.153,paint)
  rail(f,0,eaves-.438,.093,f.w,paint,[[-.051,0],[.011,0],[.013,.008],[.025,.013],[.039,.049],[.082,.073]])
}

export function mixedFront(from,to,depth,eaves,rise,finish,bays,name,kind,paint,style,hand,options){
  const store=name!==undefined,tall=eaves>7.68,n=tall?2:1
  const wall=material(options.role,finish)
  const id='plain/lot-'+from.map(x=>Math.round(x*100)).join('-')
  const {front:f,rear,ends}=streetRange({id,from,to,depth,eaves,wall,period:1900,source,inferred,
    roof:{kind:'pitched',rise,cover:options.cover},frontDepth:store ? .68 : .16,
    gableEnds:store?[]:options.ends})
  const w=f.w,head=store?(options.case?.head??2.748)+(options.case?.board??.442)+.283:2.87,step=(eaves-head)/n
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5)+(options.offset??0)
    for(let j=0;j<n;j++){
      const y=head+step*(j+.468),height=Math.min(step*.645,j?1.385:1.74)
      const width=Math.min(1.267,w/bays*.592)
      const spec={...joinery,id:'sash-'+j+'-'+i,x,y,width,height}
      if(style==='stone')Object.assign(spec,{kind:'square',lights:2,bars:1})
      if(options.pair){
        spec.width=1.126
        spec.rows=4
        for(const k of [-1,1]){
          const u=x+k*w*.169
          f.opening({...spec,id:'stair-'+k+'-'+i,width:.355,x:u,lights:1,rows:2})
          brickHead(f,u,y+height/2,.355)
        }
      }
      f.opening(spec)
      if(options.role==='brick')brickHead(f,x,y+height/2,spec.width)
      if(w>4.8||!i)rear.opening({...joinery,id:'back-'+j+'-'+i,x:-x,y,width:1.03,
        height:height*.88,lights:2})
    }
  }
  if(options.school){
    for(const k of [-1,1])f.opening({...joinery,id:'classroom-'+k,x:k*w/3,y:1.668,width:1.689,height:2.124})
    f.door({id:'school',x:0,width:1.528,height:2.317,paired:true,sill:gradedSill(f,0,1.528),fanHeight:.483,fanlight:'square',paint})
    f.sign(name,0,3.148,.055,4.885,.392,paint,'#e4d0a2')
  }else if(options.pair){
    cowleyAttics(f,eaves,2*rise/depth)
    for(const k of [-1,1])plainCase(f,{id:'case-'+k,x:k*w/4,w:w/2,name:k>0?name:'',kind:k>0?kind:'papers',
      paint,hand:k,goods:options.goods,head:2.865,base:.613,plates:3,fan:true,detail:'fine',splay:.107})
  }else if(store){
    plainCase(f,{id:'shop',name,kind,hand,paint,goods:options.goods,blind:options.blind,...options.case})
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
  for(const end of Object.values(ends)){
    for(const y of [1.61,4.26])end.opening({...joinery,id:'return-'+y,x:0,y,width:1.11,height:1.4})
  }
  if(style==='band')f.box(0,head+.046,.057,w,.137,.226,dress)
  if(style!=='gable')rain(f,eaves,[hand*(w/2-.138)])
  rain(rear,eaves,[-w/2+.132])
  stack(f,w/2-.611,eaves+rise-.44,-depth*.496,w>7.18?3:2,material('brick','#96533c'))
  return f
}
