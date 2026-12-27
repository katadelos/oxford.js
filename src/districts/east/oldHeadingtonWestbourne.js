import {building} from '../../architecture/building.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {crossGable} from '../../architecture/gable.js'
import {carving} from '../../architecture/ornament/relief.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,groundLevel,gradedSill,stack,slate,iron,trim,pi,sides,brickHead} from '../../architecture/range.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {retain} from '../../core/placement.js'
import {brick,red,buff,green,lime} from './oldHeadingtonFabric.js'

// Late 1907, after the Co-op built its employees' houses. Eight paired
// tails between Old High Street and the park lodge, three on the south
// frontage. The rear lane runs behind the entire north row. Keep the
// Westbourne gardens before their conversion to shop pavements.
const source='OS 25-inch SP546071, BM 344–341. Jenkins, London Road east c.1907, Holyoake Terrace, 107 and 127–131 London Road (Westbourne 1–16).'
const inferred='Bay sections, paint, yard joinery and individual roof steps. POX0631182 Windmill Road for the local sash and stack family.'
const field=material('brick',brick),dark=material('brick','#795044'),stock=material('brick','#c29969')
const sillStone=material('ashlar','#cbbfa4')
const name='old-headington/'
const north=[3562.58,-642,3631.03,-670.61],south=[3621.3,-641.82,3593.57,-627.63]

export function rain(f,h,stations){
  f.cyl(0,h-.102,.173,.074,.074,f.w,iron,8,pi/2)
  for(const x of stations){
    const toe=groundLevel(f,x,.23)+.16,top=h-.46
    f.cyl(x,(top+toe)/2,.112,.047,.047,top-toe,iron,8)
    f.beam(x,top,.112,x,h-.15,.184,.088,iron)
    f.beam(x,toe,.112,x,toe-.081,.231,.094,iron)
    for(const y of [top-.21,toe+.4])f.box(x,y,.067,.142,.047,.171,iron)
  }
}

// The open leaf lies along the path. Keep both clearance and paving on
// the axis of the actual door, even where the two walks are close.
export function garden(f,x,hand,edge,z,rail=true){
  const a=x-hand*.684,b=x+hand*.684,w=Math.abs(a-edge),u=(a+edge)/2
  const h=groundLevel(f,u,z),m=rail?.42:.8
  f.box(u,h+(m-.48)/2,z,w,m+.48,.225,field)
  f.box(u,h+m,z,w,.105,.284,sillStone)
  f.obstacle(u,z,w,.23)
  if(rail){
    const bars=retain(f,'front-rail')
    for(const y of [.51,.94])bars.box(u,h+y,z,w,.042,.047,iron)
    const n=Math.ceil(w/.145)
    for(let i=0;i<n;i++)bars.box(u+w*((i+.5)/n-.5),h+.783,z,.026,.59,.027,iron)
  }
  for(const p of [a,b]){
    const level=groundLevel(f,p,z)
    f.box(p,level+.328,z,.232,1.52,.232,field)
    f.box(p,level+1.12,z,.305,.088,.305,sillStone)
    f.obstacle(p,z,.24,.24)
  }
  const base=groundLevel(f,b,z-.61)
  const gate=retain(f,'wicket')
  for(const y of [.23,.93])gate.box(b,base+y,z-.633,.054,.059,1.05,iron)
  for(let i=0;i<=6;i++)gate.box(b,base+.594,z-.137-i*.166,.033,.826,.03,iron)
  f.obstacle(b,z-.633,.06,1.05)
  path([f.survey(x,.31),f.survey(x,z+.16)],1.02)
  const rise=groundLevel(f,x,z)-groundLevel(f,x,.24)
  f.box(x,groundLevel(f,x,.24)+rise/2-.044,(z+.24)/2,1.04,.135,Math.hypot(z-.24,rise),
    '#ab9072',0,0,-Math.atan2(rise,z-.24))
}

