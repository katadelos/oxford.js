import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {facade,facingDepth} from '../../core/facade.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {ironwork} from '../../architecture/railings.js'
import {brickHead,pitch,face,gradedSill,groundLevel,iron,oak,pi,run,sides,slate,stack,surface,wall} from '../../architecture/range.js'
import {world} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {eavesLine} from './northWardHayfield.js'

const red=material('brick','#ae5841'),buff=material('brick','#bf9666'),russet=material('brick','#984d36')
const dress=material('ashlar','#d7c6a7'),white='#e2dac5',tile='#8c4c3f',green='#254338'
const plan='OS 25-inch North Ward. North Oxford Victorian Suburb appraisal pp.16–17 and 34–38, figs. 10, 25, 29.'
const inferred='1911. Heights, door glass, gate sections, service elevations and planting inferred. Modern paving, drives, additions and roof lights omitted.'

// The paired fronts do not all face the party line the same way.
// Chalfont: qJx7Eu7ERZRCaVmJVSjXdQ (Jun 2022), og2Jj8kNAc0Boa-sxsu0Zw,
// Y-cdlkXXopUjBWQs15SO4A (Sep 2024). Short three-light gables above
// double cants. St Margaret’s S: ziL7Hq_abJRCVKfCeMLf3Q (Apr 2026),
// taller bay plinths and two gables side by side, door at the outside.
// N: 4btF5YAVgMExijxoFpxpdA (Apr 2026), spandrels and taller gable.
// POX0251516 c.1900–10 confirms the trees and open verge by the church.
const campaigns={
  chalfont:{height:6.73,bays:2,attic:3,round:true,bands:true,brick:red,cover:tile},
  // Fig.10 and Street View s6L5vQSJiYrKaBxYXhPnKw, Sep 2024.
  // The eastern pairs have outer doors and share the central stack.
  // The opposite frontage drops to two floors approaching Frenchay
  // (-kPL5_RWgljhqhCZyFlbFw, Apr 2026). F0-DtFfcmy4L0EDeuo2JSQ
  // (Sep 2024) shows the narrower two-light gables to the south.
  chalfontEast:{height:6.75,bays:2,attic:3,outer:true,bands:true,central:true,brick:red,cover:tile},
  chalfontSouth:{height:6.72,bays:2,attic:2,outer:true,round:true,bands:true,brick:russet,cover:tile},
  chalfontNorth:{height:6.567,bays:1,round:true,lowGable:true,brick:red,cover:tile},
  // Q2CO49KY1zQrwXJSlVXogA and NFerquAUI7_Lg-33cDFhhQ, Apr 2026.
  frenchayNorth:{height:6.879,bays:1,attic:3,brick:russet,cover:tile},
  frenchaySouth:{height:6.85,bays:2,attic:3,bands:true,brick:red,cover:tile},
  // Detached plots west of Woodstock: jpCrvGGOAbrqgaTXgVQhJA
  // (Mar 2026). The upper end is an analogue only for the lost houses
  // below Farndon. Keep the deep drives, no modern replacement blocks.
  woodstock:{height:8.14,bays:2,attic:3,outer:true,raised:true,brick:red,cover:tile},
  vicarage:{height:7.87,bays:1,attic:2,round:true,brick:red,cover:tile},
  margaretSouth:{height:7.33,bays:2,attic:2,outer:true,raised:true,finial:true,brick:russet,cover:tile},
  margaretNorth:{height:7.46,bays:2,attic:3,finial:true,brick:red,cover:tile},
  // Polstead both sides, lklIZCTS1Mwd4BJv1jSo7w (2018) and
  // 5vFbeLRQ4_PekzsnjRnYRg (2014). Low strip of cellar glazing.
  polstead:{height:7.49,bays:2,attic:3,outer:true,raised:true,brick:red,cover:tile},
  // Leckford W ZnETRf49OjxOBZzsBK508Q, gkks4nzIYxuZ1zaLtHz57w
  // (May 2012), 9dppmf2sWN4VAxCJHUifuQ (Apr 2026), Kelly 1911
  // p.243. Stock pairs east of the lower slate-roofed terraces.
  leckfordWest:{height:6.18,bays:1,brick:russet,cover:slate},
  leckford:{height:7.34,bays:1,attic:2,raised:true,brick:buff,cover:slate},
  // Apr 2026. Farndon nBmg_xrOJkZ9qAASuzrZ5A and nHe66fQ_XdAAOiGB8KpINw.
  // Tackley oUKEvhnPOxNWn65HHZGmEg. Warnborough WblDB7_Et_QCkrnegqKBfw.
  farndon:{height:6.44,bays:1,round:true,bands:true,outer:true,brick:red,cover:slate},
  farndonWest:{height:6.42,bays:1,round:true,bands:true,brick:russet,cover:slate},
  // Kingston north of Farndon. Mar–Apr 2026 Street View:
  // aIm5bXBJarBwX4nn7d2K8A low projecting tiled hoods;
  // ybr1dGH5raq-C89tStdcGw and mKz9bJrgLKDW2L9M-5IXuQ stock
  // gables and paired arches. FOJdcvakU8Tigl3wByeBmw basement
  // sashes on the bank, mHTd094hIJ3qomMFr5X_Qg the smaller red
  // pairs, 2jBWp7Bpw7D9lznGGMREJw the high cants opposite them.
  kingstonCottages:{height:5.94,bays:0,hood:true,brick:russet,cover:tile},
  kingstonGables:{height:7.03,bays:1,attic:1,round:true,brick:buff,cover:slate},
  kingstonPairs:{height:6.259,bays:1,round:true,brick:red,cover:slate},
  kingstonBasements:{height:7.449,bays:1,attic:1,outer:true,raised:true,central:true,brick:buff,cover:slate},
  kingstonCanal:{height:6.747,bays:1,attic:2,outer:true,brick:russet,cover:tile},
  kingstonEast:{height:6.92,bays:2,attic:2,outer:true,central:true,brick:red,cover:tile},
  tackley:{height:6.25,bays:1,round:true,brick:buff,cover:slate},
  warnborough:{height:7.35,bays:1,attic:2,outer:true,raised:true,brick:buff,cover:slate}
}

