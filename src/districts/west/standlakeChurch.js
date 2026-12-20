import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,opening,stack,door,pitch,pi,sides,iron,trim,slate,lead,arch} from '../../architecture/range.js'
import {shell,belt,boundary,buff,stone,tile,brick,lime,sash,house,outbuilding} from '../east/oldHeadingtonFabric.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// St Giles after Rolfe's 1880-91 restoration. NHLE 1367885, Kelly’s
// Oxfordshire p.321 (Leicester 49378), OS 25-inch BM 222. EA 1 m
// SP 397 036 DSM less DTM gives a 9.7 m nave ridge and 19 m on the
// spire. Finial, original roof colour and individual tracery inferred.
function spire(f){
  const r=2.32,stonework='#c4b498'
  f.cyl(0,5.66,0,r,r,13.46,stonework,8,0,0,pi/8)
  f.block(0,0,4.35,4.35)
  for(const y of [.48,5.87,9.12,12.34,13.29])f.cyl(0,y,0,r+.17,r+.19,.24,trim,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=i*pi/4,side=face(f,0,0,a),panel=face(side,0,2.14)
    lancet(panel,0,9.67,.82,2.11,2,.49,true)
    panel.box(0,11.88,.15,1.39,.16,.39,buff)
    if(i>3&&i<7)lancet(panel,0,6.62,.5,1.81,1,.47)
    const corner=face(f,0,0,a+pi/8)
    for(const [y,h,d] of [[1.12,4.2,.75],[4.51,2.6,.56],[6.97,2.51,.36]]){
      corner.box(0,y,r+d/2-.07,.49,h,d+.16,stonework)
      corner.box(0,y+h/2,r+d/2-.07,.55,.17,d+.27,trim,0,0,.31)
    }
    corner.obstacle(0,2.48,.5,1.14)
    for(let j=-1;j<=1;j++){
      const u=j*.61
      for(const k of sides){
        panel.box(u+k*.27,12.64,0,.087,.47,.24,buff)
        panel.beam(u+k*.27,12.86,0,u,13.11,0,.12,buff)
      }
    }
    corner.beam(0,13.14,1.93,0,20.61,0,.101,trim)
  }
  f.cyl(0,16.72,0,.035,1.99,7.83,buff,8,0,0,pi/8)
  f.cyl(0,20.91,0,.03,.07,.96,iron,8)
  f.box(0,21.08,0,.51,.063,.064,iron)
  f.cyl(-.1,3.88,2.29,.82,.82,9.24,stonework,8)
  f.cyl(-.1,8.95,2.29,.06,.96,1.03,stonework,8)
  for(let i=0;i<3;i++)f.box(-.1,1.4+i*2.39,3.07,.15,.73,.08,iron)
  f.obstacle(-.1,2.33,1.52,1.59)
}

function support(f,x){
  masonry(f,x,1.14,.36,.67,3.68,.78,stone)
  f.box(x,3,.36,.72,.21,.88,trim,0,0,.29)
  f.box(x,3.46,.2,.58,.77,.44,buff)
  f.box(x,3.89,.21,.63,.17,.52,trim,0,0,.28)
  f.obstacle(x,.36,.67,.8)
}

