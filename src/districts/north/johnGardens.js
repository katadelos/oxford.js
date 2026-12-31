// St John's estate, c.1909. Party lines and mews interruptions from
// OS 1:500 and 25-inch revisions, cf. Worlledge pp.7–12, 22. Infer
// kitchen walks, wickets, pruning and planting within the enclosures.
// The southern stable yards and little brick street are much barer.
import {face,sides,pi} from '../../architecture/range.js'
import {path,parcel,gravel,lawn,oval} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {divide,opening} from './beaumontGardens.js'
import {border} from './beaumontBorders.js'

const court={colour:'#9c8566',height:0,priority:12}
const soil={colour:'#675137',height:0,priority:13}
const wellington=[[-48.32,-338.88],[-44.8,-317.5],[-29,-251.2]]
const upper=[[-29,-251.2],[-22.39,-215.44]]
const lower=[[-22.4,-184.7],[-15.7,-149.2],[-1.557,-92.68]]
// A single wall between back-to-back gardens. Intersect each party
// line with it, including the change of skew behind Wellington Square.
function spine(kind,start,b){
  if(kind==='walton'){
    if(start< -209)return b< -247.6?wellington:upper
    if(b<=-89.5)return lower
  }else if(kind==='mews'&&start< -80)return lower
  else if(start===-233)return b< -260?wellington:upper
}

export function sharedWalls(){
  divide(upper,1.87,true)
  divide(lower,1.879,true)
}

function distance(f,x,line){
  const [a,b]=f.survey(x,0),[A,B]=f.survey(x,-1)
  const j=line!==upper&&b+(B-b)*(line===wellington?17:19)>line[1][1]?1:0
  const [l,u]=line[j],[r,v]=line[j+1],t=(r-l)/(v-u)
  return (l+(b-u)*t-a)/(A-a-(B-b)*t)
}

