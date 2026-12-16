import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch 1898 revision, Bradmore to Fyfield. Survey measurements are
// pixels on a 2x detail of cherwell.webp from (125,875). EA 1m DSM less
// DTM supplies roof levels. A. Saint, Oxoniensia 1970, street catalogue,
// and Oxford City Council's 7 Norham Gardens appraisal for estate context.
// The bay returns and party lines follow the plan. Window divisions,
// brick colours, planting and porch designs are inferred.
const at=(x,z)=>[150+(125+x/2)/1.7,-1650+(875+z/2)/1.7]
export const norhamNorthViews=[
  ['Norham villas',335,-928.6,18,1.7,12],
  ['Crick Road villas',...at(466,173),153,1.7,10],
  ['Bradmore Road corner',...at(82,578),30,1.7,9],
  ['Norham Manor from above',...at(477,922),357,149,-47]
]
const red='#a35742',ochre='#bd9567',stock='#b59773',brown='#955846',
  dress='#dcc6a0',slate='#50535c',tile='#834e3c',sash='#e3d8c0',glass='#424e52',iron='#36352e'
const pi=Math.PI
function light(f,x,y,z,h,w,paired=false){
  f.box(x,y,z,w+.25,h+.28,.19,dress)
  f.box(x,y,z+.12,w,h,.08,glass)
  f.box(x,y,z+.18,w,.072,.046,sash)
  f.box(x,y,z+.18,paired?.145:.047,h,.052,paired?dress:sash)
  f.box(x,y-h/2-.16,z+.04,w+.47,.17,.43,dress)
  f.box(x,y+h/2+.21,z,w+.37,.16,.31,red)
}
function roof(f,w,d,h,r,c,cover){
  f.gable(0,h,0,w,r,d,c)
  for(const k of [-1,1]){
    f.box(0,h+r/2,k*d/4,w+.37,.17,Math.hypot(d/2,r)+.51,cover,0,0,k*Math.atan2(r,d/2))
    f.box(0,h-.04,k*(d/2+.19),w+.43,.16,.15,iron)
  }
  f.box(0,h+r,0,w+.4,.21,.29,cover)
}
function cross(f,x,z,w,h,r,c,cover){
  f.gable(x,h,z-1.78,3.76,r,w,c,pi/2)
  for(const k of [-1,1]){
    f.box(x+k*w/4,h+r/2,z-1.78,Math.hypot(w/2,r)+.43,.16,4.17,cover,0,-k*Math.atan2(r,w/2))
    f.beam(x,h+r,z+.29,x+k*w/2,h,z+.29,.153,dress)
  }
  light(f,x,h+.72,z+.13,1.36,w>4.4?1.45:.83,w>4.4)
}
function projection(f,x,height,c){
  f.box(x,height/2-.35,.67,3.36,height+.7,1.46,c)
  f.box(x,height,.74,4.48,.21,1.58,slate)
  f.block(x,.69,3.72,1.48)
  for(const k of [-1,1]){
    const cheek=placed(f,x+k*1.66,.67,k*.75,0)
    cheek.box(0,height/2-.35,0,1.91,height+.7,.22,c)
    for(let y=2.22;y<height;y+=3.61)light(cheek,0,y,.13,2,.79)
  }
  for(let y=2.22;y<height;y+=3.61)light(f,x,y,1.43,2.06,2.39,true)
}
function porch(f,x,c){
  f.box(x,1.68,0,1.75,3.31,.32,dress)
  f.box(x,1.56,.2,1.36,2.93,.19,'#483934')
  f.box(x,2.77,.31,1.16,.37,.075,glass)
  for(const k of [-1,1]){
    f.box(x+k*.29,1.65,.31,.43,1.4,.07,'#694a36')
    f.box(x+k*1.09,1.53,1.11,.26,3.54,.29,c)
    f.box(x+k*1.09,3.06,1.11,.45,.28,.47,dress)
  }
  for(let j=0;j<3;j++)f.box(x,.34-j*.15,1+j*.28,2.32,.17,1.76-j*.28,dress)
  f.box(x,3.33,.65,2.62,.24,1.66,dress)
  f.gable(x,3.45,.67,1.67,.97,2.6,c,pi/2)
  for(const k of [-1,1])f.box(x+k*.67,3.94,.68,1.83,.14,1.96,slate,0,-k*.64)
}

