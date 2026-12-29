import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,pitch,stack,brickHead,sides,trim,oak,slate,iron} from '../../architecture/range.js'
import {streetRange,stoneLight,projection} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {throughRange} from '../../architecture/passage.js'
import {portals} from '../../architecture/portal.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {timber as beam,bressummer,corbel,jetty} from '../../architecture/craft/timber.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {band,coping,sash,entry,shopCase,spout,clay,bone} from './aldatesDetail.js'

const stone=material('rubble','#c4b292'),ash=material('ashlar','#c9b694')
const plaster=material('render','#ded1ba'),brick=material('brick','#995540'),timber=material('wood','#514943')
const pale='#decda9',green='#28473b'
const source='OS 25-inch college plate and OS 1876, Graham, Oxoniensia 84 (2019), fig. 5. '
const west='Kelly’s Oxfordshire p.222, Oxford Heritage Walks 5 pp.10–17.'
const east='Graham figs.5,8 (Henry Minn 1910, Bodl. G.A. Oxon a.64 p.120), pp.116,120. Kelly’s Oxfordshire p.222.'
const portal=portals({stone:'#baac91',trim:pale})

function plot(id,from,to,depth,eaves,rise,wall,reference,extra={}){
  return {id:'aldates-approach/'+id,period:1907,from,to,depth,eaves,wall,source:source+reference,
    inferred:'Rear openings, joinery colours, stack positions and lost shop fittings.',
    roof:{kind:'pitched',rise,cover:slate},...extra}
}
function casement(f,id,x,y,width,height,lights,rows=4,trim=bone){
  f.opening({id,kind:'casement',x,y,width,height,lights,rows,trim})
}
// The beam meets the outboard face, leaving each exposed joist end to
// the street. Don't carry the backing wall across the glazed face.
function oversail(f,base,top,z,width=f.w-.078){
  jetty(f,{width,height:base,projection:z,colour:timber})
  return projection(f,'jetty',face(f,0,z),{width,base,top,depth:z,wall:plaster})
}
function headerBond(f,h){
  // POX0106905. Pale Flemish headers at the near end of Pembroke St.
  for(const j of [0,1])bondRun([{f,left:-f.w/2+.04,right:f.w/2-.04}],{
    pattern:['Rp'],palette:{r:'#804331',p:'#deb982'},phase:.056+j*.171,
    beds:Array.from({length:Math.floor((h-.53)/.156)},(_,i)=>.42+(2*i+j)*.078),course:.078,reveal:.054})
  f.course({y:.183,height:.478,z:.017,depth:.122,material:stone})
}
function gable(f,id,x,width,eaves,rise,depth,wall,z=.04){
  return crossGable(f,id,{x,width,eaves,rise,depth,wall,cover:slate,z,coping:wall===plaster?oak:pale})
}
function through(site,height,width,x=0){
  const s=run(...site.from,...site.to)
  const {ends}=throughRange(s,site,{id:'passage',x,height,width,lintel:pale})
  pitch(s,0,site.eaves,-site.depth/2,s.w,site.depth,site.roof.rise,slate,site.wall)
  const n=Math.ceil(site.depth/.521)
  for(let i=0;i<n;i++){
    const z=-site.depth*(i+.5)/n
    beam(s,[x-width/2,height-.063,z],[x+width/2,height-.063,z],
      {width:.13,depth:.102,chamfer:.009,colour:timber})
  }
  for(const k of sides){
    const u=x+k*(width/2+.09)
    for(const z of [0,-site.depth])s.box(u,.27,z,.236,.64,.394,stone)
  }
  return ends
}

function grocer(){
  const evidence='POX0107897 (1902), NHLE 1047154 and Street View, July 2026. Six upper lights and two timber dormers at 82. Five-light oriel and one gable at 83.'
  const from=[405,675],joint=[404.4,666],to=[404,659]
  const [street,back]=through(plot('82',from,joint,12,6.33,3.16,stone,evidence,{
    inferred:'Lower six lights follow the later replacement beneath the surviving cornice. Passage open, gate position uncertain.'}),2.94,1.68,3.31)
  const f=street.upper
  portal(f,{x:3.31,width:1.68,height:2.94,spring:2.01,depth:12})
  stoneLight(street.flanks[-1],'lower',.12,1.84,4.83,1.88,6)
  stoneLight(f,'upper',-1.12,4.79,4.68,1.67,6)
  band(f,-1.1,2.867,6.48)
  band(f,-1.1,5.744,5.01)
  entry(back.flanks[-1],'yard',-1.73,1.03,2.12,green,0,'boarded')
  casement(back.flanks[-1],'pantry',.81,1.59,2.11,1.41,4)
  spout(f,6.33,1.06)
  stoneLight(f,'stair',3.31,4.75,.59,1.19,1,0)
  for(const x of [-2.93,2.58]){
    const dormer=crossGable(f,'dormer-'+x,{x,width:2.72,eaves:8.37,base:6.33,rise:1.49,depth:6.03,
      wall:plaster,cover:slate,coping:oak,z:.11})
    for(const k of sides){
      const cheek=6*2.04/3.16+.11
      dormer.box(k*1.29,7.35,-cheek/2,.14,2.04,cheek,plaster)
    }
    dormer.opening({id:'light',x:0,y:7.71,kind:'casement',lights:3,rows:4,width:1.62,height:1.07})
    for(const k of sides)dormer.beam(k*.79,6.46,.03,k*.79,7.01,.32,.123,oak)
    sash(back.upper,'upper-'+x,x,4.83)
  }
  for(const k of sides)f.box(4.27,9.25,-6+k*.58,.74,4.33,.74,brick,Math.PI/4)
  const {front,rear}=streetRange(plot('83',joint,to,12,6.33,3.16,stone,evidence,{
    frontDepth:.88,inferred:'1907 provision shop. Display contents and red-painted joinery conjectural.'}))
  gable(front,'street-gable',0,front.w,6.33,3.16,6,plaster,.99)
  front.bay({id:'oriel',x:0,width:front.w-.37,frontWidth:4.99,projection:1,
    joinery:'square',lights:5,rows:4,y:5.21,height:1.56,base:3.62,top:6.33,surround:ash})
  shopCase(front,{id:'provisions',head:2.972,entry:1,tint:'#80372b',trade:'jars',lights:4,
    stall:.578,shelves:3,depth:.785,splay:.384,fan:.382})
  for(const x of [-2.39,2.39])corbel(front,{x,y:3.62,z:.27,width:.178,depth:.474,height:.413,colour:timber})
  band(front,0,6.152,5.07,ash,1)
  spout(rear,6.33,-2.83)
  for(const k of sides)for(const y of [1.76,4.77])sash(rear,'rear-'+k+'-'+y,1.71*k,y)
}

