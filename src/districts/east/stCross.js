import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {run,face,shell,wall,pitch,door,sash,opening,stack,ash,stone,trim,shadow,brick,iron,slate,oak,cream,pi,sides} from '../central/highSouthStone.js'
import {holywellChurch} from './holywellChurch.js'
import {collegeSports,rails} from './collegeSports.js'

const tile='#854c39',red='#9b4f39',buff='#c2af8d',plaster='#dcd1b9',green='#2d473d',R=pi/2

// A cross roof returns into the main roof. Its gable, casements and
// bargeboards all share the projecting face, including on the returns.
function gable(f,x,y,w,r,d,c,roof=tile){
  const g=face(f,x,.34)
  const side=face(g,0,-d/2,R)
  pitch(side,0,y,0,d,w,r,roof,c)
  for(const k of sides)g.beam(k*(w/2+.11),y,.106,0,y+r+.13,.106,.155,trim)
  return g
}
function bay(f,x,w,y,h,c){
  const a=face(f,x,1.11)
  a.box(0,y,-.55,w,h+.45,1.12,c)
  for(const e of sides){
    a.box(0,y+e*(h/2+.21),-.52,w+.28,.181,1.46,trim)
    opening(face(a,e*w*.5,-.54,e*R),0,y,.65,h,1)
  }
  opening(a,0,y,w-.35,h,3)
}
function hood(f,x,c){
  door(f,x,1.04,2.32,c)
  f.box(x,2.74,.52,1.97,.12,1.13,cream)
  f.box(x,2.93,.53,2.08,.15,1.32,tile,0,0,.31)
  for(const k of sides)f.beam(x+k*.75,2.19,.14,x+k*.75,2.74,.89,.097,cream)
}
function boundary(points,h,c=stone){
  for(let i=1;i<points.length;i++)wall(...points[i-1],...points[i],h,c)
}
function house(a,b,A,B,d,h,r,c,n,roof=tile){
  const f=run(a,b,A,B),back=shell(f,d,h,r,c,roof)
  for(let j=0;j<n;j++){
    const u=f.w*((j+.5)/n-.5)
    for(const p of [f,back]){
      sash(p,u,h-1.59,1.34,1.65)
      if(j===Math.floor(n/2))door(p,u,1.16,2.39,p===f?green:oak)
      else sash(p,u,1.66,1.42,1.75)
    }
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*R)
    for(const u of [-.24*d,.24*d])for(const y of [1.73,h-1.59])sash(g,u,y,1.16,1.56)
    opening(g,0,h+.68,1.05,1.14,2,0)
    stack(f,k*(f.w/2-1.03),h+r,-d/2,3,brick)
  }
  return f
}

