import {sheldonian} from '../../university/sheldonian.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// Line of the Schools passage, from the large-scale OS. The passage under
// Hawksmoor's press is on a raised pavement above the level of Broad Street.
const X=558.14,Z=64.3,angle=.246,c=Math.cos(angle),s=Math.sin(angle)
const pi=Math.PI,both=[-1,1]
const ashlar='#d1b481',dark='#9f815c',pale='#e3ca98',glass='#273239'
const iron='#302d28',lead='#797b78'
const ground=(u,v)=>surveyPoint(...world(X+c*u+s*v,Z+c*v-s*u))[2]
export const broadLevels=[]
const landing=44.3,going=.39,risers=8,halfFlight=6.09,southLip=25.987,southRise=.135
const tread=i=>broadLevels[0]+(broadLevels[1]-broadLevels[0])*i/risers
export function broadHeight(x,z,height){
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
  if(!broadLevels.length||v<=-landing-going*risers||v>going-southLip||Math.abs(u)>(v< -40.4?halfFlight:1.39))return height
  if(v> -southLip)return Math.max(height,broadLevels[0]-southRise)
  if(v< -landing)return Math.max(height,tread(1+Math.floor((-landing-v)/going)))
  return Math.max(height,broadLevels[0])
}
function columns(f,u,v,y,h,r){
  f.box(u,y+.12,v,2.56*r,.24,2.56*r,ashlar)
  f.cyl(u,y+.31,v,r*1.13,r*1.23,.145,pale,16)
  f.cyl(u,y+h/2-.068,v,r*.859,r,h-.82,ashlar,16)
  f.cyl(u,y+h-.42,v,r*1.174,r*.874,.268,pale,16)
  f.box(u,y+h-.16,v,r*2.57,.352,r*2.57,pale)
}
function arch(f,x,y,v,r,rise,width,depth,col,n=13){
  let a=x-r,b=y
  for(let i=1;i<=n;i++){
    const t=i*pi/n,u=x-r*Math.cos(t),h=y+rise*Math.sin(t)
    f.box((a+u)/2,(b+h)/2,v,Math.hypot(u-a,h-b)+width*.163,width,depth,col,0,Math.atan2(h-b,u-a))
    a=u;b=h
  }
}
function window(f,u,y,v,w,h,nx,ny,rise=0){
  f.box(u,y+h/2,v,w,h,.113,glass)
  if(rise>0){
    for(let j=-6;j<=6;j++){
      const ht=rise*Math.sqrt(1-(j/6.57)**2)
      f.box(u+w*j/13,y+h+ht/2,v,w/12.9,ht,.105,glass)
    }
    arch(f,u,y+h,v+.07,w/2,rise,.134,.16,pale)
  }
  for(let j=1;j<nx;j++)f.box(u+w*(j/nx-.5),y+h/2,v+.084,.044,h,.06,iron)
  for(let j=1;j<=ny;j++)f.box(u,y+h*j/ny,v+.085,w,.041,.062,iron)
  for(const d of both)f.box(u+d*(w/2+.04),y+h/2,v+.093,.137,h,.206,pale)
  f.box(u,y-.066,v+.11,w+.47,.169,.446,pale)
}
function statue(f,u,y,v,k,h=2.2){
  // Silhouettes of draped figures, with simplified hands and attributes.
  const col=k<0?ashlar:'#655e51',d=k%2?-1:1
  f.cyl(u,y+.255*h,v,.128*h,.214*h,.52*h,col,9)
  f.cyl(u,y+.646*h,v,.173*h,.118*h,.295*h,col,9)
  f.ball(u-d*.019*h,y+.892*h,v,.096*h,.127*h,.11*h,col)
  f.beam(u+.12*h*d,y+.741*h,v,u+.221*h*d,y+.527*h,v+.041*h,.089*h,col)
  f.beam(u+.221*h*d,y+.527*h,v+.041*h,u+.147*h*d,y+.5*h,v+.138*h,.071*h,col)
  f.beam(u-.116*h*d,y+.735*h,v,u-.207*h*d,y+.637*h,v+.108*h,.096*h,col)
  f.beam(u-.207*h*d,y+.637*h,v+.108*h,u-.241*h*d,y+(.746+.08*(k%3))*h,v+.153*h,.082*h,col)
}
function pediment(f,y,v,w,h,d){
  f.gable(0,y,v-d/2,d,h,w,ashlar,pi/2)
  f.box(0,y,v-d/2,w+.36,.217,d+.37,pale)
  const r=w*.083
  for(let i=-7;i<=7;i++){
    const t=r*Math.sqrt(1-(i/7.56)**2)
    f.box(i*2*r/15,y+.11+t/2,v+.018,2*r/15,t,.067,glass)
  }
  arch(f,0,y+.11,v+.09,r,r,.131,.14,pale)
  for(const k of both){
    const a=k*Math.atan(2*h/w)
    for(const [dy,dz,b,col] of [[.022,.136,.193,pale],[.171,.185,.112,lead]])
      f.box(-k*w/4,y+h/2+dy,v-d/2+dz,Math.hypot(w/2,h)+.29,b,d+.32,col,0,a)
  }
}
function clarendon(m){
  // A western start only has coarse Oxford heights at module import.
  const floor=ground(0,-26)+2*southRise
  broadLevels.push(floor,ground(0,-47.5))
  const wing=placed(m,0,-33.4,0,floor-m.height),half=16.88,depth=7.02
  for(const d of both){
    wing.box(d*(half+1.38)/2,6.282,0,half-1.38,15.82,2*depth,ashlar)
    wing.block(d*(half+1.38)/2,0,half-1.38,depth*2)
    for(let i=-2;i<=2;i++)wing.box(d*1.367,.38,i*2.77,.116,.68,2.74,dark)
  }
  wing.box(0,9.668,0,2.76,9.044,2*depth,ashlar)
  for(const d of both)for(let i=0;i<9;i++){
    const t=i*pi/18,b=t+pi/18,u=1.38*Math.cos(b),w=1.38*Math.cos(t)-u,h=3.77+1.38*Math.sin(t)
    wing.box(d*(u+w/2),(5.2+h)/2,0,w,5.2-h,2*depth,dark)
  }
  // The broad flight reaches the open northern portico. The south portico
  // has engaged columns and the level changes by only the last two risers.
  // Terminate the passage slab at the first riser, leaving every tread
  // exposed down the middle of the flight as well as between the columns.
  const head=landing-33.4,south=33.4-southLip
  wing.box(0,-.493,(south-head)/2,2.75,.986,south+head,'#afa08a')
  // Assume the same going at the two shallower southern risers.
  wing.box(0,-southRise-.2,south+going/2,2.75,.4,going,'#afa08a')
  wing.box(0,-.73,-(depth+head)/2,12.13,1.455,head-depth,dark)
  for(let i=0;i<risers;i++){
    const top=tread(i+1),run=(i+.5)*going
    wing.box(0,top-floor-.362,-head-run,2*halfFlight,.72,going+.008,'#baa881')
    for(const k of both)if(top-ground(k*halfFlight,-landing-run)>.22)
      wing.obstacle(k*halfFlight,-head-run,.012,going)
  }
  for(const d of both){
    const north=d<0,f=placed(wing,0,d*depth,north?pi:0,0)
    const front=north?3.22:.303
    for(const [y,h,v,col] of [[12.456,.289,.174,pale],[12.83,.18,.231,ashlar],[14.22,.174,.41,dark],[14.43,.226,.59,pale]]){
      f.box(0,y,0,34.33,h,v*2,col)
      f.box(0,y,front*.5,12.56+v,h,front+v*2,col)
    }
    f.box(0,13.586,front*.5,12.15,1.37,front+.168,ashlar)
    for(let j=-8;j<=8;j++){
      const u=j*1.962
      if(j%2===0){
        if(j!==0)window(f,u,13.089,.037,.91,1,2,2)
      }else{
        const v=Math.abs(j)<4?front:0
        for(let q=-1;q<=1;q++)f.box(u+q*.184,13.558,v+.116,.126,1.09,.156,pale)
      }
    }
    for(let i=-4;i<=4;i++){
      const u=i*3.714,inner=Math.abs(i)<=1
      if(i===0){
        arch(f,0,3.75,.027,1.477,1.483,.234,.342,pale)
        for(const k of both)f.box(k*1.494,1.88,.028,.214,3.76,.34,pale)
        if(north)window(f,u,7.15,.025,2.02,2.934,4,6,1.028)
        else{
          // The Earl occupied the south shell niche until 1947.
          f.box(0,8.708,.057,1.953,3.143,.149,dark)
          for(let j=-6;j<=6;j++){
            const a=j*pi/12
            f.beam(0,10.276,.144,.971*Math.sin(a),10.256+.929*Math.cos(a),.144,.095,pale)
          }
          arch(f,0,10.263,.163,.985,.951,.144,.174,pale)
          f.box(0,7,.245,2.15,.28,.875,dark)
          statue(f,0,7.121,.294,0,2.88)
        }
      }else{
        for(const y of [1.28,7.01]){
          const height=y<2?3.68:3.86
          f.box(u,y+height/2,.027,2.75,height+1.05,.08,dark)
          window(f,u,y,.107,2.086,height,5,7,.481)
          if(!inner&&Math.abs(i)===3)f.box(u,y+height+.495,.193,.492,.897,.435,pale)
        }
        f.box(u,.58,.063,1.77,1.04,.133,iron)
        for(let k=-3;k<=3;k++)f.box(u+.197*k,.58,.169,.064,1.06,.086,dark)
      }
    }
    for(const k of both){
      for(const u of [2.025,5.43]){
        columns(f,k*u,front,0,12.343,.802)
        f.obstacle(k*u,front,1.636,1.61,0)
      }
      f.box(k*16.555,6.08,.014,.636,12.53,.293,pale)
      for(let j=0;j<12;j++)f.box(k*(6.346+j*.923),14.098,.389,.353,.198,.441,dark)
      f.box(k*5.77,14.963,front,1.18,.848,1.14,ashlar)
      statue(f,k*5.77,15.387,front,north?k+2:4+k)
    }
    pediment(f,14.622,front+.793,13.129,2.77,front+7.834)
    const end=placed(wing,d*half,0,d*pi/2,0)
    for(const i of [-1,0,1]){
      const u=i*3.897
      for(const y of [1.24,7.04])window(end,u,y,.067,2.023,3.84,5,7,.43)
    }
    for(const y of [12.435,12.81,14.33])end.box(0,y,0,14.62,.266,y>14?.978:.521,pale)
    pediment(end,14.579,.365,14.792,2.846,.716)
    // Calliope had fallen from the north apex in 1751 and Melpomene
    // from the south-west corner in 1810. Both plinths were still empty.
    for(const k of both){
      end.box(k*6.715,14.882,-.307,1.19,.888,1.19,ashlar)
      if(d>0||k<0)statue(end,k*6.715,15.328,-.307,k+6)
    }
    const slope=Math.atan(2.846/7.395)
    wing.box(0,16.04,d*3.678,33.78,.152,8.028,lead,0,0,d*slope)
    for(const k of both)wing.box(k*3.195,16.052,d*(3.41+front/2),7.319,.16,7.832+front,lead,0,k*Math.atan(2.77/6.55))
    for(const k of both)wing.box(d*6.76,16.338,k*3.54,1.116,2.269,1.02,ashlar)
  }
}

