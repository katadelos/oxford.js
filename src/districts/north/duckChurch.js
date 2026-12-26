import {dryWall as boundary} from './duckWalls.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {face,run,pi,sides,pitch,gradedSill} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {building} from '../../architecture/building.js'
import {material,masonry} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {cuspedHead,piercedTracery} from '../../architecture/gothic/tracery.js'
import {insetContour,stoneTrace} from '../../architecture/stoneTrace.js'
import {clock} from '../../architecture/clock.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {hoodMould} from '../../architecture/hood.js'
import {portals} from '../../architecture/portal.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164',iron='#373633'
const wall=material('rubble',stone),dress=material('ashlar',trim)
const glass=material('glass','#39464c'),shade=material('paint','#29282a')

// OS SP3507, EA 1 m DSM/DTM near SP35908 07588. The north elevation
// follows Picture Oxon POX0087806 (undated), including the gabled
// porch, boarded outer door and the break in the hood string.
// POX0023549 (May 1939) shows the diagonal niche and gable. POX0164545
// (October 1904) and POX0191364 place the tower above the school and pond.
function fabric(f,id,width,depth,eaves){
  return building(f,{id:'ducklington/church-'+id,width,depth,eaves,base:-1,wall,
    period:'1913',source:'OS SP3507, NHLE 1183324, POX0087806, POX0023549, POX0078355 and POX0078673',
    inferred:'Bay spacing, tracery proportions, porch dimensions and colours'})
}

function range(s,id,w,d,h,rise){
  const model=fabric(s,id,w,d,h)
  s.block(0,-d/2,w,d)
  s.box(0,(h-1)/2,-d/2,w-.32,h+1,d-.32,wall)
  if(rise)pitch(s,0,h,-d/2,w,d,rise,slab,stone,[])
  const fronts=[]
  for(const [name,x,z,a,width] of [['south',0,0,0,w-.32],['east',w/2,-d/2,pi/2,d],
    ['north',0,-d,pi,w-.32],['west',-w/2,-d/2,-pi/2,d]]){
    const plane=face(s,x,z,a),gable=rise&&x!==0
    if(gable){
      gableFace(plane,{width,base:-1,eaves:h,rise,wall})
      for(const k of sides)plane.beam(k*d/2,h+.015,.022,0,h+rise+.131,.022,.18,honey)
    }
    fronts.push(model.elevation(name,plane,{width,skin:!gable,top:gable?h+rise:h}))
  }
  if(id!=='nave'){
    const plinth=perimeter(fronts)
    plinth.moulding({y:0,profile:[[-.02,-.45],[.09,-.45],[.09,.56],[-.02,.59]],range:800})
    plinth.moulding({y:.56,profile:[[-.02,0],[.133,0],[.133,.061],[.025,.147],[-.02,.147]],colour:dress})
  }
  return fronts
}

function light(f,id,x,base,width,height,lights,rise,pattern,pane=glass){
  const kind=rise?(lights===1?'pointed':'tracery'):'square'
  f.opening({id,kind,x,y:base+height/2,width,height,lights,rise,pattern,bars:0,glass:pane,trim:dress})
}

