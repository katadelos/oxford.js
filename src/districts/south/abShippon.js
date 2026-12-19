import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {run,face,opening,stack,door,pediment,arch,trim,pi,sides,iron,slate,oak,pane} from '../central/highSouthStone.js'
import {house,shell,hip,sash,outbuilding,boundary,belt,lime,buff,red,brick,stone,green} from '../east/oldHeadingtonFabric.js'
import {hedge} from '../north/duckWest.js'

// East end of Shippon, Berkshire 25-inch SU 48 98 c.1910. The
// church and Old Manor further down Barrow Road lie off this sheet.
// Ridges checked against EA 1 m DSM less DTM. Service ranges, smithy
// fittings, lost cottages and gates inferred from the plots.
export const abShipponViews=[
  ['Shippon',-2610,8521,335,4,1.65],
  ['Shippon Manor House',-2598,8477,69,6,1.65],
  ['Shippon smithy',-2658,8543,262,6,1.65],
  ['Shippon Church Farm',-2716,8419,306,6,1.65]
]
const tile='#885847',cream='#e1d5bc'

// Calcott's Place, now the Manor Preparatory School. NHLE 1182684.
// Five sash bays, Tuscan porch, three hips on the attic dormers and
// a Venetian staircase window. Restore the detached farmyard beyond
// the old wash-house, omitting the much larger modern school ranges.
function manor(){
  const f=run(-2576.4,8468.7,-2570.6,8483),d=10.98,h=6.45
  const back=shell(f,d,h,4.24,lime,tile,true)
  for(const x of [-6.09,-3.16,0,3.16,6.09]){
    sash(f,x,4.88,1.31,1.84,3)
    if(x!==0)sash(f,x,1.79,1.34,1.9,3)
    sash(back,x,4.85,1.12,1.64,3)
  }
  f.box(0,.24,.07,f.w,.51,.17,buff)
  for(const y of [6.13,6.34])f.box(0,y,.094,f.w+.2,.138,.31,cream)
  for(const x of [-4.58,0,4.58]){
    const g=face(f,x,-1.29)
    g.box(0,7.41,-1,1.94,1.69,2.04,lime)
    hip(g,2.16,2.42,8.24,.92,tile)
    sash(face(g,0,.048),0,7.48,1.21,1.19,3)
  }
  for(const k of sides){
    stack(f,k*4.37,9.03,k>0?-6.6:-8.93,4,red)
    f.cyl(k*.94,1.51,.29,.151,.189,2.63,buff,14)
    for(const y of [.21,2.73])f.box(k*.94,y,.26,.45,.25,.51,trim)
  }
  door(f,0,1.25,2.57,green)
  pediment(f,0,2.99,2.57,.67)
  const g=face(f,-f.w/2,-d/2,-pi/2)
  sash(g,-3.44,4.79,1.21,1.81,3)
  for(const k of sides)opening(g,.77+k*1.35,3.67,.94,1.97,2)
  g.cyl(.77,4.73,.022,.79,.79,.087,pane,24,0,pi/2)
  arch(g,.77,4.73,.835,.84,.143,.18,trim)
  g.box(.77,5.53,.174,.31,.4,.26,buff)
  opening(g,.77,3.67,1.45,2.06,3,2)
  const wing=run(-2560,8477.4,-2551.3,8472.5)
  shell(wing,5.65,5.76,2.1,stone,tile)
  for(const k of sides)for(const y of [1.57,4.34])sash(wing,k*1.91,y)
  stack(wing,3.58,7.49,-2.79,3,red)
  outbuilding(-2551.3,8472.5,-2538,8464.1,4.37,3.03,1.86,stone)
  const wash=run(-2568,8465.5,-2556.2,8460.4)
  shell(wash,6.49,3.29,2.46,stone,tile,true)
  for(const k of sides)opening(wash,k*3.21,1.67,1.46,1.25,3)
  door(wash,0,1.04,2.11)
  stack(wash,2.62,5.29,-3.52,2,red)
}

