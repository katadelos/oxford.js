import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,pitch,stack,wall,slate,brick,iron,cream,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {industrialRange} from '../../architecture/industrial.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {cartTrack} from './parkEndEagle.js'
import {portals} from '../../architecture/portal.js'

const red=material('brick','#9d543d'),pale=material('render','#d0bea1'),grey=material('slate',slate)
const source='POX0081074, Taunt HT10577 (POX0105981, September 1907), POX0161191, Heritage Walks IV pp.23–24.'
const spec={period:1907,source,inferred:'Depth, plot joins and rear windows estimated. Colours and contents conjectural.'}
const timber='#5a4031',dress='#d4c3a4'
function sash(f,id,x,y,width=1.24,height=1.64,lights=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:4})
}

function northBend(){
  // Sturdy, Oxoniensia XXVI–VII pp.330–331 figs 7–8: 10 ft scale
  // gives c.6.75 m for 64, 3.94 and 4.06 m for 65–66. The second plan
  // explains the step at the party line. Read back the framing and both
  // jetties from POX0161191; do not copy the later shop fittings.
  const survey=source+' Sturdy figs.7–8. Corrections in Oxoniensia XXIX–XXX pp.196–197 (Wareham Court mostly cleared in 1906).'
  const start=[-228.85,343.75],turn=[-222.31,345.34],end=[-214.77,348.4]
  const house=streetRange({...spec,id:'st-thomas/64',source:survey,from:start,to:turn,depth:6.44,
    eaves:4.93,wall:material('brick','#995b43'),roof:{rise:3.94,cover:grey}})
  const {front,rear}=house
  for(const k of sides){
    front.door({id:'entry-'+k,x:k*2.71,width:.89,height:2.12,paint:timber,kind:'glazed'})
    front.opening({id:'shop-'+k,x:k*.98,y:1.45,kind:'fixed',width:1.77,height:1.44,lights:3,rows:2})
    const x=k*1.61
    front.opening({id:'chamber-'+k,x,y:3.96,width:2.42,height:1.45,kind:'casement',lights:3,rows:3})
    const light=crossGable(front,'attic-'+k,{x,width:2.38,eaves:6.41,rise:1.39,depth:2.52,
      base:4.93,wall:pale,cover:grey,coping:timber})
    light.opening({id:'pair',x:0,y:5.66,width:1.8,height:1.31,kind:'casement',lights:2,rows:2})
    // Cheeks meet the parent slope 1.21 m back from the wall.
    const render=new Color(pale.tint),draw=mouldings(front,380)
    for(const i of sides){
      front.box(x+i*1.25,4.8,.039,.128,3.25,.154,timber)
      const a=x+i*1.19
      draw(render,[a,4.93,0],[a,6.41,0],[a,6.41,-1.21])
    }
    sash(rear,'upper-'+k,x,3.79,1.26,1.57)
  }
  front.box(0,2.79,.095,front.w,.76,.256,timber)
  stack(front,.21,8.67,-4.62,2,brick)
  const westEnd=rear.survey(front.w/2,0),eastEnd=rear.survey(-front.w/2,0)
  const wing=streetRange({...spec,id:'st-thomas/64-back',from:westEnd,to:eastEnd,depth:5.12,
    wall:red,eaves:4.62,roof:{rise:1.63,cover:grey}})
  wing.rear.door({id:'yard',x:1.86,width:.97,height:2.05})
  sash(wing.rear,'scullery',-1.69,1.33,1.06,1.26)

  const g=run(...turn,...end),width=g.w,depth=8.96,base=-1.16,h=6.95,rise=2.38,first=2.41
  const b=building(g,{...spec,id:'st-thomas/65-66',source:survey,
    inferred:'Exposed framing follows the 1920s oblique. Colour, handed casements and reconstructed back of 66 provisional.',
    width,depth,eaves:h,base,storeys:3,wall:pale,roof:{type:'cross-gabled',rise,cover:grey}})
  g.block(0,-depth/2,width,depth)
  g.box(0,(h+base)/2,-depth/2,width,h-base,depth-.32,pale)
  const lower=b.elevation('street',g,{skin:true,top:first})
  const upper=b.elevation('jetty',face(g,0,.38),{skin:true,base:first,top:4.96})
  const attic=b.elevation('second',face(g,0,.66),{skin:true,base:4.96})
  const back=b.elevation('court',face(g,0,-depth,pi),{skin:true})
  for(const [y,Y,z] of [[first,4.96,.38],[4.96,h,.66]]){
    g.box(0,(y+Y)/2,z/2-.16,width,Y-y,z,pale)
    g.box(0,y,z/2,width,.13,z+.05,timber)
    for(let i=-7;i<=7;i++)g.box(i*.532,y-.102,z-.234,.153,.19,.63,timber)
  }
  for(const k of sides){
    const x=k*width/4
    lower.door({id:'door-'+k,x:x-k*1.38,width:.87,height:2.1,kind:'boarded',paint:timber})
    lower.opening({id:'casement-'+k,x:x+k*.39,y:1.41,width:2.16,height:1.39,kind:'casement',lights:3,rows:3,trim:timber})
    upper.opening({id:'room-'+k,x,y:3.82,width:2.01,height:1.49,kind:'casement',lights:4,rows:3,trim:timber})
    attic.opening({id:'chamber-'+k,x,y:5.97,width:1.79,height:1.18,kind:'casement',lights:3,rows:2,trim:timber})
    const top=crossGable(attic,'gable-'+k,{x,width:width/2,eaves:h,rise,depth:depth+.66,wall:pale,cover:grey,coping:timber})
    top.opening({id:'garret',x:0,y:8.02,width:.57,height:.87,kind:'casement',lights:1,rows:2,trim:timber})
    back.gable(-x,h,-.093,.192,rise,width/2,pale,pi/2)
    for(const y of [3.61,5.99])sash(back,'room-'+k+'-'+y,-x,y,1.36,1.31)
    for(const j of sides){
      upper.beam(x+j*.19,2.57,.06,x+j*.98,3.015,.06,.101,timber)
      attic.beam(x+j*1.83,5.09,.058,x+j*1.01,5.77,.058,.105,timber)
      attic.beam(x+j*1.62,6.94,.069,x+j*.39,8.69,.069,.123,timber)
      g.box(k*(width/2-.04),j<0?3.68:5.96,j<0?.18:.34,.091,j<0?2.56:1.99,j<0?.4:.67,timber)
    }
    for(const j of sides){
      const u=x+j*1.08
      upper.box(u,3.79,.041,.109,2.29,.121,timber)
      attic.box(u,6.53,.041,.109,2.88,.121,timber)
    }
    attic.box(x,8.88,.048,.104,.794,.129,timber)
    stack(g,x,9.16,-6.67,2,brick)
  }
  for(const f of [upper,attic]){
    const y=f===upper?3.68:5.96
    for(const x of [-width/2+.07,0,width/2-.07])f.box(x,y,.042,.149,f===upper?2.56:2.01,.167,timber)
    for(const v of [y-.68,y+.962])f.box(0,v,.032,width,.104,.134,timber)
  }
  const endHouse=mitredRange({...spec,id:'st-thomas/hamel-corner',from:end,to:[-207.97,351.74],
    previous:turn,rightBoundary:[-205.714,341.506],depth:9.2,eaves:7.21,roof:{rise:2.86,cover:grey},wall:red})
  // The 1920s view POX0161191 has a herringbone brick upper storey
  // over two groups of bar windows. The trade lettering is too late.
  const tap=endHouse.front
  tap.course({y:.24,height:.62,depth:.112,material:material('brick','#4b3936')})
  tap.door({id:'bar',x:-2.71,width:1.14,height:2.38,kind:'boarded',paint:timber})
  for(const x of [-.78,1.71])tap.opening({id:'bar-'+x,kind:'fixed',x,y:1.67,width:2.32,height:1.82,lights:3,rows:3,trim:dress})
  const over=face(tap,0,.32)
  tap.box(0,3.18,.16,tap.w,1.08,.39,timber)
  tap.box(0,3.27,.349,tap.w-.24,.63,.12,'#83634f')
  for(let i=-6;i<=6;i++)tap.box(i*.556,2.736,.197,.144,.206,.497,timber)
  tap.box(0,5.32,.081,tap.w,3.43,.162,red)
  const top=endHouse.model.elevation('jetty',over,{width:tap.w,base:3.63,top:7.21,skin:true})
  for(const k of sides){
    const x=k*1.74
    top.opening({id:'room-'+k,x,y:5.29,width:1.55,height:1.89,kind:'casement',lights:2,rows:3,trim:timber})
    for(const j of sides)top.box(x+j*.837,5.41,.035,.111,3.42,.124,timber)
    top.beam(x+k*.82,6.82,.062,x+k*1.93,5.61,.062,.127,timber)
    over.box(k*(tap.w/2-.058),5.39,-.16,.116,3.59,.383,timber)
  }
  // The diagonally laid slips reverse on each stud. Use the fine
  // mortar lines only on the narrow piers flanking the casements.
  const draw=mouldings(over,90),mortar=new Color('#c4a682')
  for(const side of sides)for(const [u,slope] of [[.28,1],[.59,-1],[2.865,1],[3.175,-1]]){
    const x=u*side,rake=slope*side
    for(let j=0;j<14;j++){
      const y=4.47+.123*j
      draw(mortar,[x-.154,y-.148*rake,.01],[x+.154,y+.148*rake,.01],
        [x+.154,y+.148*rake+.018,.01],[x-.154,y-.148*rake+.018,.01])
    }
  }
  for(const y of [3.69,4.26,6.32,7.09])over.box(0,y,.05,tap.w,.129,.146,timber)
  tap.box(0,7.22,.13,tap.w+.12,.136,.71,'#584f49')
  endHouse.rear.door({id:'back',width:1.06,height:2.14})
  stack(endHouse.front,2.4,9.93,-4.6,3,brick)
  // Single return left after the clearance behind the jettied pair.
  const end65=g.survey(-.08,-depth),start65=g.survey(-width/2,-depth)
  const old=streetRange({...spec,id:'st-thomas/wareham',source:survey,from:start65,to:end65,depth:3.36,eaves:4.48,
    wall:red,roof:{rise:1.46,cover:grey}})
  old.rear.door({id:'back',x:-.94,width:.95,height:2.14})
  sash(old.rear,'window',.86,1.37,1.04,1.26)
}

