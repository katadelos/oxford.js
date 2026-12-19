import {run,face,shell,opening,sash,arch,door,stack,sides,pi,slate,trim,iron,wall} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel,clay} from '../../landscape/cover.js'
import {hedge} from './duckWest.js'

// Witney c.1913. OS Oxfordshire XXXI.8, SP3409–3510. Dark Lane
// before the housing estates. EA metre DSM less DTM for the cottages
// above the old quarry and the paired houses beside the tenter ground.
// Outbuilding uses, materials, cottage lights and gate details inferred.
const stone='#bcae91',buff='#cbb999',oak='#58412f',green='#385247'
const tile='#867967',brick='#99583e',hay={colour:'#a79f56',height:.32}

function store(a,b,A,B,d,h=2.32){
  const f=run(a,b,A,B)
  shell(f,d,h,d*.37,stone,slate)
  door(f,f.w>4.25?1.18:0,Math.min(f.w*.58,1.61),2.04,oak)
  if(f.w>4.25)opening(f,-1.11,1.43,1.01,.94,2,1)
}

function cottages(a,b,A,B,n,d,h,r,c){
  const f=run(a,b,A,B),w=f.w/n,rear=shell(f,d,h,r,c,h>5?slate:tile)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2,k=i%2?1:-1
    const entry=x+k*w*.27,light=x-k*w*.157
    door(f,entry,.98,2.1,i%3?green:oak)
    opening(f,light,1.47,Math.min(w*.43,1.64),1.37,w>5?3:2,1)
    f.box(light,2.28,.14,Math.min(w*.51,2.15),.15,.22,oak)
    opening(rear,-entry,1.39,.89,1.18,2,1)
    door(rear,-light,.94,2.06,oak)
    if(h>4){
      opening(f,light,h-1.13,1.19,1.31,2,1)
      opening(rear,-light,h-1.03,1.08,1.18,2,1)
    }
    if(i%2===0)stack(f,x-w*.36,h+r-.62,-d/2,3,brick)
  }
  return f
}

// The W marks in and beside 222. Low masonry rims only. The plate
// does not identify pumps, covers or winding gear.
function well(a,b){
  const f=run(a-.69,b,a+.69,b)
  f.cyl(0,.17,0,.64,.67,1.17,stone,12)
  f.cyl(0,.83,0,.73,.73,.16,trim,12)
  f.cyl(0,.92,0,.54,.54,.03,'#35312f',12)
  f.obstacle(0,0,1.44,1.44)
}

function quarryCourt(g){
  // The eastern half still rises to just under 8 m, the western
  // part is lower and much less certain. Keep separate ridge lines.
  cottages(-16000.3,-3573.49,-15982.22,-3579.63,3,4.68,3.42,2.16,stone)
  cottages(-15982.22,-3579.63,-15963.75,-3585.64,3,4.91,5.22,2.63,buff)
  cottages(-16019.42,-3556.29,-16008.88,-3560.19,2,5.03,4.21,2.16,buff)
  cottages(-16008.88,-3560.19,-16001.97,-3562.97,1,7.31,4.85,3.08,stone)
  cottages(-15958.89,-3586.18,-15948.11,-3589.39,2,4.98,4.86,2.34,stone)
  cottages(-15957.75,-3519.02,-15969.69,-3515.86,2,5.29,4.78,2.4,buff)
  store(-15954.04,-3519.86,-15957.75,-3519.02,9.19,3.13)
  store(-15951.43,-3610.17,-15950.89,-3620.74,4.84,3.04)
  store(-15974.1,-3624.11,-15965.51,-3625.16,3.03)
  store(-15972.58,-3594.57,-15969.81,-3595.58,2.69)
  store(-15997.12,-3581.76,-15994.89,-3582.63,2.23)
  store(-15953.28,-3544.44,-15954.53,-3550.3,2.59)
  store(-15955.17,-3568.18,-15953.58,-3562.33,2.79)
  well(-15971.91,-3550.98)
  well(-16003.55,-3537.21)
  well(-15945.69,-3574.95)
  parcel([[-16000,-3571],[-15965,-3582],[-15954,-3540],[-15983,-3523]],lawn)
  parcel([[-15962,-3583],[-15948,-3586],[-15937,-3540],[-15945,-3538]],lawn)
  parcel([[-15970,-3521],[-15951,-3536],[-15946,-3529]],gravel)
  path([[-15998,-3573],[-15968,-3583],[-15961,-3586]],1.33)
  path([[-15995,-3565],[-16012,-3559],[-16023,-3555]],1.56)
  path([[-15975,-3579],[-15972,-3551],[-15984,-3547],[-15990,-3545]],1.15)
  path([[-15956,-3569],[-15946,-3575]],1.16)
  for(const [a,b,A,B] of [[-15950,-3601,-15937,-3539],[-15966,-3607,-15956,-3606],
    [-15976,-3630,-15968,-3613],[-15976,-3630,-15952,-3633],[-15952,-3633,-15951,-3621],
    [-16027,-3561,-16001,-3570],[-15964,-3581,-15956,-3550],
    [-15954,-3544,-15953,-3541],[-15953,-3541,-15973,-3527]])wall(a,b,A,B,1.06,stone)
  for(const [a,b,h] of [[-15956,-3599,6],[-15946,-3564,5],[-15992,-3585,5],[-15982,-3545,7],
    [-16015,-3545,6],[-15967,-3550,5],[-15987,-3564,4],[-15979,-3553,4]])tree(g,a,b,h)
}

