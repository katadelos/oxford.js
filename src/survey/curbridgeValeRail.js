import {railHead} from '../rail/line.js'

// East Gloucestershire Branch, 1910. NLS OS 25-inch SP3207–2905.
// Horizontal stations are ordered towards Witney. The third ordinate
// is the formation level relative to 64 m OD. Restore the lost cuttings
// through the EA ground at the two bridges, interpolating the falls.
const a0=-20387.6,b0=441
export const angle=-Math.atan(.621),base=9.42
const c=Math.cos(angle),s=Math.sin(angle)
export const station=(x,z)=>[a0+c*x-s*z,b0+s*x+c*z]
export const local=(a,b)=>[(a-a0)*c+(b-b0)*s,(b-b0)*c-(a-a0)*s]

// OS SP3005 Bampton Station, plots 302 and 312. The drive fans out
// in front of the booking hall and continues west to the cattle dock.
export const roads=[[[[-20372,488],[-20380,490],[-20390,492],[-20410,494],
  [-20431,496],station(-85,17),station(-103,16),station(-132,16),station(-171,19),
  station(-210,20),station(-264,18)],4.6,false]]
export const views=[
  ['Bampton Station',...station(-82,-5.4),222,4],
  ['Bampton goods yard',...station(-248,17),54,5],
  ['Lew railway bridge',-18429,-690,194,3]
]
export const landmarks=[['Bampton Station','train']]

const haddon=[-20879,740,11.48],farm=[-20786,689,10.89],lew=[-19603,-50,13.08]
export const crossings=[haddon,farm,lew]
export const formation=[
  [-21400,1061,11.44],[-21200,938,10.92],[-21000,814,11.73],
  haddon,farm,[...station(-315,0),base],[a0,b0,base],
  [-20261,359,9.98],[-20100,259,11.61],[-20000,196,11.67],[-19900,134,11.21],
  [-19762,50,10.96],[-19681,0,11.72],lew,[-19500,-115,14.86],[-19400,-178,16.26],
  [-19300,-241,16.57],[-19200,-303,15.79],[-19126,-343,15.27],[-19000,-405,16.36],
  [-18800,-507,17.58],[-18600,-609,18.49],[-18500,-660,18.36],[-18428,-698,18.04],
  [-18300,-774,16.78],[-18200,-841,15.23],[-18100,-908,13.58344]
]

// BM 291.8 at the parapet of the Lew bridge. BM 249.4 is a milestone
// beside the northern ramp at Bampton. Span and intermediate grades
// inferred. Widths include the strips of gravel inside the parapets.
export const bridges=[
  {a:-18428,b:-698,yaw:Math.atan2(1,-.115),width:7.8,top:23.97,north:38,south:76,start:21.84,end:20.43},
  {a:a0,b:b0,yaw:Math.atan2(106,32),width:8.2,top:15.42,north:54,south:43,start:12.12,end:12.73}
]
export function crown(p,x){
  const t=Math.max(0,Math.abs(x)-8)/((x<0?p.north:p.south)-8)
  return p.top+t*((x<0?p.start:p.end)-p.top)
}

// The 1920/30 plate in Brize Norton Neighbourhood Plan, App. 06,
// p.6 shows the barrow boards at the Oxford end of the loop. Ramp
// limits, forecourt steps and the position of the north shelter estimated.
export const stop={west:-148,east:-42,length:9,top:1.21}
export const stepX=-108.6
export const approach={x:-93,width:2.8,start:7.76,end:15.33}
export const platforms=[[-8.46,-4.23],[3.28,7.76]]
export function platformLevel(x){
  return base+railHead+(stop.top-railHead)*Math.min(1,(x-stop.west)/stop.length,(stop.east-x)/stop.length)
}

export function deck(a,b){
  for(const p of bridges){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>28||Math.abs(v)>80)continue
    const C=Math.cos(p.yaw),S=Math.sin(p.yaw),x=u*C+v*S
    if(x>=-p.north&&x<=p.south&&Math.abs(v*C-u*S)<=p.width/2)return crown(p,x)
  }
  for(const [A,B,y] of crossings){
    const u=a-A,v=b-B,z=Math.abs(v*c-u*s)
    if(Math.abs(u*c+v*s)<3.6&&z<=3.2)return y+railHead*Math.min(1,(3.2-z)/1.8)
  }
  const [x,z]=local(a,b)
  if(x< -290||x> -39||z< -9||z>16)return null
  if(x>=stop.west&&x<=stop.east){
    for(const [l,r] of platforms)if(z>=l&&z<=r)return platformLevel(x)
  }
  if(x>=-42&&x<=-39&&z>=-8.46&&z<=7.76)return base+railHead
  if(Math.abs(x-approach.x)<approach.width/2&&z>=approach.start&&z<=approach.end)
    return base+stop.top*(approach.end-z)/(approach.end-approach.start)
  if(x>=-117.5&&x<=-99.7&&z>7.76&&z<=12.54)return base+stop.top
  if(Math.abs(x-stepX)<=1.1&&z>12.54&&z<14.92)
    return base+(7-Math.floor((z-12.54)/.34))*stop.top/8
  if(x>=-266&&x<=-254&&z>=7.66&&z<=13.4)return base+1.24
  return null
}
