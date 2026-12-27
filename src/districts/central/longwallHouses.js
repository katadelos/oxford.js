import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {throughRange} from '../../architecture/passage.js'
import {crossGable} from '../../architecture/gable.js'
import {run,face,gradedSill,groundLevel,stack,sides,pitch,pediment} from '../../architecture/range.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'

const render=tint=>material('render',tint)
const red=material('brick','#935b48'),brick=material('brick','#a36b50'),stone=material('rubble','#b9a588')
const dress=material('ashlar','#c6b396'),lime=render('#d2c5a9'),cream='#e0d8c9'
const slate='#55575a',tile='#7c4f3b',iron='#353734',oak='#554034',green='#354a40',oxblood='#693434'
const reference='OS 25-inch east, 1876 plots in Oxford History, Long Wall Street. '
const north='Minn POX0104540, POX0104539, POX0104541 (1913), Oxford History nos. 9–17, Kelly’s 1911 p.243.'
const south='POX0104546 (1899) and Minn POX0104538 (1913), Oxford History nos. 1–8.'
const bend='Minn POX0103838 (1907), POX0116734 (1900), Oxford Archaeology OXMO17 §§1.3.18–22.'
function plot(id,from,to,depth,eaves,rise,wall,source=north,cover=slate){
  return {id,period:1907,from,to,depth,eaves,wall,roof:{kind:'pitched',cover,rise},
    source:reference+source,inferred:'Window sizes between views, hidden roofs, service doors, back rooms and paint.'}
}
function light(f,id,x,y,width,height,lights=3,rows=4,trim=cream,kind='sash'){
  f.opening({id,kind,x,y,width,height,lights,rows,trim:material('paint',trim)})
}
function door(f,x,paint,width=.99,height=2.22,fanHeight=.31,id='door',kind='panelled'){
  const sill=gradedSill(f,x,width,.122)
  f.door({id,x,sill,width,height,paint,trim:cream,kind,paired:width>1.42,fanHeight,
    fanlight:fanHeight>.51?'round':fanHeight?'square':null})
  f.box(x,sill-.117,.144,width+.217,.21,.469,dress)
}
function shutters(host,x,y,w,h,c){
  const f=retain(host,'shutters'),paint=material('paint',c)
  for(const k of sides){
    const u=x+k*(w/2+.298)
    f.box(u,y,.063,.471,h,.089,paint)
    for(const t of sides)f.box(u,y+t*h*.23,.117,.367,h*.383,.04,paint)
    for(const t of sides)f.box(u-k*.18,y+t*h*.37,.145,.142,.048,.038,iron)
  }
}
function rain(f,h,x=f.w/2-.16){
  gutter(f,{path:[[-f.w/2,h-.089,.07],[f.w/2,h-.089,.07]]})
  if(x===null)return
  const foot=groundLevel(f,x)
  downpipe(f,{head:false,radius:.047,path:[[x,h-.117,.174],[x,h-.38,.174],[x,h-.53,.101],
    [x,foot+.23,.101],[x,foot+.097,.251]]})
}
function plinth(f,h=.5,wall=dress){
  f.course({y:(h-.29)/2,height:h+.29,z:.021,depth:.106,material:wall})
}
function back(f,axes,levels,entry){
  for(const [i,x] of axes.entries()){
    for(const [j,y] of levels.entries()){
      if(!j&&i===entry)door(f,x,oak,.91,2.07,0,'yard','boarded')
      else light(f,'yard-'+i+'-'+j,x,y,1.051,j===2?1.13:1.39,2,j===2?2:4)
    }
  }
}
function wall(a,b,A,B,h,c=stone){
  const f=run(a,b,A,B)
  f.box(0,h/2-.43,0,f.w+.086,h+.86,.44,c)
  f.box(0,h,0,f.w+.124,.153,.54,dress)
  f.obstacle(0,0,f.w,.45)
}
// Both ends, beams and wheel guards follow the carriage axis.
function passage(spec,x,width,height,paint){
  const s=run(...spec.from,...spec.to),{depth,eaves,wall,roof}=spec
  const {ends:[front,rear]}=throughRange(s,spec,{id:'passage',x,width,height,lintel:paint})
  pitch(s,0,eaves,-depth/2,s.w,depth,roof.rise,roof.cover,wall)
  s.footprint(x,-depth/2,width,depth)
  s.box(x,height-.03,-depth/2,width,.068,depth,render('#c7bca6'))
  for(const z of [-.18,-depth*.5,.18-depth])s.box(x,height-.117,z,width,.157,.205,paint)
  for(const k of sides){
    const a=x+k*(width/2-.045)
    s.box(a,height/2-.06,-.079,.092,height-.07,.216,paint)
    s.box(a,.137,-.091,.156,.662,.299,dress)
    s.obstacle(a,-.091,.156,.299)
  }
  return {front:front.upper,rear:rear.upper,rooms:front.flanks,yard:rear.flanks}
}
function service(id,from,to,depth,eaves,rise,wall,axes,access,source=north,cover=tile){
  const {front}=streetRange(plot(id,from,to,depth,eaves,rise,wall,source,cover))
  for(const [i,x] of axes.entries()){
    if(i===access)door(front,x,oak,Math.min(1.45,front.w*.417),2.094,0,'service','boarded')
    else light(front,'room-'+i,x,1.48,1.089,1.201,2,3,cream,'casement')
    if(eaves>4.4)light(front,'loft-'+i,x,eaves-1.014,.98,1.012,2,2,cream,'casement')
  }
  rain(front,eaves,null)
  return front
}
function basket(host,x,y,w){
  const f=retain(host,'window-guard')
  f.box(x,y,.219,w,.059,.44,iron)
  for(const z of [.067,.416])f.box(x,y+.34,z,w,.037,.039,iron)
  for(const k of sides){
    f.box(x+k*w/2,y+.34,.238,.042,.039,.389,iron)
    f.beam(x+k*w*.35,y-.25,.018,x+k*w*.35,y,.383,.048,iron)
  }
  for(let j=-4;j<=4;j++)f.box(x+j*w/8,y+.176,.416,.024,.337,.024,iron)
}

