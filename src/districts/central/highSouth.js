import {rhodes} from '../../colleges/rhodes.js'
import {blueBoar} from './blueBoar.js'
import {universityCollege} from '../../colleges/highSouthUniversity.js'
import {examinationSchools} from '../../university/highSouthSchools.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {orielBay,sashTrim,cornice,fanlight,fascia,glazedCase,books,confectioner,tailor} from './orielFronts.js'
import {run,face,shell,wall,stack,opening,sash,door,pediment,arch,ash,trim,stone,shadow,slate,pane,iron,oak,cream,brick,gilt,sides,pi} from '../../architecture/range.js'

export const highSouthViews=[
  ['Blue Boar Street',418.1,393.64,77,1.7,6],
  ['Wheatsheaf Yard',437.46,383.44,349,1.7,8],
  ['The Bear Inn',487.62,364.1,271,1.7,8],
  ['University Gymnasium',472.31,373.1,42,1.7,15],
  ['Alfred Street stables',475.27,349.42,316,1.7,9],
  ['Bear Lane',517,358.95,263.2,1.7,10],
  ['Stable gate',402,393.85,173.5,1.7,6],
  ['Christ Church stables',403.04,410.96,63,1.7,8],
  ['Canons’ gardens',485,436.91,222,1.7,10],
  ['Blue Boar from above',463,421,0,198,-79],
  ['King Edward Street',547.67,275.37,232,1.7,17],
  ['High Street shops',559,266,105,1.68,13],
  ['High Street bookshop',567,264,142,1.72,16],
  ['High Street pavement',579.25,269.74,248,1.55,-4],
  ['High Street rooftops',592.06,293.87,325.85,17.25,1],
  ['Boffin’s Restaurant',556,266.9,168,1.7,12],
  ['Rhodes Building',598.4,248.87,143,1.68,21],
  ['Oxford Old Bank',634.14,247.44,126,1.7,14],
  ['University College',715.23,235.61,122,1.7,17],
  ['University College quad',731.28,278.39,355,1.7,13],
  ['Logic Lane',789.42,253.8,185,1.68,8],
  ['Frank Cooper’s shop',842.28,247.88,214,1.7,14],
  ['Examination Schools',841.5,244.6,131,1.68,20],
  ['Ruskin – Delegacy',884,252,143,1.7,18],
  ['Schools quadrangle',880,311,282,1.7,15],
  ['Eastgate',947.23,272.15,248,1.68,10],
  ['The High from above',803,177,186,95,-42]
]
export const highSouthRoads=[
  [[[423.36,311.72],[425.83,327.06],[432.14,351.69],[436.15,374.8],[438.12,388.56]],2.13,true],
  [[[402,394.52],[403.55,408.1],[406.14,412.96],[434.14,409.76]],2.87,true],
  [[[790,238.22],[790.29,247.88],[789.25,261],[787.86,277.6],[786.28,295.8],[784.41,317.3],[784.68,330.4],[785.17,343.96],[783.35,352.14],[783.52,354.83],[784.35,361.7],[784.62,372.04]],3.18,true],
  [[[910.8,263.3],[911.41,272.39],[907.86,284.12],[901.67,303.8],[895.34,325.77],[890.12,341.56],[886.98,355.9]],6.55,true]
]
const stucco='#d9d0bd',sage='#b5b79d',chalk='#e5dcc7',warm='#c9b399'
const green='#203c35',claret='#592b27',blue='#273640'

