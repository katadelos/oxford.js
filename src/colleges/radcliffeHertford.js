import * as T from 'three'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {world,angle} from '../survey/southRoads.js'

// Garbett's two end blocks and Jackson's inserted Hall and lodge. The survey
// is later than 1897. Restore the south-east angle in place of the 1908
// chapel and leave New College Lane open overhead. Hertford College Archive
// drawings and Ernest Smith's 1891 view, reproduced in Donald Insall's
// assessment (plates 4, 11, 14, 18, 42–45), distinguish the two chapels.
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

function westRange(){
  const s=site(0,0,605.82,79.52,1.398)
  const d=9.62,w=24.37,h=11.97
  for(const k of signs){
    const f=placed(s,k*(w/2+10.13),0,0,0),D=k>0?8.79:10.45
    f.box(0,5.35,-D/2,20.29,12.51,D,bath)
    f.block(0,-D/2,20.29,D)
    for(const y of [.44,4.3,10.75,11.56])f.box(0,y,-D/2,20.51,.196,D+.41,white)
    hip(f,20.29,D,11.59,2.53,4.04)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*2.96
      for(const [height,length] of [[2.23,2.48],[6.36,1.94],[9.39,1.36]]){
        if(k===1&&j===0&&length>2)entrance(f,x)
        else sash(f,x,height,1.39,length)
        if(k*(j-2.5)<.5)sash(placed(f,0,-D,pi,0),-x,height,1.17,length)
      }
      for(const t of [-2,-1,0,1,2])f.box(x+t*.35,3.87,.119,.298,.54,.21,t%2?bath:white,0,-t*.083)
    }
    const end=placed(f,k*10.149,-D/2,k*pi/2,0)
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
function oldQuad(){
  // New College Lane makes a pronounced turn behind the Old Hall. The
  // lane frontage and the ranges around the south-east court differ in yaw.
  const n=range(610.34,60.7,631.95,58.184,13.587,9.61,2.776,stone,.4)
  const back=placed(n,0,-13.587,pi,0)
  for(const f of [n,back]){
    for(let j=-3;j<=3;j++){
      const x=j*3.04
      if(j===0)entrance(f,x)
      else sash(f,x,2.16,1.609,1.737)
      sash(f,x,6.951,1.494,1.938)
      f.box(x,8.141,.223,1.869,.169,.366,white)
    }
    f.box(0,4.615,.078,21.804,.149,.324,old)
    f.box(0,3.256,.154,2.731,.214,.691,white)
    f.gable(0,3.364,.135,.565,.659,2.722,stone,pi/2)
  }
  for(const x of [-7.68,3.136,7.846])chimney(n,x,11.437,-6.801)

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

  // Newton's prototype lodging ranges, three dormers each in the c.1880
  // photograph. The surviving east range supplies the ridge datum for both.
  const cottage=range(641.413,82.526,641.612,95.011,6.08,6.416,3.834,bath,.32)
  const south=range(647.646,94.291,632.589,94.432,7.93,6.416,3.834,bath,.3)
  for(const f of [cottage,south]){
    const pitch=f===cottage?3.29:3.59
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
  surface(628.43,76.08,26.81,40.637,-.008,.027,'#b9a486')
  surface(614.66,67.85,6.97,16.81,-.158,.034,'#b9a486')
  surface(605.76,79.532,19.976,2.816,-.173,.038,'#a7977e')
  surface(628.75,76.859,15.893,29.948,-.012,.082,'#798646')
}
