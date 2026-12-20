import * as T from 'three'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,sash,opening,door,passage,stack,wall,slate,trim,oak,iron,brick,pi} from '../../architecture/range.js'

// OS 25-inch college plate, join through the courts at b=507. Compare
// Hassall et al., Oxoniensia 49 (1984) fig. 62, first edition town plan.
// July 1909. Except on the photographed stretch of Penson's Gardens,
// heights, shop fittings, window divisions and colours are inferred.
const buff='#b39163',soot='#68463a',red='#974f38',green='#384b42',tile='#754636'
function range(a,b,A,B,d,h,c,r=d*.31,roof=slate){
  const f=run(a,b,A,B)
  masonry(f,0,h/2-.87,-d/2,f.w,h+1.74,d,c,0,'brick')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  return f
}
function shop(f,w,colour){
  f.box(0,1.27,.052,w,2.65,.132,colour)
  opening(face(f,0,.132),-.6,1.47,w-1.86,1.42,4,1,trim)
  door(face(f,0,.14),w/2-.71,.9,2.24,colour)
  f.box(0,2.61,.165,w,.39,.24,colour)
  f.box(0,2.86,.155,w+.14,.12,.46,trim)
  for(const k of [-1,1]){
    f.box(k*(w/2-.11),1.19,.159,.19,2.49,.22,colour)
    f.box(k*(w/2-.11),2.35,.206,.32,.14,.32,trim)
  }
}
function homes(a,b,A,B,n,d,h,c,store=-1){
  const f=range(a,b,A,B,d,h,c,d*.31,c===red?tile:slate)
  const w=f.w/n
  f.box(0,.19,.017,f.w,.38,.046,soot)
  f.box(0,h-.11,.06,f.w,.17,.21,iron)
  for(let i=0;i<n;i++){
    const x=w*(i+.5)-f.w/2,p=face(f,x,0),back=face(f,x,-d,pi)
    const k=i%2?1:-1
    if(i===store)shop(p,w-.13,green)
    else{
      door(p,k*w*.244,.93,2.25,i%3?oak:green)
      sash(p,-k*w*.19,1.46,Math.min(1.26,w*.29),1.34)
      p.box(-k*w*.19,2.24,.046,Math.min(1.54,w*.29+.32),.178,.14,c===buff?brick:buff)
    }
    sash(p,-k*w*.17,4,1.04,1.27)
    if(h>7)sash(p,-k*w*.17,6.53,1.04,1.16)
    opening(back,0,3.95,.89,1.07,2,1)
    door(back,.74,.84,2.03)
    if(i%2===0){
      p.cyl(-w/2+.12,h/2,.11,.055,.055,h,iron,7)
      stack(p,w*.36,h+d*.27,-d/2,3,soot)
    }
  }
  return f
}
function shed(a,b,A,B,d,h=2.72){
  const f=range(a,b,A,B,d,h,soot,d*.26,tile)
  door(f,1-f.w/2,.84,2.04)
  if(f.w>3.4)opening(f,1,1.53,1,.84,3,1)
}
function churchStreet(){
  const corner=homes(59,461.29,55.91,461,1,8,6.09,red)
  opening(face(corner,corner.w/2,-3.8,pi/2),0,3.93,1.01,1.31)
  homes(69.85,462.49,59.1,461.28,2,6.81,5.91,buff)
  homes(79.62,463.91,69.96,462.5,3,6.8,5.53,brick)
  homes(84.15,464.56,79.75,463.92,1,4.27,5.48,red,0)
  shed(65.43,475.12,66.99,469.47,3.91)
  shed(82.72,490.63,77.34,487.64,3.78)
  homes(53.14,476.16,51.94,484.44,2,5.22,5.05,buff)
  shed(57,485,64.76,486.27,4.71)
  homes(48.87,499.3,60.17,501.16,2,8.39,5.67,brick)
  homes(60.28,501.19,69.43,502.79,2,7.72,6.18,red)
  homes(69.54,502.81,78.19,504.26,2,6.63,5.4,buff)
  const turn=homes(78.3,504.28,88.08,504.96,2,10.41,5.78,brick)
  const side=face(turn,turn.w/2,-5.18,pi/2)
  for(const y of [1.58,4.16])for(const x of [-2.38,2.23])sash(side,x,y,1.07,1.27)
  side.cyl(4.97,2.91,.09,.061,.061,5.82,iron,7)
  for(const edge of [[59,491.49,60.43,485],[65,493.36,67.59,481.5],[70.24,496,73.59,484.9],[77,496.43,80,486],[83.84,493.9,88.94,494.97],[88.94,494.97,94.78,480.48],[94.78,480.48,96.37,467.33],[96.37,467.33,85.94,464.87]])wall(...edge,1.89,soot)

  const head=homes(114.18,469.28,103.83,467.69,2,5.45,7.72,brick,1)
  const flank=face(head,head.w/2,-2.63,pi/2)
  for(const y of [1.51,4.14,6.73])sash(flank,0,y,1.2,1.49)
  homes(125.05,470.87,114.28,469.36,2,5.08,6.12,red)
  homes(134.81,472.02,125.15,470.92,2,5.31,5.54,buff)
  homes(144.37,471.71,134.92,471.84,2,7.59,6.19,brick)
  homes(154.91,471.39,144.51,471.6,2,8.28,7.62,red,1)
  homes(170.09,471.11,155.02,471.39,3,8.31,5.68,buff)
  homes(103.68,473.47,101.53,484.91,2,4.15,5.34,buff)
  homes(101.43,485.09,97.06,499.74,3,8.02,5.41,brick)
  shed(96.87,500,95.76,505.62,7.8)
  homes(117.55,484.29,121.69,484.73,1,8.74,5.12,red)
  homes(120.71,505.87,121.74,496.12,2,3.79,5.37,buff)
  homes(121.75,496,123.03,486.38,2,3.79,5.37,buff)
  homes(114.51,484.57,116.95,475.65,2,3.97,5.18,brick)
  homes(130.02,488.62,128.12,497.93,2,10.82,5.04,red)
  shed(140.31,494.3,145.18,495,8.21)
  shed(145.44,494.99,149.55,495.46,5.87)
  shed(149.79,494.43,164.77,495.81,4.19)
  shed(109.62,494.33,115.68,495.41,2.62)
  shed(109.3,502.91,113,503.64,4.9)
  shed(109.64,487.53,115.48,488.42,3.22)
  shed(64.84,478.21,69.73,480.32,1.78)
  shed(68.91,475.04,71.21,470.79,3.93)
  shed(130.19,505.97,143.35,505.96,4.74)
  for(const edge of [[129.67,476.7,129.1,487],[134.42,477.09,133.29,488.72],[139.19,479.42,138.03,489.79],[153.61,480.12,153.27,490],[159.6,480.09,159.5,490],[104.21,504.11,112.71,505.32],[121.77,505.63,129.55,505.82]])wall(...edge,1.65,brick)
}

