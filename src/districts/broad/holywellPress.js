import {placed} from '../../core/placement.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {run,groundLevel,gradedSill,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {carving,blade} from '../../architecture/ornament/relief.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {hat,coat,parcels} from '../../architecture/drapery.js'
import {books,faceOut,stationery,showCard,prints} from '../../architecture/bookDisplay.js'
import {roofPlanes,roofField,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {stackHead} from '../../architecture/roofs/chimney.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {eavesGutter,pipeSocket} from '../../architecture/roofs/eavesIron.js'
import {downpipe,tiles} from '../../architecture/roofs/rainwater.js'

// Broad Street east c.1905. Minn POX0143922, Bellamy POX0110768
// (1900), POX0555528 during works next door and POX0120030 (1904).
// The south splay has doors under a broad sash and a much smaller
// window tucked hard against the eaves. Taunt POX0128290 and POX0125869
// show the timbered gable, old masonry and four-pot stack in 1902.
// Keep the Press before the 1923–24 incorporation of the Octagon.
// Oxford History, Broad Street east, Hertford 29 and 30. In 1772,
// No.30 measured 8 yd 7 in. The OS north sheet gives 7.4 m here.
// Retain the slight change of angle at the end of the Institute.
const institute=[574.31,12.10],meeting=[578.35,18.31],splay=[580.12,15.36],elbow=[583.71,13.98]
const back=[574.31+8.14*.93852,12.1-8.14*.3452]
const press=[meeting,[579.87,22.28],[582.35,23.54],[585.85,22.08],[587.49,20.11],
  [586.12,16.27],elbow,splay]
const williams=[institute,meeting,splay,elbow,back]
const base=-1.17,slate='#656569'
const paint=tint=>material('paint',tint),wood=tint=>material('wood',tint)
const iron=material('iron','#383736'),lead=material('lead','#787775')
const sandstone=material('ashlar','#b9a78b'),stone=material('ashlar','#d0bf9e')
const brick=material('brick','#985a46'),rough=material('rubble','#b39f82')
const cream=paint('#dfd6bd'),boxwood=paint('#ccc1a5')
const brass=material('brass','#c69a53')
const oak=wood('#482c20'),sable=wood('#382720'),green=paint('#293e3c')
const chalk=material('render','#dbd2ba'),buff=material('render','#cfc1a8')

function premises(number,outline,eaves,depth,rise,wall){
  const [a,b]=outline,f=run(...a,...b),width=f.w
  const c=(b[0]-a[0])/width,s=(b[1]-a[1])/width
  const plan=outline.map(([x,z])=>[(x-a[0])*c+(z-a[1])*s-width/2,(z-a[1])*c-(x-a[0])*s])
  f.footprintPolygon(plan)
  const model=building(f,{id:'broad-street/'+number,width,depth,base,eaves,period:1905,wall,outline,
    roof:{kind:'pitched',rise,cover:material('slate',slate)},
    source:'OS north, Oxford History, Broad Street East 29 and 30. POX0143922, POX0110768, POX0555528, POX0128290, POX0125869 and POX0120030.',
    inferred:'Internal divisions, east-facing windows, shop returns, displays, garden gate, section sizes and colours.'})
  function side(i,id,tint=wall){
    const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length],w=Math.hypot(x-u,z-v)
    const g=placed(f,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),0)
    const face=model.elevation(id,g,{width:w,skin:true,wall:tint})
    face.obstacle(0,-.168,w,.336)
    return face
  }
  // An opaque floor and attic seen behind the sashes from each end.
  for(const y of [.052,eaves-.071])
    carving(f,{y,ceiling:true,range:1600,colour:wood('#584434')}).slab(plan,0,.132)
  return {f,model,plan,side,eaves,depth,roof:{rise}}
}
const bead=[[0,-.042],[0,.013],[.006,.019],[.014,.019],[.021,.026],[.043,.026],
  [.046,.023],[.052,.023],[.052,-.042]]
