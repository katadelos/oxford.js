import {stockLoft} from '../architecture/geometry/stock.js'

// The casks in Taunt HT181 are lying on their bilges. The size here
// is a working estimate for a kilderkin. Leave the head inset in the
// chime and carry the iron over the seams of the individual staves.
const sides=[-1,1],iron='#433f37',wood=['#966539','#835631','#986a43','#80512f','#8c5d37']
const n=22,arc=Math.PI/n
const radius=x=>.251-.046*(x/.34)**2
const stave=stockLoft('dray-kilderkin',[-.34,-.291,-.183,-.081,0,.081,.183,.291,.34].map(x=>{
  const r=radius(x)
  return [[r,-arc+.003],[r,0],[r,arc-.003],[r-.022,arc-.003],[r-.022,-arc+.003]]
    .map(([d,a])=>[x,d*Math.cos(a),d*Math.sin(a)])
}))

export function kilderkin(f){
  for(let i=0;i<n;i++)f.box(0,0,0,1,1,1,stave(wood[i%wood.length]),0,0,2*i*arc)
  for(const s of sides){
    for(const x of [.103,.223,.305]){
      const r=radius(x)+.006
      f.cyl(s*x,0,0,r,r,.035,iron,n,Math.PI/2)
      f.box(s*x,r,.015,.019,.009,.018,'#877a67')
    }
    f.cyl(.307*s,0,0,.19,.19,.026,'#ac794b',n,Math.PI/2)
    for(const z of [-.13,-.043,.043,.13])f.box(.32*s,0,z,.002,2*Math.sqrt(.182**2-z*z),.003,'#644028')
    f.cyl(.322*s,-.124,0,.024,.024,.011,'#523723',10,Math.PI/2)
  }
  f.cyl(0,.249,0,.032,.032,.014,'#533825',10)
  f.cyl(0,.255,0,.025,.025,.009,'#be9662',10)
}

// Inferred stowage. Trip the lashing and take the two pairs of oak
// chocks out before moving a cask. Keep the rope clear of the bung.
const wedge=stockLoft('dray-chock',[-.056,.056].map(x=>[
  [x,-.25,.08],[x,-.25,.214],[x,-.144,.214],[x,-.144,.19],
  [x,-.206,.138],[x,-.232,.08]
]))
export function tackle(f){
  const cord='#ba9969',x=-.054
  for(const s of sides){
    for(const a of [-.141,.141])f.box(a,0,0,1,1,1,wedge('#896239'),s<0?Math.PI:0)
    f.box(x,-.23,.263*s,.083,.042,.021,iron)
    f.beam(x,-.226,.259*s,x,0,.256*s,.019,cord)
  }
  for(let i=0;i<20;i++){
    const a=i*Math.PI/20,b=(i+1)*Math.PI/20
    f.beam(x,.256*Math.sin(a),.256*Math.cos(a),x,.256*Math.sin(b),.256*Math.cos(b),.019,cord)
  }
  for(const y of [-.134,-.114])f.cyl(x,y,-.26,.021,.021,.018,cord,8)
  f.beam(x,-.112,-.259,x-.058,-.209,-.288,.018,cord)
}

// The two skids bear under the inner hoops. Hook them over the
// platform ends and leave the cross pieces below the rolling surface.
export function skids(f){
  for(const s of sides){
    const x=s*.103
    f.beam(x,1.153,-.76,x,.043,-2.61,.084,'#825b3b')
    f.box(x,1.193,-.77,.085,.023,.143,iron)
    f.box(x,1.144,-.712,.083,.104,.019,iron)
    f.box(x,.051,-2.597,.087,.04,.168,iron)
  }
  for(const t of [.15,.48,.81])f.box(0,1.113-1.11*t,-.737-1.85*t,.263,.045,.082,'#624632',0,0,-.54)
}
