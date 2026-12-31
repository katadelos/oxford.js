import {broadShopFronts as corners} from '../../survey/castleSurvey.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {throughPassage} from '../../architecture/passage.js'
import {brick,face,gradedSill,iron,pi,run,sides,slate,stack} from '../../architecture/range.js'
import {joinedGable} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {hoodMould} from '../../architecture/hood.js'
import {recessedEntrance} from '../../architecture/entrance.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {carving} from '../../architecture/ornament/relief.js'
import {aclandGarden,chambers,cottage,freebornWing,prichardWing} from './theatreCourts.js'
import {retain} from '../../core/placement.js'

// 1905. W.A. Pantin, Oxoniensia II (1937), fig.29, pls XIV–XVI.
// Keep the surveyed pavement stations. In Pantin's numbering 38 takes
// the old Freeborn pair, 41 is the annexe of Acland House. The Oxford
// History directory tables group 39–41. Later shop fittings are excluded.
const chalk='#e6ddc7',cream='#d8c8a9',ochre='#b49b7e',oak='#473629',blue='#2a3e49'
const lime=material('render','#d9ceb5'),stone=material('ashlar','#cbb697')
const tawny=material('brick','#995e4b'),buff=material('render','#c6ad8f')
const pearl=material('render','#c6bfb0'),umber='#5d4334',tile='#795344'
const ovolo=stockSection('broad-ovolo',[[-.5,-.5],[.014,-.5],[.014,-.41],[.08,-.39],
  [.104,-.29],[.136,-.232],[.224,-.181],[.344,-.164],[.344,-.119],[.421,-.119],
  [.421,-.18],[.486,-.18],[.5,-.149],[.5,.162],[.473,.22],[.05,.5],[-.5,.5]])
