import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,passage,arch,door,opening,stack,pediment,pi,sides,iron,oak,pane,slate,trim} from '../../architecture/range.js'
import {house,outbuilding,shell,boundary,sash,stone,buff,brick,green,lime} from '../east/oldHeadingtonFabric.js'

// Oxford Road, Abingdon, c.1910. Berkshire OS 25-inch SU 50 97
// and SU 50 98. EA 1 m DSM less DTM for the church and convent.
// The workhouse was demolished. Its elevations and yard fittings
// are reconstructed from the plan and descriptions.
const red='#9d604a',ochre='#beaa8c',clay='#8c5541',dress='#d9c9aa'

function range(a,b,A,B,d,h,r,col,roof){
  const f=run(a,b,A,B)
  shell(f,d,h,r,col,roof)
  return f
}

// Abingdon Town Council, The Workhouse Estate, and Peter Higginbotham,
// The Workhouse in Abingdon. Sampson Kempthorne's modified Y plan with
// four storeys, a central observation point and six separated courts.
function workhouse(){
  const centre=site(0,0,-982.75,8801.5)
  centre.cyl(0,5.9,0,5.46,5.46,13.8,red,6,0,0,pi/6)
  centre.cyl(0,12.86,0,5.74,5.74,.33,trim,6,0,0,pi/6)
  centre.cyl(0,14.36,0,1.64,5.72,2.98,slate,6,0,0,pi/6)
  centre.cyl(0,16.24,0,1.63,1.63,1.11,iron,6,0,0,pi/6)
  centre.block(0,0,8.26,8.26)
  for(const [x,z] of [[-982.4,8767.3],[-960.3,8814.9],[-1009.7,8814.3]]){
    const axis=run(-982.75,8801.5,x,z)
    const wing=face(axis,1.98,3.19)
    wing.w=axis.w-3.96
    const rear=shell(wing,6.38,11.75,2.11,red,slate)
    const count=Math.round(wing.w/3.41)
    for(const f of [wing,rear]){
      for(let j=0;j<count;j++){
        const x=(j+.5-count/2)*wing.w/count
        for(let floor=0;floor<4;floor++){
          const y=floor*2.84+1.59
          if(j===1&&!floor)door(f,x,1.09,2.26,green)
          else sash(f,x,y,.81,1.36)
        }
      }
      f.box(0,11.64,.04,wing.w,.24,.36,dress)
      f.box(0,3.05,.03,wing.w,.16,.25,buff)
    }
    for(const k of sides)stack(wing,k*wing.w*.31,13.37,-3.19,3,brick)
  }
  const yards=[[-1004,8762.6],[-960.4,8763.3],[-940.8,8800.3],[-962.7,8837.4],[-1006.4,8836.9],[-1025.4,8798.1]]
  parcel(yards,gravel)
  for(const [a,b,A,B,d,h] of [
    [-983.9,8768,-1001.2,8767.6,5.03,4.16],
    [-961.7,8766.2,-979.4,8766.1,3.23,3.41],
    [-947.5,8800.1,-962.2,8772.1,5.78,5.62],
    [-962.6,8837.4,-984.5,8837.2,6.11,5.64],
    [-984.5,8837.2,-1006.5,8836.9,6.11,5.59],
    [-1002.1,8831.1,-1018.8,8798.6,5.55,5.05],
    [-1025.4,8798.1,-1016.9,8783.1,3.14,3.18],
    [-1014.5,8780.2,-1004,8762.6,3.11,3.18]
  ]){
    const f=range(a,b,A,B,d,h,d*.35,red,slate)
    const n=Math.round(f.w/3.33)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      if(j===1)door(f,x,1.09,2.16,oak)
      else opening(f,x,1.81,.91,1.23,2,1,lime)
      if(h>4.7)opening(f,x,h-.98,.84,1.11,2,1,lime)
    }
  }
  boundary([[-1020.3,8782.2],[-1009.5,8787],[-985.9,8799.5]],2.83)
  boundary([[-982.7,8805.6],[-982.7,8830.8]],2.72)
  boundary([[-979.4,8797.7],[-963.7,8790],[-953.8,8786]],2.65)
  const entrance=run(-962.7,8837.4,-940.8,8800.3)
  passage(entrance,6.61,5.88,1.87,2.61,1.26,red)
  pitch(entrance,0,5.88,-3.31,entrance.w,6.62,2.28,slate,brick)
  for(const k of sides){
    for(let j=1;j<=5;j++)for(const y of [1.81,4.43])sash(entrance,k*(j*3.76+.52),y,1.01,1.36)
    stack(entrance,11.11*k,7.91,-3.31,4,brick)
    entrance.box(3.06*k,2.91,.08,.48,6.07,.32,stone)
  }
  pediment(entrance,0,5.86,6.63,1.24,dress)
  entrance.box(0,4.72,.12,3.19,.69,.21,buff)
  entrance.sign('1835',0,4.73,.25,1.34,.5,buff,iron)
  path([[-936.6,8826.1],[-952,8818.9],[-959.6,8814.4]],3.64)
  path([[-952.1,8863],[-974,8885],[-1002,8891],[-1004,8840],[-1029,8798],[-1007,8758],[-959,8758],[-936,8800],[-947,8813]],3.11)
  // St Margaret's, the corrugated iron chapel of about 1884.
  const chapel=range(-925.3,8734.35,-910.1,8730.8,6.2,3.4,2.57,'#bbb9a7','#898881')
  for(let i=0;i<5;i++)lancet(chapel,(i-2)*2.96,.92,.95,1.92,1,.46)
  const porch=face(chapel,-chapel.w/2,-3.1,-pi/2)
  door(porch,0,1.32,2.3,oak)
  arch(porch,0,2.28,.81,.83,.21,.19,lime)
  porch.box(0,6.18,0,.14,1.21,.15,iron)
  porch.box(0,6.47,0,.76,.13,.15,iron)
  path([[-954,8761],[-934,8733],[-925,8730.6]],1.51)
  outbuilding(-1022,8754.5,-1008.8,8756.3,2.78,2.51)
}

