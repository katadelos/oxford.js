import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {facade,facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pitch,sides} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {hoodMould} from '../architecture/hood.js'
import {archPath,section} from '../architecture/profiles.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {chamberLight,gablet} from './jesusRear.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cuspedHead,piercedTracery,traceryWindow} from '../architecture/gothic/tracery.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {carvedFace,inscription} from '../architecture/ornament/sculpture.js'

const stone=material('ashlar','#c8b38d'),dress=material('ashlar','#e4d4ad'),old=material('ashlar','#b39d7a')
const slate='#626665',lead='#505452',oak='#513223',R=Math.PI/2,base=-1.5
const glass=material('glass','#304052')

// 1636 extension to Turl, College History pp.94–95. Google Street View
// -EBI4dK83NVmyqQ1l6a27g (March 2026), looking up from the east.
// Seven untransomed cinquefoils. The outer pairs of long mullions die at
// the arch. The central pair forks around two stacked short lights.
// Mouths measured relative to the sill, cusp depths and colour estimated.
function greatLight(f){
  const width=4.78,height=7.08,sill=2.38,rise=2.7,spring=height-rise
  const holes=[]
  const cut=(mouth,maxBevel=.021)=>holes.push({mouth,maxBevel})
  const short=(x,y,h)=>cut([[x-.278,y+.29],...cuspedHead(x,h-.38,.278,.38,5),
    [x+.278,y+.29],[x+.226,y+.19],[x+.142,y+.088],[x,y],[x-.142,y+.088],[x-.226,y+.19]])
  for(let i=-3;i<=3;i++){
    const x=i*.65
    cut([[x-.274,.074],...cuspedHead(x,3.95,.274,.42,5),[x+.274,.074]])
  }
  short(0,4.448,5.65)
  short(0,5.736,6.952)
  for(const k of sides){
    short(k*1.30,4.448,6.03)
    const pane=points=>cut(points.map(([x,y])=>[k*x,y]),.016)
    pane([[.421,4.35],[.505,4.372],[.65,4.459],[.795,4.372],[.883,4.35],
      [.925,5.29],[.742,5.092],[.565,4.841],[.451,4.59]])
    pane([[.366,4.75],[.46,4.888],[.642,5.151],[.925,5.456],[.925,5.872],
      [.803,5.786],[.531,5.697],[.438,5.576],[.366,5.34]])
    pane([[.374,5.776],[.613,5.864],[.807,5.963],[.931,6.106],
      [.931,6.49],[.698,6.632],[.384,6.783],[.384,6.169]])
    pane([[1.722,4.351],[1.805,4.378],[1.96,4.448],[2.073,4.53],
      [2.176,4.698],[2.218,4.864],[2.136,5.158],[1.989,5.433],[1.681,5.805]])
    for(const x of [.325,.975,1.625])pane([[x,4.16],[x-.062,4.25],[x,4.33],[x+.062,4.25]])
    pane([[.992,5.985],[1.214,6.133],[1.411,6.142],[1.241,6.269],[.992,6.409]])
  }
  f.opening({id:'east-window',x:0,y:sill+height/2,width,height,rise,lights:7,bars:0,
    kind:'tracery',glass,trim:dress},()=>{
    const g=placed(f,0,0,0,sill)
    piercedTracery(g,{width,height,spring,rise,holes},
      {stone:dress,trim:dress,glass,wall:stone,depth:.148,pitch:0})
    const stays=carving(g,{colour:'#292b32',range:205})
    for(let j=-3;j<=3;j++)for(let i=1;i<12;i++)
      stays.block(.65*j,.35*i,-.135,.506,i%3?.012:.032,.019)
  })
  hoodMould(f,{spring:sill+spring,radius:2.602,rise:rise+.216,pointed:true,drop:.11,thickness:.196,colour:old})
  const draw=mouldings(f,900),c=new Color(dress.tint)
  section([[-4.4,1.55],[-2.57,1.55],[-2.57,2.29],[2.57,2.29],[2.57,1.55],[4.4,1.55]],
    [[-.091,-.01],[-.047,.097],[.012,.097],[.012,.157],[.072,.157],[.113,-.013]],(...p)=>draw(c,...p))
  f.box(0,.473,.031,8.8,.214,.278,old)
  for(const k of sides){
    const g=carving(f,{x:k*2.595,y:6.706,z:.116,size:.32,colour:old.tint})
    g.block(0,.13,-.1,.75,.59,.55)
    carvedFace(g,{gaze:-k*.16})
    f.beam(k*4.47,8.57,.045,0,11.87,.045,.222,dress)
  }
}

