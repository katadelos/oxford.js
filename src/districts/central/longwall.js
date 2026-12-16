import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'

// Long Wall in the 25 inch survey, checked against the 1876 plots reproduced
// in Oxford History's Long Wall walk. Bay patterns follow its individual house
// photographs. Heights of extant roofs use the 1 m EA surface and Earth views.
// Paint, rear fenestration, and elevations on the later Sacher site are inferred.
const pi=Math.PI,sides=[-1,1],lime='#c9b99b',buff='#b29f82',trim='#e0d2b6'
const slate='#55575a',tile='#7c4f3b',brick='#935b48',iron='#373733',glass='#374950'
const oak='#573f31',green='#364b41',white='#e0d8c9',red='#653332'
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
function frontGable(f,x,y,w,r,c,cover,fascia,depth=3.2){
  f.gable(x,y,-depth/2+.05,depth,r,w,c,pi/2)
  for(const k of sides){
    f.box(x+k*w/4,y+r/2,-depth/2+.13,Math.hypot(w/2,r)+.22,.13,depth+.17,cover,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w/2,y,.24,x,y+r,.24,.119,fascia)
  }
}
function chimney(f,x,y,z,c=brick){
  f.box(x,y-.56,z,.779,3.25,1.328,c)
  f.box(x,y+1.047,z,.94,.193,1.535,c)
  for(const k of sides)f.cyl(x,y+1.492,z+k*.327,.135,.175,.746,'#985c3c',8)
}
function shell(f,d,h,r,c,cover=slate,opening){
  const {w}=f
  f.box(0,(h+2.64)/2,-d/2,w,h-2.64,d,c)
  const fill=(x,width)=>{
    f.box(x,.974,-d/2,width,3.333,d,c)
    f.block(x,-d/2,width,d)
  }
  if(opening){
    const [x,b]=opening
    for(const k of sides){
      const span=w/2-k*x-b/2
      fill(x+k*(b+span)/2,span)
    }
    f.footprint(x,-d/2,b,d)
    f.box(x,2.635,-d/2,b,.114,d,oak)
  }else fill(0,w)
  roof(f,w,d,h,r,c,cover)
  return f
}
function sash(f,x,y,w=1.16,h=1.62,c=white,n=3,z=0){
  f.box(x,y,z+.038,w+.25,h+.198,.111,'#6b6153')
  f.box(x,y,z+.089,w+.162,h+.154,.115,c)
  f.box(x,y,z+.143,w,h,.067,glass)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,z+.197,.034,h,.042,c)
  for(const i of [-1,0,1])f.box(x,y+i*h/4,z+.198,w,i?.031:.068,.048,c)
  f.box(x,y-h/2-.095,z+.139,w+.338,.118,.341,trim)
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
function shutters(f,x,w,h,c){
  for(const k of sides){
    f.box(x+k*(w/2+.357),1.597,.085,.479,h,.134,c)
    for(const y of [1.237,1.966])f.box(x+k*(w/2+.357),y,.158,.365,.588,.049,c)
  }
}
function row(a,b,A,B,d,h,r,c,cover=slate,pots=[-.4],opening){
  const f=shell(line(a,b,A,B),d,h,r,c,cover,opening),w=f.w
  f.box(0,h-.104,.066,w,.201,.266,iron)
  f.cyl(w/2-.21,h/2,.107,.052,.052,h,iron,6)
  for(const x of pots)chimney(f,x*w,h+r,-d*.5)
  const back=placed(f,0,-d,pi,0),n=Math.max(1,Math.round(w/3.445))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    for(const y of [1.56,4.597,7.092])if(y+.58<h&&!(opening&&y<2&&Math.abs(u+opening[0])<opening[1]/2+.69))
      sash(back,u,y,1.031,1.33,trim,2)
  }
  return f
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
function wall(a,b,A,B,h=2.15,c=buff){
  const f=line(a,b,A,B)
  f.box(0,h/2-.395,0,f.w+.107,h+.79,.48,c)
  f.box(0,h,0,f.w+.139,.161,.61,lime)
  f.obstacle(0,0,f.w,.5)
  return f
}
function southHouses(){
  // Long Wall House, built c.1870. Its old school passage leads to the
  // cottage behind Nos 1–5. The High Street return belongs to highNorth.
  const long=row(956.236,234.14,957.681,226.15,7.64,8.28,2.279,white,slate,[.034])
  for(const k of sides){
    const x=k*2.03
    frontGable(long,x,8.28,4.054,2.019,white,slate,iron)
    for(const [y,h] of [[1.96,1.777],[4.974,1.92],[7.535,1.578]]){
      if(y<2&&k>0)continue
      if(k>0){
        long.box(x,y,.243,3.81,h+.77,.582,oak)
        sash(long,x,y,3.414,h,'#3e352e',6,.533)
        for(const u of [-1,0,1])long.box(x+u*.97,y,.781,.107,h+.264,.159,oak)
      }else for(let j=-1.5;j<2;j++)sash(long,x+j*.674,y,.338,h,buff,1)
    }
  }
  door(long,1.269,oak,1.209,2.67)
  long.sign('LONG WALL HOUSE',1.269,3.328,.244,2.456,.333,oak,trim)
  // Timber-framed overhang and south gable, Nos 1–3, with No. 3 recessed.
  const pair=row(958.61,223.22,959.66,214.06,6.304,6.464,3.267,'#c9aa77',slate,[])
  pair.box(0,4.562,.228,pair.w,3.77,.524,'#d2b17b')
  pair.box(0,2.616,.211,pair.w,.18,.692,oak)
  const upper=placed(pair,0,.481,0,0)
  frontGable(upper,0,6.417,pair.w,3.683,'#d2b17b',slate,iron,5.736)
  for(const k of sides){
    const x=k*1.943
    sash(pair,x,1.41,1.302,1.282,white,3)
    shutters(pair,x,1.302,1.415,green)
    sash(upper,x,4.633,1.59,1.613,iron,3)
    sash(upper,k*1.66,7.437,1.066,1.024,iron,2)
  }
  const three=row(959.42,214.06,959.71,209.56,5.03,8.235,1.469,'#d0b17f',slate,[])
  three.box(0,5.494,.11,three.w,5.321,.376,'#d0b17f')
  for(const k of sides){
    door(three,-1.507+k*.544,white,.854,2.129)
    for(const y of [4.687,7.148])sash(three,k*1.014,y,1.071,y<6?1.56:1.131,iron,2,.295)
  }
  sash(three,1.193,1.435,1.153,1.093,white,2)
  shutters(three,1.193,1.153,1.29,green)
  const four=row(959.71,209.56,960.034,205.92,5.138,8.268,1.541,'#cabfa9',slate,[-.28])
  door(four,.987,green,.869,2.212)
  for(const y of [1.658,4.638,7.21])sash(four,-.465,y,1.105,y<2?1.12:y<6?1.786:1.218,iron,2)
  const six=row(960.034,205.92,960.012,196.462,6.52,8.68,1.823,'#d5c8b0',slate,[.282],[3.722,1.37])
  for(let j=0;j<7;j++)six.box(-.85,.061+j*.413,.062,7.747,.392,.15,'#c6a579')
  door(six,-3.969,green,.836)
  for(const x of [-2.31,1.19])sash(six,x,1.552,1.103,1.488,white,3,.144)
  for(const x of [-3.22,-.775,1.649]){
    sash(six,x,4.574,1.083,1.761,iron)
    six.box(x,5.589,.149,1.475,.13,.312,buff)
  }
  for(const x of [-3.22,-.775,1.649,3.471])sash(six,x,7.456,1.048,1.236,iron,2)
  const seven=row(960.012,196.462,960.019,190.079,10.492,8.67,2.027,'#c3b9a3',slate,[])
  door(seven,-2.435,oak)
  sash(seven,.293,1.686,1.41,1.809,iron)
  for(const x of [-1.636,1.188])for(const y of [4.733,7.437])sash(seven,x,y,y<6?1.283:1.017,y<6?1.799:1.239,iron)
  const eight=row(960.019,190.079,960.074,178.25,8.866,8.99,2.143,'#b07963',tile,[.389,-.418])
  eight.box(0,9.192,.064,eight.w,.746,.407,'#b07963')
  eight.box(0,8.852,.115,eight.w,.16,.47,trim)
  for(const x of [-3.282,0,3.216])for(const y of [1.758,4.797,7.549]){
    if(!x&&y<2)continue
    sash(eight,x,y,x?1.898:1.041,y>6?1.312:1.683,white,x?5:3)
    if(x)for(const k of sides)eight.box(x+k*.517,y,.224,.073,y>6?1.344:1.744,.112,trim)
  }
  door(eight,0,white,1.197,2.462)
  // Three three-room cottages along Long Wall Place and rear service wings.
  for(const z of [195.09,198.39,201.69])yard(949.69,z+3.3,949.69,z,3.872,4.553,1.746,lime)
  yard(943.74,205.92,945.84,206.06,4.823,5.641,1.963)
  yard(943.88,219.47,944.12,207.08,9.101,5.908,2.27,'#a46d53',slate)
  yard(953.94,217.65,954.64,206.9,1.719,3.852,1.115)
  wall(934.14,219.52,958.889,224.565,1.948)
  wall(934.04,190.159,951.472,188.96)
}
function northHouses(s){
  // Private garden before Bodicote House (1969).
  wall(960.05,178.34,960.06,164.46,2.698,lime)
  wall(932.36,164.57,960.06,164.46)
  for(const [x,z,h] of [[952.24,168.91,6.37],[940.5,179.04,8.301],[946.65,172.33,5.47],
    [946.36,83.63,6.731],[941.63,88.06,4.324],[941.156,73.266,5.32]])tree(s,...world(x,z),h)

  // Nos 9–12. Shutters below and projecting window-box balconies above.
  const plots=[164.47,160.48,156.507,152.616,149.136]
  const colours=['#d5c9b7','#c9c1b1','#cfc29e','#b4bcb6'],paint=[red,red,green,green]
  for(let i=0;i<4;i++){
    const f=row(960.055,plots[i],960.055,plots[i+1],10.721,8.172,1.381,colours[i],slate,i%2?[.39]:[])
    const k=i%2?-1:1
    door(f,-k*1.093,paint[i],.814,2.244)
    sash(f,k*.486,1.593,1.149,1.411,white)
    shutters(f,k*.486,1.149,1.453,paint[i])
    f.box(0,2.919,.102,f.w,.182,.253,white)
    sash(f,0,4.282,1.219,1.844,white)
    sash(f,0,6.981,1.144,1.265,white)
    for(const y of [3.312,3.744])f.box(0,y,.546,1.744,.051,.04,iron)
    f.box(0,3.302,.351,1.749,.064,.432,iron)
    for(let j=-4;j<=4;j++)f.box(j*.208,3.526,.55,.038,.427,.032,iron)
    wall(932.25,plots[i+1],949.38,plots[i+1],1.493)
    yard(946.26,plots[i]-.227,946.26,plots[i+1]+.224,5.362,2.841,1.102)
  }
  const thirteen=row(960.055,149.136,960.117,143.183,7.811,8.226,1.632,'#959877',slate,[.361])
  for(const y of [1.615,4.318,7.052])sash(thirteen,-.607,y,1.862,y>6?1.128:1.767,white,4)
  door(thirteen,1.957,green,.928)
  thirteen.gable(1.957,2.672,.102,.468,.436,1.271,white,pi/2)
  const fourteen=row(960.117,143.183,960.204,135.355,7.877,8.212,1.65,'#c2bcb0',slate,[],[-1.795,3.402])
  for(const x of [-1.884,1.682])for(const y of [4.328,7.045])sash(fourteen,x,y,1.201,y<6?1.644:1.173)
  sash(fourteen,1.679,1.624,1.126,1.52)
  shutters(fourteen,1.679,1.126,1.547,'#36464d')
  fourteen.box(0,2.808,.124,fourteen.w,.268,.367,'#36464d')
  for(const k of sides)fourteen.box(-1.795+k*1.62,1.301,-.743,.112,2.593,1.687,'#36464d')
  yard(945.637,148.892,945.637,144.82,13.213,4.865,1.576,lime)
  yard(944.936,144.82,944.936,133.217,12.597,3.21,1.411)
  yard(952.327,143.965,952.327,141.635,5.162,3.699,.926,lime)
  yard(952.251,138.428,952.251,135.724,5.094,3.218,1.102,lime)

  // The south end of Morley's court abuts the carriage entrance at 14.
  // The covered way and the separate northern pair are clear on the 1876 plan.
  const fifteen=row(960.204,135.355,960.52,122.919,7.762,8.108,1.862,'#c0ae91',slate,[.32,-.266],[1.426,3.06])
  for(const x of [-4.63,-1.862,1.089,4.405]){
    for(const y of [4.336,6.986])sash(fifteen,x,y,1.253,y<6?1.775:1.196,white)
    if(x<0)sash(fifteen,x,1.624,1.298,1.482,white)
  }
  door(fifteen,4.558,oak)
  yard(933.218,127.076,952.785,127.113,4.126,5.184,1.433)
  const work=yard(960.52,122.919,960.817,104.36,7.29,5.214,2.329,'#a67558',slate)
  work.sign('MORLEY',0,2.891,.106,3.162,.521,oak,trim)
  const link=shell(line(960.817,104.36,960.914,99.866),7.293,5.221,2.322,brick,slate,[0,3.366])
  sash(link,0,3.967,1.414,1.363)
  yard(960.914,99.866,961.09,94.518,7.609,5.349,2.214,brick,slate)
  for(const [a,b,A,B,d] of [[938.47,122.911,938.76,95.206,6.033],[938.76,95.206,939.36,71.27,4.694],
    [952.773,122.956,952.788,117.242,10.972]])yard(a,b,A,B,d,4.654,1.734)
  for(const k of [0,1]){
    const f=row(961.09,94.518-k*7.42,961.09,87.098-k*7.42,10.96,6.276,2.429,'#c2b498',slate,[k?.36:-.36])
    for(const x of [-2.2,0,2.2]){
      sash(f,x,4.664,1.127,1.648)
      if(x)sash(f,x,1.672,1.153,1.796)
      else door(f,x,green)
    }
  }
  wall(938.74,95.19,952.731,95.19,2.33)
  yard(961.09,79.716,960.2,66.291,4.355,3.021,1.563,buff,slate)
  wall(939.007,71.221,956.341,73.535,2.677)
  wall(960.2,66.291,956.519,56.551,2.814)
  const eighteen=row(956.519,56.551,951.155,47.278,10.094,7.739,2.114,buff,slate,[])
  eighteen.box(0,3.814,.076,eighteen.w,.256,.26,lime)
  eighteen.box(0,.389,.058,eighteen.w,.892,.173,'#bcae90')
  for(const x of [-3.127,0,3.127]){
    sash(eighteen,x,5.769,1.374,2.247)
    if(x<2)sash(eighteen,x,2.212,1.261,2.064)
  }
  door(eighteen,3.144,green,1.096,2.569)
  for(let i=0;i<12;i++){
    const a=i*pi/12,b=(i+1)*pi/12
    eighteen.beam(3.144+.83*Math.cos(a),2.55+.83*Math.sin(a),.244,3.144+.83*Math.cos(b),2.55+.83*Math.sin(b),.244,.196,lime)
  }
  for(let j=0;j<2;j++){
    const k=j?-1:1
    const f=row(951.155-j*2.72,47.278-j*3.32,948.435-j*2.72,43.958-j*3.32,8.521,8.576,1.33,j?'#d6c7b0':'#c3b4a3',slate,j?[.3]:[])
    for(const y of [1.692,4.583,7.274])sash(f,-k*.604,y,1.07,y<6?1.608:1.07,white)
    shutters(f,-k*.604,1.076,1.49,red)
    door(f,k*1.408,red,.925)
    f.box(0,8.461,.097,f.w,.636,.39,j?'#d6c7b0':'#c3b4a3')
  }
}
function holywell(){
  // The former printing offices and livery yard precede the 1910 garage.
  const stable=yard(945.715,40.638,922.617,16.141,6.139,5.837,2.095,'#a57255',tile)
  stable.box(0,2.957,.082,stable.w,.239,.258,buff)
  stable.box(stable.w/2-1.064,1.271,.099,.421,.794,.259,'#9a3828')
  stable.box(stable.w/2-1.064,1.486,.241,.317,.061,.048,iron)
  yard(927.61,46.179,908.982,44.504,9.388,5.162,2.339)
  yard(937.154,49.991,930.84,46.427,8.889,4.916,2.103,lime)
  yard(943.91,56.074,938.204,60.113,7.776,4.526,1.846,buff)
  wall(911.794,27.024,906.859,53.159)
  const hundred=row(920.351,14.084,904.72,10.183,10.317,6.325,2.813,buff,slate,[-.401,.062])
  frontGable(hundred,5.54,6.325,4.511,2.763,lime,slate,trim)
  for(const x of [-5.896,-.596,2.263,5.544]){
    sash(hundred,x,1.706,1.184,1.781)
    if(x>-4)sash(hundred,x,4.965,1.242,1.83,x>4?lime:white,3)
  }
  sash(hundred,5.544,7.342,1.238,1.09,lime,3,.08)
  door(hundred,-3.144,oak,1.151)
  yard(911.992,24.327,904.11,22.006,5.19,5.587,1.73,buff)
  const previous=row(904.72,10.183,890.364,8.072,6.182,5.306,2.938,buff,'#665f53',[.248])
  for(const x of [-.685,4.468]){
    frontGable(previous,x,5.306,5.153,2.722,buff,'#665f53',green)
    sash(previous,x,6.361,.793,.998,green,2,.077)
    sash(previous,x,4.074,1.097,1.275,green,2)
    sash(previous,x+.449,1.627,1.142,1.479,green)
  }
  door(previous,2.549,green)
  sash(previous,-5.012,3.201,1.113,1.293,green)
  const end=row(888.364,7.58,871.146,5.394,8.861,8.887,1.872,'#d0c5ac',slate,[-.167,.17])
  for(let i=0;i<3;i++){
    const k=i===2?-1:1,x=(i-1)*end.w/3
    door(end,x-k*2.089,green,.934)
    sash(end,x+k*.41,1.763,1.843,1.669,white,4)
    shutters(end,x+k*.41,1.827,1.717,green)
    for(const d of sides)for(const y of [4.942,7.708])sash(end,x+d*1.229,y,1.225,y<6?1.981:1.188,white)
    yard(871.52+i*5.549,23.738,874.287+i*5.549,24.152,9.276,5.55,1.765,buff)
    wall(870.62+i*5.574,22.831,867.328+i*5.58,48.344,2.392)
  }
}
function battlements(f,w,h,z,spacing){
  const n=Math.max(1,Math.round(w/spacing)),p=w/n
  f.box(0,h,z,w+.17,.214,.732,trim)
  for(let i=0;i<n;i++){
    const x=(i+.5)*p-w/2
    f.box(x,h+.396,z,p*.592,.691,.534,lime)
    f.box(x,h+.772,z,p*.605,.113,.589,trim)
  }
}
function grove(){
  // The Milton stone ashlar and string course were restored in 1890–91.
  // Keep each change in bearing between the Gallows and the school.
  const points=[[930.62,5.36],[933.13,8.27],[937.66,9.385],[949.17,23.41],[958.77,37.58],[965.94,50.761],
    [972.763,64.85],[979.024,78.956],[978.218,92.234],[976.821,117.291],[975.616,138.251],
    [974.491,158.208],[973.067,180.68],[971.75,200.614],[970.821,216.66],[969.993,220.862],
    [966.827,243.746],[965.863,250.616]]
  for(let i=1;i<points.length;i++){
    if(i===15)continue
    const f=wall(...points[i-1],...points[i],3.433,'#b7aa8e')
    f.box(0,2.98,0,f.w+.208,.952,.51,lime)
    f.box(0,2.504,0,f.w+.235,.191,.742,trim)
    battlements(f,f.w,3.412,0,2.373)
  }
  const gate=line(...points[14],...points[15])
  gate.box(0,4.023,0,gate.w+.814,1.187,.879,lime)
  gate.box(0,4.661,0,gate.w+.961,.196,1.021,trim)
  for(const k of sides){
    gate.box(k*gate.w/2,1.758,0,.638,5.386,.913,lime)
    gate.obstacle(k*gate.w/2,0,.611,.889)
    for(let i=0;i<7;i++){
      const u=i*gate.w/14,v=(i+1)*gate.w/14
      gate.beam(k*u,3.431-u*u*.126,.442,k*v,3.431-v*v*.126,.447,.21,trim)
      const h=(u*u+v*v)*.063
      gate.box(k*(u+v)/2,3.44-h/2,0,v-u+.024,h+.056,.836,lime)
    }
  }
  gate.ball(0,4.208,.451,.323,.382,.103,buff)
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
  southHouses()
  northHouses(s)
  holywell()
  grove()
  school()
}