export function longwallLodgings(){
  const beds=[164.47,160.48,156.507,152.616,149.136]
  const houses=['longwall/9','longwall/10','longwall/11','longwall/12']
  for(const [i,id] of houses.entries()){
    const from=[960.055,beds[i]],to=[960.055,beds[i+1]]
    const {front:f,rear}=streetRange(plot(id,from,to,10.721,8.172,1.381,
      render(['#d5c9b7','#c9c1b1','#cfc29e','#b4bcb6'][i])))
    const k=i%2?-1:1,c=i<2?oxblood:green
    const entry=k*(.742-f.w/2),window=k*.552
    door(f,entry,c,.832,2.18,.37)
    light(f,'parlour',window,1.593,1.149,1.411)
    shutters(f,window,1.593,1.149,1.453,c)
    plinth(f,.431)
    f.box(0,2.919,.066,f.w,.155,.214,cream)
    light(f,'chamber',0,4.282,1.219,1.844)
    f.box(0,5.329,.089,1.493,.145,.263,cream)
    light(f,'garret',0,6.981,1.144,1.265,2,4)
    basket(f,0,3.238,1.618)
    rain(f,8.172,i%2?null:f.w/2-.126)
    if(i%2)stack(f,-f.w/2+.376,9.38,-5.36,4,red)
    door(rear,-entry,oak,.853,2.03,0,'yard','boarded')
    light(rear,'scullery',-window,1.54,1.08,1.28,2)
    light(rear,'bed',0,4.56,1.012,1.48,2)
    light(rear,'attic',0,6.94,.891,1.07,2,2)
    rain(rear,8.172,i%2?.16-rear.w/2:null)
    wall(932.25,to[1],949.38,to[1],1.493,brick)
    service(id+'-washhouse',[946.26,from[1]-.227],[946.26,to[1]+.224],5.362,2.841,1.102,red,
      [-.717,.737],k===1?0:1)
  }
  const a=[960.055,149.136],b=[960.117,143.183],c=[960.204,135.355],d=[960.52,122.919]
  const thirteen=streetRange(plot('longwall/13',a,b,7.811,8.226,1.632,render('#959877')))
  const f=thirteen.front
  for(const [i,y] of [1.615,4.318,7.052].entries())light(f,'broad-'+i,-.607,y,1.862,i===2?1.128:1.767,4)
  door(f,1.957,green,.928)
  pediment(f,1.957,2.77,1.52,.405,cream)
  plinth(f)
  rain(f,8.226,-2.69)
  back(thirteen.rear,[-1.61,1.48],[1.61,4.28,7.06],0)
  stack(f,2.063,9.63,-3.93,3,red)
  const gate=passage(plot('longwall/14',b,c,7.877,8.212,1.65,render('#c2bcb0')),-1.795,3.402,2.701,green)
  const hall=gate.rooms[1]
  light(hall,'parlour',-.234,1.624,1.126,1.52)
  shutters(hall,-.234,1.624,1.126,1.547,green)
  plinth(hall)
  door(gate.yard[1],.55,oak,.94,2.03,0,'service','boarded')
  for(const x of [-1.884,1.682])for(const [i,y] of [4.328,7.045].entries()){
    light(gate.front,'room-'+x+'-'+i,x,y,1.201,i?1.173:1.644)
    light(gate.rear,'back-'+x+'-'+i,-x,y,1.07,i?1.12:1.49,2)
  }
  rain(gate.front,8.212)
  gate.front.box(0,2.808,.124,gate.front.w,.22,.367,green)
  // No. 15 had a second yard, distinct from the broad stable entry.
  const bindery=passage(plot('longwall/15',c,d,7.762,8.108,1.862,render('#c0ae91')),1.426,3.06,2.712,oak)
  for(const x of [-4.63,-1.862,1.089,4.405]){
    for(const [i,y] of [4.336,6.986].entries()){
      light(bindery.front,'room-'+x+'-'+i,x,y,1.253,i?1.196:1.775)
      light(bindery.rear,'rear-'+x+'-'+i,-x,y,1.141,i?1.12:1.56,2)
    }
    if(x<0){
      const room=bindery.rooms[-1],u=x+(bindery.front.w-room.w)/2
      light(room,'lower-'+x,u,1.624,1.298,1.482)
      shutters(room,u,1.624,1.298,1.49,green)
    }
  }
  door(bindery.rooms[1],0,oak,.99,2.056,.292)
  door(bindery.yard[-1],1.27,oak,1.03,2.07,0,'service','boarded')
  rain(bindery.front,8.108)
  for(const k of sides)stack(bindery.front,k*3.94,9.89,-3.88,3,red)
  service('longwall/13-store',[945.637,148.892],[945.637,144.82],13.213,4.865,1.576,lime,[-1,1],1)
  service('longwall/14-stalls',[944.936,144.82],[944.936,133.217],12.597,3.21,1.411,red,[-4,0,4],1)
  service('longwall/14-south',[952.327,143.965],[952.327,141.635],5.162,3.699,.926,lime,[0],0)
  service('longwall/14-north',[952.251,138.428],[952.251,135.724],5.094,3.218,1.102,brick,[0],0)
  service('longwall/15-yard',[933.218,127.076],[952.785,127.113],4.126,5.184,1.433,red,[-7.67,-3.64,.47,4.03,7.92],3)
}

