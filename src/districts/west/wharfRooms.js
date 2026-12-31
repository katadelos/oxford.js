import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,brickHead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {loadingSill,loadingBoards,upperBoards} from '../../architecture/millFloor.js'
import {timber} from '../../architecture/craft/timber.js'
import {gutter} from '../../union/streetFabric.js'
import {wharfBays,yardRamps} from './canalWharfLevels.js'
import {apronFlags} from '../../water/canalPaving.js'

// Wharf buildings before the 1920s additions, OXWOCPBA figs 10,
// 22–26 and 28. Floors at the pound follow the high quay stones.
// No internal inventory. Partitions, joinery, lifting gear, fittings,
// goods and the disposition of the offices are interpretations.
const slate=material('slate','#58565a'),iron=material('iron','#3a3835')
const deal=material('wood','#916d4d'),oak=material('wood','#604431'),tar=material('wood','#4d3c30')
const ash=material('weatheredAshlar','#c1b399'),wash=material('render','#bba987')
const brass=material('brass','#b99759'),sash=material('paint','#b9ae92')

export function wharfRange(id,eaves,rise,wall,hip=false){
  const {a,b,A,B,w,d,level}=wharfBays[id]
  const frame=run(a,b,A,B),f=placed(frame,0,0,0,level-frame.datum)
  f.w=w
  const g=streetRange({id:'canal-wharf/'+id,period:1907,eaves,wall,depth:d,base:-2.51,
    source:'OA OXWOCPBA figs 10, 22–26, 28.',inferred:'Levels, internal divisions, stocking and ironmongery.',
    workroom:{level,ceiling:eaves,openRoof:true},roof:{kind:hip?'hipped':'pitched',rise,cover:slate},
    frontDepth:.326,rearDepth:.326,endDepth:{1:.326,'-1':.326},gableEnds:sides},f)
  for(const p of [g.front,g.rear,g.left,g.right]){
    lineWall(p,{base:-.161,top:eaves,depth:.046,material:wash})
    p.beforeBatch(()=>wallPiers(p,.372))
    if(p===g.front||p===g.rear)gutter(p,eaves)
  }
  for(const {bay,x,back,width,run:length,drop,step=0} of yardRamps)if(bay===wharfBays[id]){
    const p=placed(back?g.rear:g.front,back?-x:x,0,0,-step)
    const angle=Math.atan2(drop,length)
    p.box(0,-drop/2-.245/Math.cos(angle),length/2,width,.449,Math.hypot(length,drop),ash,0,0,angle)
    apronFlags(p,length,width,(u,v)=>[-v,-drop*u/length,u])
  }
  // Tongued boards seat on transverse sleepers. Use uninterrupted
  // stone for the short wheel track across each threshold.
  f.box(0,-.756,-d/2,w-.669,1.41,d-.669,tar)
  const n=Math.ceil((d-.708)/.221),pitch=(d-.708)/n
  for(let i=0;i<n;i++){
    const z=-.354-(i+.5)*pitch
    let left=-w/2+.35
    for(let j=0;left<w/2-.35;j++){
      const end=Math.min(w/2-.35,left+(j?4.741:2.136+i%3*1.016))
      if(end-left>.004)f.box((left+end)/2,-.024,z,end-left-.003,.048,pitch-.003,loadingBoards[(i+j)%4])
      left=end
    }
  }
  // Couple roof. Hips come down outside the outer tie beams.
  const reach=hip?Math.min(d,w)/2:.493
  const span=w-2*reach,count=Math.max(1,Math.ceil(span/3.82))
  for(let i=0;i<=(span>.01?count:0);i++){
    const x=span*(i/count-.5),top=eaves+rise-.145
    timber(f,[x,eaves-.147,-.29],[x,eaves-.147,.29-d],{width:.178,depth:.224})
    for(const k of sides){
      timber(f,[x,top,-d/2],[x,eaves-.08,-d/2+k*(d/2-.268)],{width:.121,depth:.166,chamfer:.008})
      timber(f,[x,eaves-.069,-d/2],[x,eaves+rise*.44-.087,-d/2+k*d*.226],
        {width:.106,depth:.116,chamfer:.007})
      f.box(x+k*.099,eaves-.092,-d/2,.018,.391,.162,iron)
      for(const y of [eaves-.189,eaves+.029])f.cyl(x+k*.118,y,-d/2,.022,.022,.032,iron,6,Math.PI/2)
    }
    f.box(x,(top+eaves)/2,-d/2,.172,top-eaves,.142,oak)
  }
  return g
}

