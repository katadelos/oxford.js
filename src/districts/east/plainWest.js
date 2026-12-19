import {collegePitch} from '../../landscape/pitches.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {world,angle as rotation} from '../../survey/southRoads.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'

// The Plain, Cowley Place and the cricket ground. OS 1898 revision (published
// 1900), checked against the Oxford Archaeology figures 11–12 for St Hilda's.
// Local axes run along each building, in metres from its own survey point.
const pi=Math.PI,both=[-1,1]
const rubble='#b59c76',ashlar='#cab898',light='#dfcda6',sand='#c0af92',dark='#816e53'
const slate='#5c5b59',tile='#804f3c',lead='#7f827f',iron='#34352e',oak='#563b2b'
const timber='#dfd8ca',glass='#36454b',brick='#955d45',greyBrick='#99785d'
function axis(a,b,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  point.site=()=>site(0,0,a,b,angle)
  return point
}
const school=axis(1231.04,540.143,-2.346)
const hall=axis(1193.87,604.614,1.673)
const grange=axis(1143.71,736.4,-.796)
const villa=axis(1390.2,778.14,-2.097)
const face=(f,x,z,a=0)=>placed(f,x,z,-a,0)
const outer=(points,width=1.72)=>[points,width,false]
const path=(axis,points,w)=>outer(points.map(p=>axis(...p)),w)
export const plainWestRoads=[
  // The old school's service drive and riverside garden paths.
  path(school,[[6.3,26],[6.5,23.16],[15.45,21.24],[20.51,21.37],[24.13,22.61],[26.13,20.49],[26.91,2.06],[26.4,-8.67]],2.035),
  path(school,[[11.87,21.94],[11.89,17.82]],1.559),
  outer([[1177.7,506.23],[1195.27,511.14],[1213.02,517.09],[1216.7,514],[1227.6,504.9]],2.01),
  outer([[1179.4,506.7],[1181.11,496.78],[1200.81,477.83]],1.683),
  path(hall,[[-.15,-25.76],[-.15,-19.71]],2.22),
  path(hall,[[-21.22,-24],[-21.26,-14.9],[-21.25,.61],[-22.67,6.181],[-36.35,6.24],[-37.12,26.14],[-22.74,26.53],[-22.67,6.181],[-13.27,6.219],[-13.21,5.751]],1.55),
  path(hall,[[-22.74,26.53],[3.14,29.02],[19.44,28.64],[21.33,26.42],[21.51,7.51],[16.46,5.427],[-13.27,6.219]],1.43),
  outer([[1213,660.17],[1198.41,659.07],[1197.11,640.02],[1178.14,638.21],[1172.16,636.21],[1156.62,633.128]],1.643),
  // Cowley Grange was in private occupation. The first path is the drive.
  outer([[1172.83,700.52],[1160.3,705.13],[1151.061,703.99],[1143.147,709.095],[1132.89,718.91],[1124.39,722.48],[1122.56,732.71]],3.22),
  path(grange,[[16.92,-9.71],[.674,-9.745],[-5.641,-15.035],[-11.011,-15.427],[-16.42,-13.161],[-19.473,-13.061],[-19.47,12.102],[11.606,12.412]],1.921),
  path(grange,[[-21.29,-12.789],[-19.47,-12.789]],1.57),
  outer([[1190.33,715.95],[1206.38,713.72],[1229.56,707.602],[1319.51,641.326],[1330.30,636.31]],1.43),
  outer([[1354.8,691.021],[1280.812,737.034],[1272.367,754.191],[1263.74,755.073]],2.102),
  outer([[1119.3,728.6],[1120.85,729.62],[1124.39,722.48]],1.576),
  outer([[1067.41,704.563],[1085.1,705]],1.424)
]
export const plainWestViews=[
  ['Magdalen School House',1214.43,472.86,158,1.713,6.4],
  ['Cowley Place',1223.362,583.051,187,1.692,5.29],
  ['St Hilda’s Hall',1170.82,592.841,110,1.706,12],
  ['Milham Ford',1199.42,667.741,276,1.717,5.6],
  ['Cowley Grange',...grange(-39,5.67),32.1,1.712,11.21],
  ['Christ Church cricket ground',1264.3,804.21,337.9,1.679,4.439],
  ['Cowley Place from above',1296.43,743.92,327,130,-38]
]