function bakery(){
  // HT10577: a brick range, low whitewashed cart throat with one
  // sash above, then a thin projecting gable before the tall shop.
  const left=[-268.97,338.62],mouth=[-264.08,338.77],jamb=[-260.29,338.88],right=[-255.96,339.01]
  const house=streetRange({...spec,id:'st-thomas/bakehouse',from:left,to:mouth,depth:10.27,
    wall:red,eaves:6.72,roof:{rise:3.08,cover:grey}})
  for(const y of [1.7,4.86])house.front.opening({id:'bake-'+y,x:-.62,y,width:2.56,height:1.84,kind:'fixed',lights:3,rows:2})
  house.front.door({id:'entry',x:1.51,width:.97,height:2.19,paint:'#363735'})
  for(const y of [2.93,5.93])house.front.box(0,y,.057,house.front.w,.195,.161,dress)
  const f=run(...mouth,...jamb),depth=10.27,eaves=5.72,base=3.25
  const b=building(f,{...spec,id:'st-thomas/bakery-gate',width:f.w,depth,eaves,base,wall:pale,roof:{rise:3.08,cover:grey}})
  f.box(0,(base+eaves)/2,-depth/2,f.w,eaves-base,depth-.32,pale)
  for(const k of sides){
    f.box(k*(f.w/2-.146),1.06,-depth/2,.292,4.41,depth,pale)
    f.block(k*(f.w/2-.146),-depth/2,.292,depth)
  }
  for(const [id,g] of [['front',f],['back',face(f,0,-depth,pi)]]){
    const top=b.elevation(id,g,{skin:true})
    sash(top,'loft',0,4.71,1.23,1.52,3)
    top.part('passage',{kind:'passage',x:0,y:base/2,width:f.w-.584,height:base,depth})
    top.box(0,3.41,.074,f.w,.547,.183,timber)
    for(let j=1;j<5;j++)g.box(0,3.184,-j*1.81,f.w,.176,.205,timber)
  }
  f.sign('G. H. COOPER',0,3.548,.184,3.49,.27,'#cbb89c','#534939')
  f.sign('MACHINE  BAKERY',0,3.294,.184,3.49,.239,'#cbb89c','#534939')
  cartTrack(f,0,-.12,22.42,3.19)
  pitch(f,0,eaves,-depth/2,f.w,depth,3.08,grey,pale)
  const gable=streetRange({...spec,id:'st-thomas/baker-house',from:jamb,to:right,depth:9.94,wall:pale,eaves:6.69,
    roof:{rise:2.86,cover:grey}})
  gable.front.door({id:'door',x:-1.26,width:.89,height:2.26,kind:'boarded'})
  gable.front.opening({id:'shop',x:.63,y:1.66,width:2.29,height:1.91,kind:'fixed',lights:3,rows:3})
  sash(gable.front,'chamber',.52,4.39,1.29,1.92)
  const top=crossGable(gable.front,'loft',{x:0,width:4.31,eaves:6.69,rise:2.51,depth:5.01,wall:pale,cover:grey,coping:timber})
  sash(top,'loft',0,7.41,.94,1.28)
  const shop=streetRange({...spec,id:'st-thomas/bakery-shop',from:right,to:[-247.39,339.28],depth:10.27,
    wall:pale,eaves:9.36,roof:{rise:2.49,cover:grey}})
  shop.front.shop({id:'case',tint:'#553529',trade:'baker',entry:-1,width:shop.front.w-.23,lights:4})
  for(let j=-1;j<=1;j++)for(const y of [5.11,7.91]){
    sash(shop.front,'room-'+j+'-'+y,j*2.57,y,1.31,1.9)
    sash(shop.rear,'back-'+j+'-'+y,j*2.57,y,1.07,1.57)
  }
  shop.front.box(0,9.19,.119,shop.front.w+.11,.181,.43,dress)
  stack(shop.front,2.67,11.89,-5.11,4,brick)
  const plots=[[-247.39,339.28],[-239.47,340.05],[-238.03,340.26],[-228.85,343.75]]
  for(const [i,n] of [[0,3],[2,2]]){
    const {front,rear}=mitredRange({...spec,id:'st-thomas/shops-'+i,from:plots[i],to:plots[i+1],
      depth:i?8.56:10.14,wall:i?red:pale,eaves:i?6.42:7.44,roof:{rise:2.71,cover:grey},next:i?[-222.31,345.34]:undefined})
    front.shop({id:'shop',width:front.w-.18,tint:i?'#3d3b34':'#5c4735',entry:i?1:0,lights:2})
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*front.w/n
      sash(front,'room-'+j,x,5.16,i?1.64:1.26,1.72)
      sash(rear,'rear-'+j,-x,4.81)
      if(i)crossGable(front,'dormer-'+j,{x,width:front.w/2,eaves:6.42,rise:2.41,depth:4.14,cover:grey,wall:pale,coping:timber})
        .opening({id:'room',kind:'casement',x:0,y:7.14,width:1.32,height:1.23,lights:2,rows:3})
    }
    rear.door({id:'entry',width:1.09,height:2.16})
  }
  // The ovens line one side of the open yard. Keep the centre clear
  // all the way past the cart throat and around to the rear range.
  for(const [id,from,to,d,n] of [
    ['ovens',[-257.6,315.89],[-257.6,328],6,3],
    ['mill',[-247.51,309.96],[-265.9,309.58],5.9,4],
    ['flour',[-267.88,327.92],[-267.49,315.59],4.92,3],
    ['rear-stores',[-230.02,333.32],[-225.69,312.71],5.44,5],
    ['backs',[-216.66,335.47],[-212.34,314.13],4.94,5]]){
    industrialRange({...spec,id:'st-thomas/'+id,from,to,depth:d,bays:n,levels:id==='ovens'?1:2,
      wall:material('brick','#a46148'),rise:2.12,hoist:id==='mill'?1:undefined,graded:true,segmental:true,doors:[1],rearDoors:[]})
  }
}