const drip=ovolo(stone)
function plot(i,no,depth,eaves,rise,wall,source,cover=slate){
  return {id:'broad-street/'+no,period:1905,from:corners[i],to:corners[i+1],wall,
    depth,eaves,roof:{rise,cover},source:'Pantin (1937), fig.29, pls XIV–XVI. Oxford History, Broad Street north, directory tables. '+source,
    inferred:'Heights and depths fitted to photographs and plot widths. Rear lights, joinery, colour, display stock and lettering estimated.'}
}
function light(f,id,x,y,width,height,lights=3,rows=4,paint=chalk,kind='sash'){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:material('paint',paint)})
}
function door(f,id,x,paint,width=1.071,fanHeight=.421,sill=.152,height=2.165,trim=cream){
  const step=gradedSill(f,x,width,sill)
  f.door({id,x,paint,trim,width,sill:step,height,fanHeight,fanlight:'square'})
  if(step>.214)f.box(x,step-.19,.184,width+.279,.165,.609,stone)
  // Pull, escutcheon, and screws on the fixed frame, clear of the leaf.
  const b=carving(f,{x:x+width/2+.062,y:step+1.326,z:.052,colour:'#aa8751',range:48})
  b.block(0,0,0,.071,.123,.014,.006)
  for(const k of sides)b.oval(0,k*.044,.015,.005,.005,.003,7)
  b.oval(0,0,.021,.021,.021,.015)
}
function head(f,x,y,width,col=drip){
  f.box(x,y+.084,.047,width+.267,.168,.281,col)
}
function crown(f,h,wall,up=.504){
  f.box(0,h-.186,.058,f.w,.191,.281,drip)
  f.box(0,h+.011,.071,f.w,.208,.406,drip)
  if(up){
    f.box(0,h+.083+up/2,-.054,f.w,up,.271,wall)
    f.box(0,h+.131+up,-.049,f.w,.098,.376,ovolo('#938977'))
  }
}
function pipe(f,x,h,foot=.158){
  downpipe(f,{radius:.042,path:[[x,h-.526,.148],[x,h-.817,.148],[x,h-1.014,.088],
    [x,foot+.114,.088],[x,foot,.219]]})
}
function dormers(house,xs,width){
  const ds=xs.map(x=>streetDormer(x,house,{width,maxRise:.248,maxHeight:1.034,z:-.63}))
  house.roof.crossings=ds.map(d=>d.wing)
  const p=streetRange(house)
  ds.forEach((d,i)=>d.build(p.model,p.front,i))
  return p
}
function back(r,rows,xs,exit){
  for(const [j,y] of rows.entries())for(const [i,x] of xs.entries()){
    if(!j&&i===exit)door(r,'yard',x,oak,.899,.265,.111,2.035)
    else light(r,'back-'+j+'-'+i,x,y,1.042,j===rows.length-1?1.276:1.554,2,3,cream)
  }
}
function rail(f,x,y,w,projection){
  const p=retain(f,'window-guard')
  for(const h of [y+.043,y+.408]){
    p.box(x,h,projection,w,.027,.035,iron)
    for(const k of sides)p.box(x+k*(w-.022)/2,h,projection/2,.024,.032,projection,iron)
  }
  const n=Math.round(w/.153),r=w/n
  const g=carving(f,{x,y,z:projection,colour:iron,range:90})
  for(let i=0;i<n;i++){
    const u=r*(i+.5)-w/2
    g.tube([[u,.046,0],[u-r*.388,.178,0],[u,.406,0],[u+r*.388,.178,0]],.009,
      {section:[[-1,-.7],[1,-.7],[1,.7],[-1,.7]],loop:true})
    p.box(x+u,y+.226,projection,.012,.357,.014,iron)
    p.ball(x+u,y+.193,projection,.023,.033,.022,iron)
  }
}
// POX0110766 (F.A. Bellamy, 1900): three superposed triples, the
// hoods framed as little triangles. Only the lowest light has an apron.
// The pub projects in front of No.36. Pantin p.197 places the stair at
// the NE corner and gives it a single room and a transverse pair of gables.
function coach(){
  const house=plot(11,35,7.18,8.116,2.885,lime,'POX0110766. Pantin p.197. Coach & Horses.',tile)
  const w=run(...house.from,...house.to).w,h=house.eaves
  const gable=joinedGable(house,{id:'south-gable',x:0,width:3.912,z:.118,rise:2.748,coping:oak})
  house.roof.crossings=[gable.wing]
  house.gableEnds=[1]
  const {front:f,ends}=streetRange(house),side=ends[1],attic=gable.build(f)
  for(const [i,[b,y,ht]] of [[f,4.128,1.307],[f,6.452,1.292],[attic,8.665,.915]].entries()){
    const width=i===2?1.32:1.523
    light(b,'triple-'+i,0,y,width,ht,3,4,oak,'casement')
    for(const k of sides){
      b.box(k*width*.167,y,.005,.064,ht,.133,oak)
      b.box(k*(width/2+.039),y,.032,.079,ht+.064,.165,oak)
      b.beam(k*.397,y+ht/2+.128,.086,0,y+ht/2+.52,.086,.081,oak)
    }
    head(b,0,y+ht/2,width,ovolo(oak))
    b.box(0,y-ht/2-.072,.051,width+.199,.096,.236,oak)
  }
  for(const k of sides){
    f.box(k*.703,3.198,.078,.112,.418,.172,oak)
    f.beam(k*.709,3.295,.089,k*.821,3.044,.089,.074,oak)
  }
  f.box(0,3.16,.068,1.38,.364,.134,umber)
  f.sign('COACH & HORSES',0,3.158,.139,1.294,.217,umber,'#e3c38b')
  for(const a of [f,side]){
    const centre=a===f?0:-.943
    for(const [l,r] of [[-a.w/2,centre-.558],[centre+.558,a.w/2]]){
      const n=Math.round((r-l)/.55),dx=(r-l)/n
      for(let i=0;i<n;i++){
        const x=l+(i+.5)*dx
        a.box(x,.409,.013,dx-.012,.552,.076,material('wood',umber))
        a.box(x,.412,.053,dx-.086,.452,.018,ovolo(oak))
      }
      for(const y of [.109,.757])a.box((l+r)/2,y,.036,r-l,.126,.178,y<.2?stone:ovolo(oak))
    }
    for(const y of [2.776,2.916])a.box(0,y,.036,a.w,.126,.178,ovolo(oak))
  }
  for(const k of sides){
    const x=k*1.308
    light(f,'bar-'+k,x,1.721,1.482,1.743,3,3,oak,'fixed')
    f.box(x,2.263,.027,1.537,.069,.132,oak)
    for(const j of sides)f.box(x+j*.791,1.721,.044,.1,1.785,.194,oak)
  }
  door(f,'public-bar',0,oak,.956,.401,.116,2.086,oak)
  const d=side.w
  door(side,'parks-entry',-.943,oak,.982,.423,.131,2.075,oak)
  for(const x of [-2.374,.646,2.275]){
    light(side,'return-'+x,x,1.697,1.278,1.704,2,3,oak,'fixed')
    for(const [i,y] of [4.147,6.426].entries())light(side,'chamber-'+x+'-'+i,x,y,1.113,1.389,2,3,umber)
  }
  light(side,'stair',.082,h+1.041,1.276,1.126,2,3,oak,'casement')
  // Pantin fig.29. The stair wall is shared with 2 Parks Road.
  stack(f,.611,10.549,-d/2,4,brick)
  pipe(f,w/2-.14,8.217)
}

