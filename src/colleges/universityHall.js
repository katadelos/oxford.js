import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,sides,ash,trim,lead,iron,pitch} from '../architecture/range.js'
import {stoneLight,streetRange} from '../architecture/stoneRange.js'
import {gothicOrder,blindPanel} from '../architecture/gothic/orders.js'
import {traceryLayout,piercedTracery,roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {sample,through} from '../architecture/geometry/sketch.js'
import {profile} from '../architecture/geometry/moulding.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {placed} from '../core/placement.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {gableFace} from '../architecture/gable.js'
import {hoodMould} from '../architecture/hood.js'
import {clock} from '../architecture/clock.js'
import {portals} from '../architecture/portal.js'

const wall=material('ashlar',ash),dress=material('ashlar',trim),stone=new Color(trim)
const roofing=material('slate','#6c655a'),shade='#a18462',base=-1.1
const source='OS 25-inch, Carr, University College (1902), pp.212–213. Minn POX0143940, POX0143941 (c.1900) from the garden.'
function spec(name,inferred){
  return {id:'university-college/'+name,period:1900,source,inferred,base,wall}
}

// Blind lower register under three cinquefoils. Open each small
// spandrel between the mullion forks and the vesica independently.
function sidePlate(width){
  const design={tiers:[{head:1.99,lights:Array(3).fill({rise:.49,cusps:5,blind:true})},
    {head:5.27,arch:.55,lights:Array(3).fill({rise:.51,cusps:5})},{blind:true}]}
  const layout=traceryLayout({width,height:6.57,rise:1.66,design,jamb:.125,mullion:.115,rail:.106})
  layout.holes.pop()
  function eye(nodes){
    const arcs=nodes.map(([a,b,c])=>through(a,b,c))
    layout.holes.push({mouth:sample(arcs,.003).map(([u,y])=>[u*width/2.84,y]),maxBevel:.012})
  }
  const top=[0,6.355],bottom=[0,5.335]
  eye([[bottom,[-.344,5.83],top],[top,[.344,5.83],bottom]])
  for(const k of sides){
    const a=[k*.467,5.727],b=[k*.359,6.16],c=[k*1.168,5.102]
    eye([[a,[k*.433,5.952],b],[b,[k*.908,5.751],c],[c,[k*.752,5.311],a]])
    const d=[k*.441,5.502],e=[k*.216,5.262],f=[k*.621,5.192]
    eye([[d,[k*.329,5.341],e],[e,[k*.438,5.062],f],[f,[k*.541,5.319],d]])
  }
  return layout
}

function court(f,order,axes,step){
  const width=Math.min(2.84,step-.76),sill=1.04,layout=sidePlate(width)
  repeatRelief(f,axes.map(x=>({x,y:sill})),p=>piercedTracery(p,layout,
    {stone:dress,wall,glass:'#354048',pitch:.157}))
  for(const [i,x] of axes.entries()){
    f.opening({id:'light-'+i,kind:'tracery',x,y:sill+3.285,width,height:6.57,rise:1.66,
      lights:3,bars:1,trim:dress},()=>{})
    order.label(f,{x,width:width+.163,spring:5.95,rise:1.79})
    for(let j=0;j<3;j++)f.box(x,3.84+.87*j,-.038,width-.19,.031,.036,iron)
    f.box(x,.92,.081,step,.17,.38,dress)
    f.box(x,.12,.03,step,1.41,.32,wall)
  }
}

function lantern(s,x){
  const g=face(s,x,-4.9145),metal=new Color(lead)
  g.cyl(0,13.1,0,.99,1.13,1.18,lead,8,0,0,pi/8)
  g.cyl(0,14.25,0,.774,.774,1.37,'#342f28',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=j*pi/4,h=face(g,.83*Math.sin(a),.83*Math.cos(a),a)
    h.box(.34,14.25,0,.108,1.41,.13,iron)
    for(let i=0;i<7;i++)h.box(0,13.8+.145*i,.02,.6,.054,.12,lead,0,0,.52)
  }
  revolve(g,metal,[[14.86,1.085],[15,1.085],[15.14,.81],[15.39,.45],[15.63,.29],[15.82,.19]],
    {steps:8,start:pi/8,faceted:true,caps:true})
  g.ball(0,15.94,0,.155,.187,.155,iron)
  g.cyl(0,16.29,0,.014,.035,.52,iron,8)
}

// Five level heads beneath the lobed lozenges in Minn POX0143937.
// Keep the little lancets between those lozenges separate from their leads.
function eastWindow(f){
  const layout=traceryLayout({width:5.51,height:8.62,rise:3.46,design:{blind:true}})
  layout.holes.length=0
  const cut=(mouth,maxBevel=.019)=>layout.holes.push({mouth,maxBevel})
  for(let j=-2;j<=2;j++){
    const x=j*1.056
    cut([[x-.45,.147],...cuspedHead(x,4.52,.45,.677,5),[x+.45,.147]])
  }
  function foil(x,y,w,h,lean=0){
    cut(roundel(0,0,1,4).map(([a,b])=>[x+w*a+lean*b,y+h*b]),.014)
  }
  foil(0,7.925,.377,.414)
  for(const k of sides){
    foil(k*.676,7.282,.526,.382,k*.097)
    foil(k*1.488,6.386,.435,.674)
    foil(k*.44,6.303,.307,.426,-k*.102)
    for(const [x,y,w,h,t] of [[1.15,5.494,.121,.241,.154],[1.898,5.479,.122,.251,.167],
        [.285,5.53,.113,.183,.127],[.88,5.931,.083,.187,-.073]]){
      const a=[k*(x-t),y-h],b=[k*(x+t),y+h]
      cut(sample([through(a,[k*(x-w),y],b),through(b,[k*(x+w),y],a)],.004),.009)
    }
  }
  f.opening({id:'east-window',x:0,y:6.41,width:5.51,height:8.62,rise:3.46,kind:'tracery',lights:5,bars:1},
    ()=>piercedTracery(placed(f,0,0,0,2.1),layout,{stone:dress,wall,glass:'#36384d',pitch:.159}))
  for(const y of [3.64,5.04])f.box(0,y,-.074,5.32,.043,.04,iron)
}

function wing(chapel){
  const d=9.829,h=9.451,rise=3.615
  const s=chapel?run(756.29,283.51,729.719,284.516):run(729.719,284.516,702.171,285.401)
  // Keep the eaves course off both gables: the great lights cross the
  // eaves line and need a single cut up through the roof triangle.
  const model=building(s,{...spec(chapel?'chapel':'hall',
    'Griffith pinnacles, glass palette, roof pitch and hidden masonry. Bay geometry from Commons University College, Oxford - Main Quad.jpg adapted for the pre-1957 front.'),
    width:s.w,depth:d,eaves:h,roof:{rise,cover:roofing}})
  const k=chapel?-1:1
  s.block(0,-d/2,s.w,d)
  s.box(-k*.08,(base+h)/2,-d/2,s.w-.16,h-base,d-.32,wall)
  pitch(s,0,h,-d/2,s.w,d,rise,roofing,wall,[])
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true})
  const end=model.elevation(chapel?'left-gable':'right-gable',face(s,k*s.w/2,-d/2,k*pi/2),{width:d,top:h+rise})
  gableFace(end,{width:d,base,eaves:h,rise,wall})
  const order=gothicOrder(s,{stone:wall,trim:dress,style:'decorated'})
  const edge=chapel?s.w/2-3.33:3.28-s.w/2,step=chapel?4.24:3.36,direction=chapel?-1:1
  const at=i=>edge+direction*step*i
  court(front,order,[.5,1.5,2.5].map(at),step)
  order.buttresses(front,{axes:[1,2].map(at),base,stages:[
    {top:.96,width:.86,depth:.85},{top:3.41,width:.69,depth:.71},
    {top:6.08,width:.55,depth:.58},{top:8.29,width:.46,depth:.48},
    {top:9.91,width:.37,depth:.41}],pinnacle:{width:.378,shaft:.58,height:1.16,z:.167,crockets:4}})
  const u=Math.min(at(0),at(3)),v=Math.max(at(0),at(3))
  for(const y of [8.01,8.16])front.box((u+v)/2,y,.043,v-u,.136,.405,dress)
  order.battlement(front,{from:[u,8.21],to:[v,8.21],low:1.33,high:1.9,count:6})
  for(let j=0;j<7;j++)front.box(at(j*.5),7.89,.086,.184,.231,.248,shade)
  if(chapel){
    // Scott's east window and flanking pinnacles, POX0065041 (c.1890).
    eastWindow(end)
    order.label(end,{x:0,width:5.84,spring:7.26,rise:3.61})
    order.buttresses(end,{axes:[-4.13,4.13],base,stages:[
      {top:1.71,width:.95,depth:1.13},{top:6.86,width:.74,depth:.89},
      {top:9.8,width:.61,depth:.71}],pinnacle:{width:.57,z:.27,shaft:1.01,height:1.91,crockets:6}})
    end.beam(0,12.99,0,0,14.21,0,.16,dress)
    end.beam(-.39,13.85,0,.39,13.85,0,.16,dress)
  }else{
    order.window(end,{id:'west-window',x:0,sill:2.66,width:4.02,height:7.36,rise:2.22,
      design:{tiers:[{head:5.59,arch:.7,lights:Array(3).fill({rise:.58,cusps:5})},
        {roundel:{y:6.278,radius:.524,foils:4}}]},glass:'#394044'})
    order.label(end,{x:0,width:4.35,spring:7.8,rise:2.36})
    lantern(s,-7.49)
  }
  for(const k of sides)end.beam(k*d/2,h,.03,0,h+rise,.03,.221,dress)
  rear.box(0,8.63,.055,s.w,.16,.297,dress)
  rear.box(0,1.67,.056,s.w,.23,.36,dress)
  for(let j=0;j<(chapel?6:4);j++){
    const x=chapel?j*3.58-6.59:10.22-j*3.63,width=chapel&&j===5?1.89:2.77
    order.window(rear,{id:'garden-'+j,x,sill:2.21,width,height:5.84,rise:1.59,
      design:{lights:Array(width<2?2:3).fill({rise:.49,cusps:5})},glass:'#343c48'})
    order.label(rear,{x,spring:6.46,width:width+.17,rise:1.71})
  }
  order.finish()
}


