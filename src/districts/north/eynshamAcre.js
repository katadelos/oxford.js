import {site} from '../../core/site.js'
import {face,pitch,run,shell,stack,door,opening,arch,oak,trim,iron,pi,sides,slate,brick} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,barn,boundary} from './ducklington.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {attic,shop} from './eynshamMarket.js'

const stone='#bfad90',cream='#eee2c5',green='#314b43',red='#683727'
const tile='#827565',thatch='#978565',pantile='#96583e'

// 20 Acre End Street, post office. Eynsham Image Archive 2424 (1891)
// shows Howe's four-light shop, projecting lantern, two fascias and gate.
// 2011 (1924) records the move in 1921. Postmaster in the Eynsham &
// District Almanac, 1898 p.1. The lettering and poster colours are
// uncertain, as is the exact join with the house beside the OS P.O.
function howe(){
  const f=run(-7897.98,-2789.59,-7892.37,-2789.94)
  shell(f,7.01,4.92,1.45,stone,slate)
  f.box(0,3.98,.043,f.w,2.53,.32,'#e4d4b1')
  shop(f,-.59,4.09,red)
  f.sign('H O W E',-.59,2.8,.324,3.82,.42,red,cream)
  door(f,1.99,.99,2.41,red)
  for(const y of [3.14,5.19])f.box(0,y,.21,5.85,.17,.55,red)
  f.sign('CHEMIST & STATIONER',0,4.84,.237,5.63,.54,red,cream)
  for(let i=-2;i<=2;i++){
    f.box(i,3.9,.22,.94,1.14,.042,i%2?cream:'#c8b783')
    f.box(i,4.3,.248,.71,.11,.026,red)
    for(let j=0;j<4;j++)f.box(i,4.07-.13*j,.248,.59,.029,.026,red)
  }
  f.beam(2.71,3.22,.16,2.71,3.22,1.24,.058,iron)
  f.beam(2.71,2.71,.19,2.71,3.22,.96,.053,iron)
  f.cyl(2.71,2.99,1.15,.276,.181,.54,'#efdc9e',6)
  f.cyl(2.71,3.33,1.15,.062,.324,.21,iron,6)
}

// The Swan with the late C19 door and two dormers (NHLE 1368243,
// Eynsham Almanac 1898). The bay rhythm changes in the west extension.
function swan(){
  const f=house([-7903.45,-2776.8,-7916.11,-2776.71],6.26,5.58,2.89,'ssdss','sssss',tile,'lr')
  for(const k of sides){
    attic(f,k*3.41,5.58,stone)
    f.beam(k*.82,2.41,.04,k*.82,2.84,.84,.104,oak)
  }
  f.box(0,2.88,.46,2.34,.178,1,trim)
  f.sign('SWAN HOTEL',0,3.16,.133,3.68,.392,green,cream)
  const w=house([-7916.11,-2776.71,-7929.5,-2776.98],5.78,5.36,2.64,'ssds','ssss',tile,'')
  for(const k of sides)stack(w,k*3.84,7.12,-5.73,3,brick)
  house([-7903.4,-2770,-7904.11,-2756.29],7,4.69,2.46,'wwdw','wwww',tile,'c')
  barn([-7929.5,-2771.2,-7929.41,-2759.54],3.05,2.51,1.46,slate)
  barn([-7927.03,-2759.54,-7911.2,-2758.36],4.01,2.64,1.88,tile)
  barn([-7906.89,-2736.22,-7905.3,-2756.4],3.2,2.51,1.64,tile)
  parcel([[-7929,-2775],[-7902,-2776],[-7905,-2730],[-7929,-2730]],gravel)
}

// Abbey Street approach to the Baptist Church. NHLE 1048984 and
// Eynsham Baptist Church history, after the 1884 gallery removal.
// The path passes the stores at Lombard Street through an open yard.
function chapel(){
  const f=run(-7820.71,-2751.87,-7822.37,-2743.03)
  f.block(0,-10.46,f.w,20.92)
  masonry(f,0,2.57,-10.46,f.w,7.5,20.92,stone)
  f.box(0,.36,-10.46,f.w+.23,.61,21.13,trim)
  pitch(face(f,0,-10.46,pi/2),0,6.32,0,20.92,f.w,3.52,tile,stone)
  for(const k of sides){
    f.beam(k*(f.w/2+.13),6.28,.08,0,9.98,.08,.246,trim)
    opening(f,k*2.34,4.51,1.68,2.57,4,6)
    f.box(k*2.34,5.97,.172,2.38,.163,.42,trim)
    for(let i=0;i<15;i++)f.box(k*(f.w/2-.151),.77+.37*i,-.15,i%2?.41:.53,.349,.43,trim)
    const side=face(f,k*f.w/2,-10.46,k*pi/2)
    for(const x of [-4.79,4.79])opening(side,x,3.56,2.12,3.87,4,7)
  }
  door(f,0,2.21,2.42,oak)
  arch(f,0,2.21,1.31,.54,.27,.188,trim)
  f.box(0,7.21,.086,2.16,1.11,.19,trim)
  f.sign('BAPTIST CHURCH',0,7.37,.186,2,.31,trim,oak)
  f.sign('ERECTED 1818',0,6.98,.186,1.68,.28,trim,oak)
  barn([-7842.03,-2755.22,-7843.54,-2746],5.26,3.46,2.01,tile)
  path([[-7821.8,-2747.5],[-7798,-2743.92],[-7767.1,-2739.67]],2.39)
  barn([-7868.4,-2740.87,-7866.19,-2751.46],4.19,3.64,2.26,tile)
}

