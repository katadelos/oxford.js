// Projective constructions use homogeneous points, including vanishing points at infinity.
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
export const cartesian=([x,y,w])=>[x/w,y/w]
const point=([x,y])=>[x,y,1]
export function vanishing(quad){
  const p=quad.map(point)
  return [0,1].map(i=>cross(cross(p[i],p[i+1]),cross(p[i+2],p[(i+3)%4])))
}
export function validQuad(q){
  return q.every((p,i)=>{
    const [a,b,c]=cross(point(p),point(q[(i+1)%4]))
    const [x,y]=q[(i+2)%4]
    return a*x+b*y+c>1
  })
}
// Preserve two opposing anchors. Intersect rays in each dominant direction.
export function fitDirections(q,[h,v]){
  const ray=(i,j)=>cartesian(cross(cross(point(q[0]),i),cross(point(q[2]),j)))
  return [q[0],ray(h,v),q[2],ray(v,h)]
}
// Unit square -> photograph. The two projective terms recover perspective foreshortening.
export function mapping([[x,y],[r,s],[u,v],[l,b]]){
  const dx=x-r+u-l,dy=y-s+v-b,det=(r-u)*(b-v)-(l-u)*(s-v)
  const g=(dx*(b-v)-dy*(l-u))/det,h=(dy*(r-u)-dx*(s-v))/det
  return [r*(1+g)-x,l*(1+h)-x,x,s*(1+g)-y,b*(1+h)-y,y,g,h]
}
export function rectify(image,quad,rect){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const w=canvas.width=image.width,h=canvas.height=image.height
  ctx.drawImage(image,0,0)
  const pixels=ctx.getImageData(0,0,w,h).data
  const scale=1900/Math.max(rect[2],rect[3])
  const W=canvas.width=Math.max(1,Math.round(rect[2]*scale))
  const H=canvas.height=Math.max(1,Math.round(rect[3]*scale))
  const out=ctx.createImageData(W,H)
  const [a,b,c,d,e,f,g,k]=mapping(quad)
  for(let j=0;j<H;j++){
    const v=(j+.5)/H
    for(let i=0;i<W;i++){
      const u=(i+.5)/W,t=1/(g*u+k*v+1)
      const x=(a*u+b*v+c)*t-.5,y=(d*u+e*v+f)*t-.5
      if(x<0||x>=w-1||y<0||y>=h-1)continue
      const X=x|0,Y=y|0,fx=x-X,fy=y-Y
      for(let n=0;n<4;n++){
        const p=4*(Y*w+X)+n,r=p+w*4
        out.data[4*(j*W+i)+n]=(1-fy)*((1-fx)*pixels[p]+fx*pixels[p+4])+fy*((1-fx)*pixels[r]+fx*pixels[r+4])
      }
    }
  }
  ctx.putImageData(out,0,0)
  return canvas
}
// Gradient-directed Hough transform with non-maximum suppression in centred coordinates.
export function detect({data,width:w,height:h},scale=1){
  const lum=new Float32Array(w*h)
  for(let i=0;i<w*h;i++)lum[i]=(data[4*i]+2*data[4*i+1]+data[4*i+2])/4
  const R=Math.ceil(Math.hypot(w,h)/2)+1
  const bins=Array.from({length:180},(_,i)=>({
    a:Math.cos(i*Math.PI/180),b:Math.sin(i*Math.PI/180),votes:new Uint32Array(2*R)
  }))
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const p=y*w+x
    const gx=lum[p+1]-lum[p-1],gy=lum[p+w]-lum[p-w]
    if(gx*gx+gy*gy<22**2)continue
    const angle=Math.round(Math.atan2(gy,gx)*180/Math.PI)
    for(let k=-5;k<=5;k++){
      const {a,b,votes}=bins[(angle+k+360)%180]
      votes[Math.round((x-w/2)*a+(y-h/2)*b)+R]++
    }
  }
  const peaks=[]
  for(const {a,b,votes} of bins)for(let i=0;i<votes.length;i++){
    if(votes[i]>Math.max(10,Math.min(w,h)*.055))peaks.push({a,b,r:i-R,weight:votes[i]})
  }
  const result=[]
  for(const horizontal of [true,false]){
    const lines=[]
    for(const {a,b,r,weight} of peaks.filter(p=>Math.abs(horizontal?p.a:p.b)<.64).sort((x,y)=>y.weight-x.weight)){
      if(lines.some(l=>Math.abs(l.a*b-l.b*a)<.048&&Math.abs(l.r-Math.sign(a*l.a+b*l.b)*r)<6))continue
      lines.push({a,b,r,weight,line:[a,b,(r+a*w/2+b*h/2)/-scale]})
      if(lines.length>=26)break
    }
    // Vote for intersections by angular agreement with the ray from each line's midpoint.
    let best=0,vp,inliers=[]
    for(const [i,p] of lines.entries())for(const q of lines.slice(i+1)){
      if(Math.abs((horizontal?p.r/p.b:p.r/p.a)-(horizontal?q.r/q.b:q.r/q.a))<(horizontal?h:w)*.14)continue
      const [x,y,z]=cross(p.line,q.line)
      const group=lines.filter(({line:[a,b,c],r})=>{
        const dist=Math.hypot(x-(w/2+r*a)*z/scale,y-(h/2+r*b)*z/scale)
        return Math.abs(a*x+b*y+c*z)<.034*dist
      })
      const score=group.reduce((s,l)=>s+l.weight,0)
      if(score>best){best=score;vp=[x,y,z];inliers=group}
    }
    result.push({vp,lines:inliers.map(l=>l.line)})
  }
  return result
}