// At No.36 the attic is tucked behind a high false eaves. The 1900
// 'to let' case precedes Beveridge's 1905–10 antique and fine art shop.
function beveridge(){
  const house=plot(10,36,7.18,8.116,2.885,buff,'POX0110766. Pantin p.197. James Beveridge.',tile)
  house.frontDepth=.82
  house.roof.parapet=true
  const {front:f,rear}=dormers(house,[.073],1.364)
  crown(f,house.eaves,house.wall,.366)
  recessedShop(f,{id:'fine-art',setback:.584,width:f.w-.17,
    shop:{name:'J. BEVERIDGE',number:36,entry:-1,lights:3,tint:'#403632',trade:'antiques',
      displayTrades:['prints','antiques']}})
  for(const k of sides){
    const x=k*.918
    light(f,'lower-'+k,x,4.825,.944,1.529,2,3,cream)
    light(f,'upper-'+k,x,7.02,.889,1.171,2,2,cream)
    head(f,x,5.589,.944)
    rail(f,x,3.971,1.127,.199)
  }
  back(rear,[1.6,4.544,6.95],[-.814,.928],0)
  stack(f,-.424,10.955,-3.59,3,brick)
}

// Bellamy shows the two early canted pairs at 37. Pantin XV B has
// Counsell's left entrance and three consulting-room lights. Date of
// the ground alteration within his 1903–34 tenancy is uncertain.
function surgery(){
  const house=plot(9,37,9.911,9.923,1.849,pearl,'POX0110766 and Pantin XV B. Counsell from 1903.')
  const {front:f,rear}=mitredRange({...house,previous:corners[8],rightBoundary:normal(10,1)})
  crown(f,house.eaves,house.wall,.238)
  const dark='#504034'
  f.course({y:.495,z:.037,height:.931,depth:.151,material:tawny})
  f.course({y:2.744,z:.046,height:.334,depth:.193,material:material('wood',dark)})
  door(f,'surgery',-1.794,dark,1.056,.394,.127,2.065,dark)
  for(let j=0;j<3;j++){
    const x=-.513+1.154*j
    light(f,'consulting-'+j,x,1.71,.88,1.631,2,3,dark)
    for(const k of sides)f.box(x+k*.461,1.71,.013,.058,1.714,.134,dark)
    f.box(x,.817,.041,1.04,.127,.193,ovolo(dark))
  }
  for(const k of sides){
    const x=k*1.251
    for(const [i,y] of [4.051,6.36].entries()){
      f.bay({id:'canted-'+k+'-'+i,x,width:1.937,frontWidth:1.183,projection:.293,
        lights:2,columns:1,returnColumns:1,rows:3,mullion:.048,
        tiers:[{y,height:i?1.51:1.731}],surround:cream,trim:chalk})
    }
    light(f,'upper-'+k,x,8.767,.893,1.576,3,4)
    head(f,x,9.555,.893)
  }
  back(rear,[1.652,4.248,6.543,8.806],[-1.079,1.125],1)
  stack(f,-.61,11.804,-4.957,5,brick)
}
// Return perpendicular to the adjoining straight plot at a shared jamb.
function normal(i,k){
  const [x,z]=corners[i],a=k<0?i:i+1,[u,v]=corners[a-1],[X,Z]=corners[a]
  return [x+Z-v,z-X+u]
}
function freeborn(){
  const house=plot(8,38,10.194,10.878,1.832,lime,'POX0110766, POX0066153. Pantin p.196, opposed stairs and stacks.')
  const {front:f,rear}=mitredRange({...house,leftBoundary:aclandEnd(8),next:corners[10]})
  const paint='#524738'
  crown(f,house.eaves,house.wall,.468)
  f.course({y:1.399,height:3.157,depth:.124,material:material('wood',paint)})
  f.box(0,2.984,.049,f.w,.147,.299,drip)
  door(f,'house',.499,paint,.977,.423,.259,2.158,paint)
  for(const [i,x] of [-1.846,-.715,1.667].entries()){
    light(f,'ground-'+i,x,1.623,.873,1.678,2,3,paint)
    for(const k of sides)f.box(x+.471*k,1.597,.041,.067,1.861,.139,paint)
  }
  for(const k of sides){
    const x=1.324*k
    for(const [j,[y,h]] of [[4.364,1.967],[7.226,1.867],[9.729,1.322]].entries()){
      light(f,'front-'+k+'-'+j,x,y,1.118,h,3,j===2?3:4,umber)
      if(j!==2){
        head(f,x,y+h/2,1.118)
        rail(f,x,y-h/2-.065,1.313,.237)
      }
    }
    for(const z of [-3.15,-7.51])stack(face(f,k*2.084,z,pi/2),0,12.14,0,2,brick)
  }
  back(rear,[1.56,4.363,7.185,9.69],[-1.691])
  freebornWing(f)
  pipe(f,2.338,10.757)
}

