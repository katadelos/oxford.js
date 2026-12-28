// Applied work in metres, facing +Z. On a ceiling Y on the drawing
// becomes +Z in plan and positive relief projects down from the soffit.
import {reliefColour} from '../materials.js'
import {loft,samples,sweep} from '../geometry/surfaces.js'
import {patch,mouldings} from '../nearby.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'

const {sin,cos,PI}=Math,tau=2*PI
const ring=(n,r=1)=>samples(n,t=>[r*cos(t*tau),r*sin(t*tau)],true)
const rectangle=(x,y,w,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+v*h/2])

// Construct related details on one drawing, with local rotation and
// scale for each repeated motif. Keep small relief in the masonry batch.
export function carving(f,{x=0,y=0,z=0,size=1,angle=0,ceiling=false,colour='#dcc8a4',range=185,
    transform,scale=1}={}){
  const origin=ceiling?([u,v,d])=>[x+u,y-d,z+v]:([u,v,d])=>[x+u,y+v,z+d]
  function frame(map,k,c){
    const rows=grid=>grid.map(row=>row.map(map))
    function child(x,y,z,scale=1,a=0,shade=1){
      return frame(([u,v,d])=>map([x+scale*(u*cos(a)-v*sin(a)),y+scale*(v*cos(a)+u*sin(a)),z+d*scale]),
        k*scale,reliefColour(c).multiplyScalar(shade))
    }
    function skin(grid,closed=false,smooth=true,caps=false){
      loft(f,c,rows(grid),{closed,smooth,caps,range})
    }
    function tube(path,r,{scale,loop=false,steps=6,twist,section,caps=false}={}){
      const p=path.map(map),[a,b]=p
      const up=Math.abs(a[2]-b[2])>Math.hypot(a[0]-b[0],a[1]-b[1])?[0,1,0]:[0,0,1]
      sweep(f,c,p,(section??ring(steps)).map(([u,v])=>[u*r*k,v*r*k]),
        {up,closed:true,smooth:!section,mitre:false,scale,twist,loop,range,caps})
    }
    function oval(x,y,z,w,h,d,n=10){
      const outline=ring(n)
      skin([-.99,-.7,0,.7,.99].map(t=>outline.map(([u,v])=>{
        const r=Math.sqrt(1-t*t)
        return [x+w*r*u,y+h*t,z+d*r*v]
      })),true,true,true)
    }
    function slab(path,base,depth,bevel=0){
      const draw=mouldings(f,range)
      const {bevel:step,plane}=stoneTrace((c,...points)=>draw(c,...points.map(map)))
      const top=base+depth,inner=bevel?insetContour(path,bevel):path
      step(c,path,base,path,top-bevel)
      if(bevel)step(c,path,top-bevel,inner,top)
      plane(c,top,inner)
      plane(c,base,path)
    }
    function block(x,y,z,w,h,d,b=0){ slab(rectangle(x,y,w,h),z,d,b) }
    // Rows run up from the lower edge. The border returns to the bed
    // so the depth field can be viewed from the side as well as head on.
    function field({heights,width,height,base=0,depth=1,origin=[-width/2,0],warp}){
      const n=heights[0]?.length,m=heights.length
      if(!(n>=2&&m>=2&&width>0&&height>0)||heights.some(row=>row.length!==n||row.some(h=>!Number.isFinite(h))))
        throw Error('Expected a rectangular carving depth grid')
      const grid=heights.map((row,j)=>row.map((h,i)=>{
        const u=i/(n-1),v=j/(m-1)
        const [x,y]=warp?warp(u,v):[origin[0]+width*u,origin[1]+height*v]
        return [x,y,base+h*depth]
      }))
      skin(grid)
      const edge=[...grid[0],...grid.slice(1,-1).map(row=>row.at(-1)),
        ...grid.at(-1).slice().reverse(),...grid.slice(1,-1).reverse().map(row=>row[0])]
      const outline=edge.map(([x,y])=>[x,y])
      const draw=mouldings(f,range)
      for(let i=0;i<edge.length;i++){
        const a=edge[i],b=edge[(i+1)%edge.length]
        const ends=[]
        if(a[2]!==base)ends.push(map([a[0],a[1],base]))
        if(b[2]!==base)ends.push(map([b[0],b[1],base]))
        if(ends.length)draw(c,map(b),map(a),...ends)
      }
      stoneTrace((c,...points)=>draw(c,...points.map(map))).plane(c,base,outline)
      return grid
    }

    // Successive traced boundaries at measured depths. A negative
    // shoulder offset forms an undercut. Matched internal contours make
    // through holes, e.g. the air between a leaf and a curling stem.
    function contour(stations){
      if(stations.length<2)throw Error('Expected two or more relief contours')
      const draw=mouldings(f,range)
      const trace=stoneTrace((c,...points)=>draw(c,...points.map(map)))
      const cuts=stations.map(({path,holes=[],z})=>[path,...holes].map(ring=>ring.map(([x,y])=>[x,y,z])))
      for(let j=1;j<cuts.length;j++){
        if(cuts[j].length!==cuts[0].length)throw Error('Match the holes at each depth')
        for(const [i,row] of cuts[j].entries())skin([cuts[j-1][i],row],true,false)
      }
      for(const {path,z,holes} of [stations[0],stations.at(-1)])trace.plane(c,z,path,holes)
    }
    function tint(colour){
      const next=reliefColour(colour)
      next.finishId??=c.finishId
      return frame(map,k,next)
    }
    return {child,skin,tube,oval,slab,block,field,contour,tint}
  }
  return frame(transform?p=>transform(origin(p)):origin,scale,reliefColour(colour,'ashlar')).child(0,0,0,size,angle)
}