// Harper, POX0078355 (1832), left to right: branching and lozenge
// two-light heads and the three-light with its high middle light.
// Taylor POX0023549 (1939) is catalogued as SW, but the corner niche,
// 2/3-light pairing and return agree with the NW corner in Taunt.
// Set out each mouth from the spring. x in half-widths, y in rises.
// Curved sides are quadratic arcs [control x,y, end x,y].
function tracery(width,height,rise,n,lozenge){
  const spring=height-rise,r=width/2,holes=[]
  const add=mouth=>holes.push({mouth,maxBevel:mouth[0][1]<.2?.018:.008})
  function leaf([x,y],...arcs){
    const path=[[x,y]]
    for(const [a,b,u,v] of arcs){
      const steps=Math.hypot((u+x-2*a)*r,(v+y-2*b)*rise)>.24?3:2
      for(let j=1;j<=steps;j++){
        const t=j/steps,s=1-t
        path.push([s*s*x+2*s*t*a+t*t*u,s*s*y+2*s*t*b+t*t*v])
      }
      x=u;y=v
    }
    path.pop()
    return path
  }
  function pair(path){
    for(const k of sides)add(path.map(([x,y])=>[k*x*r,spring+y*rise]))
  }
  function eye(path){add(path.map(([x,y])=>[x*r,spring+y*rise]))}
  function light(x,w,head){
    const a=x*r,b=r*w/2,h=spring+rise*head
    add([[a-b,.104],...cuspedHead(a,h-1.31*b,b,1.31*b),[a+b,.104]])
  }
  if(n===2){
    for(const k of sides)light(k*.481,.804,lozenge?.091:.134)
    if(lozenge){
      eye(leaf([0,.18],[-.06,.247,-.26,.266],[-.06,.319,0,.39],
        [.06,.319,.26,.266],[.06,.247,0,.18]))
      pair(leaf([.06,.454],[.19,.336,.431,.337],[.477,.413,.55,.374],
        [.472,.528,.301,.528],[.223,.546,.229,.599],[.106,.576,.06,.454]))
      pair(leaf([.161,.082],[.385,.147,.478,.162],[.636,.147,.81,.014],
        [.767,.221,.53,.253],[.399,.221,.161,.082]))
    }else{
      pair(leaf([.048,.066],[.216,.214,.536,.223],[.547,.254,.641,.25],
        [.552,.34,.361,.319],[.341,.355,.391,.39],[.115,.328,.048,.066]))
      pair(leaf([.052,.284],[.142,.361,.332,.413],[.451,.434,.487,.468],
        [.488,.566,.276,.617],[.303,.579,.224,.551],[.07,.537,.052,.284]))
      pair(leaf([.632,.166],[.799,.088,.861,.013],[.844,.178,.724,.254],
        [.717,.219,.632,.166]))
    }
    eye(leaf([0,.545],[-.27,.657,-.107,.72],[-.168,.746,0,.884],
      [.168,.746,.107,.72],[.27,.657,0,.545]))
  }else{
    // Three-light west, Harper's right-hand sketch. The lower
    // pair of mouchettes curls back over the short outer lights.
    if(n===3){
      light(0,.548,.164)
      for(const k of sides)light(k*.638,.555,.036)
      pair(leaf([.105,.181],[.27,.151,.334,-.014],[.393,.058,.623,.071],
        [.658,.115,.768,.095],[.635,.206,.501,.171],[.514,.224,.595,.238],
        [.246,.259,.105,.181]))
      pair(leaf([.731,.168],[.868,.116,.896,.05],[.87,.334,.653,.47],
        [.687,.384,.617,.332],[.692,.323,.731,.168]))
    }else{
      // Mackenzie & Willis, POX0078673 (1825). Two pairs under
      // swept leaves, with a high central eye above the fork.
      for(const k of sides){
        light(k*.244,.407,.092)
        light(k*.729,.405,.092)
      }
      pair(leaf([.093,.15],[.415,.165,.485,-.017],[.568,.154,.883,.134],
        [.784,.303,.592,.294],[.528,.275,.51,.25],[.446,.321,.324,.279],
        [.199,.268,.093,.15]))
      pair(leaf([.594,.342],[.793,.317,.878,.211],[.832,.407,.597,.557],
        [.656,.46,.594,.342]))
    }
    pair(leaf([.034,.233],[.176,.301,.435,.341],[.419,.393,.549,.403],
      [.542,.56,.251,.645],[.277,.584,.164,.57],[.049,.505,.034,.233]))
    eye(leaf([0,.454],[-.019,.641,-.186,.682],[-.159,.782,0,.928],
      [.159,.782,.186,.682],[.019,.641,0,.454]))
  }
  return {width,height,rise,spring,holes}
}

// One continuous moulding from the buttress, round the label and
// back to the next bay. Keep the spring level through both turns.
function decorated(order,f,xs,w,n){
  const spring=3.06,sill=1.34,top=n===2?5.24:6.44,height=top-sill,rise=top-spring
  const path=[[-f.w/2,spring]]
  for(const x of xs){
    const layout=tracery(w,height,rise,n,x===-2.53)
    const draw=g=>piercedTracery(g,layout,{stone:'#c9b696',trim,glass,wall,depth:.139,pitch:.211})
    f.opening({id:'flowing-'+x,kind:'tracery',x,y:sill+height/2,width:w,height,
      lights:n,rise,bars:0,glass,trim:dress},()=>{
      if(n===2)order.repeat(f,x,sill,0,['north',x===-2.53],draw)
      else draw(placed(f,x,0,0,sill))
    })
    f.box(x,sill-.043,.026,w+.21,.111,.214,honey)
    path.push(...archPath(x,spring,w/2+.145,rise+.137,true,9))
  }
  path.push([f.w/2,spring])
  const draw=mouldings(f,520),edge=new T.Color(trim)
  section(path,[[-.049,-.011],[-.049,.119],[.015,.179],[.091,-.011]],(...q)=>draw(edge,...q))
}

