import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {yardWall,gardenShed} from './kingstonYards.js'
import {kingstonRange} from './kingstonTerraces.js'
import {face,run,shell,opening,arch,stack,sash,surface,wall,door,trim,oak,iron,pane,slate,pi,sides} from '../../architecture/range.js'
import {standard,tree} from '../../landscape/trees.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'
import {brassicas} from '../../landscape/v2/brassicas.js'
import {bed,gravel,parcel,path} from '../../landscape/cover.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {world} from '../../survey/southRoads.js'

const buff='#c09a6c',red='#aa5941',clay='#94503b',cream='#e4d8bd',stock='#b08860'

// Kitchen plots inferred within the measured backs. A pair of short
// drills can be worked from the gravel or from the gap between beds.
// Keep one in some gardens freshly turned or already lifted.
function kitchenGreens(greens,f,x,z,w,length,seed){
  const depth=(length-.41)*.5,n=Math.floor(depth/.66)
  if(!n)return
  for(let i=0;i<2;i++){
    const centre=z-depth*.5-i*(depth+.41)
    bed(f,x,centre,w,depth,{colour:i?'#765e45':'#6a573e',height:0,priority:6})
    if((seed+i)%4===0)continue
    for(const side of sides)for(let j=0;j<n;j++){
      const key=seed+i*23+j*7+side*3
      if(key%17===0)continue
      const a=x+side*w*.19+.036*Math.cos(key)
      const b=centre+depth*((j+.5)/n-.5)+.036*Math.sin(key)
      greens.shoot(...f.point(a,b),.269+.044*Math.cos(2*key))
    }
  }
}

// EA 1m DSM less DTM E450390–450960, N207240–207740 and Earth
// obliques over -433,-936. Southmoor ridges mostly 10–12 m, Kingston
// 8–10 m, Plantation 7–9 m. Party walls, lean-tos and fences estimated.
function terrace(g,greens,street,a,b,A,B,n,d,h,style,c,setback,yard){
  const {id,f,w,plots}=kingstonRange(street,a,b,A,B,n,d,h,style,c,setback,yard)
  for(const {x,k,i} of plots){
    const p=face(f,x,0),withShed=yard>9&&i%3===0
    if(yard>1){
      yardWall(p,-w/2,-d-yard/2,yard,pi/2)
      if(yard>8){
        // A yard against the scullery, with a narrow gravel walk
        // continuing to the kitchen garden. Earth shows the deep belt
        // of vegetation inaccessible from the Kingston Road frontage.
        const seed=Math.round(Math.abs(a+b+i))
        const walk=-k*w*.239,last=yard-(withShed?4.86:1.32)
        path([p.survey(walk,-d-1.23),p.survey(walk,-d-last+.82),
          p.survey(withShed?-k*w*.65*.164:walk,-d-last)],.67)
        // The kitchen plots stop short of the shed. Leave a turning
        // space at its door and keep low orchard boughs off the roof.
        const plant=yard>12?seed%3!==1:seed%3===1
        const station=last-(withShed?2.92:1.63)
        const hasTree=plant&&station>4.9
        const beds=(hasTree?station-.61:last-.76)-3
        if(yard>12)kitchenGreens(greens,f,x+k*w*.19,-d-3,w*.426,beds,seed)
        if(hasTree){
          const species=seed%3===0?'birch':seed%3===1?'orchard':'maple'
          const height=species==='orchard'?3.95:Math.min(withShed?7.12:9.54,5.81+seed%6)
          standard(g,...world(...p.survey(k*w*.19,-d-station)),height,species,{spread:.71})
        }
        if(yard>20&&seed%2===1)
          standard(g,...world(...p.survey(-k*w*.386,-d-yard*.45)),4.28+seed%3,'orchard',{spread:.63})
      }
    }
    if(yard>9){
      const back=-d-yard+.74
      gardenHedge([p.survey(.24-w/2,back),p.survey(w/2-.24,back)],i%2?1.51:1.32,.83)
      if(withShed)gardenShed(p,id+'/house-'+(i+1)+'/shed',-d-yard+4.86,w*.65,k)
    }
    if(setback>8){
      bed(f,x-k*w*.12,setback/2,w*.52,setback-2.12,{colour:'#808756',height:.066,priority:21})
      standard(g,...world(...p.survey(-k*w*.24,setback*.55)),7.55+i%4,'lime',{spread:.77})
    }else if(style!=='flank-pair'&&style!=='rolfe'&&i%4===0&&setback>3)
      standard(g,...world(...p.survey(-k*w*.23,setback-1.23)),3.83,'birch',{spread:.73})
  }
  if(yard>1){
    yardWall(f,f.w/2,-d-yard/2,yard,pi/2)
    yardWall(f,0,-d-yard,f.w)
  }
}

