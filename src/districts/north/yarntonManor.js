import * as T from 'three'
import {broadleaf,standard} from '../../landscape/trees.js'
import {parcel,path,oval,gravel,lawn} from '../../landscape/cover.js'
import {run,face,pitch,opening,door,arch,pi,sides,oak,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {barn,boundary,house,rubble,stoneSlate} from './wolvercotHouses.js'
import {lancet} from './wolvercot.js'

const ashlar='#ccb898',stone='#d8c6a5',lead='#686869',glass='#384146'

function light(f,x,y,n,w,h){
  opening(f,x,y,w,h,n,1,stone)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,.105,.115,h,.163,ashlar)
  f.box(x,y+.2,.109,w,.121,.17,stone)
  f.box(x,y+h/2+.192,.126,w+.61,.105,.335,stone)
  for(const k of sides)f.box(x+k*(w/2+.224),y+h/2+.073,.122,.115,.31,.276,stone)
}

function finial(f,x,y,z,h){
  f.box(x,y+.128,z,.421,.257,.421,stone)
  f.cyl(x,y+h*.5+.25,z,.04,.227,h,ashlar,4,0,0,pi/4)
  f.ball(x,y+h+.29,z,.094,.106,.094,stone)
}

// The three shaped gables stand above the eaves, with a recessed
// return on either side of each attic light.
function shapedGable(f,x){
  const g=face(f,x,.24)
  const edge=[[3.09,7.88],[3.09,8.33],[2.66,8.41],[2.46,8.75],[2.4,9.24],
    [2.25,9.54],[1.94,9.68],[1.94,10.17],[1.44,10.26],[1.19,10.42],
    [1.03,10.83],[.91,11.29],[.64,11.61],[.33,11.72],[0,11.72]]
  const outline=[...edge,...edge.slice(0,-1).reverse().map(([u,y])=>[-u,y])]
  const profile=new T.Shape(outline.map(([u,y])=>new T.Vector2(u,y)))
  const panel=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:.42,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:ashlar}))
  panel.position.z=-.42
  panel.receiveShadow=panel.castShadow=true
  g.add(panel)
  for(let i=1;i<outline.length;i++){
    const [u,y]=outline[i-1],[v,Y]=outline[i]
    g.beam(u,y,.007,v,Y,.007,.178,stone)
  }
  for(const k of sides)finial(g,k*2.94,8.32,-.11,.94)
  finial(g,0,11.81,-.13,1.15)
  light(g,0,9.05,3,2.06,1.53)
}

function carvedEntry(f){
  f.box(0,1.06,.048,2.01,2.47,.14,oak)
  f.cyl(0,2.22,.04,.99,.99,.15,oak,24,0,pi/2)
  arch(f,0,2.22,1.05,1.07,.211,.241,stone)
  for(const k of sides){
    f.box(k*1.05,.91,.183,.255,2.67,.31,stone)
    f.box(k*1.42,1.59,.24,.326,3.29,.51,ashlar)
    for(let i=-1;i<=1;i++)f.box(k*1.42+.092*i,1.78,.506,.04,2.68,.056,stone)
    for(const y of [.26,3.17,3.35])f.box(k*1.42,y,.25,.51,.161,.69,stone)
    for(let i=0;i<5;i++)for(const y of [.37,.95,1.52,2.1])
      f.ball(k*(.12+i*.187),y,.131,.03,.03,.03,iron)
    f.box(k*.49,1.38,.144,.94,.082,.066,iron)
    f.ball(k*.141,1.15,.181,.067,.071,.063,'#a08a48')
    finial(f,k*.92,3.61,.218,.594)
  }
  f.box(0,3.514,.23,3.63,.21,.78,stone)
  f.box(0,3.91,.17,1.38,.67,.44,ashlar)
  f.cyl(0,4.09,.17,.61,.61,.41,ashlar,16,0,pi/2)
  f.ball(0,4.021,.399,.35,.422,.145,stone)
  for(const k of sides)f.beam(0,3.58,.39,k*.37,3.91,.39,.112,stone)
}

function bow(f){
  // Segmental bow on the return of the 1897 south wing.
  const r=3.61
  for(let i=-2;i<=2;i++){
    const a=i*.441,g=face(f,r*Math.sin(a),r*Math.cos(a)-1.65,a)
    masonry(g,0,3.12,-.47,1.66,9.47,1,ashlar)
    g.obstacle(0,-.44,1.65,1.03)
    for(const y of [2.03,5.99])opening(g,0,y,1.28,2.59,2,1,stone)
    for(const y of [.44,3.87,7.58])g.box(0,y,0,1.77,.176,.399,stone)
  }
  f.cyl(0,7.83,-1.63,r+.1,r+.1,.17,lead,18)
}