function buttress(f,id){
  const p=fabric(f,'buttress-'+id,.79,.94,4.57)
  f.cut=facade(f,.79,4.57,1.52,wall,.282)
  const front=p.elevation('niche',f,{base:1.52})
  masonry(f,0,.29,-.47,.87,2.46,.99,stone)
  f.box(0,3.045,-.611,.79,3.05,.658,wall)
  f.box(0,1.58,-.42,.92,.14,1.11,trim,0,0,.21)
  // Empty trefoil-headed recess, with the seat on a sloping corbel
  // (Harper's "Angle Buttress" and POX0023549). No glazed backing.
  front.aperture({width:.68,base:1.77,top:4.42})
  front.part('statue',{kind:'niche',x:0,y:3.095,width:.68,height:2.65})
  const trace=stoneTrace(mouldings(front,640)),stonework=new T.Color('#c8b89b')
  const opening=[[-.239,1.962],...cuspedHead(0,3.976,.239,.319),[.239,1.962]]
  const inner=insetContour(opening,.031)
  trace.plane(stonework,0,[[-.34,1.77],[-.34,4.42],[.34,4.42],[.34,1.77]],[opening])
  trace.bevel(new T.Color(trim),opening,0,inner,-.056)
  trace.bevel(stonework,inner,-.056,inner,-.268)
  trace.plane(new T.Color('#897e6e'),-.268,inner)
  f.box(0,1.94,.003,.55,.13,.398,trim)
  f.box(0,1.792,.038,.39,.339,.237,honey,0,0,.59)
  pitch(face(f,0,-.47,pi/2),0,4.57,0,.94,.79,.55,slab,stone)
  f.block(0,-.47,.87,.99)
}

// Taunt: two dark louvred lights. Infer seven boards in each and
// return both splays into a recessed, unglazed bell chamber.
function belfry(front,x){
  const y=10.14,width=1.14,height=1.89,spring=1.34
  front.opening({id:'belfry',kind:'tracery',x,y:y+height/2,width,height,lights:2,rise:.55,
    bars:0,glass:shade,trim:dress},()=>{
    const f=placed(front,x,0,0,y),draw=mouldings(f,700),trace=stoneTrace(draw)
    const ledges=retain(f,'belfry-louvres'),bed=new T.Color('#c7b99e')
    const w=width/2
    const mouths=sides.map(k=>{
      const a=k*.254,r=.194
      return [[a-r,.086],...archPath(a,1.371,r,.243,true,9),[a+r,.086]]
    })
    const head=archPath(0,spring,w,.55,true)
    for(const k of sides)trace.plane(new T.Color(stone),0,[...head.filter(([u])=>k*u>=0),[k*w,height]])
    const outline=[[-w,0],...head,[w,0]]
    trace.plane(bed,.01,outline,mouths)
    section(outline,[[0,-.014],[0,.049],[.041,.077],[.097,.013],[.097,-.014]],
      (...q)=>draw(bed,...q))
    for(const mouth of mouths){
      const throat=insetContour(mouth,.032)
      trace.bevel(bed,mouth,.01,throat,-.061)
      trace.bevel(new T.Color(honey),throat,-.061,throat,-.143)
      trace.plane(new T.Color('#242328'),-.143,throat)
      const u=mouth[0][0]+.194
      for(let j=0;j<7;j++)ledges.box(u,.195+j*.182,-.047,.326,.049,.157,'#645747',0,0,.47)
    }
    f.box(0,-.047,.027,width+.204,.1,.218,honey)
  })
}

