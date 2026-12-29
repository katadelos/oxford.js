import {building} from '../../architecture/building.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {face,pi,sides,opening,sash,door,stack,pitch,arch,slate,iron} from '../../architecture/range.js'
import {churchSite,churchFace,passage,wallRun,light,ridge,rubble,ash,bed} from './widfordChurch.js'
import {range,barn,house,dormer,stoneSlate,lime,brick} from './wolvercotHouses.js'

// OS County Series 25-inch (NLS SP3715, SP3714), metres east and south
// from E437000 N216000. Interpret at 1909. The grange, manor and country
// house are three different groups. Yard uses, heights and secondary
// elevations are estimates. The listing grid points check the main ranges.
const point=(x,y)=>[x-14000,y-9500]
const row=(x,y,u,v,...spec)=>range(...point(x,y),...point(u,v),...spec)

function stPeter(){
  const f=churchSite(...point(104,707.5),.152,(x,z)=>Math.max(Math.abs(x)-9.2,Math.abs(z)-3.55))
  const outline=[[-9.2,-3.55],[-7.25,-3.55],[-7.25,-5.95],[-3.95,-5.95],[-3.95,-3.55],
    [2.4,-3.55],[2.4,-3],[9.2,-3],[9.2,3],[2.4,3],[2.4,3.55],[-9.2,3.55]]
  const m=building(f,{id:'wilcote/st-peter',width:18.4,depth:9.5,eaves:4.45,wall:rubble,
    outline:outline.map(p=>f.survey(...p)),period:1909,
    source:'OS SP3715, NHLE 1367959, Oxfordshire Historic Churches Trust, Wilcote St Peter',
    inferred:'Bay positions, wall section, tracery curves, porch and bellcote proportions'})
  f.footprintPolygon(outline)
  m.order=gothicOrder(f,{stone:ash,trim:ash,edge:bed,style:'decorated'})
  m.walls=[]
  const west=churchFace(m,'west',face(f,-9.2,0,-pi/2),7.1,4.45,3)
  wallRun(west)
  for(const k of sides){
    light(west,k<0?'left':'right',1.65*k,1.37,1.52,2.66,.88,2,'mesh',true)
    for(const [x,h,d] of [[3.19*k,3.91,.75],[0,7.32,1.04]]){
      if(!x&&k<0)continue
      for(const [top,foot,depth] of [[1.52,-.52,d],[3.02,1.52,d-.16],[h,3.02,d-.32]]){
        west.box(x,(top+foot)/2,depth/2,.63,top-foot,depth,rubble)
        west.box(x,top,depth-.081,.69,.126,.267,ash,0,0,.49)
      }
      west.obstacle(x,d/2,.63,d)
    }
    west.box(k*.59,7.32,-.06,.34,2.14,.68,rubble)
    west.box(k*.59,8.36,-.06,.45,.13,.8,ash)
    west.beam(k*.8,8.41,-.06,0,9.26,-.06,.21,ash)
  }
  west.box(0,7.46,-.06,1.66,.18,.86,ash)
  west.box(0,8.35,-.06,1.02,.13,.16,'#594635')
  west.cyl(0,8.073,-.06,.155,.247,.447,'#64573f',16)
  west.cyl(0,7.84,-.06,.24,.299,.073,'#796646',16)
  west.ball(0,7.748,-.06,.064,.088,.064,iron)
  const east=churchFace(m,'east',face(f,9.2,0,pi/2),6,3.92,2.52)
  wallRun(east)
  light(east,'trefoils',0,1.42,2.13,2.91,1.12,3,'mesh',true)
  const cross=churchFace(m,'chancel-arch',face(f,2.4,0,pi/2),7.1,4.45,3)
  wallRun(cross,3.28)
  passage(cross,'arch',0,3.28,4.19,1.63)
  for(const k of sides){
    const name=k>0?'south':'north',yaw=k>0?0:pi
    const side=churchFace(m,name,face(f,-3.4,k*3.55,yaw),10.48,4.45)
    const choir=churchFace(m,'chancel-'+name,face(f,5.52,k*3,yaw),6.24,3.92)
    light(side,'pair',k*2.34,1.29,1.66,2.73,.91,2,'mesh',true)
    if(k>0){
      wallRun(side)
      wallRun(choir)
      light(choir,'lancet',.21,1.42,.534,1.79,.414)
      passage(side,'blocked',-2.65,1.28,2.38,.64,'round')
      for(const hand of sides){
        side.cyl(-2.65+hand*.728,.883,.126,.083,.083,1.71,ash,12)
        side.box(-2.65+hand*.728,1.703,.129,.227,.164,.25,ash)
      }
      for(let j=0;j<17;j++){
        const t=(j+.5)*pi/17
        side.box(-2.65+.818*Math.cos(t),1.74+.818*Math.sin(t),.107,.124,.08,.105,ash,0,t)
      }
      side.box(-.16,1.45,.31,.58,3.89,.62,rubble)
      side.box(-.16,3.4,.31,.64,.15,.75,ash,0,0,.57)
      side.obstacle(-.16,.31,.58,.62)
    }else{
      wallRun(side,1.36,2.2)
      passage(side,'entry',2.2,1.36,2.49,.657,'door')
      wallRun(choir,1.08,1.74)
      passage(choir,'priest',1.74,1.08,2.09,.272,'door')
    }
  }
  const porch=churchFace(m,'porch',face(f,-5.6,-5.95,pi),3.3,2.61,1.43,.42)
  wallRun(porch,1.72)
  passage(porch,'arch',0,1.72,2.85,.95)
  for(const k of sides){
    wallRun(churchFace(m,k>0?'porch-east':'porch-west',face(f,-5.6+1.65*k,-4.54,k*pi/2),1.98,2.61,0,.42))
  }
  ridge(face(f,-5.6,0,pi/2),3.55,5.95,3.3,2.61,1.43,1,[1])
  ridge(f,-9.2,2.4,7.1,4.45,3,3)
  ridge(f,2.4,9.2,6,3.92,2.52,2,[1])
  f.box(5.8,-.126,0,6.8,.32,5.95,bed)
  f.box(-3.4,-.126,0,11.52,.32,7.05,bed)
  f.box(-5.6,-.127,-4.75,3.24,.318,2.4,bed)
  for(const wall of m.walls)wall()
  m.order.finish()
}

