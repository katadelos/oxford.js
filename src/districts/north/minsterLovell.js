import * as T from 'three'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,face,pi,sides,pitch,stack,opening,arch} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {chartist} from './charterville.js'

const ash='#c3b399',trim='#d7c6a7',slab='#7a766b',oak='#56402e'
const thatch='#978565',slate='#53575a',dark='#372c22'

// Minster Lovell Bridge, NHLE 1300869 and OS BM 295.5. The three
// arches carry the main river. The fourth spans the mill leat to the
// north. EA SP3111 surface heights suggest a gentle fall to the north.
// Arch spacing, intrados levels and joints estimated. The two timber
// footbridges east of the Hall follow the F.B. marks in 132 and 134.
const crossings=[
  [-19195.5,-4619,1,-2,29.75,5.85],
  [-18482,-4839,1,.45,8.5,1.72],
  [-18254,-4783,1,.7,12.5,1.84],
].map(([a,b,u,v,r,w])=>{
  const l=Math.hypot(u,v),c=u/l,s=v/l
  return {a,b,c,s,r,w}
})

// Sample the landing only on the approach. Terrain is graded in the
// scene builder after the module loads, including both meadows.
function deck(p,x){
  const {a,b,c,s,r}=p,stone=p===crossings[0],limit=stone?18.5:r-4
  const t=Math.max(0,(Math.abs(x)-limit)/(r-limit))
  const top=burfordLevel(b,a)+(stone?2.38-.031*Math.min(12,Math.max(-11,x)):1)
  if(t===0)return top
  const u=Math.sign(x)*r,end=heightAt(...world(a+u*c,b+u*s))
  return top+t*(end+.044-top)
}
export function minsterLovellDeck(a,b){
  if(a< -19212||a> -18240||b< -4847||b> -4591)return null
  for(const p of crossings){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(v*p.c-u*p.s)<p.w/2)return deck(p,x)
  }
  return null
}

function roadBridge(f,p,y){
  const {r,w}=p,base=y(0)-4.12
  const shape=new T.Shape()
  shape.moveTo(-18.5,base)
  // Continuous stonework with a real curved soffit in each opening.
  for(const [x,radius,h] of [[-14.66,1.83,1.78],[-10.06,1.97,1.93],[-5.46,1.83,1.78],[10.06,2.71,2.58]]){
    const spring=y(x+radius)-h-.61
    shape.lineTo(x-radius,base)
    for(let i=0;i<=24;i++){
      const t=pi*i/24
      shape.lineTo(x-radius*Math.cos(t),spring+h*Math.sin(t))
    }
    shape.lineTo(x+radius,base)
    for(const k of sides){
      const voussoirs=face(f,x,k*w/2,k===1?0:pi)
      for(let j=0;j<19;j++){
        const t=(j+.5)*pi/19
        voussoirs.box((radius+.125)*Math.cos(t),spring+(h+.125)*Math.sin(t),.025,
          .315,(radius+.124)*.159,.115,j%2?trim:'#cebc9d',0,t)
      }
    }
  }
  shape.lineTo(18.5,base)
  for(const x of [18.5,12,-11,-18.5])shape.lineTo(x,y(x)-.17)
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false})
  const bridge=new T.Mesh(geo,new T.MeshLambertMaterial({color:ash}))
  bridge.position.z=-w/2
  bridge.receiveShadow=bridge.castShadow=true
  f.add(bridge)
  for(const [u,v] of [[-r,-18.5],[-18.5,-11],[-11,12],[12,18.5],[18.5,r]]){
    const x=(u+v)/2,z=(y(u)+y(v))/2
    const slope=Math.atan2(y(v)-y(u),v-u),length=Math.hypot(v-u,y(v)-y(u))
    f.box(x,z-.104,0,length+.015,.208,w,'#af9a76',0,slope)
    if(Math.abs(x)>18.5)f.box(x,z-1.49,0,length,2.63,w,ash,0,slope)
    for(const k of sides){
      const side=k*(w/2-.224)
      f.box(x,z+.275,side,length+.04,1.09,.46,ash,0,slope)
      f.box(x,z+.856,side,length+.04,.148,.537,trim,0,slope)
      f.obstacle(x,side,v-u,.47)
    }
  }
}

function footbridge(f,p,y){
  const {w,r}=p,s=r-4
  for(const [u,v] of [[-r,-s],[-s,s],[s,r]]){
    const n=Math.round((v-u)/.285)
    for(let i=0;i<n;i++){
      const x=u+(i+.5)*(v-u)/n
      f.box(x,y(x)-.062,0,(v-u)/n-.01,.124,w,i%3?'#967557':'#846745',0,Math.atan2(y(v)-y(u),v-u))
    }
    for(const k of sides){
      const z=k*(w/2-.073)
      f.beam(u,y(u)-.23,.77*z,v,y(v)-.23,.77*z,.237,oak)
      for(const h of [.51,1.04])f.beam(u,y(u)+h,z,v,y(v)+h,z,.093,oak)
      f.obstacle((u+v)/2,z,v-u,.15)
    }
  }
  for(const k of sides){
    const z=k*(w/2-.073)
    for(const x of [-r,-s-2,-s,-s*.66,-s*.33,0,s*.33,s*.66,s,s+2,r])
      f.box(x,y(x)+.406,z,.125,1.41,.129,oak)
    for(const x of [-s*.66,s*.66]){
      f.box(x,y(x)-1.9,.77*z,.21,3.72,.22,oak)
      for(const j of sides)f.beam(x,y(x)-1.42,z*.77,x+j*1.2,y(x)-.21,z*.77,.151,oak)
    }
    masonry(f,k*s,y(k*s)-1.81,0,1.13,3.11,w+.34,ash)
  }
}

export function minsterLovell(g){
  mainStreet()
  mill(g)
  villageGardens(g)
  vicarage(g)
  littleMinster(g)
  windrushFarm(g)
  turnpike(g)
  grove(g)
  for(const p of crossings){
    const f=site(0,0,p.a,p.b,Math.atan2(p.s,p.c))
    const build=p===crossings[0]?roadBridge:footbridge
    build(f,p,x=>deck(p,x)-f.height)
  }
}

// Half dormers are tied into the pitch with the face close to the
// eaves. Keep a thick rolled eyebrow on thatch and a gable on slate.
function dormer(f,x,h,roof,n=3){
  const w=.38*n+.29,straw=roof===thatch
  const a=face(f,x,straw?.541:.284),top=h+.77
  masonry(a,0,h+.144,-.641,w,1.25,1.282,ash)
  opening(a,0,h+.14,w-.24,.84,n,2,'#d7d1b9')
  a.box(0,h+.675,.021,w+.11,.131,.19,oak)
  if(straw){
    a.ball(0,top+.04,-.24,w*.827,.228,.669,roof)
    for(const k of sides){
      for(let i=0;i<5;i++){
        const u=i/4
        a.ball(k*(w*.463+.766*u),top-.842*u,-.203-.069*u,.312,.247,.435,roof)
      }
    }
    a.box(0,top+.28,-.911,w+.17,.217,1.631,roof,0,0,.531)
  }else pitch(face(a,0,-.84,pi/2),0,top,0,2.12,w+.09,.89,roof,ash)
}

