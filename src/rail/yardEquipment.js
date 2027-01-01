import {yardEdge} from '../survey/becketStreet.js'
import {MathUtils} from 'three'
import {spatialIndex} from '../core/spatial.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {grid} from '../survey/southRoads.js'
import {formation} from './line.js'
import {railSegment} from './permanentWay.js'
import {tableAxis,yardLevel,yardRoads} from './sidings.js'

const pit=formation(-262).y,sides=[-1,1],pi=Math.PI
const steel=material('iron','#675044'),grease=material('iron','#2b2926'),plate=material('iron','#40433d'),
  iron=material('iron','#383737'),worn=material('iron','#968979'),wood=material('wood','#635144'),
  red=material('paint','#873629'),white=material('paint','#d0c2a6'),black=material('paint','#2d302e')

export function gradeYards(){
  const formationPoints=spatialIndex(12)
  for(const {line} of yardRoads)for(const p of line){
    const [a,b]=p
    if(b< -96||b>264)formationPoints.add(p,a-8,b-8,a+8,b+8)
  }
  function grade(x,z,h){
    const [a,b]=grid(x,z),r=Math.hypot(a+725,b+262)
    // The masonry well and the deck are independent of the four-metre
    // ground grid. Tuck the cut under the coping and the fan ballast.
    if(r<16){
      const y=pit-1.54*(1-MathUtils.smoothstep(r,9.8,13))
      return MathUtils.lerp(y,h,MathUtils.smoothstep(r,13,16))
    }
    if((b> -96&&b<264)||Math.abs(a-formation(b).x)<7.6)return h
    let d=64
    for(const [u,v] of formationPoints.at(a,b)??[])d=Math.min(d,(u-a)**2+(v-b)**2)
    if(d===64)return h
    // The goods siding is on a retained bench immediately above the
    // footway. Allow for a rotated terrain cell at the toe of its wall.
    const bench=b>264?MathUtils.smoothstep(yardEdge(b)-a,4.2,8.2):1
    return MathUtils.lerp(h,yardLevel(a,b),bench*(1-MathUtils.smoothstep(d,14,64)))
  }
  gradeTerrain(-758,-818,-587,-96,grade)
  gradeTerrain(-547,264,-436,512,grade)
}

// Fold the running rails up to support the baulk, with a second pair
// behind it. Set the two iron rubbing plates to the goods buffer centres.
export function bufferStop(f){
  f.block(0,-1.09,2.51,2.34,false)
  for(const k of sides){
    const x=k*.748
    for(const j of sides){
      for(const dx of [-.053,.053])f.beam(x+dx,.19,j<0?-2.18:.15,x+dx,1.282,-.51,.046,steel)
      f.beam(x,.19,j<0?-2.18:.15,x,1.282,-.51,.097,iron)
      f.box(x,.211,j<0?-1.97:.081,.151,.131,.432,steel)
      for(const dz of [-.119,.119])f.cyl(x,.209,(j<0?-1.97:.081)+dz,.023,.023,.196,iron,6,pi/2)
    }
    f.box(x,1.251,-.519,.29,.348,.09,iron)
    f.beam(x,.245,-1.967,-x,1.174,-.547,.048,steel)
    f.box(x,.09,.197,.19,.16,.41,wood)
  }
  f.box(0,1.269,-.699,2.51,.332,.276,red)
  for(const k of sides){
    f.box(k*.866,1.269,-.857,.395,.327,.048,black)
    f.box(k*1.231,1.269,-.701,.052,.348,.301,iron)
    for(const dx of [.537,1.14])for(const y of [1.179,1.361]){
      f.cyl(dx*k,y,-.84,.042,.042,.018,iron,12,0,pi/2)
      f.cyl(dx*k,y,-.859,.025,.025,.042,worn,6,0,pi/2)
    }
  }
  f.box(0,1.269,-.841,.654,.318,.012,white)
  f.box(0,1.476,-.599,.057,.148,.059,iron)
  f.box(0,1.558,-.61,.087,.023,.132,black)
}

