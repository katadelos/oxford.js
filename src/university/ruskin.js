// Delegacy for Non-Collegiate Students, before the Ruskin move in 1975.
// Oxford History 74–76, Jackson's Oxford Journal (15 Oct 1887), Kelly 1891.
// High Street 2018 and Street View Jul 2026 (892.08,257.15) for the
// arcade, blocked western panels and cross heads. Merton Street Mar 2026
// (913.98,273.45 and 911.58,283.29) for the chimney, shell niches and oriel.
import {Color} from 'three'
import {placed} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {run,face,pi,sides,stone,trim,slate} from '../architecture/range.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {sill,pediment} from '../architecture/classical/portico.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dome,finial} from '../architecture/roofs/crowns.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {shield,inscription} from '../architecture/ornament/sculpture.js'

const wall=material('ashlar','#c9b591'),dress=new Color('#ddc59f'),bed=new Color('#af916e')
const shade=new Color('#94785b'),glass=new Color('#879996'),iron=new Color('#383838')
const depth=10.87,eaves=10.949,rise=4.014
const site={id:'high-street/74-76',period:1905,from:[906.74,270.61],to:[886.74,266.99],
  depth,eaves,bays:3,storeys:[2.44,6.212,9.506],wall,roof:{kind:'pitched',rise,cover:material('slate',slate)},
  source:'HE 1369365. Oxford History 74–76 and Ruskin inscription, Oxford Journal 15 Oct 1887, Kelly 1891. Street View Mar/Jul 2026.',
  inferred:'Opening and profile dimensions, abbreviated armorial carving, glazing, secondary elevations and cupola profile.'}
const rect=(x,b,t,w)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const light=(x,b,t,w,h)=>openingContour({x,width:w,sill:b,head:t,rise:h,steps:5})

// The two couples have independent centre piers. Each tall library light
// is surmounted by two short blind arches. The tutors' rooms have a transom.
function windowPlate(f,{width:w,height:h,lights:n,level,blocked=false}){
  const trace=stoneTrace(mouldings(f,900)),glaze=stoneTrace(glassFaces(f,900))
  const b=-h/2,t=h/2,outline=rect(0,b,t,w),holes=[],blind=[]
  const bottom=level==='ground',library=level==='first'
  const pitch=(w-.094)/n,bar=library?t-.61:bottom?b+h*.53:b+h*.51
  const centres=Array.from({length:n},(_,i)=>(i+.5-n/2)*pitch+(n===4?(i<2?-.037:.037):0))
  for(const x of centres){
    const d=pitch-(n===4?.129:.094)
    if(library){
      holes.push(light(x,b+.064,bar,d,d*.49))
      for(const k of sides)blind.push(light(x+k*pitch*.232,bar+.046,t-.047,pitch*.4,.148))
    }else{
      holes.push(light(x,bar+.052,t-.074,d,Math.min(.302,d*.5)))
      const lower=rect(x,b+.072,bar-.052,d)
      if(blocked)blind.push(lower)
      else holes.push(lower)
    }
  }
  const all=[...holes,...blind],z=bottom?.026:.103
  trace.plane(dress,z,outline,all)
  trace.bevel(bed,outline,z,outline,-.137)
  const lead=mouldings(f,120)
  for(const path of all){
    const blank=blind.includes(path),inner=insetContour(path,blank?.018:.032)
    const back=blank?z-.082:-.103
    trace.bevel(bed,path,z,inner,z-.043)
    trace.bevel(shade,inner,z-.043,inner,back)
    if(blank)trace.plane(bed,back,inner)
    else{
      glaze.plane(glass,back,inner)
      const [[a,y],[,spring]]=inner,u=inner.at(-1)[0]
      if(bottom&&path.length>4){
        const r=(u-a)*.33,v=(spring+y)/2
        for(const k of [.66,1]){
          const circle=samples(16,t=>[(a+u)/2+k*r*Math.sin(2*pi*t),v+k*r*Math.cos(2*pi*t),back+.023],true)
          sweep(f,bed,circle,[[-.009,0],[.009,0]],{loop:true,up:[0,0,1],range:95})
        }
      }
      for(let v=y+.286;v<spring-.04;v+=.286)
        lead(iron,[a,v,back+.013],[a,v+.014,back+.013],[u,v+.014,back+.013],[u,v,back+.013])
      for(let j=1;j<4;j++){
        const m=a+(u-a)*j/4
        lead(iron,[m,y,back+.016],[m,spring,back+.016],[m+.016,spring,back+.016],[m+.016,y,back+.016])
      }
    }
  }
  if(blocked)for(const x of centres){
    const g=carving(f,{x,y:(b+bar)/2,z:z-.081,size:.54})
    for(const k of sides)blade(g.child(0,0,0,.94,k<0?pi:0),{lobes:2,curl:.09,veins:false})
  }
}