function range(f,x,z,w,d,h,r,c,cover=slate,turn=0){
  const g=face(f,x,z,turn)
  g.box(0,h/2-.95,-d/2,w,h+1.9,d,c)
  g.block(0,-d/2,w,d)
  for(const k of both){
    g.gable(k*(w/2-.095),h,-d/2,.203,r,d,c)
    g.box(0,h+r/2,(k-2)*d/4,w+.092,.15,Math.hypot(d/2,r)+.237,cover,0,0,k*Math.atan2(2*r,d))
    g.box(0,h-.128,(k-1)*d/2,w+.198,.17,.39,iron)
  }
  g.box(0,h+r,-d/2,w+.145,.143,.239,cover)
  return g
}
function gable(f,x,y,w,r,d,c,roof=slate,barge=ashlar){
  f.gable(x,y,-d/2+.087,d,r,w,c,pi/2)
  for(const k of both){
    f.box(x+k*w/4,y+r/2,-d/2+.13,Math.hypot(w/2,r)+.186,.144,d+.145,roof,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w/2,y,.297,x,y+r,.297,.168,barge)
  }
}
function chimney(f,x,z,h,c,n=3){
  const w=.438*n+.21
  f.box(x,h-.741,z,w,3.835,.823,c)
  for(const y of [h-.74,h+1.126])f.box(x,y,z,w+.189,.197,.993,ashlar)
  for(let i=0;i<n;i++)f.cyl(x+.416*(i+.5-n/2),h+1.509,z,.154,.178,.694,'#8d5d46',8)
}
function window(f,x,y,w,h,n=2,c=ashlar,sash=false,z=0){
  f.box(x,y,z+.044,w+.313,h+.234,.147,dark)
  f.box(x,y,z+.077,w+.214,h+.139,.188,c)
  f.box(x,y,z+.164,w,h,.081,glass)
  const s=sash?.034:.089
  for(let i=1;i<n;i++)f.box(x+(i/n-.5)*w,y,z+.21,s,h,.1,c)
  f.box(x,y+(sash?0:h*.176),z+.215,w,s+.013,.097,c)
  if(sash)for(const k of both)f.box(x,y+k*h/4,z+.221,w,.03,.055,c)
  f.box(x,y-h/2-.103,z+.144,w+.383,.14,.37,sand)
}
function doorway(f,x,w,h){
  f.box(x,h/2,.084,w+.573,h+.456,.281,ashlar)
  f.box(x,h/2,.204,w+.14,h+.081,.13,dark)
  f.box(x,h/2,.271,w,h,.112,oak)
  for(const k of both)for(const j of [.263,.7])f.box(x+k*w*.235,h*j,.308,w*.388,h*.33,.092,'#422e20')
  f.box(x,h+.113,.17,w+.756,.205,.549,light)
  f.box(x,.038,.43,w+.635,.223,1.022,sand)
  f.ball(x+w*.317,h*.434,.392,.069,.068,.061,'#bc9f61')
}
function arch(f,x,y,r,rise,z,c,width){
  for(let j=0;j<14;j++){
    const p=j*pi/14,q=(j+1)*pi/14
    f.beam(x+r*Math.cos(p),y+rise*Math.sin(p),z,x+r*Math.cos(q),y+rise*Math.sin(q),z,width,c)
  }
}
function curvedHead(f,x,y,r,rise,z){
  for(let i=0;i<13;i++){
    const a=r*(i-6)/6.5,h=rise*Math.sqrt(1-(a/r)**2)
    f.box(x+a,y+h/2,z,r*.162,h,.102,glass)
  }
  arch(f,x,y,r,rise,z+.097,ashlar,.161)
}
function clockTower(f){
  const g=placed(f,9.614,-9.749,0,-1.334)
  g.cyl(0,12.698,0,1.249,1.331,5.473,rubble,8)
  for(const y of [12.287,14.462,15.346])g.cyl(0,y,0,1.465,1.458,.152,ashlar,8)
  for(let i=0;i<4;i++){
    const side=face(g,0,0,i*pi*.5)
    side.cyl(0,13.339,1.249,.83,.83,.19,iron,20,0,pi/2)
    side.cyl(0,13.339,1.361,.69,.69,.12,light,20,0,pi/2)
    for(let k=0;k<12;k++){
      const a=pi*k/6
      side.box(.565*Math.sin(a),13.339+.565*Math.cos(a),1.43,.04,.137,.048,iron,0,-a)
    }
    side.beam(0,13.339,1.446,.4,13.634,1.446,.054,iron)
    side.beam(0,13.339,1.446,-.212,13.568,1.446,.069,iron)
  }
  g.cyl(0,15.612,0,.829,1.546,.471,lead,8)
  g.cyl(0,16.431,0,.74,.74,1.347,iron,8)
  for(let j=0;j<8;j++)g.cyl(.772*Math.sin(j*pi/4),16.446,.772*Math.cos(j*pi/4),.093,.111,1.333,light,6)
  g.cyl(0,17.087,0,1.121,1.113,.16,lead,8)
  g.cyl(0,17.472,0,.633,1.12,.647,slate,8)
  g.cyl(0,17.921,0,.111,.634,.316,slate,8)
  g.cyl(0,18.382,0,.041,.08,.76,iron,6)
}
function dressedBay(f,x,w,levels,base=0){
  // Canted six-light oriels. Three separate planes keep the returns glazed.
  const y0=base+.29,h=levels*3.31
  f.box(x,y0+h/2,.403,w-.571,h,.851,ashlar)
  for(const k of both){
    const p=face(f,x+k*(w/2-.301),.431,-k*.957)
    p.box(0,y0+h/2,-.224,1.062,h,.452,ashlar)
    for(let j=0;j<levels;j++)window(p,0,y0+1.807+j*3.31,.52,1.896,1)
  }
  for(let j=0;j<levels;j++)window(f,x,y0+1.807+j*3.31,w-1.405,1.924,3,ashlar,false,.829)
  for(let j=0;j<=levels;j++)f.box(x,y0+j*3.31,.548,w+.117,.163,1.166,light)
}
function bayLine(f,w,h){
  for(const y of [.429,3.621,6.972,h-.239])f.box(0,y,.067,w+.193,.175,.28,ashlar)
  for(const k of both){
    for(let j=0;j<Math.floor(h/.519);j++)f.box(k*(w/2-.236),.272+j*.519,.036,j%2?.544:.376,.491,.218,sand)
    f.cyl(k*(w/2-.641),h/2,.227,.061,.061,h,iron,6)
  }
}
function dormer(f,x,h){
  f.box(x,h+.968,-.586,1.681,1.371,1.693,rubble)
  f.box(x,h+1.719,-.653,1.876,.159,1.963,lead)
  window(f,x,h+1.034,1.108,.988,2,ashlar,false,.265)
}
// A W Blomfield's boarding house. Historic England 1369343, the two
// Oxford History views looking down the bridge and the surviving roof plan.
function schoolHouse(){
  const f=school.site()
  const east=range(f,-10.434,-.85,20.296,7.534,9.326,3.264,rubble,slate,pi/2)
  const road=range(f,2.501,-12.421,11.05,6.546,9.462,3.221,rubble,slate,pi)
  const garden=range(f,12.477,-3.274,26.406,4.787,9.495,3.174,rubble,slate,-pi/2)
  const tower=range(f,18.377,-16.279,11.83,9.822,9.599,3.206,rubble,slate,pi)
  const front=range(f,8.726,17.247,20.922,7.776,9.393,3.164,rubble)
  range(f,2.253,9.579,10.976,8.643,3.783,1.186,rubble,lead)
  bayLine(front,20.922,9.393)
  for(const x of [-7.11,-2.523,2.045,6.963]){
    const prominent=Math.abs(x)<4
    gable(front,x,9.234,prominent?4.69:4.049,prominent?3.31:2.966,4.143,rubble)
    window(front,x,10.279,prominent?1.711:1.072,1.185,prominent?3:2)
    front.ball(x,12.552,.263,.131,.19,.126,ashlar)
    if(prominent)dressedBay(front,x,3.549,2,3.012)
    else for(const y of [5.26,8.215])window(front,x,y,1.921,1.741,3)
    if(x===-2.523){
      doorway(front,x,1.502,2.773)
      curvedHead(front,x,2.927,.706,.346,.27)
      for(const k of both)front.box(x+k*1.185,1.594,.282,.241,3.185,.372,light)
    }else window(front,x,1.96,1.928,2.071,3)
  }
  const end=face(front,10.479,-3.863,-pi/2)
  dressedBay(end,.07,3.98,2,2.895)
  window(end,0,1.732,2.221,1.703,3)
  end.cyl(0,10.876,.066,.401,.401,.271,ashlar,10,0,pi/2)
  for(const x of [-1.344,8.496])chimney(front,x,-3.689,12.876,sand,3)
  for(const x of [-6.674,-.866,4.75]){
    gable(east,x,9.054,5.644,3.06,4.071,rubble)
    for(const y of [1.86,5.071,8.231])window(east,x,y,2.393,1.878,3)
    window(east,x,10.366,1.316,1.145,2)
  }
  bayLine(east,20.296,9.326)
  chimney(east,-8.576,-3.977,12.688,rubble,3)
  chimney(east,7.25,-3.977,12.556,rubble,2)
  for(const x of [-3.461,0,3.461]){
    for(const y of [1.816,5.149,8.032])window(road,x,y,1.906,1.769,3)
    dormer(road,x,9.45)
  }
  bayLine(road,11.05,9.462)
  const turret=face(f,15.981,-6.935)
  turret.cyl(0,4.671,0,2.49,2.51,11.074,rubble,8)
  for(const y of [2.988,6.432,10.217])turret.cyl(0,y,0,2.638,2.673,.21,ashlar,8)
  turret.cyl(0,10.516,0,2.234,2.683,.453,lead,8)
  turret.obstacle(0,1.314,4.12,2.113)
  for(const y of [2.108,5.028,8.417])window(turret,0,y,1.415,1.635,2,ashlar,false,2.346)
  for(const x of [-3.67,.12,3.822])for(const y of [2.063,5.313,8.333])window(tower,x,y,1.674,1.799)
  bayLine(tower,11.83,9.599)
  chimney(tower,-4.392,-4.82,12.345,rubble,3)
  bayLine(garden,26.406,9.495)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*3.489
    dormer(garden,x,9.42)
    window(garden,x,7.798,1.265,1.506)
    if(j===1)doorway(garden,x,1.672,3.14)
    else window(garden,x,2.341,2.057,2.41,3)
    arch(garden,x,3.896,1.257,.333,.176,ashlar,.161)
  }
  clockTower(f)
}

