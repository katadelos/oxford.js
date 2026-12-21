import {west} from '../../survey/broadLine.js'
import {shopOverPassage} from './broadPassage.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {face,stack,pi,sides,brick,slate,iron} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {slateRoof} from '../../architecture/streetHouse.js'
import {roadster} from '../central/cornmarketHead.js'

// OS 25-inch party lines, EA DSM section E451333–355 N206417.
// Street View June 2022 vL1K5TjrIr0Fh5zDGUeGKA, looking south:
// the cross-braced oriel occupies the WEST part of Wilkinson's front.
// Oxford History, Broad Street south 9–13, occupancy tables and
// Kelly's 1896–7. Keep Coxeter before Armstead took over in 1907.
const white='#e8e2d2',joinery=material('paint',white),ivory=material('render','#ded7c6')
const roof={...slateRoof,chimney:brick}
function premises(number,from,to,depth,eaves,rise,wall,source){
  return {id:'broad-street/'+number,from,to,depth,eaves,wall,roof:{...roof,rise},period:1905,
    source:'Oxford History, Broad Street south '+number+'. '+source,
    inferred:'Floor levels and projections scaled from surviving walls. Rear lights, stack details, shop paint, lettering and stock inferred.'}
}

function cycles(from,to){
  const red=material('brick','#a76046')
  const site=premises('9-10',from,to,12,10.34,3.07,red,
    'Jackson’s Oxford Journal, 17 Oct 1863. Taunt advertisement and Howes photograph bracket the shop alterations. Street View June 2022 for braces, lights and gable.')
  const {front:f,rear}=streetRange(site)
  const x=1.07,left=-2.27,depth=.76
  f.door({id:'stairs',x:-2.93,width:1.03,height:2.37,sill:.09,kind:'panelled',paint:'#622d21',trim:white,fanlight:'square',fanHeight:.52})
  f.shop({x:.69,width:f.w-1.38,entry:0,number:10,name:'COXETER & SONS LTD.',trade:'cycles',tint:'#273a33'})
  roadster(f,-1.09)
  const tiers=[{y:5.18,height:2.22},{y:8.44,height:1.72}]
  f.bay({id:'oriel',x,width:4.04,frontWidth:1.83,projection:depth,lights:2,columns:2,rows:2,
    returnColumns:2,base:3.73,top:10.37,tiers,surround:red,trim:joinery})
  for(const [i,t] of tiers.entries()){
    f.opening({id:'east-'+i,...t,x:left,width:.96,kind:'sash',lights:2,rows:2,trim:joinery})
    for(const k of sides)rear.opening({id:'yard-'+i+'-'+k,...t,x:k*1.51,width:1.2,kind:'sash',lights:2})
  }
  // The white St Andrew's crosses turn with the two splays.
  function panel(p,u,w,b,t,n){
    for(const y of [b,t])p.box(u+w/2,y,.058,w,.105,.116,white)
    for(let i=0;i<n;i++)for(const k of sides)
      p.beam(u+w*(i+(1-k)/2)/n,b,.06,u+w*(i+(1+k)/2)/n,t,.06,.094,white)
  }
  const facets=[ [f,-3.54,2.59,3],[face(f,x,depth),-.915,1.83,2] ]
  for(const k of sides){
    const half=1.105,len=Math.hypot(half,depth)
    facets.push([face(f,x+k*1.4675,depth/2,k*Math.atan2(depth,half)),-len/2,len,1])
  }
  for(const [p,u,w,n] of facets){
    for(const a of [u,u+w])p.box(a,7.03,.062,.122,6.64,.128,white)
    panel(p,u,w,6.91,7.53,n)
    panel(p,u,w,9.4,10.31,n)
    p.box(u+w/2,6.63,.062,w,.431,.124,white)
    for(let j=0;j<3*n;j++)p.box(u+w*(j+.5)/(3*n),6.63,.132,.096,.096,.025,'#50483e',0,pi/4)
  }
  for(const k of sides){
    const a=left+k*.53,b=left+k*1.26
    f.box(a,7.02,.055,.11,6.57,.11,white)
    for(const [lo,hi] of [[3.83,6.34],[7.55,9.35]]){
      const mid=(lo+hi)/2
      for(const y of [lo,hi])f.beam(a,mid,.06,b,y,.06,.113,white)
      f.beam(a,mid,.06,b,mid,.06,.113,white)
    }
  }
  const g=crossGable(f,'attic',{x,width:4.32,eaves:10.34,rise:3.07,depth:6.76,wall:red,cover:slate,z:depth,coping:white})
  for(const k of sides){
    g.opening({id:'light-'+k,x:k*.417,y:11.07,width:.734,height:1.37,kind:'sash',lights:2,rows:2,trim:joinery})
    g.box(k*.86,11.02,.078,.113,1.42,.156,white)
    g.beam(0,12.37,.1,k*1.34,11.52,.1,.113,white)
    g.beam(k*.87,10.45,.1,k*1.64,11.03,.1,.113,white)
    g.beam(0,12.43,.092,k*.45,12.85,.092,.113,white)
  }
  g.box(0,11.94,.086,.139,3.22,.172,white)
  g.box(0,12.38,.09,1.57,.126,.17,white)
  g.cyl(0,13.61,.09,.025,.105,.48,iron,8)
  stack(f,-2.73,13.27,-5.78,3,brick)
}

