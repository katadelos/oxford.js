import {site} from '../../core/site.js'
import {face,pitch,run,shell,stack,door,sash,opening,arch,oak,trim,iron,pi,sides,slate,brick} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,barn,boundary} from './ducklington.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {attic,shop} from './eynshamMarket.js'

const stone='#bdab8b',cream='#e4d8bf',green='#28443b',red='#753a2a'
const tile='#807566',thatch='#978565',terra='#905237'

// Eynsham, c.1908, SP4309/4310. Kelly's (Leicester p16445coll4,
// 51807 p.102 and 49160), Eynsham Almanac 1898 pp.1–2. Road-facing
// ranges follow individual groups of hatched or stippled roofs on the
// mosaic. Secondary elevations, unidentified shops, garden divisions
// and much of the lost industrial plant are conjectural.
function gasWorks(){
  // OS parcel 282, works rebuilt 1899. The circle measures 11.4 m.
  parcel([[-7838,-3224],[-7825,-3278],[-7788,-3269],[-7797,-3218]],clay)
  path([[-7803,-3211],[-7802,-3246],[-7816,-3260]],3.3)
  const s=site(0,0,-7816.64,-3260.12)
  s.cyl(0,.08,0,5.68,5.76,1.37,stone,28)
  s.cyl(0,3.07,0,5.41,5.42,5.11,'#485353',32)
  s.cyl(0,5.9,0,1.82,5.45,.68,'#58615c',32)
  s.cyl(0,6.24,0,1.85,1.85,.16,iron,24)
  s.block(0,0,9.87,9.87)
  for(let i=0;i<12;i++){
    const a=pi*i/6,b=pi*(i+1)/6
    const x=Math.sin(a)*5.78,z=Math.cos(a)*5.78,A=Math.sin(b)*5.78,Z=Math.cos(b)*5.78
    s.cyl(x,3.74,z,.119,.153,8.29,iron,8)
    for(const h of [.64,4.21,7.73])s.beam(x,h,z,A,h,Z,.112,iron)
    for(const h of [.74,4.26])s.beam(x,h,z,A,h+3.42,Z,.052,iron)
    s.obstacle(x,z,.24,.24)
  }
  const works=run(-7828.24,-3237.31,-7825.32,-3254.02)
  shell(works,5.69,5.14,2.14,brick,slate)
  door(works,0,2.35,3.12,oak)
  for(const x of [-6.65,-3.63,3.63,6.65])opening(works,x,3.13,1.42,2.06,3,3)
  works.cyl(-4.62,6.1,-3.14,.62,.95,13.11,brick,14)
  works.cyl(-4.62,12.43,-3.14,.77,.74,.52,brick,14)
  house([-7822.84,-3222.7,-7814.72,-3221.29],10.64,4.34,2.41,'dww','ww',slate,'r')
  barn([-7828.13,-3255,-7825.31,-3268.45],2.95,2.79,1.14,slate)
  barn([-7820.3,-3246.29,-7815,-3245.3],4.11)
  boundary([[-7837.4,-3224],[-7807,-3218]],1.41)
  boundary([[-7799.21,-3217.6],[-7797.22,-3217.23],[-7787.54,-3268.38],[-7825,-3278]],1.65)
}

