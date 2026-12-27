import {cottage} from './observatoryStreetHouses.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,sash,sides,pi} from '../../architecture/range.js'

// Purcell, Institute of Digital Health Heritage Statement (Feb 2024),
// p 8: OS 1:500, 1873–76. Compare the Jericho 25-inch sheet and Walton
// Manor Residents' Association, "Adelaide and Observatory Streets"
// (1876/1900 comparison, lease conditions, Kelly's 1924, later losses).
// The older map supplies the original line behind the brewery and
// the low beerhouse before its rebuild. Do not import the vicarage
// (1905), Belsyre Court, the 1930s replacements or Walton Manor Court.
//
// Earth, plan and opposite obliques 144°/324° centred -205,-721 and
// -143,-782; EA 1 m DSM less DTM across E450750–450880. Ridges mostly
// 7–8 m, roughly 10 m at the taller pairs. Colour of the early stucco,
// roof repairs, rear additions, gardens and lost elevations inferred.
const slate='#52545a',tile='#8c5040',red='#9e5d47',stock='#b7946b'
const stone='#d4c09a',cream='#e5d9bd',iron='#373937',glass='#354449'
const wood=['#3f493a','#373d40','#47342c','#5d3934','#34433f']
const plaster=['#d9c9ae','#ceb99a','#c3b69f','#ddcfb7','#d9bf98','#c9bba4']

// Projected offsets along the two parallel streets and the shallower
// axis of St John's Road. Local +z faces out from each frontage.
function survey(s,a,b,degrees){
  const t=degrees*pi/180,c=Math.cos(t),r=Math.sin(t)
  const point=(u,v)=>[a+u*c+v*r,b-u*r+v*c]
  return (u,v,U,V)=>{
    const [x,z]=point((u+U)/2,(v+V)/2),yaw=t+Math.atan2(v-V,U-u)
    const f=placed(s.level(x,z),x,z,yaw,0)
    f.w=Math.hypot(U-u,V-v)
    f.ground=placed(s,x,z,yaw,0)
    return f
  }
}

function shell(f,w,d,h,r,col,roof){
  f.block(0,-d/2,w,d)
  if(plaster.includes(col))f.box(0,h/2-.46,-d/2,w,h+.92,d,col)
  else masonry(f,0,h/2-.46,-d/2,w,h+.92,d,col,0,'brick')
  pitch(f,0,h,-d/2,w,d,r,roof,col)
  f.box(0,h-.093,.046,w,.156,.178,iron)
}

function entry(f,x,i){
  const g=face(f,x,0)
  g.box(0,.057,.39,1.31,.23,.79,stone)
  g.box(0,.192,.213,1.21,.173,.47,stone)
  g.box(0,1.39,.05,1.117,2.34,.15,cream)
  g.box(0,1.284,.136,.939,2.021,.076,wood[i%5])
  for(const k of sides)for(const y of [.73,1.71]){
    g.box(k*.216,y,.172,.344,.816,.034,'#2c2a24')
    g.box(k*.216,y,.191,.292,.75,.032,wood[i%5])
  }
  g.ball(.31,1.16,.223,.042,.042,.042,'#b6975e')
  g.box(0,2.405,.137,.932,.199,.079,glass)
  g.box(0,2.62,.083,1.36,.16,.246,stone)
}

// Victoria bar glazing inferred.
function beerhouse(f,side,name){
  const green='#264637',gilt='#ead4a2'
  f.box(0,1.39,.041,f.w,3.19,.16,green)
  const span=f.w-1.62
  f.box(-side*.66,1.51,.14,span,1.81,.063,glass)
  for(let j=0;j<=4;j++)f.box(-side*.66+span*(j/4-.5),1.51,.2,.072,1.86,.09,green)
  for(let y of [.58,1.77,2.43])f.box(-side*.66,y,.207,span,.092,.16,green)
  entry(face(f,0,.14),side*(f.w/2-.79),2)
  f.box(0,2.877,.188,f.w,.46,.24,green)
  for(let y of [2.64,3.12])f.box(0,y,.208,f.w,.074,.39,stone)
  f.sign(name,0,2.88,.316,f.w-.13,.406,green,gilt)
}