// NHLE 1283523. Cross-wing and two buttresses on the long face.
// Omit the later porch. Infer casements where C20 replacements are recorded.
function manor(){
  const f=row(155,531,161,548,6.7,5.08,3.02,lime)
  for(const x of [-6.4,-2.1,2.04,6.43]){
    if(x===-2.1)door(f,x,1.09,2.21)
    else if(x===2.04)sash(f,x,1.42,1.18,1.65)
    else if(x===6.43){
      sash(f,x,1.45,.99,1.69)
      for(const k of sides)sash(f,x+k*.874,1.24,.54,1.27,2)
      arch(f,x,2.29,.51,.47,.09,.088,ash)
    }else opening(f,x,1.33,1.61,1.25,3)
    opening(f,x,4.06,1.36,1.21,2)
    opening(f.back,-x,3.95,1.11,1.14,2)
  }
  for(const k of sides){
    f.box(k*4.19,1.39,.38,.65,4.2,.76,lime)
    f.box(k*4.19,3.54,.38,.76,.17,.91,ash,0,0,.42)
    f.obstacle(k*4.19,.38,.65,.76)
    stack(f,k*5.95,7.97,-3.35,3,k>0?ash:brick)
  }
  const wing=row(150,532.76,164,527.82,7.31,5.24,3.22,lime)
  const g=face(wing,-wing.w/2,-3.655,-pi/2)
  for(const h of [1.36,4.15,6.35])opening(g,0,h,h>5?1.03:1.84,1.22,h>5?2:3)
  opening(wing,3.18,4.08,1.59,1.25,3)
  stack(wing,5.4,8.15,-3.65,2,brick)
  const end=house(...point(161,548),...point(163.4,554.7),10,1,4.94,lime)
  const south=face(end,end.w/2,-5,pi/2)
  for(const y of [1.46,3.97])for(const x of [-2.47,2.47])opening(south,x,y,1.38,1.2,2)
  opening(south,0,6.22,1.02,1.04,2)
}