// Swan Inn, HER MOX2498 and WODC Minster Lovell Character Appraisal
// p.1 photograph. The C16 gabled end overhangs its ground floor.
// Use the two detached ranges on the OS, excluding the modern hotel.
// Colour of joinery and shape of inn board conjectural.
function swan(){
  const f=run(-19155.3,-4757.8,-19135.8,-4764.52)
  const g=face(f,2.63,-.57)
  const w=14.28
  masonry(g,0,1.58,-2.61,w,6.39,5.22,ash)
  g.block(0,-2.61,w,5.22)
  pitch(g,0,4.775,-2.61,w,5.22,3.06,slab,ash)
  for(const x of [-5.04,-1.24,5.59])opening(g,x,1.46,1.52,1.21,3,2,'#e3dbc1')
  for(const x of [-4.89,5.1]){
    const bay=face(g,x,.21)
    masonry(bay,0,5.03,-1.23,3.13,.928,2.46,ash)
    pitch(face(bay,0,-1.15,pi/2),0,4.79,0,2.31,3.13,2.21,slab,ash)
    opening(bay,0,4.58,1.72,1.13,3,2)
    bay.box(0,5.26,.053,2.04,.17,.21,oak)
  }
  opening(g,.29,4.1,1.42,1.08,3,2)
  for(const x of [-2.84,3.12])stack(g,x,7.85,-2.61,2,ash)
  for(const x of [0,3.03]){
    for(let i=-3;i<=3;i++)g.box(x+i*.15,.99,.046,.142,2.41,.079,oak)
    for(const y of [.38,1.84])g.box(x-.22,y,.11,.51,.067,.06,dark)
    g.box(x,2.31,.071,1.47,.21,.263,oak)
  }
  const porch=face(g,0,1.5)
  for(const k of sides){
    masonry(porch,k*.904,.86,-.75,.493,3.03,1.5,ash)
    porch.obstacle(k*.904,-.75,.493,1.5)
    porch.box(k*.904,2.38,-.68,.59,.17,1.64,trim)
  }
  pitch(face(porch,0,-.74,pi/2),0,2.48,0,1.76,2.25,1.18,slab,ash)
  // Jetty beam, close studding and collar truss seen above the lane.
  const wing=face(f,-7.15,.236)
  masonry(wing,0,.66,-2.85,5.29,3.56,5.7,ash)
  wing.block(0,-2.85,5.29,5.7)
  opening(wing,0,1.38,2.38,1.15,5,2)
  const front=face(wing,0,.52)
  const plaster='#d3c6aa'
  front.box(0,3.68,-3.14,5.34,2.45,6.28,plaster)
  pitch(face(front,0,-3.14,pi/2),0,4.87,0,6.28,5.38,3.31,slab,plaster)
  for(const y of [2.46,4.85,6.23,7.27]){
    const w=y<5?5.44:y<7?3.17:1.55
    front.box(0,y,.055,w,.2,.19,dark)
  }
  for(const k of sides){
    front.beam(k*2.656,4.86,.067,0,8.17,.067,.19,dark)
    for(const x of [.98,2.55])front.box(k*x,3.67,.079,.166,2.43,.181,dark)
    for(const y of [2.46,4.85])front.box(k*2.659,y,-3.13,.174,.209,6.39,dark)
    for(let i=1;i<=4;i++)front.box(k*2.665,3.67,-i*1.32,.148,2.43,.175,dark)
    front.beam(k*2.495,2.432,-.045,k*2.495,1.91,-.617,.173,dark)
  }
  opening(front,0,3.98,1.62,1.32,3,2)
  for(const x of [-1.97,-.76,.76,1.97])front.box(x,2.349,-.23,.15,.18,.67,dark)
  // Stable yard left accessible from the west.
  barn([-19158.7,-4765.9,-19132.4,-4774.48],5.35,3.48,2.61,slab)
  barn([-19158.7,-4793.3,-19136.5,-4798.3],2.8,2.46,1.44,slab)
  barn([-19143.9,-4787.1,-19142.6,-4781],3.55,2.48,1.59)
  boundary([[-19159,-4766],[-19161,-4772],[-19159,-4773],[-19159,-4793]])
  parcel([[-19162,-4766],[-19159,-4795],[-19138,-4800],[-19133,-4771]],gravel)
  const sign=face(f,-9.393,1.58)
  sign.box(0,1.97,0,.164,4.56,.152,oak)
  sign.box(.48,3.994,0,1.3,.132,.167,oak)
  for(const x of [.35,.933])sign.box(x,3.793,0,.046,.4,.052,dark)
  sign.box(.641,3.21,0,.95,.91,.123,oak)
  sign.sign('SWAN INN',.641,3.21,.069,.851,.626,'#344738','#edd59f')
  sign.obstacle(0,0,.194,.194)
  // NHLE 1300729, the worn octagonal foot only. The cross was
  // already lost. A guide post stands apart at the branching roads.
  const base=site(0,0,-19167.9,-4749)
  for(const [y,r,R,h] of [[.04,.99,1.08,.38],[.31,.81,.964,.183],
    [.473,.792,.79,.145],[.592,.65,.791,.106],[.768,.613,.64,.269]])
    base.cyl(0,y,0,r,R,h,ash,8)
  base.box(0,.907,0,.323,.01,.308,dark)
  base.obstacle(0,0,1.86,1.86)
  guidePost(-19169,-4736,-.45)
  parcel([[-19178,-4753],[-19154,-4759],[-19137,-4765],[-19127,-4763],
    [-19141,-4754],[-19157,-4740],[-19161,-4730],[-19166,-4732],[-19173,-4741]],gravel)
}

function guidePost(a,b,turn){
  const f=site(0,0,a,b,turn)
  f.box(0,1.47,0,.185,3.73,.176,trim)
  f.ball(0,3.39,0,.132,.132,.132,oak)
  for(const k of sides){
    f.box(.762*k,2.966,0,1.52,.248,.121,trim)
  }
  f.box(.016,2.676,-.613,.111,.222,1.24,trim)
  f.obstacle(0,0,.19,.19)
}