// Centre, bearing, principal span and depth, ridge, wall, roof, then
// intervals along the frontage. G = projecting gable, B = canted bay,
// D = door, S = sash, T = tall canted bay, A = attic dormer.
const gardens=[
 [166,705,.354,23.1,10.2,13.1,red,slate,'GSDASGDS'],
 [285,659,.399,22.4,10.6,12.8,stock,slate,'DBSGASD'],
 [365,624,.482,18.8,11.3,13.8,ochre,tile,'BSDAG'],
 [435,583,.465,20.4,12.2,13.8,red,slate,'GASDBS'],
 [503,540,.566,19.7,12.1,15.4,stock,slate,'SGBDAS'],
 [579,484,.635,19.8,10.3,15,brown,tile,'TDSSG'],
 [643,430,.647,21.7,11.1,15,ochre,slate,'GSDDSG'],
 [708,372,.655,17.1,11.3,13,red,tile,'BDAG'],
 [775,311,.68,14.3,11.7,14.2,stock,slate,'GSDB'],
 [824,268,.64,16.2,10.9,13.9,brown,slate,'BDSG']
]
const crick=[
 [300,340,pi+.48,15.8,10,10.7,stock,slate,'SGDB'],
 [355,314,pi+.46,15.3,10.7,10.5,ochre,slate,'BDSG'],
 [426,281,pi+.48,20.7,10.9,10,red,tile,'DSAASD'],
 [495,249,pi+.43,13.8,10.7,9.6,brown,slate,'SDBG'],
 [565,212,pi+.48,15.3,11,9.8,ochre,tile,'GBSD'],
 [640,170,pi+.455,21.1,11.6,9,red,slate,'DSGGSD'],
 [799,120,pi/2+.395,12.4,10.1,14.1,stock,slate,'BSDG'],
 [161,397,-1.19,20.5,11.5,14.4,red,tile,'GDSASDG'],
 [172,484,-1.18,17.6,11.7,14.8,stock,slate,'GADTB']
]
// Gate and porch share an axis. The brick boundary follows the street,
// independently of the house's bearing on the plot.
function frontage(s,p,start,end){
  const [x,z]=at(...start),[X,Z]=at(...end)
  const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
  const fence=placed(s,x,z,a,0),gates=[]
  function drive(u,depth){
    const [A,B]=p.point(u,0),[C,D]=p.point(u,1)
    const b=((A-x)*(D-B)-(B-z)*(C-A))/(Math.cos(a)*(D-B)+Math.sin(a)*(C-A))
    const [U,V]=fence.point(b,0)
    const [m,n]=p.point(u,depth)
    s.box((U+m)/2,.026,(V+n)/2,2.18,.082,Math.hypot(U-m,V-n),'#b7a586',Math.atan2(U-m,V-n))
    gates.push(b)
  }
  function build(){
    let last=0
    for(const b of [...gates.sort((a,b)=>a-b),w+1.3]){
      const width=b-1.3-last,mid=last+width/2
      if(width>.2){
        fence.box(mid,.18,0,width,.86,.35,red)
        fence.box(mid,.62,0,width,.12,.41,dress)
        for(const y of [.79,1.16])fence.box(mid,y,0,width,.053,.068,iron)
        for(let i=0;i<width;i+=.24)fence.box(last+i,.95,0,.035,.7,.035,iron)
        fence.obstacle(mid,0,width,.35)
      }
      if(b<w)for(const k of [-1,1]){
        fence.box(b+k*1.31,.62,0,.52,1.81,.52,red)
        fence.box(b+k*1.31,1.56,0,.68,.17,.68,dress)
      }
      last=b+1.3
    }
  }
  return {drive,build}
}