function lights(f,id,x,level,n=4,blocked=false){
  const [bottom,top,width]={ground:[1.341,3.795,n===1?.594:2.291],
    first:[5.426,7.97,3.164],upper:[8.12,10.836,3.033]}[level]
  const y=(top+bottom)/2,height=top-bottom
  f.opening({id,x,y,width,height,lights:n,kind:'tracery',rise:.31,level,blocked},item=>{
    // Local origin in the plane of the opening, retaining the survey datum.
    windowPlate(placed(f,x,0,0,y),item)
  })
  if(level!=='first')sill(f,{x,y:bottom,width:width+.119,projection:.149,height:.104})
  if(n===4){
    for(const u of [-width/2,0,width/2]){
      const c=face(f,x+u,.09)
      const d=u===0?.071:.056
      revolve(c,dress,[[bottom,d*1.6],[bottom+.074,d*1.6],[bottom+.147,d],[top-.142,d],
        [top-.078,d*1.38],[top-.062,d*1.61],[top,d*1.61]],{steps:8,faceted:true,caps:true})
    }
  }
  if(level==='upper')pediment(f,{x,y:10.984,z:.213,width:3.47,rise:.923,depth:.252,colour:trim})
}

function blindArcade(f,w,shielded=true){
  const trace=stoneTrace(mouldings(f,560)),holes=[]
  const step=w/4
  for(let i=0;i<4;i++){
    const x=(i-1.5)*step
    holes.push(light(x,4.763,5.504,step-.061,.176),light(x,6.999,7.915,step-.061,.176))
    if(!shielded||i===0||i===3)holes.push(light(x,5.558,6.949,step-.061,.175))
  }
  if(shielded){
    const r=step-.034
    holes.push([[-r,5.558],[-r,6.581],[-r*.86,6.739],[-r*.39,6.808],[0,6.952],
      [r*.39,6.808],[r*.86,6.739],[r,6.581],[r,5.558]])
    // Keep the shield surface uncharged until each device can be read.
    shield(f,{y:6.19,z:.042,size:.584,colour:'#d6bb93'})
    const g=carving(f,{y:6.184,z:.036,range:150})
    for(const k of sides){
      const vine=samples(14,t=>{
        const a=pi*t
        return [k*.382*Math.sin(a),.472*Math.cos(a),.041+.018*Math.cos(a*12)]
      })
      g.tube(vine,.043,{steps:5})
      for(let i=2;i<14;i+=2){
        const [x,y,z]=vine[i]
        blade(g.child(x,y,z,.166,k*(pi*i/14-.68)),{lobes:1,veins:false})
      }
    }
  }
  const outer=rect(0,4.71,7.984,w)
  trace.plane(dress,.134,outer,holes)
  trace.bevel(bed,outer,.134,outer,-.01)
  for(const hole of holes){
    const inner=insetContour(hole,.02)
    trace.bevel(bed,hole,.134,inner,.099)
    trace.bevel(shade,inner,.099,inner,.026)
    trace.plane(bed,.026,inner)
  }
}

