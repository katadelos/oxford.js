import {Color} from 'three'
import {face,sides,stack} from '../../architecture/range.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {retain} from '../../core/placement.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {material} from '../../architecture/materials.js'
import {range,elbow,dress,pale,iron,lead,grille,sash,entry,threshold} from './castleStone.js'

const plate='POX0582104, OS XXXIII.15.21 surveyed 1876, enlarged in AHC/10019 fig.7. POX0640615 (1916–18).'
const estimate='Court-facing openings, storeys, roof profiles and internal use within this group estimated.'
const brick=material('brick','#926450'),workstone=material('rubble','#ac987c')

function vent(s,w,y,z){
  // A continuous cowl with a central board, louvres on either side
  // and lead folded over the top edges of both sets of blades.
  s.box(0,y+.199,z,w,.652,.46,'#373331')
  for(const k of sides){
    s.box(k*w/2,y+.199,z,.117,.656,.84,lead)
    for(let i=0;i<3;i++)s.box(0,y+.057+.147*i,z+k*.321,w,.056,.245,lead,0,0,k*.397)
    s.box(0,y+.566,z+k*.237,w+.21,.102,.526,lead,0,0,k*.254)
  }
}

// AHC/10019 A2.3, pl.8. The squared transom is a separate stone
// between the leaf and the semicircle. Both bars of the fan terminate
// on the inner arc. Glazing of the middle pair in 1907 is inferred.
function officeDoor(f,x){
  const width=1.312,r=width/2,sill=threshold(f,x,width,.115),h=2.733,spring=sill+h+.266
  const top=spring+r,draw=mouldings(f),trace=stoneTrace(draw)
  const paint=new Color(dress.tint),timber='#b7ae98',ironwork='#847f73',grillePaint=new Color(ironwork)
  const pane=material('glass','#293238')
  const depth=f.aperture({x,width,base:sill,top,part:'office'})
  f.part('office',{kind:'entrance',x,y:(sill+top)/2,z:-.236,width,height:top-sill,depth,
    sill,leaf:'panelled',leafHeight:h,fanlight:'round',fanHeight:r})
  f.box(x,spring-.133,-.116,2.093,.266,.382,dress)
  const head=archPath(x,spring,r,r,false)
  section(head,[[0,-.275],[0,.036],[.285,.036],[.285,-.028]],(...p)=>draw(paint,...p))
  const crown=(head.length-1)/2
  trace.plane(paint,-.008,[...head.slice(0,crown+1),[x-r,top]])
  trace.plane(paint,-.008,[...head.slice(crown),[x+r,top]])
  trace.plane(new Color('#292c2a'),-.278,head)
  for(const radius of [.196,.571]){
    section(archPath(x,spring,radius,radius,false),[[0,-.276],[0,-.188],[.037,-.188],[.037,-.274]],
      (...p)=>draw(grillePaint,...p))
  }
  const guard=retain(f,'office-fanlight')
  for(const k of sides){
    const pt=(l,a=0)=>[x+k*(l*.5+a*.866),spring+l*.866-a*.5,-.214]
    guard.beam(...pt(.226),...pt(.59),.042,ironwork)
    for(const y of [.278,.407])for(const j of sides)
      guard.beam(...pt(y),...pt(y+.052,j*.071),.024,ironwork)
    for(let i=0;i<6;i++)f.box(x+k*(r+.203),sill+(i+.5)*h/6,-.109,i%2?.399:.49,h/6-.014,.289,dress)
  }
  const leaf=retain(face(f,x,-.241),'office-leaf')
  leaf.box(0,sill+h/2,-.047,width,h,.077,timber)
  for(const k of sides){
    const u=.267*k
    for(const [v,height] of [[.478,.592],[1.588,1.12],[2.399,.27]]){
      const y=sill+v
      leaf.box(u,y,.001,.397,height,.028,v===1.588?pane:'#948e7c')
      for(const j of sides){
        leaf.box(u+j*.203,y,.022,.026,height+.023,.036,'#ccc4ae')
        leaf.box(u,y+j*height/2,.022,.425,.027,.036,'#ccc4ae')
      }
      if(v===1.588){
        leaf.box(u,y,.03,.019,height,.026,timber)
        for(let i=-3;i<=3;i++)leaf.box(u,y+i*.143,.043,.398,.018,.026,timber)
      }
    }
  }
  leaf.box(.567,sill+1.065,.021,.078,.17,.039,iron)
  leaf.ball(.567,sill+1.105,.082,.077,.078,.082,'#876d47')
}