// Paine, Oxoniensia 43 (1978), pp.212–13, PRN 6424, pl.XIV A
// (OCL 2839, July 1909) looking N. Three floors, four houses, No 5 a
// shop. The arch, stone plinth, paired downpipe and lamp, shutter and
// flower box follow the photograph. Individual addresses and boundary
// of the former British School are less clear than the grouped outline.
function penson(){
  const f=run(91.55,528.95,89.12,539.08)
  const d=7.71,h=8.26
  passage(f,d,h,.87,2.04,.82,'#86563f')
  pitch(f,0,h,-d/2,f.w,d,2.19,slate,brick)
  for(const k of [-1,1]){
    f.box(k*3.13,.035,.025,4.05,.79,.091,trim)
    f.box(k*3.31,.23,.088,.67,.26,.06,iron)
    for(const y of [1.79,4.53,7.04]){
      sash(f,k*2.49,y,1.17,1.49)
      f.box(k*2.49,y+.89,.041,1.56,.22,.175,soot)
    }
    f.cyl(k*4.93,4.11,.14,.061,.061,8.24,iron,7)
    stack(f,k*4.52,10.16,-3.9,3,soot)
  }
  f.box(2.5,1.74,.182,1.34,1.91,.082,'#bfad8f')
  for(let i=0;i<6;i++)f.box(1.94+.22*i,1.74,.23,.018,1.91,.024,trim)
  f.box(2.52,3.76,.269,1.48,.22,.42,green)
  for(let i=0;i<8;i++)f.ball(1.91+i*.17,3.98,.28,.16,.18,.15,'#404a26')
  f.box(.29,4.03,.063,1.51,1.21,.122,trim)
  for(const y of [3.83,4.23])f.box(.29,y,.129,1.23,.09,.02,soot)
  f.cyl(1.22,1.89,.13,.057,.057,3.78,iron,7)
  f.beam(1.22,3.78,.13,.86,3.95,.13,.11,iron)
  f.cyl(.86,6.04,.13,.057,.057,4.19,iron,7)
  // Lantern just outside the first window.
  f.cyl(-2.46,1.85,.45,.062,.08,3.7,iron,8)
  f.cyl(-2.46,.34,.45,.11,.19,.94,iron,8)
  f.cyl(-2.46,3.82,.45,.23,.14,.51,{gas:'#f3d495'},4)
  f.cyl(-2.46,4.16,.45,.056,.29,.18,iron,4)
  const rear=face(f,0,-d,pi)
  for(const k of [-1,1]){
    door(rear,1.97*k,1,2.24,green)
    for(const y of [1.67,4.41,7.02])sash(rear,k*3.72,y,1.09,1.3)
  }
  const side=face(f,f.w/2,-3.75,pi/2)
  door(side,-1.66,1.02,2.45,green)
  for(const y of [1.7,4.52,7])sash(side,1.5,y,1.14,1.44)
  const pair=homes(93.56,517.97,91.63,528.79,2,7.28,7.96,soot,0)
  pair.box(0,.13,.061,pair.w,.42,.079,trim)
  opening(face(pair,-pair.w/2,-3.61,-pi/2),0,4.22,1.14,1.23)
  const wing=range(95.02,512.62,93.7,517.83,10.23,4.16,brick,1.46)
  for(const x of [-1.17,1.17])opening(wing,x,2.31,1.14,2.42,3,3)
  // The long blind brick return of Paradise Place ends in a hipped
  // roof with a single tier of windows lighting the narrow back.
  const back=run(79.42,537.61,85.1,515.67),w=back.w/2,D=6.37,H=8.09
  masonry(back,0,H/2-.64,-D/2,2*w,H+1.28,D,soot,0,'brick')
  back.block(0,-D/2,2*w,D)
  for(const [y,depth] of [[.29,.13],[H-.34,.09],[H-.12,.19]])back.box(0,y,.054,2*w,.17,depth,brick)
  for(const k of [-1,1]){
    back.cyl(k*(w-.27),H/2,.131,.058,.058,H,iron,7)
    for(const y of [1.34,4.53,7.47])back.cyl(k*(w-.27),y,.131,.087,.087,.09,iron,7)
  }
  const pts=[[-w,H,0],[w,H,0],[w,H,-D],[-w,H,-D],[-w+3,H+1.49,-D/2],[w-3,H+1.49,-D/2]]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  geo.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,0,4,3])
  const roof=new T.Mesh(geo.toNonIndexed(),new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.geometry.computeVertexNormals()
  roof.castShadow=roof.receiveShadow=true
  back.add(roof)
  for(const k of [-1,1]){
    const end=face(back,w*k,-D/2,k*pi/2)
    for(const y of [1.6,4.36,6.88])sash(end,.41,y,1.28,1.3)
    stack(back,k*(w-3.5),9.29,-D/2,4,brick)
  }
  const west=face(back,0,-D,pi)
  for(let i=-2;i<=2;i++){
    const p=face(west,4.42*i,0)
    door(p,.99,.95,2.27)
    for(const y of [1.58,4.36,6.88])sash(p,-.86,y,1.03,1.23)
  }
  shed(75.44,542.22,78.43,537.83,3.1)
  // OS Smithy at the back of Paradise Square. The stack, shutters and
  // roof vent are inferred. Leave the approach clear from Penson's.
  const forge=run(68.96,543.54,70.34,538.15)
  masonry(forge,0,1.04,-6.565,forge.w,4.9,13.13,soot,0,'brick')
  forge.block(0,-6.565,forge.w,13.13)
  pitch(face(forge,0,-6.565,pi/2),0,3.49,0,13.13,forge.w,1.56,tile,soot)
  opening(forge,0,3.67,1.09,.71,3,1)
  for(const k of [-1,1]){
    forge.box(.51*k,1.29,.087,1,2.58,.17,oak)
    for(const y of [.31,2.29])forge.box(.51*k,y,.19,.94,.093,.061,iron)
    forge.beam(.9*k,.38,.21,.1*k,2.22,.21,.097,oak)
  }
  stack(forge,.71,5.17,-10.96,2,brick)
  const flank=face(forge,forge.w/2,-6.53,pi/2)
  for(const x of [-4.1,0,4.1])opening(flank,x,2.26,2.25,1.22,5,2)
  forge.box(0,5.04,-6.46,1.34,.68,4.32,iron)
  forge.box(0,5.44,-6.46,1.68,.16,4.78,slate)
  for(const edge of [[57.85,513.33,77.61,517.94],[56.73,517.97,76.35,522.21],[55.41,522.62,74.96,527.06],[54.39,527.34,73.08,531.62],[54,532.61,72.55,536.63]])wall(...edge,1.56,soot)
  shed(69.16,534.73,72.33,535.51,3.4)
  shed(74.22,523.18,72.19,530.74,1.87)
  shed(66.46,515.22,72.51,516.66,3.34)
  shed(72.65,516.73,77.81,517.81,2.94)
  homes(96.04,540.98,109.14,544.51,3,6.21,5.43,red)
  homes(109.29,544.55,121.95,547.91,3,6.12,5.15,buff)
  homes(123.84,535.99,127.63,521.56,3,6.03,5.11,brick)
  homes(116.92,519.07,115.01,527.36,2,5.3,5.19,red)
  homes(139.51,520.11,132.46,550.39,7,6.63,5.89,brick)
  shed(143.12,539.37,140.51,549.14,2.81)
  wall(135.77,516.88,139.51,520.11,1.3,brick)
  wall(131.26,536.37,136.29,535.37,1.52,brick)
  wall(128.66,548.97,132.46,550.39,1.63,soot)
  shed(148.57,540.87,146,546.62,4.05)
}

export function churchSouth(){
  churchStreet()
  penson()
}