// OS SP4309 parcels 123 and 218. Abbey farmhouse and market over
// the former abbey precinct. EA ridges survive over the stepped house.
// NHLE 1048973 gives the L-plan, 5 bays and the limestone and iron
// barn roofs. Pen heights, gates and the threshing doors are inferred.
function threshingBarn(){
  const f=run(-7851.96,-2603.45,-7823.86,-2608.87),d=8.46,h=3.69
  masonry(f,0,h/2-.55,-d/2,f.w,h+1.1,d,stone)
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,2.81,tile,stone)
  for(const side of [f,face(f,0,-d,pi)]){
    side.box(0,3.58,.07,5.24,.31,.47,oak)
    for(const k of sides){
      side.box(k*2.25,1.43,.078,.24,3.98,.38,oak)
      for(let i=0;i<9;i++)side.box(k*(i+.5)*.234,1.38,.06,.22,4.12,.102,'#584330')
      for(const y of [.45,1.52,2.86]){
        side.box(k*1.04,y,.137,2.06,.109,.068,oak)
        side.box(k*1.73,y,.189,.83,.085,.043,iron)
      }
      side.beam(k*1.99,.57,.161,k*.1,1.41,.161,.115,oak)
      side.beam(k*1.99,2.74,.161,k*.1,1.63,.161,.115,oak)
      for(const bay of [1,2])for(const y of [1.15,2.71]){
        const x=k*bay*f.w/5
        side.box(x,y,.02,.154,.868,.064,iron)
        side.box(x,y+.489,.034,.51,.13,.143,trim)
      }
      for(let i=0;i<9;i++)side.box(k*(f.w/2-.27),.2+i*.394,.013,i%2?.68:.54,.385,.13,trim)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const j of sides)end.beam(j*4.34,h,.015,0,6.62,.015,.196,trim)
    for(const x of [-2,0,2])end.box(x,3.4,.019,.169,.946,.056,iron)
    end.box(0,5.17,.026,.186,.967,.056,iron)
  }
}

function abbey(g){
  const farm=house([-7845.68,-2669.6,-7830.5,-2669.87],9.47,6.14,3.22,'ssdss','sssss',tile,'lr')
  farm.box(0,2.89,.94,2.62,.19,2.06,trim)
  farm.box(0,3.03,.97,2.84,.122,2.19,slate)
  farm.box(0,.07,1.01,2.63,.145,2.12,trim)
  for(const k of sides){
    farm.cyl(k*1.02,1.25,1.76,.13,.15,3.18,trim,8)
    for(const h of [.25,2.71])farm.box(k*1.02,h,1.76,.47,.18,.47,trim)
    farm.obstacle(k*1.02,1.76,.36,.36)
  }
  house([-7830.5,-2678.91,-7819,-2678.77],10.39,5.54,3.49,'swds','ssss',slate,'r')
  barn([-7830.5,-2679.61,-7830.49,-2689.16],5.32,4.58,2.43,tile)
  boundary([[-7819,-2678.77],[-7803,-2657],[-7792,-2656]],.82)
  parcel([[-7860,-2674],[-7821,-2686],[-7814,-2664],[-7832,-2654],[-7858,-2647]],lawn)
  for(const p of [[-7825,-2657,6],[-7836,-2653,6.5],[-7816,-2673,7],
    [-7841,-2684,5.9],[-7847,-2651,6],[-7810,-2659,6.4]])tree(g,...p)

  parcel([[-7888,-2631],[-7791,-2645],[-7785,-2592],[-7877,-2584]],clay)
  barn([-7830.2,-2644.2,-7886.37,-2633.87],5.83,3.47,2.01,tile)
  barn([-7816.09,-2638.11,-7807.83,-2594.74],7.93,4.02,3.44,tile)
  threshingBarn()
  barn([-7828.71,-2599.54,-7826.4,-2586.47],7.07,3.54,2.74,slate)
  barn([-7830.2,-2638.44,-7825.62,-2616.83],6.9,3.21,2.34,slate)
  barn([-7844.31,-2634.89,-7840.87,-2614.3],4.3,2.46,1.94,slate)
  barn([-7802,-2638.7,-7788,-2639],5.99,3.07,1.77,tile)

  parcel([[-7891,-2712],[-7848,-2712],[-7849,-2684],[-7890,-2685]],clay)
  path([[-7859,-2726],[-7859,-2695],[-7853,-2681],[-7853,-2644]],3.53)
  barn([-7901.18,-2688.65,-7901.18,-2714.7],10.32,3.26,2.16,tile)
  barn([-7891,-2684.32,-7855.76,-2682.41],4.45,2.43,1.88,tile)
  barn([-7820.2,-2721.82,-7856.5,-2721.83],4.63,2.94,1.73,slate)
  barn([-7842.42,-2716.76,-7842.54,-2704.8],6.41,3.26,2.49,tile)
  barn([-7823.09,-2717.08,-7823.19,-2705],13.18,3.2,2.15,tile)
  for(const b of [-2706.5,-2700.4,-2694]){
    for(let i=0;i<=5;i++){
      const a=-7884+4.28*i
      for(const side of sides){
        const p=site(0,0,a,b+side*2.04)
        p.box(0,.46,0,.147,1.79,.15,oak)
        p.obstacle(0,0,.17,.17)
        if(i<5){
          const rail=run(a,b+side*2.04,a+4.28,b+side*2.04)
          for(const h of [.42,.82,1.19])rail.box(0,h,0,4.29,.104,.085,oak)
          rail.obstacle(0,0,4.28,.105)
        }
      }
      if(i<5){
        const divider=site(0,0,a,b)
        for(const h of [.42,.82,1.19])divider.box(0,h,0,.088,.104,4.09,oak)
        divider.obstacle(0,0,.104,4.11)
      }
    }
  }
}

