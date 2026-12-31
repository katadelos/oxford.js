import {material} from '../../architecture/materials.js'
import {streetRange,splayedShop} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {face,run,stack,sides,slate,pi,groundLevel,brickHead,arch} from '../../architecture/range.js'
import {recessedEntrance} from '../../architecture/entrance.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {mouldings} from '../../architecture/nearby.js'
import {ivy} from '../../landscape/shoots.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {rain} from './stClementsHouses.js'
import {frontage,southTrades} from './plainCapeShops.js'

const brick=material('brick','#a5563c'),brown=material('brick','#815541')
const stocks=material('brick','#b29a6e'),render=material('render','#ddd0ba')
const white=material('paint','#e1d7bd'),wood=material('wood','#443227')
const blue=material('paint','#384855'),iron=material('iron','#393531')
const freestone=material('ashlar','#ccba95'),paving=material('ashlar','#9e9179')
const base=-1.32,period=1900
const survey='OS 25-inch East, St Clement’s. Nash, Oxoniensia LXIII p.137 figs 2–3, c.1900. '
const inferred='Rear lights, levels, colours, joinery profiles and earlier shop cases estimated.'
const nosing=stockSection('cape/step',[
  [-.5,-.5],[.357,-.5],[.357,.169],[.39,.169],[.472,.241],[.5,.353],[.5,.445],[.465,.5],[-.5,.5]
])(paving)
function range(f,id,depth,eaves,rise,wall,source,gable,frontDepth=.657,party){
  const from=f.survey(-f.w/2,0),to=f.survey(f.w/2,0)
  const spec={id,period,wall,base,from,to,depth,eaves,frontDepth,source:survey+source,inferred,roof:{kind:'pitched',rise,cover:slate}}
  const peak=gable&&joinedGable({...spec,wall:gable.wall??wall},{id:'attic',...gable})
  if(peak)spec.roof.crossings=[peak.wing]
  const {front,rear,ridgeEnd}=party?splayedShop(spec,f,party):streetRange(spec,f)
  const attic=peak?.build(front)
  return {front,rear,attic,ridgeEnd}
}
function sash(f,id,x,y,width,height,lights=2){
  f.opening({kind:'sash',id,x,y,width,height,lights,rows:2,trim:white,sill:freestone})
}
function back(f,h){
  const count=h>8?3:2
  for(let i=0;i<count;i++)sash(f,'back-'+i,-.73,h*(i+.563)/count,1.179,1.502)
  rain(f,h,[f.w/2-.126])
}
// A common stair head controls both the recess and the bottom of the
// fanlight. The top two treads lie inside the deep return.
function porch(f,x,width,sill,reach,count,setback,paint,round){
  const z0=-setback+.233,foot=groundLevel(f,x,reach)+.085
  const rise=(sill-foot)/count,run=(reach-z0)/count
  const top=sill+2.526,wall=round?stocks:render
  recessedEntrance(f,{id:'porch',x,width,setback,wall,top,
    threshold:{level:foot,thickness:.151,material:paving},
    door:{id:'door',width:width-.267,sill,height:2.054,fanHeight:.389,fanlight:'plain',paint,trim:white},
    head:round?undefined:{height:.172,bearing:.093,material:freestone,projection:.034}})
  f.box(x,sill-.112,-setback+.114,width-.011,.224,.257,nosing)
  if(round){
    // Leave the arched mouth open into the porch. A soldier returns
    // through the brick leaf to the taller part of the back wall.
    const crown=.506,span=width/2,draw=mouldings(f)
    f.aperture({x,width,base:top,top:top+crown})
    f.box(x,top+crown/2,-setback-.038,width,crown,.087,wall)
    for(let i=0;i<32;i++){
      const point=(j,z)=>[x-span*Math.cos(j*pi/32),top+crown*Math.sin(j*pi/32),z]
      const a=point(i,0),b=point(i+1,0)
      draw(stocks,a,b,[b[0],top+crown,0],[a[0],top+crown,0])
      draw(brick,a,b,point(i+1,-setback),point(i,-setback))
    }
    arch(f,x,top,.5*width+.077,.583,.062,.153,brick)
    f.box(x,top+.546,.133,.148,.296,.163,freestone)
    for(const k of sides){
      f.box(x+.5*k*width,top-.065,.074,.257,.135,.194,nosing)
      f.box(x+.5*k*width,sill+1.181,.056,.141,2.391,.119,freestone)
    }
  }
  for(let j=0;j<count;j++){
    const z=z0+(j+.5)*run,y=sill-j*rise
    f.box(x,y-.105,z,width-.026,.208,run+.039,nosing)
    f.box(x,(y+foot-.503)/2,z,width-.056,y-foot+.091,run+.004,paving)
    if(z>0)f.obstacle(x,z,width,run+.039)
  }
  for(const k of sides){
    const u=x+k*(width/2-.041)
    const start=Math.max(0,z0),high=sill+rise*z0/run
    f.beam(u,high+.828,start,u,foot+.828,reach,.042,iron)
    const n=Math.ceil((reach-start)/.144)
    for(let j=0;j<=n;j++){
      const z=start+(reach-start)*j/n,y=high-rise*(z-start)/run
      f.box(u,y+.394,z,.021,.886,.021,iron)
      if(!j||j===n){
        f.box(u,y+.367,z,.057,1.016,.057,iron)
        f.ball(u,y+.905,z,.054,.055,.054,iron)
      }
    }
  }
}
function gardenRail(f,x,depth){
  for(const k of sides){
    const a=x+k*.728,b=k*f.w/2,span=Math.abs(b-a),u=(a+b)/2
    if(span<.152)continue
    const level=groundLevel(f,u,depth)
    f.box(u,level-.037,depth,span,1.025,.244,stocks)
    f.obstacle(u,depth,span,.251)
    const count=Math.ceil(span/.12)
    for(let j=0;j<count;j++){
      f.box(a+(b-a)*(j+.5)/count,level+.521,depth,span/count-.006,.107,.286,brick)
    }
    f.box(u,level+.91,depth,span,.031,.05,iron)
    for(let j=1;j<count;j++){
      const v=a+(b-a)*j/count
      f.box(v,level+.792,depth,.017,.514,.017,iron)
      f.cyl(v,level+1.075,depth,0,.036,.11,iron,4)
    }
    f.box(a,level+.214,depth,.263,1.247,.29,stocks)
    f.box(a,level+.871,depth,.303,.091,.323,nosing)
  }
}
const iffleySource='Street View July 2026 at 1303.61/593.41 and 1308.59/602.64. Gables above 1, 3 and 7, stair sides and two lights at No.1.'
export function firstVillas(f,no,d){
  // These are raised houses. A low room in the base of the bay looks
  // between the rails, with two more tiers above the same canted plan.
  const first=no===1,x=no===7?-.791:.793,w=f.w
  const edge=Math.sign(-x)*(w/2-.928),h=first?9.892:9.56
  const gable=no===5?null:{x,width:first?2.946:2.811,rise:first?1.844:1.676,coping:first?brick:stocks}
  const {front:a,rear}=range(f,'iffley-road/'+no,d,h,3.356,stocks,iffleySource,gable,1.097)
  const sill=first?1.517:1.624,reach=1.981
  if(no===3){
    // The low entry beneath the parlour light is inferred. The marks
    // of the first staircase are lost behind the garden wall.
    a.door({id:'lower',x:edge,width:1.014,sill:.168,height:1.713,paint:blue,trim:white})
    sash(a,'side-lower',edge,2.756,1.03,1.706,1)
    a.box(edge,3.691,.034,1.204,.161,.21,freestone)
  }else porch(a,edge,1.262,sill,reach,9,.846,blue,first)
  const b=face(a,x,0)
  for(const [j,y] of [6.141,8.568].entries()){
    if(!j||no===5)sash(a,'landing-'+j,edge,y,.811,j?1.235:1.781,1)
    if(!j)a.box(edge,y+.976,.039,1.008,.161,.196,freestone)
  }
  if(first){
    for(const y of [4.94,7.318,9.287])a.course({y,height:.084,depth:.102,z:-.048,material:brick})
  }
  a.bay({id:'bow',x,width:3.274,projection:1.042,frontWidth:1.926,lights:first?2:1,columns:1,
    base:-.51,top:7.435,surround:white,trim:white,plinth:render,
    tiers:[{y:3.011,height:1.986},{y:6.108,height:1.951,apron:{wall:stocks}}],
    weatherings:[{y:7.491,out:.112,rise:.029,thickness:.069,colour:iron}]})
  // Basement head stays within the solid bottom apron. The outer face
  // is separate here so its short timber window sits behind the arch.
  const cellar=face(b,0,1.066)
  cellar.box(0,.528,.011,1.209,.992,.044,wood)
  cellar.box(0,.563,.04,1.092,.862,.029,material('glass','#3c4141'))
  for(const u of [-.547,0,.547])cellar.box(u,.532,.064,.066,.937,.073,white)
  if(first){
    cellar.cyl(0,.964,.011,.553,.553,.058,material('glass','#4f4e47'),18,0,pi/2)
    arch(cellar,0,.956,.568,.548,.071,.073,freestone)
    cellar.box(0,1.528,.083,.109,.206,.124,freestone)
  }
  cellar.box(0,.983,.079,1.298,.083,.072,white)
  if(no>=5)for(const y of [1.828,4.926])for(let j=-2;j<=2;j++)
    b.box(j*.427,y,.998,.093,.228,.225,nosing)
  a.obstacle(x,.476,2.859,1.169)
  for(const k of sides)sash(a,'attic-'+k,x+k*.412,8.627,.756,1.388,1)
  a.box(x,9.411,.012,1.884,.172,.216,freestone)
  back(rear,h)
  rain(a,h,[w/2-.068])
  if(first||no===5)stack(a,w/2-.345,h+2.956,-d/2,4,brick)
  gardenRail(a,edge,2.664)
  if(first||no===7)ivy(a,[[w/2-.322,1.18,.045,.221,1.161],[w/2-.255,2.567,.064,.163,.584]])
}