function light(f,id,x,y,width,height,lights=1,rows=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows,trim:white,sill:dress})
}

// Each flank is cut along its own normal. The apron between two
// storeys stays brick, the drip runs through both mitres.
function cant(model,f,id,x,w,style){
  const {bays,brick,raised,cover}=style
  const deep=bays===2,depth=deep?1.064:.859
  const frontWidth=w*(deep?.543:.466)
  const base=-.73,sill=raised?1.482:.974,height=deep?1.868:1.675
  const sills=deep?[sill,sill+3.122]:[sill],top=sills.at(-1)+height+.243
  const b=projection(face(f,x,0),cantedPlan({width:w,frontWidth,projection:depth}))
  f.aperture({part:id,x,width:w-.186,base,top})
  f.part(id,{kind:'bay',x,y:(base+top)/2,width:w,height:top-base,projection:depth,frontWidth})
  f.obstacle(x,depth/2,w-1.01,depth)
  const {leaves,front}=b.storey(model,{id,base,top,wall:brick})
  if(raised)light(front,'cellar',0,.53,frontWidth-.39,.568,2)
  for(const [i,bottom] of sills.entries()){
    const head=bottom+height
    b.band(bottom-.134,dress,[[0,0],[.087,.023],[.096,.109],[0,.134]])
    b.band(head,dress,[[0,0],[.051,0],[.051,.205],[0,.225]])
    for(const leaf of leaves){
      const n=leaf===front&&deep&&!style.round?2:1
      const jamb=leaf===front?.142:.177,step=(leaf.w-jamb*2+.104)/n
      for(let j=0;j<n;j++){
        leaf.opening({id:'sash-'+i+'-'+j,x:step*(j-(n-1)/2),y:bottom+height/2,
          width:step-.104,height,kind:'sash',lights:1,rows:2,sill:false,trim:white})
      }
      for(const k of sides)leaf.box(k*(leaf.w/2-jamb/2),bottom+height/2,.018,jamb,height,.069,dress)
      if(n===2)leaf.box(0,bottom+height/2,.022,.108,height,.083,dress)
    }
  }
  b.deck(base,brick,true)
  b.roof({y:top+.065,bed:top,out:.108,colour:cover,lining:oak,ridge:[[-frontWidth*.35,top+.522,0],[frontWidth*.35,top+.522,0]]})
}