// Two quite different four-storey houses. Thornton's lower floors sit
// between recessed strips, the attic above a dentilled bracket cornice.
// Court-Cole has broader two-over-two sashes and shallow iron guards.
function pairedLights(f,rear,x,width,levels){
  for(const [i,[y,height,rows]] of levels.entries())for(const k of sides){
    const light={id:'sash-'+i+'-'+k,kind:'sash',x:k*x,y,width,height,lights:2,rows,trim:joinery}
    f.opening(light)
    rear.opening({...light,height:height*.85})
  }
}

function thornton(from,to){
  const site=premises('11',from,to,11,12.56,1.82,ivory,
    'List entry 1047343. Oxford History thorntons.jpg for recessed strips and left entry, Street View for upper cornice and attic.')
  const {front:f,rear}=streetRange(site)
  f.shop({name:'J. THORNTON & SON',number:11,entry:-1,lights:2,trade:'books',tint:'#263330'})
  pairedLights(f,rear,.757,.868,[[5.2,2.19,4],[8.52,2.07,4],[11.43,1.35,3]])
  const {w,box}=f
  for(const k of sides){
    const a=k*(w/2-.49)
    for(const [lo,hi] of [[4.08,6.46],[7.16,9.79],[10.58,12.58]]){
      for(const j of sides)box(a+j*.192,(lo+hi)/2,.052,.213,hi-lo,.115,white)
      box(a,hi,.052,.58,.12,.115,white)
    }
    for(const y of [9.6,12.17])box(k*.757,y+.046,.082,1.03,.126,.196,'#c7b594')
    for(const j of sides){
      box(a+j*.193,9.949,.179,.14,.429,.38,'#c5b79f')
      box(a+j*.193,10.087,.253,.186,.154,.473,white)
    }
  }
  for(const y of [6.78,10.19,12.54])box(0,y,.06,w,.162,.319,white)
  for(let i=-9;i<=9;i++)box(i*.147,10.026,.188,.093,.18,.142,'#c6bca6')
  box(0,10.31,.156,w,.115,.583,white)
  box(0,10.41,.188,w,.085,.624,'#82796b')
  stack(f,w/2-.65,14.25,-5.51,3,brick)
}

function photographer(from,to){
  const ochre=material('render','#d49b69')
  const site=premises('12',from,to,10.74,12.14,1.76,ochre,
    'List entry 1047344. Oxford History 12_isola.jpg and Street View for sash guards and parapet. Ochre colour based on later finish.')
  const {front:f,rear}=streetRange(site)
  f.shop({name:'COURT-COLE',number:12,trade:'photographs',entry:-1,tint:'#453028'})
  pairedLights(f,rear,.89,1.11,[[5.17,2.17,2],[8.42,1.91,2],[11.1,1.48,2]])
  for(const y of [6.95,9.69,12.13])f.box(0,y,.037,f.w,.199,.12,ochre)
  f.box(0,12.42,0,f.w,.532,.39,ochre)
  f.box(0,12.71,0,f.w,.078,.453,'#756b62')
  for(const k of sides)for(const y of [4.046,7.426]){
    const a=k*.89
    f.box(a,y,.148,1.37,.068,.351,iron)
    f.box(a,y+.31,.292,1.383,.046,.048,iron)
    for(const j of sides){
      f.box(a+j*.665,y+.111,.29,.037,.731,.04,iron)
      f.box(a+j*.665,y+.31,.16,.041,.048,.29,iron)
    }
    for(let i=-4;i<=4;i++)f.box(a+i*.143,y+.154,.294,.029,.305,.029,iron)
  }
  stack(f,-f.w/2+.49,13.73,-5.37,2,brick)
}

// Castell's photograph (13_castells.jpg) shows two lights each floor,
// two dormers and a dark opening on the east under the fascia. Keep the
// 1.28 m route to Boxall’s Passage clear, including behind the shop case.
function castell(from,to){
  const depth=8.41,eaves=9.28,rise=2.45,gap=1.28
  const site=premises('13',from,to,depth,eaves,rise,ivory,
    'List entry 1185319. Oxford History 13_castells.jpg, 1772 survey includes passage. Length of covered section inferred.')
  const {front:f,rear,model:b,shopFace,centre}=shopOverPassage(site,gap)
  pairedLights(f,rear,1.25,1.19,[[5.03,1.965,2],[7.94,1.69,2]])
  shopFace.shop({name:'CASTELL & SON',trade:'robes',entry:1,arched:true,lights:3,tint:'#192639'})
  f.box(centre,3.33,.31,gap,.66,.73,'#192639')
  f.sign('13',centre,3.32,.69,.76,.411,'#192639','#dfbd75')
  f.box(0,6.52,.036,f.w,.182,.138,ivory)
  f.box(0,9.48,0,f.w,.693,.352,ivory)
  f.box(0,9.86,0,f.w,.082,.414,'#736e64')
  for(const k of sides){
    const x=k*1.23
    f.box(x,10.06,-2.3,1.29,1.19,1.76,ivory)
    f.box(x,10.72,-2.23,1.426,.125,2.13,slate)
    const dormer=b.elevation('dormer-'+k,face(f,x,-1.26),{width:1.29,base:9.47,top:10.67,skin:true})
    dormer.opening({id:'light',kind:'casement',x:0,y:10.11,width:1.064,height:.88,lights:2,rows:2})
  }
}

export function broadCoxeter(){
  cycles(west[11],west[9])
  thornton(west[12],west[11])
  photographer(west[13],west[12])
  castell(west[14],west[13])
}