// Main Road SP318–321 112–114. Parcel 146 is marked P.O. on
// this edition. Avoid assigning the business to a later address
// merely on the strength of a listed name. Roofs from the 1m EA
// DSM and WODC pp.1,3,7. Ordinary bays and rear stacks inferred.
function mainStreet(){
  swan()
  // Causeway Cottage (NHLE 1053472) and the smaller post office.
  const causeway=house([-19130.9,-4752.1,-19142.9,-4742.1],5.26,3.13,2.98,'-w-','',slab,'')
  for(const x of [-4.4,-.12,4.19])dormer(causeway,x,3.13,slab)
  for(const x of [-5.39,2.21])stack(causeway,x,6.16,-2.63,2,ash)
  const post=house([-19142.9,-4742.1,-19154.3,-4732.6],4.98,4.58,2.41,'sds','ww',slab,'r')
  post.sign('POST OFFICE',0,2.793,.102,2.573,.383,'#762e23','#e2d4b5')
  post.box(-1.812,1.34,.12,.51,.79,.243,'#863428')
  post.box(-1.812,1.54,.256,.36,.062,.055,dark)
  boundary([[-19154,-4729],[-19130,-4717],[-19115,-4722],[-19108,-4733],[-19114,-4754]])
  // North side. The thatched run is split at party walls along
  // the narrowing verge. Tulloch's (NHLE 1367736) has its entry
  // on the return with only two pairs of windows facing the road.
  house([-19114.2,-4774.6,-19105.6,-4777.57],5.62,4.92,2.49,'wdw','ww',slab,'l')
  barn([-19114.2,-4780.7,-19117.5,-4792.4],4.92,2.74,2.17,slab)
  barn([-19120.2,-4801.4,-19112.1,-4803.6],2.46)
  boundary([[-19130,-4770],[-19123,-4772],[-19114.2,-4774.6]])
  boundary([[-19105.6,-4777.57],[-19098,-4780.2]])
  let x=-19096.1,z=-4781.35
  for(const [dx,row,top] of [[8.4,'dww',3.14],[8.29,'wdw',3.27],[8.92,'wwd',3.16]]){
    const a=x+dx,b=z-dx*.409
    const h=house([x,z,a,b],5.55,top,3.31,row,'',thatch,'l')
    for(const v of [-2.31,2.41])dormer(h,v,top,thatch,2)
    x=a
    z=b
  }
  boundary([[x,z],[-19063,-4794.8]])
  const rose=house([-19062.3,-4795.5,-19047,-4801.8],5.66,3.32,3.21,'wdwwd','',thatch,'lc')
  for(const u of [-6.24,-.97,5.22])dormer(rose,u,3.32,thatch,2)
  boundary([[-19047,-4801.8],[-19039,-4804.3]])
  const t=house([-19039,-4808.55,-19029.8,-4811.66],5.22,3.02,3.14,'ww','',thatch,'l')
  for(const u of [-2.51,2.38])dormer(t,u,3.02,thatch,2)
  const side=face(t,-t.w/2,-2.35,-pi/2)
  for(let i=-3;i<=3;i++)side.box(i*.141,.91,.038,.133,2.47,.073,oak)
  for(const y of [.24,1.12,1.86])side.box(0,y,.106,1.02,.092,.063,oak)
  house([-19014.1,-4815.3,-19000.4,-4819.95],5.57,4.45,2.74,'wdww','www',slab,'cr')
  // The Old House, NHLE 1200464. Omit the C20 porch.
  const old=house([-18987.8,-4823.8,-18968.5,-4831.9],7.13,5.22,3.22,'wwdww','wwwww',slab,'')
  stack(old,3.97,8.4,-3.58,3,ash)
  barn([-18975,-4837.13,-18980.6,-4853.1],4.28,3.61,2.48,slab)
  barn([-19012.9,-4841.6,-18995,-4848.1],6.87,3.74,3.38,slab)
  barn([-19021.1,-4855.6,-19024.2,-4866.8],4.42,2.65,1.81,slab)
  barn([-19027,-4862.3,-19043.6,-4857.9],2.21)
  barn([-19042.7,-4861.5,-19047.8,-4877.4],6.53,3.49,2.93,slab)
  barn([-19034,-4839,-19038.3,-4850],4.52)
  barn([-18993.6,-4876.3,-19001.1,-4895.9],3.66)
  boundary([[-19026,-4808],[-19016,-4811.6],[-19013.7,-4813.2]])
  boundary([[-18999,-4821],[-18993,-4822]])
  // The thatched former post office, NHLE 1300733, and adjacent
  // cottages on the south side. Detached privies in enclosures 145.
  house([-19070,-4784.6,-19075.2,-4782.6],5.47,4.17,2.86,'dw','w',slab,'r')
  const thatched=house([-19060.2,-4788.31,-19070,-4784.6],5.25,3.11,3.17,'wdw','',thatch,'r')
  dormer(thatched,2.88,3.11,thatch,2)
  house([-19051.9,-4791.48,-19060.2,-4788.31],5.14,4.31,2.72,'dww','ww',slab,'l')
  house([-19033.6,-4798.2,-19045.9,-4793.95],5.43,4.74,2.61,'wdwd','www',slab,'cr')
  house([-19021.9,-4802.21,-19033.6,-4798.2],5.82,4.67,2.86,'wwdw','www',slab,'l')
  for(const row of [[-19019,-4799,-19016,-4791],[-19051,-4785,-19048,-4780],
    [-19085,-4771,-19082,-4772],[-19057,-4750,-19051,-4752]])
    barn(row,2.71,2.13,1.25,slab)
  boundary([[-19076,-4781],[-19083,-4778],[-19088,-4776]])
  // Eastern rise, including Lily Cottage and Locks Cottage.
  // Step the foundations at the changes of grade on the steep rise.
  const upper=house([-18897.9,-4854.4,-18905.3,-4851.05],5.98,3.08,2.83,'ww','',slab,'')
  const lily=house([-18905.3,-4851.05,-18920.2,-4844.3],5.98,3.35,2.83,'wdww','',slab,'')
  dormer(upper,0,3.08,slab)
  for(const u of [-4.11,4.16])dormer(lily,u,3.35,slab)
  stack(upper,3.31,6.01,-2.99,2,ash)
  stack(lily,.11,6.22,-2.99,2,ash)
  barn([-18925.9,-4823.8,-18914.8,-4828.4],5.44,3.13,2.5,slab)
  barn([-18917.14,-4833.4,-18918.82,-4838.48],3.55,2.84,2.18,slab)
  house([-18924.6,-4842.2,-18939.2,-4836.19],4.16,4.65,2.41,'wdwdw','www',slab,'lr')
  house([-18873.2,-4868.55,-18890.7,-4858.26],4.89,4.47,2.57,'wdwwd','www',slab,'cr')
  barn([-18877.4,-4861.24,-18874.4,-4856.15],5.19,3.45,2.61,slab)
  house([-18851.6,-4881.73,-18860.75,-4876.25],4.78,4.76,2.44,'wdw','ww',slab,'l')
  house([-18860.75,-4876.25,-18869.9,-4870.77],4.78,4.96,2.44,'wdw','ww',slab,'l')
  house([-18839.4,-4889.21,-18851.6,-4881.73],4.91,4.97,2.49,'wdw','www',slab,'r')
  const locks=house([-18901.1,-4860.47,-18891.41,-4866.09],4.39,3.32,3.03,'wdw','',slab,'')
  for(const k of sides){
    dormer(locks,k*3.49,3.32,slab)
    stack(locks,k*5.09,6.34,-2.76,2,ash)
  }
  house([-18891.41,-4866.09,-18879.16,-4873.23],4.88,4.12,2.68,'wwd','ww',slab,'c')
  barn([-18855,-4899.36,-18863.8,-4915.5],9.12,3.62,3.29,slab)
  barn([-18856.3,-4912.9,-18845.7,-4918.3],3.73,2.36,1.98,slab)
  boundary([[-18960,-4836],[-18931,-4847],[-18900,-4862]])
  boundary([[-18876,-4876],[-18858,-4889],[-18852,-4893]])
  boundary([[-18848,-4895],[-18835,-4903],[-18844,-4917]])
  boundary([[-18838,-4890],[-18822,-4871],[-18847,-4854],[-18857,-4868]])
}

