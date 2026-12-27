import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {run,face,gradedSill,groundLevel,stack,pi,slate,iron,brickHead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {flatArch} from '../../architecture/masonry/brickwork.js'

// OS 25-inch Osney inset SP 501 060, 502 060, 502 059. Successive
// straight heads are independent jobs, with their own common roof,
// pitch, brick and window cuts. Keep the shifts at the ends of jobs.
const stone=material('ashlar','#d6c6a7'),white='#e6dac2',clay='#9b5139'
const red=material('brick','#994b35'),yellow=material('brick','#bc975f')
const paint=['#34443a','#533328','#303e49']

function room(f,id,x,y,width,height,bars,dress,field){
  f.opening({id,x,y,width,height,kind:'sash',lights:bars,rows:bars===3?4:2,sill:stone})
  const head=y+height/2
  if(dress==='gauged')flatArch(f,{positions:[{x,y:head}],width,field,brick:'#b1714c',rows:3,splay:.105})
  if(dress==='stone')f.box(x,head+.091,.032,width+.31,.182,.129,stone)
  if(dress==='arch')brickHead(f,x,head+.014,width,'#c69c63')
}

// The west bank houses have two distinct lower sash boxes. At the
// water end of the range the narrower upper margin lights frame the
// centre sash in a common sill. Street View May 2026 by Swan Street.
function bank(f,key,x,hand,span,eaves){
  const u=x-hand*.66
  for(const k of [-1,1]){
    room(f,key+'-pair-'+k,u+k*.417,1.62,.734,1.49,1,'arch')
    room(f,key+'-margin-'+k,u+k*.799,eaves-1.2,.421,1.35,1,'arch')
  }
  room(f,key+'-middle',u,eaves-1.2,.958,1.35,2,'arch')
  f.box(u,eaves-1.92,.042,2.18,.112,.17,stone)
  room(f,key+'-landing',x+hand*(span/2-.76),eaves-1.2,.77,1.35,1,'arch')
}

// The case backs into the cut wall so that even the cornice is behind
// the footway. The width of no. 69's combined display is inferred.
function shop(f,key,x,span,trade){
  const width=span-.28
  f.aperture({x,width,base:-.38,top:3.725,part:key})
  const shop=f.elevation(key+'-case',face(f,x,-.682),{width,base:-.38,top:3.73})
  shop.shop({id:key,width,tint:'#334842',entry:1,trade,lights:trade?3:2,return:'splay'})
}

// The paired wings are square to the roof. Lay the cinder path on
// the line from the side door to the back of the actual plot instead.
// The near wall and the fence above the beds share a post at the turn.
const flags=new Color('#978674'),cinders=new Color('#a89576'),soil=new Color('#76583e')
function mix([a,b],[A,B],t){
  return [a+(A-a)*t,b+(B-b)*t]
}
function divide(a,b,wall){
  const f=run(...a,...b),h=wall?1.297:1.146,width=wall?.19:.132
  const fall=Math.atan2(groundLevel(f,f.w/2,0)-groundLevel(f,-f.w/2,0),f.w)
  f.box(0,h/2-.218,0,f.w,h+.436,width,wall?red:'#75563f',0,fall)
  if(wall)f.box(0,h+.049,0,f.w+.04,.098,.246,'#674e42',0,fall)
  f.block(0,0,f.w,width,false)
}
export function islandGarden(g,x,w,d,entry,a,b,last,length){
  const left=g.survey(x-w/2,-d),right=g.survey(x+w/2,-d)
  const mid=mix(a,b,.5),near=g.survey(x,-d),len=Math.hypot(mid[0]-near[0],mid[1]-near[1])
  const yard=Math.min(1,(length+.78)/len),joint=mix(left,a,yard)
  divide(left,joint,true)
  if(yard<.99)divide(joint,a,false)
  divide(a,b,false)
  if(last)divide(right,b,false)

  const draw=mouldings(g,380),[e,s]=g.survey(0,0),cos=Math.cos(g.yaw),sin=Math.sin(g.yaw)
  // Ruled strips follow the terrain across the splayed plots.
  function corner(r,t,y){
    const [u,v]=mix(mix(left,a,t),mix(right,b,t),r)
    const l=(u-e)*cos-(v-s)*sin,z=(u-e)*sin+(v-s)*cos
    return [l,groundLevel(g,l,z)+y,z]
  }
  function strip(lo,hi,t,end,level,c){
    const n=Math.ceil((end-t)*len/2.8)
    let p=corner(lo,t,level),q=corner(hi,t,level)
    for(let i=1;i<=n;i++){
      const v=t+(end-t)*i/n,r=corner(lo,v,level),s=corner(hi,v,level)
      draw(c,p,q,s,r)
      p=r
      q=s
    }
  }
  strip(0,1,0,yard,.062,flags)
  if(yard>=.98)return
  const door=entry>x?.193:.807
  strip(door-.082,door+.082,yard,.999,.079,cinders)
  if(len>9&&yard<.88)strip(entry>x?.36:.116,entry>x?.884:.64,yard+.04,.936,.044,soil)
}

export function islandRow(id,from,to,count,colour,eaves,depth,ends,lengths,scullery,options={}){
  const g=run(...from,...to),w=g.w/count,rise=.302*depth
  const {dress='gauged',bars=3,render=false,band=false,windows=1,first=1,shops,source}=options
  const wall=material(render?'render':'brick',colour)
  const {model,front,rear}=streetRange({id,period:1914,
    source:source??'OS 25-inch Osney inset SP 501–502 060. Osney Town Conservation Area Appraisal pp 14–17, figs 29–33. Street View Jan 2021 and May 2026.',
    inferred:'Door handing outside surviving rows, colours, heights of kitchen roofs and rear openings.',
    depth,eaves,storeys:2,wall,frontDepth:shops?.84:.214,roof:{type:'pitched',rise,cover:slate}},g)
  for(const plane of [front,rear])plane.box(0,eaves-.053,.118,g.w,.124,.169,iron)
  const edge=i=>[ends[0]+(ends[2]-ends[0])*i/count,ends[1]+(ends[3]-ends[1])*i/count]
  const plots=[]
  for(let i=0;i<count;i++){
    const key='plot-'+(i+1),x=(i+.5-count/2)*w,l=x-w/2
    const hand=options.hands?.[i]??(i%2?-first:first),entry=x+hand*(w/2-.76)
    const u=x-hand*Math.min(.86,w*.17),sill=gradedSill(g,entry,1.04,.145)
    const isShop=shops&&Object.hasOwn(shops,i)
    if(isShop)shop(front,key,x,w,shops[i])
    else{
      const top=2.436,fan=options.round?.446:.302
      front.door({id:key+'-door',x:entry,z:-.121,width:.921,sill,height:top-sill-fan,
        fanlight:options.round?'round':'square',fanHeight:fan,paint:paint[(i+count)%3],trim:white})
      g.box(entry,sill-.188,.027,1.068,.37,.437,stone)
      if(options.round||dress==='arch')brickHead(front,entry,top+.013,.945,'#ae744e')
      else if(dress==='stone')g.box(entry,top+.096,.033,1.265,.19,.145,stone)
      else if(!render)flatArch(front,{positions:[{x:entry,y:top}],width:.965,field:colour,brick:'#bb8053',rows:3,splay:.11})
      if(windows!=='bank')room(front,key+'-room',u,1.594,1.089,1.527,bars,dress,colour)
    }
    if(windows==='bank')bank(front,key,x,hand,w,eaves)
    else{
      room(front,key+'-chamber',u,isShop?4.564:eaves-1.272,1.037,isShop?1.233:1.385,bars,dress,colour)
      if(windows===2||(Array.isArray(windows)&&windows.includes(i)))
        room(front,key+'-stair',entry,eaves-1.214,.77,1.27,bars===3?2:1,dress,colour)
    }
    if(hand===1||i===0){
      const a=l+.104
      for(const z of [.114,-depth-.114])g.cyl(a,eaves/2-.036,z,.044,.045,eaves,iron,7)
      stack(face(g,l+(i?0:.42),-depth*.5,pi/2),0,eaves+rise-.35,0,i?4:2,clay)
    }
    const length=lengths[i]
    const back=length?x-hand*w*.246:u
    room(rear,key+'-rear',-back,1.54,.97,1.34,2)
    room(rear,key+'-upper',-back,eaves-1.34,.924,1.26,2)
    if(!ends)continue
    scullery(g,x,w,depth,entry,{length,width:w*.48,height:2.51,wall:colour,model,id:key})
    plots.push([g,x,w,depth,entry,edge(i),edge(i+1),i===count-1,length])
  }
  if(count%2===0&&first===1)stack(face(g,g.w/2-.41,-depth*.5,pi/2),0,eaves+rise-.35,0,2,clay)
  front.course({y:.14,height:.414,depth:.067,material:render?stone:red})
  if(band)for(const [y,h] of [[2.92,.166],[eaves-.36,.084]])
    front.course({y,height:h,z:.023,depth:.068,material:band==='red'?red:yellow})
  return plots
}
