import * as T from 'three'
import {retain} from '../../core/placement.js'
import {indexedSurface} from '../../core/indexedSurface.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material,cutPaint} from '../../architecture/materials.js'
import {layPaving} from '../../survey/flagstones.js'
import {aisles,north,edge,tileTop,tileLevel,channelOffset,firstGrille,grillePitch,grilleEnd,
  northSills} from '../../survey/marketSurvey.js'

// Oxford City Council Heritage Statement fig. 23, clay tile and a length
// of channel at No. 98. Continue those materials on an inferred one-foot
// module. Set outwards from each channel, leaving the cuts at the walls.
const foot=.3048,half=.096,run=14,joint=.0036
const quarry=new T.MeshLambertMaterial({color:'#b67d5b',vertexColors:true})
quarry.defines={QUARRY_FLOOR:1}
// Hard, iron-rich faces carry the high spots. The occasional buff
// and ash-coloured pieces have lost more of the pressed upper skin.
const kiln=[
  [1,.78,.66,.35],[.79,.65,.61,.58],[.96,1,1,1.78],[.87,.95,.99,1.98],
  [.94,.96,.97,.99],[.97,.955,.916,1.11],[.95,.93,.92,1.18],[.94,.915,.89,.92]
]

function tiles(){
  const points=[],uv=[],indices=[],colours=[]
  // A fired tile has a fine rounded lip and a shallow hollow between
  // the four corners. Let a few damaged corners expose a wider fillet.
  function tile(l,r,a,b,end,i,j){
    const id=points.length/3
    const lot=(i*107+j*43+Math.floor(l*13))&63
    const firing=(lot*13+(j+3)*(i+5)*7+Math.floor(23*l+17*a))&31
    const [red,green,blue,hollow]=kiln[firing<4?firing:4+(lot&3)]
    function at(u,v,sink,shade){
      const x=l+u*(r-l),z=a+v*((end?north(x):b)-a)
      points.push(x,tileTop(x,z)-sink,z)
      uv.push(i+u,j+v)
      colours.push(shade*red,shade*green,shade*blue)
    }
    const corners=[[0,0],[1,0],[1,1],[0,1]]
    for(const [x,z] of corners)at(x,z,joint,211)
    for(let k=0;k<4;k++){
      const [u,v]=corners[k]
      const chip=lot===k
      const w=chip?.077:.017,d=chip?.051:.017
      at(u?1-w:w,v?1-d:d,chip?.0017:0,chip?231:251)
    }
    at(.51,.46,hollow*.001,255)
    for(let k=0;k<4;k++){
      const a=id+k,b=id+(k+1)%4
      indices.push(a,a+4,b+4,a,b+4,b,a+4,id+8,b+4)
    }
  }
  function band(l,r,rows,from,to,trim=false){
    const count=Math.round((r-l)/foot)
    for(let i=0;i<count;i++){
      const x=l+(r-l)*i/count,X=l+(r-l)*(i+1)/count
      const n=trim?Math.round((from-north((x+X)/2))/foot):rows
      for(let j=0;j<n;j++){
        const a=trim?from-j*foot:from+(to-from)*j/n
        const b=trim?a-foot:from+(to-from)*(j+1)/n
        tile(X,x,a,b,trim&&j+1===n,i,j)
      }
    }
  }
  function finish(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setAttribute('color',new T.Uint8BufferAttribute(colours,3,true))
    geometry.setIndex(indices)
    indexedSurface(geometry)
    return geometry
  }
  return {band,finish}
}

// Hand-lofted clay inverts. The two flat steps carry the irons and
// the ends die into solid tile at the south cross avenue.
const lip=tileTop(aisles[0]+channelOffset+half,31)-joint
const invert=[[-half,lip],[-.089,.016],[-.081,.0155],[-.075,.012],
  [-.06,.012],[-.052,.009],[-.029,.006],[0,.005],[.029,.006],
  [.052,.009],[.06,.012],[.075,.012],[.081,.0155],[.089,.016],[half,lip]]