function almshouses(){
  const {front,rear,ends}=streetRange(plot('almshouses',[392.13,563.03],[388.93,524.68],8.75,7.19,4.42,ash,
    west+' POX0107598 (1910). Underwood, 1834, before the link to the Master’s Lodgings.',{gableEnds:sides}))
  // Distances south of the north corner, including the stair lights.
  for(const [d,lower,upper] of [
    [1.57,0,1],[4.12,2,0],[7.07,2,2],[9.4,0,1],[11.15,2,2],
    [12.82,0,1],[15.2,2,2],[18.34,1,1],[20.27,0,1],[22.24,2,1],
    [24.81,2,2],[28.26,2,2],[31.86,1,2],[34.8,0,2]
  ]){
    const x=front.w/2-d
    for(const [floor,y,w,h,n] of [['lower',2.02,.676,1.52,lower],['upper',5.56,.658,1.41,upper]]){
      if(!n)continue
      stoneLight(front,floor+'-'+d,x,y,w*n,h,n,0)
      const width=w*n+.317,head=y+h/2+.103
      band(front,x,head,width)
      for(const k of sides)front.box(x+k*(width/2-.042),head-.054,.078,.084,.228,.161,ash)
    }
  }
  for(const f of [front,rear]){
    for(const y of [.33,3.84,7.09])f.course({y,height:.162,depth:.36,material:y===7.09?trim:stone})
    gutter(f,{path:[[-f.w/2,7.197,.124],[f.w/2,7.197,.124]]})
  }
  for(const x of [-15.02,14.89]){
    stoneLight(gable(front,'gable-'+x,x,7.26,7.19,4.42,4.45,ash),'attic',0,8.52,1.32,1.25,2,0)
  }
  for(let i=-18;i<=18;i++)corbel(front,{x:i*.598,y:7.008,width:.173,depth:.228,height:.201,colour:ash})
  for(const x of [-12.36,.09,8.93])downpipe(front,{head:false,radius:.067,
    path:[[x,7.165,.232],[x,.43,.232],[x,.21,.406],[x,.122,.406]]})
  for(const x of [-15.02,9.58]){
    front.door({id:'entry-'+x,x,sill:.22,width:1.54,height:2.63,kind:'boarded',paint:oak})
    for(const k of sides)front.beam(x+k*.88,2.76,.23,x,3.21,.23,.201,trim)
    band(front,x,3.17,2.33,ash,.172,true)
    front.box(x,.11,.21,1.91,.22,.48,stone)
  }
  for(let i=0;i<6;i++)for(const y of [1.93,5.47])stoneLight(rear,'light-'+i+'-'+y,i*3.65-1.86,y,1.41,1.63,2,0)
  // Grouped stone flues rise well above the gables. Stations and
  // unseen rear shafts are estimates from the oblique view.
  for(const [u,n,cap] of [[-13.71,2,14.07],[-4.67,3,13.62],[5.54,2,14.21],[14.08,3,13.81]]){
    front.box(u,11.21,-4.38,.659*n+.11,1.94,.844,stone)
    for(let j=0;j<n;j++){
      const x=u+.659*(j-(n-1)/2)
      front.cyl(x,(cap+12)/2,-4.38,.303,.328,cap-12,ash,8)
      for(const y of [12.18,cap-.19,cap])front.cyl(x,y,-4.38,.36,.382,.121,ash,8)
      front.cyl(x,cap+.061,-4.38,.216,.213,.006,iron,8)
    }
  }
  for(const j of sides){
    const f=ends[j]
    for(const k of sides){
      f.beam(k*f.w/2,7.2,.15,0,11.62,.15,.24,trim)
      stoneLight(f,'upper-'+k,k*1.68,5.36,1.26,1.59,2,0)
      if(j>0||k>0)stoneLight(f,'lower-'+k,k*1.68,1.97,1.26,1.57,2,0)
    }
    stoneLight(f,'attic',0,8.69,1.14,1.17,2,0)
  }
}