// Parcel 218a, Witney UDC sewage pumping station. Geograph
// 2296155 (Templeman, 2011) locates the benchmark at SP3521 1007.
// OS gives a detached square beside the engine house. Its function
// is uncertain. EA sections suggest a ridge near 6.5 m. The vents,
// brick dressings and industrial glazing are reconstructed.
function pumpingStation(){
  const f=run(-15786.74,-3582.49,-15795.38,-3577.51)
  const d=7.23,h=4.38
  const rear=shell(f,d,h,2.21,brick,slate)
  for(const side of [f,rear]){
    side.box(0,.21,.061,f.w,.62,.13,'#775042')
    side.box(0,.59,.074,f.w,.12,.16,buff)
    for(const x of [-4.76,-1.71,1.71,4.76]){
      side.box(x,2.14,.14,.42,4.38,.29,brick)
      side.box(x,4.06,.21,.51,.28,.37,buff)
    }
    for(const i of [-1,0,1]){
      const x=i*3.21
      if(!i&&side===f){
        door(f,0,2.43,3.23,green)
        f.box(0,1.54,.26,.063,3.19,.062,iron)
        for(const y of [.44,2.81])for(const k of sides)f.box(k*.79,y,.27,.81,.079,.055,iron)
      }else opening(side,x,2.24,1.83,2.32,3,4,iron)
      arch(side,x,3.46,1.18,.36,.17,.194,buff)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-1.6,1.6]){
      opening(end,x,2.24,1.86,2.32,3,4,iron)
      arch(end,x,3.46,1.16,.36,.17,.194,buff)
    }
    end.cyl(0,5.11,.081,.63,.63,.16,buff,20,0,pi/2)
    end.cyl(0,5.11,.17,.51,.51,.03,iron,20,0,pi/2)
    for(let i=-2;i<=2;i++)end.box(0,5.11+.16*i,.205,.94-i*i*.061,.066,.072,green)
  }
  store(-15798.71,-3568.09,-15801.69,-3567.72,2.29,2.47)
  parcel([[-15815,-3561],[-15810,-3570],[-15785,-3586],[-15770,-3565],[-15813,-3558]],gravel)
  path([[-15791,-3580],[-15796,-3587]],3.24)
  for(const [a,b,A,B] of [[-15812,-3556,-15768,-3562],[-15768,-3562,-15782,-3586],
    [-15782,-3586,-15791,-3581],[-15798,-3577,-15804,-3573]])wall(a,b,A,B,1.14,brick)
}

