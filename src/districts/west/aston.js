import {astonChurch} from './astonChurch.js'
import {astonLion} from './astonLion.js'
import {westApproach,southApproach} from './astonFarm.js'
import {Color,ExtrudeGeometry,Shape} from 'three'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {wallInfill} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {revolve,loft} from '../../architecture/geometry/surfaces.js'
import {boundary,house,outbuilding,belt,stone,buff,brick} from '../east/oldHeadingtonFabric.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {face,run,trim,sides,slate} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {northLane,rubble,home,farm,lodge,range,entry,gate,straw,flags,grey,lime as wash,red} from './astonLanes.js'

// The cross is a place as much as an object. AHG 'The Square Before the
// War Memorial' shows a fluted iron standard beside a low weathered stone.
// POX0055480 shows the replacement of 1919 (NHLE 1453276), not our cross.
// The post head is indistinct against the trees. No lettering assumed.
function cross(){
  const f=site(0,0,-16935.1,3470.35,.1)
  const model=building(f,{id:'aston/cross',period:'1905',source:'AHG The Square Before the War Memorial, OS BM 231.4',
    inferred:'Extent of surviving base, post head and end of turf',width:1.37,depth:.83,eaves:2.88,wall:rubble})
  model.elevation('green',f)
  const stone=new Color('#b8aa91'),metal=new Color('#384239')
  const base=[[-.56,-.35],[.4,-.39],[.59,-.24],[.55,.24],[.35,.38],[-.39,.36],[-.62,.19]]
  loft(f,stone,[[-.26,1],[.14,1],[.223,.94],[.26,.87]].map(([y,k])=>
    base.map(([x,z])=>[x*k,y,z*k])),{caps:true,smooth:false})
  f.obstacle(0,0,1.24,.78)
  revolve(f,metal,[[.21,.161],[.31,.161],[.33,.12],[.38,.105],[.41,.092],[1.04,.089],
    [1.07,.113],[1.13,.113],[1.16,.073],[1.24,.054],[2.71,.046],[2.76,.076],[2.82,.061],[2.86,.029]],
    {x:-.24,steps:36,caps:true,faceted:true,creases:[1,3,4,5,6,7,9,10,11],radius:(r,a,y)=>y>=.41&&y<=1.04?r+.009*Math.cos(12*a):r})
  retain(f,'cross').box(-.24,2.69,0,.51,.042,.056,'#384239')
  parcel([[-17006,3470],[-16984,3468],[-16950,3461],[-16929,3448],[-16920,3450],
    [-16925,3478],[-16916,3496],[-16907,3507],[-16912,3514],[-16933,3496],
    [-16947,3492],[-16947,3481],[-16971,3478],[-16992,3480]],gravel)
  // The broken turf in the foreground of the Post Office plate runs
  // along the North Street track. Leave the cart doors and splay clear.
  const edge={colour:'#948452',height:.085,priority:21}
  parcel([[-16930,3450],[-16934.7,3466],[-16935.95,3469.4],[-16937,3468.7],
    [-16935.8,3464.1],[-16934.8,3463.2],[-16932.9,3456],[-16931,3451]],edge)
  parcel([[-16923.7,3458.5],[-16924.3,3464],[-16926.7,3473.1],[-16927.4,3473.8],
    [-16927.65,3470.6],[-16925.55,3462.7]],edge)
}

// Aston and Cote, summer 1905. Elford's POX0007644 marks the two
// settlements separately. Keep the allotment fields between them.
export function aston(s){
  cross()
  astonLion(s)
  northLane(s)
  westApproach(s)
  southApproach(s)
  astonChurch(s)
  coteRoad(s)
  cote(s)
}