// Yarnton Manor after Garner's work of 1897, NHLE 1290170. Earth
// NE and SW obliques and EA DSM at SP 47693 11627 give twin parallel
// ridges at about 12 m. Carving, stack grouping and rear doors inferred.
function manor(){
  const f=run(-3296.5,-5108.5,-3309.9,-5140.6),w=f.w,d=14.22
  masonry(f,0,2.86,-d/2,w,10.27,d,ashlar,0,'ashlar')
  f.block(0,-d/2,w,d)
  for(const z of [-3.555,-10.665])pitch(f,0,7.96,z,w,d/2,4.21,stoneSlate,ashlar)
  for(const y of [.46,3.89,7.69])f.box(0,y,-d/2,w+.32,.196,d+.32,stone)
  for(const side of [f,face(f,0,-d,pi)]){
    for(const x of [-13.22,0,13.22])shapedGable(side,x)
    for(const k of sides)for(const y of [2.04,5.97]){
      light(side,k*13.21,y,4,3.32,2.64)
      light(side,k*6.47,y,5,4.15,2.64)
    }
    light(side,0,6.07,4,3.14,2.44)
    for(const x of [-16.49,-9.71,-3.54,3.54,9.71,16.49])
      side.cyl(x,3.76,.174,.062,.062,7.87,lead,8)
  }
  carvedEntry(f)
  door(face(f,0,-d,pi),0,1.83,2.81)
  for(const k of sides){
    const g=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-3.555,3.555]){
      light(g,x,9.21,3,1.84,1.74)
      if(k===1||x>0)for(const y of [2.04,5.97])light(g,x,y,4,3.09,2.56)
      for(const j of sides)g.beam(x,12.24,.051,x+j*3.58,7.97,.051,.203,stone)
    }
    if(k===-1)bow(face(g,-3.555,0))
  }
  for(const x of [-15.93,-7.77,2.73,10.5,15.84]){
    masonry(f,x,10.31,-7.12,2.43,5.39,1.34,ashlar)
    for(const y of [12.77,13.09])f.box(x,y,-7.12,2.75,.197,1.63,stone)
    for(const j of [-1,0,1]){
      f.box(x+j*.751,13.81,-7.12,.576,1.35,.697,stone)
      f.box(x+j*.751,14.44,-7.12,.706,.19,.84,ashlar)
    }
  }
  const service=face(f,w/2+4.26,-3.18)
  masonry(service,0,1.82,-4.24,8.52,7.28,8.48,rubble)
  service.block(0,-4.24,8.52,8.48)
  service.box(0,5.52,-4.24,8.79,.19,8.73,lead)
  for(const side of [service,face(service,4.26,-4.24,pi/2),face(service,0,-8.48,pi)]){
    for(const x of [-2.04,2.04])light(side,x,2.38,3,1.98,1.79)
    side.box(0,6.33,0,8.73,.142,.33,stone)
    for(let i=-10;i<=10;i++)side.box(i*.41,5.94,0,.162,.78,.258,stone)
  }
  path([f.point(0,.12),[-3294,-5129],[-3291,-5131]],2.55)
}

function battlements(f,w,y){
  const n=Math.round(w/1.51)
  f.box(0,y-.53,0,w+.14,.16,.386,stone)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.box(x,y+.239,-.128,w/n*.59,.49,.361,ashlar)
    f.box(x,y+.5,-.128,w/n*.59+.091,.101,.46,stone)
  }
}

function tracery(f,x,y,n,h,step=.65){
  const w=n*step
  for(let i=0;i<n;i++){
    const u=i-(n-1)/2
    lancet(f,x+u*step,y,step*.392,h-Math.abs(u)*.27)
  }
  arch(f,x,y+h-.5,w/2+.061,1.32,.109,.124,stone)
  f.box(x,y-.157,.13,w+.33,.13,.38,stone)
}

