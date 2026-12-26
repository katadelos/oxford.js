import * as T from 'three'
import {projection,cantedPlan} from './masonry/facetedBay.js'
import {mouldings} from './nearby.js'
import {face,sides,trim,stone} from './range.js'

// A bay is a three-sided wall carrying one or more tiers of windows.
// Width spans the abutments, frontWidth the two mitres. Equal widths
// give a box bay. Height is the aperture between the head and sill.
// In a row of sashes, lights counts boxes and columns divides each leaf.
// Aperture is the measured width of one box; the mullion separates boxes.
// Base and top extend the masonry below and above the tiers. Courses are
// string course centre heights, ascending, in the solid parts of the bay.
export function cantedBay(s,spec){
  const {id,x=0,width:w,projection:depth,frontWidth=w,lights=3,returnLights=1,
    joinery='sash',columns=1,returnColumns=1,rows=joinery==='sash'?2:4,bars=1,
    aperture,returnAperture,mullion=.108,
    brackets=false,surround=stone,trim:paint=trim,tiers=[{y:spec.y,height:spec.height}]}=spec
  const bottom=t=>t.y-t.height/2,head=t=>t.y+t.height/2
  const {base=bottom(tiers[0])-.14,top=head(tiers.at(-1))+.122,courses=[]}=spec
  s.part(id,{kind:'bay',x,y:(base+top)/2,width:w,height:top-base,projection:depth,
    frontWidth,lights,returnLights,joinery,columns,returnColumns,rows,bars,aperture,returnAperture,mullion,
    brackets,surround,trim:paint,tiers,courses})

  const f=face(s,x,0),front=frontWidth/2,cut=w/2-front
  const bay=projection(f,cantedPlan(spec)),plan=bay.rail
  const span=bay.facets[0].width,mitre=depth/(cut+span)
  const quad=mouldings(f)
  const colour=new T.Color(surround.tint??surround),shade=colour.clone().multiplyScalar(.61)
  const lead=new T.Color('#615e54')

  function course(y,c,profile){
    let last
    for(const [offset,h] of profile){
      const path=plan(y+h,offset)
      if(last)for(let j=0;j<3;j++)quad(c,last[j],last[j+1],path[j+1],path[j])
      last=path
    }
  }
  // Sweep each string course as part of the wall, without leaving
  // hidden faces behind it. The top course can also form the coping.
  const coping=courses.includes(top)
  function apron(from,to,finish=colour){
    const profile=[[0,from]]
    for(const y of courses)if(y>=from&&y<=to){
      profile.push([0,y-.085],[.108,y-.085],[.14,y-.056],[.14,y+.054],[0,y+.085])
    }
    if(to>profile.at(-1)[1])profile.push([0,to])
    if(profile.length>1)course(0,finish,profile)
  }
  // A weathered sill, throat, narrow bed mould and recessed soffit.
  let level=base
  for(const t of tiers){
    const sill=bottom(t),lintel=head(t)
    apron(level,sill-.11,level===base&&spec.plinth?new T.Color(spec.plinth):colour)
    course(sill,colour,[[-.15,0],[0,0],[.074,-.017],[.074,-.06],[.064,-.069],[.034,-.069],[.034,-.088],[0,-.11]])
    if(spec.head){
      course(lintel,colour,[[-.15,0],[-spec.head.recess,0]])
      level=lintel+spec.head.height
      continue
    }
    else course(lintel,colour,[[-.15,0],[0,0],[.024,.024],[.024,.071],[.055,.089],[.055,.122],[0,.122]])
    level=lintel+.122
  }
  apron(level,top)
  if(spec.support)bay.support({colour:surround,...spec.support})
  else if(!spec.openBase)quad(shade,...plan(base).reverse())
  for(const hood of spec.weatherings??[])bay.weather(hood)
  if(spec.roof)bay.roof({y:top,bed:top,...spec.roof})
  else {
    if(!coping)course(top,lead,[[0,0],[.072,0],[.072,.021]])
    const eaves=top+(coping?.085:.021),edge=plan(eaves,coping?0:.072)
    for(let i=0;i<3;i++)quad(lead,edge[i],edge[i+1],[0,eaves+.047,0])
  }

  function facet(name,k,width,count){
    const p=bay.facets[k+1].plane
    const b=s.elevation(id+'-'+name,p,{width,base,top,wall:surround})
    // A stone post or timber corner box separates the sash linings.
    // Only render its exposed faces. The two legs meet on the mitre.
    const m=p.matrix.elements
    const at=(u,y,z)=>[m[12]+u*m[0]+z*m[8],y,m[14]+u*m[2]+z*m[10]]
    function stile(l,r,y,h){
      const low=y-h/2,high=y+h/2
      const left=l>-.5*width+.001,right=r<.5*width-.001
      const a=left?l+.014:l,d=right?r-.014:r
      const strip=(x,v,X,V,c=colour)=>quad(c,at(x,low,v),at(X,low,V),at(X,high,V),at(x,high,v))
      if(left){strip(l,-.15,l,-.014,shade);strip(l,-.014,a,0)}
      strip(a,0,d,0)
      if(right){strip(d,0,r,-.014);strip(r,-.014,r,-.15,shade)}
    }
    // The openings of each tier run left to right. Carry the jamb of
    // the last aperture forward so the shared mullion is cut just once.
    let start
    b.cut=(x,y,w,h)=>{
      stile(start,x-w/2,y,h)
      start=x+w/2
      return -.12
    }
    // Leave room for a full-depth lining behind the splay. The return
    // at the wall must not bury the lower sash in the parent facade.
    const edge=.036+.113*mitre,jamb=.018+.145*cut/depth
    const l=-width/2+(k===1?jamb:edge),r=width/2-(k===-1?jamb:edge)
    const n=joinery==='sash'?count:Math.min(1,count)
    const opening=(k?returnAperture:aperture)??(r-l+mullion)/Math.max(n,1)-mullion
    const step=opening+mullion,run=n*step-mullion
    const first=Math.min(r-run,Math.max(l,-run/2))+opening/2
    for(const [i,t] of tiers.entries()){
      const {y,height}=t
      const divisions=joinery==='sash'?(k?t.returnColumns??returnColumns:t.columns??columns):count
      start=-width/2
      for(let j=0;j<n;j++){
        b.opening({id:'tier-'+(i+1)+'-light-'+(j+1),x:first+j*step,y,
          width:opening,height,kind:joinery,lights:divisions,rows:t.rows??rows,bars,trim:paint,sill:false})
      }
      stile(start,width/2,y,height)
      if(spec.head)spec.head.draw(b,first,head(t),opening,spec.head.height,width,spec.head.recess)
    }
    return b
  }
  const faces=[facet('front',0,frontWidth,lights),
    facet('left',-1,span,returnLights),facet('right',1,span,returnLights)]

  if(brackets)for(const k of sides){
    const u=k*front*.79
    const profile=[[0,0],[depth*.96,0],[depth*.96,-.077],[depth*.79,-.094],
      [depth*.76,-.146],[depth*.48,-.197],[.115,-.33],[0,-.33]]
    const cheek=side=>profile.map(([z,y])=>[u+.079*side,base+y,z])
    const left=cheek(-1),right=cheek(1)
    for(let i=2;i<profile.length;i++){
      quad(colour,left[i-1],right[i-1],right[i],left[i])
      for(const points of [left,right])quad(colour,points[0],points[i-1],points[i])
    }
  }
  spec.compose?.(bay)
  return faces
}