const cowleySource='Street View July 2026 at 1318.02/557.23, 1334.66/568.18 and 1352.32/579.05. Gate flank, paired house doors and the flush, banded four with heads breaking the eaves.'
// The tall timber return beside the Cape yard has small segmental lights
// below and a hay door under the gable. Its use in 1900 is uncertain.
function yardEnd(f,d){
  const h=6.643,w=f.w
  const gable={x:0,width:w*.781,rise:3.682,coping:wood,z:.044,wall:render}
  const {front:a,rear,attic}=range(f,'cowley-road/2',d,h,3.756,brown,cowleySource,gable)
  for(const x of [-w*.326,0,w*.326]){
    sash(a,'upper-'+x,x,4.981,1.487,1.589,1)
    a.box(x,5.869,.037,1.661,.142,.163,wood)
    if(x<0)continue
    a.opening({id:'stable-'+x,x,y:1.811,width:1.531,height:1.115,kind:'fixed',lights:2,rows:2})
    arch(a,x,2.42,.804,.128,.046,.123,freestone)
  }
  a.door({id:'yard',x:-w*.326,width:1.227,sill:.116,height:2.264,kind:'boarded',paint:blue,trim:wood})
  const span=gable.width
  attic.box(0,h+.024,.088,span,.169,.215,wood)
  attic.box(0,h+1.403,.099,span*.62,.167,.209,wood)
  attic.box(0,h+.777,.028,1.753,1.39,.099,white)
  for(let j=-5;j<=5;j++){
    const y=gable.rise*(1-Math.abs(j)/6)
    if(!j)continue
    const ht=Math.abs(j)===2?1.38:y
    attic.box(span*j/12,h+ht/2,.11,.119,ht,.159,wood)
  }
  for(const k of sides){
    attic.beam(k*.81,h+.406,.114,0,h+1.098,.114,.078,wood)
    attic.beam(k*span*.133,h+2.297,.115,0,h+3.499,.115,.118,wood)
    sash(attic,'loft-'+k,k*1.117,h+1.838,.602,.738,1)
  }
  const side=face(a,w/2,-d/2,pi/2)
  for(const x of [-1.431,1.463]){
    side.box(x,4.721,.051,1.204,1.774,.059,{window:{kind:'sash',trim:white,glass:'#353d3b',lights:2,rows:2}})
    side.box(x,1.453,.024,2.619,2.901,.111,wood)
    for(let i=-5;i<=5;i++)side.box(x+i*.214,1.448,.092,.207,2.813,.046,wood)
    for(const y of [.533,2.31])side.box(x,y,.129,2.412,.076,.042,iron)
  }
  back(rear,h)
}