export function gardens(s,plots,kind,start,service){
  const john=kind==='john',east=plots[0].f.survey(1,0)[1]>start
  for(const [j,p] of plots.entries()){
    const {f,i}=p,half=f.w/2
    const point=(x,r)=>f.survey(x,-r)
    const previous=plots[j-1],next=plots[j+1]
    const ends=sides.map(side=>{
      const adjacent=side===1?next:previous
      const b=point(half*side,0)[1]
      const line=spine(kind,start,Math.round(10*b)/10)
      if(line){
        const d=distance(f,half*side,line)
        // End the long south Walton plots at the change to the
        // stable yard. The next garden returns against its flank.
        if(i!==36)return d
      }
      return adjacent&&Math.abs(p.end-adjacent.end)<2.2?(p.end+adjacent.end)/2:p.end
    })
    p.left=ends[0];p.right=ends[1]
  }
  for(const [j,p] of plots.entries()){
    const {f,i,d,left,right,wing}=p,w=f.w,k=i%2?1:-1,half=w/2
    const land=(x,r)=>f.survey(x,-r)
    const a=land(-half,d),b=land(half,d),c=land(half,right),e=land(-half,left)
    const end=(left+right)/2,length=Math.min(left,right)-d
    const previous=plots[j-1],next=plots[j+1]
    const street=john&&(east?[10,14,17,21,29,31]:[48,50,52,37,41]).includes(i)
    const access=john&&(east?[2,22,33]:[35,60,61,63]).includes(i)
    const entrance=access?(i===2||i===35||i===61?-1:1):0
    const clipped=kind==='mews'||length<8
    const sideDoor=i===61?10.112:Math.min(7.19,length*.62)
    parcel([a,b,c,e],clipped?court:lawn)
    const stop=side=>side<0?left:right
    for(const side of sides){
      const adjacent=side<0?previous:next
      if(side<0&&adjacent)continue
      const point=v=>land(half*side,v)
      const foot=Math.min(d,adjacent?.d??d)
      const tip=Math.max(stop(side),adjacent?.left??0)
      if(side===entrance&&tip-foot>4){
        const centre=foot+sideDoor
        divide([point(foot),point(centre-.889)],1.955)
        opening(point(centre-.889),point(centre+.889),2.161,-side)
        divide([point(centre+.889),point(tip)],1.955,true)
        const inner=-k*(wing?half-1.386:w*.235)
        path([land((half+1.38)*side,centre),land(inner,centre)],1.126)
        const outer=(half-.375)*side,join=inner+side*.398
        if(wing&&Math.abs(join-outer)>.28)
          pavedApron(f,Math.min(join,outer),-centre-.423,Math.abs(join-outer),.846,
            Math.ceil(Math.abs(join-outer)/.72),1,.046,.044)
      }else divide([point(foot),point(tip)],adjacent?1.534+.086*(i%4):1.971,
        !adjacent||john&&i%4===0)
    }
    const atBack=x=>land(x,left+(x/w+.5)*(right-left))
    const orchard=length>8
    const x=-k*(wing?half-1.05:w*.235)
    const garden=wing?d+4.247:d+.85
    const gate=-k*(half-1.386)
    if(street){
      divide([e,atBack(gate-.855)],1.822,k===1)
      divide([atBack(gate+.855),c],1.822,k===-1)
      opening(atBack(gate-.855),atBack(gate+.855),2.025)
    }else if(!spine(kind,start,f.survey(0,0)[1]))divide([e,c],1.792,!clipped&&i%3===1)
    if(length<.91)continue
    const apron=Math.min(wing?4.336:1.47,length-.068)
    parcel([a,b,land(half,d+apron),land(-half,d+apron)],court)
    const lengthOfWalk=wing?4.247:.74
    pavedApron(f,x-.536,-d-lengthOfWalk,1.072,lengthOfWalk,2,wing?6:1,.057,.066)
    const way=[land(x,d),land(x,garden)]
    if(garden<end-1.6)way.push(land(gate,end-1.19))
    if(street)way.push(atBack(gate),land(gate,left+(gate/w+.5)*(right-left)+2.77))
    else way.push(land(gate,Math.min(left,right)-.525))
    path(way,.934,gravel)
    if(wing&&john&&end>garden+2.5){
      // Meet the through flags of a wicket exactly. The enclosed plots
      // need only a short length of hardstanding by the scullery.
      const r=street?left+(gate/w+.5)*(right-left)-garden-.372:
        Math.min(length-1.37-4.247,access?sideDoor-3.824:1.782)
      pavedApron(f,gate-.397,-garden-r,.794,r,1,Math.ceil(r/.811),.041,.055)
    }
    if(wing){
      const width=Math.min(2.68,w-2.068)
      const rear=face(f,k*(half-width/2-.079),-d-4.2,pi)
      service(rear,width,4.2,i%3?5.74:3.31,'wing')
      path([land(x,d+4.66),land(k*(half-width/2),d+4.66)],.834)
    }
    if(length<2.82)continue
    const row=k*(half-.173)
    if(!orchard){
      if(end-garden>1.85)border(s,land(row,garden+.21),land(row,end-.435),-k,.687)
      if(end-garden>1.225)shrub(s,...land(k*(half-.632),end-.761),1.068)
      continue
    }
    // Use the long wall for climbers, leaving the morning light to
    // the herbaceous border. One narrower edge against the walk.
    const startBed=garden+.212,stopBed=Math.min(left,right)-(street?1.259:.51)
    const lip=access&&entrance===k?Math.min(stopBed,d+sideDoor-.666):Math.min(stopBed,startBed+5.812)
    if(lip>startBed+.425)border(s,land(row,startBed),land(row,lip),-k,.96)
    if(stopBed>startBed+7.13){
      const q=t=>land(k*(half-.563),t)
      laidHedge(s,[q(startBed+6.036),q(stopBed-.149)],i%3?.874:1.413,
        {species:i%3?'box':'privet',width:.562,management:'formal',obstacle:false})
    }
    if(length>12&&i%3!==1&&entrance!==-k){
      const q=t=>land(-k*(half-.385),t)
      laidHedge(s,[q(garden+.41),q(end-2.68)],.437,{species:'box',width:.337,management:'formal',obstacle:false})
    }
    const bedX=k*(half-.802)
    for(let j=0;j<Math.floor((stopBed-startBed)/2);j++){
      const r=startBed+1.317+2.063*j
      if(!access||Math.abs(r-d-sideDoor)>1.15)shrub(s,...land(bedX,r),.892+.207*Math.sin((j+1)*i))
    }
    if(street&&length>13){
      // Keep the higher planting off the gate swing and the walk.
      border(s,land(k*(half-.215),end-.225),land(-gate*.146,end-.225),k,.832)
      for(const v of [.877,1.684])shrub(s,...land(k*(half-v),end-.854),1.24-.233*v)
    }
    if(!clipped){
      const span=Math.min(1.66,w*.297)
      const r=Math.min(left,right)-(length>15?3.033:2.312),v=k*(half-span)
      const point=land(v,r)
      const [species,h,spread]=length>15&&i%3===0?['lime',8.479,.562]:
        i%4===1?['orchard',4.341,.752]:i%4===0?['holly',5.382,.751]:['maple',6.36,.611]
      oval(...point,.702,.713,.1,soil)
      if(!access||Math.abs(r-d-sideDoor)>1.02)standard(s,...point,h,species,{spread})
      if(length>16.2&&!access){
        const t=land(v,garden+3.143)
        standard(s,...t,i%2?4.916:3.873,'orchard',{spread:.615})
        for(const x of [-.575,.614])shrub(s,...land(v+x,end-1.396),.917)
      }
    }
  }
}