// POX0066153, looking west. One first-floor guard runs past BOTH
// entrances but is broken into panels at each pier. The five awning
// hoods at the top stay separate. Pantin fig.33 shows the outer lobby
// one bay back from the main wall. The architrave hides the step.
function aclandEnd(i){
  const [x,z]=corners[i],[u,v]=corners[6],[X,Z]=corners[8]
  return [x+Z-v,z-X+u]
}
function acland(){
  const spec=plot(6,'39-41',9.424,9.486,3.204,lime,'POX0066153. Pantin fig.33, pl.XVI A. W.B. Skene, 1902–10.')
  spec.to=corners[8]
  spec.frontDepth=.919
  spec.roof.parapet=true
  // Plate XV A: larger dormer over the former Duke of York at No.41.
  const {front:f,rear}=dormers(spec,[-5.337,-.275,2.034,4.467],1.603)
  const green='#36423b',w=f.w
  crown(f,spec.eaves,spec.wall,.713)
  f.course({y:3.284,z:.078,height:.417,depth:.222,material:stone})
  f.box(0,3.469,.046,w,.154,.306,drip)
  f.box(0,6.473,.046,w,.118,.242,drip)
  const axes=[-5.293,-3.037,-.242,2.056,4.584]
  for(const [i,x] of axes.entries()){
    light(f,'drawing-'+i,x,4.861,1.293,2.416,3,5,green)
    const y=7.955,h=2.067
    light(f,'upper-'+i,x,y,1.293,h,3,4,green)
    head(f,x,y+h/2,1.324)
    for(const k of sides)f.box(x+k*.75,8.858,.066,.101,.354,.194,ovolo(cream))
    if(i===1||i===4){
      const level=gradedSill(f,x,1.6,.107)
      recessedEntrance(f,{x,id:i===1?'service':'visitors',width:1.915,top:3.076,
        setback:i===1?.394:.726,wall:stone,
        threshold:{level,thickness:.143,material:stone,projection:.154},
        door:{id:'door',width:1.37,sill:level+.118,paired:true,fanlight:'square',fanHeight:.462,height:2.242,paint:green,trim:umber}})
      for(const k of sides){
        f.box(x+k*1.01,1.557,.07,.139,3.106,.192,stone)
        for(const v of [.242,2.896])f.box(x+k*1.01,v,.094,.216,.194,.283,drip)
      }
    }else light(f,'study-'+i,x,1.72,1.441,2.389,3,4,green)
  }
  const r=retain(f,'acland-balcony'),span=w-.448,n=36
  r.box(0,3.553,.172,span,.098,.503,stone)
  for(const y of [3.654,4.235])r.box(0,y,.391,span,.032,.043,iron)
  const g=carving(f,{z:.39,colour:iron,range:90})
  for(let i=0;i<=n;i++){
    const x=span*(i/n-.5),pier=i%6===0
    r.box(x,3.933,.391,pier?.036:.019,.669,.033,iron)
    if(pier){
      r.box(x,4.238,.197,.04,.034,.393,iron)
      r.ball(x,4.297,.391,.043,.062,.043,iron)
      continue
    }
    for(const k of sides)g.tube([[x,3.67,0],[x+.068*k,3.794,0],[x+.131*k,3.945,0],
      [x+k*.085,4.076,0],[x,4.213,0]],.009,{steps:4})
    g.oval(x,3.942,0,.032,.049,.016,7)
  }
  pipe(f,w/2-.187,9.526)
  back(rear,[1.793,4.899,7.957],[-5.16,-3.231,5.045],0)
  aclandGarden(f)
  stack(f,-1.911,12.761,-4.713,4,brick)
  stack(f,4.919,12.408,-4.713,3,brick)
  stack(f,-5.926,12.621,-4.713,2,brick)
}