function balcony(f,w,y){
  f.box(0,y,.334,w+.16,.157,.857,shadow)
  f.box(0,y+.86,.728,w,.071,.081,iron)
  f.box(0,y+.178,.728,w,.062,.071,iron)
  const n=Math.round(w/.214)
  for(let i=0;i<=n;i++)f.box(w*(i/n-.5),y+.437,.729,.04,.903,.04,iron)
}
function bow(s,x,y,w,h,c){
  const f=face(s,x,0)
  f.box(0,y,.29,w*.735,h+.353,.642,c)
  for(const k of sides){
    const u=w*.406
    f.box(k*u,y,.309,.213*w,h+.353,.358,c,k*.69)
    sash(face(f,k*u,.337,k*.757),0,y,.725,h,1)
    f.box(0,y+k*(h/2+.202),.309,w+.064,.13,.786,trim)
  }
  sash(face(f,0,.618),0,y,w*.62,h,3)
}
function dormer(s,x,h){
  const f=face(s,x,-.498)
  f.box(0,h+.786,-.827,1.829,1.701,1.753,stucco)
  f.gable(0,h+1.626,-.982,2.117,.824,1.863,stucco,pi/2)
  for(const k of sides)f.box(k*.449,h+2.092,-1.146,1.371,.111,2.654,slate,0,-k*.702)
  opening(face(f,0,.09),0,h+.804,1.471,1.295,2,1)
}
function shelves(f,x,w,trade){
  for(let j=0;j<2;j++){
    const y=.653+j*.684
    f.box(x,y,.469,w-.195,.075,.22,oak)
    const n=Math.max(2,Math.floor((w-.287)/.371))
    for(let i=0;i<n;i++){
      const u=x+(w-.331)*((i+.5)/n-.5),h=.29+(i*7+j*11)%6*.039
      if(trade==='jars'||trade==='wine'||trade==='chemists'){
        const bottle=trade!=='jars'
        const col=bottle?['#774225','#536040','#29392c'][i%3]:cream
        f.cyl(u,y+h/2,.465,.105,.107,h,col,8)
        f.cyl(u,y+h+.031,.464,bottle?.041:.112,.103,.085,col,8)
        f.cyl(u,y+h+.093,.461,bottle?.043:.114,.046,.095,bottle?shadow:claret,8)
        f.box(u,y+h/2,.565,.131,.126,.021,bottle?cream:claret)
      }else if(trade==='ironware'){
        f.cyl(u,y+.147,.448,.143,.098,.278,i%2?iron:'#a56840',10)
        f.cyl(u,y+.282,.448,.16,.16,.039,gilt,10)
        f.ball(u,y+.332,.448,.038,.051,.037,iron)
      }else if(trade==='umbrellas'){
        f.cyl(u,y+.292,.458,.105,.024,.544,i%2?claret:blue,8)
        f.cyl(u,y+.587,.458,.029,.029,.139,oak)
      }else if(trade==='clocks'){
        f.cyl(u,y+.166,.437,.139,.139,.107,gilt,14,0,pi/2)
        f.cyl(u,y+.166,.502,.113,.113,.03,cream,14,0,pi/2)
        f.box(u,y+.194,.525,.019,.105,.019,iron)
        f.box(u+.034,y+.164,.525,.068,.015,.013,iron)
      }else{
        const c=[ash,'#8e5440',cream,'#747254',warm][(i*3+j)%5]
        f.box(u,y+h/2,.447,.293,h,.135,c)
      }
    }
  }
}
function display(f,x,w,tint,trade){
  f.box(x,1.389,.145,w,3.551,.34,tint)
  f.box(x,1.683,.33,w-.21,2.354,.076,pane)
  f.box(x,.562,.453,w-.065,.144,.562,tint)
  const n=trade===confectioner?3:Math.ceil(w/1.422)
  if(typeof trade==='function')glazedCase(f,x,w,tint,trade,n)
  else shelves(f,x,w,trade)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),1.318,.614,.097,3.453,.122,tint)
  if(trade===confectioner)return
  f.box(x,2.564,.617,w,.071,.116,tint)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    for(const k of sides)f.beam(u+k*w/(n*2),2.297,.619,u+k*w/(n*4),2.559,.619,.079,tint)
  }
}
function shop(f,w,name,tint=green,trade='',entry=0){
  const gap=1.184,x=entry*(w-gap-.37)/2
  f.box(0,1.533,.038,w,3.678,.181,tint)
  door(face(f,x,.137),0,.963,2.756,tint)
  f.box(x,1.694,.414,.757,1.484,.065,pane)
  if(!entry)for(const k of sides)display(f,k*(w+gap)/4,(w-gap)/2-.176,tint,trade)
  else display(f,-entry*gap/2,w-gap-.281,tint,trade)
  for(const k of sides){
    f.box(k*(w/2-.138),1.353,.356,.264,3.894,.624,tint)
    f.box(k*(w/2-.138),2.923,.44,.334,.174,.703,gilt)
  }
  f.box(0,3.277,.345,w,.607,.798,tint)
  f.box(0,3.629,.389,w+.139,.147,.966,tint)
  if(typeof trade==='function')fascia(f,w,tint,name,trade)
  else if(name)f.sign(name,0,3.276,.749,w-.244,.533,tint,gilt)
  f.obstacle(0,.336,w,.607)
}
// Each entry records endpoints on the street, OS depth, eaves, roof rise,
// lights, upper storeys and wall finish. The shopkeeper names follow the
// Oxford History directories. Letterforms, colours and goods are inferred.
function house(a,b,A,B,d,h,r,n,levels,c,style='',detailed=false){
  const s=run(A,B,a,b),rear=shell(s,d,h,r,c),w=s.w
  const parapet=style!=='dormers'&&style!=='pitched'
  if(parapet){
    s.box(0,h+.284,0,w,.768,.384,c)
    s.box(0,h+.681,0,w+.176,.16,.476,trim)
  }
  if(detailed)cornice(s,h,parapet,style==='bow'||style==='classical')
  for(let j=0;j<levels;j++){
    const dy=(h-3.61)/levels,y=3.61+(j+.5)*dy
    const height=Math.min(dy*.696,2.341)*(j===levels-1?.844:1)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      if(style==='bow'||(style==='lower'&&j===0)){
        const width=Math.min(2.993,w/n*.839)
        if(detailed)orielBay(s,x,y,width,height,style==='lower')
        else bow(s,x,y,width,height,c)
      }else if(style==='wide')opening(s,x,y,Math.min(2.58,w/n*.74),height,3,1,cream)
      else{
        const width=Math.min(1.314,w/n*.608)
        sash(s,x,y,width,height)
        if(detailed)sashTrim(s,x,y,width,height)
        if(style==='classical'&&j===0)pediment(s,x,y+height/2+.199,1.567,.308)
      }
      if(style==='dormers'&&j===levels-1)dormer(s,x,h)
      if(w/n>2.24)sash(rear,x,y,1.135,height*.871,2)
    }
  }
  for(const k of sides){
    if(style==='classical')s.box(k*(w/2-.166),h/2,.139,.344,h,.316,trim)
    if(k>0||w>8.4)stack(s,k*(w/2-.521),h+r-.278,-d/2,3,r>2.87?brick:stone)
  }
  return s
}
function residence(f,n,entrance=0){
  const w=f.w
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(i===entrance){
      door(f,x,1.123,2.5)
      fanlight(f,x)
      arch(f,x,2.583,.671,.607,.212,.116)
    }else sash(f,x,1.945,Math.min(1.39,w/n*.636),2.034)
  }
  f.box(0,3.534,.108,w,.17,.336,trim)
}
function bank(){
  // Two unequal houses incorporated into the bank. The taller attic and
  // pedimented first floor are on the five-window eastern part.
  for(const [a,b,A,B,n,h] of [[636.08,256.88,645.41,255.25,4,11.935],[645.41,255.25,656.77,253.13,5,13.435]]){
    const f=house(a,b,A,B,12.169,h,2.533,n,3,stone,n===5?'classical':'')
    const w=f.w,r=w/n*.313
    f.box(0,1.376,.062,w,4.633,.176,shadow)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      f.box(x,1.228,.187,r*2,2.893,.095,pane)
      f.cyl(x,2.643,.187,r,r,.095,pane,24,0,pi/2)
      arch(f,x,2.643,r+.087,r+.087,.283,.241)
      for(const k of sides)f.box(x+k*(r+.071),1.028,.218,.195,3.187,.298,ash)
      if(i===n-1&&n===5)door(face(f,x,.214),0,1.434,2.65)
      else{
        for(let j=0;j<4;j++)f.box(x,.743+j*.453,.288,2*r,.056,.074,cream)
        f.box(x,1.734,.281,.073,2.6,.073,cream)
        f.box(x,.087,.237,r*2,.964,.317,ash)
      }
      if(n===4)arch(f,x,5.503,.788,.681,.18,.118)
    }
    for(const y of [3.557,6.754,9.884])f.box(0,y,.128,w+.076,.203,.465,trim)
    balcony(f,w,3.637)
    if(n===5)f.sign('OXFORD OLD BANK',0,3.537,.382,w*.59,.389,shadow,cream)
  }
}
function westShops(){
  const corner=house(548.2,280.3,553.2,278.9,19.84,12.778,2.031,2,3,stone,'classical',true)
  shop(corner,corner.w,'HITCHCOCK  &  CO.',blue,'chemists')
  const king=face(corner,corner.w/2,-9.922,pi/2)
  for(const y of [5.388,8.553,11.392])for(let i=-3;i<=3;i++){
    sash(king,i*2.711,y,1.162,1.896)
    if(y===5.388)pediment(king,i*2.711,6.541,1.564,.31)
  }
  shop(face(king,5.211,0),9.34,'HITCHCOCK  &  CO.    CHEMISTS',blue,'chemists')
  shop(face(king,-4.614,0),10.177,'',blue)
  // Oxford History, 106–107 High Street, 1901 census. Wheeler occupied
  // the dormered house at 106, Boffin the double-bayed house at 107.
  function premises(label,color,goods,entry,...args){
    const f=house(...args)
    shop(f,f.w,label,color,goods,entry)
    return f
  }
  premises('B O F F I N',green,confectioner,0,553.2,278.9,563.1,276.5,14.532,10.338,3.189,2,2,sage,'lower',true)
  premises('W. H. WHEELER',blue,books,0,563.1,276.5,570.3,274.95,14.313,9.426,3.388,2,2,'#bfc6c3','dormers',true)
  const rooms=house(570.3,274.95,574.5,273.7,11.174,12.634,1.967,2,3,'#debeaf','',true)
  residence(rooms,2)
  premises('WILLIAM GEORGE’S SONS',claret,books,1,574.5,273.7,580.03,272.4,13.479,12.954,2.77,1,3,chalk,'bow',true)
  const adamson=premises('ADAMSON  &  CO.',green,tailor,0,580.03,272.4,587.598,270.842,15.334,12.947,2.39,3,3,stucco,'classical',true)
  const side=face(adamson,-adamson.w/2,-7.692,-pi/2)
  shop(side,15.276,'ADAMSON  &  CO.     TAILORS',green,tailor)
  for(const y of [5.282,8.395,11.234])for(let i=-2;i<=2;i++)sash(side,2.97*i,y,1.416,2.047)
  rhodes()
  // No.94 is the predecessor of Salter's 1902 half-timbered shop.
  premises('FLACK  &  SMITH',oak,'',0,629.9,257.8,636.08,256.88,10.169,9.81,3.13,2,2,warm,'pitched')
  bank()
  const surgeon=house(656.77,253.13,667.5,251.23,13.036,12.683,2.172,5,3,chalk)
  residence(surgeon,5,4)
  door(surgeon,-surgeon.w*.4,1.321,2.623)
  premises('',iron,'',0,667.5,251.23,678.91,249.61,18.426,12.47,1.806,2,3,stucco,'bow')
}

