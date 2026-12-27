import {face,run,shell,opening,pi,sides,trim,iron} from '../../architecture/range.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {thruppTrees} from './thruppMargins.js'

// Canal Yard, c.1900. OS 25-inch plots 40–41 east of bridge 221.
// NHLE 1290391, SP48351 15909 (1988): five windows in two heights,
// thatched rubble, brick repairs, timber lintels and plain-tile stable.
// Manifest Design Workshop 17108(RE)001 Rev A (2018), pp.2–3:
// mill and miller's house converted to three cottages by the mid C19.
// Omit the later rear additions. Rear lights and exact bay widths inferred.
// Rear square interpreted as a covered well. Stable roof simplified to a gable.
// EA DSM/DTM E448250–400 N215860–980 gives ridges c.8–9 m and
// c.4–5 m over the low sheds at the drawbridge.
const reed='#92815f',stone='#c2b499',timber='#534237',brick='#985938'
const tile='#7d6050',lime='#e1decf',green='#526452'

function reedRoof(f,w,d,h,r){
  for(const k of sides){
    const a=k*Math.atan2(2*r,d)
    f.box(0,h+r/2,-d/2+k*d/4,w+.56,.39,Math.hypot(r,d/2)+.62,reed,0,0,a)
    f.box(0,h+r-.23,-d/2+k*.28,w+.64,.48,.99,'#ab976b',0,0,a)
    f.box(0,h-.12,-d/2+k*(d/2+.18),w+.58,.33,.42,'#877550',0,0,a*.51)
  }
}

function planks(f,x,w,h,c=green,panels=false){
  const z=f.cut?.(x,h/2,w,h)??.045
  for(let i=0;i<7;i++)f.box(x+(i-3)*w/7,h/2,z,w/7-.006,h,.085,c)
  for(const k of sides){
    f.box(x+k*(w/2+.066),h/2,.035,.142,h,.19,timber)
    if(panels){
      for(const v of [.19,.51,.84])f.box(x+k*.23*w,h*v,z+.06,w*.37,h*.245,.051,'#4b4134')
    }else f.box(x-.16,h*(.5+k*.33),z+.066,w*.59,.056,.045,iron)
  }
  f.box(x,h+.095,.045,w+.49,.19,.29,timber)
  f.box(x,.045,.11,w+.34,.15,.49,trim)
  f.ball(x+w*.34,.99,z+.091,.049,.049,.05,iron)
}

function light(f,x,y,n){
  const w=n===3?1.45:1.15,h=1.09
  opening(f,x,y,w,h,n,2,lime)
  f.box(x,y+.63,.082,w+.51,.155,.244,timber)
  for(const k of sides)for(let i=0;i<8;i++){
    const b=i%2?.21:.13
    f.box(x+k*(w+b)/2,y+(i-3.5)*.135,.037,b,.129,.086,brick)
  }
}

function chimney(f,x,y){
  f.box(x,y,-3.56,1.04,2.33,.78,stone)
  f.box(x,y+1.04,-3.56,1.01,1.22,.76,brick)
  for(const v of [1.41,1.62])f.box(x,y+v,-3.56,1.18,.13,.92,brick)
  for(const k of sides)f.cyl(x+k*.224,y+1.95,-3.56,.129,.172,.59,'#a56849',10)
}

