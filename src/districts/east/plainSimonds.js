import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {run,face,sides,pi,iron,stack} from '../../architecture/range.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {runMoulding,profile} from '../../architecture/geometry/moulding.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {line,offset,intersect} from '../../architecture/geometry/settingOut.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {rail} from './plainCases.js'

// Simonds's depot, 1 Cowley Road. OS 25-inch East, Oxford History
// Cowley Road NE (1893 column). Google Street View June/July 2026,
// 1291.32,540.78 and 1310.19,551.13. Ground floor, reading from
// the Plain: a pair, one angled plate, single broad light, narrow,
// two, narrow, door. The front stack lines up over a blind cartouche,
// between a large panel and the two upper sashes. The small dormers
// have *cut out* heads. The corner gable has a solid tile-hung face.
// Keep the surviving stone shell provisionally for 1900. The date
// of individual alterations, use behind the glass, lettering, colours,
// roof return and internal yard walls remain uncertain.
const ash=material('ashlar','#d8c49e'),darkStone=material('ashlar','#ac9472')
const brick=material('brick','#a55439'),tile=material('tile','#94533d')
const timber=material('paint','#3a3935'),putty=material('paint','#d6c6a8')
const lime=material('render','#c9b492'),glass=material('glass','#394345')
const base=3.692,first=6.712,eaves=8.633
const string=profile(-.036,0,.0004).projection(.081).fillet(.018).astragal(.007)
  .projection(.014).ovolo(.047,.051).fillet(.012).projection(.029)
  .drip(.022,.006).projection(.02).fillet(.049).weather(.084,.037).points
const hood=profile(-.032,0,.0005).projection(.057).fillet(.017).astragal(.006)
  .cavetto(.053,.038).projection(.029).fillet(.033).weather(.043,.024).points
function rect(x,y,w,h){
  return [[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]]
}
function crown(x,y,w,h,r,rebate){
  const a=x-w/2+r,b=x+w/2-r,v=y+h-r,R=r-rebate
  return [[a-R,y+rebate],...samples(10,t=>[a-R*Math.cos(t*pi/2),v+R*Math.sin(t*pi/2)]),
    ...samples(10,t=>[b+R*Math.sin(t*pi/2),v+R*Math.cos(t*pi/2)]),[b+R,y+rebate]]
}