// Parcel 148. The early Corn Mill is upstream of the Swan. The modern
// Cullinan conference centre is excluded (WODC p.7). The footprint of
// the sluice is mapped. Wheel type, sack hoist and boarding inferred.
function mill(g){
  const f=house([-19232,-4756,-19215.3,-4767.2],8.61,6.79,3.27,'wwdww','ww-ww',slab,'r')
  for(const x of [-7.24,-3.64,3.64,7.24])opening(f,x,5.94,.92,.77,2)
  for(let i=-5;i<=5;i++)f.box(i*.159,4.23,.064,.153,2.83,.12,oak)
  for(const y of [3.26,5.17])f.box(0,y,.16,1.77,.093,.082,dark)
  f.box(0,6.82,1.09,1.96,2.26,2.49,'#836747')
  pitch(face(f,0,-.33,pi/2),0,7.95,0,5.44,2.03,1.23,slab,oak)
  for(const k of sides)f.beam(k*.88,5.79,1.97,k*.88,4.46,.03,.168,oak)
  for(let i=-5;i<=5;i++)f.box(i*.181,6.83,2.36,.17,2.28,.071,oak)
  const wheel=site(0,0,-19234.88,-4753.52,-.59)
  const axis=burfordLevel(-4753.52,-19234.88)+1.57-wheel.height
  wheel.cyl(0,axis,0,.175,.175,8.32,dark,12,pi/2)
  for(const k of sides){
    const rim=face(wheel,k*1.47,0,pi/2)
    for(const r of [2.05,1.59])arch(rim,0,axis,r,r,0,.146,oak)
    for(const r of [2.05,1.59])arch(rim,0,axis,r,-r,0,.146,oak)
    for(let i=0;i<10;i++){
      const a=pi*i/5
      rim.beam(0,axis,0,2*Math.cos(a),axis+2*Math.sin(a),0,.146,oak)
    }
    wheel.box(k*2.25,axis-1.78,0,.41,3.87,.37,oak)
    wheel.box(k*2.25,axis-.81,-3.23,.32,4.57,.33,oak)
  }
  for(let i=0;i<28;i++){
    const a=pi*i/14
    wheel.box(0,axis+1.9*Math.sin(a),1.9*Math.cos(a),3.04,.111,.553,'#69533e',0,0,-a)
  }
  for(let i=0;i<21;i++)wheel.box((i-10)*.213,axis-.48,-3.2,.2,1.71,.165,oak)
  wheel.box(0,axis+1.44,-3.2,4.98,.19,.26,oak)
  for(const k of sides)wheel.cyl(k,axis+.93,-3.2,.05,.05,2.57,dark,9)
  barn([-19242.4,-4741,-19235.6,-4745.8],4.12,2.68,2.12,slab)
  // Wheel yard, mill house and attached ranges against the inlet.
  house([-19206.3,-4767.4,-19194,-4776.9],5.82,5.39,2.89,'wdww','www',slab,'lc')
  barn([-19187.1,-4767.7,-19192.9,-4776.2],5.61,3.16,2.44,slab)
  barn([-19204.8,-4759.2,-19199.1,-4754.7],4.36,2.47,1.92,slab)
  for(const [a,b,A,B] of [[-19214,-4808,-19207.7,-4799],[-19207.7,-4799,-19201.4,-4790],
    [-19201.4,-4790,-19196.32,-4782.2]])
    house([A,B,a,b],5.22,4.23,2.42,'wdw','ww',slab,'l')
  for(const [a,b,A,B] of [[-19211.2,-4779,-19217.6,-4787.5],
    [-19217.6,-4787.5,-19223.5,-4795.2],[-19223.5,-4795.2,-19231,-4804.9],
    [-19231,-4804.9,-19239.4,-4815.9]])barn([a,b,A,B],6.43,3.19,2.61,slab)
  house([-19242.8,-4846.3,-19249.4,-4858.5],8.56,4.58,3.23,'wdww','www',slab,'lr')
  barn([-19243.8,-4838.4,-19239.5,-4829.6],4.86,2.83,1.99,slab)
  boundary([[-19195,-4780],[-19228,-4829],[-19240,-4847]])
  path([[-19177,-4748],[-19195,-4754],[-19216,-4759],[-19227,-4753]],3.1)
  parcel([[-19227,-4753],[-19209,-4777],[-19196,-4777],[-19183,-4755],[-19200,-4741]],gravel)
  for(const [x,z,h] of [[-19241,-4747,10],[-19203,-4717,8.8],[-19213,-4673,12.2],
    [-19193,-4691,9.8],[-19263,-4774,13],[-19296,-4776,11]])willow(g,x,z,h)
}

// Richly planted little front strips in the photograph captioned
// “Minster Lovell in 1900”, Catesby Design & Access Statement p.12.
// The end stack, swept dormers and low clipped hedge give the view
// east from the Swan. Flower types, plots and climbing plants inferred.
function villageGardens(g){
  const f=run(-19096.1,-4781.35,-19070.49,-4791.82)
  for(const x of [-9.32,-4.65,1.89,6.18,9.71]){
    const n=4+Math.round(Math.abs(x))%4
    for(let i=0;i<n;i++){
      const y=.4+i*.39
      f.ball(x+.198*Math.sin(i+x),y,.18,.54-i*.037,.5,.311,i%2?'#525b31':'#656e35')
      if(i%3)f.ball(x+.232*Math.cos(i),y,.454,.071,.083,.057,'#9a5347')
    }
  }
  for(const [a,b] of [[-13.61,-11.58],[-9.54,-.91],[1.34,9.77],[11.62,13.71]]){
    hedge([f.point(a,1.91),f.point(b,1.91)],.59)
    parcel([f.point(a,.01),f.point(a,1.95),f.point(b,1.95),f.point(b,.01)],lawn)
  }
  for(const points of [
    [[-19129,-4773],[-19137,-4799],[-19109,-4805],[-19095,-4809],[-19058,-4819]],
    [[-19105,-4779],[-19114,-4803]],[[-19085,-4793],[-19093,-4809]],
    [[-19070,-4798],[-19077,-4814]],[[-19054,-4806],[-19058,-4819]],
    [[-19028,-4815],[-19036,-4832],[-19069,-4822]],
    [[-19047,-4825],[-19030,-4834],[-19017,-4837],[-19022,-4855]],
    [[-18993,-4817],[-18983,-4792],[-19065,-4760],[-19084,-4752],[-19094,-4774]],
    [[-19052,-4780],[-19046,-4768]],[[-18907,-4842],[-18898,-4826],[-18915,-4821]],
    [[-18875,-4851],[-18867,-4839],[-18897,-4826]],
    [[-18970,-4792],[-18957,-4758],[-18883,-4780],[-18818,-4793]],
  ])hedge(points,1.19)
  for(const points of [
    [[-19104,-4781],[-19111,-4803],[-19063,-4819],[-19053,-4801]],
    [[-19092,-4774],[-19006,-4808],[-18992,-4791],[-19077,-4758]],
    [[-18966,-4822],[-18904,-4847],[-18892,-4827],[-18948,-4805]],
  ])parcel(points,lawn)
  for(const [a,b,h] of [[-19043,-4816,8.97],[-19023,-4834,12.4],[-19016,-4800,7.9],
    [-18980,-4862,11.3],[-18921,-4860,9.41],[-18951,-4831,6.75],[-18990,-4796,8.82],
    [-19096,-4804,10.62],[-19122,-4785,9.84],[-19178,-4771,10.7],[-19083,-4761,7.91],
    [-18912,-4891,13.65],[-18820,-4880,9.43],[-18919,-4814,11.62],
    [-19122,-4721,10.3],[-19113,-4743,8.23]])broadleaf(g,a,b,h,true)
}