export function jesusChapel(p){
  const b=face(p,43.65,-14.7,R)
  const spec={width:8.8,base,eaves:8.55,rise:3.21,wall:stone}
  const model=building(b,{...spec,id:'jesus/chapel',period:1913,depth:35.15,
    source:'College History pp.93–95, POX0089584 (1875), POX0089581 (1904), Street View -EBI4dK83NVmyqQ1l6a27g (March 2026).',
    inferred:'Garden spacing, stone sections and porch carving.'})
  gableFace(b,spec)
  greatLight(model.elevation('east',b,{top:11.76}))
  const length=35.15-facingDepth,mid=8.5+length/2
  p.box(mid,3.525,-14.7,length,10.05,8.8-2*facingDepth,stone)
  p.block(26.075,-14.7,35.15,8.8)
  pitch(p,mid-.055,8.55,-14.7,length-.13,8.8,3.21,slate,stone,[])
  p.box(43.51,12.1,-14.7,.17,1.49,.16,dress)
  p.box(43.51,12.37,-14.7,.17,.18,.94,dress)
  chapelSides(model,p,mid,length)
  bellTurret(p)
  hall(p)
}

// Taunt POX0089581, 1904. The inscription follows the archivolt rather
// than the pediment. The rose and thistle, winged heads and palm are
// recorded in College History p.95 n.21. Their relief is interpretive.
function porch(f,x){
  const a=retain(face(f,x,0),'chapel-porch'),radius=1.065,spring=2.198
  f.aperture({x,width:1.96,base:-.225,top:3.17,part:'porch'})
  f.part('porch',{x,y:2.15,z:.34,width:3.61,height:4.71,depth:1.02,kind:'door'})
  const draw=mouldings(a,380),trace=stoneTrace(draw)
  const arch=archPath(0,spring,radius,radius,false,24)
  const cut=[[-radius,-.12],...arch,[radius,-.12]]
  const limestone=new Color(dress.tint)
  trace.plane(new Color(old.tint),.619,[[-1.568,-.12],...cut,[1.568,-.12],[1.568,3.59],[-1.568,3.59]])
  section(cut,[[0,-.14],[0,.625],[.019,.663],[.143,.663],[.173,.709],[.218,.709],[.23,.608]],
    (...q)=>draw(limestone,...q))
  const text='ASCENDAT ORATIO  DESCENDAT GRATIA'
  inscription(a,{text,height:.102,advance:.93,colour:'#745b3d',range:125,
    transform:([u,v,d])=>[(radius+.025+v)*Math.sin(u/1.137),spring+(radius+.025+v)*Math.cos(u/1.137),.664+d]})
  a.box(0,1.403,-.109,1.972,3.55,.085,oak)
  a.box(0,.043,.251,2.24,.188,1.014,old)
  a.block(0,.39,3.14,.78,false)
  for(const k of sides){
    a.box(k*1.316,1.724,.283,.488,3.727,.633,stone)
    a.box(k*1.301,1.16,.698,.387,2.1,.273,dress)
    for(const [y,w,h] of [[.134,.53,.329],[2.104,.504,.086],[2.21,.582,.09]])
      a.box(k*1.312,y,.663,w,h,.414,old)
    for(const y of [.716,1.876]){
      const u=k*.45
      a.box(u,y,-.041,.733,.994,.076,'#6b452b')
      const panel=[[u-.365,y-.501],[u-.365,y+.501],[u+.365,y+.501],[u+.365,y-.501],[u-.365,y-.501]]
      section(panel,[[0,-.055],[.014,.016],[.044,.016],[.063,-.058]],(...q)=>draw(new Color('#452c21'),...q))
    }
    rosette(a,{x:k*1.214,y:3.266,z:.625,size:.34,petals:k===1?8:5,colour:dress.tint})
    const leaf=carving(a,{colour:dress.tint})
    leaf.tube([[k*1.408,2.724,.633],[k*1.346,3,.656],[k*1.214,3.266,.649]],.026)
    const angel=carving(a,{x:k*.172,y:4.367,z:.667,size:.325,angle:.19*k,colour:dress.tint})
    carvedFace(angel,{gaze:-k*.135,smile:.048})
    for(let i=-3;i<=3;i++)angel.oval(.117*i,.352-i*i*.029,.082,.101,.104,.11,7)
    for(let j=0;j<4;j++){
      angel.tube([[k*.22,-.188,.014],[k*(.638+.08*j),-.412+j*.097,.121],
        [k*(1.812+.118*j),-.488+.18*j,.018]],.096,{scale:t=>1-.84*t*t})
    }
  }
  a.box(.774,1.279,.021,.098,.181,.054,'#342f27')
  a.ball(.768,1.304,.083,.061,.061,.061,'#b68b48')
  const top=carving(a,{y:2.552,z:-.062,colour:'#704931'})
  top.slab([[-.927,0],...archPath(0,.012,.927,.385,true,9),[.927,0]],0,.047)
  for(const k of sides)for(let j=0;j<4;j++)
    top.tube([[k*.046,.036,.047],[k*(.173+.133*j),.058,.051],[k*(.206+.133*j),.312-.045*j,.052]],.022)
  // Pediment_Jesus_College,_Oxford (Commons), deep blank frieze
  // with short outer consoles. The little heads turn in to one another.
  a.box(0,3.621,.371,3.441,.217,.918,dress)
  a.box(0,3.877,.312,3.19,.365,.67,stone)
  a.box(0,4.068,.338,3.496,.113,.823,dress)
  for(const k of sides){
    a.box(k*1.467,3.867,.687,.221,.413,.238,dress)
    a.cyl(k*1.468,3.481,.743,.101,.101,.215,old,10,R)
  }
  a.gable(0,4.103,.308,.666,.72,3.384,old,R)
  section([[-1.79,4.077],[0,4.855],[1.79,4.077]],
    [[-.074,.562],[-.074,.762],[-.018,.762],[.024,.871],[.11,.871],[.11,-.067]],(...q)=>draw(limestone,...q))
  const frond=carving(a,{y:4.59,z:.653,colour:dress.tint})
  frond.tube([[-.42,-.102,0],[0,.035,.01],[.42,.075,0]],.022)
  for(let i=-3;i<=3;i++)frond.oval(.086*i,.101+.018*i,.009,.036,.082,.031,6)
}