export function firstCowley(f,no,d){
  if(no===2)return yardEnd(f,d)
  const high=no>=10,w=f.w,h=high?8.759:5.594
  const k=[4,8,12,16].includes(no)?1:-1,x=-k*.695,u=k*(w/2-.817)
  const {front:a,rear}=range(f,'cowley-road/'+no,d,h,high?2.836:2.035,high?stocks:brick,cowleySource,null,high?1.469:.657)
  if(high){
    porch(a,u,1.161,1.476,.436,7,1.231,blue,false)
    a.opening({id:'cellar',x,y:.608,width:.736,height:.853,kind:'fixed',lights:1,rows:1})
    for(const y of [2.468,5.433,8.149]){
      const height=y>7?1.035:1.876
      sash(a,'sash-'+y,x,y,1.146,height)
      const z=y+height/2
      a.box(x,z+.106,.019,1.279,.208,.229,freestone)
      if(y>7){
        a.box(x,z+.239,.041,1.588,.154,.412,nosing)
        a.box(x,z+.353,.018,1.655,.094,.462,iron)
      }else brickHead(a,x,z+.218,1.152,brown)
    }
    for(const y of [1.594,3.451,6.545,7.475])
      a.course({y,height:.122,z:-.042,depth:.105,material:brick})
  }else{
    if(no===8)frontage(a,w,southTrades[8])
    else{
      a.door({id:'house',x:u,width:.936,sill:.173,height:2.142,fanHeight:.304,fanlight:'plain',paint:no===6?blue:'#754137',trim:white})
      sash(a,'parlour',x,1.691,1.176,1.791)
      brickHead(a,x,2.593,1.177,brown)
      brickHead(a,u,2.619,.936,brown)
    }
    sash(a,'room',x,4.474,1.092,1.631)
  }
  rain(a,h,k>0?[-w/2+.046]:[])
  back(rear,h)
  if(k===1)stack(a,-w/2+.318,h+(high?2.572:1.756),-d/2,high?4:2,brown)
}

