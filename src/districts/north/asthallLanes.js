import {lanes} from '../../survey/asthall.js'
import {mitres} from '../../survey/streetProfile.js'
import {parcel,path} from '../../landscape/cover.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'

const grass={colour:'#969955',height:.124,priority:8}
const wet={colour:'#72834e',height:.242,priority:8}
const ditch={colour:'#6a7241',height:.314,priority:9}
const dust={colour:'#bcaa85',height:0,priority:14}
const rut={colour:'#917751',height:0,priority:23}
const tread={colour:'#ac986f',height:.031,priority:21}
const middle={colour:'#898746',height:.097,priority:22}

// The DTM runs down the banks under the bridges. Carry each dry
// approach up to its ramp, feathering back into the adjoining pasture.
// Levels in world metres, inferred from the crown and the road beyond.
export function approaches(){
  for(const [a,b,dx,dz,w,y,slope] of [
    [-22298.08,-4976.9,.998,-.043,2.7,31.05,-.092],
    [-22022,-4968,0,1,2.66,30.29,-.099],
    [-22022,-5010,0,-1,2.66,30.27,-.064],
    [-21104.6,-4120.53,-.44,.898,2.34,28.54,-.072],
    [-21091.4,-4147.47,.44,-.898,2.34,28.45,-.051]
  ]){
    gradeTerrain(a-16,b-16,a+16,b+16,(x,z,h)=>{
      const [u,v]=grid(x,z)
      const t=dx*(u-a)+dz*(v-b),d=Math.abs(dx*(v-b)-dz*(u-a))
      const fade=Math.max(0,(d-w)/3.6,(-t-1.5)/4,(t-5)/8)
      if(fade>=1)return h
      return h+(y+slope*t-h)*(1-fade*fade*(3-2*fade))
    })
  }
  // Cut back the high bank beneath the planks. The ground falls
  // faster than the deck on the river side of the southern bearing.
  gradeTerrain(-22328,-4965,-22299,-4935,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+22313.92,v=b+4949.1
    const t=-.495*u+.869*v,d=Math.abs(.869*u+.495*v)
    const fade=Math.max(0,(d-3.1)/3.6,(-t-7)/4,(t-4)/7)
    if(fade>=1)return h
    const bank=32.58+(t<0?.268:.11)*t
    return h+(Math.min(h,bank)-h)*(1-fade*fade*(3-2*fade))
  })
  // The boat-house walk climbs steadily along the retaining wall.
  gradeTerrain(-22307,-4950,-22265,-4919,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+22287,v=b+4935
    const t=-.862*u-.507*v,d=Math.abs(.507*u-.862*v)
    const fade=Math.max(0,(d-1.96)/3.3,(Math.abs(t)-10)/7)
    if(fade>=1)return h
    return h+(31.63+.095*t-h)*(1-fade*fade*(3-2*fade))
  })
}

// Clip each soft shoulder to the mitre of its own measured edge.
// The cart ruts fork at the field gate. Water collects on the low
// side of the bridle track and between the causeway and its pollards.
export function margins(){
  lanes.forEach((rows,id)=>{
    const normal=mitres(rows)
    const at=(i,k,r)=>{
      const [a,b,w]=rows[i],[x,z]=normal[i],d=k*(w/2+r)
      return [a+x*d,b+z*d]
    }
    for(let i=1;i<rows.length;i++){
      const track=id===4&&i>=6,marsh=track&&i>=14||id===5&&i>=5&&i<=12
      for(const k of [-1,1]){
        const j=k<0?3:4,a=rows[i-1][j],b=rows[i][j]
        if(a+b<.2)continue
        const inner=[at(i-1,k,-.07),at(i,k,-.07)]
        parcel([...inner,at(i,k,b),at(i-1,k,a)],marsh?wet:grass)
        parcel([...inner,at(i,k,b*.31),at(i-1,k,a*.37)],dust)
        if(marsh&&k<0||id===1&&i<12&&k>0)
          path([at(i-1,k,a*.82),at(i,k,b*.81)],marsh?.91:.69,ditch)
      }
      if(track||id===6){
        parcel([at(i-1,-1,0),at(i,-1,0),at(i,1,0),at(i-1,1,0)],tread)
        if(track)path([rows[i-1],rows[i]],marsh?.85:.62,middle)
        for(const k of [-1,1])path([at(i-1,k,.73-rows[i-1][2]/2),at(i,k,.73-rows[i][2]/2)],marsh?.51:.43,rut)
      }
    }
  })
}
