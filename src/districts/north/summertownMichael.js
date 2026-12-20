import {masonry} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {face,pitch,arch,door,run,trim,pane,oak,iron,sides,pi} from '../../architecture/range.js'

// St Michael and All Angels, Lonsdale Road. Mowbray's church of 1909
// (HE 1389257, SP 50848 09264). The one-bay nave still ends in brick.
// Omit the curved modern addition. Earth L20 plan and obliques 350/26,
// 270/30. EA 1 m DSM–DTM gives ~15.5 m at the ridge and ~17 m at
// the bellcote. Temporary door, north service wing and railings inferred.
const rag='#b7a88c',clay='#8c4938',tile='#79453a',dress='#e0cba2'
function light(f,x,y,r,n){
  f.cyl(x,y,.13,r+.15,r+.15,.28,dress,24,0,pi/2)
  f.cyl(x,y,.3,r,r,.08,pane,24,0,pi/2)
  for(let i=0;i<n;i++){
    const a=2*pi*i/n
    f.beam(x,y,.36,x+Math.cos(a)*r,y+Math.sin(a)*r,.36,.09,dress)
  }
  f.cyl(x,y,.39,.17,.17,.08,dress,8,0,pi/2)
}
function buttress(f,x,h,c=rag){
  f.box(x,h/2-.36,.27,.75,h+.72,.87,c)
  f.box(x,h*.26-.27,.77,.82,h*.52+.54,.36,c)
  for(const [y,z,d] of [[h*.52,.73,.61],[h,.33,1.04]])
    f.box(x,y,z,.91,.15,d,trim,0,0,.44)
}
function mass(s,x,z,w,d,h,r){
  masonry(s,x,h/2-.52,z,w,h+1.04,d,rag)
  s.box(x,.47,z,w+.21,.24,d+.21,dress)
  s.box(x,h-.15,z,w+.33,.24,d+.33,rag)
  s.block(x,z,w,d)
  pitch(s,x,h,z,w,d,r,tile,rag)
}
function transept(f){
  for(const k of sides){
    lancet(f,k*2.16,2,3.43,6.56,4,2.28)
    light(f,k*2.16,7.19,.47,4)
    for(const dx of [-.72,.72])light(f,k*2.16+dx,6.41,.29,4)
    buttress(f,k*4.35,7.86)
    f.beam(k*4.87,9.11,.12,0,14.65,.12,.37,dress)
  }
  buttress(f,0,6.11)
  light(f,0,9.54,.83,4)
  lancet(f,0,11.51,.61,1.49,1,.64,true)
}
export function stMichael(g){
  const s=site(0,0,-154,-2764,-.264)
  mass(s,0,0,28.3,9.9,10.12,5.52)
  const cross=face(s,-4.2,0,pi/2)
  // Two separate arms meet the nave. Carry their roof through the
  // crossing without building a second hall inside it.
  for(const k of sides){
    masonry(cross,k*9.275,4.08,0,8.65,10.16,9.46,rag)
    cross.block(k*9.275,0,8.65,9.46)
    cross.box(k*9.275,.47,0,8.85,.24,9.67,dress)
  }
  pitch(cross,0,9.16,0,27.2,9.46,5.38,tile,rag)
  for(const k of sides){
    transept(face(s,-4.2,k*13.6,k<0?pi:0))
    const wall=face(s,7.55,k*4.95,k<0?pi:0)
    for(const x of [-4.16,0,4.16]){
      for(const i of [-1,0,1])lancet(wall,x+i*1.15,7.35,.69,2.28,1,.61)
    }
    const side=face(s,7.08,k*8.1,k<0?pi:0)
    mass(side,0,0,12.2,6.36,k>0?4.49:5.25,3.25)
    const outer=face(side,0,3.18)
    for(const x of [-4,0,4]){
      for(const j of [-1,0,1])lancet(outer,x+j*1.04,1.36,.68,2.45,1,.69)
    }
    for(const i of [-6,-2,2,6])buttress(outer,i,3.23)
    mass(s,-11.56,k*7.9,5.31,6.2,4.54,3.05)
    const aisle=face(s,-11.56,k*11,k<0?pi:0)
    lancet(aisle,0,1.35,2.46,2.46,3,1.13)
    const end=face(s,13.18,k*8.1,pi/2)
    for(const j of [-1,0,1])lancet(end,j*1.42,1.88,.94,3.38-.51*Math.abs(j),1,.83)
  }
  const east=face(s,14.16,0,pi/2)
  for(let i=-2;i<=2;i++)lancet(east,i*1.28,4.25,.97,6.52-.67*Math.abs(i),1,1.06)
  light(east,0,11.68,1.1,5)
  for(const k of sides)buttress(east,k*4.74,8.15)
  const west=face(s,-14.24,0,-pi/2)
  west.box(0,4.51,0,9.98,11.16,.34,clay)
  west.gable(0,10.09,0,.35,5.57,9.96,clay,pi/2)
  for(const x of [-4.52,-1.79,1.79,4.52])buttress(west,x,9.43,clay)
  const entrance=face(west,0,.19)
  door(entrance,0,2.23,2.79,oak)
  arch(entrance,0,2.75,1.31,1.03,.23,.24,clay)
  // Small open stone bellcote over the crossing.
  const bell=face(s,.36,0,pi/2)
  bell.box(0,15.48,0,1.93,.42,.62,dress)
  for(const k of sides)bell.box(k*.64,16.23,0,.27,1.43,.52,dress)
  bell.cyl(0,16.18,0,.19,.37,.47,'#766344')
  bell.gable(0,16.83,0,.65,1.19,1.86,rag,pi/2)
  for(const k of sides)bell.beam(k,16.83,0,0,18.07,0,.19,trim)
  const crossPath=[[-184,-2728.8],[-180,-2744],[-175,-2759],[-169,-2760]]
  parcel([[-193,-2726],[-204,-2781],[-139,-2797],[-123,-2747],[-160,-2733]],lawn)
  path(crossPath,2.3)
  path([[-175,-2759],[-171,-2744],[-145,-2751],[-134,-2757],[-141,-2780]],1.4)
  for(const [a,b,A,B] of [[-190,-2727.9,-185,-2728.8],[-182,-2729.4,-162,-2733.1],
    [-162,-2733.1,-148,-2737.6],[-148,-2737.6,-129,-2745.2]]){
    const f=run(a,b,A,B)
    f.box(0,-.06,0,f.w,1.03,.41,rag)
    f.box(0,.48,0,f.w,.1,.52,trim)
    for(const y of [.69,1.28])f.box(0,y,0,f.w,.06,.07,iron)
    const n=Math.ceil(f.w/.28)
    for(let i=0;i<n;i++)f.box(i*f.w/n-f.w/2,.96,0,.037,.93,.037,iron)
    f.obstacle(0,0,f.w,.44)
  }
  for(const a of [-185,-182]){
    const p=site(0,0,a,-2729.25)
    p.box(0,.61,0,.73,2.24,.73,rag)
    p.box(0,1.74,0,.88,.21,.88,dress)
    p.obstacle(0,0,.73,.73)
  }
  for(const [a,b,h] of [[-188,-2743,8],[-167,-2740,8],[-139,-2747,7],[-184,-2778,11],[-141,-2788,10]])
    tree(g,...world(a,b),h)
}