const shopsSource='Oxford History Cowley Road south concordance 1891/93. Street View July 2026 at 1406/609, 1444/624, 1473/632, 1501/641 and Sept 2024 at 1562/669. Surviving heights, canted windows and gables only.'
// Private forecourts end at the footway. The large setback at Temple
// Street belongs to the inn. A much shallower strip runs before Wixon.
const aprons={36:4.24,38:3.847,40:3.463,48:3.49,52:2.53,54:3.423,
  56:1.56,58:1.97,64:3.174,66:3.481,70:3.73,72:3.712,74:3.412,76:3.21,78:3.175,
  80:5.428,82:2.556,84:2.608,86:2.847,88:3.12,90:3.432,92:3.558}
export function forecourt(f,no){
  const depth=aprons[no]
  if(!depth)return
  // No.82 stands forward of the inn and the party line turns slightly.
  const sill=.332,cut=no===80?.388:.006
  f.box((cut-.006)/2,.02,.155,f.w-cut-.012,.181,.338,paving)
  pavedApron(f,-f.w/2+cut,sill,f.w-cut-.006,depth-sill,Math.round(f.w/.874),Math.ceil(depth/.762),.117,.087)
}
export function cowleyShop(f,no,d,party){
  const shop=southTrades[no]
  const high=no>=86,three=high||no>=56&&no<=66
  const gabled=high||no===68||no===74
  const h=high?9.303:three?8.523:no===36?5.864:no===70?6.071:6.328
  const surface=high?stocks:no===66||no===62?brick:render
  const gable=gabled?{x:0,width:high?f.w-.137:3.644,rise:high?2.362:1.549,coping:high?blue:wood}:null
  const {front:a,rear,attic,ridgeEnd}=range(f,'cowley-road/'+no,d,h,high?2.927:2.369,surface,shopsSource,gable,.657,party)
  const paint=no===48?blue:no===68||no===74?wood:white
  if(shop){
    frontage(a,a.w,shop)
    forecourt(a,no)
  }else{
    a.door({id:'house',x:-a.w/2+.935,width:.991,sill:.176,height:2.094,fanHeight:.356,fanlight:'plain',paint:wood,trim:white})
    sash(a,'house-sash',.751,1.649,1.284,1.692)
  }
  if(high){
    // Nos 86–92. Two independent projections, each seated on a
    // separate ring of brackets. The upper one breaks the verge.
    for(const [j,y] of [5.011,8.076].entries()){
      const base=y-1.054
      a.bay({id:'oriel-'+j,width:2.58,projection:.769,frontWidth:1.356,base,top:y+1.018,lights:1,
        columns:2,returnColumns:1,y,height:1.716,trim:white,surround:render,brackets:true})
      for(const k of [-1,0,1]){
        a.box(.558*k,base-.063,.623,.092,.127,.486,wood)
        a.beam(.558*k,base-.301,.352,.558*k,base-.076,.785,.072,wood)
      }
    }
    for(const y of [4.342,6.214,7.343,9.045])a.box(0,y,.014,a.w,.121,.049,brick)
    for(const k of sides){
      const length=Math.hypot(gable.width/2,gable.rise)
      for(let j=0;j<Math.floor(length/.283);j++){
        const t=(j+.5)/Math.floor(length/.283)
        attic.box(k*gable.width*t/2,h+gable.rise*(1-t)+.036,.124,.148,.114,.05,blue,0,-k*Math.atan2(gable.rise,gable.width/2))
      }
    }
  }else if(no===36||no===52||no===54||no===82||no===84){
    const count=no===54?3:2
    for(let j=0;j<count;j++)sash(a,'room-'+j,a.w*((j+.5)/count-.5),4.667,1.155,1.526,1)
  }else if(no===70){
    for(let j=-2;j<=2;j++)sash(a,'strip-'+j,j*.638,4.701,.574,1.365,1)
  }else{
    const x=no===38?-.47:no===48?.534:0
    a.bay({id:'upper',x,width:no===68?3.157:2.824,frontWidth:1.493,projection:.693,base:3.434,top:5.756,
      lights:no===68?2:1,columns:1,y:4.627,height:1.709,trim:paint,surround:paint,brackets:true,
      roof:{out:.094,ridge:[[-.538,6.228,0],[.538,6.228,0]],colour:slate}})
    if(three)sash(a,'loft',0,7.374,1.007,1.161,1)
    if(gabled){
      for(let j=-2;j<=2;j++)attic.box(j*.544,h+(.5-Math.abs(j)*.144)*gable.rise,.066,
        .086,gable.rise*(1-Math.abs(j)*.288),.139,wood)
    }
  }
  rain(a,h,[a.w/2-.039])
  back(rear,h)
  if(no%4===0)stack(a,(party?ridgeEnd(-1):-a.w/2)+.388,h+(high?2.503:2.041),-d/2,three?4:2,brick)
}

