import * as T from 'three'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {run,face,shell,pitch,passage,wall,surface,stack,opening,sash,arch,door,ash,trim,stone,shadow,slate,pane,iron,oak,cream,brick,gilt,sides,pi} from './highSouthStone.js'

const plaster='#e4ddcb',buff='#c7a173',soot='#51483d',yard='#a6977d'

// Alfred Street from the High, not its namesake off St Giles. Kelly's
// Oxfordshire, Oxford p.202 (Leicester 307768), Oxford Heritage Walks 6
// pp.29–30. Property order is stronger evidence than the lost upper floors.
export function blueBoar(g,row){
  gymnasium()
  bear()
  // Nos 1–4. Round door at 3, chequerwork with black lintels at 4.
  row(464.56,324.55,461.73,312.43,9.22,10.09,2.46,brick,4)
  const lodge=row(466.42,332.83,464.56,324.55,10.71,9.74,2.53,buff,3,-1)
  lodge.box(0,1.59,.013,lodge.w,3.56,.124,plaster)
  door(lodge,0,1.32,2.3)
  arch(lodge,0,2.34,.76,.75,.24,.19,trim)
  for(let i=-4;i<=4;i++){
    const x=i*.137,h=Math.sqrt(.66**2-x*x)
    lodge.box(x,2.33+h/2,.201,.13,h,.071,pane)
    lodge.beam(0,2.34,.26,x,2.33+h,.26,.028,cream)
  }
  const vet=row(468.24,340.11,466.42,332.83,7.62,9.2,2.03,brick,3)
  for(let i=-1;i<=1;i++){
    const u=i*vet.w/3
    for(const y of [2.98,6.01,9.07])vet.box(u,y,.13,1.8,.18,.19,iron)
    for(let j=0;j<32;j++)vet.box(u-1.04+j%2*.22,.35+j*.274,.015,.189,.105,.04,soot)
  }
  // Later OS "Chap." is St Columba's, 1914. Keep the coach entrance
  // through to the yard and the stabling which preceded it.
  const entry=run(471.59,350.47,468.24,340.11)
  passage(entry,4.22,5.82,1.78,2.43,.98,brick)
  pitch(entry,0,5.82,-2.11,entry.w,4.22,1.52,slate,brick)
  for(let i=-1;i<=1;i++)opening(entry,i*3.66,4.56,1.35,1.11,2,0)
  entry.sign('ALFRED STREET STABLES',0,3.67,.16,4.25,.41,soot,cream)
  coachHouse(444,343.72,464.64,340.64,5,4.55,5)
  coachHouse(447.22,355.99,444,343.72,4.69,4.88,3)
  court(g,455,348,21.4,10.8,-.15)
  court(g,466,346.38,7.12,5.23,-.29)
  row(475.04,358.84,471.59,350.47,8.29,7.41,2.2,'#b37c61',3)
  // The east side's earlier rooms and the low 1861 gym extension.
  const piano=row(469.65,312.1,472.03,322.69,10.67,10.12,2.51,stone,4)
  piano.sign('J. RUSSELL & CO.',0,3.64,.21,6.49,.56,oak,gilt)
  const billiards=row(472.03,322.69,474.03,330.24,11.25,9.3,2.24,brick,3)
  for(let i=-1;i<=1;i++){
    const u=i*billiards.w/3
    arch(billiards,u,5.69,.83,.86,.22)
    for(const d of sides)billiards.beam(u+d*.74,5.97,.23,u,6.94,.23,.118,trim)
  }
  row(474.03,330.24,476.43,339.03,9.64,8.4,2.26,ash,3)
  const junior=run(476.43,339.03,479.33,346.57)
  shell(junior,21.67,4.94,1.46,buff)
  for(let i=-1;i<=1;i++){
    const u=i*2.36
    if(i)sash(junior,u,2.14,1.3,2.45)
    else door(junior,u)
    arch(junior,u,3.4,.76,.75,.19,.175,shadow)
  }
  // Long narrow service plots descending from the High. OS 33.15.22
  // and 25-inch revision. Preserve the open yards along both sides.
  row(486.1,307.89,490.22,334,5.52,7.71,2.08,'#ab7156',6)
  row(492.68,338.84,490.29,322.25,5.14,6.64,1.74,plaster,4)
  row(501.26,307.1,505.09,330.72,5.36,7.2,1.83,brick,6)
  row(499.7,338.49,508.41,336.29,5.35,5.63,1.81,stone,3)
  wall(498.5,341.41,497.13,320,2.24)
  wall(497.13,320,491.24,321.22,2.24)
  wall(505.13,330.71,510.3,336.76,2.16)
  row(507.42,356.51,513.64,355.68,10.64,7.22,2.19,'#b9826d',2,0)
  court(g,495.3,316,8.1,9.78,-.18)

  // Ebor House and Wheatsheaf Yard. Leave a continuous route beside
  // the constabulary, including the pre-1898 inn and rear workshops.
  const chief=row(427,388.48,434.71,387.41,11.66,10.61,2.65,ash,3,2)
  for(const y of [3.54,7.02,10.72])chief.box(0,y,.11,chief.w+.09,.23,.54,trim)
  const returnWall=face(chief,chief.w/2,-5.83,pi/2)
  for(const y of [1.89,5.32,8.86])for(const x of [-3.42,.2,3.44])sash(returnWall,x,y,1.31,1.87)
  chief.box(0,11.05,0,chief.w,.72,.36,ash)
  chief.box(0,11.44,0,chief.w+.13,.17,.52,trim)
  row(431.26,326.26,436.39,350.87,6.11,7.92,2.28,stone,6)
  row(442.44,339.71,438.79,322.73,6.13,6.52,1.73,brick,4)
  row(446.75,321.15,450.77,339.17,5.53,7.24,1.88,buff,4)
  row(451.01,339.85,454.35,339.42,11.1,5.53,1.65,plaster,1,-1)
  const tavern=row(436.39,350.87,440.68,373.7,5.65,8.19,2.07,'#ccc0a4',6,2)
  tavern.sign('WHEATSHEAF',0,3.45,.22,4.17,.51,oak,cream)
  wall(430.48,353.53,434.71,387.41,2.35)
  wall(440.68,373.7,451.1,370.19,2.51)
  // Bakery range. Boffin's use in 1897 is attested, exact distribution
  // of the ovens, store and street windows is a reconstruction.
  const ovens=row(442.97,370.66,463.61,364.19,9.83,6.18,2.16,brick,6,4)
  for(const x of [-7.3,-1.4,7.6]){
    ovens.box(x,8.47,-6.2,1.09,6.21,1.09,brick)
    for(const y of [11.29,11.69])ovens.box(x,y,-6.2,1.32,.214,1.32,shadow)
  }
  row(449.33,380.54,454.53,378.18,8.51,7.47,2.07,'#cac0ab',2,0)
  const bakery=row(454.53,378.18,462.78,374.53,6.03,8.14,2.31,brick,3)
  const end=face(bakery,bakery.w/2,-3.015,pi/2)
  for(const x of [-1.34,1.34])for(const y of [2.12,6.19])sash(end,x,y,1.29,1.93)
  end.cyl(0,8.72,.07,.48,.48,.17,soot,16,0,pi/2)
  for(let i=-1;i<=1;i++)end.box(0,8.72+i*.21,.19,.79,.067,.1,oak)
  wall(462.78,374.53,468.98,371.56,2.61)
  court(g,455.28,373.09,25.4,8.5,-.38)
  court(g,439.06,379.1,7.21,12.1,-.23)
  wall(442.54,370.22,444.73,382.25,2.18)
  collegeYards(g,row)
}