// Southmoor, laid out 1881–82 (Saint, Three Oxford Architects, 1970,
// gazetteer). Rows taken separately either side of the survey sheet join.
// Western runs follow the back of the towpath, not the road centre.
const southmoor=[
  [-542.6,-845.8,-543.7,-856.5,2,8.5,6.91,'gable',red,3.1,18],
  [-544,-858.1,-545.1,-870.1,2,8.6,6.96,'gable',buff,3,18],
  [-546,-871.2,-547,-894,4,8.93,7.16,'bay',red,3,18],
  [-547.5,-895.3,-548,-910.3,3,8.76,6.89,'gable',red,3,17],
  [-548,-911.2,-548.5,-934.7,4,9.35,7.21,'gable',buff,3,17],
  [-548,-936.4,-547.8,-946.7,2,9.4,7.15,'bay',red,3,17],
  [-547.7,-949.4,-547.6,-960,2,8.94,7.08,'gable',red,3,17],
  [-547.2,-961.7,-546.4,-984.6,4,9.87,7.17,'bay',red,3,16],
  [-545.5,-986.1,-544.5,-998,2,9.14,6.98,'flank-pair',red,3,16],
  [-543.9,-1001.6,-542.6,-1023.3,4,8.6,6.97,'gable',red,3,15],
  [-542.1,-1025.6,-541,-1035.8,2,8.62,7.13,'bay',buff,3,15],
  [-540.5,-1038.6,-540,-1049,2,8.54,7.04,'bay',red,3,16],
  [-539.8,-1051,-537.2,-1084.9,6,8.71,6.88,'gable',red,3,14],
  [-536.6,-1086,-535.3,-1099.1,2,8.64,7.14,'bay',buff,3,13],
  [-534.6,-1102,-531.5,-1124.3,4,8.49,6.9,'gable',red,3,11],
  [-530.1,-1127.3,-527.9,-1138.1,2,8.7,7.04,'bay',red,3,11],
  [-526.9,-1141,-523.2,-1160.5,4,8.31,6.74,'gable',buff,3,10],
  [-521.6,-1163,-519.7,-1173.4,2,9.04,7.2,'bay',red,3,13],
  [-518.5,-1175.8,-516.6,-1185.3,2,9.87,7.08,'villa',buff,3,14],
  [-502.7,-1169.7,-506,-1151.9,4,8.68,7.17,'gable',red,2.3,10],
  [-506,-1151.9,-508.7,-1142.3,2,8.7,7.05,'bay',red,2.6,10],
  [-510,-1139.5,-514,-1120.1,4,8.8,7.13,'gable',buff,2.81,14],
  [-514.8,-1116,-518,-1094.9,4,8.65,6.97,'bay',red,3,16],
  [-518.4,-1092,-520,-1085.7,1,10.74,7.09,'villa',red,3,15],
  [-520,-1085,-521.4,-1063,4,8.37,7.23,'gable',buff,3,17],
  [-521.6,-1061.3,-523.8,-1030.5,6,8.61,7.13,'bay',red,3,19],
  [-524.3,-1029.4,-526.3,-1000.2,6,8.73,7.1,'gable',red,3,20],
  [-529,-982.1,-529.2,-955.2,5,9.13,7.02,'bay',red,3,25],
  [-529.4,-953.3,-529.2,-907.8,9,8.94,7.33,'gable',red,3,26],
  [-528.4,-905.5,-527,-873.8,6,8.5,7.26,'bay',red,3,25],
  [-526.4,-872.4,-524.4,-861.6,2,9.12,6.75,'bay',buff,3,10],
  [-524.4,-859.3,-523.8,-848.7,2,8.8,6.88,'gable',red,3,9],
  [-523.1,-846.3,-522.3,-830.2,3,8.56,6.92,'bay',red,3,6]
]
const waltonWell=[
  // Walton Well frontage.
  [-571.8,-814.9,-539.6,-812.3,6,8.18,6.62,'bay',stock,2.35,9],
  [-540,-797.9,-570.7,-800.8,6,8.54,6.34,'plain',red,2.19,12],
  [-474.2,-777.2,-532.3,-796.9,12,7.91,6.02,'bay',buff,2.27,11],
  [-494,-796.5,-471.7,-788.6,4,8.36,6.57,'bay',red,2.47,3],
  [-463.9,-788.2,-451.1,-783.6,2,8.97,6.41,'bay',stock,2.23,4],
  [-450,-783.5,-441.3,-780.2,2,8.46,6.37,'plain',red,2,1]
]
// OS North Ward at the fork. Four narrow plots on either side.
// North has four separate forecourts, south opens straight to the
// street. One undivided eastern block beyond the north passage.
// Its use as a single house and the blind flank are inferences.
const longworth=[
  [-496.86,-838.91,-479.88,-848.27,4,7.88,6.03,'plain',stock,3.02,12],
  [-477.64,-845.64,-469.11,-849.23,1,10.74,6.47,'double',red,0,9],
  [-478.15,-835.06,-495.85,-825.26,4,7.3,6.19,'plain',stock,0,6.9]
]
const kingstonRows=[
  // The ironmonger's, Walton Terrace and the first three shops at the
  // southern junction belong to Observatory Street and Jericho.
  [-416.9,-779.2,-426.6,-805.5,6,8.24,7.87,'bay',buff,2.97,6],
  [-432,-810.5,-441.2,-833.2,5,8.44,6.74,'bay',red,3.46,16],
  [-441.4,-833.4,-443.2,-842.6,2,8.71,6.13,'plain',stock,3.17,10],
  [-446.6,-861.9,-449.6,-876.9,3,9.41,6.78,'bay',clay,2,21],
  [-450.4,-880.9,-451.9,-893.6,2,8.32,6.18,'plain',buff,3.15,24],
  [-453.5,-898.4,-457.7,-938.7,8,8.39,6.25,'bay',red,3.49,25],
  [-458.2,-942.5,-459.3,-952.9,2,8.96,6.38,'bay',buff,3.3,23],
  [-459.7,-958.6,-460.6,-968.1,2,8.56,6.21,'bay',buff,3.3,23],
  [-460.8,-974.2,-461.2,-984.1,2,8.73,6.44,'bay',buff,3.31,21],
  [-462.2,-1001.2,-463.1,-1059.5,12,8.35,6.18,'plain',stock,3.3,20],
  [-463.1,-1062.2,-463.3,-1072.4,2,7.66,6.02,'bay',stock,3,18],
  [-463.3,-1075.3,-463.3,-1085,2,7.74,6.09,'bay',stock,3,18],
  [-463.3,-1086.7,-463.1,-1096.6,2,7.63,6.17,'bay',stock,3,18],
  [-463,-1100.4,-462.2,-1122.6,4,8.13,6.85,'gable',red,4,15],
  [-462.6,-1124.4,-462.1,-1147.2,4,8.07,6.76,'gable',buff,4,12],
  [-461.8,-1151.8,-461.7,-1162.7,2,8.35,7.94,'bay',red,4,10],
  [-439.7,-1161.5,-440.2,-1137.3,5,6.84,3.62,'rolfe',buff,3.68,14],
  [-440.2,-1134.8,-440.7,-1100.9,7,6.79,3.62,'rolfe',buff,3.68,17],
  [-441,-1100.7,-441.5,-1041.6,13,6.81,3.62,'rolfe',buff,3.68,21],
  [-442,-1027,-441.1,-1003.4,5,7.48,6.23,'gable',stock,3.3,20],
  [-441,-1002.2,-439.2,-974.1,5,7.86,6.48,'bay',red,3.33,23],
  [-437.9,-973.3,-437,-936.4,8,7.38,3.62,'rolfe',buff,3.9,22],
  [-437.2,-933.7,-436.2,-924.4,2,8.61,6.32,'bay',stock,3,21],
  [-435.7,-923.1,-430.7,-885.7,6,8.27,3.66,'rolfe',buff,4,12],
  [-422.4,-860.3,-418.6,-838.1,4,8.16,6.05,'plain',red,3,8],
  [-414.3,-835,-409,-814.7,4,8.91,5.91,'plain',stock,2,8]
]