// Oxford Heritage Walks 3, pp.21–22. Castle, Field & Castle's 1891
// terrace fronts, then 12–20 Manor Place with bays (1896). Footprints,
// yard wings and gable rhythm from the OS and Earth 164° and 269° at
// 1106,-188. EA DSM minus DTM: 9–11 m over the front ridges.
function manorPlace(s){
  function terrace(a,b,A,B,n,bays=false){
    const f=run(a,b,A,B),w=f.w/n
    const back=shell(f,7.82,6.28,3.17,red,'#744e42')
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*w,k=i%2?1:-1
      const g=gable(f,x-k*.68,6.25,w*.69,2.47,4.36,'#8c4532')
      for(let j=0;j<9;j++)g.box(0,6.37+j*.24,.015,w*.67*(1-j/10),.037,.039,'#713a2b')
      opening(g,0,7.12,1,1.24,2,0,cream)
      sash(f,x-k*.73,4.79,1.6,1.77,2)
      sash(f,x+k*1.46,4.79,.87,1.52,2)
      if(bays)bay(f,x-k*.78,2.4,1.67,1.76,red)
      else sash(f,x-k*.77,1.74,1.93,1.86)
      hood(f,x+1.41*k,[green,'#553b2d','#344556'][i%3])
      f.box(x-w*.49,3.11,.12,.109,6.51,.12,iron)
      if(i%2===0)stack(f,x+.35*w,9.59,-4.07,4,brick)
      for(const y of [1.67,4.29])sash(back,-x+k*1.69,y,1.07,1.36,2)
      const wing=face(back,-x-k*.98,5.9)
      wing.w=w*.55
      shell(wing,5.96,4.89,1.59,brick,slate)
      door(wing,0,1.01,2.14)
      sash(wing,0,3.86,1.07,1.35)
      const p=face(back,-x-w/2,9.29)
      p.box(0,.61,0,.211,2.46,18.58,brick)
      p.block(0,0,.2,18.58,false)
      for(const sign of sides){
        const size=sign*k>0?.6:3.67
        f.box(x+sign*(w-size)*.5,.1,2.52,size,1.25,.31,red)
        f.box(x+sign*(w-size)*.5,.77,2.52,size,.128,.371,trim)
        f.block(x+sign*(w-size)*.5,2.52,size,.31,false)
      }
    }
  }
  terrace(1096,-226.2,1062.18,-216.5,6)
  terrace(1129.75,-235.88,1113.13,-231.16,3)
  terrace(1115.58,-169.72,1107.73,-197.54,5)
  terrace(1120.48,-201.61,1128.77,-173.34,5,true)
  terrace(1129.2,-171.12,1137.42,-143.52,5,true)
  house(1123.67,-143.41,1120,-156.43,9.11,6.27,3.47,red,3)
  boundary([[1061,-216.41],[1071,-180],[1082,-145],[1117,-135],[1142,-133],[1166,-125]],1.91,brick)
  boundary([[1130,-238],[1145,-194],[1160,-144]],1.56,brick)
  for(const [x,z] of [[1073,-183],[1081,-168],[1092,-145],[1144,-188],[1150,-158],[1112,-157]])tree(s,x,z,7.48)
}

// The 1900 Holywell Manor OS detail shows the penitentiary, chapel and
// gardens before Balliol opened the court. Oxfordshire Buildings Index
// p.74, 1862 chapel and 1883–91 additions. Use only the old left-hand
// work in the 1933 photograph. Lost laundry and chapel heights inferred.
function manor(s){
  const f=run(1010.1,-197.54,998.42,-172.98)
  const rear=shell(f,8.86,6.7,4.17,'#af9e81','#766354')
  for(const [x,w] of [[-11.02,4.78],[9.41,7.43]]){
    const u=face(f,x,.81)
    u.w=w
    u.box(0,2.7,-.48,w,8.31,1,stone)
    u.block(0,-.48,w,.97)
    const g=gable(u,0,6.89,w,4,9.64,stone,'#766354')
    opening(g,0,8.1,1.72,1.65,2)
    for(const y of [1.92,5.22])opening(u,0,y,w*.57,1.94,4)
  }
  for(const x of [-6.41,-2.81,1.06,4.16]){
    if(x===-2.81)hood(f,x,oak)
    else opening(f,x,1.81,2.02,1.92,3)
    opening(f,x,5.23,1.79,1.57,3)
    for(const y of [1.84,5.16])opening(rear,-x,y,1.89,1.79,3)
  }
  for(const x of [-7.9,4.92,11.32])stack(f,x,11.33,-4.27,4,stone)
  const chapel=run(1004.63,-171.92,1026.02,-164.62)
  shell(chapel,7.13,5.64,3.81,stone,tile)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*3.47
    lancet(chapel,x,1.61,1.72,3.29,2,1.41)
    chapel.box(x-1.68,2.01,.2,.42,5.79,.63,ash)
  }
  lancet(face(chapel,chapel.w/2,-3.56,R),0,1.84,3.63,5.48,3,2)
  house(1025.36,-171.68,1032.87,-190.4,6.81,6.51,2.87,stone,5)
  house(1015.41,-196.67,1032.79,-190.51,7.47,6.51,2.93,stone,4)
  house(1029.33,-205.36,1016.77,-194.71,5.34,6.31,2.61,brick,4)
  house(1035.17,-187.92,1053.44,-181.73,6.51,4.29,2.19,brick,5)
  const chimney=site(0,0,1045.34,-187.49)
  chimney.cyl(0,5.58,0,.48,.81,13.43,brick,10)
  chimney.cyl(0,12.29,0,.68,.64,.5,brick,10)
  chimney.block(0,0,1.35,1.35)
  boundary([[999,-165.39],[1022,-156.12],[1031,-146],[1121,-128]],2.61)
  boundary([[1030,-211.4],[1054,-217],[1062,-215],[1083,-136]],2.24)
  boundary([[1027,-164.32],[1078,-151]],1.93)
  for(let i=0;i<5;i++){
    s.box(1055+i*3.53,.011,-174+i*1.13,2.43,.18,18.68,'#69553b',-.271)
    for(let j=-5;j<=5;j++)s.ball(1055+i*3.53-.4*j,.26,-174+i*1.13+1.52*j,1.1,.28,.49,i%2?'#5d773e':'#677543',-.271)
  }
  for(const [x,z] of [[1040,-151],[1054,-147],[1069,-144],[1071,-187],[1044,-201],[1054,-204],[1032,-161]])tree(s,x,z,6.4)
}

