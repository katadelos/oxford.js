import {mouldings} from './nearby.js'
import * as T from 'three'
import {material} from './materials.js'
import {face,sides} from './range.js'
import {runMoulding,profile} from './geometry/moulding.js'

const glass=new T.MeshLambertMaterial({color:'#b3d3cf',transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
glass.userData.transmit=true
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))

// A ruled light between two parallel rails. A hip can contract all the
// way to a point. Adjacent lights own their starting jamb and lower rail.
export function glazing(f,{paint='#d4d6be',pitch=.46,bay=2.3,lap=.68}={}){
  const frame=material('iron',paint),fine={ornament:paint}
  const vertices=[],indices=[]
  function bar(a,b,w=.074){
    if(distance(a,b)>.001)f.beam(...a,...b,w,w<.045?fine:frame)
  }
  function light(a,b,c,d){
    const i=vertices.length/3
    vertices.push(...a,...b,...c,...d)
    indices.push(i,i+1,i+2)
    if(distance(c,d)>.001)indices.push(i,i+2,i+3)
    const width=distance(a,b),bays=Math.max(1,Math.round(width/bay))
    const panes=Math.max(1,Math.round(width/bays/pitch))
    bar(a,b)
    for(let j=0;j<bays*panes;j++){
      const t=j/(bays*panes)
      bar(mix(a,b,t),mix(d,c,t),j%panes?.026:.072)
    }
    const rows=Math.ceil(distance(mix(a,b,.5),mix(d,c,.5))/lap)
    for(let j=1;j<rows;j++){
      const t=j/rows
      bar(mix(a,d,t),mix(b,c,t),j%3?.014:.039)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    f.add(new T.Mesh(g,glass))
  }
  return {light,bar,finish}
}

// Centred on the ridge, long direction along x. Each roof station gives
// the height and the two half spans, including vertical lantern lights.
export function glasshouse(f,{length,width,eave,rise,lantern=false,hip=0,paint='#d4d6be',door='#355c4a'}){
  const a=length/2,b=width/2,base=.57,top=eave+rise
  const {bar,light,finish}=glazing(f,{paint})
  const brick=material('brick','#995e45'),trim=material('ashlar','#cdb993')
  const ring=(x,y,z)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]
  const roof=[ring(a,eave,b)]
  if(lantern){
    roof.push(ring(a-hip*.68,eave+.63*rise,b*.36),ring(a-hip*.68,eave+.83*rise,b*.36))
  }
  roof.push(ring(a-hip,top,0))
  for(let i=1;i<roof.length;i++){
    const low=roof[i-1],high=roof[i]
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      light(low[j],low[k],high[k],high[j])
    }
  }
  bar(roof.at(-1)[0],roof.at(-1)[1],.115)
  const head=Math.min(2.44,eave-.07),half=.67
  for(const k of sides){
    light([-k*a,base,k*b],[k*a,base,k*b],[k*a,eave,k*b],[-k*a,eave,k*b])
    const end=face(f,k*a,0,k*Math.PI/2)
    const point=(x,y)=>[k*a,y,-k*x]
    for(const [l,r] of [[-b,-half],[half,b]]){
      light(point(l,base),point(r,base),point(r,eave),point(l,eave))
      end.box((l+r)/2,base-1.2,0,r-l,2.4,.23,brick)
      end.box((l+r)/2,base,0,r-l,.085,.29,trim)
    }
    light(point(-half,.78),point(half,.78),point(half,head),point(-half,head))
    if(eave-head>.1)light(point(-half,head),point(half,head),point(half,eave),point(-half,eave))
    end.box(0,-.92,0,2*half,1.84,.23,brick)
    end.box(0,.32,0,2*half,.93,.094,door)
    for(const j of [-1,0,1])end.box(j*half,head/2,0,.084,head,.122,door)
    for(const y of [.14,.78,head])end.box(0,y,0,2*half,.104,.132,door)
    for(const j of sides)end.box(j*half/2,.45,.048,half-.15,.42,.027,'#486d57')
    f.box(0,base-1.2,k*b,length+.23,2.4,.23,brick)
    f.box(0,base,k*b,length+.28,.085,.29,trim)
    runMoulding(f,{colour:paint,path:[[-k*a,eave-.114,k*b],[k*a,eave-.114,k*b]],
      section:profile().ovolo(.113,.086).astragal(.016).weather(.11,.016).points})
    f.cyl(k*(a-.17),eave/2,k*(b+.13),.044,.044,eave,paint,8)
  }
  const bays=Math.max(1,Math.round(length/2.3))
  for(let i=1;i<bays;i++){
    const x=length*i/bays-a
    if(Math.abs(x)>a-hip)continue
    bar([x,eave,0],[x,top,0],.038)
    bar([x,eave,-b],[x,eave,b],.043)
    for(const k of sides){
      bar([x,eave-.64,k*b],[x,eave,k*(b-.68)],.05)
      bar([x,eave,0],[x,eave+rise*(lantern?.63:.5),k*b*(lantern?.36:.5)],.035)
    }
  }
  finish()
}

export function plantBenches(f,length,width,eave){
  const count=Math.floor(length/1.35),leaf=mouldings(f,90)
  const shades=['#628634','#46713c','#779741','#34592f'].map(c=>new T.Color(c))
  for(const k of sides){
    const z=k*(width/2-.72)
    f.box(0,.53,z,length-.55,.085,.86,'#715034')
    for(let i=0;i<count;i++){
      const x=length*((i+.5)/count-.5),h=(eave-.85)*(.37+.18*(i%4))
      f.box(x,.26,z,.09,.55,.58,'#444939')
      f.cyl(x,.76,z,.254,.157,.38,'#aa6447',8)
      f.cyl(x,.94,z,.28,.28,.072,'#bd7956',8)
      f.cyl(x,.97+h/2,z,.033,.076,h,'#665e34',6)
      for(let j=0;j<9;j++){
        const a=i+j*2.4,u=Math.sin(a),v=Math.cos(a),y=.97+h-.046*j
        const stem=[x,y,z],rib=[x+u*.37,y+.26,z+v*.37],tip=[x+u*.65,y-.07,z+v*.65]
        for(const side of sides){
          const edge=[rib[0]+side*.128*v,rib[1]-.095,rib[2]-side*.128*u]
          const colour=shades[(j+i+(side+1)/2)%4]
          leaf(colour,stem,rib,edge)
          leaf(colour,edge,rib,tip)
        }
      }
    }
  }
}