function lintelled(site,height,levels){
  const w=Math.hypot(site.to[0]-site.from[0],site.to[1]-site.from[1])
  const ends=through(site,height,w-.48)
  for(const end of ends)for(const y of levels)sash(end.upper,'light-'+y,0,y)
}

function westSide(){
  const a=[392.42,568.73],b=[394.64,582.73],c=[395.88,592.79],d=[396.31,596.94]
  const e=[397.03,603.47],f=[397.88,613.37],g=[398.85,626.32]
  const old=streetRange(plot('92-93',b,a,9.04,6.68,2.82,plaster,west,{frontDepth:.88,gableEnds:[1]}))
  recessedShop(old.front,{id:'furniture',x:-3.628,width:6.677,setback:.611,
    shop:{id:'chairs',trade:'chair',tint:oak,style:'oak',lights:2,entry:1,awning:'striped'}})
  shopCase(old.front,{id:'cabinet',x:2.571,width:5.272,trade:'antiques',tint:'#533726',
    head:2.722,stall:.442,depth:.809,lights:2,fan:0,entry:-1})
  entry(old.front,'lodging',6.141,1.158,2.428,green,.346)
  const brewer=old.ends[1]
  for(const x of [-2.087,1.084])casement(brewer,'upper-'+x,x,4.93,1.631,1.45,3)
  entry(brewer,'workshop',.915,2.116,2.886,oak,0,'boarded')
  casement(brewer,'bench',-2.087,1.689,2.278,1.39,4)
  bressummer(face(brewer,.915,0),{width:2.622,y:3.219,z:.012,colour:timber})
  stack(old.front,5.989,9.487,-4.521,3,brick)
  spout(old.rear,6.68,1.917)
  for(const x of [-4.8,-1.65,1.65,4.8]){
    sash(old.front,'upper-'+x,x,4.94,1.43,1.89)
    sash(old.rear,'rear-'+x,x,4.94)
  }
  const southGable=gable(old.front,'south-gable',-3.524,6.549,6.68,2.821,4.58,plaster)
  sash(southGable,'attic',0,7.63,1.219,1.352)
  const dormer=crossGable(old.front,'north-dormer',{x:3.266,width:3.529,eaves:7.939,base:6.68,
    rise:1.561,depth:4.584,wall:plaster,cover:slate,z:.054,coping:oak})
  for(const k of sides)dormer.box(k*1.691,7.306,-1.056,.147,1.262,2.11,plaster)
  casement(dormer,'attic',0,7.531,2.28,1.137,4,3,timber)
  band(old.front,3.354,6.408,7.106,ash,0,true)
  const {front,rear}=streetRange(plot('91',c,b,10.44,6.65,4.06,plaster,west))
  const gallery=oversail(front,3.292,6.65,.369)
  for(const x of [-2.49,2.49]){
    const attic=gable(front,'gable-'+x,x,4.97,6.65,4.06,5.646,plaster,.389)
    casement(attic,'attic',0,7.784,1.439,1.25,3,4,timber)
    if(x<0)casement(gallery,'oriel',x,4.91,3.591,1.793,5,5,timber)
    else for(const k of sides)sash(gallery,'upper-'+k,x+k*1.11,4.91,1.14,1.81,2,3)
    entry(front,'door-'+x,x-Math.sign(x)*1.51,1.12,2.315,x<0?oak:green,.214)
    bressummer(face(gallery,x,0),{width:4.966,y:6.557,z:.054,colour:timber})
    stoneLight(front,'lower-'+x,x+Math.sign(x)*.64,1.71,2.42,1.59,3,0)
    for(const y of [1.77,4.89])sash(rear,'light-'+x+'-'+y,x,y)
  }
  for(const x of [-4.776,0,4.776])beam(gallery,[x,3.367,.033],[x,6.507,.033],{colour:timber})
  lintelled(plot('jobmaster',d,c,9.23,6.49,2.51,brick,west),3.41,[4.94])
  const narrow=streetRange(plot('90',e,d,12.33,9.187,1.971,plaster,west))
  for(const y of [4.582,7.747])for(const x of [-1.331,1.331]){
    sash(narrow.front,'street-'+x+'-'+y,x,y,1.421,y<6?2.03:1.771)
    sash(narrow.rear,'yard-'+x+'-'+y,x,y)
  }
  entry(narrow.front,'entry',-1.858,1.237,2.371,green,.47)
  sash(narrow.front,'parlour',.989,1.783,2.213,2.029,4,4)
  band(narrow.front,0,3.067,narrow.front.w)
  coping(narrow.front,9.187,plaster,.66)
  spout(narrow.front,9.187,2.844,true)
  stack(narrow.front,-2.352,11.158,-6.165,3,brick)
  const wide=streetRange(plot('89',f,e,12.62,9.883,2.16,brick,west))
  for(const x of [-3.034,0,3.034]){
    for(const y of [5.119,8.209]){
      sash(wide.front,'room-'+x+'-'+y,x,y,1.371,1.974)
      brickHead(wide.front,x,y+.987,1.371)
      sash(wide.rear,'room-'+x+'-'+y,x,y)
    }
    if(x)sash(wide.front,'lower-'+x,x,1.897,1.597,2.185)
    else entry(wide.front,'entry',0,1.485,2.567,oak,.528)
  }
  for(const y of [3.292,6.66,9.621])band(wide.front,0,y,wide.front.w,ash,0,y!==6.66)
  spout(wide.front,9.883,-4.419)
  for(const k of sides)stack(wide.front,k*3.993,12.04,-6.31,3,brick)
  const eightyEight=streetRange(plot('88',g,f,12.77,9.72,3.39,ash,west+' NHLE 1047156.',{gableEnds:[-1]}))
  const main=eightyEight.front
  for(const k of sides){
    const x=k*3.19
    stoneLight(gable(main,'gable-'+k,x,6.51,9.72,3.67,6.38,ash),'attic',0,10.81,1.81,1.43,3,0)
    if(k===1){
      main.bay({id:'castellated',x,width:4.42,frontWidth:4.42,projection:1.43,lights:4,joinery:'square',
        tiers:[{y:2.21,height:2.18},{y:5.32,height:2.18}],base:-.3,top:7.24,surround:ash})
      band(main,x,6.913,4.438,ash,1.43,true)
      for(let j=-3;j<=3;j++){
        main.box(x+j*.66,7.47,1.24,.37,.47,.38,ash)
        band(main,x+j*.66,7.618,.413,ash,1.382)
      }
      for(const k of sides)for(const z of [.247,.884]){
        main.box(x+k*2.023,7.47,z,.376,.47,.361,ash)
        main.box(x+k*2.023,7.709,z,.431,.077,.396,stone)
      }
      main.obstacle(x,.72,4.42,1.43)
    }else for(const y of [2.21,5.32])sash(main,'lower-'+y,x,y,1.84,2.17)
    sash(main,'upper-'+k,x,8.41,1.46,1.43)
  }
  main.door({id:'entry',sill:.51,width:1.43,height:2.51})
  for(const y of [5.36,8.41])sash(main,'stair-'+y,0,y,1.21,1.62)
  for(let j=0;j<4;j++)main.box(0,.075+j*.13,1.22-j*.29,2.07,.15,.51,stone)
  for(const x of [-4.1,0,4.1])for(const y of [2.21,5.32,8.41])sash(eightyEight.ends[-1],'light-'+x+'-'+y,x,y,1.34,1.67)
  band(main,0,9.473,main.w,ash,0,true)
  const house=streetRange(plot('85',[402.76,648.1],[402.47,643.03],12.08,9.13,2.24,plaster,west,{gableEnds:sides}))
  const bay=house.front
  entry(bay,'entry',-1.43,1.03,2.313,green,.36)
  const clark=house.ends[-1]
  entry(clark,'yard',-2.462,1.063,2.163,oak,0,'boarded')
  casement(clark,'stair',-.933,3.281,1.199,1.819,2)
  for(const y of [4.567,7.684])sash(clark,'yard-'+y,2.913,y)
  spout(clark,9.13,4.788)
  stack(bay,-1.606,11.37,-6.041,2,brick)
  sash(bay,'lower',.77,1.73,1.72,1.84)
  bay.bay({id:'oriel',x:0,y:4.98,height:2.07,width:3.43,frontWidth:2.51,projection:.91,
    lights:3,rows:4,brackets:true,surround:timber})
  for(const k of sides)sash(bay,'upper-'+k,k*1.11,7.88,1.16,1.65)
  const ironmonger=streetRange(plot('84',[404,659],[403.46,652.12],11.99,11.54,1.36,plaster,
    west+' POX0107777 (1900), POX0107897 (1902).',{frontDepth:.88,gableEnds:[1]}))
  const shop=ironmonger.front
  // The slight change of bearing at No.83 takes 17 mm out of the
  // rear corner of the case. Leave a whole inch of solid jamb.
  recessedShop(shop,{id:'ironmonger',x:.013,width:shop.w-.026,setback:.615,
    shop:{id:'iron',entry:-1,tint:iron,style:'iron',trade:'iron',lights:3}})
  const side=ironmonger.ends[1]
  entry(side,'delivery',1.697,1.634,2.408,oak,0,'boarded')
  for(const y of [4.498,7.389])casement(side,'rear-'+y,3.322,y,1.363,1.533,2)
  spout(side,11.54,4.883,true)
  for(const [i,y] of [4.84,7.69,10.27].entries()){
    shop.opening({id:'sashes-'+i,x:0,y,width:i===2?2.77:3.53,height:i===2?1.42:1.94,lights:i===2?4:6,kind:'sash'})
    shop.box(0,y+(i===2?.84:1.1),.08,i===2?3.08:3.81,.14,.33,trim)
  }
  coping(shop,11.54,plaster,.602)
}

