import {marlboroughCobden} from './grandpontMarlborough.js'
import {fieldBridge,fieldBridgeHeight} from '../../survey/grandpontSurvey.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {brick,lights,rangeAt,returnBlock} from './grandpontRanges.js'
import {westernRoad,buckinghamBrook,whiteHouseRoad} from './grandpontWestern.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,stack,trim,iron,slate,oak,pane,pi,sides} from '../../architecture/range.js'

// OS 25-inch, Grandpont (the former GWR terminus). South Oxford History,
// Victorian Development, 1879 estate plan and 1880–1914 building sequence:
// 16 ft lots, ten-foot gardens (nine on Western), dwarf walls and railings.
// Earth, 270 1050, 85° and 270°, EA 1m DSM−DTM: most ridges 8–10 m.
// House groups, glazing, the sculleries and plot divisions are interpreted.
const road=(width,...points)=>[points,width,true]
export const grandpontRoads=[
  // NLS Grandpont plate, SP 512 054. Centre between the kerbs,
  // allowing for the unequal garden depths either side of Marlborough.
  profiledStreet([
    [210.5,882,6.7,1.7,2.1],[217.1,927,6.2,1.9,1.6],[227,986,7.5,2.4,3.1],
    [239.7,1059,7.5,2.2,3.1],[247,1101,7.7,1.9,3.2],[251.4,1124,7.3,2,3.2],
    // OS grandpont inset, narrow walks between the terrace boundaries.
    [267.3,1182,6.5,1.5,1.6],[279.9,1231,6.5,1.5,1.6],[293,1284,6.5,1.5,1.6]
  ],true),
  profiledStreet([
    [251.4,1124,7.1,2.1,2.7],[289,1118.4,6.8,1.9,2.9],[329,1111,6.8,2,2.7],
    [368,1103.5,6.7,1.8,2.5],[402,1099,7.4,2.1,2.9],[421,1096.7,7,2,2],[448,1095,7.6,2.2,2.2]
  ],true),
  road(6.2,[305.5,977.5],[310,1002],[321.5,1057],[327,1087],[329,1111]),
  road(6.3,[227,986],[240,977],[254,971],[268,967],[279,967],[293,970],[305.5,977.5]),
  road(5.6,[386,1013],[392,1034],[400,1070],[402,1099]),
  // OS White House Road. The two garden lines step past each other
  // before the southern row starts at the Marlborough junction.
  road(5.5,[211,1293],[232,1290.1],[254,1288.3],[263,1287.4],[276,1285.2],[291.5,1284],[355,1269],[401,1256],[467.8,1238])
]
const red='#a15740',clay='#8e5140',buff='#b89e72',ochre='#ab865e',stone='#bcae91'
const paint=['#3d4540','#4f3026','#5a3835','#273c42','#50533f']
function front(s,x,z,X,Z){
  const u=(x+X)/2,v=(z+Z)/2,t=Math.atan2(z-Z,X-x)
  const f=placed(s.level(u,v),u,v,t,0)
  f.site=placed(s,u,v,t,0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function wall(f,x,z,w,h,c){
  f.box(x,h/2-.33,z,w,h+.66,.196,c)
  f.box(x,h,z,w+.02,.087,.236,trim)
  f.obstacle(x,z,w,.196)
}
function rail(f,x,z,w){
  wall(f,x,z,w,.52,clay)
  f.box(x,1.086,z,w,.053,.054,iron)
  const n=Math.ceil(w/.21)
  for(let j=0;j<n;j++)f.box(x+w*((j+.5)/n-.5),.868,z,.026,.685,.026,iron)
  for(const k of sides){
    f.box(x+k*w/2,.56,z,.204,1.29,.231,red)
    f.box(x+k*w/2,1.244,z,.257,.092,.29,trim)
  }
}
// Marlborough House, 1888, 60 Marlborough Rd at Western Road. P.H. on OS.
// South Oxford History, Pubs. Price, Businesses in Grandpont, p.9.
function tavern(s){
  const {front:f,ends}=rangeAt(front(s,257.9,1115.2,270,1113),'marlborough-house',9.6,6.86,3.13,brick(red),
    'OS Grandpont PH. Price, Businesses in Grandpont p.9','Bar fronts, paint and sign setting')
  for(const k of sides)stack(f,k*3.7,9.31,-4.8,4,red)
  for(const v of [f,ends[-1]]){
    const w=v.w
    v.moulding({y:1.31,colour:paint[0],mitres:v===f?[1,0]:[0,1],
      profile:[[0,-1.993],[.136,-1.993],[.136,1.993],[0,1.993]]})
    for(const k of sides){
      const x=k*w*.288
      lights(v,'bar-'+k,x,1.704,w*.301,1.654,4,2,{kind:'fixed'})
      v.box(x,1.351,.01,w*.302,.69,.052,'#b5b4a3')
      for(const j of sides){
        v.box(x+j*w*.182,1.39,.184,.24,3.27,.416,paint[0])
        v.box(x+j*w*.182,2.691,.19,.449,.203,.514,trim)
      }
      lights(v,'upper-'+k,x,4.935,1.275,1.793)
    }
    v.door({id:'saloon',width:1.427,height:2.17,fanlight:'square',fanHeight:.316,paint:paint[0],kind:'glazed',paired:true})
    lights(v,'landing',0,4.935,1.275,1.793)
    v.sign('MARLBOROUGH  HOUSE',0,3.083,.245,w-.65,.591,paint[0],'#efd19b')
    v.box(0,3.458,.213,w,.13,.512,trim)
  }
  // The disused Old White House west of Hare's 1897 replacement
  // survived until 1919. Retain the smaller footprint, without the
  // proposed extensions (Brasenose College drawings, ibid.).
  const source='South Oxford History, Pubs. Brasenose College drawings, Old White House'
  const {front:old,ends:returns}=rangeAt(front(s,414.2,1239.5,423.9,1236),'old-white-house',11.8,5.431,2.541,
    material('rubble',stone),source,'Sash divisions, eaves and service range')
  for(const k of sides){
    stack(old,k*4.28,7.2,-5.85,2,clay)
    for(const y of [1.521,4.12])lights(old,'room-'+k+'-'+y,k*3.21,y,1.223,1.329,3)
    for(const u of [-2.7,2.7])lights(returns[k],'room-'+u,u,3.86,.83,1.036)
  }
  lights(old,'landing',0,4.12,1.083,1.329,3)
  old.door({id:'entry',width:1.14,height:2.237})
  const wing=face(old,-3.2,-11.8)
  wing.w=7.43
  const yard=rangeAt(wing,'white-house-yard',5.68,3.66,1.934,brick(clay),source,'Yard joinery').rear
  yard.door({id:'yard',width:1.2,height:2,kind:'boarded'})
  for(const k of sides)lights(yard,'store-'+k,k*2.21,1.68,1.14,1.13)
  for(const [x,z,h] of [[399,1192,9],[415,1187,7],[402,1202,7.3],[419,1197,8.4]])tree(s,x,z,h)
}

function tracery(f,id,x,sill,width,height,n,col){
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights:n,rows:7,bars:4,
    rise:width*.42,glass:material('glass',col)})
}