// NHLE 1048303. The abbey's five-bay cruck barn before its use as a
// gymnasium. Large opening in bay two and a small timber lintel in
// bay four. Putlog holes run below the stone coping and finials.
function barn(){
  const f=run(-2543.8,8447.7,-2534.6,8465.2),d=8.6
  shell(f,d,3.86,3.97,stone,tile)
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    g.cyl(0,8.02,.07,.13,.19,.67,buff,8)
    g.ball(0,8.44,.07,.236,.26,.236,trim)
    for(const j of sides){
      g.beam(j*4.47,3.92,.055,0,7.98,.055,.275,buff)
      for(let i=0;i<8;i++)g.box(j*4.12,i*.483+.24,.02,i%2?.56:.37,.42,.21,buff)
      for(const y of [1.57,3.07])g.box(j*2.31,y,.042,.127,.41,.094,iron)
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*f.w/5
    if(Math.abs(i)===1){
      const w=i<0?3.56:1.56,h=i<0?3.47:2.28
      f.box(x,h/2-.29,.037,w,h+.58,.187,oak)
      for(let j=0;j<10;j++)f.box(x+(j-4.5)*w/10,h*.49,.158,.022,h,.036,iron)
      f.box(x,h+.08,.088,w+.57,.23,.3,oak)
      for(const k of sides)for(const y of [.41,h-.43])f.box(x+k*w*.35,y,.19,.31*w,.068,.065,iron)
    }else for(const k of sides)for(const y of [1.54,2.78])f.box(x+k*.97,y,.045,.14,.22,.114,iron)
  }
  for(const row of [
    [-2558,8447,-2544,8440,3.63],[-2523,8441,-2508,8434,6.12],[-2508,8434,-2495,8460,4.29]
  ])outbuilding(...row,3.57,1.87,stone)
}

// Church Farm, NHLE 1182723. Three-storey roughcast front with a
// trellis porch enclosing the west return yard. A low forge and a
// partly timber-framed hipped range stand on opposite sides.
function churchFarm(){
  const f=run(-2740.75,8413.4,-2737.1,8396.24)
  shell(f,6.68,7.94,2.31,lime,slate)
  for(const x of [-5.62,0,5.62]){
    for(const y of [4.1,6.63])sash(f,x,y,1.33,1.58,2)
    if(x!==0)sash(f,x,1.48,1.35,1.67,2)
  }
  for(const x of [-7.66,4.26])stack(f,x,9.83,-3.23,3,red)
  door(f,0,1.1,2.24,green)
  f.box(0,2.63,.82,2.64,.156,2.08,slate,0,0,.19)
  for(const k of sides){
    const g=face(f,k*1.1,.84,k*pi/2)
    for(const u of [-.74,.74])g.box(u,1.13,0,.12,2.83,.12,cream)
    for(let i=0;i<5;i++)for(const j of sides)
      g.beam(j*.76,.03+i*.41,.05,-j*.76,.64+i*.41,.05,.056,cream)
  }
  const wing=run(-2756,8399.7,-2744.3,8402.1)
  shell(wing,6.29,4.69,2.38,stone,tile,true)
  wing.box(0,3.55,.016,wing.w,2.05,.11,brick)
  for(let i=-3;i<=3;i++)wing.box(i*1.71,3.59,.112,.136,2.25,.14,oak)
  door(wing,0,1,2.01)
  for(const k of sides)opening(face(wing,0,.19),k*3.46,3.53,1.12,1.13,2)
  outbuilding(-2746,8408,-2760.6,8405.2,4.82,4.34,2.48,stone)
  const forge=run(-2759,8418,-2747.5,8419)
  shell(forge,4.39,3.14,1.69,stone,tile)
  door(forge,2,2.16,2.13,oak)
  opening(forge,-2.36,1.54,2.35,1.17,4)
  stack(forge,-4.63,4.39,-2.27,2,red)
  // Dated 1813 stable, NHLE 1048304. The roof half hips are
  // represented by hips at the two ends. Brick relieving arches.
  const g=run(-2771,8397.8,-2772.8,8380.1)
  shell(g,6.69,4.29,3.22,stone,tile,true)
  door(g,0,1.64,2.32)
  arch(g,0,2.37,1.02,.31,.228,.18,brick)
  for(const k of sides){
    opening(g,k*4.78,1.72,1.74,1.13,3)
    arch(g,k*4.78,2.35,1.07,.34,.219,.207,brick)
  }
  house(-2725.7,8390.3,-2727.2,8370,11.86,5.97,3.41,stone,2)
  path([[-2731,8421],[-2730,8394],[-2757,8383]],3.24)
  path([[-2769,8420],[-2766,8393],[-2764,8382]],2.73)
  boundary([[-2799,8417],[-2770,8418]],1.09)
  boundary([[-2746,8418],[-2733,8418]],1.13)
  boundary([[-2726,8418],[-2671,8406],[-2676,8389],[-2724,8396]],1.16)
  for(const row of [
    [-2740,8427,-2780,8424,5.6],[-2780,8434,-2799,8433,9.85],
    [-2775,8444,-2797,8443,5.03],[-2763,8447,-2761,8431,5.79],
    [-2745,8448,-2744,8432,5.14],[-2778,8446,-2777,8430,4.12]
  ])outbuilding(...row,3.34,2.63,stone)
}