function storesAndInn(){
  // Roof above the wall in POX0101592, low run beyond the inn in
  // POX0107713. Loading doors and rear granary division inferred.
  const stores=streetRange(plot('stores',[414.1,596.9],[416.73,620.88],9.2,6.22,3.32,stone,
    east+' POX0101592, POX0107713.',{gableEnds:[-1],roof:{kind:'hipped',rise:3.32,cover:slate}}))
  const f=stores.front
  for(const [x,w,h] of [[-8.21,3.23,3.36],[3.93,2.63,2.81],[9.72,2.78,2.81]]){
    entry(f,'store-'+x,x,w,h,oak,0,'boarded')
    bressummer(face(f,x,0),{width:w+.51,y:h+.297,z:.021,colour:timber})
    if(x<0)entry(stores.rear,'delivery',-x,w,h,oak,0,'boarded')
  }
  for(const x of [-4.76,-1.64,1.07,6.81])stoneLight(f,'lower-'+x,x,1.86,1.67,1.44,2,0)
  for(const [i,x] of [-9.31,-5.97,-2.55,.42,4.08,6.86,9.72].entries()){
    if(i===1||i===4){
      f.door({id:'loft-'+i,x,width:1.49,height:1.81,sill:3.9,kind:'boarded',paint:green,paired:true})
      beam(f,[x,5.91,-.36],[x,5.91,.93],{width:.157,depth:.176,colour:timber})
      f.cyl(x,5.733,.84,.127,.127,.087,iron,14,Math.PI/2)
    }else stoneLight(f,'loft-'+i,x,4.77,1.14,1.21,2,0)
    casement(stores.rear,'loft-'+i,-x,4.82,1.31,1.16,2,3)
  }
  for(const x of [-6.41,6.02])stack(f,x,9.49,-4.6,2,brick)
  spout(f,6.22,-10.49)
  spout(stores.rear,6.22,2.3)
  const end=stores.ends[-1]
  for(const k of sides)stoneLight(end,'yard-'+k,2.29*k,4.91,1.53,1.54,2,0)
  stoneLight(end,'porter',1.68,1.77,2.19,1.66,3,0)
  entry(end,'yard',-1.38,1.41,2.38,green,.33,'boarded')
  band(end,-1.38,2.89,1.9)
  spout(end,6.22,-3.64)

  // POX0107713: three sober sash bays on the right of the painted
  // house, another three over dark projecting joinery to their left.
  // The upper windows nearest the yard stop short of the blank hip.
  const inn=streetRange(plot('dragon',[416.73,620.88],[417.55,632.83],9.37,9.35,2.47,plaster,
    east+' POX0107713 (1908).',{frontDepth:.88,roof:{kind:'hipped',rise:2.47,cover:slate}}))
  const bar=inn.front
  for(const x of [-4.98,-3.08,-1.18,.93,2.94,4.95]){
    for(const y of [4.95,7.97])sash(bar,'upper-'+x+'-'+y,x,y,1.12,y<6?1.89:1.56,3,4,x>0?timber:bone)
    band(bar,x,5.941,1.47)
    if(x<0)continue
    if(x>4)entry(bar,'tap',x,1.11,2.41,green,.401)
    else sash(bar,'tap-'+x,x,1.88,1.12,1.91,3,4,timber)
    band(bar,x,2.961,1.48)
  }
  recessedShop(bar,{id:'bar',width:5.66,x:-3.034,setback:.517,
    shop:{id:'tap-room',trade:'pub',name:'GREEN DRAGON',entry:0,tint:green,style:'oak',lights:2}})
  for(const x of [-2.03,-.21])bar.box(x,6.419,.104,.061,.818,.258,iron)
  band(bar,-3.034,3.711,5.66,ash,.031)
  band(bar,0,9.084,bar.w,ash,0,true)
  spout(bar,9.35,-.079)
  for(const k of sides){
    for(const y of [4.95,7.96])for(const j of [1.46,4.43])sash(inn.rear,'room-'+k*j+'-'+y,k*j,y)
    stack(bar,k*2.31,11.8,-4.685,3,brick)
  }
  entry(inn.rear,'cellar',3.1,1.53,2.37,oak,0,'boarded')
}