function attic(f,id,x,width,style,d,rise){
  const {height:h,brick,cover,finial,attic:count}=style
  const base=h-.18,eaves=h+1.337,rake=finial?2.242:1.617,z=.314
  const g=crossGable(f,id,{x,width,base,eaves,rise:rake,depth:d/2+.31,z,wall:brick,cover,coping:finial?dress:oak})
  const projection=z+(eaves-h)*d/(2*rise)
  for(const k of sides)g.box(k*(width/2-.079),(base+eaves)/2,-projection/2,.158,eaves-base,projection,brick)
  const step=Math.min(.938,width*.686/count)
  for(let j=0;j<count;j++)light(g,'loft-'+j,step*(j-(count-1)/2),h+.713,step-.125,1.338)
  g.box(0,h+1.485,.021,count*step+.19,.204,.145,dress)
  if(finial){
    g.box(0,eaves+rake+.161,.041,.227,.292,.241,dress)
    g.ball(0,eaves+rake+.39,.041,.148,.166,.148,dress)
    for(const k of sides)g.box(k*width*.421,eaves+.078,.028,width*.153,.185,.14,dress)
    g.box(0,h+1.962,.018,.473,.392,.124,dress,0,pi/4)
    g.ball(0,h+1.962,.097,.122,.111,.048,brick)
  }
}

// The jamb turns into a soffit at the fanlight. Carry the curve right
// back to the beads and close the two spandrels of the rectangular cut.
function roundHead(f,x,spring,r,rise,back=-.293){
  const draw=mouldings(f),edge=new Color(dress.tint),shade=new Color('#b29a7b')
  const at=(t,out,z)=>[x+(r+out)*Math.cos(t),spring+(rise+out)*Math.sin(t),z]
  let last
  for(let j=0;j<=18;j++){
    const a=j*pi/18,p=at(a,0,.097)
    const row=[at(a,0,back),p,at(a,.139,.097),at(a,.139,0)]
    if(last){
      draw(shade,last[0],row[0],row[1],last[1])
      draw(edge,last[1],row[1],row[2],last[2])
      draw(shade,last[2],row[2],row[3],last[3])
      draw(edge,last[3],row[3],[row[3][0],spring+rise+.139,.002],[last[3][0],spring+rise+.139,.002])
    }
    last=row
  }
}

function entrance(f,id,x,hand,style){
  const up=style.raised?.665:.242
  const sill=gradedSill(f,x,1.078,up),height=2.14,fanHeight=style.round?.527:.348
  f.door({id,x,z:-.322,width:.974,height,sill,fanlight:style.round?'round':'square',fanHeight,
    paint:hand>0?green:'#57362f',trim:white})
  const spring=sill+height,head=spring+fanHeight
  for(const k of sides)f.box(x+k*.558,spring/2,.026,.142,spring,.141,dress)
  if(style.round)roundHead(f,x,spring,.487,fanHeight)
  else{
    f.box(x,head+.093,.055,1.428,.195,.193,dress)
    if(style.brick===buff)brickHead(f,x,head+.196,1.079)
  }
  const treads=style.raised?4:2
  for(let i=0;i<treads;i++){
    const y=sill-i*up/treads
    const rear=i===0?-.41:.138+i*.307
    const front=.445+i*.307
    f.box(x,y-.177,(rear+front)/2,1.209,.332,front-rear,dress)
  }
}

// The wing is on the stair side of each house and the kitchen looks
// into the uncovered half of its own yard. The door owns the path axis.
function rearRooms(id,back,x,k,w,wing,style){
  const u=-x+k*w*.217,v=-x-k*w*.224
  light(back,id+'-kitchen',u,1.73,1.015,1.47,2)
  light(back,id+'-upper',u,4.661,1.08,1.511,2)
  if(!wing){
    back.door({id:id+'-yard',x:v,width:.869,height:2.041,sill:gradedSill(back,v,.87),paint:oak})
    return -v
  }
  const plane=face(back,v,wing)
  plane.w=w*.456
  const high=style.height>7,h=high?5.368:2.998
  const {front,ends}=streetRange({id,depth:wing,eaves:h,wall:style.brick,source:plan,period:1911,
    inferred,roof:{cover:style.cover,rise:Math.min(1.67,wing*.337)},gableEnds:[k]},plane)
  front.door({id:'yard',width:.869,height:2.041,sill:gradedSill(front,0,.87,.119),paint:oak,kind:'boarded'})
  light(ends[k],'scullery',0,1.58,1.002,1.207,2)
  if(high)light(front,'bed',0,4.012,1.052,1.414,2)
  eavesLine(front,h,[-k*(plane.w/2-.157)])
  return -v
}

