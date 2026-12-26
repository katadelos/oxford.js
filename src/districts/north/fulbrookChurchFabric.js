import * as T from 'three'
import {placed,retain} from '../../core/placement.js'
import {face,sides,pi,iron,oak} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {wallInfill} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {carving} from '../../architecture/ornament/relief.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {diamondQuarries,leadedLight} from '../../architecture/craft/leaded.js'

export const rubble=material('rubble','#b7aa91'),dress='#cab998',lip='#d6c7ae',shade='#9f9077'
export const slates=material('slate','#746a59'),plaster=material('render','#ded7c5')

// Both edges of a through-cut belong to the same leaf. The west aisle
// and chancel have different rakes, the porch cuts go above the eaves.
function contour(spec){
  if(spec.rise)return openingContour({steps:10,...spec})
  const {x=0,width,sill,head}=spec,r=width/2
  return [[x-r,sill],[x-r,head],[x+r,head],[x+r,sill]]
}

export function wall(model,id,f,w,h,{depth=.52,rake=[],base=-1.65,paint=rubble,lined=true}={}){
  const outline=[[-w/2,base],[-w/2,h],...rake,[w/2,h],[w/2,base]]
  const holes=[],passes=[]
  const host=model.elevation(id,f,{width:w,top:Math.max(h,...rake.map(p=>p[1])),base,wall:paint})
  const loop=p=>p.map(([x,y])=>new T.Vector2(x,y))
  f.beforeBatch(()=>{
    for(const cut of passes.sort((a,b)=>b[0][0]-a[0][0]))outline.push(...cut.reverse())
    const shape=new T.Shape(loop(outline))
    shape.holes=holes.map(p=>new T.Path(loop(p).reverse()))
    const {vertices,pose}=wallInfill(f,paint)
    const geom=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    // Replace the back triangles with the plaster finish in the same
    // plane. Leave the stone uncovered on the reveals and arch soffit.
    if(lined){
      const coords=geom.attributes.position
      const inner=wallInfill(f,plaster),v=new T.Vector3()
      for(let i=0;i<coords.count;i+=3){
        const inside=!coords.getZ(i)&&!coords.getZ(i+1)&&!coords.getZ(i+2)
        const target=inside?inner.vertices:vertices
        for(let j=0;j<3;j++){
          v.fromBufferAttribute(coords,i+j)
          v.z-=depth
          v.applyMatrix4(inside?inner.pose:pose)
          target.push(v.x,v.y,v.z)
        }
      }
    }else{
      geom.translate(0,0,-depth).applyMatrix4(pose)
      vertices.push(...geom.attributes.position.array)
    }
  })
  function cut(spec){
    const through=spec.sill<=base
    const aperture=contour({...spec,sill:Math.max(base,spec.sill)})
    if(through)passes.push(aperture)
    else holes.push(aperture)
  }
  function solid(a,b){host.obstacle((a+b)/2,-depth/2,b-a,depth)}
  return Object.assign(host,{depth,cutThrough:cut,solid})
}

function sweep(f,path,profile,colour=dress){
  const draw=mouldings(f,490),c=new T.Color(colour)
  section(path,profile,(...q)=>draw(c,...q))
}

// The two-light plate on the south has a small eye between the heads.
// The belfry and transept have a pierced quatrefoil instead. POX0132482,
// POX0069851 and POX0203241. The fine cusp profiles are interpreted.
function mouths(w,h,rise,n,form){
  const margin=n===1?.066:.085,bar=.113
  const span=(w-2*margin+bar)/n,r=(span-bar)/2
  const holes=[]
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*span
    let head
    if(form==='east'){
      const top=h-margin-(j===1?0:.243)
      head=archPath(x,top-.461,r,.461,true,8)
    }else if(form==='plate'||form==='bells'||form==='net'){
      const spring=h-rise-.13
      head=form==='plate'?archPath(x,spring,r,.327,true,8):cuspedHead(x,spring,r,.34)
    }else if(form==='aisle'){
      head=cuspedHead(x,h-rise-.273,r,.285)
      const u=x-Math.sign(x)*r*.407
      holes.push([[u-.145,h-rise+.08],...archPath(u,h-rise+.133,.145,.198,true,6),[u+.145,h-rise+.08]])
    }else if(form==='plain')head=[[x-r,h-margin],[x+r,h-margin]]
    else if(n===1)head=archPath(x,h-rise,r,rise-margin,true,8)
    else{
      const crown=Math.min(.37,.64*span)
      head=cuspedHead(x,h-margin-crown,r,crown)
      for(const k of sides){
        const u=x+k*r
        holes.push([[u,h-margin-.028],[u,h-margin-.19],[u-k*r*.47,h-margin-.028]])
      }
    }
    holes.push([[x-r,margin],...head,[x+r,margin]])
  }
  if(form==='plate'||form==='bells'||form==='net'){
    const radius=rise*.246
    holes.push(roundel(0,h-rise*.463,radius,form==='plate'?0:4))
  }
  return holes
}