// E.G. Bruton's 1866 racket courts. JOJ 13 Oct 1866 5c: twin 60 x 30 ft
// courts plus ancillary rooms. The 1900 OS penitentiary map shows the
// skating rink and the old cottages, before the later institutional site.
function courts(s){
  const f=run(984.63,-239.32,1003.66,-246.68)
  f.block(0,-21.39,f.w,42.78)
  f.box(0,4.18,-21.39,f.w,11.19,42.78,brick)
  for(const k of sides){
    const u=k*f.w/4
    pitch(face(f,u,-21.39,R),0,9.77,0,42.87,f.w/2,2.57,slate,brick)
    f.cyl(u,12.88,-21.4,.24,.54,1.22,iron,8)
    const side=face(f,k*f.w/2,-21.39,k*R)
    for(let j=-4;j<=4;j++){
      const x=j*4.51
      side.box(x-2.25,4.32,.14,.54,10.71,.5,'#894730')
      opening(side,x,7.89,2.89,1.72,4)
      side.box(x,6.48,.13,4.56,.24,.29,trim)
    }
    for(const j of [-1,0,1])opening(f,u+j*2.83,7.85,1.46,2.74,2)
    f.cyl(u,10.8,.17,.48,.48,.12,stone,16,0,R)
  }
  for(const y of [1,6.11,9.44])f.box(0,y,.1,f.w,.31,.42,trim)
  const entrance=face(f,-2.91,2)
  entrance.w=6.23
  shell(entrance,2.21,4.37,1.59,brick,slate)
  door(entrance,0,2.33,3.18,green)
  entrance.sign('RACKET COURTS',0,3.81,.16,4.99,.6,green,cream)
  const rink=face(f,f.w/2+10.45,-5.51)
  rink.w=17.62
  shell(rink,40.84,5.38,3.11,brick,slate)
  const side=face(rink,rink.w/2,-20.42,R)
  for(let i=-4;i<=4;i++)opening(side,i*4.26,3.36,2.71,2.04,3)
  for(const x of [-6.2,6.2])opening(rink,x,2.75,2.27,2.17,3)
  door(rink,0,2.63,3.16)
  // OS Cherwell plate, west limit of the block east of the lane.
  house(976.2,-206,980.6,-224,6.39,4.78,2.23,stone,5)
  house(941.9,-254,934,-251.8,6.9,4.72,2.25,stone,2)
  house(978,-201.64,992,-211.34,6.89,5.1,2.07,stone,4)
  boundary([[941,-238],[962,-236],[981,-233],[985,-231]],1.49)
  boundary([[1006,-211],[1024,-222],[1052,-229],[1089,-240],[1123,-249]],1.6)
  rails(s,[[1034,-307],[1089,-324],[1121,-250]],true)
  for(let j=0;j<12;j++)tree(s,1039+j%4*12+Math.sin(j)*3,-247-Math.floor(j/4)*22-j%4*4,6.82+1.48*Math.sin(j))
  for(const [x,z] of [[955,-262],[952,-229],[958,-248],[994,-226],[1010,-230],[1028,-232]])tree(s,x,z,9.5)
}

