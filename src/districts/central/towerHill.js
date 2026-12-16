import {tree} from '../../landscape/trees.js'

// OS 1876, reproduced in Graham, Oxoniensia 84 (2019), fig. 5, and the
// 25-inch sheet. The very different E and W frontages of St Aldate's
// survive in part. Roof levels use EA 1m DSM/DTM and the Earth roof plan.
export function towerHill(s,range,face){
  const stone='#c3b295',trim='#ddccad',base='#a29178',lead='#58585a',slate='#5c5852',iron='#2e3231'
  const brick='#984f39',stucco='#dfd1bb',oak='#503829',pane='#343b3c',sides=[-1,1]
  function mullion(f,u,y,w,h,n,frame=trim,v=0){
    f.b(u,y,v+.047,w+.29,h+.29,.18,frame)
    f.b(u,y,v+.153,w,h,.06,pane)
    f.b(u,y-h/2-.141,v+.143,w+.46,.135,.35,base)
    f.b(u,y+h/2+.15,v+.13,w+.55,.126,.36,frame)
    for(let j=1;j<n;j++)f.b(u+(j/n-.5)*w,y,v+.2,.103,h,.13,frame)
    for(let j=0;j<n;j++)f.b(u+((j+.5)/n-.5)*w,y,v+.19,.022,h,.042,iron)
    for(let k=-1;k<=1;k++)f.b(u,y+k*h*.25,v+.19,w,.032,.04,iron)
  }
  function door(f,u,y,w,h,col=oak){
    f.b(u,y+h/2,.08,w+.34,h+.31,.24,trim)
    f.b(u,y+h/2,.231,w,h,.099,col)
    for(let j=1;j<7;j++)f.b(u+w*(j/7-.5),y+h/2,.29,.018,h,.02,iron)
    for(const t of [.24,.77])f.b(u,y+t*h,.32,w*.89,.076,.057,iron)
    f.b(u+w*.31,y+1.06,.38,.13,.125,.11,'#bd994e')
    f.b(u,y-.04,.22,w+.64,.156,.51,base)
  }
  // Cross gable piercing the main pitch, its own pair of roof planes
  // continuing back up to the transverse ridge.
  function cross(f,u,y,v,w,r,d,col,cover,border){
    const {model,xx,zz,yaw}=f
    model.gable(xx(u,v-d/2),y,zz(u,v-d/2),d,r,w,col,yaw+Math.PI/2)
    for(const k of sides){
      const a=u+k*w/4,b=v-d/2
      model.box(xx(a,b),y+r/2,zz(a,b),Math.hypot(w/2,r)+.193,.16,d+.31,cover,yaw,-k*Math.atan2(r,w/2))
      f.line(u+k*w/2,y,u,y+r,v+.16,.17,border)
    }
  }
  // Underwood's refacing, 1834. Oxford Heritage Walks 5 pp.10–11.
  // The c.1928 Master's Lodgings link isn't on the earlier plan. Two
  // end gables on the long side and an irregular run of paired lights.
  const alm=range(388.93,524.68,392.13,563.03,-1,8.75,7.19,stone,4.42,slate)
  const rear=face(380.21,525.41,383.41,563.76,1,alm.model)
  for(const f of [alm,rear]){
    for(const y of [.33,3.84,7.09])f.b(0,y,.042,f.w,.162,.36,y===7.09?trim:base)
    f.b(0,7.205,.194,f.w,.105,.212,iron)
  }
  for(const [d,lower,upper] of [
    [1.57,0,1],[4.12,2,0],[7.07,2,2],[9.4,0,1],[11.15,2,2],
    [12.82,0,1],[15.2,2,2],[18.34,1,1],[20.27,0,1],[22.24,2,1],
    [24.81,2,2],[28.26,2,2],[31.86,1,2],[34.8,0,2]
  ]){
    const u=alm.w/2-d
    if(lower)mullion(alm,u,2.02,.676*lower,1.52,lower)
    if(upper)mullion(alm,u,5.56,.658*upper,1.41,upper)
  }
  for(const u of [-15.02,14.89]){
    cross(alm,u,7.19,.05,7.26,4.42,4.45,stone,slate,base)
    mullion(alm,u,8.52,1.32,1.25,2)
  }
  for(const u of [-12.36,.09,8.93]){
    alm.b(u,3.26,.23,.108,7.93,.116,iron)
    for(const y of [.53,3.86,6.65])alm.b(u,y,.234,.22,.123,.154,iron)
  }
  for(const u of [-15.02,9.58]){
    door(alm,u,.22,1.54,2.63)
    for(const k of sides)alm.line(u+k*.88,2.76,u,3.21,.356,.201,trim)
    alm.b(u,3.24,.22,2.33,.147,.49,trim)
  }
  for(let i=0;i<6;i++)for(const y of [1.93,5.47])mullion(rear,i*3.65-1.86,y,1.41,1.63,2)
  for(const u of [-13.71,5.54]){
    alm.column(u,12.15,-4.38,.34,.46,2.84,base)
    for(const y of [12.95,13.49])alm.column(u,y,-4.38,.51,.51,.17,trim)
  }
  for(const [f,north] of [[face(380.21,525.41,388.93,524.68,-1,alm.model),true],
    [face(383.41,563.76,392.13,563.03,1,alm.model),false]]){
    f.b(0,7.04,.15,f.w,.23,.41,trim)
    for(const k of sides){
      f.line(k*f.w/2,7.2,0,11.62,.15,.24,trim)
      mullion(f,k*1.68,5.36,1.26,1.59,2)
      if(north||k>0)mullion(f,k*1.68,1.97,1.26,1.57,2)
    }
    mullion(f,0,8.69,1.14,1.17,2)
  }
  const west=range(360,526.12,367.43,525.72,-1,15.01,7.27,stone)
  west.gable(7.27,3.92,slate)
  for(const u of [-1.56,1.56])for(const y of [1.86,5.34])mullion(west,u,y,1.25,1.67,2)
  mullion(west,0,8.63,.64,1.28,1)
  const wall=range(367.43,525.72,380.21,525.41,-1,.49,2.76,base)
  wall.b(0,2.82,.04,wall.w,.16,.71,trim)
  door(wall,-3.61,.12,1.47,2.23)
  range(359.9,537.17,367.41,536.87,1,4.15,4.37,stone,1.67,slate)
  for(const [x,z,h] of [[368,550,7.6],[374,554,5.86],[363,547,4.3]])tree(s,x,z,h)
  s.box(371,.037,549.6,16.22,.074,12.11,'#788345',.031)
  // Christ Church Cathedral School, H.W. Moore 1892, OHC City Engineer's
  // Plan 2013 (Old Series), cited in Oxford Heritage Walks 5, p.13.
  // Keep the recessed three-gable school, omit Campion Hall and later
  // additions to the south. Fenestration of the playground side inferred.
  const school=range(328.87,566.98,343.43,568.59,-1,6.18,7.18,brick,3.91,slate)
  for(const u of [-4.6,0,4.6]){
    const centre=u===0,w=centre?4.38:3.17,v=centre?.68:-.83,y=centre?8.15:8.65
    if(centre)school.b(0,3.79,.29,w,8.72,.71,brick)
    else school.b(u,7.48,-1.65,w,2.37,1.71,brick)
    cross(school,u,y,v,w,centre?2.9:2.06,3.17+v,brick,centre?'#7e4639':slate,trim)
    for(const h of [3.42,6.57])school.b(u,h,centre?.68:.04,centre?w:4.61,.18,.45,base)
    for(const h of [2.04,5.07])mullion(school,u,h,centre?3.23:2.55,1.81,centre?5:4,trim,centre?.69:0)
    mullion(school,u,centre?7.19:8.53,centre?3.12:2.21,1.23,centre?5:4,trim,v)
  }
  for(const k of sides){
    school.b(6.88*k,3.51,.17,.61,7.37,.63,brick)
    school.b(6.88*k,7.15,.13,.79,.23,.77,trim)
  }
  const wing=range(328.2,573.12,325.85,594.31,1,14.61,7.78,brick,3.26,'#864934')
  const east=face(342.72,574.73,340.37,595.92,-1,wing.model)
  for(const f of [wing,east]){
    for(const y of [.45,3.73,7.12])f.b(0,y,.061,f.w,.19,.29,base)
    for(let i=-2;i<=2;i++){
      const u=i*4.09
      for(const y of [1.92,5.31])mullion(f,u,y,2.36,2.33,4)
      f.b(u-1.83,3.91,.13,.47,8.13,.51,brick)
      if(i%2){
        f.b(u,8.19,-1.27,2.56,1.79,1.91,brick)
        cross(f,u,9.02,-.31,2.57,1.72,3.19,brick,slate,base)
        mullion(f,u,8.26,1.74,1.14,3,trim,-.31)
      }
    }
    for(const u of [-8.94,8.94]){
      f.b(u,9.18,-3.53,.89,5.22,1.36,brick)
      f.b(u,11.69,-3.53,1.24,.27,1.65,trim)
      for(const d of sides)f.column(u,12.19,-3.53+d*.35,.18,.206,.81,brick)
    }
  }
  const garden=range(329.62,561.6,344.05,563.17,-1,.41,1.31,brick)
  garden.b(0,1.35,-.21,garden.w,.16,.62,trim)
  for(let j=0;j<64;j++)garden.b((j-31.5)*.22,1.72,-.23,.038,.91,.04,iron)
  garden.b(0,2.02,-.23,14.31,.048,.059,iron)
  for(const k of sides){
    garden.b(k*7,1.01,-.21,.58,2.31,.58,brick)
    garden.b(k*7,2.16,-.21,.72,.17,.72,trim)
  }
  tree(s,332,565,4.55)
  tree(s,345.5,582,7.56)
  // No.1 and Slaughter House, HE 1369350. No.2's upper storey was
  // replaced in 1933. The three earlier divisions are conjectural.
  const first=range(350.4,563.99,361.49,565.17,-1,7.15,7.21,stone,3.71)
  cross(first,-1.57,7.21,.06,4.68,3.69,3.63,stone,lead,trim)
  mullion(first,-1.57,8.29,2.29,1.32,3)
  for(const u of [-4.46,-1.57,2.39]){
    mullion(first,u,5.15,u<-4?1.03:2.41,1.78,u<-4?2:3)
    if(u<-4)door(first,u,.17,1.27,2.49)
    else mullion(first,u,1.92,2.33,1.67,3)
  }
  const back=range(352.89,571.45,351.47,583.78,1,8.23,7.31,stone,3.8)
  for(const u of [-3.96,0,3.96])for(const h of [1.98,5.26])mullion(back,u,h,1.92,1.51,3)
  const second=range(361.49,565.17,377.15,566.89,-1,7.06,7.11,stone,3.46,slate)
  second.b(0,5.32,.08,second.w,3.43,.28,stucco)
  for(let i=-1;i<=1;i++){
    const u=i*5.16
    door(second,u-1.38,.12,1.13,2.4)
    mullion(second,u+.79,1.81,2.15,1.49,3)
    second.sash(u,5.13,1.67,1.97,2,trim,.21)
    second.b(u,7.61,-1.21,1.7,1.56,1.69,stucco)
    cross(second,u,8.32,-.38,1.71,1.13,1.94,stucco,slate,base)
    second.sash(u,7.68,1.14,1.04,2,trim,-.37)
  }
  // Westminster Yard and the lane below it. Disposition follows the map,
  // the rear cottage elevations and which doors were in use are estimates.
  function cottages(x,z,X,Z,d,n,side,col){
    const f=range(x,z,X,Z,side,d,5.87,col,1.84,slate)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*f.w
      for(const y of [1.58,4.37])f.sash(u+.71,y,1.17,1.46,2)
      door(f,u-1.16,.09,.87,2.11)
      if(i%2===1)f.b(u-2.13,7.83,-d/2,.86,2.49,1.18,brick)
    }
  }
  cottages(369.02,576.64,385.85,578.12,5.14,3,-1,stone)
  cottages(356.57,592.19,385.94,593.58,6.53,6,1,stucco)
  cottages(351.14,599.58,384.41,598.01,5.29,7,-1,brick)
  cottages(347.92,639.23,380.31,640.78,6.26,6,-1,stucco)
  cottages(335,650.05,390.89,651.76,6.52,10,-1,brick)
  // Kelly's Oxfordshire p.222 (Leicester p16445coll4/307788) gives
  // the street order, including furniture at 92–93 and the jobmaster's
  // entrance. Use trade labels only. Shop fittings and lettering inferred.
  function shop(f,label,c){
    const w=f.w
    f.b(0,1.54,.083,w-.08,3.16,.25,c)
    f.b(.71,1.59,.229,w-1.99,1.93,.11,'#303533')
    f.b(.71,.54,.37,w-1.79,.149,.57,base)
    const lights=Math.max(3,Math.round(w-2))
    for(let j=0;j<=lights;j++)f.b(.71+(w-1.96)*(j/lights-.5),1.62,.35,.073,2.05,.16,c)
    f.b(.71,2.09,.35,w-1.93,.067,.16,c)
    door(f,1-w/2,.1,1.09,2.47)
    f.b(0,2.93,.32,w,.61,.4,c)
    f.b(0,3.29,.31,w+.12,.15,.69,oak)
    if(label)f.sign(label,0,2.93,.535,w-.34,.51,c,'#ebd3a2')
  }
  function sash(f,u,y,w=1.32,h=1.94,v=0){
    f.sash(u,y,w,h,1,trim,v)
    for(const k of sides){
      f.b(u+w*k/6,y,.25+v,.035,h,.053,trim)
      f.b(u,y+k*h*.31,.25+v,w,.041,.054,trim)
    }
    f.b(u,y+h/2+.16,.15+v,w+.4,.19,.34,base)
  }
  const old=range(392.42,568.73,394.64,582.73,-1,9.04,6.68,stucco,2.82,slate)
  shop(old,'FURNITURE',oak)
  for(const u of [-4.8,-1.65,1.65,4.8])sash(old,u,4.94,1.43,1.89)
  for(const u of [-3.29,3.29]){
    cross(old,u,6.68,.08,6.28,3.17,4.63,stucco,slate,base)
    sash(old,u,7.55,1.11,1.26,.13)
  }
  const timber=range(394.64,582.73,395.88,592.79,-1,10.44,6.65,'#514943',4.06,lead)
  for(const u of [-2.49,2.49]){
    cross(timber,u,6.65,.04,4.97,4.06,5.3,'#514943',lead,trim)
    sash(timber,u,7.68,1,1.43,.11)
    for(const k of sides)sash(timber,u+k*1.11,4.91,1.14,1.81)
    door(timber,u-Math.sign(u)*1.51,.12,1.12,2.53)
    mullion(timber,u+Math.sign(u)*.64,1.71,2.42,1.59,3)
  }
  const bridge=range(395.88,592.79,396.31,596.94,-1,9.23,6.49,brick,2.51,lead,3.41)
  sash(bridge,0,4.94)
  const plain=range(396.31,596.94,397.03,603.47,-1,12.33,9.43,stucco,1.24)
  const house=range(397.03,603.47,397.88,613.37,-1,12.62,9.88,stucco,2.16)
  for(const f of [plain,house]){
    f.b(0,9.89,.03,f.w,.88,.37,stucco)
    f.b(0,10.38,.05,f.w,.18,.58,trim)
    for(const y of [3.19,6.51])f.b(0,y,.1,f.w,.19,.31,base)
    for(const i of [-1,0,1]){
      for(const y of [4.91,8.21])sash(f,i*f.w*.314,y,1.28,1.94)
      if(i)sash(f,i*f.w*.314,1.86,1.31,2.07)
      else door(f,0,.17,1.27,2.53)
    }
  }
  // HE 1047156. Twin stone gables and a castellated two-storey bay
  // at No.88, opposite the college yards. Late C19, exact year uncertain.
  const eightyEight=range(397.88,613.37,398.85,626.32,-1,12.77,9.72,stone,3.39)
  for(const k of sides){
    const u=k*3.19
    cross(eightyEight,u,9.72,.03,6.51,3.67,6.38,stone,lead,trim)
    mullion(eightyEight,u,10.81,1.81,1.43,3)
    if(k===1){
      eightyEight.b(u,3.62,.68,4.42,7.31,1.45,stone)
      for(let j=-3;j<=3;j++)eightyEight.b(u+j*.66,7.47,1.24,.37,.47,.38,trim)
      for(const y of [2.21,5.32])mullion(eightyEight,u,y,3.51,2.18,4,trim,1.43)
    }else for(const y of [2.21,5.32])sash(eightyEight,u,y,1.84,2.17)
    sash(eightyEight,u,8.41,1.46,1.43)
  }
  door(eightyEight,0,.51,1.43,2.51)
  for(const y of [5.36,8.41])sash(eightyEight,0,y,1.21,1.62)
  for(let j=0;j<4;j++)eightyEight.b(0,.075+j*.13,1.22-j*.29,2.07,.15,.51,base)
  const flank=face(386.12,627.28,398.85,626.32,1,eightyEight.model)
  for(const u of [-4.1,0,4.1])for(const y of [2.21,5.32,8.41])sash(flank,u,y,1.34,1.67)
  // Old Palace, HE 1369422 and Oxford Heritage Walks 5 pp.16–17.
  // Oxford History's Bishop King's Palace postcard looks along Rose
  // Place at the bracketed windows before the 1919 restoration. The
  // shapes of the additions behind the wall are uncertain.
  const wood='#503e32',plaster='#d4c6aa'
  const palace=range(381.27,634.43,402.74,635.18,-1,7.85,9.62,plaster,2.82,lead)
  palace.b(0,4.75,.095,palace.w,3.31,.3,plaster)
  palace.b(0,7.98,.237,palace.w,3.29,.47,plaster)
  for(const y of [3.15,6.32,9.59])palace.b(0,y,y>4?.48:.29,palace.w,.16,.23,wood)
  for(let i=-3;i<=3;i++){
    const u=i*palace.w/7
    cross(palace,u,9.61,.44,palace.w/7,2.84,4.39,plaster,lead,wood)
    palace.b(u,1.88,.133,1.95,1.61,.19,oak)
    for(const y of [4.95,8.31]){
      const older=i>1,v=y<6?.27:.47,w=older?1.69:2.14
      palace.b(u,y,v+.22,w+.14,1.99,.57,wood)
      mullion(palace,u,y,w,1.72,older?3:4,wood,v+.49)
      palace.b(u,y+.21,v+.69,w,.097,.096,wood)
      for(const k of sides){
        palace.b(u+k*(w/2+.094),y,v+.25,.057,1.69,.49,pane)
        palace.b(u+k*(w/2+.118),y+.21,v+.23,.065,.09,.55,wood)
        palace.b(u,y+k*.99,v+.34,w+.34,.125,.85,wood)
      }
      for(let j=-1;j<=1;j++){
        const a=u+j*w*.38
        palace.model.beam(palace.xx(a,v),y-1.56,palace.zz(a,v),palace.xx(a,v+.61),y-1.03,palace.zz(a,v+.61),.141,wood)
      }
      if(!older)for(const k of sides){
        palace.line(u+k*.72,y-1.27,u,y-1.69,v+.024,.044,base)
        palace.line(u+k*.72,y-1.89,u,y-1.69,v+.024,.044,base)
      }
    }
  }
  // The east elevation was refaced in 1952–53. Keep the masonry end,
  // without copying the modern window surrounds.
  const end=face(402.74,635.18,402.47,643.03,-1,palace.model)
  end.b(0,4.64,.12,end.w,10.12,.29,stone)
  end.b(0,10.14,.17,end.w,.97,.38,stone)
  for(let i=0;i<7;i++)end.b(0,10.65+i*.27,.16,6.67-i*.69,.29,.31,stone)
  end.b(0,12.41,.19,2.74,.23,.42,trim)
  for(const u of [-2.36,0,2.36])mullion(end,u,8.38,.61,1.24,1,trim,.25)
  mullion(end,0,5.06,2.66,2.16,4,trim,.25)
  for(const k of sides)mullion(end,k*1.77,1.72,2.16,1.64,3,trim,.25)
  const boundary=range(381.22,631.61,397.45,632.59,-1,.41,1.96,base)
  boundary.b(0,2,-.22,boundary.w,.19,.56,trim)
  door(boundary,1.29,.07,1.31,1.83,'#867961')
  const gate=range(397.45,632.59,402.95,632.91,-1,.27,.42,stone)
  for(let i=-15;i<=15;i++){
    const u=i*.174
    gate.b(u,1.23,-.14,.046,1.61,.06,iron)
    gate.column(u,2.11,-.14,.008,.081,.22,iron,4)
  }
  for(const y of [.68,1.79])gate.b(0,y,-.14,gate.w,.069,.08,iron)
  for(const k of sides)gate.b(k*2.71,1.13,-.14,.42,2.33,.48,stone)
  const eightyFive=range(402.47,643.03,402.76,648.1,-1,12.08,9.13,stucco,2.24)
  door(eightyFive,-1.43,.12,1.03,2.51)
  sash(eightyFive,.77,1.73,1.72,1.84)
  eightyFive.b(0,4.98,.44,3.43,2.47,.89,stucco)
  sash(eightyFive,0,4.98,2.98,2.07,.91)
  eightyFive.b(0,6.28,.54,3.64,.17,1.31,lead)
  for(const k of sides)sash(eightyFive,k*1.11,7.88,1.16,1.65)
  const eightyFour=range(403.46,652.12,404,659,-1,11.99,11.54,stucco,1.36)
  shop(eightyFour,'IRONMONGER',iron)
  for(const k of sides)for(const y of [4.84,7.69,10.27])sash(eightyFour,k*1.56,y,1.28,1.72)
  // Brewer Street's industrial backs and Rose Place. The OS marks
  // malt houses here. Roof vents and yard openings are interpretive.
  // Heritage Walks 5 pp.13,16–17 dates the malthouse behind Micklem
  // Hall, the school wall, Clark's House and the path between walls.
  const malt=range(287.55,557.18,310.63,559.67,-1,11.53,7.27,stone,3.79,slate)
  const maltEnd=face(309.39,571.14,310.63,559.67,1,malt.model)
  for(const u of [-3.17,0,3.17])mullion(maltEnd,u,5.79,1.68,1.56,2)
  for(let i=-2;i<=2;i++){
    const u=i*4.23
    mullion(malt,u,5.36,1.67,1.74,2)
    if(i)door(malt,u,.21,1.36,2.57)
    else malt.b(0,1.74,.13,3.58,3.51,.21,oak)
  }
  for(const [x,z,X,Z,d,h] of [[304.05,617.63,310.61,559.77,5.76,5.47],
    [258.11,609.43,289.35,609.52,7.41,5.74],[258.14,580.25,260.52,609.41,4.09,4.77],
    [257.69,578.79,279.87,580.12,8.12,5.93],[286.81,557.12,267.57,555.27,8.63,6.24]]){
    const f=range(x,z,X,Z,1,d,h,brick,d*.34,slate)
    const n=Math.round(f.w/4.13)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*f.w/n
      f.b(u,h-1.29,.083,1.24,1.23,.17,pane)
      for(let k=-2;k<=2;k++)f.b(u,h-1.25+k*.23,.22,1.34,.11,.17,oak,.48)
      if(j%3===1)door(f,u,.08,2.22,2.84)
    }
    if(d>7){
      f.b(0,h+.32*d,-d/2,2.03,1.43,2.04,base)
      f.column(0,h+.32*d+1.48,-d/2,.32,1.89,1.66,lead,4)
    }
  }
  for(const [x,z,X,Z,h] of [[311.1,618.59,331.58,620.84,2.33],
    [331.49,620.84,336.14,620.99,2.24],[346.38,622.39,383.19,626.73,2.13],
    [346.38,622.39,347.96,603.1,2.07],[383.19,626.73,384.14,614.23,1.82],
    [377.15,566.89,392.42,568.73,2.31],[348.21,637.37,346.05,628,1.94],
    [346.05,628,376.56,631.16,1.96],[331.42,645.23,348,645.95,1.76],
    [316.21,645.42,320.92,645.11,1.62],[329.32,645.09,331.42,645.23,1.62]]){
    const f=range(x,z,X,Z,1,.44,h,base)
    f.b(0,h+.06,-.21,f.w,.18,.62,stone)
  }
  cottages(336.14,620.99,346.38,622.39,13.71,2,1,stone)
  cottages(373.97,613.81,385.42,613.94,7.84,2,1,brick)
  cottages(251.7,555.47,268.38,556.11,8.05,3,-1,stucco)
  cottages(240.87,554.63,251.7,555.47,8.16,2,-1,stone)
  cottages(243.11,617.01,244.28,564.01,6.22,9,-1,brick)
  cottages(252.39,623.67,276.54,620.31,6.03,5,-1,stucco)
  cottages(277.08,620.57,302.91,622.57,6.68,5,-1,brick)
  const clark=range(316.32,635.59,330.6,635.21,1,10.93,6.74,stucco,2.62)
  const clarkBack=face(316.03,624.66,330.31,624.28,-1,clark.model)
  for(const k of sides){
    clark.b(k*4.3,3.28,.49,3.87,6.62,1.09,stucco)
    clark.b(k*4.3,6.67,.55,4.21,.25,1.34,lead)
    for(const y of [2.12,5.09]){
      sash(clark,k*4.3,y,2.68,1.91,1.03)
      for(const u of [1.69,4.96])sash(clarkBack,k*u,y)
    }
    clark.b(k*1.82,1.21,10.01,.59,2.64,.59,stone)
    clark.b(k*1.82,2.61,10.01,.86,.21,.86,trim)
  }
  door(clark,0,.62,1.34,2.57)
  sash(clark,0,5.17)
  for(let j=0;j<4;j++)clark.b(0,.07+j*.151,1.43-j*.34,2.17,.19,.58,stone)
  for(const [x,z,h] of [[365,618,5],[376,622,6.19],[318,611,6.22],[330,641,5.69],
    [339,636,4.78],[312,639,6.36],[271,597,6.97],[353.4,614.2,5.4]])tree(s,x,z,h)
  // East side before clearance. Graham figs.5,8 (Henry Minn 1910,
  // Bodl. G.A. Oxon a.64 p.120) and pp.116,120. Nos.10–15 in Kelly's
  // p.222. The stone outbuildings, three-storey inn and narrow yard
  // entries predate the Memorial Garden. Elevations south of No.10 are
  // inferred from the distant view and order of trades.
  const stores=range(414.1,596.9,416.73,620.88,1,9.2,6.22,stone,3.32,slate)
  for(let j=-3;j<=3;j++){
    const u=j*3.24
    mullion(stores,u,4.73,1.19,1.31,2)
    if(Math.abs(j)===2){
      stores.b(u,1.61,.12,2.98,3.27,.21,oak)
      for(let k=-5;k<=5;k++)stores.b(u+k*.26,1.59,.24,.031,3.14,.029,iron)
      for(const y of [.54,2.66])stores.b(u,y,.27,2.92,.091,.056,iron)
    }else mullion(stores,u,1.85,1.57,1.46,2)
  }
  const yardEnd=face(414.1,596.9,423.25,595.9,-1,stores.model)
  for(const y of [2.04,5.07])for(const k of sides)mullion(yardEnd,2.29*k,y,1.56,1.63,2)
  const green='#274035'
  const dragon=range(416.73,620.88,417.55,632.83,1,9.37,9.35,stucco,2.47)
  for(const u of [-3.82,0,3.82]){
    for(const y of [4.95,7.96])sash(dragon,u,y,1.47,1.93)
    if(u)dragon.sash(u,1.86,2.76,1.94,4,green)
    else door(dragon,0,.17,1.54,2.57,green)
    dragon.b(u-1.84,1.73,.24,.33,3.53,.47,green)
  }
  dragon.b(0,3.31,.28,dragon.w,.71,.54,green)
  dragon.sign('GREEN DRAGON',0,3.31,.572,7.31,.61,green,'#d8b988')
  for(const k of sides)dragon.b(k*4.79,11.23,-4.76,1.04,3.23,1.49,brick)
  const passage=range(417.55,632.83,417.89,636.34,1,8.39,8.96,stucco,2.43,lead,3.54)
  for(const y of [4.92,7.67])sash(passage,0,y)
  const start=z=>417.89+(z-636.34)*.14
  for(const [z,Z,h,col,label,c] of [
    [636.34,642.16,8.78,brick,'',green],[642.16,648.37,9.63,stucco,'DINING ROOMS',oak],
    [648.37,653.61,8.96,stone,'SADDLER',iron],[657.42,663.24,9.12,brick,'CHEMIST',green],
    [663.24,672.64,9.46,stucco,'WHEATSHEAF & ANCHOR',oak],[672.64,680,7.14,brick,'',iron]
  ]){
    const f=range(start(z),z,start(Z),Z,1,427.1-start(Z),h,col,2.42,lead)
    shop(f,label,c)
    for(const k of sides){
      const u=k*f.w*.25
      sash(f,u,4.97)
      if(h>8)sash(f,u,h-1.32,1.21,1.53)
      if(h<9)cross(f,u,h,.09,f.w*.49,1.74,2.11,col,slate,base)
    }
    f.b(f.w*.37,h+2.12,-(427.1-start(Z))*.5,.81,3.08,1.12,brick)
  }
  const arch=range(start(653.61),653.61,start(657.42),657.42,1,6.24,7.06,brick,2.41,lead,3.81)
  sash(arch,0,5.46)
}