// OS 25-inch Jericho, west of the engine shed. Two approach roads.
// Bridge section, roller carriages and hand gear inferred. The rotating
// bridge is represented locked to the eastern road.
export function turntable(fixed){
  const f=placed(fixed,-725,-262,tableAxis,pit)
  const coping=material('weatheredAshlar','#948575'),brick=material('brick','#794e3c')
  f.cyl(0,-1.412,0,10.2,10.2,.307,'#4e463d',80)
  f.cyl(0,-1.019,0,1.16,1.41,.49,brick,32)
  f.cyl(0,-.632,0,.853,.853,.364,grease,32)
  for(let i=0;i<112;i++){
    const a=2*pi*i/112,u=Math.sin(a),v=Math.cos(a)
    const p=placed(f,0,0,a,0)
    p.box(0,-.672,10.198,.587,1.392,.516,brick)
    p.box(0,-.051,10.328,.565,.19,.788,coping)
    p.box(0,-1.047,11.849,.689,1.989,2.56,'#685a49')
    // Segmented tram rail on a low ring of blocks for the end rollers.
    p.box(0,-1.159,8.98,.512,.238,.487,brick)
    p.box(0,-.997,8.98,.516,.101,.116,steel)
    p.box(0,-.925,8.98,.513,.049,.079,worn)
    if(i%4===0)f.obstacle(9.47*u,9.47*v,2.22,.88,a)
  }
  railSegment(f,0,0,0,0,0,19.91)
  for(let i=-30;i<=30;i++){
    const z=.319*i
    f.box(0,.012,z,2.89,.153,.262,wood)
    f.box(0,.124,z,1.216,.069,.31,wood)
    for(const k of sides){
      f.box(k*1.288,.147,z,.741,.089,.312,wood)
      f.box(k*.748,.093,z,.226,.045,.178,steel)
      for(const dx of [.975,1.576])f.cyl(k*dx,.194,z,.014,.014,.013,iron,6)
    }
  }
  for(const k of sides){
    const x=1.134*k
    f.box(x,-.103,0,.252,.085,19.52,plate)
    for(let i=0;i<20;i++){
      const z=(i-9.5)*.966,h=.318+.462*(1-Math.abs(z)/9.66)
      f.box(x,-.123-h/2,z,.047,h,.966,plate)
      f.box(x,-.105-h/2,z-.48,.177,h,.067,steel)
      f.box(x,-.11-h,z,.186,.082,.981,plate,0,0,-Math.sign(z)*.048)
      for(const dz of [-.388,-.193,0,.193,.388])for(const y of [-.19,-h-.031])
        f.cyl(x+k*.027,y,z+dz,.019,.019,.025,steel,8,pi/2)
    }
    for(const j of sides){
      const z=j*8.936
      f.box(x,-.489,z,.166,.258,.607,iron)
      f.cyl(x,-.676,z,.225,.225,.138,worn,20,pi/2)
      f.cyl(x,-.676,z,.125,.125,.161,steel,16,pi/2)
      f.cyl(x,-.676,z,.063,.063,.236,grease,12,pi/2)
    }
    for(let j=-5;j<=5;j++){
      const z=1.83*j
      f.box(1.589*k,.73,z,.044,1.17,.054,plate)
      f.box(1.589*k,.223,z,.112,.099,.161,iron)
      f.cyl(k*1.589,1.308,z,.047,.041,.073,steel,10)
    }
    for(const y of [.674,1.289])f.cyl(k*1.589,y,0,.024,.024,18.412,plate,10,0,pi/2)
    f.box(1.589*k,.248,0,.062,.159,19.12,plate)
    // Locking bolt, pull rod and spoked handwheel at the projecting end.
    const p=placed(f,k*1.48,k*8.36,k<0?pi:0,.19)
    p.box(0,.411,0,.22,.822,.241,plate)
    p.box(0,.84,0,.273,.111,.293,iron)
    p.cyl(0,.92,0,.046,.046,.19,steel,16)
    for(let i=0;i<24;i++){
      const a=i*pi/12
      p.box(.24*Math.sin(a),1.031,.24*Math.cos(a),.069,.026,.029,iron,a)
      if(i%6===0)p.beam(0,1.031,0,.24*Math.sin(a),1.031,.24*Math.cos(a),.024,steel)
    }
    p.box(0,.037,.779,.065,.072,1.51,steel)
    for(const z of [.35,1.28])p.box(0,.044,z,.129,.125,.107,iron)
  }
}