const crossbar=stockSection('market-grille',[
  [-.44,-.5],[.44,-.5],[.5,.26],[.36,.5],[-.36,.5],[-.5,.26]
])(material('iron','#736552'))
function trough(s,u){
  const points=[],uv=[],indices=[],colours=[]
  const n=Math.round((31-north(u))/.61)
  function section(j,offset,sink,fade){
    for(let k=0;k<invert.length;k++){
      const [x,y]=invert[k],v=north(u+x)
      const id=points.length/3
      points.push(u+x,y*(1-fade)+(tileLevel-joint)*fade-sink,v+(31-v)*j/n+offset)
      uv.push(.5+x/(2*half),j+offset/.61)
      const shade=Math.round((79+Math.abs(x)*1360)*(1-fade)+211*fade-21000*sink)
      colours.push(shade,shade-6,shade-18)
      if(j&&k){
        const a=id-invert.length
        indices.push(a-1,id-1,id,a-1,id,a)
      }
    }
  }
  section(0,0,0,0)
  for(let j=1;j<=n;j++){
    section(j,-.007,0,0)
    section(j,0,.0019,0)
    section(j,.007,0,0)
  }
  section(n,1,0,1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(colours,3,true))
  g.setIndex(indices)
  indexedSurface(g)
  const clay=new T.Mesh(g,quarry)
  clay.receiveShadow=true
  s.add(clay)
  const grate=retain(s,'market-grille')
  for(let v=firstGrille(u);v<grilleEnd;v+=grillePitch){
    for(const k of [-1,1])grate.box(u+k*.068,.016,v,.016,.008,.456,material('iron','#494037'))
    for(let j=-3;j<=3;j++)grate.box(u,.018,v+j*.068,.121,.008,.027,crossbar)
  }
}
export function marketTiling(s){
  const ends=tiles(),step=run*foot
  function course(l,r){
    const patch=tiles()
    patch.band(l,r,run,31,31-step)
    const count=Math.floor((31-north(l)-foot)/step)
    const floor=new T.InstancedMesh(patch.finish(),quarry,count)
    const m=new T.Matrix4()
    for(let i=0;i<count;i++)floor.setMatrixAt(i,m.makeTranslation(0,0,-step*i))
    floor.receiveShadow=true
    s.add(floor)
    ends.band(l,r,0,31-count*step,0,true)
    ends.band(l,r,3,32,31)
  }
  let u=-edge
  for(const x of aisles)for(const side of [-1,1]){
    const drain=x+side*channelOffset
    course(u,drain-half)
    trough(s,drain)
    u=drain+half
  }
  course(u,edge)
  ends.band(-edge,edge,10,35,32)
  const borders=new T.Mesh(ends.finish(),quarry)
  borders.receiveShadow=true
  s.add(borders)
  // Broad central stones under the cart wheels. The two shorter ends
  // turn against the jambs. Seat the inner edge below the quarry lips.
  const sills=[]
  for(const {point,half,depth,rise} of northSills){
    const cuts=[-half,-.968,-.036,1.079,half]
    function corner(x,outer){
      const [u,v]=point(x,outer?depth(x)+.004:0)
      sills.push(u,outer?rise:tileTop(u,v),v)
    }
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i]
      corner(a,true);corner(b,true);corner(b,false);corner(a,false)
      sills.push(i)
    }
  }
  layPaving(s,sills)
  sawdust(s)
}