// A single surveyed opening or piece of masonry in its real wall plane.
export function ruskinDetail(part){
  const s=run(...site.from,...site.to)
  if(part==='oriel'){
    const model=building(s,{...site,width:s.w})
    const east=model.elevation('king-street',face(s,-s.w/2,-depth/2,-pi/2),{width:depth,base:-1.42,skin:true})
    corner(east)
    return
  }
  const bay=s.w/3,span=(bay-3.164)/2
  const model=building(s,{...site,width:part==='armorial'?span:4.28})
  const f=model.elevation('front',s,{base:-1.42,skin:true})
  if(part==='armorial'){
    f.part(part,{kind:'screen',x:0,y:6.347,width:span,height:3.274})
    blindArcade(f,span)
  }else{
    const level=part.split('-').at(-1)
    lights(f,part,0,level,level==='ground'?3:4,part==='bay-3-upper')
  }
}

// Octagonal corbelling with a continuous roll below the first string.
// Local +z looks down King Street. The rear facets return into the wall.
function oriel(f){
  const a=pi/8,r=1.363,w=2*r*Math.tan(a),R=r/Math.cos(a)
  const turned=(rows,c=dress)=>revolve(f,c,rows.map(([y,d])=>[y,d/Math.cos(a)]),
    {steps:8,start:-a,faceted:true,caps:true,range:900})
  turned([[2.82,.231],[2.93,.35],[3.01,.38],[3.05,.514],[3.12,.574],
    ...samples(9,t=>[3.15+.61*(1-Math.cos(t*pi/2)),.596+.681*Math.sin(t*pi/2)]),
    [3.81,1.317],[3.9,1.317],[3.926,1.383],[4.027,1.396],[4.082,1.438],
    [4.151,1.438],[4.225,r],[4.656,r],[4.696,1.451],[4.79,1.462],[4.846,r]],bed)
  for(let i=-3;i<=2;i++){
    const angle=i*pi/4,g=face(f,r*Math.sin(angle),r*Math.cos(angle),angle)
    const shell=patch(g,380)
    for(let j=0;j<11;j++){
      const scallop=samples(4,t=>{
        const u=(j+t)*pi/11
        return [Math.cos(u),Math.sin(u),.024+.102*Math.sin(pi*t)]
      })
      shell(dress,[.05,.42,1].map(k=>scallop.map(([x,y,z])=>[x*w*.446*k,4.936+.714*y*k,k*z])))
    }
    const plate=stoneTrace(mouldings(g,900))
    const arc=light(0,4.922,5.68,w*.906,.723)
    plate.plane(bed,0,rect(0,4.839,5.738,w),[arc])
    plate.bevel(shade,arc,0,arc,-.055)
    plate.plane(shade,-.055,arc)
    const panes=[light(0,5.825,7.94,w-.162,.468),
      ...sides.map(k=>light(k*w*.216,8.109,9.473,w*.369,.222))]
    const frame=rect(0,5.738,9.596,w)
    plate.plane(dress,0,frame,panes)
    const glaze=stoneTrace(glassFaces(g,900))
    for(const p of panes){
      const q=insetContour(p,.036)
      plate.bevel(bed,p,0,q,-.065)
      plate.bevel(shade,q,-.065,q,-.134)
      glaze.plane(glass,-.134,q)
      const [[x,y],[,top]]=q,u=q.at(-1)[0],lead=mouldings(g,120)
      for(let v=y+.293;v<top;v+=.293)
        lead(iron,[x,v,-.119],[x,v+.016,-.119],[u,v+.016,-.119],[u,v,-.119])
      const panesAcross=Math.round((u-x)/.175)
      for(let j=1;j<panesAcross;j++){
        const m=x+(u-x)*j/panesAcross
        lead(iron,[m,y,-.116],[m,top,-.116],[m+.015,top,-.116],[m+.015,y,-.116])
      }
    }
    if(i<2){
      const p=face(f,R*Math.sin(angle+a),R*Math.cos(angle+a),angle+a)
      p.box(0,7.168,0,.139,4.65,.127,trim)
      for(const y of [5.755,8.02,9.527])p.box(0,y,.018,.188,.087,.173,stone)
    }
  }
  turned([[9.57,r],[9.627,r+.093],[9.72,r+.119],[9.812,r],[10.077,r],[10.158,r+.11],
    [10.242,r+.11],[10.315,r-.077],[10.656,r-.18],[10.741,r-.138],[10.824,r-.13]])
  dome(face(f,0,0,a),{y:10.824,radius:1.33,style:'segment',rise:.69,sides:8,faceted:true,oculus:.079,colour:new Color(slate)})
  finial(f,{y:11.49,radius:.137,height:.71})
}