// Our Lady and St Edmund. NHLE 1483659 and the Berkshire directory
// p.19, Leicester Historical Directories 226790. Four bays with a
// south entrance, a short double north aisle and the 1884 bellcote.
function catholicChurch(){
  const f=site(0,0,-957.7,8934,-.083)
  function nave(x,z,w,d,h,r){
    masonry(f,x,h/2-.61,z,w,h+1.22,d,ochre)
    f.block(x,z,w,d)
    pitch(f,x,h,z,w,d,r,clay,ochre)
    f.box(x,.47,z,w+.21,.24,d+.21,buff)
    f.box(x,h-.1,z,w+.18,.16,d+.22,dress)
  }
  nave(0,0,25,7.54,9.88,4.57)
  nave(-4.22,5.29,16.58,3.08,4.83,1.26)
  nave(8.28,5.29,8.44,3.08,6.39,2)
  nave(4.22,-7.26,16.56,6.99,5.26,2.39)
  nave(6.01,-12.36,5.65,3.21,5.12,1.99)
  const west=face(f,-12.5,0,-pi/2)
  for(const k of sides){
    lancet(west,k*1.83,2.14,2.07,5.46,2,1.71)
    lancet(west,k*.86,9.26,.74,1.81,1,.59)
  }
  for(const x of [-3.56,0,3.56]){
    west.box(x,3.42,.39,.66,8.37,.86,stone)
    west.box(x,3.31,.81,.72,6.97,.45,buff)
    west.box(x,6.89,.83,.82,.15,.77,dress,0,0,.57)
    west.obstacle(x,.48,.76,.99)
  }
  lancet(west,5.32,1.21,1.64,2.81,2,.99)
  for(const k of sides)west.box(k*.69,14.83,-.26,.36,3.04,.87,stone)
  pitch(face(west,0,-.27,pi/2),0,16.24,0,.94,1.76,.99,clay,dress)
  west.cyl(0,15.38,-.33,.14,.43,.73,'#796148',9)
  west.box(0,17.55,-.29,.104,1.21,.093,iron)
  west.box(0,17.79,-.29,.66,.093,.093,iron)
  const south=face(f,0,6.83)
  door(south,-10.42,1.51,2.43,oak)
  arch(south,-10.42,2.36,.86,.83,.19,.19,dress)
  for(const x of [-6.1,-1.72,6.41,10.3])lancet(south,x,1.29,1.87,3.3,2,1.13)
  for(let i=0;i<4;i++){
    const x=i*4.16-10.43
    f.cyl(x,8.23,3.79,.78,.78,.21,dress,12,0,pi/2)
    for(const k of sides)for(const j of sides)f.cyl(x+k*.23,8.23+j*.23,3.93,.29,.29,.13,pane,10,0,pi/2)
  }
  for(const x of [6.39,10.37])lancet(face(f,0,-3.77,pi),x,1.92,2.09,4.36,2,1.43)
  lancet(face(f,12.5,0,pi/2),0,2.57,3.52,5.81,3,1.79)
  const presbytery=range(-931.4,8927.7,-920.7,8926.6,13.81,6.51,3.41,ochre,clay)
  for(const x of [-3.56,0,3.56]){
    opening(presbytery,x,4.71,1.42,1.73,2,1,dress)
    if(x)opening(presbytery,x,1.72,1.55,1.78,3,1,dress)
    else door(presbytery,0,1.08,2.61,green)
  }
  for(const k of sides)stack(presbytery,k*4.27,9.52,-6.81,3,brick)
  const cloister=range(-951,8920.5,-932.2,8918.1,3.24,3.24,1.42,stone,clay)
  for(let i=-3;i<=3;i++)lancet(cloister,i*2.53,.94,1.17,1.84,2,.59)
  const school=range(-950.4,8887.9,-940.4,8886.4,11.43,4.43,2.6,ochre,clay)
  for(const x of [-2.19,2.19])lancet(school,x,1.39,1.91,2.84,2,.79)
  for(const x of [-3,0,3])lancet(face(school,-4.99,-5.73,-pi/2),x,1.34,1.86,2.82,2,.76)
  boundary([[-962.8,8952.3],[-944,8949.7],[-914.9,8944.7],[-920,8888.1]],1.14)
  boundary([[-976.8,8915.7],[-968.4,8901.6]],1.03)
  boundary([[-966.7,8898.6],[-962.6,8889.2],[-936,8888.6]],1.03)
  path([[-964,8959],[-966.7,8946.2],[-967.7,8941.7]],2.03)
  path([[-978,8920.6],[-973,8933],[-971.7,8944.8],[-945,8941.6],[-942.5,8931],[-926.6,8928.1]],1.71)
  path([[-973.3,8901],[-955,8897.5],[-949.7,8885.6]],2.46)
}