function heads(m){
  // The second generation of thirteen herms was erected in 1868. Vary
  // the beards but leave individual portraits and iron scrollwork conjectural.
  const pts=[[-57.83,-27.73]]
  for(let j=0;j<12;j++){
    const a=(j-5.5)*.181
    pts.push([-37.44+23.46*Math.sin(a),-16.48-23.755*Math.cos(a)])
  }
  for(let j=0;j<pts.length;j++){
    const [u,v]=pts[j],f=placed(m,u,v,pi-(j-6.5)*.181,ground(u,v)-m.height)
    f.box(0,1.044,0,.689,3.457,.682,ashlar)
    f.box(0,2.769,0,.793,.186,.794,pale)
    f.ball(0,2.982,0,.464,.192,.31,dark)
    f.ball(0,3.347,0,.283,.397,.283,dark)
    f.ball(0,3.374,.097,.249,.317,.247,ashlar)
    f.ball(0,3.328,.329,.069,.119,.082,ashlar)
    f.ball(0,3.119,.237,.18+.017*(j%3),.121+.025*(j%5),.163,dark)
    f.obstacle(0,0,.69,.69,0)
    if(j===0||j===7)continue
    const [a,b]=pts[j-1],w=Math.hypot(a-u,b-v)
    const fence=placed(m,(a+u)/2,(b+v)/2,Math.atan2(b-v,u-a),ground((a+u)/2,(b+v)/2)-m.height)
    fence.box(0,-.08,0,w,1.497,.409,ashlar)
    fence.box(0,.689,0,w,.127,.529,pale)
    for(const h of [.881,2.176])fence.box(0,h,0,w,.073,.082,iron)
    for(let k=.39;k<w-.26;k+=.182)fence.box(k-w/2,1.59,0,.043,1.702,.044,iron)
    fence.obstacle(0,0,w,.48,0)
  }
}
export function radcliffeBroad(s){
  const m=site(0,0,X,Z,-angle)
  clarendon(m)
  sheldonian()
  heads(m)
}