// The river elevation can be read in the 1923 St Hilda's photograph.
// Stop at Day's 1897–98 wing. The 1909 and 1935 ranges are absent.
function oldHall(){
  const f=hall.site()
  const core=range(f,.312,-.391,20.918,10.673,12.282,1.136,greyBrick,slate)
  const reverse=face(core,0,-10.673,pi)
  for(const side of [core,reverse]){
    side.box(0,12.42,.071,21.068,.688,.467,greyBrick)
    side.box(0,12.786,.078,21.117,.151,.597,sand)
    for(const h of [1.102,5.284,9.374])side.box(0,h,.044,20.981,.148,.18,ashlar)
    for(const u of [-6.728,6.219]){
      window(side,u,3.275,1.355,1.983,3,timber,true)
      curvedHead(side,u,4.253,.662,.507,.162)
      for(const k of both)window(side,u+k*1.103,3.275,.438,1.982,1,timber,true)
      window(side,u,7.383,1.714,2.316,3,timber,true)
      window(side,u,10.782,1.481,1.569,3,timber,true)
    }
  }
  const bay=face(core,-.574,1.179)
  bay.box(0,6.618,-.716,3.29,11.824,1.42,greyBrick)
  for(const k of both){
    const flank=face(bay,k*1.949,-.628,-k*1.062)
    flank.box(0,6.711,-.17,1.639,11.77,.392,greyBrick)
    for(const h of [3.153,7.39,10.77])window(flank,0,h,.829,h>10?1.534:2.321,2,timber,true)
  }
  for(const h of [3.153,7.39,10.77])window(bay,0,h,1.813,h>10?1.534:2.31,3,timber,true)
  for(const y of [1.446,5.341,9.353,12.353])bay.box(0,y,-.472,4.621,.142,1.488,light)
  const entry=face(reverse,.473,3.719)
  entry.box(0,5.802,-1.953,6.034,13.52,3.919,greyBrick)
  entry.block(0,-1.79,6.034,3.523)
  for(const y of [7.174,10.829])for(const x of [-1.419,1.419])window(entry,x,y,1.366,1.829,3,timber,true)
  entry.box(0,12.588,-1.914,6.218,.26,4.291,light)
  doorway(entry,0,1.811,3.086)
  for(const k of both)entry.cyl(k*1.593,1.653,.786,.197,.217,3.371,ashlar,10)
  entry.box(0,3.48,.662,4.068,.425,2.219,sand)
  for(const x of [-9.103,8.818])chimney(core,x,-5.461,13.304,greyBrick,4)

  const wing=range(f,-13.424,-.306,6.637,13.043,11.634,2.437,greyBrick,slate)
  const porch=face(wing,0,2.145)
  porch.box(0,7.451,-1.326,5.331,7.937,2.497,greyBrick)
  porch.box(0,1.203,-1.22,5.512,2.008,2.791,ashlar)
  for(const y of [2.14,5.617,8.692,11.391])porch.box(0,y,-1.075,5.694,.213,2.706,sand)
  porch.block(0,-1.113,5.325,2.182)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.418
    porch.cyl(x,3.453,-.029,.118,.147,2.697,sand,10)
    porch.box(x,4.794,-.029,.451,.249,.474,light)
    if(j<3)arch(porch,x+.709,4.749,.709,.614,.029,ashlar,.139)
  }
  for(let i=0;i<11;i++){
    const h=(11-i)*.19
    porch.box(0,h/2-.229,.337+i*.295,3.964,h+.458,.31,sand)
  }
  porch.obstacle(0,1.684,3.88,3.259)
  for(const x of [-1.123,1.123]){
    window(porch,x,6.984,1.121,1.497,2,timber,true)
    curvedHead(porch,x,7.745,.57,.53,.171)
  }
  gable(porch,0,11.312,5.37,3.053,5.31,greyBrick)
  for(const x of [-1.085,0,1.085]){
    window(porch,x,10.064,.679,1.484,1,timber)
    curvedHead(porch,x,10.798,.347,.437,.176)
  }
  const road=face(wing,0,-13.043,pi)
  for(const x of [-1.575,1.575])for(const y of [2.931,7.183,10.177])window(road,x,y,1.377,1.916,3,timber,true)
  const south=range(f,14.378,-.461,7.447,10.114,11.347,3.161,greyBrick,slate)
  for(const side of [south,face(south,0,-10.114,pi)]){
    gable(side,0,11.327,7.565,3.825,5.441,greyBrick)
    for(const x of [-1.446,1.446])for(const y of [2.984,6.613,10.042])window(side,x,y,1.093,1.969,2,timber,true)
    window(side,0,12.454,1.359,1.139,2,timber,true)
  }
  const tail=face(south,3.725,-5.057,-pi/2)
  for(const x of [-2.872,.332,3.413])for(const y of [2.933,6.677,10.075])window(tail,x,y,1.085,1.669,2,timber,true)
  chimney(south,2.886,-5.023,14.176,greyBrick,3)
}