// Two rows of eight lights, carried by the panelled polygonal apron.
// The short plain cheeks stop the backing masonry before the glazed splays.
function oriel(model,f,order){
  const plan=[[-1.37,0],[-1.37,.16],[-.91,1.04],[.91,1.04],[1.37,.16],[1.37,0]]
  const bay=facetedBay(model,f,{id:'oriel',front:2,base:4.15,top:11.57,wall,plan})
  const course=profile(-.014,-.081).projection(.057).cymaRecta(.081,.082).fillet(.052).weather(.127,.052).points
  for(const y of [4.18,5.07,7.48,8.39,10.81,11.56])bay.band(y,stone,course)
  loft(f,stone,[[3.79,.54],[3.86,.63],[3.89,.73],[4.08,.86],[4.18,1]]
    .map(([y,r])=>plan.map(([x,z])=>[x*r,y,z*r])),{caps:true,smooth:false})
  for(const p of bay.leaves.slice(1,4)){
    const n=p===bay.front?4:2,w=p.w/n
    for(const [i,y] of [4.24,7.54].entries()){
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*w
        blindPanel(placed(p,x,0,0,y),{width:w-.026,height:.74,margin:.052,depth:.061,stone:dress,recess:wall})
        order.window(p,{x,id:'light-'+i+'-'+j,width:w-.035,height:2.22,rise:.23,
          sill:y+.906,design:{cusps:3,rise:.2},jamb:.048,bevel:.012,pitch:0,glass:'#414a52'})
        for(const v of [1.52,2.12,2.62])p.box(x,y+v,-.06,w-.086,.041,.048,dress)
      }
    }
    order.battlement(p,{from:[-p.w/2,11.54],to:[p.w/2,11.54],count:n,depth:.21,low:.108,high:.38})
  }
}

