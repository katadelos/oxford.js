import * as T from 'three'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {world,angle} from '../survey/southRoads.js'

// Hertford in January 1914. Compare Donald Insall Associates, Hertford
// College Library (2021), plates 7–10, 18–24, 42–45: 1878 OS, Jackson’s
// archive drawings, Ernest Smith’s 1891 quad and the 1915 street view.
const stone='#c9b594',bath='#d1bb94',white='#e0cea9',old='#ae9876',oak='#473326'
const slate='#676b70',pot='#80614e',glass='#364145',iron='#373635',pi=Math.PI,signs=[-1,1]

function fanlight(f,x,y,r){
  f.cyl(x,y,.09,r,r,.088,glass,24,0,pi/2)
  for(let j=0;j<12;j++){
    const a=pi*j/12,b=a+pi/12
    f.beam(x+r*Math.cos(a),y+r*Math.sin(a),.171,x+r*Math.cos(b),y+r*Math.sin(b),.171,.128,white)
    if(j%2===0)f.beam(x,y,.155,x+r*Math.cos(a),y+r*Math.sin(a),.155,.032,old)
  }
}
function sash(f,x,y,w,h,lights=3,round=false){
  f.box(x,y,.027,w+.237,h+.227,.138,white)
  f.box(x,y,.112,w,h,.078,glass)
  f.box(x,y-h/2-.142,.11,w+.36,.126,.356,white)
  if(round)fanlight(f,x,y+h/2,w/2)
  else f.box(x,y+h/2+.131,.116,w+.29,.096,.27,stone)
  for(let i=1;i<lights;i++)f.box(x+w*(i/lights-.5),y,.169,.047,h,.058,white)
  const rows=Math.max(2,Math.round(h/.51))
  for(let i=1;i<rows;i++)f.box(x,y+h*(i/rows-.5),.168,w,i===rows/2?.072:.041,.059,white)
}
function entrance(f,x){
  f.box(x,1.39,.115,1.29,2.86,.217,oak)
  for(const k of signs){
    f.box(x+k*.756,1.48,.15,.18,3.12,.293,white)
    for(const y of [.86,1.96])f.box(x+k*.291,y,.241,.438,.851,.082,'#59432d')
  }
  f.box(x,2.939,.197,1.91,.216,.573,white)
  f.ball(x+.36,1.4,.32,.053,.058,.054,'#b49455')
}
function chimney(f,x,y,z,w=1.48){
  f.box(x,y,z,w,3.49,.74,old)
  f.box(x,y+1.622,z,w+.244,.212,1.03,stone)
  for(let i=-1;i<=1;i++)f.cyl(x+i*w*.326,y+2.021,z,.118,.156,.59,pot,8)
}

