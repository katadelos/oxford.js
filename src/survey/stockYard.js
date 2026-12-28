// OS Oxford, revised 1900, reproduced in Oxford Archaeology's Worcester
// Street study, fig. 10. The four sets of parallel divisions flank two
// passages either side of the little building north of the mortuary.
// See also AHC/10169, 38–40 George Street, fig. 3 (1900 OS). The
// later car park sheet no longer shows the pens. Gate positions,
// rail material, surface finish and stock numbers are interpretations.
export const pens=[
  // North west corner, length along row, depth, angle, runs, divisions,
  // animals per pen, ordered from north to south within each run.
  [-4.9,54.25,23.1,24.2,.116,3,3,[0,2,0, 2,3,2, 0,0,2]],
  // This run stops short of the building on the central aisle.
  [18.05,56.924,7.31,17.91,.116,1,2,[1,2]],
  [30.08,58.28,46.1,15.7,.096,6,2,[2,0, 2,2, 0,0, 3,2, 0,1, 0,2]],
  [-10.8,86.82,22.38,13.22,.114,4,2,[0,0, 1,0, 0,2, 1,0]],
  [42.08,83.16,32.43,13.13,.076,4,2,[1,0, 2,0, 0,2, 0,1]]
]
export const stockPlot={left:-23,top:50,width:102,depth:62,density:2}
export const edge=[[-15,52],[23,56.4],[48,60.1],[74,62.4],[77.4,66],
  [77.4,99.8],[72,102.3],[32,110.4],[-20,106.3],[-22.4,102],[-15,52]]
export const cartways=[[-23,79,-9,82,3,82,17,85],[31,78,44,79,66,81,79,82],
  [-16,54,-17,72,-23,86,-19,107],[23,54,31,59,32,66,30,76]]

const {left,top,width,depth,density}=stockPlot,cols=width*density+1
const unit=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*(3-2*t)
function margin(x,z){
  let inside=false,d=1.4
  for(let i=1;i<edge.length;i++){
    const [a,b]=edge[i-1],[X,Z]=edge[i],u=X-a,v=Z-b
    if((z>b)!==(z>Z)&&x<a+(z-b)*u/v)inside=!inside
    const t=unit(((x-a)*u+(z-b)*v)/(u*u+v*v))
    d=Math.min(d,(x-a-u*t)**2+(z-b-v*t)**2)
  }
  return inside?smooth(unit(Math.sqrt(d)/1.16)):0
}

// Bellamy POX0102986 shows a smooth approach outside the line of posts.
// Return the hoggin gently to the street, retaining the earth kicked
// under the bars and a worn hollow in the middle third of each gate.
function fold(x,z){
  for(const [a,b,w,d,yaw,n,m] of pens){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const u=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s
    if(u<-.74||u>w+.74||v<-.74||v>d+.74)continue
    const step=w/n,span=d/m
    const post=Math.abs(u-step*Math.round(u/step))
    const rail=Math.abs(v-span*Math.round(v/span))
    const gate=smooth(unit((post/step-.23)/.16))
    const mound=unit(1-Math.min(post,rail+gate)/.58)
    return .022*mound*mound-.014*gate*unit(1-rail/1.28)
  }
  return 0
}

// Sample the same four dray curves as the paint, on the longer axis.
// A tyre displaces fines to the two sides. A second pass through a
// turning deepens the worn line only as far as the compacted gravel.
function tread(x,z){
  let pressure=0
  for(const [a,b,c,d,e,f,g,h] of cartways){
    const north=h-b>g-a
    if((north?z<b||z>h||x<Math.min(a,c,e,g)-1.4||x>Math.max(a,c,e,g)+1.4:
      x<a||x>g||z<Math.min(b,d,f,h)-1.4||z>Math.max(b,d,f,h)+1.4))continue
    let l=0,r=1,offset
    for(let i=0;i<9;i++){
      const t=(l+r)*.5,p=1-t
      const u=a*p*p*p+3*t*p*(c*p+e*t)+g*t*t*t
      const v=b*p*p*p+3*t*p*(d*p+f*t)+h*t*t*t
      if(north?v<z:u<x)l=t
      else r=t
      offset=Math.abs(north?u-x:v-z)
    }
    pressure=Math.max(pressure,unit(1-Math.abs(offset-.76)/.44))
  }
  return smooth(pressure)
}

let profile
export function stockRelief(){
  if(profile)return profile
  profile=new Float32Array(cols*(depth*density+1))
  for(let j=0;j<=depth*density;j++)for(let i=0;i<cols;i++){
    const x=left+i/density,z=top+j/density
    const strength=margin(x,z)
    if(strength)profile[j*cols+i]=strength*(.043+fold(x,z)-.021*tread(x,z))
  }
  return profile
}

export function stockRise(a,b){
  const x=(a-left)*density,z=(b-top)*density
  if(x<0||z<0||x>=width*density||z>=depth*density)return 0
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
  const h=stockRelief(),k=j*cols+i
  return u+v<=1?(1-u-v)*h[k]+u*h[k+1]+v*h[k+cols]:
    (u+v-1)*h[k+cols+1]+(1-v)*h[k+1]+(1-u)*h[k+cols]
}