function battlements(f,left,right,y,n){
  const step=(right-left)/n
  f.box((left+right)/2,y+.167,-.087,right-left,.35,.392,stone)
  f.box((left+right)/2,y,.035,right-left,.147,.447,old)
  for(let i=0;i<n;i++){
    const x=left+(i+.5)*step
    f.box(x,y+.603,-.082,step*.574,.556,.382,stone)
    f.box(x,y+.915,-.06,step*.574+.083,.116,.48,dress)
  }
}

// Preserve the short strips of ashlar left between staggered cuts.
function skin(model,name,plane,width,top){
  const masonry=retain(plane,'ashlar-'+name)
  plane.cut=facade(plane,width,top,base,(...args)=>masonry.box(...args,stone))
  return model.elevation(name,plane,{width,top})
}

function chapelSides(model,p,mid,width){
  const stations=[]
  let emit
  for(const k of sides){
    const court=k===1
    const f=skin(model,court?'first':'garden',face(p,mid,court?-10.3:-19.1,court?0:Math.PI),width,8.55)
    // POX0089584 (1875), count back from the tower. Four three-light
    // windows, westernmost behind the porch. Garden choir inferred.
    const xs=court?[19.582,24.157,28.732,33.307]:[19.582,24.157,28.732,33.307,39.68]
    for(const [i,u] of xs.entries()){
      const x=k*(u-mid)
      const inner={head:2.94,arch:.508,rise:.496,cusps:5,rail:.081}
      const outer={tiers:[inner,{}]}
      traceryWindow(f,{x,id:'chapel-'+i,sill:3.622,width:2.79,height:4.587,rise:1.512,
        design:{mullion:.093,lights:[outer,{tiers:[inner,{lights:[{rise:.266,cusps:3},{rise:.266,cusps:3}],mullion:.074}]},outer]},
        trim:dress,stone:dress,glass,pitch:.263,place:(frame,x,y,recipe)=>{
          emit=recipe
          stations.push({x:u,y,z:court?-10.3:-19.1,yaw:court?0:Math.PI})
        }})
      hoodMould(f,{x,spring:6.697,radius:1.558,rise:1.697,pointed:true,drop:.16,colour:old})
      f.box(x,3.543,.048,3.042,.186,.314,dress)
    }
    if(court){
      porch(f,19.582-mid)
      const blocked=face(f,21.987-mid,.012)
      hoodMould(blocked,{radius:.854,spring:2.074,rise:.677,drop:2.152,thickness:.102,colour:old})
      battlements(f,17.2-mid,36.5-mid,8.55,15)
      f.aperture({x:11.88-mid,width:1.52,base:-.35,top:2.74,part:'lodgings-door'})
      // Commons, Jesus College lodgings and chapel. The shell canopy is
      // centred between the first two lights rather than beneath one.
      const attic=model.elevation('lodgings',face(f,12.85-mid,.182),{base:7.207,top:9.836,width:8.7,skin:true})
      f.box(12.85-mid,9.15,-.161,8.7,1.372,.384,stone)
      f.box(12.85-mid,7.226,.122,8.7,.214,.375,old)
      for(const [j,u] of [10.168,13.503,15.92].entries()){
        const w=j===1?1.106:1.746,n=j===1?2:3
        for(const [i,y] of [1.824,5.136].entries())
          chamberLight(f,'lodgings-'+j+'-'+i,u-mid,y,w,1.938,n)

        chamberLight(attic,'garret-'+j,u-12.85,8.524,w,1.388,n)
      }
      battlements(f,8.5-mid,17.2-mid,9.836,8)
    }else battlements(f,-width/2,width/2,8.55,22)
    f.course({y:.207,z:.045,height:.54,depth:.225,material:old})
    f.box(0,8.455,.018,width,.114,.248,lead)
    for(const u of court?[16.947,26.422,31.062]:[11.2,23.82,36.46]){
      f.cyl(k*(u-mid),4.251,.155,.06,.06,8.51,lead,8)
      f.box(k*(u-mid),8.272,.157,.279,.343,.298,lead)
    }
  }
  repeatRelief(p,stations,emit)
}