// Front and corner from Oxford History's Bear pub photograph.
// The Bear Inn wording is transcribed there from Taunt CC72/02272 (1901).
// EA profiles along the eaves give ~7–8 m at ridge, below its neighbours.
function bear(){
  const f=run(477.94,363.95,474.94,356.54)
  shell(f,9.62,6.75,1.59,plaster)
  const end=face(f,-f.w/2,-4.81,-pi/2)
  function casement(s,x,y,w,h,n){
    s.box(x,y,.071,w+.23,h+.17,.157,iron)
    s.box(x,y,.161,w,h,.06,pane)
    for(let i=0;i<=n;i++)s.box(x+(i/n-.5)*w,y,.207,.063,h,.079,cream)
    for(let i=-1;i<=1;i++)s.box(x,y+i*h*.47,.211,w,.058,.091,cream)
    s.box(x,y-h/2-.117,.203,w+.32,.107,.31,iron)
  }
  for(const u of [-1.93,1.67]){
    casement(f,u,3.78,1.8,1.49,4)
    casement(f,u,5.92,1.76,1.1,4)
  }
  for(const x of [-3.22,.18,3.39])casement(end,x,3.71,1.15,1.51,2)
  sash(end,0,6.69,1.27,1.21)
  for(const x of [-3.11,.24])casement(end,x,1.37,1.52,1.55,3)
  end.box(0,.18,.06,9.59,.45,.19,iron)
  end.box(0,4.98,.072,9.62,.121,.16,soot)
  f.box(0,.12,.082,f.w,.46,.22,iron)
  casement(f,-1.96,1.34,2.08,1.66,4)
  f.box(1.18,1.12,.116,2.27,2.53,.26,iron)
  for(const e of sides){
    const x=1.18+e*.51
    f.box(x,1.2,.255,.984,2.27,.122,'#29221d')
    f.box(x,1.68,.322,.78,.993,.054,pane)
    f.box(x,.65,.322,.73,.71,.061,iron)
    f.box(x,1.68,.358,.049,1,.035,soot)
    f.ball(1.18+e*.134,1.13,.39,.055,.056,.05,gilt)
  }
  f.box(0,2.61,.14,f.w-.15,.56,.27,iron)
  f.sign('BEAR  INN',0,2.61,.321,3.34,.5,iron,gilt)
  stack(f,1.79,7.97,-6.8,3,brick)
  const bracket=face(f,-3.27,.83,pi/2)
  bracket.box(0,4.7,0,1.76,.092,.1,iron)
  bracket.beam(.69,4.24,0,-.29,4.7,0,.066,iron)
  for(const e of sides)bracket.sign('BEAR INN',-.23,4.04,.081*e,1.16,.69,iron,gilt,e<0?pi:0)
}

