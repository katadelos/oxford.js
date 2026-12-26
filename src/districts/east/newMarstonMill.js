import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {run,face,pi,sides,stack,gradedSill,groundLevel,iron,oak,slate} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {fieldEdges} from './newMarstonEdges.js'

const stone=material('rubble','#baa27f'),dress=material('ashlar','#d2bd97')
const brick=material('brick','#964d34'),board=material('wood','#77533b')
const source='OS SP526066, SP527066. King’s Mill Farm, cowman at King’s Mill Cottage, Baker household 1911 census.'

function house(id,a,b,width,depth,yaw,eaves,rise,wall,roof){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const X=a+s*depth/2,Z=b+c*depth/2
  const from=[X-c*width/2,Z+s*width/2],to=[X+c*width/2,Z-s*width/2]
  const f=run(...from,...to)
  const range=streetRange({id,from,to,period:1913,depth,eaves,wall,gableEnds:sides,
    source:id==='new-marston/mill-house'?'HE 1047222, OS SP526066, Headington History, King’s Mill House.':source,
    inferred:'Ancillary ranges, carpentry, finishes, yard and window positions.',
    roof:{kind:'gable',cover:roof,rise}},f)
  for(const p of [range.front,range.rear]){
    p.box(0,eaves-.072,.154,width+.23,.131,.137,iron)
    p.cyl(width/2-.17,eaves/2-.203,.123,.059,.059,eaves+.25,iron,7)
  }
  return range
}
function light(f,id,x,y,width,height,lights){
  f.opening({id,kind:'casement',x,y,width,height,lights,rows:3})
  f.box(x,y+height/2+.073,.028,width+.239,.137,.112,dress)
}

// The 1857 sale already describes a cottage. Preserve the small offset
// porch, slate and attic casements. Existing L20 dimensions and EA
// heights, SP52664 06676. Race gearing inferred.
export function kingsMill(s){
  const w=8.45,d=5.68
  const {front,rear,ends}=house('new-marston/mill-house',1663.25,-175.44,w,d,.094,5.03,2.15,stone,slate)
  for(const k of sides){
    const g=ends[k]
    light(g,'attic',.07,5.84,1.04,.87,2)
    light(g,'chamber',-.4,3.87,1.47,1.2,3)
    for(let i=0;i<14;i++)for(const j of sides){
      const dx=i%2?.55:.29,dz=i%2?.31:.56
      front.box(k*(w-dx)/2,.17+i*.352,j*(d-dz)/2-d/2,dx+.068,.315,dz+.068,dress)
    }
    for(const y of [1.37,3.85]){
      light(rear,'mill-'+k+'-'+y,k*2.49,y,1.62,1.32,3)
      if(y>2||k>0)light(front,'lane-'+k+'-'+y,k*2.49,y,1.61,1.31,3)
    }
  }
  stack(front,-3.43,6.731,-d/2,2,brick)
  const porch=face(front,-1.74,2.36)
  porch.w=3.94
  const p=streetRange({id:'new-marston/mill-porch',period:1913,depth:2.36,eaves:2.91,wall:stone,
    roof:{kind:'lean-to',rise:0,cover:slate},source,inferred:'Door and return light',gableEnds:sides},
    porch,()=>porch.box(0,3.332,-1.18,4.24,.159,2.83,slate,0,0,.341))
  const sill=gradedSill(porch,0,1.14)
  p.front.door({id:'door',x:0,sill,width:1.14,height:2.093,paint:'#2c4b39'})
  porch.box(0,sill-.233,.166,1.43,.414,.379,dress)
  path([porch.survey(0,.24),porch.survey(.42,1.83),[1664,-165.98]],1.23)
  // The southwest quoin stands high on the bank above the race.
  // Return a low plinth to meet the rise without tilting the sills.
  ends[-1].course({y:.462,height:1.183,z:.007,depth:.123,material:stone})
  light(p.ends[1],'porch',0,1.53,.953,1.172,2)
  const cheek=mouldings(porch,800),rubble=new Color(stone.tint)
  for(const k of sides){
    const x=1.97*k,points=[[x,2.91,0],[x,2.91,-2.36],[x,3.75,-2.36]]
    cheek(rubble,...(k>0?points:points.reverse()))
    porch.beam(x,2.89,0,x,3.73,-2.36,.103,oak)
  }
  // Narrow cottage backs look across the lane to Magdalen's trees.
  for(const [id,a,b,width,depth,yaw,h,units,wall] of [
    ['new-marston/farm-pair',1725,-155.8,11.9,5.8,.09,4.96,2,stone],
    ['new-marston/farm-house',1736,-155.4,8.8,5.2,.24,4.54,1,material('render','#d6c8a9')]
  ]){
    const {front,rear,ends}=house(id,a,b,width,depth,yaw,h,depth*.406,wall,slate)
    for(let i=0;i<units;i++){
      const x=width*((i+.5)/units-.5),k=i?-1:1,u=x+k*1.37
      front.door({id:'entry-'+i,x:u,width:1.061,height:2.061,sill:gradedSill(front,u,1.061),paint:'#304238'})
      front.box(u,2.391,.31,1.88,.136,.927,slate,0,0,.38)
      for(const y of [1.39,h-1.113]){
        light(front,'fold-'+i+'-'+y,x-k*1.04,y,1.56,1.22,3)
        light(rear,'back-'+i+'-'+y,-x+k*1.13,y,1.282,1.13,2)
      }
      light(front,'small-'+i,u,h-1.12,.824,1.117,1)
      if(units===1)light(rear,'dairy',-2.39,1.39,1.33,1.174,2)
    }
    stack(front,units===1?-2.94:0,h+depth*.406-.421,-depth/2,units+1,brick)
    for(const k of sides)light(ends[k],'end',.25,h-1.21,1.302,1.204,3)
  }
  for(const [id,a,b,width,depth,yaw,h,n] of [
    ['new-marston/race-shed',1657.5,-185.8,7.3,3.3,-1.07,2.63,1],
    ['new-marston/north-byre',1752,-157.48,22.9,4.88,.069,3.58,4],
    ['new-marston/west-barn',1734.6,-142.4,10.5,8,1.32,3.35,2],
    ['new-marston/south-byre',1750,-139.45,17.76,3.7,pi+.1,2.84,3],
    ['new-marston/cart-shed',1761.35,-144,10.5,3.67,-1.602,3.03,2]
  ]){
    const {front,rear,ends}=house(id,a,b,width,depth,yaw,h,depth*.405,board,'#6a5b4c')
    for(let i=0;i<n;i++){
      const x=width*((i+.5)/n-.5)
      front.door({id:'pair-'+i,x,width:2.35,height:2.27,sill:.046,paired:true,kind:'boarded',paint:oak})
      front.box(x,2.395,.064,2.74,.177,.248,oak)
      rear.opening({id:'air-'+i,kind:'fixed',x,y:h-.65,width:1.31,height:.549,lights:4,rows:1})
      for(const k of sides)front.beam(x+k*1.1,.226,.018,x+k*.1,2.122,.018,.092,'#835e42')
    }
    for(const k of sides)light(ends[k],'end',0,1.672,1.46,1.148,3)
    for(const p of [front,rear])p.course({y:.112,z:.024,height:.789,depth:.107,material:brick})
  }
  farmEntries(s)
}