// George & Yeates, 1896–97. Compare Oxford Heritage Walks 3 p.26 and
// Earth from the south-east. The earlier Holywell Cottage is at the other
// end of Love Lane (Mrs Florey's lodgings, Oxford History directories).
function street(s){
  for(const [x,z,X,Z,n,c] of [[951.86,-90.47,958.37,-105.55,1,'#ddd2bc'],[959.57,-107.68,974.12,-141.26,4,'#c9bc9f']]){
    const f=run(x,z,X,Z),w=f.w/n
    const back=shell(f,11.81,7.39,3.9,c,'#754c3c')
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w
      hood(f,u-2.5,green)
      for(const y of [1.91,5.41])opening(f,u+1.1,y,3.49,1.86,4,1,cream)
      for(const y of [1.8,5.02])for(const j of sides)sash(back,-u+j*1.94,y,1.21,1.59)
      if(n===1){
        f.sign('1897',-2.51,3.48,.14,.96,.43,stone,iron)
        for(const k of sides){
          const g=gable(f,5.54*k,7.35,4.79,3.05,6.04,c)
          opening(g,0,8.53,1.71,1.62,2,1,cream)
          for(const y of [1.87,5.1])sash(f,k*5.53,y,1.61,1.87)
        }
      }else{
        const g=gable(f,u+.68,7.35,4.64,2.83,5.42,c)
        opening(g,0,8.42,1.91,1.56,3,1,cream)
      }
      stack(f,u-w*.43,11.49,-5.76,4,brick)
      wall(...f.point(u-w/2,-11.72),...f.point(u-w/2,-31),1.99,brick)
    }
  }
  const f=run(920.98,-10.17,927.44,-29.67)
  const rear=shell(f,8.37,5.91,3.04,'#b8aa8e',slate)
  for(let i=-2;i<=2;i++){
    const x=i*3.89
    opening(f,x,4.59,1.44,1.84,2,1,cream)
    if(i)opening(f,x,1.63,1.55,1.71,2,1,cream)
    else door(f,x,1.23,2.48,'#20364a')
    sash(rear,x,4.53,1.21,1.48)
  }
  for(const x of [-6.98,0,6.98]){
    f.box(x,6.72,-.84,1.82,1.88,2.06,slate)
    gable(f,x,7.59,1.95,.86,2.61,plaster,slate)
    opening(face(f,x,.19),0,6.77,1.33,1.45,2,1,cream)
  }
  stack(f,5.06,9.16,-4.41,3,brick)
  wall(927.44,-29.67,936.27,-43.28,2.29,brick)
  house(938.89,-1.52,932.46,2.69,7.21,5.43,2.64,stone,2)
  house(948.64,-27.56,940.69,-12.42,6.71,5.36,2.42,stone,4)
  house(957.28,-44.61,951.11,-33.21,6.91,5.83,2.93,stone,3)
  boundary([[931,4.83],[938,-15],[951,-36],[961,-54],[988,-45],[1042,-24],[1102,-1],[1134,11],[1161,23],[1178,44]],2.62)
  for(const [x,z,X,Z,d,n] of [[772,-36,773,-57,5.06,5],[804,-31,806,-49,4.81,4],[841,-51,856,-49,5.04,3],[875,-45,891,-43,4.36,3],[909,-27,912,-39,6.79,3]]){
    house(x,z,X,Z,d,4.37,1.97,brick,n,slate)
  }
  for(const [x,z,X,Z] of [[752,-74,790,-71],[790,-71,825,-66],[825,-66,853,-62],[853,-62,913,-48],[913,-48,937,-43]])wall(x,z,X,Z,1.91)
  for(let i=0;i<16;i++)tree(s,755+10.2*i,-43+i*.98+7*Math.sin(i*4),5.41+i%4)
  for(const [x,z] of [[769,-95],[790,-94],[814,-93],[840,-89],[870,-72],[888,-69],[901,-65],[919,-59],[932,-52]])tree(s,x,z,8.61)
}