function fence(f,w,h=1.57,trace=false){
  f.box(0,h/2-.43,0,w,h+.86,.166,'#956750')
  f.box(0,h,.003,w,.091,.207,'#764739')
  f.block(0,0,w,.166,trace)
}

function plot(s,f,i,d,end,hand,gate=false,enclose=false){
  const w=f.w,len=end-d,k=-hand
  if(len<.2)return
  const z=-(end+d)/2
  fence(face(f.ground,w/2,z,pi/2),len)
  if(enclose)fence(face(f.ground,-w/2,z,pi/2),len)
  if(gate){
    const gap=1.043,x=-k*(w/2-.984)
    for(const [l,r] of [[-w/2,x-gap/2],[x+gap/2,w/2]])fence(face(f.ground,(l+r)/2,-end),r-l,1.57,true)
    // The yard gate stands open against its pier, behind the line of
    // the Adelaide footway. Keep the full width of the step clear.
    const leaf=face(f.ground,x-k*gap/2,-end+.466,pi/2)
    leaf.box(0,.689,0,.935,1.245,.058,wood[2])
    for(const y of [.247,1.12])leaf.box(0,y,.038,.896,.094,.043,wood[4])
    leaf.beam(-.392,.246,.038,.392,1.12,.038,.08,wood[4])
    f.ground.box(x,-.031,-end+.222,1.04,.184,.52,stone)
  }else fence(face(f.ground,0,-end),w)
  f.ground.box(0,-.072,z,w-.14,.18,len,len>10?['#838054','#88834e','#777752'][i%3]:'#998873')
  f.ground.box(-k*(w/2-1.033),-.038,z,.895,.169,len,'#aa9878')
  if(len>12){
    const span=len-7
    f.ground.box(k*(w/2-.907),-.021,z-.8,1.46,.158,span,'#735239')
    for(let j=0;j<span;j+=2.42)
      f.ball(k*(w/2-.94),.299,-d-5-j,.648,.482,.87,j%3?'#6c754c':'#596939')
    if(i%4===1)tree(s,...f.point(-k*.34,-end+4.5),4.8+i%3)
    if(i%5===2){
      const shed=face(f,k*.61,-end+2.14)
      shell(shed,1.88,2.05,1.95,.473,'#895b42',tile)
      shed.box(0,.87,.07,.78,1.75,.1,wood[2])
    }
  }
}