export function window(f,id,x,sill,width,height,n,rise=0,form='mullion'){
  const spring=height-rise,head=sill+height
  const spec={width,sill,head,rise,pointed:true}
  const bells=form==='bells'
  const holes=mouths(width,height,rise,n,form)
  f.cutThrough({...spec,x})
  f.opening({id,kind:rise?'tracery':'square',x,y:sill+height/2,width,height,lights:n,
    rise,bars:0,pattern:form,depth:-.16},()=>{
    const at=face(f,x,0)
    const frame=contour({...spec,sill:0,head:height})
    const rim=contour(spec)
    const profile=[[-.007,-.074],[-.007,.014],[.041,.052],[.133,.052],[.139,-.03]]
    sweep(at,rim,profile)
    if(!rise){
      const hood=retain(f,'fulbrook-window-label')
      hood.box(x,head+.128,.058,width+.45,.092,.172,dress)
      for(const k of sides)hood.box(x+k*(width/2+.169),head-.052,.061,.083,.394,.157,dress)
    }
    f.box(x,sill-.048,.012,width+.362,.119,.244,lip,0,0,.157)
    const front=-.081,back=-.296
    function glaze(p){
      const stone=stoneTrace(mouldings(p,1560)),c=new T.Color(dress),pale=new T.Color(lip)
      const glass=bells?null:stoneTrace(glassFaces(p,1561))
      stone.plane(c,front,frame,holes)
      stone.plane(pale,back,frame,holes)
      for(const [i,hole] of holes.entries()){
        const neck=insetContour(hole,hole.length>4?Math.min(.022,width*.022):.007)
        stone.bevel(pale,hole,front,neck,front-.044)
        stone.bevel(c,neck,front-.044,neck,back+.046)
        stone.bevel(pale,neck,back+.046,hole,back)
        if(bells)continue
        // A single two-sided quarry sheet avoids paired depth planes on touch.
        glass.plane(new T.Color(form==='east'?(i===1?'#976e46':'#425578'):'#838c85'),-.194,neck)
        if(form==='east'){
          leadedLight(p,neck,{z:-.178,pitch:.225,range:85})
          leadedLight(p,neck,{z:-.227,pitch:.225,range:85})
        }else for(const z of [-.179,-.209])diamondQuarries(p,neck,{z,pitch:.21,gauge:.011,range:34})
      }
    }
    if(bells||form==='aisle')f.order.repeat(at,0,sill,0,['glass',form,width,height],glaze)
    else glaze(placed(at,0,0,0,sill))
    if(bells)for(const k of sides)for(let j=0;j<6;j++)
      at.box(k*width*.243,sill+.134+j*.204,-.212,width*.395,.096,.224,'#665847',0,0,.595)
    else{
      const bars=retain(at,'fulbrook-saddle-bars')
      const clear=(width-(n===1?.132:.17)-(n-1)*.113)/n
      for(let j=.638;j<spring-.117;j+=.651)
        for(let i=0;i<n;i++)bars.box((i-(n-1)/2)*(clear+.113),sill+j,-.183,clear+.013,.027,.052,iron)
    }
  })
}

// Roll returns down the Norman jamb. The billet hood is separate from
// the C13 porch orders, whose hollows carry over paired bell capitals.
export function roundArch(f,r,y,z,billets=false){
  const path=archPath(0,y,r,r,false,16)
  const roll=[[0,-.014],[0,.05],[.024,.087],[.063,.098],[.093,.072],
    [.113,.023],[.194,.023],[.211,.079],[.24,.079],[.24,-.016]]
  sweep(face(f,0,z),path,roll)
  if(billets)for(let j=0;j<17;j++){
    const t=(j+.5)*pi/17
    f.box((r+.18)*Math.cos(t),y+(r+.18)*Math.sin(t),z+.067,.077,.072,.087,lip,0,t)
  }
  for(const k of sides){
    f.box(k*(r+.121),y/2,z+.013,.237,y,.13,dress)
    f.cyl(k*(r+.051),y/2,z+.056,.053,.053,y,lip,10)
    f.box(k*(r+.119),y-.045,z+.081,.284,.095,.209,shade)
  }
}

