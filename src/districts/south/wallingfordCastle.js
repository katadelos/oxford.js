import {wallingfordRuins} from './wallingfordRuins.js'
import {tree,gardenTree,shrub} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'
import {material} from '../../architecture/materials.js'
import {hippedRange} from '../../architecture/hipped.js'
import {building} from '../../architecture/building.js'
import {crossGable} from '../../architecture/gable.js'
import {run,stack,brick,slate,sides,pitch,gradedSill,brickHead,wall} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {streetHouse,sash,slateRoof} from '../../architecture/streetHouse.js'

// OS SU6089NE, SODC Castle Meadows Management Plan pp.16–17.
// The 1837 Hedges house was demolished in 1972. The stepped plan,
// including west bays and southern glasshouse, survives on the OS.
// Gothic treatment, roof pitches, heights and opening pattern inferred.
const lime='#dccdb0',stone='#c2ad8f',red='#995745',tile='#805044'
const source='OS 25-inch Wallingford registered mosaic, SODC Castle Meadows Management Plan'
const inferred='Eaves, openings, roof and garden planting'
const cream=material('render','#e2d4b9'),masonry=material('rubble','#b5a688')
const estate={period:1905,source:source+', Wallingford Conservation Area Appraisal Appendix A p.23 (2018)',inferred}
function wing(id,from,to,depth,eaves,rise){
  const range=hippedRange({id:'wallingford/castle/'+id,period:1905,source,
    inferred:'Gothic elevations, roof form, heights and joinery of lost mansion',
    from,to,depth,eaves,wall:material('ashlar',stone),roof:{rise,cover:slate}})
  for(const f of [range.front,range.rear,range.left,range.right]){
    f.box(0,eaves-.27,.05,f.w+.34,.12,.35,lime)
    f.box(0,eaves+.29,0,f.w,.62,.27,stone)
    f.box(0,eaves+.6,0,f.w+.09,.11,.36,lime)
  }
  return range
}
function hall(f,positions,h){
  for(const x of positions){
    f.opening({id:'hall-'+x,x,y:2.27,width:1.82,height:2.89,kind:'pointed',lights:2,bars:1})
    f.opening({id:'chamber-'+x,x,y:h-1.93,width:1.41,height:2.1,kind:'square',lights:2,bars:1})
    f.box(x,h-.76,.103,1.74,.12,.24,lime)
    for(const k of sides)f.box(x+k*.81,h-.92,.104,.12,.38,.24,lime)
  }
}
function glasshouse(id,f,d,h,entry=false){
  const w=f.w
  const frame='#dfdac0',glass=material('glass','#63716b')
  const model=building(f,{id:'wallingford/castle/'+id,width:w,depth:d,eaves:h,wall:masonry,
    period:1905,source:'OS SU6089NE cross-hatched ranges',inferred:'Glazing bars, door and plinth height',roof:{rise:.86,cover:'#697472'}})
  f.block(0,-d/2,w,d)
  if(entry){
    const side=(w-1.61)/2
    for(const k of sides)f.box(k*(w-side)/2,.23,-d/2,side,1.56,d,masonry)
    model.elevation('garden',f).door({id:'glass-door',x:0,z:.13,width:1.57,height:2.58,kind:'glazed',paint:'#485648',paired:true})
  }else f.box(0,.23,-d/2,w,1.56,d,masonry)
  f.box(0,(1+h)/2,-d/2,w,h-1,d,glass)
  pitch(f,0,h,-d/2,w,d,.86,'#697472',glass)
  const n=Math.ceil(w/.82)
  for(const k of sides){
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5),z=(k-1)*d/2
      if(!entry||k<0||Math.abs(x)>.81)f.box(x,(1+h)/2,z,.071,h-1,.09,frame)
      f.beam(x,h+.09,z,x,h+.95,-d/2,.072,frame)
    }
    for(const y of [1,h])if(!entry||k<0||y>1)f.box(0,y,(k-1)*d/2,w+.17,.129,.13,frame)
    const end=k*w/2
    for(let i=0;i<=6;i++){
      const z=-d*i/6,top=h+.86*(1-Math.abs(1-i/3))
      f.box(end,(1+top)/2,z,.09,top-1,.071,frame)
    }
    for(const y of [1,h])f.box(end,y,-d/2,.13,.113,d+.14,frame)
    for(const z of [0,-d])f.beam(end,h+.07,z,end,h+.94,-d/2,.094,frame)
  }
}
function mansion(){
  const a=wing('terrace',[9830,16870.2],[9850,16870.2],11.2,8.65,2.42)
  hall(a.front,[-1.96,2.28,6.65],8.65)
  hall(a.right,[-3.57,0,3.57],8.65)
  hall(a.left,[-4.34],8.65)
  for(const x of [.15,3.85]){
    a.left.block(x,1.375,3.12,2.75)
    a.left.bay({id:'west-bay-'+x,x,width:3.12,frontWidth:2.61,projection:2.75,
      joinery:'square',base:-1.17,top:7.47,tiers:[{y:2.2,height:2.61},{y:6.15,height:2.08}],
      lights:3,returnLights:3,courses:[4.22,7.47]})
  }
  for(const x of [-6.29,5.35])stack(a.front,x,11,-5.6,4,brick)
  const b=wing('west',[9830,16859],[9836,16859],9,10.14,.49)
  hall(b.rear,[0],10.14)
  hall(b.left,[-2.36,2.26],10.14)
  for(const f of [b.front,b.rear,b.left,b.right]){
    const n=Math.round(f.w/1.53)
    for(let i=0;i<n;i++)f.box(f.w*((i+.5)/n-.5),11.01,0,.81,.58,.29,stone)
  }
  const e=wing('east',[9836,16859],[9852.4,16859],6.2,7.65,2.07)
  hall(e.rear,[-5.7,-1.8,1.8,5.7],7.65)
  hall(e.right,[0],7.65)
  stack(e.front,3.7,9.73,-3.1,3,brick)
  const p=wing('porch',[9831.55,16872.64],[9835.82,16872.64],2.44,8.07,.58)
  p.front.door({id:'entry',width:1.91,height:2.91,paired:true,kind:'boarded',fanlight:'square',fanHeight:.53})
  p.front.opening({id:'oriel',x:0,y:5.88,width:2.02,height:2.69,kind:'pointed',lights:3,bars:1})
  for(const f of [p.left,p.right])f.opening({id:'side',x:0,y:2.16,width:.82,height:2.32,kind:'pointed',lights:1})
  for(const k of sides){
    p.front.box(1.92*k,3.89,.14,.44,9.2,.58,stone)
    p.front.box(1.92*k,8.52,.14,.55,.24,.72,lime)
  }
  glasshouse('conservatory',run(9831.56,16877.72,9835.8,16877.72),5.08,3.27,true)
  glasshouse('garden-south',run(9889.3,16919.9,9907.9,16921.4),3.28,1.97)
  glasshouse('garden-north',run(9894.53,16912.83,9908.37,16913.17),3.79,2.13)
  wall(9910.5,16912.6,9909.88,16920.4,2.08,masonry)
  // C19 outbuilding on the north side of the college (NHLE 1181912).
  // Length from the OS hatching, roof form and joinery inferred.
  const shed=streetRange({...estate,id:'wallingford/castle/garden-store',from:[9916,16900.12],to:[9909.7,16899.73],
    depth:4.06,eaves:2.61,wall:material('brick',red),roof:{rise:.94,cover:slate},gableEnds:[-1]})
  shed.front.door({id:'garden',width:1.55,height:2.17,x:1.23,kind:'boarded',paint:'#3b4739'})
  shed.front.opening({id:'light',x:-1.74,y:1.49,width:1.76,height:1.13,kind:'casement',lights:3})
  shed.ends[-1].opening({id:'end',x:0,y:1.59,width:1.38,height:1.12,kind:'casement',lights:2})
  // The gravel sweep reaches the west face, leaving the lawn open
  // between the house and the college arch.
  a.left.door({id:'garden',x:-2.46,width:1.11,height:2.67,paint:'#453327',sill:gradedSill(a.left,-2.46,1.11)})
}