// POX0104539, looking back south. A high blank workshop wall with
// one opening, followed by the paired three-storey houses, outer doors.
export function longwallNorth(){
  const a=[960.52,122.919],b=[960.817,104.36],c=[960.914,99.866],d=[961.09,94.518]
  const work=streetRange(plot('longwall/bindery',a,b,7.29,5.214,2.329,render('#b8a585')))
  const link=passage(plot('longwall/binders-entry',b,c,7.293,5.221,2.322,brick),0,3.366,3.14,oak)
  const store=streetRange(plot('longwall/store',c,d,7.609,5.349,2.214,lime))
  for(const [f,h] of [[work.front,5.214],[link.front,5.221],[store.front,5.349]])rain(f,h,f===link.front?null:f.w/2-.152)
  plinth(work.front,.44)
  for(const [i,x] of [-7.42,-3.71,0,3.71,7.42].entries()){
    const f=work.rear
    if(i===2)door(f,x,oak,2.34,2.41,0,'goods','boarded')
    else light(f,'bench-'+i,x,1.67,2.13,1.47,4,3,iron,'fixed')
    light(f,'loft-'+i,x,3.97,2.07,1.48,4,3,iron,'casement')
  }
  light(link.rear,'store',0,4.15,1.34,1.27,2,3)
  back(store.rear,[-1.32,1.32],[1.54,3.93],0)
  service('longwall/yard-west',[938.47,122.911],[938.76,95.206],5.72,4.654,1.734,brick,[-11,-7.54,-2.93,0,4.23,7.94,11.61],2)
  service('longwall/garden-west',[938.76,95.206],[939.36,71.27],4.694,4.654,1.734,stone,[-9.14,-5.34,.17,4.19,8.72],3)
  service('longwall/yard-south',[952.773,122.956],[952.788,117.242],10.972,4.654,1.734,red,[-1.48,1.48],1)
  for(const [id,k,from,to] of [
    ['longwall/16',-1,d,[961.09,87.098]],['longwall/17',1,[961.09,87.098],[961.09,79.716]]
  ]){
    const {front:f,rear}=streetRange(plot(id,from,to,10.96,8.35,2.429,lime))
    door(f,2.62*k,green,.943,2.22,.392)
    light(f,'parlour',-.96*k,1.67,1.332,1.794)
    for(const x of [-1.82,1.82]){
      light(f,'room-'+x,x,4.46,1.24,1.86)
      light(f,'garret-'+x,x,7.13,1.09,1.37,2)
    }
    back(rear,[-1.62,1.62],[1.61,4.4,7.1],k>0?0:1)
    plinth(f)
    rain(f,8.35,3.46*k)
    if(k<0)stack(f,f.w/2,10.53,-5.48,4,red)
  }
  wall(938.74,95.19,952.731,95.19,2.33)
  const lean=streetRange(plot('longwall/garden-shed',[961.09,79.716],[960.2,66.291],4.355,3.021,1.563,stone))
  back(lean.rear,[-4.42,-.49,3.31],[1.45],1)
  rain(lean.front,3.021)
  wall(939.007,71.221,956.341,73.535,2.677)
  wall(960.2,66.291,956.519,56.551,2.814)
  // The party wall turns through half the change in street bearing.
  // Share its rake all the way to the backyard of the shorter house.
  const corner=[[956.519,56.551],[951.155,47.278],[948.435,43.958],[945.715,40.638]]
  const {front:f,rear}=mitredRange({...plot('longwall/18',corner[0],corner[1],10.094,7.739,2.114,dress),next:corner[2]})
  f.box(0,3.814,.076,f.w,.256,.26,lime)
  plinth(f,.83)
  for(const x of [-3.127,0,3.127]){
    light(f,'upper-'+x,x,5.769,1.374,2.247)
    if(x<2){
      light(f,'room-'+x,x,2.212,1.261,2.064)
      basket(f,x,1.054,1.48)
      light(f,'cellar-'+x,x,.47,.83,.368,4,1,iron,'fixed')
    }
  }
  door(f,3.144,green,1.296,2.443,.718)
  back(rear,[-3.127,0,3.127],[1.88,5.4],0)
  rain(f,7.739,-4.99)
  for(const [i,id,k] of [[1,'longwall/19',1],[2,'longwall/20',-1]]){
    const spec=plot(id,corner[i],corner[i+1],8.521,8.576,1.33,render(k<0?'#d6c7b0':'#c3b4a3'))
    const {front,rear}=mitredRange({...spec,previous:corner[i-1],next:corner[i+2]})
    for(const y of [1.692,4.583,7.274])light(front,'sash-'+y,-k*.604,y,1.07,y<6?1.608:1.07)
    shutters(front,-k*.604,1.692,1.076,1.49,oxblood)
    door(front,k*1.408,oxblood,.925)
    front.box(0,8.59,0,front.w,.623,.356,lime)
    front.box(0,8.93,0,front.w,.106,.439,dress)
    back(rear,[-1.05,1.05],[1.55,4.52,7.21],k>0?0:1)
    if(k<0)stack(front,1.28,9.78,-4.26,3,red)
    rain(rear,8.576)
  }
}