// Rubbed rounds die into a square transom. Continue the radius
// concentrically from the outer arris into the timber stop. The bottom
// weathering has its own throating, just in front of the plinth.
function casement(f,id,x,w,door=false){
  const top=3.079,foot=door?.118:.691,bar=2.352
  const radius=Math.min(w*.214,.214),h=top-foot
  f.aperture({part:id,x,width:w+.102,base:foot-.049,top:top+.052})
  f.part(id,{kind:door?'entrance':'window',x,y:(foot+top)/2,width:w,height:h})
  const trace=stoneTrace(mouldings(f,640))
  const outline=rect(x,foot-.05,w+.104,h+.103),ring=d=>crown(x,foot,w,h,radius,d)
  trace.plane(ash,.008,outline,[ring(0)])
  trace.bevel(ash,ring(0),.008,ring(.025),-.021)
  trace.bevel(ash,ring(.025),-.021,ring(.025),-.083)
  trace.bevel(darkStone,ring(.025),-.083,ring(.046),-.11)
  trace.bevel(putty,ring(.046),-.11,ring(.09),-.114)
  trace.bevel(timber,ring(.09),-.114,ring(.104),-.143)
  trace.plane(glass,-.144,ring(.104))
  f.box(x,bar,-.077,w-.078,.082,.127,ash)
  rail(f,x,bar-.031,-.027,w-.074,ash,hood.map(([d,v])=>[d*.497,v*.54]))
  if(door){
    const opening=w-.224
    f.box(x,(foot+bar)/2,-.115,opening,bar-foot,.101,timber)
    const count=Math.round(opening/.126)
    for(let j=0;j<count;j++){
      const u=x+opening*((j+.5)/count-.5)
      f.box(u,(foot+bar)/2,-.058,opening/count-.006,bar-foot-.067,.029,timber)
    }
    for(const k of sides){
      f.box(x+k*w*.16,(top+bar)/2,-.093,.072,top-bar-.103,.069,ash)
      f.box(x+k*opening*.251,foot+1.048,-.035,opening*.496,.044,.017,iron)
      for(const i of [-1,1])f.cyl(x+k*opening*.251+i*.179,foot+1.048,-.024,.012,.012,.008,iron,8,0,pi/2)
    }
    f.box(x,.072,-.018,opening+.22,.156,.278,darkStone)
    f.ball(x-.093,1.173,-.014,.037,.037,.035,material('brass','#b49051'))
  }else{
    const weather=profile(-.132,0,.0005).projection(.206).drip(.025,.007)
      .projection(.032).fillet(.05).weather(.186,.118).points
    rail(f,x,foot-.126,0,w+.111,ash,weather)
    // A shallow half blind covers the lower office panes on the
    // Plain. Leave the high lights clear above the transom.
    if(w>1&&w<1.2){
      const cloth=material('paint','#a99975')
      f.box(x,1.413,-.14,w-.212,1.168,.005,cloth)
      f.cyl(x,2.003,-.127,.016,.016,w-.184,timber,10,pi/2)
      for(const k of sides)f.box(x+k*(w/2-.132),1.415,-.132,.011,1.166,.009,putty)
    }
    // An upper roller with a separate stop to the lower pane.
    f.box(x,foot+.108,-.083,w-.117,.058,.103,timber)
    f.box(x,bar-.079,-.098,w-.147,.047,.087,timber)
  }
}
function vent(f){
  const w=f.w-.88
  f.aperture({x:0,width:w,base:.115,top:.345})
  f.box(0,.23,-.108,w,.23,.046,iron)
  const n=Math.round(w/.043)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),.23,-.018,.012,.237,.027,timber)
  for(const y of [.133,.221,.324])f.box(0,y,-.007,w,.017,.043,timber)
}
function upper(f,x,w,id){
  f.opening({id,x,y:4.987,width:w,height:1.992,kind:'sash',lights:1,rows:2,trim:putty,sill:ash})
  for(const k of sides){
    const u=x+k*(w/2+.072)
    f.box(u,5.027,.024,.148,2.152,.117,ash)
    for(let i=0;i<4;i++)f.box(u+k*.115,4.238+i*.524,.01,.088,.277,.071,ash)
    f.box(u-k*.052,4.991,.084,.024,2.008,.022,darkStone)
  }
  f.box(x,6.149,.031,w+.292,.329,.104,ash)
  archBand(f,x,5.975,.089,w/2+.011,.156,.052,darkStone)
  archBand(f,x,6.012,.096,w/2+.012,.152,.027,ash)
}

// The bay spans an extra light each side of the canted face. Its two
// sloping shoulders stop on the long straight brick panels. Set out the
// change of plane from the same arris as the ground floor string.
function bow(f){
  const w=f.w,start=3.921,top=5.965
  for(const k of sides){
    const light=f.elevation('bay-'+k,face(f,k*(w/2+.47),.079,k*.538),
      {base:3.712,top:6.466,width:1.101,wall:ash,skin:true})
    upper(light,0,.763,'sash')
    light.box(k*.477,5.107,-.162,.139,2.715,.358,ash)
    light.box(0,6.49,-.079,1.103,.202,.169,ash)
  }
  const centre=f.elevation('bay',face(f,0,.361),{base:3.712,top:6.466,width:w,wall:ash,skin:true})
  for(const k of sides){
    const x=k*w/4
    centre.opening({id:'sash-'+k,kind:'sash',x,y:(top+start)/2,width:w/2-.119,
      height:top-start,lights:1,rows:2,trim:putty,sill:ash})
    archBand(centre,x,top,.031,w/4-.05,.121,.038,darkStone)
  }
  centre.box(0,4.982,.022,.112,2.151,.13,ash)
  centre.box(0,6.488,-.086,w,.224,.183,ash)
  centre.box(0,3.726,-.158,w+.026,.097,.423,ash)
  centre.box(0,6.61,-.176,w+.115,.097,.462,darkStone)
  const path=y=>[[-w/2-.973,y,-.219],[-w/2,y,.368],[w/2,y,.368],[w/2+.973,y,-.219]]
  for(const [y,s] of [[3.721,hood],[6.27,string],[6.473,hood]])runMoulding(f,{path:path(y),section:s,colour:ash})
}