// Two end bays and the paired returns behind the centre line at
// the corner of 215. The central ridge is measured without modern
// extensions. The widths of the projecting bays are approximate.
function tenterHouses(g){
  const f=run(-15747.69,-3637.53,-15731.11,-3649.62)
  const d=7.29,rear=shell(f,d,5.67,1.67,buff,slate)
  for(const k of sides){
    const doorX=k*2.36,windowX=k*6.58
    door(f,doorX,1.01,2.39,k<0?green:oak)
    sash(f,doorX,4.24,1.22,1.56)
    sash(f,windowX,4.24,1.41,1.56)
    const bay=face(f,windowX,.91)
    bay.box(0,1.06,-.46,2.91,3.34,.93,stone)
    bay.obstacle(0,-.46,2.91,.93)
    bay.box(0,2.81,-.42,3.17,.2,1.23,slate)
    sash(bay,0,1.59,2.26,1.65)
    for(const side of sides)opening(face(bay,1.46*side,-.45,side*pi/2),0,1.59,.48,1.65,1,2)
    stack(f,k*.59,6.84,-d/2,3,brick)
    const wing=face(f,k*2.8,-d-2.94,pi)
    wing.w=5.59
    shell(wing,2.94,4.81,1.07,stone,slate)
    door(wing,1.35*k,1.02,2.24,oak)
    opening(wing,-1.07*k,1.48,1.28,1.42,2,2)
    opening(wing,-1.07*k,3.71,1.22,1.34,2,2)
    opening(rear,windowX,4.24,1.17,1.45,2,2)
    path([f.point(doorX,0),f.point(doorX,k<0?9:5)],1.19)
  }
  store(-15746.43,-3664.01,-15749.69,-3670.9,2.64)
  hedge([[-15753,-3639],[-15746,-3627]],.98)
  hedge([[-15740,-3643],[-15736,-3637]],.89)
  for(const [a,b] of [[-15755,-3658],[-15761,-3664],[-15743,-3666]])tree(g,a,b,5.7)
  // Long shed and two small roadside structures at the bend into
  // Mill Street. Leave the northern entrance to field 215 open.
  const shed=run(-15608.81,-3783.64,-15595.21,-3773.75)
  shell(shed,7.47,3.52,2.33,stone,tile)
  door(shed,0,2.83,2.89,oak)
  for(const x of [-6.45,-3.42,3.42,6.45])opening(shed,x,1.93,1.49,1.36,3,2)
  store(-15605.42,-3815.26,-15601.92,-3813.18,2.31)
  store(-15617.83,-3817.63,-15612.81,-3815.12,3.59)
  path([[-15589,-3773],[-15602,-3778],[-15616,-3783]],2.4)
}

// The old quarry lip is mapped by hachures, not by contours. Trace
// short limestone faces so that the western fall follows the terrain.
function quarry(g){
  const brow=[[-16202,-3517],[-16180,-3522],[-16163,-3528],[-16139,-3532],
    [-16127,-3539],[-16096,-3569],[-16078,-3581],[-16057,-3586],[-16037,-3579],[-16017,-3565]]
  path(brow,5.24,clay)
  for(let i=1;i<brow.length;i++){
    const [a,b]=brow[i-1],[A,B]=brow[i],n=Math.ceil(Math.hypot(A-a,B-b)/4.9)
    const at=j=>[a+j*(A-a)/n,b+j*(B-b)/n]
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1))
      const r=Math.sin(a*.72+j*1.83)
      for(let k=0;k<3;k++)
        f.box(0,.54*k-.67,.41*k,f.w+.32,1.08+.41*r,1.79,k===1?stone:'#a69776',.09*r)
      f.obstacle(0,.52,f.w,2.34)
      if(r>.82)tree(g,...f.point(0,-2.51),5+r)
    }
  }
}