// POX0089585 (1875), checked against the surviving west front. The
// canted bay has 2 + 4 + 2 in two tiers. The other four-light frame
// stands alone between the great stack and the screens passage.
function hallLight(f,id,x,width,n,sill,head){
  const h=head-sill,step=(width-.072)/n,transom=sill+h*.515
  f.opening({id,x,y:sill+h/2,width,height:h,lights:n,kind:'square',bars:1,trim:dress,glass},()=>{
    const g=face(f,x,0),draw=mouldings(g,900),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(g,901))
    const iron=carving(g,{colour:'#383737',range:185})
    const holes=[]
    for(let j=0;j<n;j++)for(const [lo,hi] of [[sill+.084,transom-.069],[transom+.069,head-.084]]){
      const u=(j+.5-n/2)*step,r=step*.5-.064
      const mouth=[[u-r,lo],...cuspedHead(u,hi-.357,r,.357,5),[u+r,lo]]
      holes.push(mouth)
      const inner=insetContour(mouth,.027)
      trace.bevel(new Color(dress.tint),mouth,.014,inner,-.048)
      trace.bevel(new Color(stone.tint),inner,-.048,inner,-.141)
      glaze.plane(new Color(glass.tint),-.141,inner)
      for(let i=1;i<6;i++)iron.block(u,lo+i*(hi-lo-.21)/6,-.13,2*r-.061,.018,.012)
      iron.block(u,(hi+lo-.137)/2,-.13,.016,hi-lo-.211,.014)
    }
    const w=width/2
    trace.plane(new Color(dress.tint),.014,[[-w,sill],[-w,head],[w,head],[w,sill]],holes)
    g.box(0,transom,.022,width,.075,.074,dress)
  })
}