// A small brick interruption. Three-headed arcade below three plain
// sashes, with impost blocks shared between openings (POX0066153).
function victorian(){
  const spec=plot(5,42,9.113,9.698,2.141,tawny,'POX0066153. Pantin p.191, Victorian rebuilding.')
  const {front:f,rear}=mitredRange({...spec,previous:corners[4],rightBoundary:aclandEnd(6)})
  crown(f,spec.eaves,spec.wall,.439)
  for(const y of [1.037,3.421,6.439])f.course({y,z:.031,depth:.155,height:.124,material:stone})
  for(let i=-1;i<=1;i++){
    const x=i*1.281
    for(const [j,y] of [1.87,4.979].entries()){
      const h=j?2.162:2.321
      if(!j&&i===-1){
        f.door({id:'entrance',x,width:.995,sill:.172,height:2.22,fanlight:'round',fanHeight:.492,paint:oak,trim:umber})
      }else light(f,'arched-'+j+'-'+i,x,y,.925,h,2,4,umber,'fan')
      // The door arch starts above the transom, lower than its
      // neighbours. Dress the width of the jamb around the larger leaf.
      const door=!j&&i===-1,radius=door?.593:.546
      const spring=door?.172+2.22+2.22*.093/2.4:y+h/2-.4625
      hoodMould(f,{x,spring,radius,rise:door?.481:.546,drop:j?1.701:1.656,thickness:.117,colour:ochre})
      for(const k of sides)f.box(x+k*radius,spring,.037,.197,.143,.219,drip)
    }
    light(f,'attic-'+i,x,8.082,.963,1.823,2,4,umber)
    head(f,x,8.997,.961)
  }
  back(rear,[1.627,4.912,7.915],[-.965,1.014],1)
  stack(f,-1.388,11.584,-4.557,2,brick)
}

function prichard(){
  const house=plot(4,43,6.081,11.595,2.552,lime,'POX0066153. Pantin fig.32 and p.189, the side door between 43 and 44.')
  const {front:f,rear}=mitredRange({...house,previous:corners[3],next:corners[6]})
  const sash='#463c30'
  crown(f,house.eaves,house.wall,.531)
  for(const y of [3.016,6.053,8.923])f.box(0,y,.025,f.w,.132,.194,ovolo(umber))
  door(f,'oak-passage',-2.108,oak,1.16,.257,.093,2.382,umber)
  for(const k of sides){
    f.box(-2.108+k*.663,2.511,.065,.167,.593,.225,ovolo(umber))
    f.box(-2.108+k*.663,2.726,.119,.192,.101,.301,ovolo(oak))
  }
  light(f,'parlour',.468,1.748,2.011,1.625,6,4,sash)
  // The projecting sashes stack continuously. The three shadow lines
  // level with the strings turn on both cheeks of the bow.
  f.bay({id:'bow',x:.184,projection:.59,width:3.408,frontWidth:1.71,lights:1,
    columns:4,returnColumns:2,rows:4,base:2.921,top:11.722,surround:lime,trim:sash,
    courses:[3.086,6.053,8.923,11.722],tiers:[{y:4.534,height:1.983},
      {y:7.522,height:1.884},{y:10.287,height:1.685}]})
  pipe(f,2.795,11.709)
  back(rear,[7.454,10.164],[-1.284,.903])
  stack(f,-1.077,14.415,-4.051,4,brick)
  prichardWing(f)
}

