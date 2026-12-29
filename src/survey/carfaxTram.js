import {Matrix4} from 'three'
import {stockGeometry,stockSection} from '../architecture/geometry/stock.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {detailRanges} from '../core/placement.js'
import {carriagewayHeight} from '../landscape/terrain.js'
import {aldatesLine,world} from './southRoads.js'
import {marketRoads} from './marketSurvey.js'
import {deckLevel,onRoad,roadTop} from './folly.js'
import {mitres} from './streetProfile.js'

// Oxford Archaeology, Folly Bridge Arch 4 (OXFORB17), §4.2.1, fig. 4.
// Four feet between the working faces. The space inside each face is
// for the flange. Infer the section, eased corners and rolling lengths.
// A single master section follows the changing longitudinal grade.
const halfGauge=.6096,groove=.035,band=detailRanges.indexOf(185)
function rolling(name,width,depth,top,tint,arris){
  const x=arris/width,y=arris/depth
  const {stockShape}=stockSection(name,[[-.5,-.5],[.5,-.5],[.5,.5-y],
    [.5-x,.5],[-.5+x,.5],[-.5,.5-y]])(tint)
  return {key:'stock/'+name,geometry:()=>stockGeometry(stockShape),
    width,depth,rise:top-depth/2,paint:{memberBand:band,finish:tint}}
}
const table=rolling('tram-head',.051,.034,.016,'#a49f93',.004)
const check=rolling('tram-lip',.021,.031,.013,'#665a4e',.0025)
const bed=rolling('tram-seat',.116,.031,.004,'#382f26',.002)
const distance=([x,z],[X,Z])=>Math.hypot(X-x,Z-z)
const towards=([x,z],[X,Z],t)=>[x+t*(X-x),z+t*(Z-z)]

// The two straight surveys at Carfax end several metres apart.
// Keep a tangent through the diamond, easing the approach to the bank
// and the turn under the tower. See Taunt POX0103584 (1907) and
// POX0066232. The exact tongue and crossing stations are conjectural.
function easements(line){
  const path=[line[0]]
  for(let i=1;i<line.length-1;i++){
    const a=line[i-1],b=line[i],c=line[i+1]
    const l=distance(a,b),r=distance(b,c),cut=Math.min(.46*l,.46*r,7)
    const p=towards(b,a,cut/l),q=towards(b,c,cut/r)
    path.push(...cubicPath(p,[[towards(p,b,2/3),towards(q,b,2/3),q]],.0015))
  }
  path.push(line.at(-1))
  return path
}

// A flangeway cuts the other running table and check lip, leaving the
// dark seat continuous. Cut in the direction of the crossing rail.
function gaps(p,q,other){
  const cuts=[]
  const dx=q[0]-p[0],dz=q[1]-p[1]
  for(const line of other){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],u=X-x,v=Z-z,det=dx*v-dz*u
      if(Math.abs(det)<1e-8)continue
      const a=x-p[0],b=z-p[1],t=(a*v-b*u)/det,s=(a*dz-b*dx)/det
      if(s<0||s>1)continue
      const end=.5*groove*Math.hypot(u,v)/Math.abs(det)
      if(t+end>0&&t-end<1)cuts.push([Math.max(0,t-end),Math.min(1,t+end)])
    }
  }
  return cuts.sort((a,b)=>a[0]-b[0])
}

function pair(path){
  const offsets=mitres(path)
  return [-1,1].map(side=>{
    const edge=d=>path.map(([x,z],i)=>[x+side*d*offsets[i][0],z+side*d*offsets[i][1]])
    return {slot:edge(halfGauge-groove/2),head:edge(halfGauge+table.width/2),
      lip:edge(halfGauge-groove-check.width/2),base:edge(halfGauge-.002)}
  })
}

// OS 25-inch college inset. The loop opens by the wharf and closes
// beyond the backwater. Taunt POX0106373 (1907) resolves four running
// edges on the bridge. Keep the separate deck's level under both roads.
function loop(k){
  const at=(x,z)=>[x+1.56*k,z]
  return pair(easements([[432.6,906],at(433.8,921),at(440.26,996),
    at(441.47,1012),[442.8,1033]]))
}

export function carfaxTram(paving,near){
  const matrix=new Matrix4()
  function rail(p,q,section,bias){
    const [x,z]=world(...p),[X,Z]=world(...q),u=X-x,v=Z-z
    const length=Math.hypot(u,v)
    if(length<.0001)return
    const {key,geometry,width,depth,rise,paint}=section
    const wx=-width*v/length,wz=width*u/length
    function level(t,s=0){
      const b=p[1]+(q[1]-p[1])*t
      if(b>918&&onRoad(p[0]+(q[0]-p[0])*t,b))return deckLevel+roadTop
      return carriagewayHeight(x+t*u+s*wx,z+t*v+s*wz)
    }
    function place(l,r,a,b){
      const mid=(l+r)/2,y=level(mid),span=length*(r-l)
      if(span>1.6||span>.12&&Math.abs((a+b)/2-y)>.0015){
        place(l,mid,a,y)
        place(mid,r,y,b)
        return
      }
      const cross=level(mid,.5)-level(mid,-.5)
      matrix.set(u*(r-l),0,wx,x+mid*u, b-a,depth,cross,(a+b)/2+rise+bias,
        v*(r-l),0,wz,z+mid*v, 0,0,0,1)
      paving.profileMatrix(key,geometry,matrix,paint)
    }
    place(0,1,level(0),level(1))
  }
  function track(rails,other=[],bias=0){
    const slots=other.map(r=>r.slot)
    for(const {head,lip,base} of rails){
      for(let i=1;i<base.length;i++){
        const a=base[i-1],b=base[i]
        if(near&&!near(...a,...b))continue
        rail(a,b,bed,bias)
        for(const line of [head,lip]){
          const p=line[i-1],q=line[i],part=line===head?table:check
          let start=0
          for(const [l,r] of gaps(p,q,slots)){
            if(l>start)rail(towards(p,q,start),towards(p,q,l),part,bias)
            start=Math.max(start,r)
          }
          if(start<1)rail(towards(p,q,start),q,part,bias)
        }
      }
    }
  }
  // The tram rounds the western fork (Taunt POX0105706). Carry the
  // curve into New Road. At the east end join the surviving High run.
  const queen=marketRoads[8][0]
  const cross=pair(easements([[153,363.4],...queen.slice(1).reverse(),[333,323],[352,317]]))
  const north=pair(easements([[327,305],[333,323],[338.59,335.51],[343.04,345]]))
  track(cross,north)
  track(north,cross,.0008)
  // POX0107777 (1900), looking north from Speedwell Street. The
  // single line is closer to the east flags along the old narrow plots.
  const south=aldatesLine.filter(([,b])=>b>=345&&b<=906)
  track(pair(easements(south.map(([x,z])=>[x+Math.max(0,Math.min(1,(z-591)/84,(803-z)/85)),z]))))
  const west=loop(-1),east=loop(1)
  track(west,east)
  track(east,west,.0008)
}