function cartouche(f,x){
  f.box(x,5.151,.029,1.078,2.636,.094,ash)
  f.cyl(x,4.862,.109,.394,.394,.082,darkStone,40,0,pi/2)
  f.cyl(x,4.862,.142,.353,.353,.042,ash,40,0,pi/2)
  rail(f,x,4.971,.161,.821,darkStone,hood,.093)
  for(let i=0;i<4;i++)f.box(x,5.862+i*.137,.09+.046*i,.218+.072*i,.139,.171+.096*i,ash)
  // The red stack rises at the wall, interrupting both studding and
  // gutter. Keep its two pots on the axis of the corbel below.
  f.box(x,8.101,-.049,.704,4.113,.538,brick)
  for(const k of sides)f.box(x+k*.309,8.182,.221,.134,4.153,.129,brick)
  stack(f,x,9.907,-.104,2,brick)
  rail(f,x,10.266,.298,1.001,ash,string,.788)
}

function frameGable(f,w,rise,top,open){
  const apex=top+rise
  const points=[[-w/2,top],[0,apex],[w/2,top]]
  const trace=stoneTrace(mouldings(f,640))
  trace.plane(tile,-.061,points)
  if(open){
    // Three little lobes cut from the barge board. The brick tympanum
    // sits in shadow behind it.
    const arch=(u,y,r,a,b)=>samples(12,t=>[u+r*Math.cos(a+(b-a)*t),y+r*Math.sin(a+(b-a)*t)])
    const hole=[[-.381,top],...arch(-.204,top+.095,.188,pi,.5*pi),
      ...arch(0,top+.332,.172,pi,0),...arch(.204,top+.095,.188,pi/2,0),[.381,top]]
    const cut=[...points,...hole.reverse()]
    trace.plane(timber,.104,cut)
    trace.bevel(timber,cut,.104,cut,.046)
  }
  const path=points.map(([x,y])=>[x,y,.124])
  runMoulding(f,{path,plane:'elevation',colour:timber,section:[[-.107,-.192],[-.107,.009],
    [-.095,.022],[-.089,.022],[-.089,.016],[-.081,.016],[-.081,.026],[-.062,.033],
    [-.045,.033],[-.039,.026],[-.039,.019],[.066,.019],[.078,.009],[.078,-.192]]})
  for(const k of sides){
    const x=k*(w/2-.177)
    f.box(x,top-.068,.037,.137,.148,.421,timber)
    f.beam(x,top-.43,-.196,x,top-.076,.169,.068,timber)
  }
}