function roundLights(f,y,bells=false){
  for(const k of sides){
    const x=k*.41,h=bells?1.45:.84
    f.box(x,y+h/2,.057,.66,h,.098,glass)
    f.cyl(x,y+h,.058,.33,.33,.104,glass,12,0,pi/2)
    arch(f,x,y+h,.363,.372,.134,.099,stone)
    for(const j of sides)f.box(x+j*.36,y+h/2,.129,.093,h,.17,stone)
    if(bells)for(let i=0;i<7;i++)f.box(x,y+.13+i*.225,.144,.641,.135,.096,oak,0,0,.37)
    else f.box(x,y+h*.53,.14,.049,h,.054,lead)
  }
  for(const Y of [y-.088,y+(bells?1.99:1.39)])f.box(0,Y,.117,2.08,.134,.346,stone)
}

// NHLE 1290230. The four-stage tower of 1611 is offset to the SW.
// The Spencer chapel abuts the chancel, with battlements over the
// south lights. EA DSM 17.7 m to parapet, ~7.5 m over the church.
function church(g){
  const f=run(-3255.5,-5153,-3233.65,-5167.2)
  function hall(x,z,w,d,h,r,wall,roof){
    masonry(f,x,h/2-1.23,z-d/2,w,h+2.46,d,wall)
    f.block(x,z-d/2,w,d)
    pitch(f,x,h,z-d/2,w,d,r,roof,wall)
    f.box(x,h-.36,z-d/2,w+.229,.161,d+.23,stone)
  }
  hall(4.19,-3.14,18.38,6.7,6.94,.91,rubble,lead)
  hall(18.76,-3.59,10.76,5.79,4.87,2.61,rubble,stoneSlate)
  hall(6.68,0,13.36,3.14,4.57,1.44,rubble,lead)
  hall(17.58,.68,8.4,4.27,5.16,.57,ashlar,lead)
  const tower=face(f,-2.49,-.662)
  masonry(tower,0,7.59,0,4.98,18.92,4.98,ashlar,0,'ashlar')
  tower.block(0,0,4.98,4.98)
  for(const h of [.42,4.53,9.71,13.34,16.43])tower.box(0,h,0,5.25,.201,5.25,stone)
  for(let i=0;i<4;i++){
    const a=i*pi/2,b=face(tower,2.49*Math.sin(a),2.49*Math.cos(a),a)
    battlements(b,4.98,17.05)
    roundLights(b,13.88,true)
    if(i!==2)roundLights(b,10.71)
    if(i===3)tracery(b,0,1.36,3,2.33)
    if(i===0||i===3)lancet(b,0,6.28,.241,.86)
  }
  const turret=face(tower,.97,3.15)
  turret.cyl(0,5.65,0,1.05,1.14,13.42,ashlar,8)
  turret.obstacle(0,0,2.07,2)
  for(const y of [4.53,9.71,12.32])turret.cyl(0,y,0,1.21,1.21,.219,stone,8)
  door(face(turret,0,1.07),0,.84,1.99)
  const east=face(f,24.14,-6.49,pi/2)
  tracery(east,0,1.28,3,3.14,.92)
  for(const y of sides)east.beam(0,7.53,.024,y*2.94,4.87,.024,.213,stone)
  east.box(0,7.81,0,.14,.91,.14,stone)
  east.box(0,7.99,0,.54,.128,.142,stone)
  const chapel=face(f,17.58,.68)
  battlements(chapel,8.4,5.18)
  for(const x of [-2.04,2.04])tracery(chapel,x,1.28,3,2.37,.656)
  const chapelEast=face(chapel,4.2,-2.135,pi/2)
  tracery(chapelEast,0,1.25,5,2.48,.545)
  battlements(chapelEast,4.27,5.18)
  for(const side of [face(f,4.19,-3.14),face(f,4.19,-9.84,pi)]){
    battlements(side,18.38,6.96)
    for(const x of [-2.51,4.79])roundLights(face(side,x,0),5.21)
  }
  const north=face(f,4.19,-9.84,pi)
  tracery(north,-5.28,1.33,3,2.42)
  tracery(north,-.84,1.42,2,2.22)
  door(north,5.31,1.4,2.31)
  arch(north,5.31,2.18,.87,.56,.217,.193,stone)
  for(const x of [15.74,21.31])lancet(face(f,x,-9.38,pi),0,1.52,.363,1.86)
  tracery(face(f,-5,-6.49,-pi/2),0,1.3,3,2.69)
  for(const x of [1.6,8.26,11.73])lancet(f,x,1.35,.362,1.98)
  const porch=face(f,4.94,2.87)
  for(const k of sides){
    masonry(porch,k*1.27,1.04,-1.43,.53,3.98,2.86,rubble)
    porch.block(k*1.27,-1.43,.53,2.86)
    porch.box(k*.99,1.02,.08,.205,2.34,.26,stone)
  }
  porch.box(0,2.86,-1.42,2.94,.39,2.86,rubble)
  pitch(face(porch,0,-1.42,pi/2),0,3.02,0,3.01,3.07,1.61,stoneSlate,rubble)
  arch(porch,0,2.16,1.02,.618,.11,.19,stone)
  door(f,4.94,1.45,2.27,oak)
  for(const y of [.41,.97,1.51,2.04])for(let i=-3;i<=3;i++)f.ball(4.94+i*.19,y,.222,.037,.037,.041,iron)
  parcel([[-3270,-5166],[-3224,-5189],[-3211,-5164],[-3224,-5152],[-3260,-5140]],lawn)
  boundary([[-3216,-5169],[-3224,-5189],[-3270,-5166],[-3260,-5140],[-3223,-5152],[-3216,-5156]],1.1)
  path([[-3220,-5166],[-3230,-5158],porch.survey(0,.22),porch.survey(0,-2.61)],1.61)
  const cross=run(-3234,-5153,-3232,-5153)
  for(let j=0;j<3;j++)cross.box(0,j*.18,0,1.69-j*.27,.249,1.69-j*.27,ashlar)
  cross.cyl(0,1.71,0,.109,.176,2.56,stone,8)
  cross.box(0,3.37,0,.18,.91,.18,stone)
  cross.box(0,3.46,0,.72,.183,.19,stone)
  for(let i=0;i<22;i++){
    const x=-7.45-2.21*(i%4),z=-5.53+Math.floor(i/4)*1.82
    const t=face(f,x,z)
    t.box(0,.112,0,.216,1.38,.691,'#9e9784')
    t.ball(0,.77,0,.113,.249,.342,'#9e9784')
  }
  for(const [a,b,h] of [[-3264,-5161,11],[-3254,-5145,9],[-3226,-5186,8],[-3216,-5174,7]])
    broadleaf(g,a,b,h,true)
}

