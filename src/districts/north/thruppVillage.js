import * as T from 'three'
import {thruppTrees} from './thruppMargins.js'
import {parcel,path,gravel,clay,pasture} from '../../landscape/cover.js'
import {facade} from '../../core/facade.js'
import {framedSash,casements} from '../../core/sash.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,pi,sides} from '../../architecture/range.js'

// Canal Road c.1900. OS 25-inch, parcel 33 and Boat (P.H.) at Thrupp
// Cross. EA 1 m DSM/DTM E448050–140 N215770–850: the inn ridge rises
// about 9 m, the cottage ridges 6, 7 and 5.6 m along the bend.
const stone='#bba885',ashlar='#d5c4a1',slate='#535960',tile='#68554a'
const glass='#374348',cream='#eee4cd',iron='#373631',oak='#624636',ivy='#294238'

function range(f,w,d,h,r,roof=slate,returns=false){
  // At the bend the neighbours close in on the rear. Keep the street
  // plane straight, stepping only the concealed ends at the party walls.
  const steps=returns?6:1
  for(let i=0;i<steps;i++){
    const z=(i+.5)*d/steps
    const left=returns?z*.214:0,right=returns?z*.28:0
    const x=(left-right)/2,width=w-left-right
    const start=i*d/steps+(i===0?.16:0)
    const end=(i+1)*d/steps-(i===steps-1?.16:0)
    masonry(f,x,h/2-.66,-(start+end)/2,width,h+1.32,end-start,stone)
    f.block(x,-z,width,d/steps)
  }
  const rear=face(f,0,-d,pi)
  for(const p of [f,rear]){
    p.cut=facade(p,p===rear&&returns?w-2.1:w,h,-1.32,(...args)=>masonry(p,...args,stone))
    p.box(0,h-.09,.087,w,.13,.19,iron)
  }
  if(r)pitch(f,0,h,-d/2,w,d,r,roof,stone)
  return rear
}

function chimney(f,x,y,z,n=2){
  const w=.41*n+.16
  masonry(f,x,y-.07,z,w,1.93,.65,'#975742',0,'brick')
  for(const h of [.58,.8])f.box(x,y+h,z,w+.14,.13,.8,'#7b4836')
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.41
    f.cyl(u,y+1.12,z,.138,.172,.53,'#b57852',10)
    f.cyl(u,y+1.37,z,.16,.16,.08,'#8f573a',10)
    f.cyl(u,y+1.416,z,.11,.11,.02,iron,10)
  }
}

function windowAt(f,x,y,w=1.1,h=1.07,sash=false){
  const depth=f.cut?.(x,y,w,h)??.032
  const frame=sash?framedSash:casements
  frame(f.box,x,y,0,w,h,glass,cream,ashlar,sash?3:4,sash?4:3,1,depth)
  f.box(x,y+h/2+.084,.022,w+.45,.155,.17,oak)
}

function entrance(f,x,paint,wide=false){
  const w=wide?1.28:.89,h=wide?2.43:1.98
  const z=f.cut(x,h/2+.1,w,h)
  f.box(x,h/2+.1,z,w,h,.064,{inset:paint})
  for(const k of sides){
    f.box(x+k*(w/2+.037),h/2+.1,.023,.09,h,.12,cream)
    for(const y of [.51,1.11]){
      f.box(x+k*w*.225,y,z+.043,w*.38,.505,.043,iron)
      f.box(x+k*w*.225,y,z+.065,w*.334,.458,.045,paint)
    }
    const top=h-1.37
    f.box(x+k*w*.218,1.425+top/2,z+.056,w*.375,top,.035,{inset:glass})
    f.box(x+k*w*.218,1.425+top/2,z+.076,w*.375,.035,.047,paint)
  }
  f.box(x,h+.18,.022,w+.45,.16,.17,oak)
  f.box(x,.048,.101,w+.26,.134,.436,ashlar)
  f.ball(x+w*.36,1.05,z+.115,.049,.049,.049,'#bd9958')
}

