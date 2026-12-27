import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {grid} from '../../survey/southRoads.js'

// OS 25 inch SP 483 159, Oxford & Birmingham section of the GWR.
// Centre between running lines and EA 1 m DTM crest, in metres relative
// to 64 m. Interpolate through missing returns at the Cherwell and drains.
const line=[
  [-2589,-9860,3.27],[-2592,-9750,3.02],[-2597,-9640,2.84],
  [-2603,-9530,2.67],[-2608,-9445,2.54],[-2614,-9362,2.43],
  [-2619,-9280,2.31],[-2628,-9170,2.15],[-2639,-9060,1.98],
  [-2651,-8940,1.82],[-2662,-8820,1.7],[-2673,-8710,1.6]
]
const spans=[[-9667,4],[-9546,4],[-9445,16],[-9362,5],[-8975,4]]
const clamp=t=>Math.max(0,Math.min(1,t))

// Low, grazed-looking sward inferred on the OS hachures. The Woodstock
// single runs 6.46 m west of the main axis. Leave its ballast, the signal
// ladders and the abutment returns open. Narrow the toes in the cutting.
function shoulders(){
  let start=-9798
  for(let j=0;j<=spans.length;j++){
    const end=j===spans.length?-8800:spans[j][0]-spans[j][1]-10
    const stations=[start,...line.map(p=>p[1]).filter(b=>b>start&&b<end),end]
    for(const side of [-1,1]){
      const lip=[],toe=[]
      for(const b of stations){
        const i=line.findIndex(p=>p[1]>=b)
        const [a,v]=line[i-1],[A,V]=line[i]
        const axis=a+(A-a)*(b-v)/(V-v)
        const edge=axis+(side<0?-9.1:5.4)
        const width=6.9-2.8*clamp((b+9120)/320)
        lip.push([edge,b])
        toe.push([edge+side*width,b])
      }
      workedField({points:[...lip,...toe.reverse()],use:'pasture',priority:2})
    }
    if(j<spans.length)start=spans[j][0]+spans[j][1]+10
  }
}

// Keep the footpath beneath the railway, including the four-metre
// terrain cells straddling each abutment. The south end is in cutting.
export function gradeThruppRail(){
  gradeTerrain(-2700,-9860,-2560,-8710,(x,z,h)=>{
    const [a,b]=grid(x,z)
    if(b<line[0][1]||b>line.at(-1)[1])return h
    const i=line.findIndex((p,j)=>j&&p[1]>=b)
    const [u,v,y]=line[i-1],[U,V,Y]=line[i],t=(b-v)/(V-v)
    const d=Math.abs(a-u-(U-u)*t)
    if(d>15)return h
    const bed=y+(Y-y)*t-.22
    for(const [centre,half] of spans){
      const r=Math.abs(b-centre)-half
      if(r>5)continue
      const base=centre===-9445?-3.65:centre===-9362?-.91:-.77
      const lip=base+(bed-base)*clamp((r-1)/4)
      if(centre===-9362){
        // The EA crest passes over the lane. Interpolate between the
        // two exposed approach levels beyond the embankment toes.
        const entrance=-.91-.012*(a+2614)
        return h+(entrance+(bed-entrance)*clamp((r-1)/4)-h)*clamp((16-d)/3)
      }
      return h+(lip-h)*clamp((16-d)/8)
    }
    return h+(bed-h)*clamp((15-d)/9)
  })
}

const ballast='#837867',timber='#514236',metal='#5f564e',iron='#41413d'
const brick='#815744',stone='#aea086',white='#ddd6bf'
const sides=[-1,1]