function dormer(f,x,i){
  const w=1.419,rise=.981
  const g=f.elevation('attic-'+i,face(f,x,.167),{base:6.842,top:eaves,width:w,wall:lime,skin:true})
  g.opening({kind:'sash',id:'window',x:0,y:7.886,width:1.061,height:1.345,lights:2,rows:2,trim:putty})
  g.box(0,7.784,-.196,1.36,1.809,.114,timber)
  for(const k of sides){
    g.box(k*.622,7.716,.057,.113,1.823,.163,timber)
    g.box(k*.218,6.998,.059,.082,.279,.143,timber)
  }
  g.box(0,7.121,.078,1.412,.099,.182,timber)
  frameGable(g,w,rise,eaves,true)
  return {x,z:-.683,y:eaves+.097,width:2.094,depth:w+.142,rise,yaw:pi/2}
}
function attic(f){
  const w=4.35,rise=2.673
  // The projecting light is held by two angled braces returning to
  // the brackets of the wide solid gable. Keep the eaves open below.
  f.box(0,7.741,-.33,3.907,1.933,.665,lime)
  for(const k of sides){
    f.box(k*1.922,7.688,-.027,.134,2.002,.262,timber)
    f.beam(k*1.068,8.624,.075,k*1.791,6.893,.075,.112,timber)
    f.beam(k*.987,6.754,.052,k*.987,7.138,.529,.102,timber)
  }
  f.box(0,8.621,.156,w,.157,.371,timber)
  for(const k of sides)f.box(k*1.345,6.852,.027,1.197,.124,.136,timber)
  frameGable(face(f,0,.326),w,rise,eaves,false)
  const bay=f.elevation('overhang',face(f,0,.497),{base:6.919,top:8.874,width:2.314,wall:timber,skin:true})
  for(const k of sides){
    const side=bay.elevation('flank-'+k,face(bay,k*1.157,-.256,k*pi/2),
      {base:6.919,top:8.874,width:.516,wall:timber,skin:true})
    side.opening({kind:'fixed',id:'side',x:0,y:7.871,width:.368,height:1.628,lights:1,rows:2,trim:putty})
  }
  bay.opening({id:'light',kind:'fixed',x:0,y:7.884,width:2.129,height:1.641,lights:4,rows:1,trim:putty})
  bay.box(0,6.964,-.234,2.319,.132,.632,timber)
  rail(bay,0,8.704,.021,2.357,timber,string,.574)
  for(const k of [-1,0,1])bay.box(k*.537,7.88,.014,.063,1.692,.131,timber)
  bay.box(0,8.234,.016,2.146,.061,.12,putty)
  for(let j=0;j<8;j++)bay.box((j-3.5)*.263,8.478,-.013,.017,.429,.046,putty)
  return {w,rise}
}