function frame(f,x,b,t,w,z,c,section=bead){
  const l=x-w/2,r=x+w/2
  sweep(f,reliefColour(c),[[l,b,z],[l,t,z],[r,t,z],[r,b,z]],section,
    {closed:true,loop:true,up:[0,0,1],range:380})
}
function ledge(f,x,y,z,w,c,section){
  course(f,reliefColour(c),[[x-w/2,y,z],[x+w/2,y,z]],section,{range:640})
}
function sash(f,id,x,b,t,w,lights,rows,trim=cream){
  f.opening({id,x,y:(b+t)/2,width:w,height:t-b,kind:'sash',lights,rows,trim,sill:stone})
  frame(f,x,b,t,w,.012,trim)
  ledge(f,x,b-.104,0,w+.22,sandstone,profile(-.049).projection(.155).drip(.023,.007)
    .projection(.022).fillet(.054).weather(.146,.026).points)
  const g=carving(f,{colour:trim,range:185})
  for(const k of sides){
    // The lower ends of the staff beads stop short of the sloping cill.
    const u=x+k*(w/2+.015)
    g.tube([[u,b+.021,.031],[u,t,.031]],.006)
    for(const y of [b+.09,t-.09]){
      g.tint(iron).oval(u,y,.038,.005,.005,.002)
    }
  }
}
function fascia(f,w,y,name,colour){
  const g=carving(f,{colour,range:380})
  f.box(0,y+.289,.057,w,.618,.438,colour)
  if(name)f.sign(name,0,y+.287,.28,w-.467,.498,colour.tint,'#e2bd73',0,
    {style:'oak',font:colour===oak?'roman':'egyptian'})
  ledge(f,0,y-.102,0,w,colour,profile(-.127).projection(.395).astragal(.011)
    .fillet(.041).ovolo(.029,.027).fillet(.033).points)
  ledge(f,0,y+.541,0,w,colour,profile(-.119).projection(.407).fillet(.026)
    .projection(.021).ogee(.042,.047).fillet(.017).projection(.072).fillet(.036)
    .projection(.016).astragal(.009).fillet(.031).points)
  ledge(f,0,y+.704,0,w,lead,[[-.073,0],[.439,0],[.447,-.014],[.455,-.014],
    [.455,.012],[-.017,.052],[-.017,.125],[-.073,.125]])
  for(const k of sides){
    const x=k*(w/2-.112)
    g.block(x,y+.256,.242,.194,.591,.082,.008)
    for(const s of sides)g.tube([[x+s*.073,y-.011,.324],[x+s*.073,y+.521,.324]],.007)
    blade(g.child(x,y+.046,.327,.415,k*.071),{width:.317,curl:.092,lobes:3})
    g.tint(brass).oval(x,y+.488,.334,.014,.014,.008)
  }
}