function hallBay(model,f){
  const x=-8.73,g=face(f,x,0),plan=[[-2.49,0],[-1.451,1.369],[1.451,1.369],[2.49,0]]
  const bay=facetedBay(model,g,{id:'hall-bay',plan,front:1,base,top:7.61,wall:old})
  g.block(0,.69,4.001,1.39,false)
  bay.leaves.forEach((leaf,i)=>hallLight(leaf,'banquet',0,i===1?2.704:1.495,i===1?4:2,1.775,6.638))
  for(const y of [.43,1.704,6.732,7.364])bay.weather({y,rise:.074,out:.106,thickness:.122,colour:dress})
  for(const leaf of bay.leaves){
    const count=leaf===bay.front?4:2
    for(let j=0;j<count;j++){
      const x=leaf.w*((j+.5)/count-.5)
      leaf.box(x,7.812,0,.314,.433,.286,stone)
      leaf.box(x,8.023,0,.378,.074,.333,dress)
    }
  }
}

function chimney(f,x,w,d,top){
  const g=face(f,x,0)
  g.box(0,3.573,d/2,w,10.146,d,stone)
  g.block(0,d/2,w,d,false)
  for(const y of [.322,4.896,8.159])g.box(0,y,d/2,w+.114,.137,d+.148,old)
  for(let i=0;i<6;i++){
    const a=i/5
    g.box(0,8.833+.405*i,d*.5-.113*i,w-(w-1.376)*a,.433,d+.167*i,stone)
  }
  g.box(0,(top+10.972)/2,-.229,1.399,top-10.941,1.14,stone)
  for(const y of [11.064,top-.266,top])g.box(0,y,-.229,1.547,.161,1.301,old)
  for(const k of sides)g.cyl(k*.348,top+.188,-.229,.159,.193,.377,'#805641',9)
}