function infantSchool(){
  const f=run(-7920.22,-2714.71,-7920.81,-2688.44)
  shell(f,8.81,3.78,3.24,stone,slate)
  for(const x of [-10.16,-5.6,4.01,9.35])opening(f,x,2.04,2.67,2.42,4,3)
  door(f,-.75,1.06,2.46,green)
  stack(f,10.94,6.46,-4.41,2,brick)
  const gable=face(f,0,-4.39,pi/2)
  pitch(gable,0,3.79,0,9.34,5.63,3.34,slate,stone)
  opening(f,0,4.96,1.81,1.72,3,2)
  boundary([[-7928.7,-2717],[-7928.7,-2704]],1.16)
  boundary([[-7928.7,-2700],[-7928.7,-2684],[-7906,-2684]],1.16)
  for(const b of [-2704,-2700]){
    const post=site(0,0,-7928.7,b)
    masonry(post,0,.514,0,.568,2.12,.568,stone)
    post.box(0,1.65,0,.713,.171,.713,trim)
    post.obstacle(0,0,.59,.59)
  }
  path([[-7934,-2702],[-7921,-2702]],2.49)
  parcel([[-7930,-2716],[-7909,-2715],[-7908,-2684],[-7930,-2684]],gravel)
}

// OS 25-inch SP4209 and SP4309. Split at the marked courts, rear doors,
// minor cross-ranges and roof changes inferred. Keep anonymous shops
// where numbering cannot be reconciled with the C20 redevelopments.
export function acreEnd(g){
  howe()
  swan()
  chapel()
  abbey(g)
  infantSchool()
  house([-8190,-2812.74,-8170.3,-2810.52],6.51,4.53,2.84,'wwdwdw','www-w',tile)
  house([-8130.9,-2808.34,-8113.42,-2805.77],6.61,5.2,2.66,'ssdss','sssss',tile)
  house([-8113.42,-2805.77,-8103.18,-2804.31],13.67,4.28,3.36,'wdw','www',pantile,'l')
  house([-8069,-2803.31,-8063.87,-2803.05],19.11,4.67,2.58,'dw','ww',tile,'l')
  house([-8068.85,-2790.16,-8076,-2790.56],11.21,4.94,2.77,'sdw','ss',tile,'r')
  barn([-8068.49,-2756.48,-8068.71,-2778.57],6.41,2.71,1.91,tile)
  house([-8048.56,-2798.93,-8033.32,-2798.28],5.27,4.19,2.47,'dwddww','w-w-w',slate,'lc')
  barn([-8034.81,-2828.9,-8034.81,-2803],5.1,2.84,2.39,tile)
  house([-8026.79,-2797.89,-8000.42,-2795.71],5.4,4.6,2.57,'wsdwdwdw','www-swww',tile,'lcr')
  house([-8054,-2789.03,-8066,-2789.94],5.58,4.3,2.31,'wdw','www',pantile,'r')
  house([-8029.28,-2786.15,-8041.68,-2787.49],5.89,4.82,3.24,'sds','sss',thatch)
  house([-8010.38,-2784.39,-8021.43,-2785.67],6.32,4.71,2.33,'wwd','www',tile,'l')
  house([-7995.28,-2783.75,-8010.38,-2784.39],6.39,4.94,2.53,'ssdss','ss-ss',tile,'r')
  barn([-8008.74,-2745.86,-8009.44,-2777.71],6.32,3.48,2.38,slate)
  house([-7970.18,-2780.19,-7990.48,-2783.62],6.77,5.23,2.84,'wdwwds','wwwsss',slate,'lc')
  barn([-7983.54,-2773.89,-7984.02,-2756.52],6.04,2.78,1.78,tile)
  house([-7950.14,-2777.15,-7970.18,-2780.19],5.48,4.75,2.74,'wsdsdw','wwsss',tile,'lc')
  house([-7939.06,-2777.81,-7950.14,-2777.15],8.94,5.41,3.41,'sds','sss',tile)
  barn([-7942.64,-2769.24,-7942.98,-2749.7],5.98,3.24,2.15,pantile)
  house([-7973.89,-2792.9,-7961.46,-2792.31],5.69,4.34,2.66,'sdww','s-w',tile,'l')
  house([-7959.16,-2792,-7949.94,-2791.4],7.68,5.22,2.79,'sds','sss',slate,'r')
  house([-7943.74,-2790.26,-7921.71,-2789.53],6.15,5.11,2.59,'dwwdwwdw','wwwwwww',tile,'lcr')
  house([-7921.71,-2789.53,-7904.37,-2789.2],5.67,5.01,2.94,'sdsdw','ssss',slate,'r')
  house([-7901.84,-2789.21,-7897.98,-2789.59],7.91,4.6,2.63,'dw','w',tile,'l')
  house([-7873.42,-2793.34,-7850.21,-2796.35],5.9,4.62,2.14,'wdwddwwd','w-wwwwww',tile,'lcr')
  house([-7850.21,-2796.35,-7824.19,-2799.19],5.22,4.65,2.71,'sddwwdww','ssw-wwss',slate,'cr')
  // The slight turn at the party wall is already 89 mm at the rear.
  // Keep the small step in depth between the two back walls.
  house([-7863.21,-2781.36,-7876.36,-2777.84],5.9,4.97,2.46,'wdww','wwww',tile,'r',
    {previous:[-7850.46,-2784.57]})
  house([-7850.46,-2784.57,-7863.21,-2781.36],5.89,4.77,2.54,'ssdww','ssww',tile,'l',
    {next:[-7876.36,-2777.84]})
  house([-7824.01,-2785.16,-7848.91,-2784.89],8.17,5.92,3.67,'ssdwssd','sssss-s',tile,'lcr')
  barn([-7846.01,-2777.2,-7846.6,-2757.57],3.21,2.47,2.06,tile)
  barn([-7829.86,-2759.79,-7828.99,-2777.32],4.23,3,2.37,slate)
  house([-7809.49,-2784.59,-7824.01,-2785.16],4.39,4.38,2.18,'wsdw','www',slate,'r')
  house([-7770.76,-2772.32,-7803.18,-2780.48],5.92,4.73,2.64,'wwdwwddwdw','ww-wwww-w',tile,'lcr')
  house([-7778.83,-2739.17,-7772.46,-2766.29],8.07,5.46,3.04,'wsdwsdswwd','sssswsssw',tile,'lcr')
  barn([-7778.83,-2739.17,-7812.22,-2739.19],5.13,2.67,1.81,pantile)
  barn([-7811.18,-2729.88,-7782.1,-2729.71],4.13,3.03,1.92,tile)
  house([-7790.61,-2661.42,-7787.06,-2681.01],6.2,4.48,2.24,'wdwwwd','ww-ww',tile,'lr')
  house([-7787.06,-2681.01,-7783.32,-2700.83],7.32,4.73,2.46,'wdwwdw','wwww',slate,'r')
  house([-7783.32,-2700.83,-7779.81,-2719.27],6.4,4.31,2.53,'wdwdww','www-w',tile,'c')
  house([-7816.18,-2799.28,-7794.47,-2793.9],5.31,4.68,2.86,'sdswwdw','ss-wws',tile,'lc')
  house([-7794.47,-2794.74,-7769.68,-2787.98],6.1,5.07,2.85,'ssdwssdw','sssssww',slate,'lr')
  for(const ends of [[-8052,-2770,-8054,-2741],[-7979,-2859,-7950,-2857],[-8001,-2752,-8001,-2776.77],
    [-8030,-2776,-8030,-2737],[-7812,-2752,-7787,-2748.31]])barn(ends,4.31)
}
