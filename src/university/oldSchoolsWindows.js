import {Color,MeshLambertMaterial} from 'three'
import {mobile} from '../core/device.js'
import {placed} from '../core/placement.js'
import {face,sides} from '../architecture/range.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {through,sample} from '../architecture/geometry/sketch.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,cap} from '../architecture/geometry/surfaces.js'
import {archPath,section} from '../architecture/profiles.js'

const dress=new Color('#d9c49e'),stone=new Color('#c2ad8b'),ash=new Color('#b6a07f')
const shade=new Color('#897354'),iron=new Color('#35332f'),lead=new Color('#504d43')
const glass=new Color('#566669'),shelved=new Color('#201c17')
const clearPane={fabric:new MeshLambertMaterial({
  transparent:true,opacity:.4,depthWrite:false}),tint:'#b8c7c9'}
clearPane.fabric.defines={CLEAR_QUARRY:1}
clearPane.fabric.userData.transmit=true

// Ranges, returns and staircases share the stone cutter's patterns in
// one site frame. Only the host cut and the glazing vary by position.
const orders=new WeakMap()
function order(f){
  if(!orders.has(f.beforeBatch)){
    const stonework=gothicOrder(f)
    orders.set(f.beforeBatch,stonework)
    f.beforeBatch(()=>{
      stonework.finish()
      orders.delete(f.beforeBatch)
    })
  }
  return orders.get(f.beforeBatch)
}

// Clark, A Bodleian Guide for Visitors (1906), pp.1,14 and plate III.
// Refacing had removed the transoms. The black cross lines in Taunt
// POX0105058 (1915) are iron.
// RCHME Oxford (1939), Schools Quadrangle, NW plate: the stair lights are
// threes. Surviving cinquefoils and rectangular quarries from Geograph
// 4722450 (eight rows below the fan) and Bibliotheca Bodleiana (Commons).
// The lead arch continues the two cames of the central column. Its four
// spokes end at the re-entrant angles of the stone. The bottom cusp sits
// particularly high, almost level with the crown of the lead arch.
function head(u,spring,r,rise,came,eye){
  const point=(x,y)=>[u+x*r,spring+y*rise]
  const a=point(-.685,.354),b=point(-.267,.632)
  const half=sample([through(point(-1,0),point(-.902,.313),a),
    through(a,point(-.56,.758),b),through(b,point(-.174,.939),point(0,1))],mobile?.009:.005)
  section(archPath(u,spring,eye,eye,false,4),[[-.006,-.252],[.006,-.252]],
    (...p)=>came(lead,...p))
  for(const [x,y] of [a,b])for(const k of sides){
    const dx=k*(u-x),dy=y-spring,d=Math.hypot(dx,dy)
    const spoke=(t,s)=>[u+(t*dx-s*dy)/d,spring+(t*dy+s*dx)/d,-.252]
    came(lead,spoke(eye,-.006),spoke(d,-.006),spoke(d,.006),spoke(eye,.006))
  }
  return [...half,...half.slice(0,-1).reverse().map(([x,y])=>[2*u-x,y])]
}