function cottages(){
  const line=run(-2649.5,-9418.67,-2663.5,-9400)
  function house(x,X,h,r){
    const f=face(line,(x+X)/2,0)
    f.w=X-x
    shell(f,7.13,h,r,stone,reed)
    const back=face(f,0,-9.55,pi)
    reedRoof(f,f.w,7.13,h,r)
    back.box(0,1.37,-1.21,f.w,3.41,2.42,stone)
    back.box(0,3.76,-1.22,f.w+.06,.17,3.09,tile,0,0,.45)
    back.block(0,-1.21,f.w,2.42)
    for(const k of sides)opening(back,k*f.w*.29,1.35,1.1,1.09,2,2,lime)
    planks(back,0,.94,2.07)
    return f
  }
  // The long face looks into the yard, the outshuts towards the railway.
  const left=house(-line.w/2,.08,4.53,3.86)
  for(const x of [-4.93,-.68,3.96])light(left,x,3.44,x<0?2:3)
  for(const x of [-4.23,2.46])light(left,x,1.36,x<0?3:2)
  planks(left,-1.01,1.02,2.08)
  const right=house(.08,7.28,4.96,3.96)
  for(const x of [-1.26,2.31]){
    light(right,x,3.67,2)
    light(right,x,1.46,3)
  }
  planks(right,-2.87,.98,2.19,timber,true)
  planks(right,.45,1.01,2.14)
  chimney(left,-5.27,8.2)
  chimney(left,1.67,8.29)
  chimney(right,-2.96,8.78)
  chimney(right,3.01,8.75)
  for(const k of sides){
    const end=face(line,k*line.w/2,-3.56,k*pi/2)
    light(end,.98,3.54,2)
  }
  // The mapped stable and three small rear service yards.
  const stable=face(line,9.47,0)
  stable.w=4.38
  shell(stable,7.04,4.04,2.57,stone,tile)
  planks(stable,.77,1.44,2.16,timber)
  stable.box(-.86,3.07,.028,1.27,1.46,.067,'#ab9577')
  stable.box(-.86,3.88,.049,1.56,.18,.202,timber)
  for(const x of [-7.36,11.65]){
    const fence=face(line,x,-16.49)
    fence.box(0,.46,0,.24,1.84,13.88,stone)
    fence.box(0,1.39,0,.34,.11,13.98,trim)
    fence.obstacle(0,0,.24,13.88)
  }
  for(const x of [-5.75,-2.46,.83,4.12,8.96]){
    const shed=face(line,x,-21.22)
    shed.w=3.12
    shell(shed,2.48,2.03,.81,brick,tile)
    planks(shed,0,.96,1.81,timber)
  }
  const well=face(line,-4.2,-16)
  well.cyl(0,.2,0,.82,.82,1.22,stone,12)
  well.cyl(0,.81,0,.91,.91,.13,trim,12)
  well.cyl(0,.89,0,.71,.71,.045,timber,12)
  well.obstacle(0,0,1.66,1.66)
  for(const x of [-11.58,-4.84,1.33]){
    line.box(x,.15,4.56,.19,1.83,9.02,stone)
    line.box(x,1.08,4.56,.28,.13,9.05,trim)
    line.obstacle(x,4.56,.19,9.02)
  }
  for(const x of [-6.79,.81,4.13,10.24]){
    path([line.point(x,0),line.point(x,9.43)],1.25)
  }
  path([line.point(-11.6,9.43),line.point(5,9.43),[-2667,-9398]],1.44)
}

// Cherwell canal appraisal §7.16.4 identifies the company buildings
// opposite the wharf. Bridge 221, Geograph 30481 (2001): low red
// brick gable, pale bargeboards and loft hatch. Other openings inferred.
function bridgeStores(){
  const shed=run(-2711.72,-9447.22,-2718.04,-9440.86)
  shell(shed,3.75,2.18,1.53,brick,'#746958')
  const end=face(shed,shed.w/2,-1.875,pi/2)
  for(const k of sides)end.beam(k*2.04,2.16,.106,0,3.89,.106,.163,lime)
  end.box(0,2.17,.106,4.01,.139,.162,lime)
  end.box(0,2.8,.115,.77,.86,.142,lime)
  end.box(0,2.8,.19,.61,.73,.067,iron)
  planks(end,0,1.48,1.98,timber)
  opening(shed,0,1.36,1.18,.77,2,1,lime)
  const stores=run(-2705.25,-9446.87,-2693.66,-9437.52)
  const rear=shell(stores,3.67,2.61,1.92,stone,tile)
  for(const x of [-5.48,2.14])planks(stores,x,1.67,2.21)
  for(const x of [-2.43,5.35]){
    opening(stores,x,1.53,1.26,1.07,2,2,lime)
    opening(rear,-x,1.77,1.13,.63,2,0,timber)
  }
  const shed2=run(-2690.8,-9456.4,-2684.67,-9451.96)
  shell(shed2,2.37,2.08,1.12,brick,tile)
  planks(shed2,1.62,1.24,1.84,timber)
  const bank=run(-2716.11,-9426.8,-2707.92,-9420.35)
  const land=shell(bank,5.98,2.91,1.9,stone,'#64615d')
  planks(land,0,2.57,2.51,timber)
  for(const x of sides)opening(bank,x*3.1,1.67,1.19,.98,2,2,lime)
  const wing=run(-2724.31,-9435.42,-2716.12,-9426.83)
  const side=shell(wing,2.76,2.3,1.09,brick,tile)
  for(const x of sides)planks(side,x*3.03,2.01,2.03,timber)
}

export function thruppEast(g){
  cottages()
  bridgeStores()
  parcel([[-2721,-9437],[-2707,-9450],[-2690,-9437],[-2705,-9423]],gravel)
  parcel([[-2663,-9400],[-2670,-9405],[-2654,-9426],[-2648,-9420]],lawn)
  thruppTrees(g,[['alder',-2705.8,-9455,10.3],['ash',-2682,-9445,8.9],['maple',-2671.3,-9397.1,6.63]])
}
