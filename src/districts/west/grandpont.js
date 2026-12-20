import {profiledStreet} from '../../survey/streetProfile.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,door,sash,pitch,opening,stack,trim,iron,slate,oak,pane,pi,sides} from '../../architecture/range.js'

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
  road(5.5,[211,1293],[254,1285],[291.5,1284],[355,1269],[401,1256],[467.8,1238])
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
function range(f,w,d,h,t,c){
  masonry(f,0,h/2-.49,-d/2,w,h+.98,d,c,0,c===stone?'rubble':'brick')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,t,slate,c)
  f.box(0,h-.089,.027,w,.137,.192,iron)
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
function bay(f,x,tall,c){
  const h=tall?5.99:3.08
  f.box(x,h/2-.35,.382,1.72,h+.7,.827,c)
  for(const k of sides){
    const v=face(f,x+k*.974,.396,k*pi/4)
    v.box(0,h/2-.36,-.156,.851,h+.72,.567,c)
    for(const y of tall?[1.706,4.62]:[1.706])sash(v,0,y,.534,1.53,1)
  }
  for(const y of tall?[1.706,4.62]:[1.706]){
    sash(face(f,x,.8),0,y,1.27,1.53,2)
    f.box(x,y+.952,.461,2.565,.149,1.112,trim)
  }
  f.box(x,h-.048,.46,2.67,.132,1.14,slate,0,0,.214)
  f.obstacle(x,.45,2.39,.96)
}
function rear(f,w,d,l,k,i,c){
  const g=face(f,0,-d,pi),p=face(f.site,0,-d,pi)
  sash(g,-k*.26*w,4.49,.91,1.21,2)
  if(l<5)return
  const t=face(g,k*.212*w,3.86)
  range(t,2.45,3.87,i%3?4.63:2.49,1.04,c)
  t.box(0,.96,.083,.91,2.3,.179,oak)
  if(i%3)sash(t,0,3.43,.861,1.064,2)
  p.box(0,-.089,l/2,w,.186,l,i%3?'#87865e':'#918565')
  p.box(w/2,.56,l/2,.133,1.706,l,clay)
  p.obstacle(w/2,l/2,.133,l)
  wall(p,0,l,w,1.45,clay)
  if(l>8){
    p.box(k,.88,l-.97,1.495,2.5,1.935,ochre)
    p.box(k,2.17,l-.99,1.68,.133,2.12,slate,0,0,-.137)
    p.obstacle(k,l-.97,1.495,1.935)
  }
}
// Small builders bought contiguous groups. Keep common roof lines within
// each purchase, with party stacks and paired entry paths.
function terrace(s,x,z,X,Z,n,c,l,style=1,d=8.2){
  const f=front(s,x,z,X,Z),w=f.w/n,h=style===2?6.64:style===0?5.87:6.19,r=style===2?2.82:2.46
  range(f,f.w,d,h,r,c)
  const band=c===buff||c===ochre?red:trim
  for(const y of [3.13,h-.344])f.box(0,y,.043,f.w,.114,.126,band)
  for(let i=0;i<n;i++){
    const a=(i+.5)*w-f.w/2,g=face(f,a,0),k=i%2?-1:1,b=-k*.182*w,u=k*(w/2-.896)
    g.site=face(f.site,a,0)
    door(g,u,.938,2.36,paint[(i+Math.floor(x))%paint.length])
    g.box(u,2.24,.228,.873,.226,.067,pane)
    if(style)bay(g,b,style===2,c)
    else sash(g,b,1.61,1.38,1.62,2)
    if(style!==2)sash(g,b,4.58,1.113,1.464,2)
    sash(g,u,4.58,.842,1.464,2)
    for(const v of [b,u])g.box(v,5.439,.09,v===u?1.25:1.51,.186,.215,band)
    if(style===2){
      g.gable(b,h-.19,-.858,2.275,1.695,2.72,c,pi/2)
      for(const j of sides){
        g.box(b+j*.699,h+.686,-.83,2.248,.153,2.54,slate,0,-j*.886)
        g.beam(b+j*1.462,h-.177,.398,b,h+1.613,.398,.115,trim)
      }
      g.cyl(b,h+.409,.313,.259,.259,.193,pane,12,0,pi/2)
    }
    if(i%2===0)stack(g,w/2-(i===n-1?.932:0),h+r-.479,-d/2,4,red)
    rear(g,w,d,l,k,i,c)
    if(i%3===1&&l>13)tree(s,...f.site.point(a+k,-d-l*.69),4.3+i%4)
    g.site.box(u,-.095,1.496,1.054,.228,2.992,'#b6a58b')
    rail(g.site,-k*.759,2.875,w-1.623)
    g.site.box(w/2,.177,1.411,.132,.71,2.847,clay)
  }
}
function houses(s){
  const row=(...args)=>terrace(s,...args)
  // Marlborough Road. Long gardens against the west embankment.
  row(208,922,205.1,902,4,buff,22,0)
  row(211.1,939,209,925,3,red,23)
  row(217,978,211.5,940,8,ochre,22)
  row(220,993,217,978,3,red,21,2)
  row(227,1038,221,999,8,buff,24,0)
  row(231,1062,227,1038,5,red,25)
  row(234.7,1083,231,1062,4,clay,25,1)
  row(241.8,1123,235.4,1087,8,buff,24,0)
  row(249,1152,241.8,1123,6,red,24)
  row(257.6,1191,249,1152,8,ochre,23,1)
  row(268,1229,263,1209,4,red,24,2)
  row(282,1278,274,1250,6,buff,19)
  row(218.7,888,223.6,921,6,red,16)
  row(224,922,231,966.5,9,buff,18,0)
  row(240,1018,247.2,1057,8,ochre,20)
  row(251,1080,252.4,1089,2,red,16,0)
  row(254,1095,256,1106,2,buff,6,0)
  row(262.5,1141,267,1161,4,red,7)
  // Cobden Crescent and Buckingham Street.
  row(270,981,239,990,6,buff,11)
  row(296,980,282,981,3,red,10,0)
  row(261,955,279,955,3,ochre,6,1)
  row(319,1010,324.8,1040,6,red,22,2)
  row(324.8,1040,331,1074,7,buff,22)
  row(331.7,1076,335.5,1098,4,red,8,0)
  row(318.3,1082,313.4,1050,7,red,19)
  row(313.4,1050,304.4,1007.9,9,clay,18,2)
  // Western Road and the short return on Brook Street.
  row(270,1113,290,1109.4,4,buff,12,0)
  row(290,1109.4,317.7,1104.3,6,red,12)
  row(342,1100.7,366,1096,5,red,10,1)
  row(366,1096,393.2,1091.5,6,buff,10,0)
  row(408,1090,420,1088,2,red,6)
  row(400,1107,366,1111.5,7,buff,18)
  row(366,1111.5,336,1118,6,red,20,2)
  row(336,1118,301,1124.3,7,ochre,24)
  row(301,1124.3,265.5,1130,7,buff,14,0)
  row(390,1066,386,1046,4,red,6,0)
}