// Two doors on No.30. The one tight to the party wall leads upstairs.
// Carry the exposed edges of the plates back to each recessed jamb.
// The shop stock and mounting are a reading of the directory trades.
function post(f,x,h,c,w=.139){
  f.box(x,(h-.44)/2,.015,w,h+.44,.478,c)
  f.obstacle(x,.123,w,.264)
  const g=carving(f,{colour:c,range:380})
  for(const [y,b,d] of [[.21,.42,.315],[.473,.061,.329],[h-.164,.161,.301]]){
    g.block(x,y,-.055,w+.037,b,d+.055,.008)
  }
  for(const k of [-1,0,1])
    g.tube([[x+.036*k,.529,.253],[x+.036*k,h-.269,.253]],.007)
  for(const v of [.424,h-.237]){
    ledge(f,x,v,.219,w+.061,c,profile(-.087).projection(.159)
      .fillet(.033).astragal(.008).fillet(.022).points)
  }
}
function threshold(f,x,w,y){
  ledge(f,x,y,0,w+.044,sandstone,[[-.616,-.38],[.25,-.38],[.25,-.08],[.27,-.075],
    [.273,-.069],[.273,-.019],[.269,-.012],[.062,0],[-.617,.001]])
  const g=carving(f,{colour:brass,range:185})
  for(const v of [-.309,-.224])g.block(x,y,-.003,w-.109,.006,.026,.002)
  for(const u of sides)for(let j=-2;j<=2;j++){
    const z=u<0?-.29:-.205
    g.tint(iron).oval(x+j*(w-.21)/4,y+.004,z,.0045,.002,.0045)
  }
}
function lobby(f,id,l,r,head,c,privateDoor=false){
  const w=r-l,x=(l+r)/2,level=gradedSill(f,x,w,.115),depth=privateDoor?.173:.366
  const back=placed(f,x,-depth,0,0)
  const d=f.elevation(id,back,{width:w,base,top:head,skin:true,wall:c})
  d.door({id:'leaf',width:w-.124,z:-.046,height:2.091,sill:level,kind:privateDoor?'panelled':'glazed',
    paint:c.tint,trim:c.tint,fanlight:'square',fanHeight:head-level-2.184})
  d.obstacle(0,-.066,w,.132)
  threshold(f,x,w,level)
  for(const k of sides){
    const u=x+k*w/2
    f.box(u,(head-.062)/2,-depth/2,.071,head+.062,depth,c)
    f.obstacle(u,-depth/2,.071,depth)
  }
}
function wardrobe(f,w,right){
  const y=.516
  coat(f,.088,y,right?0:2)
  const seam=carving(f,{colour:right?'#293b4c':'#37353b',range:90})
  const t=y+(right?.862:.704)+.196
  seam.tube([[.098,t-.275,.479],[.098,t-.312,.473],[.098,t-.392,.462],
    [.098,t-.473,.458],[.098,t-.576,.455]],.008)
  for(const k of sides){
    const x=k*(w/2-.329)
    parcels(f,x,y,right?2:5,false,.266)
    f.box(x,y+.536,.333,.512,.024,.425,oak)
    for(const j of sides){
      const u=x+j*.192
      f.box(u,y+.498,.298,.022,.049,.383,brass)
      f.beam(u,y+.281,.122,u,y+.487,.427,.022,brass)
    }
    hat(f,x,y+.548,(right?2:1)+k)
  }
}
function publishers(f,w){
  const n=Math.floor(w/.511)
  for(let j=0;j<4;j++){
    const y=.516+j*.515
    if(j){
      f.box(0,y-.014,.311,w,.028,.495,sable)
      f.box(0,y-.011,.561,w,.031,.009,brass)
      for(const k of sides)f.box(k*(w/2-.023),y-.051,.322,.027,.046,.441,brass)
    }
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*.511
      if(j===3)prints(f,x,y,i+1)
      else if(j===2)faceOut(f,x,y,.405,i)
      else if(i%3===2)stationery(f,x,y,i)
      else books(f,x,y,i+4*j)
    }
  }
  showCard(f,w/2-.275,.516,.561,'card',2,.128)
}
// A linen roller inside the display. A return runs down beside the
// jamb and the two ends of the cord meet at a wooden button.
function shade(f,w,h){
  const linen=carving(f,{colour:'#d7c7a3',range:185}),y=h-.157,x=w/2-.073
  const fixture=linen.tint(brass)
  linen.tube([[-x,y,.113],[x,y,.113]],.057,{steps:18,caps:true})
  linen.block(0,y-.085,.158,2*x,.176,.009)
  linen.tint('#927654').tube([[-x,y-.171,.164],[x,y-.171,.164]],.006)
  for(const k of sides){
    fixture.block(k*(x+.033),y+.029,.069,.019,.149,.082,.004)
    fixture.tube([[k*(x-.029),y,.113],[k*(x+.054),y,.113]],.011,{steps:10,caps:true})
    fixture.oval(k*(x+.044),y+.052,.149,.006,.006,.004)
  }
  const u=x+.014
  linen.tube([[u,y-.654,.054],[u,y,.058],[u,y+.036,.102],[u,y+.02,.144],[u,y-.641,.141],
    [u,y-.665,.101],[u,y-.654,.054]],.004)
  fixture.oval(u,y-.667,.099,.014,.027,.014)
}
function display(f,id,l,r,h,press=false){
  const w=r-l,x=(l+r)/2,trim=press?green:oak
  const g=placed(f,x,0,0,0),height=h-.665,rail=h-(press?.691:.419)
  f.part(id,{kind:'showcase',x,y:h/2,width:w,height:h,projection:.253})
  g.obstacle(0,.121,w,.243)
  g.box(0,(h-.511)/2,-.428,w,h+.511,.091,press?paint('#9f8a68'):paint('#876042'))
  g.box(0,.064,-.084,w,.831,.626,trim)
  for(const k of sides)g.box(k*(w/2-.012),h/2,-.179,.024,h,.622,trim)
  const n=press?4:3
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*w/n
    g.box(u,.249,.234,w/n-.046,.313,.036,sable)
    frame(g,u,.102,.391,w/n-.118,.266,trim,[[0,-.043],[0,0],[.017,.016],[.034,.016],[.043,-.03]])
    g.box(u,.241,.248,w/n-.139,.258,.016,trim)
  }
  ledge(g,0,.409,0,w,trim,profile(-.381).projection(.619).fillet(.028)
    .ovolo(.034,.032).fillet(.023).weather(.056,.017).points)
  const stock=placed(g,0,-.389,0,0)
  stock.box(0,.505,.316,w,.022,.587,oak)
  if(press)publishers(stock,w)
  else wardrobe(stock,w,id==='right')
  const uprights=press?2:1
  clearPane(placed(g,0,.344,0,0),0,.533+height/2,w-.032,height)
  g.box(0,rail,.212,w,.067,.089,trim)
  const line=carving(g,{colour:trim,range:185})
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5),full=i%(n/uprights)===0
    const b=full?.511:rail,wid=full?.061:.047
    g.box(x,(h+b)/2,.212,wid,h-b,.103,trim)
    for(const k of sides)line.tube([[x+k*(wid/2-.008),b,.265],[x+k*(wid/2-.008),h-.094,.265]],.0055)
  }
  for(const k of sides)line.tube([[-w/2,rail+k*.022,.259],[w/2,rail+k*.022,.259]],.006)
  g.box(0,h-.041,-.069,w,.071,.568,trim)
  shade(g,w,h)
}
function shop(f,printer=false){
  const w=f.w-(printer?.278:.111),h=printer?3.573:2.748,trim=printer?green:oak
  const name=printer?'HOLYWELL PRESS':'E. & A. WILLIAMS',half=w/2
  f.aperture({part:'shop',width:w,top:h+.59})
  f.part('shop',{kind:'shopfront',name,x:0,y:(h+.731)/2,width:w,height:h+.731,projection:.455})
  fascia(f,w,h,name,trim)
  for(const k of sides)post(f,k*(half-.081),h,trim,.162)
  if(printer){
    lobby(f,'press',-half+.163,-half+1.291,h,trim)
    post(f,-half+1.36,h,trim)
    display(f,'publications',-half+1.43,half-.163,h,true)
  }else{
    lobby(f,'lodging',-half+.163,-half+1.163,h,trim,true)
    for(const x of [-half+1.233,.029,1.322])post(f,x,h,trim)
    display(f,'left',-half+1.304,-.041,h)
    lobby(f,'shop-door',.099,1.252,h,trim)
    display(f,'right',1.392,half-.163,h)
  }
}