// Bellamy's view north shows the pairs of narrow stone lights and
// the box that projects through both upper floors of Long Wall House.
export function longwallPlace(){
  const a=[956.236,234.14],b=[957.681,226.15]
  const {front:long,rear}=streetRange(plot('longwall/house',a,b,7.64,8.28,2.279,lime,south))
  for(const k of sides){
    crossGable(long,'gable-'+k,{x:k*2.03,eaves:8.28,width:4.054,rise:2.019,depth:3.95,wall:lime,cover:slate,coping:iron,z:.24})
  }
  for(const [i,y,h] of [[0,1.96,1.777],[1,4.974,1.92],[2,7.312,1.384]]){
    for(let j=0;j<4;j++)light(long,'stone-'+i+'-'+j,-3.041+j*.674,y,.36,h,1,4,oak,'casement')
  }
  door(long,1.269,oak,1.209,2.46,.407)
  long.bay({id:'library',x:2.03,width:3.72,projection:.587,lights:6,returnLights:0,joinery:'casement',
    rows:4,base:3.63,top:8.173,tiers:[{y:4.97,height:1.92},{y:7.31,height:1.36}],
    surround:oak,trim:oak,courses:[6.26],brackets:true})
  stack(long,.274,10.46,-3.82,3,red)
  back(rear,[-2.06,.1,2.13],[1.61,4.87,7.17],1)
  const pair=streetRange(plot('longwall/1-2',[958.61,223.22],[959.66,214.06],6.304,6.464,3.267,render('#c9aa77'),south))
  const f=pair.front
  const upper=projection(pair.model,'jetty',face(f,0,.481),{width:f.w,base:2.61,top:6.464,depth:.496,wall:render('#d2b17b')})
  upper.box(0,2.616,-.219,f.w,.18,.652,oak)
  const gable=crossGable(upper,'gable',{x:0,width:f.w,eaves:6.464,rise:3.683,depth:5.736,wall:render('#d2b17b'),cover:slate,coping:iron,z:.035})
  for(const k of sides){
    const x=k*1.943
    light(f,'room-'+k,x,1.41,1.302,1.282)
    shutters(f,x,1.41,1.302,1.415,green)
    light(upper,'room-'+k,x,4.633,1.59,1.613,3,4,iron)
    light(gable,'attic-'+k,k*1.66,7.437,1.066,1.024,2,3,iron,'casement')
  }
  for(const x of [-4.11,-1.11,1.11,4.11])f.beam(x,2.25,.05,x,2.55,.456,.126,oak)
  back(pair.rear,[-3.29,0,3.29],[1.6,4.55],1)
  const three=streetRange(plot('longwall/3',[959.42,214.06],[959.71,209.56],5.03,8.235,1.469,render('#d0b17f'),south))
  const rooms=projection(three.model,'jetty',face(three.front,0,.29),{width:three.front.w,base:2.838,top:8.235,depth:.301,wall:render('#d0b17f')})
  for(const k of sides){
    door(three.front,-1.14+k*.519,cream,.854,2.12,.267,'door-'+k)
    for(const y of [4.687,7.148])light(rooms,'room-'+k+'-'+y,k*1.014,y,1.071,y<6?1.56:1.131,2,4,iron)
  }
  light(three.front,'parlour',1.129,1.435,1.153,1.093,2)
  shutters(three.front,1.129,1.435,1.153,1.29,green)
  back(three.rear,[-1,1],[5.042,7.16])
  const four=streetRange(plot('longwall/4',[959.71,209.56],[960.034,205.92],5.138,8.268,1.541,render('#cabfa9'),south))
  door(four.front,.987,green,.869,2.212)
  for(const y of [1.658,4.638,7.21])light(four.front,'room-'+y,-.465,y,1.105,y<2?1.12:y<6?1.786:1.218,2,4,iron)
  stack(four.front,-1.05,9.61,-2.56,2,red)
  rain(four.front,8.268,-1.57)
  back(four.rear,[0],[5.03,7.04])
  const six=passage(plot('longwall/5-6',[960.034,205.92],[960.012,196.462],6.52,8.68,1.823,render('#d5c8b0'),south),3.722,1.37,2.746,green)
  const ground=six.rooms[-1]
  door(ground,-3.12,green,.836,2.052,.281)
  for(const x of [-1.46,2.04]){
    light(ground,'parlour-'+x,x,1.552,1.103,1.488)
    shutters(ground,x,1.552,1.103,1.51,green)
    light(ground,'vent-'+x,x,.261,.656,.219,3,1,iron,'fixed')
  }
  for(let i=0;i<7;i++)ground.course({y:.066+i*.391,z:.021,height:.375,depth:.098,material:dress})
  for(const x of [-3.22,-.775,1.649]){
    light(six.front,'room-'+x,x,4.574,1.083,1.761,3)
    six.front.box(x,5.589,.111,1.475,.13,.243,dress)
    light(six.rear,'bed-'+x,-x,4.42,1.06,1.39,2)
  }
  for(const x of [-3.22,-.775,1.649,3.471])light(six.front,'attic-'+x,x,7.456,1.048,1.236,2)
  back(six.yard[-1],[-2.51,.28,2.59],[1.49],1)
  stack(six.front,2.666,10.46,-3.26,3,red)
  rain(six.front,8.68,-4.57)
  const seven=streetRange(plot('longwall/7',[960.012,196.462],[960.019,190.079],10.492,8.67,2.027,render('#c3b9a3'),south))
  door(seven.front,-2.435,oak)
  light(seven.front,'parlour',.293,1.686,1.41,1.809)
  for(const x of [-1.636,1.188])for(const y of [4.733,7.437])light(seven.front,'room-'+x+'-'+y,x,y,y<6?1.283:1.017,y<6?1.799:1.239,2)
  back(seven.rear,[-1.62,1.48],[1.56,4.57,7.21],0)
  rain(seven.front,8.67)
  const eight=streetRange(plot('longwall/8',[960.019,190.079],[960.074,178.25],8.866,8.99,2.143,brick,south,tile))
  const h=eight.front
  h.box(0,9.192,.064,h.w,.746,.407,brick)
  h.box(0,8.852,.115,h.w,.16,.47,dress)
  for(const x of [-3.282,0,3.216])for(const y of [1.758,4.797,7.549]){
    if(!x&&y<2)continue
    light(h,'sash-'+x+'-'+y,x,y,x?1.898:1.041,y>6?1.312:1.683,x?5:3)
    if(x)for(const k of sides)h.box(x+k*.517,y,.025,.073,y>6?1.344:1.744,.16,cream)
  }
  door(h,0,cream,1.197,2.462,.601)
  plinth(h)
  back(eight.rear,[-4.22,-1.4,1.4,4.22],[1.74,4.75,7.44],1)
  for(const x of [-4.946,4.601])stack(h,x,11.05,-4.43,3,red)
  rain(eight.rear,8.99)

  // The three cottages face the foot of the narrow covered walk.
  for(const [i,z] of [195.09,198.39,201.69].entries()){
    const cottage=streetRange(plot('longwall/place-'+(i+1),[949.69,z+3.3],[949.69,z],3.872,4.553,1.746,lime,south,tile))
    const k=i===1?-1:1
    door(cottage.front,-k*.869,oak,.817,1.99,0,'door','boarded')
    light(cottage.front,'kitchen',k*.572,1.421,1.131,1.21,2,3,cream,'casement')
    light(cottage.front,'bed',k*.384,3.603,1.016,1.084,2,2,cream,'casement')
    rain(cottage.front,4.553,i===1?null:1.48)
    if(i!==1)stack(cottage.front,i?1.27:-1.27,6.03,-1.94,2,red)
  }
  service('longwall/place-end',[943.74,205.92],[945.84,206.06],4.823,5.641,1.963,red,[0],0,south)
  service('longwall/cottage',[943.88,219.47],[944.12,207.08],9.101,5.908,2.27,brick,[-4.45,-1.49,1.49,4.45],1,south,slate)
  // Nos 3 and 4 abut the low range. Its external door faces the shared yard.
  service('longwall/scullery',[952.992,206.528],[952.586,213.271],1.722,3.596,.931,red,[-2.128,.1,2.276],0,south)
  wall(934.14,219.52,958.889,224.565,1.948)
  wall(934.04,190.159,951.472,188.96,2.15)
}

