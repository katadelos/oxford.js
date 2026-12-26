import {surveyPoint} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'
// Floating clubhouses on the north bank of the Isis. Individual liveries and
// berths are interpretations of period photographs of the rowing reach.
export function barges(s){
  const honey='#ad774b',pale='#e7dbc0',coal='#272826',gold='#d1a859'
  function berth(x,z,yaw){
    const c=Math.cos(yaw),d=Math.sin(yaw)
    function point(u,y,v){return [x+c*u-d*v,y-3.65,z+d*u+c*v]}
    const b=(u,y,v,w,h,l,col,tilt=0)=>s.box(...point(u,y,v),w,h,l,col,-yaw,0,tilt)
    function post(u,y,v,r,h,col){s.cyl(...point(u,y,v),r,r,h,col,8)}
    function rod(u,y,v,U,Y,V,r,col){s.beam(...point(u,y,v),...point(U,Y,V),r,col)}
    function hull(length,width,h,color){
      for(let i=0;i<36;i++){
        const a=(i+.5)/18-1,t=Math.pow(Math.abs(a),6),w=width*(1-.81*t)
        b(a*length/2,h*.35+t*.14,0,length/36+.01,h*1.16,w,color)
        b(a*length/2,h*.93+t*.14,0,length/36+.01,.065,w+.06,honey)
        for(const side of [-1,1])b(a*length/2,h*.77+t*.14,w*.5*side,length/36+.01,.056,.055,gold)
      }
    }
    function ground(u,v){
      const [a,,b]=point(u,0,v)
      return surveyPoint(...world(a,b))[2]+64-54.86
    }
    return {b,post,rod,hull,ground}
  }
  const colors=['#264231','#682e29','#2c3a54','#6f4a33','#2d403d','#333242']
  // Moor parallel to the surveyed north bank, with room for the
  // gangplanks between each gunwale and the meadow path.
  const club=i=>berth(604+23*i,1053.5+23*i*.793,.67)
  for(let i=0;i<6;i++){
    const {b,post,rod,hull}=club(i)
    const paint=colors[i],length=i%2?18:16
    hull(23,5.5,.88,paint)
    b(0,2,0,length,2.38,4.42,paint)
    b(0,3.26,0,length+.87,.22,5.02,pale)
    b(0,3.4,0,length+.69,.08,4.83,honey)
    for(const side of [-1,1]){
      for(const height of [1.06,1.53,2.96,3.14])b(0,height,side*2.24,length,.076,.096,gold)
      for(let j=-5;j<=5;j++){
        const u=j*length/11,w=length/11
        b(u,2.25,side*2.248,w-.19,1.29,.097,pale)
        b(u,2.25,side*2.31,w-.33,1.13,.055,'#425051')
        b(u,2.25,side*2.35,.053,1.17,.057,pale)
        b(u,2.54,side*2.35,w-.33,.052,.056,pale)
        b(u,1.31,side*2.225,w-.24,.28,.079,honey)
        post(u,3.91,side*2.32,.039,1,coal)
      }
      for(const y of [3.67,4.38])b(0,y,side*2.32,length+.3,.055,.054,coal)
      for(let k=-2;k<=2;k++)post(k*length*.232,4.65,side*2.17,.048,2.46,pale)
      if(i%3!==1)for(let j=-16;j<=16;j++)b(j*length/33,6.03,side*1.19,length/33+.01,.064,2.55,j%2?paint:pale,side*.21)
      b(side*length*.5,1.95,0,.16,2.17,1.27,honey)
      for(let j=0;j<8;j++)b(side*(length/2+.15+j*.21),3.24-j*.31,1.1,.3,.082,1.18,pale)
      post(side*11,0,-10,.13,3.4,honey)
      rod(side*10,.86,-1.8,side*11,1.31,-10,.045,coal)
      for(let n=0;n<3;n++)post(side*11,1.25+n*.07,-10,.17,.06,pale)
    }
    post(-9.81,4.57,0,.049,7.62,pale)
    for(let j=0;j<11;j++)b(-9.75+j*.18,7.73,.17*Math.sin(j*.53),.2,1.04-j*.075,.055,paint)
  }
  // Landing ladders, gangplanks and mooring piles stand independently of
  // the sloping banks. The toe of each ramp sits at the barge gunwale.
  for(let i=0;i<6;i++){
    const {b,post,rod,ground}=club(i)
    const end=Math.max(.15,ground(-8.85,-12.2)+.06)
    const slope=(end-.9)/9.6
    for(let j=0;j<32;j++)b(-8.85,.9+slope*j*.30,-2.7-j*.30,1.28,.087,.29,honey,Math.atan(slope))
    for(const d of [-1,1]){
      const u=-8.85+d*.62
      for(let j=0;j<5;j++)post(u,1.36+j*slope*2.35,-2.7-j*2.35,.048,1,coal)
      rod(u,1.86,-2.7,u,end+.96,-12.1,.049,coal)
      rod(u,.81,-2.7,u,end-.09,-12.1,.11,coal)
      post(u,end-.75,-12,.093,1.64,coal)
    }
  }
  // POX0204077 and POX0070097. Leave the open water off the
  // landing steps clear of the turning circle of the moving punts.
  for(let j=0;j<6;j++){
    const {b}=berth(445.14+j*1.76,959.42,1.565)
    const paint=j%3===0?'#33493d':'#62422c'
    b(0,.024,0,6.13,.127,1.27,honey)
    for(const k of [-1,1]){
      b(0,.193,k*.648,6.21,.373,.073,paint)
      b(0,.397,k*.648,6.26,.046,.102,honey)
      b(k*3.068,.186,0,.062,.342,1.29,paint)
      b(k*2.749,.383,0,.673,.062,1.31,honey)
    }
    for(let k=-1;k<=1;k++)b(k*1.346,.29,0,.287,.067,1.28,pale)
    for(let i=-6;i<=6;i++)b(i*.382,.109,0,.063,.066,1.173,'#795438')
  }
}
