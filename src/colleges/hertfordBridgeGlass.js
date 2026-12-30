import {sill,eave} from './hertfordBridgeSection.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {material,reliefColour} from '../architecture/materials.js'
import {insetContour,stoneTrace} from '../architecture/stoneTrace.js'
import {sides,pi} from '../architecture/range.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {profile} from '../architecture/geometry/moulding.js'

const clipsham=reliefColour('#e4d2ac','ashlar'),iron=reliefColour('#35343a','iron')
const lead=reliefColour('#555356','lead'),putty=material('paint','#9d9181')
const tie=reliefColour('#826446','brass')
const surround=profile(-.008).projection(.044).ovolo(.025,.026).fillet(.004)
  .projection(-.005).fillet(.004).projection(.005).cavetto(.013,.024)
  .fillet(.017).weather(.082,.021).points.map(([z,r])=>[r,z])
const hood=profile(-.006).projection(.072).fillet(.011).astragal(.006)
  .projection(-.013).cavetto(.031,.027).fillet(.014).weather(.09,.009)
  .points.map(([z,r])=>[r,z])

// Jackson, west elevation no. 7. The lozenge borders climb with the
// treads while the semicircle above the saddle bar stays upright. The
// small loops give way to a radiating fan on the six staircase lights.
// Member sections, rebates, ties and the iron on the inside are choices.
function glazing(f,throat,z){
  const trace=stoneTrace(mouldings(f,360))
  function rebate(paint,steps){
    let [i,d]=steps[0],a=insetContour(throat,i)
    for(const [j,e] of steps.slice(1)){
      const b=insetContour(throat,j)
      trace.bevel(paint,a,z+d,b,z+e)
      a=b; d=e
    }
  }
  rebate(iron,[[-.002,-.029],[.018,-.029],[.021,-.025],[.021,-.015],
    [.017,-.015],[.017,.015],[.004,.015],[.004,.023],[-.002,.023]])
  rebate(putty,[[.004,.019],[.023,.004],[.023,-.003],[.017,-.009]])
  const path=insetContour(throat,.021),[[a,b],[,spring]]=path,[c,d]=path.at(-1)
  const x=(a+c)/2,r=(c-a)/2,central=Math.abs(x)<.4,narrow=r<.24
  const start=u=>b+(d-b)*(u-a)/(c-a)
  const height=(u,t)=>start(u)+(spring-start(u))*t
  const bar=[[-.005,-.003],[-.003,-.005],[.003,-.005],[.005,-.003],
    [.005,.003],[.003,.005],[-.003,.005],[-.005,.003]]
  function came(points,loop=false){
    sweep(f,lead,points.map(([u,y])=>[u,y,z]),bar,{closed:true,up:[0,0,1],loop,range:225})
  }
  function saddle(y){
    sweep(f,iron,[[a-.021,y(a),z-.016],[c+.021,y(c),z-.016]],
      [[-.008,-.008],[.008,-.008],[.008,.012],[-.008,.012]],{closed:true,up:[0,0,1],range:330})
    for(const u of narrow?[x]:[x-r+.133,x+r-.133]){
      const v=y(u)
      sweep(f,tie,[[u,v-.014,z-.004],[u,v-.011,z-.025],[u,v-.007,z-.027],
        [u,v+.008,z-.027],[u,v+.011,z-.025],[u,v+.014,z-.004]],
      [[-.002,-.001],[.002,-.001],[.002,.001],[-.002,.001]],{closed:true,up:[1,0,0],range:95})
    }
  }
  const n=narrow?5:central?6:4
  for(let i=1;i<=n;i++){
    const y=u=>height(u,i/n)
    if(i<n)came([[a,y(a)],[c,y(c)]])
    if(i%2===0||i===n&&!narrow)saddle(y)
  }
  if(narrow){
    for(let i=0;i<2;i++){
      const u=a+i*r
      for(let j=0;j<n;j++){
        const h=(j+.5)/n
        came([[u,height(u,h)],[u+r/2,height(u+r/2,j/n)],
          [u+r,height(u+r,h)],[u+r/2,height(u+r/2,(j+1)/n)]],true)
      }
    }
    came([[x,b],[x,spring]])
    return
  }
  const inner=r-.133
  for(const k of [-1,0,1]){
    const u=x+k*inner,v=x+k*r
    came([[u,start(u)],[u,spring]])
    if(!k)continue
    for(let j=0;j<n;j++){
      const p=(m,t)=>[m,height(m,t/n)],mid=(u+v)/2
      came([p(u,j+.5),p(mid,j),p(v,j+.5),p(mid,j+1)],true)
    }
  }
  came([[a,spring],[c,spring]])
  came(archPath(x,spring,inner,inner,false,10))
  if(central){
    for(let i=0;i<5;i++){
      const angle=pi*(i+.5)/5,rad=r-.0665
      const u=x+rad*Math.cos(angle),v=spring+rad*Math.sin(angle)
      came(samples(16,t=>[u+.064*Math.cos(2*pi*t),v+.064*Math.sin(2*pi*t)],true),true)
    }
  }else{
    for(let i=1;i<=8;i++){
      const theta=i*pi/8
      const at=(a,d)=>[x+Math.cos(a)*d,spring+Math.sin(a)*d]
      if(i<8)came([[x,spring],at(theta,inner)])
      came([at(theta-pi/8,r-.0665),at(theta-pi/16,r),at(theta,r-.0665),at(theta-pi/16,inner)],true)
    }
  }
}

// Keep the last hood clear of the skew return on the east elevation.
export const lightAxes=(west,k)=>[2.033,3.199,!west&&k>0?4.278:4.354]

export function galleryLights(f,west){
  const openings=[],draw=mouldings(f,640)
  function lightAt(id,x,w,top,arched=true){
    const r=w/2,rise=arched?r:0,y=top-rise
    const head=arched?archPath(x,y,r,r,false,16):[[x-r,y],[x+r,y]]
    const cut=[[x-r,sill(x-r)+.048],...head,[x+r,sill(x+r)+.048]]
    openings.push({id,x,width:w,rise,cut,glaze:glazing})
    section(cut,surround,(...p)=>draw(clipsham,...p))
    if(!arched)return
    section(archPath(x,y,r+.093,r+.093,false,16),hood,(...p)=>draw(clipsham,...p))
    const key=stoneTrace(draw)
    const wedge=[[-.043,-.006],[-.085,.188],[.085,.188],[.043,-.006]].map(([u,h])=>[x+u,top+h])
    const face=insetContour(wedge,.008)
    key.bevel(clipsham,wedge,-.005,wedge,.116)
    key.bevel(clipsham,wedge,.116,face,.124)
    key.plane(clipsham,.124,face)
  }
  lightAt('central',0,.828,8.486)
  for(const k of sides){
    const side=k<0?'left':'right'
    lightAt(side+'-slit',k*.934,.483,7.923,false)
    for(const [i,u] of lightAxes(west,k).entries())lightAt(side+'-'+(i+1),u*k,.832,eave(u)-.346)
  }
  return openings
}