export function division(f,x,start,end,wall=field,h=1.42){
  const steps=Math.ceil(Math.abs(end-start)/6),d=(end-start)/steps
  for(let j=0;j<steps;j++){
    const z=start+d*(j+.5),top=groundLevel(f,x,z)+h
    f.box(x,top-(h+.53)/2,z,.194,h+.53,Math.abs(d),wall)
    f.box(x,top,z,.25,.106,Math.abs(d),buff)
    f.obstacle(x,z,.2,Math.abs(d))
  }
}

function kitchens(f,id,d,eaves,tail){
  const w=f.w*.57
  // Rear plane faces the lane. The scullery doors stand on the two
  // open cheeks, clear of the narrower paired stores behind them.
  const g=run(...f.survey(w/2,-d-tail),...f.survey(-w/2,-d-tail))
  const {front,ends}=streetRange({id:id+'/kitchens',source,period:1907,inferred,
    depth:tail,eaves,roof:{rise:1.15,cover:slate},wall:field,gableEnds:sides},g)
  for(const k of sides){
    const side=ends[k]
    side.door({id:'yard',x:k*.68,width:.91,height:1.98,kind:'boarded',
      sill:gradedSill(side,k*.68,.91,.125),paint:green})
    side.opening({id:'sink',kind:'casement',x:-k*.74,y:1.49,width:.8,height:.94,lights:2,rows:2})
    front.opening({id:'store-'+k,kind:'fixed',x:k*w*.25,y:1.58,width:.86,height:.71,lights:2,rows:2})
  }
  rain(front,eaves,[0])
  return w
}

