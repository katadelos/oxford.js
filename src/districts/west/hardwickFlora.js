import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {mitres} from '../../survey/streetProfile.js'
import {heightAt} from '../../landscape/terrain.js'
import {path,parcel,surface} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'

const ground=(a,b)=>heightAt(...world(a,b))
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const amber=Math.max(0,Math.min(1,(current.day-147)/62))
const blade=new T.Color('#95a252').lerp(new T.Color('#c0a451'),amber)
const crops={
  wheat:['#'+blade.getHexString(),'#909142',.76*current.grain+.09,4.8,4.4],
  barley:['#ada455','#969949',.57*current.grain+.12,4.2,3.7],
  beans:['#718348','#63763f',.44*current.growth,3.7,3],
  roots:['#97774a','#738241',.21*current.growth,2.8,3.3],
  hay:['#9e9f52','#a4a45b',.39*current.growth,6.5,1.7],
  cut:['#a09c57','#afaa64',.098*current.growth,5.6,1.6],
  grazing:['#899751',null,.163*current.growth],
  park:['#82924e',null,.144*current.growth],
  rough:['#858e4a',null,.285*current.growth],
  wet:['#73864c',null,.32*current.growth],
  orchard:['#82904f',null,.124*current.growth],
  wood:['#666d3d',null,.08*current.growth]
}

// The OS supplies the enclosure. Bearings are local choices in survey
// degrees from east, generally parallel to the long side. Clip the
// turning strip as well as the drills at each change of direction.
export function field(use,points,degrees=0){
  const [colour,mark,height,pitch,turn]=crops[use]
  const priority=use==='wood'||use==='orchard'?2:-5
  parcel(points,{colour,height,priority})
  if(!mark)return
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]),angle=degrees*Math.PI/180
  const l=Math.min(...x),n=Math.min(...z),r=Math.max(...x),b=Math.max(...z)
  const span=Math.hypot(r-l,b-n)*.52
  function clip(g){
    g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.closePath()
    g.clip()
  }
  const cut=use==='cut',hay=use==='hay'
  surface([l,n,r,b],{colour:mark,height:height*(cut?1.7:.92),priority:-4},g=>{
    clip(g)
    g.translate((l+r)/2,(n+b)/2)
    g.rotate(angle)
    const bend=Math.sin(l*.007+n*.011)*Math.min(2,span/74)
    g.beginPath()
    g.lineWidth=cut?1.28:use==='roots'?1.52:pitch*.39
    for(let d=-span;d<span;d+=pitch){
      g.moveTo(-span,d)
      g.quadraticCurveTo(0,d+bend,span,d)
    }
    g.stroke()
  })
  surface([l,n,r,b],{colour:hay||cut?'#88934f':'#98884c',height:cut?.085:.185*current.growth,priority:-3},g=>{
    clip(g)
    g.lineWidth=turn*2
    g.stroke()
  })
}

const greens=['#6d783a','#7c853d','#909746','#96a553','#748247'].map(c=>new T.Color(c))
const wetGreen=['#4b6436','#747b39','#758747','#899045'].map(c=>new T.Color(c))
const spike=new T.Color('#cfb975'),rush=new T.Color('#705937')
const drying=new T.Color('#c5ae67'),greenCut=new T.Color('#98a052')
const bankSoil=new T.Color('#6e5637'),bankside=new T.Color('#7d8d47')
const tops=[new T.Color('#73853b'),new T.Color('#596f35'),new T.Color('#849042')]
const thorn={hawthorn:7,blackthorn:2,hazel:1},copse={hazel:4,hawthorn:3,blackthorn:3}
const vergeGreen=new T.Color('#89954d')
const verge={colour:'#838d47',height:.29*current.growth,priority:3}
const damp={colour:'#657745',height:.38*current.growth,priority:3}