function tower(f){
  const fronts=range(face(f,0,2.595),'tower',5.08,5.19,13.69)
  for(const y of [9.22,12.93,13.69])f.box(0,y,0,5.34,.17,5.45,trim)
  fronts.forEach((front,i)=>{
    for(let u=-1.5;u<=1.5;u++){
      front.box(u*1.49,14.01,-.107,.654,.596,.425,wall)
      front.box(u*1.49,14.36,-.107,.77,.114,.51,trim)
    }
    const x=i===0?-.72:0
    belfry(front,x)
    for(const k of sides){
      for(let j=0;j<25;j++){
        const w=j%2?.53:.35
        front.box(k*((i%2?2.595:2.54)-w/2),(j+.5)*.506,.009,w,.493,.064,j%4?stone:honey)
      }
    }
  })
  light(fronts[3],'west',0,1.49,2.06,3.16,3,0)
  // West dial below the bell-stage string in Taunt POX0115689 (1895)
  // and Simms POX0191343. Treat the marks as gilt, hands illustrative.
  fronts[3].part('dial',{kind:'clock',x:0,y:7.864,width:1.57,height:1.57})
  clock(fronts[3],7.864,.075,.678,{rim:honey,face:'#353739',marks:'#d4b77f'})
  const [stair]=range(face(f,1.69,3.375),'turret',1.69,.78,11.15)
  for(const y of [3.88,7.39])light(stair,'slit-'+y,0,y-.44,.18,.88,1,0,undefined,shade)
  f.box(1.69,11.37,2.98,1.87,.17,1.38,slab,0,0,.75)
  const vane=face(f,-2.26,2.34)
  vane.cyl(0,15.06,0,.064,.235,1.39,honey,8)
  vane.cyl(0,16.06,0,.029,.047,1.47,iron,8)
  vane.ball(0,15.82,0,.092,.094,.091,'#b9904e')
  for(const a of [0,pi/2])vane.box(0,16.057,0,1.22,.047,.048,iron,a)
  vane.box(0,16.49,0,1.36,.053,.058,iron)
  for(const k of sides){
    vane.beam(.37,16.49+.132*k,0,.69,16.49,0,.072,iron)
    vane.beam(-.69,16.49+.156*k,0,-.38,16.49,0,.086,iron)
  }
}

// Close the spandrels to the same arch that defines the opening. The
// south porch has a low arched lintel rather than the north shaft order.
function porch(s,north,d){
  const h=north?3.2:2.69,r=north?.78:.82,spring=1.96,rise=north?1.04:.46
  const model=fabric(s,north?'north-porch':'south-porch',3.38,d,h)
  const f=model.elevation('entrance',s)
  f.block(0,-d/2,3.38,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,3.38,1.89,slab,stone)
  for(const j of sides){
    f.beam(j*1.76,h,.13,0,h+1.99,.13,.151,trim)
    f.box(j*(1.69+r)/2,(h-1)/2,-d/2,1.69-r,h+1,d,wall)
  }
  f.box(0,(h-1)/2,-(d+.2)/2,2*r,h+1,d-.2,wall)
  f.box(0,(h+spring+rise)/2,-.1,2*r,h-spring-rise,.2,wall)
  if(north){
    const quad=mouldings(f),paint=new T.Color(stone)
    const head=archPath(0,spring,r,rise,true,12)
    for(let i=1;i<head.length;i++){
      const [x,y]=head[i-1],[u,v]=head[i]
      quad(paint,[x,y,0],[u,v,0],[u,spring+rise,0],[x,spring+rise,0])
    }
    portals({stone:trim,trim:honey})(f,{id:'plank-door',width:2*r,height:spring+rise,spring})
    const shaft=retain(f,'north-porch-shafts')
    for(const j of sides){
      const x=j*1.056
      shaft.cyl(x,1.02,.192,.099,.099,1.66,honey,12)
      for(const [y,r,R,h] of [[.093,.191,.191,.186],[.224,.12,.172,.076],
        [1.764,.124,.124,.052],[1.849,.161,.105,.118],[1.942,.173,.173,.069]])
        shaft.cyl(x,y,.192,r,R,h,trim,12)
    }
    f.box(0,.015,.152,1.851,.125,.473,honey)
    f.box(0,h+2.18,0,.135,.78,.16,trim)
    f.box(0,h+2.31,0,.54,.136,.16,trim)
  }else{
    const sill=gradedSill(f,0,r*2)
    historicDoor(f,{id:'plank-door',sill,width:2*r,height:spring+rise-sill,
      head:'round',rise,z:-.109,boards:11,paint:'#56402c',trim,
      profile:[[0,-.121],[0,.048],[.066,.117],[.213,.117],[.265,.044],[.265,-.031]]})
    f.box(0,sill-.126,.066,1.939,.246,.389,stone)
  }
}