// Nos. 24 and 25 and the farm court. Appraisal, Appendix A p.23,
// compared with EA 1 m DSM. Avoid the later domestic barn conversions.
function lights(f,x,y,w=1.34,kind='square'){
  f.opening({id:x+'-'+y,x,y,width:w,height:1.59,kind,lights:2,bars:1,rows:4})
}
function gatehouses(){
  const {front,rear}=streetRange({...estate,id:'wallingford/castle/north-lodge',
    from:[9754.3,16751.8],to:[9753.07,16762.18],depth:6.39,eaves:5.31,wall:cream,roof:{rise:2.86,cover:slate}})
  for(const k of sides){
    const x=k*2.86
    lights(front,x,1.63)
    lights(rear,x,1.65)
    lights(rear,x,4.3)
    crossGable(front,'dormer-'+k,{x,width:2.13,eaves:5.29,rise:1.26,depth:1.65,wall:cream,cover:slate,z:.12})
    lights(front,x,4.31)
    stack(front,k*4.09,8.21,-3.19,2,brick)
  }
  front.door({id:'entry',width:1.05,height:2.26,paint:'#33413a'})
  crossGable(front,'canopy',{x:0,width:2.05,eaves:2.5,rise:1.15,depth:1.17,wall:cream,cover:slate,z:1.17})
  for(const k of sides)front.beam(k*.83,1.81,.04,k*.83,2.5,.94,.105,'#514537')

  const lodge=streetRange({...estate,id:'wallingford/castle/lodge',from:[9744.22,16815.46],to:[9754.6,16816.66],
    depth:5.61,eaves:4.72,wall:cream,roof:{rise:3.31,cover:slate},gableEnds:sides})
  const west=lodge.ends[-1]
  west.block(0,.39,3.19,.78)
  west.bay({id:'mullioned',width:3.19,projection:.78,joinery:'square',lights:3,base:-.46,y:1.67,height:1.77,top:2.68})
  west.box(0,2.99,.42,3.57,.13,1.34,slate,0,0,.56)
  lights(west,0,5.84,1.45)
  west.box(0,6.75,.08,1.83,.14,.27,lime)
  for(const k of sides)west.box(k*.85,6.59,.08,.12,.41,.27,lime)
  stack(lodge.front,1.7,8.07,-2.8,2,stone)
  for(const x of [-2.58,1.3,3.78])lights(lodge.rear,x,1.67)
  lights(lodge.ends[1],0,4.74)
  const entry=hippedRange({...estate,id:'wallingford/castle/lodge-entry',
    from:[9743.94,16818.32],to:[9749.5,16818.96],depth:2.8,eaves:2.91,wall:masonry,roof:{rise:.52,cover:slate}})
  entry.left.door({id:'lodge',width:1.07,height:2.22,paint:'#304039'})
  lights(entry.front,1.12,1.54)
  for(const b of [16804,16809.5]){
    const f=run(9745,b,9746,b)
    f.box(0,.91,0,.68,3.1,.68,masonry)
    f.box(0,2.49,0,.86,.22,.86,lime)
    f.obstacle(0,0,.7,.7)
  }
  wall(9745.5,16804,9749.2,16770,1.79,masonry)
  wall(9744,16818.4,9740.3,16853,1.83,masonry)
}