// The King's Mound (Jackson, 1892–3) and Savile House (1896). Compare
// Earth 92° & 267° at 757,-224, EA ridges 13–14 m, Heritage Walks 3
// pp.11–12. Leave out the 1903–05 school and the 1925 tutors’ houses.
function mansfieldSide(s){
  const k=site(0,0,751,-218,R-.118)
  k.w=13.82
  const garden=shell(k,17.32,7.35,4.57,buff,tile)
  for(const f of [k,garden]){
    const g=gable(f,-.52,7.31,9.14,4.63,8.71,buff)
    opening(g,-.01,9.13,2.42,1.88,3)
    for(const x of [-4.61,0,4.61]){
      opening(f,x,5.43,2.54,1.91,3)
      if(f===k&&!x)hood(f,x,oak)
      else opening(f,x,2,2.48,2.21,3)
    }
    for(const y of [3.51,7.22])f.box(0,y,.14,14.05,.19,.44,trim)
    for(const i of sides)f.box(i*3.83,.61,.14,6.38,.19,.44,trim)
  }
  bay(garden,0,3.73,1.93,2.38,buff)
  for(const e of sides){
    const side=face(k,e*k.w/2,-8.66,e*R)
    const cross=face(side,5.14,1.66)
    cross.w=6.97
    shell(cross,1.82,7.43,3.24,buff,tile)
    gable(cross,0,7.4,7.01,3.84,7.25,buff)
    for(const y of [1.85,5.3,8.81])opening(cross,0,y,2.36,1.69,3)
    for(const x of [-6.33,-2.85,.1])for(const y of [1.99,5.19])opening(side,x,y,1.92,1.81,3)
    const z=-8.91+e*4.63
    k.box(e*3.32,9.24,z,2.11,4.02,.736,brick)
    stack(k,e*3.32,12.52,z,5,brick)
  }
  const v=run(727.41,-193.47,725.83,-219.02)
  const rear=shell(v,11.73,7.49,4.41,stone,tile)
  for(const side of [v,rear])for(let j=-1;j<=1;j++){
    const x=j*7.84
    const g=gable(side,x,7.38,7.25,4.28,6.47,stone)
    opening(g,0,8.86,2.19,1.82,2)
    opening(side,x,5.25,3.63,2.27,4)
    if(j===0&&side===v)hood(side,0,green)
    else bay(side,x,3.63,1.97,2.35,stone)
  }
  for(const i of sides){
    stack(v,i*5.22,11.91,-5.88,4,brick)
    const end=face(v,i*v.w/2,-5.85,i*R)
    for(const y of [2.07,5.58])for(const u of [-3,3])opening(end,u,y,2.12,1.87,3)
    opening(end,0,8.66,2.22,1.81,3)
  }
  house(713,-207,693,-205,7.13,5.48,2.49,stone,4)
  boundary([[632,-216],[688,-224],[725,-227],[729,-210]],1.98)
  boundary([[730,-203],[735,-155],[684,-159],[648,-156],[630,-155],[613,-207],[632,-216]],1.53)
  rails(s,[[691,-224],[693,-188],[686,-159]],true)
  for(const [x,z] of [[646,-172],[665,-181],[636,-197],[675,-207],[688,-195],[703,-171],[720,-180],[748,-222],[758,-229],[783,-201],[786,-190],[771,-198],[751,-188],[749,-169]])tree(s,x,z,7.41+2*Math.sin(x))
  const drive=placed(s,735,-207,.13,0)
  drive.box(0,.011,0,15,.096,3.61,'#b4a187')
}