// Marlborough House, 1888, 60 Marlborough Rd at Western Road. P.H. on OS.
// South Oxford History, Pubs. Price, Businesses in Grandpont, p.9.
function tavern(s){
  const f=front(s,257.9,1115.2,270,1113)
  range(f,f.w,9.6,6.86,3.13,red)
  stack(f,-3.7,9.31,-4.8,4,red)
  stack(f,3.7,9.31,-4.8,4,red)
  for(const [v,w] of [[f,f.w],[face(f,-f.w/2,-4.8,-pi/2),9.6]]){
    v.box(0,1.31,.055,w,3.986,.163,paint[0])
    for(const k of sides){
      const x=k*w*.288
      opening(face(v,0,.157),x,1.704,w*.301,1.654,4,2)
      v.box(x,1.351,.39,w*.302,.69,.052,'#b5b4a3')
      for(const j of sides){
        v.box(x+j*w*.182,1.39,.184,.24,3.27,.416,paint[0])
        v.box(x+j*w*.182,2.691,.19,.449,.203,.514,trim)
      }
      sash(v,x,4.935,1.275,1.793,2)
    }
    door(face(v,0,.159),0,1.427,2.586,paint[0])
    sash(v,0,4.935,1.275,1.793,2)
    v.sign('MARLBOROUGH  HOUSE',0,3.083,.245,w-.65,.591,paint[0],'#efd19b')
    v.box(0,3.458,.213,w,.13,.512,trim)
  }
  // The disused Old White House west of Hare's 1897 replacement
  // survived until 1919. Retain the smaller footprint, without the
  // proposed extensions (Brasenose College drawings, ibid.).
  const old=front(s,414.2,1239.5,423.9,1236)
  range(old,old.w,11.8,5.431,2.541,stone)
  for(const k of sides){
    stack(old,k*4.28,7.2,-5.85,2,clay)
    for(const y of [1.521,4.12])sash(old,k*3.21,y,1.223,1.329)
    const side=face(old,k*old.w/2,-5.9,k*pi/2)
    for(const u of [-2.7,2.7])sash(side,u,3.86,.83,1.036,2)
  }
  sash(old,0,4.12,1.083,1.329)
  door(old,0,1.14,2.357)
  range(face(old,-3.2,-11.799),7.43,5.68,3.66,1.934,clay)
  for(const [x,z,h] of [[399,1192,9],[415,1187,7],[402,1202,7.3],[419,1197,8.4]])tree(s,x,z,h)
}