// OS King’s Mill Farm. The walls turn in at both entries, leaving the
// corner clear for a cart. Gate widths, rubble and coping are estimates.
function farmEntries(s){
  for(const line of [
    [[1685,-161],[1706,-162],[1708,-159],[1709,-148]],
    [[1716,-158],[1716,-163],[1768,-165],[1768,-152]],
    [[1780,-146],[1780,-166],[1846,-169]]
  ])for(let i=1;i<line.length;i++){
    const f=run(...line[i-1],...line[i]),n=Math.ceil(f.w/3.46)
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5),y=groundLevel(f,u,0),w=f.w/n
      f.box(u,y+.344,0,w+.012,1.357,.398,stone)
      f.box(u,y+.944,0,w,.089,.44,dress)
      for(const k of sides)f.box(u,y+1.077,k*.127,w,.116,.317,dress,0,0,k*.28)
    }
    f.obstacle(0,0,f.w,.414)
  }
  for(const [x,z,w] of [[1711.7,-161.32,5.08],[1774,-164,5.82]]){
    const f=run(x-w/2,z+.08,x+w/2,z-.08)
    for(const k of sides){
      const u=k*w/2,y=groundLevel(f,u,0)
      f.box(u,y+.39,0,.47,1.94,.47,brick)
      f.box(u,y+1.424,0,.571,.147,.571,dress)
      f.obstacle(u,0,.51,.51)
      const leaf=face(f,u-k*.29,.167,-pi/2),v=w*.5-.18
      for(const a of [0,v])leaf.box(a,y+.612,0,.116,1.156,.109,board)
      for(let j=0;j<5;j++)leaf.box(v/2,y+.198+j*.224,0,v,.091,.079,board)
      leaf.beam(0,y+.2,.071,v,y+1.079,.071,.082,oak)
      leaf.obstacle(v/2,0,v,.129)
    }
    parcel([f.point(-3.64,-4.9),f.point(3.53,-5.13),f.point(w/2,0),f.point(2.165,4.7),
      f.point(-2.49,4.7),f.point(-w/2,0)],gravel)
  }
  path([[1711,-164],[1713,-153],[1718,-149],[1726,-149],[1726,-136]],2.73)
  path([[1775,-168],[1774,-147],[1774,-132],[1774,-109]],2.51)
  fieldEdges(s,[
    {kind:'ditch',points:[[1784,-163],[1818,-164],[1842,-166]],gaps:[]},
    {kind:'fence',points:[[1781,-144],[1782,-99],[1830,-94],[1846,-164]],gaps:[[22,3.55]]},
    {kind:'fence',points:[[1716,-133],[1719,-123],[1746,-126],[1763,-129]],gaps:[[17.2,2.11]]}
  ])
}
