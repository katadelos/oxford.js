import {run,stack,brickHead,sides,oak} from '../../architecture/range.js'
import {yardGate} from '../../architecture/yardGate.js'
import {os,plot,entry,window,pipe,green,blue,dress,red,stock,lime,brown,fence,walk} from './castlePlots.js'

// Follow the two streets to the backs of the shops on the other.
// The OS loses the Castle Street line under the R of OXFORD. Both
// ends of Bath Court and the Singer return are firmer controls here.
const source=os+'Oxfordshire Buildings Index pp.41–42, VBI 161–169, 176–178. The Swan & Castle, street view 1901.'
const inferred='Upper bays, cases, stock and use of service courts interpreted. Party lines under OS lettering estimated.'
const plum='#542f32',navy='#263840',oakPaint='#5a3928'

function premises(id,outline,h,wall,cases,{upper=2,hip=false,cover,pitch=.647,rooms,party=false}={}){
  const q=plot(id,outline,h,wall,{source,inferred,hip,cover,pitch})
  const {front:f,rear:r}=q
  if(id.startsWith('south/')){
    for(const z of [1.123,1.991])walk(...sides.map(k=>q.s.survey(k*(q.s.w/2-.024),z)),.862)
  }
  let u=-f.w/2
  for(const [i,[fraction,tint,hand,trade,lights,style]] of cases.entries()){
    const w=fraction*f.w,x=u+w/2
    f.shop({id:'case-'+i,x,width:w-.08,tint,entry:hand,lights,trade,
      style:style??'paint',arched:style==='oak',lodging:w>7.8})
    u+=w
  }
  const xs=rooms??cases.map((_,j)=>(j-(cases.length-1)/2)*f.w/cases.length)
  for(const [j,x] of xs.entries()){
    const height=upper===1?1.679:1.609,y=upper===1?h-1.517:5.122
    window(f,'room-'+j,x,y,1.269,height,'sash',wall===lime?3:2,4)
    if(wall===red||wall===brown)brickHead(f,x,y+height/2,1.269)
    if(upper>1)window(f,'attic-'+j,x,h-1.214,1.088,1.328,'sash',2,4)
  }
  if(wall===lime||hip)q.belt.moulding({y:h-.242,colour:dress,
    profile:[[0,-.144],[.06,-.144],[.199,-.01],[.214,.082],[0,.122]]})
  else f.course({y:h-.284,z:.01,height:.16,depth:.238,material:stock})
  if(!party){
    for(let j=0;j<cases.length;j++){
      const w=r.w/cases.length,x=(j+.5-cases.length/2)*w
      entry(r,'service-'+j,x-.218*w,oak,.92,2.121,{kind:'boarded'})
      window(r,'work-'+j,x+.163*w,1.728,1.362,1.413,'fixed',3,3)
      window(r,'stairs-'+j,x,4.695,1.109,1.536)
      if(upper>1)window(r,'top-'+j,x-.193*w,h-1.217,1.072,1.323,'casement',2,2)
    }
  }
  const depth=-(q.plan[2][1]+q.plan[3][1])/2
  const ridge=(q.plan[2][0]+q.plan[3][0])/4
  stack(f,ridge,h+Math.min(depth,hip?f.w:depth)*pitch/2-.24,-depth/2,Math.min(4,cases.length+1),brown)
  pipe(f,.137-f.w/2,h-.041)
  return q
}

function bathCourt(){
  const a=[115.55,385.55],b=[125.711,382.278],c=[135.691,379.242],d=[140.5,377.8]
  const A=[112.25,375.3],B=[123.922,373.046],C=[133,370.8],D=[139,371]
  const west=premises('bath/corner',[a,b,B,A],9.157,brown,
    [[.438,plum,-1,'paper',2],[.562,blue,1,'cloth',3]],{rooms:[-3.678,.039,3.496],hip:true})
  const g=west.left
  for(const x of [-3.603,-.642,2.71]){
    if(x<0)window(g,'store-'+x,x,1.781,1.423,1.658,'fixed',3,3)
    else entry(g,'alley',x,navy,1.088,2.31)
    window(g,'over-'+x,x,4.946,1.289,1.571)
    if(x!==-.642)window(g,'attic-'+x,x,7.728,1.11,1.368)
  }
  premises('bath/middle',[b,c,C,B],8.685,lime,
    [[.54,green,1,'boots',2,'oak'],[.46,navy,-1,undefined,2]],{rooms:[-3.57,-1.12,1.55,3.817],party:true})
  premises('bath/point',[c,d,D,C],7.616,stock,[[1,oakPaint,0,'cloth',2]],
    {upper:1,rooms:[-1.16,1.16],hip:true,party:true})
}