// September 2015 Street View in the screens passage. The original oak
// work guides the panel rhythm. Modern glazed closures omitted. Keep a
// square head at each end and the coffered soffit between, clear of flags.
function screens(p,first,second){
  const height=3.125
  for(const [f,x] of [[first,-3.6],[second,5.1]]){
    f.aperture({x,width:3,top:height})
    f.part('screens',{x,y:height/2,z:-4.975,width:3,height,depth:9.95,kind:'passage'})
    for(const k of sides){
      f.box(x+k*1.611,1.372,.04,.239,3.556,.268,dress)
      f.box(x+k*1.611,.165,.06,.334,.496,.328,old)
    }
    hoodMould(f,{x,spring:3.274,radius:1.793,drop:.428,colour:old})
    f.box(x,3.173,.066,3.518,.194,.315,dress)
  }
  const lining='#352a25',rail='#503b2b'
  const lid=retain(face(p,3.525,5.1),'screens')
  lid.box(0,height-.054,0,9.95,.113,3.003,lining)
  for(let j=-2;j<=2;j++)lid.box(0,3.046,j*.526,9.948,.072,.065,rail)
  for(let j=-8;j<=8;j++)lid.box(j*.574,3.036,0,.071,.076,2.922,rail)
  for(const k of sides){
    const g=retain(face(lid,0,k*1.5,k===1?Math.PI:0),'screens')
    g.box(0,1.313,.036,9.95,3.572,.092,lining)
    for(let j=0;j<=5;j++)g.box(0,.124+.531*j,.096,9.935,j===0?.212:.071,.058,rail)
    for(let j=-8;j<=8;j++)g.box(.576*j,1.442,.092,.084,2.76,.055,rail)
    for(const y of [2.82,2.957])g.box(0,y,.094,9.95,.104,.22,rail)
    if(k<0){
      const door=retain(face(g,0,.155),'screens')
      door.box(0,1.134,0,1.941,2.33,.079,oak)
      const draw=mouldings(door),c=new Color(rail)
      const arch=archPath(0,2.297,.975,.451,false)
      stoneTrace(draw).plane(new Color(oak),.039,arch)
      section([[-.975,0],...arch,[.975,0]],[[0,-.055],[.038,.122],[.095,.122],[.146,-.076]],(...q)=>draw(c,...q))
      for(const u of [-.815,0,.815])door.box(u,1.147,.072,.086,2.296,.089,rail)
      for(const y of [.184,1.156,2.169])door.box(0,y,.064,1.794,.141,.068,rail)
      door.ball(.151,1.15,.14,.062,.062,.062,'#af8d4d')
    }
  }
}

// First_Quad,_Jesus_College (Wikimedia Commons), reading from the
// screens outwards. Omit England's projecting oriel, added after the
// December 1913 fire (College History p.94). 1831 hall clock high on
// the stepped battlement, aligned with the first tall light.
function eastHall(f){
  const axis=-.724,stations=[]
  let emit
  for(const [i,x] of [axis,4.754,9.865].entries()){
    const width=2.142
    const h=4.971,sill=2.146
    f.opening({x,id:'hall-'+i,y:sill+h/2,width,height:h,lights:4,bars:2,kind:'square',trim:dress,glass},()=>{
      stations.push({x})
      emit=g=>{
        const draw=mouldings(g,900),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(g,901))
        const iron=carving(g,{colour:lead,range:185})
        const holes=[]
        for(const j of [-1.5,-.5,.5,1.5])for(let t=0;t<3;t++){
          const y=sill+.085+t*1.647,u=.511*j
          const cut=[[u-.198,y],...cuspedHead(u,y+1.227,.198,.281,3),[u+.198,y]]
          holes.push(cut)
          const q=insetContour(cut,.023)
          trace.bevel(new Color(dress.tint),cut,.016,q,-.056)
          trace.bevel(new Color(old.tint),q,-.056,q,-.133)
          glaze.plane(new Color(glass.tint),-.133,q)
          for(let m=1;m<=4;m++)iron.block(u,y+m*.284,-.116,.358,.019,.022)
        }
        trace.plane(new Color(dress.tint),.016,[[-1.071,sill],[-1.071,sill+h],[1.071,sill+h],[1.071,sill]],holes)
      }
    })
    hoodMould(f,{x,spring:7.252,radius:1.234,drop:.414,colour:old})
    f.box(x,2.058,.04,2.395,.178,.328,dress)
    if(i<2)chamberLight(f,'cellar-'+i,x,.421,.901,.632)
  }
  repeatRelief(f,stations,emit)
  for(const [i,x] of [-10.525,-6.947].entries()){
    for(const [j,y] of [2.114,5.391,8.747].entries())
      chamberLight(f,'kitchen-'+i+'-'+j,x,y,i?1.781:1.243,j===2?1.229:1.495,i?3:2)
  }
  chamberLight(f,'gallery',-3.6,5.836,1.021,1.186)
  f.box(-3.6,4.217,.076,1.169,1.214,.262,dress)
  f.box(-3.6,4.217,.217,.963,.995,.048,'#494337')
  rosette(f,{x:-3.6,y:4.217,z:.261,size:.751,petals:8,colour:old.tint})
  for(const y of [1.064,3.632,6.758,8.037])
    f.course({y,height:.135,z:.037,depth:.229,material:old})
  for(const x of [-5.341,.945])f.cyl(x,4.197,.165,.067,.067,8.424,lead,8)
  battlements(f,-11.8,axis-2.124,10.15,7)
  battlements(f,axis+2.124,11.8,10.15,10)
  const g=face(f,axis,0)
  for(let i=0;i<4;i++){
    const width=4.248-i*1.101
    g.box(0,10.364+i*.409,-.189,width,.433,.446,stone)
    g.box(0,10.583+i*.409,-.14,width+.083,.073,.565,dress)
  }
  g.box(0,10.101,.091,1.723,1.599,.251,old)
  g.box(0,10.101,.211,1.558,1.465,.101,'#24272b')
  dial(g,10.101,.257,.674,false)
}