// NSP Heritage Consulting, 179 Kingston Road, pp 6–8, figs 4–7:
// inclosure, Hoggar, 1874 OS and the 1906 postcard looking north.
// The render, shopfront and metalware use the latter view. The shop
// name in 1897 has not been established. WMRA, "Kingston Road", for
// Walton Terrace. Across the road, the Victoria (Walton St 89–90):
// Oxford History, Walton Street in 1861, and WMRA, "Walton Street"
// (1839 transfer). Skittle alley from the earlier OS, finishes inferred.
function kingston(s){
  const edge=survey(s,0,0,0)
  const shop=edge(-390.41,-768.56,-383.86,-770.13)
  shell(shop,shop.w,7.47,6.07,2.16,plaster[2],slate)
  const west=face(shop,-shop.w/2,-3.69,-pi/2)
  for(const [f,w,label] of [[shop,shop.w,'IRONMONGER'],[west,7.41,'IRONMONGER']]){
    f.box(0,1.38,.034,w,3.37,.176,wood[3])
    f.box(0,1.623,.121,w-.46,1.953,.099,glass)
    for(const j of [-2,-1,0,1,2])f.box(w*j*.173,1.6,.208,.091,2.06,.099,wood[3])
    f.box(0,2.16,.22,w-.39,.092,.116,wood[3])
    f.sign(label,0,2.87,.156,w-.46,.46,wood[3],cream)
    for(const y of [.58,3.18,5.92])f.box(0,y,.087,w+.16,.174,.383,stone)
    for(const x of [-.278,0,.278])sash(f,w*x,4.57,1.03,1.67)
    for(let j=0;j<5;j++){
      const x=w*.075*(j-1)
      f.cyl(x,.263,.436,.23,.173,.54,'#777675',9)
      f.cyl(x,.538,.436,.191,.191,.036,iron,9)
    }
  }
  entry(face(west,0,.219),-2.51,2)
  const back=edge(-393.12,-775.5,-387.06,-777.16)
  shell(back,back.w,5.25,4.78,1.45,red,slate)
  const utility=edge(-396.4,-796.2,-392.73,-781.1)
  shell(utility,utility.w,2.52,2.81,1.02,red,slate)
  fence(edge(-400.51,-797.31,-394.39,-782.77),15.83)
  const terrace=survey(s,-404.95,-805.29,-67.4)
  for(let i=0;i<4;i++){
    const f=terrace(i*4.28,0,(i+1)*4.28,0)
    const hand=cottage(f,{street:'kingston',no:175+i,d:8.53,h:6.24,style:'diamond',exposed:i===0})
    plot(s,f,i,8.53,22.21,hand,false,i===0)
  }
  // Inn and the narrow range parallel to the road, behind its yard.
  const inn=edge(-382,-762.04,-378.86,-754.01)
  shell(inn,inn.w,9.12,6.43,2.23,red,slate)
  beerhouse(inn,1,'THE VICTORIA')
  for(const x of [-2.9,0,2.9]){
    sash(inn,x,4.71,1.037,1.651)
    const g=face(inn,x,.05)
    g.gable(0,6.36,0,.176,1.38,2.66,red,pi/2)
    pitch(face(g,0,-1.58,pi/2),0,6.38,0,3.26,2.68,1.42,slate,red)
    for(const k of sides)g.beam(k*1.39,6.37,.177,0,7.85,.177,.132,cream)
  }
  const side=face(inn,-inn.w/2,-4.51,-pi/2)
  for(const x of [-2.9,0,2.9])for(const y of [1.86,4.65])sash(side,x,y,1.16,1.55)
  const wing=edge(-365.03,-766.68,-373.78,-764.59)
  shell(wing,wing.w,7.06,5.72,1.78,red,slate)
  for(const x of [-2.55,0,2.55])for(const y of [1.65,4.34])sash(wing,x,y,1.02,1.51)
  const alley=edge(-331.91,-774.38,-365.03,-766.68)
  shell(alley,alley.w,3.92,2.61,1.16,red,tile)
  const yard=edge(-376.39,-753.84,-331.75,-764.36)
  fence(yard,yard.w,1.81)
  for(const [a,b,h] of [[-369,-759,5],[-347,-763,7],[-338,-768,6]])tree(s,a,b,h)
}

