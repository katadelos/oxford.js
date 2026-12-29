import {face,pi,sides,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {material} from '../../architecture/materials.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {course} from '../../architecture/geometry/moulding.js'
import {retain} from '../../core/placement.js'
import {bow,coping,waters,yard} from './queenFabric.js'
import {bath,red,metal,slate,cream,pine,band,drip,crown,shop,sash} from './queenJoinery.js'

const frame=material('wood','#39271f'),cement=material('render','#e5d6bc')
const source='POX0561796 (1900), POX0089669 (1885) and POX0103715 (1907). JOJ 11 Oct 1884 via Oxford History, Marygold House. POX0097964 before demolition for return.'
const inferred='Tenant widths and back premises apportioned within OS plot. Coloured glass pattern, fittings and shop paint inferred.'

// Gibbs & Howard coloured the upper lights on both floors. Keep a
// transparent light below, leaded diamonds across the narrow transoms.
function transom(f,x,y,z,w,n){
  const p=w/n
  const strip=face(f,x,z)
  for(let i=0;i<n;i++){
    const u=p*(i+.5-n/2),l=u-p/2+.022,r=u+p/2-.022
    strip.box(u,y,0,p-.044,.296,.016,material('glass','#897658'))
    diamondQuarries(strip,[[l,y-.15],[l,y+.15],[r,y+.15],[r,y-.15]],{z:.013,pitch:.191,gauge:.008})
    for(const k of sides)strip.box(u+.191*k,y,.012,.115,.115,.009,k<0?'#7b3829':'#376159',0,pi/4)
    strip.box(l-.021,y,.018,.044,.336,.061,frame)
  }
  for(const k of sides)strip.box(0,y+k*.165,.023,w,.041,.071,frame)
}

function timber(f,x,w,n,garret){
  const unit=w/n
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*unit
    sash(f,'refreshment-'+i,u,5.041,unit-.143,2.162,2,1,{kind:'fixed',trim:frame,sill:false})
    transom(f,u,5.832,-.056,unit-.146,2)
    if(i===garret)sash(f,'bedroom',u,7.636,unit-.208,1.37,2,2,{kind:'casement',trim:frame})
    else{
      const k=i%2?1:-1
      f.beam(u-k*(unit/2-.043),6.624,.093,u+k*(unit/2-.043),8.215,.093,.108,frame)
    }
    for(const k of sides)f.beam(u,3.601,.161,u+k*(unit/2-.057),3.928,.161,.069,frame)
    for(let j=-2;j<=2;j++){
      const a=u+j*unit/5
      f.box(a,6.268,.129,.08,.262,.24,frame)
      f.beam(a,6.082,.052,a,6.305,.273,.069,frame)
    }
  }
  for(let j=0;j<=n;j++){
    const u=x+unit*(j-n/2)
    f.box(u,6.071,.043,.128,5.049,.169,frame)
    for(const k of sides)f.box(u+.052*k,5.046,.132,.014,2.184,.012,'#805c37')
  }
  for(const h of [3.593,3.905,6.115,6.545,8.226,8.644])band(f,h,frame,drip,w+.088,x,.105)
}

