import {framedSash} from '../../core/sash.js'
import {pembrokeStreet} from './pembrokeStreet.js'
import {parishFront} from './parish.js'
import {towerHill} from './towerHill.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {aldatesLine,angle,world,postOfficeWalk} from '../../survey/southRoads.js'
// Coordinates in the Oxford survey frame. The Town Hall, St Aldate's tower
// and the college ranges use EA surface heights above the adjacent terrain.
export function aldates(s,deck) {
  const ash='#cfbe9e', stone='#bba784', light='#e5d7b7', glass='#364040', oak='#49372c', lead='#60615d', iron='#2c3636', brick='#91543e'
  // Kerbs follow the street bends. Leave breaks at the side lanes and gateways.
  for(let j=1;j<aldatesLine.length;j++){
    const [x,z]=aldatesLine[j-1],[X,Z]=aldatesLine[j]
    const a=Math.atan2(X-x,Z-z),L=Math.hypot(X-x,Z-z),N=Math.ceil(L/1.27)
    for(let i=0;i<N;i++){
      const t=(i+.5)/N,u=x+t*(X-x),v=z+t*(Z-z)
      if(v<345||v>920)continue
      for(const d of [-1,1]){
        if((d<0?[474,517,566,594,631,650,695,751,803,863,907]:[400,592,665,779,837,906]).some(y=>Math.abs(v-y)<3.8))continue
        const [kerb,width]=d<0&&v<478?postOfficeWalk(v):
          [4.74,v<478?8.6:v<511?(d>0?10:4.4):v<630?6:v<783?2.5:2]
        const start=kerb+.17
        const slab=(off,h,w,len,col)=>s.box(u+d*off*Math.cos(a),h/2-.025,v-d*off*Math.sin(a),w,h,len,col,a)
        if(recordFlag){
          const off=d*(start+width/2)
          recordFlag(...world(u+off*Math.cos(a),v-off*Math.sin(a)),a-angle-Math.PI/2,L/N-.019,width,-d,aldatesLine)
        }
        const flags=Math.ceil(width/1.28)
        for(let k=0;k<flags;k++)slab(start+(k+.5)*width/flags,.156,width/flags-.014,L/N-.019,['#afa591','#b1a792','#a89e8b','#b5aa95'][(i+j+3*k)%4])
        slab(kerb,.178,.305,L/N-.013,'#98907e')
        if(i%16===6) {
          slab(kerb-.3,.082,.31,.67,iron)
          for(let k=-2;k<=2;k++)s.box(u+d*(kerb-.3)*Math.cos(a)+k*.113*Math.sin(a),.067,v-d*(kerb-.3)*Math.sin(a)+k*.113*Math.cos(a),.32,.021,.033,lead,a)
        }
      }
    }
  }
  function face(x,z,X,Z,side,model=s.level((x+X)/2,(z+Z)/2)) {
    const w=Math.hypot(X-x,Z-z), dx=(X-x)/w,dz=(Z-z)/w
    const yaw=Math.atan2(-dz*side,dx*side)
    const xx=(u,f)=>(x+X)/2+side*(u*dx-f*dz), zz=(u,f)=>(z+Z)/2+side*(u*dz+f*dx)
    function b(u,y,f,l,t,d,c,a=0){model.box(xx(u,f),y,zz(u,f),l,t,d,c,yaw,0,a)}
    function line(u,y,v,Y,f,r,c){model.beam(xx(u,f),y,zz(u,f),xx(v,f),Y,zz(v,f),r,c)}
    function column(u,y,f,r,R,H,c,n=8){model.cyl(xx(u,f),y,zz(u,f),r,R,H,c,n)}
    function sign(text,u,y,f,l,t,c,ink){model.sign(text,xx(u,f),y,zz(u,f),l,t,c,ink,yaw)}
    function sash(u,y,l,t,n=2,c=light,f=0){
      framedSash(b,u,y,f,l,t,glass,c,c,n)
    }
    function peak(u,y,l,t,c){
      model.gable(xx(u,.07),y,zz(u,.07),.36,t,l,c,yaw+Math.PI/2)
      for(let d of [-1,1])line(u+d*l/2,y,u,y+t,.29,.22,light)
      column(u,y+t+.46,.19,.09,.2,1.02,ash)
    }
    function arch(u,y,l,f,c){
      for(let i=0;i<14;i++){
        const a=Math.PI*i/14,k=Math.PI*(i+1)/14
        line(u+l*Math.cos(a),y+l*Math.sin(a),u+l*Math.cos(k),y+l*Math.sin(k),f,.29,c)
        b(u+l*.9*Math.cos(a),y+l*.43*Math.sin(a),f-.156,.26,l*.88*Math.sin(a)+.02,.11,glass)
      }
    }
    return {b,line,column,sash,sign,peak,arch,w,model,xx,zz,yaw}
  }
  function range(x,z,X,Z,side,depth,h,col,rise=0,roof=lead,under=0,datum) {
    const f=face(x,z,X,Z,side,datum)
    const {model,w,b,xx,zz,yaw}=f
    const foot=under?-under:2
    b(0,(h-foot)/2,-depth/2,w,h+foot,depth,col)
    if(!under)s.footprint(xx(0,-depth/2),zz(0,-depth/2),w,depth,yaw)
    if(!under)s.obstacle(xx(0,-depth/2),zz(0,-depth/2),w,depth,yaw)
    if(rise) {
      for(let d of [-1,1])b(0,h+rise/2,-depth/2+d*depth/4,w+.14,.22,Math.hypot(depth/2,rise)+.39,roof,d*Math.atan2(rise,depth/2))
      model.gable(xx(0,-depth/2),h,zz(0,-depth/2),w-.03,rise,depth,col,yaw)
      b(0,h+rise,-depth/2,w+.21,.19,.26,roof)
    }
    b(0,h-.1,.04,w+.07,.23,.36,ash)
    if(!under)b(0,.68-foot/2,.05,w,foot,.19,stone)
    function gable(y,r,cover=lead){
      model.gable(xx(0,-depth/2),y,zz(0,-depth/2),depth,r,w,col,yaw+Math.PI/2)
      for(const d of [-1,1])model.box(xx(d*w/4,-depth/2),y+r/2,zz(d*w/4,-depth/2),Math.hypot(w/2,r)+.19,.18,depth+.22,cover,yaw,-d*Math.atan2(r,w/2))
    }
    return {...f,gable}
  }
  // Buckeridge's former savings bank between the High return and Hare's offices.
  const clerk=range(348.6,344,354.4,351,1,14,12.85,'#b8a688',4.1)
  for(let j=-1;j<=1;j++){
    const u=j*2.03
    for(let y of [2.34,6.71,10.29]){
      clerk.sash(u,y,1.43,2.49,2)
      clerk.arch(u,y+1.23,.77,.31,light)
    }
    clerk.column(u-.94,6.33,.29,.116,.14,11.9,stone)
  }
  clerk.peak(0,12.84,7.32,4.2,ash)
  clerk.sash(0,14.11,1.39,1.84,2,light,.22)
  // St Aldate's postcard in Oxford History's street lamp collection. The
  // centre has three round heads, oriels on brackets and recessed roof lights.
  const hall=range(354.4,351,374.2,395.5,1,15,14.6,ash,4.35)
  const {b,column,sash,arch,line}=hall
  // The OS frontage follows the narrower street line at the northern end.
  for(let j=0;j<17;j++)b(0,-.65+j*.35,.087,hall.w,.323,.143,'#beac8b')
  for(const y of [1.2,5.36,6.28,12.51,14.39]){
    b(0,y,.24,hall.w,.24,.66,light)
    b(0,y-.19,.17,hall.w,.14,.41,stone)
  }
  function civicWindow(u,y,w,h,f,n){
    sash(u,y,w,h,n,light,f)
    for(let j=0;j<n;j++){
      const v=u+((j+.5)/n-.5)*w
      b(v,y,f+.246,.032,h,.052,lead)
      for(let r=1;r<7;r++)b(v,y+(r/7-.5)*h,f+.238,w/n,.024,.035,lead)
    }
    b(u,y+h*.28,f+.29,w,.129,.19,ash)
  }
  for(const side of [-1,1]){
    for(const a of [4.62,11.55,15.33,19.53]){
      const u=side*a
      sash(u,2.63,2.59,2.17,4,light,.14)
      arch(u,3.71,1.38,.46,ash)
      for(let j=-1;j<=1;j++)b(u+j*.65,4.07,.451,.095,1.16,.133,light)
      b(u,.6,.195,1.05,.79,.18,iron)
      for(let j=-3;j<=3;j++)b(u+j*.134,.61,.31,.037,.76,.07,lead)
      if(a>10&&a<22){
        b(u,9.23,.49,3.64,5.66,1.14,ash)
        for(let j=0;j<5;j++)b(u,5.63+j*.16,.39,1.1+j*.59,.18,.48+j*.27,stone)
        civicWindow(u,9.23,2.98,4.59,1.04,4)
        b(u,12.09,.63,3.9,.23,1.43,light)
        hall.peak(u,14.46,3.83,2.25,ash)
        sash(u,13.65,2.35,1.65,3,light,.22)
      }else civicWindow(u,9.28,3.31,4.93,.08,4)
    }
    for(const a of [7.94,20.97]){
      const u=side*a
      column(u,3.1,.31,.41,.31,3.91,stone)
      for(let j=0;j<5;j++)column(u,5.06+j*.19,.35,.54+j*.154,.41+j*.155,.22,light)
      column(u,10.81,.35,1.08,1.08,9.8,ash)
      for(let y of [6.31,12.48,14.46,15.71])column(u,y,.35,1.21,1.21,.26,light)
      for(let d of [-1,1])sash(u+d*.48,7.65,.48,1.47,1,stone,1.32)
      for(let j=-1;j<=1;j++)column(u+j*.69,16.18,.91,.095,.24,.87,stone)
    }
    for(let a of [2.28,6.79,9.22,13.42,17.39,21.06]){
      const u=side*a
      b(u,9.43,.29,.54,6.07,.57,ash)
      for(let y of [6.62,11.93,12.18])b(u,y,.41,.72,.21,.68,light)
    }
    for(let j=0;j<3;j++)column(side*(1.93+j*.19),2.71,.68,.122,.147,4.14,light,10)
    for(let j=0;j<18;j++){
      const u=side*(.26+j*.407)
      b(u,13.45,.19,.133,1.58,.29,light)
      b(u,13.48,.2,.232,.34,.33,light)
    }
  }
  for(let i=0;i<4;i++)b(0,.08+i*.151,1.13-i*.255,3.72,.18,1.23,stone)
  b(0,2.16,.27,3.71,3.73,.42,'#211f1c')
  arch(0,3.91,1.88,.69,light)
  for(let j=-14;j<=14;j++){
    b(j*.121,1.89,.65,.039,2.52,.06,iron)
    column(j*.121,3.23,.65,.01,.057,.23,iron)
  }
  for(let y of [.94,1.56,2.91])b(0,y,.69,3.56,.069,.071,iron)
  for(let d of [-1,1]){
    line(0,6.57,2.1*d,5.35,.75,.22,light)
    column(1.97*d,5.65,.76,.045,.22,1.37,stone)
    for(let j=0;j<6;j++)column(d*(.61+j*.217),5.68-j*.067,.78,.14,.13,.36,light)
  }
  b(0,5.94,.77,.95,.97,.38,stone)
  civicWindow(0,9.29,3.12,4.89,.13,4)
  hall.peak(0,14.4,5.12,3.39,ash)
  for(let i=-1;i<=1;i++)sash(1.15*i,15.14,.84,1.21,1,light,.29)
  column(0,18.29,-2.94,1.46,1.46,2.52,stone)
  column(0,21.34,-2.94,.12,1.79,3.81,lead)
  column(0,23.68,-2.94,.038,.11,1.28,iron)
  // NHLE 1047153. The main hall has a red brick back and originally
  // Collyweston slate, with a single ventilator on the long ridge.
  // The cross profile in the EA surface (E451410) peaks near 23 m;
  // keep the open courts on either side and omit the 1932 extension.
  const tiles='#8c4f3d',colly='#81796a',copper='#718885'
  const main=range(393.61,353.84,427.46,349.37,-1,17.76,15.8,brick,7.24,colly,0,hall.model)
  const service=face(395.94,371.45,429.79,366.98,1,hall.model)
  for(const f of [main,service]){
    for(const y of [3.49,7.51,12.24,15.61])f.b(0,y,.08,f.w,.22,.37,stone)
    for(let i=-3;i<=3;i++){
      const u=i*4.49
      f.b(u-2.03,7.91,.17,.59,15.71,.57,brick)
      for(const y of [2.05,5.56,9.13,13.91])f.sash(u,y,1.86,y===13.91?2.34:1.4,3,ash)
    }
  }
  for(const [y,r,R,h,c] of [[23.17,1.03,1.07,1.37,stone],[23.97,1.24,1.24,.25,ash],[24.63,.83,.83,1.14,iron],[25.23,1.14,1.14,.21,ash],[25.78,.44,1.31,1.01,copper],[26.44,.09,.49,.41,copper],[26.99,.049,.054,.77,iron]])
    main.column(2.49,y,-8.88,r,R,h,c)
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4
    main.column(2.49+.91*Math.cos(a),24.63,-8.88+.91*Math.sin(a),.081,.09,1.34,stone)
  }
  function court(x,z,X,Z,d,h,r,n,side=1,col=brick,roof=tiles){
    const f=range(x,z,X,Z,side,d,h,col,r,roof)
    for(let i=0;i<n;i++){
      const u=f.w*((i+.5)/n-.5)
      for(let y=h-1.64;y>1.18;y-=3.19)f.sash(u,y,1.21,1.66,2,ash)
    }
    return f
  }
  court(367.23,352.96,387.65,347.33,11.79,12.94,3.95,5)
  court(369.37,357.33,393.84,354.03,14.82,13.81,4.06,6,-1,ash)
  court(387.28,369.88,389.05,383.91,7.94,12.41,3.87,4,-1)
  court(389.41,371.19,396.02,370.36,4.77,12.83,1.81,2,1,ash,colly)
  court(389.12,383.98,410.55,381.34,6.37,13.78,3.91,5,1,stone,colly)
  court(408.69,370.03,410.16,381.45,4.88,10.32,2.45,3,1,brick,colly)
  // High Street shop backs: align each long wing with the individual
  // party wall. Keep the passage to Wheatsheaf Yard east of the last.
  // Rear windows and outbuildings are inferred from the 25-inch plots.
  for(const [x,z,X,Z,d,h,r,n,c] of [
    [368.43,335.48,380.32,332.1,3.72,7.54,1.59,3,brick],
    [381.73,338.67,388.15,337.51,5.54,10.36,2.77,2,ash],
    [394.49,329.25,397.77,348.24,5.71,7.91,2.21,5,brick],
    [399.67,328.99,402.54,348.1,4.41,6.21,1.71,5,stone],
    [404.51,328.87,407.74,351.78,4.17,5.67,1.74,6,brick],
    [411.4,328.74,414.72,350.39,5.26,6.38,1.83,5,ash],
    [418.62,328.88,420.5,340.41,3.73,7.74,1.49,3,stone],
    [421.23,327.12,424.32,347.73,3.43,7.56,1.88,5,brick]
  ]){
    const f=court(x,z,X,Z,d,h,r,n,1,c,lead)
    f.b(f.w*.31,h+r,-d*.49,.93,2.73,1.21,brick)
    f.b(f.w*.31,h+r+1.32,-d*.49,1.12,.19,1.49,ash)
    f.b(-f.w*.34,1.27,.12,1.26,2.57,.22,oak)
  }
  // Oxford Inscriptions, Former Public Library: lending Dec 1895,
  // reference Feb 1896. Oxford Heritage Walks 6
  // pp.55–56 records the steps and Bacon quotation. The octagonal
  // return, porch, oriel and three arcade openings follow the Earth
  // oblique from Blue Boar Street and the corresponding EA roof profile.
  const library=range(374,395,383.54,393.83,1,9.91,12.49,ash,0,lead,0,hall.model)
  library.gable(12.49,4.91)
  for(const y of [1.22,5.18,10.34,12.43])library.b(0,y,.15,library.w,.26,.59,light)
  library.sash(-.76,4.46,3.06,2.12,4)
  library.arch(-.76,5.51,1.56,.33,light)
  library.sash(-.76,8.58,2.51,2.71,3)
  for(const u of [-1.62,0,1.62]){
    library.sash(u,11.8,1.28,1.32,1)
    library.arch(u,12.43,.69,.34,light)
  }
  for(const k of [-1,1]){
    library.line(k*4.83,12.52,0,17.44,.17,.31,light)
    library.b(k*1.93,14.19,.18,.38,1.46,.36,stone)
  }
  library.b(0,14.28,.19,3.56,1.33,.34,stone)
  for(let i=-2;i<=2;i++)library.b(i*.66,14.24,.41,.34,.88,.21,light)
  const turret=hall.model,tx=374.73,tz=394.03
  turret.cyl(tx,6.19,tz,1.65,1.65,14.44,ash,8,0,0,.26)
  turret.block(tx,tz,2.91,2.91)
  for(const y of [1.23,6.3,7.03,10.27,10.61,13.43])turret.cyl(tx,y,tz,1.81,1.81,.26,light,8,0,0,.26)
  for(let i=-3;i<=1;i++){
    const a=i*Math.PI/4-.13,x=tx+1.52*Math.sin(a),z=tz+1.52*Math.cos(a)
    const f=face(x-.61*Math.cos(a),z+.61*Math.sin(a),x+.61*Math.cos(a),z-.61*Math.sin(a),1,turret)
    f.sash(0,11.99,.71,1.27,1)
    f.arch(0,12.59,.39,.31,light)
    f.b(0,7.82,.09,.81,.51,.16,stone)
    for(const u of [-.43,0,.43])f.b(u,11.19,.17,.094,.41,.19,light)
  }
  turret.cyl(tx,14.04,tz,.98,1.82,1.18,lead,8)
  turret.cyl(tx,14.97,tz,.19,.98,.72,lead,8)
  turret.cyl(tx,15.74,tz,.069,.23,.89,stone,8)
  // Steps climb east along the wall to a west-facing doorway.
  for(let i=0;i<11;i++){
    const u=-2.26+.344*i,h=.184*(i+1)
    library.b(u,h/2,1.21,.36,h,2.18,stone)
    library.b(u,h,1.21,.39,.09,2.24,light)
    library.b(u,h+.45,2.19,.119,.89,.14,ash)
  }
  library.line(-2.42,1.03,1.39,2.99,2.19,.16,light)
  library.b(2.98,4.23,1.03,3.49,8.52,2.18,ash)
  library.b(2.98,8.56,1.06,3.87,.33,2.51,light)
  library.b(2.98,8.79,.36,4.06,.18,4.27,lead,.49)
  for(let j=-1;j<=1;j++){
    library.b(2.98+j*.89,4.38,2.14,.37,.84,.15,glass)
    library.sash(2.98+j*.93,7.62,.53,.74,1,stone,2.14)
  }
  const portal=face(library.xx(1.23,0),library.zz(1.23,0),library.xx(1.23,2.12),library.zz(1.23,2.12),1,turret)
  portal.b(0,3.42,.067,1.72,2.85,.14,oak)
  portal.arch(0,4.79,.86,.28,light)
  for(const [i,label] of ['STUDIES SERVE FOR','DELIGHT, FOR ORNAMENT,','AND FOR ABILITIES'].entries())
    portal.sign(label,0,6.24-i*.23,.17,2.07,.23,ash,oak)
  turret.block(library.xx(2.98,1.04),library.zz(2.98,1.04),3.32,2.01)
  const oriel=range(383.54,393.83,390.26,393,1,9.67,9.98,ash,0,lead,0,turret)
  oriel.gable(9.98,3.79)
  oriel.sash(0,10.62,2.33,1.24,3)
  for(const k of [-1,1]){
    oriel.sash(k*1.57,3.69,2.64,2.27,3)
    oriel.sash(k*1.65,7.41,2.49,2.83,3)
    oriel.line(k*3.41,9.99,0,13.81,.14,.23,light)
  }
  for(let i=0;i<5;i++)oriel.b(0,5.09+i*.19,.12+i*.08,.74+i*.59,.22,.34+i*.36,stone)
  oriel.b(0,7.42,.69,2.99,3.29,1.57,stone)
  oriel.sash(0,7.47,2.62,2.65,3,light,1.48)
  oriel.b(0,9.19,.86,3.35,.21,1.97,lead)
  const arcade=range(390.26,393,400,391.8,1,9.17,12.76,ash,0,lead,0,turret)
  arcade.gable(12.76,4.32)
  for(const u of [-3.11,0,3.11]){
    arcade.b(u,1.68,.092,2.87,3.5,.22,iron)
    arcade.arch(u,3.4,1.45,.39,light)
    arcade.sash(u,8.39,2.14,3.27,3)
  }
  arcade.b(0,5.51,.14,arcade.w,.28,.61,light)
  arcade.sash(0,13.18,2.84,1.27,4)
  // Barrister's room, then the lower ranges adjoining Ebor House.
  const barrister=range(400,391.8,407.37,390.9,1,10.69,10.14,ash,0,colly,0,turret)
  barrister.gable(10.14,3.64,colly)
  barrister.sash(0,10.92,2.42,1.37,3)
  for(const u of [-1.77,1.77])for(const y of [3.47,7.43])barrister.sash(u,y,2.83,2.31,3)
  barrister.b(-.61,7.32,.53,3.19,3.08,1.22,ash)
  barrister.sash(-.61,7.33,2.92,2.61,4,light,1.17)
  for(let j=0;j<4;j++)barrister.b(-.61,5.12+j*.184,.22+j*.09,.91+.81*j,.21,.54+.31*j,stone)
  barrister.b(-.61,9.01,.58,3.51,.19,1.67,lead)
  const station=range(407.37,390.9,412.32,390.27,1,12.34,10.92,ash,0,colly,0,turret)
  station.gable(10.92,3.49,colly)
  station.sash(0,7.85,3.09,5.23,4)
  station.sash(0,11.57,1.92,1.31,3)
  station.b(0,1.81,.12,2.33,3.61,.23,oak)
  station.arch(0,3.56,1.17,.34,light)
  station.sign('POLICE',0,4.93,.29,2.37,.43,ash,iron)
  const flank=range(412.32,390.27,427,388.48,1,10.61,9.61,ash,3.28,tiles)
  for(let i=-2;i<=2;i++)for(let y of [1.78,4.86,8.04])flank.sash(i*2.87,y,1.57,1.98,2)
  for(const y of [.68,3.11,6.29,9.71])flank.b(0,y,.09,14.71,.23,.46,light)
  court(414.32,378.95,425.77,377.95,4.02,7.62,2.2,3,1,brick,tiles)
  // Window goods and trade lettering illustrate period stock. No individual
  // tenant is inferred for the small plots without directory evidence.
  let display=0
  function shopfront(f,n,paint,label) {
    const k=display++, w=f.w, opening=w-2.21
    const kind=label==='NEW INN'||label==='OLD TOM'?4:k%5
    const stock=['#a96942','#767855','#d7bc80','#a04736','#886244','#bca179','#6c8286']
    f.b(0,1.57,.12,w-.23,3.11,.21,paint)
    f.b(.73,1.54,.24,opening,2.03,.08,'#292a23')
    f.b(0,2.99,.25,w-.21,.58,.36,paint)
    f.b(0,3.32,.32,w-.06,.134,.73,oak)
    f.b(0,2.68,.27,w-.17,.069,.62,'#bf9d5d')
    const labels=['TEAS & COFFEES','HABERDASHERY','STATIONERY','BREAD & CAKES','WINES & SPIRITS']
    if(label || (label===undefined&&k%3!==1))f.sign(label??labels[kind],0,2.995,.452,w-.58,.53,paint,'#e6cc94')
    for(let d of [-1,1]){
      f.b(d*(w/2-.17),1.52,.35,.24,2.98,.39,paint)
      f.b(d*(w/2-.17),2.66,.39,.34,.27,.47,oak)
    }
    const count=Math.max(4,Math.floor(opening/.43))
    for(let shelf=0;shelf<2;shelf++){
      const y=.63+shelf*.68
      f.b(.73,y-.045,.422,opening,.09,.37,oak)
      for(let j=0;j<count;j++){
        const u=.73+opening*((j+.5)/count-.5),t=(k+j+3*shelf)%7,c=stock[t]
        if(kind===4||kind===0){
          const color=kind===4?['#573425','#434832','#31382e'][t%3]:c
          f.column(u,y+.17,.43,.115,.117,.34,color)
          f.column(u,y+.376,.43,kind===4?.042:.134,.116,.08,kind===4?color:oak)
          if(kind===4)f.column(u,y+.47,.43,.044,.044,.12,color)
          f.b(u,y+.175,.542,.137,.128,.013,light)
        }else if(kind===3){
          f.column(u,y+.098,.447,.127,.186,.194,c,9)
          f.column(u,y+.205,.447,.073,.13,.056,'#d7af75',9)
        }else if(kind===1){
          for(let r=0;r<=t%4;r++)f.b(u,y+.063+.12*r,.428,.406,.114,.264,stock[(t+r)%7])
        }else{
          for(let r=-1;r<=1;r++)f.b(u+.117*r,y+.17,.43,.105,.34+.043*((t+r)%3),.211,stock[(7+t+r)%7])
        }
      }
    }
    for(let j=0;j<=n+1;j++)f.b(.73+opening*(j/(n+1)-.5),1.56,.604,.062,2.19,.086,paint)
    f.b(.73,2.16,.6,opening,.073,.114,paint)
    f.b(.73,.52,.51,opening+.22,.14,.36,paint)
    if(k%4===1) {
      for(let j=0;j<13;j++){
        const u=(j-6)*(w-.39)/13,c=j%2?light:['#765044','#455f51'][k%3===0?0:1]
        f.b(u,2.84,.99,(w-.39)/13,.048,1.55,c,.37)
        f.b(u,2.46,1.703,(w-.39)/13,.223,.035,c)
      }
    }
  }
  function terrace(x,z,X,Z,side,widths,heights,shop=false) {
    const total=widths.reduce((a,b)=>a+b,0)
    let p=0
    for(let i=0;i<widths.length;i++){
      const q=p+widths[i]/total,h=heights[i%heights.length]
      const col=[brick,'#ccb99a','#be8065','#e2d4b9','#934a3a','#b4a083'][i%6]
      const f=range(x+(X-x)*p,z+(Z-z)*p,x+(X-x)*q,z+(Z-z)*q,side,11,h,col,2.53,i%4?lead:'#774036')
      const n=Math.max(2,Math.round(f.w/2.75)),paint=[iron,oak,'#324433','#563327'][i%4]
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*f.w/n
        for(let y=h-1.7;y>3.63;y-=3.04)f.sash(u,y,1.31,1.89,2)
        if(!shop&&j)f.sash(u,1.84,1.37,1.83,3)
      }
      if(shop)shopfront(f,n,paint)
      else {
        f.b(.91-f.w/2,.11,.32,1.73,.26,.81,stone)
        f.b(.91-f.w/2,2.85,.29,1.77,.19,.58,ash)
      }
      f.b(.91-f.w/2,1.36,.19,1.28,2.72,.25,oak)
      f.b(.91-f.w/2,1.96,.34,.91,1.01,.13,glass)
      f.b(f.w/2-.66,h+2.53,-5.41,.91,3.17,1.39,brick)
      for(let k of [-1,0,1])f.column(f.w/2-.66,h+4.39,-5.41+k*.47,.14,.186,.63,'#9b583f')
      p=q
    }
  }
  // Oxford Heritage Walks 6 pp.53–55. The bank and gas showrooms on the
  // west side post-date this scene. Lost shop subdivisions are estimates.
  const plaster='#ddd1b9', buff='#c2a379', soot='#54463e', green='#28463d'
  function premises(x,z,X,Z,h,n,floors,col,paint,label,form,depth=12,side=-1){
    const f=range(x,z,X,Z,side,depth,h,col,form==='gable'?3.63:2.29,form==='gable'?'#855744':lead)
    const step=(h-3.48)/floors,pitch=f.w/n
    shopfront(f,n,paint,label)
    const door=.89-f.w/2
    f.b(door,1.39,.28,1.19,2.74,.23,paint)
    f.b(door,1.84,.407,.91,1.32,.048,glass)
    for(let y of [.37,.91])f.b(door,y,.41,.85,.41,.069,oak)
    f.column(door+.41,1.13,.51,.053,.056,.17,'#c89c44')
    f.b(door,.086,.52,1.44,.19,.91,stone)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*pitch
      for(let k=0;k<floors;k++){
        const y=3.46+step*(k+.47),t=step*(k===floors-1?.58:.66)
        const wide=form==='black'||form==='bay'&&!k
        const w=Math.min(pitch*.78,wide?2.79:1.36),fwd=form==='bay'&&!k?.85:0
        if(fwd){
          f.b(u,y,.39,w+.32,t+.48,.99,col)
          f.b(u,y+t/2+.28,.56,w+.56,.14,1.21,lead)
          for(let d of [-1,1])f.line(u+d*w*.35,y-t/2-.23,u+d*w*.35,y-t/2-.73,.55,.15,stone)
        }
        f.sash(u,y,w,t,wide?3:1,light,fwd)
        for(let d of [-1,1])f.b(u,y+d*t*.29,.241+fwd,w,.029,.035,light)
        if(!wide)f.b(u,y,.251+fwd,.034,t,.036,light)
        if(form==='corner'||form==='black'||form==='inn'){
          f.b(u,y+t/2+.17,.18,w+.5,.245,.33,form==='inn'?'#a04e33':ash)
          f.b(u,y+t/2+.16,.34,.24,.34,.12,light)
        }
      }
      if(form==='corner'&&i%2===0){
        f.b(u,h+.66,-1.31,1.57,1.69,1.33,buff)
        f.sash(u,h+.76,1.01,1.08,2,light,-.62)
        f.b(u,h+1.56,-1.31,1.95,.19,1.79,lead)
      }
    }
    if(form==='gable'||form==='inn'){
      f.peak(0,h-.14,f.w,3.47,col)
      f.sash(0,h+1,1.45,1.5,2,light,.26)
      for(let d of [-1,1])f.b(d*(f.w/2-.18),h/2+1.63,.12,.16,h-3.1,.19,form==='inn'?brick:oak)
    }
    if(form==='inn'){
      for(let y of [3.57,6.64,9.87]){
        f.b(0,y,.22,f.w,.25,.53,'#b15d40')
        for(let k=-8;k<=8;k++)f.b(k*.34,y-.21,.22,.17,.24,.31,buff)
      }
      f.b(0,4.17,.29,3.23,.49,.24,'#b15d40')
      f.sign('1897',0,4.17,.431,1.17,.42,'#a95137',light)
    }
    if(form==='parapet'||form==='black'||form==='corner'){
      f.b(0,h+.3,-.11,f.w,.72,.38,col)
      for(let y of [h-.25,h+.66])f.b(0,y,.07,f.w,.14,.53,ash)
    }
    f.b(f.w/2-.72,h+2.28,-depth*.51,.87,3.15,1.61,brick)
    f.b(f.w/2-.72,h+3.74,-depth*.51,1.09,.2,1.86,stone)
    for(let j=-1;j<=1;j++)f.column(f.w/2-.72,h+4.14,-depth*.51+j*.52,.14,.18,.66,'#ac6947')
    return f
  }
  premises(334,346,336.5,353.5,10.86,3,2,plaster,green,'','bay')
  premises(336.5,353.5,338.4,359,9.64,2,2,stone,oak,'','gable')
  premises(338.4,359,340,364,12.23,2,3,brick,iron,'','parapet')
  premises(340,364,342.6,372,10.69,3,2,ash,oak,'','bay',18)
  premises(342.6,372,344.7,377.5,9.9,2,2,plaster,iron,'','gable')
  premises(344.7,377.5,347.6,385.6,12.46,3,3,buff,green,'','parapet')
  premises(347.6,385.6,350,392,10.39,2,2,plaster,oak,'','bay')
  premises(350,392,352.1,398,10.07,2,2,brick,'#502e2a','NEW INN','inn',16)
  // The entrance to New Inn Yard passes below the upper rooms.
  const over=range(352.1,398,353.65,402,-1,10,9.74,brick,2.3,lead,3.64)
  for(let y of [5.53,8.02])over.sash(0,y,1.49,1.77)
  over.sign('NEW INN YARD',0,3.91,.27,4,.39,oak,light)
  // New Inn Yard: Oxford Heritage Walks 6 p.55 and Kelly's p.222,
  // Taylor & Co. cab and omnibus proprietors. The surviving stables
  // are the south side. Infer lost roofs and the office from the 1876
  // plan in Graham fig.5, before the later large north-side premises.
  const stable=range(304.67,416.74,336.63,410.88,-1,5.16,4.91,brick,2.07,lead)
  for(let i=-3;i<=3;i++){
    const u=i*4.47
    stable.b(u,1.43,.08,3.76,2.96,.21,oak)
    for(let j=-7;j<=7;j++)stable.b(u+j*.243,1.43,.21,.028,2.91,.047,iron)
    for(const y of [.38,2.62])stable.b(u,y,.25,3.58,.091,.06,iron)
    stable.b(u,3.87,.14,1.41,1.13,.13,iron)
    for(let j=-2;j<=2;j++)stable.b(u,3.87+j*.204,.22,1.36,.097,.173,stone,.49)
  }
  const office=range(295.37,409.68,295.93,421.83,-1,5.51,6.77,stone,2.67,tiles)
  office.peak(0,6.64,5.33,2.57,brick)
  office.sash(0,7.47,1.21,1.27,2,light,.21)
  for(const u of [-3.86,0,3.86]){
    office.sash(u,5.07,1.43,1.76)
    if(u)office.sash(u,1.67,2.87,1.84,4,oak)
    else office.b(0,1.35,.12,1.67,2.73,.23,oak)
  }
  office.sign('TAYLOR & CO.   •   OMNIBUS OFFICE',0,3.26,.31,10.75,.69,oak,light)
  // Double-height cart entry beneath the link to the stable loft.
  const linkYard=range(296.41,414.01,303.45,413.16,-1,6.88,5.76,brick,1.97,lead,3.65)
  for(const u of [-2.14,2.14]){
    linkYard.sash(u,4.83,1.51,1.14)
    linkYard.line(u-1.52,3.68,u+1.52,5.78,.166,.131,oak)
  }
  linkYard.column(-3.65,1.74,.04,.132,.184,4.11,iron)
  court(295.93,421.83,307.69,420.12,6.74,6.16,1.84,3,-1)
  court(337.17,411.05,342.91,409.33,6.09,5.26,1.97,2,-1)
  court(297.47,406.36,311.52,403.37,9.57,5.33,2.74,4,1,brick,lead)
  court(311.52,403.37,327.8,399.83,6.14,7.37,2.53,5,1,ash)
  court(327.8,399.83,341.64,398.09,9.32,6.02,2.61,4)
  court(297.63,393.08,313.28,389.31,3.99,5.86,2.47,4)
  court(313.28,389.31,332.6,385.34,4.11,6.27,2.21,5,1,stone,lead)
  // Glazed slopes over the narrow workshops behind the carriage sheds.
  // These are separate roofs on the early layout, before the enlarged
  // north range shown as a single building on the city plate.
  const shop=court(313.54,389.32,332.74,385.29,6.56,6.72,1.97,5,-1,brick,lead)
  for(let i=-2;i<=2;i++)shop.b(i*3.71,7.84,-1.62,2.78,.14,2.89,'#778788',.54)
  court(297.13,393.15,312.66,389.67,3.29,4.52,1.23,4,-1,brick,lead)
  const innBack=range(340.85,395.55,342.9,400.53,1,3.39,7.24,brick,1.24,lead)
  innBack.sash(0,5.49,1.59,1.81)
  innBack.b(0,1.36,.12,1.61,2.97,.32,oak)
  innBack.b(0,3.18,.44,2.34,.21,1.16,lead)
  // Rear of the postal buildings and the narrow plots beyond Rochester House.
  court(308.73,430.04,327.52,427.51,3.17,4.38,1.34,5,1,stone,lead)
  court(336.29,418.63,344.61,417.02,3.98,5.71,1.49,2,-1)
  for(const [x,z,X,Z,h] of [[342.32,468.46,347.34,469,8.37],[347.34,469,353.64,469.49,7.23],
    [353.64,469.49,359.81,470.02,7.88],[359.81,470.02,367.51,470.74,8.41]]){
    const f=range(x,z,X,Z,1,6.21,h,x===353.64?ash:brick,2.19,tiles)
    for(const u of [-1.28,1.28]){
      f.sash(u,h-1.48,1.15,1.59)
      if(u>0)f.b(u,1.31,.123,1.09,2.63,.22,oak)
      else f.sash(u,1.64,1.39,1.77)
    }
    f.b(-1.83,h+2.32,-3.33,.83,2.91,1.45,brick)
  }
  premises(353.65,402,355.2,406.6,9.07,2,2,plaster,green,'','plain')
  premises(355.2,406.6,358.75,417.1,12.13,4,3,ash,iron,'','parapet',15)
  // Oxford Heritage Walks 6 p.54 and Kelly's Oxfordshire p.222:
  // the former Unicorn (lodgings), the square house on the Bull site,
  // then the Christ Church boundary. Neither is still an inn in 1897.
  const lodging=s.level(385,407)
  for(const [x,z,X,Z] of [[377.93,402.66,379.79,408.71],[379.79,408.71,381.71,414.93]]){
    const f=range(x,z,X,Z,1,14.46,6.61,plaster,0,lead,0,lodging)
    f.gable(6.61,3.17)
    for(const k of [-1,1]){
      f.line(k*f.w/2,6.61,0,9.78,.14,.16,ash)
      f.sash(k*1.36,4.66,1.32,1.91)
      f.b(k*1.36,5.77,.12,1.63,.18,.29,light)
      if(x>379||k<0)f.sash(k*1.36,1.76,1.47,1.92)
      else{
        f.b(k*1.36,1.41,.14,1.47,2.83,.33,oak)
        f.b(k*1.36,2.98,.28,1.84,.27,.69,light)
      }
    }
    f.sash(0,7.46,1.19,1.29)
    f.b(0,3.29,.05,f.w,.19,.37,ash)
    f.b(0,9.57,-9.37,.89,3.18,1.51,brick)
    for(const k of [-1,1])f.column(0,11.42,-9.37+k*.36,.14,.19,.69,brick)
  }
  const lane=face(377.93,402.66,391.76,398.41,-1,lodging)
  lane.peak(4.51,6.51,4.71,2.58,plaster)
  lane.sash(4.51,7.31,1.11,1.33,2,light,.24)
  for(const u of [-5.34,-2.29,.95,4.37]){
    lane.sash(u,4.72,1.36,1.94)
    if(u===.95)lane.b(u,1.42,.14,1.28,2.84,.31,oak)
    else lane.sash(u,1.74,1.31,1.81)
  }
  const yard=range(393.23,398.81,397.74,398.26,-1,9.77,4.88,brick,1.49)
  yard.sash(0,3.79,1.39,1.24)
  yard.b(0,1.46,.07,3.16,2.91,.19,oak)
  const link=range(386.59,420.12,399.83,416.03,1,5.24,7.64,ash,2.69)
  for(let j=-1;j<=1;j++)for(const y of [1.86,5.23])link.sash(j*3.87,y,1.45,1.86)
  const bull=range(381.71,414.93,385.74,427.96,1,9,9.73,ash,1.87)
  for(let j=-1;j<=1;j++){
    bull.sash(j*4.15,8.04,1.42,1.91)
    if(j)for(let y of [2.16,5.25])bull.sash(j*4.15,y,1.56,2.09)
  }
  bull.b(0,5.29,.57,4.22,3,1.2,ash)
  bull.sash(0,5.27,3.74,2.41,4,light,1.19)
  bull.b(0,6.79,.65,4.61,.21,1.68,lead)
  bull.b(0,1.73,.17,1.85,3.47,.36,oak)
  bull.b(0,3.57,.41,2.39,.24,.83,light)
  bull.b(0,2.67,.36,1.56,.85,.089,glass)
  for(let i=-2;i<=2;i++)bull.b(i*.29,2.67,.42,.041,.85,.067,light)
  const gdn=face(385.74,427.96,394.34,425.3,1,bull.model)
  for(const u of [-2.04,2.04])for(const y of [1.92,5.28,8.04])gdn.sash(u,y,1.42,1.92)
  range(385.74,427.96,386,431,1,.54,2.91,stone)
  for(let j=0;j<15;j++){
    const x=386+j*.714,z=431+j*1.96
    s.box(x,1.36,z,.64,3.11,2.13,stone,.35)
    s.box(x,2.97,z,.83,.23,2.13,light,.35)
    s.block(x,z,1.19,2.02)
  }
  // From the original shop south of the post office down to Pembroke Street.
  premises(366.5,435,368.1,439.3,9.54,2,2,ash,oak,'','plain')
  premises(368.1,439.3,369.7,443.7,8.76,1,2,plaster,green,'OLD TOM','plain')
  premises(369.7,443.7,371.55,448.4,11.45,1,3,soot,oak,'','black')
  premises(371.55,448.4,373.3,453.1,11.45,1,3,soot,iron,'','black')
  premises(373.3,453.1,375.6,459,9.48,2,2,plaster,green,'','parapet')
  // The southern return follows Pembroke Street. Extending the oblique
  // St Aldate’s frontage to its full depth would block the roadway.
  premises(367.51,470.74,377.07,471.93,10.62,3,2,buff,iron,'','corner',8.31,1)
  const shopEnd=range(377.07,471.93,380.8,472.4,1,3.05,10.62,buff,0)
  for(const y of [5.35,8.67])shopEnd.sash(0,y,1.42,2.13)
  shopEnd.b(0,1.69,.18,3.69,3.37,.37,iron)
  shopEnd.b(0,1.74,.36,3.27,2.29,.11,glass)
  shopEnd.b(0,3.41,.22,3.74,.24,.66,ash)
  shopEnd.b(0,10.83,.05,3.74,.61,.46,buff)
  const corner=range(375.6,459,380.8,472.4,-1,1.79,10.62,buff)
  for(let i=-2;i<=2;i++){
    for(let y of [5.35,8.67]){
      corner.sash(i*2.83,y,1.42,2.13)
      corner.b(i*2.83,y+1.18,.21,1.81,.23,.31,ash)
    }
    corner.b(i*2.83,1.65,.19,2.83,3.3,.38,iron)
    corner.b(i*2.83,1.64,.41,2.63,2.24,.09,glass)
    corner.b(i*2.83,1.64,.48,.076,2.27,.08,oak)
  }
  corner.b(0,3.41,.21,14.37,.24,.66,ash)
  corner.b(0,10.83,.05,14.37,.61,.46,buff)
  pembrokeStreet({range,face,court,premises})
  // Rivers' 1879 elevation and Oxford History's c.1905 postcard. The
  // posting clock sits in the arcade. The tower contains the southern door.
  const post=range(358.75,417.1,366.5,435,-1,17,13.52,'#b9a887',2.75)
  // The rear office steps round the western boundary on the city plate.
  const rear=court(330.22,427.31,336.53,441.24,16.15,10.68,2.87,4,1,buff,lead)
  for(let j=-1;j<=1;j++)rear.b(j*4.1,12.34,-4.04,3.14,.15,6.37,'#798587',.34)
  court(329.56,427.26,342.37,425.14,3.58,5.37,1.51,4,1,brick,lead)
  const plinth=-5.8
  for(let y of [5.38,6.16,10.39,12.98,13.44])post.b(0,y,.17,post.w,.23,.52,ash)
  for(let i=0;i<48;i++)post.b((i-23.5)*.4,12.76,.19,.17,.31,.33,light)
  for(let i=0;i<6;i++){
    const u=-2.06+i*2.06
    post.sash(u,11.67,1.21,1.92,1,light)
    post.sash(u,7.63,1.64,2.51,1,stone)
    post.arch(u,8.89,.88,.34,light)
    post.column(u-.98,7.61,.31,.105,.14,2.88,stone)
    for(let y of [6.28,8.89])post.column(u-.98,y,.31,.21,.21,.17,light)
    for(let j=-2;j<=2;j++){
      const x=u+j*.396
      for(let d of [-1,1])post.line(x-.17,5.8,x,5.8+.24*d,.41,.067,light)
    }
  }
  for(let i of [-1.92,.41,5.51,7.84]){
    post.sash(i,3.13,1.94,3.68,2,'#724531')
    post.b(i,4.39,.28,2,.123,.14,oak)
    post.column(i-1.09,3.15,.31,.1,.13,3.91,stone)
  }
  for(let [y,t,w] of [[9.12,18.24,4.93],[14.18,.35,5.21],[18.19,.41,5.28]])post.b(plinth,y,-1.41,w,t,5.34,ash)
  for(let i=-1;i<=1;i++){
    const x=plinth+i*1.31
    post.sash(x,7.58,1.02,2.51,1,light,1.29)
    post.arch(x,8.83,.58,1.62,light)
    post.sash(x,11.76,.94,2.76,1,light,1.3)
    post.sash(x,16.15,.71,1.42,1,stone,1.32)
    post.arch(x,16.86,.46,1.66,stone)
  }
  for(let d of [-1,1]){
    const x=plinth+d*2.28
    post.b(x,9.4,1.29,.43,18.71,.48,stone)
    post.b(x,18.72,1.27,.68,.23,.67,light)
    for(let j=0;j<3;j++)post.column(plinth+d*(1.49+j*.22),1.84,1.51,.104,.128,3.52,'#714d40',10)
  }
  post.b(plinth,1.73,1.36,2.89,3.46,.19,oak)
  post.arch(plinth,3.43,1.53,1.64,light)
  for(let j=-6;j<=6;j++)post.b(plinth+j*.199,1.94,1.49,.05,2.91,.057,iron)
  post.sign('POST OFFICE',plinth,5.54,1.6,4.19,.46,ash,oak)
  const clock=2.97
  post.arch(clock,3.68,1.25,.54,ash)
  post.b(clock,1.99,.27,2.39,3.37,.32,oak)
  post.b(clock,1.48,.51,1.64,.25,.14,iron)
  post.sign('LETTERS',clock,1.92,.56,1.69,.38,oak,light)
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12,x=Math.sin(t),y=Math.cos(t)
    post.line(clock,4.05,clock+x*.68,4.05+y*.68,.66,.195,light)
    if(i%2===0)post.line(clock+x*.54,4.05+y*.54,clock+x*.66,4.05+y*.66,.79,.046,iron)
  }
  post.line(clock,4.05,clock-.38,4.28,.81,.061,iron)
  post.line(clock,4.05,clock+.46,4.39,.81,.048,iron)
  for(let i=-12;i<=39;i++)if(Math.abs(i*.235-clock)>1.21)post.b(i*.235,.72,.94,.041,1.33,.04,iron)
  for(let y of [.32,1.24])for(let u of [-.57,6.73])post.b(u,y,.94,4.76,.062,.071,iron)
  parishFront(s,range,face)
  towerHill(s,range,face)
  // No. 83 was a grocer's. The literary souvenir trade belongs to a later date.
  const alice=range(404,659,404.4,666,-1,12,6.33,'#d1ba97',3.16)
  alice.peak(0,6.2,6.96,3.33,ash)
  alice.sash(0,7.24,1.46,1.55)
  alice.b(0,4.77,.36,3.26,2.49,.97,ash)
  alice.sash(0,4.82,2.7,1.73,3,light,.83)
  for(let d of [-1,1]){
    alice.b(1.89*d,4.8,.28,.72,2.44,.86,ash)
    alice.sash(1.85*d,4.81,.61,1.61,1,light,.58)
  }
  const red='#80372b'
  alice.b(0,1.66,.17,6.87,3.32,.33,red)
  alice.b(-2.31,1.39,.4,1.3,2.68,.14,oak)
  alice.sash(-2.3,1.89,1,1.22,2,red,.42)
  alice.sash(.84,1.54,4.44,2.09,5,red,.33)
  alice.sign('GREENGROCER',0,3.01,.66,6.59,.5,red,light)
  for(let i=0;i<12;i++) {
    const u=.82+(i-5.5)*.342
    alice.column(u,.87,.73,.13,.13,.41,['#ad7744','#af9684','#768069'][i%3])
    alice.column(u,1.11,.73,.111,.14,.072,oak)
  }
  // Plot breaks follow the 25-inch plan, including Cambridge, Speedwell
  // and Thames streets. Lower St Aldate's predates the municipal clearance.
  // Historic England 1047154, SP 51404 05834. No. 82 shares the stack.
  const next=range(404.4,666,405,675,-1,12,6.33,'#d1ba97',3.16)
  for(let i of [-1,1]) {
    next.peak(i*2.24,6.12,4.2,2.48,light)
    next.sash(i*2.24,6.97,1.62,1.48,3,oak,.24)
    next.sash(i*2.24,4.48,2.51,1.62,4)
    next.sash(i*2.24,1.63,2.83,1.87,4,oak)
    s.box(399,9.25,666+i*.58,.74,4.33,.74,brick,.785)
  }
  next.b(0,1.35,.22,1.32,2.71,.25,oak)
  terrace(405,675,407,690,-1,[8,7],[8.4,9.17],true)
  terrace(409,699,413,748,-1,[7,6,5,9,6,4,8],[8.3,6.71,7.6,6.23,8.17])
  terrace(414,754,419,800,-1,[8,7,5,8,7,6,5],[9.45,6.26,9.17,7.5],true)
  terrace(419,807,422,859,-1,[8,9,6,5,7,5,6,8],[8.9,7.61,10.38,7.3])
  terrace(423,867,426,911,-1,[9,5,7,11,5,6],[7.51,8.06,6.9,9.12],true)
  terrace(424,680,432,777,1,[9,6,8,10,5,9,5,7,6,8,5,7,12],[8.3,7.91,6.46,9.07,7.16])
  terrace(433,782,438,834,1,[7,8,5,6,6,9,7],[8.35,7.31,7.77,9.01])
  terrace(438,840,440,888,1,[6,5,8,11,8,10],[7.5,8.61,6.85,9.3],true)
  // The yards on the east side stop at the mill stream. Coordinates
  // are wall corners on the OS sheet, not extensions of the shop plots.
  function yardRange(x,z,X,Z,d,h,n,col){
    const f=range(x,z,X,Z,1,d,h,col,d*.27,lead)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*f.w
      f.sash(u,h-1.31,1.24,1.4,3,ash)
      if(j%3===0&&h>5.6){
        f.b(u,1.48,.085,2.74,2.96,.15,oak)
        for(let k=-4;k<=4;k++)f.b(u+.29*k,1.47,.19,.027,2.9,.055,stone)
        for(const y of [.41,2.52])f.b(u,y,.22,2.7,.13,.077,iron)
      }
    }
    for(const end of [-1,1]){
      const u=end*(f.w/2+.08)
      f.b(u,h*.51,-d*.5,.25,h*.58,d*.64,oak)
      for(let i=-3;i<=3;i++)f.b(u+end*.15,h*.51,-d*(.5+i*.085),.076,h*.57,.044,iron)
      f.b(u+end*.17,h*.51,-d*.5,.12,.11,d*.64,stone)
      f.b(u+end*.18,h+.41,-d*.5,.11,.73,1.19,glass)
    }
  }
  yardRange(436,687,482,681,11.5,6.32,9,stone)
  yardRange(450,713,480,709,6.7,4.1,6,brick)
  yardRange(444,733,502,727,3.1,3.26,11,brick)
  yardRange(452,741,484,738,5,4.05,7,stone)
  yardRange(436,753,497,750,3.35,3.28,10,brick)
  yardRange(464,776,491,776,8.86,6.3,6,ash)
  yardRange(443,791,481,791,7.1,5.74,7,brick)
  yardRange(444,821,468,821,7.4,6.18,5,stone)
  yardRange(458,859,483,856,11.07,6.44,6,brick)
  yardRange(455,873,491,871,5.88,4.39,6,stone)
  yardRange(476,904,490,881,9.2,5.22,4,brick)
  yardRange(456,920,456,897,12,6.06,4,brick)
  for(const [z,Z,x,X] of [[703,733,510,500],[744,792,496,487],[808,876,486,497]]){
    const m=Math.round((Z-z)/2)
    for(let j=0;j<m;j++){
      const u=x+(j+.5)*(X-x)/m,v=z+(j+.5)*(Z-z)/m
      s.box(u,.86,v,.38,1.74,2.19,brick,Math.atan2(X-x,Z-z))
      s.box(u,1.76,v,.53,.12,2.21,ash,Math.atan2(X-x,Z-z))
      s.block(u,v,.38,2)
    }
  }
  const old=range(426,911,427,918,-1,14,8.33,'#d5c5a5',3.07)
  const dolphin=range(441,888,442,900,1,15,8.25,brick,3.24)
  for(const [f,title] of [[old,'OLD ANCHOR'],[dolphin,'DOLPHIN & ANCHOR']]){
    for(let j=-1;j<=1;j++)for(let h of [1.81,5.58])f.sash(j*f.w*.306,h,1.25,1.82)
    f.b(0,1.33,.28,1.61,2.71,.29,oak)
    f.sign(title,0,3.53,.45,f.w-.28,.83,iron,light)
  }
  const toll=range(427,918,427.6,923,-1,6.3,3.36,'#e4d7bb',1.7)
  toll.sash(-1,1.85,1.62,1.87)
  toll.b(1.18,1.31,.12,1.13,2.64,.24,oak)
  // 1820s three-arch masonry bridge, and the iron girder span of 1888.
  const ax=z=>432+.086*(z-900)
  function bridge(z1,z2,stoneSpan) {
    const s=deck
    const len=z2-z1,z=(z1+z2)/2
    s.box(ax(z),-.31,z,12.4,.68,len+.22,stoneSpan?stone:iron,.086)
    for(const d of [-1,1]){
      const x=ax(z)+d*6.04
      s.box(x,.52,z,.46,1.03,len+.16,stoneSpan?stone:iron,.086)
      s.box(x,1.08,z,.61,.16,len+.24,ash,.086)
      for(let k=z1;k<z2;k+=2)s.block(ax(k+1)+d*6.04,k+1,.51,2)
      for(let k=z1;k<=z2;k+=(stoneSpan?len/3:len/2)) {
        s.box(ax(k)+d*6,.54,k,.78,1.38,1.14,ash,.086)
        s.box(ax(k)+d*6,1.27,k,.93,.19,1.27,light,.086)
      }
    }
    if(!stoneSpan)return
    for(let i=0;i<3;i++){
      const centre=z1+(i+.5)*len/3
      for(let j=0;j<24;j++){
        const t=(j+.5)/12-1, v=centre+t*len/6,drop=3.24-2.65*Math.sqrt(1-t*t)
        s.box(ax(v),-.32-drop/2,v,12.36,drop,len/72+.018,stone,.086)
        for(let d of [-1,1])s.box(ax(v)+6.22*d,-drop,v,.12,.62,len/72-.014,ash,.086)
      }
    }
    for(let i=0;i<=3;i++){
      const v=z1+i*len/3
      s.box(ax(v),-2.77,v,12.44,5.28,1.27,stone,.086)
      for(let d of [-1,1])s.cyl(ax(v)+d*6.22,-2.35,v,.81,.9,3.85,stone,6)
    }
  }
  bridge(922,962,true)
  bridge(982,996,false)
  // Continuous rails on the raised deck, including the island approach.
  for(const k of [-1,1]){
    deck.box(ax(959)+k*.61,.047,959,.106,.04,74.3,iron,.086)
    deck.box(ax(959)+k*.63,.071,959,.045,.011,74.3,lead,.086)
  }
  // Folly island. The round castellated house sits at its upstream end.
  // The former 1844 toll house was George Harris's punt office by 1907.
  // South Oxford History, Folly Bridge toll house, 1907 caption and
  // Vellum Book p.231. The fascia and lateral lights are interpretations.
  const hire=range(431.3,968.6,430.59,960.39,1,4.73,3.58,ash,1.53,lead,0,deck)
  for(const k of [-1,1]){
    hire.sash(k*2.51,1.65,2.12,1.78,3,oak)
    hire.b(k*3.89,1.79,.08,.29,3.51,.24,light)
    hire.b(k*4.14,1.74,-2.38,.108,1.87,2.36,oak)
    hire.b(k*4.23,1.74,-2.38,.08,1.65,2.12,glass)
    for(let j=-1;j<=1;j++)hire.b(k*4.29,1.73,-2.38+j*.56,.077,1.66,.067,light)
    hire.b(k*4.29,1.73,-2.38,.077,.085,2.21,light)
  }
  hire.b(0,1.19,.14,1.31,2.49,.23,oak)
  hire.b(0,1.73,.28,1.04,1.16,.06,glass)
  hire.b(0,3,.22,7.91,.68,.25,'#344742')
  hire.sign('G. HARRIS   ·   PUNTS FOR HIRE',0,3,.36,7.77,.57,'#344742',light)
  hire.b(2.71,5.06,-2.21,.76,2.01,.75,brick)
  hire.b(2.71,6.09,-2.21,.94,.18,.92,ash)
  const folly=range(425.4,963,409,964,1,13,7.23,brick,2.38)
  for(let i=-2;i<=2;i++)for(let y of [2,5.21])folly.sash(i*3.33,y,1.4,1.78)
  const back=face(folly.xx(-8.2,-13),folly.zz(-8.2,-13),folly.xx(8.2,-13),folly.zz(8.2,-13),-1,folly.model)
  for(const u of [-6.4,-3.2,0,3.2,6.4]){
    back.sash(u,5.21,1.27,1.76)
    if(u)back.sash(u,1.88,1.34,1.61)
    else back.b(0,1.13,.11,1.36,2.55,.24,oak)
  }
  for(const k of [-1,1]){
    for(const v of [-3,-6.5,-10]){
      folly.b(k*8.2,5.18,v,.19,1.96,1.61,light)
      folly.b(k*8.31,5.18,v,.1,1.72,1.36,glass)
      folly.b(k*8.38,5.18,v,.058,1.74,.074,light)
      folly.b(k*8.38,5.18,v,.058,.081,1.38,light)
      folly.b(k*8.31,4.22,v,.36,.135,1.84,ash)
    }
    folly.b(k*6.33,9.34,-6.5,.86,2.72,1.54,brick)
    folly.b(k*6.33,10.68,-6.5,1.11,.19,1.77,ash)
    for(let j=-1;j<=1;j++)folly.column(k*6.33,11.09,-6.5+j*.48,.13,.16,.72,brick)
  }
  const landing=range(447,967,471,968,-1,10,5.83,stone,2.36)
  for(let j=-2;j<=2;j++){
    landing.sash(j*4.5,4.22,2.08,1.81,3)
    landing.b(j*4.5,1.41,.15,3.15,2.81,.22,oak)
    for(const d of [-1,1])landing.b(j*4.5+d*.98,1.48,.3,.13,2.93,.11,iron)
  }
  landing.b(0,3.04,.23,24,.21,.44,ash)
  for(let j=-1;j<=1;j++){
    landing.b(j*2.8,1.66,-10.1,2.56,3.2,.24,oak)
    landing.b(j*2.8,4.49,-10.1,1.56,1.49,.24,glass)
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const v=-2-j*3
      landing.b(12*d,3.8,v,.35,2.21,1.67,light)
      landing.b(12.2*d,3.8,v,.13,1.98,1.45,glass)
      landing.b(12.28*d,3.8,v,.05,2.03,.075,ash)
      landing.b(12.28*d,4.08,v,.05,.07,1.49,ash)
    }
    for(let j=0;j<6;j++)landing.b(d*12,6.01+j*.38,-5,.17,.39,9.6-j*1.6,stone)
  }
  // Revetment, mooring posts and the narrow stepped landing on the backwater.
  for(const [a,b,A,B] of [[368,963,425,960],[367,977,403,978],[404,984,430,985],[446,987,476,988],[476,988,480,970]]){
    const quay=face(a,b,A,B,1,deck)
    quay.b(0,-3.04,0,quay.w+.17,2.94,.87,stone)
    quay.b(0,-1.59,0,quay.w+.23,.235,1.09,ash)
    for(let i=1;i<quay.w;i+=4.09)quay.column(i-quay.w/2,-1.25,0,.116,.142,.52,iron)
  }
  for(let j=0;j<9;j++)deck.box(449,-1.58-.188*j,962.97-j*.53,4,.29,.55,stone)
  const island=s.level(383,969)
  island.cyl(383,5.22,969,7.07,7.07,10.6,ash,18)
  s.block(383,969,13.3,13.3)
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,x=383+7*Math.sin(a),z=969+7*Math.cos(a)
    island.box(x,10.92,z,1.23,.83,.53,ash,a)
    if(i%2===0)for(const y of [2,5.31,8.43])island.box(x,y,z,1.21,1.83,.18,glass,a)
  }
  for(let i of [-1,1]){
    island.cyl(382+i*5.61,6.03,973,1.81,1.81,12.26,stone,8)
    island.cyl(382+i*5.61,12.68,973,2,2,.72,ash,8)
  }
}