// Keep long runs of dry wall on the slope. Use the same cap and
// thickness as the short front garden walls nearer the river.
function fieldWall(points,h=.98){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-a,v-b)/5.1)
    boundary(Array.from({length:n+1},(_,j)=>[a+(u-a)*j/n,b+(v-b)*j/n]),h)
  }
}

function orchard(g,corners,trees){
  parcel(corners,pasture)
  for(const [x,z] of trees)broadleaf(g,x,z,4.76+Math.sin(x+z)*1.19,true)
}

// The vicarage lies south of the approach. The second roof to
// the north on the conservation area plan is a later addition.
// OS 25 inch 138–141, 172a. The stables and coach-yard entries,
// windows of the vicarage and species in the orchard are inferred.
function vicarage(g){
  const v=house([-18684.1,-4889.8,-18699.6,-4889.5],10.28,6.48,2.96,'ssdss','sssss',slab,'lr')
  for(const x of [-5.72,-2.98,2.98,5.72]){
    for(const y of [1.81,4.95])opening(face(v,0,-10.28,pi),x,y,1.04,1.69,2,3)
  }
  for(const k of sides)v.box(k*1.08,1.43,.783,.231,2.98,.237,trim)
  v.box(0,2.98,.52,2.65,.217,1.87,ash)
  barn([-18663.5,-4898.5,-18681,-4899],5.11,3.03,2.07,slab)
  barn([-18770.6,-4894.8,-18773.1,-4884.8],5.49,2.64,1.94,slab)
  fieldWall([[-18705,-4898],[-18702,-4842],[-18652,-4844],[-18651,-4900]])
  fieldWall([[-18651,-4900],[-18666,-4900]])
  fieldWall([[-18704,-4899],[-18695,-4901]])
  path([[-18689,-4905],[-18691,-4899],[-18692,-4888]],2.35)
  parcel([[-18657,-4899],[-18655,-4845],[-18701,-4843],[-18704,-4899]],lawn)
  for(const [x,z,h] of [[-18661,-4857,12.2],[-18688,-4861,9.3],[-18659,-4871,9.6],
    [-18698,-4896,9.8],[-18728,-4907,10.8],[-18765,-4887,9.11]])broadleaf(g,x,z,h)
  orchard(g,[[-18746,-4942],[-18638,-4979],[-18637,-4950],[-18739,-4914]],[
    [-18738,-4935],[-18724,-4941],[-18708,-4947],[-18693,-4951],[-18675,-4956],
    [-18661,-4961],[-18645,-4966],[-18733,-4921],[-18715,-4927],[-18699,-4932],
    [-18684,-4938],[-18668,-4942],[-18652,-4948],[-18640,-4954]])
  hedge([[-18754,-4944],[-18738,-4914],[-18637,-4950]])
  hedge([[-18761,-4957],[-18785,-4931],[-18815,-4913],[-18862,-4887]])
}

// OS 25-inch 108. WODC Character Appraisal p.2 dates the National
// School to 1872. The long hall and eastern house are still legible
// in the DSM. Bellcote, framing, entrance and yard gates conjectural.
function schoolhouse(){
  const hall=run(-19527.7,-4690.5,-19514.8,-4690.8),w=hall.w
  masonry(hall,0,1.64,-5.58,w,5.94,11.16,ash)
  hall.block(0,-5.58,w,11.16)
  pitch(hall,0,4.61,-5.58,w,11.16,3.45,slab,ash)
  for(const f of [hall,face(hall,0,-11.16,pi)]){
    for(const x of [-4.02,0,4.02]){
      opening(f,x,2.59,2.52,2.39,4,3)
      f.box(x,3.97,.092,2.94,.174,.302,oak)
    }
    f.box(0,.37,.086,w,.34,.215,'#b69e7e')
  }
  // Long west light towards School Lane.
  const end=face(hall,-w/2,-5.58,-pi/2)
  opening(end,0,2.916,3.84,3.28,5,4)
  end.box(0,5.56,.021,2.75,.56,.16,trim)
  end.sign('NATIONAL SCHOOL',0,5.559,.113,2.55,.476,'#caba98','#58452e')
  const bell=face(hall,-5.61,-5.58)
  for(const k of sides)bell.box(k*.504,8.44,0,.235,1.78,.71,ash)
  pitch(bell,0,9.21,0,1.34,.94,.37,slab,ash)
  bell.cyl(0,8.589,0,.143,.295,.44,'#866332',10)
  bell.ball(0,8.32,0,.081,.132,.081,dark)
  bell.box(0,8.932,0,.083,.42,.068,dark)
  house([-19514.8,-4697.5,-19506.8,-4697.8],5.88,4.47,2.68,'dww','ww',slab,'r')
  barn([-19506.9,-4709.6,-19516.4,-4709],4.01,2.58,1.58,slab)
  barn([-19526.3,-4709.5,-19523.8,-4709.6],3.45,2.16,1.18,slab)
  parcel([[-19547,-4708],[-19507,-4714],[-19503,-4685],[-19539,-4684]],gravel)
  fieldWall([[-19548,-4708],[-19539,-4686],[-19525,-4686]])
  fieldWall([[-19521,-4686],[-19491,-4688],[-19484,-4716]])
  path([[-19523,-4679],[-19523,-4686],[-19526,-4691]],2.31)
  guidePost(-19549.4,-4678,.05)
}