function gate(g,f,x,w,entry,bow,setback,style,treeHeight){
  const base=groundLevel(f,entry,setback),coping=base+.691
  const gap=.73
  for(const k of sides){
    const edge=x+k*w/2,pier=entry+k*gap,length=Math.abs(pier-edge)
    const u=(edge+pier)/2
    f.box(u,base+.075,setback,length,1.191,.239,style.brick)
    f.box(u,coping,setback,length,.124,.302,dress)
    f.obstacle(u,setback,length,.239)
    f.box(pier,base+.348,setback,.299,1.591,.302,style.brick)
    f.box(pier,base+1.162,setback,.381,.122,.381,dress)
    f.obstacle(pier,setback,.299,.302)
    if(style.finial&&length>.7){
      for(const h of [.832,1.07])f.box(u,base+h,setback,length,.039,.045,iron)
      const n=Math.floor(length/.17)
      for(let j=0;j<n;j++)f.box(edge+(pier-edge)*(j+.5)/n,base+.947,setback,.022,.458,.022,iron)
    }
  }
  const hand=entry>x?1:-1
  // The hinge is on the planting side. Leave the path open.
  ironwork(f,{x:entry-hand*.551,z:setback-.163,fold:1,width:1.044,height:base+1.024,rails:[base+.188,base+.881],spacing:.135})
  surface(g,...f.point(entry,setback/2),1.124,setback,-f.yaw,.053,'#b8a383')
  if(setback<2.8)return
  const span=Math.min(4.86,w*.508)
  surface(g,...f.point(bow,setback/2+.5),span,setback-1.32,-f.yaw,.034,'#77814f')
  f.ball(bow,base+.832,setback-.738,span/2,.714,.602,'#516139')
  if(treeHeight)tree(g,...world(...f.point(bow,setback-1.57)),treeHeight)
}

// Keep the porch reveal deeper than the front sash boxes while cutting
// both return walls. The stair lights face a gap, never a party wall.
function villa(f,s){
  const {depth,eaves,wall,roof}=s,model=building(f,{...s,width:f.w})
  const base=-1.42,reveal=.43
  f.box(0,(base+eaves)/2,(facingDepth-depth-reveal)/2,f.w-2*facingDepth,eaves-base,depth-facingDepth-reveal,wall)
  f.block(0,-depth/2,f.w,depth)
  pitch(f,0,eaves,-depth/2,f.w,depth,roof.rise,roof.cover,wall,[])
  f.cut=facade(f,f.w,eaves,base,wall,reveal)
  const front=model.elevation('front',f,{base})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{base,skin:true})
  for(const k of sides){
    const end=face(f,k*f.w/2,-depth/2,k*pi/2)
    gableFace(end,{width:depth,base,eaves,rise:roof.rise,wall})
    const side=model.elevation(k<0?'left':'right',end,{width:depth,base,top:eaves+roof.rise})
    light(side,'landing',-k*.491,4.028,.912,1.411)
    light(side,'attic',0,eaves+.585,.873,1.21)
  }
  return {model,front,rear}
}