// Parish, A History of St Matthew's Church, p.1, June 1890. Omit the
// 1921 hall. Earth at 293 1178 (115°/17°, 334°/25°) and EA 1m height
// model give the broad 14.4 m west gable and much lower lead aisle roofs.
// The traceries and violet-pink glazing are simplified.
function matthew(s){
  const f=front(s,279.2,1179.8,281.2,1189)
  const w=f.w,d=33
  const source="Parish, A History of St Matthew's Church p.1. EA DSM and Earth 293 1178"
  const inferred='Window pattern and coloured glass',wall=material('rubble',stone)
  // The great window rises above the spring. Stop the nave eaves at
  // the buttresses so no part of the roof band crosses the tracery.
  const nave=building(f,{id:'grandpont/st-matthew',width:w,depth:d,base:-1.42,eaves:8.74,
    roof:{rise:5.53,cover:slate},wall,period:'1907',source,inferred})
  f.box(0,3.66,-d/2,w,10.16,d-2*facingDepth,wall)
  f.block(0,-d/2,w,d)
  pitch(face(f,0,-d/2,pi/2),0,8.74,0,d,w,5.53,slate,wall,[])
  for(const [id,plane] of [['front',f],['east',face(f,0,-d,pi)]]){
    gableFace(plane,{width:w,base:-1.42,eaves:8.74,rise:5.53,wall})
    const g=nave.elevation(id,plane,{top:14.27})
    tracery(g,'great-window',0,2.641,4.727,6.969,4,'#494052')
    for(const k of sides){
      const x=k*(w/2-.339)
      g.box(x,4.213,.354,.701,9.516,.954,stone)
      g.box(x,2.357,.827,.778,5.613,.318,stone)
      for(const y of [1.23,5.066,7.674,8.944])g.box(x,y,.522,.918,.205,1.134,trim)
      g.beam(k*(w/2+.197),8.763,.061,0,14.489,.061,.239,trim)
    }
    g.box(0,10.012,.068,7.295,.143,.241,trim)
    g.cyl(0,11.324,.145,.601,.601,.224,trim,16,0,pi/2)
    g.cyl(0,11.324,.269,.369,.369,.132,iron,16,0,pi/2)
    g.box(0,14.91,.047,.125,1.485,.153,trim)
    g.box(0,15.112,.047,.863,.141,.153,trim)
  }
  for(const k of sides){
    const plane=face(f,k*(w/2+3.82),-16.5,k*pi/2)
    const {front:g,ends:returns}=returnBlock(plane,k<0?'north-aisle':'south-aisle',26.3,3.939,7.77,wall,
      {rise:1.2,cover:'#75777b'},source,inferred)
    g.box(0,8.326,-1.885,26.615,.152,4.29,'#75777b',0,0,.286)
    g.box(0,7.623,.033,26.42,.283,.339,trim)
    g.box(0,1.067,.033,26.42,.203,.364,trim)
    for(let i=0;i<=5;i++){
      const x=(i-2.5)*5.115
      g.box(x,3.415,.268,.641,8,.721,stone)
      for(const y of [1.214,4.881,7.303])g.box(x,y,.33,.782,.202,.78,trim)
      if(i<5&&!(k>0&&i===4))tracery(g,'aisle-'+i,x+2.557,1.79,3.029,4.972,4,k<0?pane:'#584755')
    }
    for(const j of sides){
      // The concealed half of this gable falls inside the nave.
      g.gable(j*13.06,7.75,-3.82,.18,1.125,7.64,wall)
      if(k<0||j<0)tracery(returns[j],'end',0,2,2.395,4.56,3,pane)
    }
  }
  const porch=face(f,7.069,-4.69,pi/2)
  const entry=face(porch,0,3.221)
  entry.w=4.56
  const {front:p,ends:cheeks}=rangeAt(entry,'st-matthew-porch',6.17,4.715,2.559,wall,source,inferred)
  tracery(cheeks[-1],'side',1.65,1.129,2.162,3.021,3,pane)
  p.door({id:'portal',width:1.87,height:3.11,kind:'boarded',paired:true,paint:oak})
  p.gable(0,3.226,.198,.141,1.115,2.012,oak,pi/2)
  for(const k of sides)p.beam(k*1.18,3.263,.293,0,4.615,.293,.217,trim)
  for(const [a,b,A,B] of [[266.7,1164,270.4,1180],[272.5,1190,275,1201],[275,1201,303,1195]]){
    const edge=front(s,a,b,A,B)
    rail(edge.site,0,0,edge.w)
  }
  for(const [x,z,h] of [[280,1171,8.5],[297,1164,7],[308,1190,5.4],[279,1198,5.3]])tree(s,x,z,h)
  const path=front(s,271.5,1187.8,286.8,1197.5)
  path.site.box(0,-.092,0,path.w,.211,1.742,'#c0ad8a')
}