function gate(a,b,A,B,h,overthrow=false){
  const s=run(a,b,A,B)
  for(const k of sides){
    const x=k*s.w/2
    masonry(s,x,h/2-.58,0,.766,h+1.16,.766,ashlar,0,'ashlar')
    s.obstacle(x,0,.78,.78)
    for(const y of [.27,h-.28,h])s.box(x,y,0,.923,.162,.923,stone)
    s.ball(x,h+.33,0,.276,.287,.276,stone)
    const leaf=face(s,x-k*.4,.16,k*pi/2)
    for(let i=0;i<11;i++){
      const X=(i+.36)*s.w/26,H=h*.64+.27*(1-i/10)**2
      leaf.box(X,H/2,0,.041,H,.041,iron)
      leaf.cyl(X,H+.061,0,.008,.076,.158,iron,4)
    }
    for(const y of [.21,h*.53])leaf.box(s.w*.207,y,0,s.w*.413,.062,.06,iron)
    leaf.obstacle(s.w*.207,0,s.w*.413,.099)
  }
  if(overthrow){
    arch(s,0,h-.24,s.w*.476,.91,.06,.081,iron)
    arch(s,0,h-.31,s.w*.476,1.34,.06,.056,iron)
    s.sign('1907',0,h+.836,.116,.84,.31,iron,stone)
  }
}

function avenue(g,a,b,A,B,spread,n,height,species){
  const s=run(a,b,A,B)
  for(let i=0;i<n;i++)for(const k of sides){
    const p=s.point((i/(n-1)-.5)*s.w,k*spread),h=height+Math.sin(i*2+k)*1.28
    if(species)standard(g,...p,h,species,{spread:.76})
    else broadleaf(g,...p,h)
  }
}