function band(f,a,b,y,z=0){
  const p=profile(-.045,0,.004).projection(.196).fillet(.045).ovolo(.05,.046)
    .fillet(.032).projection(.039).weather(.231,.069)
  course(f,dress,[[a,y,z],[b,y,z]],p.points,{range:900})
}

// Oxford History, Ruskin School inscription. Separate scrolls, each
// retaining the photographed line breaks. Small punctuation is simplified.
const words=[['THOMAS','GRAHAM','JACKSON','A·M'],['ARCHITECTUS','COLL·WADH','NUP·SOC'],
  ['A·D','1887'],['HAS','AEDES','A'],['FUNDA','MENTIS','EREXIT']]
function frieze(f){
  const w=f.w/5
  f.box(0,4.376,.046,f.w,.614,.124,stone)
  const spacing=f.w/30,positions=[]
  for(let i=0;i<30;i++)if(i%6!==2&&i%6!==3)positions.push({x:(i-14.5)*spacing,y:4.394,z:.109})
  repeatRelief(f,positions,g=>{
    const sprig=carving(g,{size:.51,range:105})
    for(const k of sides){
      const path=samples(12,t=>{
        const a=t*2.5*pi,d=.38-.31*t
        return [k*(.286+d*Math.cos(a)),d*Math.sin(a),.067]
      })
      sprig.tube(path,.049,{steps:4,caps:true})
      blade(sprig.child(0,-.41,.021,.72,k*.53),{lobes:2,veins:false,curl:.123})
    }
  })
  words.forEach((lines,i)=>{
    const x=(i-2)*w,g=carving(f,{x,y:4.376,z:.109})
    const half=[[0,-.298],[.349,-.22],[.51,-.137],[.56,.022],[.526,.193],[.38,.127],[.21,.147],[.192,.262]]
    g.slab([...half,...half.slice(1).reverse().map(([u,v])=>[-u,v])],0,.077,.016)
    g.block(0,.252,0,.449,.043,.119,.009)
    const h=.386/lines.length
    lines.forEach((line,j)=>inscription(f,{text:line,x,y:4.564-(j+1)*h,z:.189,
      height:Math.min(h*.87,.089*8/line.length),colour:'#71583d',glyphs:{'·':[[[3,3],[3,4]]]}}))
  })
}

function cross(f,y){
  const g=face(f,0,.039)
  for(const k of sides){
    g.box(k*.546,y+.133,0,.106,.841,.145,stone)
    g.box(k*.318,y+.401,0,.653,.093,.153,trim)
    finial(face(g,k*.546,0),{y:y+.46,radius:.078,height:.374})
    for(const s of sides){
      const curl=samples(12,t=>{
        const a=pi*t*1.4
        return [k*(.322-.201*Math.cos(a)*(1-.64*t)),y+.744+s*.169*Math.sin(a)*(1-.49*t),0]
      })
      sweep(g,dress,curl,[[-.05,-.041],[.05,-.041],[.05,.041],[-.05,.041]],{up:[0,0,1],closed:true,caps:true})
    }
  }
  g.box(0,y+.379,0,.168,1.326,.201,stone)
  finial(g,{y:y+.922,radius:.118,height:.608})
}

function gable(f,x,w,h){
  const g=face(f,x,0)
  g.gable(0,eaves-.018,-.138,.276,h+.018,w,wall,pi/2)
  course(g,dress,[[-w/2,eaves,0],[0,eaves+h,0],[w/2,eaves,0]],
    profile(-.296,0).projection(.394).fillet(.112).weather(.388,.048).points,{range:900})
  g.box(0,12.538,.009,.118,.503,.024,'#44392e')
  cross(g,eaves+h)
}