// Houses 1–10, Oxfordshire Buildings Index pp.98–99, in increasing
// order east from Love Lane. Vicarage no.4 and Woodlyn no.10 in pale
// brick. Much of the estate was cleared in the 1960s. Bay and dormer
// detail on the lost houses interprets Wilkinson's surviving pair.
function southParks(s){
  const plots=[
    [583,-354,20.43,12.91,8.11,4.24,'#b27c59',slate],
    [605,-364,21.43,12.85,8.43,4.19,'#b57955',slate],
    [628,-376,23.01,14.29,7.91,4.18,red,tile],
    [651,-386,21.98,14.28,8.62,4.91,'#ceba91',tile],
    [686,-406,17.66,12.22,8.48,3.96,brick,slate],
    [708,-418,19.96,15.32,8.79,4.42,red,slate],
    [732,-428,18.07,12.68,8.11,4.35,'#b47a58',tile],
    [756,-444,16.27,12.28,7.82,4.81,red,tile],
    [777,-454,17.28,11.31,8.61,4.17,brick,slate],
    [813,-470,20.37,13.61,8.11,4.52,'#d7c39c',slate]
  ]
  for(let j=0;j<plots.length;j++){
    const [x,z,w,d,h,r,c,roof]=plots[j],a=j===0?-.376:-.455
    const f=site(0,0,x-d*.5*Math.sin(a),z+d*.5*Math.cos(a),pi+a)
    // The street is north of the plots.
    const front=face(f,0,d)
    front.w=w
    const back=shell(front,d,h,r,c,roof)
    for(let i=-1;i<=1;i++){
      const u=i*w*.32
      if(i===0)hood(front,0,j%2?green:oak)
      else if(i===1||j%3===1)bay(front,u,3.45,2.04,2.47,c)
      else sash(front,u,2.02,2.16,2.14)
      opening(front,u,5.8,2.53,2.39,3)
      sash(back,u,5.8,1.72,1.97)
      if(i===-1)door(back,u)
      else sash(back,u,2.03,1.86,2.16)
      if(i===1||i===-1&&j%2===0){
        const g=gable(front,u,h-.08,w*.318,r+.17,d*.58,c,roof)
        opening(g,0,h+1.03,1.82,1.71,2)
        g.cyl(0,h+r+.3,0,.048,.133,.96,trim,8)
      }
    }
    for(const e of sides){
      const side=face(front,e*w/2,-d/2,e*R)
      for(const y of [2,5.72])for(const u of [-2.42,2.42])sash(side,u,y,1.52,1.95)
      opening(side,0,h+.92,1.81,1.59,2)
      stack(front,w*.229*e,h+r+.45,-d*.5,4,brick)
    }
    for(const y of [.81,4.29,h-.42])front.box(0,y,.092,w+.11,.16,.34,trim)
    const entry=placed(s,x,z,-a,0)
    entry.box(0,.011,-d/2-3,2.12,.117,6.1,'#bfa986')
    for(const k of sides){
      const off=k*(w/4+1.8)
      const gate=face(front,off,Math.min(5.47,d*.41))
      gate.box(0,.23,0,w/2+.64,1.25,.41,stone)
      gate.box(0,.93,0,w/2+.68,.185,.58,trim)
      gate.block(0,0,w/2+.64,.42,false)
      gate.box(-k*(w/4+.27),.67,0,.52,2.3,.51,ash)
      gate.ball(-k*(w/4+.27),1.94,0,.25,.28,.25,trim)
    }
    const [u,v]=f.point(w*.31,-11.28)
    tree(s,u,v,6.61+1.84*Math.sin(j))
    const [U,V]=f.point(-w*.41,-19.43)
    tree(s,U,V,7.63)
  }
  for(const [x,z,X,Z] of [[567,-356,587,-297],[584,-368,610,-306],[608,-378,639,-319],[634,-391,665,-331],[657,-402,690,-346],[672,-411,705,-351],[691,-420,725,-361],[714,-433,745,-371],[739,-445,766,-380],[761,-455,788,-391],[782,-466,812,-403],[823,-485,854,-423]]){
    rails(s,[[x,z],[X,Z]],true)
    const n=Math.ceil(Math.hypot(X-x,Z-z)/2.3)
    for(let j=0;j<n;j++){
      const a=(j+.5)/n
      s.ball(x+a*(X-x),.65,z+a*(Z-z),.81,.84,1.61,j%3?'#566832':'#617240',.46)
    }
  }
  // Cherwell Edge, J.W. Messenger 1886–87, before Champneys' convent
  // additions of 1907–8. Heritage Walks 3 p.17, Earth at 861,-492.
  const edge=house(847,-495,855,-477,14.29,8.93,4.97,red,3)
  for(const k of sides){
    const g=gable(edge,k*5.92,8.94,6.27,4.32,7.72,red)
    opening(g,0,10.28,1.81,1.83,2)
    bay(edge,k*5.92,3.47,1.75,2.31,red)
  }
  house(874,-497,892,-504,10.12,8.22,4.25,red,4)
  boundary([[843,-502],[875,-514],[898,-523],[917,-478],[854,-455],[845,-477]],1.46,brick)
  for(const [x,z] of [[843,-497],[858,-468],[874,-472],[903,-486],[892,-513]])tree(s,x,z,9)
}