function eastSide(){
  storesAndInn()
  const start=z=>z===680?[424,680]:[417.89+(z-636.34)*.14,z]
  // The light across the inn flank and black entry in POX0107713
  // rule out a full-height overbuild. Depth of the low gate uncertain.
  through(plot('inn-yard',[417.55,632.83],start(636.34),8.39,3.96,.48,timber,
    east+' POX0107713 (1908), low yard gate.'),3.54,3.047)
  const row=(id,z,Z,h,rise,wall,extra={})=>{
    const depth=427.1-start(Z)[0]
    const site=plot(id,start(z),start(Z),depth,h,rise,wall,east+' POX0107713, POX0107594, POX0106360.',{
      frontDepth:.88,inferred:'Allocation of the projecting bays to OS divisions south of the inn, shop trades and backs.',...extra})
    const {front,rear,ends}=streetRange(site)
    stack(front,-front.w/2+.859,h+rise,-depth/2,Z===680?1:2,brick)
    for(const x of [-1.22,1.22])sash(rear,'room-'+x,x,h-1.251,1.081,1.39,2,3)
    entry(rear,'yard',.98,1.01,2.11,oak,0,'boarded')
    casement(rear,'scullery',-1.34,1.59,1.31,1.24,2)
    if(h>8)casement(rear,'stair',-.89,4.36,1.62,1.59,3)
    spout(rear,h,-rear.w/2+.291)
    return {front,ends,depth}
  }
  const first=row('stables',636.34,642.16,8.73,1.92,brick)
  const stable=first.front
  // A short boarded head at the yard. No second window over the
  // lodging door. The little stair light is much higher than the sash.
  shopCase(stable,{width:3.94,x:-.911,head:2.61,stall:.78,depth:.512,tint:green,
    lights:3,fan:.418,display:true,boards:true,screen:'#ede3c9'})
  entry(stable,'lobby',1.86,1.061,2.31,oak,.27)
  stable.bay({id:'oriel',x:-.57,width:3.26,frontWidth:2.32,projection:.84,lights:2,
    y:4.66,height:1.67,columns:2,rows:2,base:3.184,top:5.81,surround:timber,
    roof:{out:.081,ridge:[[-.89,6.31,0],[.89,6.31,0]],colour:slate,thickness:.067}})
  sash(stable,'upper',-.54,7.37,1.248,1.531)
  brickHead(stable,-.54,8.136,1.248)
  casement(stable,'stair',1.86,5.289,.487,.693,1,2)
  for(let i=0;i<6;i++)stable.box(-2.287,3.211+i*.134,.059,1.201,.129,.115,timber)
  spout(stable,8.73,2.604)
  const dining=row('dining',642.16,648.37,8.94,3.46,plaster)
  const paired=dining.front
  shopCase(paired,{head:2.878,stall:.483,tint:'#49322a',entry:0,lights:2,depth:.751,fan:0,
    splay:.406,trade:'china',shelves:2})
  paired.bay({id:'rooms',x:.28,width:4.014,frontWidth:2.931,projection:.886,lights:3,columns:2,
    tiers:[{y:4.882,height:2.13},{y:7.762,height:1.682}],base:3.51,top:8.94,courses:[6.303],
    rows:4,trim:bone,surround:plaster})
  gable(paired,'gable',.28,4.153,8.94,3.221,dining.depth/2+.91,plaster,.916)
  spout(paired,8.94,-2.765)
  const music=row('saddler',648.37,653.61,9.63,2.986,plaster,{gableEnds:[1],endDepth:{1:.88}})
  const piano=music.front
  // POX0107594. The PIANOS fascia turns at the pier, outside the
  // bay. Intentionally retain the earlier plot key for the tenancy.
  shopCase(piano,{id:'music',x:-.312,width:4.439,head:2.682,entry:1,tint:iron,trade:'music',
    name:'PIANOS',stall:.437,lights:2,depth:.788,fan:0})
  shopCase(music.ends[1],{id:'return',x:-1.406,width:1.921,head:2.682,display:true,
    tint:iron,name:'PIANOS',stall:.437,fan:0,trade:'music',lights:2})
  const pier=piano.w/2-.277
  for(let j=0;j<10;j++)piano.box(pier,.161+j*.326,-.288,.547,.321,.691,j%2?ash:stone)
  piano.bay({id:'box',x:-.31,width:3.01,frontWidth:3.01,projection:.953,lights:2,columns:2,
    rows:3,tiers:[{y:4.932,height:1.956},{y:7.987,height:1.934}],courses:[6.093,6.859],
    base:3.656,top:9.32,brackets:true,surround:timber})
  gable(piano,'gable',-.31,4.42,9.63,2.967,music.depth/2+.178,plaster,.178)
  // Set the gateway behind the glazed return in the photograph.
  const beyond=z=>[start(z)[0]+2.91,start(z)[1]-.4074]
  lintelled(plot('arch',beyond(653.61),beyond(657.42),3.302,6.49,2.43,stone,east),3.81,[5.14])
  const low=row('chemist',657.42,663.24,5.974,2.61,brick,{gableEnds:[-1]})
  entry(low.ends[-1],'lane',.844,1.063,2.194,oak,0,'boarded')
  casement(low.ends[-1],'side',.844,4.328,1.229,1.25,2,3)
  shopCase(low.front,{head:2.73,stall:.883,entry:-1,tint:green,trade:'drugs',lights:4,
    boards:true,shelves:2,depth:.571,fan:.38})
  casement(low.front,'room',.51,4.638,3.328,1.52,5)
  bressummer(face(low.front,.51,0),{y:5.526,width:3.754,height:.17,colour:timber})
  spout(low.front,5.974,-2.852)
  const inn=row('wheatsheaf',663.24,672.64,7.834,2.59,plaster)
  const tap=inn.front
  recessedShop(tap,{id:'tap',width:6.811,x:1.204,setback:.625,
    shop:{id:'ale',trade:'pub',entry:'both',lights:4,arched:true,style:'oak',tint:oak}})
  entry(tap,'lodgings',-3.464,1.261,2.39,oak,.428)
  const loft=projection(tap,'lodgings',face(tap,-1.69,.336),{base:3.828,top:7.834,depth:.336,width:5.666,wall:plaster})
  bressummer(face(tap,-1.69,.325),{width:5.718,y:3.87,colour:timber})
  casement(loft,'lights',.261,4.944,4.116,1.514,6,4,timber)
  casement(loft,'loft',-.17,6.847,2.969,1.191,4,3,timber)
  gable(tap,'lodging-gable',-1.69,5.696,7.834,2.573,inn.depth/2+.341,plaster,.359)
  sash(tap,'stair',2.989,5.073,1.411,1.833,2,3)
  sash(tap,'stair-top',2.989,6.922,1.11,1.276,2,2)
  spout(tap,7.834,1.711)
  const last=row('house',672.64,680,8.28,3.652,plaster)
  const shop=last.front
  shopCase(shop,{width:5.143,x:-.948,head:2.432,entry:1,tint:oak,stall:.714,lights:5,fan:0,boards:true,depth:.477})
  entry(shop,'side',2.482,1.144,2.25,oak,.28,'boarded')
  const out=oversail(shop,3.407,8.28,.412)
  casement(out,'lower',.276,4.598,3.816,1.673,4,5,timber)
  casement(out,'upper',-.102,7.073,2.879,1.553,3,4,timber)
  for(const [y,w,x] of [[3.612,4.077,.276],[6.16,3.18,-.102]])band(out,x,y,w,timber)
  gable(shop,'gable',0,out.w,8.28,3.652,last.depth/2+.426,plaster,.425)
}