function porchOrder(f,r,z,outer){
  const spring=1.866,rise=1.013+r-.889
  const g=face(f,0,z)
  const path=archPath(0,spring,r,rise,true,17)
  sweep(g,path,[[-.008,-.367],[-.008,.025],[.017,.044],[.044,.046],
    [.053,.01],[.076,-.011],[.106,-.012],[.139,.021],[.154,.032],[.19,.032],[.19,-.367],[.12,-.367]])
  for(const k of sides){
    const x=k*(r+.085)
    const p=retain(face(g,x,-.072),'fulbrook-porch-orders')
    p.cyl(0,1.012,0,.117,.117,1.409,dress,14)
    if(outer)for(const j of sides){
      p.cyl(j*.095,1.01,0,.066,.066,1.421,lip,10)
      p.cyl(0,1.01,j*.095,.066,.066,1.421,lip,10)
    }
    for(const [y,a,b,h] of [[.331,.164,.183,.058],[.398,.119,.165,.08],
      [1.676,.133,.133,.06],[1.755,.183,.117,.116],[1.823,.195,.192,.059]])
      p.cyl(0,y,0,a,b,h,dress,14)
    p.box(0,spring,.014,.354,.078,.413,lip)
    p.box(0,.189,.016,.333,.284,.38,dress)
  }
}

export function porch(f,nave,model){
  const w=3.72,d=2.172,h=2.508,peak=4.035
  nave.cutThrough({x:-2.905,width:1.48,sill:-.012,head:2.562,rise:.74})
  nave.part('norman',{kind:'passage',x:-2.905,y:1.275,width:1.48,height:2.562})
  nave.solid(-nave.w/2,-3.645)
  nave.solid(-2.165,nave.w/2)
  roundArch(f,.74,1.822,.017,true)
  // Both leaves open against their reveals. POX0132484 shows one
  // closed, with high and low straps and vertical boarded faces.
  for(const k of sides){
    const leaf=retain(face(f,k*.736,-.668,k*pi/2),'fulbrook-doors')
    const boards=carving(leaf,{colour:oak,range:380})
    const top=x=>1.818+Math.sqrt(.735**2-(.735-x)**2)
    for(let i=0;i<7;i++){
      const x=(i+.5)*.104,a=x-.051,b=x+.051,y=top(a)
      leaf.box(k*(x-.364),y/2+.031,0,.102,y-.083,.058,oak)
      const point=(u,v)=>[k*(u-.364),v]
      boards.slab([point(a,y-.011),point(a,y),point(x,top(x)),point(b,top(b)),point(b,y-.011)],-.029,.058)
    }
    for(const y of [.354,1.614]){
      leaf.box(0,y,.037,.698,.046,.035,iron)
      for(const j of sides)leaf.ball(.263,y+j*.031,.062,.031,.031,.022,iron)
    }
    leaf.obstacle(0,0,.744,.084)
  }
  const g=face(f,0,d)
  const porch=wall(model,'porch',g,w,h,{rake:[[0,peak]],depth:.311,lined:false})
  porch.cutThrough({width:2.694,sill:-.07,head:3.337,rise:1.471,pointed:true})
  porch.part('arches',{kind:'passage',x:0,y:1.42,width:1.778,height:2.879})
  f.box(0,-.015,d/2,w,.184,d,shade)
  for(let j=0;j<3;j++)porchOrder(f,.889+j*.187,1.49+j*.339,j===2)
  for(const k of sides){
    f.box(k*1.598,.747,.933,.521,h+1.014,1.866,rubble)
    f.box(k*1.249,.818,1.426,.24,1.624,.705,rubble)
    f.box(k*1.122,.131,.529,.507,.361,1.052,dress)
    f.box(k*1.122,.328,.529,.564,.093,1.104,lip)
    f.obstacle(k*1.336,d/2,1.057,d)
    f.box(k*w/4,(peak+h)/2,d/2,Math.hypot(w/2,peak-h)+.147,.145,d+.075,slates,0,-k*Math.atan2(peak-h,w/2))
    g.beam(k*w/2,h,.012,0,peak+.047,.012,.139,lip)
  }
  g.box(0,peak+.067,-d/2,.162,.158,d+.043,dress)
}