// Cut the flue at the same corners used to lay the apron. Large exposed
// breast under the four flues, two much narrower stacks above the dormers.
function stack(f,x,z,yaw,n,b,t){
  const w=.388*n+.166,d=.736
  const p=placed(f,x,z,yaw,0)
  p.box(0,(b+t-.396)/2,0,w,t-.396-b,d,brick)
  p.box(0,t-.606,0,w+.06,.09,d+.061,brick)
  stackHead(p,0,t-1.395,0,n,brick)
  p.flue(0,t+.674,0)
  return {plan:roofFootprint({x,z,yaw,width:w,depth:d}),apron:.149,upstand:.141}
}
function pipe(f,x,y,b=.17){
  downpipe(f,{radius:.044,head:false,path:[[x,y,.161],[x,y-.136,.161],[x,y-.347,.099],
    [x,b+.103,.099],[x,b,.211]]})
  for(let h=y-.517;h>b+.284;h-=1.834)pipeSocket(f,x,h,.099,.044,iron)
}
function eaves(f,y,trim=oak){
  ledge(f,0,y-.209,0,f.w,trim,profile(-.034).projection(.113)
    .fillet(.038).ovolo(.041,.026).fillet(.047).projection(.014).fillet(.063).points)
  eavesGutter(f,f.w,y-.011)
}
const between=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
const vertex=([x,z],y)=>[x,y,z]
function gable(f,y,x,peak,c,attic=false){
  if(attic){
    const cut=f.elevation('gable',placed(f,0,0,0,0),{width:f.w,base:y,top:peak,wall:c})
    gableFace(cut,{width:f.w,base:y,eaves:y,wall:c,rise:peak-y})
    sash(cut,'attic',-.376,11.052,11.842,.493,1,2,oak)
  }else{
    const g=carving(f,{colour:c,range:1600})
    g.slab([[-f.w/2,y],[f.w/2,y],[x,peak]],-.154,.155)
  }
  for(const k of sides){
    const u=k*f.w/2
    f.beam(u,y-.065,.019,x,peak-.064,.019,.112,oak)
    f.beam(u,y-.036,.079,x,peak-.035,.079,.019,lead)
  }
}
function roofOfShop(house,front,north,taper,rear){
  const {f,plan,eaves:y,roof:{rise}}=house
  const [a,b,c,d,e]=plan,z=-house.depth/2,t=y+rise
  // The skew at the party wall takes nearly two metres out of the
  // back room. Run the ridge out onto the shoulder behind the Octagon.
  const l=between(a,e,z/e[1]),r=between(c,d,(z-c[1])/(d[1]-c[1]))
  const u=vertex(l,t),v=vertex(r,t),bed=p=>vertex(p,y)
  // The right cheek steps back with the obtuse corner, then comes
  // forward to the ridge. Its short lower rake ends on the Press wall.
  const q=vertex(c,y+rise*c[1]/z)
  const faces=[[bed(a),bed(b),q,u],[q,v,u],[bed(e),bed(d),v],[bed(e),v,u]]
  const end=carving(taper,{colour:buff,range:640})
  end.slab([[-taper.w/2,y],[taper.w/2,y],[taper.w/2,q[1]]],-.154,.154)
  const u0=(z-c[1])/(d[1]-c[1]),across=house.side(2,'party')
  carving(across,{colour:buff,range:640}).slab([[-across.w/2,y],[-across.w/2,q[1]],
    [across.w*(u0-.5),t],[across.w/2,y]],-.154,.154)
  gable(north,y,north.w*(.5-z/e[1]),t,buff)
  const ds=[-2.118,1.882].map(x=>streetDormer(x,house,
    {width:1.308,z:-.262,maxHeight:1.063,maxRise:.593,lights:2}))
  const openings=[stack(f,-2.183,-3.342,-1.348,3,7.937,11.658)]
  roofPlanes(f,{faces,wings:ds.map(d=>d.wing),openings,colour:slate,thickness:.119})
  tiles(f,{path:[u,v],radius:.097,colour:reliefColour('#625e5b','slate')})
  eaves(front,y)
  eaves(rear,y)
  pipe(rear,-rear.w/2+.192,y-.058)
  ds.forEach((d,i)=>d.build(house.model,front,i))
}