// NHLE 1199166 and 1052978. Front to the south yard. A pair of canted
// bays faces out into the garden. Retain the working barn to the west.
function grange(){
  const f=row(122.5,735.4,138.8,737.9,8.74,5.78,3.4)
  door(f,0,1.23,2.4)
  arch(f,0,2.5,.75,.69,.16,.162,ash)
  for(const x of [-5.01,0,5.01]){
    if(x)for(const k of [-1,0,1])sash(f,x+k*1.01,1.44,k?.72:1.16,1.75,k?2:3)
    sash(f,x,4.57,1.21,1.59)
    dormer(f,x,5.78,stoneSlate)
  }
  stack(f,-7.2,8.94,-4.37,3,ash)
  const side=face(f,f.w/2,-4.37,pi/2)
  for(const k of sides){
    const x=k*2.14,bay=face(side,x,1.16)
    bay.box(0,1.05,-.59,1.96,3.5,1.18,ash)
    bay.block(0,-.59,1.96,1.18)
    bay.box(0,2.95,-.48,2.38,.27,1.53,stoneSlate)
    for(const hand of sides){
      const leaf=face(bay,hand*1.331,-.58,hand*.548)
      leaf.box(0,1.06,-.25,1.36,3.58,.51,ash)
      leaf.box(0,2.96,-.22,1.5,.25,.88,stoneSlate)
      sash(leaf,0,1.51,.94,1.94,2)
      sash(side,x+hand*.85,4.46,1.08,1.74,2)
    }
    opening(bay,0,1.33,1.57,2.46,2,3)
    if(k>0)opening(side,0,6.55,1.15,1.16,2)
  }
  house(...point(115,734.25),...point(122.5,735.4),6.4,1,4.59)
  const b=row(95,731.17,115,734.25,7.6,4.45,3.79)
  door(b,0,3.22,3.94)
  for(const x of [-8.3,-4.97,4.97,8.3])b.box(x,3.05,.029,.16,.84,.075,iron)
}

// NHLE 1367960. 1761 date stone, rendered centre, three storeys and
// matching outshuts. Earlier sash divisions conjectural.
function bridewell(){
  const f=row(749,1402,754.6,1391.5,10.01,8.55,3.01,lime,slate)
  for(const x of [-3.89,0,3.89]){
    for(const y of [1.58,4.6,7.34]){
      if(!x&&y===1.58)continue
      const h=y>6?1.32:1.79
      sash(f,x,y,1.26,h)
      for(const k of [-1,0,1])f.box(x+.183*k,y+h/2+.119,.103,.176,k?.194:.268,.22,ash)
    }
    if(x)stack(f,x*1.28,11.36,-5,3,brick)
  }
  door(f.back,0,1.14,2.19)
  for(const y of [1.45,4.42,7.31]){
    for(const k of sides)sash(f.back,k*3.61,y,1.09,1.47)
    if(y>2)sash(f.back,0,y-.72,.91,1.74)
  }
  door(f,0,1.26,2.43)
  pitch(face(f,0,.611,pi/2),0,2.66,0,1.39,2.14,.83,slate,lime)
  f.box(0,3.65,.054,.61,.32,.14,ash)
  for(const k of sides){
    const wing=face(f,k*(f.w/2+1.72),0)
    wing.box(0,1.43,-3.93,3.44,5.77,7.86,lime)
    wing.block(0,-3.93,3.44,7.86)
    for(let i=0;i<12;i++){
      const h=(11.5-i)*.099
      wing.box(k*((i+.5)/12-.5)*3.44,4.31+h/2,-3.93,3.44/12,h,7.86,lime)
    }
    wing.box(0,4.968,-3.93,3.99,.19,8.1,slate,0,-k*.334)
    sash(face(wing,0,-7.86,pi),0,1.53,1.08,1.57,2)
    sash(face(wing,k*1.72,-4,k*pi/2),0,1.53,1.08,1.57,2)
    wing.box(0,2.92,.053,3.42,.143,.19,ash)
    sash(wing,0,1.52,1.19,1.74,2)
    arch(wing,0,3.29,.6,.51,.083,.11,ash)
    for(let i=-7;i<=7;i++){
      const h=.51*Math.sqrt(1-(i/7.5)**2)
      wing.box(.08*i,3.29+h/2,.023,.081,h,.062,'#4c5753')
    }
  }
}
// NHLE 1199121. Six axes on the Victorian front. South aspect inferred
// from the two projections and the walled yard to the west. Rear service
// blocks simplified, stair turret location and flue groupings tentative.
function wilcoteHouse(){
  const f=row(472,345.5,499.8,343.5,13.24,7.79,4.82)
  function lights(g,x,y,w=2.28){
    opening(g,x,y,w,2.42,3,1,ash)
    g.box(x,y+.33,.089,w+.12,.134,.229,ash)
  }
  for(const x of [-11.65,-7.08,-2.46,2.14,6.65,11.17]){
    if(x!==-2.46&&x!==11.17){
      lights(f,x,5.94)
      if(x!==-11.65)lights(f,x,1.94)
    }
    lights(f.back,-x,5.76)
  }
  for(const [x,w,d,h] of [[-11.65,4.45,3.18,3.82],[-2.46,4.32,2.3,7.86],[11.17,5.24,2.68,7.79]]){
    const g=face(f,x,d)
    g.box(0,h/2-1,-d/2,w,h+2,d,rubble)
    g.block(0,-d/2,w,d)
    if(h<4){
      g.box(0,h,-d/2,w+.17,.248,d+.22,ash)
      for(let j=-2;j<=2;j++)g.box(j*.967,h+.41,0,.56,.69,.39,ash)
      for(const k of sides)for(const z of [-1.04,-2.12,-3.01])g.box(k*2.06,h+.41,z,.41,.69,.52,ash)
    }else{
      const rise=w*.53
      pitch(face(g,0,-d/2-1.48,pi/2),0,h,0,d+2.96,w,rise,stoneSlate,rubble)
      for(const k of sides)g.beam(0,h+rise+.112,.14,k*(w/2+.19),h-.07,.14,.22,ash)
      g.ball(0,h+rise+.389,.135,.244,.244,.244,ash)
      lights(g,0,5.94)
      opening(g,0,h+.724,1.19,1.15,2)
    }
    if(x===-2.46){
      door(g,0,1.88,2.64)
      arch(g,0,2.69,1.05,.87,.158,.18,ash)
      opening(g,0,4.04,2.19,.663,4)
    }else lights(g,0,1.94,2.95)
  }
  for(const x of [-10.91,-1.28,8.32]){
    f.box(x,12.65,-6.62,2.41,2.41,1.01,rubble)
    f.box(x,13.82,-6.62,2.63,.23,1.22,ash)
    for(const j of [-1,0,1]){
      f.box(x+j*.744,14.58,-6.62,.482,1.55,.482,ash,pi/4)
      f.box(x+j*.744,15.33,-6.62,.542,.164,.542,bed,pi/4)
    }
  }
  const side=face(f,-f.w/2,-6.62,-pi/2)
  for(const x of [-4.91,-1.64,1.64,4.91])for(const y of [1.94,5.94]){
    lights(side,x,y,1.88)
    arch(side,x,y+1.26,1.07,.24,.13,.14,ash)
  }
  opening(side,0,9.71,2.37,1.62,3)
  f.cyl(-9.82,4.44,-14.94,2.39,2.39,11.76,rubble,16)
  f.cyl(-9.82,12.11,-14.94,.09,2.74,3.68,stoneSlate,16)
  f.obstacle(-9.82,-14.94,4.78,4.78)
  house(...point(495,330),...point(493.1,308),9.1,3,7.96)
  house(...point(475,317),...point(452,319),6,3,5.86)
}