// Fit a roof plane y = a*x + b*depth + c in metres. Seed from a fixed sample
// of triples so a chimney, or a few points beyond a gable, do not set the rake.
function plane(points){
  let X=0,D=0,Y=0
  for(const [x,d,y] of points){X+=x;D+=d;Y+=y}
  X/=points.length;D/=points.length;Y/=points.length
  let xx=0,dd=0,xd=0,xy=0,dy=0
  for(const [x,d,y] of points){
    xx+=(x-X)**2
    dd+=(d-D)**2
    xd+=(x-X)*(d-D)
    xy+=(x-X)*(y-Y)
    dy+=(d-D)*(y-Y)
  }
  const det=xx*dd-xd*xd
  if(!(det>.01))return
  const a=(xy*dd-dy*xd)/det,b=(dy*xx-xy*xd)/det
  return {a,b,c:Y-a*X-b*D}
}
function residual({a,b,c},[x,d,y]){
  return Math.abs(y-(a*x+b*d+c))
}
export function roofFit(cells,[u,v,w,h]){
  const points=cells.filter(([x,d])=>(x-u)*(x-w)<=0&&(d-v)*(d-h)<=0)
  if(points.length<6||Math.min(Math.abs(u-w),Math.abs(v-h))<1)return
  const pick=n=>points.length<=n?points:Array.from({length:n},(_,i)=>points[Math.floor((i+.5)*points.length/n)])
  const anchors=pick(17),test=pick(300)
  const tolerance=.35
  let selected,score=0
  for(let i=0;i<anchors.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
    const p=plane([anchors[i],anchors[j],anchors[k]])
    if(!p)continue
    const votes=test.reduce((sum,t)=>sum+Math.max(0,tolerance-residual(p,t)),0)
    if(votes>score){selected=p;score=votes}
  }
  if(!selected)return
  let group
  for(let i=0;i<3;i++){
    group=points.filter(t=>residual(selected,t)<=tolerance)
    if(group.length<6||group.length<points.length*.5)return
    selected=plane(group)
    if(!selected)return
  }
  const errors=group.map(t=>residual(selected,t)).sort((a,b)=>a-b)
  const mid=Math.floor(errors.length/2)
  return {...selected,count:group.length,total:points.length,tolerance,
    pitch:Math.atan(Math.hypot(selected.a,selected.b))*180/Math.PI,
    median:(errors[mid]+errors[errors.length-mid-1])/2}
}
export function ridgeLine(p,q){
  if(!p||!q||Math.abs(p.b-q.b)<.05)return
  const depth=(q.c-p.c)/(p.b-q.b),slope=(q.a-p.a)/(p.b-q.b)
  return {depth,slope,angle:Math.atan(slope)*180/Math.PI,height:p.c+p.b*depth,rise:p.a+p.b*slope}
}