// Cowley Grange in private occupation, using the Vernon Harcourt family
// photograph in St Hilda's history, before the teacher-training extensions.
function cowleyGrange(){
  const f=grange.site()
  const house=range(f,-4.119,7.99,23.082,15.286,7.664,5.424,rubble,tile)
  const garden=face(house,-11.541,-7.643,pi/2)
  bayLine(garden,15.286,7.664)
  for(const k of both){
    dressedBay(garden,k*4.424,5.149,2,.269)
    for(let j=-3;j<=3;j++)garden.box(k*4.424+j*.674,7.468,.782,.408,.547,.503,ashlar)
  }
  for(const x of [-4.424,0,4.424]){
    gable(garden,x,7.626,4.441,3.367,2.651,rubble,tile)
    window(garden,x,8.911,1.631,1.684)
  }
  for(const y of [2.305,5.752])window(garden,0,y,1.471,2.127)
  for(const side of [house,face(house,0,-15.286,pi)]){
    bayLine(side,23.082,7.664)
    for(let i=-2;i<=2;i++){
      const x=i*4.299
      if(side===house||i!==0)window(side,x,2.155,2.387,2.193,3)
      else doorway(side,x,1.38,2.877)
      window(side,x,5.786,2.183,1.959,3)
      if(i%2===0){
        gable(side,x,7.496,4.928,3.875,6.138,rubble,tile)
        window(side,x,8.877,1.797,1.686)
      }
    }
  }
  const portico=face(house,-11.526,.946)
  for(let j=0;j<=4;j++){
    const x=j*2.677
    portico.cyl(x,1.368,.424,.141,.179,2.931,light,9)
    if(j<4)arch(portico,x+1.339,2.765,1.343,.733,.454,sand,.296)
  }
  portico.box(5.352,3.716,-.267,11.165,.732,2.023,rubble)
  portico.box(5.352,4.124,-.243,11.429,.109,2.218,lead)
  for(const x of [-8.228,-2.775,4.854,9.576])chimney(house,x,-7.694,13.508,rubble,4)
  const service=range(f,12.829,7.99,10.853,5.802,5.719,2.466,rubble,tile)
  for(const side of [service,face(service,0,-5.802,pi)]){
    doorway(side,0,1.159,2.138)
    for(const x of [-3.123,3.124])for(const y of [1.521,4.268])window(side,x,y,1.325,1.293)
  }
  range(f,10.021,-4.712,5.212,2.598,3.279,1.591,rubble,tile)
}
function cottage(a,b,A,B,d,h,r,n,c=brick){
  const direction=Math.atan2(B-b,A-a),w=Math.hypot(A-a,B-b)
  const f=site(0,-d/2,(a+A)/2+Math.sin(direction)*d/2,(b+B)/2-Math.cos(direction)*d/2,direction)
  const g=range(f,0,0,w,d,h,r,c,tile)
  for(const side of [g,face(g,0,-d,pi)])for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(i===Math.floor(n/2))doorway(side,x,1.03,2.252)
    else window(side,x,1.632,1.073,1.417,3,timber,true)
    if(h>5)window(side,x,h-1.364,1.053,1.353,3,timber,true)
  }
  chimney(f,w*.284,-d/2,h+r+.217,brick,2)
  return g
}
function serviceYards(){
  const hallHouse=cottage(1208.883,583.426,1213.661,564.177,10.294,6.274,2.632,5,greyBrick)
  for(const k of both)gable(hallHouse,k*5.69,6.153,4.259,2.786,5.565,greyBrick,tile)
  cottage(1222.043,568.935,1228.136,559.599,7.343,6.079,2.689,3,rubble)
  cottage(1203.31,562.605,1205.231,551.698,5.652,5.773,2.124,3,brick)
  cottage(1214.472,556.595,1220.029,558.703,4.341,3.326,1.361,2,ashlar)
  // The three cottages and smaller outbuildings precede the 1906 school.
  cottage(1160.209,665.798,1168.819,666.373,13.669,5.996,3.286,3,sand)
  cottage(1168.819,665.071,1176.665,665.307,14.413,6.209,3.837,3,brick)
  cottage(1176.665,665.307,1185.704,665.527,11.504,5.349,2.997,3,sand)
  cottage(1154.542,652.537,1160.726,653.782,8.153,3.317,1.729,2,rubble)
  cottage(1153.612,664.441,1156.425,652.523,3.557,3.421,1.262,3,brick)
  cottage(1155.536,680.157,1164.208,694.196,4.724,3.125,1.869,4,sand)
  cottage(1173.665,717.265,1181.642,712.967,9.278,5.153,2.778,3,rubble)
  cottage(1190.048,735.332,1201.625,754.537,5.036,3.117,1.755,4,brick)
  const house=site(0,0,1187.572,659.409,1.611)
  for(let k=0;k<8;k++){
    const x=-4.714+1.283*k
    house.box(x,1.046,0,1.274,2.439,3.035,'#819898')
    for(const d of both){
      house.box(x,1.137,d*1.527,.079,2.329,.078,timber)
      house.box(x,2.812,d*.767,1.293,.083,1.936,'#a0b2ab',0,0,d*.626)
      house.beam(x,2.303,d*1.576,x,3.432,0,.099,timber)
    }
  }
  house.block(-.217,0,10.308,3.11)
}
// The west side of Iffley Road remains open paddocks. The pavilion is
// already on the 1876 town plan. Timber detail and paint are interpreted.
function cricket(){
  const g=site(0,0,1260.193,766.312,-.127)
  const club=range(g,0,3.701,17.435,10.326,5.423,3.056,greyBrick,slate)
  const paint='#365147'
  for(const f of [club,face(club,0,-10.326,pi)]){
    for(let i=-2;i<=2;i++){
      const x=i*3.436
      if(i)window(f,x,1.69,1.77,1.672,3,timber,true)
      else doorway(f,0,1.773,2.664)
      window(f,x,4.176,2.197,1.654,4,timber,true)
    }
  }
  gable(club,0,5.298,6.167,3.391,5.05,greyBrick,slate,timber)
  window(club,0,6.15,2.01,1.081,3,timber,true)
  club.box(0,.08,1.573,17.53,.593,3.438,greyBrick)
  club.box(0,2.981,1.631,17.653,.326,3.665,paint)
  club.box(0,4.868,1.854,17.981,.177,3.846,slate,0,0,.211)
  for(let j=-3;j<=3;j++){
    const x=j*2.861
    club.box(x,2.3,3.215,.167,4.717,.171,timber)
    for(const k of both)club.beam(x,1.956,3.224,x+k*.822,2.856,3.224,.099,timber)
  }
  for(const y of [.471,1.214,3.113,3.943]){
    club.box(0,y,3.136,17.399,.081,.072,paint)
    if(y<1||y>3&&y<3.4)for(let j=-43;j<=43;j++)club.box(j*.195,y+.412,3.135,.053,.838,.051,timber)
  }
  club.obstacle(0,1.611,17.503,3.364)
  for(const k of both)chimney(club,k*6.486,-5.163,8.638,greyBrick,3)
  const f=villa.site()
  const frontage=range(f,-.917,5.418,16.794,12.363,8.724,3.171,brick,tile)
  const rear=face(frontage,0,-12.363,pi)
  for(const side of [frontage,rear]){
    for(const x of [-6.193,-2.233,2.149,6.48]){
      for(const y of [4.817,7.349])window(side,x,y,1.307,1.603,3,timber,true)
      if(side===frontage&&Math.abs(x)>4)dressedBay(side,x,3.61,1)
      else if(x<0)doorway(side,x,1.287,2.514)
      else window(side,x,1.992,1.572,1.992,3,timber,true)
    }
    for(const k of both)gable(side,k*5.294,8.596,5.755,3.383,5.393,brick,tile,timber)
  }
  for(const k of both)chimney(frontage,k*3.963,-6.171,11.927,brick)
  const annexe=range(f,-12.52,5.41,6.416,5.31,5.476,2.368,brick,tile)
  for(const x of [-1.343,1.403])for(const y of [1.615,4.183])window(annexe,x,y,1.129,1.325,2,timber,true)
  cottage(1244.016,610.333,1245.106,601.282,3.363,2.871,1.276,2,rubble)
}