export function stGiles(s){
  const f=site(0,0,-11285,2883,-.626)
  spire(f)
  const nave=face(f,10.5,3.25)
  nave.w=17
  shell(nave,6.5,8.26,1.83,stone,tile)
  for(const k of sides){
    const upper=face(f,9.7,3.25*k,k<0?pi:0)
    const aisle=face(f,9.7,7.08*k,k<0?pi:0)
    const west=face(f,2,5.11*k,-pi/2)
    masonry(aisle,0,1.59,-1.94,15.4,5.86,3.88,stone)
    aisle.block(0,-1.94,15.4,3.88)
    aisle.box(0,5.46,-1.93,15.67,.19,4.52,tile,0,0,.453)
    aisle.box(0,4.55,0,15.53,.19,.31,trim)
    lancet(west,0,1.1,2.21,2.98,k===1?4:2,1.21)
    for(let j=0;j<4;j++){
      const u=(j-1.5)*3.85
      lancet(upper,u,6.57,1.24,1.33,2,.49)
      if(j!==1)lancet(aisle,u*k,1.05,1.98,2.86,3,1.06)
      else door(aisle,u*k,1.36,2.4)
      support(aisle,(u-1.82)*k)
    }
    const cross=face(f,23.31,k*5.92,pi/2)
    cross.w=12.08
    shell(cross,6.28,6.38,2.38,stone,lead)
    const end=face(f,20.17,k*11.91,k<0?pi:0)
    lancet(end,0,1.71,3.24,4.83,3,1.96)
    for(const j of sides)support(end,j*2.76)
    lancet(face(f,17.03,k*9.57,-pi/2),0,1.23,1.94,3.37,k>0?2:1,1.14)
    const east=face(f,23.31,k*7.66,pi/2)
    if(k>0)lancet(east,0,1.39,2.13,3.19,2,1.23)
    else for(const j of sides)lancet(east,1.62*j,1.49,1.02,3.55,1,1.22)
  }
  const chancel=face(f,29.43,3.18)
  chancel.w=12.59
  const rear=shell(chancel,6.36,5.38,3.02,stone,tile)
  for(const k of sides){
    lancet(chancel,k*3.61,1.37,2.56,3.22,3,1.37)
    lancet(rear,k*3.62,1.41,1.11,3.17,1,1.03)
    support(chancel,k*5.92)
    support(rear,k*5.92)
  }
  door(chancel,0,1.23,2.16)
  arch(chancel,0,1.83,.83,.66)
  const east=face(f,35.725,0,pi/2)
  for(let j=-1;j<=1;j++)lancet(east,j*1.38,1.56,1.04,4.83-.75*Math.abs(j),1,1.08)
  // Open porch with recessed door. The approach continues to the yard gate.
  const porch=face(f,7.77,10.63)
  for(const k of sides){
    masonry(porch,k*1.48,1.04,-1.78,.56,3.89,3.55,stone)
    porch.obstacle(k*1.48,-1.78,.56,3.55)
  }
  porch.footprint(0,-1.78,3.48,3.55)
  porch.box(0,2.87,-.21,3.52,.42,.5,stone)
  pitch(face(porch,0,-1.78,pi/2),0,3,0,3.56,3.56,1.69,tile,stone)
  arch(porch,0,1.86,1.24,.91,.47,.22)
  const yard=[[-11333,2885],[-11273,2846],[-11231,2866],[-11275,2931],[-11333,2885]]
  parcel(yard,lawn)
  boundary([yard[0],yard[1],[-11236,2864]],1.21)
  boundary([[-11234,2870],yard[3],[-11282,2925]],1.21)
  boundary([[-11286,2922],yard[4]],1.21)
  path([[-11234,2867],[-11249,2883],[-11266,2895],porch.point(0,0),porch.point(0,-3.5)],1.75)
  path([[-11266,2895],[-11281,2917],[-11287,2927]],1.32)
  for(const [x,z] of [[34,-5],[6,15]]){
    f.box(x,.47,z,2.09,1.27,1.13,stone)
    f.box(x,1.17,z,2.29,.21,1.35,buff)
    if(z>0)f.cyl(x,1.39,z,.31,.31,1.74,trim,12,pi/2)
    f.obstacle(x,z,2.25,1.21)
  }
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const x=-6.2-3.22*i,z=-7+3.43*j,h=.91+.19*Math.sin(i*4+j)
    f.box(x,h/2-.19,z,.18,h+.37,.68,buff)
    f.cyl(x,h,z,.34,.34,.18,buff,8,pi/2)
    f.obstacle(x,z,.23,.73)
  }
  belt(s,[[-11329,2884],[-11303,2866],[-11276,2851]],11.4,10)
  tree(s,-11260,2857,10.4)
  tree(s,-11298,2906,9)
}

// NHLE 1053147, Old Rectory. Lower rendered hall between gable
// fronts, with Tuckwell's double doors. The replacement casements
// postdate the scene, so earlier glazing is reconstructed.
function rectory(){
  const f=run(-11136,3001,-11124,3017)
  const middle=face(f,0,-1)
  middle.w=8.4
  shell(middle,7.5,4.24,3.48,lime,tile)
  for(const k of sides){
    const x=k*6.94,d=k<0?16.2:10.8
    const wing=face(f,x+2.89,-d/2,pi/2)
    wing.w=d
    shell(wing,5.78,5.92,3.01,stone,tile)
    const end=face(f,x,0)
    end.cyl(0,9.24,0,.045,.32,.74,trim,4,0,0,pi/4)
    if(k>0){
      sash(end,0,1.58,2.3,1.82,3)
      sash(end,0,4.45,1.44,1.74)
      opening(end,0,6.98,1.17,1.02,2)
    }else for(const y of [1.63,4.48]){
      opening(end,0,y,1.92,1.65,3)
      end.box(0,y+.98,.13,2.49,.13,.27,trim)
    }
    stack(wing,0,8.36,-2.9,3,stone)
    for(let j=0;j<3;j++){
      const side=face(f,k*9.83,-d*(j+.5)/3,k*pi/2)
      opening(side,0,1.52,1.41,1.53,2)
      opening(side,0,4.46,1.42,1.4,2)
    }
    const dormer=face(middle,k*2.14,.05)
    dormer.box(0,4.76,-.61,1.87,1.49,1.46,stone)
    pitch(face(dormer,0,-.61,pi/2),0,5.48,0,1.54,1.92,.92,tile,stone)
    opening(face(dormer,0,.14),0,4.87,1.24,.97,2)
  }
  f.box(0,1.08,-.52,8.12,3.98,1.2,stone)
  f.box(0,3.17,-.52,8.32,.25,1.44,tile,0,0,.25)
  f.obstacle(0,-.52,8.12,1.19)
  door(face(f,0,.1),-1.68,1.78,2.53)
  opening(face(f,0,.1),2.07,1.59,1.89,1.41,3)
  boundary([[-11118,3019],[-11133,3026],[-11124,3046]],1.47)
}

