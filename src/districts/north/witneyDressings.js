import {registerWindow} from '../../architecture/windows/registers.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {hoodMould} from '../../architecture/hood.js'
import {sides} from '../../architecture/range.js'

const pale='#d5c5a8',bed='#b7a484'
const label=profile(-.014).projection(.101).ovolo(.043,.041).fillet(.035).weather(.15,.035).points
const cornice=profile(-.02).projection(.078).fillet(.035).ovolo(.056,.065).projection(.042)
  .fillet(.043).cymaRecta(.071,.068).fillet(.047).weather(.24,.044).points

export function ledge(f,y,width=f.w,x=0,z=0,large=false,colour=pale){
  runMoulding(f,{path:[[x-width/2,y,z],[x+width/2,y,z]],section:large?cornice:label,colour})
}

export function eavesLine(f,h,drains=[-1]){
  gutter(f,{path:[[-f.w/2,h-.048,.064],[f.w/2,h-.048,.064]]})
  for(const k of drains){
    const x=k*(f.w/2-.224)
    downpipe(f,{head:false,path:[[x,h-.091,.156],[x,h-.33,.156],[x,h-.49,.086],[x,.293,.086],[x,.16,.249]]})
  }
}

function trefoilHead({x,width,sill,head,rise}){
  const r=width/2
  const side=[[1,0],[.953,.261],[.82,.433],[.665,.51],[.49,.489],
    [.389,.414],[.41,.572],[.365,.737],[.252,.89],[.12,.967]]
  const half=k=>side.map(([u,v])=>[x+k*r*u,head-rise*(1-v)])
  return [[x-r,sill],...half(-1),[x,head],...half(1).reverse(),[x+r,sill]]
}

// Cotswold stone cross windows. The head of each upper light is cut
// separately, with the bedding plane carried across the transom.
export function mullions(f,id,x,y,width,height,n,{cross=false,rise=0,hood=false,plain=false,trefoil=false}={}){
  const base=y-height/2,head=y+height/2
  const grid={columns:[.5],rows:[.25,.5,.75],gauge:.021}
  const rows=cross?[{head:base+height*.63,grid:plain?undefined:grid,device:'clear'},
    {head,rise,pointed:!!rise,contour:trefoil?trefoilHead:undefined,
      // The cusp has room for a continuous chamfer but no flat between steps.
      rebate:trefoil?[[.018,.061,'pale'],[.041,.022,'bed'],[.065,-.018,'pale']]:undefined,device:'clear'}]:
    [{head,rise,pointed:!!rise,grid:plain?undefined:grid,device:'clear'}]
  registerWindow(f,{id,x,width,base,groups:[n],rows,bar:.091,rail:.109,
    colours:{pale,bed,deep:'#94836c'},glass:'#52605f',
    profiles:{surround:[[-.128,-.064],[-.128,.029],[-.09,.054],[-.037,.054],[0,0]],sill:{width:width+.29,colour:pale}}})
  if(hood)hoodMould(f,{x,spring:head+.168,radius:width/2+.228,thickness:.105,drop:.24,colour:pale})
}

export function quoins(f,h,ends=sides){
  const n=Math.round(h/.371)
  for(const k of ends)for(let i=0;i<n;i++){
    const w=i%2?.34:.57
    f.box(k*(f.w-w)/2,(i+.5)*h/n,.018,w,h/n-.013,.103,pale)
  }
}

// Timber sash cases sit in the cut leaf. The stone band finishes at
// the jambs and returns over the lintel, clear of the meeting rail.
export function caseMould(f,x,sill,width,head,colour=pale){
  const a=width/2+.019
  runMoulding(f,{plane:'elevation',colour,path:[[x-a,sill,0],[x-a,head+.019,0],
    [x+a,head+.019,0],[x+a,sill,0]],section:[[-.145,-.026],[-.145,.044],[-.12,.074],
    [-.085,.074],[-.075,.045],[-.037,.045],[-.018,.064],[0,.064],[0,-.026]]})
}
