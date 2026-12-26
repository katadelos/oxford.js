import {Color} from 'three'
import {face,run,sides,pi,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {hippedRange} from '../../architecture/hipped.js'
import {projection} from '../../architecture/stoneRange.js'
import {registerWindow} from '../../architecture/windows/registers.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {mouldings} from '../../architecture/nearby.js'
import {mullions,ledge,caseMould,eavesLine,quoins} from './witneyDressings.js'
import {parcel,gravel} from '../../landscape/cover.js'

// OS SP3509S. Henry Box School, 'Witney Grammar School': until 1908
// the whole school was accommodated in this U. NHLE 1212271. Geograph
// 2906900 and BLB 117339 fix the hipped ends, the three dormers over
// the four schoolroom windows, and the oval heads above the crosses.
// Leave out the later school buildings, paving and replacement doors.
const roughcast=material('render','#e2d7c0'),ashlar=material('ashlar','#c8af87')
const slate='#53565b',timber='#815632',cream='#dfd4b9'
const school={period:1905,wall:roughcast,eaves:8.08,roof:{rise:0,cover:slate},
  source:'OS SP3509S, NHLE 1212271, Geograph 2906900, BLB 117339, Henry Box School history',
  inferred:'Rear grouping, terrace height, side entrances, roof joints and individual cellar lights.'}

// The cross and the lunette occupy one rectangular surround. The
// transom does not divide the upper oval into two half-moons.
function schoolLight(f,x){
  const colours={pale:'#c5ad87',bed:'#a9906a',deep:'#927e60'}
  const glass='#495653',width=1.692,join=4.48,base=1.97,head=5.86
  registerWindow(f,{x,id:'cross-'+x,width,base,groups:[2],bar:.109,rail:.13,glass,colours,
    rows:[{head:3.56,device:'quarries',pitch:.209},{head:join,device:'quarries',pitch:.209}]})
  registerWindow(f,{x,id:'oval-'+x,width,base:join,groups:[1],bar:.11,rail:.12,glass,colours,
    rows:[{head,device:'quarries',pitch:.209,contour:({width:w,sill,head:h})=>
      Array.from({length:32},(_,i)=>[w*.5*Math.cos(i*pi/16),(h+sill)*.5+(h-sill)*.5*Math.sin(i*pi/16)])}],
    profiles:{sill:{style:'plain',width:width+.143,height:.085,colour:ashlar.tint}}})
  for(const k of sides)f.box(x+k*(width/2+.076),(head+join)/2,.043,.151,head-join,.164,ashlar)
  ledge(f,head,2.15,x,0,false,ashlar.tint)
}

function dormer(model,f,x){
  const d=face(f,x,-.96),w=1.48
  const light=projection(model,'attic-'+x,d,{base:8.48,top:10.07,width:w,depth:2.35,wall:roughcast})
  light.opening({id:'pair',kind:'casement',x:0,y:9.421,width:1.164,height:1.035,
    lights:2,rows:3,trim:cream})
  d.gable(0,10.07,-.085,.17,.528,w,roughcast,pi/2)
  for(const k of sides){
    d.box(k*w/4,10.334,-1.116,.983,.119,2.51,slate,0,-k*Math.atan(1.056/w))
    d.beam(k*.804,10.08,.085,0,10.66,.085,.102,cream)
  }
}

function flues(f,x,rows){
  const depth=.798*rows
  f.box(x,11.57,-4.08,2.08,2.83,depth,ashlar)
  f.box(x,12.216,-4.08,2.19,.133,depth+.15,ashlar)
  for(let j=-1;j<=1;j++)for(let i=0;i<rows;i++){
    const a=x+j*.704,z=-4.08+(i-(rows-1)/2)*.712
    f.box(a,14.078,z,.475,2.604,.475,ashlar,pi/4)
    for(const y of [15.178,15.369])f.box(a,y,z,.563,.147,.563,ashlar,pi/4)
    f.box(a,15.449,z,.321,.027,.321,iron,pi/4)
  }
}

// One continuous roof. Each valley runs from the re-entrant corner
// to the intersection of the two ridges, behind the diamond shafts.
function roof(f,inner,outer){
  const draw=mouldings(f,1600),colour=new Color(slate)
  const ridge=(outer+inner)/2
  const a=8.126,b=11.91,z=-4.08
  for(const k of sides){
    const end=[k*ridge,b,z],tip=[k*ridge,b,2.243]
    const valley=[k*(inner-.13),a,.139],toe=[k*(inner-.13),a,5.799]
    const foot=[k*(outer+.13),a,5.799],back=[k*(outer+.13),a,-8.299]
    draw(colour,[0,a,.139],valley,end,[0,b,z])
    draw(colour,valley,toe,tip,end)
    draw(colour,toe,foot,tip)
    draw(colour,foot,back,end,tip)
    draw(colour,back,[0,a,-8.299],[0,b,z],end)
    for(const [u,v] of [[foot,tip],[toe,tip],[tip,end],[back,end],[valley,end]])
      f.beam(...u,...v,.118,slate)
    flues(f,k*7.36,1)
    flues(f,k*ridge,2)
  }
  f.beam(-ridge,b,z,ridge,b,z,.143,slate)
}

export function grammarSchool(){
  const f=run(-15570.26,-2798.94,-15573.78,-2829.37)
  const outer=f.w/2,w=6.83,inner=outer-w,x=outer-w/2
  const id='witney/church-green-grammar'
  const hall=hippedRange({...school,id,depth:8.16},{...f,w:2*inner})
  roof(f,inner,outer)
  const path=[[-outer,5.66],[-inner,5.66],[-inner,0],[inner,0],[inner,5.66],
    [outer,5.66],[outer,-8.16],[-outer,-8.16]]
  runMoulding(f,{path:path.map(([u,v])=>[u,7.484,v]),loop:true,colour:cream,
    section:profile(-.021).projection(.106).ovolo(.059,.066).fillet(.034)
      .cymaRecta(.086,.085).fillet(.055).weather(.23,.056).points})
  const string=[[0,-.062],[.095,-.062],[.136,-.021],[.136,.025],[0,.078]]
  for(const k of sides){
    const run=[[7.135,0],[inner,0],[inner,5.66],[outer,5.66],[outer,-8.16],[7.135,-8.16]]
    if(k<0)run.reverse()
    runMoulding(f,{path:run.map(([u,v])=>[k*u,4.554,v]),section:string,colour:ashlar.tint})
  }
  const {front,rear}=hall
  for(const p of [front,rear]){
    for(const u of [-6.17,-2.06,2.06,6.17])schoolLight(p,u)
    p.moulding({y:4.554,profile:string,from:-6.17,to:6.17,colour:ashlar})
    eavesLine(p,8.08,[])
  }
  rear.door({id:'west',width:1.139,height:2.297,paint:timber})
  caseMould(rear,0,.12,1.139,2.451,ashlar.tint)
  mullions(rear,'stair',0,4.52,1.06,1.56,1)
  front.door({id:'doors',width:1.768,height:2.695,paired:true,sill:.921,paint:timber,trim:ashlar})
  caseMould(front,0,.92,1.78,3.65,ashlar.tint)
  front.box(0,6.648,.123,1.316,.829,.269,ashlar)
  front.sign('HENRI BOX',0,6.793,.263,1.155,.321,'#3c352d',cream)
  front.sign('A.D. 1660',0,6.497,.264,1.155,.271,'#3c352d',cream)
  for(const u of [-5.62,0,5.62])dormer(hall.model,front,u)
  // The six risers end at the school doors. The terrace and steps
  // are solid, with the public avenue stopping at the lowest tread.
  front.box(0,.034,1.124,inner*2,1.68,2.248,ashlar)
  front.block(0,1.124,inner*2,2.248)
  for(let j=0;j<5;j++)front.box(0,.068-.08*j,2.417+j*.342,3.62,1.316-.16*j,.363,ashlar)
  front.obstacle(0,3.102,3.62,1.74)
  parcel([[-15566,-2806],[-15568,-2823],[-15553,-2824],[-15552,-2807]],gravel)
  for(const k of sides){
    const wing={...face(f,k*x,5.66),w}
    const side=hippedRange({...school,id:id+(k>0?'-north':'-south'),depth:13.82},wing)
    const court=k>0?side.left:side.right,flank=k>0?side.right:side.left
    quoins(side.front,7.493)
    quoins(flank,7.493)
    for(const y of [3.024,6.06])mullions(side.front,'cross-'+y,0,y,1.867,2.062,2,{cross:true})
    dormer(side.model,side.front,0)
    mullions(side.front,'cellar',0,.606,1.41,.641,2)
    court.door({id:'quarters',x:k*2.74,width:1.187,height:2.571,sill:.921,paint:timber})
    caseMould(court,k*2.74,.921,1.187,3.51,ashlar.tint)
    for(const y of [2.992,6.06])mullions(court,'return-'+y,k*5.17,y,1.54,2.031,2,{cross:true})
    mullions(court,'stair',k*2.74,6.06,.867,2.031,1,{cross:true})
    for(const u of [-4.34,.13,4.28])for(const y of [3.024,6.06])
      mullions(flank,'rooms-'+u+'-'+y,u,y,1.76,2.047,2,{cross:true})
    for(const y of k>0?[3.024,6.06]:[6.06])mullions(side.rear,'west-'+y,0,y,1.82,2.09,2,{cross:true})
  }
}