function tracery(f,x,sill,w,h,n,col){
  const r=w*.42,y=sill+h-r
  f.box(x,(sill+y)/2,.096,w+.3,y-sill+.327,.232,trim)
  f.gable(x,y,.096,.232,r+.232,w+.3,trim,pi/2)
  f.box(x,(sill+y)/2,.225,w,y-sill,.052,col)
  f.gable(x,y,.225,.052,r,w,col,pi/2)
  f.cyl(x,y+r*.54,.317,.101*w,.101*w,.118,trim,16,0,pi/2)
  f.cyl(x,y+r*.54,.387,.068*w,.068*w,.056,col,16,0,pi/2)
  for(const j of sides){
    f.beam(x+j*(w/2+.08),y,.302,x,y+r+.13,.302,.193,trim)
    const a=x+j*w*.228,b=y+.101*w
    f.cyl(a,b,.327,.108*w,.108*w,.131,trim,12,0,pi/2)
    f.cyl(a,b,.397,.072*w,.072*w,.068,col,12,0,pi/2)
  }
  for(let j=0;j<n;j++){
    const a=x+w*(j/n-.5),b=w/n
    if(j)f.box(a,(sill+y)/2,.284,.128,y-sill,.164,trim)
    for(const k of [0,1])f.beam(a+k*b,y-.351*b,.284,a+b/2,y+.058,.284,.107,trim)
  }
  f.box(x,sill-.076,.227,w+.52,.211,.476,trim)
  f.box(x,y+.014,.292,w,.117,.146,trim)
  for(let j=1;j<5;j++)f.box(x,sill+j*(y-sill)/5,.263,w,.048,.052,iron)
}