function missionRow(){
  const {front,rear}=streetRange({...spec,id:'st-thomas/butt',from:[-248.72,349.97],to:[-275.81,350.16],
    depth:9.07,eaves:6.41,wall:red,roof:{rise:3.08,cover:grey}})
  for(const k of sides){
    sash(front,'shop-'+k,k*1.82,1.68,1.75,2.06,3)
    sash(front,'room-'+k,k*1.43,4.95,1.34,1.64)
    for(let i=0;i<2;i++){
      const x=k*(5.69+i*5.26),door=x-k*(i?1.51:-1.51),light=x+k*(i?.72:-.72)
      front.door({id:'door-'+k+'-'+i,x:door,width:.99,height:2.19,fanlight:'square',fanHeight:.34,paint:'#434b3f'})
      front.bay({id:'parlour-'+k+'-'+i,x:light,y:1.65,width:2.46,frontWidth:1.66,height:1.84,base:.11,top:2.91,
        projection:.71,lights:2,columns:2,rows:4,surround:dress})
      sash(front,'chamber-'+k+'-'+i,light,4.88,1.36,1.77)
      sash(front,'landing-'+k+'-'+i,door,4.88,.96,1.77)
      rear.door({id:'yard-'+k+'-'+i,x:-door,width:.95,height:2.16,kind:'boarded'})
      for(const y of [1.53,4.79])sash(rear,'rear-'+k+'-'+i+'-'+y,-light,y,1.31,1.58)
      const edge=-k*(3+i*5.26),length=9.76-edge*.16
      rear.box(edge,.58,length/2,.153,1.57,length,red)
      rear.block(edge,length/2,.153,length,false)
    }
    stack(front,k*8.29,9.49,-4.54,4,brick)
  }
  front.door({id:'shop',width:1.04,height:2.51,paint:'#314237'})
  front.sign('BUTT',0,3.23,.214,5.73,.53,'#314237',cream)
  // Carry the central light into the gable, stopping the eaves
  // course at each corner. The worship room is lit on the long sides.
  const f=run(-246.91,349.94,-248.04,363.89),base=-1.32,eaves=5.1,depth=7.66,rise=4.11
  const b=building(f,{...spec,id:'st-thomas/mission',width:f.w,depth,eaves,base,wall:red,roof:{rise,cover:grey}})
  f.box(facingDepth/2,(eaves+base)/2,-depth/2,f.w-facingDepth,eaves-base,depth-2*facingDepth,red)
  f.block(0,-depth/2,f.w,depth)
  pitch(f,0,eaves,-depth/2,f.w,depth,rise,grey,red,[1])
  const west=b.elevation('west',f,{skin:true}),east=b.elevation('east',face(f,0,-depth,pi),{skin:true})
  const entry=face(f,-f.w/2,-depth/2,-pi/2)
  gableFace(entry,{width:depth,base,eaves,rise,wall:red})
  const g=b.elevation('street',entry,{width:depth,base,top:eaves+rise})
  for(const side of [west,east])side.box(0,eaves-.08,.052,f.w,.18,.159,dress)
  portals({stone:dress,trim:cream})(g,{id:'mission-door',width:1.52,height:2.74,cut:true})
  g.opening({id:'west',x:0,y:4.94,width:2.65,height:2.68,kind:'tracery',pattern:'geometric',bars:0,lights:3,rise:1.27})
  for(const k of sides){
    g.opening({id:'side-'+k,x:k*2.56,y:2.51,width:1.07,height:2.27,kind:'pointed',bars:0,lights:1,rise:.63})
    g.beam(k*3.89,5.18,.157,0,9.34,.157,.196,dress)
    for(let j=-1;j<=1;j++)(k<0?west:east).opening({id:'room-'+j,x:j*4.01,y:2.96,width:1.61,
      height:2.85,kind:'pointed',bars:0,lights:2,rise:.91})
  }
  g.sign('BAPTIST  MISSION',0,3.28,.228,3.49,.48,dress,iron)
  // The mission wall determines the skew of the last room. Its
  // back light is closer to the stair than the other four.
  const corner=g.survey(-g.w/2,0)
  const line=mitredRange({...spec,id:'st-thomas/mission-row',from:[-213.58,359.39],to:corner,
    rightBoundary:east.survey(-east.w/2,0),depth:8.47,wall:material('brick','#a57856'),
    eaves:5.72,roof:{rise:2.71,cover:grey}})
  for(let i=0;i<5;i++){
    const k=i%2?-1:1
    for(const [f,hand,plot] of [[line.front,k,i],[line.rear,-k,4-i]]){
      const x=(plot-2)*f.w/5,u=x-hand*.94
      f.door({id:'door-'+i,x:x+hand*1.32,width:.95,height:2.11,paint:i<2?'#354339':'#65483b'})
      sash(f,'low-'+i,u,1.57,1.42,1.59,3)
      sash(f,'high-'+i,u,4.38,1.21,1.44,3)
      if(f===line.front){
        for(const y of [2.46,5.19])f.box(u,y,.044,1.66,.171,.14,'#9a523d')
        if(i%2===0)stack(f,x+(i<4?f.w/10:-.51),8.43,-4.235,i<4?4:2,brick)
      }
    }
  }
}