// St Matthew's Infants, 1894 (South Oxford History, Schools, citing the
// Oxford Journal Illustrated's predecessor, 16 Dec 1893). T-plan from OS.
// Earth 302 1297 shows later development. Classroom elevations conjectural.
function infants(s){
  const source='South Oxford History, Schools, 16 Dec 1893. OS Grandpont 25-inch'
  const inferred='Classroom elevations, roof pitch and glazing'
  const entry=front(s,317.4,1290.3,300.1,1292.6)
  const {front:f,ends}=rangeAt(entry,'infants',14.2,5.38,3.997,brick(red),source,inferred)
  const wing=face(entry,0,-20.912,pi)
  wing.w=8.92
  const rear=rangeAt(wing,'infants-wing',6.712,4.743,3.01,brick(red),source,inferred).front
  for(const g of [f,...Object.values(ends)]){
    const w=g===f?f.w:14.2
    for(const y of [1.34,4.472,5.12])g.box(0,y,.087,w,.153,.218,buff)
    for(const k of sides){
      lights(g,'class-'+k,k*w*.29,2.87,3.17,2.733,4,4,{kind:'fixed'})
      for(const j of sides)g.box(k*(w*.296+j*2.15),2.244,.153,.504,5.514,.517,red)
    }
    if(g===f){
      g.door({id:'school',width:1.67,height:2.6,fanlight:'square',fanHeight:.61,paired:true})
      g.sign('INFANTS',0,3.964,.163,2.387,.5,trim,iron)
    }else{
      lights(g,'centre',0,2.87,2.537,2.733,3,4,{kind:'fixed'})
      g.cyl(0,6.345,.14,.931,.931,.287,buff,16,0,pi/2)
      g.cyl(0,6.345,.302,.637,.637,.121,pane,16,0,pi/2)
      for(const k of sides)g.beam(k*7.211,5.346,.176,0,9.57,.176,.244,buff)
    }
  }
  for(const k of sides){
    lights(rear,'rear-'+k,k*2,2.426,2.374,2.395,3,4,{kind:'fixed'})
    stack(f,k*6.349,8.92,-7.11,3,red)
    rail(entry.site,k*5.43,2.117,8.152)
  }
  rangeAt(front(s,320,1315,331,1313.5),'infants-yard',3.782,2.436,.956,brick(clay),source,inferred)
  for(const v of [[303,1309,304,1319],[304,1319,332,1316],[332,1316,330,1307]]){
    const e=front(s,...v)
    wall(e.site,0,0,e.w,1.78,red)
  }
}