// Parish, A History of St Matthew's Church, p.1, June 1890. Omit the
// 1921 hall. Earth at 293 1178 (115°/17°, 334°/25°) and EA 1m height
// model give the broad 14.4 m west gable and much lower lead aisle roofs.
// The traceries and violet-pink glazing are simplified.
function matthew(s){
  const f=front(s,279.2,1179.8,281.2,1189)
  const w=f.w,d=33
  range(face(f,w/2,-d/2,pi/2),d,w,8.74,5.53,stone)
  for(const g of [f,face(f,0,-d,pi)]){
    tracery(g,0,2.641,4.727,6.969,4,'#494052')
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
    const g=face(f,k*(w/2+3.82),-16.5,k*pi/2)
    masonry(g,0,3.532,-1.969,26.3,8.47,3.939,stone)
    g.block(0,-1.969,26.3,3.939)
    g.box(0,8.326,-1.885,26.615,.152,4.29,'#75777b',0,0,.286)
    g.box(0,7.623,.033,26.42,.283,.339,trim)
    g.box(0,1.067,.033,26.42,.203,.364,trim)
    for(let i=0;i<=5;i++){
      const x=(i-2.5)*5.115
      g.box(x,3.415,.268,.641,8,.721,stone)
      for(const y of [1.214,4.881,7.303])g.box(x,y,.33,.782,.202,.78,trim)
      if(i<5)tracery(g,x+2.557,1.79,3.029,4.972,4,k<0?pane:'#584755')
    }
    for(const j of sides)tracery(face(g,j*13.15,-1.911,j*pi/2),0,2,2.395,4.56,3,pane)
  }
  const porch=face(f,7.069,-4.69,pi/2)
  const p=face(porch,0,3.221)
  range(p,4.56,6.17,4.715,2.559,stone)
  tracery(face(p,-2.28,-2.984,-pi/2),0,1.129,2.162,3.021,3,pane)
  door(p,0,1.87,3.23,oak)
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
  const f=front(s,317.4,1290.3,300.1,1292.6)
  range(f,f.w,14.2,5.38,3.997,red)
  const rear=face(f,0,-19.2,pi)
  range(rear,8.92,6.712,4.743,3.01,red)
  for(const g of [f,face(f,f.w/2,-7.1,pi/2),face(f,-f.w/2,-7.1,-pi/2)]){
    const w=g===f?f.w:14.2
    for(const y of [1.34,4.472,5.12])g.box(0,y,.087,w,.153,.218,buff)
    for(const k of sides){
      opening(g,k*w*.29,2.87,3.17,2.733,4,3)
      for(const j of sides)g.box(k*(w*.296+j*2.15),2.244,.153,.504,5.514,.517,red)
    }
    if(g===f){
      door(g,0,1.67,3.329)
      g.sign('INFANTS',0,3.964,.163,2.387,.5,trim,iron)
    }else{
      opening(g,0,2.87,2.537,2.733,3,3)
      g.cyl(0,6.345,.14,.931,.931,.287,buff,16,0,pi/2)
      g.cyl(0,6.345,.302,.637,.637,.121,pane,16,0,pi/2)
      for(const k of sides)g.beam(k*7.211,5.346,.176,0,9.57,.176,.244,buff)
    }
  }
  for(const k of sides){
    opening(rear,k*2,2.426,2.374,2.395,3,3)
    stack(f,k*6.349,8.92,-7.11,3,red)
    rail(f.site,k*5.43,2.117,8.152)
  }
  range(front(s,320,1315,331,1313.5),11,3.782,2.436,.956,clay)
  for(const v of [[303,1309,304,1319],[304,1319,332,1316],[332,1316,330,1307]]){
    const e=front(s,...v)
    wall(e.site,0,0,e.w,1.78,red)
  }
  // Roundabout Close. Kingerlee's terrace postdates this OS revision.
  // South Oxford History, Victorian Development: lots sold May 1900.
  terrace(s,347,1280,321,1286,5,red,11,2,9)
  terrace(s,441,1254,363,1276,16,red,12,2,9)
}

function riverside(s){
  // The two broad open ends to Folly Bridge and Brook Street, plus
  // waterside outbuildings on the crescent. Timber cladding inferred.
  for(const [x,z,t,d,n,h] of [[400.8,1014.5,pi+.386,34,2,4.115],[414,1046,pi+.386,20,1,3.31],
    [268,923,pi+.156,10,2,3.72],[329,1001,pi+.115,8.35,2,3.24],
    [385,969,pi+.043,9,2,4.41],[259,895,1.157,6,3,2.762]]){
    const g=placed(s.level(x,z),x,z,t,0)
    const w=n>2?4.6:7.605
    for(let i=0;i<n;i++){
      const f=face(g,(i+.5-n/2)*w,0)
      f.box(0,h/2-.445,-d/2,w,h+.89,d,'#75533b')
      f.block(0,-d/2,w,d)
      pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,w*.266,slate,oak)
      for(const k of sides){
        f.box(k*w*.198,h*.362,.101,w*.389,h*.886,.172,paint[0])
        f.beam(k*w*.366,.119,.232,k*.244,h*.709,.232,.126,oak)
      }
      f.box(0,h*.907,.111,w*.814,.411,.101,pane)
      for(let j=-3;j<=3;j++)f.box(j*w*.122,h*.907,.173,.063,.434,.095,trim)
      for(const k of sides){
        const v=face(f,k*w/2,-d/2,k*pi/2)
        for(let b=3;b<d-1;b+=5)opening(v,b-d/2,h*.61,2.266,1.195,4)
      }
    }
  }
  const shed=front(s,353,1048,381,1042)
  range(shed,shed.w,10.36,3.748,2.59,clay)
  for(let j=-2;j<=2;j++)opening(shed,j*5.46,1.934,3.158,1.882,5,2)
  for(const [a,b,A,B] of [[229,975,247,965],[247,965,266,960],[266,960,282,959],[282,959,294,963],[310,977,337,991],[343,994,365,1005],[365,1005,383,1011]]){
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
  const stand=face(f,23.5,30.95,pi)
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

export function grandpont(s){
  houses(s)
  tavern(s)
  matthew(s)
  infants(s)
  riverside(s)
  whitehouseGround(s)
}