function wardrobeDealer(){
  const house=premises(30,williams,6.986,7.286,3.391,buff)
  const front=house.side(0,'front'),taper=house.side(1,'splay')
  const north=house.side(4,'institute'),rear=house.side(3,'yard')
  shop(front)
  for(const [i,x] of [-2.071,.218,2.244].entries()){
    const w=i===2?.986:1.128
    sash(front,'room-'+(i+1),x,3.893,5.728,w,2,4,boxwood)
    ledge(front,x,5.744,0,w+.189,oak,
      profile(-.037).projection(.094).fillet(.051).ovolo(.029,.028).projection(.037)
        .drip(.023,.006).fillet(.039).weather(.115,.024).points)
  }
  // Slim iron fall across the fasciaboard at the Institute end.
  const u=-front.w/2+.119
  downpipe(front,{head:false,radius:.039,path:[[u,6.916,.161],[u,6.774,.161],[u,6.568,.099],
    [u,3.785,.099],[u,3.561,.489],[u,2.569,.489],[u,2.413,.352],[u,.247,.352],[u,.164,.445]]})
  for(const y of [6.114,4.116,1.794,.51])pipeSocket(front,u,y,y>3?.099:.352,.039,iron)
  for(const [i,x] of [-1.091,.974].entries())sash(rear,'bedroom-'+i,x,4.083,5.699,1.047,2,3)
  const y=gradedSill(rear,-.958,1.072)
  rear.door({id:'back',x:-.958,width:.974,height:2.007,sill:y,kind:'boarded',paint:oak.tint})
  rear.box(-.958,y-.179,.115,1.168,.358,.371,sandstone)
  sash(rear,'workroom',.994,.944,2.597,1.133,3,3)
  roofOfShop(house,front,north,taper,rear)
}