function pair(opening,index,count,west){
  const gap=west?0:1.46
  const w=(opening.w-gap)/count,x=-opening.w/2+index*w+(index===2?gap:0)
  const f=run(...opening.survey(x,0),...opening.survey(x+w,0))
  const height=west?5.86:5.76,rise=west?2.37:2.58,d=west?6.64:7.47
  const setback=west?3.36:3.57,tail=west?3.56:4.15,end=west?22.54:17.92
  const id=name+(west?'westbourne/':'holyoake/')+(1+2*index)
  const {front,rear,ends}=streetRange({id,source,period:1907,inferred,depth:d,eaves:height,
    gableEnds:west&&index===0?[-1]:index===count-1?[1]:[],wall:field,roof:{rise,cover:slate}},f)
  if(west){
    // The run of small dentils and two close upper sashes per plot
    // survive above the later fascias (Street View, July 2026).
    const n=Math.round(w/.236)
    for(let j=0;j<n;j++)f.box(w*((j+.5)/n-.5),height-.304,.054,.111,.122,.14,stock)
  }
  const kitchen=kitchens(f,id,d,2.78,tail)
  for(const k of sides){
    const no=2*index+(k<0?1:2),door=k*.945,u=k*(w/4+.67)
    const sill=gradedSill(front,door,1.04,.183)
    front.door({id:'entry-'+no,x:door,width:1.01,height:2.027,z:-.109,sill,
      paint:west?green:'#623d31',trim:lime,fanlight:'square',fanHeight:.364})
    front.box(door,sill-.132,.125,1.28,.24,.512,sillStone)
    brickHead(front,door,sill+2.391,1.05,'#ba8056')
    const y=1.57,h=1.66
    front.bay({id:'parlour-'+no,x:u,width:west?2.41:2.66,frontWidth:west?1.36:2.66,
      projection:.792,base:-.51,top:2.67,y,height:h,lights:west?1:3,columns:west?2:1,
      surround:sillStone,trim:lime,plinth:brick,courses:[.39,2.65],
      roof:{y:2.76,out:.11,ridge:[[-.58,3.042,0],[.58,3.042,0]],colour:slate,thickness:.055}})
    front.obstacle(u,.31,west?2.1:2.66,.706)
    front.obstacle(u,.708,west?1.53:2.66,.168)
    for(const [x,width] of [[u,1.143],[door,.862]]){
      front.opening({id:(x===u?'bed-':'landing-')+no,kind:'sash',x,y:height-1.39,width,height:1.51,lights:2,rows:2})
      brickHead(front,x,height-.635,width,'#b77653')
    }
    for(const level of [1.46,height-1.39]){
      rear.opening({id:'rear-'+no+'-'+level,kind:'sash',x:-k*(kitchen+w)/4,y:level,
        width:1.026,height:1.405,lights:2,rows:2})
    }
    rear.opening({id:'stair-'+no,kind:'casement',x:-door,y:height-1.23,
      width:.88,height:1.03,lights:2,rows:2})
    garden(front,door,-k,k*w/2,setback)
    path([f.survey(door,setback),f.survey(door,west?6.43:3.96)],1.04)
    parcel([f.survey(k*.13,-d),f.survey(k*w/2,-d),f.survey(k*w/2,-end),f.survey(k*.13,-end)],lawn)
    const p=k*(kitchen+w)/4
    path([f.survey(p,-d-.13),f.survey(p,-end)],.91)
    const edge=k*w/2
    if(k===1||index===0||(!west&&index===2)){
      division(f,edge,-d,-end)
      division(f,edge,0,setback,dark,.42)
    }
    const wall=Math.abs(p)-.584
    const hBack=groundLevel(f,k*wall/2,-end)
    f.box(k*wall/2,hBack+.51,-end,wall,1.92,.19,field)
    f.box(k*wall/2,hBack+1.51,-end,wall,.102,.26,buff)
    f.obstacle(k*wall/2,-end,wall,.2)
  }
  division(f,0,-d-tail,-end)
  division(f,0,.22,setback,dark,.41)
  for(const [y,h,material] of [[.02,.79,dark],[3.066,.157,stock],[height-.38,.082,stock]])
    front.course({y,height:h,depth:.073,material})
  // POX0202697 retains the high stack in the Oxford end gable.
  if(!index)stack(f,-w/2+.566,height+rise-.231,-d/2,3,field)
  if(index===count-1)stack(f,w/2-.566,height+rise-.231,-d/2,3,field)
  stack(f,0,height+rise-.27,-d/2,4,field)
  rain(front,height,[0])
  rain(rear,height,[-w/2+.18,w/2-.18])
  for(const end of Object.values(ends))for(const y of [1.5,height-1.34])
    end.opening({id:'return-'+y,x:.84,y,width:.914,height:1.43,kind:'sash',lights:2,rows:2})
}

export function westbourne(){
  const terrace=run(...north),opposite=run(...south)
  for(let i=0;i<8;i++)pair(terrace,i,8,true)
  for(let i=0;i<3;i++)pair(opposite,i,3,false)
  path([[3534,-658],terrace.survey(-terrace.w/2,-24),terrace.survey(terrace.w/2,-24),[3625,-692]],2.28)
  coOp()
  cycles()
}