function westHall(model,f){
  hallBay(model,f)
  chimney(f,-3.411,4.165,.726,14.763)
  hallLight(f,'hall',1.606,2.949,4,2.071,6.514)
  hoodMould(f,{x:1.606,spring:6.656,radius:1.661,drop:.353,colour:old})
  f.box(1.606,1.987,.036,3.241,.196,.284,dress)
  for(const [i,x] of [4.992,7.126,10.854,13.073,15.039].entries()){
    for(const [j,y] of [2.065,5.34,8.51].entries())if(i||j)
      chamberLight(f,'service-'+i+'-'+j,x,y)
  }
  for(const [i,x] of [-14.93,-13.016].entries())chamberLight(f,'rooms-'+i,x,8.51)
  chamberLight(f,'under-oriel',-14.078,2.057,2.156,1.524,4)
  for(const y of [.52,3.353,6.177,7.636,9.529]){
    f.course({y,z:.028,height:.13,depth:.218,material:old,from:4.025})
    f.course({y,z:.028,height:.13,depth:.218,material:old,to:-11.351})
  }
  for(const [a,b,n] of [[-15.8,-4.517,5],[-2.412,8.314,5],[9.724,15.8,3]]){
    const step=(b-a)/n
    for(let i=0;i<n;i++)gablet(f,a+(i+.5)*step,10.15,step)
  }
  dial(face(f,.806,0),9.941,.064,.592,true)
  f.box(9.019,11.749,-.438,1.439,5.701,1.364,stone)
  for(const y of [10.436,14.315,14.624])f.box(9.019,y,-.438,1.632,.142,1.491,old)
  for(const k of sides)f.cyl(9.019+k*.317,14.873,-.438,.169,.194,.393,'#875740',9)
}