function niche(f,x){
  const y=6.24
  blindPanel(placed(f,x,.008,0,y),{width:.845,height:3.15,stone:wall,recess:'#ab9676',rise:.48})
  f.box(x,y-.086,.148,.789,.161,.404,dress)
  f.cyl(x,y-.277,.148,.259,.109,.234,shade,8)
  const p=face(f,x,.03)
  for(const k of sides)p.box(k*.387,7.76,.117,.094,3.22,.21,dress)
  p.cyl(0,9.49,0,.507,.507,.257,wall,8)
  p.cyl(0,9.66,0,.347,.541,.167,dress,8)
  p.ball(0,9.77,0,.329,.245,.329,wall)
  for(let j=-2;j<=2;j++){
    const t=j*pi/4,q=face(p,.47*Math.sin(t),.47*Math.cos(t),t)
    q.cyl(0,9.22,0,.059,.032,.4,dress,6)
    q.ball(0,8.998,0,.057,.079,.057,dress)
    if(j<2){
      const a=face(p,.443*Math.sin(t+pi/8),.443*Math.cos(t+pi/8),t+pi/8)
      hoodMould(a,{spring:9.171,radius:.182,rise:.197,pointed:true,thickness:.058,colour:trim})
    }
  }
}

function porch(){
  const f=run(732.852,283.355,726.42,283.518),w=f.w,h=11.37,r=4.22,d=4.29
  const model=building(f,{...spec('hall-porch','Porch crown, doors, niche canopies and clock position. Modern detailing checked against Commons University College, Oxford - Main Quad.jpg.'),
    width:w,eaves:h,depth:d,roof:{rise:r,cover:roofing}})
  const order=gothicOrder(f,{stone:wall,trim:dress})
  const p=model.elevation('front',f,{top:h+r})
  gableFace(p,{width:w,base,eaves:h,rise:r,wall})
  f.box(0,5.16,-.649,w,12.42,.978,wall)
  // Close the two cheeks down to the parent slope under the clock.
  f.box(0,10.32,-2.54,w-.04,2.1,2.83,wall)
  f.block(0,-.568,w,1.136)
  f.gable(0,h,-d/2-.08,d-.16,r,w,wall,pi/2)
  f.box(0,h+r,-d/2,.125,.125,d+.09,roofing)
  const portal=portals({stone:ash,trim})
  for(const k of sides){
    const x=k*1.41
    f.beam(k*w/2,h,.048,0,h+r,.048,.213,dress)
    f.box(k*w/4,h+r/2,-d/2,Math.hypot(w/2,r)+.091,.146,d,roofing,0,-k*Math.atan2(2*r,w))
    f.box(k*3.01,5.17,.064,.43,12.43,.324,wall)
    hoodMould(p,{x,spring:3.31,radius:1.12,drop:.86,colour:dress})
    portal(p,{id:k<0?'chapel-door':'hall-door',x,width:1.57,height:2.98,spring:2.52})
    niche(p,k*2.05)
    order.pinnacle(p,{x:k*3.03,y:h,z:.063,width:.416,shaft:.63,height:1.53,crockets:4})
    order.window(p,{id:'belfry-'+k,x:k*.227,width:.434,sill:11.41,height:1.094,rise:.328,
      jamb:.051,design:{rise:.313,cusps:3},glass:'#343848'})
  }
  hoodMould(p,{spring:13.81,radius:.789,drop:.68,colour:dress})
  clock(p,13.061,.055,.438,{rim:shade,marks:'#f0d295',face:'#23282e'})
  for(let i=0;i<12;i++){
    const a=i*pi/6
    p.box(.353*Math.sin(a),13.061+.353*Math.cos(a),.228,.021,.084,.023,'#fadf95',0,-a)
  }
  p.box(0,3.31,.226,.088,.103,.51,iron)
  p.cyl(0,3.122,.513,.181,.112,.394,{gas:'#f6d087'},6)
  p.cyl(0,3.385,.513,.041,.219,.155,iron,6)
  for(let i=0;i<6;i++){
    const a=pi*i/3
    p.beam(.114*Math.sin(a),2.91,.513+.114*Math.cos(a),.18*Math.sin(a),3.31,.513+.18*Math.cos(a),.023,iron)
  }
  oriel(model,p,order)
  order.finish()
}

