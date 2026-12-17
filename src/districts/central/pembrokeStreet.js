// 1914, after the Electra and with Mowbray's works. Plot edges taken
// from the city 25-inch plate, excluding the later redevelopment of
// New Inn Yard. Earth plan and west obliques, EA 1 m DSM minus DTM at
// SP 5124 0607 for the brewery and profiles across Pembroke Street.
const red='#a7553c',clay='#8b4a38',brick='#97604c',buff='#cba880',stone='#bda98e'
const white='#e3d8bd',oak='#48352d',iron='#303433',slate='#565c62',green='#294137'

export function pembrokeStreet({range,face,court,premises}){
  // Kelly's (Leicester 307789) provides the east side sequence of
  // trades before the rebuilding of the Blenheim. Individual shop
  // elevations and the precise divisions at the north end are inferred.
  // Oxford Heritage Walks 5 pp.5–7, timber gables and brewery entry.
  premises(195.7,384.7,196.9,388.1,6.56,1,1,white,oak,'HAIR DRESSER','gable',13.9,1)
  premises(196.9,388.1,198.2,392.2,9.57,2,2,brick,green,'GROCER','plain',10.5,1)
  premises(198.2,392.2,199.6,396.7,7.02,1,1,buff,'#60352d','CONFECTIONER','bay',13,1)
  premises(199.6,396.7,201.1,401.2,9.44,2,2,white,iron,'BUTCHER','gable',14.4,1)
  premises(201.1,401.2,202.4,405.4,8.55,2,2,red,green,'DAIRY','plain',14,1)
  premises(202.4,405.4,203.9,410.1,6.47,2,1,stone,oak,'','gable',14.6,1)
  premises(203.9,410.1,206.9,419.7,9.42,3,2,brick,'#473428','FURNITURE','parapet',16.3,1)
  premises(208.6,424.6,210.7,430,6.21,2,1,white,green,'','plain',15.6,1)
  premises(210.7,430,214.5,439.8,9.19,4,2,buff,iron,'UPHOLSTERER','bay',15.4,1)
  premises(214.5,439.8,216.8,446.1,7.3,2,1,brick,oak,'BOOT MAKER','gable',12.4,1)
  const gate=face(206.9,419.7,208.6,424.6,1)
  for(const k of [-1,1]){
    gate.b(k*2.44,1.51,0,.42,3.92,.56,red)
    gate.b(k*2.44,3.46,0,.61,.21,.75,stone)
    gate.b(k*2.44,1.37,-1.5,.17,2.86,2.78,oak)
    for(const y of [.49,2.31])gate.b(k*2.34,y,-1.5,.09,.11,2.68,iron)
  }
  gate.sign('CITY BREWERY',0,3.8,.05,5.19,.66,green,white)

  // Quinton's Royal Blenheim (1898), tile hanging below a jettied,
  // half-timbered pair of gables. The side wing turns north with the road.
  const pub=range(222.1,459.4,235.45,460.1,1,8.13,8.84,red,3.59,clay)
  const wing=range(216.8,446.1,221.89,459.39,1,7.67,8.81,red,3.42,clay,0,pub.model)
  function bar(f){
    f.b(0,6.33,.16,f.w,4.89,.46,white)
    for(const y of [3.94,5.34,8.65])f.b(0,y,.42,f.w,.2,.26,oak)
    for(let i=-6;i<=6;i++)f.b(i*f.w/12,6.29,.416,.125,4.73,.16,oak)
    for(let i=-2;i<=2;i++){
      const u=i*f.w/5
      if(i===-1)f.b(u,1.5,.13,1.64,3.03,.38,oak)
      f.sash(u,1.94,i===-1?1.08:2.16,1.87,3,oak,.21)
      f.sash(u,6.87,1.89,2.06,3,white,.43)
      for(const k of [-1,1])f.line(u,4,k*1.02+u,5.3,.51,.12,oak)
    }
    for(const k of [-1,1]){
      const u=k*f.w*.29
      f.peak(u,8.7,4.63,2.31,white)
      for(const j of [-1,1])f.line(u+j*2.49,8.66,u,11.24,.47,.28,oak)
      f.sash(u,9.47,1.29,1,3,oak,.35)
      f.b(k*4.57,11.35,-4,.94,3.91,1.47,red)
    }
    f.b(0,3.47,.3,f.w,.73,.49,'#511e1a')
    f.sign('THE ROYAL BLENHEIM',0,3.46,.562,9.3,.63,'#511e1a','#f0d28e')
  }
  bar(pub);bar(wing)

  // Hanley's City Brewery. Woolley, Oxoniensia 75 (2010) figs 11–13:
  // Kinder's 1882 west elevation (CEDBP 754), Barnard's yard engraving
  // and Drinkwater's square room plan and elevation (CEDBP 1373, 1888).
  const tower=range(236.5,426.9,237.8,436.2,1,9.4,16.74,red)
  tower.model.cyl(tower.xx(0,-4.7),19.72,tower.zz(0,-4.7),1.47,6.98,6.12,slate,4,0,0,tower.yaw+Math.PI/4)
  const south=face(237.8,436.2,247.1,434.9,1,tower.model)
  const north=face(236.5,426.9,245.8,425.6,-1,tower.model)
  const east=face(245.8,425.6,247.1,434.9,-1,tower.model)
  for(const f of [tower,south,north,east]){
    for(const y of [10.8,12.01,16.13,16.64])f.b(0,y,.1,9.65,.24,.39,y>16?stone:clay)
    for(const u of [-4.51,-1.87,1.87,4.51])f.b(u,13.63,.099,.32,5.02,.29,brick)
    for(const u of [-3.21,0,3.21]){
      const width=u?1.03:1.93
      f.sash(u,9.11,width,1.62,2,brick)
      f.sash(u,14.09,width,2.11,u?2:3,clay)
      f.b(u,15.32,.18,width+.44,.21,.38,buff)
      f.b(u,15.41,.26,.29,.48,.23,stone)
    }
    f.b(0,17.44,-.76,1.87,1.9,1.2,red)
    f.peak(0,18.22,2.12,.82,clay)
    f.sash(0,17.45,1.29,1.17,2,white,-.17)
  }
  const room=range(235.45,460.1,246.43,460.7,1,24.44,9.38,brick)
  room.gable(9.38,4.58,slate)
  for(const y of [.81,4.82,8.43,9.37])room.b(0,y,.104,11.14,.26,.27,clay)
  for(const u of [-3.42,0,3.42]){
    room.sash(u,6.68,1.68,2.02,3,clay)
    if(u)room.sash(u,2.86,1.61,1.71,3,clay)
    else room.b(0,1.94,.12,1.47,3.96,.34,oak)
    room.b(u,.42,.13,1.36,.39,.12,iron)
  }
  for(const k of [-1,1]){
    room.sash(k*1.24,10.51,1.09,1.21,2,clay)
    room.line(k*5.57,9.49,0,14.08,.13,.15,clay)
  }
  const cooler=court(235.01,411.42,236.5,426.9,9.31,10.68,2.27,4,1,red,slate)
  for(let i=0;i<5;i++)cooler.b(0,10.62-i*.115,.119,15.45,.069,.41,oak,.31)
  cooler.column(5.3,12,-2.97,.84,1.14,24.4,brick,12)
  for(const y of [22.74,23.54,24.14])cooler.column(5.3,y,-2.97,1,1,.24,clay,12)

  // Narrow Queen Street tails, brewery sheds and a covered loading bay.
  // Roof profiles of lost ranges are interpretive.
  for(const [x,z,X,Z,d,h] of [
    [209.7,381.4,211.4,389,2.72,4.32],[214.6,381,218.3,396.8,2.2,4.86],
    [219.2,381.4,222.88,396,6.93,7.14],[212.64,399.38,221.26,397.58,4.18,4.39],
    [227.15,378.49,231.94,408.1,3.18,5.42],[233.29,378.98,237.5,410.83,4.26,7.17],
    [237.62,378.4,241.82,410,4.9,6.18],[244.15,416.37,257.43,416.19,6.72,4.56],
    [246.91,423.94,247.68,435.21,4.02,6.31],[247.43,441.16,247.92,450.11,3.75,4.81]
  ])court(x,z,X,Z,d,h,Math.min(2.04,d*.41),Math.max(1,Math.round(Math.hypot(X-x,Z-z)/4)),1,brick,slate)
  const dock=range(228.74,420.19,235.64,419.25,-1,6.02,4.49,brick,1.54,slate,3.64)
  for(const k of [-1,1])for(const z of [-5.84,-.18]){
    dock.column(k*3.28,1.64,z,.1,.16,4.11,iron)
    dock.line(k*3.28,2.92,k*2.49,3.71,z,.14,oak)
  }
  for(const u of [-1.99,1.99]){
    tower.b(u,1.77,.16,3.49,3.71,.39,oak)
    tower.b(u,1.77,.37,.076,3.71,.07,iron)
    for(const k of [-1,1]){
      tower.line(u,1.89,u+k*1.57,3.48,.41,.125,'#77543e')
      tower.line(u,1.89,u+k*1.57,.26,.41,.125,'#77543e')
    }
    tower.sash(u,5.58,2.48,2.27,4,stone)
  }
  for(const [x,z] of [[231.6,428],[232.6,428],[233.6,428],[229.3,412],[228.3,412],[232.6,430]]){
    const c=face(x-.5,z,x+.5,z,1)
    c.column(0,.59,0,.46,.46,1.21,'#88613f',10)
    for(const y of [.12,.32,.93,1.09])c.column(0,y,0,.48,.48,.05,iron,10)
  }

  // Electra auditorium (1911) and Victoria Place beside it. Keep the
  // lane between the auditorium and the skewed eastern ranges open.
  range(244.73,378.25,249.72,408.55,1,11.62,10.57,brick,2.52,slate)
  court(258.95,374.29,265.24,402.68,10.76,8.44,2.61,8,1,brick,slate)
  court(271.89,372.43,275.74,394.91,4.53,6.89,1.97,5,1,buff)
  court(282.07,368.71,285.27,390.03,2.38,5.67,1.08,4)
  court(288.92,365.75,292.44,383.14,4.78,7.83,2.28,4)
  court(293.97,363.72,297.34,381.12,4.31,6.62,1.65,4,1,stone)
  court(299.59,361.91,302.34,368.51,7.19,7.48,2.18,2)
  court(313.78,359.68,317.33,375.61,7.91,7.24,2.25,4)
  court(304.49,378.78,324.45,375.53,9.49,6.17,2.4,5)
  court(266.86,403.53,291,400.09,5.49,5.14,2.07,6)
  court(287.81,387.64,293.97,386.46,8.11,5.42,1.62,2,-1)
  court(289.39,400.07,290.43,409.43,4.69,6.01,1.75,2)
  court(311.87,359.61,305.51,361.54,7.07,5.18,1.58,2,-1)
  court(265.93,408.81,284.28,409.29,4.86,4.51,1.71,4,-1)

  // Mowbray's church furniture and printing works. Heritage Walks 5
  // p.7 n.71 (1914/15 Kelly's p.263). Split the hall into roof spans.
  // Sawlights, door spacing and the heights of the workshops are estimates.
  for(const [x,z,X,Z,h] of [[253.67,461.27,260.33,461.57,8.36],[260.33,461.57,266.95,461.9,7.94]]){
    const f=range(x,z,X,Z,1,40.02,h,red)
    f.gable(h,2.25,slate)
    f.b(0,1.84,.12,3.6,3.8,.27,green)
    f.b(0,1.84,.28,.1,3.8,.12,oak)
    f.sash(0,6.17,4.27,2.34,6,white)
    f.b(0,6.05,.21,4.51,.14,.26,white)
    if(x<255)f.sign('A. R. MOWBRAY & CO.',0,4.36,.2,5.73,.62,green,white)
    for(let k=0;k<5;k++)f.model.box(f.xx(-1.67,-4-k*7.4),h+1.31,f.zz(-1.67,-4-k*7.4),
      2.46,.13,5.39,'#869597',f.yaw,.599)
  }
  court(251.09,418.67,263.95,418.54,3.4,4.76,1.4,3,-1)
  court(265.17,414.16,265.58,430.3,7.39,8.93,2.18,4,1,red,slate)
  court(272.56,414.13,273.21,429.72,11.48,8.64,2.77,4,1,brick,slate)
  court(284.09,414.15,284.45,429.05,5.87,6.79,1.95,4,1,brick,slate)
  for(const x of [266.05,273.4,280.75]){
    const f=range(x,430.21,x+.75,450.2,1,7.24,5.91,red,2.17,slate)
    f.b(0,8.43,-3.62,16.89,.96,1.48,'#80908a')
    f.b(0,9.02,-3.62,17.34,.17,1.88,slate)
  }

  // Nos 36–37, one ruled render elevation over the repository entry.
  // Heritage Walks 5 pp.7–8, HE 1349032. Retain the two lost door hoods.
  const house=range(267,461.9,288.89,463.29,1,9.01,9.69,white,2.67,slate,3.86)
  const opening=-.74
  for(const k of [-1,1]){
    const edge=k*house.w/2,inside=opening+k*1.71
    const w=Math.abs(edge-inside),u=(edge+inside)/2
    house.b(u,1.07,-4.505,w,5.6,9.01,white)
    house.model.footprint(house.xx(u,-4.505),house.zz(u,-4.505),w,9.01,house.yaw)
    house.model.obstacle(house.xx(u,-4.505),house.zz(u,-4.505),w,9.01,house.yaw)
    house.b(u,.41,.076,w,.42,.19,stone)
    const door=opening+k*5.32
    house.b(door,1.46,.11,1.34,2.93,.27,green)
    for(const y of [.73,1.94])house.b(door,y,.27,.94,.85,.09,oak)
    house.b(door,3.12,.46,2.14,.21,1.06,white)
    for(const d of [-1,1]){
      house.line(door+d*.81,2.74,door+d*.81,3.09,.49,.16,stone)
      house.sash(door+d*2.55,1.76,1.28,1.89,2,white)
    }
    house.b(k*7,11.91,-4.68,1.28,3.79,1.46,brick)
  }
  for(const u of [-8.58,-3.42,0,3.37,8.17]){
    for(const y of [5.36,8.24])house.sash(u,y,1.49,1.97,2,white)
  }
  house.b(0,9.63,.19,22.12,.29,.4,white)
  house.sign('ARCHER, COWLEY & CO.',opening,3.98,.12,5.31,.48,green,white)
  court(266.71,449.87,273.8,449.8,3.12,6.46,1.26,2,-1)
  court(284.96,450.13,289.09,449.98,4.69,4.16,1.21,1,-1)

  // Jettied houses 38–39. The paired oriels and smaller sash openings
  // are reconstructed from the traces described by Graham.
  for(const [x,z,X,Z,h,oriel] of [[288.89,463.29,294.39,463.76,6.83,true],[294.39,463.76,300.5,464.13,7.42,false]]){
    const f=range(x,z,X,Z,1,9.42,h,stone)
    f.gable(h,2.71,clay)
    f.b(0,4.98,.14,f.w,4.25,.46,oriel?'#a76a55':white)
    f.b(0,2.95,.24,f.w,.22,.58,oak)
    f.b(-1.41,1.2,.11,1.16,2.54,.34,oak)
    f.sash(.86,1.59,1.92,1.51,3,white)
    for(const k of [-1,1]){
      const u=k*f.w*.218
      f.sash(u,4.12,1.58,1.52,2,white,.39)
      const off=oriel?.89:.41
      if(oriel)f.b(u,6.19,.57,2.21,1.72,.71,oak)
      f.sash(u,6.19,oriel?1.91:1.31,1.26,oriel?4:2,white,off)
      f.line(k*f.w/2,h,0,h+2.69,.45,.14,oak)
      f.b(k*1.49,h+1.37,-6.36,.83,3.6,1.15,brick)
    }
    if(oriel){
      for(const u of [-1.21,1.21])f.peak(u,h-.02,2.48,1.58,clay)
    }else f.sash(0,h+.67,1.09,1.13)
  }

  // Christopher's 1878 rectory. The tall principal gable projects
  // almost to the kerb. Two smaller ones abut it to the west.
  const rectory=range(300.5,464.13,306.84,464.58,1,11.55,10.86,'#cdb993',2.41,clay)
  const bay=range(306.78,465.24,315.13,465.85,1,15.61,11.16,'#cdb993',0,clay,0,rectory.model)
  bay.gable(11.16,4.26,clay)
  for(const f of [rectory,bay]){
    for(const k of [-1,1]){
      for(let i=0;i<21;i++)f.b(k*(f.w/2-.22),.38+i*.512,.057,i%2?.43:.72,.45,.18,white)
      if(f===rectory){
        f.peak(k*1.47,10.7,3.18,1.96,buff)
        for(const y of [5.48,9.08])f.sash(k*1.41,y,1.88,2.01,2,white)
      }else f.line(k*4.31,11.15,0,15.57,.24,.26,white)
    }
    f.b(0,3.78,.162,f.w,.19,.36,white)
    f.b(0,8.04,.162,f.w,.19,.36,white)
  }
  rectory.b(-1.32,1.61,.11,1.62,3.39,.31,oak)
  rectory.sash(1.3,2.04,1.98,2.36)
  bay.b(0,4.03,.42,5.13,7.34,1.08,stone)
  bay.b(0,7.78,.47,5.56,.21,1.32,slate)
  for(const y of [2.13,5.73,9.63]){
    const p=y>8?0:.99
    bay.sash(0,y,4.08,2.21,4,white,p)
    bay.b(0,y+.37,p+.27,4.19,.16,.17,white)
  }
  bay.sash(0,12.16,1.68,1.53)
  court(291.08,429.53,299.94,429.55,4.26,4.19,1.43,2)
  court(299.64,449.93,299.72,454.88,3.68,4.72,1.48,1,-1)
  court(300.21,430.61,300.39,451.96,7.54,7.42,2.52,6,1,brick,slate)
  court(310.47,442.65,310.23,452.61,4.78,6.36,1.85,2)

  // Ledenporch Hall and Rochester House. Castle, Field & Castle,
  // 1899–1900. Oxford Archaeology OXSTRY18, fig.10 (1876 OS extract)
  // compared with the later city plate. Keep the carriage entry and
  // open space before the post-1921 sorting and exchange buildings.
  const hall=range(315.13,465.85,331.68,467.41,1,9.84,7.36,red,3.31,clay)
  const over=range(331.68,467.41,336.74,467.94,1,9.98,7.36,red,3.31,clay,3.89,hall.model)
  const houseEnd=range(336.74,467.94,342.32,468.46,1,20.98,8.21,red,0,slate)
  houseEnd.gable(8.21,3.18,clay)
  for(const f of [hall,over,houseEnd]){
    const n=f===hall?3:1
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*f.w/n
      f.peak(u,7.12,4.48,2.49,white)
      f.sash(u,5.61,2.88,2.22,4,white)
      for(let j=-2;j<=2;j++)f.b(u+j*.62,7.91,.29,.119,1.53-Math.abs(j)*.44,.17,oak)
      if(f!==over){
        if(i===1||f===houseEnd)f.b(u,1.69,.18,1.91,3.41,.43,oak)
        else f.sash(u,1.83,3.54,2.49,4,iron)
      }
    }
    f.b(0,7.22,.27,f.w,.23,.42,oak)
    f.b(0,3.92,.27,f.w,.29,.43,stone)
  }
  hall.sign('LEDENPORCH HALL',0,3.71,.52,9.34,.68,oak,white)
  // Low wings and party walls behind the shops towards St Aldate's.
  court(315.32,431.93,317.06,457.04,2.1,4.59,1.02,5)
  court(320.87,447.91,334.26,442.08,8.64,6.19,2.64,4)
  court(342.24,448.17,355.67,446.31,3.66,4.24,1.47,3,-1)
  court(353.36,440.21,363.09,438.75,4.21,5.08,1.98,2)
  court(357.63,452.93,362.76,452.52,3.96,5.22,1.47,1,-1)
  court(342.52,459.02,353.57,459.37,1.97,2.74,.86,3,-1)
  court(353.33,454.14,353.91,464.92,3.86,3.95,1.08,2)
}
