import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {face,sides} from '../architecture/range.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {facade} from '../core/facade.js'
import {site} from '../core/site.js'
import {tomAngle} from '../survey/tomSurvey.js'

const ash=material('ashlar','#c3af8c'),trim='#dbc7a6',base='#a18e73'
const edge=new Color(trim),stone=new Color('#bfaa87'),shade=new Color('#897459')
export const streetLeaf=.38

// July 2026 Street View KFN-tD0otT_8JGkOlJiMcg, pair beside the stack
// of three cellar lights. Trace one half from spring to central lobe.
// Both tiers have five foils, with solid stone in the outer corners.
const cheek=[[1,0],[.96,.26],[.83,.42],[.65,.37],[.74,.58],[.67,.76],
  [.51,.81],[.31,.65],[.29,.85],[.17,.97]]
function cinquefoil(x,bottom,top,r,h){
  const half=k=>cheek.map(([u,v])=>[x+k*r*u,top-h*(1-v)])
  return [[x-r,bottom],...half(-1),[x,top],...half(1).reverse(),[x+r,bottom]]
}

function chamber(f,id,x,y,n){
  if(costs)f=costs.part(f,id)
  const width=.68*n+.24,height=2.96,r=width/2,b=y-height/2,t=y+height/2
  const quad=mouldings(face(f,x,0)),{plane,bevel}=stoneTrace(quad)
  const frame=d=>[[-r+d,b+d],[-r+d,t-d],[r-d,t-d],[r-d,b+d]]
  bevel(edge,frame(0),0,frame(.054),-.051)
  bevel(shade,frame(.054),-.051,frame(.054),-.094)
  bevel(stone,frame(.054),-.094,frame(.11),-.142)
  const cuts=[]
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*.68
    cuts.push(cinquefoil(u,b+.14,y-.048,.308,.234),cinquefoil(u,y+.048,t-.14,.308,.234))
  }
  plane(edge,-.142,frame(.11),cuts)
  for(const cut of cuts){
    const back=insetContour(cut,.031)
    bevel(stone,cut,-.142,back,-.192)
    bevel(shade,back,-.192,back,-.275)
  }
  f.opening({id,x,y,width,height,kind:'tracery',lights:n,rows:6,rise:.234},item=>{
    const sheet={...item,kind:'square',width:width-.16,height:height-.16,bars:0,rise:0,
      sill:false,record:f.describe&&item}
    f.box(x,y,-.147,sheet.width,sheet.height,.06,{window:sheet})
  })
  // Square drip with a projecting lip, returned down to little block stops.
  const a=r+.055
  section([[-a,t-.34],[-a,t+.055],[a,t+.055],[a,t-.34]],
    [[-.046,-.01],[-.046,.08],[0,.138],[.052,.138],[.08,-.01]],
    (...points)=>quad(stone,...points))
  for(const k of sides)f.box(k*a+x,t-.34,.065,.195,.093,.187,base)
}

// T4PnnlutwHwYWztnBwCEsw and SDLWSYfXoXhypHtsHMPLDg, July 2026.
// North to south. The gaps upstairs either side of the lodge are real.
const north={name:'north',from:-42.35,to:-3.9,h:11.02,
  axes:[-17.85,-15.09,-12.74,-10.79,-8.44,-5.68,-3.33,-1.38,.98,3.33,5.68,8.44,10.79,12.74,15.09,17.85],
  ground:'2211221121221122',first:'22112211212-11-2',pipes:[-16.47,16.47]}
const south={name:'south',from:9.4,to:48.59,h:11.91,
  axes:[-18.4,-16,-13.65,-11.65,-9.62,-7.26,-5.23,-3.55,-1.53,.84,2.86,4.54,6.56,8.93,11.3,13.67,16,18.4],
  ground:'222122112211222222',first:'2-212-11-21-2-11221',
  // A last narrow light fits upstairs against the pavilion return.
  upper:[-18.4,null,-13.65,-11.65,-9.62,null,-5.23,-3.55,null,.84,3.4,null,6.56,null,10.54,12.12,14.06,16.38,18.45],
  pipes:[-17.2,-2.92,-.53,15.22]}