// The short C15 south light has five cusps to each head but a
// rectangular label (NHLE 1183324; POX0115689). Cut the three lights
// through a common plate, leaving the two upper corners blind.
function cinquefoil(s){
  const x=2.96,width=2.21,h=2.28
  s.opening({id:'cinquefoil',x,y:1.74+h/2,width,height:h,kind:'square',lights:3,
    bars:0,glass,trim:dress},()=>{
    const g=placed(s,x,0,0,1.74),w=width/2,r=.295
    const screen=stoneTrace(mouldings(g,700)),glaze=stoneTrace(glassFaces(g,701))
    const mouths=[-.692,0,.692].map(u=>[[u-r,.09],...cuspedHead(u,1.731,r,.445,5),[u+r,.09]])
    screen.plane(new T.Color('#c9b696'),0,[[-w,0],[-w,h],[w,h],[w,0]],mouths)
    for(const cut of mouths){
      const throat=insetContour(cut,.024)
      screen.bevel(new T.Color(trim),cut,0,throat,-.065)
      screen.bevel(new T.Color(stone),throat,-.065,throat,-.134)
      glaze.plane(new T.Color(glass.tint),-.134,throat)
      diamondQuarries(g,throat,{z:-.12,pitch:.18})
    }
    g.box(0,-.031,.031,width+.12,.111,.197,honey)
  })
  hoodMould(s,{x,spring:4.13,radius:1.24,drop:.39,colour:trim})
}

// Kelly's 1895: three lights to the east of the chancel. Bill
// Nicholls, Geograph 8173949 (2023) for surviving stone divisions.
// Three cinquefoils sit below an arched rail. The outer pairs divide
// into a narrow trefoil and a small wedge at the spring.
function chancelEast(f){
  const width=2.98,height=4.065,sill=1.16,rise=1.69,spring=height-rise
  const holes=[]
  function opening(x,r,y,h,base,foils){
    holes.push({mouth:[[x-r,base[0]],...cuspedHead(x,y-h,r,h,foils),[x+r,base[1]]],maxBevel:.019})
  }
  opening(0,.402,2.58,.374,[.108,.108],5)
  for(const k of sides){
    opening(k*.959,.394,2.58,.374,[.108,.108],5)
    opening(k*.227,.166,3.789,.256,k<0?[2.583,2.732]:[2.732,2.583],3)
    opening(k*.736,.156,3.352,.293,k<0?[2.732,2.583]:[2.583,2.732],3)
    holes.push({mouth:[[k*1.03,2.732],[k*1.03,3.052],[k*1.19,2.816],
      [k*1.24,2.66]],maxBevel:.012})
  }
  f.opening({id:'perpendicular',kind:'tracery',x:0,y:sill+height/2,width,height,lights:3,rise,bars:0,
    glass,trim:dress},()=>piercedTracery(placed(f,0,0,0,sill),{width,height,rise,spring,holes},
    {wall,stone:'#c9b696',trim,glass,pitch:0,depth:.139}))
  const bars=retain(f,'east-saddles')
  for(const x of [-.959,0,.959]){
    for(const y of [.59,1.06,1.53,2])bars.box(x,sill+y,-.116,.777,.026,.023,iron)
  }
  f.box(0,sill-.062,.046,width+.221,.145,.237,honey)
  hoodMould(f,{spring:sill+spring,radius:width/2+.11,rise:rise+.11,pointed:true,colour:trim})
}