function farm(){
  const a=hippedRange({...estate,id:'wallingford/court/9778-16780',from:[9783.5,16783],to:[9784.81,16767.6],
    depth:5.04,eaves:4.17,wall:masonry,roof:{rise:2.26,cover:slate}})
  a.front.door({id:'coach',x:-2.72,width:3.54,height:3.33,paired:true,kind:'boarded'})
  a.front.door({id:'yard',x:1.42,width:1.38,height:2.34,kind:'boarded'})
  lights(a.front,4.9,1.83)
  for(const x of [-4.84,3.41])lights(a.rear,x,2.18)
  const barn=hippedRange({...estate,id:'wallingford/court/9791-16803',from:[9791.22,16790.5],to:[9790.86,16800.15],
    depth:11.88,eaves:4.53,wall:masonry,roof:{rise:2.79,cover:tile}})
  barn.front.door({id:'barn',x:0,width:3.06,height:3.75,paired:true,kind:'boarded'})
  for(const x of [-4.61,-1.71,1.71,4.61])barn.front.box(x,2.04,.04,.35,4.84,.19,brick)
  for(const e of [barn.right,barn.rear])for(const x of [-2.65,2.65])
    e.opening({id:'vent-'+x,x,y:3.41,width:.53,height:.77,kind:'fixed',lights:1})
  const cottage=streetRange({...estate,id:'wallingford/court/9791-16791',
    from:[9792.06,16778.25],to:[9791.24,16790.27],depth:7.04,eaves:4.87,wall:masonry,
    roof:{rise:3.24,cover:tile},gableEnds:[-1]})
  for(const y of [1.72,5.98])lights(cottage.ends[-1],0,y,1.38,'pointed')
  for(const x of [-3.64,2.68]){
    lights(cottage.front,x,1.68)
    brickHead(cottage.front,x,2.49,1.34)
    lights(cottage.rear,-x,1.68)
  }
  const dormer=crossGable(cottage.front,'dormer',{x:2.68,width:2.15,eaves:4.86,rise:1.33,depth:1.94,wall:masonry,cover:tile,z:.15})
  dormer.opening({id:'loft',kind:'pointed',lights:2,x:0,y:5.25,width:.78,height:.72})
  cottage.front.door({id:'door',x:-.54,width:1.1,height:2.15,paint:'#4a5141'})
  stack(cottage.front,-1.97,8,-3.51,2,brick)
  wall(9783.5,16783,9783.37,16785.72,1.91,masonry)
  wall(9783.12,16789.8,9783,16792,1.91,masonry)
  wall(9783,16792,9791.1,16793,1.91,masonry)
  wall(9790.86,16800.15,9774,16799.37,1.79,masonry)
  path([[9740,16806],[9763,16806],[9781,16810],[9801,16829],[9815,16844],[9824,16853],[9824,16867],
    [9824,16878],[9844,16885],[9864,16891],[9884,16891]],2.67)
  path([[9747,16767],[9780,16763],[9785,16765],[9806,16781],[9824,16801],[9847,16825],
    [9884,16848],[9918,16865],[9936,16880],[9950,16883]],4.3)
  path([[9824,16801],[9828,16762],[9837,16748],[9894,16729],[9935,16710],[9976,16719],
    [10011,16732],[10027,16753],[10002,16803],[9974,16852],[9971,16868],[9989,16877],[10017,16886]],2.4)
  path([[9824,16862.24],[9830,16862.24]],1.67)
  path([[9833.68,16877.72],[9833.68,16881.6]],1.93)
  path([[9789,16769],[9787,16786],[9780,16789]],2.8)
}