// A sampled field can follow a traced boundary through its UV mapping.
// Use separate patches at sharp ridges where normals should split.
export function relief(f,{point,columns,rows,colour='#ebe0ca',range=185}){
  const grid=samples(rows,v=>samples(columns,u=>point(u,v)))
  patch(f,range)(reliefColour(colour,'ashlar'),grid)
  return grid
}

export function blade(g,{width=.55,curl=.16,lobes=3,veins=true}={}){
  function point(t,u){
    const w=width*(.025+.49*sin(PI*t)**.66*(.83+.17*cos(tau*lobes*(t-.5))))
    return [u*w,t-.11*u*u*sin(PI*t)-Math.max(0,curl-.3)*t**9,
      .028+curl*t**3+(.08*(1-Math.abs(u))+.033*u*u)*sin(PI*t)]
  }
  const n=4*lobes+(veins?4:2),section=veins?[-1,-.46,0,.46,1]:[-1,0,1]
  g.skin(samples(n,t=>section.map(u=>point(t,u))))
  if(!veins)return
  g.tube(samples(8,t=>point(t,0)),.019,{scale:t=>1-.81*t})
  for(const s of [-1,1])for(let j=1;j<=lobes;j++)
    g.tube(samples(3,t=>point((j-.75+.51*t)/lobes,.89*s*t)),.009,{scale:t=>1-.61*t,steps:4})
}

export function leaf(f,o={}){ blade(carving(f,o),o) }

export function crocket(f,o={}){
  const g=carving(f,o)
  g.tube([[0,0,0],[0,.36,.03],[0,.69,.22],[0,.81,.47],[0,.72,.637]],.103,{scale:t=>1-.6*t})
  for(const s of [-1,1])blade(g.child(.025*s,.19,.02,.64,.53*s),{curl:.4,lobes:2})
  blade(g,{curl:.65})
}

export function flower(g,count=8){
  g.oval(0,0,.014,.257,.257,.046,8)
  for(let i=0;i<count;i++)blade(g.child(0,0,.013,.49,tau*i/count),
    {width:5/count,lobes:1,veins:false,curl:.055})
  g.oval(0,0,.096,.115,.108,.107)
  g.tube(ring(14,.118).map(p=>[...p,.114]),.017,{loop:true})
}

export function rosette(f,o={}){ flower(carving(f,o),o.petals) }

