import {face,gradedSill,pi,sides,iron,oak} from '../../architecture/range.js'
import {doorway} from '../../architecture/door.js'
import {material} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {retain} from '../../core/placement.js'

// The Plain and its two eastward shopping streets, c.1900. Nash,
// Oxoniensia 1998 p.137 fig.3 (Cowley Rd 2821) shows the low deployed
// blind, the shop stopping below a single first-floor window and the
// change to domestic sashes. Surviving cases at the north-west corner
// (1313.02,503.50) and 3–5 Cowley (1310.19,551.13), Google Street View
// Aug / July 2026, give two very different divisions of the glass.
// Infer the earlier paint, stock, joinery sections and lost frontages.
const gold='#e0c285',ivory='#e5d6b8',shadow=material('paint','#302924')
const drop=profile(-.025,0,.0004).projection(.072).fillet(.009).astragal(.006)
  .projection(.009).ovolo(.028,.028).fillet(.008).projection(.046)
  .drip(.023,.006).projection(.013).fillet(.031).weather(.098,.022).points
const cornice=profile(-.044,0,.0005).projection(.074).fillet(.014).astragal(.007)
  .projection(.012).cymaReversa(.041,.048).fillet(.009).projection(.11)
  .drip(.032,.008).projection(.013).fillet(.037).projection(-.015)
  .cavetto(.04,.042).fillet(.015).weather(.158,.024).points
const cap=profile(-.016,0,.0005).projection(.029).fillet(.008).astragal(.005)
  .cavetto(.029,.031).projection(.019).fillet(.022).points
const small=[[-.012,0],[.01,0],[.014,.005],[.014,.009],[.01,.013],[.01,.017],[-.012,.017]]
const relief=[[-.012,-.003],[-.012,.005],[-.007,.01],[-.005,.014],
  [.002,.014],[.006,.009],[.011,.009],[.014,.006],[.014,-.003]]
const brass=material('brass','#b99550')

export function rail(f,x,y,z,width,colour,section,turn=0){
  runMoulding(f,{path:[[x-width/2,y,z],[x+width/2,y,z]],colour,section,returns:[turn,turn]})
}
function frame(f,x,base,top,z,w,colour){
  const a=x-w/2,b=x+w/2
  runMoulding(f,{path:[[a,base,z],[a,top,z],[b,top,z],[b,base,z]],
    section:relief,colour,loop:true,plane:'elevation'})
}
function pilaster(f,x,height,tint,detail){
  const w=detail==='fine'?.201:.157
  f.box(x,height/2-.24,.096,w,height+.48,.206,tint)
  f.box(x,.155,.117,w+.054,.676,.249,tint)
  rail(f,x,.493,.221,w+.003,tint,cap,.122)
  rail(f,x,height-.142,.19,w,tint,cap,.157)
  if(detail==='fine'){
    frame(f,x,.691,height-.236,.199,w-.071,tint)
    f.box(x,(height+.457)/2,.205,w-.105,height-.986,.012,tint)
  }else{
    for(const k of sides){
      f.box(x+k*.048,height/2+.22,.203,.016,height-.831,.018,tint)
      f.box(x+k*.048,height/2+.22,.213,.006,height-.843,.005,brass)
    }
  }
}

// The display runs from a lined back 560 mm inside the wall to glass
// just proud of it. The last mullion is the arris of a glazed return,
// independent of the door frame. Stop stock short of the mitre.
function light(f,w,base,head,tint,divisions,fan){
  clearPane(face(f,0,.127),0,(base+head)/2,w,head-base)
  const top=fan?head-.345:head
  for(let i=0;i<=divisions;i++){
    const x=w*(i/divisions-.5),d=i===0||i===divisions?.071:.041
    f.box(x,(head+base)/2,.117,d,head-base,.091,tint)
    f.box(x,(head+base)/2,.166,d-.016,head-base,.014,tint)
    f.box(x,(head+base)/2,.176,.009,head-base,.007,tint)
    for(const k of sides)f.box(x+k*d/2,(head+base)/2,.14,.012,head-base,.024,tint)
    if(fan==='small'&&i<divisions){
      const m=Math.max(1,Math.round(w/divisions/.329))
      for(let j=1;j<m;j++)f.box(x+w/divisions*j/m,top+.173,.135,.019,.343,.033,tint)
    }
  }
  if(fan){
    f.box(0,top,.124,w,.065,.11,tint)
    rail(f,0,top-.01,.181,w,tint,small)
  }
  f.box(0,base-.042,.058,w,.09,.254,tint)
  rail(f,0,base-.112,.125,w,tint,drop)
  rail(f,0,head-.059,.148,w,tint,cap)
}
function apron(f,w,base,n,tint,tiled){
  f.box(0,base/2-.286,-.228,w,base+.386,.72,tint)
  if(tiled){
    const count=Math.max(1,Math.round(w/.175))
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5),pitch=w/count
      f.box(x,base-.231,.144,pitch-.004,.181,.026,ivory)
      f.box(x,base-.354,.144,pitch-.004,.058,.026,ivory)
      // Pierced vents in the upper row, with the four small cuts
      // about the centre boss (the St Clement's return).
      if(i%4<2){
        for(let j=0;j<8;j++){
          const a=j*pi/4
          f.ball(x+.046*Math.sin(a),base-.231+.046*Math.cos(a),.157,.012,.016,.003,iron)
        }
        f.cyl(x,base-.231,.158,.017,.017,.006,iron,10,0,pi/2)
      }
    }
  }else{
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),a=w/n-.084
      frame(f,x,.175,base-.144,.132,a,tint)
      f.box(x,(base+.031)/2,.138,a-.068,base-.376,.018,tint)
    }
  }
  f.box(0,.047,.09,w,.178,.202,material('ashlar','#a2947a'))
}
function plate(f,spec,l,r,n,k){
  const {base,head,tint,fan,tiled,kind,goods,splay}=spec
  const start=l+(k===1?splay:0),stop=r-(k===-1?splay:0),width=stop-start
  const x=(start+stop)/2,g=face(f,x,0)
  light(g,width,base,head,tint,n,fan)
  apron(g,width,base,n,tint,tiled)
  f.box((l+r)/2,head/2,-.608,r-l,head,.05,shadow)
  f.box(x,base-.039,-.211,width,.06,.724,oak)
  goods(retain(face(g,0,-.49),'plain-display'),0,width-.118,kind,base)
  if(!k)return
  const edge=k===1?start:stop,z=.127,back=-.456
  const yaw=-k*Math.atan2(z-back,splay),depth=Math.hypot(splay,z-back)
  // Set the section origin back along the return's own normal so
  // its glass meets the street plate exactly on the glazing bar.
  const turn=face(f,edge-k*splay/2-z*Math.sin(yaw),(z+back)/2-z*Math.cos(yaw),yaw)
  light(turn,depth,base,head,tint,1,fan)
  turn.box(0,base/2-.26,.085,depth,base+.33,.085,tint)
  frame(turn,0,.179,base-.14,.132,depth-.116,tint)
}

