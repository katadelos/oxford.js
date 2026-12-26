import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {facetedBay,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {battlement} from '../architecture/gothic/orders.js'
import {piercedTracery,cuspedHead} from '../architecture/gothic/tracery.js'
import {vaultRib} from '../architecture/gothic/vaults.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {ivy} from '../landscape/shoots.js'
import {site} from '../core/site.js'
import {facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,slate} from '../architecture/range.js'
import {portals} from '../architecture/portal.js'

// Lincoln, west fronts, c.1905. POX0064486 (1900–10) and POX0070124
// (1900–05) look north past the oriel, before the new Rector's Lodgings.
// POX0104365 for the court dormers. NHLE 1369669 dates the crenellation
// to 1824 and removal from the gate tower to 1966. Street View June 2022
// 4JM-ajMJAWfB0pJsgG18bQ and GCafqEUlpSSAxH1_KqNtVg for aperture groups.
const stone='#c9b693',trim='#d7c8a9',shadow='#9c896d',wall=material('ashlar',stone)

function light(f,id,x,y,n,height=1.98,width=n*.755+.14){
  f.opening({id,x,y,width,height,kind:'square',lights:n,rows:4,bars:1,trim:material('ashlar',trim)})
  const top=y+height/2+.112
  f.box(x,top,.069,width+.432,.102,.252,shadow)
  for(const k of sides){
    const end=x+k*(width/2+.154)
    f.box(end,top-.205,.058,.113,.444,.233,trim)
    f.box(end+k*.062,top-.41,.084,.237,.125,.292,shadow)
  }
}

function battlements(f,h,count){
  const w=f.w,step=w/(count-.5)
  f.box(0,h+.334,0,w,.786,.396,wall)
  f.box(0,h+.718,0,w,.112,.46,trim)
  f.box(0,h-.134,.114,w,.14,.366,shadow)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*step
    f.box(x,h+1.059,0,step*.5,.682,.396,wall)
    f.box(x,h+1.435,0,step*.5+.072,.104,.47,trim)
  }
}

function chimney(f,x,h,i){
  const y=h+5.19+(i%2)*.576
  f.box(x,(h+y)/2,-1.031,.759,y-h+.36,.884,wall)
  for(const [a,w] of [[-.713,.863],[-.205,.99],[0,1.073]])f.box(x,y+a,-1.031,w,.152,w+.078,trim)
  f.box(x,y+.332,-1.031,.551,.522,.651,stone)
  f.flue(x,y+.593,-1.031)
}

// POX0070126 and POX0065004. Each facet carries a pair, transomed
// below small glazed spandrels. Colour of the heraldic glass uncertain.
function oriel(model,end,f){
  const width=3.616,frontWidth=1.862,projection=.97,base=2.234,top=6.64
  f.part('oriel',{kind:'bay',x:0,y:(base+top)/2,width,height:top-base,frontWidth,projection})
  const bay=facetedBay(model,end,{plan:cantedPlan({width,frontWidth,projection}),id:'garden-oriel-front',
    base,top,wall,faces:[{id:'garden-oriel-left'},{},{id:'garden-oriel-right'}],
    support:{strips:[[[1.69,.76,.18],[1.79,.84,.36],[2.06,.95,.85],[2.14,1,1],[base,1,1]]]}})
  for(const [i,b] of bay.leaves.entries()){
    const w=b.w-.19
    for(const [j,sill] of [2.596,4.518].entries()){
      const height=1.752,r=w/4-.056,holes=[]
      for(const k of sides){
        const x=k*w/4
        holes.push({mouth:[[x-r,.061],...cuspedHead(x,1.09,r,.343),[x+r,.061]],maxBevel:.021})
        holes.push({mouth:[[k*.042,1.318],[k*.042,1.613],[k*w*.202,1.495],[k*w*.115,1.438]],maxBevel:.012})
      }
      b.opening({id:'tier-'+(j+1)+'-light-1',x:0,y:sill+height/2,width:w,height,
        kind:'tracery',lights:2,rise:.319,bars:0},()=>{
        piercedTracery(placed(b,0,0,0,sill),{width:w,height,rise:.319,spring:height-.319,holes},
          {wall,stone,trim,depth:.106,pitch:0,glass:'#4a5051'})
      })
    }
    const n=i===1?6:4
    for(let j=0;j<=n;j++)b.box((j/n-.5)*b.w,6.89,.003,.062,.53,.156,trim)
    battlement(face(b,0,.083),{from:[-b.w/2,7.108],to:[b.w/2,7.108],
      count:n/2,low:.32,high:.458,depth:.167,pierced:true,stone,trim})
  }
  for(const y of [2.32,4.418,6.538,7.104])
    bay.band(y,trim,[[0,-.082],[.082,-.039],[.107,.028],[0,.096]])
}