function link(){
  const f=run(730.84,300.24,742.04,299.96)
  const {front,ends}=streetRange({...spec('hall-link','Potting shed, utility openings and roof levels inferred from Minn POX0143941.'),
    depth:5.97,eaves:4.12,roof:{rise:1.78,cover:roofing},gableEnds:[1]},f)
  for(const x of [-3.75,-.94])stoneLight(front,'service-'+x,x,2.12,1.91,1.72,3,0)
  const end=ends[1]
  end.door({id:'garden',width:1.25,height:2.37,kind:'boarded'})
  for(const k of sides)end.beam(k*3,4.11,.06,0,5.9,.06,.147,dress)
  const lean=face(front,2.28,2.04)
  lean.block(0,-1.02,3.41,2.04)
  lean.box(0,.05,0,3.41,1.32,.151,wall)
  lean.box(0,1.37,0,3.41,1.41,.084,'#414740')
  lean.box(0,2.434,-1.02,3.41,.056,2.25,'#495457',0,0,.35)
  for(let i=-4;i<=4;i++){
    lean.box(i*.424,1.353,0,.055,1.436,.147,iron)
    lean.beam(i*.424,2.075,.011,i*.424,2.813,-2.06,.065,iron)
  }
  for(const k of sides){
    lean.box(k*1.708,.567,-1.02,.12,2.967,2.04,wall)
    const cheek=face(lean,k*1.708,-1.02,k*pi/2)
    mouldings(cheek,600)(new Color(ash),[-1.02,2.04,0],[1.02,2.04,0],[k*1.02,2.811,0])
    lean.beam(k*1.708,2.075,.011,k*1.708,2.813,-2.06,.112,iron)
  }
}

export function universityHall(){
  wing(false)
  wing(true)
  porch()
  link()
}
