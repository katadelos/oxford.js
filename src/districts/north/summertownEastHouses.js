import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {face,sides,stack,groundLevel,brickHead,trim,oak,slate,ash} from '../../architecture/range.js'
import {lawn,parcel,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {houseWalls,light,eaves,entrance,canted,gabledRoom,porch,openGate,kitchen} from './summertownSouthVillas.js'

const tile='#864637',red=material('brick','#9d4936'),cream=material('render','#dfd5bf')
const paint=['#304137','#393b47','#6e3831','#424e52']
const source='OS 25-inch SP509098. OS six-inch 1911 in The Lodge Heritage Impact Statement p.10. Kelly 1911 pp.237, 244.'
const inferred='Return lengths, some party divisions, coloured panes, porch handing and gate design.'

// The road side of each canted bay remains behind the gateposts.
// Reserve a full opening and put one post on the shared garden line.
function garden(f,x,w,z,entry,c,hand,cottage,shop){
  const left=x-w/2,right=x+w/2,gap=.872
  parcel([f.point(left,0),f.point(right,0),f.point(right,z),f.point(left,z)],lawn)
  path([f.point(entry,0),f.point(entry,z+.47)],1.131)
  for(const [a,b] of [[left,entry-gap],[entry+gap,right]]){
    const width=b-a,u=(a+b)/2
    if(width<.14)continue
    const y=groundLevel(f,u,z)
    f.box(u,y+.02,z,width,1.13,.27,c)
    f.box(u,y+.63,z,width,.13,.36,ash)
    f.obstacle(u,z,width,.31)
    if(width>2&&!cottage&&!shop){
      f.box(u,y+.99,z-.28,width-.14,.71,.56,'#455335')
      f.ball(u,y+1.32,z-.28,width*.48,.19,.28,'#59693b')
    }
  }
  for(const k of sides){
    const u=entry+k*gap
    if(k===-1&&Math.abs(u-left)<.001&&left> -f.w/2+.1)continue
    const y=groundLevel(f,u,z)
    f.box(u,y+.29,z,.34,1.68,.36,c)
    f.box(u,y+1.15,z,.44,.13,.46,trim)
    f.obstacle(u,z,.36,.36)
  }
  openGate(f,entry-hand*(gap-.189),z-.098,-hand,cottage)
  const gate=groundLevel(f,left,z),house=groundLevel(f,left,0)
  f.box(left,.1+(gate+house)/2,z/2,.19,1.04,Math.hypot(z,gate-house),c,0,0,Math.atan2(house-gate,z))
  f.obstacle(left,z/2,.19,z)
}

// The rear boundaries on Water Eaton Road drop by more than a
// storey. Keep the division in plan while the paling follows the bank.
function boundary(f,x,d,length){
  const fall=groundLevel(f,x,-d-length)-groundLevel(f,x,-d)
  const n=Math.abs(fall)>.47?Math.ceil(length/2.841):1
  const step=length/n
  for(let i=0;i<n;i++){
    const a=-d-step*i,b=a-step,z=(a+b)/2
    const left=groundLevel(f,x,a),right=groundLevel(f,x,b),y=(left+right)/2
    const angle=Math.atan2(right-left,step),span=Math.hypot(step,right-left)
    f.box(x,y+.17,z,.14,1.74,span,'#795940',0,0,angle)
    f.beam(x,left+1.046,a,x,right+1.046,b,.112,'#927457')
    if(n>1)f.box(x,left+.386,a,.167,1.453,.157,oak)
  }
  f.obstacle(x,-d-length/2,.14,length)
}

// Kelly's Oxfordshire 1911 pp.237, 447, Franks, 8 & 10 Harpes
// (grocer, post and telegraph office). The letter box on the plan
// is at the west end of this row. The exact division between house
// and counter is uncertain. Keep a low domestic case, no fascia text.
function grocery(f,x){
  const tint=paint[0],width=2.145
  f.aperture({x,width,base:.593,top:2.538,part:'grocer'})
  f.part('grocer',{kind:'shopfront',trade:'tea',x,y:1.412,width,height:2.824,projection:.27})
  const shop=face(f,x,-.442)
  shop.box(0,1.552,.019,width,1.974,.087,{inset:'#31271c'})
  for(const k of sides){
    shop.box(k*(width/2-.059),1.359,.326,.121,2.62,.656,tint)
    shop.box(k*.363,1.572,.612,.057,1.923,.069,tint)
  }
  for(const y of [.588,2.218,2.558])shop.box(0,y,.612,width,.087,.091,tint)
  shop.box(0,2.686,.406,width+.156,.159,.734,tint)
  shop.box(0,.188,.514,width,.741,.29,tint)
  clearPane(face(shop,0,.712),0,1.56,width-.124,1.918)
  for(let j=0;j<2;j++){
    const y=.675+.625*j
    shop.box(0,y-.035,.342,width-.163,.068,.425,oak)
    for(let i=0;i<4;i++)goods(shop,(i-1.5)*.445,y,i,j,{trade:'tea'})
  }
}

// Lonsdale just east of St Michael's, Google March 2026 at SP50889
// 09245. The paired red fronts have a small dormer above each door,
// a wide tiled porch and a light high in the outer gable. Across the
// road a shallower slate hip alternates with a bargeboard. Modern
// rooflights omitted. The estate east of the bend is less certain.
function hawkswell(front,id,x,entry,w,h,d,rise,wall,cover,style,barge){
  const broad=style==='villa',tiles=style==='church',timber=style==='gable'
  const width=Math.min(w*.499,3.614)
  if(broad||timber){
    gabledRoom(front,id,x,{width,depth:d,h,rise:rise*.922,wall,cover,timber,casement:true})
  }else{
    const tall=tiles||style==='slate'
    canted(front,id,x,{width,depth:1.014,top:tall?h-.51:3.076,wall,cover,
      tiers:[{y:1.764,height:1.772},...tall?[{y:h-1.648,height:1.689}]:[]]})
    if(!tall)light(front,id+'-chamber',x,h-1.531,1.512,1.644,2)
    if(barge){
      // South side, SP50889 09245: the white bargeboard projects
      // over a single attic sash on the right of a low hip.
      const g=crossGable(front,id+'-attic',{x,z:1.15,width:width+.242,eaves:h,
        depth:d*.48+1.15,rise:1.761,wall:cream,cover})
      light(g,'attic',0,h+.564,.893,.902,1)
      for(const k of sides){
        g.box(k*.553,h+.484,.043,.095,.996,.116,oak)
        g.beam(k*(width/2-.041),h-.715,-.49,k*(width/2-.041),h,.041,.085,trim)
      }
      g.box(0,h-.129,-.482,width+.094,.246,1.29,trim)
    }
    if(tiles){
      const g=crossGable(front,id+'-front',{x,width:width+.302,z:.186,depth:d*.512,eaves:h,
        rise:rise*.954,wall,cover})
      g.box(0,h+.083,.049,width+.182,.147,.124,trim)
      light(g,'loft',0,h+.695,1.245,1.027,2,'casement',3)
      const attic=crossGable(front,id+'-dormer',{x:entry,z:-.571,base:h+.334,
        width:1.484,depth:2.776,eaves:h+1.415,rise:.693,wall:cream,cover})
      light(attic,'casement',0,h+.899,1.16,.874,2,'casement',2)
      for(const k of sides)attic.box(k*.682,h+.881,-.918,.118,1.018,1.845,tile)
    }
  }
  if(tiles){
    if(entry<0)porch(front,0,4.233,cover)
  }
  else if(broad||timber)porch(front,entry,broad?2.364:1.891,cover)
}

// A. Noon, laundrymaid at 34 Harpes, 1901 census (Oxford History,
// St Sepulchre's, Charlotte Noon). Kelly 1911 p.237 also records a
// laundress at no.6. Existing clothes lines retained in selected yards.
function line(rear,x,w){
  const back=retain(rear,'drying-line'),a=x-w*.321,b=x+w*.321
  const ground=groundLevel(back,x,6.7),y=ground+1.93
  for(const u of [a,b])back.cyl(u,ground+.87,6.7,.049,.071,2.52,oak)
  back.beam(a,y,6.7,b,y,6.7,.028,oak)
  for(const k of sides){
    const u=(a+b)/2+k*.65
    back.box(u,y-.55,6.7,1.14,1.13,.046,k<0?'#eee9dc':'#d6d7d2')
    for(const t of sides)back.box(u+t*.48,y,6.675,.046,.115,.041,oak)
  }
}

export function eastHouses(g,f,n,d,setback,style,c,street){
  const w=f.w/n,villa=style==='villa',cottage=['plain','post','cottage'].includes(style)
  const roof=style==='gable'||style==='church'||villa?tile:slate,h=cottage?5.65:villa?7.11:roof===tile?6.47:6.21
  const rise=Math.min(d*.35,villa?3.93:cottage?2.28:3.03)
  const [a,b]=f.survey(-f.w/2,0),id='summertown/'+street+'/'+(a<0?'w':'e')+Math.round(Math.abs(a))+'-n'+Math.round(-b)
  const wall=style==='gable'&&street==='portland'?cream:material('brick',c)
  const {front,rear,ends}=streetRange({...houseWalls(f),id,period:1911,source,inferred,
    depth:d,eaves:h,wall,roof:{kind:'pitched',rise,cover:roof}},f)
  const seed=Math.abs(Math.round(f.point(0,0)[0]))
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),k=i%2?-1:1
    const entry=x+k*(w/2-(cottage?.872:1.142)),bow=x-k*w*(villa?.244:.168)
    const shop=style==='post'&&i===4,plain=style==='plain'||style==='post'&&i>1
    if(cottage){
      if(shop)grocery(front,bow)
      else if(plain){
        light(front,'parlour-'+i,bow,1.548,1.39,1.473,2)
        brickHead(front,bow,2.306,1.39,red.tint)
      }else canted(front,'parlour-'+i,bow,{width:w*.482,depth:.794,top:2.622,wall,cover:slate,
        tiers:[{y:1.573,height:1.528}]})
      light(front,'front-'+i,bow,4.184,1.113,1.47,2)
      front.box(bow,5.022,.043,1.289,.167,.142,trim)
    }else hawkswell(front,'bow-'+i,bow,entry,w,h,d,rise,wall,roof,style,style==='slate'&&i>=2)
    entrance(front,'door-'+i,entry,paint[i%paint.length],{width:cottage?.914:1.014,
      stained:style==='church'||style==='gable',arch:style==='slate'||style==='bay'})
    light(front,'box-room-'+i,entry,cottage?4.184:h-1.56,cottage?.899:1.028,cottage?1.47:1.557,cottage?1:2)
    if(cottage)front.box(entry,5.022,.043,1.083,.167,.142,trim)
    if(villa&&w>8.8)for(const y of [1.892,5.419])light(front,'room-'+i+'-'+y,x+k*w*.102,y,1.32,1.704,2)
    for(const y of [1.755,h-1.59])light(rear,'back-'+i+'-'+y,-bow,y,1.069,1.449,2)
    const width=Math.min(w*.427,4.227)
    kitchen(f,id+'/'+i,{x:x+k*(w-width)/2,depth:d,length:cottage?2.7:4.2,width,host:h,
      h:cottage?2.78:5.238,wall,cover:slate,hand:-k,period:1911,source,inferred})
    if(i%2===0)stack(f,x+(i+1<n?w/2:0),h+rise-.236,-d/2,i+1<n?4:2,red)
    garden(f,x,w,setback,entry,wall,k,cottage,shop)
    if(setback>4.7&&(i+seed)%3===0)tree(g,...world(...f.point(bow,setback-1.22)),5.9+seed%4)
    if((i+seed)%4===0)tree(g,...world(...f.point(bow,-d-7.36)),6.1+seed%6)
    if(cottage&&i===seed%4)line(rear,-x,w)
    boundary(f,x-w/2,d,cottage?19:11)
  }
  for(const y of [.429,cottage?2.935:3.091])front.course({y,height:.118,depth:.109,z:.026,material:style==='slate'?trim:red})
  const pipes=sides.map(k=>k*(f.w/2-.157))
  eaves(front,h,pipes)
  eaves(rear,h,pipes)
  if(!cottage)for(const k of sides){
    const end=ends[k]
    light(end,'loft',0,h+.84,.817,1.176,2)
    for(const y of [1.836,4.591])light(end,'side-'+y,-d*.24,y,1.058,1.601,2)
  }
}