// POX0065014: count back from the tower to the two cross walls.
// Dressed sashes on the inside do not follow the Turl mullions.
function court(rear,id,mid,h,depth,rise){
  const north=id==='lincoln/front-north',south=id==='lincoln/front-south'
  const openings=north?[[7.09,0,1],[8.61,1,1],[10.57,1,1],[12.81,1,0]]:
    south?[[21.56,1,2],[23.84,1,0],[25.96,2,1],[27.81,1,1]]:
    [[36.43,2,2],[39.01,-1,1],[41.28,0,2],[44.45,2,1],[47.74,1,2],[50.39,-1,1],[53.08,2,2]]
  for(const [i,[at,n,u]] of openings.entries()){
    const x=mid-at
    if(n<0)rear.door({id:'stair-'+i,x,width:1.154,height:2.452})
    for(const [j,size] of [n,u].entries())if(size>0){
      const y=j?5.62:1.855,w=size===2?1.44:.956
      rear.opening({id:'court-'+i+'-'+j,x,y,kind:'sash',width:w,height:j?2.11:1.918,
        lights:size+1,rows:4,trim:'#b8ac98'})
      rear.box(x,y+(j?1.15:1.047),.077,w+.341,.133,.249,trim)
      for(const k of sides)rear.box(x+k*(w/2+.115),y+.891,.053,.112,.376,.223,shadow)
    }
  }
  const masks=[],slope=rise*2/depth
  for(const at of north?[7.58,10.4,13.25]:south?[21.58,24.36,27.21]:[36.62,39.85,43.06,46.32,49.53,52.78]){
    const cut=dormer(rear,{x:mid-at,y:h+.92*slope,z:-.92,pitch:slope,lift:1.347,opening:1.55,headRise:0,rise:.657})
    masks.push({...cut,plan:cut.plan.map(([x,z])=>[-x,-depth-z])})
  }
  return masks
}

function tower(f,rear,depth,head){
  light(f,'chamber',0,6.382,2,2.479,1.991)
  f.opening({id:'niche',kind:'pointed',x:0,y:11.27,width:.869,height:1.839,lights:1,rows:3,rise:.419})
  rear.opening({id:'upper',kind:'square',x:0,y:11.32,width:.705,height:1.59,lights:1,rows:3})
  rear.opening({id:'chamber',kind:'sash',x:0,y:6.08,width:1.571,height:2.23,lights:3,rows:4})
  rear.box(0,7.31,.082,1.946,.142,.274,trim)
  ivy(rear,[[-1.54,7.53,.059,.479,2.99],[.58,9.61,.073,1.319,.55],[1.611,4.56,.077,.491,2.623]])
  // Cox's two figures date to 2009 (Oxford Heritage Walks II, ch.4).
  // Leave the flanking recesses empty. 2022 Street View for placement.
  for(const k of sides){
    const x=k*1.51,hood=retain(f,'niche-hood')
    f.aperture({x,width:.693,base:10.42,top:12.06})
    f.box(x,11.24,-.14,.69,1.64,.033,'#796951')
    for(const j of sides)f.box(x+j*.355,11.24,-.031,.11,1.72,.271,trim)
    f.box(x,12.08,.011,.855,.163,.318,trim)
    for(const j of sides){
      hood.beam(x+j*.334,11.796,.076,x,12.032,.076,.098,trim)
      hood.cyl(x+j*.297,12.215,.066,.017,.077,.258,trim,6)
    }
    f.cyl(x,10.29,.061,.407,.197,.283,shadow,8)
    f.box(x,10.441,.041,.9,.098,.532,trim)
    f.box(k*2.452,7.094,.089,.386,14.831,.389,trim)
    f.box(k*2.452,11.179,.303,.54,.214,.621,shadow)
    f.box(k*1.937,3.72,.108,.135,.8,.31,trim)
  }
  // Rib stations inferred. Follow the same arch as the entrance so
  // the diagonal ribs meet the soffit along their whole length.
  const start=2.02,step=(depth-start)/2
  for(let i=0;i<2;i++){
    const z=-start-step*(i+.5)
    for(const k of sides)vaultRib(f,head.map(([x,y])=>[x,y-.04,z+k*x*step/2.66]),new Color(trim),.148)
    retain(f,'boss').ball(0,3.463,z,.174,.142,.174,stone)
  }
  for(const z of [-start,-start-step])vaultRib(f,head.map(([x,y])=>[x,y-.04,z]),new Color(stone),.183)
}

function gableEnd(model,s,w,h,depth,rise){
  const end=face(s,w/2,-depth/2,pi/2)
  gableFace(end,{width:depth,base:h,eaves:h,rise,wall})
  const f=model.elevation('garden',end,{width:depth,base:0,top:h+rise})
  oriel(model,end,f)
  for(const k of sides){
    for(let i=0;i<4;i++){
      const x=(i+.5)*depth/8,y=h+(3.5-i)*rise/4
      end.box(k*x,y+.24,.047,depth/8,.772,.421,wall)
      end.box(k*x,y+.641,.049,depth/8+.06,.113,.49,trim)
    }
  }
  light(f,'attic',0,8.952,2,1.827)
}

