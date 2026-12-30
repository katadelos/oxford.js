import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {wallCoping} from '../architecture/masonry/terraceMasonry.js'
import {plot} from './norhamSite.js'

const iron=material('iron','#353938'),pin=material('iron','#565550')
const strap=stockSection('hughs/flat',[
  [-.5,-.36],[-.42,-.5],[.42,-.5],[.5,-.36],[.5,.36],[.42,.5],[-.42,.5],[-.5,.36]
])(iron)
// Narrow, ribbed spear on a square neck. The two moulded shoulders
// are cast with the socket. Keep a flat on the point.
const head=stockLoft('hughs/rail-head',[
  [-.5,.23,.37],[-.46,.32,.5],[-.37,.32,.5],[-.325,.22,.35],
  [-.23,.22,.35],[-.175,.5,.39],[-.052,.394,.342],[.5,.024,.052]
].map(([y,w,d])=>[[-w,y,0],[0,y,-d],[w,y,0],[0,y,d]]))(iron)

function pale(f,x,z,base,height,standard){
  const gauge=standard?.037:.018,tip=standard?.127:.092
  const shoulder=height-tip
  f.box(x,(base+shoulder)/2,z,gauge,shoulder-base+.008,gauge,iron)
  f.box(x,height-tip/2,z,tip*.46,tip,tip*.36,head)
}

// Compare the thin upright bars on W&W p26 with the thicker stiles
// and band at knee height on p25. The hedge hides most sockets.
// Sections follow gardenIron in architecture/railings. Bay count,
// saddle coping and castings inferred.
function railing(f,k,length,{red,stone}){
  const rail=retain(f,'garden-rail')
  const width=length-.3,x=k*(2.3+width/2),z=-.32
  f.box(x,-.035,z,width,.95,.19,red)
  wallCoping(f,{x,y:.44,z,length:width,stone})
  // Carry each standard into the middle of a stone, well clear of the
  // joint. Pales pass through two flat rails tenoned to the standards.
  const stones=Math.round(width/.52),pitch=width/stones
  const bays=Math.ceil((stones-1)/4)
  let last
  for(let i=0;i<=bays;i++){
    const u=k*(2.3+(.5+Math.round(i*(stones-1)/bays))*pitch)
    pale(rail,u,z,.51,1.247,true)
    rail.box(u,.55,z,.068,.033,.068,strap)
    rail.box(u,.573,z,.05,.018,.05,strap)
    if(i){
      const span=Math.abs(u-last),n=Math.round(span/.136)
      for(const y of [.598,1.014])rail.box((u+last)/2,y,z,span,.023,.043,strap)
      for(let j=1;j<n;j++)pale(rail,last+(u-last)*j/n,z,.585,1.155,false)
    }
    last=u
  }
}

// The photographed gates stand at unequal angles. Fold both clear
// for passage. Hang on cranked eyes outside Norham's existing piers,
// clearing the outer drip of the coping at z=-.454 even at the latch.
function foldedLeaf(f,k){
  const g=retain(f,'folded-leaf'),hinge=1.73,z=-.553,span=1.61
  const x=d=>k*(hinge+d)
  for(const d of [0,span])pale(g,x(d),z,.131,1.269,true)
  for(const y of [.212,1.025,1.103])g.box(x(span/2),y,z,span,.029,.046,strap)
  for(let j=1;j<13;j++)pale(g,x(span*j/13),z,.172,1.229,false)
  // A pintle passes up from the elbow into the separate moving eye.
  // Two rivets are peened through the strap over each horizontal bar.
  for(const y of [.212,1.025]){
    const pivot=x(-.045)
    g.box(x(.078),y,-.297,.119,.178,.033,iron)
    g.box(x(.078),y-.052,-.4,.043,.038,.193,strap)
    g.box(x(.0165),y-.052,-.485,.17,.038,.047,strap)
    g.box(pivot,y-.052,-.52,.045,.038,.097,strap)
    g.cyl(pivot,y,z,.014,.014,.124,pin,12)
    g.cyl(pivot,y+.043,z,.02,.02,.012,pin,12)
    g.cyl(pivot,y,z,.029,.029,.066,iron,16)
    g.box(x(-.015),y,z,.055,.042,.024,iron)
    g.box(x(.119),y,z-.026,.282,.039,.01,strap)
    for(const d of [.027,.209]){
      g.cyl(x(d),y,z-.032,.009,.009,.004,pin,10,0,Math.PI/2)
      g.ball(x(d),y,z-.035,.007,.007,.004,pin)
    }
    for(const h of [-.068,.068])g.cyl(x(.078),y+h,-.317,.01,.01,.009,pin,6,0,Math.PI/2)
  }
  const stile=x(span)
  if(k<0){
    // Fixed leaf. Two guides and a turned-up heel hold the bolt off
    // the pavement while the leaves are folded against the wall.
    const u=x(span-.029)
    g.cyl(u,.297,z-.039,.011,.011,.425,pin,10)
    for(const y of [.212,.423]){
      g.box(stile,y,z-.021,.081,.029,.015,strap)
      g.box(u,y,z-.044,.038,.026,.036,iron)
    }
    g.box(x(span-.076),.49,z-.039,.113,.02,.02,strap)
    g.box(x(span-.126),.473,z-.028,.016,.05,.045,iron)
    g.box(stile,.921,z-.022,.074,.067,.027,strap)
  }else{
    const u=x(span-.059)
    g.box(u,.924,z-.028,.165,.141,.028,strap)
    for(const a of [-.064,.064])for(const b of [-.047,.047])
      g.cyl(u+a,.924+b,z-.045,.006,.006,.005,pin,8,0,Math.PI/2)
    g.box(stile,.921,z-.051,.18,.021,.012,strap)
    g.cyl(u,.921,z-.065,.018,.018,.046,pin,12,0,Math.PI/2)
    g.box(u-.056,.921,z-.09,.13,.017,.02,strap)
    g.ball(u-.115,.921,z-.09,.019,.016,.014,pin)
  }
}

export function gardenGate(s,detail){
  const f=plot(s,-124,-9)
  for(const [k,length] of [[-1,15],[1,31]]){
    railing(f,k,length,detail)
    foldedLeaf(f,k)
  }
}