// AHG Cote Road Aston looks back at the spire over a stone wall.
// The two groups at the east end of the allotments have different
// roof heights. Beyond them the open country is deliberate.
function coteRoad(s){
  home('east/114-west',[-16637.84,3389.22,-16617.12,3380.64],5.52,4.59,2.44,
    [[2.1,2],7.68,13.59,20.18],[5.33,16.66],[2.09,7.63,13.61,20.12],
    [.61,11.29,21.77],{rearLights:[1.91,7.41,14.23,20.66],source:'AHG Cote Road Aston, OS 114'})
  home('east/114-east',[-16614.83,3379.82,-16600.07,3373.3],5.37,4.92,2.32,
    [2,6.16,10.11,14.21],[4.31,12.14],[2.07,6.11,10.34,14.32],
    [.58,8.31,15.55],{wall:grey,cover:slate,rearLights:[2.33,6.73,11,14.24],source:'AHG Cote Road Aston, OS 114'})
  farm('east/114-sheds',[-16621.69,3341.76,-16615.4,3338.66],4.84,2.21,1.74,[[3.11,2.75]])
  boundary([[-16640,3399],[-16626,3393],[-16622,3391.54]],1.1)
  gate([-16622,3391.54,-16618,3389.89])
  boundary([[-16614.4,3388.39],[-16596,3380.64],[-16598,3374]],1.09)
  path([[-16614,3391],[-16616,3387],[-16616,3381.5],[-16624,3363]],2.06)
  boundary([[-16720,3434],[-16689,3420],[-16643,3400]],.89)
  path([[-16901,3510],[-16856,3491],[-16799,3471.4],[-16768.87,3457.9],[-16730,3440.37],[-16667,3412.56]],1.15)
  path([[-16816,3479],[-16822,3462],[-16835,3435],[-16851,3399],[-16877,3338]],1.86)
  for(const [a,b,h] of [[-16639,3388,10],[-16641,3393,8],[-16664,3399,7],[-16706,3422,8],
    [-16841,3476,7],[-16859,3478,10],[-16832,3467,10],[-16817,3448,7]])tree(s,a,b,h)
  const soil={colour:'#93805f',height:.03}
  for(const [a,b,n,len] of [[-16742,3394,11,69],[-16703,3378,10,56],[-16672,3387,8,63]]){
    for(let j=0;j<n;j++){
      const x=a+j*3.87,z=b-j*1.72
      path([[x,z],[x-len*.435,z-len]],2.68,j%3?soil:lawn)
    }
  }
  path([[-16712,3434],[-16767,3316],[-16790,3260]],2.44)
  path([[-16600,3383],[-16650,3273]],1.73)
  belt(s,[[-16586,3370],[-16524,3350],[-16476,3332]],8,22)
  belt(s,[[-16330,3308],[-16270,3303],[-16175,3315]],8,24)
  belt(s,[[-16094,3308],[-16041,3308]],9,17)
  for(const t of [[-16297,3280,9],[-16146,3339,11],[-16523,3372,8]])tree(s,...t)
}