export function windowLight(f,id,x,y,w,h,columns=3,rows=4,tint=sash){
  f.opening({id,kind:'fixed',x,y,width:w,height:h,lights:columns,rows,trim:tint},()=>{
    const g=retain(f,'store-lights')
    clearPane(f,x,y,w,h)
    for(let i=0;i<=columns;i++){
      const end=i===0||i===columns
      const u=x+(i/columns-.5)*(w-.07)
      g.box(u,y,-.128,end?.076:.029,h,.083,tint)
      g.box(u,y,-.084,end?.051:.015,h,.019,tint)
    }
    for(let j=0;j<=rows;j++){
      const end=j===0||j===rows
      g.box(x,y+(j/rows-.5)*(h-.073),-.128,w,end?.081:.028,.074,tint)
    }
    g.box(x,y-h/2-.058,-.118,w+.214,.116,.506,ash)
    g.box(x,y+h/2+.081,-.291,w+.364,.162,.19,oak)
  })
  brickHead(f,x,y+h/2,w)
}

// The ledges stay on the inside of the leaf as it folds flat back
// against the brickwork. Neither the straps nor the lower pintles
// project into a cart opening. A loft door keeps its safety bar.
export function bay(f,id,x,w,h,y=0,hand=1){
  const high=y>1
  f.aperture({x,width:w,base:y,top:y+h,through:!high,part:id})
  f.part(id,{kind:'passage',x,y:y+h/2,width:w,height:h})
  f.box(x,y+h+.117,-.161,w+.374,.234,.46,oak)
  f.box(x,y-.054,-.153,w+.222,.108,.468,loadingSill)
  const g=retain(f,'bay-doors'),pair=w>1.44,leaf=pair?w/2:w
  for(const k of pair?sides:[hand]){
    const a=x+k*(w/2+.021),n=Math.ceil(leaf/.16),u=a+k*leaf/2
    for(let i=0;i<n;i++){
      const p=a+k*leaf*(i+.5)/n
      g.box(p,y+h/2,.087,leaf/n-.003,h-.058,.061,i%3?oak:tar)
      for(const v of [y+.273,y+h-.279])g.ball(p,v,i<n*.83?.22:.193,.009,.009,.005,iron)
    }
    for(const v of [y+.273,y+h-.279]){
      g.box(u,v,.155,leaf,.154,.075,deal)
      g.box(u-k*leaf*.094,v,.206,leaf*.842,.055,.027,iron)
      g.box(a,v-.085,.089,.071,.088,.236,iron)
      g.cyl(a,v,.206,.031,.031,.228,iron,12)
      g.cyl(a,v+.104,.206,.045,.045,.028,iron,12)
    }
    g.beam(a+k*.092,y+.354,.149,a+k*(leaf-.092),y+h-.36,.149,.082,deal)
  }
  if(high)f.box(x,y+.861,-.216,w+.137,.064,.065,iron)
}

export function loftStair(p,flight){
  const plank=material('wood','#795639'),board=material('wood','#926841')
  const {x,z,w,h,n,tread,y,sign}=flight,step=h/n
  const a=placed(p,x,z,sign===1?0:Math.PI,y)
  const railing=retain(a,'loft-stair')
  for(let i=0;i<n;i++){
    const u=i*tread,H=(i+1)*step
    a.box(u+tread/2-.01,H-.032,0,tread+.017,.064,w,board)
    a.box(u+.018,H-step/2-.017,0,.033,step,w,plank)
    a.box(u-.017,H-.013,0,.029,.026,w+.004,plank)
    for(const k of sides){
      railing.cyl(u+.077,H,k*(w/2-.097),.009,.009,.004,iron,8)
      if(i%3===0)railing.box(u+tread/2,H+.413,k*(w/2-.046),.054,1.056,.057,iron)
    }
  }
  for(const k of sides){
    const X=n*tread,v=k*(w/2-.051)
    timber(a,[0,-.119,v],[X,h-.119,v],{width:.289,depth:.097,colour:oak,chamfer:.013})
    for(const height of [.538,1.016])
      timber(a,[0,height,v],[X,h+height,v],{width:.067,depth:.074,colour:plank,chamfer:.008})
    a.box(X,h+.427,v,.087,1.195,.087,plank)
    a.obstacle(X/2,v,X,.107)
    // Full-height guard above the stairwell, parallel to the rising rail.
    for(let i=0;i<=6;i++)a.box(i*X/6,h+.476,v,.061,.991,.061,iron)
    for(const H of [.456,.974])a.box(X/2,h+H,v,X,.058,.063,plank)
  }
  for(const H of [.456,.974])a.box(0,h+H,0,.058,.059,w,plank)
}