function lightOrder(g,w,h,n,clear,blocked){
  const cut=stoneTrace(mouldings(g,900)),came=mouldings(g,90)
  const mouth=[],panes=[],slots=[],pitch=(w-.118)/n
  const r=(pitch-.066)/2,rise=.78*r,spring=h-.142-rise
  const frame=(x,y)=>[[-w/2+x,y],[-w/2+x,h-y],[w/2-x,h-y],[w/2-x,y]]
  const rim=frame(.048,.057)
  cut.bevel(stone,frame(0,0),0,rim,-.074)
  for(let i=0;i<n;i++){
    const u=pitch*(i-(n-1)/2)
    const open=[[u-r,.08],...archPath(u,spring,r,rise+.045,false,5),[u+r,.08]]
    const fan=head(u,spring,r-.021,rise,came,(r-.04)/3)
    const foil=[[u-r+.021,.112],...fan,[u+r-.021,.112]]
    const throat=insetContour(foil,.019),arris=insetContour(open,.01)
    mouth.push(open)
    slots.push(foil)
    panes.push(throat)
    cut.bevel(dress,open,-.074,arris,-.13)
    cut.plane(stone,-.13,arris,[foil])
    cut.bevel(dress,foil,-.13,throat,-.174)
    cut.bevel(ash,throat,-.174,throat,-.268)
    if(clear)cut.bevel(stone,throat,-.268,foil,-.34)

    const [a,b]=throat[0],v=throat.at(-1)[0]
    const rows=n===4?8:Math.max(2,Math.round((spring-b)/.29))
    for(let j=1;j<=rows;j++){
      const y=b+(spring-b)*j/rows,bar=j===rows||rows>5&&j===rows/2
      const t=bar?.017:.007,z=bar?-.226:-.25
      came(bar?iron:lead,[a,y-t,z],[v,y-t,z],[v,y+t,z],[a,y+t,z])
      if(bar)came(iron,[a,y-t,z],[a,y-t,-.256],[v,y-t,-.256],[v,y-t,z])
    }
    for(const k of sides){
      const x=u+k*(v-a)/6
      came(lead,[x-.006,b,-.252],[x+.006,b,-.252],[x+.006,spring,-.252],[x-.006,spring,-.252])
    }
  }
  cut.plane(dress,-.074,rim,mouth)
  if(clear)cut.plane(ash,-.34,frame(0,0),slots)
  else{
    const sheet=stoneTrace(glassFaces(g,901))
    for(const pane of panes)sheet.plane(blocked?shelved:glass,-.268,pane)
  }
}

// Dimensions include the full rectangular rough opening. The drip
// falls outside the wall and the lower reveal drains over its back.
// Clark pp.60–69: bookcases behind many Picture Gallery windows. Keep
// their reflections but suppress transmitted light. Clark pp.41–42
// places the figure panels later recorded in S4–6 in Arts End.
function windowUnit(g,w,h,lights,clear,head,blocked){
  lightOrder(g,w,h,lights,clear,blocked)
  const rail=y=>[[-w/2-.035,y,0],[w/2+.035,y,0]]
  course(g,stone,rail(0),[[0,-.099],[.079,-.099],[.1,-.069],[.1,-.038],[0,0]],{range:900})
  if(head)course(g,dress,rail(h),[[0,0],[.089,.035],[.098,.046],[.12,.046],[.13,.092],[0,.115]],{range:900})
}

// The two school storeys repeat as one unit, even where a bookcase
// obscures the gallery above. Preserve all three independent wall cuts.
export function schoolStack(f,x,w,cuts,blocked){
  const lower=cuts.slice(0,2),[sill,h]=cuts[2]
  order(f).repeat(f,x,0,0,['schools',w,lower],g=>{
    for(const [y,height] of lower)
      windowUnit(placed(g,0,0,0,y),w,height,4,false,true,false)
  })
  order(f).repeat(f,x,sill,0,['gallery',w,h,blocked],g=>windowUnit(g,w,h,4,false,true,blocked))
}

export function schoolWindow(f,{x,sill,width,height:h,clear,head}){
  const pitch=(width-.118)/3
  order(f).repeat(f,x,sill,0,['stair',width,h,clear,head],g=>windowUnit(g,width,h,3,clear,head,false))
  if(clear)for(let i=-1;i<=1;i++){
    const a=x+pitch*i
    f.box(a,sill+h/2,-.268,pitch-.132,h-.211,.01,clearPane)
  }
}