// Castle Street, meeting house court, Park Farm and the south side of
// Bear Lane. Leave the graveyard, gates and the All Hallows site open.
const rows=[
 [9725,16998,9725,16980,9,7.8,5,red],
 [9725,16980,9725,16968,7.3,6.1,4,lime],
 [9725,16962,9726,16940,5.6,5.4,7,red],
 [9726,16940,9727,16913,7.5,5.7,8,lime],
 [9727,16913,9728,16899,6.4,6.2,4,red],
 [9728,16899,9728,16880,8,6,6,red],
 [9728,16880,9729,16853,7.6,5.2,7,lime],
 [9700,16860,9720,16860,5.2,4.5,5,red],
 [9736,16941,9736,16967,12,6,8,red],
 [9745,16940,9760,16942,7.5,5.2,4,red],
 [9760,16934,9769,16935,10,5.7,3,lime],
 [9821,16948,9838,16956,4.3,4.7,5,red],
 [9698,16974,9707,16974,5,4.8,4,red],
 [9680,16965,9700,16963,4,4.3,4,lime],
 [9718,16798,9729,16799,10,6.1,3,red],
 [9716.5,16807,9728,16808,7.1,5.2,4,red],
 [9735,16686,9755,16686,6,4.8,6,lime],
 [9660,16694,9673,16694,4.8,4.7,3,red]
]
// SU6089 and SU6188, 25-inch mosaic. Separate the roofed ranges from
// the open folds. Barn doors face the yards by inference. The southern
// enclosure continues beyond the edge of the registered sheet.
const courts=[
 [9434,16658,9434,16645,8,4.1],
 [9426,16674,9460,16672,12.4,5.2],
 [9432,16674,9432,16690,6,3.5],
 [9460.5,16659,9461,16683,4.5,3.4],
 [9499,16641,9498,16625,8,4.2],
 [9499,16630,9526,16628,5,3.6],
 [9520,16629,9520,16636,3,3],
 [9677,16619,9686,16620,4,3.3],
 [9701,16640,9703,16658,7.4,4.3],
 [9709,16641,9710,16651,3,3.2],
 [9736,16666,9746,16666,5,3.4],
 [9749,16787,9759,16788,5,3.6],
 [9769,16791,9773,16791,5,3],

 [9704,16863,9704,16881,4,3.8],
 [9719,16889,9713,16889,3.8,3],
 [9719,16882,9713,16882,3,3.4],
 [9719,16917,9719,16906,3.9,3.5],
 [9709.5,16921,9715,16921,7,3.6],
 [9709,16930,9715,16930,8.8,4],
 [9709,16940,9718,16940,4.7,3.5],
 [9712,16944,9712,16959,3,3.3],
 [9719,16958,9719,16954.5,3.8,3.2],
 [9748,16944,9759,16945,3.6,3.8],
 [9809,16953,9814,16952,4,3.2],
 [9843,16958,9849,16961,3.2,4.6],
 [9860,16963,9865,16965,3.05,3.9],
 [9996,17937,10003,17940,4.5,3.2],
 [10009,17918,10017,17921,4.5,3.2],
 [10034,17936,10029,17951,10,5.2],
 [10025,17950,10019,17970,4.7,3.6],
 [10056.5,17932,10085,17940.5,5.4,4.4],
 [10085,17940.6,10082,17948,5,3.5],
 [10081,17948,10070,17968,9.6,5.2],
 [10050,17949,10047,17958,6,3.6],
 [10040,17953,10047,17956,2,2.7],
 [10036,17965,10034,17970,3,3],
 [10024,17991,10041,17994,8.4,4.1],
 [10015,17985,10022,17987,6,3.4],
 [9992,17974,9998,17976,4,3],
 [10000,17976,10004,17978,3.6,2.9],
 [10007,17979,10010,17980,3.5,3]
]
function outbuildings(){
  for(const [a,b,A,B,depth,eaves] of courts){
    const {front:f}=streetRange({id:'wallingford/court/'+a+'-'+b,period:1905,source,inferred,
      from:[a,b],to:[A,B],depth,eaves,wall:material('brick',red),
      roof:{rise:Math.min(depth*.34,3.6),cover:eaves>4?tile:slate}})
    const n=Math.ceil(f.w/6)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i%3===0)f.door({id:'yard-'+i,x,width:Math.min(f.w/n-.6,eaves>4?3.2:1.6),
        height:eaves-.55,paired:true,kind:'boarded'})
      else f.opening({kind:'sash',id:'light-'+i,x,y:eaves*.59,width:1.25,height:1,lights:3,bars:1})
    }
  }
}
export function wallingfordCastle(g){
  wallingfordRuins()
  mansion()
  gatehouses()
  farm()
  outbuildings()
  for(const [a,b,A,B,depth,eaves,bays,c] of rows){
    streetHouse({id:'wallingford/castle-street/'+a+'-'+b,period:1905,source,inferred,
      from:[a,b],to:[A,B],depth,eaves,bays,storeys:eaves>7?[sash,sash]:[sash],
      wall:material(c===red?'brick':'render',c),rooms:{bays,entrance:Math.floor(bays/2)},
      roof:{...slateRoof,cover:c===red?slate:tile,parapet:false,rise:Math.min(3,depth*.36),chimney:brick}})
  }
  parcel([[9455,16704],[9500,16685],[9634,16679],[9655,16834],[9680,16904],[9590,16993],[9440,16976]],pasture)
  parcel([[9418,17043],[9482,17044],[9489,17164],[9514,17372],[9422,17358],[9412,17255]],pasture)
  parcel([[9788,16693],[9984,16736],[10019,16770],[9967,16880],[9902,16932],[9808,16902]],lawn)
  // Taunt POX0119877–8 (1890), POX0204050 (1911). High standards,
  // coppice and low screens around the broken College walls. Keep the
  // view through the arch and the sightline to the three lights.
  for(const [a,b,h] of [[9887,16884,9],[9894,16887,6],[9883,16902,8.5],[9906,16888,8.1],
    [9915,16893,16],[9925,16906,9],[9920,16917,8],[9871,16874,12],[9866,16858,8.4],
    [9821,16838,10],[9856,16838,9],[9862,16836,7],[9816,16870,8]])gardenTree(g,a,b,h)
  for(const [a,b,h] of [[9891,16883,3.7],[9895,16884,2.6],[9893,16885,2.1],
    [9890,16900,1.8],[9891,16902,2.1],[9892,16904,1.7],[9894,16902,1.3],
    [9902,16889,1.7],[9904,16887,2.7],[9905,16889,2.3],[9907,16889,1.6],
    [9911,16894,2.8],[9913,16894,2.2],[9917,16894,2.9],[9918,16895,1.6],
    [9904,16906,1.8],[9906,16907,2.6],[9907,16906,2],[9910,16907,2.3],
    [9911,16907,3.4],[9913,16907,2.1],[9917,16908,2.6],[9919,16905,3.1],
    [9921,16906,1.8],[9922,16908,2.4],[9918,16910,1.6]])shrub(g,a,b,h)
  // SU6089NE tree symbols along the dry moat, round the mound and
  // down the old approach. SODC appraisal (2018), Castle character
  // area, identifies the planted C19 landscape. Heights and undergrowth
  // inferred. Leave the central bailey and the meadow views open.
  for(const [a,b,h] of [[9777,16690,14],[9797,16696,12],[9805,16708,9],
    [9841,16691,13],[9855,16703,10],[9871,16675,11],[9903,16688,14],
    [9931,16698,11],[9944,16702,13],[9972,16694,14],[9994,16699,9],
    [10014,16698,12],[10040,16715,12],[10058,16706,11],[10070,16694,16],
    [10107,16694,11],[10095,16727,13],[10083,16764,10],[10055,16802,12],
    [10045,16839,15],[10023,16849,11],[9997,16847,9],[9976,16820,12],
    [9958,16816,15],[9947,16811,11],[9937,16826,12],[9929,16846,16],
    [9938,16856,14],[9952,16872,9],[9966,16875,12],[9973,16864,10],
    [9919,16821,10],[9894,16834,12],[9878,16827,14],[9870,16810,11],
    [9853,16796,12],[9860,16761,14],[9871,16763,9],[9888,16786,11],
    [9900,16765,12],[9908,16771,10],[9831,16785,13],[9813,16734,14],
    [9806,16764,13],[9760,16790,12],[9772,16827,14],[9798,16838,10],
    [9748,16834,11],[9750,16856,13],[9780,16881,14],[9772,16893,10],
    [9757,16900,12],[9816,16919,10],[9871,16923,8],[9901,16929,10]])
    gardenTree(g,a,b,h)
  for(const [a,b,h] of [[9819,16843,2.4],[9816,16848,3],[9819,16850,2.3],
    [9818,16869,2.9],[9820,16871,1.7],[9822,16872,1.4],[9856,16869,2.1],
    [9857,16868,2.7],[9859,16865,2.2],[9860,16863,1.8],[9857,16872,1.5],
    [9863,16880,1.8],[9865,16879,2.1],[9870,16877,1.5],[9874,16874,2.8],
    [9956,16722,2.3],[9959,16722,1.8],[9964,16720,3.2],[9965,16718,2],
    [10027,16790,2.2],[10028,16787,2.7],[10022,16794,2.1]])shrub(g,a,b,h)
  path([[9441,17021],[9446,17143],[9464,17201],[9489,17341],[9513,17393]],1.6)
  for(const [a,b,A,B,n] of [[9448,16730,9431,16941,13],[9450,16718,9630,16684,12],
    [9635,16697,9660,16838,10],[9658,16857,9561,16981,8],[9411,17064,9419,17330,17],
    [9423,17355,9540,17377,11],[9790,16708,9794,16750,4],[9787,16817,9792,16834,3],[9801,16843,9811,16897,5],[9846,16734,9920,16705,8],
    [9952,16706,10019,16734,7],[10022,16752,9979,16841,10],[9916,16838,9946,16827,4],
    [9949,16862,9965,16848,3],[9851,16897,9882,16909,4],[9770,16718,9779,16755,4]]){
    for(let i=0;i<n;i++){
      const t=i/(n-1)
      tree(g,a+(A-a)*t+2*Math.sin(i*4),b+(B-b)*t+2*Math.cos(i*5),12+3*Math.sin(i*2+a))
    }
  }
}
