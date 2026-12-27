import {face,run,stack,door,pediment,trim,iron,pi,sides,slate} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,pasture} from '../../landscape/cover.js'
import {stone,buff,brick,red,green,house,shell,sash,boundary,outbuilding,belt} from './oldHeadingtonFabric.js'

// NHLE 1047204 and 1123722. Earth L21, 70 m plan and 345°/20°
// oblique, EA composite 1 m DSM less DTM at SP544073 and SP546074.
// Ivy hides the ground storey at Headington House. Use the listing
// for the porch, omit its modern east extension and the library work.
function mansion(f,park){
  const h=park?8.05:10.29,d=park?8.77:11.17,w=f.w
  const rear=shell(f,d,h,park?2.76:2.62,buff,slate,true)
  for(const g of [f,rear]){
    for(let i=-2;i<=2;i++){
      const x=i*w/5
      if(i!==0)sash(g,x,park?3.23:1.94,1.32,2.12,3)
      sash(g,x,park?6.61:5.71,1.27,park?1.88:2.07,3)
      if(!park)sash(g,x,8.82,1.25,1.46,3)
      if(park&&i!==0)sash(g,x,.81,1.21,.66,3)
    }
  }
  for(const k of sides){
    const side=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-d*.24,d*.24])for(const y of park?[3.23,6.61]:[1.94,5.71,8.82])sash(side,x,y,1.06,1.72,3)
    stack(f,k*(w/2-2.11),h+2.18,-d/2,4,red)
    for(let i=0;i<8;i++)f.box(k*(w/2-.29),.36+i*.417,.065,i%2?.76:.54,.372,.23,trim)
  }
  f.box(0,h-.12,-d/2,w+.64,.23,d+.62,trim)
  for(let i=0;i<32;i++)f.box(w*((i+.5)/32-.5),h-.36,.15,.16,.21,.29,trim)
  if(park){
    // Bury Knowle, south front above the semi-basement.
    f.box(0,1.41,-d/2,w+.26,.17,d+.26,trim)
    f.box(0,8.91,-1.16,5.35,2.17,2.47,buff)
    pediment(f,0,10.02,5.56,1.32)
    sash(face(f,0,.11),0,8.93,1.61,1.45,3)
    pediment(f,0,4.62,2.96,.71)
    f.box(0,2.89,.14,1.63,2.83,.29,green)
    f.box(0,.73,1.11,2.88,1.46,2.08,stone)
    for(const k of sides){
      f.box(k*.928,2.95,.21,.21,3.09,.42,trim)
      let last
      for(let i=0;i<12;i++){
        const t=i*.122,x=k*(1.31+2.12*Math.sin(t)),z=1.16+2.12*(1-Math.cos(t)),y=1.46-i*.122
        f.box(x,y*.5-.28,z,.392,y+.56,1.27,buff,-k*t)
        f.obstacle(x,z,1.06,.98)
        const p=[x-k*.62*Math.sin(t),y+.88,z+.62*Math.cos(t)]
        f.box(p[0],y+.46,p[2],.043,.92,.043,iron)
        if(last)f.beam(...last,...p,.063,iron)
        last=p
      }
    }
    f.obstacle(0,1.11,2.83,2.02)
  }else{
    for(const y of [3.66,7.28])f.box(0,y,-d/2,w+.19,.18,d+.22,trim)
    door(f,0,1.52,2.9,green)
    for(const k of sides){
      f.cyl(k*1.29,1.64,1.55,.178,.224,3.28,buff,14)
      f.obstacle(k*1.29,1.55,.47,.47)
      for(const y of [.16,3.11])f.box(k*1.29,y,1.55,.62,.31,.62,trim)
      f.beam(k*1.75,3.59,1.91,k*.49,4.13,1.91,.22,trim)
    }
    f.box(0,3.43,.89,3.6,.27,2.1,trim)
  }
}