// OS 125, AHG Cote Baptist Chapel, NHLE 1284460. The north vestry
// locates the right of the entrance front. OHCT Cote Baptist Chapel:
// the single gable of 1859 masks the valley between the earlier roofs.
function coteChapel(){
  const s=run(-15879.63,3409.76,-15880.38,3398.02),a=s.w/2,d=12.79,h=6.21,r=2.96
  const source='AHG Cote Baptist Chapel, NHLE 1284460, OHCT Cote, OS 125'
  const m=building(s,{id:'aston/cote/meeting',period:'1905',source,width:s.w,depth:d,eaves:h,
    wall:rubble,roof:{rise:r,cover:flags},inferred:'Ridge heights, west gables, grave markers and plaque moulding'})
  s.block(0,-d/2,s.w,d)
  const f=m.elevation('entrance',s,{skin:true,base:-.84})
  const back=m.elevation('west',face(s,0,-d,Math.PI),{skin:true,base:-.84})
  const south=m.elevation('south',face(s,-a,-d/2,-Math.PI/2),{width:d,skin:true,base:-.84})
  m.elevation('north',face(s,a,-d/2,Math.PI/2),{width:d,skin:true,base:-.84})
  const outline=new Shape()
  outline.moveTo(-a,h)
  outline.lineTo(a,h)
  outline.lineTo(a/2,h+r)
  outline.lineTo(-a/2,h+r)
  outline.closePath()
  const {vertices,pose}=wallInfill(f,rubble)
  const gable=new ExtrudeGeometry(outline,{depth:.3,bevelEnabled:false})
  gable.translate(0,0,-.3).applyMatrix4(pose)
  vertices.push(...gable.attributes.position.array)
  roofPlanes(s,{colour:flags,thickness:.107,wings:sides.map(k=>({
    x:k*a/2,z:-d/2-.086,y:h,width:d+.04,depth:a,rise:r,yaw:Math.PI/2}))})
  function head(plane,id,x,y,H){
    plane.opening({id,x,y,width:1.34,height:H,kind:'segmental',rise:.67,rows:6,lights:3,bars:1})
  }
  f.box(0,h+r+.07,-.14,a+.13,.164,.42,trim)
  f.box(0,h+r+.45,-.14,2.68,.66,.32,rubble)
  f.box(0,h+r+.47,.032,2.37,.416,.077,trim)
  f.box(0,h+r+.83,-.14,2.84,.13,.442,trim)
  head(f,'meeting',0,1.94,2.11)
  for(const k of sides){
    back.gable(k*a/2,h,-.117,.23,r,a,rubble,Math.PI/2)
    f.beam(k*a,h+.06,-.14,k*a/2,h+r+.06,-.14,.18,trim)
    f.beam(k*1.29,h+r+.69,-.14,k*1.68,h+r+.31,-.14,.22,trim)
    f.cyl(k*1.79,h+r+.329,-.14,.22,.22,.31,trim,14,0,Math.PI/2)
    f.cyl(k*1.79,h+r+.329,.025,.103,.103,.06,'#a19279',12,0,Math.PI/2)
    const x=3.14*k
    const top=entry(f,'door-'+k,x,1.21,2.17,'#483832','panelled')
    f.box(x,top+.191,.295,1.98,.145,.84,trim)
    for(const j of sides)f.beam(x+j*.69,top-.24,.06,x+j*.69,top+.12,.55,.092,trim)
    for(const p of [south,back])head(p,'tall-'+k,k*2.52,3.81,3.64)
  }
  for(const x of [-3.14,0,3.14])head(f,'gallery-'+x,x,4.75,2.15)
  const {front:v}=range('cote/vestry',[...s.survey(a+4.22,-4.56),...s.survey(a+4.22,-d)],4.22,2.93,1.91,
    rubble,flags,{source,inferred:'North door and window stations, stack height'})
  entry(v,'outer',2.92,.99,1.93)
  for(const x of [-2.56,.21])head(v,'vestry-'+x,x,1.64,1.91)
  v.box(3.66,4.97,-2.11,.81,2.06,.78,rubble)
  v.box(3.66,5.93,-2.11,1.02,.21,.92,trim)
  v.flue(3.66,6.05,-2.11)
  boundary([[-15860,3391],[-15896,3394],[-15896,3429],[-15859,3425],[-15859,3405]],.93)
  boundary([[-15860,3391],[-15859.56,3401]],.93)
  path([[-15857,3403],[-15870,3403.52],f.survey(0,2.24)],1.7)
  for(const k of sides)path([f.survey(0,2.24),f.survey(k*3.14,2.24),f.survey(k*3.14,0)],1.51)
  parcel([[-15860,3391],[-15896,3394],[-15896,3429],[-15859,3425]],lawn)
  for(const x of [-15891,-15886,-15881,-15876,-15871])for(const y of [3414,3418,3422]){
    const m=site(0,0,x,y,.07)
    m.box(0,.36,0,.67,1.02,.143,grey)
    m.cyl(0,.86,0,.335,.335,.148,'#b5ab98',14,0,Math.PI/2)
    m.obstacle(0,0,.66,.16)
  }
}

// The chapel in the left margin of AHG Elm Barn in Cote fixes the view
// across 126. Three small paired upper lights, broader lights below and
// a little peaked hood. The nearer end wall has no opening above the ell.
function elmBarn(s){
  const source='AHG Elm Barn in Cote, OS 126'
  const {front:f}=home('cote/elm-barn',[-15852.65,3414.52,-15842.84,3413.55],5.21,5.56,2.51,
    [[2.04,3,1.31,1.36],[7.84,3,1.31,1.36]],[4.89],
    [[2.04,2,.96,1.1],[4.89,2,.96,1.1],[7.84,2,.96,1.1]],[],
    {source,wall:grey,rearLights:[2,5.33,7.76],paint:'#847662'})
  f.gable(0,2.32,.32,.69,.337,1.37,trim,Math.PI/2)
  f.box(0,2.3,.32,1.48,.103,.78,'#666150')
  for(const k of sides){
    const x=k*(f.w/2-.39)
    f.box(x,8.25,-2.59,.784,2.36,.81,rubble)
    f.box(x,9.37,-2.59,.868,.19,.88,rubble)
    f.flue(x,9.47,-2.59)
  }
  home('cote/elm-ell',[-15842.84,3413.55,-15828.43,3411.91],5.12,2.57,1.98,
    [[1.37,2,1.05,1.21]],[3.05,11.96],[],[],{source,wall:grey,paint:'#918572'})
  farm('cote/elm-yard',[-15852.9,3406.17,-15845.94,3405.21],5.04,2.37,1.73,[[4.86,2.3]],{source})
  lodge('cote/126',[-15854.57,3392.52,-15831.49,3388.37],4.43,2.52,1.59)
  path([[-15857,3409],[-15856,3417],[-15847.72,3417],[-15847.72,3414]],1.52)
  tree(s,-15854.54,3412,8)
  tree(s,-15851,3419,6.3)
  home('cote/147',[-15878.46,3445.21,-15861.91,3441.88],6.22,4.67,2.73,
    [1.8,6.61,10.12,14.64],[4.18,12.42],[1.86,6.59,10.07,14.6],[.6,8.1,16.21],
    {source:'OS 147, form and subdivision inferred',rearLights:[3.4,12.56]})
}

