import {districtPlan} from '../../architecture/districtPlan.js'
import {framedSash} from '../../core/sash.js'
import {hallFront} from '../../union/hallFront.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// 25-inch OS: the rear courts between the St Mary's College gate and Shoe
// Lane. The front range north of the lane is continued from unionWest.
// EA roof bands constrain the eaves; sash layouts and finishes inferred.
export function innEast(s){
  districtPlan(s,'central/innEast',drawDistrict)
}

export function drawDistrict(s){
  const ash='#c6ae8a',brick='#98553e',cream='#e5d5b7',oak='#51402e',glass='#3f494c'
  const slate='#585456',iron='#373737',tile='#87543f',both=[-1,1]
  function line(x,z,X,Z){
    const a=(x+X)/2,b=(z+Z)/2
    return [placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
  }
  function wall(x,z,X,Z,h,c){
    const [f,w]=line(x,z,X,Z)
    masonry(f,0,h/2-.38,0,w,h+.76,.39,c,0,c===brick?'brick':'rubble')
    f.block(0,0,w,.4)
    f.box(0,h,0,w+.07,.15,.53,ash)
  }
  function range(x,z,X,Z,d,h,r,c,slates=slate){
    const [f,w]=line(x,z,X,Z)
    const bond=c===brick?'brick':'rubble'
    masonry(f,0,h/2-.41,d/2+.08,w,h+.82,d-.16,c,0,bond)
    f.street=hallFront(f,w,h,c,bond)
    f.block(0,d/2,w,d)
    for(const k of both){
      f.gable(k*(w/2-.1),h,d/2,.2,r,d,c)
      f.box(0,h+r/2,d/2+k*d/4,w+.18,.166,Math.hypot(d/2,r)+.29,slates,0,0,k*Math.atan2(2*r,d))
      f.box(0,h-.08,d/2+k*d/2,w+.21,.19,.28,iron)
      f.box(0,.38,d/2+k*d/2,w,.65,.19,ash)
    }
    f.box(0,h+r,d/2,w+.29,.17,.231,tile)
    return f
  }
  function light(f,u,y,w=1.08,h=1.64,v=0){
    if(!v&&f.street)return f.street.light(u,y,w,h)
    framedSash(f.box,u,y,v,w,h,glass,cream,ash,3,4,v>0?1:-1)
  }
  function door(f,u,c=oak){
    f.box(u,1.31,-.073,1.44,2.67,.18,ash)
    f.box(u,1.25,-.181,1.19,2.5,.13,c)
    for(const k of both)for(const y of [.62,1.69]){
      f.box(u+k*.257,y,-.26,.47,.918,.06,'#332a26')
      f.box(u+k*.257,y,-.296,.38,.853,.05,c)
    }
    f.box(u,2.35,-.26,1.09,.253,.061,glass)
    f.box(u,2.72,-.19,1.7,.17,.6,cream)
    f.ball(u+.399,1.12,-.35,.065,.067,.068,'#b38741')
  }
  function stack(f,u,v,h){
    f.box(u,h,v,1.24,2.77,.87,brick)
    f.box(u,h+1.29,v,1.47,.175,1.06,ash)
    for(const d of both)f.cyl(u+.29*d,h+1.7,v,.151,.182,.68,tile)
  }
  // Low rubble outbuilding immediately south of Frewin's western entrance.
  const stable=range(181.2,246.88,167.81,251.34,3.62,5.95,1.56,ash,tile)
  for(const u of [-5.4,-2.72,0,2.72,5.4]){
    light(stable,u,4.61,.876,1.12)
    if(u===0)door(stable,u)
    else light(stable,u,1.74,.93,1.32)
  }
  stack(stable,-5.81,1.87,7.21)
  wall(159.06,250.49,167.74,247.59,2.27,ash)
  wall(160.29,254.62,182.16,247.55,2.23,brick)
  wall(170.9,261.1,183.56,257.42,1.97,ash)
  const shed=range(174.63,256.63,169.82,258.06,2.23,2.88,.93,brick)
  door(shed,-1.21)
  light(shed,1.12,1.54,.87,1.06)
  // The side lane between the two frontage blocks leads to this workshop.
  const rear=range(171.03,267.61,184.38,263.5,4.61,4.31,1.63,brick,tile)
  for(const u of [-5.31,-2.73,0,2.73,5.31]){
    if(u===0)door(rear,u,'#465344')
    else light(rear,u,2.38,1.58,2.17)
    light(rear,u,2.41,1.39,1.96,4.61)
  }
  stack(rear,5.68,2.37,5.73)
  wall(165.18,269.79,171.47,267.69,1.71,brick)
  wall(167.26,273.31,183.86,268.16,1.98,ash)
  const store=range(173.26,271.64,185.94,268.02,5.14,4.82,1.88,ash)
  for(const u of [-4.75,-1.56,1.56,4.75]){
    if(u===-1.56)door(store,u)
    else light(store,u,2.32,1.34,2.23)
    light(store,u,2.83,.89,1.47,5.14)
  }
  wall(176.1,276.45,187.48,273.36,1.94,brick)
  wall(178.93,285.72,189.42,283.38,2.19,ash)
  const back=range(188.69,280.98,178.2,283.84,4.42,5.67,1.91,brick)
  for(const u of [-3.71,-1.239,1.239,3.71]){
    light(back,u,4.17)
    if(u===1.239)door(back,u)
    else light(back,u,1.5,.97,1.24)
  }
  // Short northern return of Shoe Lane. The open yard between the two
  // buildings narrows towards the rear of the end house.
  // HE 1322814, RCHM 127. No.20, stuccoed brick and Welsh slate.
  // A single upper sash. Shutters and the plain lower opening are
  // inferred before the modern shop fitting recorded in 1972.
  const north=range(171.76,287.87,169.33,281.63,8.41,6.25,2.43,'#d9c9b1')
  light(north,-1.6,1.94,2.18,1.91)
  door(north,1.48,'#364a43')
  light(north,0,4.69,1.41,1.81)
  for(const k of both){
    north.box(k*1.17,4.69,-.034,.69,1.99,.161,'#4b5848')
    for(let i=-6;i<=6;i++)north.box(k*1.17,4.69+i*.131,-.131,.56,.089,.082,'#394537',0,0,.31)
  }
  north.box(0,3.07,-.132,5.81,.29,.42,oak)
  stack(north,-2.39,3.96,8.46)
  const corner=range(175.83,298.34,171.76,287.87,4.91,7.23,1.82,brick)
  for(const u of [-4.16,-1.39,1.39,4.16]){
    light(corner,u,5.32,1.17,2.04)
    if(u===-1.39)door(corner,u)
    else light(corner,u,1.98,1.45,2.11)
    light(corner,u,5.34,1.09,1.67,4.91)
  }
  stack(corner,4.35,2.42,8.95)
  const end=placed(corner,-5.6,2.45,Math.PI/2,0)
  for(const y of [1.94,5.27])light(end,0,y,1.71,1.83)
  const lane=range(190.78,293.51,180.41,296.85,4.71,5.69,1.89,ash)
  for(const u of [-3.77,-1.24,1.24,3.77]){
    light(lane,u,4.36,1.02,1.36)
    if(u===1.24)door(lane,u)
    else light(lane,u,1.66,1.08,1.49)
  }
  stack(lane,-4.28,2.22,7.32)
  const wing=range(182.94,287.23,188.83,285.54,5.9,6.38,2.15,brick)
  for(const u of [-1.44,1.44])light(wing,u,4.52)
}