// One opaque batch per survey cell. The long cuts retain a shaded
// shoulder at field distance. The blades, ears and bent culms in front
// of them are only needed within a few strides of the boundary.
export function margins(s){
  const batches=new Map()
  function cell(a,b,near){
    const size=near?84:180,key=[near,Math.floor(a/size),Math.floor(b/size)].join()
    if(!batches.has(key))batches.set(key,{p:[],c:[],index:[],near})
    return batches.get(key)
  }
  function vertex(g,a,y,b,c,light=1){
    g.p.push(a,y,b)
    g.c.push(c.r*light,c.g*light,c.b*light)
  }
  function finish(){
    for(const {p,c,index,near} of batches.values()){
      if(!index.length)continue
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
      geo.setIndex(index)
      geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,material)
      mesh.castShadow=!near
      mesh.receiveShadow=true
      mesh.userData.maxRange=near?66:950
      addAtLevel(mesh)
    }
  }
  // A fountain of folded flags at water level. In a dry verge use
  // shorter culms with a few bent panicles.
  function clump(a,b,h,wet=false,grain=false){
    const y=ground(a,b),g=cell(a,b,true),rand=random(a*7919^b*827)
    const count=grain?7:wet?13:8,palette=wet?wetGreen:greens
    for(let i=0;i<count;i++){
      const t=2.4*i+rand()*.42,c=Math.cos(t),u=Math.sin(t)
      const r=.16*rand(),x=a+r*c,z=b+r*u
      const head=grain||i%4===0
      const w=grain?.016:wet?.042:.027,lean=grain?.045:wet?head?.115:.31:.16
      const H=h*(.57+.48*rand()),k=g.p.length/3
      const tipY=y+H*(head?1:.82-.19*Math.sin(i*3.42))
      const colour=grain?blade:palette[Math.floor(palette.length*rand())]
      vertex(g,x-u*w,y-.09,z+c*w,colour,.42)
      vertex(g,x+u*w,y-.09,z-c*w,colour,.58)
      vertex(g,x+c*lean*.27,y+H*.73,z+u*lean*.27,colour,.84)
      vertex(g,x+c*lean*.38+u*w*.7,y+H*.71,z+u*lean*.38-c*w*.7,colour)
      vertex(g,x+c*lean,tipY,z+u*lean,colour,1.23)
      g.index.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
      if(head){
        const tip=wet?rush:spike,radius=wet?.019:.014
        vertex(g,x+c*lean-u*radius,tipY+.031,z+u*lean+c*radius,tip,.89)
        vertex(g,x+c*lean+u*radius,tipY+.031,z+u*lean-c*radius,tip)
        vertex(g,x+c*(lean+.026),tipY+(wet?.076:.113),z+u*(lean+.026),tip,1.16)
        g.index.push(k+4,k+6,k+5,k+5,k+6,k+7)
      }
    }
  }
  // Close to the lane let the binders show, especially at a turn or
  // stile. Farther across the field carry a single cut through each
  // change of bearing. End both bank and brush at the gatepost.
  function hedge(points,h=1.21,management='field',brush=1,roadside=false){
    const long=management==='field',wild=management==='overgrown'
    const w=wild?1.47:management==='laid'?.88:1.09
    if(!long)laidHedge(s,points,h,{management,brush,width:w,species:wild?copse:thorn})
    path(points,w+1.37,verge)
    const normals=mitres(points)
    // The roadside bank fades back into the gravel apron before
    // the gate. The long grass along its toe comes in separate drifts.
    const rand=random(points[0][0]*7139^points[0][1]*9173)
    let previous,d=0
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[x,z]=points[i],len=Math.hypot(x-a,z-b)
      if(long)s.obstacle((a+x)/2,(b+z)/2,len,w,-Math.atan2(z-b,x-a))
      const count=Math.ceil(len/(long?1.28:2.8))
      for(let j=i===1?0:1;j<=count;j++){
        const t=j/count,A=a+(x-a)*t,B=b+(z-b)*t
        const [nx,nz]=normals[i-1].map((v,k)=>v*(1-t)+normals[i][k]*t)
        const u=d+t*len,bank=.16+.04*Math.sin(u*.71)
        const H=h*(1+.103*Math.sin(.33*u)+.19*(rand()-.55))
        const W=w*(.89+.25*rand()),colour=tops[Math.sin(.18*u+b*.02)>.64?1:rand()<.12?2:0]
        const row=[]
        function point(offset,dy,tint,light){
          const X=A+nx*offset,Z=B+nz*offset
          row.push([X,ground(X,Z)+dy,Z,tint,light])
        }
        const taper=Math.min(1,u/4,i===points.length-1?(len-j*len/count)/4:1)
        const toe=.98+taper*(.79+.21*Math.sin(u*.31))
        if(roadside&&brush===1){
          point(-toe-.32,-.09,vergeGreen,.84)
          point(-toe,.042*taper,vergeGreen,1.11)
        }
        point(-1.06,roadside&&brush===1?.068*taper:-.085,bankside,.88)
        point(-.45,bank,bankside,.84)
        if(long){
          point(-.37,.21,bankSoil,.78)
          point(-.51*W,.64*H,colour,.68)
          point(-.32*W,(.72+.24*rand())*H,colour,.84)
          point(.16*Math.cos(u*.63),H,colour,1.19)
          point(.39*W,H*(.74+.19*rand()),colour,1)
          point(.49*W,H*.54,colour,.64)
          point(.35,.19,bankSoil,.68)
        }else point(0,bank+.035,bankSoil,.87)
        point(.47,bank*.94,bankside,.84)
        point(1.06,roadside&&brush===-1?.068*taper:-.09,bankside,.91)
        if(roadside&&brush===-1){
          point(toe,.042*taper,vergeGreen,1.11)
          point(toe+.32,-.09,vergeGreen,.84)
        }
        const g=cell(A,B,false),n=row.length
        function store(section){for(const p of section)vertex(g,...p)}
        if(previous){
          if(previous.g!==g)store(previous.row)
          const k=g.p.length/3
          for(let m=k;m<k+n-1;m++)g.index.push(m-n,m+1-n,m,m,m+1-n,m+1)
          if(long&&i===points.length-1&&j===count)
            for(let m=k+1;m<k+n-1;m++)g.index.push(k,m,m+1)
        }else if(long){
          const k=g.p.length/3
          for(let m=k+1;m<k+n-1;m++)g.index.push(k,m+1,m)
        }
        store(row)
        previous={row,g}
        if(roadside&&taper>.79&&Math.sin(u*.223+b)+Math.sin(u*.49+x)>.59){
          const n=2+Math.floor(rand()*4)
          for(let l=0;l<n;l++){
            const off=-brush*(.87+rand()*.73),v=rand()*1.7-.85
            clump(A+nx*off+nz*v,B+nz*off-nx*v,(.31+.37*rand())*current.growth)
          }
        }
        if(j&&j<count&&rand()<(long?.09:.49)){
          const offset=(rand()<.5?-1:1)*(w*.5+.49)
          clump(A+nx*offset,B+nz*offset,(.38+rand()*.3)*current.growth)
        }
      }
      d+=len
    }
  }
  function reeds(points,width=2.4,thick=false){
    path(points,width,damp)
    const rand=random(points[0][0]*1117^points[0][1]*179)
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[x,z]=points[i],len=Math.hypot(x-a,z-b)
      for(let d=1;d<len;d+=thick?.16+rand()*.39:1.1+rand()*3.8){
        const density=Math.sin(d*.37+b*.63)+.3*Math.sin(d*1.8+x*.71)
        if(density<-.57)continue
        const r=(rand()-.5)*width*.57
        const X=a+((x-a)*d-(z-b)*r)/len,Z=b+((z-b)*d+(x-a)*r)/len
        const h=(.51+.14*density+rand()*.26)*current.growth
        clump(X,Z,h,true)
        if(density>.39)clump(X+.45*rand()-.22,Z+.56*rand()-.28,h*.72,true)
      }
    }
  }
  function ditch(points){
    reeds(points,3.6)
    path(points,1.48,{colour:'#645539',height:.074,priority:4})
    path(points,.77,{colour:'#414934',height:.028,priority:5})
  }
  // Chopped ends and alternating fresh and bleached faces to the
  // hay. Interpolate along the direction of the cut, leaving an open
  // cross headland. Let stubble take over outside the haymaking season.
  function windrow(a,b,x,z){
    if(current.day<170||current.day>201)return
    const dx=x-a,dz=z-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.88)
    const g=cell((a+x)/2,(b+z)/2,true),rand=random(a*21973^b*613)
    for(let i=0;i<=n;i++){
      const d=i*len/n,k=g.p.length/3
      const h=Math.min(.24,d*.096,(len-d)*.073)*(.66+.48*rand())
      const shift=.16*Math.sin(d*.51+z)+.084*(rand()-.5)
      const spread=.8+.39*rand()
      function point(r,y,colour,light){
        const off=r*spread+shift
        const X=a+(dx*d-dz*off)/len,Z=b+(dz*d+dx*off)/len
        vertex(g,X,ground(X,Z)+y,Z,colour,light)
      }
      point(-.58,-.055,greenCut,.59)
      point(-.24,h*.83,greenCut,.81+.18*rand())
      point(.07,h,drying,1+.31*rand())
      point(.35,h*.64,drying,.79+.16*rand())
      point(.66,-.05,greenCut,.61)
      if(i)for(let m=k;m<k+4;m++)g.index.push(m-5,m-4,m,m,m-4,m+1)
    }
  }
  return {hedge,reeds,ditch,clump,windrow,finish}
}

