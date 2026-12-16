import {parishFront} from './parish.js'
import {aldatesLine} from '../../survey/southRoads.js'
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
        if((d<0?[474,517,566,645,695,751,803,863,907]:[400,604,665,779,837,906]).some(y=>Math.abs(v-y)<3.8))continue
        const width=v<478?(d>0?8.6:5.9):v<511?(d>0?10:4.4):v<630?6:v<783?2.5:2
        const slab=(off,h,w,len,col)=>s.box(u+d*off*Math.cos(a),h/2-.025,v-d*off*Math.sin(a),w,h,len,col,a)
        const flags=Math.ceil(width/1.28)
        for(let k=0;k<flags;k++)slab(4.91+(k+.5)*width/flags,.156,width/flags-.014,L/N-.019,['#afa591','#b1a792','#a89e8b','#b5aa95'][(i+j+3*k)%4])
        slab(4.74,.178,.305,L/N-.013,'#98907e')
        if(i%16===6) {
          slab(4.44,.082,.31,.67,iron)
          for(let k=-2;k<=2;k++)s.box(u+d*4.44*Math.cos(a)+k*.113*Math.sin(a),.067,v-d*4.44*Math.sin(a)+k*.113*Math.cos(a),.32,.021,.033,lead,a)
        }
      }
    }
  }
  function range(x,z,X,Z,side,depth,h,col,rise=0,roof=lead,under=0) {
    const w=Math.hypot(X-x,Z-z), dx=(X-x)/w,dz=(Z-z)/w
    const yaw=Math.atan2(-dz*side,dx*side)
    const xx=(u,f)=>(x+X)/2+side*(u*dx-f*dz), zz=(u,f)=>(z+Z)/2+side*(u*dz+f*dx)
    const model=s.level(xx(0,0),zz(0,0))
    function b(u,y,f,l,t,d,c,a=0){model.box(xx(u,f),y,zz(u,f),l,t,d,c,yaw,0,a)}
    function line(u,y,v,Y,f,r,c){model.beam(xx(u,f),y,zz(u,f),xx(v,f),Y,zz(v,f),r,c)}
    function column(u,y,f,r,R,H,c,n=8){model.cyl(xx(u,f),y,zz(u,f),r,R,H,c,n)}
    function sign(text,u,y,f,l,t,c,ink){model.sign(text,xx(u,f),y,zz(u,f),l,t,c,ink,yaw)}
    function sash(u,y,l,t,n=2,c=light,f=0){
      b(u,y,f+.079,l+.22,t+.2,.18,c)
      b(u,y,f+.193,l,t,.068,glass)
      b(u,y-t/2-.13,f+.21,l+.45,.16,.41,c)
      for(let i=1;i<n;i++) b(u+l*(i/n-.5),y,f+.25,.072,t,.09,c)
      b(u,y+t*.1,f+.25,l,.083,.09,c)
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
    function gable(y,r){
      model.gable(xx(0,-depth/2),y,zz(0,-depth/2),depth,r,w,col,yaw+Math.PI/2)
      for(const d of [-1,1])model.box(xx(d*w/4,-depth/2),y+r/2,zz(d*w/4,-depth/2),Math.hypot(w/2,r)+.19,.18,depth+.22,lead,yaw,-d*Math.atan2(r,w/2))
    }
    return {b,line,column,sash,sign,peak,arch,w,gable}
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
  range(387,355,391,384,1,42,16.1,stone,6.4)
  for(const x of [398,418,433])s.cyl(x,22.8,366,1.06,1.06,5.3,stone,8)
  const flank=range(374,395,439,387,1,9,13.53,ash,3.01)
  for(let i=-7;i<=7;i++)for(let y of [2.6,7.32,11.58])flank.sash(i*4.14,y,2.11,3.18,3)
  // Window goods and trade lettering illustrate period stock. No individual
  // tenant is inferred for the small plots without directory evidence.
  let display=0
  function shopfront(f,n,paint,label) {
    const k=display++, kind=k%5, w=f.w, opening=w-2.21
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
  function premises(x,z,X,Z,h,n,floors,col,paint,label,form,depth=12){
    const f=range(x,z,X,Z,-1,depth,h,col,form==='gable'?3.63:2.29,form==='gable'?'#855744':lead)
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
  for(let y of [5.1,8.02])over.sash(0,y,1.49,1.77)
  over.sign('NEW INN YARD',0,3.99,.25,4,.53,oak,light)
  premises(353.65,402,355.2,406.6,9.07,2,2,plaster,green,'','plain')
  premises(355.2,406.6,358.75,417.1,12.13,4,3,ash,iron,'','parapet',15)
  // Former Unicorn and Bull, then the Christ Church boundary wall.
  const unicorn=range(378,404.5,381.6,416,1,12,7.69,plaster,3.27)
  for(let u of [-3,3]){
    unicorn.peak(u,7.55,6,3.51,plaster)
    unicorn.sash(u,8.52,1.19,1.31,2,light,.23)
    for(let d of [-1,1]){
      unicorn.sash(u+d*1.3,5.39,1.26,1.98,2)
      if(u!==-3||d!==1)unicorn.sash(u+d*1.3,2.08,1.4,2.12,2)
    }
  }
  unicorn.b(-1.7,1.56,.14,1.59,3.15,.31,oak)
  unicorn.b(-1.7,3.19,.25,2.01,.19,.74,ash)
  const bull=range(381.6,416,386,430,1,9,9.73,ash,1.87)
  for(let j=-1;j<=1;j++){
    bull.sash(j*4.15,8.04,1.42,1.91)
    if(j)for(let y of [2.16,5.25])bull.sash(j*4.15,y,1.56,2.09)
  }
  bull.b(0,5.29,.57,4.22,3,1.2,ash)
  bull.sash(0,5.27,3.74,2.41,4,light,1.19)
  bull.b(0,6.79,.65,4.61,.21,1.68,lead)
  bull.b(0,1.73,.17,1.85,3.47,.36,oak)
  bull.sign('BULL INN',0,3.54,.46,3.45,.46,green,light)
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
  premises(375.6,459,380.8,472.4,10.62,6,2,buff,iron,'','corner',17)
  // Return of the white-brick corner premises down Pembroke Street.
  const corner=range(380.8,472.4,363.6,471.3,1,.51,10.62,buff)
  for(let i=-2;i<=2;i++){
    for(let y of [5.35,8.67]){
      corner.sash(i*3.17,y,1.42,2.13)
      corner.b(i*3.17,y+1.18,.21,1.81,.23,.31,ash)
    }
    corner.b(i*3.17,1.65,.19,2.96,3.3,.38,iron)
    corner.b(i*3.17,1.64,.41,2.63,2.24,.09,glass)
    corner.b(i*3.17,1.64,.48,.076,2.27,.08,oak)
  }
  corner.b(0,3.41,.21,17.31,.24,.66,ash)
  corner.b(0,10.83,.05,17.31,.61,.46,buff)
  // Rivers' 1879 elevation and Oxford History's c.1905 postcard. The
  // posting clock sits in the arcade. The tower contains the southern door.
  const post=range(358.75,417.1,366.5,435,-1,17,13.52,'#b9a887',2.75)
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
  parishFront(s,range)
  // Church and collegiate ranges either side of Beef Lane.
  const parish=range(342,507,379,503,1,15,9.72,stone,5.8)
  for(let i=-2;i<=2;i++){
    parish.sash(i*6.48,4.55,2.39,4.55,3)
    parish.arch(i*6.48,6.8,1.21,.31,ash)
    parish.b(i*6.48-3,3.91,.21,.78,7.83,1.34,stone)
  }
  const steeple=s.level(340.5,499.5)
  const tower=range(340,495,341,504,-1,9.7,16.24,stone)
  for(let h of [4,10,15.8])steeple.box(335.6,h,500,10.3,.36,9.83,ash,-.101)
  for(let j of [-1,1]){
    tower.sash(j*1.2,12.68,1.48,3.6,2,stone)
    for(let k of [-1,1])steeple.cyl(335.6+j*4.15,17.21,500+k*4.04,.04,.73,3.26,ash,4)
  }
  steeple.cyl(335.6,22.97,500,.12,4.95,13.54,lead,8)
  steeple.cyl(335.6,30.36,500,.04,.07,1.91,iron)
  steeple.box(335.6,30.62,500,1.32,.086,.08,iron)
  function college(x,z,X,Z,d,h,n){
    const f=range(x,z,X,Z,-1,d,h,ash,2.77)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*f.w
      for(let y=2.37;y<h-1;y+=3.69)f.sash(u,y,2.31,2.24,3)
      if(i%2===0) {
        f.b(u,h+2.81,-d/2,.71,3.25,1.53,stone)
        f.b(u,h+4.43,-d/2,.97,.22,1.68,ash)
      }
    }
    f.b(0,4.37,.11,f.w,.25,.53,light)
    return f
  }
  const alm=college(391,521,394,562,11,7.02,10)
  for(let i=-4;i<=4;i+=2)alm.peak(i*4.11,6.89,7.27,3.52,ash)
  for(let u of [-13,12])alm.b(u,1.67,.33,1.45,3.34,.33,oak)
  terrace(393,568,397,595,-1,[7,6,7,7],[8.43,9.39,8.15])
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
  alice.sign('GROCER',0,3.01,.66,6.59,.5,red,light)
  for(let i=0;i<12;i++) {
    const u=.82+(i-5.5)*.342
    alice.column(u,.87,.73,.13,.13,.41,['#ad7744','#af9684','#768069'][i%3])
    alice.column(u,1.11,.73,.111,.14,.072,oak)
  }
  terrace(397,595,400,642,-1,[6,9,7,8,10,7],[7.6,11.11,10.81,8.62],true)
  // Plot breaks follow the 25-inch plan, including Cambridge, Speedwell
  // and Thames streets. Lower St Aldate's predates the municipal clearance.
  terrace(402,650,404,659,-1,[9],[8.82],true)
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
  for(const [x,z,d] of [[398,645,90],[404,695,92],[414,751,78],[420,863,98],[424,906,67]]){
    for(let side of [-1,1]) terrace(x-d,z+side*4+4,x-13,z+side*4,-side,[6,8,6,4,7,8,4,6,8],[6.4,7.18,6.3])
  }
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
  // Folly island. The round castellated house sits at its upstream end.
  const folly=range(427,963,409,964,1,13,7.23,brick,2.38)
  for(let i=-2;i<=2;i++)for(let y of [2,5.21])folly.sash(i*3.33,y,1.4,1.78)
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