function hall(p){
  const model=building(face(p,8.5,.775,R),{id:'jesus/hall',period:1913,
    width:39.75,depth:9.95,base,eaves:10.15,wall:stone,
    source:'College History pp.93–95, POX0089585 (1875), First Quad, Jesus College (Commons), 2015 Street View in screens, OS 25-inch.',
    inferred:'Pre-fire service openings, flue sections, dial details, Market Street spacing and threshold levels.'})
  const first=skin(model,'first',face(p,8.5,1.5,R),23.6,10.15)
  const second=skin(model,'second',face(p,-1.45,0,-R),31.6,10.15)
  const street=model.elevation('market',face(p,1.725,20.65),{width:6.35,skin:true})
  const end=20.65-facingDepth
  for(const [lo,hi] of [[-19.1,3.6],[6.6,end]]){
    p.box(3.525,4.325,(lo+hi)/2,9.95-2*facingDepth,11.65,hi-lo,stone)
    p.block(3.525,(lo+hi)/2,9.95,hi-lo)
  }
  for(const [x,a,b] of [[8.42,-19.1,-10.3],[8.42,13.3,end],[-1.37,-19.1,-15.8],[-1.37,15.8,end]])
    p.box(x,4.325,(a+b)/2,.16,11.65,b-a,stone)
  p.box(3.525,6.6375,5.1,9.95-2*facingDepth,7.025,3,stone)
  pitch(face(p,3.525,.775,R),0,9.872,0,39.223,9.263,4.128,slate,stone)
  screens(p,first,second)
  eastHall(first)
  westHall(model,second)
  for(const [i,x] of [-2.072,.046,2.137].entries())for(const [j,y] of [1.633,4.994,8.246].entries())
    chamberLight(street,'service-'+i+'-'+j,x,y,1.24,1.611)
  for(const y of [.468,2.646,6.006,9.267,10.126])
    street.box(0,y,.033,6.35,.152,.235,old)
}

function dial(f,y,z,r,pale){
  const base=pale?'#e1d6be':'#23252b'
  f.cyl(0,y,z,r+.093,r+.093,.149,pale?old:base,32,0,R)
  f.cyl(0,y,z+.072,r,r,.056,base,32,0,R)
  const marks=carving(f,{y,z:z+.096,colour:pale?'#655538':'#ead098',range:380})
  for(let i=0;i<12;i++){
    const g=marks.child(0,0,0,r,i*Math.PI/6)
    g.block(0,.789,0,.055,.203,.022)
    for(const k of sides)g.block(0,.789+k*.094,0,.113,.022,.027)
  }
  for(const [u,v] of [[-.42,.29],[.553,.584]])
    marks.tube([[0,0,.023],[r*u,r*v,.024]],.024)
  marks.oval(0,0,.038,.055,.055,.033)
}

// Jesus College lodgings and chapel (Commons), west end over the ridge.
// RCHME, Oxford p.60 distinguishes east and west openings from the two
// blind faces. Weather vane outline and height are estimates.
function bellTurret(p){
  const g=face(p,14.03,-14.7)
  g.box(0,11.535,0,1.997,1.653,1.997,stone)
  g.box(0,12.274,0,2.16,.161,2.16,old)
  for(let i=0;i<4;i++){
    const a=i*R,f=face(g,.986*Math.sin(a),.986*Math.cos(a),a)
    const draw=mouldings(f,800),trace=stoneTrace(draw),holes=[]
    const w=i%2?.214:.129
    for(let j=0;j<(i%2?3:5);j++){
      const u=i%2?(j-1)*.573:(j-2)*.346
      const cut=[[u-w,12.496],...cuspedHead(u,13.506,w,.271,3),[u+w,12.496]]
      holes.push(cut)
      trace.bevel(new Color(old.tint),cut,0,cut,-.188)
      if(i%2===0)trace.plane(new Color(stone.tint),-.188,cut)
    }
    trace.plane(new Color(stone.tint),0,[[-.986,12.34],[-.986,13.867],[.986,13.867],[.986,12.34]],holes)
    for(const k of sides)f.box(k*.899,13.104,-.061,.179,1.561,.194,dress)
  }
  g.box(0,13.936,0,2.159,.167,2.159,old)
  roofPlanes(g,{wings:[{width:1.97,depth:1.97,y:13.995,rise:.658,hip:.966}],colour:slate})
  const vane=retain(g,'chapel-vane')
  vane.cyl(0,15.121,0,.026,.036,1.261,lead,8)
  vane.ball(0,14.804,0,.108,.112,.108,'#887649')
  vane.beam(-.459,15.376,0,.442,15.376,0,.045,lead)
  vane.box(-.284,15.429,0,.241,.167,.044,lead)
}