function abrams(){
  const house=plot(3,44,10.369,12.593,2.071,pearl,'Pantin XIV B. H.E. Abrams (antique furniture, 1890–1906).')
  const {front:f,rear}=mitredRange({...house,frontDepth:.823,leftBoundary:normal(3,-1),next:corners[5]})
  const casework='#423124'
  recessedShop(f,{id:'furniture',setback:.616,width:f.w-.224,shop:{number:44,
    name:'H. E. ABRAMS',entry:-1,tint:casework,trade:'antiques',lights:4}})
  crown(f,house.eaves,house.wall,.382)
  const width=3.201
  for(const [j,y] of [5.125,8.084,11.118].entries()){
    for(const i of [-1,0,1])light(f,'showroom-'+j+'-'+i,i*1.036,y,i?.882:1.054,
      j===2?1.84:2.071,i?2:3,4,casework)
    for(const k of sides)f.box(k*1.573,y,.042,.121,2.394,.175,ovolo(umber))
    f.box(0,y+(j===2?1.035:1.124),.043,width,.193,.316,ovolo(casework))
  }
  for(const y of [6.582,9.676]){
    f.box(0,y,.039,width,.718,.184,material('wood',umber))
    for(const k of sides)f.box(0,y+k*.366,.086,width+.118,.113,.278,ovolo(casework))
  }
  f.sign('ANTIQUE FURNITURE',0,9.811,.14,3.011,.223,umber,'#dfc691')
  f.sign('SHOW ROOMS',0,9.536,.14,2.635,.221,umber,'#dfc691')
  back(rear,[1.805,5.025,8.016,11.131],[-1.292,1.235],0)
  stack(f,1.764,14.351,-5.183,3,brick)
}

// A conjectural display for the electricity company's front office.
// Bell shades with fluted, turned-back rims. The inner surface is
// continuous from the brass gallery to the outside of the lip.
function pendants(f){
  const brass=reliefColour('#ab8954','brass'),z=.361
  const pitch=(f.w-1.784)/5
  f.box(.657,2.539,z,pitch*5,.046,.471,blue)
  for(let i=-2;i<=2;i++){
    const x=.657+i*pitch,y=[1.967,1.831,1.706,1.831,1.967][i+2]
    const size=i%2?.77:1,rose={x,z,range:48,steps:16}
    revolve(f,brass,[[2.468,.005],[2.475,.017],[2.503,.025],[2.51,.053],[2.52,.053]],rose)
    f.cyl(x,(2.522+y)/2,z,.003,.003,2.522-y,'#584434',6)
    f.cyl(x,y-.057,z,.011,.016,.128,'#604126',12)
    revolve(f,brass,[[y-.105,.051],[y-.094,.051],[y-.089,.044],[y-.081,.044],
      [y-.068,.026],[y-.025,.026],[y-.016,.021],[y,.012],[y+.01,.004]],{...rose,creases:[1,3,5]})
    f.ball(x,y-.175,z,.046,.074,.046,'#f6dfb3')
    const shade=reliefColour(i%2?'#c4ccb3':'#ede2c4')
    revolve(f,shade,[[.001,.039],[-.027,.067],[-.044,.121],[-.094,.165],
      [-.157,.182],[-.166,.201],[-.175,.204],[-.176,.198],
      [-.163,.176],[-.097,.16],[-.05,.118],[-.032,.063],[.001,.033]]
      .map(([v,r])=>[y-.099+v*size,r*size]),{x,z,steps:72,range:48,
        radius:(r,a)=>r*(1+Math.cos(a*12)*.056),creases:[6,7]})
    if(i%2){
      // Small fittings set into a sloping board below the pendant.
      const walnut=material('wood','#6d4d34')
      f.box(x,.778,.339,.615,.306,.051,walnut,0,0,-.392)
      f.box(x,.692,.298,.553,.099,.241,walnut)
      for(const k of [-1,0,1]){
        const u=x+k*.181
        f.cyl(u,.798,.38,.062,.075,.074,cream,20,0,pi/2-.392)
        f.cyl(u,.816,.421,.049,.056,.029,umber,20,0,pi/2-.392)
        f.cyl(u,.827,.447,.019,.024,.038,'#aa8447',16,0,pi/2-.392)
        f.box(u,.836,.467,.064,.017,.018,oak,0,.439,-.392)
      }
    }else{
      const h=i?.987:1.103
      revolve(f,brass,[[.639,.141],[.654,.141],[.668,.131],[.691,.119],[.7,.065],
        [.719,.045],[.735,.032],[.746,.022],[h-.045,.017],[h-.026,.032],[h,.032]],
        {...rose,creases:[1,3,6,7,8,9],caps:true})
      revolve(f,shade,[[h-.002,.031],[h+.019,.054],[h+.036,.082],[h+.082,.106],
        [h+.132,.108],[h+.185,.09],[h+.211,.059],[h+.223,.029],[h+.226,.001]],
        {...rose,steps:24,caps:true})
      for(const side of sides){
        const u=x+side*.243
        f.cyl(u,.669,z,.067,.069,.056,cream,16)
        f.cyl(u,.711,z,.031,.041,.042,umber,12)
        f.cyl(u,.742,z,.031,.031,.023,'#b9924e',10)
        f.ball(u,.808,z,.05,.065,.049,'#ddd0ac')
      }
    }
  }
}