function spiral(g,turns=1.35){
  const path=samples(Math.ceil(turns*22),t=>{
    const a=t*tau*turns,r=.465*(1-.94*t)
    return [r*cos(a),r*sin(a),.06+.05*t]
  })
  g.tube(path,.061,{scale:t=>1-.55*t,section:[[-1,-1],[1,-1],[1,.71],[.6,1],[-.6,1],[-1,.71]],caps:true})
  g.oval(0,0,.11,.069,.069,.065)
}
export function scroll(f,o={}){ spiral(carving(f,o),o.turns) }

// Rosace, egg mould and pointed rays cast against the same plaster ground.
export function medallion(f,o={}){
  const g=carving(f,{colour:'#eadfcd',...o})
  g.slab(ring(48,.5),0,.022,.006)
  for(const [r,d] of [[.486,.013],[.416,.012],[.397,.005],[.236,.018]])
    g.tube(ring(48,r).map(p=>[...p,.026]),d,{loop:true})
  for(let i=0;i<32;i++){
    const r=g.child(0,0,.022,1,i*tau/32)
    r.oval(0,.45,.004,.022,.027,.018,7)
    if(!(i%2))blade(r.child(0,.2,.004,.19),{veins:false,lobes:2,curl:.024,width:.62})
  }
  flower(g.child(0,0,.022,.48),10)
}

// Moulded plaster panel in reflected plan. The rectangular border and
// elliptical ribs share the same underside datum as the centre rose.
export function plasterCeiling(f,{width=4.8,depth=3.6,y=1,colour='#eee6d5',rose=1.16}={}){
  colour=reliefColour(colour,'render')
  const g=carving(f,{ceiling:true,y,colour})
  const a=width/2-.28,b=depth/2-.28
  if(Math.min(a,b)<rose*.71)throw Error('Rose exceeds ceiling panel')
  g.block(0,0,-.1,width,depth,.1)
  const rib=[[-1,-.1],[-1,.37],[-.66,.4],[-.43,.92],[0,1.12],[.43,.92],[.66,.4],[1,.37],[1,-.1]]
  for(const d of [.09,.185]){
    const path=rectangle(0,0,width-2*d,depth-2*d).map(([x,z])=>[x,y,z])
    sweep(f,colour,path,rib.map(([u,v])=>[u*.037,v*.048]),{loop:true,closed:true,up:[0,-1,0],range:185})
  }
  for(const k of [1,.91]){
    const path=ring(56).map(([u,v])=>[a*k*u,y,b*k*v])
    sweep(f,colour,path,rib.map(([u,v])=>[u*.035,v*.035]),{loop:true,closed:true,up:[0,-1,0],range:185})
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const t=Math.min(a,b)*.16
    flower(g.child(i*(a-t),j*(b-t),.008,t*1.8),6)
    for(const s of [-1,1])blade(g.child(i*(a-t),j*(b-t),.015,t*2.6,
      s<0?i*PI/2:j>0?PI:0),{curl:.066})
  }
  medallion(f,{ceiling:true,y,size:rose,colour})
}

export function ornamentBand(f,{kind='egg',count=10,width=3,height=.25,depth=.2,...o}={}){
  const g=carving(f,o),step=width/count
  for(let i=0;i<count;i++){
    const b=g.child((i-(count-1)/2)*step,0,0)
    if(kind==='egg'){
      b.oval(0,0,depth*.35,step*.254,height*.44,depth*.65)
      b.tube(samples(12,t=>[step*.36*cos(t*PI),height*(.46-.94*sin(t*PI)),depth*.57*sin(t*PI)**.42]),
        .071*step,{caps:true})
      if(i<count-1)b.slab([[.5,.46],[.614,.19],[.5,-.49],[.386,.19]]
        .map(([x,y])=>[step*x,height*y]),0,depth*.84,step*.025)
    }else if(kind==='dentil')b.block(0,0,0,step*.59,height,depth,.018*step)
    else if(kind==='mutule'){
      b.block(0,height*.16,0,step*.79,height*.68,depth,.024*step)
      for(let j=-2;j<=2;j++)for(let k=1;k<=3;k++)
        b.skin([-.5,-.172].map(y=>ring(8).map(([u,v])=>[step*(j*.15+u*.048),height*y,depth*(k/4+v*.09)])),true,true,true)
    }else throw Error('Unknown ornament band')
  }
}