export function railwayTrack(line,double=true){
  for(let i=1;i<line.length;i++){
    const [a,b,h]=line[i-1],[A,B,H]=line[i]
    const length=Math.hypot(A-a,B-b),slope=-Math.atan2(H-h,length)
    const f=site(0,0,a,b,Math.atan2(a-A,B-b))
    const mid=(h+H)/2-f.height
    f.box(0,mid-.176,length/2,double?8.24:3.1,.34,length+.12,ballast,0,0,slope)
    const count=Math.round(length/.8)
    for(const side of double?sides:[0]){
      const axis=side*1.83
      for(let j=0;j<count;j++){
        const t=(j+.5)/count
        f.box(axis,h+(H-h)*t-f.height+.033,t*length,2.62,.102,.263,timber,0,0,slope)
      }
      for(const k of sides){
        const x=axis+k*.75
        f.box(x,mid+.145,length/2,.077,.131,length+.03,metal,0,0,slope)
        f.box(x,mid+.212,length/2,.083,.024,length+.03,'#aaa79d',0,0,slope)
      }
    }
  }
}

export function thruppRail(){
  railwayTrack(line)
  shoulders()
  function frame(b){
    const i=line.findIndex(p=>p[1]>=b)
    const [a,v,h]=line[i-1],[A,V,H]=line[i],t=(b-v)/(V-v)
    const f=site(0,0,a+(A-a)*t,b,Math.atan2(a-A,V-v))
    return [f,h+(H-h)*t-f.height]
  }

  // OS hachure breaks at drains, Thrupp Bridge and the footpath east
  // of the wharf. Plate girders and masonry details are conjectural.
  for(const [b,half] of spans){
    const [f,y]=frame(b),river=b===-9445
    const depth=river?1.27:.56,drop=river?7.27:4.45
    f.box(0,y-.41,0,8.78,.2,2*half,iron)
    for(const k of sides){
      f.box(0,y-drop/2-.25,k*(half+1.45),9.46,drop-.5,3,brick)
      f.obstacle(0,k*(half+1.45),9.46,3)
      f.box(0,y-.49,k*(half+1.45),9.69,.32,3.35,stone)
      f.box(k*4.23,y-.33,0,.17,depth*1.6,half*2+.3,iron)
      for(const side of sides){
        f.box(k*4.23,y-.33+side*.8*depth,0,.31,.095,half*2+.45,metal)
        f.box(k*5.5,y-drop/2-.21,side*(half+2),.62,drop-.58,5.05,brick,side*k*.38)
        f.box(k*5.5,y-.45,side*(half+2),.77,.19,5.15,stone,side*k*.38)
      }
      for(let j=-half;j<=half;j+=2)f.box(k*4.35,y-.33,j,.13,depth*1.6,.11,metal)
      for(let j=-half;j<=half;j+=2)f.box(k*4.27,y+.63,j,.07,1.05,.07,iron)
      f.box(k*4.27,y+1.13,0,.07,.07,2*half+.11,iron)
      f.box(k*4.27,y+.78,0,.05,.05,2*half+.11,iron)
    }
  }

  // S.P. either side of the embankment above Thrupp Bridge and on
  // the west side by plot 79. Arm types and operating state inferred.
  for(const [b,k] of [[-9585,-1],[-9585,1],[-8967,-1]]){
    const [f,y]=frame(b),x=4.37*k
    f.box(x,y+2.96,0,.22,6.95,.22,white)
    f.box(x,y+.13,0,.27,1.37,.27,iron)
    f.box(x,y+5.83,0,.26,.85,.26,iron)
    f.cyl(x,y+6.53,0,.045,.19,.26,white,8)
    f.box(x+.75*k,y+5.86,.18*k,1.67,.28,.065,'#aa3827')
    f.box(x+1.18*k,y+5.86,.18*k,.18,.29,.074,white)
    f.box(x-.25*k,y+5.85,.18*k,.38,.5,.12,iron)
    f.cyl(x-.25*k,y+5.89,.18*k,.121,.121,.16,'#76271d',12,0,Math.PI/2)
    for(const j of sides)f.beam(x+.19*j,y,-1.43*k,x+.19*j,y+5.73,-.22*k,.041,iron)
    for(let j=1;j<19;j++)f.box(x,y+j*.3,(-1.43+j*.063)*k,.41,.034,.041,iron)
    f.obstacle(x,0,.32,.32)
  }
}
