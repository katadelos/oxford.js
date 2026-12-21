import {giles,broadCorner,walkersDepth,walkersEnd} from '../../survey/turlCorner.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {hippedRange,hip} from '../../architecture/hipped.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {face,pi,stack,brick,slate,sides,iron,gilt} from '../../architecture/range.js'
import {sash} from '../../architecture/streetHouse.js'

// Oxford History, Broad Street, Old views, eastward c.1905 (west.jpg).
// The extra floor at 23, since removed, already stands above the adjoining
// parapet. POX0600053 (1949) shows the same break and the two oval lights.
// Street View v6rmV_8tXseB8rpc1tjTdw (June 2022) and nCC9akPQKtmSW-iXomj3dQ
// (April 2026) for the surviving sash divisions and the Turl return.
const plaster=material('render','#e4d7bd'),paint='#f0ead8',drip='#948674'
const floors=[{y:5.12,height:2.08},{y:8.17,height:1.79},{y:10.83,height:1.25,rows:2}]
const walker={name:'W. H. WALKER LTD.',trade:'tailor',tint:'#1c333a',font:'roman'}
function house(id,from,to,eaves,depth){
  const spec={id:'broad-street/'+id,period:1905,from,to,eaves,depth,wall:plaster,
    source:'Oxford History 23–25 Broad Street, directory table and eastward view c.1905. HE 1185366. POX0071382 (1931), POX0600053 (1949).',
    inferred:'Scaled heights and party lines, rear roofs, stock, lettering and paint. Corner case and hanging sign inferred from surviving frontage. No. 24 trade division uncertain.',
    roof:{kind:'hipped',rise:id===23?0:1.62,cover:slate}}
  if(id===23)return hippedRange(spec)
  return mitredRange({...spec,leftBoundary:walkersEnd,leftReturn:true,next:giles})
}

function bow(f,x,upper){
  const tiers=upper?[...floors,{y:13.58,height:1.61}]:floors
  const bay=f.bay({id:'sashes',x,width:3.16,frontWidth:1.31,projection:.59,base:3.69,
    top:upper?14.92:12.64,tiers,lights:1,columns:3,returnColumns:2,rows:4,
    courses:[6.52,6.7,11.96,upper?14.92:12.64],trim:paint,surround:plaster})
  for(const p of bay){
    p.box(0,6.61,.027,p.w,.136,.135,paint)
    p.box(0,11.824,.04,p.w,.072,.186,paint)
  }
}

function oval(f,x,y){
  f.ball(x,y,.016,.313,.473,.042,'#344044')
  const point=a=>[x+.313*Math.cos(a),y+.472*Math.sin(a),.063]
  f.ball(x,y,.073,.068,.084,.027,paint)
  for(let i=0;i<24;i++){
    const a=i*pi/12
    f.beam(...point(a),...point(a+pi/12),.065,paint)
    if(i%3===0)f.beam(x,y,.069,...point(a),.024,paint)
  }
}

function lights(f,x,id){
  const front=id==='walker'
  for(const [j,t] of floors.entries()){
    f.opening({...sash,...t,id:id+'-'+j,x,width:j===2&&front?1.92:1.09,
      lights:j===2&&front?5:3,rows:j===2?2:4,kind:j===2?'fixed':'sash'})
    if(j===2&&front){
      for(const k of sides)f.box(x,10.83+k*.696,.041,2.13,.09,.178,paint)
    }
    if(!j){
      f.box(x,6.26,.06,1.37,.12,.21,paint)
      f.box(x,6.34,.095,1.46,.055,.27,drip)
    }
  }
}