export function boffin(s,w,d){
  // Codd's 1884 restaurant on the former butter bench is the low
  // timbered corner. Kelly's 1907 p.252 gives the adjoining No.1 to
  // Boots. Neither the Seary fascia in 1900 nor the later script sign.
  const bake=6.991,depth=7.835,h=8.758,x=bake/2-w/2
  const position=(u,z,width)=>({...face(s,u,z),w:width})
  const spec={id:'queen-street/boffin',depth,eaves:h,base:-1.42,period:1914,source,inferred,
    frontDepth:.938,gableEnds:[-1],endDepth:{[-1]:.91},endIds:{[-1]:'carfax'},wall:cement,
    roof:{kind:'pitched',rise:2.782,cover:slate}}
  const cross=joinedGable(spec,{id:'attic',x:.783,z:.204,width:2.176,rise:1.294,coping:frame})
  spec.roof.crossings=[cross.wing]
  const {front:f,ends}=streetRange(spec,position(x,0,bake))
  const g=ends[-1]
  const tea={id:'bakery',name:'BOFFIN',tint:'#413026',trade:'bread',top:3.655,depth:.651,
    style:'brass',entry:0,door:1.392,stall:.438,lights:2,rows:2}
  shop(f,tea)
  shop(g,{...tea,id:'tea',name:'',trade:'confectioner',lights:4,width:5.912,x:.96,displayOnly:true})
  for(const k of sides)transom(f,k*2.13,2.801,.009,2.315,4)
  transom(g,.488,2.801,.009,4.873,8)
  timber(f,0,6.26,4,2)
  timber(g,.83,4.091,3,1)
  for(const side of [f,g]){
    for(const k of sides)side.box(k*(side.w/2-.095),6.014,.052,.158,5.434,.164,frame)
  }
  for(const k of sides)g.beam(k*3.91,h+.038,.083,0,h+2.819,.083,.149,frame)
  g.box(0,h+1.353,.058,.136,2.754,.161,frame)
  g.box(0,h+.17,.043,7.501,.101,.162,frame)
  for(const k of sides)g.beam(k*2.062,h+.208,.092,k*.078,h+1.964,.092,.115,frame)
  g.box(-2.954,.168,.021,1.919,.981,.116,frame)
  for(const j of [-1,0,1]){
    const u=-2.948+j*.533
    sash(g,'tea-case-'+j,u,1.733,.441,1.993,1,1,{kind:'fixed',trim:frame})
  }
  transom(g,-2.946,2.871,.041,1.721,3)
  const end=cross.build(f)
  end.beam(-.964,h+.038,.119,.964,h+.038,.119,.15,frame)
  const corner=face(f,-bake/2,0)
  for(const y of [3.484,6.349,8.561])course(corner,frame,[[0,y,-depth],[0,y,0],[bake,y,0]],crown)
  const rail=retain(f,'restaurant-rail')
  for(let j=-15;j<=15;j++){
    const u=j*.205
    rail.cyl(u,3.747,.286,.012,.012,.339,metal,8)
    rail.ball(u,3.917,.286,.023,.023,.023,metal)
  }
  for(const y of [3.586,3.907])rail.box(0,y,.286,6.181,.027,.026,metal)
  for(const p of [-2.288,1.491]){
    f.box(p,3.668,.343,1.199,.234,.198,pine)
    for(let j=-4;j<=4;j++)f.ball(p+j*.118,3.832,.347,.092,.119,.115,'#4f5a30')
  }
  // The pointed little side bay looks along St Aldate's. Lead cap,
  // bent head and brackets stay inside the street corner above the stall.
  bow(g,'turret',2.251,3.811,[[5.066,2.035]],{x:-2.638,frontWidth:1.27,projection:.597,
    trim:frame,surround:frame,joinery:'fixed',lights:2})
  g.cyl(-2.638,7.024,.029,.057,1.308,1.493,slate,8)
  g.cyl(-2.638,7.826,.029,.012,.051,.382,metal,8)
  stack(f,-2.29,11.292,-depth/2,3,red)
  waters(f,h,1,3.688)

  // The two arches of Jones & Sotham's store turn up St Aldate's.
  // This portion of the roof has a single street dormer.
  const back=position(x,-depth,bake)
  const cellars={id:'queen-street/cellars',period:1914,source,inferred,depth:d-depth,base:-1.42,
    eaves:6.795,wall:material('render','#cbb895'),roof:{kind:'pitched',rise:2.169,cover:slate}}
  const dormer=streetDormer(0,{...cellars,depth:bake},{width:1.59})
  cellars.roof.crossings=[dormer.wing]
  const wine={...face(back,-bake/2,-(d-depth)/2,-pi/2),w:d-depth}
  const {front:r,model}=streetRange({...cellars,depth:bake},wine)
  dormer.build(model,r,0)
  for(const k of sides){
    const u=k*1.326
    r.opening({id:'cellar-'+k,x:u,y:1.591,width:2.141,height:2.957,kind:'segmental',lights:2,
      rise:.986,bars:0,trim:frame})
    archBand(r,u,2.084,.067,1.128,1.049,.153,bath)
    sash(r,'office-'+k,u,5.267,1.417,1.8,3,4)
  }
  band(r,3.397,bath,crown)
  r.sign('JONES & SOTHAM',0,3.926,.043,r.w-.542,.468,cream,'#342a25',0,{font:'italic'})
  waters(r,6.795)
  const chemist={id:'queen-street/dispensary',period:1914,source:source+' Kelly’s 1907 p.252.',inferred,
    depth:d,base:-1.42,eaves:11.834,frontDepth:.957,wall:material('render','#c2b298'),
    roof:{kind:'pitched',rise:2.402,cover:slate}}
  const {front:t,rear}=streetRange(chemist,position(bake/2,0,w-bake))
  shop(t,{name:'BOOTS CASH CHEMISTS',entry:0,tint:pine,trade:'drugs',depth:.656,return:'bow',arched:true})
  for(const [i,y] of [5.136,7.729,10.341].entries())for(const k of sides)
    sash(t,'room-'+i+'-'+k,k*1.121,y,1.101,i===2?1.523:1.827,2,4)
  band(t,11.581,bath,crown)
  coping(t,11.834,chemist.wall,.338)
  t.sign('QUEEN STREET',-1.377,6.366,.059,2.401,.259,'#353633',cream)
  stack(t,-1.498,14.204,-d/2,3,red)
  yard(rear,chemist,2,0)
}