function school(){
  // 1877 school and master's house, SP4209 plot 236. Bell and masonry
  // dressings inferred. Detached infants on Station Road, not here.
  const f=run(-8229.47,-2982.1,-8222.54,-2966.24)
  shell(f,13.82,4.52,4.23,stone,slate)
  for(const x of [-6.26,-2.06,2.06,6.26])opening(f,x,2.56,2.65,2.99,4,3)
  for(const k of sides){
    const gable=face(f,k*f.w/2,-6.91,k*pi/2)
    for(const x of [-4.26,0,4.26])opening(gable,x,2.57,2.57,2.95,4,3)
    gable.cyl(0,6.24,.09,.74,.74,.17,trim,16,0,pi/2)
    gable.cyl(0,6.24,.18,.5,.5,.04,iron,16,0,pi/2)
    f.box(k*.61,9.13,-6.91,.25,1.43,.74,stone)
    f.beam(k*.87,9.8,-6.91,0,10.84,-6.91,.23,trim)
  }
  f.cyl(0,9.26,-6.91,.13,.38,.61,iron,8)
  f.box(0,9.74,-6.91,1.38,.16,.71,trim)
  house([-8214.1,-2950.29,-8195.8,-2954.62],7.14,5.09,2.85,'ssdss','sssss',tile)
  path([[-8233,-2956],[-8220,-2960],[-8214,-2963]],3.21)
  parcel([[-8240,-2987],[-8217,-2991],[-8184,-2970],[-8185,-2941],[-8216,-2941]],gravel)
  // Mount Pleasant and the Star, facing the road as it straightens.
  house([-8300.92,-3063.61,-8304.49,-3086.04],6.4,4.81,2.52,'sdwwdws','wwwww',tile,'lcr')
  house([-8304.49,-3086.04,-8304.65,-3110.4],6.75,4.88,2.64,'wwdwdwwd','wwwwww',tile,'lcr')
  house([-8304.62,-3111.63,-8304.42,-3136.06],5.77,4.56,2.3,'wdwwdwdw','ww-wwww',slate,'lcr')
  house([-8304.22,-3142.17,-8303.64,-3175.52],5.47,4.53,2.35,'wdwwdwdwwdw','ww-wwww-ww',tile,'lcr')
  house([-8355.4,-3218.57,-8373.3,-3191.28],6.82,4.46,2.37,'wwdwdwwdww','wwswwwww',slate,'lcr')
}