function drain(f,x,top=9.423){
  downpipe(f,{path:[[x,top,.246],[x,4.964,.246],[x,4.819,.346],[x,4.017,.346],
    [x,3.855,.123],[x,1.161,.123],[x,.964,.295],[x,.163,.295],[x,.072,.374]],colour:iron})
}

function basement(f,x){
  f.cut(x,.372,.698,.389)
  f.box(x,.372,-.112,.698,.389,.036,'#332f2a')
  for(let i=-2;i<=2;i++)f.box(x+i*.125,.372,-.023,.028,.391,.031,{ornament:'#292822'})
  sill(f,{x,width:.79,y:.198,height:.066,projection:.081})
}

function doorway(f){
  f.door({id:'main-door',width:1.83,height:3.073,sill:.399,kind:'panelled',paired:true,paint:'#4a3429'})
  const trace=stoneTrace(mouldings(f,640))
  const head=light(0,.396,3.426,1.832,.511)
  const opening=[[-1.108,.396],[-1.108,3.676],[1.108,3.676],[1.108,.396],...head.slice().reverse()]
  trace.plane(dress,.183,opening)
  trace.bevel(bed,opening,.183,opening,.007)
  sweep(f,dress,head.map(([x,y])=>[x,y,.183]),[[0,-.032],[0,.036],[.035,.074],[.087,.042],[.109,-.012]],
    {up:[0,0,1],closed:true,caps:true})
  for(const k of sides){
    const g=face(f,k*1.112,.163)
    g.box(0,2.116,0,.207,3.489,.275,stone)
    for(const y of [.42,2.851,3.682])band(g,-.177,.177,y)
    shield(g,{y:3.885,z:.13,size:.243})
  }
  band(f,-1.297,1.297,3.626,.133)
  for(let i=0;i<3;i++)f.box(0,.076+i*.117,.78-i*.236,2.43,.164,.53,stone)
}

function high(f){
  const r=f.w/2,w=f.w/3
  band(f,-r,r,4.012)
  band(f,-r,r,4.534)
  band(f,-r,r,7.963)
  for(const k of sides){
    band(f,k<0?-r:1.217,k<0?-1.217:r,.797)
    for(const [i,u] of [1.58,2.96].entries())lights(f,(k<0?'east':'west')+'-slit-'+(i+1),k*u,'ground',1)
    drain(f,k*w/2)
    for(const x of [2.294,6.781,9.06])basement(f,k*x)
    const p=face(f,k*(r-.19),.049)
    revolve(p,dress,[[.015,.343],[.75,.343],[.86,.389],[1.04,.329],[4.003,.329],[4.15,.427],
      [4.695,.427],[4.785,.48],[4.83,.424],[7.951,.424],[8.073,.457],[8.138,.41],
      [8.74,.409],[8.872,.358],[8.986,.394],[9.344,.228]],{steps:8,faceted:true,caps:true})
    finial(p,{y:9.313,height:.572,radius:.095})
    for(let j=-2;j<2;j++){
      const a=pi*j/4+pi/8
      const q=face(p,.395*Math.sin(a),.395*Math.cos(a),a)
      const trace=stoneTrace(mouldings(q,390))
      const cuts=[[4.857,5.502],[5.551,6.954],[7.009,7.902]].map(([b,t])=>light(0,b,t,.243,.147))
      const surround=rect(0,4.814,7.942,.395)
      trace.plane(dress,.082,surround,cuts)
      trace.bevel(bed,surround,.082,rect(0,4.814,7.942,.319),-.01)
      for(const cut of cuts){
        trace.bevel(bed,cut,.082,cut,.011)
        trace.plane(bed,.011,cut)
      }
    }
  }
  frieze(f)
  for(const i of [-1,0,1]){
    const x=i*w,id='bay-'+(i+2)
    if(i)lights(f,id+'-ground',x,'ground',3)
    else doorway(f)
    lights(f,id+'-first',x,'first')
    lights(f,id+'-upper',x,'upper',4,i===1)
    gable(f,x,w,rise)
    // Eight narrow recesses across the base of the paired windows.
    const recess=stoneTrace(mouldings(f,490))
    const holes=Array.from({length:8},(_,j)=>light(x+(j-3.5)*.396,4.762,5.365,.337,.163))
    recess.plane(dress,.134,rect(x,4.71,5.426,3.164),holes)
    for(const p of holes){
      const q=insetContour(p,.027)
      recess.bevel(bed,p,.134,q,.025)
      recess.plane(bed,.025,q)
    }
    const a=(w-3.164)/2
    for(const k of sides){
      const u=x+k*(w-a)/2
      blindArcade(face(f,u,0),a)
      f.part(!i&&k===1?'armorial':id+'-shield-'+k,{kind:'screen',x:u,y:6.347,width:a,height:3.274})
    }
    f.part(id+'-gable',{x,y:13.359,width:w,height:5.67,kind:'gable'})
  }
}