// April 2026 view looking up from Turl Street. Both cases meet on
// a short diagonal plate. Each course follows its own projection so
// the cap meets both ends even where it overhangs the pilasters.
function cornerCase(g,left){
  const turn=(left.yaw-g.yaw)/2
  const f=face(g,-g.w/2,0,turn),c=Math.cos(turn),span=-2*Math.sin(turn)
  const {tint}=walker
  function rail(y,h,z,d,colour=tint){
    f.box(0,y,z*c-d/2,span*z+.035,h,d,colour)
  }
  rail(.16,.53,.71,.42)
  rail(.504,.175,.645,.315)
  rail(.59,.096,.72,.229)
  rail(1.761,2.25,.106,.117,'#282320')
  const plate=face(f,0,.609*(c-1))
  plateGlass(plate,0,span*.609+.063,walker,false,false)
  goods(plate,0,.64,0,0,walker)
  goods(plate,0,1.16,0,1,walker)
  rail(1.126,.05,.584,.287)
  rail(2.56,.08,.673,.15)
  rail(2.735,.274,.573,.227)
  rail(2.926,.139,.77,.324)
  rail(3.25,.535,.744,.307)
  rail(3.57,.135,.807,.361)
  rail(3.666,.074,.915,.456)
  rail(3.714,.025,.932,.464,'#56554c')
  f.obstacle(0,.264,.74,.523)
  for(const k of sides){
    const x=k*.383
    f.box(x,1.76,.5,.076,2.286,.156,tint)
    f.box(x,2.83,.538,.124,.155,.186,tint)
    f.box(x,3.237,.584,.063,.571,.079,tint)
  }
  // The blade hangs above the fascia, visible up either street.
  f.beam(0,4.96,0,0,4.96,1.12,.061,iron)
  f.beam(0,4.58,0,0,4.96,.513,.048,iron)
  f.box(0,4.441,.724,.087,.813,.697,tint)
  for(const k of sides){
    f.box(0,4.87,.724+k*.261,.031,.211,.034,iron)
    const board=face(f,0,.724,k*pi/2)
    board.sign('WALKER',0,4.51,.047,.655,.136,tint,gilt)
    board.sign('TAILOR',0,4.33,.047,.546,.113,tint,gilt)
    for(const side of sides)board.box(0,4.44+side*.363,.046,.625,.014,.015,gilt)
  }
}

export function broadTurl(){
  const west=giles,east=broadCorner
  // Split the OS line in thirds using the proportions of the 1772 survey.
  const party=west.map((v,i)=>v+(east[i]-v)*.33)
  const high=house(23,party,west,14.92,10.1),f=high.front
  hip(face(f,0,-5.05,pi/2),10.1,f.w,14.99,1.41,slate)
  stack(f,-1.23,15.34,-6.62,2,brick)
  bow(f,0,true)
  // POX0071382 shows Wood's case with Giles' name still on the board,
  // the doorway at the east jamb and one central mullion in the plate.
  const book='#462823'
  f.shop({name:'HUBERT GILES',trade:'books',tint:book,entry:-1,number:'23',lights:2,return:'square'})
  f.sign('NEW & SECOND HAND BOOKS',.59,2.726,.654,2.016,.197,book,gilt)

  const {front:g,ends:{[-1]:left},rear:lowRear}=house('24-25',east,party,11.96,walkersDepth)
  for(const p of [g,left]){
    p.box(0,12.28,0,p.w,.7,.25,plaster)
    p.box(0,12.64,0,p.w,.084,.34,drip)
    p.box(0,11.94,.061,p.w,.136,.31,paint)
  }
  const q=g.w/4
  bow(g,q,false)
  for(const k of sides)g.box(q+k*(q-.193),6.62,.036,.386,.144,.15,paint)
  lights(g,-q-.16,'walker')
  for(const y of [4.31,6.68])oval(g,-.43,y)
  g.cyl(.007,7.85,.154,.061,.061,8.33,drip,9)
  g.cyl(.007,11.664,.157,.077,.177,.281,drip,8)
  for(const y of [4.13,7.16,10.11])g.cyl(.007,y,.153,.089,.089,.069,paint,9)
  stack(g,-1.97,13.01,-5.72,3,brick)
  g.shop({...walker,id:'walker',x:-q,width:2*q,entry:1,number:'25'})
  g.shop({id:'books',name:'BOOKSELLER',trade:'books',tint:'#383128',x:q,width:2*q,entry:-1})
  lights(left,1.572,'corner')
  lights(left,-2.84,'south')
  left.shop({...walker,name:'W. H. WALKER LTD.    TAILORS & ROBE MAKERS',entry:0,return:'square',lights:2})
  cornerCase(g,left)
  for(const rear of [high.rear,lowRear])for(const [i,t] of floors.entries())
    for(const x of rear===lowRear?[-q,q]:[0])rear.opening({...sash,...t,id:'rear-'+i+'-'+x,x,width:1.09})
}
