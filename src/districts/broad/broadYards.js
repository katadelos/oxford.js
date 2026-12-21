import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// Rear footprints on the 25-inch plan. The old wall line cuts across the
// long plots behind Broad. Service doors, sash layouts and finishes inferred.
export function broadYards(s){
  const stone='#baa88b',brick='#9e6148',pale='#dacdb0',tile='#735447',slate='#595858'
  function run(x,z,X,Z){
    const a=(x+X)/2,b=(z+Z)/2
    return [placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
  }
  function wing(x,z,X,Z,d,h,r,c=stone){
    const [f,w]=run(x,z,X,Z),roof=c===brick?tile:slate
    masonry(f,0,h/2-.44,0,w,h+.88,d,c,0,c===brick?'brick':'rubble')
    f.block(0,0,w,d)
    f.gable(0,h,0,w,r,d,c)
    f.box(0,h+r,0,w+.24,.16,.23,roof)
    const n=Math.max(1,Math.round(w/3.12))
    for(const k of [-1,1]){
      f.box(0,h+r/2,k*d/4,w+.11,.14,Math.hypot(r,d/2)+.17,roof,0,0,k*Math.atan2(2*r,d))
      f.box(0,h-.04,k*d/2,w+.17,.16,.31,pale)
      const a=placed(f,0,k*d/2,k===1?0:Math.PI,0)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        for(let j=0;j<Math.floor(h/2.85);j++){
          const y=1.72+2.91*j
          if(j===0&&i===0){
            a.box(u,1.04,.077,1.45,2.39,.17,'#534537')
            a.box(u,2.26,.117,1.74,.18,.26,stone)
            for(const v of [.54,1.67])a.box(u,v,.182,1.45,.1,.09,'#362f29')
          }else{
            a.box(u,y,.08,1.23,1.59,.19,pale)
            a.box(u,y,.19,1.07,1.41,.055,'#394346')
            a.box(u,y,.224,.053,1.41,.046,pale)
            a.box(u,y,.224,1.07,.082,.046,pale)
            a.box(u,y-.82,.15,1.43,.136,.38,stone)
          }
        }
      }
    }
    if(h>5){
      f.box(w/2-.65,h+r-.38,0,.87,2.88,.69,brick)
      f.box(w/2-.65,h+r+1.1,0,1.04,.19,.85,stone)
      for(const u of [-.22,.22])f.cyl(w/2-.65+u,h+r+1.43,0,.119,.15,.57,brick,7)
    }
  }
  function wall(x,z,X,Z,h){
    const [f,w]=run(x,z,X,Z)
    masonry(f,0,h/2-.4,0,w,h+.8,.73,'#aa9981')
    f.box(0,h,0,w+.12,.17,.87,pale)
    f.block(0,0,w,.73)
  }
  // Northgate back ranges and the narrow strip north of the graveyard.
  wing(276.5,102.86,292.97,100.13,6.27,8.66,2.32)
  wing(283.27,94.21,284.12,98.51,5.27,6.74,1.83,brick)
  wing(288.62,96.37,301.06,94.16,3.87,9.07,1.73)
  wing(297.22,96.43,299.36,106.71,7.87,8.84,2.29,brick)
  wing(278.29,109.43,294.96,107.87,5.93,6.24,1.65)
  wall(278.79,113.46,304.53,110.44,3.38)
  // Two yards and a projecting section of the city wall.
  wing(302.14,98.51,313.28,97.3,5.42,6.42,1.91,brick)
  wing(305.24,102.27,306.01,108.07,3.26,3.21,1.17)
  wing(317.88,89.44,320.19,101.12,3.74,6.11,1.52)
  wing(337.17,89.91,338.58,104.86,4.69,6.29,1.9,brick)
  wing(304.51,112.79,334.97,109.88,4.91,5.77,1.86)
  wall(303.51,109.78,318.07,108.34,4.02)
  wall(318.07,108.34,321,105.54,4.02)
  wall(321,105.54,323.72,107.43,4.02)
  wall(323.72,107.43,339.51,105.96,4.02)
  wing(342.94,89.84,342.44,104.91,4.49,7.93,1.54)
  wing(346.66,89.8,346.48,99.21,3.23,6.16,1.31,brick)
  wing(342.85,107.02,349.34,105.76,3.45,4.12,1.29)
  wing(358.13,90.31,359.05,104.41,4.08,6.24,1.6)
  wing(361.38,99.83,371.92,98.84,4.37,4.37,1.41,brick)
  wing(375.42,89.11,376.06,99.22,3.76,6.16,1.42)
  wing(379.52,96.99,393.35,94.19,4.26,5.97,1.46)
  wing(396.22,90.61,403.01,89.13,3.43,7.22,1.2,brick)
  wall(351.56,105.24,373.66,101.29,2.72)
}