// The paired blind lancets on the stem come down over the face of
// the parapet. Six pairs of hooked leaves in silhouette, including
// the larger pair at the foot of the spire (POX0105058 and NW plate).
function pinnacle(f,near){
  const draw=mouldings(f,900)
  const ring=(y,r)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
  function shaft(colour,...rows){
    loft(f,colour,rows.map(([y,r])=>ring(y,r)),{smooth:false,range:900})
  }
  function panel(g,y,top,r,gable=false){
    const surface=mouldings(g,900),trace=stoneTrace(surface)
    const front=[[-r,y],[r,y],[r,top]]
    if(gable){
      // A small gable over each pair. The four ridges die against
      // the narrower second stage (Bibliotheca Bodleiana, NW stair).
      front.push([0,top+.126])
      for(const k of sides)surface(stone,[0,top+.126,r],[k*r,top,r],
        [k*.257,1.977,.257],[0,1.977,.257])
    }
    front.push([-r,top])
    const holes=[]
    for(const k of sides){
      const u=k*r*.47,a=r*.376
      const open=mobile?[[u-a,y+.021],[u-a,top-.153],[u-a*.43,top-.118],[u,top-.034],
        [u+a*.43,top-.118],[u+a,top-.153],[u+a,y+.021]]:
        [[u-a,y+.021],[u-a,top-.153],[u-a*.72,top-.096],
        [u-a*.43,top-.118],[u-a*.35,top-.062],[u,top-.034],
        [u+a*.35,top-.062],[u+a*.43,top-.118],[u+a*.72,top-.096],
        [u+a,top-.153],[u+a,y+.021]]
      const inner=insetContour(open,.018)
      holes.push(open)
      trace.bevel(stone,open,r,inner,r-.046)
      trace.plane(ash,r-.046,inner)
    }
    trace.plane(dress,r,front,holes)
  }
  if(near)for(let i=0;i<4;i++){
    const side=face(f,0,0,i*Math.PI/2)
    panel(side,.18,1.824,.322,true)
    panel(side,1.977,2.968,.257)
  }
  else shaft(stone,[.18,.322],[1.824,.322],[1.977,.257],[2.968,.257])
  cap(draw,stone,ring(.135,.254))
  shaft(stone,[.135,.254],[.18,.322])
  shaft(dress,[2.968,.257],[3.047,.337],[3.109,.337],[3.18,.27])
  shaft(stone,[3.18,.27],[4.949,.053])
  shaft(dress,[4.949,.053],[4.982,.103],[5.037,.103],[5.069,.072],[5.163,.134],[5.313,.012])
  cap(draw,dress,ring(5.313,.012))
  if(!near)return
  for(let i=0;i<4;i++){
    const g=face(f,0,0,Math.PI*(.25+i/2))
    for(let j=0;j<6;j++){
      const h=3.084+j*.322,r=j===0?.389:(.27-.217*(h-3.18)/1.769)*Math.SQRT2
      const leaf=(u,v,w,d)=>[[-w,h+v,r+u],[0,h+v+d,r+u],[w,h+v,r+u],[0,h+v-d,r+u]]
      const tip=leaf(.196,.091,.057,.055)
      const sections=mobile?[leaf(-.074,0,.086,.08),tip,leaf(.165,.137,.009,.011)]:
        [leaf(-.074,0,.086,.08),leaf(.112,.012,.094,.072),tip,leaf(.165,.137,.009,.011)]
      loft(g,dress,sections,{range:900})
    }
  }
}