// Rows give the front corners, depth, dwelling count, private setback,
// rear wing and garden depth in metres. Bank plots end on the towpath
// side of the water and require the surveyed line in northWard.
export function pairs(g,rows,street,bank){
  const style=campaigns[street],{height:h,brick,cover}=style
  for(const [a,b,A,B,d,n,setback,wing,garden=0] of rows){
    const id='north-ward/'+street+'/'+(-a)+'-'+(-b)
    const f=run(a,b,A,B),w=f.w/n,rise=Math.min(d*.38,style.attic?3.706:2.52)
    const spec={id,from:[a,b],to:[A,B],period:1911,source:plan,inferred,
      depth:d,eaves:h,wall:brick,roof:{rise,cover}}
    const {model,front,rear}=style.attic&&street!=='leckford'
      ?villa(f,spec):streetRange({...spec,frontDepth:.43},f)
    const pipes=[-f.w/2+.13,f.w/2-.13]
    const ends=Array.isArray(garden)?garden:Array(n+1).fill(garden)
    for(let i=0;i<n;i++){
      const house='house-'+(i+1),x=w*(i+.5-n/2),k=(i%2?-1:1)*(style.outer?-1:1)
      const entry=x+k*Math.min(w*.309,w/2-.927,2.82),bow=x-k*Math.min(w*.139,1.41)
      const width=Math.min(style.bays===2?3.684:3.219,w*.596)
      if(style.bays)cant(model,front,house+'-bay',bow,width,style)
      else{
        light(front,house+'-parlour',bow,1.665,w*.394,1.344,3,4)
        front.box(x,2.673,.533,w+.021,.136,1.225,cover,0,0,.361)
        front.box(x,2.486,1.071,w,.148,.151,oak)
        front.box(entry-k*.686,1.194,1.068,.094,2.472,.094,white)
        front.beam(entry-k*.686,1.846,1.071,entry-k*.238,2.481,1.071,.09,white)
      }
      entrance(front,house+'-entry',entry,k,style)
      const upper=style.raised?5.324:4.752
      if(street==='farndon'){
        for(const [name,u] of [['stair',entry],['room',bow]]){
          front.opening({id:house+'-'+name,kind:'fan',x:u,y:4.785,width:1.046,height:1.839,lights:2,rows:2,trim:white})
          roundHead(front,u,5.181,.523,.523,-.075)
        }
      }else if(style.hood)light(front,house+'-upper',bow,4.376,1.347,1.298,3,4)
      else if(street!=='chalfont'||w>6.15)light(front,house+'-stair',entry,upper,.932,1.541)
      // Wider detached plots have another room past the projecting bay.
      if(n===1&&w>10.46){
        const u=x-k*(w/2-1.234)
        light(front,house+'-outer',u,style.raised?2.271:1.839,1.21,1.728,2)
        light(front,house+'-outer-upper',u,upper,1.147,1.544,2)
      }
      if(style.bays===1&&street!=='farndon'){
        if(style.attic){
          for(const side of sides){
            const u=bow+side*.556
            light(front,house+'-upper-'+side,u,upper,.903,1.659)
            front.box(u,upper+.931,.038,1.054,.204,.12,dress)
            brickHead(front,u,upper+1.041,.904)
          }
        }else light(front,house+'-upper',bow,upper,1.241,1.516,2)
      }
      if(style.lowGable){
        crossGable(front,house+'-gable',{x:bow,width:w*.686,eaves:h,rise:1.594,
          depth:d*.465,z:.138,wall:brick,cover,coping:oak})
      }
      if(style.attic)attic(front,house+'-gable',bow,Math.min(w*.663,4.043),style,d,rise)
      if(style.central){
        if(i%2===0)stack(f,x+w/2,h+rise-.111,-d*.5,4,brick)
      }else{
        if(i%2===0)stack(f,x-w/2+.719,h+rise-.218,-d*.5,3,brick)
        if(i===n-1)stack(f,x+w/2-.719,h+rise-.218,-d*.5,3,brick)
      }
      if(i&&i%2===(style.central?1:0))pipes.push(x-w/2)
      const axis=rearRooms(id+'/'+house,rear,x,k,w,wing,style)
      // Retain established canopy locations along the garden lines.
      const treeIndex=i+Math.abs(Math.round(7*a+9*b))
      if(setback)gate(g,f,x,w,entry,bow,setback,style,setback>4.8&&treeIndex%3?4.75+(treeIndex-i)%5:0)
      if(setback>10)tree(g,...world(...f.point(x-k*w*.37,setback*.56)),9.76+(treeIndex-i)%4)
      if(i&&setback){
        const line=x-w/2
        f.box(line,.083,setback/2,.147,1.133,setback,brick)
        f.box(line,.678,setback/2,.194,.091,setback,dress)
        f.obstacle(line,setback/2,.147,setback)
      }
      if(bank||!garden)continue
      const edge=x-w/2,left=ends[i],right=ends[i+1],reach=Math.min(left,right)
      if(left>wing)wall(...f.point(edge,-d),...f.point(edge,-d-left),1.18,buff.tint)
      if(Array.isArray(garden)&&left)wall(...f.point(edge,-d-left),...f.point(edge+w,-d-right),1.28,buff.tint)
      if(reach<wing+1)continue
      const length=reach-wing
      surface(g,...f.point(axis,-d-wing-length/2),.805,length,-f.yaw,.039,'#ac9a7e')
      for(const t of [.254,.642])surface(g,...f.point(x-k*w*.183,-d-wing-length*t),w*.398,length*.291,-f.yaw,.033,'#79834f')
      if(reach>10&&treeIndex%3)tree(g,...world(...f.point(axis,-d-reach*.795)),6.22+treeIndex%6)
      if(reach>20)tree(g,...world(...f.point(x-k*w*.184,-d-reach*.51)),5.19+treeIndex%4)
      f.ball(x,.793,-d-reach+.71,w*.495,.961,.842,'#465831')
    }
    if(style.bands)for(const y of [3.124,6.035])front.course({y,height:.141,z:.022,depth:.088,material:dress})
    eavesLine(front,h,pipes)
    eavesLine(rear,h,pipes)
    if(bank)bank(g,f,d,n)
    else if(garden&&!Array.isArray(garden))wall(...f.point(-f.w/2,-d-garden),...f.point(f.w/2,-d-garden),1.45,buff.tint)
  }
}
