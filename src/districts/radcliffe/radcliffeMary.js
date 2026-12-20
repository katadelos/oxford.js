import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {portals} from '../../architecture/portal.js'
import {facingDepth} from '../../core/facade.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {churchGlass} from './maryGlass.js'

// St Mary the Virgin. The 25-inch plan fixes the tower and the west and south
// walls. Local X follows the nave east, Z points across it towards the High.
// EA surface minus terrain and three Earth views give the stepped roof levels.
// The north elevation follows the Radcliffe Square view by David Iliff, the
// south porch the early postcard and detail photographs on Oxford History.
export function radcliffeMary(){
  const s=site(0,0,607,220.5,-.218)
  const pi=Math.PI,sides=[-1,1]
  const wall='#c7b38f',trim='#e2cfa9',old='#af9c80',recess='#85755e',glass='#343c3e'
  const lead='#7a7e7e',oak='#4e3928',iron='#35312c',gilt='#d9b568',fresh='#d2c4ac'
  const face=(x,z,a=0)=>placed(s,x,z,a,0)
  const vertices=[],colors=[]
  const stained=churchGlass(),portal=portals({stone:old,trim})
  function street(id,f,width,depth,eaves,tint=wall){
    return building(f,{id:'st-mary/'+id,period:1900,width,depth,eaves,wall:material('ashlar',tint),
      source:'OS 25-inch, EA DSM, Oxford History, The High, St Mary the Virgin c.1900 and south porch.',
      inferred:'Stone profiles, carving and painted glass design.'})
  }

  // Faceted pointed lights share one mesh. Their projecting hoods, reveals
  // and the cusps at the heads of the lights cast independent shadows.
  function glassPanel(f,points,depth,color){
    const c=new T.Color(color)
    for(let i=1;i<points.length-1;i++)for(const j of [0,i,i+1]){
      const [u,y]=points[j],[x,z]=f.point(u,depth)
      vertices.push(x,y,z)
      colors.push(c.r,c.g,c.b)
    }
  }
  function arch(x,y,w,rise){
    const arc=[]
    const r=rise*rise/w+w/4,angle=Math.asin(rise/r)
    for(let i=-6;i<=6;i++){
      const a=(1-Math.abs(i)/6)*angle
      arc.push([x+Math.sign(i)*(w/2-r+r*Math.cos(a)),y+r*Math.sin(a)])
    }
    return arc
  }
  function mould(f,points,d,t,c){
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[X,Y]=points[i]
      f.beam(x,y,d,X,Y,d,t,c)
    }
  }
  function light(f,x,y,w,h,n,rise=w*.53,options={}){
    if(!f.opening)return leaded(f,x,y,w,h,n,rise,options)
    f.opening({id:options.id,kind:'pointed',x,y:y+h/2,width:w,height:h,rise,
      lights:n,rows:Math.round(h/.35),bars:options.bar?1:0,panel:options.panel},o=>{
      leaded(f,o.x,o.y-o.height/2,o.width,o.height,o.lights,o.rise,options,o.depth)
    })
  }
  function leaded(f,x,y,w,h,n,rise,{color=glass,bar=false,panel,triplet},depth=.035){
    const spring=y+h-rise,l=x-w/2,r=x+w/2
    const head=arch(x,spring,w,rise)
    const outline=[[l,y],...head,[r,y]]
    if(depth<0){
      // Close the shoulders of the rectangular cut against the exact
      // painted outline. The spring and cusps follow that same curve.
      for(const k of sides){
        const arc=k>0?head.slice(6):head.slice(0,7).reverse()
        glassPanel(f,[[x+k*w/2,y+h],...arc],0,wall)
      }
    }
    if(panel)stained.add(f,outline,x,y,w,h,panel,triplet,depth)
    else glassPanel(f,outline,.035,color)
    mould(f,outline,.09,.21,old)
    mould(f,outline,.196,.103,trim)
    mould(f,arch(x,spring,w+.42,rise+.22),.15,.126,trim)
    f.box(x,y-.087,.127,w+.56,.18,.44,trim)
    for(const k of sides)f.box(x+k*(w/2+.21),spring-.09,.16,.2,.25,.26,trim)
    if(!n)return
    const pitch=w/n,base=spring-Math.min(.65,pitch*.64)
    // Spring each sub-light into the actual two-centred arch, including
    // the outer pair where the head turns sharply up from the jamb.
    const radius=rise*rise/w+w/4
    const crown=u=>spring+Math.sqrt(radius*radius-(Math.abs(u-x)+radius-w/2)**2)
    for(let i=0;i<n;i++){
      const a=l+i*pitch,b=a+pitch,m=a+pitch/2
      const top=crown(a)
      if(i)f.box(a,(y+top)/2,.13,.104,top-y,.19,trim)
      mould(f,[[a,base],[a+.13*pitch,base+.32*pitch],[m,base+.59*pitch],
        [b-.13*pitch,base+.32*pitch],[b,base]],.138,.081,trim)
      const cap=crown(m),fork=base+.56*pitch
      if(cap>fork){
        f.box(m,(fork+cap)/2,.101,.055,cap-fork,.112,trim)
        for(const k of sides){
          const u=m+k*pitch*.448,Y=Math.min(crown(u),fork+pitch*.59)
          if(Y>fork)f.beam(m,fork,.128,u,Y,.128,.061,trim)
        }
      }
      if(h>3&&color===glass){
        for(let j=1;j<4;j++)f.box(a+pitch*j/4,(base+y)/2,.05,.02,base-y,.023,iron)
      }
    }
    if(bar)f.box(x,y+h*.46,.154,w,.135,.22,trim)
    if(color===glass)for(let v=y+.73;v<base;v+=.77)f.box(x,v,.064,w,.034,.047,iron)
  }
  function door(f,x,y,w,h){
    f.box(x,y+(h-w*.68)/2,.112,w,h-w*.68,.137,oak)
    light(f,x,y,w,h,0,w*.68,{color:oak})
    for(let i=-3;i<4;i++){
      const length=h-w*.45-Math.abs(i)*.12
      f.box(x+i*w/8,y+length/2,.189,.022,length,.03,iron)
    }
    for(const k of sides){
      for(const j of [.58,1.76])f.box(x+k*w*.303,y+j,.201,w*.32,.069,.07,iron)
      f.ball(x+k*.17,y+1.18,.215,.059,.074,.061,gilt)
    }
  }
  function pinnacle(f,x,y,z,h,r=.25,c=trim){
    f.box(x,y+h*.13,z,1.21*r,h*.26,1.21*r,c,pi/4)
    f.box(x,y+h*.26,z,1.68*r,.124,1.68*r,c,pi/4)
    f.cyl(x,y+h*.61,z,.04*r,r,.71*h,c,4,0,0,pi/4)
    for(let i=1;i<=5;i++){
      const t=i/6
      f.box(x,y+h*(.26+.7*t),z,r*(2.15-1.58*t),r*.48,r*(2.15-1.58*t),c,pi/4)
    }
    f.ball(x,y+h*.986,z,r*.33,r*.64,r*.33,c)
  }
  function buttress(f,x,h,projection=.77){
    for(const [a,b,d] of [[-.6/h,.27,1],[.27,.65,.79],[.65,1,.54]]){
      f.box(x,h*(b+a)/2,projection*d/2,.64,(b-a)*h,projection*d,wall)
      f.box(x,h*b,projection*d/2,.76,.158,projection*d+.16,trim,0,0,.16)
    }
    f.obstacle(x,projection/2,.64,projection)
  }
  function parapet(f,width,y,n){
    f.box(0,y-.12,.06,width,.22,.49,recess)
    f.box(0,y,.06,width,.145,.57,trim)
    f.box(0,y+.29,-.036,width,.51,.28,wall)
    const step=width/n
    for(let i=0;i<n;i++){
      const x=(i+.5)*step-width/2
      f.box(x,y+.76,-.03,step*.51,.48,.3,wall)
      f.box(x,y+.993,-.03,step*.56,.093,.38,trim)
      f.box(x,y+.72,.126,step*.245,.34,.04,old)
      f.box(x,y+.48,.156,step*.54,.105,.18,trim)
    }
  }
  function body(x0,x1,z0,z1,h,c=wall,id){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0
    let front
    if(id){
      const streetFace=face(x,z1)
      const model=street(id,streetFace,w,d,h,c)
      s.box(x,h/2-.48,z-facingDepth/2,w,h+.96,d-facingDepth,material('ashlar',c))
      front=model.elevation('street',streetFace,{base:-.96,skin:true})
    }else s.box(x,h/2-.48,z,w,h+.96,d,c)
    s.block(x,z,w,d)
    s.box(x,.48,z,w+.22,.9,d+.23,old)
    s.box(x,.94,z,w+.31,.155,d+.32,trim)
    s.box(x,h-.17,z,w+.35,.32,d+.38,trim)
    return front
  }
  function roof(x0,x1,z0,z1,h,rise){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0
    for(const k of sides){
      const a=k*Math.atan2(rise,d/2),depth=Math.hypot(d/2,rise)
      s.box(x,h+rise/2,z+k*d/4,w,.127,depth+.08,lead,0,0,a)
      for(let i=x0+.55;i<x1;i+=.81)s.box(i,h+rise/2+.07,z+k*d/4,.039,.052,depth,lead,0,0,a)
      s.gable(x+k*(w/2-.09),h,z,.2,rise,d,wall)
    }
    s.box(x,h+rise,z,w,.15,.19,lead)
  }

  // Six bays, a distinct lean-to roof to either aisle, and an uncrenellated
  // chancel with five much taller transomed windows on each flank.
  const west=-27.35,cross=3.2,east=25.12
  const bay=(cross-west)/6
  const nave=body(west,cross,8.55,17.45,14.48,wall,'nave')
  roof(west,cross,8.55,17.45,14.48,1)
  const chancel=body(cross,east,8.64,17.55,13.71,'#bfac8c','chancel')
  roof(cross,east,8.64,17.55,13.71,1.13)
  for(const k of sides){
    const a=k===1?0:pi
    const z=k===1?22.21:3.6,inner=13+k*4.45
    const top=k>0?nave:face((west+cross)/2,inner,a)
    const side=body(west,cross,Math.min(z,inner),Math.max(z,inner),8.04,wall,k>0?'south-aisle':null)
    const aisle=side??face((west+cross)/2,z,a)
    s.box((west+cross)/2,8.49,(inner+z)/2,cross-west,.15,Math.hypot(inner-z,.94),lead,0,0,k*Math.atan2(.94,Math.abs(inner-z)))
    for(const x of [west,cross])s.gable(x+(x===west?.1:-.1),8.04,inner,.2,.96,2*Math.abs(inner-z),wall)
    parapet(top,cross-west,14.52,29)
    parapet(aisle,cross-west,8.05,28)
    for(let i=0;i<=6;i++){
      const u=k*(i-3)*bay,m=u+k*bay/2
      pinnacle(top,u,14.61,.08,3.04,.29)
      if(k>0||i<=1){
        buttress(aisle,u,8.18)
        pinnacle(aisle,u,8.13,.22,2.78,.32)
      }
      if(i===6)continue
      if(k>0||i<5)light(top,m,9.79,3.38,4.02,4,1.77,{id:'bay-'+i,panel:'clerestory'})
      if(k>0&&i===1)portal(aisle,{id:'porch-door',x:m,width:2.05,height:4.09,spring:2.74})
      else if(k>0&&i===5){
        light(aisle,m,4.42,2.53,3.08,3,1.27,{id:'east',panel:'choir'})
        portal(aisle,{id:'east-door',x:m,width:1.4,height:3.24,spring:2.29})
      }else if(k>0||i===0)light(aisle,m,2.06,3.14,5.31,4,1.6,{id:'bay-'+i,panel:i===4?'south':'aisle'})
    }
    const choir=k>0?chancel:face((cross+east)/2,8.64,a),step=(east-cross)/5
    choir.box(0,14.07,-.08,east-cross,.78,.31,wall)
    choir.box(0,14.46,-.08,east-cross,.17,.46,trim)
    for(let i=0;i<=5;i++){
      const x=(i-2.5)*step
      if(k>0)buttress(choir,x,14.25,1.09)
      else choir.box(x,11.82,.14,.47,5.26,.42,wall)
      pinnacle(choir,x,14.17,.15,2.86)
      if(i<5)light(choir,x+step/2,k>0?3.38:6.63,2.79,k>0?9.02:5.77,3,1.58,
        {id:'bay-'+i,panel:'choir',bar:true,triplet:i===1?0:i===3?4:undefined})
    }
  }
  const westEnd=face(west,13,-pi/2),eastEnd=face(east,13.095,pi/2)
  for(const k of sides){
    buttress(westEnd,k*4.2,14.45,.9)
    light(westEnd,k*6.94,2,3.21,5.43,4,1.64,{panel:'aisle'})
    buttress(eastEnd,k*4.13,14.32,.86)
  }
  light(westEnd,0,4.65,6.05,9.13,7,3.08,{panel:'west'})
  parapet(westEnd,8.88,14.54,9)
  door(westEnd,0,.24,2.65,3.94)
  light(eastEnd,0,3.08,6.21,10.92,7,3.16,{panel:'east',bar:true})
  for(const k of sides)eastEnd.beam(0,15.18,.12,k*4.46,14.33,.12,.26,trim)

  // Adam de Brome chapel and the Old Congregation House flank the tower.
  // Keep the small court between the latter, the vestry and the choir open.
  body(-18.16,-4.1,-3.3,3.71,8.66,'#bdaa88')
  roof(-18.16,-4.1,-3.3,3.71,8.66,.72)
  const chapel=face(-11.13,-3.3,pi)
  for(const x of [-3.36,2.15])light(chapel,x,2.08,3.69,5.4,4,1.87,{panel:'clerestory'})
  door(chapel,5.53,.27,1.64,3.44)
  for(const x of [-5.99,-.51,4.78]){
    buttress(chapel,x,8.65)
    pinnacle(chapel,x,8.67,.15,2.8,.29)
  }
  parapet(chapel,14.06,8.68,14)
  const chapelEnd=face(-18.16,.205,-pi/2)
  light(chapelEnd,0,2.08,4.38,5.4,5,2.22)
  parapet(chapelEnd,7.01,8.68,7)
  body(4.1,22.7,-3.62,4.08,9.13,'#bfa987')
  roof(4.1,22.7,-3.62,4.08,9.13,.95)
  body(4.1,9.03,4.08,8.64,8.42)
  body(16.99,23.68,4.08,8.64,8.35)
  roof(16.99,23.68,4.08,8.64,8.35,.58)
  roof(4.1,9.03,4.08,8.64,8.42,.65)
  const house=face(22.7,-3.62,pi)
  for(let i=0;i<3;i++){
    const x=2.43+4.72*i
    light(house,x,3.04,3.33,4.98,4,1.67)
    house.box(x,1.873,.061,1.93,1.28,.137,glass)
    for(const k of [-1,0,1])house.box(x+.89*k,1.873,.146,.125,1.46,.19,trim)
    house.box(x,2.53,.13,2.13,.15,.31,trim)
    buttress(house,x-2.23,8.79,.74)
  }
  buttress(house,14.29,8.79,.74)
  house.cyl(16.21,6.62,.09,.67,.67,.16,trim,8,0,pi/2)
  house.box(16.21,6.62,.193,.73,.73,.08,recess,0,pi/4)
  const catte=face(22.7,.23,pi/2)
  light(catte,0,3.08,3.73,5.53,4,1.94)
  door(catte,0,.07,1.48,2.66)
  for(const k of sides)buttress(catte,k*3.31,8.9)
  light(face(23.68,6.36,pi/2),0,2.16,2.7,5.17,3)
  s.box(12.91,10.1,.22,1.31,2.53,.81,old)
  s.box(12.91,11.41,.22,1.58,.23,1.12,trim)

  tower()
  porch()
  const panes=new T.BufferGeometry()
  panes.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  panes.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  panes.computeVertexNormals()
  const windows=new T.Mesh(panes,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  windows.receiveShadow=true
  s.add(windows)
  s.add(stained.mesh())

  function figure(f,x,y,z,size,child=false){
    f.cyl(x,y+size*.39,z,size*.118,size*.181,size*.78,trim,9)
    f.ball(x,y+size*.7,z,size*.16,size*.137,size*.126,fresh)
    f.ball(x,y+size*.896,z,size*.091,size*.11,size*.102,trim)
    for(const k of sides)f.beam(x+k*.137*size,y+.73*size,z,x+k*.04*size,y+.5*size,z+.15*size,.092*size,fresh)
    if(child){
      f.ball(x+.18*size,y+.58*size,z+.12*size,size*.103,size*.134,size*.085,fresh)
      f.ball(x+.18*size,y+.75*size,z+.12*size,size*.073,size*.076,size*.074,trim)
    }
  }
  function clock(f){
    const y=26.05
    const point=(i,r)=>[Math.sin(i)*r,y+Math.cos(i)*r]
    for(const r of [1.06,.666]){
      const ring=Array.from({length:37},(_,i)=>point(i*pi/18,r))
      mould(f,ring,.53,r>1?.093:.048,iron)
    }
    for(let i=0;i<12;i++){
      const a=i*pi/6
      mould(f,[point(a,.69),point(a,1.03)],.548,.051,gilt)
      for(const k of sides)mould(f,[point(a+k*.046,.71),point(a+k*.022,.997)],.548,.034,gilt)
    }
    mould(f,[point(-.88,.7),[0,y],point(1.05,.95)],.602,.067,iron)
    f.ball(0,y,.639,.109,.109,.083,gilt)
  }

  function tower(){
    // 90 ft tower, 101 ft octagonal spire including the vane. The 1 m
    // surface raster misses the last metres of taper. The corner figures
    // and inner pinnacles show the post-Jackson restoration arrangement.
    body(-4.1,4.1,-4.16,4.16,26.26,'#c2ac87')
    const north=face(0,-4.16,pi)
    for(let i=0;i<7;i++){
      const d=3.56-i*.425
      north.box(0,.074*i-.21,d/2,i<2?4.83:8.41,.78+.148*i,d,old)
    }
    north.obstacle(0,1.29,8.21,2.58)
    north.footprint(0,1.23,8.34,2.46)
    door(north,0,1.064,2.61,3.03)
    light(north,0,4.35,3.39,6.31,2,2.29)
    for(const k of sides){
      north.cyl(k*.72,8.12,.226,.38,.38,.119,recess,12,0,pi/2)
      north.cyl(k*.72,8.12,.299,.28,.28,.05,glass,12,0,pi/2)
    }
    for(let j=0;j<4;j++){
      const a=j*pi/2,f=face(4.1*Math.sin(a),4.16*Math.cos(a),a)
      light(f,0,14.64,2.88,9.14,3,2.14,{color:'#494139'})
      for(let i=0;i<15;i++)for(const k of [-1,0,1])
        f.box(k*.96,18.63+i*.153,.095,.835,.083,.106,old,0,0,.27)
      for(let i=0;i<3;i++)f.box(0,14.21+.142*i,.21,3.61-i*.198,.16,.67-.145*i,recess)
      for(const k of sides){
        for(const [low,high,d] of [[-.5,6.95,1.54],[6.95,11.9,1.32],[11.9,16.6,1.09],
                                   [16.6,21.54,.91],[21.54,26.12,.71]]){
          f.box(k*3.41,(high+low)/2,d/2,1.29,high-low,d,wall)
          f.box(k*3.41,high,d/2,1.38,.18,d+.13,high===26.12?trim:recess,0,0,.13)
        }
        f.obstacle(3.41*k,.77,1.29,1.54)
        f.box(k*3.42,26.51,.34,1.5,.83,1.14,old)
        f.box(k*3.42,26.97,.34,1.6,.16,1.22,trim)
      }
      f.box(0,26.54,.032,8.42,.73,.41,old)
      for(const y of [26.21,26.94])f.box(0,y,.076,8.57,.15,.56,trim)
      for(let i=-4;i<=4;i++){
        const x=i*.59
        for(const k of sides)f.ball(x+k*.098,26.451,.238,.133,.125,.045,recess)
        f.ball(x,26.643,.238,.133,.125,.045,recess)
      }
      if(!(j%2))clock(f)
      // Tall lucarnes against alternate faces of the broach.
      f.box(0,29.44,-.8,1.99,5.34,1.31,old)
      f.gable(0,32.11,-.8,1.32,2.38,1.99,old,pi/2)
      const opening=placed(f,0,-.14,0,0)
      // Use the church's coordinates for the batched glazing.
      const [X,Z]=f.point(0,-.14)
      light(face(X,Z,a),0,27.19,1.47,5.7,2,1.42,{bar:true})
      for(const k of sides){
        opening.box(k*.97,29.6,0,.204,5.54,.33,trim)
        opening.beam(k*1.03,32.17,.062,0,34.63,.062,.21,trim)
        pinnacle(opening,k*1.02,32,.071,1.65,.2,fresh)
      }
      pinnacle(f,0,34.27,-.14,.85,.18)
    }
    // Twelve canopied figures, three on the outside of each corner.
    for(const i of sides)for(const k of sides){
      s.box(i*3.49,29.03,k*3.49,1.48,4.17,1.48,wall)
      const a=Math.atan2(i,k)
      for(const da of [-pi/4,0,pi/4]){
        const b=a+da
        const f=face(i*3.43+Math.sin(b)*1.01,k*3.43+Math.cos(b)*1.01,b)
        f.box(0,28.57,-.13,1.21,3.12,.53,recess)
        f.box(0,27.12,.115,1.29,.21,.87,trim)
        f.gable(0,30.12,-.06,.69,1.96,1.28,fresh,pi/2)
        figure(f,0,27.24,.347,2.15)
        for(const t of sides){
          f.box(t*.558,28.67,.35,.14,3.1,.25,fresh)
          f.beam(t*.643,30.16,.356,0,32.09,.356,.153,trim)
          for(let n=0;n<4;n++)f.ball(t*(.635-.144*n),30.21+n*.437,.37,.117,.142,.141,trim)
        }
        pinnacle(f,0,31.91,-.02,2.19,.32,fresh)
      }
      s.cyl(2.82*i,30.88,2.82*k,.7,.81,8.1,old,8)
      for(let j=0;j<8;j++){
        const b=j*pi/4
        s.cyl(2.82*i+.719*Math.sin(b),31.73,2.82*k+.719*Math.cos(b),.077,.077,6.61,trim,6)
      }
      pinnacle(s,2.82*i,34.51,2.82*k,5.21,.89,fresh)
    }
    s.cyl(0,41.44,0,.141,3.856,30.39,'#a39179',8,0,0,pi/8)
    for(let i=0;i<8;i++){
      const a=(i+.5)*pi/4,c=Math.cos(a),t=Math.sin(a)
      s.beam(t*3.856,26.24,c*3.856,t*.141,56.634,c*.141,.102,trim)
    }
    s.ball(0,56.74,0,.219,.217,.219,gilt)
    s.cyl(0,57.43,0,.034,.042,1.45,iron,8)
    s.box(0,57.83,0,.87,.059,.049,iron)
    s.ball(.221,58.04,0,.261,.113,.041,gilt)
  }

  // Nicholas Stone's projecting porch. The passage through the arch remains
  // clear up to the church doors. A pair of spiral shafts carries the scrolls.
  function porch(){
    const u=west+bay*1.5
    const plane=face(u,24.82)
    const f=street('south-porch',plane,5.22,2.67,8.57).elevation('front',plane)
    f.part('arch',{kind:'passage',x:0,y:2.505,width:3.07,height:5.01,spring:3.45})
    f.footprint(0,-1.21,5.22,2.67)
    f.box(0,.057,-1.29,5.46,.34,2.74,old)
    f.box(0,5.61,-1.28,5.34,1.15,2.73,old)
    f.box(0,6.24,-1.28,5.61,.164,2.87,lead)
    const curve=new T.CatmullRomCurve3(Array.from({length:61},(_,j)=>{
      const a=j*pi/6
      return new T.Vector3(.095*Math.cos(a),1.56+3.55*j/60,.095*Math.sin(a))
    }))
    const spiralShaft=new T.TubeGeometry(curve,136,.157,10,false)
    for(const k of sides){
      const x=k*2.08
      f.box(x,2.52,-1.28,1.09,5.13,2.74,wall)
      f.obstacle(x,-1.27,1.09,2.77)
      f.box(x,.72,.19,1,1.49,.94,old)
      for(const y of [.28,1.32,1.47,5.19,5.49,6.06,6.21])f.box(x,y,.196,1.21,.131,1.073,trim)
      f.cyl(x,3.31,.32,.167,.195,3.64,trim,14)
      const shaft=new T.Mesh(spiralShaft,new T.MeshLambertMaterial({color:trim}))
      shaft.position.set(x,0,.32)
      shaft.castShadow=shaft.receiveShadow=true
      f.add(shaft)
      for(let i=0;i<8;i++){
        const a=i*pi/4
        f.ball(x+Math.cos(a)*.268,5.184,.325+Math.sin(a)*.268,.121,.235,.121,old)
      }
      const spiral=[]
      for(let i=0;i<=33;i++){
        const a=i*.224+.17,r=1.32-i*.038
        spiral.push([k*(1.092+r*Math.cos(a)),6.77+r*Math.sin(a)])
      }
      mould(f,spiral,.27,.192,trim)
      mould(f,spiral,.066,.34,old)
      f.box(k*.53,7.06,.28,.189,2.13,.27,trim)
      f.beam(k*.83,8.19,.39,0,8.62,.39,.156,trim)
      pinnacle(f,k*2.44,6.31,.13,.87,.22)
    }
    for(let i=0;i<3;i++){
      const arc=arch(0,3.453,3.073+i*.29,1.56+i*.15)
      mould(f,arc,.13,.202,i===1?old:trim)
      for(const k of sides)f.box(k*(1.535+i*.145),1.795,.139,.191,3.38,.289,trim)
    }
    // Inner vault and stone spandrels under the projecting cornice.
    for(let i=0;i<18;i++){
      const a=(i+.5)*pi/18
      f.box(Math.cos(a)*1.62,3.46+1.62*Math.sin(a),-1.251,.32,.197,2.63,old,0,a-pi/2)
    }
    for(const k of sides){
      const points=arch(0,3.45,3.07,1.56)
      const arc=k>0?points.slice(6):points.slice(0,7).reverse()
      glassPanel(f,[[k*1.535,5.1],...arc],.084,wall)
    }
    f.box(0,5.57,.28,1.24,.35,.5,trim)
    f.box(0,6.898,.095,1.06,2.29,.249,recess)
    f.box(0,8.113,.261,1.5,.18,.73,trim)
    f.gable(0,8.15,.21,.376,.42,1.42,old,pi/2)
    figure(f,0,5.78,.37,1.94,true)
  }
}