function mill(g){
  // Mill Street 3 and 5, NHLE 1198489 and 1048988.
  const three=run(-7763.73,-2785.13,-7761.4,-2797.59)
  shell(three,6.21,5.22,2.67,cream,tile)
  for(const u of [-4.44,-1.48,1.48,4.44])sash(three,u,4.01,1.16,1.37,2)
  for(const k of sides)opening(three,k*3.44,1.46,2.29,1.54,3,2)
  door(three,0,1.07,2.39,oak)
  stack(three,-5.25,7.6,-3.14,2,brick)
  house([-7771.44,-2804.38,-7784.01,-2806.32],6.5,4.63,2.68,'wdsww','wwww',tile,'c')
  const hermitage=run(-7761.4,-2797.59,-7759.06,-2810.41)
  shell(hermitage,11.38,5.21,3.38,cream,tile)
  door(hermitage,0,1.16,2.32,green)
  for(const k of sides){
    for(const y of [1.49,4.02])sash(hermitage,k*4.04,y,1.2,1.49,2)
    attic(hermitage,k*2.9,5.21,cream)
    stack(hermitage,k*5.86,8.35,-5.72,2,stone)
  }
  sash(hermitage,0,4.02,1.19,1.41,2)
  house([-7759.06,-2810.41,-7756.78,-2817.01],6.67,4.87,2.72,'dw','ww',tile,'l')
  house([-7757.21,-2829.88,-7754.81,-2841.47],6.32,4.74,2.6,'sds','sss',tile,'l')
  // Vicarage court just west of the street, below Home Farm.
  const v=house([-7815.22,-2886.27,-7776.68,-2874.08],12.57,6.21,3.29,'ssdsssds','ssssssss',tile,'lcr')
  for(const x of [-12,2,12])attic(v,x,6.21,stone)
  house([-7785.21,-2853.63,-7775.05,-2851.49],20.58,6.16,3.69,'sss','sss',slate,'r')
  parcel([[-7779,-2873],[-7751,-2866],[-7755,-2842],[-7784,-2844]],lawn)
  path([[-7749,-2851],[-7762,-2854],[-7769,-2862],[-7768,-2868],[-7752,-2864]],2.2)
  for(const p of [[-7776,-2864,8.2],[-7767,-2846,6.8],[-7771,-2861,4.3],[-7758,-2859,6.6]])tree(g,...p)
  barn([-7816.8,-2886.55,-7829.9,-2890.48],5.52,3.27,2.11,tile)
  house([-7756,-2886,-7746.6,-2884.7],8.5,4.3,2.65,'wdw','ww',tile,'r')
  barn([-7774.72,-2927.93,-7741.15,-2920.55],6.17,3.39,2.27,tile)
  barn([-7776,-2948,-7744,-2938.53],5.21)
  house([-7737.22,-2937.4,-7736.13,-2945.61],6.73,4.13,3.18,'dw','w',thatch,'l')
  house([-7736.13,-2945.61,-7732.41,-2968],4.66,4.43,2.77,'wsdwds','sssss',slate,'lc')
  barn([-7732.39,-2972.23,-7730.3,-2990],6.22,3.45,1.93,tile)
  house([-7739.83,-2837.89,-7743.88,-2820.41],6.49,4.58,2.13,'wwdww','wwww',tile)
  house([-7736.7,-2867.47,-7740.12,-2840],8.08,4.86,2.72,'wsdwsddw','sswwwws',tile,'lr')
  house([-7730.06,-2903.57,-7736.7,-2867.47],6.9,4.83,2.68,'wdwwdwsdww','wwwwwwwww',tile,'lcr')
  house([-7722.05,-2945.18,-7730.06,-2903.57],6.07,4.51,2.63,'wdwwdwdwwdsw','wwwswwwwww',slate,'lcr')
  house([-7711.64,-3006.22,-7717.82,-2973.04],4.65,4.56,2.14,'wwwdwddww','swww-ww',tile,'lc')
  house([-7700.61,-3032.19,-7706.71,-3018.48],8.71,5.22,2.54,'ssdw','ssss',tile,'lr')
  // Catholic Apostolic chapel and the mineral water works court.
  const chapel=run(-7725.61,-3006.84,-7723.84,-3017.25)
  masonry(chapel,0,3.21,-4.21,chapel.w,8.71,8.42,stone)
  chapel.block(0,-4.21,chapel.w,8.42)
  pitch(face(chapel,0,-4.21,pi/2),0,7.56,0,8.42,chapel.w,3.93,slate,stone)
  door(chapel,0,1.89,2.77,red)
  for(const k of sides){
    opening(chapel,k*2.89,4.59,1.37,3.12,2,4)
    arch(chapel,k*2.89,6.21,.9,.31,.111,.16,trim)
  }
  opening(chapel,0,8.31,1.29,1.32,2,1)
  barn([-7749.02,-3015.3,-7733.68,-3013.47],4.78,3.67,2.39,tile)
  house([-7727.19,-2990.87,-7725.54,-3001.12],18.79,4.76,2.87,'dws','sss',tile)
  parcel([[-7771,-3060],[-7716,-3046],[-7722,-3022],[-7777,-3032]],clay)
  barn([-7771.36,-3041.11,-7751.37,-3036.02],9.7,4.3,2.87,slate)
  barn([-7746.7,-3038,-7726.11,-3034.47],4.41,2.33,1.6,tile)
  house([-7718.13,-3035,-7708.31,-3067],7.32,4.52,2.73,'wdwwddwwd','ww-wwwww',tile,'lcr')
  house([-7708.31,-3067,-7702.74,-3091],7,4.44,2.67,'dwdswdw','www-ww',tile,'lcr')
  house([-7702.74,-3091,-7696.46,-3129],5.29,4.65,2.63,'wdwdwwdwwd','wwwwswww',slate,'lcr')
  house([-7729.31,-3149.32,-7693.92,-3144.9],6.34,4.52,2.37,'wsdwwdwwdwwd','ww-www-wwww',slate,'lcr')
  house([-7712.27,-3163.16,-7690.04,-3156.49],7.82,4.62,2.8,'wdwdwsdw','wwwwwww',tile,'lcr')
  barn([-7693.54,-3169.71,-7687.22,-3167.36],17,3.47,2.91,tile)
}