function cote(s){
  // AHG Cote Crossroads 1937. Earlier envelope confirmed on the OS.
  // Omit later route furniture and the white road markings.
  home('cote/corner',[-15913,3302.62,-15900.3,3301.86],5.86,4.22,3.36,
    [[1.82,2],[6.57,2],[9.32,2]],[3.59,11.12],[[1.79,2],[6.42,2],[9.44,2]],[.7,7.47],
    {cover:straw,source:'AHG Cote Crossroads 1937, OS 128',rearLights:[2.3,9.66]})
  home('cote/128',[-15951.67,3297.18,-15923.2,3294.09],6.13,4.38,2.49,
    [1.56,6.34,11.36,15.56,21.29,26.84],[3.92,13.55,24.22],[1.62,6.33,11.4,15.44,21.37,26.71],
    [.61,9.14,18.81,28],{cover:slate,wall:red,rearLights:[3.66,14,24.69]})
  farm('cote/128-yard',[-15961.62,3308.37,-15948.85,3306.32],6.53,3.44,2.85,[[6.32,3.02]],{vents:[2.6,10]})
  home('cote/131',[-15890,3297.72,-15876.44,3293.1],6.39,4.65,2.39,[1.69,6.32,11.69],[4,9.08],
    [1.73,6.29,11.69],[.67,7.61,13.51],{wall:wash,rearLights:[4.27,11.42]})
  farm('cote/131-yard',[-15866.57,3290,-15870.39,3280.37],4.68,2.78,2.15,[[4.5,2.66]])
  path([[-15895,3309],[-15899,3287],[-15904,3223],[-15915,3120],[-15921,3061]],3.74)
  boundary([[-15966,3311],[-15932,3310],[-15907,3305]],.96)
  coteChapel()
  elmBarn(s)
  house(-15851,3493,-15839,3522,5.6,4.34,2.73,buff,4)
  house(-15844,3550,-15825,3544,7.41,5.67,3.22,stone)
  outbuilding(-15880,3577,-15853,3569,7.42)
  outbuilding(-15808,3640,-15818,3615,8.7)
  belt(s,[[-15983,3302],[-15952,3301]],9,11)
  belt(s,[[-15803,3637],[-15743,3759]],8,16)
  belt(s,[[-15675,3266],[-15513,3283]],9,25)
}

export function hardwick(s){
  house(-13123,443,-13143,436,5.5,4.37,2.79,buff,3)
  house(-13111,441,-13085,448,5.78,4.68,2.49,stone,4)
  house(-13074,450,-13048,453,5.3,4.54,2.52,brick,4)
  house(-13092,463,-13105,461,6.15,4.33,2.5,stone,2)
  house(-13047,471,-13071,472,5.5,4.49,2.68,buff,3)
  house(-13010,464,-13037,470,5.21,4.43,2.61,stone,4)
  house(-12991,444,-12971,448,5.31,4.59,2.54,brick,3)
  house(-12957,452,-12926,469,5.33,4.51,2.37,buff,5)
  house(-12935,482,-12959,469,5.3,3.89,2.6,stone,3,'thatch')
  house(-12911,502,-12929,488,6.35,4.62,2.38,stone,2)
  belt(s,[[-13080,425],[-13034,432],[-12988,431]],8)
  belt(s,[[-12961,430],[-12911,453]],10)
  belt(s,[[-12997,477],[-12971,484]],7)
  house(-12910,757,-12926,765,7.89,5,2.74,stone)
  outbuilding(-12920,733,-12889,717,8.72)
  outbuilding(-12887,744,-12896,725,8.21)
  path([[-12901,498],[-12928,547],[-12937,670],[-12948,730],[-12921,741]],3)
  belt(s,[[-13699,-31],[-13625,49],[-13592,148],[-13565,269]],11,17)
  belt(s,[[-13814,-216],[-13765,-154],[-13688,-78]],14,13)
}