function office(){
  // Four first-floor sashes, the door in the third bay from the north.
  // AHC/10019 plates 1–8 and A2.1–5: the 1876 wash house was replaced,
  // but the low louvred laundry survived behind it into the 1990s.
  const source='AHC/10019 A2.1–5, pls 1–8. POX0640615. NHLE 1047048.'
  const inferred='Laundry extent from wash-house plot. Handed entrance, bars from sockets. Roof pitch and rear lights estimated.'
  const g=range('laundry/office',[30.48,385.21],[42.18,392.76],5.32,7.28,1.87,source,inferred)
  const f=g.front
  for(const [i,x] of [-5.26,-1.71,1.46,4.94].entries()){
    sash(f,'upper-'+i,x,5.42,1.242,1.87,i===0)
    if(i!==2)sash(f,'lower-'+i,x,2.12,1.27,1.923,true)
    sash(g.rear,'rear-'+i,-x,5.79,1.038,1.454)
    if(i===0)grille(g.rear,'ground-'+i,-x,2.23,.983,1.407,5,2)
  }
  officeDoor(f,1.46)
  for(const side of [f,g.rear,g.left,g.right]){
    side.course({y:.57,height:.279,depth:.283,material:dress})
    side.course({y:4.391,height:.158,depth:.264,material:pale})
  }
  gutter(f,{path:[[-g.w/2,7.237,.123],[g.w/2,7.237,.123]]})
  const clips=retain(f,'office-downpipes')
  for(const k of sides){
    const u=k*(g.w/2-.259)
    for(let i=0;i<15;i++)f.box(u,1.064+.406*i,.013,i%2?.525:.347,.392,.084,dress)
    downpipe(clips,{path:[[u-k*.395,7.159,.124],[u-k*.395,.213,.124],[u-k*.395,.084,.26]],head:false})
  }
  sash(g.right,'south',0,2.115,1.231,1.897,true)
  stack(g.s,-3.52,7.681,-4.781,4)
  stack(g.s,5.46,8.572,-2.66,3)
  const l=range('laundry/wash-house',[43.61,387.36],[46.82,382.38],6.81,3.72,1.264,source,inferred)
  for(const [i,u] of [-1.96,-.029,1.991].entries()){
    grille(l.front,'light-'+i,u,2.29,1.224,.834,4)
    if(i)grille(l.rear,'vent-'+i,u,2.69,1.16,.564,4,0)
    else entry(l.rear,'wash',u,1.426,2.412)
  }
  vent(l.s,4.76,4.951,-3.405)
}

// B stood on the inside of the angled enclosure. The cross walls on
// the 1:500 divide the longer run into six cells, the return into four.
// Low-height yard lights, fan yard observation windows and roof vents
// are reconstructed by analogy with the separate-system wing.
function women(){
  const bend=[47.82,405.74]
  const source=plate+' AHC/10019 2.27, fig.6.'
  for(const [id,from,to,n] of [['east',[55.42,393.96],bend,6],['south',bend,[38.46,412.33],4]]){
    const {w,front,rear,s,right,left}=range('b-wing/'+id,from,to,5.62,7.27,1.478,source,estimate)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      if((id==='east'&&i===0)||(id==='south'&&i===2))entry(front,'ward',x,1.134)
      else grille(front,'cell-'+i,x,2.495,.923,.629,5)
      grille(front,'upper-'+i,x,5.931,.991,.733,5)
      grille(rear,'air-'+i,-x,5.571,.746,.432,4,0)
      if(i%2===1)grille(rear,'corridor-'+i,-x,2.335,.935,.656,5)
    }
    const end=id==='south'?right:left
    for(const y of [2.358,5.412])grille(end,'stair-'+y,0,y,1.478,1.795,7,2)
    for(const f of [front,rear]){
      for(const y of [.64,3.656,5.349])f.course({y,height:.14,depth:.268,material:dress})
      for(const k of sides)f.cyl(k*(w/2-.37),3.34,.109,.06,.058,7.42,iron,7)
    }
    vent(s,w*.521,8.712,-2.81)
  }
  // Small stair at the elbow. Close the wedge between the two hips.
  const turn=elbow('b-wing/turn',[51.06,410.34],[52.54,408.79],bend,7.27,source,estimate)
  grille(turn,'landing',0,4.366,.702,1.432,3,2)
  const ward=range('b-wing/matron',[45.92,392.05],[53.54,396.97],4.98,6.831,1.679,source,estimate)
  for(const [i,x] of [-2.94,-.2,2.83].entries()){
    if(i===1)entry(ward.front,'ward',x,1.245,2.368,'panelled')
    else grille(ward.front,'yard-'+i,x,1.988,1.234,1.387,5,2)
    sash(ward.front,'room-'+i,x,5.023,1.07,1.591,true)
    grille(ward.rear,'stair-'+i,x,4.598,.843,1.623,4,2)
  }
  stack(ward.s,2.48,7.98,-2.49,3)
  // A small service range against the return below the walks and a
  // detached shed in the garden. Widths and uses less certain than B.
  const linen=range('b-wing/linen',[31.38,408.51],[24.12,405.23],2.039,3.16,.79,source,estimate)
  entry(linen.front,'store',1.823,1.117)
  for(const x of [-2.434,-.306])grille(linen.front,'drying-'+x,x,2.09,1.326,.801,6)
  stack(linen.s,2.802,3.913,-1.053,1)
  const shed=range('b-wing/garden',[3.98,417.98],[10.21,421.54],2.052,2.586,.787,source,estimate,{wall:brick})
  entry(shed.front,'tools',-1.578,1.447,2.014)
  grille(shed.front,'light',1.018,1.581,1.506,.792,5)
}