// w includes both outer pilasters. The entry can be at the edge,
// between unequal cases or omitted on the return to St Clement's.
export function plainCase(f,{id,x=0,w=f.w,name,kind,paint,hand,goods,blind=false,
  base=.573,head=2.748,plates=2,fan='small',tiled=false,splay=.236,
  centre,leaf=.975,detail='plain',fascia=paint,ink=gold,board=.442}){
  const tint=material('paint',paint),stop=head+board,top=stop+(detail==='fine'?.203:.132)
  f.aperture({x,width:w,top,part:id})
  f.part(id,{kind:'shopfront',name,trade:kind,x,y:top/2,width:w,height:top,projection:.39})
  const g=face(f,x,0),a=w/2-.122
  const spec={base,head,tint,fan,tiled,kind,goods,splay}
  const both=centre!==undefined,door=hand!==undefined||both
  const posts=[-a,a]
  if(door){
    const half=leaf/2+.111
    const u=both?centre:hand*(a-half)
    const left=u-half,right=u+half
    if(both||hand===1){
      plate(g,spec,-a,left,plates,-1)
      posts.push(left-splay)
    }
    if(both||hand===-1){
      plate(g,spec,right,a,both?Math.max(1,plates-1):plates,1)
      posts.push(right+splay)
    }
    const sill=gradedSill(f,x+u,leaf,.142)
    doorway(face(g,u,-.465),{width:leaf,height:2.079,sill,z:0,trim:paint,paint,
      kind:'glazed',fanHeight:head-sill-2.114,fanlight:fan==='small'?'square':'plain'})
    g.box(u,sill/2-.142,-.193,2*half,sill+.226,.643,material('ashlar','#b7a583'))
    for(const t of [-.398,-.153,.085])g.box(u,sill-.027,t,2*half,.016,.011,brass)
    g.box(u,head/2,-.595,leaf+.273,head,.088,shadow)
  }else plate(g,spec,-a,a,plates,0)
  for(const k of sides)g.box(k*a,head/2,-.249,.18,head,.742,tint)
  for(const p of posts)pilaster(g,p,head+.035,tint,detail)
  g.box(0,head+.021,-.219,w,.116,.833,tint)
  g.box(0,head+board/2,.037,w,board,.238,tint)
  rail(g,0,head+.009,.15,w,tint,cap)
  if(name){
    const width=Math.min(w-.51,(board-.094)*name.length*1.18)
    g.sign(name,0,head+board/2+.026,.161,width,board-.094,fascia,ink)
  }
  for(const k of sides){
    const u=k*a
    g.box(u,head+board/2,.195,.217,board,.191,tint)
    if(detail==='fine'){
      g.cyl(u,head+board/2,.294,.076,.076,.019,tint,22,0,pi/2)
      g.cyl(u,head+board/2,.306,.055,.055,.012,brass,22,0,pi/2)
      g.ball(u,head+board/2,.313,.043,.043,.026,tint)
    }else frame(g,u,head+.065,stop-.061,.292,.133,tint)
  }
  const crown=detail==='fine'?cornice:drop
  rail(g,0,stop,.154,w,tint,crown)
  g.box(0,(stop+top)/2,.035,w,top-stop,.241,tint)
  if(blind)shopBlind(g,{width:w-.047,striped:blind==='stripe',tint:'#975d45',
    head:[head+.049,.326],rail:[2.281,1.656],pivot:[1.986,.198],drop:.149})
}
