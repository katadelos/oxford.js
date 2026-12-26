import {parcel,path,oval} from '../../landscape/cover.js'
import {mitres} from '../../survey/streetProfile.js'
import {villageLanes} from '../../survey/crawleyMill.js'
import {upperLanes,apleyWalk} from '../../survey/upperWindrush.js'
import {uplandLanes,fieldWalks} from '../../survey/crawleyNorth.js'

// 1904. SP3210–3412. Plan gives the enclosure and the broken lines
// inside it. The surface and the amount of wear are interpretations.
// Extend the grass down to the wheelway, with a rubbed edge inside
// the bend. No raised pavement or gutter through the village.
const dry={colour:'#9a9559',height:.125,priority:6}
const bank={colour:'#84894c',height:.23,priority:6}
const meadow={colour:'#7f8e50',height:.19,priority:6}
const hollow={colour:'#687645',height:.29,priority:7}
const edge={colour:'#a6956d',height:.029,priority:8}
const road={colour:'#b4a386',height:0,priority:12}
const gravel={colour:'#b09a74',height:0,priority:11}
const earth={colour:'#8d7751',height:.007,priority:11}
const grass={colour:'#93904b',height:.071,priority:12}
const tread={colour:'#aa9765',height:.017,priority:13}
const wheel={colour:'#aa8b60',height:0,priority:13}

function way(rows,skin,margin,drain=0){
  const offsets=mitres(rows)
  const sections=rows.map(([a,b,w,left,right],i)=>{
    const [x,z]=offsets[i]
    const at=d=>[a+d*x,b+d*z]
    const r=w/2
    return {at,r,left,right}
  })
  for(let i=1;i<rows.length;i++){
    const pair=[sections[i-1],sections[i]]
    function strip(start,end,material){
      const [[a,b],[c,d]]=pair.map(p=>[p.at(start(p)),p.at(end(p))])
      parcel([a,b,d,c],material)
    }
    strip(p=>-p.r-p.left,p=>p.r+p.right,margin)
    for(const side of [-1,1]){
      const verge=p=>side<0?p.left:p.right
      if(drain===side&&pair.every(p=>verge(p)>1.22))
        strip(p=>side*(p.r+verge(p)-.85),p=>side*(p.r+verge(p)-.14),hollow)
      strip(p=>side*(p.r-.14),p=>side*(p.r+Math.min(.53,verge(p)*.38)),edge)
    }
    strip(p=>-p.r,p=>p.r,skin)
    if(skin!==earth||pair.some(p=>p.r<.94))continue
    strip(p=>-p.r*.28,p=>p.r*.28,grass)
    for(const k of [-1,1]){
      const track=p=>k*Math.min(.79,p.r*.62)
      strip(p=>track(p)-.212,p=>track(p)+.212,wheel)
    }
  }
}

export function crawleyWays(){
  const [dryLane,bridge,mill,hill,farm,college,chapel,croft]=villageLanes
  const [witney,foxburrow,bury,newMill,cart,quarry]=upperLanes
  way(witney,road,dry,1)
  way(foxburrow,road,dry)
  way(bury,gravel,bank)
  way(newMill,gravel,meadow,-1)
  way(cart,earth,bank,1)
  way(quarry,earth,dry)
  way(dryLane,road,bank,-1)
  way(bridge,road,meadow,-1)
  way(mill,gravel,meadow)
  way(hill,road,dry)
  way(farm,gravel,bank,1)
  way(college,road,dry)
  way(chapel,gravel,bank)
  way(croft,earth,bank)
  const [west,track,...high]=uplandLanes
  way(west.slice(0,3),earth,bank)
  way(west.slice(2),tread,bank)
  way(track,earth,dry)
  for(const line of high)way(line,gravel,dry)
  for(const line of apleyWalk)way(line.map(p=>[...p,.57,.48]),tread,meadow)
  for(const [i,walk] of fieldWalks.entries()){
    path(walk,i===2?2.13:1.72,{...grass,priority:9})
    path(walk,i===2?1.23:.91,tread)
  }
  // Splays, cart standings and passing spaces at the wider stations.
  for(const [x,z,w,d,yaw] of [
    [-16281,-4845,6.2,2.87,-.39],[-16332,-4802,6.61,2.97,-.81],
    [-16460,-4969,6.49,3.84,.41],[-16537,-5019,6.8,3.47,.66],
    [-16519,-5552,6.12,4.18,.35],[-16691,-4455,6.28,3.61,.39],
    [-16898,-5521,6.58,4.15,-.25],[-16913,-5565,4.12,3.53,.74],
    [-17074,-5188,4.11,3.63,.38],[-17169,-5519,5.13,3.47,-.26],
    [-17130,-5672,4.77,3.16,.49],[-17476,-5384,5.16,2.21,-.81],
    [-16966,-5995,4.91,3.65,.14],[-17968,-5416,5.71,2.93,.14]
  ])oval(x,z,w,d,yaw,gravel)
  // B.R. 119 starts on the gravel beside the cottages. At the other
  // end the footway climbs the dry lip from the bridge to 186.
  path([[-17067,-5205],[-17063,-5204],[-17056,-5205]],2.53,tread)
  path([[-17296,-4674],[-17295,-4665]],3.18,tread)
}