// Sisters of Mercy. Our Lady and St Edmund parish chronology, 1860–83,
// and J Davis, Edwardian Abingdon, Boy's Playground – Convent, Oxford
// Road, 19 May 1905. The open ground, seesaw and gabled elevations are
// visible on the card. Omit the extensive later south school wings.
function convent(g){
  function school(a,b,A,B,d,h,r,n){
    const f=range(a,b,A,B,d,h,r,'#99624f',slate)
    for(const side of [f,face(f,0,-d,pi)]){
      for(let i=0;i<n;i++){
        const x=f.w*((i+.5)/n-.5)
        for(let j=0;j<3;j++){
          if(!j&&i===Math.floor(n/2))door(side,x,1.29,2.44,green)
          else opening(side,x,1.66+j*(h-3.12)/2,1.37,j<2?1.78:1.47,2,1,dress)
        }
      }
      for(const y of [3.36,h-2.77])side.box(0,y,.048,f.w,.15,.2,stone)
    }
    for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      for(const y of [1.82,5.26,8.33])opening(end,0,y,2.16,1.68,3,1,dress)
      lancet(end,0,h+.23,1.06,1.66,1,.49)
      stack(f,(f.w/2-1.41)*k,h+r-.5,-d/2,4,brick)
    }
    return f
  }
  const main=school(-863.9,8764,-875.8,8785.1,7.78,10.39,3.72,7)
  const porch=face(main,0,2.03)
  porch.w=4.34
  passage(porch,2.03,3.58,1.07,1.94,1.21,red)
  pitch(face(porch,0,-1.02,pi/2),0,3.58,0,2.11,4.47,1.87,clay,red)
  school(-888.2,8787.7,-873,8797.2,7.31,9.34,3.31,5)
  school(-862.3,8777.2,-853.6,8782.6,8.91,10.37,3.62,3)
  school(-864.4,8763.6,-843.6,8776.4,7.24,10.41,4.26,6)
  house(-865.1,8752.5,-857,8742.1,6.78,6.18,3.23,brick)
  house(-845.4,8786.2,-839.1,8789.8,6.12,5.91,3.04,stone)
  outbuilding(-838.1,8783.3,-824.4,8792.3,3.42)
  outbuilding(-834.7,8782.2,-826.2,8779.4,4.74)
  outbuilding(-837,8750.4,-819.2,8744.8,8.3,4.27)
  const chapel=range(-865.9,8790.4,-874.3,8803.6,7.99,10.21,4.36,ochre,clay)
  for(const b of [chapel,face(chapel,0,-7.99,pi)]){
    for(let j=-2;j<=2;j++){
      const x=j*3.07
      lancet(b,x,5.19,1.53,4.23,2,1.41)
      opening(b,x,1.89,1.19,1.69,2)
    }
    for(let j=-2;j<2;j++)b.box((j+.5)*3.07,4.33,.27,.49,9.29,.71,buff)
  }
  const east=face(chapel,chapel.w/2,-4,pi/2)
  lancet(east,0,5.21,3.34,6.26,3,2.14)
  east.box(0,14.86,-.14,.14,1.21,.14,dress)
  east.box(0,15.13,-.14,.78,.14,.14,dress)

  parcel([[-892,8749],[-937,8830],[-947,8868],[-877,8863],[-855,8814]],lawn)
  parcel([[-862,8812],[-846,8796],[-820,8816],[-845,8855]],gravel)
  const play=site(0,0,-845,8821,.38)
  for(const k of sides){
    play.box(0,.52,k*.41,.19,1.18,.17,oak)
    play.box(k*2.37,.83+k*.46,0,.52,.11,.51,oak,0,.19)
  }
  play.box(0,.74,0,6.17,.18,.18,oak,0,.19)
  play.cyl(-5,2.69,-4,.09,.15,6.17,oak,8)
  for(const k of sides)play.beam(-5,5.54,-4,-5+k*1.31,.98,-4,.031,iron)
  boundary([[-892,8743.8],[-894.6,8748.7]],1.47)
  boundary([[-896.6,8751.8],[-910.4,8777.6],[-921,8797.5]],1.47)
  boundary([[-923.5,8802.3],[-966,8882.4]],1.47)
  boundary([[-889.3,8738.2],[-841,8718.9],[-823.5,8722.6]],1.44)
  boundary([[-850,8859.3],[-820.9,8827.3],[-805.3,8813.4]],1.33)
  path([[-899,8744.8],[-891.2,8750.9],[-879.3,8759.5],[-869.9,8774.3]],3.42)
  path([[-883,8757.2],[-895,8768.3],[-904,8781.4],[-886.3,8791.2],[-876.7,8771.2],[-883,8757.2]],1.82)
  path([[-921,8801],[-891,8807.1],[-880.4,8806.7],[-884,8865.9],[-889.8,8905.1],[-888.1,8937.5]],2.72)
  path([[-880.4,8806.7],[-861.2,8817],[-846,8864.4],[-833.6,8922]],2.58)
  path([[-884,8865.9],[-873,8862.6],[-846,8864.4]],1.81)
  for(const p of [[-888,8798,13],[-900,8797,14],[-905,8789,12],[-928,8824,9],
    [-894,8769,10],[-981,8935,11],[-954,8946,8],[-915,8908,11],[-939,8860,8],
    [-931,8867,9],[-932,8878,7],[-940,8844,7],[-929,8841,7],[-937,8827,9],
    [-872,8867,8],[-860,8863,6],[-849,8755,9],[-836,8770,7]])broadleaf(g,...p)
}

export function abConvent(g){
  workhouse()
  catholicChurch()
  convent(g)
}
