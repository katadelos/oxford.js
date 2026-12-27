import {villaHost,villaDoor,villaLight,villaBay,villaPeak,villaDormer,rain} from './norhamVillas.js'
import {face,stack,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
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
  dress='#dcc6a0',slate='#50535c',tile='#834e3c',iron='#36352e'
const pi=Math.PI
// Centre, bearing, principal span and depth, ridge, wall, roof, then
// intervals along the frontage. G = projecting gable, B = canted bay,
// D = door, S = sash, T = tall canted bay, A = attic dormer.
// May 2017 (276.28,-909.58) and (338.24,-932.08) show the buff
// cants, steep dormers and raised entrances. March 2026 at (408.21,
// -977.97), no.20 has three contiguous gables, cants under the flanks,
// axial stone porch and a visible basement. Omit later glazed work.
// X denotes a tall bay within a full gable.
const gardens=[
 [166,705,.354,23.1,10.2,13.1,stock,slate,'XDAGDX'],
 [285,659,.399,22.4,10.6,12.8,stock,slate,'DBSGASD'],
 [365,624,.482,18.8,11.3,13.8,stock,tile,'TADG'],
 [435,583,.465,20.4,12.2,13.8,red,slate,'GASDBS'],
 [503,540,.566,19.7,12.1,15.4,stock,slate,'SGBDAS'],
 [579,484,.635,19.8,10.3,15,red,tile,'XDX'],
 [643,430,.647,21.7,11.1,15,ochre,slate,'GSDDSG'],
 [708,372,.655,17.1,11.3,13,red,tile,'BDAG'],
 [775,311,.68,14.3,11.7,14.2,stock,slate,'GSDB'],
 [824,268,.64,16.2,10.9,13.9,brown,slate,'BDSG']
]
// June 2022 Crick Road from (339.92,-1076.64). Paired arched
// entrances inward of the two low square bays below the attic gables (Y).
const crick=[
 [300,340,pi+.48,15.8,10,10.7,stock,slate,'SGDB'],
 [355,314,pi+.46,15.3,10.7,10.5,ochre,slate,'BDSG'],
 [426,281,pi+.48,20.7,10.9,10.76,red,tile,'YDDY'],
 [495,249,pi+.43,13.8,10.7,9.6,brown,slate,'SDBG'],
 [565,212,pi+.48,15.3,11,9.8,ochre,tile,'GBSD'],
 [640,170,pi+.455,21.1,11.6,9,red,slate,'DSGGSD'],
 [799,120,pi/2+.395,12.4,10.1,14.1,stock,slate,'BSDG'],
 [161,397,-1.19,20.5,11.5,14.4,red,tile,'GDSASDG'],
 [172,484,-1.18,17.6,11.7,14.8,stock,slate,'GADTB']
]
// Gate and porch share an axis. The brick boundary follows the street,
// independently of the house's bearing on the plot.
function frontage(s,p,start,end,pairs){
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
        if(pairs){
          for(const y of [.79,1.16])fence.box(mid,y,0,width,.065,.068,iron)
          for(let i=.12;i<width;i+=.182)fence.box(last+i,.99,0,.041,.778,.041,iron)
        }else if(width>1.73)fence.box(mid,.701,-.634,width-.512,1.316,.794,'#525d36')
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
  const h=ridge>12?ridge-4.14:Math.max(6.87,ridge-2.77)
  const r=ridge-h
  const {front:f,rear,ends}=villaHost(face(p,0,d/2),{id:'norham-manor/'+x+'-'+z,w,d,h,r,col:c,cover,
    source:'OS 25-inch 1898 revision, SP 513 075. Saint, street catalogue. North Oxford appraisal.'})
  const boundary=frontage(s,p,start,end,a>pi)
  const step=w/bays.length
  const no20=x===579,paired=x===426
  for(const facade of [f,rear]){
    for(const y of [.51,3.879,h-.324])facade.course({y,height:.15,z:.032,depth:.169,
      material:material('brick',c===red?'#874334':red)})
    if(no20&&facade===f){
      rain(f,h,-step/2)
      f.cyl(step/2,h*.5,.148,.053,.061,h+.196,iron,8)
      for(const k of [-1,1])f.beam(k*step/2,h-.321,.148,k*step/2,h-.101,.272,.121,iron)
    }else rain(facade,h)
  }
  for(let j=0;j<bays.length;j++){
    const b=bays[j],u=(j+.5)*step-w/2
    const bay='XTYB'.includes(b),tall=b==='X'||b==='T'
    const gable='GXY'.includes(b)||no20
    const y=no20?2.774:2.212,upper=no20?6.287:5.486
    if(b==='D'){
      villaDoor(f,'entry-'+j,u,{fan:paired?'round':'square',hood:paired?false:bays.includes('DD')?'flat':'gable',
        sill:no20?1.083:paired?.374:.549,paint:paired?'#293d30':'#453532'})
      boundary.drive(u,d/2)
    }else if(bay){
      const width=Math.min(step-.486,tall?4.63:4.002)
      villaBay(f,'bay-'+j,u,{w:width,front:b==='Y'?width:width*.611,lights:b==='Y'?3:2,
        plinth:c,cellar:no20,wall:no20?'#ac6952':dress,y,upper,tall,roof:!no20&&tall})
    }else villaLight(f,'lower-'+j,u,y,b==='G'?2.07:1.146,2.06,b==='G'?2:1)
    if(!tall){
      const n=no20?3:gable?2:1
      villaLight(f,'chamber-'+j,u,upper,n===1?1.132:n*.944,1.77,n)
    }
    if(gable)villaPeak(f,'peak-'+j,u,step-.078,h,r-.16,d/2,c,cover,
      no20?0:step>4.38?2:1,c===red?'#7b4438':dress)
    if(h>9.488){
      const n=no20?3:gable||tall?2:1
      villaLight(f,'upper-'+j,u,h-1.453,n===3?2.831:n>1?1.934:1.074,1.453,n)
    }
    if(b==='A')villaDormer(f,'dormer-'+j,u,h,2*r/d,cover)
    if(b==='D')rear.door({id:'yard-'+j,x:-u,sill:gradedSill(rear,-u,.962),width:.962,height:2.122,kind:'boarded'})
    else villaLight(rear,'garden-'+j,-u,2.11,1.167,1.791,1,false)
    villaLight(rear,'back-'+j,-u,5.364,1.142,1.717,1,false)
    if(h>9.488)villaLight(rear,'loft-'+j,-u,h-1.47,1.051,1.464,1,false)
  }
  boundary.build()
  for(const k of [-1,1]){
    const end=ends[k]
    for(const y of [2.24,5.48])for(const x of [-d*.21,d*.21])villaLight(end,'return'+y+'-'+x,x,y,1.04,1.71,1,false)
    villaLight(end,'attic',0,h+.872,.94,1.39)
    stack(p,k*(w/2-1.35),ridge-.174,k*d*.091,3,c)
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
    const {front}=villaHost(face(f,0,d/2),{id:'norham-manor/garden-'+x,w,d,h:2.92,r:d*.33,col:stock,cover:slate,
      source:'OS 25-inch 1898 revision, SP 513 075.',inferred:'Uses and access uncertain. Double boarded leaves facing the gardens.'})
    front.door({id:'yard',sill:gradedSill(front,0,2.414),width:2.414,height:2.267,paint:'#564335',kind:'boarded',paired:true})
    if(w>7)for(const k of [-1,1])villaLight(front,'side'+k,k*w*.32,1.56,.89,1.24,1,false)
    rain(front,2.92)
  }
  for(const [x,z,h] of [
    [147,601,13],[204,635,10],[249,585,12],[295,549,11],[345,527,9],[391,482,13],
    [451,453,9],[517,412,11],[570,386,9],[597,349,13],[677,313,10],[748,219,12],
    [792,171,8],[879,208,10],[217,370,11],[234,450,12],[375,380,9],[419,355,8],
    [511,308,12],[584,280,10],[643,241,9],[723,127,14],[168,752,9],[304,694,7],
    [397,637,8],[542,550,8],[690,421,7],[811,342,8],[119,440,8],[191,320,9]
  ])tree(s,...at(x,z),h)
}