// The separate smithy marked south of the footbridge, not the
// forge at Church Farm. The furnace hood and open cart shed are
// conjectural. Leave the way clear from the turnpike to the yard.
function smithy(){
  const f=run(-2667,8559.8,-2673.2,8543.16)
  shell(f,6.93,2.96,2.05,stone,slate)
  f.box(0,1.07,.058,4.17,2.87,.18,iron)
  f.box(0,2.54,.076,4.65,.22,.32,oak)
  for(const k of sides){
    opening(f,k*5.47,1.48,2.21,1.16,4)
    f.box(k*2.99,1.12,.15,1.76,2.68,.182,oak)
    for(const dy of [.45,2.28])f.box(k*2.99,dy,.248,1.79,.11,.137,iron)
  }
  stack(f,-5.94,5.07,-3.42,3,red)
  const cart=run(-2658,8561,-2648,8558)
  cart.box(0,2.48,-1.97,cart.w+.28,.23,4.46,slate,0,0,.18)
  for(const x of [-4.8,0,4.8])for(const z of [0,-4.03]){
    cart.box(x,1,z,.27,z<0?3.62:2.67,.27,oak)
    cart.obstacle(x,z,.27,.27)
  }
  house(-2653,8519,-2658,8509,5.84,5.07,2.81,brick)
  house(-2620,8541,-2638,8549,5.67,4.95,2.51,lime,2)
  for(const row of [
    [-2651,8545,-2660,8546,5.24],[-2641,8560,-2634,8557,5.26],
    [-2639,8574,-2641,8564,6.31],[-2661,8579,-2646,8575,4.21],
    [-2664,8575,-2669,8563,3.97],[-2677,8583,-2672,8578,4.75],
    [-2659,8517,-2669,8521,3.87]
  ])outbuilding(...row,2.96,1.76,red)
  parcel([[-2675,8542],[-2620,8534],[-2632,8570],[-2667,8579]],gravel)
  path([[-2627,8490],[-2654,8503],[-2678,8512]],1.74)
  for(const k of sides){
    const g=run(-2648,8501+k,-2638,8496+k)
    g.box(0,.53,0,g.w,.076,.091,oak)
    for(let i=-2;i<=2;i++)g.box(i*2.34,.11,0,.13,1.61,.13,oak)
  }
  boundary([[-2678,8539],[-2687,8519],[-2669,8514]],1.29)
  boundary([[-2667,8577],[-2641,8576],[-2635,8562]],1.09)
}