// The gate alongside the timber range gives a view right across the
// Cape yard to the brick wall on Iffley Road. Street View at 1318/557
// and 1304/593, July 2026. Pier spacing, timber leaves and coping inferred.
export function capeYard(){
  const entrance=run(1313.818,569.29,1310.656,567.41),w=entrance.w
  pavedApron(entrance,-w/2+.229,-4.836,w-.458,4.812,4,7,.046,.093)
  for(const k of sides){
    const x=k*(w/2-.188)
    entrance.box(x,.819,-.237,.384,2.734,.381,brick)
    entrance.obstacle(x,-.237,.384,.38)
    entrance.box(x,2.198,-.237,.44,.162,.476,nosing)
    const gate=face(entrance,k*(w/2-.421),-.289,-k*pi/2)
    const length=w/2-.439,u=-length/2*k
    for(const y of [.366,1.483])gate.box(u,y,0,length,.118,.082,wood)
    for(let j=0;j<13;j++){
      const v=-k*(j+.5)*length/13
      gate.box(v,.936,.052,length/13-.006,1.574,.039,wood)
    }
    gate.beam(-k*.043,.389,-.043,-k*(length-.046),1.463,-.043,.084,wood)
    for(const y of [.366,1.483]){
      gate.box(-k*.342,y,.078,.651,.059,.012,iron)
      for(const v of [.08,.33,.58])gate.cyl(-k*v,y,.088,.013,.013,.016,iron,6,0,pi/2)
    }
    gate.obstacle(u,0,length,.147)
  }
  const wall=run(1296.94,577.682,1303.785,588.239)
  wall.box(0,.827,-.143,wall.w,2.654,.287,brown)
  wall.obstacle(0,-.142,wall.w,.28)
  wall.box(0,2.182,-.144,wall.w,.129,.384,nosing)
  for(const k of [-1,0,1]){
    wall.box(k*(wall.w/2-.183),.822,-.179,.368,2.924,.418,brick)
    wall.box(k*(wall.w/2-.183),2.319,-.16,.435,.16,.51,nosing)
  }
  ivy(wall,[[3.773,1.235,.063,1.327,.96],[1.583,1.954,.091,1.163,.219]])
}