function fields(g){
  parcel([[-16147,-3347],[-16091,-3431],[-15978,-3347],[-16058,-3267],[-16154,-3310]],hay)
  parcel([[-16085,-3440],[-16007,-3497],[-15952,-3516],[-15888,-3401],[-15969,-3350]],pasture)
  parcel([[-15944,-3524],[-15824,-3549],[-15813,-3436],[-15878,-3404]],hay)
  parcel([[-15808,-3552],[-15761,-3556],[-15757,-3442],[-15805,-3438]],lawn)
  parcel([[-15755,-3556],[-15694,-3546],[-15715,-3447],[-15752,-3442]],pasture)
  parcel([[-15874,-3398],[-15716,-3437],[-15644,-3415],[-15642,-3386],[-15848,-3337]],hay)
  parcel([[-15902,-3794],[-15818,-3762],[-15752,-3625],[-15834,-3553],[-15903,-3737]],pasture)
  parcel([[-16058,-3804],[-15913,-3795],[-15922,-3716],[-16028,-3659]],hay)
  store(-15811,-3548,-15810.55,-3542,2.24)
  store(-15751,-3443.6,-15743,-3444.3,3.58,2.81)
  store(-15707,-3451.3,-15706,-3456.2,2.68)
  store(-15985,-3669,-15992,-3665,2.84)
  for(const line of [
    [[-16128,-3808],[-16101,-3693],[-16091,-3611],[-16038,-3496]],
    [[-16061,-3804],[-16057,-3744],[-16036,-3676],[-16014,-3613],[-15923,-3665]],
    [[-16093,-3609],[-16023,-3624],[-15920,-3711]],
    [[-15903,-3795],[-15918,-3716],[-15872,-3543]],
    [[-15812,-3760],[-15771,-3664],[-15749,-3628]],
    [[-16157,-3301],[-16067,-3261]],[[-16143,-3354],[-16091,-3426]],
    [[-16083,-3431],[-16024,-3392],[-15979,-3350]],
    [[-15967,-3346],[-15881,-3394],[-15853,-3353]],
    [[-15939,-3491],[-15910,-3446],[-15886,-3401]],
    [[-15815,-3435],[-15819,-3494],[-15819,-3547]],
    [[-15760,-3552],[-15757,-3441]],[[-15717,-3450],[-15695,-3541]],
    [[-15789,-3557],[-15761,-3560],[-15693,-3548]],
    [[-15804,-3428],[-15719,-3439],[-15689,-3438],[-15646,-3415]],
    [[-15811,-3342],[-15662,-3377],[-15641,-3374]],
    [[-16023,-3292],[-15963,-3256],[-15867,-3344]]
  ])hedge(line,1.14)
  for(const [a,b,h] of [[-16129,-3380,9],[-16075,-3461,8],[-16033,-3481,8],
    [-16001,-3513,7],[-15909,-3525,6],[-15871,-3544,9],[-15811,-3550,7],
    [-15721,-3658,7],[-15672,-3688,8],[-15628,-3724,6],[-15812,-3436,7],
    [-15813,-3480,8],[-15876,-3394,8],[-15981,-3343,9],[-16054,-3271,8],
    [-15927,-3723,9],[-15906,-3802,8],[-16024,-3634,8]])tree(g,a,b,h)
}

// Allotment gardens 58 and 59. Keep the paths on their plotted
// bearings. The map gives no individual agreements or crops.
function allotments(g){
  const strips=[
    [[-15958,-3255],[-15857,-3350],[-15817,-3341],[-15923,-3219],24],
    [[-15915,-3218],[-15810,-3342],[-15798,-3328],[-15897,-3211],22],
    [[-15773,-3257],[-15737,-3229],[-15719,-3171],[-15740,-3172],11],
    [[-15728,-3235],[-15685,-3267],[-15674,-3151],[-15706,-3161],10]
  ]
  const mix=([a,b],[x,z],t)=>[a+(x-a)*t,b+(z-b)*t]
  for(const [a,b,c,d,n] of strips){
    parcel([a,b,c,d],lawn)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,start=mix(a,b,t),end=mix(d,c,t)
      for(let k=0;k<4;k++){
        const hue=['#877248','#879051','#756340','#6c793e'][(j*7+k*5)%4]
        path([mix(start,end,(k+.06)/4),mix(start,end,(k+.93)/4)],2.84,
          {colour:hue,height:k===2?.02:.23,priority:4})
      }
    }
  }
  store(-15929.71,-3253.1,-15925.81,-3249.6,4.08)
  store(-15736.89,-3206.71,-15729.12,-3207.01,3.91)
  store(-15737.41,-3198.03,-15730.19,-3198.47,3.27)
  path([[-15756,-3217],[-15747,-3207],[-15743,-3201],[-15716,-3203]],1.17)
  hedge([[-15974,-3247],[-15959,-3259],[-15854,-3355],[-15823,-3367],[-15812,-3350]],.84)
  hedge([[-15807,-3344],[-15792,-3327],[-15772,-3313]],.97)
  hedge([[-15754,-3296],[-15746,-3274],[-15715,-3246],[-15685,-3268],[-15643,-3273]],.87)
  for(const [a,b] of [[-15922,-3250],[-15913,-3261],[-15898,-3274],
    [-15871,-3340],[-15756,-3269],[-15719,-3243],[-15668,-3264]])tree(g,a,b,4.6)
}

export function darkLane(g){
  quarryCourt(g)
  pumpingStation()
  tenterHouses(g)
  quarry(g)
  fields(g)
  allotments(g)
}