function octagonLight(f,i,x,w){
  // The large window is nearly flush with the render. A third rail
  // carries the short row above the meeting of the two lower frames.
  const b=5.311,t=8.163
  sash(f,'tall-'+i,x,b,t,w,4,5,sable)
  f.box(x,7.385,.032,w+.066,.058,.095,sable)
  ledge(f,x,7.347,.055,w+.085,sable,profile(-.047).projection(.084).astragal(.009).fillet(.029).points)
  for(const k of sides)f.box(x+k*(w/2+.08),(t+b)/2,-.024,.054,t-b+.155,.167,boxwood)
  ledge(f,x,t+.042,0,w+.311,sandstone,
    profile(-.038).projection(.092).fillet(.046).ovolo(.037,.044).fillet(.027)
      .projection(.059).drip(.021,.008).fillet(.043).weather(.153,.025).points)
  sash(f,'top-'+i,x-.039,8.988,10.552,w*.687,3,3,sable)
}
function foldingDoors(f){
  const w=1.861,y=gradedSill(f,0,w,.231),trim=sable
  f.door({id:'delivery',x:0,width:w,kind:'glazed',paired:true,sill:y,
    paint:trim.tint,trim:trim.tint,height:2.474,fanlight:'square',fanHeight:.536})
  const g=carving(f,{colour:trim,range:380})
  for(const k of sides){
    const x=k*(w/2+.093)
    g.block(x,1.784,-.139,.146,3.382,.304,.012)
    for(const h of [.179,3.166])g.block(x,h,-.119,.194,.273,.325,.008)
    g.tube([[x,.343,.164],[x,2.971,.164]],.011)
    // Two notices in POX0555528. Preserve the size of the blocks
    // of print without guessing the words on the paper.
    const u=.465*k,b=y+1.764
    const paper=g.child(u,b,-.039,1,k*.013).tint('#d9c99f')
    const ink=paper.tint('#594231')
    paper.block(0,0,0,.39,.514,.002)
    for(const s of sides){
      ink.block(.176*s,0,.002,.002,.466,.0008)
      ink.block(0,.232*s,.002,.354,.002,.0008)
    }
    for(let j=0;j<17;j++){
      const width=j===0?.243:j===16?.117:j===5?.216:.293
      const row=.186-j*.021,cols=j?4:3
      for(let i=0;i<cols;i++){
        const dx=width/cols
        ink.block(dx*(i-(cols-1)/2),row,.002,dx-.009,j===0?.017:.004,.001)
      }
    }
    ink.block(0,.163,.002,.287,.002,.001)
  }
  for(const k of [0,1]){
    const offset=k*.251
    ledge(f,0,y-k*.146,offset,w+.39+k*.283,sandstone,[[-.291,-.366],[.278,-.366],
      [.278,-.091],[.292,-.085],[.3,-.071],[.3,-.014],[.294,-.007],[0,0]])
  }
  g.block(0,3.561,-.099,2.251,.304,.316,.009)
  ledge(f,0,3.674,0,2.344,trim,profile(-.064).projection(.304).fillet(.034)
    .ovolo(.041,.046).projection(.055).fillet(.047).weather(.282,.022).points)
  ledge(f,0,3.817,0,2.343,lead,[[-.038,0],[.355,-.031],[.355,-.049],[.369,-.049],[.37,-.014],[-.038,.018]])
}
function roofOfPress(house,walls){
  const {f,plan,eaves:y,roof:{rise}}=house
  const [a,b,c,d,e,g,h,j]=plan
  const t=y+rise,r=vertex(between(c,d,.5),t),l=vertex(between(h,j,.5),t)
  const [A,B,C,D,E,G,H,J]=plan.map(a=>vertex(a,y))
  const faces=[...roofField([A,B,r,l]),[A,l,J],[B,C,r],
    [D,E,r],...roofField([E,G,l,r]),[G,H,l]]
  gable(walls[2],y,0,t,chalk,true)
  gable(walls[6],y,0,t,buff)
  const openings=[stack(f,2.649,-2.621,-pi/2,4,8.231,14.896),
    stack(f,-1.883,-6.377,.041,2,9.128,13.773)]
  roofPlanes(f,{faces,openings,colour:'#78746e',thickness:.114,seams:j=>j.kind!=='ridge'})
  tiles(f,{path:[l,r],radius:.096,colour:reliefColour('#7c7165','slate')})
  for(const i of [0,1,3,4,5,7])eaves(walls[i],y,sable)
  pipe(walls[0],-walls[0].w/2+.05,y-.061)
  pipe(walls[4],walls[4].w/2-.212,y-.061)
  // The frame built out above the old wall is visible from the
  // garden. Keep the bottom of each brace inside its post.
  const south=walls[2]
  const gableWood=carving(south,{colour:oak,range:640})
  for(const k of sides){
    const u=(south.w/2-.189)*k
    gableWood.block(u,8.914,-.047,.199,3.586,.171,.009)
    south.beam(u,7.316,.034,u-k*.972,8.683,.034,.146,oak)
    gableWood.block(u-k*.972,8.886,-.038,.138,3.49,.149,.006)
  }
  for(const h of [7.107,10.599])gableWood.block(0,h,-.042,south.w,.187,.207,.007)
}
// Cross-hatched strip between the old chapel and Hertford on the OS
// plate. In this plane the north face of No.28 passes through
// (-1.398,.933) and (4.241,.862). Leave the mouth of the gap clear.
// Paving and the small service gate at the garden end are inferred.
function passage(f){
  const x=1.486,w=.933-.071*(x+1.398)/5.639
  pavedApron(f,-1.864,.002,3.764,.936,5,2,.077,.089)
  const end=placed(f,x,w/2,-pi/2,0)
  const y=groundLevel(end,0,0)+.141,g=carving(end,{y,colour:iron,range:380})
  end.obstacle(0,0,w,.079)
  for(const k of sides){
    const x=k*(w/2-.028)
    g.block(x,.945,-.042,.063,2.021,.086,.004)
    for(const h of [.225,1.611]){
      g.block(x,h,-.064,.075,.192,.121,.005)
      for(const j of sides)g.oval(x,h+j*.065,.054,.014,.014,.011)
    }
    g.block(k*(w/2-.087),.878,-.027,.041,1.752,.054,.003)
  }
  for(const h of [.183,1.516,1.719])
    g.block(0,h,-.013,w-.172,.034,.045,.003)
  for(let i=-3;i<=3;i++){
    const x=.089*i,top=1.896-.012*Math.abs(i)
    g.block(x,(top+.172)/2,-.018,.019,top-.172,.02,.002)
    g.slab([[x-.027,top],[x,top+.082],[x+.027,top],[x,top-.037]],-.021,.028,.004)
    for(const h of [1.493,1.541,1.694,1.744])g.block(x,h,-.025,.035,.022,.038,.002)
  }
  for(const h of [.225,1.611]){
    g.block(-.283,h,.005,.204,.05,.032,.004)
    g.tube([[-.384,h-.053,.037],[-.384,h+.053,.037]],.026,{steps:12,caps:true})
  }
  g.block(.316,1.024,-.041,.112,.154,.087,.006)
  g.tint(brass).oval(.33,1.042,.051,.018,.018,.014)
}
function printingHouse(){
  const house=premises(29,press,10.817,7.986,2.105,chalk)
  const names=['front','doors','south','return','garden','court','north','end']
  const walls=names.map((name,i)=>house.side(i,name,[3,4,5].includes(i)?rough:chalk))
  const [front,diagonal,south,flank,garden,back,north]=walls
  shop(front,true)
  foldingDoors(diagonal)
  octagonLight(front,1,-.124,1.963)
  octagonLight(diagonal,2,-.059,1.679)
  // The southern gable survives above the masonry freed in 1902.
  // Show the small attic opening that is visible beside the stack.
  for(const side of [south,flank,north])
    ledge(side,0,.727,0,side.w,stone,profile(-.073).projection(.167).fillet(.073).weather(.138,.09).points)
  for(const [i,f] of [garden,back].entries()){
    const x=i?.247:-.123
    sash(f,'office',x,5.502,7.802,1.396,3,4,oak)
    sash(f,'garret',x,9.023,10.416,1.094,2,3,oak)
    if(!i){
      const sill=gradedSill(f,0,1.239)
      f.door({id:'yard',x:0,width:1.118,height:2.295,sill,kind:'boarded',paint:sable.tint})
      f.box(0,sill-.161,.124,1.292,.322,.383,sandstone)
    }else sash(f,'stairs',-.307,1.922,3.564,.932,2,3)
  }
  roofOfPress(house,walls)
  passage(south)
}
export function holywellPress(){
  wardrobeDealer()
  printingHouse()
}