// Plate XIV B. Two hipped roofs run back, one over each front room.
// Oxford Chronicle (1904), quoted in Oxford History 45: the electricity
// company moved out of the back premises. Keep the east way to the
// billiard rooms clear under the right sash. The blind spans the case.
function electric(){
  const house=plot(2,45,8.177,12.471,1.736,pearl,'Pantin pp.186–7, pl.XIV B. Oxford Electric Co. Ltd, 1904–10.')
  const s=run(...house.from,...house.to),{w}=s
  const x=w/2-.908,gap=1.411
  const {front:f,rear}=throughPassage(s,{...house,frontDepth:.844},
    {id:'chambers',x,width:gap,height:2.914,cheekWall:stone,
      reveals:[{side:-1,id:'lobby',doors:[{at:3.274,id:'office',width:.962,
        height:2.1,fanHeight:.394,fanlight:'square',paint:blue,trim:cream}]}]})
  roofPlanes(f,{wings:sides.map(k=>({x:k*w/4,y:house.eaves,z:-house.depth/2,
    width:house.depth+.157,depth:w/2,rise:house.roof.rise,hip:w/4,yaw:pi/2})),
    thickness:.122,colour:slate,valleyWidth:.2})
  const width=w-gap-.501
  const office=recessedShop(f,{id:'office-front',x:-gap/2,width,setback:.615,
    shop:{name:'OXFORD ELECTRIC CO. LTD',number:45,entry:-1,tint:blue,lights:5,shelves:0}})
  pendants(office)
  shopBlind(f,{id:'canvas',x:-.256,width:width-1.128,head:[3.013,.2],rail:[2.621,1.617],
    pivot:[2.266,.107],drop:.184})
  hoodMould(f,{x,spring:3.031,radius:gap/2+.078,drop:.381,thickness:.138})
  for(let i=0;i<7;i++){
    const z=-.271-i*1.256
    f.box(x,2.865,z,gap,.102,.114,ovolo(umber))
    for(const k of sides)f.box(x+k*(gap/2-.038),2.807,z,.087,.166,.142,ovolo(ochre))
  }
  for(let i=0;i<4;i++){
    const u=(i-1.5)*1.862
    for(const [j,[y,h]] of [[5.141,2.201],[8.419,2.011],[11.239,1.487]].entries()){
      light(f,'front-'+i+'-'+j,u,y,1.161,h,3,j===2?3:4,umber)
      if(j!==2)head(f,u,y+h/2,1.161)
      for(const k of sides)f.box(u+.638*k,y,.035,.103,h+.154,.116,stone)
    }
  }
  for(const k of sides)for(let i=0;i<23;i++){
    const width=i%2?.343:.243
    f.box(k*(w-width)/2,3.879+i*.374,.024,width,.366,.082,stone)
  }
  crown(f,house.eaves,pearl,.512)
  back(rear,[5.037,8.282,11.264],[-2.636])
  for(const [i,u] of [-.942,1.085,2.584].entries())light(rear,'garret-'+i,u,11.264,1.042,1.276,2,3,cream)
  stack(f,-.05,14.187,-4.052,4,brick)
  chambers(f,x,gap)
}