// NHLE 1001248, late Victorian reinstatement. Lime approach, walled
// lawns, yew garden, gazebo, 1907 iron gates and west avenue. Plant
// spacing and flower beds suggested by the OS symbols and Earth plan.
function gardens(g){
  gate(-3213.3,-5148.8,-3211,-5142.7,2.88)
  avenue(g,-3217,-5144,-3252,-5132,4.1,7,8.3,'lime')
  parcel([[-3299,-5146],[-3271,-5156],[-3261,-5125],[-3290,-5115]],lawn)
  boundary([[-3308,-5140],[-3278,-5152]],1.42)
  boundary([[-3272,-5155],[-3267,-5157],[-3260,-5136]],1.52)
  boundary([[-3296,-5109],[-3268,-5119],[-3265,-5123]],1.48)
  path([[-3291,-5130],[-3265,-5140]],1.47)
  for(const [a,b] of [[-3290,-5119],[-3296,-5139],[-3262,-5142],[-3270,-5122]]){
    const f=run(a-1,b,a+1,b)
    f.cyl(0,1.17,0,.32,.58,2.48,'#455632',11)
    f.ball(0,2.55,0,.72,.84,.72,'#465a31')
  }
  const terrace=[[-3322,-5135],[-3354,-5123],[-3345,-5102],[-3334,-5076],[-3307,-5088]]
  parcel(terrace,lawn)
  boundary(terrace.slice(0,3),1.73)
  boundary([[-3342,-5097],...terrace.slice(3),[-3310,-5101]],1.73)
  path([[-3317,-5120],[-3324,-5116],[-3335,-5107],[-3344,-5100],[-3360,-5094],[-3730,-4969]],2.56)
  path([[-3322,-5131],[-3349,-5121],[-3332,-5080],[-3310,-5089]],1.74)
  gate(-3345,-5102,-3342,-5097,2.69,true)
  avenue(g,-3349,-5098,-3368,-5091,2.98,6,5.96)
  avenue(g,-3376,-5088,-3724,-4969,6.28,40,13.9)
  const gazebo=run(-3336.4,-5084,-3332.2,-5085.6)
  masonry(gazebo,0,1.04,2.14,4.49,4.07,4.28,ashlar)
  gazebo.block(0,2.14,4.49,4.28)
  gazebo.cyl(0,4.53,2.14,.13,3.43,3.33,stoneSlate,4,0,0,pi/4)
  finial(gazebo,0,6.17,2.14,.51)
  door(face(gazebo,0,0,pi),0,1.24,2.4)
  for(const k of sides)opening(face(gazebo,k*2.245,2.14,k*pi/2),0,1.66,1.43,1.57,2,2)
  const yew=run(-3307,-5098,-3295,-5103)
  for(const k of sides){
    yew.box(k*5.53,.222,3,.94,2.61,8.47,'#414f2d')
    yew.obstacle(k*5.53,3,.94,8.47)
    for(const n of [0,1,2]){
      const [a,b]=yew.point(k*2.81,n*2.85)
      oval(a,b,1.56,1.09,-.395,{colour:n===1?'#96544a':'#b79d64',height:.24})
    }
  }
  path([yew.point(0,-4),yew.point(0,9)],1.12)
  // Northern kitchen plots and south service court.
  boundary([[-3348,-5145],[-3366,-5183],[-3312,-5206],[-3296,-5181]],1.68)
  path([[-3347,-5172],[-3304,-5189]],1.55)
  for(let i=0;i<8;i++)path([[-3352+5*i,-5185-2*i],[-3343+5*i,-5161-2*i]],2.43,
    {colour:i%2?'#68733b':'#72643e',height:.174})
  parcel([[-3254,-5123],[-3228,-5132],[-3215,-5109],[-3242,-5096]],gravel)
  barn(-3300,-5083,-3288,-5052,7.28,4.61,stoneSlate)
  barn(-3271,-5116,-3266.2,-5101.1,5.4,3.4,stoneSlate)
  barn(-3230,-5108,-3246,-5102,5.5,3.69,stoneSlate)
  barn(-3213.1,-5105.4,-3215.9,-5113.8,5.2,3.24,stoneSlate)
  barn(-3340,-5155.1,-3334.8,-5141.4,5.4,3.34,stoneSlate)
  barn(-3293.1,-5146.4,-3296.2,-5155.9,6.2,3.51,stoneSlate)
  house(-3315,-5158,-3326,-5154,6.8,1,4.86)
  house(-3185.4,-5098,-3194.3,-5094.9,6.2,1,4.5)
  house(-3243,-5186,-3248,-5195,10.13,1,5.57)
  barn(-3263,-5178,-3255,-5181,3.13)
  house(-3270,-5254,-3261,-5257,7.38,1,4.35)
  for(const [x,z,h] of [[-3284,-5156,12],[-3268,-5167,9],[-3259,-5204,9],[-3271,-5202,12],
    [-3347,-5131,11],[-3328,-5154,8],[-3276,-5089,9],[-3276,-5067,7],[-3314,-5071,10],
    [-3195,-5114,9],[-3187,-5121,8],[-3182,-5139,11],[-3242,-5161,8]])broadleaf(g,x,z,h,true)
}

export function yarntonManor(g){
  manor()
  church(g)
  gardens(g)
}
