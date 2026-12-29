import {balcony,picket} from '../../architecture/craft/wrought.js'
import {placed} from '../../core/placement.js'
import {hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {throughPassage} from '../../architecture/passage.js'
import {crossGable,joinedGable,gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {brickHead,face,pitch,pi,run,sides,stack,trim,iron,oak,slate,brick} from '../../architecture/range.js'
import {timber,bressummer,pendant} from '../../architecture/craft/timber.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {band,bath,clay,coping,entry,rag,sash as light,shopCase,spout} from './aldatesDetail.js'

const red=material('brick',brick),buff=material('brick','#ba9872'),lime=material('render','#e1d3bb')
const stone=material('rubble','#baa684'),dark=material('brick','#864e40'),white=material('render','#d8c8ab')
const wood=material('wood','#48342a'),sable='#2d3030',bottle='#2d483f',oxblood='#69372d',blue='#384750'
const source='OS Oxford 25-inch and 1876 in Graham, Oxoniensia 84 fig.5. Kelly’s Oxfordshire 1895 p.222 (Leicester 307788), earlier order of trades. '
const inferred='Individual party lines and heights, paint, rear lights, contents and surviving trades are estimates.'
const speedwell='POX0107777 north (1900), POX0107599 south (1911).'
const floyd='Minn, POX0107717 (1910) and Graham fig.8 looking back from the Plough.'
const thames='POX0107723 (1911), south from Thames Street. Upper floors and shop types further north inferred.'

function plot(id,from,to,depth,eaves,rise,wall,ref){
  return {id:'lower-aldates/'+id,period:1907,source:source+ref,inferred,wall,from,to,depth,eaves,
    roof:{kind:'pitched',rise,cover:wall===lime?clay:slate}}
}
function chamber(f,id,x,y,w,h,n=2,rows=2){
  light(f,id,x,y,w,h,n,rows)
  band(f,x,y+h/2+.024,w+.238)
}
function oriel(f,x,width,projection,tiers,n=2,cut=.37,paint=lime){
  f.bay({id:'bay-'+x,x,width,frontWidth:width-2*cut,projection,lights:n,
    tiers:tiers.map(([y,height])=>({y,height})),rows:2,brackets:true,surround:paint})
}

// A range ends at a street mouth. Read the individual party stations
// along the existing survey line, south to north on the western side.
// The score of a gable is independent of the number of rooms below.
function row(id,from,to,reference){
  const point=z=>[from[0]+(z-from[1])*(to[0]-from[0])/(to[1]-from[1]),z]
  let start=from,count=0
  return (z,depth,h,r,wall,options={})=>{
    const end=point(z),site=plot(id+'-'+(++count),start,end,depth,h,r,wall,reference)
    start=end
    const {returns=[],cross=[],cap,pipe=1,pots=3,hand=1,passage}=options
    if(options.inset){
      const d=options.inset,a=Math.atan2(end[0]-site.from[0],z-site.from[1])
      const move=([x,y])=>[x+d*Math.cos(a),y-d*Math.sin(a)]
      site.from=move(site.from)
      site.to=move(site.to)
    }
    site.gableEnds=returns
    if(options.hip)site.roof.kind='hipped'
    if(options.endDepth)site.endDepth=options.endDepth
    site.frontDepth=.91
    const peaks=cross.map(([x,w,rise],i)=>joinedGable(site,{id:'attic-'+i,x,width:w,rise,coping:wood}))
    site.roof.crossings=peaks.map(g=>g.wing)
    let shell
    if(passage){
      const [x,width,height]=passage,g=run(...site.from,...site.to)
      shell=throughPassage(g,site,{id:'yard-way',x,width,height,cheekWall:dark,
        reveals:[{id:'lodge',side:1,doors:[{id:'yard',at:depth*.47,width:.83,height:2.014,paint:oak,kind:'boarded'}]}]})
      pitch(g,0,h,-depth/2,g.w,depth,r,site.roof.cover,wall)
      for(const [i,f] of [shell.front,shell.rear].entries()){
        const u=i?-x:x
        bressummer(face(f,u,0),{width:width+.324,y:height+.131,z:.041,colour:wood})
        for(const k of sides)timber(f,[u+k*(width/2+.068),.08,.034],[u+k*(width/2+.068),height,.034],
          {width:.133,depth:.13,chamfer:.007,colour:wood})
      }
    }else shell=streetRange(site)
    const {front:f,rear,ends}=shell
    for(const [i,peak] of peaks.entries()){
      const [,w,rise]=cross[i],gable=peak.build(f)
      if(rise>1.56&&!options.blindGable)light(gable,'window',0,h+rise*.336,Math.min(1.37,w*.267),rise*.411,2,3)
    }
    if(cap)coping(f,h,wall,cap)
    if(pipe)spout(f,h,pipe*(f.w/2-.108),!!cap||!!cross.length)
    // At a hip the end of the ridge is half a depth inside the
    // cheek, or on axis for the near-square houses at Wyatt's Yard.
    const seat=options.hip?Math.max(0,(f.w-depth)/2):f.w/2-.545
    if(pots)stack(face(f,hand*seat,-depth/2,pi/2),0,h+r-.18,0,pots,dark)
    if(!passage){
      entry(rear,'yard',-hand*f.w*.246,.878,2.021,oak,0,'boarded')
      light(rear,'kitchen',hand*f.w*.222,1.458,1.043,1.337,2,3)
    }
    const n=f.w>8.4?3:2
    for(let j=0;j<n;j++){
      const u=rear.w*((j+.5)/n-.5)
      light(rear,'upper-'+j,u,h-1.281,1.068,1.442,2,3)
      if(h>8.72)light(rear,'work-'+j,u,4.332,1.093,1.468)
    }
    for(const k of returns){
      const p=ends[k]
      if(!options.plainEnd){
        light(p,'stair',k*depth*.184,h-1.713,.894,1.54,2,4)
        if(r>2&&!options.hip)light(p,'loft',0,h+.712,.8,.981,2,2)
      }
    }
    f.ends=ends
    return f
  }
}

function rooms(f,xs,levels,wall){
  for(const [i,x] of xs.entries())for(const [j,[y,w,h,n=2,rows=2]] of levels.entries()){
    light(f,'floor-'+j+'-'+i,x,y,w,h,n,rows)
    if(wall?.role==='brick')brickHead(f,x,y+h/2+.012,w,wall)
    else if(wall)band(f,x,y+h/2+.027,w+.216)
  }
}
function parlour(f,door,lightX,tint,w=1.288){
  entry(f,'door',door,1.02,2.098,tint,.349)
  light(f,'parlour',lightX,1.685,w,1.856,3,4)
  band(f,door,2.618,1.456)
}
function plate(f,trade,tint,entry,lights,extra={}){
  const {awning,...details}=extra
  const plate=recessedShop(f,{id:'plate',x:extra.x,width:extra.width,setback:.592,
    shop:{id:'shop',trade,tint,entry,lights,...details}})
  if(awning)shopBlind(plate,{id:'shop-blind',width:plate.w-.19,tint,striped:awning==='striped',
    head:[3.149,.814],rail:[2.728,2.04],pivot:[2.103,.707]})
}
function bar(f,tint,n,name){
  const d=f.w/n
  for(let i=0;i<n;i++){
    const x=d*(i-(n-1)/2)
    if(i===Math.floor(n/2))entry(f,'tap',x,1.183,2.286,tint,.491,'glazed')
    else f.opening({id:'saloon-'+i,x,y:1.766,width:d-.433,height:1.963,kind:'fixed',lights:3,rows:4,trim:material('paint',tint)})
    f.box(x-d/2+.089,1.705,.049,.172,3.441,.18,rag)
    band(f,x-d/2+.094,2.791,.274,bath,.077)
  }
  f.box(0,3.163,.028,f.w,.446,.194,tint)
  if(name)f.sign(name,0,3.161,.132,f.w-.285,.411,tint,trim)
  band(f,0,3.386,f.w,bath,.095)
  f.course({height:.157,y:.588,depth:.188,material:rag})
}

// POX0107777. Two tight upper pairs break the bottom two rows of
// panels on Speedwell. The empty frame above them goes right across
// to the pitch. The street elevation has two separate peaks.
function framing(f,n,windows,levels){
  const pitch=f.w/n,edge=j=>pitch*(j-n/2)
  const joint=(a,b,w)=>timber(f,[...a,.051],[...b,.051],{width:w,depth:.101,chamfer:.006,stop:.076,colour:wood})
  for(const [i,y] of levels.entries())for(let j=0;j<n;j++){
    if(!windows.some(([u,l,b,t])=>j>=u&&j<u+l&&b<i&&i<t))
      joint([edge(j),y],[edge(j+1),y],i===0||i===levels.length-1?.162:.104)
  }
  for(let j=0;j<=n;j++)for(let i=1;i<levels.length;i++){
    if(windows.some(([u,l,b,t])=>j>u&&j<u+l&&b<i&&i<=t))continue
    const x=edge(j)
    joint([x,levels[i-1]],[x,levels[i]],j===n||!j?.149:.111)
    f.cyl(x,levels[i]-.109,.103,.012,.012,.016,'#87634b',8,0,pi/2)
  }
  for(const [i,[u,l,b,t]] of windows.entries()){
    const w=l*pitch-.138,h=levels[t]-levels[b]-.153,x=edge(u+l/2),y=(levels[b]+levels[t])/2
    f.opening({id:'casement-'+i,x,y,width:w,height:h,kind:'casement',lights:2,rows:3,trim:wood})
  }
}

// Two separately draped cases. The pleats turn the exposed end
// of the little bay and hang from a rail behind the muntin.
function screen(f,left,right,base,head,z){
  const n=Math.ceil((right-left)/.075),w=(right-left)/n,h=head-base
  f.box((left+right)/2,(head+base)/2,z-.03,right-left,h,.016,'#d5c9ab')
  for(let i=0;i<n;i++){
    const x=left+(i+.5)*w
    f.cyl(x,(head+base)/2,z,.021,.019,h,'#e4d7bd',8)
  }
  f.cyl((left+right)/2,head,z,.014,.014,right-left,iron,8,pi/2)
}

function speedwellBay(f){
  const x=.158,width=5.702,depth=.381,base=.882,head=2.567,paint=material('paint','#303530')
  const y=(base+head)/2
  f.aperture({part:'show',x,width,base,top:head})
  f.part('show',{kind:'shopfront',x,width,y,height:head-base,projection:depth})
  const out=face(f,x,depth)
  out.box(0,y,-.977,width,head-base,.17,wood)
  out.box(0,base/2,-depth/2,width,base,depth,paint)
  out.box(0,head+.118,-depth/2,width,.236,depth,paint)
  out.obstacle(0,-depth/2,width,depth)
  for(const k of sides){
    const end=face(f,x+k*width/2,depth/2,k*pi/2)
    const u=k*width/4
    screen(out,u-width/4,u+width/4,base,head,-.087)
    clearPane(face(out,0,.112),u,y,width/2,head-base)
    clearPane(face(end,0,.112),0,y,depth,head-base)
    screen(end,-depth/2,depth/2,base,head,-.062)
    for(let j=0;j<3;j++)out.box(u+(j-1)*width/8,y,-.008,.035,head-base,.049,paint)
    for(let j=0;j<22;j++)out.box(u+((j+.5)/22-.5)*width/2,base/2+.041,.007,width/44-.004,base-.247,.022,paint)
    for(const h of [base,y,head])end.box(0,h,0,depth,.059,.038,paint)
  }
  for(const h of [base,y,head])out.box(0,h,0,width,.066,.071,paint)
  for(const a of [-1,0,1]){
    const u=a*width/2
    timber(out,[u,.049,.017],[u,head+.044,.017],{width:.136,depth:.11,colour:paint,chamfer:.008})
    for(const h of [.154,head-.12])band(out,u,h,.207,paint,.066)
  }
  band(out,0,base-.127,width+.258,paint)
  band(out,0,head+.064,width+.243,paint,0,true)
  const door=-3.984
  entry(f,'works',door,1.363,2.565,paint.tint,0,'boarded')
  f.box(0,3.099,.078,f.w,.646,.191,paint)
  f.sign('C. RAWORTH & SON.   BUILDERS.   79',0,3.104,.183,f.w-.207,.538,paint.tint,trim)
  band(f,0,3.357,f.w,paint,.118)
  for(const [a,b] of [[-5.13,-4.75],[-3.196,-2.68],[3.07,5.2]])f.box((a+b)/2,1.327,.042,b-a,2.891,.097,paint)
}

function speedwellCorner(){
  const a=[407,690],b=[405.724,680.43],c=[405,675]
  const h=9.241,d=10.443
  const site=plot('speedwell-head-1',a,b,d,h,3.064,lime,speedwell)
  site.frontDepth=.883
  // The Speedwell side is an eaves wall. Neither peak turns the corner.
  site.roof.kind='hipped'
  site.gableEnds=[-1]
  site.endDepth={[-1]:.867}
  const {front:f,ends,rear}=streetRange(site,undefined,(frame,{width,depth,eaves,rise})=>{
    for(const k of sides){
      const x=k*width/4
      pitch(face(frame,x,-depth/2,pi/2),0,eaves,0,depth,width/2,rise,slate,lime,[1])
    }
  })
  const turn=ends[-1]
  shopCase(f,{head:2.881,stall:.768,entry:1,tint:'#303530',lights:4,boards:true,fan:.916,shelves:0,
    name:'C. RAWORTH & SON     COACH BUILDERS'})
  speedwellBay(turn)
  const curtain=[-f.w/2+.159,f.w/2-1.542]
  screen(f,...curtain,.783,2.814,-.123)
  for(const u of curtain)f.box(u,2.856,-.123,.038,.117,.043,iron)
  const levels=[3.457,3.994,4.771,5.562,6.486,7.336,8.421,h-.038]
  framing(turn,10,[[2,2,1,3],[6,2,1,3]],levels)
  framing(f,10,[[1,2,1,3],[6,2,1,3],[1,2,4,6],[6,2,4,6]],levels)
  for(const k of sides){
    const x=k*f.w/4,rise=site.roof.rise,w=f.w/2
    const g=f.elevation('gable-'+k,gableFace(face(f,x,0),{width:w,base:h,eaves:h,rise,wall:lime}),{width:w,base:h,top:h+rise})
    g.opening({id:'attic',kind:'casement',lights:2,rows:3,width:1.143,height:1.375,x:0,y:h+1.003,trim:wood})
    for(const side of sides){
      timber(g,[side*w/2,h,.137],[0,h+rise,.137],{width:.143,depth:.117,chamfer:.008,colour:wood})
      g.box(side*.697,h+1.006,.033,.11,2.011,.105,wood)
    }
    pendant(g,0,h+rise-.002,.169,{radius:.078,length:.296,colour:wood})
    for(const y of [4.89,7.634])light(rear,'yard-'+k+'-'+y,x,y,1.18,1.685,2,3)
  }
  entry(rear,'cart',0,3.252,2.922,wood.tint,0,'boarded')
  spout(turn,h,-turn.w/2+.304)
  stack(f,0,h+.538,-8.12,3,dark)

  const shop=plot('speedwell-head-2',b,c,8.615,6.61,3.149,white,speedwell)
  const attic=joinedGable(shop,{id:'attic',x:0,width:5.381,rise:2.97,coping:wood})
  shop.roof.crossings=[attic.wing]
  const next=streetRange({...shop,frontDepth:.917})
  const lower=next.front
  shopCase(lower,{head:2.61,entry:-1,tint:bottle,trade:'grocer',lights:3,fan:.344,stall:.513,shelves:2})
  oriel(lower,.077,3.232,.565,[[4.797,1.719]],3,.082,white)
  const peak=attic.build(lower)
  light(peak,'chamber',0,7.621,1.318,1.273,2,3)
  for(const k of sides)light(next.rear,'rear-'+k,k*1.21,4.81,1.23,1.75)
  entry(next.rear,'store',1,1.18,2.15,bottle)
}

export function lowerAldates(){
  speedwellCorner()
  westShops()
  eastShops()
  bridgeInns()
  millYards()
}

// The board lets down in sections. A common hook rail is slung from
// the underside of the fascia and picked up at each end by a flat lug.
function counter(f,x,width,head,tint){
  shopCase(f,{x,width,tint,head,entry:-1,lights:2,stall:.897,boards:true,fan:.241,shelves:0,blind:true})
  const a=x-width/2+1.571,b=x+width/2-.162
  f.cyl((a+b)/2,head-.296,-.179,.019,.019,b-a,iron,10,pi/2)
  for(const u of [a,b])f.box(u,head-.146,-.18,.031,.325,.012,iron)
  for(let u=a+.223;u<b-.078;u+=.311){
    f.cyl(u,head-.409,-.171,.006,.006,.223,iron,7)
    f.beam(u,head-.519,-.171,u,head-.544,-.125,.012,iron)
    f.beam(u,head-.544,-.125,u,head-.496,-.111,.012,iron)
  }
  f.box((a+b)/2,.931,-.14,b-a,.063,.407,oak)
}

function cart(f,x,w,h,id='cart'){
  f.door({id,x,width:w,height:h,sill:.07,kind:'boarded',paired:true,paint:oak})
  bressummer(face(f,x,0),{y:h+.214,z:.03,width:w+.26,colour:wood})
  for(const k of sides)for(const y of [.457,h-.349]){
    const a=x+k*(w/2-.038)
    // Return the strap to the recessed boarding and drive the bolts
    // through it. The projecting pintle clears the edge of the leaf.
    f.box(a-k*w*.169,y,-.012,w*.337,.066,.016,iron)
    f.box(a,y,.005,.038,.064,.051,iron)
    f.cyl(a,y,.026,.022,.022,.169,iron,9)
    for(const t of [.031,.084,.197,.305])f.cyl(a-k*w*t,y,-.001,.011,.011,.021,iron,8,0,pi/2)
  }
}

function westShops(){
  const speed=row('speedwell',[413,748],[409,699],speedwell)
  let f=speed(740.78,8.42,8.873,2.459,buff,{returns:[-1],cap:.343})
  plate(f,'confectioner',oxblood,1,3,{arched:true,style:'oak',shelves:2})
  oriel(f,-.776,3.914,.736,[[5.192,1.93],[7.581,1.572]],3,.723)
  rooms(f,[2.285],[[5.187,1.165,1.898],[7.581,1.165,1.494]],red)
  entry(f.ends[-1],'yard',-1.332,.975,2.154,oak)
  light(f.ends[-1],'bakehouse',1.267,1.667,1.885,1.461,4,3)

  f=speed(735.91,8.69,6.256,2.574,lime,{pipe:-1,cross:[[0,4.622,2.434]]})
  shopCase(f,{head:2.644,stall:.489,tint:bottle,boards:true,lights:3,trade:'grocer',shelves:2,blind:'striped'})
  rooms(f,[-1.146,1.131],[[4.785,1.284,1.719,3,4]])

  f=speed(729.34,9.146,6.517,3.18,white,{cross:[[0,6.303,3.091]],hand:-1})
  plate(f,'tea',blue,-1,2,{style:'iron',shelves:2})
  oriel(f,.213,4.168,.573,[[5.125,1.682]],3,.302)

  f=speed(721.21,10.12,8.674,2.189,red,{passage:[2.804,1.909,2.594]})
  shopCase(f,{x:-1.199,width:5.695,head:2.773,entry:0,tint:oxblood,lights:1,trade:'confectioner',shelves:2,fan:.45})
  rooms(f,[-2.297,.212,2.799],[[4.711,1.335,1.813,3,4],[7.409,1.22,1.475,3,4]],dark)

  f=speed(714.678,8.38,6.576,3.261,lime,{cross:[[-1.626,3.214,2.112],[1.626,3.214,2.112]],pipe:-1})
  counter(f,0,f.w,2.884,sable)
  rooms(f,[-1.621,1.613],[[4.819,1.429,1.801,2,3]],white)

  f=speed(706.624,8.76,8.847,2.315,white,{pipe:-1,pots:4})
  plate(f,'cloth',sable,-1,3,{width:4.767,x:-1.609,style:'oak',shelves:2})
  entry(f,'lodging',1.507,.917,2.218,oak,.379)
  light(f,'parlour',2.989,1.728,1.286,1.83,2,3)
  rooms(f,[-2.844,-1.128,1.27,2.994],[[5.038,1.148,1.832,2,3],[7.586,1.137,1.428,2,3]])

  // No.77. The trade and dairy name are read with Kelly’s.
  // POX0107599 shows the moulded fascia turning into
  // Speedwell. The flat top hides a low return of the roof.
  f=speed(699,9.514,9.468,1.523,lime,{returns:[1],plainEnd:true,hip:true,endDepth:{1:.91},cap:.518,pots:4,hand:-1})
  const dairy=f.ends[1]
  plate(f,'dairy',sable,0,2,{name:'WIGMORE’S DAIRY',arched:true,shelves:2,style:'oak'})
  plate(dairy,'dairy',sable,1,4,{arched:true,shelves:1,style:'oak'})
  for(const a of [f,dairy]){
    rooms(a,[-2.431,0,2.431],[[5.316,1.36,2.073,2,2],[8.014,1.321,1.603,2,2]])
    if(a===dairy)coping(a,9.468,lime,.518)
    const n=Math.round(a.w/.203)
    for(let i=0;i<n;i++)a.box(a.w*((i+.5)/n-.5),9.184,.051,.116,.13,.124,bath)
  }

  const luther=row('luther',[419,800],[414,754],speedwell)
  f=luther(794.387,8.196,6.963,2.628,red,{returns:[-1],hip:true})
  shopCase(f,{head:2.573,entry:-1,tint:blue,lights:2,trade:'tailor',shelves:2,stall:.813})
  oriel(f,0,3.903,.621,[[5.089,2.116]],2,.793)
  entry(f.ends[-1],'work',1.223,.986,2.123,oak,.34)

  f=luther(788.732,9.327,8.268,2.104,buff,{cap:.485,pipe:-1})
  plate(f,'boots',oxblood,1,3,{shelves:3,style:'iron'})
  rooms(f,[-1.321,1.321],[[4.924,1.328,1.56],[7.106,1.224,1.131]],red)

  f=luther(780.46,9.712,9.362,2.985,dark,{hand:-1,pots:4})
  bar(f,bottle,3,'OLD WHEATSHEAF')
  rooms(f,[-2.566,0,2.566],[[5.016,1.379,2.056,3,4],[7.923,1.341,1.68,3,4]],red)
  band(f,0,8.998,f.w,bath,0,true)

  f=luther(774.04,8.818,6.156,3.174,white,{cross:[[0,6.181,2.67]]})
  shopCase(f,{id:'news',x:-1.476,width:3.372,head:2.617,lights:1,entry:1,tint:blue,boards:true,trade:'paper',shelves:2})
  shopCase(f,{id:'shave',x:1.745,width:2.95,head:2.704,lights:1,entry:-1,tint:oxblood,stall:.911,trade:'barber'})
  framing(f,8,[[1,2,1,2],[5,2,1,2]],[3.333,3.848,5.338,6.119])

  f=luther(764.921,9.102,8.843,2.448,lime,{cap:.371,pipe:-1})
  plate(f,'antiques',sable,0,2,{arched:true,style:'oak',shelves:1,lodging:true})
  rooms(f,[-2.881,-.309,2.661],[[5.063,1.42,1.823],[7.53,1.3,1.58]],white)

  f=luther(759.955,8.63,6.315,2.713,red,{pots:2})
  shopCase(f,{head:2.595,entry:1,tint:oak,lights:2,trade:'paper',shelves:2,boards:true,fan:0})
  chamber(f,'work',-.371,4.776,1.913,1.832,3,3)

  f=luther(754,8.412,8.627,3.04,lime,{returns:[1],cross:[[0,5.641,2.682]]})
  plate(f,'boots',bottle,0,1,{shelves:2,awning:'striped'})
  oriel(f,0,3.311,.733,[[5.071,1.828],[7.366,1.506]],2,.72)
  light(f.ends[1],'side',-1.747,1.667,1.473,1.89,3,4)
  entry(f.ends[1],'private',1.874,.974,2.154,bottle,.238)
  southWest()
}

function southWest(){
  const near=row('thames',[422,859],[419,807],thames)
  let f=near(852.84,9.836,6.274,3.642,white,{returns:[-1],cross:[[0,5.734,3.226]],endDepth:{[-1]:.867}})
  shopCase(f,{head:2.802,tint:oxblood,entry:-1,trade:'grocer',lights:3,boards:true,shelves:2,blind:true})
  const side=f.ends[-1]
  shopCase(side,{head:2.802,tint:oxblood,x:1.127,width:5.37,display:true,trade:'jars',lights:4,boards:true,shelves:2})
  entry(side,'thames',-2.745,.989,2.178,oak,.263)
  rooms(f,[-1.319,1.319],[[4.819,1.15,1.681,3,3]])

  f=near(847.45,8.095,8.347,2.047,buff,{cap:.717})
  shopCase(f,{head:2.516,tint:sable,entry:1,stall:.923,trade:'clock',lights:2,fan:.293,depth:.752})
  rooms(f,[-1.216,1.206],[[4.523,1.207,1.68,3,4],[7.112,1.139,1.411,3,3]],dark)

  f=near(842.673,8.377,6.128,2.022,dark,{pipe:-1,pots:2})
  shopCase(f,{head:2.753,tint:bottle,entry:0,trade:'tea',lights:1,shelves:2,fan:.482})
  chamber(f,'chamber',0,4.794,1.893,1.658,3,4)

  f=near(837.467,9.097,8.769,2.917,lime,{cross:[[0,4.894,2.713]]})
  parlour(f,-1.563,.778,bottle,2.103)
  oriel(f,.624,3.158,.675,[[4.483,1.841]],2,.527)
  rooms(f,[-1.216,1.238],[[7.295,1.218,1.493,2,3]])

  f=near(830.063,10.12,9.148,2.489,red,{cap:.432,pots:4})
  plate(f,'grocer',blue,1,2,{style:'iron',arched:true,shelves:3,awning:'striped'})
  rooms(f,[-2.404,0,2.404],[[5.209,1.272,1.881],[7.743,1.221,1.531]],dark)

  f=near(823.945,9.833,8.893,2.794,white,{pipe:-1,hand:-1})
  parlour(f,1.831,-.561,oxblood,1.71)
  rooms(f,[-1.155,1.832],[[4.532,1.379,1.902,3,4],[7.33,1.298,1.586,3,4]],lime)

  f=near(816.717,9.142,6.363,2.874,buff,{passage:[-2.238,1.963,2.616]})
  shopCase(f,{head:2.767,x:1.276,width:4.512,entry:1,tint:bottle,lights:2,fan:0,trade:'tailor',shelves:2})
  rooms(f,[-2.211,.613,2.291],[[4.773,1.136,1.721,2,4]],dark)

  f=near(807,8.362,8.035,2.451,red,{returns:[1],hand:-1})
  cart(f,-2.788,2.95,2.95)
  entry(f,'office',.077,.978,2.094,blue,.505)
  light(f,'workshop',2.61,1.748,2.372,1.875,4,4)
  rooms(f,[-2.758,.052,2.752],[[4.413,1.462,1.792,3,4],[6.879,1.419,1.276,3,3]],dark)
  light(f.ends[1],'shed',1.464,1.545,2.379,1.866,4,4)

  // The narrow four-storey house in POX0107723 steps well above
  // the gable next to it. Don't carry the cornice on to either side.
  const isis=row('isis',[425.5,902],[423,867],thames)
  f=isis(895.423,10.66,8.675,2.33,dark,{returns:[-1],hip:true,hand:-1})
  bar(f,oxblood,3)
  rooms(f,[-1.516,1.516],[[4.947,1.535,1.857,3,4],[7.381,1.382,1.319,3,4]],red)
  entry(f.ends[-1],'isis',1.65,1.027,2.211,oak,.389)
  light(f.ends[-1],'tap',-1.821,1.738,1.741,1.876,3,4)

  f=isis(891.031,9.185,5.72,2.984,lime,{pipe:-1,cross:[[0,4.175,2.75]]})
  parlour(f,1.19,-.72,oak)
  light(f,'upper',0,4.293,1.618,1.596,3,3)
  f=isis(885.944,9.185,8.491,2.217,buff,{cap:.449})
  parlour(f,-1.387,.831,bottle)
  rooms(f,[-1.383,.891],[[4.447,1.161,1.817,3,4],[7.026,1.135,1.568,3,3]],red)
  f=isis(878.819,10.151,9.088,2.678,white,{pots:4})
  entry(f,'school',0,1.224,2.447,sable,.428)
  band(f,0,3.023,1.681,bath,0,true)
  rooms(f,[-2.166,2.166],[[1.767,1.448,2.033,3,4],[4.766,1.46,2.047,3,4],[7.707,1.317,1.681,3,4]],lime)
  light(f,'stair',0,5.546,1.123,1.687)
  f=isis(872.578,9.578,11.253,1.864,red,{pipe:-1,cap:.702,hand:-1,pots:4})
  parlour(f,1.425,-1.232,blue,1.782)
  rooms(f,[-1.501,1.425],[[4.518,1.438,1.94,3,4],[7.354,1.41,1.722,3,4],[9.968,1.218,1.304,3,3]],dark)
  band(f,0,3.271,f.w)
  f=isis(867,10.21,6.427,3.489,lime,{returns:[1],cross:[[0,5.421,3.37]]})
  shopCase(f,{head:2.78,tint:oak,trade:'jars',lights:2,entry:1,blind:true,fan:.425})
  oriel(f,-.38,3.324,.641,[[4.936,1.682]],2,.481)
  light(f.ends[1],'side',-2.152,1.627,1.744,1.756,3,3)
  entry(f.ends[1],'private',2.172,1.023,2.157,oak,.37)
}


// Floyd's Row. The corner sash hangs on the cross wall, almost
// touching the shop fascia on St Aldate's. Across the way the heavy
// first-floor box needs a second pair of brackets below the meeting.
function eastShops(){
  const north=row('floyd-north',[424,680],[427,714],floyd)
  let f=north(687.68,9.394,8.466,2.488,dark,{pipe:-1,pots:4})
  shopCase(f,{head:2.844,tint:bottle,trade:'grocer',entry:0,lights:2,shelves:2,blind:'striped'})
  rooms(f,[-2.349,0,2.349],[[4.761,1.319,1.913,3,4],[7.226,1.218,1.479,3,3]],red)
  f=north(693.31,8.049,6.045,3.159,lime,{cross:[[0,5.438,3.041]]})
  shopCase(f,{head:2.536,entry:-1,lights:2,tint:blue,trade:'cloth',shelves:2,fan:.258})
  oriel(f,0,3.413,.587,[[4.549,1.763]],3,.509)
  f=north(700.012,9.206,8.911,2.412,buff,{cap:.45,hand:-1})
  plate(f,'iron',sable,0,1,{style:'iron',arched:true,shelves:2})
  rooms(f,[-1.655,1.655],[[5.203,1.577,1.952,2,2],[7.648,1.444,1.537,2,2]],dark)
  f=north(707.972,8.722,6.298,3.117,stone,{passage:[-2.61,2.05,2.918],pipe:-1})
  cart(f,.362,2.736,2.796)
  light(f,'office',2.739,1.511,1.425,1.563,3,4)
  rooms(f,[-2.437,.268,2.739],[[4.693,1.333,1.726,3,3]])
  f=north(714,9.738,8.912,2.849,white,{returns:[1],pipe:-1,hand:-1})
  shopCase(f,{head:2.964,tint:sable,trade:'chair',entry:-1,lights:2,fan:.315,name:'FURNITURE & MACHINES',depth:.801})
  f.bay({id:'paired-sashes',x:.323,width:3.969,projection:.613,frontWidth:3.963,
    columns:2,lights:3,rows:4,brackets:true,surround:wood,y:5.064,height:1.94})
  for(const u of [-.241,.861])timber(f,[u,3.544,.033],[u,3.953,.574],{width:.084,depth:.116,chamfer:.006,colour:wood})
  rooms(f,[-1.312,1.269],[[7.595,1.268,1.583,3,4]])
  entry(f.ends[1],'row',1.53,1.087,2.279,oak,.285)
  light(f.ends[1],'room',-2.121,4.76,1.137,1.592,3,4)

  const south=row('floyd-south',[428,721],[432,777],floyd)
  f=south(726.62,7.361,5.767,3.327,white,{returns:[-1],plainEnd:true,pots:2})
  shopCase(f,{head:2.556,tint:oak,entry:-1,lights:2,stall:.86,trade:'boots',boards:true,fan:0})
  light(f,'room',.496,4.324,1.024,1.481,2,3)
  const turn=f.ends[-1]
  oriel(turn,1.997,1.506,.546,[[4.215,1.648]],1,.074,wood)
  entry(turn,'row',-1.831,.895,2.119,oak,0,'boarded')
  turn.box(1.841,1.364,.033,1.653,2.418,.059,wood)
  for(const y of [.49,1.451])turn.box(1.827,y,.068,1.54,y<1?.543:1.27,.009,'#d6c7aa')

  f=south(733.642,9.361,8.513,3.031,lime,{cross:[[0,6.771,2.788]],blindGable:true,pipe:-1})
  counter(f,0,f.w,2.632,bottle)
  oriel(f,-.08,3.704,.435,[[4.692,1.834]],3,.055,white)
  light(f,'second',0,7.297,2.991,1.735,4,3)

  // Two pedimented heads sit behind the balcony rail. Above them
  // the steep bargeboards frame a shorter, separate attic window.
  f=south(741.682,9.825,7.234,3.262,red,{cross:[[-2.01,3.893,2.819],[2.01,3.893,2.819]],hand:-1,pots:4})
  bar(f,oxblood,4,'THE PLOUGH')
  balcony(placed(f,0,0,0,3.781),{width:7.72,depth:.893,height:1.021})
  for(const k of sides){
    light(f,'balcony-sash'+k,2.007*k,5.212,2.278,2.13,3,3)
    band(f,2.007*k,6.294,2.692,bath,.09)
    for(const hand of sides)timber(f,[2.007*k+hand*1.306,6.437,.208],[2.007*k,6.997,.208],
      {width:.146,depth:.194,chamfer:.008,colour:wood})
  }
  f=south(748.313,8.465,6.182,2.194,dark,{passage:[-2.003,1.927,2.74]})
  shopCase(f,{x:1.254,width:3.968,head:2.712,entry:1,tint:bottle,lights:1,trade:'cloth',shelves:2})
  light(f,'stair',-2.003,4.627,1.082,1.442)
  light(f,'first',1.122,4.627,1.812,1.655)
  f=south(754.248,8.367,8.608,2.968,lime,{cross:[[0,5.771,2.839]],blindGable:true})
  plate(f,'cloth',sable,1,2,{style:'oak',awning:true,shelves:2})
  for(const [i,y] of [5.101,7.465].entries())light(f,'wide'+i,-.221,y,2.558,i?1.527:1.81,3,3)
  f=south(760.348,8.253,8.147,1.843,buff,{cap:.508,pipe:-1})
  shopCase(f,{head:2.873,lights:2,tint:oxblood,trade:'bread',stall:.637,shelves:2,blind:true,entry:-1})
  rooms(f,[-1.397,1.39],[[4.667,1.321,1.71],[7.007,1.192,1.283]],dark)
  f=south(768.724,9.451,9.164,2.407,red,{cap:.291,hand:-1})
  plate(f,'grocer',blue,0,2,{shelves:3,style:'iron',arched:true})
  rooms(f,[-2.63,0,2.63],[[5.178,1.463,1.987,3,4],[7.801,1.352,1.523,3,4]],dark)
  f=south(777,9.874,6.496,3.187,white,{returns:[1],cross:[[-2.023,3.981,2.152],[2.023,3.981,2.152]]})
  shopCase(f,{x:-1.716,width:4.736,head:2.594,entry:-1,lights:2,trade:'barber',tint:oak,shelves:1,stall:.929})
  cart(f,2.383,2.482,2.606)
  oriel(f,-1.764,3.351,.469,[[4.761,1.712]],2,.172)
  light(f,'loft',2.354,4.783,1.194,1.57)
  entry(f.ends[1],'house',.482,.981,2.031,oak)
  wyattAndCarter()
}

function wyattAndCarter(){
  const wyatt=row('wyatt',[433,782],[438,834],"Bellamy POX0107896 (1900), looking north at Wyatt’s Yard.")
  let f=wyatt(789.657,8.87,8.296,3.234,red,{returns:[-1],cross:[[-1.902,3.725,2.401],[1.902,3.725,2.401]]})
  plate(f,'iron',sable,0,2,{style:'oak',shelves:2})
  rooms(f,[-1.908,1.908],[[4.968,1.618,1.693],[7.111,1.497,1.404]],dark)
  light(f.ends[-1],'room',1.232,1.602,1.456,1.699)
  f=wyatt(795.394,9.314,6.726,3.404,lime,{cross:[[0,5.59,3.187]],pipe:-1})
  shopCase(f,{head:2.707,tint:oxblood,entry:-1,trade:'parcels',lights:3,fan:.418,shelves:2})
  oriel(f,0,3.069,.732,[[5.011,1.987]],2,.609)
  f=wyatt(801.724,9.12,8.423,2.912,white,{hand:-1,pipe:-1})
  parlour(f,1.889,-.724,oak,2.448)
  oriel(f,-.7,3.57,.731,[[4.545,1.813],[7.109,1.684]],2,.597)
  light(f,'stair',1.926,5.765,.984,1.469,2,3)

  // POX0107896. The taller oriel is followed by a strip of sky,
  // a high wall, and a plain house standing well behind it.
  f=wyatt(813.379,7.169,7.437,2.833,lime,{inset:3.562,hip:true,returns:[1],plainEnd:true,pots:4})
  entry(f,'entry',-1.426,1.179,2.354,oak,.326)
  rooms(f,[-4.033,1.305,4.038],[[1.835,1.363,2.001,3,4],[5.669,1.284,1.899,3,4]])
  const edge=face(f,0,3.377)
  for(const k of sides){
    const a=k<0?-f.w/2:-.465,b=k<0?-2.409:f.w/2
    const u=(a+b)/2,w=b-a
    edge.box(u,1.026,0,w,2.633,.309,dark)
    edge.box(u,2.362,0,w,.095,.396,rag)
    edge.obstacle(u,0,w,.328)
    const x=k<0?b:a
    edge.box(x,1.203,0,.418,2.848,.427,red)
    edge.box(x,2.633,0,.527,.108,.531,bath)
  }

  f=wyatt(820.687,7.126,6.611,2.72,white,{inset:1.957,returns:[1],hip:true,plainEnd:true})
  parlour(f,-2.067,1.214,blue,1.44)
  rooms(f,[-2.067,1.214],[[4.926,1.308,1.862,3,4]])
  cartScreen(f,1.932)
  f=wyatt(826.93,8.541,5.996,3.243,white,{hand:-1,pots:2})
  entry(f,'works',-1.593,1.079,2.104,oak)
  light(f,'lower',1.203,1.714,1.681,1.741,3,4)
  oriel(f,-.163,3.471,.484,[[4.515,1.704]],3,.117,white)
  bressummer(f,{y:3.301,width:f.w,z:.074,colour:wood})
  f=wyatt(834,8.813,5.966,3.43,stone,{returns:[1],plainEnd:true,pots:2,pipe:-1})
  entry(f,'door',-2.281,1.015,2.153,oak)
  chamber(f,'lower',.913,1.681,1.495,1.534,3,4)
  oriel(f,.937,2.414,.469,[[4.542,1.793]],2,.484,white)
  const end=f.ends[1]
  end.box(-2.105,3.439,.031,2.21,.979,.062,wood)
  end.sign('JESSOP’S  PILLS',-2.105,3.439,.07,2.11,.855,'#ccba91',oak)

  cartersYard()
  const quay=row('wharf',[438,840],[441,888],'Minn POX0107592 (1908), from Carter’s Yard towards the Dolphin.')
  // Blank north wall and decreasing storeys on the corner of Carter's.
  // Two doors down the low row are recessed below small plain hoods.
  f=quay(851.223,10.143,9.11,2.573,white,{returns:[-1],plainEnd:true,hip:true,pots:4})
  entry(f,'yard',-4.647,.995,2.181,oak)
  entry(f,'house',1.937,1.035,2.18,oak)
  light(f,'wide',-.557,1.846,2.292,1.897,4,4)
  light(f,'room',3.921,1.846,1.266,1.891)
  band(f,-.557,2.863,2.646,wood)
  band(f,3.921,2.863,1.597,wood)
  rooms(f,[-3.358,.249,3.921],[[4.941,1.287,2.051,3,4],[7.831,1.201,1.211,2,2]])
  for(const u of [-3.358,.249,3.921])band(f,u,6.054,1.681,wood)
  f=quay(858.078,8.402,6.682,1.977,lime,{pipe:-1,cap:.204,hand:-1})
  parlour(f,.319,-2.16,oak,1.302)
  light(f,'room',-2.16,4.87,1.354,1.709,3,4)
  entry(f,'rear',2.525,.971,2.019,sable,0,'boarded')

  f=quay(863.772,8.772,6.194,2.267,lime,{pipe:0})
  parlour(f,-1.542,1.106,oak,1.094)
  light(f,'room',1.1,4.574,1.113,1.414)
  f=quay(871.323,9.837,8.947,1.608,red,{cap:.413})
  shopCase(f,{x:.897,width:5.683,head:2.842,tint:oak,entry:1,lights:3,trade:'parcels',shelves:1,blind:true,boards:true})
  entry(f,'lodging',-2.863,1.077,2.326,oak,.43)
  rooms(f,[-2.589,0,2.589],[[4.855,1.361,1.993,3,4],[7.447,1.289,1.535,3,3]],red)
  f=quay(879.631,10.242,8.932,1.579,dark,{cap:.428,pipe:-1,pots:4})
  shopCase(f,{head:2.932,tint:blue,entry:0,lights:2,trade:'music',shelves:2,blind:'striped'})
  rooms(f,[-2.732,0,2.732],[[4.855,1.361,1.993,3,4],[7.447,1.289,1.535,3,3]],red)
  f=quay(888,10.854,8.944,1.578,red,{cap:.416,hand:-1})
  plate(f,'beer',oxblood,1,3,{style:'oak',shelves:2,awning:true})
  rooms(f,[-2.715,.031,2.764],[[4.855,1.361,1.993,3,4],[7.447,1.289,1.535,3,3]],dark)
}

// Carter's Yard, POX0107592 (Aug. 1908). The two square posts in
// the plate stand clear of the white house. Keep the leaves folded
// in against the sides of the entry. The opening width is inferred.
function cartersYard(){
  const g=run(438,834,438,840),post=1.897
  function railing(f,width,n,moving){
    const low=moving?.132:.177
    for(const y of [low,1.206])f.box(0,y,0,width,.043,.058,iron)
    for(let j=0;j<n;j++)picket(f,{x:width*((j+.5)/n-.5),height:1.464-low,y:low,twisted:false,tip:.127})
    if(!moving)f.box(0,.044,0,width,.224,.277,rag)
    f.obstacle(0,0,width,moving?.108:.277)
  }
  for(const k of sides){
    const x=k*post
    g.box(x,.633,-.123,.161,1.928,.161,wood)
    g.box(x,1.579,-.123,.206,.069,.207,wood)
    g.cyl(x,1.652,-.123,.023,.145,.096,wood,4,pi/4)
    g.obstacle(x,-.123,.162,.162)
    railing(face(g,k*(3+post)/2,-.123),3-post,8,false)
    const hinge=face(g,k*(post-.112),-.237,pi/2)
    for(const y of [.169,1.219]){
      hinge.box(-.067,y,k*.052,.151,.064,.132,iron)
      hinge.cyl(0,y,0,.024,.024,.186,iron,12)
      hinge.cyl(0,y+.087,0,.029,.029,.012,iron,12)
    }
    railing(face(hinge,.889,0),1.778,14,true)
    for(const u of [.016,1.769])hinge.box(u,.706,0,.042,1.279,.057,iron)
  }
}

function cartScreen(f,z){
  const w=f.w*.509,x=f.w/2-w/2
  f.box(x,1.183,z,w,2.696,.108,wood)
  f.obstacle(x,z,w,.148)
  for(let j=0;j<24;j++)f.box(x+w*((j+.5)/24-.5),1.248,z+.058,w/24-.004,2.526,.027,oak)
  for(const k of sides)f.box(x+k*(w/2-.072),1.196,z,.17,2.841,.165,wood)
}


// POX0106373 (1907) looks north between the two inns. The pale
// three-bay block further right in POX0070097 and POX0116624 lies
// beyond the chequer brick end carrying the Hall's advertisement.
// POX0104144 is much later (1967). Borrow the truncation on Isis
// Street and the position of the door, not the later bar fittings.
function bridgeInns(){
  const plate='POX0106373 (1907). POX0104144 (1967) for the angle to Isis Street.'
  const anchor=plot('old-anchor',[426.36,913.52],[423.298,911.386],3.30952,9.318,1.654,red,plate)
  const {front,ends}=mitredRange({...anchor,leftReturn:true,rightReturn:true,
    leftBoundary:[427,918],rightBoundary:[416.4,912.372]})
  // The rear wing runs from the cut-off corner back to the river.
  const wing=plot('anchor-river',[427,918],[418.49492,912.07255],5.118,9.318,1.651,dark,plate)
  const back=mitredRange({...wing,leftReturn:true,rightReturn:true,
    leftBoundary:[416.763,919.463],rightBoundary:[416.763,919.463]})
  front.door({id:'corner',width:1.654,height:2.224,paired:true,paint:bottle,sill:.119,fanlight:'round',fanHeight:.791})
  front.box(0,.021,.143,1.937,.19,.447,bath)
  for(const g of [front,ends[-1],ends[1]]){
    const x=g===ends[1]?-.415:0
    rooms(g,[x],[[4.982,1.449,2.083,3,4],[7.772,1.295,1.683,3,4]],dark)
    if(g!==front)light(g,'bar',x,1.663,2.165,1.948,3,4)
    band(g,0,3.646,g.w,bath,.018)
    band(g,0,9.029,g.w,bath,0,true)
  }
  front.sign('OLD ANCHOR',0,3.397,.096,front.w-.169,.441,bottle,trim)
  spout(ends[1],anchor.eaves,1.919)
  const river=back.ends[-1]
  // The view off the deck puts six pots across the sky above
  // a pale triangle. Only one sash is visible above the hire office.
  // The second storey and the valley behind the pediment are inferred.
  crossGable(river,'river-pediment',{x:0,depth:2.859,eaves:9.318,rise:1.421,width:river.w-.141,
    coping:wood,wall:lime,cover:slate})
  band(river,0,9.171,river.w,bath)
  light(river,'river',-1.392,7.654,1.578,1.472,3,4)
  light(river,'river-lower',-1.392,5.377,1.417,1.794,3,4)
  for(const k of sides)light(back.ends[1],'annex-'+k,k*1.586,4.799,1.271,1.703,3,4)
  stack(river,0,10.583,-2.283,6,red)

  // NHLE 1319913. Low stucco office with the gable and fanlight
  // looking at the bridge. The hire counter faces St Aldate's.
  const office=plot('harris',[427.6,923],[427,918],6.3,3.487,1.254,lime,
    'NHLE 1319913. South Oxford History, Folly Bridge toll house and POX0106373 (1907).')
  office.gableEnds=[-1]
  const {front:hire,ends:{[-1]:gable}}=streetRange(office)
  entry(hire,'door',1.34,1.039,2.162,bottle,.427)
  light(hire,'hire',-.97,1.693,2.279,1.794,3,4)
  gable.door({id:'south',width:.987,x:-1.217,height:2.147,sill:.182,paint:bottle,fanlight:'round',fanHeight:.479,kind:'glazed'})
  for(let i=0;i<2;i++)gable.box(-1.217,.04+i*.092,.369-i*.172,1.494,.113,.42-i*.087,bath)
  light(gable,'side',1.225,1.668,1.411,1.535,3,4)
  const notice=face(gable,.43,.088)
  notice.box(0,3.103,0,4.712,.734,.089,wood)
  notice.sign('G. HARRIS',0,3.173,.052,4.623,.431,trim,sable)
  for(const y of [2.851,2.909])notice.box(0,y,.052,4.105,.012,.028,trim)
  for(const k of sides)notice.cyl(k*2.241,3.119,.043,.009,.009,.028,iron,8,0,pi/2)
  stack(gable,.59,4.721,-2.86,2,dark)
  band(gable,0,3.461,gable.w)
  for(const k of sides)timber(gable,[k*3.15,3.49,.094],[0,4.744,.094],{width:.121,depth:.133,chamfer:.006,colour:wood})

  const h=9.087
  const {front:inn,right:end,rear}=hippedRange({...plot('dolphin',[441,888],[442,900],14,h,2.173,red,
    'POX0106373 (1907), POX0107592 (1908) from Carter’s Yard.'),roof:{kind:'hipped',rise:2.173,cover:slate}})
  bar(inn,oxblood,5,'DOLPHIN & ANCHOR')
  rooms(inn,[-3.897,0,3.897],[[5.116,1.423,1.948,3,4],[7.854,1.344,1.461,3,4]],bath)
  rooms(end,[-2.478,3.621],[[1.884,1.771,1.89,3,4],[5.116,1.548,1.948,3,4],[7.854,1.436,1.461,3,4]],bath)
  entry(end,'quay',.452,1.392,2.408,bottle,.492)
  rooms(rear,[-3.626,0,3.626],[[4.682,1.328,1.797,3,4],[7.563,1.213,1.384,3,4]])
  entry(rear,'cellar',-2.732,1.619,2.269,oak,0,'boarded')
  bondRun([{f:inn},{f:end}],{pattern:['Rpt','ptR'],palette:{r:red,p:'#d2b28e',t:'#87493e'},
    beds:Array.from({length:57},(_,i)=>.304+i*.152),reveal:.052})
  for(const g of [inn,end]){
    band(g,0,h-.323,g.w,bath,0,true)
    spout(g,h,g.w/2-.087)
  }
  stack(face(inn,0,-6.88,pi/2),0,h+1.893,1.05,5,dark)
  for(const k of sides){
    end.box(k*5,h+.651,-.433,.112,1.867,.112,iron)
    end.beam(k*5,h+1.411,-.433,k*5,h+.422,-1.836,.083,iron)
  }
  end.box(0,h+.884,-.408,13.459,1.019,.084,wood)
  end.sign("HALL’S     ALES & STOUT",0,h+.885,-.351,13.316,.949,oxblood,trim)
}

// Mill stream courts, including the narrow sheds flanking Wyatt's
// Yard. The open ends to the river are deliberate. Loft hatches and
// the timber framing of the two wharf buildings are conjectural.
function store(id,x,z,X,Z,depth,h,n,wall,wharf=false){
  const rise=depth*.29
  const {front:f,rear,ends}=streetRange({id:'lower-aldates/'+id,
    from:[x,z],to:[X,Z],period:1907,source,depth,eaves:h,wall,
    inferred:'Roof profile, yard doors and fenestration',gableEnds:wharf?[-1,1]:undefined,
    roof:{kind:'pitched',rise,cover:slate}})
  for(let j=0;j<n;j++){
    const u=f.w*((j+.5)/n-.5)
    if(h>5.5){
      light(f,'loft-'+j,u,h-1.24,1.3,1.36,3)
      light(rear,'loft-'+j,-u,h-1.24,1.25,1.36,3)
    }
    if(j%3===0||wharf){
      const width=Math.min(wharf?3.59:2.62,f.w/n-.56),height=Math.min(h-.59,2.94)
      cart(f,u,width,height,'cart-'+j)
    }else light(f,'workshop-'+j,u,1.68,1.56,1.47,3,3)
  }
  spout(f,h,f.w/2-.145)
  if(wharf)for(const k of [-1,1]){
    const end=ends[k],width=depth*.59
    end.door({id:'boat',width,height:3.19,kind:'boarded',paired:true,paint:'#4b4438'})
    end.box(0,3.47,.107,width+.52,.245,.35,oak)
    for(const side of [-1,1]){
      light(end,'loft-'+side,side*depth*.18,h-1.28,1.69,1.51,3,3)
      end.beam(side*depth/2,h,.076,0,h+rise,.076,.193,trim)
    }
    end.box(0,h+.49,.28,.23,.3,1.71,oak)
    end.beam(0,h-.29,0,0,h+.45,.91,.15,oak)
    end.cyl(0,h+.29,1.02,.17,.17,.107,iron,10,pi/2)
  }
}

function millYards(){
  store('mill-north',436,687,482,681,11.5,6.32,9,stone)
  store('floyd-workshop',450,713,480,709,6.7,4.1,6,red)
  store('floyd-shed',444,733,500,727,3.1,3.26,11,red)
  store('floyd-store',452,741,484,738,5,4.05,7,stone)
  store('mill-shed',442,753,492,750,3.35,3.28,10,dark)
  store('mill-loft',464,776,488,776,8.86,6.3,6,buff)
  store('wyatt-north',445,791,481,791,7.1,5.74,7,red)
  store('wyatt-south',449,821,468,821,7.4,6.18,5,stone)
  store('wharf-store',458,859,483,856,11.07,6.44,6,red)
  store('wharf-shed',455,873,491,871,5.88,4.39,6,stone)
  store('boat-house',485,886,476,909,8.9,5.84,4,dark,true)
  store('crane-yard',456,895,458,922,12,6.06,5,red,true)
}