// Little Minster. WODC pp.3–5 and OS 105,107,108,152–158.
// The dispersed holdings occupy side tracks behind high hedges.
// NHLE 1053468 records the earlier right-hand bays and C18 addition
// at the old manor. Omit the rebuilt left wing and later north ranges.
function littleMinster(g){
  schoolhouse()
  const manor=house([-19733.4,-5001.4,-19709.6,-4984.7],7.79,5.68,3.79,'wwd---','www---',slab,'')
  for(const [x,n] of [[2.36,2],[7.1,4],[11.95,4]]){
    opening(manor,x,4.46,.489*n,1.36,n,2)
    opening(manor,x,1.75,.511*n,1.48,n,2)
  }
  for(const [x,n] of [[-13.49,2],[-4.47,3],[5.21,2],[13.22,3]])
    stack(manor,x,9.3,-3.87,n,ash)
  const east=house([-19709.6,-4984.7,-19706.1,-4982.24],6.96,3.18,2.87,'dw','',slab,'')
  dormer(east,0,3.18,slab,2)
  house([-19734.7,-4988.9,-19739.9,-4992.5],9.66,5.37,3.71,'ww','ww',slab,'r')
  barn([-19680.3,-5020.6,-19664.7,-5002.9],7.26,3.89,3.42,slab)
  barn([-19658.3,-4997.7,-19652.7,-4991.3],5.71,3.11,2.42,slab)
  barn([-19661.8,-5022.8,-19657.9,-5018.2],7.21)
  barn([-19699,-4994,-19692.5,-4988.2],5.37)
  path([[-19691,-5000],[-19694,-4987],[-19706,-4971],[-19721,-4984]],3.35)
  path([[-19685,-4996],[-19674,-5002],[-19668,-5011]],2.68)
  hedge([[-19741,-5001],[-19773,-4943],[-19735,-4920],[-19701,-4966]])
  hedge([[-19670,-4984],[-19628,-4946],[-19604,-4919]])
  // Cot Farm at the head of the lane.
  house([-19573,-5125.5,-19566.5,-5142.9],7.66,5.11,3.03,'wwdww','www',slab,'lr')
  barn([-19589,-5128.4,-19595.4,-5108.5],7.76,3.86,2.93,slab)
  barn([-19581.12,-5123.66,-19575.3,-5121.86],3.58,2.79,1.97,slab)
  barn([-19579,-5148.6,-19567.8,-5142.9],3.16)
  barn([-19616,-5134.9,-19606.6,-5130],4.91,2.73,1.94,slab)
  path([[-19599,-5139],[-19589,-5136],[-19583,-5131],[-19574,-5134]],3.17)
  path([[-19598,-5144],[-19657,-5111],[-19692,-5096],[-19722,-5077],[-19771,-4992]],2.73)
  hedge([[-19564,-5146],[-19551,-5141],[-19564,-5095],[-19593,-5105]])
  hedge([[-19608,-5121],[-19618,-5045],[-19628,-4973]])
  for(const [a,b,h] of [[-19618,-5098,12.2],[-19614,-5109,12.7],[-19624,-5115,10.3],
    [-19625,-4980,13.17],[-19635,-4976,11.94],[-19641,-4977,10.23]])tree(g,a,b,h,0,true)
  // Enclosure 154 and the narrower lane past barns at 152.
  house([-19579,-4940,-19566.1,-4940.1],7.12,4.67,2.91,'wdw','www',slab,'r')
  barn([-19563.9,-4943.9,-19558,-4944.1],4.26)
  barn([-19588,-4831.6,-19572.2,-4831.2],4.95,3.47,2.69,slab)
  barn([-19568.9,-4829,-19564.4,-4837],4.97,2.63,2.04,slab)
  path([[-19596,-4913],[-19581,-4924],[-19573,-4940]],2.25)
  path([[-19593,-4824],[-19580,-4828],[-19566,-4835]],2.5)
  hedge([[-19573,-4898],[-19582,-4862],[-19559,-4846],[-19569,-4800],[-19590,-4807]])
  hedge([[-19593,-4895],[-19599,-4830],[-19605,-4798]])
  // Courts on the double bend approaching the school.
  house([-19604,-4780.7,-19611.65,-4769.3],5.68,4.17,2.77,'wdww','ww',slab,'lr')
  house([-19611.65,-4769.3,-19619.3,-4757.9],5.68,4.18,2.8,'dwwd','ww',slab,'r')
  barn([-19610,-4788.5,-19624.1,-4796.5],4.23,3.49,2.02,slab)
  barn([-19630.7,-4741.3,-19646,-4751.1],5.51,3.11,2.62,slab)
  house([-19590.8,-4757.3,-19600.4,-4755.1],5.76,4.87,2.74,'wdww','www',slab,'lr')
  house([-19605.1,-4743.8,-19607.2,-4754.65],6.31,4.46,2.68,'wdw','ww',thatch,'l')
  barn([-19614,-4735.4,-19603,-4737.2],4.92,2.53,1.83,slab)
  barn([-19590,-4731,-19586.6,-4732],4.23)
  house([-19465,-4700.6,-19458.6,-4697.4],4.6,3.96,2.45,'wd','ww',slab,'l')
  house([-19458.6,-4697.4,-19452.2,-4694.2],4.6,3.81,2.45,'dw','ww',slab,'r')
  barn([-19458.5,-4689.8,-19451.3,-4686.3],4.31)
  barn([-19444.7,-4649.9,-19448.9,-4638],4.68,2.78,2.25,slab)
  path([[-19599,-4773],[-19608,-4764],[-19626,-4746]],2.98)
  path([[-19579,-4743],[-19594,-4741],[-19605,-4744]],2.39)
  hedge([[-19642,-4803],[-19657,-4777],[-19651,-4753],[-19623,-4738]])
  hedge([[-19635,-4735],[-19609,-4720],[-19569,-4726]])
  hedge([[-19592,-4800],[-19593,-4773],[-19586,-4762],[-19564,-4742],[-19555,-4717]])
  hedge([[-19563,-4716],[-19548,-4679],[-19506,-4561],[-19497,-4525]])
  hedge([[-19526,-4661],[-19482,-4669],[-19452,-4665]])
  for(const [x,z,h] of [[-19653,-4800,9],[-19674,-5014,8.4],[-19681,-4953,13.2],
    [-19722,-4976,8.9],[-19723,-4939,14.2],[-19631,-4920,11.9],[-19628,-4832,12.1],
    [-19601,-4769,8.67],[-19587,-4739,6.8],[-19529,-4711,8.11],[-19492,-4694,9.2],
    [-19474,-4662,9.63],[-19590,-4805,11.7],[-19579,-4890,7.31],[-19544,-4645,11.1],
    [-19563,-4698,12],[-19499,-4533,9.37]])broadleaf(g,x,z,h)
}