// Wilkinson's University Gymnasium. Jackson's Oxford Journal 29 Jan
// 1859 p.5 (transcription and 2022 Bear Lane image, Oxford History,
// schools/gymnasium.html), ILN 5 Nov 1859 p.442. 84 × 45 ft, cornice
// 33 ft and lantern 60 ft. Earth obliques at 475,355 and EA 1 m profiles.
function gymnasium(){
  const f=run(483.04,359.65,508.42,356.33),w=f.w,d=13.716
  const yellow='#c39e70',light='#d7b784',dark='#916846'
  f.block(0,-d/2,w,d)
  f.box(0,4.48,-d/2,w-.92,11.04,d-.92,yellow)
  function bays(s,length,n,entry){
    const step=length/n
    const skin=new T.Shape()
    skin.moveTo(-length/2,-1)
    skin.lineTo(length/2,-1)
    skin.lineTo(length/2,10.04)
    skin.lineTo(-length/2,10.04)
    skin.closePath()
    for(let i=0;i<n;i++)for(const upper of [false,true]){
      const x=(i+.5-n/2)*step,doorway=!upper&&i===entry
      const r=upper?.997:.771,y=upper?8.09:3.32,b=upper?5.73:doorway?-.48:.97
      const cut=new T.Path()
      cut.moveTo(x-r,b)
      cut.lineTo(x-r,y)
      cut.absarc(x,y,r,pi,0,true)
      cut.lineTo(x+r,b)
      cut.closePath()
      skin.holes.push(cut)
      const h=y-b
      s.box(x,(y+b)/2,-.356,2*r,h,.076,doorway?oak:pane)
      s.cyl(x,y,-.352,r,r,.08,pane,20,0,pi/2)
      arch(s,x,y,r+.08,r+.09,.045,.147,light)
      if(upper){
        arch(s,x,y,.757,.757,-.21,.21,dark)
        for(const e of sides)s.box(x+.84*e,(y+b)/2,-.214,.26,h,.26,yellow)
      }
      if(doorway)door(face(s,0,-.42),x,1.51,3.03)
      else{
        for(const k of [-1,0,1])s.box(x,(y+b)/2+k*h/4,-.275,1.47,.048,.068,soot)
        s.box(x,(y+b+r)/2,-.268,.064,h+r,.084,soot)
        s.box(x,b-.11,.035,2*r+.21,.174,.362,light)
      }
      s.box(x,y,-.266,1.52,.084,.07,soot)
    }
    const wall=new T.Mesh(new T.ExtrudeGeometry(skin,{depth:.48,bevelEnabled:false,curveSegments:7}),new T.MeshLambertMaterial({color:yellow}))
    wall.position.z=-.48
    wall.receiveShadow=wall.castShadow=true
    s.add(wall)
    for(const y of [.34,4.52,4.91,9.46,9.93])s.box(0,y,.069,length+.22,.164,.36,y===4.52||y===9.46?dark:light)
    for(let j=0;j<n*9;j++)for(const y of [4.71,9.69])s.box((j+.5-n*4.5)*step/9,y,.113,.159,.21,.24,yellow)
  }
  bays(f,w,9,8)
  bays(face(f,-w/2,-d/2,-pi/2),d,5,2)
  f.box(0,4.49,-d+.25,w,11.1,.51,yellow)
  f.box(w/2-.25,4.49,-d/2,.51,11.1,d,yellow)
  for(const x of sides){
    pitch(f,x*(w+d)/4,10.04,-d/2,(w-d)/2,d,1.92,slate,yellow)
    f.box(x*6.89,5,.14,.112,10,.135,iron)
  }
  // Square hips gather into the eight facets under the ventilator.
  const vertices=[]
  for(let j=0;j<8;j++){
    const point=(i,r,y)=>[r*Math.sin(i*pi/4),y,r*Math.cos(i*pi/4)-d/2]
    const corner=i=>point(i,d/2*(i%2?Math.SQRT2:1),10.04)
    const a=corner(j),b=corner(j+1),c=point(j+1,2.32,14.36),e=point(j,2.32,14.36)
    vertices.push(...a,...b,...c,...a,...c,...e)
    f.beam(...a,...e,.11,shadow)
  }
  const hip=new T.BufferGeometry()
  hip.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  hip.computeVertexNormals()
  const roof=new T.Mesh(hip,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  f.add(roof)
  f.cyl(0,15.27,-d/2,2.29,2.29,1.92,pane,8)
  for(let j=0;j<8;j++){
    const b=j*pi/4
    f.cyl(2.27*Math.sin(b),15.27,-d/2+2.27*Math.cos(b),.116,.116,1.96,cream,6)
  }
  for(const y of [14.4,15.37,16.21])f.cyl(0,y,-d/2,2.38,2.38,.16,shadow,8)
  f.cyl(0,17.22,-d/2,.12,2.61,1.91,slate,8)
  f.ball(0,18.28,-d/2,.173,.27,.17,gilt)
}

function court(g,x,z,w,d,a){
  surface(g,x,z,w,d,a,.045,yard)
}

function coachHouse(x,z,X,Z,n,d,h){
  const f=run(x,z,X,Z)
  const rear=shell(f,d,h,2.06,stone,'#76584c')
  for(let j=0;j<n;j++){
    const u=f.w*((j+.5)/n-.5),w=f.w/n-.51
    f.box(u,1.43,.048,w,3.19,.15,oak)
    for(let i=-4;i<=4;i++)f.box(u+i*w/9,1.46,.15,w/9-.022,3.06,.078,i%2?oak:'#624733')
    f.box(u,3.14,.13,w+.38,.23,.25,shadow)
    f.box(u,h-.83,.11,1.04,.89,.17,soot)
    for(let k=-2;k<=2;k++)f.box(u,h-.83+k*.17,.23,1,.059,.095,oak)
    for(const e of sides)for(const y of [.54,2.57])f.box(u+e*w*.34,y,.21,w*.32,.092,.073,iron)
    opening(rear,-u,h-1.14,1,.81,2,0)
  }
}

// Compare the 1881 and 1893 Christ Church drainage plans (Ptolemy
// Dean Architects, Library etc., Heritage Statement 2024, figs 30–31,
// p.25) with the later 25-inch hatching. Gardener's paths, small
// courts and carriage entries survive on the plans. Planting, gates,
// materials and how the lost outbuildings were divided are inferred.
function collegeYards(g,row){
  const edge=[[405.4,397.78],[424.17,395.49],[442.18,391.27],[466.2,380.47],[482,370.34],[490.3,368.74]]
  for(let i=1;i<edge.length;i++){
    const [a,b]=edge[i-1],[A,B]=edge[i]
    const f=wall(a,b,A,B,3.08,'#b29f80')
    f.box(0,2.88,0,f.w,.14,.58,shadow)
    for(let j=0;j<Math.round(f.w/.86);j++){
      f.box(j*.86-f.w/2+.43,3.14,0,.834,.17,.61,j%3?stone:trim)
    }
  }
  // Coach court. West entrance off Blue Boar Street and the smaller
  // open yard on the east side of the stable row.
  wall(397.74,398.26,400,398.45,2.96)
  wall(400,398.45,400,414.5,2.81)
  row(401.06,421.67,413.52,419.59,4.29,4.78,1.49,brick,3)
  row(413.52,419.59,419.27,418.62,5.71,5.74,1.96,stone,2)
  wall(394.34,425.3,399.42,423.16,2.27)
  court(g,408.93,423.33,15.4,4.89,-.09)
  const gate=run(405.4,397.78,400.01,398.45)
  for(const k of sides){
    gate.box(k*2.32,1.62,0,.71,3.49,.76,stone)
    gate.box(k*2.32,3.31,0,.95,.24,.97,trim)
    gate.box(k*2.32,3.54,0,.62,.24,.71,shadow)
    gate.block(k*2.32,0,.71,.76)
    gate.box(k*1.94,1.31,-.94,.14,2.76,1.91,oak)
    gate.block(k*1.94,-.94,.15,1.91)
    for(const y of [.31,2.34])gate.box(k*1.94,y,-.94,.21,.13,1.92,iron)
  }
  coachHouse(406.64,408.45,434.37,404.53,6,9.12,5.83)
  court(g,417.4,411.45,28.57,8.46,-.162)
  row(445.27,406.86,436.13,409.72,6.3,5.28,1.89,brick,2)
  wall(435,395.42,436.13,409.72,2.58)
  wall(442.18,391.27,452.81,412.11,2.43)
  // Breaks in the 1893 plan separate two buildings where the later
  // revision reads as one long roof.
  coachHouse(434.86,425.37,445.42,421.72,2,9.58,6.59)
  row(432.09,426.29,424.28,428.95,9.36,5.41,1.93,ash,2)
  wall(400,414.5,419.79,413.59,2.68)
  wall(419.79,413.59,428.42,442.95,2.45)
  wall(445.42,421.72,452.81,412.11,2.08)
  wall(452.81,412.11,487.45,400.42,2.32)
  wall(484.68,369.79,487.45,400.42,2.12)
  row(468.91,385.52,452.17,392.97,3.55,3.46,1.28,stone,4)
  // Parallel divisions on the long enclosure beside Peckwater.
  for(const [x,z,X,Z] of [[451.51,398.03,482.64,385.79],[453.23,409.43,483.5,398.71],[451.5,398,453.23,409.43],[482.64,385.79,483.5,398.71]]){
    const f=run(x,z,X,Z)
    f.box(0,.12,0,f.w,.27,.51,'#536335')
  }
  // Three separate canons' plots and the little wings off Tom's
  // north range. The western garden reaches back to St Aldate's.
  wall(391.3,427.76,417.7,427.43,2.46)
  wall(420.31,427.06,424.21,426.83,2.43)
  wall(428.42,442.95,436.64,441.51,2.53)
  wall(437,438.08,452.67,434.66,2.4)
  wall(452.67,434.66,490.62,426.42,2.59)
  wall(490.62,426.42,493.13,451.67,2.83)
  wall(452.67,434.66,454.51,452.77,2.64)
  row(436.73,441.4,438.04,462.7,4.03,6.53,1.97,stone,4)
  row(448.44,461.68,447.58,439.87,4.51,6.17,1.78,ash,4)
  row(439.68,448.52,448.18,447.24,11.39,8.67,2.11,ash,2)
  row(449.73,439.36,456.15,438.46,3.25,4.46,1.51,stone,2)
  for(const [x,z,h] of [[401,444,10],[414,436,7.5],[427,450,8.42],[457,422,8],[472,412,7.54],[462,442,6.25],[485,435,8.83],[477,396,6.48]]){
    tree(g,...world(x,z),h)
  }
  for(const [x,z,X,Z] of [[395.14,446.22,415.13,445.97],[417.32,424.31,417.88,457.56],
    [397,457.89,435.21,456.3],[430.2,443.63,434,457.36],[445.71,432.29,481.7,424.62],
    [457.45,446.31,461.56,437.25],[461.56,437.25,482.49,432.81],[482.49,432.81,490.17,439.2],
    [490.17,439.2,490.65,453.42],[490.65,453.42,463,455.24],[463,455.24,457.45,446.31]]){
    const a=Math.atan2(Z-z,X-x)
    surface(g,(x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z)+.87,1.47,a,.039,'#c0ac8d')
  }
  for(const [x,z,n,a] of [[398,452,15,-.07],[419,432,14,1.53],[462,439,20,-.21],[467,452,20,-.094],[462,419,20,-.34]]){
    surface(g,x+n*.46*Math.cos(a),z+n*.46*Math.sin(a),n*.92,1.43,a,.086,'#70553b')
    for(let i=0;i<n;i++){
      const [u,v]=world(x+i*.92*Math.cos(a),z+i*.92*Math.sin(a))
      g.ball(u,.31,v,.64,.33,.59,['#536532','#667738','#44592c'][i%3])
      for(let j=0;j<3;j++)g.ball(u+.27*Math.sin(j*2),.591,v+.27*Math.cos(j*2),.107,.104,.105,['#d3b37c','#a4554e','#f0dec7'][(i+j)%3])
    }
  }
}
