import * as T from 'three'

const pi=Math.PI,tau=2*pi
export const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
export const axis={x:[1,0,0],y:[0,1,0],z:[0,0,1]}
export const arc=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
const vec=p=>new T.Vector3(...p)
const different=(p,q)=>p[0]!==q[0]||p[1]!==q[1]||p[2]!==q[2]

// One indexed shell per finish on each independently moving part.
// Keep the rolled edges continuous, duplicating only at a sharp crease.
// A fourth ordinate darkens the beds of grooves and the insides of folds.
export function coachTools(target){
  const tint=new T.Color()
  function sheet(colour,rings,closed=false,loop=false){
    const n=rings[0].length,m=rings.length
    const {vertices,colours,indices}=target(colour,n*m)
    const base=vertices.length/3
    tint.set(colour)
    for(let i=0;i<m;i++){
      for(let j=0;j<n;j++){
        const [x,y,z,f=1]=rings[i][j]
        vertices.push(x,y,z)
        colours.push(f*tint.r,f*tint.g,f*tint.b)
        if(j===n-1&&!closed||i===m-1&&!loop)continue
        const a=base+i*n+j,b=base+(i+1)%m*n+j,d=j===n-1?1-n:1
        // Turned caps converge at the axis. Keep just the fan there.
        if(different(rings[i][j],rings[i][j+d]))indices.push(a,a+d,b)
        if(different(rings[(i+1)%m][j],rings[(i+1)%m][j+d]))indices.push(b,a+d,b+d)
      }
    }
  }
  function turn(c,dir,colour,section,n=24){
    const w=vec(dir).normalize()
    const u=vec(Math.abs(w.y)>.9?axis.x:axis.y).cross(w).normalize()
    const v=w.clone().cross(u)
    sheet(colour,section.map(([h,r,f])=>arc(n,a=>{
      const x=r*Math.cos(a),y=r*Math.sin(a)
      return [c[0]+u.x*x+v.x*y+w.x*h,c[1]+u.y*x+v.y*y+w.y*h,c[2]+u.z*x+v.z*y+w.z*h,f]
    })),true)
  }
  function bar(c,d,r,colour,n=10){
    const t=vec(d).sub(vec(c)),h=t.length()
    turn(c,t.toArray(),colour,[[0,0],[0,r],[h,r],[h,0]],n)
  }
  function ball(c,r,colour,n=12){
    turn(c,axis.y,colour,row(Math.max(6,n>>1),u=>[-r*Math.cos(pi*u),r*Math.sin(pi*u)]),n)
  }
  function ring(c,normal,r,t,colour,n=32,minor=8){
    turn(c,normal,colour,row(minor,u=>[t*Math.sin(u*tau),r+t*Math.cos(u*tau)]),n)
  }
  function pipe(path,r,colour,n=8,m=path.length*3,loop=false){
    const curve=new T.CatmullRomCurve3(path.map(vec),loop)
    const {normals,binormals}=curve.computeFrenetFrames(m,loop)
    const points=curve.getSpacedPoints(m)
    if(loop)points.pop()
    sheet(colour,points.map((p,i)=>arc(n,a=>p.clone()
      .addScaledVector(normals[i],r*Math.cos(a))
      .addScaledVector(binormals[i],r*Math.sin(a)).toArray())),true,loop)
  }
  return {sheet,turn,bar,ball,ring,pipe}
}