function villa(s,[x,z,a,w,d,ridge,c,cover,bays],start,end){
  const [u,v]=at(x,z)
  const p=placed(s.level(u,v),u,v,a,0)
  const h=ridge>12?ridge-4.14:ridge-2.77
  const r=ridge-h
  p.block(0,0,w,d)
  p.box(0,h/2-.55,0,w,h+1.1,d,c)
  roof(p,w,d,h,r,c,cover)
  const f=placed(p,0,d/2,0,0), rear=placed(p,0,-d/2,pi,0)
  const boundary=frontage(s,p,start,end)
  const step=w/bays.length
  for(const facade of [f,rear]){
    for(const y of [.49,3.81,h-.33])facade.box(0,y,.042,w+.1,.17,.23,y===.49?dress:c===red?ochre:red)
  }
  for(let j=0;j<bays.length;j++){
    const x=(j+.5)*step-w/2,b=bays[j]
    if(b==='D'){
      porch(f,x,c)
      boundary.drive(x,d/2)
    }else if(b==='T'||b==='B')projection(f,x,b==='T'?7.18:3.78,c)
    else light(f,x,2.23,0,2.06,b==='G'?2:1.11,b==='G')
    if(b!=='T')light(f,x,5.51,0,1.75,b==='G'?1.82:1.12,b==='G')
    if(b==='G'||b==='A'){
      const span=b==='A'?2.43:step+.52
      cross(f,x,0,span,h,b==='A'?2.53:r,c,cover)
    }else if(h>9.8)light(f,x,8.58,0,1.43,1.04)
    for(const y of [2.17,5.37])light(rear,x,y,0,1.68,1.01)
  }
  boundary.build()
  for(const k of [-1,1]){
    const end=placed(p,k*w/2,0,k*pi/2,0)
    for(const y of [2.24,5.48])for(const x of [-d*.21,d*.21])light(end,x,y,0,1.71,1.04)
    light(end,0,h+.51,0,1.39,.94)
    const x=k*(w/2-1.35),z=k*d*.13
    p.box(x,ridge-.9,z,1.41,4.21,.82,red)
    for(const y of [.8,1.14])p.box(x,ridge+y,z,1.68,.16,1.04,c)
    for(const j of [-1,0,1])p.cyl(x+j*.45,ridge+1.55,z,.13,.16,.72,tile)
  }
}
export function norhamNorth(s){
  const gardenLine=[[105,771],[224,736],[346,696],[420,660],[494,622],[567,570],[635,516],[714,456],[777,406],[833,365],[903,305]]
  const crickLine=[[245,300],[302,276],[357,251],[442,213],[516,171],[577,143],[697,78]]
  gardens.forEach((spec,i)=>villa(s,spec,gardenLine[i],gardenLine[i+1]))
  crick.slice(0,6).forEach((spec,i)=>villa(s,spec,crickLine[i],crickLine[i+1]))
  villa(s,crick[6],[843,52],[887,156])
  villa(s,crick[7],[104,343],[105,463])
  villa(s,crick[8],[105,463],[106,581])
  function wall(points,h,c){
    for(let i=1;i<points.length;i++){
      const [x,z]=at(...points[i-1]),[X,Z]=at(...points[i])
      const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)
      const f=placed(s,(x+X)/2,(z+Z)/2,a,0)
      f.box(0,h/2-.21,0,w,h+.42,.37,c)
      f.box(0,h,0,w,.14,.48,dress)
      f.obstacle(0,0,w,.38)
    }
  }
  for(const line of [
    [[106,581],[216,529],[453,405],[670,281],[892,130]],
    [[217,531],[286,711]],[[295,489],[346,686]],[[399,434],[494,606]],
    [[454,404],[567,554]],[[518,368],[635,501]],[[600,322],[714,432]],
    [[671,281],[777,384]],[[728,246],[833,333]],
    [[245,300],[331,470]],[[302,276],[388,439]],[[357,251],[445,410]],
    [[442,213],[521,363]],[[516,171],[582,332]],[[577,143],[644,294]],
    [[648,103],[718,250]],[[694,190],[870,70]],
    [[106,581],[100,748],[105,771]],[[698,78],[821,15],[843,52]],
    [[887,156],[921,237],[917,281],[903,305]],
    [[104,470],[284,382]],[[105,422],[258,357]]
  ])wall(line,1.24,stock)
  // Detached garden buildings at the party walls on the 25-inch sheet.
  for(const [x,z,a,w,d] of [[212,524,.42,11.83,4.11],[470,401,.63,8.46,4.16],
    [663,369,.72,5.35,4.21],[782,74,.47,11.82,9.77]]){
    const [u,v]=at(x,z),f=placed(s.level(u,v),u,v,a,0)
    f.box(0,1.15,0,w,3.54,d,stock)
    f.block(0,0,w,d)
    roof(f,w,d,2.92,d*.33,stock,slate)
    for(const k of [-1,1]){
      f.box(k*.64,1.12,d/2,1.23,2.37,.16,'#564335')
      if(w>7)light(f,k*w*.32,1.56,d/2,1.24,.89)
    }
  }
  for(const [x,z,h] of [
    [147,601,13],[204,635,10],[249,585,12],[295,549,11],[345,527,9],[391,482,13],
    [451,453,9],[517,412,11],[570,386,9],[597,349,13],[677,313,10],[748,219,12],
    [792,171,8],[879,208,10],[217,370,11],[234,450,12],[375,380,9],[419,355,8],
    [511,308,12],[584,280,10],[643,241,9],[723,127,14],[168,752,9],[304,694,7],
    [397,637,8],[542,550,8],[690,421,7],[811,342,8],[119,440,8],[191,320,9]
  ])tree(s,...at(x,z),h)
}
