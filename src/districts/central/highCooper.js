import {Color} from 'three'
import {face,sides,pi,oak,iron,brick,stack} from '../../architecture/range.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {walfordBacks,cooperBacks} from './highWorks.js'
import {material} from '../../architecture/materials.js'
import {sash,slateRoof,storeyLight} from '../../architecture/streetHouse.js'
import {projection} from '../../architecture/stoneRange.js'
import {column,repeatColumn,plinthRadius} from '../../architecture/classical/orders.js'
import {entablature} from '../../architecture/classical/portico.js'
import {ionicPilaster} from '../../architecture/classical/pilaster.js'
import {placed,retain} from '../../core/placement.js'
import {archPath,section} from '../../architecture/profiles.js'
import {repeatRelief,mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {carving,rosette} from '../../architecture/ornament/relief.js'
import {greenMan} from '../../architecture/ornament/sculpture.js'
import {architrave} from './oldBank.js'

const pale='#e5d8c1',white=new Color(pale),chalk=material('render','#e1d4bd')
const green='#26483d',brass='#b49659'
const none={kind:'projection'}
function rim(f,r,y,h,fill){
  const arc=archPath(0,y,r,h,false,12),draw=mouldings(f,420)
  stoneTrace(draw).plane(new Color(fill),.017,arc)
  section(arc,[[0,0],[0,.075],[.023,.091],[.051,.069],[.09,.073],[.119,.119],[.152,.114],[.167,0]],
    (...p)=>draw(white,...p))
}
function railing(f){
  const w=f.w-.127,n=Math.round(w/.166),z=.924
  const cage=retain(f,'balcony')
  cage.box(0,3.756,.457,w+.179,.093,1.028,iron)
  for(const y of [3.84,4.565,4.684]){
    cage.box(0,y,z,w,.044,.046,iron)
    for(const k of sides)cage.box(k*w/2,y,z/2,.04,.045,z,iron)
  }
  for(const k of sides)for(let j=0;j<6;j++)cage.box(k*w/2,4.23,z*j/6,.029,.889,.029,iron)
  const bars=Array.from({length:n},(_,i)=>({x:w*((i+.5)/n-.5)}))
  repeatRelief(f,bars,g=>{
    const p=carving(g,{z,colour:iron,range:132})
    p.block(0,4.235,0,.025,.888,.028)
    p.tube(Array.from({length:10},(_,i)=>[.052*Math.cos(i*pi/5),4.621+.052*Math.sin(i*pi/5),0]),.011,{loop:true,steps:4})
    for(const k of sides)p.tube([[0,3.984,0],[k*.046,3.904,0],[k*.033,3.857,0]],.014,{steps:4})
  })
  for(let j=0;j<=6;j++)cage.box(w*(j/6-.5),4.232,z,.044,.95,.046,iron)
}

// Oxford History 086_087_in_2018, HE 1047248. Seven Doric shafts,
// with the door in the third intercolumniation. The old upper storey
// projects over the lower sash boxes. Fascia lettering inferred.
function walford(){
  const {model,front:f,rear,ridge}=mitredRange({
    id:'high-street/86-87',period:1901,source:'Oxford History, Walford & Spokes, jewellers and furnishers from 1886. 086_087_in_2018, HE 1047248.',
    inferred:'Rear sash stations and party stack, see University Hall and the light court behind the shop.',
    from:[819.65,254.28],to:[805.4,250.97],depth:12.551,eaves:9.328,
    leftBoundary:[816.0953,269.0801],rightBoundary:[803.8655,258.82146],
    wall:chalk,roof:{...slateRoof,rise:2.842,stacks:[-1],frontFascia:false},bays:3,storeys:[none,none]
  })
  stack(f,ridge[0]+.695,11.992,-12.551/2,3,material('brick',brick))
  for(const [i,x] of [-5.226,-2.531,.423].entries()){
    rear.opening({...sash,id:'attic-'+i,x,y:7.944,width:1.081,height:1.481})
    // High sills leave room to form the gutter above the link.
    rear.opening({...sash,id:'room-'+i,x,y:5.931,width:1.119,height:1.417})
  }
  walfordBacks(rear)
  const pitch=(f.w-1.847)/6
  f.shop({name:'WALFORD  &  SPOKES',tint:oak,trade:'silver',style:'stone',return:'square',
    entry:-pitch/(f.w-1.554),lights:2,spacing:.683})
  const columns=Array.from({length:7},(_,i)=>({x:(i-3)*pitch}))
  const radius=.263,bed=2*plinthRadius(radius)+.026
  repeatColumn(f,columns,{horizon:false,y:.037,z:.893,height:2.879,radius,order:'doric',
    flutes:16,fillet:.074,ratio:.872,colour:'#bba481',trim:'#ccb493'})
  for(const {x} of columns){
    f.box(x,-.076,.893,bed,.226,bed,material('ashlar','#92836b'))
    f.obstacle(x,.873,.55,.581)
  }
  entablature(f,{width:f.w,y:2.899,depth:1.219,height:.743,dentils:.264,colour:'#c6af8b'})
  f.sign('WALFORD  &  SPOKES',0,3.218,1.271,7.973,.297,oak,'#e6ce92')
  const jetty=projection(model,'jetty',face(f,0,.272),{width:f.w,base:6.319,top:9.989,depth:.309,wall:chalk})
  for(const [i,x] of [-4.184,.748,4.385].entries()){
    f.opening({...sash,id:'floor-1-bay-'+(i+1),x,y:4.961,width:1.186,height:2.287,lights:4,rows:6})
    architrave(face(f,x,0),1.192,3.817,6.107,white)
    jetty.opening({...sash,id:'floor-2-bay-'+(i+1),x,y:7.894,width:1.193,height:1.398,lights:4})
    architrave(face(jetty,x,0),1.2,7.19,8.605,white)
  }
  entablature(f,{width:f.w,y:6.167,height:.178,depth:.302,colour:pale})
  entablature(jetty,{width:f.w,y:9.086,height:.289,depth:.133,colour:pale})
}

// The stepped, clipped attic of No. 85 is continuous with the facade,
// above a modillion cornice. 085_in_2018 for the sash and hood schedule.
function parker(premises){
  const wall=material('render','#aebbb3')
  const {model,front:f,rear}=premises({
    id:'high-street/85',period:1901,source:'Elizabeth Parker’s lodgings, 1901 census. Oxford History 085_in_2018.',
    from:[826.27,255.87],to:[819.65,254.28],depth:15.221,eaves:12.731,
    wall,roof:{...slateRoof,rise:2.881,chimney:brick},bays:2,storeys:[sash,sash,sash],
    rearWindows:false,rooms:{bays:3,entrance:1}
  })
  // Only the top floor clears the full-width rear gable.
  for(const [i,k] of sides.entries())
    storeyLight(rear,2,i,{...sash,x:k*f.w/4,y:11.211,width:1.135,height:1.556,lights:2})
  for(const k of sides){
    const g=face(f,k*f.w/4,0)
    for(const [i,y] of [5.13,8.17,11.211].entries()){
      const h=i===2?.898:1.064
      architrave(g,1.32,y-h,y+h,white)
      if(i<2){
        entablature(g,{width:1.813,y:y+h+.09,height:.166,depth:.135,colour:pale})
        for(const j of sides)g.box(j*.741,y+h-.049,.098,.143,.149,.092,pale)
      }
    }
  }
  entablature(f,{width:f.w,y:12.388,height:.341,depth:.192,modillions:.353,colour:'#9ca99f'})
  const attic=projection(model,'attic',face(f,0,.064),{width:3.693,base:12.764,top:14.329,depth:.61,wall})
  for(const k of sides){
    attic.opening({...sash,id:k<0?'east':'west',x:k*.46,y:13.558,width:.842,height:1.179,lights:1,rows:2})
    const g=face(f,0,.065)
    const p=[[k*1.846,13.414],[k*2.538,13.414],[k*1.846,14.329]]
    stoneTrace(mouldings(g,590)).plane(new Color('#aebbb3'),0,p)
    g.beam(k*1.846,14.329,0,k*2.538,13.414,0,.092,'#6f7774')
  }
  attic.box(0,14.349,-.256,3.814,.095,.794,'#6f7774')
}

// Matthison's view of Cooper's shop fixes the two balconies, projecting
// centrepiece and the lettering. The Angel Inn ornament survives above
// the altered ground floor (083_in_2018 and 084_in_2018).
function grocers(premises){
  const grocer={period:1901,source:'Frank and Sarah Cooper, census 1901. Matthison, matthson_cooper_shop. HE 1320571 and 1047292. 083 and 084 in 2018.',
    wall:chalk,bays:2}
  const jars={name:'FRANK  COOPER',font:'roman',tint:green,trade:'jars',style:'oak',shelves:3,spacing:.44}
  const {front:f}=premises({
    ...grocer,id:'high-street/84',from:[833.61,257.6],to:[826.27,255.87],depth:14.382,eaves:12.626,
    roof:{...slateRoof,rise:2.401},shop:{...jars,lights:1},
    storeys:[{...sash,y:5.142,height:2.144,lights:2},sash,sash]
  })
  railing(f)
  for(const k of sides){
    const g=face(f,k*f.w/4,0)
    rim(g,.672,6.246,.613,'#d0a181')
    const wreath=carving(g,{y:6.458,z:.053,colour:'#776447',range:118})
    wreath.tube(Array.from({length:18},(_,i)=>[.202*Math.cos(i*pi/9),.165*Math.sin(i*pi/9),0]),.024,{loop:true})
    for(const j of sides){
      wreath.tube([[0,-.138,0],[j*.356,-.151,0],[j*.482,-.023,0],[j*.32,.062,0],[j*.26,-.018,0]],.021)
      wreath.oval(j*.41,-.018,.023,.074,.096,.028)
    }
    for(const y of [8.118,11.123])architrave(g,1.321,y-(y<10?1.048:.888),y+(y<10?1.048:.888),white)
  }
  entablature(f,{width:f.w,y:9.565,height:.225,depth:.159,colour:pale})
  const posts=[-3.421,-.849,.849,3.421].map(x=>({x}))
  // 084_in_2018 shows dark square dies below the green mouldings.
  // Infer the height, keeping the architrave and doorway on their axes.
  const radius=.236,bed=2*plinthRadius(radius)+.018
  for(const {x} of posts)f.box(x,.028,.685,bed,.396,bed,material('paint','#1f3433'))
  repeatColumn(f,posts,{horizon:false,y:.226,height:2.714,z:.685,radius,order:'corinthian',
    colour:green,trim:brass,flutes:14,ratio:.943})
  entablature(f,{width:f.w,y:3.47,height:.243,depth:.872,dentils:.105,colour:green})
  const {model,front:c}=premises({
    ...grocer,id:'high-street/83',from:[839.67,258.7],to:[833.61,257.6],depth:14.196,eaves:12.868,
    roof:{...slateRoof,rise:2.329},storeys:[none,{...sash,y:8.409,height:1.719,width:1.094},none],
    shop:{...jars,entry:-1}
  })
  railing(c)
  const bay=projection(model,'breakfront',face(c,0,.285),{width:4.879,base:3.739,top:7.538,wall:chalk,depth:.315})
  for(const k of sides){
    const x=k*2.642
    ionicPilaster(placed(c,x,0,0,3.72),{width:.421,height:6.206,depth:.284,flutes:5,colour:pale})
    greenMan(c,{x,y:9.735,z:.293,size:.247,colour:pale})
    c.box(x,11.698,.123,.367,3.867,.249,pale)
    // Blind attic panels retain a recessed plaster face.
    const attic=face(c,k*.992,0)
    architrave(attic,.949,11.353,12.208,white)
    attic.box(0,11.783,.021,.948,.855,.056,'#c7b9a4')
    bay.opening({...sash,id:k<0?'east':'west',x:k*.981,y:5.237,width:.497,height:1.945,lights:1,rows:3})
  }
  bay.opening({...sash,id:'tripartite',x:0,y:5.237,width:1.033,height:1.945,lights:2,rows:3})
  // Return the sill beneath the four shafts. Keep the field below
  // the central sash behind the balcony bars, as in 083_in_2018.
  bay.box(0,4.117,.132,3.112,.16,.362,material('ashlar',pale))
  bay.box(0,3.908,.098,2.996,.258,.238,chalk)
  repeatRelief(bay,[-1.34,-.626,.626,1.34].map(x=>({x})),g=>{
    column(g,{y:4.197,z:.118,height:2.039,radius:.111,order:'ionic',colour:pale,trim:pale})
    rosette(g,{y:6.37,z:.189,size:.132,colour:'#b47e60'})
  })
  entablature(bay,{width:3.13,y:6.251,height:.38,depth:.178,colour:pale})
  rim(bay,.574,6.607,.481,'#ce9d81')
  for(let j=1;j<14;j++){
    const a=pi*j/14
    bay.beam(.092*Math.cos(a),6.608+.075*Math.sin(a),.038,.535*Math.cos(a),6.608+.448*Math.sin(a),.038,.023,pale)
  }
  entablature(c,{width:c.w,y:10.018,height:.513,depth:.212,dentils:.169,colour:pale})
  entablature(c,{width:c.w,y:13.31,height:.266,depth:.137,colour:pale})
}

export function cooperFronts(premises){
  walford()
  parker(premises)
  grocers(premises)
  cooperBacks()
}