// POX0631182 looking down Windmill Road. One shared door in the splay,
// five display lights on the return, a small panel high in the rake.
// POX0202697 (1975) retains the hipped junction but has replacement glass.
function coOp(){
  const s=run(3575.39,-622.54,3563.47,-617.41)
  const a=s.w/2,d=10.71,cut=1.97,eaves=6.54,base=-1.2,wall=material('brick',red)
  const plan=[[-a,0],[a-cut,0],[a,-cut],[a,-d],[-a,-d]]
  const b=building(s,{id:name+'co-op',period:1907,source:source+' POX0631182, POX0202697.',
    inferred:'North display divisions, goods, finish and depth of splayed entry.',
    outline:plan.map(p=>s.survey(...p)),width:s.w,depth:d,eaves,base,wall})
  s.footprintPolygon(plan)
  s.obstacle(0,-(d+cut)/2,s.w,d-cut)
  s.obstacle(-cut/2,-cut/2,s.w-cut,cut)
  const [front,entry,side,rear,end]=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%plan.length]
    const f=face(s,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    return b.elevation(['london','corner','windmill','yard','east'][i],f,{width:Math.hypot(u-x,v-z),skin:true})
  })
  entry.obstacle(0,-.18,entry.w,.37)
  const centre=gradedSill(entry,0,1.64,.173)
  entry.door({id:'entry',width:1.62,height:2.39,sill:centre,paint:green,trim:buff,
    z:-.09,paired:true,fanlight:'square',fanHeight:.41,kind:'glazed'})
  entry.box(0,centre-.13,.21,1.96,.22,.54,sillStone)
  for(const k of sides)entry.box(k*1.007,1.501,.112,.25,3.06,.31,sillStone)
  entry.box(0,3.365,.12,entry.w+.22,.728,.38,green)
  entry.sign('CO-OPERATIVE SOCIETY',0,3.344,.321,entry.w-.19,.295,green,trim)
  entry.opening({id:'chamber',kind:'sash',x:0,y:5.035,width:1.29,height:1.82,lights:2,rows:2})
  entry.box(0,4.05,.034,1.62,.118,.219,sillStone)
  const gable=crossGable(entry,'apex',{x:0,width:entry.w,eaves,rise:1.91,depth:4.86,wall,cover:slate})
  gable.box(0,eaves+.516,.041,.894,.783,.135,sillStone)
  gable.box(0,eaves+.516,.114,.758,.654,.029,stock)
  const finial=retain(entry,'apex-finial')
  finial.cyl(0,eaves+2.14,.047,.02,.055,.764,iron,8)
  finial.ball(0,eaves+2.292,.048,.09,.11,.09,iron)
  for(const f of [front,side]){
    const n=f===side?5:6,w=f.w-.41
    plateGlass(f,0,w,{tint:green},true,true)
    f.box(0,1.685,.077,w,2.506,.134,{inset:'#342a20'})
    f.box(0,.081,.267,w+.15,.914,.647,dark)
    f.box(0,.57,.338,w+.16,.147,.71,green)
    f.box(0,2.62,.614,w,.072,.1,green)
    f.box(0,3.324,.313,f.w+.365,.852,.743,green)
    f.box(0,3.748,.307,f.w+.388,.096,.846,dark)
    f.obstacle(0,.312,f.w,.67)
    f.sign('CO-OPERATIVE SOCIETY',0,3.32,.7,w-.32,.403,green,trim)
    for(let i=0;i<=n;i++){
      const x=(w-.36)*(i/n-.5)
      f.box(x,1.761,.619,.089,2.3,.119,green)
    }
    for(let j=0;j<2;j++){
      f.box(0,.669+j*.64,.36,w-.86,.057,.439,green)
      if(f===front&&j===0)f.box(0,.699,.556,w-.86,.034,.048,green)
      const count=Math.floor((w-.88)/.592)
      for(let i=0;i<count;i++)goods(f,.592*(i-(count-1)/2),.698+j*.64,i,j,
        {trade:f===front?'bread':'jars'})
    }
    for(const k of sides){
      f.box(k*(f.w/2-.139),1.47,.294,.262,3.03,.699,green)
      f.box(k*(f.w/2-.139),.179,.306,.307,.506,.734,sillStone)
    }
    for(const k of sides)f.opening({id:'upper-'+k,x:k*f.w*.265,y:5.053,
      width:1.32,height:1.76,kind:'sash',lights:2,rows:2})
  }
  for(const f of [rear,end]){
    for(const x of [-3.54,0,3.54])for(const y of [1.48,5.017]){
      if(!x&&y===1.48)f.door({id:'service',width:1.59,height:2.387,sill:gradedSill(f,0,1.59),
        paired:true,paint:green,kind:'boarded'})
      else f.opening({id:'work-'+x+'-'+y,kind:'sash',x,y,width:1.12,height:1.62,lights:2})
    }
  }
  // The hip finishes flush. Return the fascia around both rear corners
  // and carry the gutter to the arris on each side of the entrance gable.
  for(const f of [front,side,rear,end]){
    f.box(0,eaves-.111,.053,f.w,.219,.167,dark)
    rain(retain(f,'eaves'),eaves,f===rear||f===end?[f.w/2-.21]:[])
  }
  const left=[-a+d/2,eaves+2.395,-d/2],right=[a-d/2,eaves+2.395,-d/2]
  const p=plan.map(([x,z])=>[x,eaves,z])
  roofPlanes(s,{faces:[[p[0],p[1],right,left],[p[1],p[2],right],[p[2],p[3],right],
    [p[3],p[4],left,right],[p[4],p[0],left]],colour:slate,thickness:.103})
  stack(s,-3.77,7.88,-d/2,4,field)
  parcel([s.survey(-a,0),s.survey(-a-12,0),s.survey(-a-12,-d),s.survey(-a,-d)],gravel)
}