// The footbridges onto the meadow are marked on the 1898 revision. Their
// construction is interpretive. Both planks and walking use the same profile.
function crossing(x,z,X,Z,w){
  const length=Math.hypot(X-x,Z-z)
  return {x,z,X,Z,w,length,c:(X-x)/length,t:(Z-z)/length}
}
const crossings=[crossing(1151.381,501.518,1177.7,506.23,2.102),crossing(1085.1,705,1119.3,728.6,1.714)]
export {crossings as plainCrossings}
function profile(b,t){
  return b.left+(b.right-b.left)*t+b.camber*4*t*(1-t)
}
export function plainWestDeck(x,z){
  if(x>1179||x<1083||z<499||z>731)return null
  for(const b of crossings){
    const along=(x-b.x)*b.c+(z-b.z)*b.t
    if(along<0||along>b.length||Math.abs((z-b.z)*b.c-(x-b.x)*b.t)>b.w*.515)continue
    return profile(b,along/b.length)
  }
  return null
}
function footbridge(b){
  const elevation=(x,z)=>surveyPoint(...world(x,z))[2]+.057
  b.left=elevation(b.x,b.z)
  b.right=elevation(b.X,b.Z)
  b.camber=Math.max(.727,-6.901-(b.left+b.right)*.5)
  const f=site(0,0,b.x,b.z,Math.atan2(b.t,b.c))
  const y=t=>profile(b,t)-f.height
  const n=Math.round(b.length/2.348)
  for(let j=0;j<n;j++){
    const x=b.length*j/n,X=b.length*(j+1)/n,h=y(j/n),H=y((j+1)/n)
    const length=Math.hypot(X-x,H-h),angle=Math.atan2(H-h,X-x)
    for(let k=0;k<9;k++){
      const t=(k+.5)/9
      f.box(x+(X-x)*t,h+(H-h)*t-.061,0,length/9-.005,.121,b.w,k%2?'#80654a':'#8d7052',0,angle)
    }
    for(const d of both){
      const side=d*(b.w/2-.073)
      f.beam(x,h-.221,side,X,H-.221,side,.245,oak)
      for(const u of [.522,1.089])f.beam(x,h+u,side,X,H+u,side,.098,oak)
      f.box(x,h+.451,side,.151,1.394,.159,oak)
      f.obstacle((x+X)/2,side,X-x,.083)
      if(j%3===0){
        f.box(x,h-1.861,side,.264,3.544,.274,oak)
        f.beam(x,h-1.766,side,X,H-.26,side,.164,oak)
      }
    }
  }
  for(const k of both)f.box(b.length,y(1)+.461,k*(b.w/2-.073),.149,1.402,.162,oak)
}
function fence(points,style='timber'){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z,length=Math.hypot(dx,dz)
    const n=Math.ceil(length/(style==='iron'?5.79:7.811)),w=length/n
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      const f=site(0,0,x+dx*t,z+dz*t,Math.atan2(dz,dx))
      if(style==='wall'){
        f.box(0,.415,0,w+.06,2.956,.473,greyBrick)
        f.box(0,1.911,0,w+.088,.132,.605,ashlar)
      }else if(style==='iron'){
        f.box(0,-.123,0,w+.023,1.026,.432,sand)
        f.box(0,.426,0,w+.072,.108,.493,ashlar)
        for(const y of [.591,1.433])f.box(0,y,0,w+.141,.063,.078,iron)
        const bars=Math.ceil(w/.178)
        for(let k=0;k<bars;k++)f.box(w*((k+.5)/bars-.5),1.056,0,.033,1.143,.033,iron)
        if(j===0||j===n-1){
          const u=j?w*.5:-w*.5
          f.box(u,.581,0,.61,2.673,.624,rubble)
          f.box(u,1.959,0,.733,.163,.751,light)
        }
      }else{
        const posts=Math.ceil(w/2.438)
        for(let k=0;k<posts;k++)f.box(w*(k/posts-.5),.343,0,.124,1.857,.131,oak)
        for(const y of [.364,.716,1.071])f.box(0,y,0,w+.067,.117,.082,'#816747')
      }
      f.obstacle(0,0,w,style==='timber'?.128:.441)
    }
  }
}
function grounds(s){
  // Building frontages on the west. The railings terminate at the individual
  // entrances, including Woodward's porch and the Grange carriage drive.
  fence([[1210.12,479.551],[1229.341,499.816],[1241.414,516.34]],'iron')
  fence([[1244.56,521.417],[1249.725,533.37],[1244.92,540.931]],'iron')
  fence([[1230.45,555.141],[1203.409,545.274],[1171.749,534.777]],'iron')
  fence([[1222.043,568.935],[1215.562,581.821],[1215.3,583.3]],'wall')
  fence([[1214.55,587.731],[1213.811,592.053]],'wall')
  fence([[1213.542,596.219],[1212.766,603.408]],'iron')
  fence([[1212.53,608.147],[1210.23,635.766],[1208.617,656.992]],'iron')
  fence([[1208.319,663.355],[1206.511,666.616],[1186.451,665.353]],'wall')
  fence([[1204.441,669.27],[1198.312,678.842],[1189.882,684.687],[1174.434,690.878]],'iron')
  fence([[1153.44,670.674],[1171,695.73]],'wall')
  fence([[1179.719,710.003],[1219.375,772.246]],'wall')
  fence([[1209.712,635.661],[1194.623,634.906],[1156.442,631.145]],'wall')
  // Paddocks on the west of Iffley, before the transfer of classes from
  // Longwall. The field divisions lead down towards the cricket ground.
  fence([[1226.611,614.647],[1227.385,599.489],[1231.825,586.291],[1237.302,574.655],
    [1254.065,554.968],[1259.132,552.795],[1265.354,554.215],[1292.743,596.792],[1318.313,637.97]])
  fence([[1324,644.11],[1348.78,687.57]])
  fence([[1351.43,693.714],[1376.241,740.119],[1392.413,765.139]],'iron')
  fence([[1397.548,774.928],[1410.243,797.162],[1420.49,815]],'iron')
  fence([[1226.611,614.647],[1223.549,656.448],[1224.069,667.121],[1216.697,676.044],[1230.638,703.71]])
  fence([[1225.647,631.741],[1290.19,592.385]])
  fence([[1223.549,656.448],[1300.087,609.52]])
  fence([[1189.614,722.142],[1223.376,714.479],[1321.716,646.31]])
  fence([[1213.532,776.072],[1276.517,737.353],[1349.451,691.239]])
  fence([[1213.532,776.072],[1151.519,815.186]])
  fence([[1300.311,727.156],[1348.438,812.791]])
  fence([[1333,783.734],[1376.241,740.119]])
  for(const [x,z,h] of [
    [1200.68,487.531,11.13],[1217.176,503.842,12.84],[1239.11,515.292,9.24],[1179.353,528.062,7.63],
    [1206.388,547.342,8.137],[1178.63,557.417,7.345],[1183.293,576.34,4.88],[1187.913,578.283,6.186],
    [1170.41,556.426,8.07],[1164.105,575.68,7.93],[1162.11,608.911,8.642],[1172.452,621.43,6.58],
    [1194.197,673.373,10.45],[1179.213,673.926,9.779],[1172.931,683.146,8.701],[1187.518,682.685,9.214],
    [1154.366,697.04,7.345],[1117.529,740.268,7.134],[1117.33,772.886,10.3],[1149.101,777.127,12.266],
    [1176.29,756.695,11.892],[1188.916,747.368,8.322],
    [1318.913,652.875,10.988],[1322.384,660.1,9.814],[1326.683,672.781,11.341],[1330.114,682.757,12.018],
    [1351.93,702.614,9.41],[1357.259,713.41,10.169],[1367.539,728.513,10.662],[1374.66,737.153,10.111],
    [1385.563,758.619,7.036],[1387.553,763.279,8.059],[1408.21,806.624,8.242]
  ])tree(s,...world(x,z),h)
  // A small cedar was planted by the Hall in 1893.
  const cedar=site(0,0,1182.47,616.32)
  cedar.cyl(0,.916,0,.057,.092,2.132,oak,7)
  for(let i=0;i<5;i++)cedar.cyl(0,.791+i*.332,0,.023,1.042-i*.174,.959,'#3f5535',11)
}
export function plainWest(s){
  schoolHouse()
  oldHall()
  cowleyGrange()
  serviceYards()
  // East OS plate, Christ Church ground 14. Square inferred south of the pavilion.
  collegePitch(placed(s,...world(0,0),-rotation,0),1242,855,-.127,72,72)
  cricket()
  grounds(s)
  for(const b of crossings)footbridge(b)
}