function cottages(){
  house(-2740.1,8318.4,-2749.2,8300,9.21,5.24,2.85,brick,3)
  house(-2749.2,8300,-2756,8289,5.92,4.41,2.45,lime,2)
  house(-2779,8287,-2790.6,8271.3,6.93,5.27,2.39,stone,2)
  outbuilding(-2787,8298,-2775,8291,5.62,3.54)
  outbuilding(-2790,8328,-2784,8328,5.87)
  path([[-2732,8266],[-2756,8272],[-2773,8280],[-2785,8282]],2.26)
  boundary([[-2736,8317],[-2716,8307],[-2732,8278]],1.41)
  boundary([[-2735,8271],[-2740,8261],[-2782,8285]],1.27)
  // Sheepfold at the crossing of the Wootton path.
  outbuilding(-2666.6,8298.2,-2657.6,8294.2,5.36,2.48)
  outbuilding(-2664,8315,-2642,8306,3.15,2.27,1.38)
  boundary([[-2658,8291],[-2653,8289],[-2652,8292],[-2655,8294]],1.13)

  house(-2709,8493,-2721,8476.6,7.59,4.7,2.64,lime)
  outbuilding(-2704,8499,-2699,8495,6.41,3.39)
  house(-2704,8506,-2712,8497,5.62,4.98,2.21,stone)
  house(-2594,8515,-2581,8505,4.81,5.42,2.17,red)
  outbuilding(-2581,8505,-2592,8494,3.48,2.74)
  boundary([[-2605,8509],[-2581,8491],[-2549,8502]],1.26)
}

function fields(s){
  parcel([[-2685,8336],[-2629,8299],[-2538,8431],[-2571,8448],[-2630,8460]],pasture)
  parcel([[-2694,8613],[-2669,8582],[-2647,8587],[-2628,8665],[-2669,8650]],pasture)
  parcel([[-2584,8493],[-2544,8504],[-2552,8558],[-2599,8514]],lawn)
  parcel([[-2630,8467],[-2577,8448],[-2520,8468],[-2534,8505],[-2593,8488],[-2608,8505]],lawn)
  path([[-2635,8466],[-2599,8455],[-2577,8450],[-2572,8464],
    [-2572,8480],[-2577,8486],[-2583,8483],[-2585,8465],[-2599,8455]],3.23)
  path([[-2574,8458],[-2557,8451],[-2533,8441]],3.35)
  path([[-2572,8567],[-2541,8542],[-2533,8521],[-2511,8491],[-2514,8468]],2.9)
  hedge([[-2690,8337],[-2644,8312],[-2629,8304],[-2540,8432]],1.35)
  hedge([[-2585,8489],[-2544,8501],[-2530,8518],[-2543,8546],[-2563,8561]],1.16)
  hedge([[-2715,8618],[-2688,8651],[-2634,8679],[-2609,8667],[-2556,8597]],1.22)
  hedge([[-2689,8500],[-2659,8488],[-2653,8499]],1.41)
  hedge([[-2800,8448],[-2755,8452],[-2738,8452],[-2724,8429]],1.12)
  hedge([[-2702,8336],[-2677,8391],[-2670,8404]],1.16)
  hedge([[-2652,8423],[-2626,8492]],1.13)
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    const a=-2682+9*i+17*j,b=8338+19*i-6.75*j
    if(b<=8447&&a<-2544)broadleaf(s,a+.85*Math.cos(j+i),b+Math.sin(j-i),5.21+.71*Math.cos(j*7+i))
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const a=-2708+14*i+12*j,b=8618-11*i+13*j
    if(a<-2630)broadleaf(s,a,b,5.7+.53*Math.cos(i*14+j))
  }
  for(const [x,z] of [[-2581,8528],[-2568,8531],[-2563,8516],[-2565,8542],[-2574,8511],[-2555,8522]])
    broadleaf(s,x,z,6.3)
  for(let j=0;j<5;j++)tree(s,-2667+5.44*j,8463+7.43*j,11+j*.55,j,true)
  belt(s,[[-2437,8678],[-2482,8638],[-2542,8585]],9,36)
}

export function abShippon(s){
  manor()
  barn()
  churchFarm()
  smithy()
  cottages()
  fields(s)
}