// Prior's before the 1912 transfer to G. H. Williams. A display safety
// bicycle is inferred from the trade. Leave working room behind the plate.
function cycles(){
  const f=run(3654.41,-657.84,3638.37,-649.77),wall=field
  const {front,rear,ends}=streetRange({id:name+'prior',period:1907,source,inferred,
    depth:9.77,eaves:6.18,roof:{rise:2.36,cover:slate},wall,gableEnds:[1]},f)
  const x=f.w/4
  front.shop({id:'works',x,width:7.37,entry:-1,name:'H. S. PRIOR & SON',trade:'cycles',tint:green})
  const g=carving(front,{x:x+1.559,y:1.072,z:.441,range:90,colour:'#868070'})
  for(const a of [-.565,.565]){
    const wheel=Array.from({length:26},(_,i)=>[a+.367*Math.cos(i*pi/13),.367*Math.sin(i*pi/13),0])
    g.tube(wheel,.025,{loop:true})
    for(let i=0;i<13;i+=2)g.tube([wheel[i],wheel[i+13]],.006,{steps:3})
  }
  const crank=[-.137,-.069,0],seat=[-.257,.531,0],fork=[.366,.483,0]
  g.tube([[.565,0,0],fork,seat,crank,fork],.024)
  g.tube([seat,[-.565,0,0],crank],.017)
  g.tube([fork,[.37,.667,0],[.53,.626,0]],.022)
  g.tube([[-.349,.56,0],[-.145,.56,0]],.041)
  const gable=crossGable(front,'works-gable',{x,width:7.38,eaves:6.18,rise:2.57,depth:5.52,wall,cover:slate})
  gable.opening({id:'loft',x:0,y:6.943,width:1.04,height:1.08,kind:'casement',lights:2})
  front.door({id:'house',x:-1.47,width:1.11,height:2.15,sill:gradedSill(f,-1.47,1.11),
    paint:green,fanlight:'square',fanHeight:.38})
  for(const [i,u] of [-6.02,-3.63,-1.47,x-1.63,x+1.63].entries()){
    front.opening({id:'bed-'+i,x:u,y:4.821,width:1.18,height:1.55,kind:'sash',lights:2})
    if(i<2)front.opening({id:'room-'+i,x:u,y:1.56,width:1.18,height:1.62,kind:'sash',lights:2})
    rear.opening({id:'upper-'+i,x:-u,y:4.786,width:1.13,height:1.45,kind:'sash',lights:2})
  }
  for(const k of sides){
    rear.door({id:'yard-'+k,x:k*x,width:1.37,height:2.25,sill:gradedSill(rear,k*x,1.37),
      kind:'boarded',paired:true,paint:green})
    stack(f,k*6.57,8.025,-4.886,3,field)
    ends[1].opening({id:'return-'+k,x:k*2.47,y:4.68,width:1.204,height:1.57,kind:'sash',lights:2})
  }
  rain(front,6.18,[-.31])
  rain(rear,6.18,[.31])
}