// Carving interrupts the hollow at the cornice. The curled stops,
// beaked heads and open mouths follow the NW corner in the panorama,
// their exact sequence along the other ranges is conjectural.
function stop(g,beak){
  const draw=mouldings(g,185)
  const profile=(z,w,b,t)=>[[-w,0,z],[-w*.76,t,z],[w*.76,t,z],
    [w,0,z],[w*.57,b,z],[-w*.57,b,z]]
  const mask=profile(.303,.135,-.099,.104)
  loft(g,stone,[profile(.076,.199,-.16,.14),profile(.221,.208,-.132,.12),mask],{range:185})
  const trace=stoneTrace(draw)
  const holes=sides.map(k=>[[.029,.044],[.108,.061],[.091,.007],[.046,.011]].map(([x,y])=>[x*k,y]))
  if(!beak)holes.push([[-.068,-.049],[.068,-.049],[.043,-.087],[-.043,-.087]])
  trace.plane(stone,.303,mask.map(([x,y])=>[x,y]),holes)
  for(const rim of holes){
    const throat=insetContour(rim,.012)
    trace.bevel(ash,rim,.303,throat,.276)
    trace.plane(shade,.276,throat)
  }
  const nose=(z,w,lower,upper)=>[[0,upper,z],[w,lower+.015,z],[0,lower,z],[-w,lower+.015,z]]
  loft(g,dress,[nose(.3,.058,-.04,.074),nose(.352,.043,-.041,.038),
    nose(.404,.008,beak?-.112:-.043,beak?-.09:-.021)],{range:185,caps:true,smooth:false})
  for(const k of sides){
    const ridge=[k*.043,.046,.341],tip=[k*.148,.068,.262]
    draw(dress,ridge,tip,[k*.079,.117,.237],[0,.081,.269])
    draw(stone,ridge,[0,.027,.305],tip)
    draw(stone,ridge,[0,.081,.269],[0,.027,.305])
  }
}

// Three free merlons between most pairs of pinnacles. Set the
// crenels from the pins so shortened returns finish on a solid.
// Both turns of each weathertable and the cornice meet at the same mitre.
export function schoolParapet(f,l,r,pins,y=15.96,{left=false,right=false}={}){
  const draw=mouldings(f,1200),trace=stoneTrace(draw),depth=.42
  function end(x,z){
    if(left&&x===l)return l-z
    if(right&&x===r)return r+z
    return x
  }
  const profile=[[-.012,-.347],[.09,-.325],[.156,-.281],[.181,-.246],
    [.158,-.23],[.135,-.192],[.152,-.149],[.217,-.119],[.23,-.05],[0,0]]
  const lip=x=>profile.map(([z,h])=>[end(x,z),y+h,z])
  const a=lip(l),b=lip(r)
  for(let i=1;i<a.length;i++)draw(i===5?shade:i>6?dress:stone,a[i-1],b[i-1],b[i],a[i])
  if(!left)cap(draw,stone,a)
  if(!right)cap(draw,stone,b)

  const stops=[...pins].sort((a,b)=>a-b)
  if(!stops.length||stops[0]-l>.8)stops.unshift(l+.21)
  if(r-stops.at(-1)>.8)stops.push(r-.21)
  const low=y+1.061,high=y+1.699,rim=[[l,high]]
  for(let j=1;j<stops.length;j++){
    const x=stops[j-1],span=stops[j]-x
    const n=Math.max(1,Math.round(span/1.467)),pitch=span/n
    for(let i=0;i<n;i++){
      const u=x+pitch*(i+.5),w=.207*pitch
      rim.push([u-w,high],[u-w,low],[u+w,low],[u+w,high])
      order(f).repeat(f,u,y-.178,0,['mask',i%2],g=>stop(g,i%2))
    }
  }
  rim.push([r,high])
  const outline=[[l,y],...rim,[r,y]]
  trace.plane(stone,0,outline)
  trace.plane(ash,-depth,outline.map(([x,h])=>[end(x,-depth),h]))
  section(rim,[[0,-depth],[.05,-depth-.04],[.097,-.21],[.06,.05],[.008,.05],[0,0]],
    (...p)=>draw(dress,...p.map(([x,h,z])=>[end(x,z),h,z])))
  for(const [x,turn] of [[l,left],[r,right]])if(!turn)
    draw(stone,[x,y,0],[x,high+.061,0],[x,high+.061,-depth],[x,y,-depth])
  for(const x of pins){
    order(f).repeat(f,x,y,-.21,'schools-pinnacle',g=>pinnacle(g,true),g=>pinnacle(g,false))
    const corner=left&&x-l<.4?-1:right&&r-x<.4?1:0
    if(corner)order(f).repeat(face(f,corner<0?l:r,0,corner*Math.PI/4),
      0,y-.178,0,['mask',0],g=>stop(g,false))
  }
}