// Newland Street. Archive 1465 (Sawyer's summer sale, 1 July 1907)
// and Eynsham Record 28 p.42 place the lost store by the smithy.
// Identify the range by the east yard, exact shop divisions uncertain.
function newland(g){
  house([-7694.26,-3019.22,-7678.4,-3019.37],5.48,4.59,2.29,'wsdw','wwww',tile,'l')
  house([-7669.3,-3022.57,-7641.13,-3028.52],5.91,4.84,2.5,'wdwwdwwd','wwww-ww',tile,'lcr')
  house([-7641.13,-3028.52,-7630.9,-3030.61],6.49,4.72,2.43,'sds','ssw',tile,'l')
  const hart=house([-7619.4,-3034.35,-7599.19,-3039.2],7.49,4.93,3.13,'ssdwss','swwss',tile,'lr')
  hart.sign('WHITE HART',0,2.99,.12,3.88,.51,green,cream)
  barn([-7601,-3046.29,-7589.8,-3048.93],12.72,3.18,2.79,tile)
  house([-7599.19,-3039.2,-7590.69,-3041.16],7.19,5.02,2.57,'wds','wws',tile,'r')
  barn([-7587,-3041.71,-7573.51,-3044.58],6,3.03,2.31,tile)
  const sawyer=run(-7573.51,-3044.58,-7553.25,-3048.74)
  shell(sawyer,6.76,5.47,2.16,cream,slate)
  stack(sawyer,.28,7.5,-3.38,2,brick)
  for(const x of [-8.48,-5.13,-1.76,1.94,6.33])sash(sawyer,x,4.27,1.29,1.52)
  opening(sawyer,-8.72,1.51,1.21,1.27,2,2)
  for(const x of [-5.16,-1.77])shop(sawyer,x,2.76,green)
  shop(sawyer,1.79,2.81,red,'SAWYER')
  door(sawyer,3.91,1.06,2.33,red)
  shop(sawyer,6.48,3.37,red)
  door(sawyer,9.12,.94,2.31,green)
  for(let i=0;i<7;i++)sawyer.cyl(.91+i*1.12,3.17,.466,.474,.476,.125,trim,18,0,pi/2)
  house([-7553.25,-3048.74,-7531.43,-3053.82],7.29,4.78,2.6,'wwdwdw','wwwww',tile,'lc')
  barn([-7540.5,-3059.96,-7540.32,-3066.42],4.32)
  barn([-7538.11,-3078.09,-7547.03,-3074.1],8.07,3.46,2.44,slate)

  // NHLE 1368249, 37 Newland Street. Three bays in either range,
  // canted ground-floor projections and a taller eastern half.
  const front=run(-7518.2,-3075.17,-7490.5,-3079.06)
  for(const k of sides){
    const p=face(front,k*front.w/4,0)
    p.w=front.w/2
    const h=k<0?5.91:8.5
    shell(p,11.78,h,3.6,stone,tile)
    for(const x of [-4.53,0,4.53]){
      sash(p,x,4.54,1.38,1.77,2)
      if(k>0)sash(p,x,7.3,1.24,1.6,2)
    }
    door(p,0,1.22,2.68,green)
    p.box(0,3.01,.49,2.43,.196,1.41,trim)
    sash(p,-k*4.53,1.72,1.63,1.91)
    const bay=face(p,k*4.53,1.02)
    bay.box(0,1.19,-.53,2.01,3.91,1.08,stone)
    bay.obstacle(0,-.51,3.48,1.04)
    sash(bay,0,1.72,1.77,1.96,2)
    for(const j of sides){
      const side=face(bay,j*1.43,-.54,j*.896)
      side.box(0,1.19,-.04,1.42,3.9,.126,stone)
      sash(side,0,1.72,1.03,1.96,1)
    }
    bay.box(0,3.21,-.46,3.56,.24,1.39,trim)
    stack(p,-k*4.54,h+3.32,-5.89,3,brick)
  }
  parcel([[-7526,-3080],[-7481,-3087],[-7476,-3063],[-7525,-3055]],lawn)
  path([[-7496,-3056],[-7496,-3077]],1.91)
  boundary([[-7526,-3055],[-7500,-3061]],.92)
  tree(g,-7511,-3065,7.8)
  const newInn=house([-7474,-3066.22,-7449.2,-3072.11],7.24,5.12,2.94,'wwssdww','wsssw',tile,'lcr')
  newInn.sign('NEWLAND INN',0,2.99,.127,4.51,.46,red,cream)
  barn([-7475.08,-3070.63,-7478.1,-3095.2],5.18,3,2.47,tile)
  barn([-7437,-3080.38,-7437.42,-3119.53],5.93,3.49,2.36,tile)
  barn([-7437.42,-3119.53,-7411.03,-3117.3],6.68,2.57,2.4,slate)
  house([-7422.35,-3077.41,-7401.35,-3083.99],8.26,5.07,2.68,'wsdwws','wswws',tile,'rl')
  house([-7334.76,-3103.22,-7324.32,-3106.97],6.28,4.46,2.35,'wdw','www',slate,'l')
  house([-7324.32,-3106.97,-7314.58,-3110.24],6.28,4.46,2.35,'wdw','www',slate,'r')
  house([-7314.58,-3110.24,-7303.44,-3114.22],6.28,4.46,2.35,'wdww','www',slate,'r')

  house([-7678.53,-3008.21,-7695.72,-3006.4],4.68,4.42,2.57,'wdwwd','wwww',tile)
  house([-7610.11,-3017.76,-7626.69,-3014.12],5.61,4.32,2.12,'wwdww','wwsww',slate)
  house([-7579.42,-3024.54,-7610.11,-3017.76],6.56,4.67,2.35,'wdwsdwdww','ww-wwwws',tile,'lcr')
  house([-7550.16,-3030.84,-7579.42,-3024.54],6.51,4.46,2.66,'dwsdwswdw','wwsww-ww',tile,'lcr')
  house([-7520.12,-3037.85,-7550.16,-3030.84],6.55,4.91,2.8,'swdwsdwwd','swswwwws',slate,'lcr')
  // Malthouse and Gables, NHLE 1198560, on either side of Queen Street.
  house([-7480.94,-3044.39,-7490.98,-3042.37],22.61,5.79,3.93,'wsw','wsw',tile)
  const m=house([-7504.62,-3021.18,-7503.19,-3041.35],5.81,5.45,2.91,'wwdww','wwwww',tile,'l')
  opening(face(m,0,-5.81,pi),0,4.17,1.34,1.23,2,1)
  barn([-7519.42,-3011,-7503.21,-3010.21],5.87,4,3,tile)
  barn([-7503,-3010.17,-7505.91,-2996.11],8.19,3.82,2.37,tile)
  barn([-7445,-3050,-7479.52,-3045.13],5.22,3.46,2.13,tile)
  barn([-7452.12,-3027.33,-7448.69,-3042],6.09,3.63,2.81,tile)
}