function riverside(s){
  // The two broad open ends to Folly Bridge and Brook Street, plus
  // waterside outbuildings on the crescent. Timber cladding inferred.
  const source='OS Grandpont, Berkshire VI.3. Insall fig 2.11. OHC POX0088726, Taunt 1909'
  const inferred='Timber siding, workshop window schedule and door ironwork'
  for(const [name,x,z,t,d,n,h] of [['brook',400.8,1014.5,pi+.386,34,2,4.115],
    ['brook-yard',414,1046,pi+.386,20,1,3.31],['crescent',268,923,pi+.156,10,2,3.72],
    ['buckingham',329,1001,pi+.115,6.86,2,3.24],['marlborough',259,895,1.157,6,3,2.762]]){
    const g=placed(s.level(x,z),x,z,t,0)
    const w=n>2?4.6:7.605
    for(let i=0;i<n;i++){
      const p=face(g,(i+1-n/2)*w,-d/2,pi/2)
      p.w=d
      const {front,ends,rear}=rangeAt(p,name+'-shed-'+(i+1),w,h,w*.266,material('wood','#75533b'),source,inferred)
      const f=ends[-1]
      f.door({id:'slip',width:w*.782,height:h*.72,kind:'boarded',paired:true,paint:paint[0]})
      for(const k of sides){
        f.beam(k*w*.366,.119,.083,k*.244,h*.709,.083,.126,oak)
        f.beam(k*w*.5,h,.082,0,h+w*.266,.082,.145,oak)
      }
      lights(f,'transom',0,h*.872,w*.814,.321,8,1,{kind:'fixed'})
      for(const v of [front,rear]){
        if(v===front?i<n-1:i>0)continue
        for(let b=3;b<d-1;b+=5)lights(v,'bench-'+b,b-d/2,h*.61,2.266,1.195,4,2,{kind:'fixed'})
      }
    }
  }
  const shed=rangeAt(front(s,353,1048,381,1042),'brook-workshop',10.36,3.748,2.59,brick(clay),source,inferred)
  for(let j=-2;j<=2;j++)lights(shed.front,'bench-'+j,j*5.46,1.934,3.158,1.882,5,3,{kind:'fixed'})
  // The house railings on the north of Cobden supply this part of the line.
  for(const [a,b,A,B] of [[229,975,247,965],[247,965,261,961.32],[286,960.33,294,963],[310,977,337,991],[343,994,365,1005],[365,1005,383,1011]]){
    const e=front(s,a,b,A,B)
    rail(e.site,0,0,e.w)
  }
}