// NHLE 1290394, SP4806915804, and CAMRA 157107 frontage photograph.
// Cherwell, Hampton Gay, Shipton-on-Cherwell and Thrupp appraisal,
// §§9.2.7, 10.5: the former Axe had slate before the concrete tiles.
// Restore the blocked left doorway. Sign and joinery conjectural.
function boatInn(){
  const f=run(-2939.4,-9307.9,-2926.75,-9297.55)
  const main=face(f,-3.18,0)
  const back=range(main,f.w-6.36,6.36,6.22,2.84,slate)
  for(const k of sides){
    windowAt(main,k*2.27,4.83,1.06,1.74,true)
    windowAt(back,k*2.27,4.83,1.06,1.74,true)
    chimney(main,k*((f.w-6.36)/2-.52),9.08,-3.18)
  }
  entrance(main,-2.27,ivy,true)
  windowAt(main,2.27,1.77,1.17,1.92,true)
  main.sign('THE BOAT INN',0,3.42,.078,3.66,.53,ivy,'#ead39c')
  for(const x of [-4.55,4.55])main.cyl(x,3.04,.124,.056,.056,6.22,iron,9)

  const bar=face(f,(f.w-6.36)/2,0)
  range(bar,6.36,6.36,4.74,0)
  // Hip over the lower bar, dying into the gable of the taller inn.
  const pts=[[-3.18,4.74,.1],[3.3,4.74,.1],[3.3,4.74,-6.46],
    [-3.18,4.74,-6.46],[-3.18,7.08,-3.18],[.17,7.08,-3.18]]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  geo.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5])
  const planes=geo.toNonIndexed()
  planes.computeVertexNormals()
  const roof=new T.Mesh(planes,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  bar.add(roof)
  for(const i of [1,2,4])bar.beam(...pts[i],...pts[5],.126,slate)
  entrance(bar,-1.93,ivy)
  windowAt(bar,-1.97,3.87,.74,.91)
  windowAt(bar,1.25,3.67,1.23,1.35)
  windowAt(bar,1.25,1.53,1.44,1.48)
  masonry(bar,3.47,2.26,-3.5,.69,6.73,1.34,stone)
  chimney(bar,3.47,6.45,-3.5)
  bar.block(3.47,-3.5,.69,1.34)

  const wing=face(bar,2.53,-9.04,pi/2)
  range(wing,5.36,4.6,4.14,1.92,slate)
  windowAt(wing,-1.33,1.48)
  windowAt(wing,1.33,3.38)
  const store=run(-2937.6,-9314.6,-2933.9,-9311.9)
  range(store,store.w,6,2.63,1.53)
  entrance(store,0,oak,true)
}

// NHLE 1210631, 1–9 Canal Road. Geograph 7795635 facing NE and
// 4526773 looking back confirm the continuous eaves, brick stacks,
// narrow verge and casements. Keep the mapped west end before the
// forecourt was enlarged. Bay divisions, paint and outshuts inferred.
function cottages(s,n,h,r,roof,offset){
  const d=4.97,w=s.w
  const rear=range(s,w,d,h,r,roof,offset===2)
  const colours=[ivy,'#663d34','#4d5a59',cream,'#414750']
  for(const k of sides){
    for(let i=-1;i<Math.floor(h/.33);i++){
      const length=i%2?.33:.52
      s.box(k*(w-length)/2,(i+.5)*.33,.013,length,.32,.068,ashlar)
    }
  }
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5),bay=w/n,j=i+offset
    const pair=j!==0
    const xs=pair?[-bay*.25,bay*.25]:[0]
    for(const dx of xs){
      windowAt(s,u+dx,h-.81,1.05,1.08)
      windowAt(rear,-u-dx,h-.82,.94,1.01)
      if(pair)windowAt(s,u+dx,1.49,1.19,1.21)
    }
    entrance(s,u+(pair?0:1.67),colours[j%5])
    if(!pair)windowAt(s,u-1.44,1.45)
    entrance(rear,-u,oak)
    chimney(s,u-bay/2+.68,h+r,-d/2,j===2?3:2)
    const drain=u-bay/2+.13
    s.cyl(drain,h/2,.129,.044,.044,h,iron,8)
    for(const y of [.67,h-.45])s.box(drain,y,.098,.142,.058,.203,iron)
  }
}