export function buildWilcote(){
  stPeter()
  manor()
  grange()
  bridewell()
  wilcoteHouse()
  // Lodge, west court, lodge on the eastern drive, and the outlying
  // cottage pairs on the lanes towards Bridewell.
  const lodge=house(...point(241,209),...point(257,211),8,2)
  const end=face(lodge,-lodge.w/2,-4,-pi/2)
  for(const h of [1.4,3.96])opening(end,0,h,1.55,1.26,3)
  opening(end,0,6.08,.93,.91,2)
  for(const [x,y,u,v,d,n] of [
    [431,301,453,300,9,3],[498,313,497,303,6,1],
    [782,524,792,525,9,1],[804,520,821,523,6,2],[501,884,523,875,6,2],
    [841,1163,837,1175,7,1]
  ])house(...point(x,y),...point(u,v),d,n)
  // Field barns and cart ranges face the open yards. Retain separate
  // entries into the grange's two folds and the long orchard-side court.
  for(const [x,y,u,v,d] of [
    [100,548,116,543,6],[124,538,143,532,6],[152,517,159,515,6],
    [57,723,78,720,5],[65,739,76,740,5],[84,732,80,745,6],
    [128,742,124,772,5],[85,757,77,802,6],[93,776,121,780,6],[97,779,93,806,4],
    [403,295,431,294,7],[410,284,421,284,4],[434,310,435,334,6],
    [421,337,432,336,4],[463,301,462,284,6],[483,299,481,280,5],
    [659,621,673,619,4],[791,1342,806,1350,6],[791,1342,775,1371,5],
    [775,1371,789,1379,5],[769,1373,759,1391,4],[773,1399,784,1380,4],
    [769,1436,752,1427,6],[777,1452,787,1432,7],[748,1416,739,1432,5]
  ])barn(...point(x,y),...point(u,v),d,3.14,stoneSlate)
}