export function thomasStreet(cottages){
  bakery()
  northBend()
  missionRow()
  cottages('hollybush-north',[-326.68,266],[-324.71,282.24],4,9.26,6.29,'#b48f70',{attics:true})
  cottages('hollybush-pair',[-324.37,283.54],[-322.76,293.79],2,6.83,6.72,'#985638')
  // The party line turns at the back of the pair and continues down
  // the south wall of the Eagle stables, not normal to Hollybush Row.
  const albion=mitredRange({...spec,leftBoundary:[-316.09,295.73],id:'st-thomas/albion',from:[-322.67,294],to:[-320.91,303.78],depth:11.47,
    eaves:7.26,wall:red,roof:{rise:3.42,cover:material('tile','#844230')},gableEnds:[1]})
  albion.front.shop({id:'case',name:'THE   ALBION',trade:'grocer',width:albion.front.w-.27,tint:'#562d2d'})
  for(const k of sides){
    sash(albion.front,'room-'+k,k*2.47,5.36,2.51,1.88,3)
    stack(albion.front,k*1.96+1.31,10.31,-5.74,3,brick)
    sash(albion.rear,'back-'+k,k*albion.rear.w*.235,5.09)
    sash(albion.ends[1],'gable-'+k,k*2.5,5.18)
  }
  albion.ends[1].door({id:'yard',width:1.23,height:2.42})
  cottages('hollybush-south',[-319.58,307.48],[-317.41,333.92],6,8.03,5.67,'#b49373')
  cottages('west-court',[-309.77,311.31],[-293.86,310.64],4,6.21,5.32,brick)
  // Extend the Chequers passage through the inner court, keeping
  // the break one house in from the western party.
  cottages('court-west',[-309.37,332.02],[-302.25,331.19],2,6.82,5.44,'#b5805d')
  cottages('court-east',[-300.46,330.99],[-291.46,330],2,6.82,5.44,'#b5805d')
  wall(-309.39,319.78,-303.61,319.45,1.63,brick)
  wall(-278.9,330.54,-279.51,308,1.72,brick)
  // The back of the small shop plot is reached by the gap between
  // the two front ranges. Its west light looks into the bakery yard.
  const shopBack=streetRange({...spec,id:'st-thomas/shop-back',from:[-244,312.8],to:[-244,319.99],
    depth:3.92,eaves:3.09,wall:red,roof:{rise:1.48,cover:grey},gableEnds:[1]})
  for(const x of [-1.77,1.77])shopBack.front.opening({id:'high-'+x,x,y:2.21,
    width:1.51,height:.86,kind:'fixed',lights:3,rows:2})
  shopBack.ends[1].door({id:'yard',width:1.54,height:2.39,kind:'boarded',paint:timber})
  // Long and short ranges back onto the 1885 brewery. The OS
  // supplies their breaks in plan only. Keep the two narrow alleys.
  const yard={...spec,graded:true,levels:1,segmental:true,wall:material('brick','#96593f'),
    inferred:'Court divisions from OS and POX0081074. Inferred joinery, uses, roof falls and loading doors.'}
  industrialRange({...yard,id:'st-thomas/albion-store',from:[-308.9,301.79],to:[-293.84,301.16],
    depth:4.83,bays:4,doors:[0,1],rearDoors:[],ends:[1],rise:1.62})
  industrialRange({...yard,id:'st-thomas/court-workshop',from:[-292.28,304.62],to:[-291.62,322.21],
    depth:5.12,bays:5,doors:[1,3],rearDoors:[],ends:[-1],floor:3.56,rise:2.04})
  const loft=streetRange({...spec,id:'st-thomas/flour-store',from:[-266.21,309.56],to:[-248.26,309.94],
    depth:6.63,wall:yard.wall,eaves:4.13,roof:{rise:2.26,cover:grey},gableEnds:sides})
  for(const k of sides){
    const g=loft.ends[k]
    g.door({id:'cart',width:2.74,height:2.93,kind:'boarded',paired:true,paint:'#534c40'})
    g.opening({id:'fan',x:0,y:4.97,width:1.62,height:1.34,kind:'fan',lights:3,rows:3})
  }
  for(const i of [-2,-1,0,1,2])loft.rear.opening({id:'vent-'+i,x:i*3.17,y:3.24,
    width:1.49,height:.81,kind:'fixed',lights:4,rows:2})
}