// OS parcels 93, 96, 97. Windrush Farmhouse, WODC 18/76 and
// barn 18/77. Four bays in the older range. The two-bay wing has
// early C19 sashes. Infer the older doorway and windows beneath
// later work, the farmyard sheds and the keeper's hut on the corner.
function windrushFarm(g){
  const farm=house([-18996,-4487.16,-18974.6,-4490.5],7.53,5.41,3.7,'ww-ww','wwww',slab,'')
  for(const x of [-10.12,2.36,9.91])stack(farm,x,9.2,-4.19,2,ash)
  for(let j=-4;j<=4;j++)farm.box(j*.16,.92,.072,.15,2.78,.139,oak)
  for(const k of sides)farm.box(k*.841,1.094,.118,.183,2.61,.277,trim)
  arch(farm,0,2.31,.864,.323,.149,.205)
  const houseEnd=house([-19002.4,-4479.5,-18994.6,-4480.8],6.29,5.71,2.91,'ds','ss',slab,'lr')
  opening(face(houseEnd,-houseEnd.w/2,-3.1,-pi/2),0,4.52,1.14,1.47,2,3)
  barn([-19006.3,-4519.4,-19011.2,-4519.1],9.18,3.11,2.31,slab)
  barn([-19007,-4501.1,-19007.5,-4509.55],6.64,3.24,2.42,slab)
  barn([-18999,-4524.5,-18969,-4529.6],4.41,3.82,2.72,slab)
  barn([-18964.9,-4518.2,-18963.9,-4509.3],5.13,3.11,2.19,slab)
  barn([-18965.2,-4495.1,-18959.9,-4474.6],6.38,4.65,3.19,slab)
  barn([-18963.9,-4472.7,-18960.3,-4452.8],5.89,3.84,2.77,slab)
  barn([-18980,-4457.9,-18973,-4459],3.29)
  house([-19032.3,-4525.8,-19019.6,-4521.7],5.82,4.13,2.64,'wdw','ww',slab,'l')
  barn([-19013.2,-4405.4,-19008.4,-4404.1],5.24,2.77,1.99,slab)
  path([[-19026,-4499],[-19004,-4503],[-18976,-4505],[-18967,-4513]],3.16)
  path([[-19017,-4472],[-19001,-4476],[-18987,-4485]],1.91)
  parcel([[-19005,-4518],[-18970,-4527],[-18965,-4501],[-19002,-4491]],gravel)
  fieldWall([[-19009,-4497],[-19007,-4481],[-18996,-4483]])
  fieldWall([[-18991,-4482],[-18981,-4433],[-18999,-4428]])
  hedge([[-19037,-4418],[-19022,-4473],[-19009,-4429],[-19005,-4413]])
  orchard(g,[[-18965,-4472],[-18905,-4484],[-18869,-4389],[-18958,-4401]],[
    [-18951,-4464],[-18933,-4468],[-18922,-4471],[-18944,-4446],[-18925,-4453],
    [-18909,-4454],[-18947,-4429],[-18928,-4430],[-18909,-4434],[-18897,-4436],
    [-18949,-4410],[-18931,-4413],[-18911,-4414],[-18892,-4419],
    [-18914,-4397],[-18892,-4399],[-18879,-4404]])
  for(const [x,z,h] of [[-19024,-4424,11.1],[-19014,-4435,11.71],[-19020,-4454,8.83],
    [-19020,-4438,11.3],[-19008,-4419,10.2],[-19036,-4430,12.41],
    [-19069,-4530,10.72],[-19134,-4554,11.1],[-19176,-4568,8.3],
    [-19243,-4574,13.11],[-19251,-4581,8.86]])tree(g,x,z,h)
  for(const [x,z,h] of [[-19158,-4590,10.41],[-19170,-4611,12.19],[-19160,-4628,8.08],
    [-19228,-4622,9.61],[-19221,-4606,8.91],[-19252,-4611,12.21]])willow(g,x,z,h)
  for(const [x,z] of [[-19216,-4581],[-19211,-4574],[-19202,-4573]])
    barn([x-2.87,z,x+2.87,z+.41],4.16,2.53,1.73,slab)
}

// Mile stones beside parcels 67 and 90. The distances are printed
// on the OS. Low rounded stones and the arrangement of the lettering
// are inferred, as are the period trade boards and the chapel windows.
function milestone(x,z,angle,witney){
  const f=site(0,0,x,z,angle)
  f.box(0,.391,0,.813,1.37,.34,ash)
  f.cyl(0,1.064,0,.407,.407,.34,ash,16,0,pi/2)
  f.sign('BURFORD '+(7-witney),0,.947,.175,.721,.154,ash,dark)
  f.sign('WITNEY '+witney,0,.696,.175,.72,.151,ash,dark)
  f.obstacle(0,0,.81,.34)
}

// The Old Turnpike. The National Land Company's school was south
// of it but the 1851 holdings continued north into parcels 66–78.
// Adams (1991), fig.2, compared with the OS 25-inch yard outlines.
// The smithy and B.H. occupy separate plots to the west.
function turnpike(g){
  milestone(-19882,-4496,-.32,3)
  milestone(-18310,-4252,.24,2)
  const hart=house([-19498.6,-4504.3,-19513.7,-4507.2],6.74,5.55,3.1,'ssdss','sssss',slate,'lcr')
  hart.sign('WHITE HART INN',0,3.74,.197,4.37,.525,'#3f4238','#eddcb3')
  for(const k of sides)hart.box(k*.864,1.14,.47,.294,2.69,.981,ash)
  pitch(face(hart,0,.563,pi/2),0,2.41,0,1.33,2,1.16,slate,ash)
  house([-19505.4,-4484.5,-19500.15,-4495.5],5.73,4.52,2.36,'dww','ww',slab,'l')
  barn([-19534,-4507.7,-19514.9,-4503.4],4.17,2.91,1.75,slate)
  parcel([[-19534,-4516],[-19497,-4509],[-19498,-4502],[-19533,-4508]],gravel)
  const end=face(hart,-hart.w/2,-3.37,-pi/2)
  for(const y of [1.54,4.46])opening(end,-.12,y,1.36,1.42,2,3)
  end.sign('WHITE HART',-.12,6.48,.127,2.47,.49,'#374337','#f1dbad')
  barn([-19467,-4509.3,-19460,-4508.11],4.87,2.54,1.61,slate)
  guidePost(-19488,-4517,.144)
  // Wesleyan Methodist chapel, enclosure 84. Its ridge runs back
  // from a gable on the far side of the lane to Upper Crescent.
  const chapel=site(0,0,-19581,-4497.3,-1.114)
  masonry(chapel,0,2.09,0,11.88,6.58,8.38,ash)
  chapel.block(0,0,11.88,8.38)
  pitch(chapel,0,5.38,0,11.88,8.38,3.71,slate,ash)
  for(const k of sides){
    const flank=face(chapel,0,k*4.19,k<0?pi:0)
    for(const x of [-3.78,0,3.78]){
      opening(flank,x,2.61,1.29,2.87,2,4)
      arch(flank,x,4.12,.72,.331,.112,.141)
    }
  }
  const front=face(chapel,5.94,0,pi/2)
  for(const k of sides)opening(front,k*2.34,2.72,1.28,2.59,2,3)
  front.box(0,1.21,.12,1.59,2.96,.214,oak)
  front.box(0,1.32,.24,.07,2.69,.088,trim)
  front.sign('WESLEYAN CHAPEL',0,4.714,.131,2.79,.373,trim,dark)
  front.cyl(0,6.21,.131,.565,.565,.169,trim,24,0,pi/2)
  front.cyl(0,6.21,.238,.461,.461,.121,'#354453',24,0,pi/2)
  for(const theta of [0,pi/2])front.box(0,6.21,.32,.921,.063,.091,trim,0,theta)
  path([chapel.point(5.94,0),[-19577,-4513],[-19574,-4524]],1.66)
  fieldWall([[-19598,-4489],[-19574,-4484],[-19576,-4514]],.72)
  // Cottages fronting the turnpike and backing onto the side track.
  const plots=[
    [-19973,-4474.4,-.427,1],[-19951,-4484.8,-.403,2],
    [-19911,-4519,-.382,-1],[-19886,-4515.8,-.359,2],[-19864,-4519.4,-.349,-2],
    [-19818.6,-4536.9,-.336,1],[-19768,-4550.2,-.315,1],[-19699,-4559.3,-.102,2],
    [-19898,-4630,-.288,-2],[-19822,-4651,-.331,1],
    [-19907.2,-4689.3,.573,3],[-19839,-4709.3,-.677,2],
  ]
  for(const [index,[x,z,angle,type]] of plots.entries()){
    const f=chartist(g,x,z,angle,type,index+65)
    if(index<8){
      const d=[17,19,29,26,22,18,19,17][index]
      path([f.point(0,.89),f.point(0,d)],1.41)
      for(const k of sides)hedge([f.point(k*2,6),f.point(k*6.26,6)],.73)
    }
  }
  house([-20018,-4459,-20007,-4464.6],7.27,4.39,2.72,'wdw','ww',slab,'lr')
  barn([-20027,-4467,-20012,-4473],4.17,2.61,1.78,slate)
  barn([-19936,-4476,-19930,-4478.1],5.31)
  path([[-19872,-4618],[-19881,-4632],[-19900,-4625]],2.27)
  path([[-19882,-4650],[-19861,-4651],[-19823,-4641]],2.12)
  path([[-19891,-4686],[-19879,-4689],[-19840,-4703]],2.46)
  for(const line of [
    [[-20026,-4439],[-20034,-4522],[-20038,-4680]],
    [[-19934,-4485],[-19946,-4516],[-19964,-4553]],
    [[-19922,-4540],[-19922,-4579],[-19928,-4631]],
    [[-19857,-4508],[-19859,-4574],[-19863,-4627]],
    [[-19799,-4532],[-19813,-4572],[-19819,-4590]],
    [[-19637,-4551],[-19670,-4597],[-19718,-4650]],
    [[-19501,-4524],[-19544,-4532],[-19587,-4541]],
    [[-19324,-4486],[-19302,-4492],[-19282,-4508],[-19266,-4554]]
  ])hedge(line,1.392)
  orchard(g,[[-19900,-4612],[-19867,-4621],[-19872,-4553],[-19899,-4545]],[
    [-19894,-4606],[-19883,-4611],[-19873,-4616],[-19889,-4595],[-19876,-4601],
    [-19896,-4584],[-19884,-4583],[-19893,-4571],[-19875,-4574],[-19889,-4558],[-19876,-4563]])
}