export function simonds(){
  const f=run(1300.28,542.17,1309.52,549.78)
  const half=f.w/2,depth=8.562,theta=Math.atan2(7.61,9.24)
  function local(x,z){
    const dx=x-1300.28,dz=z-542.17
    return [dx*Math.cos(theta)+dz*Math.sin(theta)-half,dz*Math.cos(theta)-dx*Math.sin(theta)]
  }
  const start=local(1300.22,538.61),corner=[-half,0],end=[half,0]
  const skew=line(start,corner),nib=.772
  const outline=[start,offset(corner,skew.direction,-nib),[-half+nib,0],end,
    [half,-depth],local(1308.86,540.119)]
  const model=building(f,{id:'plain/simonds',width:f.w,depth,eaves,period:1900,
    source:'OS 25-inch east. Oxford History Cowley Road NE, 1893. Street View June and July 2026, 1291.32,540.78 and 1310.19,551.13.',
    inferred:'Return, sections and lettering. Survival of the present stonework in 1900 uncertain.',
    wall:brick,roof:{kind:'pitched',rise:2.97},outline:outline.map(p=>f.survey(...p))})
  f.footprintPolygon(outline)
  const next=i=>(i+1)%outline.length
  const walls=outline.map((p,i)=>line(p,outline[next(i)]))
  function ring(d){
    const set=walls.map(w=>offset(w,d))
    return set.map((w,i)=>intersect(set.at(i-1),w))
  }
  loft(f,reliefColour(brick),[-.73,eaves].map(y=>ring(-.176).map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  const fronts=walls.map(({origin:[x,z],direction:[u,v]},i)=>{
    const [a,b]=outline[next(i)],width=Math.hypot(x-a,z-b)
    const p=face(f,(x+a)/2,(z+b)/2,-Math.atan2(v,u))
    p.obstacle(0,-.107,width,.214)
    const level=(suffix,b,t,wall)=>model.elevation(i+'-'+suffix,p,{width,base:b,top:t,wall,skin:true})
    return [level('stone',-.87,base,ash),level('brick',base,first,brick),level('timber',first,eaves,lime)]
  })
  const [plain,cant,road]=fronts
  for(const k of sides)casement(plain[0],'plate-'+k,k*.607,1.087)
  vent(plain[0])
  casement(cant[0],'angled',0,1.149)
  const s=road[0]
  for(const [i,[x,w]] of [[-3.766,2.269],[-1.792,.856],[-.167,1.332],[1.353,1.332],
    [2.913,.873],[4.393,1.594]].entries())casement(s,'light-'+i,x,w,i===5)
  for(const y of [.164,.499])perimeter(fronts.slice(0,3).map(r=>r[0]),{closed:false})
    .moulding({y,colour:darkStone,profile:hood})
  for(const [n,y] of [[0,base],[1,first]]){
    const belt=perimeter(fronts.slice(0,3).map(r=>r[n]),{closed:false})
    belt.moulding({y:y-.373,colour:darkStone,profile:hood})
    belt.moulding({y:y-.141,colour:ash,profile:string})
  }
  s.sign('COWLEY ROAD',-3.764,3.472,.144,2.026,.229,'#383b35','#e2dbc4')
  plain[0].sign('THE PLAIN',.019,3.471,.144,1.736,.221,'#383b35','#e2dbc4')
  bow(cant[1])
  const b=road[1]
  b.box(-3.374,5.132,.019,2.819,2.624,.099,ash)
  rail(b,-3.37,6.148,.089,2.513,darkStone,hood,.084)
  b.sign('H. & G. SIMONDS',-3.358,5.281,.099,2.142,.386,'#d5c49c','#493d2d')
  b.sign('BREWERS',-3.358,4.831,.099,1.572,.247,'#d5c49c','#493d2d')
  for(let j=0;j<4;j++)for(const k of sides)b.box(-3.374+k*1.253,4.172+.532*j,.076,.294,.251,.046,brick)
  cartouche(b,-.917)
  for(const [j,x] of [.765,2.047,4.531].entries())upper(b,x,1.087,'chamber-'+j)
  const a=road[2]
  for(const x of [-4.792,-3.851,-2.97,-2.104,-.277,.478,2.262,2.878,3.719,5.368])
    a.box(x,7.681,.047,.09,eaves-first,.145,timber)
  for(const y of [6.824,8.554])a.box(0,y,.042,a.w,.125,.153,timber)
  a.beam(2.268,8.541,.073,2.841,6.842,.073,.089,timber)
  const wings=[1.35,4.543].map((x,i)=>{
    const wing=dormer(a,x,i)
    wing.x+=nib/2
    return wing
  })
  const {w,rise}=attic(cant[2])
  const [[X,Z],[Y,V]]=outline.slice(1,3)
  const yaw=-Math.atan2(V-Z,Y-X),runIn=4.098,mid=.565-runIn/2
  wings.push({x:(X+Y)/2+Math.sin(yaw)*mid,z:(Z+V)/2+Math.cos(yaw)*mid,y:eaves+.109,
    width:runIn,depth:w+.114,rise,yaw:yaw+pi/2})
  const [p,q,r,t,u,v]=ring(.178).map(([x,z])=>[x,eaves+.102,z])
  const l=[-3.537,11.538,-4.28],h=[half+.109,11.538,-4.28]
  const faces=[[p,q,l],[q,r,l],[r,t,h,l],[u,v,l],[u,l,h],[v,p,l]]
  roofPlanes(f,{faces,wings,colour:tile,thickness:.135,valleyWidth:.173})
  f.gable(half-.051,eaves,.5*-depth,.204,2.935,depth,brick)
  for(const [left,right] of [[-3.419,-1.351],[-.489,.609],[2.137,3.749],[5.337,5.693]]){
    gutter(a,{path:[[left,8.631,.135],[right,8.631,.135]]})
  }
  downpipe(a,{radius:.043,head:false,path:[[5.492,8.615,.235],[5.492,7.88,.087],
    [5.492,6.974,.087],[5.492,6.841,.201],[5.492,6.258,.201],
    [5.492,6.135,.087],[5.492,4.04,.087],[5.492,3.862,.234],[5.492,3.075,.234],
    [5.492,2.962,.093],[5.492,.255,.093],[5.492,.151,.228]]})
}