// 3 pixels per metre, crop E450540 N207540. Keep the skew school
// enclosures and narrow courts between Plantation and St John's Road.
const at=(u,v)=>[-460+u/3,-1040+v/3]
function plots(g,greens){
  const row=(street,plots)=>{
    for(const [u,v,U,V,...spec] of plots)terrace(g,greens,'kingston/'+street,...at(u,v),...at(U,V),...spec)
  }
  // Leckford south. Separate detached pairs beyond Leckford Place.
  row('leckford',[
    [233,474,168,516,5,8.28,6.34,'bay',red,3,15],
    [283,434,233,468,4,8.39,6.36,'bay',buff,3,16],
    [335,395,286,432,4,8.47,6.51,'bay',red,3,16],
    [389,350,336,390,4,8.63,6.47,'bay',buff,3,16],
    [589,239,549,260,2,9.68,8.72,'villa',clay,5,23],
    [631,215,593,233,2,9.84,8.64,'villa',buff,5,24],
    [678,188,642,206,2,10.72,8.74,'villa',red,5,24],
    [724,161,691,175,2,10.17,8.59,'villa',buff,5,21],
  ])
  row('plantation',[
    // Plantation Road north. Early rows on both sides of the beerhouse.
    [229,642,276,627,3,10.13,5.88,'plain',stock,2,9],
    [276,627,352,594,5,9.34,5.94,'plain',red,2,10],
    [369,594,406,581,3,6.24,5.52,'plain',buff,0,11],
    [413,576,443,565,2,6.33,5.34,'plain',cream,0,10],
    [451,563,485,550,3,6.59,5.35,'plain',red,0,6],
    [543,518,615,498,5,10.37,5.86,'plain',red,0,21],
    [627,506,676,488,3,9.28,6.07,'plain',cream,1.43,26],
    [678,486,750,462,5,8.71,5.95,'plain',stock,2.23,19],
    [781,460,820,445,2,8.91,6.64,'bay',red,2,12],
    [849,420,933,388,5,9.4,6.17,'plain',cream,1.65,11],
    // South, facing the earlier houses. Short plots back onto St John's.
    [300,664,240,683,4,9.16,6.32,'plain',stock,1.85,3],
    [378,630,301,658,5,8.64,6.27,'plain',red,1.56,2],
    [432,606,383,624,3,7.36,5.74,'plain',buff,1.38,2],
    [516,574,440,603,5,6.14,5.83,'plain',red,1,1],
    [696,513,655,526,2,8.91,6.14,'plain',cream,2,12],
    [785,482,717,510,4,8.66,5.82,'plain',red,2,11],
    [891,433,857,444,2,8.54,5.91,'plain',cream,1.51,6],
    [955,410,903,427,3,8.81,6.26,'plain',stock,1.51,9],
  ])
  // North Ward and Jericho 25-inch, SP507073. The two west-facing
  // blocks step back where the lane widens. Two and four divisions
  // inferred from the returns. Leave the land behind St John's clear.
  row('plantation-passage',[
    [534,545,540,572,2,7.45,5.36,'plain',stock,1.42,3.9],
    [553,575,572,649,4,9.91,5.94,'plain',stock,1.57,6.1]
  ])
  // The low range is inside the western yard, opening off the
  // cross court. Its back is parallel to the row on Plantation.
  const store=streetRange({id:'kingston/plantation/court',from:[-296.25,-825.69],to:[-285.46,-828.33],
    depth:4.17,eaves:3.11,wall:material('brick',stock),roof:{rise:1.47,cover:slate},
    period:'1905',source:'North Ward 25-inch, west side of footway',inferred:'Use, door spacing and roof'})
  // SP507073. The cross court passes the end of the short range and
  // runs along the backs of St John's. Gravel, the darker loading tread
  // and the two pairs of flags before the thresholds are inferred.
  parcel([[-286.14,-842.56],[-278.08,-848.38],[-276.76,-847.84],
    [-270.84,-823.34],[-274.79,-824.50],[-295.49,-820.47],
    [-296.25,-825.69],[-285.46,-828.33],[-286.46,-832.38]],gravel)
  path([[-274.38,-827.78],[-284.1,-826],[-292.47,-824.48]],1.91,
    {colour:'#998369',height:0,priority:21})
  for(const k of sides){
    store.front.door({id:'yard-'+k,x:k*1.49,width:1.155,height:2.23,kind:'boarded',paint:oak})
    pavedApron(store.front,k*1.49-.68,.08,1.36,.77,2,1,.063,.028)
    store.front.opening({id:'light-'+k,x:k*3.84,y:1.69,width:1.28,height:1.19,kind:'casement',lights:2,rows:3})
  }
  row('woodstock',[
    // Woodstock Road, detached villas in long grounds west of the road.
    [1069,442,1046,379,2,11.43,8.48,'villa',buff,13.37,14],
    [1008,342,984,284,2,12.44,8.75,'villa',red,26.82,30],
    [979,274,968,240,1,12.32,9.08,'villa',buff,26.8,34],
    [959,228,948,201,1,10.86,8.86,'villa',red,27,32],
    [944,185,927,147,1,12.12,8.52,'villa',stock,26.07,32]
  ])
  // OS service buildings behind Plantation Road, also the narrow
  // returns either side of Leckford Place. Heights and use inferred.
  for(const [a,b,A,B,d,h] of [
    [-315,-898,-312,-891,3.27,3.17],[-312,-891,-308,-881,4.19,4.23],
    [-299,-884,-293,-870,4.1,4.58],
    [-250,-854,-241,-858,3.17,4.14],[-238,-840,-229,-843,4.3,2.89],
    [-184,-862,-187,-875,6.17,5.38],[-179,-881,-163,-887,4.82,4.65],
    [-181,-860,-150,-871,5.42,4.67],[-203,-889,-210,-906,4.51,4.39],
    [-224,-895,-216,-898,6.63,4.57],[-206,-911,-188,-918,5.18,3.32],
    [-181,-979,-196,-972,5.09,4.46],[-200,-959,-204,-966,4.15,3.61],
    [-259,-912,-244,-919,3.56,3.25],[-283,-902,-292,-898,3.74,3.03]
  ]){
    const f=run(a,b,A,B),n=Math.max(1,Math.round(f.w/5.3))
    shell(f,d,h,Math.min(d*.39,2.1),stock,slate)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      door(f,x,.937,2.07)
      if(h>4)sash(f,x,h-1.06,1.12,1.34,2)
    }
  }
  for(const [a,b,A,B] of [
    [-407,-980,-380,-942],[-398,-985,-372,-948],[-389,-990,-364,-954],
    [-378,-996,-351,-962],[-369,-1001,-343,-966],[-359,-1004,-337,-973],
    [-416,-974,-408,-980],[-408,-980,-375,-997],[-375,-997,-358,-1004],
    [-245,-954,-231,-922],[-232,-959,-219,-925],[-219,-964,-205,-932],
    [-211,-939,-192,-946],[-230,-923,-208,-932],[-281,-902,-274,-883]
  ])wall(a,b,A,B,1.23,stock)
  for(const [x,z] of [
    [-403,-974],[-395,-974],[-392,-968],[-379,-981],[-363,-984],[-371,-972],
    [-352,-992],[-357,-977],[-383,-957],[-391,-962],[-355,-988],[-406,-987],
    [-253,-918],[-240,-926],[-232,-940],[-220,-935],[-223,-949],[-211,-941],
    [-215,-926],[-233,-912],[-261,-905],[-272,-891],[-198,-936],[-181,-924],
    [-288,-910],[-338,-876],[-321,-881],[-353,-866],[-370,-859],[-391,-846]
  ])tree(g,...world(x,z),6.31+Math.abs(x)%5)
  // Vicarage grounds. Former drinking fountain marked Fn on the OS.
  const {front:house}=streetRange({id:'kingston/vicarage',from:at(911,88),to:at(855,110),
    depth:12.83,eaves:8.48,wall:material('brick',red),roof:{rise:3.45,cover:slate},
    period:'1905',source:'OS North Ward, vicarage beside fountain',inferred:'Window profiles'})
  for(const x of [-6.8,-3,1.01,6.1]){
    house.bay({id:'bay-'+x,x,width:2.17,frontWidth:2.17,projection:.89,base:-.31,top:5.79,
      tiers:[{y:1.79,height:1.56},{y:4.84,height:1.55}],lights:2,surround:buff})
    house.opening({id:'attic-'+x,x,y:7.07,width:1.39,height:1.58,kind:'sash',lights:2,rows:4})
  }
  house.door({id:'entry',x:3.59,width:1.23,height:2.19,fanlight:'square',fanHeight:.353,paint:oak})
  for(const k of sides)stack(house,k*6,11.98,-6.2,4)
  const fountain=run(...at(920,119),...at(925,117))
  fountain.cyl(0,.08,0,1.05,1.22,.24,trim,8)
  fountain.cyl(0,.731,0,.24,.47,1.18,iron,8)
  fountain.cyl(0,.99,0,.673,.264,.28,iron,12)
  fountain.cyl(0,1.65,0,.119,.139,1.12,iron)
  fountain.ball(0,2.22,0,.179,.218,.179,iron)
  fountain.obstacle(0,0,1.21,1.21)
  for(const [u,v,U,V] of [[765,195,842,171],[842,171,961,122],[961,122,937,61],
    [917,333,932,361],[969,380,1028,359],[1041,368,1076,453]])wall(...at(u,v),...at(U,V),1.4,red)
  for(const [u,v] of [[800,174],[814,79],[954,143],[969,191],[986,235],[1014,301],[993,370],[1079,407],[756,232],[671,291],[702,386]])tree(g,...world(...at(u,v)),8.31+v%4)
}