// C.C. Rolfe's house (1888, HE 1369449). Oxford History, Holywell
// Mill & Ford, 2022 photograph and directory 1888–1905. The water runs
// below the western bay, under the brick and rubble bridge.
function ford(s){
  // The sill is carried by the mill arches, above the stream bed.
  const bed=site(0,0,1192,-.68,-.013)
  const f=placed(bed,0,0,0,57.04-64-bed.height)
  f.w=19.18
  f.box(0,2.58,-4.205,f.w,5.36,8.41,stone)
  f.block(0,-4.205,f.w,8.41)
  pitch(f,0,5.26,-4.205,f.w,8.41,4.58,tile,stone)
  f.box(4.21,-1.28,-3.27,10.8,2.69,10.37,shadow)
  f.box(4.21,-.08,1.57,10.8,.31,1.02,trim)
  for(let i=0;i<33;i++)f.cyl(-.95+i*.32,.31,1.94,.06,.09,.78,stone,7)
  f.box(4.21,.72,1.94,10.62,.13,.24,trim)
  const wing=face(f,5.93,-19.1,pi)
  wing.w=7.58
  shell(wing,11.13,5.26,4.16,stone,tile)
  for(const x of [-6.61,-.44,5.73]){
    if(x< -1)door(f,x,1.16,2.37,oak)
    else bay(f,x,3.54,1.78,1.73,stone)
    if(x> -1){
      f.box(x,5.1,-1.59,3.91,2.84,3.21,stone)
      gable(f,x,6.47,4,1.79,3.81,stone)
      opening(f,x,5.42,2.41,1.43,3,1,cream)
    }
  }
  for(const k of sides)stack(f,k*3.21,9.92,-4.1,4,red)
  const crossing=face(f,-6.32,1.03)
  crossing.box(0,-.17,0,15,.43,2.44,stone)
  for(const x of [-4.92,-1.56,1.8,5.16])crossing.box(x,-1.47,-4.12,.59,2.67,10.68,shadow)
  for(const x of [-3.24,.12,3.48]){
    for(let j=0;j<12;j++){
      const a=pi*j/12,b=pi*(j+1)/12
      const u=t=>x+1.42*Math.cos(t),y=t=>-1.1+.72*Math.sin(t)
      const h=-.25-y((a+b)/2)
      crossing.box((u(a)+u(b))/2,-.25-h/2,-4.12,u(a)-u(b)+.012,h,10.68,shadow)
      crossing.beam(u(a),y(a),1.26,u(b),y(b),1.26,.24,stone)
    }
  }
  crossing.box(-6.06,-1.36,-2,2.61,2.41,6.18,shadow)
  crossing.box(-9.37,-.38,0,4.12,.57,2.44,stone,0,.05)
  for(let j=0;j<=22;j++)crossing.box(j*.66-7.26,.57,1.12,.044,1.08,.044,iron)
  crossing.box(0,1.11,1.12,14.72,.06,.066,iron)
  house(1171,-4,1170,-16,5.67,3.82,2.54,stone,3)
  const shore=[[1067,-472],[1082,-418],[1097,-362],[1111,-324],[1126,-281],[1140,-247],[1153,-208],[1163,-171],[1174,-138],[1182,-108],[1189,-82],[1191,-57],[1188,-21]]
  for(let j=1;j<shore.length;j++){
    const [a,b]=shore[j-1],[A,B]=shore[j]
    const p=placed(s,a,b,Math.atan2(b-B,A-a),0)
    const length=Math.hypot(A-a,B-b)
    if(j===6||j===7)continue
    for(const e of sides){
      for(let i=0;i<length-1;i+=2.2){
        if(Math.cos(j*15+i)<-.26)continue
        p.ball(i,.41,e*6.74,1.7,.67,.91,i%4>2?'#627240':'#576739')
      }
      if((j+e)%3!==0)tree(s,...p.point(length*.61,e*10.43),9+2.1*Math.sin(j*3+e))
    }
  }
  for(let i=0;i<16;i++)tree(s,967+i*11,-48+i*4.04,9+2*Math.cos(i))
  for(const [x,z] of [[1003,-40],[1048,-33],[1071,-28],[1090,-20],[1135,-12],[1157,-10],[1162,-35],[1150,-69],[1168,-98],[1144,-88],[1133,-113]])tree(s,x,z,10)
}
export function holywellDistrict(s){
  holywellChurch(s)
  street(s)
  manor(s)
  courts(s)
  manorPlace(s)
  collegeSports(s)
  mansfieldSide(s)
  southParks(s)
  ford(s)
}