function cooper(){
  // A low shop at 86–87 and two different classical elevations for
  // Cooper's grocer and marmalade premises at 83–84.
  residence(house(792.25,248.4,805.4,250.97,11.621,9.338,3.126,5,2,warm,'pitched'),5,2)
  const jeweller=house(805.4,250.97,819.65,254.28,12.551,9.328,2.842,3,2,stucco)
  shop(jeweller,jeweller.w,'WALFORD  &  SPOKES',oak)
  for(let i=-3;i<=3;i++)jeweller.box(i*2.088,1.496,.636,.367,3.71,.324,stone)
  const house85=house(819.65,254.28,826.27,255.87,15.221,12.731,2.881,2,3,'#aebbb3')
  dormer(house85,0,12.73)
  residence(house85,3,1)
  const first=house(826.27,255.87,833.61,257.6,14.382,12.626,2.401,2,3,chalk)
  shop(first,first.w,'FRANK  COOPER',green,'jars')
  for(const k of sides)arch(first,k*first.w/4,6.214,.719,.692,.206,.134)
  balcony(first,first.w,3.709)
  const corner=house(833.61,257.6,839.67,258.7,14.196,12.868,2.329,2,3,chalk)
  shop(corner,corner.w,'FRANK  COOPER',green,'jars',-1)
  for(const k of sides){
    const x=k*2.782
    corner.cyl(x,7.144,.267,.158,.249,6.936,trim,10)
    corner.box(x,10.659,.214,.607,.411,.612,trim)
  }
  corner.box(0,5.318,.189,4.921,3.298,.322,chalk)
  opening(face(corner,0,.353),0,5.246,3.387,2.414,3,1)
  pediment(face(corner,0,.361),0,6.715,3.978,.491)
  balcony(corner,corner.w,3.717)
  corner.box(0,10.917,.232,6.384,.287,.491,trim)
}
function eastShops(){
  // Old Eastgate plan before Warren's replacement of 1899. The roof
  // profile and the division of rooms on King Street are conjectural.
  const hotel=house(915.7,272.58,924.9,274.69,17.381,9.786,3.362,3,2,warm,'pitched')
  residence(hotel,3,1)
  hotel.sign('EASTGATE   HOTEL',0,3.496,.356,8.636,.542,claret,gilt)
  const end=face(hotel,hotel.w/2,-8.676,pi/2)
  for(const y of [1.947,5.26,8.228])for(let i=-2;i<=2;i++)sash(end,i*3.298,y,1.224,1.965)
  for(const [a,b,A,B,name,c,t] of [
    [924.9,274.69,930.3,275.81,'BROOKS',claret,''],
    [930.3,275.81,936.2,277.1,'H. G. VARNEY',blue,'chemists']
  ]){
    const f=house(a,b,A,B,12.194,12.447,2.412,1,3,sage,'wide')
    shop(f,f.w,name,c,t,-1)
  }
  const laker=house(936.2,277.1,949.66,281.3,9.486,9.497,2.785,6,2,'#b7bda8')
  shop(laker,laker.w,'CHARLES  LAKER',green,'wine')
  const jenkin=house(949.66,281.3,955.53,283.87,14.419,12.072,2.313,1,3,chalk,'bow')
  for(const y of [3.516,6.296,9.141,11.993])jenkin.box(0,y,.128,jenkin.w,.225,.312,oak)
  for(const k of sides)jenkin.box(k*2.532,7.864,.126,.227,8.537,.332,oak)
  shop(jenkin,jenkin.w,'JAMES  JENKIN',oak,'wine',1)
  const red=house(955.53,283.87,966.47,288.39,11.93,9.152,3.039,2,2,'#9e5446','dormers')
  shop(face(red,red.w/4,0),red.w/2,'J. JENKIN',oak,'wine',1)
  residence(Object.assign(face(red,-red.w/4,0),{w:red.w/2}),2)
  residence(house(966.47,288.39,971.49,290.28,12.789,12.98,2.331,1,3,stucco,'wide'),2)
  residence(house(971.49,290.28,980.71,294.45,11.477,10.877,2.802,3,2,ash,'classical'),3,2)
  const ochre=house(980.71,294.45,985.33,296.9,14.583,13.374,2.152,2,3,'#c7955f')
  residence(ochre,2)
  balcony(ochre,ochre.w,3.591)
  const white=house(985.33,296.9,993.22,299.88,11.112,12.917,2.012,3,3,chalk)
  residence(white,3,1)
  balcony(white,white.w,3.622)
  const gate=house(993.22,299.88,1000.31,302.47,10.161,11.61,2.476,2,2,stone,'classical')
  residence(gate,2)
  const garden=run(986.079,328.457,1000.31,302.47)
  shell(garden,6.566,11.639,2.214,ash)
  for(let i=-3;i<=3;i++){
    for(const y of [1.996,6.341,9.996])sash(garden,i*3.912,y,1.587,y>8?1.82:2.492)
    if(Math.abs(i)===1)door(garden,i*3.912,1.559,3.224)
  }
  for(const y of [.521,4.152,8.6,11.451])garden.box(0,y,.126,garden.w,.239,.563,trim)
  pediment(garden,0,11.677,13.618,2.321)
  garden.cyl(0,12.67,.235,.424,.424,.119,shadow,20,0,pi/2)
}
export function highSouth(s){
  kingEdward()
  westShops()
  universityCollege(s)
  cooper()
  examinationSchools(s)
  eastShops()
  backPlots(s)
}