// POX0119312 (1907–08). The bastion behind the low roofs on the
// left puts the photographed workshop inside the yard facing north.
// The later OS infill and the 1910 motor palace do not belong here.
// The old stable screen and vehicle entry position are conjectural.
export function longwallReturn(){
  const motor=bend+' Oxford Garage, POX0119312 (1907–08), workshop, lettering, boarded sheds.'
  const a=[945.715,40.638],b=[922.617,16.141]
  const {front:f,rear,rooms,yard}=passage(plot('longwall/livery',a,b,6.139,5.837,2.095,brick,motor,tile),0,4.39,3.245,oak)
  for(const k of sides){
    const room=rooms[k],inside=yard[k]
    plinth(room,.41)
    door(room,-k*5.52,green,1.06,2.19,.37)
    for(const x of [-3.3,1.11,4.59]){
      light(room,'lower-'+x,x*k,1.71,1.18,1.54,2,4)
      light(f,'loft-'+k+'-'+x,(x+9.515)*k,4.398,1.46,1.44,3,3,oak,'casement')
    }
    for(const [i,x] of [-4.92,0,4.92].entries()){
      door(inside,x,oak,3.58,2.79,0,'stall-'+i,'boarded')
      light(rear,'hay-'+k+'-'+i,x+k*9.515,4.49,1.51,1.27,3,3,oak,'casement')
    }
  }
  light(f,'central',0,4.52,2.17,1.46,4,3,oak,'fixed')
  f.box(0,3.42,.092,f.w,.23,.26,dress)
  rain(f,5.837)
  rain(rear,5.837)
  rooms[1].box(rooms[1].w/2-1.064,1.271,.099,.421,.794,.259,'#9a3828')
  rooms[1].box(rooms[1].w/2-1.064,1.486,.241,.317,.061,.048,iron)
  const shop=streetRange(plot('longwall/oxford-garage',[927.61,46.179],[908.982,44.504],9.388,5.57,2.339,
    material('wood','#554435'),motor))
  const workshop=shop.front
  for(const [i,x] of [-6.87,-2.31,2.31,6.87].entries()){
    light(workshop,'upper-'+i,x,4.39,4.166,1.832,7,4,cream,'fixed')
    if(i!==1)light(workshop,'bench-'+i,x,1.655,3.73,1.92,6,4,cream,'fixed')
    else door(workshop,x,oak,3.96,2.64,0,'workshop','boarded')
    workshop.box(x-2.28,2.76,.106,.149,5.52,.238,oak)
  }
  workshop.sign('THE OXFORD GARAGE',-4.56,3.11,.174,7.28,.484,oak,cream)
  workshop.sign('MORRIS',2.28,3.11,.174,4.36,.611,oak,cream)
  workshop.box(-4.56,2.79,.635,9.41,.099,1.332,slate,0,0,.18)
  rain(workshop,5.57)
  const low=streetRange(plot('longwall/motor-shed',[937.154,49.991],[930.84,46.427],7.28,3.159,1.534,material('wood','#756048'),motor))
  door(low.front,-1.52,oak,3.51,2.58,0,'shed','boarded')
  light(low.front,'bench',1.8,2.23,2.514,.794,4,2,cream,'fixed')
  rain(low.front,3.159)
  service('longwall/rear-shed',[943.91,56.074],[938.204,60.113],7.776,4.526,1.846,stone,[-1.86,1.76],0,motor)
  wall(911.794,27.024,906.859,53.159,2.15)
  const hundred=streetRange(plot('holywell-return/100',[920.351,14.084],[904.72,10.183],10.317,6.325,2.813,stone,bend))
  const h=hundred.front
  const top=crossGable(h,'gable',{x:5.54,eaves:6.325,width:4.511,rise:2.763,depth:5.246,wall:lime,cover:slate,coping:cream,z:.22})
  for(const x of [-5.896,-.596,2.263,5.544]){
    light(h,'room-'+x,x,1.706,1.184,1.781)
    if(x>-4)light(h,'upper-'+x,x,4.965,1.242,1.83)
  }
  light(top,'attic',0,7.342,1.238,1.09,3,3,green,'casement')
  door(h,-3.144,oak,1.151)
  rain(h,6.325,-7.77)
  for(const x of [-6.46,1])stack(h,x,9.03,-5.14,3,red)
  back(hundred.rear,[-5.33,-1.86,1.9,5.33],[1.55,4.61],1)
  service('holywell-return/100-wing',[911.992,24.327],[904.11,22.006],5.19,5.587,1.73,stone,[-2.59,0,2.59],2,bend)
  const previous=streetRange(plot('holywell-return/gables',[904.72,10.183],[890.364,8.072],6.182,5.306,2.938,stone,bend,'#665f53'))
  const g=previous.front
  for(const x of [-.685,4.468]){
    const peak=crossGable(g,'gable-'+x,{x,eaves:5.306,width:5.153,rise:2.722,depth:3.47,wall:stone,cover:'#665f53',coping:green,z:.213})
    light(peak,'attic',0,6.361,.793,.998,2,2,green,'casement')
    light(g,'room-'+x,x,4.074,1.097,1.275,2,3,green,'casement')
    light(g,'parlour-'+x,x+.449,1.627,1.142,1.479,3,4,green)
  }
  door(g,2.549,green)
  light(g,'stair',-5.012,3.201,1.113,1.293,2,4,green)
  stack(g,3.59,8.19,-3.09,3,red)
  back(previous.rear,[-4.81,-1.73,1.73,4.81],[1.47,4.12],1)
  const end=streetRange(plot('holywell-return/west',[888.364,7.58],[871.146,5.394],8.861,8.887,1.872,lime,bend))
  for(let i=0;i<3;i++){
    const k=i===2?-1:1,x=(i-1)*end.front.w/3
    door(end.front,x-k*2.089,green,.934,2.24,.37,'door-'+i)
    light(end.front,'lower-'+i,x+k*.41,1.763,1.843,1.669,4)
    shutters(end.front,x+k*.41,1.763,1.827,1.717,green)
    for(const d of sides)for(const y of [4.942,7.708])light(end.front,'room-'+i+'-'+d+'-'+y,x+d*1.229,y,1.225,y<6?1.981:1.188)
    door(end.rear,-x+k*1.76,oak,.93,2.07,0,'yard-'+i,'boarded')
    // Each kitchen starts beside its own yard door. Preserve the line
    // of the three rear gables on the OS, allowing for the oblique range.
    for(const y of [4.65,7.18])light(end.rear,'back-'+i+'-'+y,-x+k*1.76,y,1.23,1.39,2)
    const bay=-x-k*.8,d=9.41-(2-i)*.684
    service('holywell-return/wing-'+(2-i),end.rear.survey(bay-1.399,d),end.rear.survey(bay+1.399,d),
      d,5.55,1.765,stone,[-.68,.685],0,bend)
    wall(870.62+i*5.574,22.831,867.328+i*5.58,48.344,2.392)
  }
  for(const k of sides)stack(end.front,k*end.front.w/6,10.469,-4.43,4,red)
  rain(end.front,8.887)
  plinth(end.front)
}