// Four sloping roof faces, with the ridge ending short of the returns.
function hip(f,w,d,y,rise,cut){
  const a=w/2+.077,b=d/2+.09,l=[-a+cut,y+rise,-d/2],r=[a-cut,y+rise,-d/2]
  const p=[-a,y,b-d/2],q=[a,y,b-d/2],u=[a,y,-b-d/2],v=[-a,y,-b-d/2]
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute([p,q,r,p,r,l,q,u,r,u,v,l,u,l,r,v,p,l].flat(),3))
  roof.computeVertexNormals()
  const mesh=new T.Mesh(roof,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
  for(const [A,B] of [[p,l],[q,r],[u,r],[v,l],[l,r]])f.beam(...A,...B,.124,slate)
}
function range(x,z,X,Z,depth,h,rise,stoneColor=stone,cut=1.8){
  const width=Math.hypot(X-x,Z-z)
  const s=site(0,0,(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
  s.box(0,h/2-.49,-depth/2,width,h+.98,depth,stoneColor)
  s.block(0,-depth/2,width,depth)
  for(const y of [.58,h-.16])s.box(0,y,-depth/2,width+.27,.24,depth+.28,white)
  hip(s,width,depth,h,rise,cut)
  return s
}

// Historic England's 1915 view from the Clarendon (Insall plate 9) shows
// the three by six sashes, head mouldings and centre downpipe. The curved
// ashlar corner, quoins and close rustication are checked against the Earth
// views from 95° and 275° and Oxford History's New College Lane photograph.
function bridgeCorner(){
  // x runs down Catte Street, z west. The lane wall passes through the
  // bridge centre at 609.30,45.25 on the 25-inch OS alignment.
  const s=site(0,-9.04,609.3,45.25,pi/2-.16)
  const lane=placed(s,0,0,-pi/2,0)
  const width=21.06,depth=11.82,r=2.04
  function course(y,h,p,c){
    s.box((width+r)/2,y,-depth/2,(width-r)+2*p,h,depth+2*p,c)
    s.box((r-p)/2,y,-(depth+r)/2,r+p,h,depth-r+2*p,c)
    s.cyl(r,y,-r,r+p,r+p,h,c,32)
  }
  course(5.24,12.24,0,bath)
  s.block((width+r)/2,-depth/2,width-r,depth)
  s.block(r/2,-(depth+r)/2,r,depth-r)
  s.obstacle(1.12,-1.12,1.62,1.62,pi/4)
  // The bridge displaces the easternmost bay on the first floor.
  for(const [f,first,count,pitch] of [[s,4.07,6,2.89],[lane,-9.04,3,2.93]]){
    for(let j=0;j<count;j++){
      const x=first+j*pitch
      for(const [y,w,h] of [[2.26,1.38,2.25],[6.38,1.39,2.21],[9.43,1.31,1.42]]){
        if(f===lane&&!j&&y===6.38)continue
        sash(f,x,y,w,h)
        for(const k of signs){
          f.box(x+k*(w/2+.146),y,.086,.069,h+.29,.194,stone)
          f.box(x+k*.67,y-h/2-.273,.122,.15,.168,.23,old)
        }
        if(y===2.26){
          for(let t=-3;t<=3;t++)f.box(x+.285*t,3.8,.095,.257,.56,.22,t?bath:white,0,-t*.077)
        }else if(y===6.38){
          f.box(x,7.73,.14,1.99,.103,.417,bath)
          f.box(x,7.815,.14,2.08,.081,.509,white)
        }
      }
      for(let i=0;i<10;i++){
        // Jointing stops short of the recessed windows.
        for(const k of signs)f.box(x+k*1.146,.79+i*.352,.019,.59,.024,.057,old)
      }
      if(j%3===1){
        const u=x+pitch*.5
        f.cyl(u,5.66,.29,.071,.081,11.28,iron,9)
        for(const y of [.37,3.59,4.63,7.61,10.71])f.cyl(u,y,.29,.109,.109,.084,iron)
        f.box(u,11,.27,.33,.44,.38,iron)
      }
    }
  }
  for(let j=0;j<10;j++){
    const y=.79+j*.352
    s.box(2.62,y,.019,1.16,.024,.057,old)
    lane.box(-2.19,y,.019,.3,.024,.057,old)
    for(let i=0;i<8;i++){
      const a=i*pi/16,b=(i+1)*pi/16
      s.beam(r-r*Math.cos(a),y,r*Math.sin(a)-r,r-r*Math.cos(b),y,r*Math.sin(b)-r,.031,old)
    }
  }
  for(const [y,h,p,c] of [[.34,.61,.093,old],[.683,.11,.15,white],[4.16,.12,.11,old],
    [4.31,.179,.225,white],[4.43,.068,.28,stone],[10.81,.193,.137,old],
    [10.977,.14,.227,white],[11.124,.15,.287,bath],[11.391,.38,.09,stone],[11.64,.134,.212,white]])course(y,h,p,c)
  // Hipped lead roof set behind the parapet. The setback keeps the roof
  // edge inside the round corner. EA 1 m DSM minus DTM ridge c.14 m.
  hip(placed(s,width/2,-.37,0,0),width-.74,depth-.74,11.39,2.73,4.39)
  for(const x of [6.9,15.74]){
    chimney(s,x,13.54,-5.84,1.97)
    s.box(x,14.68,-5.84,2.09,.146,.9,white)
  }
  const rear=placed(s,0,-depth,pi,0)
  for(const x of [-19.12,-16.18])for(const y of [2.32,6.34,9.43])sash(rear,x,y,1.31,y>9?1.34:1.96)
}

function westRange(){
  bridgeCorner()
  const s=site(0,0,605.82,79.52,1.398)
  const d=9.62,w=24.37,h=11.97
  {
    const f=placed(s,w/2+10.13,0,0,0),D=8.79
    f.box(0,5.35,-D/2,20.29,12.51,D,bath)
    f.block(0,-D/2,20.29,D)
    for(const y of [.44,4.3,10.75,11.56])f.box(0,y,-D/2,20.51,.196,D+.41,white)
    hip(f,20.29,D,11.59,2.53,4.04)
    const rear=placed(f,0,-D,pi,0)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*2.96
      for(const [height,length] of [[2.23,2.48],[6.36,1.94],[9.39,1.36]]){
        if(j===0&&length>2)entrance(f,x)
        else sash(f,x,height,1.39,length)
        if(j<3||j>4)sash(rear,-x,height,1.17,length)
      }
      for(const t of [-2,-1,0,1,2])f.box(x+t*.35,3.87,.119,.298,.54,.21,t%2?bath:white,0,-t*.083)
    }
    const end=placed(f,10.149,-D/2,pi/2,0)
    for(let j=-1;j<=1;j++)for(const [y,l] of [[2.27,2.22],[6.38,1.85],[9.36,1.39]])sash(end,j*2.84,y,1.28,l)
    for(let j=1;j<22;j++)f.box(0,j*.189,.015,20.29,.021,.055,old)
    for(const x of [-2.93,5.86])chimney(f,x,13.3,-D/2,1.79)
    for(const x of [-4.44,4.44])f.cyl(x+1.464,5.35,.189,.056,.064,10.86,iron,8)
  }

  // Recessed passage between porter and principal, left open from the
  // Catte Street threshold to Old Buildings Quad as in Jackson's plan.
  for(const k of signs){
    const side=w/2-1.427,x=k*(side/2+1.427)
    s.box(x,h/2-.5,-d/2,side,h+1,d,stone)
    s.block(x,-d/2,side,d)
    for(const y of [.51,4.29,4.68,11.26,11.81])s.box(x,y,-d/2,side,.193,d+.34,white)
    for(let i=1;i<=9;i++)s.box(x,.43+.378*i,.015,side,.026,.064,old)
    for(let i=0;i<5;i++)s.box(k*(1.76+i*1.27),1.93,.015,.038,3.66,.059,old)
  }
  s.box(0,(4.19+h)/2,-d/2,2.87,h-4.19,d,stone)
  hip(s,w,d,h,3.56,4.18)

  const court=placed(s,0,-d,pi,0)
  for(const f of [s,court]){
    for(const k of signs){
      f.box(k*1.468,1.38,.15,.283,2.93,.396,white)
      f.box(k*1.468,2.546,.167,.491,.204,.516,white)
      f.box(k*1.791,2.03,.171,.24,4.186,.51,old)
      sash(f,k*4.57,2.379,1.632,2.032)
    }
    for(let i=0;i<18;i++){
      const a=i*pi/18,b=a+pi/18
      const x=Math.cos(a)*1.416,X=Math.cos(b)*1.416,y=2.53+1.49*Math.sin(a),Y=2.53+1.49*Math.sin(b)
      f.beam(x,y,.225,X,Y,.225,.24,white)
      const height=4.24-(y+Y)/2
      f.box((x+X)/2,4.24-height/2,-.093,x-X+.01,height,.514,stone)
    }
    f.box(0,4.29,.143,4.64,.29,.63,white)
    f.gable(0,4.43,.17,.473,1.349,4.34,bath,pi/2)
    for(const k of signs)f.beam(k*2.194,4.449,.431,0,5.846,.431,.178,white)
    f.cyl(0,4.875,.468,.381,.381,.114,old,16,0,pi/2)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      f.ball(.261*Math.sin(a),4.875+.261*Math.cos(a),.556,.102,.094,.081,white)
    }
    f.ball(0,4.874,.552,.154,.177,.109,white)
    for(let j=-6;j<=6;j++)f.box(j*.319,4.101,.349,.154,.165,.215,white)
  }
  // The three Venetian windows, fluted pilasters and balustrade on the High
  // Table side. The two canted end bays read separately from the Garbett wings.
  for(const x of [-4.713,0,4.713]){
    sash(s,x,7.915,1.303,3.086,3,true)
    for(const k of signs){
      sash(s,x+k*1.323,7.567,.549,2.431,2)
      s.box(x+k*.842,7.477,.221,.139,2.389,.281,white)
    }
    s.box(x,6.206,.199,3.706,.17,.409,white)
  }
  for(const x of [-7.07,-2.357,2.357,7.07]){
    s.box(x,7.987,.205,.549,6.437,.493,bath)
    for(const y of [4.784,5.062,10.711,10.954])s.box(x,y,.268,.873,.211,.667,white)
    for(const u of [-.158,0,.158])s.box(x+u,7.902,.46,.052,5.33,.066,white)
    s.box(x,12.054,.097,.804,1.761,.693,stone)
    s.box(x,12.941,.097,.943,.176,.828,white)
    s.ball(x,13.359,.087,.264,.333,.264,old)
  }
  for(const y of [11.807,12.743])s.box(0,y,.116,14.891,.19,.569,white)
  for(let j=-17;j<=17;j++){
    const x=j*.406
    s.cyl(x,12.247,.118,.077,.132,.879,white,6)
    s.ball(x,12.353,.118,.142,.152,.142,white)
  }
  for(const k of signs){
    // Canted projections have three faces, each with its own sash.
    const x=9.726*k
    s.cyl(x,5.53,-.533,2.48,2.48,13.03,stone,8,0,0,pi/8)
    s.cyl(x,13.356,-.533,.245,2.57,2.63,slate,8,0,0,pi/8)
    s.obstacle(x,.681,3.983,1.978)
    s.footprint(x,.681,3.983,1.978)
    for(const j of [-1,0,1]){
      const a=j*pi/4
      const f=placed(s,x+2.295*Math.sin(a),-.533+2.295*Math.cos(a),a,0)
      for(const y of [.63,4.33,7.341,11.584,12.013])f.box(0,y,.047,2.066,.187,.311,white)
      for(const y of [2.289,5.917,9.179])sash(f,0,y,1.204,2.073)
      f.cyl(0,7.448,.171,.268,.268,.165,old,12,0,pi/2)
      f.ball(0,7.448,.266,.138,.138,.087,white)
    }
    chimney(s,k*6.986,14.059,-d+1.071)
  }
  // The 1891 quad elevation has four Palladian groups and a projecting
  // polygonal staircase, with its windows rising on the turn of the stair.
  for(const x of [-9.678,-4.8,0,4.8]){
    sash(court,x,8.218,1.36,3.11,3,true)
    for(const k of signs)sash(court,x+k*1.33,7.88,.63,2.422,2)
    court.box(x,6.561,.143,3.586,.184,.338,white)
  }
  for(const x of [-7.24,-2.348,2.348,7.24]){
    court.box(x,5.214,.243,.595,11.25,.729,stone)
    for(const y of [.54,4.44,10.754])court.box(x,y,.281,.752,.202,.767,white)
    court.gable(x,10.811,.267,.757,.593,.721,white,pi/2)
  }
  entrance(court,-9.657)
  const stair=placed(court,9.64,1.19,0,0)
  stair.cyl(0,6.087,0,2.836,2.836,13.79,stone,8,0,0,pi/8)
  stair.cyl(0,13.79,0,.078,2.89,1.63,slate,8,0,0,pi/8)
  stair.block(0,.78,4.979,3.758)
  for(let j=-2;j<=2;j++){
    const a=j*pi/4
    const f=placed(stair,2.623*Math.sin(a),2.623*Math.cos(a),a,0)
    if(!j)entrance(f,0)
    else sash(f,0,2.186,1.31,1.736,3,true)
    for(let i=0;i<3;i++){
      sash(f,0,4.824+2.484*i+.302*j,1.369,1.163,3,true)
      f.box(0,3.816+2.484*i+.302*j,.148,2.243,.145,.301,white,0,.139)
    }
    f.box(0,12.763,.084,2.409,.184,.381,white)
    f.ball(1.071,13.167,.093,.166,.305,.159,white)
  }
}