// Secondary street elevations and service wings follow the parcel divisions
// and the breaks in the 25-inch hatching. Their fenestration is approximate.
function backPlots(g){
  function row(a,b,A,B,d,h,r,c,n,entry=1){
    const f=run(a,b,A,B),rear=shell(f,d,h,r,c)
    const levels=h>9?3:2
    for(let j=0;j<levels;j++){
      const y=(j+.587)*h/levels
      for(let i=0;i<n;i++){
        const x=((i+.5)/n-.5)*f.w
        if(!j&&i===entry)door(f,x,1.113,2.32)
        else sash(f,x,y,Math.min(1.279,f.w/n*.546),Math.min(1.932,h/levels*.648),2)
        if(j)opening(rear,-x,y,1.014,1.398,2,0)
      }
    }
    stack(f,f.w*.5-.681,h+r-.334,-d/2,2,c===brick?brick:shadow)
    return f
  }
  blueBoar(g,row)
  // West side. The footpath behind the grocer runs through to Bear Lane.
  for(const [p,q,h,n] of [
    [[550.391,349.612],[547.815,338.589],10.992,4],
    [[547.815,338.589],[546.42,333.897],11.435,2],
    [[546.42,333.897],[545.197,327.803],11.435,2],
    [[545.197,327.803],[543.862,322.286],11.435,2],
    [[543.862,322.286],[542.626,316.778],11.435,2],
    [[542.626,316.778],[541.163,310.341],11.435,2],
    [[541.163,310.341],[539.938,304.397],11.435,2]
  ]){
    const f=row(...p,...q,10.392,h,2.693,'#ac9471',n)
    for(const y of [3.731,7.418,11.157])f.box(0,y,.147,f.w,.194,.488,trim)
    for(let i=0;i<n;i++)pediment(f,f.w*((i+.5)/n-.5),7.152,1.544,.336)
  }
  row(518.68,305.506,521.58,336.16,7.426,7.157,2.412,stone,8)
  row(527.115,325.742,524.637,305.148,6.249,6.683,2.398,brick,6)
  row(529.012,336.121,527.115,325.742,7.397,6.124,2.197,ash,3)
  row(521.73,354.342,532.841,352.738,7.178,7.777,2.551,brick,4)
  row(532.841,352.738,537.684,352.113,11.424,6.757,2.741,ash,2)
  wall(510.271,336.762,513.663,355.671,2.212)
  wall(513.663,355.671,521.73,354.342,2.212)
  // East side of King Edward Street, opposite the earlier Bear Lane plots.
  for(const [p,q,d,h,c,n] of [
    [[553.56,299.52],[555.21,307.79],11.186,10.907,stone,3],
    [[555.21,307.79],[556.81,316.37],10.923,10.907,stone,3],
    [[556.81,316.37],[558.49,324.18],10.152,10.847,stone,3],
    [[558.49,324.18],[559.87,330.59],9.773,10.872,ash,2],
    [[559.87,330.59],[561.17,338.71],9.786,10.822,ash,3],
    [[561.17,338.71],[565.95,348.11],8.863,10.783,stone,3]
  ]){
    const f=row(...p,...q,d,h,2.239,c,n)
    for(const y of [3.672,7.26,10.51])f.box(0,y,.104,f.w,.188,.46,trim)
    for(let i=0;i<n;i++)pediment(f,f.w*((i+.5)/n-.5),6.972,1.583,.252)
  }
  // West side of Oriel Street and its long rear workrooms.
  for(const p of [
    [591.02,292.59,589.976,284.33,9.346,8.75,2.474,brick,3],
    [592.56,303.34,591.02,292.59,9.838,8.487,2.231,warm,4],
    [593.36,313.93,592.56,303.34,8.561,8.838,2.481,ash,4],
    [592.96,324.83,593.36,313.93,7.48,8.26,2.584,stucco,4],
    [591.53,337.76,592.96,324.83,8.82,8.144,2.628,brick,4],
    [588.96,351.45,591.53,337.76,10.648,9.026,2.83,warm,4],
    [572.31,301.16,572.47,331.76,9.441,6.463,2.46,brick,9],
    [570.88,339.413,583.69,338.974,5.177,6.35,2.255,stone,4],
    [582.443,298.01,569.68,299.106,5.39,6.515,2.316,stone,4],
    [595.996,278.36,598.164,291.12,7.376,9.859,2.879,stucco,4],
    [598.164,291.12,599.919,306.746,7.822,8.173,2.678,stone,5],
    // Magpie Lane on both sides of the old garden.
    [633.753,289.174,631.449,278.025,5.347,7.375,2.144,ash,3],
    [636.353,302.523,633.753,289.174,5.776,7.218,2.274,stone,4],
    [632.166,267.44,635.693,286.283,5.518,7.92,2.317,brick,6],
    [639.644,299.115,641.582,307.294,8.426,7.22,2.42,warm,3],
    [641.582,307.294,646.851,329.624,6.136,7.589,2.46,stone,7],
    [639.985,269.726,643.471,286.034,5.753,6.988,2.313,warm,5],
    [641.58,286.034,643.556,299.989,5.27,5.683,2.294,stone,4],
    [659.152,265.936,661.33,277.137,7.287,7.79,2.788,stone,4],
    [662.868,277.16,664.036,287.55,5.642,7.231,2.315,ash,3],
    [667.196,281.38,670.277,286.37,5.766,5.094,1.927,brick,2],
    // Logic Lane, before the raised crossing and the Durham Buildings.
    [796.65,263.217,794.908,282.584,6.679,8.462,2.618,stone,6],
    [794.908,282.584,792.464,300.159,8.11,8.331,2.902,ash,6],
    [792.996,302.199,792.313,315.756,5.627,7.221,2.516,warm,4],
    [786.72,315.494,786.641,324.728,11.326,6.756,2.291,brick,3],
    [803.357,300.277,802.153,327.848,12.247,8.114,2.981,stone,8],
    [807.196,275.022,805.312,293.67,5.557,6.134,2.104,warm,6],
    [814.998,264.661,811.076,293.976,5.578,8.249,2.879,stone,8],
    [821.699,278.793,817.924,296.202,7.012,6.092,2.78,brick,5],
    // Former King Street beside the Schools, returning onto Merton.
    [911.174,289.742,906.689,304.851,9.613,9.562,2.863,stone,5],
    [906.689,304.851,904.758,311.695,10.77,8.324,2.591,stucco,2],
    [904.758,311.695,902.261,320.989,10.675,8.336,2.693,brick,3],
    [902.261,320.989,899.297,330.51,11.834,8.874,2.734,warm,3],
    [899.297,330.51,896.578,340.873,11.256,8.368,2.592,stone,3],
    [896.578,340.873,893.194,350.791,11.567,8.874,2.68,warm,3],
    [916.837,301.647,933.985,306.669,8.397,6.748,2.454,brick,5],
    [945.381,289.832,939.886,304.969,3.985,5.132,2.19,stone,4],
    [953.376,293.749,946.013,311.511,3.418,6.834,2.341,brick,4],
    [972.986,302.271,967.581,312.39,5.791,5.746,2.315,stone,3]
  ])row(...p)
  for(const edge of [
    [565.741,348.26,588.955,355.785],[588.955,355.785,589.114,350.46],
    [599.97,306.869,600.234,317.461],[635.65,284.726,639.71,299.493],
    [642.16,285.563,636.117,286.356],[641.774,298.391,638.794,298.526],
    [671.019,283.52,677.341,284.848],[652.975,275.541,659.906,274.19],
    [790.132,259.692,797.352,262.794],[790.132,259.692,787.184,293.913],
    [787.184,293.913,786.754,315.623],[787.184,293.913,793.349,294.44],
    [786.749,325.012,787.302,334.639],[787.302,334.639,789.221,334.573],
    [780.879,327.103,782.133,340.338],[782.133,340.338,782.291,365.174],
    [884.368,351.894,887.513,334.581],[892.976,350.554,902.772,353.623],
    [902.772,353.623,899.974,362.1],[953.326,343.315,978.026,350.371],
    [971.137,317.941,998.462,330.243],[984.757,327.715,975.763,344.467],
    [916.971,306.219,932.01,309.954],[914.991,313.385,929.664,317.231],
    [913.772,323.494,928.643,327.297],[910.267,331.197,978.026,350.371],
    [936.759,303.287,929.041,336.043],[945.233,304.774,938.838,319.248],
    [951.832,313.51,939.875,339.066],[964.931,302.621,949.664,342.422],
    [970.423,308.537,955.857,344.382],[976.714,311.022,961.814,345.756]
  ])wall(...edge,2.25)
  for(const [a,b,h] of [[615,289,7],[625,298,6],[651,295,9],[659,310,8],[669,302,10],[671,317,7],
    [709,313,7],[799,290,6],[918,324,6],[926,317,7],[936,311,5],[944,327,8],[970,337,8],[986,330,7],[998,313,9]])
    tree(g,...world(a,b),h)
}