function headingtonHouse(s){
  mansion(run(3447.87,-874.52,3462.26,-877.97),false)
  house(3455.69,-889.42,3445.73,-887.14,5.87,8.01,2.79,red)
  outbuilding(3439.63,-887.75,3443.82,-871.87,4.6)
  outbuilding(3415.37,-881.49,3433.01,-883.41,4.4)
  outbuilding(3477.97,-892.27,3480.64,-870.96,5.47,4.52)
  outbuilding(3490.32,-873.33,3488.64,-893.63,5.33,4.33)
  parcel([[3334,-784],[3393,-791],[3486,-809],[3537,-831],[3540,-857],[3514,-856],[3479,-862],[3450,-867],[3414,-858]],lawn)
  parcel([[3369,-546],[3329,-772],[3503,-805],[3536,-824],[3519,-697],[3537,-641]],pasture)
  // Headington History, Headington House: the 1898 layout reached
  // London Road, before the c.1912 sale of the southern paddock.
  path([[3428,-569],[3417,-629],[3400,-718],[3399,-791],[3398,-824],[3404,-838],[3416,-844],[3450,-864],[3465,-865],[3498,-860],[3547,-865]],3.15)
  path([[3456,-872],[3443,-872],[3438,-864],[3427,-859]],2.61)
  boundary([[3396.91,-968.29],[3401.66,-932],[3403,-898],[3425,-899],[3461,-897],[3527,-898]],2.03)
  // The Croft turns here. Keep the estate boundary to the west of
  // the full 3.5 m lane, including the inside shoulder of the bend.
  boundary([[3540,-881.44],[3530.31,-886],[3529.91,-889.2],[3524.97,-931],[3520,-981],[3495,-981],[3424,-969],[3396.91,-964.58]],2.1)
  boundary([[3331,-781],[3393,-794]],1.7)
  boundary([[3404,-797],[3483,-809],[3531,-833]],1.91)
  boundary([[3386,-547],[3423,-566]],1.59)
  boundary([[3432,-571.1],[3517,-614.2],[3539,-625.22]],1.78)
  belt(s,[[3457,-570],[3513,-604],[3529,-626],[3512,-678],[3515,-741]],13.8,12)
  belt(s,[[3338,-784],[3361,-671],[3380,-556]],13.7,15)
  belt(s,[[3416,-967],[3462,-962],[3505,-973],[3519,-917]],12.2,16)
  belt(s,[[3422,-803],[3486,-812],[3528,-839]],12.6)
  for(const p of [[3462,-851,9],[3423,-847,11.7],[3494,-838,8.22],[3392,-886,9.54],[3508,-879,10]])tree(s,...p)
}

function buryKnowle(s){
  mansion(run(3669.39,-914.13,3685.9,-919.79),true)
  house(3678.77,-942.21,3665.7,-937.89,8.17,7.76,2.46,brick,1,'villa')
  outbuilding(3682.56,-933.04,3684.66,-927.59,12.96,6.85,1.96,brick)
  house(3663.27,-910.64,3669.09,-912.78,7.64,5.85,1.76,buff,1,'villa')
  outbuilding(3609.78,-940.39,3609.36,-903.79,7.53,4.94)
  outbuilding(3634.28,-925.62,3654.83,-925,6.36,4.2)
  outbuilding(3612.17,-936.39,3629.31,-936.23,4.14)
  boundary([[3600.3,-885],[3600.74,-801],[3606,-725],[3625,-696],[3651,-678],[3732,-716],[3864,-769],[3746,-1062],[3652,-1052]],2.03)
  boundary([[3597,-894.14],[3619,-899.64],[3634,-913.83],[3658,-926.32]],1.31)
  parcel([[3602,-876],[3730,-911],[3789,-908],[3837,-764],[3657,-683],[3613,-732]],lawn)
  path([[3652,-679],[3628,-704],[3614,-724],[3611,-854],[3617,-871],[3639,-886],[3681,-905],[3698,-920],[3699,-931],[3690,-948],[3674,-950],[3661,-946],[3663,-924],[3675,-911]],3.01)
  for(const line of [
    [[3618,-728],[3618,-851],[3627,-871],[3671,-893]],[[3650,-686],[3760,-736],[3858,-774]],
    [[3859,-784],[3751,-1062],[3688,-1059]],[[3706,-972],[3704,-930],[3726,-893]],
    [[3474,-789],[3523,-797]]
  ])belt(s,line,13.45,14.3)
  for(const p of [[3735,-902,11],[3706,-867,11],[3652,-844,11],[3694,-801,12],[3658,-742,10],[3805,-821,8]])tree(s,...p)
}
export function greatHouses(s){
  headingtonHouse(s)
  buryKnowle(s)
}
