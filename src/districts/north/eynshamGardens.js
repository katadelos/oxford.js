import {parcel,path,lawn,pasture} from '../../landscape/cover.js'
import {boundary} from './ducklington.js'
import {estatePlanting} from './blenheimWoods.js'
import {eynshamRoads} from '../../survey/eynsham.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {eynsham} from '../../survey/turnpikeLandscape.js'

// NLS 25-inch SP4209 and SP4309, orchard signs on 230, 326, 349
// and the 1.257 acre parcel opposite Alma Place. Keep the irregular
// margins, gaps and separate strips. Tree sizes, species, boundary
// material and the division of the allotments into beds are inferred.
function fruit(planting,rows){
  for(const [b,...eastings] of rows)for(const a of eastings){
    const r=Math.sin(a*23+b*19)
    planting.stand(a+.74*r,b+1.13*Math.cos(a+b),5.71+1.24*r,false,3.5,true,'orchard')
  }
}

function west(planting){
  const {hedge,stand}=planting
  const plot=[[-8102,-2726],[-8061,-2730],[-8026,-2729],[-8023,-2641],[-8100,-2637]]
  parcel(plot,pasture)
  hedge([[-8024,-2688],[-8023,-2641],[-8100,-2637],[-8102,-2726],[-8061,-2730]],1.46)
  // SP4209, 230. The orchard marks separate into short rows, with
  // an interruption towards the east. Keep the way out of Acre End.
  const walk=[[-8023,-2696],[-8018,-2688],[-7990,-2688],[-7985,-2696]]
  planting.walk(walk,1.1)
  planting.close(-8031.7,-2694.6,5.9,'orchard')
  planting.close(-8032.4,-2678.3,4.8,'orchard')
  fruit(planting,[
    [-2724,-8096,-8080,-8064,-8033],[-2712,-8096,-8080,-8064,-8049,-8033],
    [-2695,-8095,-8080,-8048],[-2679,-8095,-8079,-8047],
    [-2663,-8095,-8079,-8062,-8046,-8031],[-2648,-8094,-8078,-8061,-8045,-8030]
  ])
  // Footpath beneath the trees leading back to the Acre End courts.
  for(const p of [[-8008,-2696,8],[-7996,-2708,9],[-7997,-2699,7],[-8017,-2654,7]])stand(...p)
  stand(-8017,-2644,8,true)
  hedge([[-7985,-2744],[-7985,-2696],[-7940,-2697]],1.23)
  hedge([[-8016,-2641],[-7967,-2642],[-7942,-2645],[-7939,-2661],[-7939,-2719]],1.13)

  // Station Road east verge between the infant school and the farm.
  parcel([[-7929,-2683],[-7892,-2683],[-7892,-2647],[-7930,-2647]],lawn)
  fruit(planting,[[-2670,-7926,-7910],[-2653,-7926,-7910,-7895]])
  hedge([[-7929,-2680],[-7929,-2647],[-7867,-2647]],.98)
  stand(-7926,-2683,6.81)
  stand(-7926,-2635,6.17)
  stand(-7916,-2634,7,true)
  stand(-7907,-2633,7.56)
  stand(-7897,-2633,8.3,true)
  fruit(planting,[[-2926,-7914,-7898,-7882,-7867],[-2910,-7915,-7899,-7883,-7867]])
  hedge([[-7920,-2935],[-7870,-2929],[-7830,-2922]],1.17)
  hedge([[-7921,-2901],[-7894,-2898],[-7865,-2892]],1.31)
}

// Gardens on each side of the diagonal field path by the school,
// and the deeper second range along Back Lane (plots 238–240).
function allotments({hedge}){
  const soil={colour:'#926c4b',height:.012,priority:5}
  const greens=[{colour:'#617743',height:.28,priority:7},
    {colour:'#798946',height:.19,priority:7},{colour:'#516737',height:.36,priority:7}]
  function range(a,b,length,count,slope){
    for(let i=0;i<count;i++){
      const x=a+i*12,y=b+i*slope*12,d=length-(i%4)*1.21
      const p=(u,v)=>[x+u-.139*v,y+v+slope*u]
      parcel([p(0,0),p(10,0),p(10,d),p(0,d)],soil)
      for(let j=0;j<5;j++){
        if((i*2+j*3)%7===1)continue
        const u=j*2+1,mid=d*(.44+.07*(i%3))
        path([p(u,1),p(u,mid-1)],1.34,greens[(i+j)%3])
        path([p(u,mid+1),p(u,d-1)],1.34,greens[(i*2+j)%3])
      }
    }
  }
  path([[-8253,-3008],[-8171,-2993],[-8128,-2983],[-8045,-2967]],1.46)
  hedge([[-8168,-2988],[-8173,-2932],[-8080,-2919],[-7971,-2903]],1.14)
  hedge([[-8183,-2890],[-8146,-2892],[-8046,-2880],[-7951,-2874]],1.28)
  hedge([[-7965,-2945],[-7971,-2903]],1.04)
  range(-8156,-2981,44,16,.205)
  range(-8160,-2922,27,17,.139)
}