// The Grove, OS 25-inch 164, 165 and 191. Deciduous planting
// follows the long bend, with conifers concentrated by the road.
// Poplars and the small pumping house by the spring are labelled.
// Trees represent the mapped stands, not individually identified stems.
function grove(g){
  const floor={colour:'#657640',height:.194}
  parcel([[-19371,-5196],[-19359,-5218],[-19316,-5172],[-19291,-5136],
    [-19289,-5066],[-19285,-4971],[-19310,-4964],[-19322,-5094]],floor)
  for(const [x,z,n,dx,dz] of [
    [-19353,-5206,8,6.73,8.79],[-19336,-5205,7,5.18,8.73],
    [-19348,-5186,7,4.52,9.88],[-19319,-5157,6,4.71,8.22],
    [-19312,-5112,12,.43,12.06],[-19300,-5044,7,1.18,11.12]
  ]){
    for(let i=0;i<n;i++){
      const a=x+i*dx+3.41*Math.sin(i+x),b=z+i*dz+2.73*Math.cos(z-i)
      broadleaf(g,a,b,12.19+3.74*Math.sin(1.82*i+z))
    }
  }
  for(let i=0;i<14;i++)tree(g,-19291+2.75*Math.sin(i),-5089+i*8.21,
    12.53+3.1*Math.cos(i*2.19),0,true)
  for(let i=0;i<10;i++)broadleaf(g,-19769+7.61*i,-5009-8.51*i+2.25*Math.sin(i),11.2+3.33*Math.cos(i))
  const pump=run(-19466.4,-5371.8,-19472.9,-5375.56)
  masonry(pump,0,.877,-2.61,pump.w,4.48,5.22,ash)
  pump.block(0,-2.61,pump.w,5.22)
  pitch(pump,0,3.12,-2.61,pump.w,5.22,2.37,slate,ash)
  opening(pump,-1.74,1.86,1.06,1.37,2)
  pump.box(1.36,.95,.045,1.51,2.42,.074,oak)
  for(const h of [.49,1.91])pump.box(1.36,h,.112,1.43,.074,.071,dark)
  path([[-19470,-5396],[-19474,-5386],[-19471,-5373]],1.91)
  // Winding hedges mark the edges of the water meadows. Leave the
  // dotted footway and the approach to each reach clear of planting.
  const field={colour:'#a2a064',height:.226,priority:-2}
  parcel([[-19257,-4869],[-19267,-4925],[-19084,-4955],[-19049,-4886],
    [-19093,-4826],[-19193,-4795]],field)
  parcel([[-19574,-4895],[-19517,-4875],[-19451,-4752],[-19515,-4728],[-19571,-4755]],pasture)
  parcel([[-19312,-4662],[-19291,-4702],[-19243,-4733],[-19209,-4700],
    [-19220,-4652],[-19251,-4628]],pasture)
  for(const p of [
    [[-19267,-4925],[-19170,-4941],[-19077,-4954],[-18985,-4974]],
    [[-19075,-4951],[-19054,-4893],[-19048,-4881]],
    [[-19274,-4982],[-19265,-4921],[-19253,-4885]],
    [[-19231,-4823],[-19220,-4809],[-19216,-4804]],
    [[-19566,-4770],[-19514,-4742],[-19483,-4724]],
    [[-19473,-4720],[-19440,-4707],[-19414,-4694],[-19376,-4715],[-19353,-4741]],
    [[-19265,-4627],[-19294,-4637],[-19324,-4657]],
    [[-19149,-4733],[-19128,-4721],[-19030,-4738],[-18962,-4754]],
    [[-19026,-4790],[-19017,-4774],[-19003,-4745]]
  ])hedge(p,1.07)
  for(const [a,b,h] of [[-19060,-4524,10.36],[-19291,-4733,13.74],[-19261,-4699,11.82],
    [-19249,-4691,9.94],[-19237,-4680,8.52],[-19206,-4639,9.13],
    [-19165,-4672,8.43],[-19192,-4706,13.32],[-19143,-4724,9.58],
    [-19183,-4750,7.48],[-19132,-4803,12.87],[-19162,-4791,12.91],
    [-19177,-4818,14.57],[-19221,-4813,11.7],[-19247,-4874,10.46],
    [-19277,-4886,11.95],[-19261,-4901,13.58],[-19145,-4804,10.83],
    [-19138,-4785,9.28],[-19195,-4745,8.6],[-19079,-4743,7.94],
    [-19523,-4519,11.8],[-19563,-4511,10.95],[-19576,-4483,8.76],
    [-19467,-4524,10.68],[-19435,-4512,12.64],[-19408,-4508,10.28]])
    broadleaf(g,a,b,h)
}