export function church(g){
  const f=site(0,0,-15106.35,-1089.85,.300)
  tower(f)
  range(face(f,10.29,3.17),'nave',15.5,6.34,6.11,2.93)
  const [south,east,north]=range(face(f,23.11,2.895),'chancel',10.14,5.79,5.26,2.76)
  chancelEast(east)
  east.box(0,8.38,0,.123,.717,.143,trim)
  east.box(0,8.463,0,.438,.12,.143,trim)
  for(const x of [-3.32,0,3.32])light(north,'lancet-'+x,x,1.46,.68,2.84,1,.71)
  light(south,'plate',-3.17,1.34,1.86,3.15,3,.92,'geometric')
  for(const x of [-.79,3.54])light(south,'lancet-'+x,x,1.53,.64,2.7,1,.67)
  const sill=gradedSill(south,1.47,1.07)
  south.door({id:'priest-door',kind:'boarded',x:1.47,sill,width:1.07,height:2.12,paint:'#56402c',trim})
  hoodMould(south,{x:1.47,spring:2.2+sill,radius:.605,drop:2.2,colour:trim})

  const [,ne,n,nw]=range(face(f,10.29,-3.17),'north-aisle',15.5,5.89,5.63,2.65)
  const order=gothicOrder(n,{style:'decorated'})
  decorated(order,ne,[0],3.04,4)
  decorated(order,nw,[0],2.43,3)
  decorated(order,n,[-5.99,-2.53,5.62],1.63,2)
  order.finish()
  for(const x of [-4.17,-.96,3.66])buttress(face(n,x,.91),x)
  for(const j of sides)buttress(face(n,j*8.24,.49,j*pi/4),j>0?'west':'east')
  porch(face(n,1.33,3.45),true,3.45)

  const [s,se,,sw]=range(face(f,10.29,7.96),'south-aisle',15.5,4.79,5.63,2.65)
  const trefoil={rise:.442,cusps:3}
  order.window(se,{id:'three-light',sill:1.23,width:2.15,height:3.95,rise:1.16,
    wall,glass,design:{lights:[trefoil,trefoil,trefoil]}})
  light(sw,'three-light',0,1.23,2.15,3.95,3,1.16,'intersecting')
  for(const x of [-6.51,6.63])order.window(s,{id:'lancet-'+x,x,sill:1.83,width:.51,
    height:2.27,rise:.46,jamb:.075,wall,glass,design:{rise:.309,cusps:3}})
  cinquefoil(s)
  order.finish()
  porch(face(s,-1.34,3.69),false,3.69)
  churchyard(g,f)
}

// Taunt POX0115689 (1895): plain iron uprights, narrow opening
// towards the pond. Show both leaves turned in for passage. The
// other gates, pins and arrangement of the double rails are inferred.
function yardGate(a,b,A,B){
  const f=run(a,b,A,B),axis=1.211,pivot=axis-.21,span=pivot-.021
  for(const k of sides){
    const x=k*axis
    boundary([f.point(k*f.w/2,0),f.point(x,0)],.98)
    masonry(f,x,.401,0,.418,1.546,.437,honey)
    f.box(x,1.186,0,.51,.116,.524,trim)
    f.cyl(x,1.279,0,.127,.337,.096,stone,4,0,0,pi/4)
    f.obstacle(x,0,.428,.441)
    const gate=face(f,k*pivot,.226,-pi/2+k*.72),bars=retain(gate,'yard-gate')
    for(const y of [.245,.879,1.027])bars.box(span/2,y,0,span,.04,.036,iron)
    for(let j=0;j<=7;j++){
      const w=j===0||j===7?.042:.022
      bars.box(j*span/7,.626,0,w,.994,w,iron)
    }
    for(const y of [.246,.971])gate.cyl(0,y,0,.047,.047,.133,iron,7)
    gate.obstacle(span/2,0,span,.069)
  }
}