// South Oxford History, Oxford's First Football Ground. Oxford City
// moved here in 1900 and hosted England–Germany on 13 March 1909.
// Mudd et al., Oxoniensia 58 (1993), fig. 1, p.34, for the site and
// south stand. Early seating, enclosure and pitch dimensions estimated.
// The east stand replaced the old inn after the war. No penalty arcs.
function whitehouseGround(s){
  const f=face(s,342,1225.7,.247)
  const chalk='#e5dcc3',timber='#695341',post='#eee2c6'
  const line=(x,z,w,d)=>f.box(x,-.049,z,w,.27,d,chalk)
  f.box(0,-.207,0,106,.459,60.4,'#838d5d')
  f.footprint(0,0,112,65)
  line(0,0,.158,57)
  line(0,0,.284,.284)
  for(let i=0;i<48;i++){
    const a=i*pi/24
    f.box(9.15*Math.sin(a),-.049,9.15*Math.cos(a),1.222,.27,.158,chalk,a)
  }
  for(const k of sides){
    line(0,k*28.5,102,.158)
    line(k*51,0,.158,57)
    line(k*40,0,.26,.26)
    for(const [depth,r] of [[5.49,9.145],[16.46,20.119]]){
      line(k*(51-depth),0,.158,2*r)
      for(const j of sides)line(k*(51-depth/2),j*r,depth,.158)
    }
    for(const j of sides){
      f.box(51*k,.695,28.5*j,.071,1.87,.071,post)
      f.box(51*k+.305*j,1.462,28.5*j,.596,.354,.035,red)
      f.box(51*k,1.018,j*3.715,.125,2.958,.125,post)
      f.obstacle(51*k,j*3.715,.125,.125)
      f.beam(51*k,2.438,3.715*j,52.91*k,.021,3.715*j,.056,oak)
    }
    f.box(k*51,2.495,0,.125,.116,7.551,post)
    for(let j=-11;j<=11;j++)f.beam(51*k,2.438,.312*j,52.91*k,.047,.312*j,.016,trim)
    for(let i=1;i<9;i++)f.box((51+i*.212)*k,2.438-i*.265,0,.017,.017,7.32,trim)
    f.box(k*55,.993,0,.092,.11,60.6,timber)
    f.box(0,.993,k*30.3,110,.11,.092,timber)
    for(let i=-10;i<=10;i++)f.box(k*55,.332,i*3,.119,1.474,.119,timber)
    for(let i=-18;i<=18;i++)f.box(i*3,.332,k*30.3,.119,1.474,.119,timber)
    f.box(k*57,.731,0,.178,2.426,67.4,timber)
    f.obstacle(k*57,0,.178,67.4)
  }
  f.box(0,.731,-33.7,114,2.426,.178,timber)
  f.obstacle(0,-33.7,114,.178)
  for(const [x,w] of [[-26,62],[33.5,47]]){
    f.box(x,.731,33.7,w,2.426,.178,timber)
    f.obstacle(x,33.7,w,.178)
  }
  for(const x of [5,10])f.box(x,1.315,33.7,.317,3.55,.317,timber)
  f.sign('OXFORD CITY  F.C.',7.5,2.827,33.7,5.6,.692,'#374353',post)
  const [a,b]=f.survey(23.5,30.95)
  const stand=placed(s.level(a,b),a,b,f.yaw+pi,0)
  const model=building(stand,{id:'grandpont/white-house-stand',period:1907,width:25,depth:3.646,
    eaves:4.126,base:-.61,wall:material('wood',timber),source:'Mudd et al., Oxoniensia 58 fig.1, South Oxford History, Oxford’s First Football Ground',
    inferred:'Seat tiers, posts, braces and pitch of the canopy'})
  const elevation=model.elevation('pitch',stand)
  for(let i=0;i<6;i++)elevation.part('bay-'+i,{x:(i-2.5)*4.096,y:2,width:3.955,height:4})
  stand.box(0,1.627,-3.566,25,4.44,.193,timber)
  stand.block(0,-1.823,25,3.646)
  for(let i=0;i<5;i++){
    stand.box(0,.15*i-.24,-.338-.682*i,25,.875+i*.301,.696,timber)
    stand.box(0,.15*i+.232+i*.151,-.338-.682*i,25,.084,.767,ochre)
  }
  for(let j=-3;j<=3;j++){
    stand.box(j*4.096,1.873,-.312,.141,4.631,.141,paint[0])
    stand.beam(j*4.096,3.135,-.314,j*4.096,4.033,-1.433,.132,paint[0])
  }
  stand.box(0,4.047,-1.706,25.57,.176,4.331,slate,0,0,-.095)
  stand.box(0,4.126,.443,25.57,.243,.155,trim)
}