export function lincolnTurl(){
  // Same survey axes as the two courts. Each gate retains the surveyed
  // centre and its full 2.66 m opening through to the quad.
  const m=placed(site(0,0,465,179),-22.85,-12.67,.288,0),portal=portals({stone,trim})
  function range(id,left,right,setback,depth,h,rise,openings,stacks,count,gate){
    const w=right-left,mid=(left+right)/2
    const s=face(m,setback,mid,-pi/2)
    const model=building(s,{id,period:1905,width:w,depth,eaves:h,wall,
      roof:{kind:rise?'pitched':'flat',rise,cover:slate},
      source:'NHLE 1369669. POX0064486, POX0070124 and POX0104365. OS 25-inch street line.',
      inferred:'Stone weathering, mouldings, parapet heights, shaft spacing, vault depth and court openings.'})
    const f=model.elevation('front',s,{base:-1,skin:true})
    const rear=model.elevation('court',face(s,0,-depth,pi),{base:-1,skin:true})
    const top=gate?gate.height:0
    for(const [a,b] of gate?[[left,gate.at-1.33],[gate.at+1.33,right]]:[[left,right]]){
      const x=(a+b)/2-mid
      const endSkin=rise?0:facingDepth
      s.box(x-Math.sign(x)*endSkin/2,(h-1)/2,-depth/2,b-a-endSkin,h+1,depth-2*facingDepth,wall)
      s.block(x,-depth/2,b-a,depth)
      f.box(x,.314,.082,b-a,.839,.305,stone)
      f.box(x,.758,.137,b-a,.113,.345,shadow)
    }
    let mouth
    if(gate){
      const x=gate.at-mid
      s.box(x,(h+top)/2,-depth/2,2.66,h-top,depth-2*facingDepth,wall)
      mouth=portal(f,{id:'passage',x,width:2.66,depth,height:top,gates:true,spring:top-1.067,cut:true,rear})
      f.box(x,top+.529,.103,3.932,.161,.385,trim)
    }
    battlements(f,h,count)
    if(id!=='lincoln/chapel-west')battlements(rear,h,count)
    if(rise){
      const cuts=court(rear,id,mid,h,depth,rise)
      roofPlanes(s,{wings:[{width:w,depth,z:-depth/2,y:h,rise}],openings:cuts,colour:slate,thickness:.092})
      s.box(0,h+rise,-depth/2,w,.143,.179,slate)
      for(const k of id==='lincoln/chapel-west'?[-1]:sides)s.gable(k*(w/2-.094),h,-depth/2,.188,rise,depth,wall)
      if(id==='lincoln/front-north'){
        const lane=face(s,-w/2,-depth/2,-pi/2)
        lane.box(0,h-.127,.054,depth,.191,.31,trim)
        lane.box(0,.352,.043,depth,.885,.214,stone)
      }
    }else{
      tower(f,rear,depth,mouth.intrados)
      for(const k of sides){
        const side=model.elevation('return-'+k,face(s,k*w/2,-depth/2,k*pi/2),{width:depth,base:-1,top:h,skin:true})
        battlements(side,h,6)
        for(const j of sides)light(side,'slit-'+j,j*1.38,11.668,1,1.376,.535)
      }
      s.box(0,h+.021,-depth/2,w,.133,depth,'#757572')
    }
    for(const [i,[at,n]] of openings.entries()){
      const x=at-mid
      for(const [j,y] of [1.969,5.739].entries()){
        light(f,'bay-'+i+'-'+j,x,y,n,j?2.219:1.846)
      }
    }
    stacks.forEach((at,i)=>chimney(f,at-mid,h,i))
    if(id==='lincoln/chapel-west')gableEnd(model,s,w,h,depth,rise)
  }
  range('lincoln/front-north',0,14.605,0,7.3,7.62,3.02,[[2.02,2],[5.77,2],[9.41,2],[12.94,2]],[3.76,10.92],11)
  range('lincoln/gate',14.605,19.895,-.32,7.94,14.51,0,[],[],4,{at:17.25,height:3.59})
  range('lincoln/front-south',19.895,34.63,0,7.3,7.62,3.02,[[21.448,2],[24.592,1],[27.827,1],[32.16,2]],[22.61,28.915],11)
  range('lincoln/chapel-west',34.63,62.46,1.365,7.55,7.91,3.51,
    [[35.897,2],[38.676,1],[44.172,1],[46.72,2],[49.623,1],[52.497,1],[56.337,2],[60.387,2]],
    [36.159,43.66,51.452,59.223],20,{at:41.28,height:3.36})
}