// Archer's property and the alehouse tail, October 1910 OCC survey.
// Follow the west boundary to the end of the Education Office.
function archers(){
  const plan=os+'County Hall valuation survey, 5 October 1910.'
  const brew=plot('queens-head/cellars',[[88.626,382.162],[79.439,379.067],[76.72,385.539],[84.411,384.047]],
    5.549,brown,{hip:true,source:plan,inferred})
  entry(brew.front,'cellar',-3.281,oak,1.517,2.236,{paired:true,kind:'boarded'})
  for(const x of [-3.281,.121,3.427]){
    window(brew.front,'loft-'+x,x,4.153,1.051,1.311,'casement',2,2)
    if(x>0)window(brew.front,'store-'+x,x,1.889,1.49,1.293,'fixed',3,3)
  }
  stack(brew.s,.84,6.423,-2.026,2,red)
  const back=plot('archers',[[81.799,375.826],[99.316,381.667],[103.989,370.306],[86.937,365.422]],
    5.846,stock,{pitch:.462,hip:true,source:plan,inferred})
  for(const [i,x] of [-6.955,-3.398,.752,4.013,7.095].entries()){
    if(i===1||i===4)entry(back.front,'shop-'+i,x,oak,1.377,2.478,{paired:true,kind:'boarded'})
    else window(back.front,'lower-'+i,x,1.678,2.038,1.864,'fixed',4,4)
    window(back.front,'upper-'+i,x,4.543,1.509,1.586,'fixed',3,3)
  }
  for(const x of [-5.351,-1.994,2.613,6.348])window(back.rear,'store-'+x,x,4.31,1.473,1.683)
  entry(back.right,'cart',.56,oak,2.559,2.871,{paired:true,kind:'boarded'})
  const small=plot('archers/office',[[80.461,376.815],[86.043,365.171],[79.261,362.979],[73.988,373.414]],
    5.765,red,{source:plan,inferred})
  entry(small.front,'entry',-3.881,blue)
  for(const x of [-3.881,.521,4.081]){
    if(x>0)window(small.front,'low-'+x,x,1.838,1.341,1.614)
    window(small.front,'upper-'+x,x,4.389,1.206,1.491)
  }
  stack(small.s,-2.42,7.716,-3.24,3,brown)
  fence([[71.9,372.3],[73.988,373.414],[79.439,379.067]],1.956)
  walk([90.679,380.773],[79.736,377.135],1.117)
}

function south(){
  // The 1901 plate catches the end shop and hanging sign across from
  // the Citadel. Its name is illegible.
  const a=[134.22,391.52],b=[124.11,394.9],c=[108.93,399.99]
  const A=[137.341,401.719],B=[127.384,404.902],C=[110.007,409.458]
  const east=premises('south/east',[a,b,B,A],8.751,red,
    [[.549,green,1,'paper',3],[.451,plum,-1,'boots',2]],{rooms:[-4.091,-1.646,1.824,4.126]})
  const side=east.left
  entry(side,'yard',-2.943,oak,1.226,2.393,{kind:'boarded'})
  for(const x of [-2.943,.137,3.293]){
    if(x>0)window(side,'lower-'+x,x,1.879,1.487,1.722,'fixed',3,3)
    window(side,'side-'+x,x,4.855,1.188,1.643)
    if(x!==.137)window(side,'room-'+x,x,7.314,1.139,1.428)
  }
  pipe(side,4.944,8.693)
  const q=premises('south/west',[b,c,C,B],8.913,stock,
    [[.322,navy,-1,'cloth',3],[.301,green,-1,'paper',2],[.377,oakPaint,1,'pub',3,'oak']],
    {rooms:[-6.188,-3.697,-.041,3.361,6.151],hip:true})
  const {front:f,right:g}=q
  for(const x of [-2.997,.106,3.19]){
    if(x<0)entry(g,'side',x,oak,1.107,2.361)
    else window(g,'bar-'+x,x,1.715,1.713,1.895,'fixed',3,3)
    window(g,'room-'+x,x,5.126,1.219,1.632)
    window(g,'loft-'+x,x,7.616,1.048,1.357)
  }
  const x=f.w/2-.38
  f.beam(x,5.661,.08,x,5.661,1.748,.076,'#312c25')
  f.beam(x,5.044,.08,x,5.661,1.12,.071,'#312c25')
  for(const z of [.714,1.59])f.box(x,5.512,z,.035,.37,.04,'#312c25')
  f.box(x,4.917,1.151,.117,.917,1.074,oak)
  for(const k of sides)f.box(x+k*.064,4.917,1.151,.023,.799,.956,green)
  // Queen Street owns the next three plots from (171.43,379.74),
  // then the full row facing St Ebbe's from (188.71,390).
  const upper=premises('south/return',[[160.719,380.905],[143.77,387.52],[147.261,398.718],[163.632,390.683]],8.471,lime,
    [[.38,blue,0,'books',2],[.331,plum,1,'boots',3],[.289,green,-1,'cloth',2]],
    {rooms:[-7.67,-4.341,-.734,2.367,5.188,7.421],pitch:.53})
  for(const x of [-3.772,-.296,3.126]){
    window(upper.right,'turn-'+x,x,4.95,1.204,1.678)
    window(upper.right,'loft-'+x,x,7.251,1.141,1.269)
    if(x<0)window(upper.right,'shop-'+x,x,1.829,1.964,1.924,'fixed',3,3)
    else entry(upper.right,'yard',x,green)
  }
  const gate=run(171.43,379.74,160.719,380.905)
  yardGate(gate,{clear:4.124,x:.695,height:1.857,wall:red})
  walk(gate.survey(.695,.16),[169.16,400.251],1.869)
}

export function trade(){
  bathCourt()
  archers()
  south()
}