// A worked face to the rows beside the allotment path. Low folded leaves
// spread into the troughs. Share vertices along each ridge of earth.
export function ridges(f,rows){
  const g=new T.BufferGeometry(),positions=[],colors=[],indices=[]
  const soil=new T.Color('#795535'),leaf=new T.Color('#697f37'),tips=new T.Color('#94a456')
  const rand=random(2117)
  function point(x,y,z,c,k=1){
    positions.push(x,y,z)
    colors.push(c.r*k,c.g*k,c.b*k)
  }
  for(const [x,z,length] of rows){
    const count=Math.ceil(length/.32),start=positions.length/3
    for(let i=0;i<=count;i++){
      const X=x+length*i/count,base=ground(...f.survey(X,z))-f.datum
      const k=start+3*i
      point(X,base-.04,z-.34,soil,.68)
      point(X,base+.086+rand()*.041,z,soil,1.02+.22*rand())
      point(X,base-.04,z+.34,soil,.83)
      if(!i)continue
      indices.push(k-3,k-2,k,k,k-2,k+1,k-2,k-1,k+1,k+1,k-1,k+2)
    }
    for(let i=0;i<count;i++){
      const X=x+length*(i+.5)/count,y=ground(...f.survey(X,z))-f.datum+.078
      for(let j=0;j<6;j++){
        const t=2.4*j+rand()*.75,u=Math.cos(t),v=Math.sin(t)
        const d=(.17+rand()*.15)*current.growth,h=(.11+.22*rand())*current.growth
        const k=positions.length/3
        point(X,y,z,leaf,.73)
        point(X+u*d*.7-v*.074,y+h*.84,z+v*d*.7+u*.074,leaf)
        point(X+u*d*.68,y+h,z+v*d*.68,tips)
        point(X+u*d*.7+v*.074,y+h*.9,z+v*d*.7-u*.074,leaf,.95)
        point(X+u*d,y+h*.71,z+v*d,tips,.87)
        indices.push(k,k+1,k+2,k,k+2,k+3,k+2,k+1,k+4,k+2,k+4,k+3)
      }
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const beds=new T.Mesh(g,material)
  beds.userData.maxRange=80
  beds.receiveShadow=true
  f.add(beds)
}