// OS dotted walk to the southern wall. WODC pp.3–5, 7–8, nos.
// 18/80–87. Use the catalogue distances from the fabric for the
// listed monuments. Remaining stones, gate piers and growth inferred.
function churchyard(g,f){
  // The west entrance and bend around the tower are inferred from the approaches.
  const west=[[-15127.4,-1074],[-15116.6,-1091],[-15109.8,-1100.5],[-15102,-1111.3]]
  const east=[[-15100,-1111.5],[-15088,-1104],[-15079,-1096.5],[-15063.75,-1082],
    [-15078,-1070.4],[-15089.83,-1057.23],[-15099,-1048.15]]
  parcel([...west,...east],lawn)
  boundary([west[0],[-15117.5,-1089.6]])
  yardGate(-15117.5,-1089.6,-15115.6,-1092.4)
  boundary([[-15115.6,-1092.4],west[2],[-15103.8,-1108.8]])
  yardGate(-15103.8,-1108.8,...west[3])
  // OS SP3507: the Manor House forms the south-east boundary here.
  // Return from the last pier to the blind strip 2.10 m right of the rear door.
  boundary([west[3],...east.slice(0,-1)])
  boundary([east.at(-1),[-15101.6,-1048.8]])
  yardGate(-15101.6,-1048.8,-15104,-1051.2)
  boundary([[-15104,-1051.2],west[0]])
  path([f.point(8.96,-12.51),[-15095,-1100.5],[-15102.8,-1110.1],[-15105,-1112]],1.54)
  path([[-15119,-1093],west[1],[-15112,-1087],[-15109,-1082],
    [-15104,-1076],[-15102,-1074]],1.33)
  path([f.point(8.95,11.65),[-15102,-1074],[-15102.8,-1050],[-15107,-1045.8]],1.46)
  // A line of upright stones along the north wall in Taunt, including
  // the pale pair beside the porch. Keep the approach between them.
  for(const [x,z,h,w] of [[1.88,-9.54,1.17,.55],[4.36,-10.96,1.54,.68],
    [6.42,-12.02,1.36,.56],[10.87,-12.88,1.57,.73],[11.94,-12.93,1.61,.72],
    [16.87,-10.99,1.16,.52],[19.87,-10.08,1.25,.56]]){
    const p=site(0,0,...f.point(x,z),.3)
    p.box(0,(h-w/2-.29)/2,0,w,h-w/2+.29,.134,trim)
    p.cyl(0,h-w/2,0,w/2,w/2,.132,trim,16,0,pi/2)
    p.box(0,.053,0,w+.18,.243,.338,stone)
    p.obstacle(0,0,w+.18,.338)
  }
  // C14 cross slab (NHLE 1052421) and six limestone chests. Ballow
  // and Kelly have panelled sides, the 1718/1731 chest reeded ends.
  const slab=site(0,0,...f.point(14.3,-10.42),.300)
  slab.box(0,.033,0,1.84,.146,.667,stone)
  slab.box(0,.119,0,1.48,.032,.092,trim)
  slab.box(-.44,.119,0,.089,.032,.47,trim)
  for(const [x,z,kind] of [[24.3,11.4,0],[21.7,8.95,0],[11.91,9.74,2],
    [3.62,13.69,1],[1.88,16.09,1],[3.29,26.14,0]]){
    const p=site(0,0,...f.point(x,z),.300)
    masonry(p,0,.476,0,1.76,.837,.814,stone)
    for(const y of [.157,.883])p.box(0,y,0,1.91,.121,.959,honey)
    for(const y of [.055,.991])p.box(0,y,0,2.01,.104,1.031,trim)
    if(kind)for(const k of sides){
      p.box(0,.521,.419*k,1.23,.57,.074,trim)
      p.box(0,.521,.443*k,1.11,.456,.049,stone)
      for(const j of sides){
        p.box(j*.756,.521,k*.419,.172,.604,.066,honey)
        if(kind===2)for(let i=-1;i<=1;i++)p.cyl(j*.756+i*.06,.521,k*.452,.031,.031,.612,trim,6)
      }
    }
    p.obstacle(0,0,2.01,1.03)
  }
  // Paired stones adjoining the path (NHLE 1052423), the second
  // dated 1696 beneath a scrolled pediment.
  for(const [x,z,high] of [[-15099.7,-1068.2,false],[-15099.7,-1067.1,true]]){
    const p=site(0,0,x,z,.300-pi/2)
    p.box(0,.434,0,.74,1.21,.164,stone)
    if(high){
      p.box(0,.555,.089,.581,.746,.056,honey)
      p.box(0,.555,.119,.502,.668,.033,stone)
      for(const k of sides)p.beam(k*.39,1.03,0,k*.132,1.249,0,.133,honey)
      p.ball(0,1.119,.043,.122,.163,.108,trim)
    }else p.cyl(0,1.016,0,.37,.37,.164,stone,14,0,pi/2)
    p.obstacle(0,0,.74,.18)
  }
  for(const [x,z,n] of [[-15119,-1080,5],[-15115,-1078,7],[-15098,-1074,5],
    [-15093,-1075,7],[-15088,-1072,4],[-15085,-1076,5],[-15079,-1077,4],[-15074,-1081,3]]){
    for(let i=0;i<n;i++){
      const p=site(0,0,x+.23*Math.sin(i+x),z+1.67*i,.300)
      const h=.76+.13*((i-z)%5),w=.296+.03*Math.cos(x+i)
      p.box(0,h/2-.14,0,.178,h+.28,2*w,honey)
      if(i%3)p.cyl(0,h,0,w,w,.176,honey,14,pi/2)
      else p.box(0,h,0,.203,.089,2*w+.095,trim)
      p.obstacle(0,0,.178,2*w)
    }
  }
  for(const [x,z,h] of [[-15112.4,-1096,7.41],[-15118,-1085,6.32],[-15114,-1072,5.76],
    [-15082,-1070,6.91],[-15077,-1091,5.41]])tree(g,x,z,h,0,true)
  broadleaf(g,-15108,-1069,5.55,true)
  broadleaf(g,-15067,-1082,8.15)
}