function school(g){
  // WMRA, History, school of St Philip and St James, 1870s. Three
  // mapped schoolroom footprints. Lancets and roof vents are inferred.
  const x=at(510,364)
  surface(g,...x,42.31,35.08,-.413,.033,'#b2a086')
  for(const [u,v,U,V,d,n] of [[443,349,494,325,9.49,4],[483,414,533,394,20.31,4],[549,346,572,334,25.63,2]]){
    const f=run(...at(u,v),...at(U,V)),h=5.18
    const rear=shell(f,d,h,3.627,red,slate)
    for(const s of [f,rear]){
      s.box(0,.61,.116,f.w,.287,.39,buff)
      for(let j=0;j<n;j++){
        const a=f.w*((j+.5)/n-.5)
        opening(s,a,2.78,1.84,2.96,3,2)
        arch(s,a,4.29,1.02,.421,.159,.198,buff)
      }
      for(let j=0;j<=n;j++)s.box(f.w*(j/n-.5),2.14,.16,.441,5.17,.451,clay)
    }
    for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      const count=Math.floor(d/4)
      for(let j=0;j<count;j++){
        const a=d*((j+.5)/count-.5)
        if(!j)door(end,a)
        else opening(end,a,2.87,1.81,2.91,3,2)
      }
      end.cyl(0,6.11,.087,.62,.62,.188,trim,16,0,pi/2)
      end.cyl(0,6.11,.197,.469,.469,.139,pane,16,0,pi/2)
    }
    f.cyl(0,9.16,-d/2,.537,.537,1.39,oak,8)
    f.cyl(0,10.22,-d/2,.073,.86,1.07,slate,8)
  }
  for(const [u,v,U,V] of [[424,301,495,267],[509,259,536,247],[536,247,591,362],[591,362,466,421],[466,421,445,370],[437,351,424,301]])wall(...at(u,v),...at(U,V),1.31,clay)
  // Oxford Drinker, 2023, distinguishes the two Gardeners Arms. PH on
  // the OS sheet, 39 Plantation Road beside the turn into Leckford Place.
  const pub=run(...at(511,536),...at(536,527))
  shell(pub,8.26,5.97,2.37,stock)
  for(const side of [pub,face(pub,-pub.w/2,-4.13,-pi/2)]){
    for(const k of sides){
      sash(side,2.39*k,4.61,1.27,1.52)
      opening(side,2.31*k,1.52,1.96,1.81)
    }
    door(side,0,1.19,2.35)
    side.sign('GARDENERS ARMS',0,2.981,.251,6.61,.519,'#324332','#f2d39a')
  }
  stack(pub,2.96,8.17,-4.3,3)
}
export function kingston(g){
  const greens=brassicas()
  for(const spec of southmoor)terrace(g,greens,'kingston/southmoor',...spec)
  for(const spec of waltonWell)terrace(g,greens,'kingston/walton-well',...spec)
  for(const spec of longworth)terrace(g,greens,'kingston/longworth',...spec)
  for(const spec of kingstonRows)terrace(g,greens,'kingston/road',...spec)
  plots(g,greens)
  greens.finish()
  school(g)
}