function dormer(f,x,y,z,w,gothic){
  const t=placed(f,x,z,0,y)
  t.box(0,.641,-1.012,w,1.463,2.043,stone)
  t.gable(0,1.374,-1.012,2.069,.834,w+.108,stone,pi/2)
  for(const k of signs){
    t.box(k*w/4,1.763,-1.042,Math.hypot(w/2,.836)+.213,.137,2.329,slate,0,-k*Math.atan2(.836,w/2))
    t.beam(k*w/2,1.37,.071,0,2.181,.071,.126,white)
  }
  if(gothic){
    for(const i of [-1,0,1])sash(t,i*w*.276,.683,w*.223,.815,1,true)
  }else sash(t,0,.723,1.041,1.012,2)
}
// Jackson's 1903 design, Insall plates 10 and 19–24. Compare the 1908
// building (NHLE 1199229) in Earth from north and west. The eastern bays
// abut the cottage. Tower mouldings and glazing colours are inferred.
function newChapel(){
  const m=site(0,0,633,94.43,-.019)
  const w=26.35,d=9.88,h=11.54
  const f=placed(m,w,0,pi,0)
  m.box(w/2,h/2-.42,d/2,w,h+.84,d,stone)
  m.block(w/2,d/2,w,d)
  for(const k of signs){
    m.gable((w-.25)*(k+1)/2+.125,h,d/2,.28,4.43,d,stone)
    m.box(w/2,h+2.18,d/2+k*d/4,w,.18,Math.hypot(d/2,4.43)+.17,slate,0,0,k*Math.atan2(8.86,d))
    for(const x of [.08,w-.08])m.beam(x,h,d/2+k*d/2,x,h+4.52,d/2,.26,white)
  }
  m.box(w/2,15.98,d/2,w+.27,.18,.21,old)
  const west=placed(m,0,d/2,-pi/2,0)
  west.cyl(0,13.57,.21,.69,.69,.24,white,24,0,pi/2)
  west.cyl(0,13.57,.36,.47,.47,.12,glass,24,0,pi/2)
  for(const k of signs){
    west.box(k*4.56,5.9,.11,.74,12.53,.43,bath)
    west.box(k*4.56,11.86,.11,.89,.22,.68,white)
    west.cyl(k*4.56,12.67,.058,.231,.94,.83,white,8)
    west.ball(k*4.56,13.21,.11,.14,.153,.14,stone)
    west.box(0,13.57,.437,.06,.97,.071,white,0,k*pi/4)
    west.box(0,10.18+k*.141,.12,d,.152,.42,k===1?white:old)
  }
  west.cyl(0,16.28,.11,.072,.18,.82,stone,8)
  west.ball(0,16.79,.11,.144,.167,.144,white)
  // Paired round-headed lights on the east gable, plate 20.
  const east=placed(m,w,d/2,pi/2,0)
  for(const k of signs){
    for(let j=-1;j<=1;j++)sash(east,k*1.91+j*.942,8.04,.836,4.14,2)
    fanlight(east,k*1.91,10.11,1.44)
    east.box(k*1.91,5.86,.12,3.34,.211,.37,white)
    east.box(k*4.36,5.93,.14,.65,12.47,.52,bath)
  }
  east.box(0,7.01,.16,.561,14.01,.51,bath)
  for(const wall of [f,placed(m,0,d,0,0)]){
    for(const y of [.49,4.11,5.02,10.98,11.46])wall.box(w/2,y,.06,w,.19,.38,white)
    for(let j=0;j<5;j++){
      const x=wall===f?w-4.8-4.72*j:4.8+4.72*j
      for(const k of signs){
        sash(wall,x+k*.763,7.66,1.19,4.26,3,true)
        wall.box(x+k*1.51,7.68,.13,.23,5.28,.42,white)
        wall.box(x+k*.76,6.57,.19,1.38,.147,.26,bath)
      }
      wall.box(x,7.65,.159,.25,5.31,.41,white)
      for(const y of [5.39,10.36])wall.box(x,y,.14,3.52,.19,.45,white)
      for(let i=-5;i<5;i++){
        const t=i*.33
        wall.beam(x+t,10.99-.21*t*t,.217,x+t+.33,10.99-.21*(t+.33)**2,.217,.149,white)
      }
    }
  }
  // Recessed double arcade under the raised sanctuary.
  for(const x of [w-4.8,w-9.52]){
    f.box(x,1.18,.092,3.42,2.42,.19,oak)
    f.cyl(x,2.34,.106,1.71,1.71,.18,oak,26,0,pi/2)
    for(let i=-4;i<=4;i++)f.box(x+i*.343,1.26,.21,.308,2.51,.075,'#604329')
    for(let i=0;i<16;i++){
      const a=i*pi/16,b=a+pi/16
      f.beam(x+1.77*Math.cos(a),2.34+1.77*Math.sin(a),.284,x+1.77*Math.cos(b),2.34+1.77*Math.sin(b),.284,.216,white)
    }
    for(const k of signs){
      f.cyl(x+k*1.87,1.14,.291,.212,.26,2.43,bath)
      f.box(x+k*1.87,2.26,.26,.66,.24,.74,white)
      for(const y of [.68,1.86])f.box(x+k*.98,y,.28,1.32,.076,.064,iron)
    }
  }
  for(let i=0;i<14;i++){
    const u=w-2.44-i*.69
    f.box(u,4.59,.145,.56,.59,.12,old)
    f.ball(u,4.59,.207,.22,.22,.077,white)
  }
  const tower=placed(m,.22,-.29,0,0),copper='#659086'
  tower.cyl(0,5.31,0,1.54,1.54,12.23,bath,8,0,0,pi/8)
  tower.block(0,0,2.76,2.76)
  for(const y of [.64,4.32,5,10.99,11.46,14.13,14.47])tower.cyl(0,y,0,1.76,1.76,.238,white,8,0,0,pi/8)
  tower.cyl(0,12.78,0,1.41,1.41,2.72,glass,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    tower.cyl(1.46*Math.cos(a),12.85,1.46*Math.sin(a),.151,.19,2.49,white)
    const p=placed(tower,0,0,a-pi/8,0)
    p.box(0,8.86,1.441,.324,1.81,.08,glass)
    p.box(0,8.86,1.52,.05,1.81,.07,white)
  }
  tower.ball(0,14.57,0,1.55,1.33,1.55,copper)
  tower.cyl(0,15.81,0,.22,.49,.62,copper)
  tower.cyl(0,16.85,0,.047,.068,1.86,iron,8)
  tower.ball(0,16.38,0,.21,.21,.21,'#c99541')
  tower.box(0,17.29,0,1.07,.071,.082,iron)
}