export function thruppVillage(g){
  inland(g)
  boatInn()
  // Small outbuildings behind the terrace, following the two yard strips.
  for(const pts of [[-2908.35,-9302.28,-2904.21,-9298.75],[-2891.8,-9333.2,-2881.9,-9325.13]]){
    const shed=run(...pts)
    range(shed,shed.w,2.32,2.42,.99)
    entrance(shed,-shed.w*.24,oak)
    windowAt(shed,shed.w*.25,1.45,.82,.76)
  }
  for(const pts of [[-2922.9,-9308.5,-2915.4,-9309.1],[-2915.4,-9309.1,-2889.9,-9336.1],
    [-2889.9,-9336.1,-2872.7,-9322.4],[-2907.6,-9303.3,-2915.4,-9309.1],
    [-2935.9,-9313.8,-2931.4,-9319.4]]){
    const wall=run(...pts)
    masonry(wall,0,.24,0,wall.w,1.83,.4,stone)
    wall.box(0,1.19,0,wall.w,.16,.48,ashlar)
    wall.obstacle(0,0,wall.w,.4)
  }
  cottages(run(-2927.95,-9278.15,-2917.73,-9281.38),2,4.49,1.64,slate,0)
  cottages(run(-2917.73,-9281.38,-2906.65,-9287.8),2,4.62,1.65,slate,2)
  cottages(run(-2906.65,-9287.8,-2899.14,-9295.5),2,4.97,2.02,tile,4)
  cottages(run(-2899.14,-9295.5,-2876.28,-9318.74),4,4.35,1.41,slate,6)
}

// OS 25-inch plots 31, 33 and 34. The lane ends in yards with a separate
// public footpath west of the long range. Cherwell appraisal §§10.3–7
// describes the local farm conversions, limestone rubble and slate.
// EA DSM/DTM E448000–120 N215750–910: ridge at 6–7 m over the west
// range with a low link, 8 m over the house and 4 m over the stable.
// Restore the farm footprints before infill. Specific uses within the
// yards, farm openings, boundary materials and tree positions inferred.
function farmDoors(f,x,w,h){
  const z=f.cut(x,h/2+.04,w,h)
  for(let i=0;i<12;i++)
    f.box(x+w*((i+.5)/12-.5),h/2+.04,z,w/12-.008,h,.074,i%3?oak:'#72513c')
  for(const k of sides){
    f.box(x+k*(w/2+.073),h/2,.008,.146,h+.19,.218,oak)
    for(const v of [.21,.78])
      f.box(x+k*w*.32,h*v,z+.058,.34*w,.072,.046,iron)
    f.beam(x+k*w*.044,.24,z+.044,x+k*w*.44,h-.28,z+.044,.083,'#805a3e')
  }
  f.box(x,h+.127,.04,w+.51,.19,.27,oak)
}

function barn(points,d,h,r,doors){
  const f=run(...points)
  const back=range(f,f.w,d,h,r)
  for(const x of doors)farmDoors(f,x,Math.min(f.w*.62,2.73),h-.34)
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const u of [-.17,0,.17])
      end.box(d*u,h-.62,.019,.12,.64,.074,iron)
  }
  const vents=Math.floor(f.w/4)
  for(let i=0;i<vents;i++)
    back.box((i+.5)*f.w/vents-f.w/2,h-.67,.02,.12,.66,.074,iron)
  return f
}

function fence(points){
  for(let j=1;j<points.length;j++){
    const f=run(...points[j-1],...points[j])
    const n=Math.ceil(f.w/2.42)
    for(let i=0;i<=n;i++)
      f.box((i/n-.5)*f.w,.39,0,.126,1.71,.136,oak)
    for(const y of [.38,.73,1.08])f.box(0,y,.014,f.w,.106,.087,'#796146')
    f.obstacle(0,0,f.w,.16)
  }
}