function front(s,wing,backing){
  const {from,to,h,name}=wing,width=to-from
  const frame=face(s,-52.5,(from+to)/2,-Math.PI/2)
  const model=building(frame,{id:'christ-church/st-aldate/'+name,width,depth:11,eaves:h,
    wall:ash,base:-2.7,period:1900,
    source:'OHC POX0144770 (c.1900), north wing and balustrade. POX0101603 (1909), south wing and labels.',
    inferred:'Spacing, cellar levels, moulding depths and glazing inferred from surviving fabric.'})
  const f=model.elevation('front',frame)
  f.cut=facade(f,width,h,-2.7,ash,streetLeaf)
  if(backing)f.box(0,(h-2.7)/2,-streetLeaf-.25,width,h+2.7,.5,ash)
  return f
}

function room(f,wing,i,level){
  const n=wing[level][i]
  if(n==='-')return
  const first=level==='first'
  const x=(first&&wing.upper?wing.upper:wing.axes)[i]
  chamber(f,'bay-'+(i+1)+'-'+level,x,wing.h-(first?2.69:7.12),+n)
}

function pivot(){return site(0,0,464,508,-tomAngle)}
export function tomWindow(part){
  const f=front(pivot(),north,true)
  const [,index,level]=part.split('-')
  room(f,north,+index-1,level)
  return streetLeaf
}

// St Aldate’s falls towards the south pavilion, exposing the cellar
// windows below the string. No continuous row of vents to the north.
function cellar(f){
  for(const [i,[x,n]] of [[-15.8,2],[-1.9,3],[.22,2],[3.85,1],[5.65,2],[17.5,1]].entries()){
    f.opening({id:'cellar-'+(i+1),kind:'segmental',x,y:.48,width:n*.476+.16,
      height:1.16,lights:n,rows:3,rise:.138,bars:0,trim,sill:base})
  }
}

function downpipe(f,x,h){
  const lead='#595952'
  f.cyl(x,(h-1.96)/2,.265,.067,.067,h+.04,lead,8)
  f.box(x,h-.96,.214,.295,.283,.292,lead)
  for(let y=h-1.36;y>0;y-=1.95)f.box(x,y,.168,.227,.078,.355,lead)
}

function balustrade(f,h){
  const quad=mouldings(f,250)
  const bays=Math.round(f.w/3.45),span=f.w/bays
  for(const y of [h,h+.84])f.box(0,y,0,f.w,.154,.49,trim)
  for(let j=0;j<=bays;j++){
    const x=(j-bays/2)*span
    f.box(x,h+.42,0,.36,.72,.39,ash)
    if(j===bays)break
    for(let i=0;i<8;i++){
      const u=x+.18+(i+.5)*(span-.36)/8
      // Square necks and lozenge centres, joined under the rail.
      const ring=(y,r)=>sides.flatMap(k=>[[u+k*r,h+y,-k*r],[u+k*r,h+y,k*r]])
      let last=ring(.074,.116)
      for(const [y,r] of [[.29,.057],[.42,.124],[.55,.057],[.766,.116]]){
        const next=ring(y,r)
        for(let a=0;a<4;a++){
          const b=(a+1)%4
          quad(a%2?stone:edge,last[a],last[b],next[b],next[a])
        }
        last=next
      }
    }
  }
}

export function tomFronts(s,backing=false){
  for(const wing of [north,south]){
    const f=front(s,wing,backing),{h,pipes}=wing
    for(const level of ['ground','first']){
      for(let i=0;i<wing[level].length;i++)room(f,wing,i,level)
    }
    if(wing===south)cellar(f)
    for(const y of [h-8.78,h-4.35,h-.85]){
      f.box(0,y,.023,f.w,.16,.31,base)
      f.box(0,y+.12,.06,f.w,.097,.353,trim)
    }
    f.box(0,h-.44,-5.4,f.w,.38,10.76,'#666869')
    for(const x of pipes)downpipe(f,x,h)
    balustrade(f,h)
  }
}

export function tomStreet(){tomFronts(pivot(),true)}