// Sawdust swept towards the counters, after Taunt HT11025. Reuse one
// six-metre sweep on both sides of the three aisles. The drain between
// the two strips stays open. Dust and larger curls share each brush mark.
function sawdust(s){
  let grain=1909
  const random=()=> (grain=grain*16807%2147483647)/2147483647
  const dust=document.createElement('canvas')
  dust.width=256;dust.height=1024
  const ctx=dust.getContext('2d'),points=[],colours=[],indices=[]
  const y=x=>tileTop(aisles[1]+x,11)
  const left=.49,width=1.85
  ctx.scale(dust.width/width,dust.height/6)
  ctx.translate(-left,3)

  // A few broader shavings still curl, with one end turned back.
  // The rest are small splinters pressed almost flat into the dust.
  function chip(x,z,t,curl){
    const id=points.length/3,c=Math.cos(t),s=Math.sin(t)
    const length=curl?.011+.012*random():.004+.009*random()
    const w=.0012+random()*(curl?.0033:.0021)
    const lift=curl?.0038+.0039*random():.001+.002*random()
    const light=146+random()*103
    function point(a,b,h,shade){
      const X=x+a*length*c-b*w*s,Z=z+a*length*s+b*w*c
      points.push(X,y(X)+h,Z)
      const tone=light*shade
      colours.push(tone,tone*.704,tone*.35)
    }
    point(-1,0,-.0009,.49)
    point(-.13,-1,lift*.69,.78)
    point(.05,1,lift,1)
    point(1,.49,-.0008,.61)
    indices.push(id,id+2,id+1)
    if(curl){
      point(.73,-.79,lift*.63,.73)
      point(.78,1.18,lift*.82,.91)
      indices.push(id+1,id+2,id+4,id+4,id+2,id+5,id+4,id+5,id+3)
    }else indices.push(id+1,id+2,id+3)
  }
  const flecks=['#eac189','#bf965c','#f1daac','#99703c']
  for(let row=0;row<79;row++){
    const x=row%4?1.23+random()*.418:1.912+random()*.29
    const z=5.61*(random()-.5),heading=.48+2*random()
    const c=Math.cos(heading),s=Math.sin(heading),span=.083+.23*random()
    for(let j=0;j<520;j++){
      const u=random()*2-1,v=.112*(random()+random()-1)+.08*u*u
      const X=x+u*span*c-v*s,Z=z+u*span*s+v*c
      if(X<=left||X>=left+width||Math.abs(X-channelOffset)<.122||Math.abs(Z)>2.977)continue
      if(j<17)chip(X,Z,heading+1.6*(random()-.5),j<4)
      ctx.globalAlpha=(.33+random()*.57)*(1-.52*Math.abs(u))
      ctx.fillStyle=flecks[j%4]
      ctx.fillRect(X,Z,.003+random()*.012,.004+random()*.006)
    }
  }
  const scatter=new T.CanvasTexture(dust)
  scatter.userData.local=true
  scatter.colorSpace=T.SRGBColorSpace
  scatter.anisotropy=4
  const bed=new T.BufferGeometry(),surface=[],uv=[],faces=[]
  for(const [a,b] of [[left,channelOffset-.104],[channelOffset+.104,left+width]]){
    const id=surface.length/3
    for(const [x,z] of [[a,-3],[a,3],[b,3],[b,-3]]){
      surface.push(x,y(x)+.0003,z)
      uv.push((x-left)/width,.5-z/6)
    }
    faces.push(id,id+1,id+2,id,id+2,id+3)
  }
  bed.setAttribute('position',new T.Float32BufferAttribute(surface,3))
  bed.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  bed.setIndex(faces)
  indexedSurface(bed)
  const curls=new T.BufferGeometry()
  curls.setAttribute('position',new T.Float32BufferAttribute(points,3))
  curls.setAttribute('color',new T.Uint8BufferAttribute(colours,3,true))
  curls.setIndex(indices)
  indexedSurface(curls)
  const wood=cutPaint(null,'wood'),fibre=wood.clone()
  fibre.defines=wood.defines
  fibre.vertexColors=true
  const powder=new T.MeshLambertMaterial({map:scatter,transparent:true,depthWrite:false})
  const swept=new T.InstancedMesh(bed,powder,18),chips=new T.InstancedMesh(curls,fibre,18)
  const matrix=new T.Matrix4()
  let i=0
  for(const x of aisles.slice(1))for(const k of [-1,1]){
    let start=(x===aisles[1]?2:-1)+k*.83
    for(let j=0;j<3;j++){
      const length=5.48+1.14*random()
      matrix.makeScale(k,1,k*length/6).setPosition(x,0,start+length/2)
      swept.setMatrixAt(i,matrix)
      chips.setMatrixAt(i++,matrix)
      start+=length
    }
  }
  swept.receiveShadow=chips.receiveShadow=true
  s.add(swept)
  s.add(chips)
}