export function gallery(f,d,level,well){
  const count=Math.ceil((d-.64)/.207),step=(d-.64)/count
  const edge=f.w/2-.3265
  for(let j=0;j<count;j++){
    const z=-.32-(j+.5)*step
    const lay=(a,b)=>f.box((a+b)/2,level-.079,z,b-a,.158,step-.003,upperBoards[j%upperBoards.length])
    if(well&&z>well.start&&z<well.end){
      lay(-edge,well.left)
      lay(well.right,edge)
    }else lay(-edge,edge)
  }
  const n=Math.ceil(f.w/.611)
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    const joist=(a,b)=>f.box(x,level-.237,(a+b)/2,.115,.206,b-a,oak)
    if(well&&x>well.left&&x<well.right){
      joist(.268-d,well.start)
      joist(well.end,-.268)
    }else joist(.268-d,-.268)
  }
  if(well)for(const k of sides){
    const x=k<0?well.left:well.right,z=k<0?well.start:well.end
    f.box(x+k*.077,level-.27,-d/2,.154,.272,d-.54,oak)
    f.box((well.left+well.right)/2,level-.237,z+k*.071,well.right-well.left,.206,.142,oak)
  }
}

export function counter(f,x,z,w,scales=false){
  const g=face(f,x,z)
  g.obstacle(0,0,w,.77)
  for(const k of sides)for(const j of sides){
    g.box(k*(w/2-.104),.441,j*.297,.092,.882,.094,tar)
    g.box(k*(w/2-.104),.11,j*.297,.112,.114,.116,oak)
  }
  for(const k of sides)g.box(0,.8,k*.311,w-.143,.135,.072,oak)
  g.box(0,.223,0,w-.171,.043,.654,oak)
  for(let j=-1;j<=1;j++)g.box(0,.916,j*.259,w,.071,.256,deal)
  // Open day-book bound in a dark board cover and a brass inkstand.
  g.box(-.242,.966,0,.517,.027,.362,tar)
  for(const k of sides)g.box(-.242+.127*k,.991,0,.247,.021,.344,'#dcd0aa',0,-k*.037)
  g.cyl(.122,1.023,-.207,.049,.066,.141,brass,12)
  g.beam(.122,1.076,-.207,.169,1.275,-.257,.014,tar)
  if(!scales)return
  // Beam and travelling poise at the weighing clerk's opening.
  const t=face(g,w/2-.42,-.151)
  t.box(0,1.011,0,.672,.117,.243,iron)
  t.cyl(-.136,1.263,0,.042,.069,.451,iron,10)
  t.box(0,1.483,0,.719,.057,.064,brass)
  for(let j=0;j<23;j++)t.box(.026*j-.286,1.501,.036,.004,j%5?.017:.041,.007,iron)
  t.box(.172,1.485,0,.089,.11,.109,iron)
  t.cyl(-.135,1.483,.063,.043,.043,.123,brass,12,0,Math.PI/2)
}

export function pigeonholes(f,x,z,n){
  const w=n*.324
  f.obstacle(x,z,w,.382)
  for(let j=0;j<=4;j++)f.box(x,.708+j*.277,z,w,.029,.39,oak)
  for(let j=0;j<=n;j++){
    f.box(x+.324*j-w/2,1.262,z,.026,1.109,.385,deal)
    if(j<n)for(let i=0;i<4;i++)if((i+2*j)%3!==1){
      const h=.029+.027*((i*3+j)%5)
      f.box(x+.324*(j+.5)-w/2,.722+.277*i+h/2,z,.244,h,.316,'#cec09c')
    }
  }
  for(const k of sides)f.box(x+k*(w/2-.052),.344,z,.09,.697,.316,oak)
}