// Pantin fig.31 and XIV A: saw-tooth rake, three sashes below the
// TWO attics, not a pair of identical vertical stacks. Bevers's dentist's
// premises have a dark boarded ground storey and a door at the east.
function bevers(){
  const spec=plot(1,46,10.578,9.76,2.827,lime,'Pantin fig.31, pl.XIV A. E.A. Bevers.',tile)
  const w=run(...spec.from,...spec.to).w
  const gables=sides.map(k=>joinedGable(spec,{id:'gable-'+k,x:k*w/4,z:.122,
    width:w/2,rise:1.976,coping:umber}))
  spec.roof.crossings=gables.map(g=>g.wing)
  spec.eavesTrim=false
  const {front:f,rear}=streetRange(spec)
  for(const [i,g] of gables.entries()){
    const t=g.build(f)
    light(t,'garret',0,10.294,1.033,.914,2,3,oak)
    for(const k of sides){
      // Scalloped verge, light fillet behind the cut and a pendant at
      // the central valley. Each scallop is normal to the rake.
      const a=Math.atan2(1.976,w/4)
      const blade=carving(t,{x:k*w/4,y:9.762,z:.054,angle:k>0?pi-a:a,colour:umber})
      const step=Math.hypot(w/4,1.976)/9
      const shape=[[0,.02],[step+.001,.02],[step+.001,-.09],[step*.838,-.117],
        [step*.639,-.18],[step*.5,-.193],[step*.341,-.17],[step*.183,-.119],[0,-.092]]
      for(let n=0;n<9;n++)blade.child(step*n,0,0,1,0).slab(shape.map(([x,y])=>[x,-k*y]),.01,.07,.006)
    }
    const gableHead=carving(t,{y:10.963,z:.091,colour:umber})
    gableHead.oval(0,0,0,.061,.096,.043)
    if(!i)f.box(0,9.824,.158,.139,.566,.146,ovolo(oak))
  }
  for(const x of [-1.771,0,1.771])for(const [i,y] of [4.5,7.519].entries()){
    light(f,'room-'+i+'-'+x,x,y,1.061,1.843,2,2,oak)
    head(f,x,y+.921,1.064,ovolo(cream))
  }
  const dark='#504035'
  f.course({y:1.334,z:.011,height:2.764,depth:.147,material:material('wood',dark)})
  for(let y=.18;y<2.651;y+=.177)f.course({y,z:.071,height:.014,depth:.054,material:oak})
  f.box(0,2.851,.067,w,.205,.284,ovolo(oak))
  door(f,'surgery',1.976,dark,1.041,.403,.135,2.087,dark)
  for(const x of [-1.971,-.787,.398])light(f,'lower-'+x,x,1.641,.934,1.322,3,3,dark)
  back(rear,[1.629,4.425,7.18],[-1.327,1.18],0)
  stack(f,-.582,12.189,-5.289,4,brick)
  stack(f,1.791,12.487,-5.289,3,brick)
}
function allchin(){
  const spec=plot(0,47,10.364,8.523,2.546,lime,'Pantin pp.174–6 and pl.XIV A, enclosed side entry.')
  // At 48 the back line of the taller brick house must stay outside
  // the enclosed lobby. Follow its existing return to the yard.
  const {front:f,rear}=mitredRange({...spec,frontDepth:1.111,leftBoundary:[487.706,15.8165],
    rightBoundary:normal(1,1)})
  crown(f,spec.eaves,lime,.437)
  const step=gradedSill(f,-1.838,1.411,.155)
  recessedEntrance(f,{id:'west-lobby',x:-1.838,width:1.378,top:2.756,setback:.864,wall:buff,
    threshold:{level:step,thickness:.165,projection:.069,material:stone},
    door:{id:'house',width:1.051,height:2.097,sill:step,fanlight:'square',fanHeight:.361,paint:oak,trim:umber}})
  for(const x of [-.248,1.499])light(f,'lower-'+x,x,1.727,1.226,1.284,2,2,umber)
  f.course({y:1.287,z:.013,height:2.831,depth:.138,material:stone})
  f.box(0,2.846,.071,f.w,.177,.261,drip)
  for(const k of sides){
    const x=k*1.23
    for(const [i,y] of [4.324,7.132].entries()){
      const h=i?1.34:1.741
      light(f,'upper-'+i+'-'+k,x,y,1.23,h,2,2,umber)
      head(f,x,y+h/2,1.221)
    }
  }
  back(rear,[1.693,4.342,7.071],[-1.168,1.109],0)
  stack(f,.245,11.367,-5.19,4,brick)
  cottage(f)
}

export function theatreHouses(){
  allchin()
  bevers()
  electric()
  abrams()
  prichard()
  victorian()
  acland()
  freeborn()
  surgery()
  beveridge()
  coach()
}