function pembrokeReturn(refs){
  // POX0106905 (1900), looking west. A long small-paned bench
  // window below paired sashes and roof casements, then two much
  // narrower fronts. The nearer brick house has light headers.
  const pts=[[342.32,468.46],[347.34,469],[353.64,469.49],[359.81,470.02],[367.51,470.74]]
  const house=(i,d,h,r,wall)=>{
    const {front,rear}=streetRange(plot('pembroke-'+(i+1),pts[i],pts[i+1],d,h,r,wall,refs,{
      roof:{rise:r,cover:clay}}))
    casement(rear,'pantry',-1.21,1.62,1.43,1.06,3,3)
    entry(rear,'yard',1.05,.953,2.01,oak,0,'boarded')
    for(const k of sides)sash(rear,'rear-'+k,k*1.14,h-1.41,1.083,1.578,2,3)
    stack(front,-front.w/2+.694,h+r,-d/2,i===2?1:2,brick)
    return front
  }
  const far=house(0,6.21,6.89,3.082,stone)
  entry(far,'entry',-1.361,1.071,2.401,oak)
  casement(far,'workroom',.91,1.637,2.229,1.453,4)
  far.bay({id:'gabled-oriel',width:3.714,frontWidth:2.937,projection:.695,
    base:3.189,top:6.89,y:4.952,height:2.409,joinery:'square',lights:4,rows:5,trim:timber,
    brackets:true,surround:timber})
  casement(gable(far,'gable',0,4.81,6.89,3.08,3.81,plaster,.709),'attic',0,7.821,1.11,1.308,2)
  const pair=house(1,6.21,5.341,2.653,plaster)
  for(const [x,w,z,h] of [[-1.714,2.805,.188,2.286],[1.356,3.283,.305,2.652]]){
    const floor=projection(pair,'over-'+x,face(pair,x,z),{base:2.768,top:5.341,depth:z,width:w,wall:plaster})
    casement(floor,'sitting',0,4.097,w*.591,1.32,x>0?3:2,4,timber)
    const attic=gable(pair,'gable-'+x,x,w,5.341,h,3.1+z,plaster,z+.008)
    casement(attic,'attic',0,5.977,1.026,.911,2,3)
    bressummer(face(pair,x,0),{width:w,y:2.77,z,colour:timber})
    entry(pair,'door-'+x,x+.798,.836,2.112,x>0?green:oak,.23)
    casement(pair,'room-'+x,x-.571,1.497,1.392,1.171,x>0?3:2,3)
  }
  spout(pair,5.341,-.26)
  const bench=house(2,4.47,5.776,2.641,plaster)
  entry(bench,'entry',-2.236,1.093,2.24,oak)
  casement(bench,'workshop',.718,1.568,3.861,1.786,7,4,timber)
  bressummer(face(bench,.718,0),{y:2.63,width:4.216,z:.119,colour:timber})
  for(const k of sides){
    const x=1.412*k
    for(const j of sides)sash(bench,'sash-'+k+'-'+j,x+j*.501,4.298,.917,1.838,2,4,timber)
    const attic=gable(bench,'gable-'+k,x,2.857,5.776,k>0?2.641:2.372,2.28,plaster)
    casement(attic,'attic',0,6.398,1.357,.909,3,3,timber)
  }
  band(bench,0,5.683,bench.w,timber)
  const header=house(3,6.21,8.377,2.587,brick)
  for(const x of [-2.42,0,2.42]){
    for(const y of [4.298,7.057]){
      sash(header,'upper-'+x+'-'+y,x,y,1.239,y>6?1.478:1.876,3,4,timber)
      brickHead(header,x,y+(y>6?.739:.938),1.239)
    }
    if(x===0)entry(header,'entry',x,1.192,2.34,green,.325)
    else{
      sash(header,'lower-'+x,x,1.709,1.283,1.831,3,4,timber)
      for(const k of sides){
        const a=x+k*.924
        header.box(a,1.709,.094,.524,1.831,.064,timber)
        for(const y of [1.22,2.16])header.box(a,y,.13,.421,.743,.023,oak)
      }
    }
  }
  headerBond(header,8.377)
  spout(header,8.377,3.551)
}