// Straight walls converge at a lead valley. The two ridges are distinct
// in the 1 m surface model and Earth plan; the dormers face the quad.
function jacksonRange(){
  const lane=range(631.61,45.66,611.78,44.78,7.72,10.16,1.99,stone,1.09)
  const court=range(612.7,59.47,631.96,58.184,7.36,10.18,1.98,bath,1.08)
  for(const f of [lane,court]){
    for(let j=-3;j<=3;j++){
      const x=j*2.74
      if(!j&&f===court)entrance(f,x)
      else sash(f,x,2.04,1.22,1.78)
      for(const y of [5.41,8.42])sash(f,x,y,1.26,y>7?1.47:1.89)
      if(j%2===0)dormer(f,x,10.09,-.37,1.65,false)
      if(j===-2||j===2)chimney(f,x-1.13,11.29,-3.29,1.39)
    }
    for(const y of [3.46,6.78,9.46])f.box(0,y,.062,f===court?19.34:19.92,.144,.331,old)
    for(const k of signs){
      f.box(k*1.44,5.02,.126,.42,10.38,.48,bath)
      f.cyl(k*6.85,4.84,.21,.067,.067,9.93,iron,8)
    }
  }
  court.box(0,3.256,.154,2.731,.214,.691,white)
  court.gable(0,3.364,.135,.565,.659,2.722,stone,pi/2)
  // Close the wedge between the independently surveyed ranges.
  const joint=site(0,0,612.86,55.34,-.15)
  joint.box(0,4.62,0,1.54,10.78,8.56,stone)
  joint.block(0,0,1.54,8.56)
  joint.box(0,10.04,0,1.59,.13,8.62,slate)
}