// Ragged edge at Queen's Head, brewery alleys and smithy. Retain
// the south-side setbacks on High Street.
function highStreet(g){
  house([-7729.61,-2807.13,-7721.11,-2803.29],6.81,4.63,2.76,'sdsw','wwww',tile,'r')
  house([-7719.4,-2802.28,-7704.55,-2796.62],9.21,5.29,2.77,'wsdsw','sswsw',tile,'l')
  house([-7704.55,-2796.62,-7694.05,-2792.64],10.29,5.47,3.51,'sds','sss',tile)
  const corner=house([-7693.15,-2792.4,-7679.94,-2788.28],10.37,5.44,3.21,'--dsw','ssss',tile,'lr')
  shop(corner,-3.91,4.39,red)
  barn([-7695.41,-2806.46,-7687.33,-2802.42],14.43,3.73,2.24,tile)
  house([-7675.96,-2784.21,-7653.42,-2778.25],6.16,4.79,2.41,'wsdwwdw','wwwsww',tile,'lr')
  house([-7652.13,-2785.27,-7648.85,-2804.16],5.32,4.27,2.27,'wwdwswdw','wwww-w',tile,'c')
  house([-7641.61,-2776.14,-7620.4,-2770.72],7.52,5.49,2.67,'wsdwds','sswsww',slate,'rl')
  barn([-7641.61,-2776.14,-7636.45,-2800.78],4.3,3.6,2.18,tile)
  barn([-7650.17,-2810.81,-7634.8,-2804.58],6.52,4.31,2.29,slate)
  const brewery=run(-7602.44,-2769.18,-7575.01,-2766.8)
  shell(brewery,5.19,4.91,2.48,stone,tile)
  for(const x of [-11,-7,-3,1,5,9])opening(brewery,x,3.71,1.43,1.68,2,2)
  door(brewery,1,2.32,2.75,green)
  barn([-7603.59,-2774.29,-7599,-2796.62],6.18,4.31,2.97,slate)
  barn([-7599,-2796.62,-7588.4,-2792.5],6.31,4.38,2.41,tile)
  barn([-7605.36,-2812.8,-7597.52,-2843.77],5.17,4.32,2.38,tile)
  brewery.cyl(-10.47,5.1,-6.62,.48,.82,11.44,brick,14)
  brewery.obstacle(-10.47,-6.62,1.52,1.52)
  house([-7564.52,-2766.17,-7559.92,-2790.68],4.25,4.49,2.25,'wwdswdw','swww-w',tile,'lc')
  house([-7541.27,-2764.38,-7513.78,-2762.05],5.79,4.24,2.54,'wwdwdwwd','wwwsww',tile,'lcr')
  barn([-7540.13,-2789.53,-7514.2,-2781.72],4.71)
  house([-7540.25,-2823.12,-7536.61,-2845.56],5.62,4.72,2.44,'wdwwsd','wwwws',tile,'lr')
  const queen=house([-7529.83,-2859.44,-7537.19,-2861.23],10.69,5.34,3.42,'sdw','sss',tile,'l')
  queen.sign('QUEEN’S HEAD',0,2.93,.142,4.1,.47,green,cream)
  barn([-7522.12,-2880.98,-7516.43,-2909.43],5.61,2.92,2.48,tile)
  barn([-7507.17,-2915.31,-7486.13,-2909.42],4.5,2.42,1.63,tile)
  house([-7658.37,-2763.85,-7671.62,-2767.91],4.34,4.49,2.29,'swdww','wwwww',tile,'cl')
  barn([-7640.28,-2759.06,-7658.37,-2763.85],4.98,2.93,2.15,tile)
  barn([-7640.46,-2753.66,-7641.92,-2743.41],5.18,2.94,1.87,tile)
  const shrub=house([-7590.41,-2746.12,-7619,-2744.58],8.37,6.1,3.28,'sssdsss','sssssss',tile,'lr')
  for(const k of sides)attic(shrub,k*7.67,6.1,stone)
  parcel([[-7619,-2759],[-7585,-2757],[-7593,-2730],[-7615,-2734]],lawn)
  path([[-7604,-2761],[-7604,-2745]],1.89)
  for(const p of [[-7583,-2744,7],[-7615,-2753,6.6],[-7563,-2725,8.6],[-7510,-2719,11]])tree(g,...p)
  house([-7526.11,-2740.54,-7544.36,-2748.26],5.43,4.59,2.31,'wdwsw','wwww',tile,'r')
  barn([-7477.3,-2721.53,-7475.27,-2746.22],4.93,3.02,2.15,tile)
}

export function eynshamLanes(g){
  gasWorks()
  school()
  mill(g)
  newland(g)
  highStreet(g)
}
