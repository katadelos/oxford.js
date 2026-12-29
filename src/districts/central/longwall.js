import {longwallLodgings,longwallNorth,longwallPlace,longwallReturn} from './longwallHouses.js'
import {surface} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {framedSash} from '../../core/sash.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {parcel} from '../../landscape/cover.js'
import {world} from '../../survey/southRoads.js'

// Long Wall in the 25-inch survey. EA 1 m surface and Earth roof profiles.
const pi=Math.PI,sides=[-1,1],lime='#c9b99b',buff='#b29f82',trim='#e0d2b6'
const slate='#55575a',tile='#7c4f3b',brick='#935b48',iron='#373733',glass='#374950'
const oak='#573f31',white='#e0d8c9'
function line(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  return {...site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a)),w}
}
function roof(f,w,d,h,r,c,cover){
  for(const k of sides){
    f.gable(k*(w/2-.11),h,-d/2,.22,r,d,c)
    f.box(0,h+r/2,(k-2)*d/4,w+.12,.137,Math.hypot(d/2,r)+.206,cover,0,0,k*Math.atan2(2*r,d))
  }
  f.box(0,h+r,-d/2,w+.13,.154,.228,cover)
}
function chimney(f,x,y,z,c=brick){
  f.box(x,y-.56,z,.779,3.25,1.328,c)
  f.box(x,y+1.047,z,.94,.193,1.535,c)
  for(const k of sides)f.cyl(x,y+1.492,z+k*.327,.135,.175,.746,'#985c3c',8)
}
function shell(f,d,h,r,c,cover=slate){
  const {w}=f
  f.box(0,(h+2.64)/2,-d/2,w,h-2.64,d,c)
  f.box(0,.974,-d/2,w,3.333,d,c)
  f.block(0,-d/2,w,d)
  roof(f,w,d,h,r,c,cover)
  return f
}
function sash(f,x,y,w=1.16,h=1.62,c=white,n=3,z=0){
  framedSash(f.box,x,y,z,w,h,glass,c,trim,n,4)
}
function door(f,x,c,w=.99,h=2.3){
  f.box(x,h/2,.056,w+.31,h+.204,.187,white)
  f.box(x,h/2,.145,w,h,.08,c)
  for(const k of sides)for(let j=0;j<3;j++)f.box(x+k*w*.229,h*(.17+j*.317),.196,w*.357,h*.263,.036,'#000000')
  for(const k of sides)for(let j=0;j<3;j++)f.box(x+k*w*.229,h*(.17+j*.317),.215,w*.322,h*.235,.035,c)
  f.ball(x+w*.357,1.121,.274,.057,.061,.069,'#be9765')
  f.box(x,h+.172,.144,w,.289,.072,glass)
  for(const k of sides)f.box(x+k*w*.165,h+.172,.19,.042,.29,.043,white)
  f.box(x,h+.37,.152,w+.39,.152,.42,white)
  f.box(x,.029,.308,w+.295,.177,.751,buff)
}
function yard(a,b,A,B,d,h,r,c=brick,cover=tile){
  const f=shell(line(a,b,A,B),d,h,r,c,cover)
  const n=Math.max(1,Math.round(f.w/3.393))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i%3===0)f.box(x,1.104,.076,1.129,2.352,.158,oak)
    else sash(f,x,1.468,1.112,1.27,trim,2)
    if(h>4.5)sash(f,x,h-1.373,1.008,1.268,trim,2)
  }
  return f
}
function wall(a,b,A,B,h=2.15,c=buff,coping=lime){
  const f=line(a,b,A,B)
  f.box(0,h/2-.395,0,f.w+.107,h+.79,.48,c)
  f.box(0,h,0,f.w+.139,.161,.61,coping)
  f.obstacle(0,0,f.w,.5)
  return f
}
function northHouses(s){
  // Private garden before Bodicote House (1969).
  wall(960.05,178.34,960.06,164.46,2.698,lime)
  wall(932.36,164.57,960.06,164.46)
  for(const [x,z,h] of [[952.24,168.91,6.37],[940.5,179.04,8.301],[946.65,172.33,5.47],
    [946.36,83.63,6.731],[941.63,88.06,4.324],[941.156,73.266,5.32]])tree(s,...world(x,z),h)

  longwallLodgings()
  longwallNorth()
}
function battlements(f,w,h,z,spacing,stone=lime,cap=trim){
  const n=Math.max(1,Math.round(w/spacing)),p=w/n
  f.box(0,h,z,w+.17,.214,.732,cap)
  for(let i=0;i<n;i++){
    const x=(i+.5)*p-w/2
    f.box(x,h+.396,z,p*.592,.691,.534,stone)
    f.box(x,h+.772,z,p*.605,.113,.589,cap)
  }
}
function grove(){
  // Jackson's Oxford Journal, 17 Oct 1891. Milton stone ashlar and
  // moulded string course restored in 1890–91.
  // Keep each change in bearing between the Gallows and the school.
  const base=material('ashlar','#b7aa8e'),milton=material('ashlar',lime)
  const cut=reliefColour(milton),moulding=reliefColour(trim,'ashlar')
  const points=[[930.62,5.36],[933.13,8.27],[937.66,9.385],[949.17,23.41],[958.77,37.58],[965.94,50.761],
    [972.763,64.85],[979.024,78.956],[978.218,92.234],[976.821,117.291],[975.616,138.251],
    [974.491,158.208],[973.067,180.68],[971.75,200.614],[970.821,216.66],[969.993,220.862],
    [966.827,243.746],[965.863,250.616]]
  for(let i=1;i<points.length;i++){
    if(i===15)continue
    const f=wall(...points[i-1],...points[i],3.433,base,cut)
    f.box(0,2.98,0,f.w+.208,.952,.51,milton)
    f.box(0,2.504,0,f.w+.235,.191,.742,moulding)
    battlements(f,f.w,3.412,0,2.373,milton,moulding)
  }
  const gate=line(...points[14],...points[15])
  gate.box(0,4.023,0,gate.w+.814,1.187,.879,milton)
  gate.box(0,4.661,0,gate.w+.961,.196,1.021,moulding)
  for(const k of sides){
    gate.box(k*gate.w/2,1.758,0,.638,5.386,.913,milton)
    gate.obstacle(k*gate.w/2,0,.611,.889)
    for(let i=0;i<7;i++){
      const u=i*gate.w/14,v=(i+1)*gate.w/14
      gate.beam(k*u,3.431-u*u*.126,.442,k*v,3.431-v*v*.126,.447,.21,moulding)
      const h=(u*u+v*v)*.063
      gate.box(k*(u+v)/2,3.44-h/2,0,v-u+.024,h+.056,.836,cut)
    }
  }
  gate.ball(0,4.208,.451,.323,.382,.103,reliefColour(buff,'ashlar'))
  // The detached range and its entrance projection in the Grove.
  const edge=shell(line(981.21,150.16,979.7,175.4),16.028,5.47,3.64,buff,slate)
  for(const d of [-10.52,-7.41,-4.31,-1.15,2.17,5.34,8.5,11.573]){
    sash(edge,d,3.49,1.574,1.792,lime)
    edge.box(d-1.461,2.681,.047,.534,5.608,.665,lime)
  }
  const end=placed(edge,edge.w/2,-8.014,pi/2,0)
  for(const x of [-1.94,1.918,5.771])sash(end,x,2.718,1.738,2.604,lime)
  yard(981.385,178.218,984.17,178.406,2.734,3.418,1.139,buff)
  wall(975.568,137.375,999.82,139.127,2.239)
  wall(999.82,139.127,1001.825,163.837,2.239)
  // Front screen between the south-west corner of the hall and High Street.
  const screen=line(963.262,267.219,986.29,276.77)
  wall(965.863,250.616,963.262,267.219,1.967,lime)
  screen.box(0,.19,0,screen.w,1.19,.52,buff)
  screen.box(0,.82,0,screen.w,.15,.67,trim)
  screen.box(0,1.17,-.65,screen.w,1.62,.773,'#404f2c')
  screen.obstacle(0,-.326,screen.w,1.13)
  for(const y of [1.123,1.439])screen.box(0,y,0,screen.w,.066,.056,iron)
  for(let i=-3;i<=3;i++){
    const x=screen.w*i/6
    screen.box(x,.58,0,.69,2.02,.79,buff)
    screen.box(x,1.6,0,.78,.18,.94,trim)
    screen.gable(x,1.69,0,.71,.28,.77,lime)
  }
}
function mullions(f,x,y,w,h,n,z=0){
  f.box(x,y,z+.021,w+.571,h+.565,.256,buff)
  f.box(x,y,z+.135,w+.297,h+.319,.219,trim)
  f.box(x,y,z+.224,w,h,.103,glass)
  for(const k of sides)f.box(x,y+k*(h/2+.122),z+.231,w+.633,.174,.369,lime)
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,z+.301,.093,h,.179,trim)
  for(const y0 of h>4?[y-h*.054,y+h*.347]:[y+.13])f.box(x,y0,z+.287,w,.131,.203,trim)
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    for(const v of h>4?[y-h*.054,y+h*.347]:[y+h*.48]){
      for(const k of sides)f.beam(u,v,z+.291,u+k*w/(2*n),v-.319,z+.291,.079,trim)
    }
  }
}
function endLight(f){
  const h=8.712,r=1.819
  mullions(f,0,5.781,3.674,5.862,5)
  for(const k of sides){
    for(let i=0;i<10;i++){
      const u=r*i/10,v=r*(i+1)/10,p=h+1.536*Math.sqrt(1-(u/r)**1.344),q=h+1.536*Math.sqrt(1-(v/r)**1.344)
      f.box(k*(u+v)/2,(h+(p+q)/2)/2,.233,v-u+.018,(p+q)/2-h,.108,glass)
      f.beam(k*u,p,.336,k*v,q,.336,.184,trim)
    }
    for(const i of [.367,1.101])f.box(k*i,h+.548,.282,.105,1.117,.177,trim)
  }
  f.cyl(0,11.623,.143,.551,.551,.289,trim,8,0,pi/2)
  f.cyl(0,11.623,.289,.342,.342,.118,glass,8,0,pi/2)
}
function school(){
  // Buckler’s 1851 schoolroom before its conversion into the New Library.
  // The High side has five transomed windows, the porch and turret are north.
  const f=line(963.97,260.605,987.596,268.375),w=f.w,d=9.496
  shell(f,d,10.463,5.616,'#c6b392','#6c655a')
  const back=placed(f,0,-d,pi,0)
  for(const face of [f,back]){
    battlements(face,w,10.369,.066,1.536)
    face.box(0,1.373,.105,w,.226,.45,lime)
    for(let j=-2;j<=2;j++){
      if(face===back&&!j)continue
      mullions(face,j*w/5,5.707,1.729,5.986,3)
    }
    for(let j=0;j<=5;j++){
      const x=(j/5-.5)*(w-.621),tall=(j===1||j===4)&&face===f
      face.box(x,4.39,.388,.715,9.941,1.167,lime)
      face.box(x,1.213,.52,.94,3.431,1.435,buff)
      face.box(x,6.206,.398,.694,5.858,.944,trim)
      for(const y of [2.933,6.274,9.216])face.box(x,y,.447,.867,.17,1.137,trim)
      face.box(x,9.418,.472,.849,.24,1.14,lime,0,0,.361)
      if(tall){
        face.box(x,10.387,.403,.963,2.019,1.189,lime)
        face.cyl(x,12.841,.423,.364,.546,3.079,trim,8)
        for(const y of [11.479,14.26])face.cyl(x,y,.426,.589,.648,.294,lime,8)
        face.cyl(x,15.392,.423,.039,.542,2.07,buff,8)
      }
    }
  }
  for(const k of sides){
    const end=placed(f,k*w/2,-d/2,k*pi/2,0)
    endLight(end)
    for(const j of sides)end.beam(j*d/2,10.455,.087,0,16.103,.087,.234,trim)
  }
  const porch=placed(back,0,3.343,0,0)
  porch.box(0,4.536,-1.66,4.572,10.112,3.394,lime)
  porch.block(0,-1.66,4.572,3.394)
  battlements(porch,4.7,9.637,0,1.2)
  door(porch,0,oak,1.769,2.573)
  mullions(porch,0,6.372,1.293,2.699,2)
  for(const k of sides)porch.beam(k*1.229,2.509,.249,0,3.734,.249,.246,trim)
  back.cyl(-2.815,6.571,.949,1.123,1.173,14.061,lime,8)
  back.obstacle(-2.815,.949,2.12,2.12)
  for(const y of [3.941,8.324,10.931,13.601])back.cyl(-2.815,y,.949,1.269,1.248,.262,buff,8)
  for(let j=0;j<8;j++){
    const facet=placed(back,-2.815,.949,j*pi/4,0)
    facet.box(0,12.457,1.068,.416,1.327,.144,glass)
  }
  back.cyl(-2.815,15.373,.949,.038,1.288,3.549,slate,8)
  // School playground additions recorded in the council history of the
  // Longwall Library. Their precise elevations and extents are approximate.
  const chapel=line(975.842,214.91,992.884,220.318)
  shell(chapel,7.052,5.58,3.638,brick,slate)
  for(let i=-2;i<=2;i++){
    const x=i*3.157
    mullions(chapel,x,3.175,1.165,2.49,2)
    chapel.box(x-1.539,2.239,.168,.453,4.846,.711,lime)
  }
  const west=placed(chapel,-chapel.w/2,-3.526,-pi/2,0)
  mullions(west,0,4.212,2.335,3.729,3)
  west.box(0,9.614,0,.144,1.39,.155,lime)
  west.box(0,9.856,0,.792,.156,.155,lime)
  const lab=yard(994.254,220.81,1003.432,223.819,6.961,4.873,2.776,buff,slate)
  chimney(lab,3.877,7.917,-3.681)
  yard(973.92,233.524,971.77,248.155,6.525,4.376,2.76,buff,slate)
}

export function longwallStreet(s){
  longwallPlace()
  northHouses(s)
  longwallReturn()
  // Private yards. Follow the grade under the covered entries, stopping
  // at the backs of the public flags. The material is inferred.
  const gravel='#ab997e'
  surface(s,951.72,202.08,4.38,10.58,0,.038,gravel)
  surface(s,956.46,197.48,6.96,1.38,0,.043,gravel)
  surface(s,948.61,140.65,7.69,5.48,0,.047,gravel)
  surface(s,956.07,141.02,8,3.42,.011,.048,gravel)
  surface(s,946.46,109.84,16.34,29.32,.012,.043,gravel)
  surface(s,957.07,102.17,7.51,3.37,.022,.045,gravel)
  surface(s,946.4,130.1,15.22,6.48,0,.044,gravel)
  surface(s,956.39,127.68,7.89,3.08,.025,.043,gravel)
  // POX0119312, the workshop court. The gravel under the pitched
  // drive follows the terrain right up to the shed doors.
  parcel([[912,24],[923,19],[943,41],[937,50],[927,46.2],[908.98,44.5]],
    {colour:gravel,height:0,priority:20})
  grove()
  school()
}