function pembrokeCorner(){
  const refs='POX0107619 (1899), POX0106905 (1900), POX0106136 (1909). Before rebuilding in 1913 (Graham p.116).'
  pembrokeReturn(refs)
  const from=[380.8,472.4],to=[375.6,459],leftBoundary=[367.51,470.74]
  const draper=streetRange(plot('shops',to,[373.3,453.1],12,9.713,1.92,plaster,refs,{frontDepth:.88}))
  const shop=draper.front
  // The two drawn blinds sit behind one unbroken fascia. Their
  // pleated lower edges finish above the polished dado.
  shopCase(shop,{id:'shop',head:2.78,lights:2,entry:-1,depth:.613,splay:.231,tint:'#47302d',
    fan:0,stall:.694,screen:'#e0d6bf'})
  for(const x of [-1.981,0,1.981]){
    for(const y of [4.947,7.999]){
      sash(shop,'sash-'+x+'-'+y,x,y,1.107,1.941,2,2)
      sash(draper.rear,'yard-'+x+'-'+y,x,y,1.09,1.68)
      if(y>6)band(shop,x,9.036,1.424)
    }
    shop.box(x,6.501,.017,1.116,.647,.062,stone)
  }
  coping(shop,9.713,plaster,.827)
  spout(shop,9.713,2.91,true)
  stack(shop,1.86,11.633,-6,3,brick)

  // The 1899 oblique shows the centre windows turning past the
  // outer pair. Set a shallow bow on the measured chord, with a
  // common bearing over the colonnade. Curvature and obscured side
  // openings are conjectural. Keep the postal court clear behind.
  const depth=(13.29*13.4-1.66*5.2)/Math.hypot(13.4,5.2)
  const {front,rear,ends}=mitredRange(plot('corner',from,to,depth,10.541,2.84,brick,refs,{
    frontDepth:.88,endDepth:{[-1]:.88},leftBoundary,leftReturn:true,rightBoundary:[364.42,463.36]}))
  const w=front.w/5
  const bow=i=>.236+.346*(1-(i/2.5)**2)
  const pier=(f,x,z)=>{
    f.box(x,1.753,z,.402,3.69,.386,ash)
    for(const [y,width] of [[.213,.511],[.536,.472],[3.353,.482]])band(f,x,y,width,ash,z+.151)
    f.box(x,.163,z,.528,.483,.493,stone)
    f.obstacle(x,z,.51,.514)
  }
  for(let i=-2;i<=2;i++){
    const x=i*w,z=bow(i)
    const angle=Math.atan2(bow(i-.5)-bow(i+.5),w)
    const width=w/Math.cos(angle)
    const plane=face(front,x,(bow(i-.5)+bow(i+.5))/2,angle)
    const bay=projection(front,'bow-'+i,plane,{base:3.592,top:10.541,depth:z+.09,width,wall:brick})
    for(const y of [5.285,8.559]){
      sash(bay,'light-'+y,0,y,1.382,y>7?2.067:2.288,2,2,timber)
      if(y>7)brickHead(bay,0,y+1.034,1.382)
    }
    for(const k of sides)bay.beam(k*.963,6.559,.098,0,6.831,.098,.133,ash)
    for(const y of [3.662,6.432,9.917,10.301])band(bay,0,y,width,ash,0,y>10||y<4)
    // The wall returns meet the parapet and the outer lintel soffit.
    plane.box(0,3.571,-z/2,width,.149,z+.076,ash)
    plane.box(0,10.549,-z/2,width,.057,z+.126,stone)
    if(i===-2||i===1)entry(front,'door-'+i,x,1.734,2.582,oak,.473,'glazed')
    else shopCase(front,{id:'screen-'+i,x,width:w-.309,head:3.008,stall:.59,tint:oak,
      display:true,depth:.732,lights:2,fan:.514})
    if(i>-2)pier(front,x-w/2,bow(i-.5)-.149)
    if(i%2===0){
      const dormer=crossGable(front,'dormer-'+i,{x,width:2.131,eaves:12.405,base:10.541,
        rise:.442,depth:4.66,wall:brick,cover:slate,z:-.734,coping:ash})
      for(const k of sides)dormer.box(k*1.006,11.473,-1.625,.131,1.864,3.249,brick)
      sash(dormer,'attic',0,11.524,1.301,1.29,2,2)
    }
  }
  for(const k of sides)pier(front,k*(front.w/2-.29),.127)
  const ret=ends[-1]
  for(const [i,x] of [-5.114,-2.756,-.291,2.084,4.433].entries()){
    for(const y of [5.285,8.559])sash(ret,'side-'+i+'-'+y,x,y,1.329,y>7?1.982:2.163,2,2,timber)
    if(i<2)sash(ret,'room-'+i,x,1.879,1.376,2.072,3,4,timber)
  }
  entry(ret,'office',-.234,1.318,2.52,oak,.49)
  shopCase(ret,{id:'return',x:3.219,width:4.736,head:3.008,stall:.592,depth:.707,tint:oak,display:true,lights:3,fan:.516})
  for(const y of [3.662,6.432,9.917,10.301])band(ret,0,y,ret.w,ash,0,y>10||y<4)
  spout(ret,10.541,-3.827)
  for(const k of sides)for(const y of [5.35,8.67])sash(rear,'yard-'+k+'-'+y,k*1.86,y)
  stack(front,4.611,13.381,-depth/2,4,brick)
}

export function aldatesApproach(){
  pembrokeCorner()
  almshouses()
  westSide()
  grocer()
  eastSide()
}