export function rustication(f,{columns=3,rows=3,width=3,height=1.5,depth=.18,joint=.012,bevel=.04,...o}={}){
  const g=carving(f,o),w=width/columns,h=height/rows
  for(let j=0;j<rows;j++)for(let i=0;i<columns+(j%2);i++){
    const a=Math.max(0,i-(j%2)/2),b=Math.min(columns,i+1-(j%2)/2)
    g.block((a+b)*w/2-width/2,(j+.5)*h,0,(b-a)*w-joint,h-joint,depth,bevel)
  }
}

export function consoleBracket(f,o={}){
  const g=carving(f,o)
  const route=[[.08,.09],[.16,.21],[.28,.24],[.35,.2],[.48,.19],[.64,.31],[.68,.48],[.8,.56],[.91,.52]]
  g.skin(route.map(([y,z])=>[[-.16,y,0],[-.16,y,z],[.16,y,z],[.16,y,0]]),true,false,true)
  for(const s of [-1,1]){
    g.tube(route.map(([y,z])=>[s*.139,y,z]),.028)
    g.skin(samples(27,t=>{
      const a=t*tau*1.34,r=.183*(1-.89*t)
      return [.14,.196].flatMap(x=>[-1,1].map(k=>[s*x,.77+sin(a)*(r+k*.026),.407+cos(a)*(r+k*.026)]))
    }).map(([a,b,c,d])=>[a,b,d,c]),true,false,true)
  }
  g.block(0,.949,0,.49,.102,.653,.019)
  flower(g.child(0,.21,.224,.28),6)
  blade(g.child(0,.32,.18,.58),{curl:.61})
}

function bow(g){
  for(const s of [-1,1]){
    g.skin(samples(16,t=>[-1,0,1].map(u=>[s*(.23*(1-cos(tau*t))+.03),
      .118*sin(tau*t)+.048*u,.11+.049*cos(tau*t)+.027*u*sin(tau*t)])))
    g.skin(samples(12,t=>[-1,0,1].map(u=>[s*(.1+.11*sin(t*PI)+.073*u),
      -.65*t+(.048*Math.abs(u))*t**6,.08+.071*sin(2*tau*t+u*.56)])))
  }
  g.oval(0,0,.133,.1,.103,.083)
}

export function ribbon(f,o={}){ bow(carving(f,o)) }

function cloth(g,{width=2,drop=.52,length=.5,folds=6}){
  g.skin(samples(folds*5,t=>samples(24,u=>{
    const p=sin(PI*u)
    return [(u-.5)*width,-drop*p-length*t*(.12+.88*p),.08+.04*p+.043*cos(t*tau*folds)]
  })))
}

export function drapery(f,o={}){ cloth(carving(f,o),o) }

export function swag(f,{width=2.31,drop=.56,length=.52,folds=6,...o}={}){
  const g=carving(f,o)
  cloth(g,{width,drop,length,folds})
  for(const s of [-1,1]){
    const x=s*width/2
    g.skin(samples(16,t=>samples(12,u=>[x+s*(.12*sin(PI*t)+(.09+.18*t)*(u-.5)),
      -t*(drop+length*.42)+.057*t**3*cos(PI*3*u),.066+.045*sin(6*PI*u+.8*t)])))
    bow(g.child(x,0,.112,width*.178))
  }
}

function wreath(g,{width=2,drop=.56,count=12}){
  const rail=t=>[(t-.5)*width,-drop*sin(t*PI),.16]
  g.tube(samples(count,rail),.044)
  for(let i=0;i<=count;i++){
    const t=i/count,[x,y,z]=rail(t),a=Math.atan2(-PI*drop*cos(PI*t),width)
    const b=g.child(x,y,z,1.46*width/count,a)
    for(const s of [-1,1])blade(b.child(0,0,0,1.04,s*1.78),{veins:false,lobes:2,curl:.18})
    if(!(i%3))flower(b.child(0,0,.05,1.27),6)
    else b.oval(0,0,.07,.41,.31,.33,7)
  }
}

export function garland(f,o={}){ wreath(carving(f,o),o) }