function stack(f,x,z,y){
  const g=face(f,x,z)
  g.box(0,y-2.572,0,1.013,5.144,.766,wall)
  for(const k of [-1,0,1])g.box(k*.353,y-2.45,0,.29,4.89,.859,stone)
  for(const h of [y-.39,y-.177])course(g,dress,[[-.549,h,-.445],[-.549,h,.445],[.549,h,.445],[.549,h,-.445]],
    profile(0,0).projection(.056).ovolo(.026,.057).fillet(.082).weather(.082,.03).points,{loop:true})
}

function corner(f){
  const u=-depth/2+.835
  oriel(face(f,u,0))
  f.part('oriel',{kind:'oriel',x:u,y:7.635,z:.659,width:3.38,height:10.2})
}

function merton(f){
  const x=1.94
  for(const y of [.797,4.012,4.534])band(f,-depth/2,depth/2,y)
  for(const u of [-4.324,-2.842,-.577,1.101,1.94,2.779,4.342])basement(f,u)
  lights(f,'ground',x,'ground',3)
  for(const k of sides)lights(f,'slit-'+k,-1.61+k*1.489,'ground',1)
  lights(f,'first',x,'first')
  lights(f,'upper',x,'upper')
  f.box(x,5.055,.021,3.164,.702,.122,stone)
  band(f,x-1.664,x+1.664,7.962)
  drain(f,.296,10.361)
  drain(f,4.992,8.02)
  f.box(-1.61,6.386,.176,1.34,14.286,.414,wall)
  for(const y of [4.012,4.534])band(f,-2.317,-.903,y,.346)
  stack(f,-1.61,.027,16.124)
  corner(f)
  gable(f,0,depth,rise)
}

export function delegacy(){
  const s=run(...site.from,...site.to),w=s.w
  const model=building(s,{...site,width:w,base:-1.42})
  // Cut all four leaves. Keep the original footprint and street bearing.
  s.block(0,-depth/2,w,depth)
  s.box(0,(eaves-1.42)/2,-depth/2,w-.32,eaves+1.42,depth-.32,wall)
  const front=model.elevation('front',s,{skin:true})
  const back=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const east=model.elevation('king-street',face(s,-w/2,-depth/2,-pi/2),{skin:true,width:depth})
  const west=model.elevation('west',face(s,w/2,-depth/2,pi/2),{skin:true,width:depth})
  high(front)
  merton(east)
  west.gable(0,eaves-.01,-.136,.272,rise+.01,depth,wall,pi/2)
  for(const y of [2.4,6.19,9.46])stoneLight(west,'yard-'+y,1.71,y,1.896,2.264,2)
  for(let j=-2;j<=2;j++)for(const [i,y] of [2.4,6.1,9.42].entries())
    stoneLight(back,'floor-'+i+'-bay-'+(j+3),j*3.66,y,1.94,2.16,2)
  const wings=[{width:w,depth,z:-depth/2,y:eaves,rise}]
  for(const i of [-1,0,1])wings.push({x:i*w/3,z:-depth/4,y:eaves,rise,width:depth/2,depth:w/3,yaw:pi/2})
  roofPlanes(s,{wings,colour:'#615e5b'})
  for(const k of sides)stack(s,k*w/6,-depth/2,16.287)
}