function oldQuad(){
  jacksonRange()
  const oldHall=range(630.71,54.28,646.927,56.156,9.123,8.062,3.921,old,.27)
  for(const f of [oldHall,placed(oldHall,0,-9.123,pi,0)]){
    for(const x of [-5.396,0,5.396]){
      for(const k of [-1,0,1])sash(f,x+k*.665,5.246,.459,3.27,1,true)
      sash(f,x,1.647,1.951,1.397)
      f.box(x,7.379,.147,2.823,.155,.329,white)
      dormer(f,x,8.404,-1.064,2.174,true)
    }
  }
  const east=range(640.936,55.142,641.371,77.382,6.18,6.973,4.41,old,.368)
  for(const f of [east,placed(east,0,-6.18,pi,0)]){
    for(let i=-2;i<=2;i++){
      const x=i*4.414
      if(!i)entrance(f,x)
      else sash(f,x,1.515,1.915,1.606)
      sash(f,x,4.938,1.915,1.737)
      dormer(f,x,7.181,-.386,2.165,true)
    }
    for(const y of [3.59,6.717])f.box(0,y,.087,22.225,.161,.349,stone)
  }
  chimney(east,-5.07,10.466,-3.138,1.583)

  // Only Newton’s east cottage survived the rebuilding. The old chapel
  // at the west end had become the College Library by May 1910 (Insall p.13).
  {
    const f=range(641.413,82.526,641.612,94.35,6.08,6.416,3.834,bath,.32)
    const pitch=3.29
    for(const j of [-1,0,1]){
      const x=j*pitch
      if(j===0)entrance(f,x)
      else sash(f,x,1.64,1.309,1.826)
      sash(f,x,4.682,1.257,1.705)
      dormer(f,x,6.73,-.487,1.661,false)
    }
    f.box(0,3.19,.094,pitch*3.39,.162,.36,white)
    chimney(f,-pitch/2,9.897,-3.09,1.498)
  }
  newChapel()
  const chapel=range(630.633,96.206,618.319,96.32,8.108,7.24,1.808,'#b8a485',2.971)
  for(const f of [chapel,placed(chapel,0,-8.108,pi,0)]){
    f.box(0,7.467,-.126,12.527,.779,.34,stone)
    f.box(0,7.897,-.126,12.621,.16,.464,white)
    f.box(0,2.751,.068,12.34,.162,.388,white)
    for(const x of [-3.572,0,3.572])sash(f,x,4.601,1.36,2.269,3,true)
  }
  entrance(chapel,4.61)
  const end=placed(chapel,-6.164,-4.054,-pi/2,0)
  sash(end,0,4.813,1.665,2.47,3,true)
  // Low wall across the narrow break beside the chapel and at the rear
  // of the yard between Hart Hall and the cottage.
  for(const [a,b,A,B] of [[630.47,101.9,632.74,101.9],[646.786,77.295,647.126,82.613]]){
    const m=site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a))
    const width=Math.hypot(A-a,B-b)
    m.box(0,1.027,0,width,3.141,.437,old)
    m.box(0,2.624,0,width,.198,.591,white)
    m.block(0,0,width,.437)
  }
}

export function radcliffeHertford(ground){
  westRange()
  oldQuad()
  function surface(a,b,w,d,bearing,y,c){
    const [x,z]=world(a,b)
    ground.box(x,y,z,w,.061,d,c,-angle-bearing)
  }
  // Open apron where New College Lane widens into Catte Street.
  surface(594.68,48.67,16.03,13.03,-.031,-.008,'#a79d8b')
  surface(597.58,61.38,12.36,28.82,-.212,-.005,'#a79d8b')
  surface(628.43,76.08,26.81,40.637,-.008,.027,'#b9a486')
  surface(614.66,67.85,6.97,16.81,-.158,.034,'#b9a486')
  surface(605.76,79.532,19.976,2.816,-.173,.038,'#a7977e')
  surface(628.75,76.859,15.893,29.948,-.012,.082,'#798646')
}
