import {placed} from '../../core/placement.js'

// The original school and yard ranges on the 25-inch plan, before
// St Peter's interwar courts. Roof heights follow the surviving ridges.
// Yard doors, joinery and the interiors visible through lights are inferred.
export function innBacks(s){
  const D=[-1,1],brick='#9d5e45',tile='#70453b',gold='#c6ab78',cream='#e3d2ac'
  const pale='#d1ba92',ash='#af9779',oak='#583e2e',glass='#3a4645',lead='#4d5150',iron='#293634'
  function frame(x,z,X,Z){
    const a=(x+X)/2,b=(z+Z)/2
    return [placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
  }
  function light(p,u,y,w,h,n,v=0,trim=cream){
    const dir=v===0?-1:1
    p.box(u,y,v,w+.23,h+.32,.18,trim)
    p.box(u,y,v+dir*.113,w,h,.09,glass)
    for(let j=1;j<n;j++)p.box(u+w*(j/n-.5),y,v+dir*.192,.087,h,.131,trim)
    p.box(u,y+h*.13,v+dir*.192,w,.091,.125,trim)
    for(let j=-2;j<=2;j++)p.box(u,y+h*j*.184,v+dir*.171,w,.025,.039,ash)
    p.box(u,y-h/2-.144,v+dir*.18,w+.47,.159,.39,pale)
    p.box(u,y+h/2+.167,v+dir*.139,w+.44,.17,.31,ash)
  }
  function door(p,u,w,h,v=0){
    const dir=v===0?-1:1
    p.box(u,h/2,v,w+.41,h+.33,.23,pale)
    p.box(u,h/2,v+dir*.167,w,h,.151,oak)
    for(let i=-3;i<=3;i++)p.box(u+i*w/8,h/2,v+dir*.25,.024,h,.025,'#3c3027')
    for(const y of [.49,h-.57])p.box(u,y,v+dir*.282,.86*w,.081,.064,iron)
    p.box(u,h+.18,v+dir*.19,w+.77,.27,.61,cream)
    p.box(u,.074,v+dir*.37,w+.49,.17,.78,ash)
    p.ball(u+w*.31,1.17,v+dir*.35,.056,.071,.049,gold)
  }
  function shell(A,B,d,h,r,c,roof){
    const [p,w]=frame(...A,...B)
    p.box(0,h/2-.69,d/2,w,h+1.38,d,c)
    p.block(0,d/2,w,d)
    for(const k of D){
      p.gable(k*(w/2-.13),h,d/2,.26,r,d,c)
      p.box(0,h+r/2,d/2+k*d/4,w+.12,.163,Math.hypot(d/2,r)+.23,roof,0,0,k*Math.atan2(2*r,d))
      p.box(0,h,d*(k+1)/2,w,.171,.227,lead)
      p.box(0,.36,d*(k+1)/2,w,.74,.23,ash)
      p.cyl(k*(w/2-.27),h/2,-.16,.067,.067,h,lead,8)
    }
    p.box(0,h+r,d/2,w+.27,.18,.254,ash)
    return [p,w]
  }
  function stack(p,u,v,h,count=3){
    p.box(u,h-.41,v,1.41,3.12,.86,brick)
    p.box(u,h+1.13,v,1.63,.225,1.01,ash)
    for(let j=0;j<count;j++){
      const x=u+(j-(count-1)/2)*.447
      p.cyl(x,h+1.61,v,.145,.181,.8,tile,9)
      p.cyl(x,h+2.01,v,.209,.209,.111,brick,9)
    }
  }
  // The long 1897 range behind Hannington Hall. Its courtyard elevation
  // is inferred from the masonry and transoms of the adjoining hall.
  const [hall,width]=shell([97.2,253.3],[120.5,296.8],9.87,10.41,3.67,pale,lead)
  for(const x of [-22.94,-9.51,9.51,22.94]){
    hall.box(x,5.29,-.14,.71,10.71,.34,cream)
    for(const y of [.69,9.94])hall.box(x,y,-.224,.93,.42,.55,cream)
  }
  for(const y of [.81,5.15,9.83,10.32,11.19])hall.box(0,y,-.116,width,.213,.47,cream)
  hall.box(0,10.74,.064,width,.93,.51,pale)
  for(let j=.25;j<width;j+=.41)hall.box(j-width/2,10.092,-.251,.18,.25,.23,ash)
  for(const x of [-20.61,-16.27,-12.04,-6.49,-3.23,0,3.23,6.49,12.04,16.27,20.61]){
    light(hall,x,7.42,2.12,3.35,3)
    if(x===0||Math.abs(x)===16.27)door(hall,x,1.83,3.43)
    else light(hall,x,2.93,2.13,2.93,3)
    for(const y of [2.61,7.14])light(hall,x,y,1.62,2.24,2,9.87,ash)
  }
  for(const k of D){
    const end=placed(hall,k*width/2,4.94,-k*Math.PI/2,0)
    for(const u of [-2.23,2.23])for(const y of [2.78,7.19])light(end,u,y,2.09,2.86,3)
    light(end,0,11.38,1.15,1.33,2)
    for(const u of [8.66,21.34])stack(hall,k*u,4.91,13.44)
  }
  // L-shaped ranges on the inside bend of Bulwarks Lane. Keep the
  // north side of the long playground wall clear for the High School.
  const [school,L]=shell([52.09,230.15],[65.3,244.61],8.19,10.27,4.29,brick,tile)
  for(let i=-2;i<=2;i++){
    const x=i*3.67
    for(const y of [3.18,7.66])light(school,x,y,2.27,3.42,3)
    if(i===0)door(school,x,1.56,2.68,8.19)
    else light(school,x,3.31,2.14,3.19,3,8.19)
    light(school,x,7.65,2.14,3.22,3,8.19)
    school.box(x-1.71,4.91,-.162,.44,9.79,.51,ash)
    school.box(x-1.71,9.83,-.24,.53,.26,.63,cream)
  }
  for(const y of [1.21,5.29,9.95])school.box(0,y,-.13,L,.21,.35,pale)
  stack(school,6.84,4.08,14.91)
  const [returnWing]=shell([52.2,229.34],[65.61,222.12],8.98,10.15,4.13,brick,tile)
  for(const x of [-5.31,-1.81,1.81,5.31])for(const y of [2.86,7.46])light(returnWing,x,y,2.19,3.24,3)
  stack(returnWing,-5.83,4.51,14.51)
  const [wing]=shell([71.41,229.29],[92.57,220.09],12.03,9.78,3.95,brick,lead)
  for(let j=-2;j<=2;j++){
    for(const y of [2.56,7.23]){
      if(y===2.56&&!j)door(wing,0,2.22,3.24,12.03)
      else light(wing,j*4.08,y,2.61,3.23,3,12.03)
      light(wing,j*4.08,y,2.18,2.87,3)
    }
  }
  stack(wing,8.08,6.02,13.68)
  const [annex]=shell([77.67,205.3],[90.83,199.46],12.82,6.65,2.59,ash,lead)
  for(const u of [-5.33,-1.89,1.86,5.31]){
    light(annex,u,4.66,1.69,2.16,2)
    if(u===1.86)door(annex,u,1.42,2.6)
    else light(annex,u,1.71,1.53,1.82,2)
  }
  const [shed]=shell([67.24,219.7],[73.73,216.96],3.91,2.64,1.47,brick,tile)
  door(shed,-1.66,1.87,2.17,3.91)
  light(shed,1.28,1.62,1.43,1.01,2,3.91)
  const [store]=shell([79.47,221.25],[89.88,216.78],2.57,3.15,.93,brick,lead)
  for(const u of [-3.68,-.94,1.79,3.86])light(store,u,2.07,1.21,1.26,2)
  function wall(A,B,h){
    const [f,w]=frame(...A,...B)
    f.box(0,h/2-.53,0,w,h+1.06,.41,brick)
    f.box(0,h,0,w+.11,.17,.58,pale)
    f.block(0,0,w,.41)
    const n=Math.ceil(w/5.21)
    for(let j=0;j<=n;j++){
      const u=w*(j/n-.5)
      f.box(u,h/2-.33,0,.55,h+.78,.62,brick)
      f.box(u,h+.08,0,.72,.19,.76,ash)
    }
  }
  wall([43.59,233.9],[52.13,223.45],1.83)
  wall([52.13,223.45],[77.14,205.98],1.83)
  wall([44.5,244.1],[54.86,248.18],1.44)
  wall([65.62,245.15],[80.51,237.54],1.17)
  // West side of the lane opposite the Cramer range.
  const [shop]=shell([80.38,267.98],[93.12,281.78],6.84,6.71,2.24,brick,lead)
  for(const x of [-7.35,-3.68,0,3.68,7.35]){
    if(x===0)door(shop,x,2.32,2.97)
    else light(shop,x,1.89,1.68,1.83,2)
    light(shop,x,4.91,1.55,1.88,2)
  }
  stack(shop,-7.41,3.41,8.88,2)
}