function mill(planting){
  const {hedge,stand}=planting
  const fruitPlot=[[-7664,-3188],[-7628,-3189],[-7640,-3076],[-7692,-3078]]
  parcel(fruitPlot,pasture)
  hedge([[-7666,-3184],[-7675,-3152],[-7684,-3108],[-7691,-3078],[-7640,-3076],
    [-7631,-3156],[-7628,-3189],[-7662,-3188]],1.31)
  hedge([[-7634,-3134],[-7602,-3140],[-7610,-3062],[-7636,-3062]],1.09)
  fruit(planting,[
    [-3184,-7660,-7637],[-3168,-7662,-7637],[-3148,-7662,-7638],
    [-3133,-7674,-7656,-7639],[-3113,-7679,-7661,-7642],[-3094,-7681,-7660,-7643],
    [-3128,-7628,-7612],[-3112,-7628,-7611],[-3081,-7629,-7612],
    [-2969,-7573,-7553],[-2951,-7569,-7551]
  ])
  hedge([[-7693,-3074],[-7695,-3034],[-7684,-3035]],.98)
  // Vicarage carriage sweep and the long narrow plots behind Mill St.
  stand(-7769,-2847,8.9,true)
  stand(-7768,-2866,9.4,true)
  boundary([[-7774,-2843],[-7755,-2842],[-7755,-2849]],.83)
  boundary([[-7754,-2855],[-7752,-2861]],.83)
  for(const line of [
    [[-7720,-2898],[-7685,-2891],[-7646,-2882]],
    [[-7717,-2914],[-7668,-2905],[-7645,-2900]],
    [[-7714,-2944],[-7684,-2939],[-7648,-2934]],
    [[-7670,-2908],[-7662,-2962],[-7659,-2998]]
  ])hedge(line,1.19)
  for(const p of [[-7709,-2906,6],[-7694,-2920,7],[-7675,-2892,6],[-7651,-2912,8]])stand(...p)
}

function east(planting){
  const {hedge}=planting
  // Queen Street east of the inn. Keep the dotted path across 325 open.
  planting.walk([[-7535,-2816],[-7503,-2808],[-7466,-2800],[-7396,-2782]],1.5)
  fruit(planting,[
    [-2910,-7472,-7452,-7412],[-2891,-7470,-7451,-7433,-7393],
    [-2870,-7450,-7432,-7412,-7392],[-2850,-7450,-7431,-7411,-7391],
    [-2830,-7450,-7413],[-2812,-7413],[-2770,-7451,-7430],[-2749,-7452,-7431]
  ])
  hedge([[-7481,-2909],[-7389,-2884],[-7401,-2832],[-7476,-2848]],1.22)
  hedge([[-7476,-2839],[-7403,-2816],[-7401,-2832]],1.08)
  hedge([[-7477,-2790],[-7407,-2776],[-7422,-2734],[-7465,-2747]],1.28)
  // Rear garden of The Shrubbery. Join the old boundaries east of the
  // church and leave the nursery path along the south side unobstructed.
  parcel([[-7621,-2734],[-7588,-2738],[-7558,-2720],[-7566,-2681],[-7618,-2697]],lawn)
  boundary([[-7620,-2734],[-7620,-2699],[-7597,-2691],[-7567,-2682]],1.38)
  hedge([[-7567,-2682],[-7557,-2714],[-7585,-2726]],1.76)
  for(const p of [[-7614,-2703,9],[-7608,-2714,5.5],[-7594,-2697,7],[-7570,-2689,10],
    [-7567,-2705,6.3],[-7587,-2720,6.8],[-7674,-2802,7.7],[-7668,-2816,8.4]])planting.stand(...p)
  path([[-7603,-2737],[-7604,-2727],[-7580,-2718],[-7584,-2702],[-7606,-2709],[-7604,-2727]],1.18)
}

export function eynshamGardens(g){
  farmlandV2(g,eynsham)
  const planting=estatePlanting(g,[eynshamRoads])
  for(const {points,width} of eynsham.paths)planting.reserve(points,width)
  west(planting)
  allotments(planting)
  mill(planting)
  east(planting)
  planting.finish()
}