export function festoon(f,{width=2,drop=.54,...o}={}){
  const g=carving(f,o)
  cloth(g,{width,drop,length:width*.21,...o})
  wreath(g,{width,drop,...o})
  for(const s of [-1,1])bow(g.child(s*width/2,0,.14,.23*width))
}

export function reliefSample(f,{style}){
  if(style==='cornice'){
    carving(f).block(0,.425,-.08,3.6,.85,.08)
    ornamentBand(f,{kind:'egg',width:3.6,count:14,y:.152})
    ornamentBand(f,{kind:'dentil',width:3.6,count:21,y:.425,height:.19})
    ornamentBand(f,{kind:'mutule',width:3.6,count:6,y:.665,depth:.42})
  }else if(style==='foliage'){
    leaf(f,{x:-.77,y:.1})
    crocket(f,{y:.1})
    scroll(f,{x:.81,y:.57,size:.8})
  }else if(style==='console')consoleBracket(f,{size:1.56})
  else if(style==='festoon')festoon(f,{y:1.23,width:2.31,drop:.62})
  else if(style==='rustication')rustication(f,{width:2.8,height:1.4})
  else if(style==='swag')swag(f,{y:1.23})
  else if(style==='plaster')plasterCeiling(f)
  else if(style==='medallion')medallion(f,{y:1,size:1.95})
  else throw Error('Unknown relief '+style)
}

// Unlike a height field, the overhanging lip turns back over the body
// of the leaf. Stations are [rise, half span, stand-off, lateral drift].
// The closed back and the return along the edge remain visible below.
export function carvedLeaf(g,{stations=[
  [0,.038,0,0],[.21,.229,.051,.033],[.315,.151,.082,.041],
  [.507,.315,.103,.079],[.568,.207,.134,.088],[.72,.267,.163,.096],
  [.845,.182,.235,.14],[.937,.138,.343,.126],[.87,.056,.419,.1]],
  thickness=.038,veins=true,curl=1}={}){
  const ring=veins?[[-1,0],[-.38,-.021],[0,.079],[.38,-.021],[1,0],[.59,-thickness],[0,-thickness],[-.59,-thickness]]:
    [[-1,0],[0,.077],[1,0],[0,-thickness]]
  const rows=stations.map(([y,w,z,x=0])=>ring.map(([u,d])=>[x+w*u,y,curl*z+d*Math.min(1,w*6)]))
  g.skin(rows,true,true,true)
  if(veins){
    g.tube(rows.map(row=>row[2]),.016,{steps:5,scale:t=>1-.6*t})
    for(const k of [-1,1])for(let i=1;i<stations.length-1;i+=2){
      const a=rows[i-1][2],b=rows[i][2+2*k]
      const m=a.map((x,j)=>(x+b[j])/2)
      m[1]-=.018
      g.tube([a,m,b],.012,{steps:4,scale:t=>1-.72*t})
    }
  }
}

// Pair a forward curl with a smaller leaf sweeping back to the next
// stem. The abbreviated section is useful for long, repeated friezes.
export function acanthusSpray(g,{fine=true,spread=.646,curl=1}={}){
  if(fine){
    for(const sign of [-1,1]){
      carvedLeaf(g.child(.021*sign,0,0,.68,-sign*spread),{curl})
      carvedLeaf(g.child(.026*sign,.05,.047,.5,-sign*(spread+.534)),{curl})
    }
    carvedLeaf(g.child(-.054,0,.031,.806),{curl})
    return
  }
  for(const sign of [-1,1]){
    const leaf=g.child(.012*sign,0,0,.906,-sign*.664,sign>0?.96:1.08)
    carvedLeaf(leaf,{stations:[[0,.055,0],[.23,.278,.027],[.36,.161,.047],
      [.54,.29,.082],[.691,.173,.105],[.805,.119,.175],[.754,.046,.226]],veins:false})
  }
  carvedLeaf(g.child(.023,.075,.022,.711,.207),{veins:false,
    stations:[[0,.044,0],[.28,.172,.092],[.414,.128,.114],[.69,.226,.157],[.82,.089,.27],[.75,.044,.326]]})
}