function whiteHouseCrossing(s){
  const {a,b,y,angle,length,width}=fieldBridge
  const level=s.level(a,b),p=placed(level,a,b,angle,y-level.height)
  const h=x=>fieldBridgeHeight(x)-y
  const count=Math.ceil(length/.24),step=length/count
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*step
    const tilt=Math.atan2(h(x+step/2)-h(x-step/2),step)
    p.box(x,h(x)-.065,0,step-.007,.13,width,'#907353',0,tilt)
  }
  for(const k of sides){
    p.obstacle(0,k*1.02,length,.105)
    let previous
    for(const x of [-9,-7,-5,-3,0,3,5,7,9]){
      p.box(x,h(x)+.25,k*1.02,.134,1.35,.134,oak)
      if(Math.abs(x)===3)p.box(x,-1.57,k*.81,.27,2.94,.27,oak)
      if(previous!==undefined){
        for(const [offset,z,size] of [[-.26,.81,.24],[.77,1.02,.1]])
          p.beam(previous,h(previous)+offset,k*z,x,h(x)+offset,k*z,size,oak)
      }
      previous=x
    }
    p.box(k*5,-1.2,0,3.98,2.1,width-.06,stone)
  }
}
export function grandpont(s){
  whiteHouseCrossing(s)
  marlboroughCobden(s)
  buckinghamBrook(s)
  westernRoad(s)
  whiteHouseRoad(s)
  tavern(s)
  matthew(s)
  infants(s)
  riverside(s)
  whitehouseGround(s)
}