function inland(g){
  // Fold on the west side of the yard, with the return set at the
  // angle of the approach rather than square to the threshing floor.
  const north=barn([-2952.11,-9332.77,-2951.24,-9352.45],7.37,3.61,2.96,[-5.02,3.91])
  for(const x of [-7.99,-1.17,7.61])windowAt(north,x,1.97,.82,.78)
  barn([-2953.35,-9326.64,-2953.08,-9332.84],5.44,2.46,1.11,[0])
  const west=run(-2954,-9321.38,-2953.76,-9326.72)
  range(west,west.w,5.49,4.4,2.39)
  entrance(west,-1.31,ivy)
  for(const x of [-1.31,1.48])windowAt(west,x,3.48)
  windowAt(west,1.48,1.46)
  chimney(west,2.09,6.86,-2.74)
  const bend=run(-2957.12,-9319.01,-2950.07,-9314.2)
  range(bend,bend.w,3.49,4.42,2.19)
  for(const x of [-2.41,1.3]){
    windowAt(bend,x,3.48)
    windowAt(bend,x,1.52)
  }
  chimney(bend,3.53,6.77,-1.74)

  // North house and the smaller return. A broad passage between the
  // ranges leads into the second court.
  const home=run(-2934.92,-9350.3,-2919.94,-9343.16)
  const rear=range(home,home.w,7.27,5.17,3.1)
  for(const x of [-6.16,-3.26,.04,3.28,6.05]){
    windowAt(home,x,4,1.05,1.34,true)
    windowAt(rear,-x,4,1.03,1.16)
    if(x===.04)entrance(home,x,ivy,true)
    else if(x> -5)windowAt(home,x,1.59,1.23,1.38,true)
  }
  for(const x of [-7.57,.88,7.65])chimney(home,x,8.31,-3.64)
  const wing=face(home,-6,7.52)
  range(wing,4.46,7.52,2.92,0)
  pitch(face(wing,0,-3.76,pi/2),0,2.92,0,7.52,4.46,1.34,slate,stone)
  windowAt(wing,0,1.55)
  windowAt(face(wing,2.23,-3.75,pi/2),0,1.54)
  const stable=barn([-2940.32,-9334.84,-2928.18,-9329.47],4.21,2.68,1.65,[-4.31,.42,4.68])
  for(const x of [-2,2.58])windowAt(stable,x,1.69,.83,.74)

  barn([-2987.35,-9347.35,-2982.86,-9357.26],4.13,2.42,1.29,[-2.8,2.66])
  barn([-2906.36,-9382.61,-2891.68,-9371.68],4.01,2.63,1.66,[-6.75,-2.27,2.51,6.85])
  fence([[-2986.65,-9359.01],[-2976.9,-9354.4],[-2980.7,-9345.1],[-2991.14,-9349.1]])
  fence([[-2951.24,-9352.45],[-2943.47,-9355.86],[-2937.69,-9370.4],[-2930.46,-9389.97]])
  fence([[-2937.69,-9370.4],[-2948.56,-9368.14],[-2956.09,-9362.14]])
  fence([[-2940.54,-9400.5],[-2906.36,-9382.61],[-2910.34,-9376.48],[-2898.19,-9367.1]])
  fence([[-2891.68,-9371.68],[-2919.94,-9343.16],[-2927.82,-9329.33],[-2937.59,-9314.58]])
  fence([[-2943.68,-9338.57],[-2945.74,-9337.95],[-2952.01,-9336.6]])
  fence([[-2953.49,-9323.08],[-2948.15,-9324.59]])
  fence([[-2959.57,-9319.49],[-2952.9,-9310.7],[-2949.01,-9307.92]])

  parcel([[-2938,-9351],[-2919,-9343],[-2928,-9332],[-2940,-9337]],gravel)
  parcel([[-2955,-9351],[-2937,-9350],[-2944,-9313],[-2956,-9318]],clay)
  parcel([[-2947,-9301],[-2938,-9309],[-2924,-9298],[-2926,-9284],[-2941,-9285]],gravel)
  parcel([[-2934,-9385],[-2897,-9366],[-2918,-9345],[-2943,-9357]],pasture)
  path([[-2944,-9328],[-2941,-9342],[-2929,-9348]],2.35,clay)
  path([[-2941,-9321],[-2936,-9331]],1.73,clay)
  thruppTrees(g,[
    ['maple',-2949,-9341,6.3],['orchard',-2928,-9323,6.7],['ash',-2926,-9318,8.4],
    ['ash',-2935,-9375,8.78],['maple',-2926,-9364,5.5],['ash',-2966,-9326,7.1],
    ['maple',-2975,-9351,4.49],['orchard',-2915,-9361,5.75],
    ['orchard',-2902,-9368,4.94],['orchard',-2916,-9327,5.04]
  ])
}