export function observatoryStreet(s){
  const lane=survey(s,-250,-670,35.75)
  const john=survey(s,-275,-785,11)
  // Ordered party-wall offsets, then the front and back boundaries.
  // South-facing houses run west to east, north-facing ones reverse.
  const lastPlot=new Map()
  function row(line,cuts,v,back,d,h,style,first,returns=[]){
    for(let j=0;j<cuts.length-1;j++){
      const no=first+j,f=line(cuts[j],v,cuts[j+1],v)
      const side=cuts[j]<cuts[j+1]?'north':'south'
      const street=(line===john?'st-johns':v< -30?'adelaide':'observatory')+'-'+side
      const exposed=lastPlot.get(street)!==cuts[j]
      const hand=cottage(f,{street,no,style,d,h,wing:returns[j],exposed})
      let end=typeof back==='function'?back(j):back
      // The two pairs on the south edge of Adelaide take a bite from
      // the back gardens. Stop those garden walls at the cottage plots.
      if(street==='observatory-north'&&[[-2.14,6.21],[38.79,47.14]].some(([a,b])=>cuts[j]<b&&cuts[j+1]>a))
        end=-29.86
      const gate=street==='observatory-north'&&end===-36.73
      plot(s,f,no,d,Math.abs(v-end),hand,gate,exposed)
      lastPlot.set(street,cuts[j+1])
    }
  }
  // South: long narrow gardens stop dead against the Observatory wall.
  // Split the early terrace at the change in line and the service entries.
  row(lane,[164.5,159.12,154.4,149.41,145,140.3,135.24,130.54,125.8,121.27,116.45,111.74,106.97,102.37,97.17,92.2,87.56,82.73,77.64],
    6.13,43.6,7.88,5.43,'south',1,[0,0,0,2.6,3.72,2.83,3,3,3.4,2.87,2.9,0,2.92,3,3,0,3.2,3.15])
  row(lane,[77.64,73.5,68.56,63.61,59,54.3,49.91,45.3,40.77,36.07,31.41,26.85,22.12,17.48,12.31,7.27,2.33,-2.55,-7.3],
    6.13,43.6,7.04,5.46,'south',19,[10.3,2.6,2.7,3,3.13,2.8,1.92,2.61,2.58,0,0,0,2.45,2.52,4,3.12,3.2,4.2])
  row(lane,[-7.3,-11.78,-15.82],7.72,35.2,7.37,5.7,'wash',37,[0,5])
  // North: displaced pair above the Walton timber yard, the beerhouse,
  // two taller houses (57/58) and the projecting fronts of Observatory Terrace.
  row(lane,[-14.87,-10.2,-5.71],-8.84,-36.73,6.67,5.41,'wash',41)
  row(lane,[-4.83,.2,5.1],-5.17,-36.73,9.67,5.78,'wash',43,[5.52,0])
  row(lane,[5.1,9.93,14.13,18.78],-4.03,-36.73,6.75,5.75,'diamond',45,[3.1,3.68,0])
  row(lane,[18.78,23.65],-4.03,-36.73,7.96,5.75,'inn',49,[5.1])
  row(lane,[23.65,29.18,34.14,39.22,44.73],-4.03,-36.73,7.13,5.76,'diamond',50,[2,2,3.5,4.21])
  row(lane,[44.73,49.61,54.46],-4.03,-36.73,6.89,5.67,'wash',54,[0,2.78])
  row(lane,[54.46,59.53],-4.03,-36.73,6.89,5.72,'diamond',56)
  row(lane,[59.53,64.8,69.83],-4.03,-36.73,7.12,8.51,'diamond',57,[0,3.8])
  row(lane,[69.83,74.88,79.46,84.4,89.21,93.68,99.61,104.86],-4.03,-36.73,6.92,5.84,'diamond',59,[2.1,0,3.72,2.4,2.95,2.55,0])
  row(lane,[104.86,110,115.1,120.21,125.18,130.25],-5.37,-36.73,9.41,5.88,'bay',66,[2.82,0,3.77,0,3.4])
  row(lane,[136.96,141.97],-4.86,-33.84,7,5.61,'wash',71)
  row(lane,[146.62,151.84,156.31,161.04,165.88,170.2,174.73,178.91,183.1],-4.86,
    j=>-24.7-j*.42,8.65,5.79,'wash',72,[7.8,0,0,3.28,4.26,2.76,0,2.81])

  // Adelaide north. Three pairs of villas behind little front gardens,
  // then narrower plots and the gaps between the original leases.
  for(const [u,no] of [[-15.4,2],[2.32,4],[12.66,6]]){
    row(lane,[u,u+4.15,u+8.31],-48.45,-72.75,7.81,5.94,'stock',no,[3.4,3.46])
    const g=lane(u,-48.45,u+8.31,-48.45)
    g.ground.box(0,-.057,2.71,8.24,.182,5.42,'#858856')
    fence(face(g,0,5.44),5.27,.67)
    for(const k of sides){
      g.ground.box(k*3.12,-.04,2.71,1.021,.207,5.42,'#b69f81')
      fence(face(g,k*4.14,2.71,pi/2),5.42,.92)
      g.box(k*2.59,.57,5.44,.38,1.3,.38,stock)
      g.box(k*2.59,1.27,5.44,.47,.138,.47,cream)
      g.ball(k*1.55,.574,4.19,.92,.79,.89,'#56653d')
    }
  }
  row(lane,[25.43,30.11,35.13,39.96],-47.14,-72.65,7.9,5.94,'diamond',8,[4.3,0,4.3])
  row(lane,[39.96,45.11,49.63,54.9,59.3,64.04,69.82,74.78],-42.84,-76.16,7.86,5.65,'diamond',11,[2.6,3.45,2.65,2.96,0,4.1,3.54])
  row(lane,[78.9,84.86,90.35,94.74,99.98],-42.88,j=>-77.6+j*2.62,7.98,5.58,'diamond',18,[2.71,3.3,2.61,3.92])
  row(lane,[108.44,113.52,118.77,123.96,128.28,132.7],-42.88,-55,7.78,5.68,'diamond',23,[3.16,2.82,3.54,1.79,0])
  // Tiny returns opposite. Leave the remainder to the gardens.
  for(const [u,no] of [[6.21,34],[47.14,32]])row(lane,[u,u-4.18,u-8.35],-36.68,-30,5.14,4.88,'diamond',no)
  for(const [u,v,U,V,d,h] of [[-15,19.5,-15,31.1,6.5,3.91],[85,30,85,34,3.57,2.52],
    [-20,-55,-23,-66,4.89,4.39],[-25,-56,-27,-65,3.81,4.11],[148,-24,148,-34,3,4.42]]){
    const f=lane(u,v,U,V)
    shell(f,f.w,d,h,1.19,red,slate)
    f.box(0,1.28,.083,2.66,2.82,.2,wood[3])
  }

  // St John's Road (later St Bernard's). Early return ranges and the
  // later setbacks on severed plots. Exact dates near 1897 uncertain.
  row(john,[-39.3,-45.1,-51.3,-57.9],12.95,22.63,7.64,5.84,'diamond',1)
  row(john,[-17.13,-22.42,-28.6,-32.55],12.27,21.41,8.64,6.42,'stock',5)
  row(john,[-.57,-6.27,-12.65],10.61,19.21,7.57,6.81,'diamond',9)
  row(john,[29.41,23.91,19.27,14.42,8.92,3.16],2.34,21.52,9.24,8.07,'bay',11,[4.1,4.2,3.76,4.3,0])
  row(john,[88.32,82.43,77.11,71.57,65.67,60.34,55],.4,j=>18+j*2.06,9.03,6.48,'bay',16,[4.16,0,4.51,4.28,0,0])
  row(john,[116.52,110.44,104.77],.38,11.8,8.55,8.95,'bay',22)
  row(john,[150.31,145.62,140.43,135.94,131.13,126.06,121.06],-1.23,11.07,7.36,6.42,'gable',24)
  kingston(s)

  // North side already substantially built by 1832 (NSP, fig. 4).
  // Plot divisions follow the 25-inch OS, with a wider gap by the
  // passage to Plantation Road and old terraces on today's flat sites.
  row(john,[-109.73,-104.12,-99.86,-95.94,-92.02,-88.33,-84.19,-80.4,-76.14,-72.42,-68.61,-64.6,-61.02,-56.96,-52.7],
    -7.61,-35.21,7.28,5.45,'diamond',1,[0,0,2,2.71,2,2.48,2.67,3.3,2.32,2.58,0,0,2.4,2.8])
  row(john,[-52.7,-48.09,-43.37,-38.82,-34.31,-29.39],-8.22,-42.43,7.38,5.61,'stock',15,[2.4,2.1,2.44,2.7,9])
  row(john,[-26.57,-21.49,-16.53,-11.67,-6.61,-1.62,3.23,7.74],-9.54,-38.73,7.89,5.51,'diamond',20,[3.5,3,0,2.1,1.94,0,2.22])
  // 2.99 m between the two end gables. Keep the right of way clear
  // from the St John's kerb past the tall yard walls towards Plantation.
  const path=john(7.74,-9.54,10.73,-9.54)
  path.ground.box(0,-.057,-12.906,2.782,.176,25.812,'#ab9b83')
  row(john,[10.73,14.8,18.48,22.56,26.1,30.28,34.1,37.93,41.92,45.54,49.62,53.72,57.5,62.7],
    -9.9,-35.2,7.24,5.66,'wash',27,[1.69,5.1,0,0,3.68,0,0,2.17,4.11,0,0,1.87,3.4])
  row(john,[73.67,77.81],-10.36,-42.78,17.84,5.8,'stock',40)
  row(john,[81.42,86.35,91.68,96.61,101.44,106.62,111.23],-11.56,-46.7,8.01,5.62,'stock',41,[2.3,3.54,2.83,2.24,3.9,2.93])
  row(john,[117.78,122.57,127.83,132.87,137.73,142.39,146.35],-16.68,-49.26,7.85,7.29,'gable',47,[2.72,4.4,0,3.1,0,0])
  row(john,[150.14,155.9,162.82,167.07],-17.91,-40,9.52,6.16,'bay',53,[6.58,4.61,0])
}
