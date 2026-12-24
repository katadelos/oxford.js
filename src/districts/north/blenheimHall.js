import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {facingDepth as skin} from '../../core/facade.js'
import {divide,settingOut} from '../../architecture/geometry/settingOut.js'
import {elevationGrid} from '../../architecture/elevationGrid.js'
import {pediment} from '../../architecture/classical/portico.js'
import {panelledAttic} from '../../architecture/classical/attic.js'
import {roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {leadRoof} from '../../architecture/roofs/leadRoof.js'
import {palaceWindow} from './blenheimWindows.js'
import {cornice,ledge} from './blenheimOrder.js'

// Blenheim c.1912. WGA blenhei31 gives the recessed round heads and
// raised corner dies behind the cheeks. Commons Blenheim-Palace.jpg,
// from the south, shows three rear lights, the wider centre, the lower
// hips and a row of skylights. WGA blenhei4 gives the stepped skyline.
// East side, upper bay spacings, glazing and lead details inferred.
const wall=material('ashlar','#c9b28a'),trim=material('ashlar','#dbc79e')
const lead='#737278',cap='#dfcaa5'
const half=8.05

function clerestory(f,a,side){
  const south=!side,w=south?half*2:a.span
  const limits={from:-w/2,to:w/2,mitres:south?[1,1]:side<0?[0,1]:[1,0]}
  const bays=elevationGrid(f,{widths:south?[5.02,6.06,5.02]:undefined,count:4,
    rows:{light:(g,{x,id,index})=>{
      const width=south&&index===1?2.58:2.03
      palaceWindow(g,x,(a.sill+a.spring)/2,width,a.spring-a.sill,true,id)
      for(const k of sides)g.box(x+k*(width/2+.174),a.spring-.073,.093,.324,.146,.21,trim)
    }}})
  const joints=[-w/2+.45,...bays.slice(1).map(bay=>bay.left),w/2-.45]
  const piers=[],corner=.162
  for(const [i,x] of joints.entries()){
    const end=i===0||i===joints.length-1
    if(end||south){
      // At the two rear corners the arris is proud of both walls.
      // The rear stone covers the end of the return. Strike the mitre
      // from that outer arris, not from the wall underneath it.
      const turn=end&&(!side||side*x<0)?Math.sign(x)*corner:0
      const body=end?.9:.76,width=body+Math.abs(turn),projection=end?corner:.124
      const pier=f.part('pilaster-'+i,{kind:'pier',x:x+turn/2,y:(a.base+a.band)/2,
        width,height:a.band-a.base,projection})
      piers.push(pier.id)
      f.box(south?pier.x:x,pier.y,projection/2,south?width:body,pier.height,projection,wall)
      // The rear cap covers the full depth of the side cap. Butt its
      // neighbour against the back edge so neither top face overlaps.
      const lip=.055,depth=.324,z=.133
      const extension=turn?(south?z+depth/2:z-depth/2)-lip:0
      f.box(x+Math.sign(turn)*extension/2,a.band-.15,z,body+2*lip+extension,.203,depth,trim)
    }
  }
  ledge(f,a.sill-.55,{...limits,around:piers,from:limits.from-corner*limits.mitres[0],
    to:limits.to+corner*limits.mitres[1],returns:side<0?[corner,0]:side>0?[0,corner]:[0,0]})
  cornice(f,a.band,limits)
  // The facing and roof use the same pier axes. The deck sits in
  // the coping bed, with the gutter against the back of the panels.
  return {depth:south?.23:.57,gutter:south?0:.298,flash:.145,parapet:(_, {y})=>{
    const attic={base:y-.035,top:a.coping,stone:wall,trim,lift:.26}
    if(south)for(const k of sides)
      panelledAttic(f,{...attic,id:'return-'+k,stations:[k*5.26,k*6.94].sort((a,b)=>a-b)})
    else panelledAttic(f,{...attic,stations:joints})
  }}
}

function lowerRoof(p,levels){
  const {eaves,north,south,wall:r,hallFront,hallBack}=levels
  const y=eaves+.024,run=3.56,mid=(north+south)/2
  const support=roofFootprint({z:mid,width:2*r,depth:south-north})
  const hall=roofFootprint({z:(hallFront+hallBack)/2,width:2*half,depth:hallBack-hallFront})
  const flank={depth:.115,gutter:.285}
  const lights=[]
  for(const k of sides)for(const z of divide(north+6.13,south-10.15,4)){
    const x=k*(r-flank.depth-flank.gutter-run-1.86)
    lights.push({wing:k<0?1:2,facet:k>0?0:1,plan:roofFootprint({x,z,width:1.21,depth:1.02}),bars:2})
  }
  leadRoof(p,{support,y,lead,thickness:.084,lights,rolls:{spacing:.778,origin:[0,north]},
    openings:[{plan:hall,apron:.196,upstand:.251}],
    edges:[{depth:.115,gutter:.265},flank,{depth:.43},flank],
    cover:({eaves:[[west,back],[east],[,front]]})=>{
      const pitch={depth:2*run,y:y+.093,rise:1.79,hip:run}
      const wings=[{...pitch,z:back-run,width:east-west}]
      for(const x of [west+run,east-run])
        wings.push({...pitch,x,z:(front+back)/2,width:back-front,yaw:pi/2})
      return {wings}
    }})
}

export function hallRoof(p,b,levels){
  const {eaves:base,clerestory:top,hallFront:n,hallBack:s,ridge}=levels
  const a=settingOut({base,top,n,s,ridge,span:g=>g('s')-g('n'),
    band:['top',-.24],sill:['base',1.03],spring:['top',-2.47],coping:['top',1.34]})
  const mid=(n+s)/2
  p.box(0,(top+base-.025)/2,mid,2*(half-skin),top-base-.025,a.span-2*skin,wall)
  const edges=[]
  for(const k of sides){
    const f=b.elevation(k<0?'hall-west':'hall-east',face(p,k*half,mid,k*pi/2),
      {width:a.span-2*skin,base,top,skin:true})
    edges[k>0?0:2]=clerestory(f,a,k)
  }
  const end=b.elevation('hall-south',face(p,0,s),{width:2*half,base,top,skin:true})
  edges[1]={depth:.32,flash:.145}
  edges[3]=clerestory(end,a,0)
  pediment(end,{y:top,width:2*half,rise:ridge-top,depth:.23,colour:cap,stonework:wall.tint})
  lowerRoof(p,levels)
  const support=roofFootprint({z:mid,width:a.span,depth:2*half,yaw:pi/2})
  leadRoof(p,{support,y:top,edges,lead,thickness:.102,rolls:{spacing:.66,origin:[0,mid]},
    cover:({eaves:[[east,back],[,front],[west]]})=>{
      // Keep the pediment pitch when the channel width changes.
      const y=top+(half-east)*(ridge-top)/half
      return {wings:[{z:(front+back)/2,width:back-front,depth:east-west,yaw:pi/2,y,rise:ridge-y}]}
    }})
}