function western(){
  // West of the shoe-drill yard the short return and the wheel-house
  // have different axes. The wheel's enclosure survives on the plan.
  // Do not represent an operating treadwheel in the 1907 yard.
  const room=(name,a,b,d,h,r,wall)=>range('works/'+name,a,b,d,h,r,plate,estimate,{wall})
  const smith=room('mill-side',[-57.31,371.77],[-51.71,377.24],4.66,4.243,1.782,workstone)
  entry(smith.rear,'cart',.72,2.477,2.597)
  grille(smith.rear,'bench',-2.12,2.13,1.267,1.635,5,2)
  grille(smith.left,'end',0,2.114,1.561,1.328,5,2)
  stack(smith.s,-2.33,5.854,-2.26,2,'#945b45')
  const wheel=room('wheel-house',[-47.23,376.61],[-39.61,384.11],6.43,5.154,1.916,brick)
  for(let i=-1;i<=1;i++){
    if(i===0)entry(wheel.front,'doors',0,2.27,2.787)
    else grille(wheel.front,'wheel-'+i,3.472*i,3.03,1.434,2.188,5,3)
    grille(wheel.rear,'rear-'+i,3.472*i,3.26,1.839,1.732,6,2)
  }
  grille(wheel.right,'shaft',0,3.79,1.481,1.243,5,1)
  vent(wheel.s,5.779,7.039,-3.215)
  const chimney=face(wheel.s,-4.589,-5.5)
  chimney.box(0,3.751,0,.953,9.947,.954,brick)
  for(const y of [7.27,8.332,8.715])chimney.box(0,y,0,1.13,.159,1.13,workstone)
  chimney.cyl(0,8.833,0,.308,.309,.119,iron,10)
  // Small court on the edge of the exercising yard. The ward use of
  // the two-storey range is provisional. The plan resolves a passage
  // with paired rooms and a narrow west return, not its 1907 tenancy.
  const ward=range('hospital',[-30.45,384.42],[-21.92,392.04],7.03,7.182,2.032,
    plate+' POX0123301, oblique over works court c.1955.',
    'Infirmary location and date uncertain. Ward fittings, glazing and rear elevation inferred.')
  for(const [i,x] of [-4.07,-1.411,1.428,4.082].entries()){
    sash(ward.front,'ward-'+i,x,5.466,1.314,1.963,true)
    if(i===1)entry(ward.front,'ward-stair',x,1.367,2.542,'panelled',.235)
    else sash(ward.front,'lower-'+i,x,1.935,1.23,1.718,true)
    for(const y of [2.436,5.476])grille(ward.rear,'room-'+i+'-'+y,-x,y,.95,1.294,4,2)
  }
  for(const k of sides){
    stack(ward.s,k*3.813,8.91,-3.515,3)
    sash(ward.right,'end-'+k,k*1.524,5.322,1.132,1.73,true)
  }
  const dispensary=room('ward-annexe',[-33.44,387.88],[-30.45,384.42],3.735,3.53,1.16)
  entry(dispensary.front,'yard',.715,1.118)
  grille(dispensary.front,'small',-1.087,1.761,.938,1.304,4)
  const store=room('stores',[-27.93,399.57],[-21.18,394.14],4.24,4.213,1.643,workstone)
  for(const k of sides){
    entry(store.front,'cart-'+k,k*1.839,2.146,2.697)
    grille(store.rear,'vent-'+k,k*2.184,2.425,1.08,.623,4)
  }
  const crank=room('lower-crank',[-17.56,399.36],[-9.68,414.83],2.514,3.212,.832,brick)
  for(let i=0;i<9;i++){
    const u=(i-4)*1.865
    if(!i||i===8)entry(crank.front,'entrance-'+i,u,1.129,2.348)
    else grille(crank.front,'crank-'+i,u,2.157,.907,.717,4)
    crank.front.box(u-.927,1.146,.072,.157,4.094,.249,workstone)
  }
  // Staff cottage and service closet inside the little enclosure between
  // the mound and the gaol wall. Keep a yard in front of both doorways.
  const north=room('staff',[-36.83,337.92],[-43.39,338.85],3.227,5.337,1.12)
  for(let i=-1;i<=1;i++){
    if(i===1)entry(north.front,'yard',2.086)
    else sash(north.front,'kitchen-'+i,i*2.12,1.428,1.075,1.473)
    sash(north.front,'loft-'+i,i*2.12,4.103,1.063,1.43)
  }
  stack(north.s,-2.14,6.234,-1.56)
  const privy=room('closet',[-45.46,341.94],[-45.52,338.38],1.761,2.439,.455,brick)
  entry(privy.front,'yard',-.694,.847,1.878)
  grille(privy.front,'air',.843,1.815,.48,.322,2,0)
  const sheds=room('forge',[-42.64,370.73],[-35.19,377.56],2.591,3.267,1.128,brick)
  entry(sheds.front,'forge',-2.71,2.34,2.476)
  for(const u of [.3,3.114])grille(sheds.front,'bench-'+u,u,1.72,1.823,1.525,5,2)
  stack(sheds.s,3.87,4.561,-1.346,1,'#844934')
}

export function castleWorks(){
  western()
  women()
  office()
}
