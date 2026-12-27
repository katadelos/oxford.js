import {site} from '../../core/site.js'
import {face,sides,stack,trim,cream,brick,slate,oak,arch,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {villaHost,villaLight,villaDoor,villaPeak,villaBay,rain} from './norhamVillas.js'

// March 2026 at (299.48,-1325.36), and OS 25-inch on each side of
// the green. Paired arched entrance lights at the outer ends, two
// triplets under each attic pediment. The centre stack and iron pipe
// take the party line. Back additions and door colours are estimates.
const render='#d9c8aa',stock='#c5ac7c',russet='#a35840',buff='#b8956c',tile='#774e40'
const period='1910',source='OS 25-inch northward, 16 Park Town HIA pp.7–10. North Oxford appraisal p.16.'
function classical(f,b,x,step,h){
  const width=step*.405
  villaDoor(f,'entrance'+x,x,{hood:false,fan:'round',sill:.389,width:1.165,paint:'#313c45'})
  arch(f,x,3.017,.723,.619,.137,.137,cream)
  for(const y of [2.04,5.391]){
    const span=Math.min(1.01,step/9)
    for(const k of [-1,0,1]){
      const u=b+k*span*.96
      f.opening({id:'triplet-'+y+'-'+x+'-'+k,kind:'sash',x:u,y,width:span*(k?.591:1.105),
        height:2.119,lights:k?1:2,rows:2,sill:false})
      if(k)f.box(b+k*span*.62,y,.091,.156,2.34,.182,cream)
    }
    f.box(b,y-1.139,.071,span*2.973,.164,.243,trim)
    for(const k of sides)f.box(b+k*width*.478,y,.113,.178,2.534,.241,cream)
  }
  for(const [y,height] of [[5.336,1.896],[h-1.642,1.414]])villaLight(f,'stair-'+y+'-'+x,x,y,1.178,height)
  f.box(b,6.565,.109,width,.194,.342,trim)
  f.box(b,6.739,.118,width+.203,.129,.471,cream)
  for(const k of [-1,0,1])f.box(b+k*width*.409,6.497,.16,.159,.355,.341,cream)
  f.opening({id:'attic'+x,kind:'fan',x:b,y:h-1.165,width:1.317,height:1.934,lights:3,rows:3})
  arch(f,b,h-.872,.771,.732,.133,.129,cream)
  f.gable(b,h-.157,.146,.299,1.262,width,render,Math.PI/2)
  for(const k of sides)f.beam(b,h+1.072,.324,b+k*width*.529,h-.192,.324,.188,cream)
}

// May 2019 at (190.6,-1408.25). Dark studs and braces form the head
// above two unequal gables. Keep them clear of the paired attic frames.
function timber(f,b,w,h,rise){
  const d=.331
  f.box(b,h-.329,d,w,.493,.123,cream)
  for(const side of sides){
    f.beam(b,h+rise-.087,d,b+side*w/2,h-.055,d,.196,oak)
    for(let i=0;i<3;i++){
      const x=1.152+.357*i,top=rise*(1-2*x/w)
      if(top>0)f.box(b+side*x,h+top/2-.183,d,.101,top+.345,.158,oak)
    }
    f.beam(b,h+1.961,d,b+side*w*.194,h+rise*.645,d,.118,oak)
  }
  f.box(b,h+1.951,d,w*.485,.108,.129,oak)
  f.box(b,h+rise*.5+.972,d,.143,rise-1.934,.137,oak)
  f.box(b,h-.063,d,w,.188,.221,oak)
}

export function parkTownVilla(g,a,b,yaw,w,d,h,style,paired,driveway){
  const p=site(0,-d/2,a,b,yaw),col=[render,stock,russet,buff][style]
  const gothic=style>=2,r=gothic?3.9:2.27,cover=gothic?tile:slate
  const step=paired?w/2:w,id='park-town/villa-'+a+'-'+Math.abs(b)
  const {front:f,rear,ends}=villaHost(p,{id,w,d,h,r,col,cover,period,source,
    hip:gothic?0:Math.min(w*.254,d*.387),finish:style?'brick':'render'})
  // Bardwell's two deep returns on the 25-inch have quite different
  // proportions. Set them out on the rear plane of the house so the
  // kitchens meet the wall once. The little range at 394 is detached.
  const annex=d>9&&a!==394
  const [at,width,depth]=a===205?[3.91,5.13,10.28]:
    a===255?[3.5,10.77,8.68]:[w*.191,w*.37,3.493]
  for(const u of paired?[-w/4,w/4]:[0]){
    const k=u<0?-1:1
    const x=u+k*step*.276,bay=u-k*step*.167
    driveway(g,f,x,yaw,step,k,col)
    if(!style)classical(f,bay,x,step,h)
    else{
      const tall=gothic&&a!==205,width=Math.min(step*.438,4.413)
      villaBay(f,'bay'+k,bay,{w:width,tall,d:1.191,front:gothic&&a!==205?width*.657:width,
        lights:3,wall:gothic?'#ae6b4f':trim,plinth:col,roof:tall})
      villaDoor(f,'door'+k,x,{hood:gothic?false:'flat',sill:.373,fan:gothic?'round':'square'})
      if(!tall)villaLight(f,'chamber'+k,bay,5.416,2.516,1.817,2)
      villaLight(f,'stair'+k,x,5.316,1.184,1.756)
      if(gothic){
        const width=step*.552,rise=a===205&&k>0?3.058:r
        villaPeak(f,'peak'+k,bay,width,h,rise,d/2,a===205?cream:col,tile,2,a===205?oak:trim)
        if(a===205)timber(f,bay,width,h,rise)
      }else{
        villaLight(f,'loft'+k,bay,8.312,2.335,1.711,2)
        villaLight(f,'landing'+k,x,8.312,1.107,1.691)
      }
    }
    for(const y of h>9.48?[1.91,5.23,8.31]:[1.91,5.23])for(const j of [-1,0,1]){
      const t=-u+j*step*.292
      if(annex&&y<6&&Math.abs(t-at)<width/2+.706)continue
      villaLight(rear,'garden'+k+'-'+y+'-'+j,t,y,1.236,1.638,1,false,4)
    }
    if(style||!paired)stack(p,u+k*step*.364,h+r-.336,-d*.5,4,brick)
  }
  if(!style&&paired)stack(p,0,h+r+.167,-d*.5,5,stock)
  for(const y of gothic?[.496,3.746,h-.528]:[.594,3.544,7.36,h-.382]){
    f.course({y,z:.045,height:.149,depth:.209,material:material('ashlar',trim)})
  }
  for(const j of sides)for(const y of [1.91,5.23])for(const u of [-d*.263,d*.263])
    villaLight(ends[j],'side'+y+'-'+u,u,y,1.137,1.718,1,false)
  rain(f,h,paired?0:w/2-.189)
  rain(rear,h)
  if(annex){
    const deep=depth>8,height=deep?5.16:5.531
    const {front:back,ends}=villaHost(face(rear,at,depth),{id:id+'-wing',w:width,d:depth,h:height,
      r:deep?2.48:1.58,col:deep?brick:col,cover:deep?tile:slate,period,source})
    if(deep)for(const k of sides) villaLight(back,'chamber'+k,k*width*.231,3.91,1.04,1.51)
    else villaLight(back,'upper',0,4.163,1.199,1.65)
    const entry=a===205?ends[-1]:back
    entry.door({id:'service',width:.989,height:2.091,sill:gradedSill(entry,0,.989),kind:'boarded',paint:oak})
    for(const k of sides){
      if(!deep)villaLight(ends[k],'scullery',0,1.694,.979,1.277,1,false)
      else for(const j of sides){
        villaLight(ends[k],'kitchen'+j,j*depth*.253,1.694,.979,1.277,1,false)
        villaLight(ends[k],'upper'+j,j*depth*.253,3.91,1.04,1.51,1,false)
      }
    }
    rain(back,height)
  }
  const [x,z]=world(...f.point(-w*.39,d*-1.83))
  tree(g,x,z,7.13+w*.206)
}