// Tiller, Oxoniensia 71 (2006), plate X. Paired white barred
// lancets, darker headers, two tablets and recessed plank door.
// The OS leader points to this gable on the west edge of the Green.
function methodist(){
  const f=run(-11155.7,3167.8,-11145.4,3169.8)
  shell(f,5.94,4.91,2.87,'#ad6746',slate)
  const end=face(f,f.w/2,-2.97,pi/2)
  for(let j=0;j<13;j++)end.box(0,.39+j*.34,.02,5.93,.069,.057,'#795139')
  function window(g,x){
    lancet(g,x,1.49,.87,3.02,1,.72)
    for(const k of sides)g.box(x+k*.147,2.82,.174,.031,2.67,.04,lime)
    for(let i=0;i<8;i++)g.box(x,1.59+i*.31,.176,.94,.032,.042,lime)
  }
  for(const k of sides){
    window(end,1.86*k)
    for(const x of [-2.26,2.26])window(k<0?face(f,0,-5.94,pi):f,x)
  }
  lancet(end,0,.1,1.25,3.03,1,.91,true)
  end.box(0,1.13,.25,1.12,2.22,.11,'#56311e')
  end.box(0,4.21,.092,.59,.74,.16,buff)
  end.box(0,5.82,.092,.63,.53,.16,buff)
}

function school(){
  const f=run(-11190,3034,-11174,3040)
  shell(f,7.2,4.59,2.76,stone,slate)
  for(const x of [-5.8,-1.42,2.3,5.7])opening(f,x,2.46,2.16,2.78,3,3)
  const east=face(f,f.w/2,-3.6,pi/2)
  lancet(east,0,1.44,3.13,4.09,3,1.24)
  east.box(0,7.44,0,1.44,.19,.82,buff)
  for(const k of sides){
    east.box(.53*k,8.13,0,.28,1.24,.68,buff)
    east.beam(.7*k,8.7,0,0,9.44,0,.19,trim)
  }
  east.cyl(0,8.07,0,.17,.36,.55,iron,12)
  house(-11181,3018,-11185,3026,7.15,5.43,2.17,stone)
  outbuilding(-11189,3017,-11192,3022,3.5)
  boundary([[-11199,3028],[-11176,3043],[-11165,3046],[-11165,3035]],.84)
  path([[-11158,3031],[-11166,3033],[-11174,3031]],2.5)
}

// Church End, from the farm to the schoolyard. Secondary dwellings
// follow 25-inch ranges, with heights and openings inferred where lost.
export function churchEnd(s){
  stGiles(s)
  rectory()
  school()
  methodist()
  house(-11216,2877,-11230,2869,8.2,5.16,2.81,stone)
  outbuilding(-11216,2879,-11207,2887,4.08)
  outbuilding(-11234,2904,-11223,2913,4.92)
  outbuilding(-11224,2915,-11241,2932,4.7)
  outbuilding(-11191,2912,-11198,2899,4.08)
  house(-11173,2970,-11177,2959,6.36,4.58,2.97)
  outbuilding(-11170,2984,-11174,2972,3.05)
  house(-11190,2979,-11180,2975,5.65,3.88,2.25,stone,1,'thatch')
  house(-11192,2994,-11175,2999,5.21,4.48,2.07,buff,2)
  outbuilding(-11170,2998,-11162,3000,3.53)
  house(-11155,3029,-11155,3046,5.28,4.64,2.42,stone,3)
  house(-11166,3059,-11174,3071,6.05,4.79,2.33,stone,2)
  outbuilding(-11196,3053,-11208,3070,4.12)
  house(-11187,3084,-11181,3077,5.3,3.61,2.51,stone,1,'thatch')
  house(-11187,3111,-11196,3106,5.52,4.12,2.31,buff)
  house(-11174,3125,-11185,3118,5.65,4.72,2.18,stone)
  house(-11147,3116,-11140,3138,3.9,3.67,1.93,stone,3,'thatch')
  house(-11173,3139,-11154,3137,5.92,4.83,2.24,stone,2)
  outbuilding(-11174,3140,-11180,3155,3.82)
  outbuilding(-11184,3160,-11169,3164,3.84)
  house(-11147,3177,-11148,3190,5.54,4,2.63,stone,2,'thatch')
  house(-11148,3190,-11149,3201,6.1,5.39,2.45,brick)
  boundary([[-11182,2956],[-11174,2956],[-11163,2987]],.86)
  boundary([[-11198,3008],[-11166,3016],[-11165,3028]],1.03)
  boundary([[-11163,3059],[-11157,3072],[-11156,3097]],.91)
  boundary([[-11159,3115],[-11153,3141],[-11148,3156]],.95)
  parcel([[-11129,3175],[-11107,3188],[-11127,3199]],lawn)
  for(const line of [[[-11190,2855],[-11165,2830],[-11128,2860]],[[-11233,2967],[-11218,2978],[-11210,3013]],
    [[-11149,2977],[-11136,2983],[-11114,2975]],[[-11147,3029],[-11149,3055],[-11133,3088]],
    [[-11224,3134],[-11210,3152],[-11191,3155]],[[-11213,3095],[-11205,3076]]])belt(s,line,10.5,11.5)
}