// Codd's 1873 Oriel improvements. The 67-foot depth of Way's is given
// in Jackson's Oxford Journal as transcribed by Oxford History. The angled
// threshold, tripartite lights and return can be seen in the shop engraving.
function kingEdward(){
  const r=house(505.69,288.959,511.307,287.795,13.515,10.512,2.764,2,2,stucco,'classical')
  shop(r,r.w,'R. S. ROWELL',green,'clocks')
  const umbrellas=house(511.307,287.795,517.91,286.343,17.211,9.997,2.854,2,2,warm,'dormers')
  shop(umbrellas,umbrellas.w,'E. BUCKINGHAM',blue,'umbrellas',1)
  const evens=house(517.91,286.343,523.03,285.373,19.113,10.278,3.331,2,2,chalk,'pitched')
  shop(evens,evens.w,'G. S. EVENS',claret)
  const buff='#ac916b',edge='#ceb78e'
  const ways=run(529.626,284.02,523.03,285.373)
  shell(ways,20.422,13.649,1.862,buff)
  const ironmonger=run(534.327,283.084,529.626,284.02)
  shell(ironmonger,20.369,13.649,1.862,buff)
  const corner=run(536.68,285.03,534.327,283.084)
  corner.box(0,6.284,-.598,corner.w,14.811,1.297,buff)
  corner.block(0,-.598,corner.w,1.297)
  const street=run(539.911,302.862,536.68,285.03)
  street.box(0,6.348,-1.645,street.w,14.683,3.394,buff)
  street.block(0,-1.645,street.w,3.394)
  for(const f of [ways,ironmonger,corner,street]){
    for(const y of [3.767,7.236,10.533,13.311])f.box(0,y,.094,f.w+.124,.178,.443,edge)
    f.box(0,13.883,-.049,f.w+.089,.616,.431,buff)
    f.box(0,14.204,.053,f.w+.184,.143,.481,trim)
    for(let i=0;i<f.w/.286;i++)f.box(-f.w/2+i*.286,13.165,.152,.112,.209,.229,stone)
    const broad=f===ways||f===ironmonger
    if(broad){
      opening(f,0,5.476,3.029,2.057,3,1)
      pediment(f,0,6.704,2.421,.48)
    }
    const count=f===street?6:broad?2:1
    for(let i=0;i<count;i++){
      const x=f.w*((i+.5)/count-.5)
      sash(f,x,11.821,1.121,1.634,2)
      if(f!==ironmonger){
        sash(f,x,8.871,1.181,1.917,2)
        f.box(x,9.987,.131,1.596,.15,.376,edge)
      }
      if(!broad){
        sash(f,x,5.469,1.162,2.063,2)
        pediment(f,x,6.684,1.637,.407)
      }
    }
  }
  opening(ironmonger,0,8.911,3.015,2.017,3,1)
  stack(ironmonger,1.893,15.04,-8.534,4,buff)
  stack(ways,2.563,15.57,-10.744,4,buff)
  shop(ways,ways.w,'WAY  &  SONS',green,'jars')
  shop(ironmonger,ironmonger.w,'GOUNDREY',blue,'ironware',-1)
  door(corner,0,1.799,2.995)
  corner.sign('GOUNDREY',0,3.367,.427,corner.w,.632,blue,gilt)
  for(const k of sides){
    corner.box(k*1.292,1.453,.135,.453,3.913,.589,ash)
    corner.box(k*1.292,3.041,.233,.609,.223,.718,trim)
    shop(face(street,k*street.w/4,0),street.w/2,k>0?'IRONMONGER':'GOUNDREY',blue,'ironware',k)
  }
}
