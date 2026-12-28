import {cowleyWest} from '../../survey/eastStreetSurvey.js'
import {pitchedCobbles} from '../../survey/pitchedCobbles.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {brace} from '../../architecture/craft/timber.js'
import {arch,face,run,pi,pitch,slate,stack,trim,gilt,iron,stone,gradedSill,groundLevel} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {streetRange} from '../../architecture/stoneRange.js'

const red=material('brick','#a45640'),stock=material('brick','#b69368'),brown=material('brick','#875643')
const stucco=material('render','#d6c8ab'),cover=material('slate',slate)
const green='#2b443a',wine='#653532',blue='#2c3d4b',umber='#493834'
const source='OS 25-inch Headington SP5206/5205, Oxford History Cowley Road 1891/1893 numbering tables. Street View 2022–26 for surviving upper walls only.'
const inferred='Party lines under continuous hatching, roof heights, back rooms, joinery, colours and stock. Trades indicate earlier uses, not confirmed 1905 occupancies.'

function site(numbers,start,end,depth,eaves,rise,wall,evidence=''){
  return {id:'cowley-road/'+numbers,period:1905,source:source+' '+evidence,inferred,
    from:cowleyWest(...start),to:cowleyWest(...end),depth,eaves,wall,roof:{kind:'pitched',rise,cover}}
}

function sash(f,id,x,y,width=1.04,height=1.49,lights=1){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:2})
}

// Kelly 1893, SW 94–188 & NE 119–167 in the Oxford History tables.
// The trades survive in the record, stock and canvas patterns are
// conjectural. 100 made cricket balls. At the fruiterers use low
// inclined trays. The butcher's rail clears the splayed plate returns.
function shop(f,number,x,width,trade,tint,entry,options){
  const special=['butcher','fruit','cricket'].includes(trade)
  f.shop({id:'case-'+number,x,width:width-.045,trade,tint,entry,...options,...(special?{shelves:0}:{})})
  if(!special)return
  const u=x-entry*.59,len=width-2.4,wood={ornament:'#9c7146'}
  const edge={ornament:'#d6bb84'},dark={ornament:iron}
  if(trade==='butcher'){
    f.box(u,.79,.34,len,.27,.415,wood)
    f.box(u,.965,.34,len+.081,.081,.443,edge)
    f.box(u,2.318,.354,len,.038,.038,dark)
    for(const k of [-1,1])f.box(u+k*(len/2-.03),2.431,.354,.025,.23,.025,dark)
    const n=Math.floor(len/.51)
    for(let j=0;j<n;j++){
      const a=u+len*((j+.5)/n-.5)
      f.box(a,2.207,.35,.023,.216,.023,dark)
      f.cyl(a,2.046,.35,.052,.082,.179,edge,7)
      f.ball(a,1.825,.351,.158,.221,.138,{ornament:'#783d32'})
    }
    return
  }
  const n=Math.max(1,Math.floor(len/.67)),w=len/n
  for(let j=0;j<n;j++){
    const a=u+(j+.5-n/2)*w
    if(trade==='cricket'){
      for(const y of [.69,1.28,1.87]){
        f.box(a,y,.359,w,.065,.389,wood)
        f.box(a,y+.041,.55,w,.075,.022,edge)
        for(let i=-2;i<=2;i++){
          f.ball(a+i*.121,y+.081,.466,.043,.043,.043,{ornament:'#882e24'})
          f.box(a+i*.121,y+.079,.508,.053,.006,.005,edge)
        }
      }
    }else{
      for(const k of [-1,1])f.box(a+k*(w/2-.046),.683,.322,.052,.323,.341,wood)
      f.box(a,.83,.356,w-.027,.12,.417,wood,0,0,.44)
      f.box(a,.785,.552,w-.015,.141,.025,edge)
      for(let i=0;i<3;i++)for(let l=-1;l<=1;l++){
        const colour={ornament:j%2?'#98a459':'#c57732'}
        f.ball(a+l*.165,.918+i*.055,.471-i*.118,.078,.071,.078,colour)
      }
    }
  }
}

// POX0147141, looking SE from Marston Street, 1900–10. Count back
// from the high bay to the hanging lamp: a single low roof runs over
// the shops and hips round Lipton's cut corner. Both fascias read
// LIPTON. The splay survives (Street View July 2026). Cut inferred.
function marston(){
  const spec=site('118-126',[118.8,15.9],[94,15],8.3,6.06,2.15,stock,'POX0147141, 1900–10. Lipton and adjoining two-storey range.')
  const s=run(...spec.from,...spec.to),r=s.w/2,c=1.46,{depth:d,eaves:h,wall,roof}=spec
  const plan=[[-r,0],[r-c,0],[r,-c],[r,-d],[-r,-d]]
  const base=-1.42,model=building(s,{...spec,roof:{...roof,kind:'hipped'},width:s.w,base,outline:plan.map(p=>s.survey(...p))})
  const angle=face(s,r-c/2,-c/2,pi/4)
  s.footprintPolygon(plan)
  s.obstacle(0,-(d+c)/2,s.w,d-c)
  s.obstacle(-c/2,-c/2,s.w-c,c)
  angle.obstacle(0,-.54,c*Math.SQRT2,1.08)
  const front=model.elevation('front',face(s,-c/2,0),{skin:true,width:s.w-c})
  const cut=model.elevation('splay',angle,{skin:true,width:c*Math.SQRT2})
  const side=model.elevation('marston',face(s,r,-(d+c)/2,pi/2),{skin:true,width:d-c})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true})
  const y=(h+base)/2
  s.box(-.08,y,-(d+c-.16)/2,s.w-.16,h-base,d-c-.16,wall)
  s.box(-c/2,y,-(c+.16)/2,s.w-c,h-base,c-.16,wall)
  angle.box(0,y,-.91,c*Math.SQRT2,h-base,1.5,wall)
  const [a,b,k,m,n]=plan.map(([x,z])=>[x,h,z])
  const low=[-r,h+roof.rise,-d/2],hip=[r-d/2,h+roof.rise,-d/2]
  roofPlanes(s,{faces:[[a,b,hip,low],[b,k,hip],[k,m,hip],[m,n,low,hip]],colour:slate,thickness:.11})
  s.gable(-r+.095,h,-d/2,.19,roof.rise,d,wall)
  for(const f of [front,cut,side,rear])f.box(0,h-.11,.04,f.w,.18,.25,trim)
  // Front stations relative to the high party wall. Single narrow
  // lights interrupt the pairs; keep the cut itself blind upstairs.
  for(const [i,u] of [1.38,3.62,6.18,9.42,11.51,14.67,16.6,18.52,21.59].entries())
    sash(front,'upper-'+i,u-front.w/2,4.85,1,1.44,2)
  const lipton={name:'LIPTON',font:'block',return:'square'}
  let left=0
  for(const [number,end,trade,tint,entry] of [
    [126,5.1,'tea',wine,1],[124,8.95,'fruit',green,-1],[122,13.3,'jars',umber,1],
    [120,18.76,'butcher',blue,-1],[118,front.w,'tea',green,-1]]){
    const x=(left+end)/2
    shop(front,number,x-front.w/2,end-left,trade,tint,entry,number===118?lipton:{})
    sash(rear,'upper-'+number,r-x,4.55)
    sash(rear,'kitchen-'+number,r-x,1.54,1.15,1.32,2)
    left=end
  }
  shop(side,118,-1.13,side.w-2.26,'tea',green,1,lipton)
  sash(side,'room',-1.61,4.83,1.14,1.5,2)
  sash(side,'stairs',2.13,4.41,.87,1.23,2)
  // Dark vertical recess on the splay under the small fascia.
  // Leave the threshold free between the two returning stallboards.
  const sill=gradedSill(cut,0,1.1,.096)
  cut.door({id:'corner',x:0,width:1.04,sill,height:2.25,kind:'glazed',
    paint:green,trim:green,fanlight:'square',fanHeight:.49})
  cut.box(0,sill-.093,.307,1.21,.165,.74,stone)
  for(const k of [-1,1]){
    cut.opening({id:k<0?'plate':'right-plate',kind:'fixed',x:k*.734,y:1.706,width:.307,height:2.21,lights:1,rows:1})
    cut.box(k*.854,.302,.271,.55,.66,.622,green)
    cut.box(k*.994,1.66,.293,.161,2.55,.713,green)
    cut.box(k*.574,1.726,.109,.079,2.51,.29,green)
  }
  cut.box(0,3.24,.324,cut.w+.42,.82,.769,green)
  cut.box(0,3.642,.408,cut.w+.49,.124,.89,green)
  cut.sign('LIPTON',0,3.25,.716,cut.w-.17,.41,green,gilt)
  stack(s,r-4.98,h+roof.rise-.09,-d/2,5,brown)
  for(const u of [5.1,13.3])stack(s,u-r,h+roof.rise-.17,-d/2,4,brown)
}

// One roof per building group. Stations are measured from the left
// party wall as seen across Cowley Road. The last case meets the return.
function range(spec,plots,options={}){
  const {wall,depth,eaves:h,roof}=spec
  const {front:f,rear,ends}=streetRange({...spec,gableEnds:options.ends})
  const tall=h>8,level=tall?5.02:(h+3.7)/2
  for(const plane of [f,rear]){
    plane.box(0,h-.087,.093,plane.w,.137,.182,iron)
    const x=plane.w/2-.082,foot=groundLevel(plane,x)+.137
    const bottom=plane===f?3.75:foot
    plane.box(x,(h+bottom)/2,.093,.076,h-bottom,.089,iron)
    plane.box(x,h-.21,.103,.16,.168,.145,iron)
    if(plane===rear)plane.beam(x,foot+.05,.104,x,foot-.072,.247,.086,iron)
  }
  let start=-f.w/2
  for(const plot of plots){
    const {no,trade,tint=green,entry=-1,name,bays=2,wing,oriel,gable,dormers}=plot
    const end=(plot.until??f.w)-f.w/2,width=end-start,x=(end+start)/2
    if(trade)shop(f,no,x,width,trade,tint,entry,{name,awning:plot.awning,arched:plot.arched,return:plot.turn??'splay',lodging:plot.lodging})
    else{
      const u=x+entry*(width/2-.99),sill=gradedSill(f,u,1.04,.147)
      f.box(u,sill-.123,.199,1.159,.219,.431,stone)
      f.door({id:'entry-'+no,x:u,width:.99,sill,height:2.13,fanlight:'square',fanHeight:.44,paint:tint})
      sash(f,'parlour-'+no,x-entry*.76,1.66,1.35,1.62,2)
    }
    if(oriel){
      const tiers=[{y:level,height:tall?1.75:1.56}]
      if(tall)tiers.push({y:7.81,height:1.56})
      f.bay({id:'bay-'+no,x:x+(plot.offset??0),width:oriel,frontWidth:oriel*.57,
        lights:oriel>2.6?2:1,projection:.56,base:3.75,top:h-.16,tiers,courses:tall?[6.44]:[],surround:trim})
    }else for(let i=0;i<bays;i++){
      const u=x+((i+.5)/bays-.5)*width*(plot.span??.84)
      const w=bays===1?1.37:1.05
      sash(f,'room-'+no+'-'+i,u,level,w,tall?1.78:1.48)
      if(tall)sash(f,'upper-'+no+'-'+i,u,7.76,w,1.49)
    }
    if(gable){
      const span=plot.shared?f.w/2-start:width,rise=Math.min(roof.rise,span*.56)
      const g=crossGable(f,'gable-'+no,{x:start+span/2,width:span-.11,eaves:h,rise,depth:depth/2,wall,cover,z:.06})
      if(gable==='round'){
        g.opening({id:'attic',kind:'fan',x:0,y:h+rise*.33,width:1.02,height:rise*.56,lights:1,rows:2})
        arch(g,0,h+rise*.61-.51,.59,.59,.042,.12,brown)
      }else sash(g,'attic',0,h+rise*.32,1.16,rise*.52,2)
    }
    if(dormers){
      const slope=2*roof.rise/depth
      for(const [j,dx] of dormers.entries()){
        const y=h+.74*slope
        const g=crossGable(f,'dormer-'+no+'-'+j,{x:x+dx,width:1.53,base:y,eaves:y+1.19,
          rise:.57,depth:1.76/slope,wall:stucco,cover,z:-.74})
        sash(g,'attic',0,y+.62,.98,1.02,2)
        for(const k of [-1,1])g.box(k*.715,y+.58,-.62/slope,.09,1.16,1.24/slope,slate)
      }
    }
    if(plot.stack){
      // A party shaft may straddle an internal division. At the exposed
      // end keep the full breast and saddle inboard of the verge.
      const station=Math.min(end-.23,f.w/2-.194*plot.stack-.225)
      stack(f,station,h+roof.rise-.29,-depth/2,plot.stack,brown)
    }
    sash(rear,'bedroom-'+no,-x,4.46,1.09,1.33,2)
    if(tall)sash(rear,'loft-'+no,-x,7.41,1,1.26,2)
    // OS fingers project off one side of a narrow court. Leave
    // the other half open to the scullery door.
    if(plot.court)plot.court(rear)
    else if(wing){
      const k=Math.sign(wing),d=Math.abs(wing),w=Math.min(width-1.62,2.76)
      const u=-x+k*((width-w)/2-.05)
      wingWalls(rear,'wing-'+no,u,w,d,k)
      rear.block(u,d/2,w,d)
      pitch(face(rear,u,d/2,pi/2),0,2.84,0,d,w,.78,cover,brown)
      const end=rear.elevation('scullery-'+no,face(rear,u,d),{width:w,base:-1,top:2.84,wall:brown,skin:true})
      sash(end,'light',0,1.5,1.09,1.19,2)
      yardDoor(rear,'yard-'+no,-x-k*(width/2-.76))
    }else sash(rear,'kitchen-'+no,-x,1.46,1.15,1.35,2)
    start=end
  }
  for(const [end,g] of Object.entries(ends??{})){
    const k=Number(end)
    sash(g,'landing',k*depth*.22,4.21,.9,1.43,2)
    sash(g,'room',-k*depth*.22,level,1.12,1.49,2)
    if(tall)for(const j of [-1,1])sash(g,'upper-'+j,j*depth*.22,7.75,1.03,1.46,2)
    if(options.returnShop)shop(g,'return',-k*depth*.19,depth*.58,options.returnShop,options.tint??green,k)
    else sash(g,'back',k*depth*.1,1.61,1.12,1.38,2)
    yardDoor(g,'yard',k*depth*.34,.94)
  }
  if(options.parapet){
    f.box(0,h+.23,0,f.w,.53,.32,wall)
    f.box(0,h+.51,0,f.w+.08,.105,.44,trim)
    for(const k of [-1,1]){
      f.box(k*(f.w/2-.145),h+.239,-.485,.29,.498,.99,wall)
      f.box(k*(f.w/2-.145),h+.51,-.594,.396,.105,.825,trim)
    }
  }
  return f
}

function yardDoor(f,id,x,width=.86,paired=false){
  const sill=gradedSill(f,x,width+.22,.13)
  f.door({id,x,width,height:paired?2.46:2.12,sill,kind:'boarded',paired,paint:umber})
  f.box(x,sill-.121,.156,width+.218,.242,.47,material('ashlar',stone))
  f.box(x,sill+(paired?2.58:2.22),-.021,width+.439,.198,.267,material('wood','#645243'))
}

// The short returns have room only for the door from the house. The
// longer fingers face the open side of their own plot. Leave the other
// cheek blind against the adjoining yard.
function wingWalls(rear,id,x,w,d,k){
  const span=d-.16
  rear.box(x+k*.08,.92,span/2,w-.16,3.84,span,brown)
  const flank=rear.elevation(id,face(rear,x-k*w/2,span/2,-k*pi/2),
    {width:span,base:-1,top:2.84,wall:brown,skin:true})
  if(span>3.6)yardDoor(flank,'door',k*(1.02-span/2))
  const from=span>3.6?1.82:0,count=Math.max(1,Math.floor((span-from)/2.55))
  for(let i=0;i<count;i++){
    const u=k*(from+(span-from)*(i+.5)/count-span/2)
    flank.opening({id:'casement-'+i,kind:'casement',x:u,y:1.71,width:1.015,height:1.04,lights:2,rows:3})
  }
  eavesGutter(flank,d,2.77,.158,k*.08)
  fallPipe(flank,k*(span/2-.105),2.77,groundLevel(flank,k*span/2),.158)
}

// 136, grocer and post office on the James Street corner (Oxford History,
// Old Oxford, Cowley Road c.1900). OS Headington SP5205 shows a long arm
// against James and a return across the south end. Retain the unhatched
// court beside it and the lane beyond. Heights, hipped joint, delivery
// doors and division between store and wash-house are inferred.
function radboneCourt(rear){
  const w=rear.w,r=w/2,d=15.45,b=4.29,h=3.19,span=d-b
  pitchedCobbles(rear,b-r,r,0,span,(x,z)=>groundLevel(rear,x,z)+.055,136)
  const outer=face(rear,-r,d/2,-pi/2)
  const street=rear.elevation('james-store',outer,{width:d,base:-1,top:h,wall:red,skin:true})
  const inside=rear.elevation('court-store',face(rear,-r+b,span/2,pi/2),
    {width:span,base:-1,top:h,wall:brown,skin:true})
  const cross=rear.elevation('wash-house',face(rear,b/2,span,pi),
    {width:w-b,base:-1,top:h,wall:brown,skin:true})
  rear.block(-r+b/2,span/2,b,span)
  rear.block(0,d-b/2,w,b)
  rear.box(-r+b/2,(h-1)/2,span/2,b-.32,h+1,span,brown)
  rear.box(.08,(h-1)/2,d-b/2+.08,w-.16,h+1,b-.16,red)
  rear.box(-r+b/2+.08,(h-1)/2,span+.08,b-.16,h+1,.16,brown)
  const hip=b/2+.118,y=h+.046
  roofPlanes(rear,{wings:[
    {x:-r+b/2,z:d/2,y,width:d+.236,depth:2*hip,rise:1.36,hip:[hip,0],yaw:pi/2},
    {z:d-b/2,y,width:w+.236,depth:2*hip,rise:1.36,hip}],
    colour:cover,thickness:.122,flashing:'#68686a'})
  // Saddle chase along the two inclines where the store dies into the
  // taller party wall. The lower edge laps the first course of slate.
  const angle=Math.atan(1.36/hip)
  for(const k of [-1,1]){
    const x=-r+b/2+k*hip/2
    rear.box(x,y+.76,.047,Math.hypot(1.36,hip)+.05,.178,.119,material('lead','#706c6c'),0,-k*angle)
  }
  yardDoor(street,'loading',2.38,2.21,true)
  for(const x of [-5.91,-3.36,-.81,5.63]){
    street.opening({id:'high-'+x,kind:'casement',x,y:2.013,width:1.18,height:.958,lights:2,rows:2})
    street.box(x,2.579,.02,1.546,.174,.209,material('brick','#8d4733'))
  }
  yardDoor(inside,'stores',-2.29,1.36,true)
  sash(inside,'desk',2.9,1.53,1.273,1.42,2)
  yardDoor(cross,'wash',2.62)
  for(const x of [.31,-2.51])sash(cross,'back-'+x,x,1.57,1.063,1.29,2)
  yardDoor(rear,'yard-136',3.14)
  for(const f of [street,cross,inside]){
    eavesGutter(f,f.w,h-.068)
    fallPipe(f,f.w/2-.215,h-.068,groundLevel(f,f.w/2-.215))
  }
}

// The 2024/2026 views from Stockmore and Marston show the small
// double gable with a single iron balcony, then, east of the Lyric,
// the paired attic lights of 108 and 110. The rest of 112–116 was
// replaced; its low end and the division there are conjectural.
function stockmore(){
  range(site('94-100',[26.6,11],[9.8,10.3],9.1,6.19,2.11,stock),[
    {no:100,until:4.15,trade:'cricket',tint:blue,wing:-3.4},
    {no:98,until:8.1,trade:'fruit',awning:true,entry:1,stack:4},
    {no:96,until:12,trade:'tailor',tint:umber},
    {no:94,trade:'bread',tint:green,entry:1,stack:3,wing:6.6}
  ])
  const pair=range(site('102-104',[37,11],[27.2,11],8.45,6.46,2.68,stock),[
    {no:104,until:4.88,trade:'confectioner',tint:blue,oriel:2.83,gable:true,stack:3,wing:-3.6},
    {no:102,trade:'tailor',entry:1,oriel:2.83,gable:true}
  ])
  pair.box(0,3.82,.64,pair.w,.14,1.31,slate)
  for(const y of [3.98,4.61])pair.box(0,y,1.26,pair.w,.042,.048,umber)
  for(let j=-25;j<=25;j++)pair.box(j*.19,4.28,1.26,j%5?.027:.055,.71,.045,umber)
  for(const k of [-1,1]){
    for(const y of [3.98,4.61])pair.box(k*4.75,y,.64,.048,.046,1.26,umber)
    for(let j=0;j<6;j++)pair.box(k*4.75,4.28,.12+j*.19,.04,.71,.035,umber)
  }
  range(site('108-116',[80.6,13.8],[54,11],8.8,6.59,2.89,red),[
    {no:116,until:7.34,trade:'butcher',awning:'striped',entry:1,tint:wine,wing:5.8,stack:3},
    {no:'west-room',until:13.82,tint:umber},
    {no:110,until:19.91,trade:'hats',tint:green,gable:true,stack:4,wing:-5},
    {no:108,trade:'confectioner',tint:wine,gable:true,entry:1}
  ],{ends:[-1]})
}

// The postcard puts a full storey of exposed flank above the low
// shops, then an oriel of two tiers over a slender arcade. Beyond it
// are three short fronts with three sashes each and 2/1/2 dormers.
function schoolEnd(){
  const tower=range(site('128',[126.5,16.1],[118.8,15.9],10.2,9.12,2.67,red,'POX0147141. Oriel, arcade, high blind flank.'),[
    {no:128,trade:'butcher',tint:wine,oriel:3.21,offset:1.86,stack:3,wing:8.3}
  ],{parapet:true})
  for(const [id,y] of [['first',5.02],['second',7.76]])sash(tower,id,-2.42,y,1.14,1.65)
  tower.box(0,6.44,.04,tower.w,.14,.17,trim)
  tower.box(0,3.83,.91,tower.w,.18,1.94,slate)
  // No kerbside posts: their exact line is unresolved and the angled
  // stays can spring off the case piers without closing the footway.
  for(const k of [-1,1])tower.beam(k*3.71,2.63,.57,k*3.71,3.78,1.81,.064,umber)
  // POX0147141: three arches spring from short iron pendants
  // over the walking line beneath the canopy.
  const rib={colour:iron,width:.068,depth:.083}
  for(let i=0;i<=3;i++){
    const x=tower.w*(i/3-.5)
    tower.box(x,3.43,1.813,.073,.66,.086,iron)
    if(i<3)for(const k of [-1,1]){
      const u=x+tower.w/6
      brace(tower,[u+k*tower.w/6,3.12,1.813],[u+k*.956,3.757,1.813],[u,3.757,1.813],rib)
    }
  }
  range(site('130-134',[149,16.97],[127.9,16.14],9.21,6.66,3.37,stock,'POX0147141. Dormer count checked from the old school side, July 2026.'),[
    {no:134,until:7.5,trade:'cloth',turn:'bow',lodging:true,bays:3,tint:umber,dormers:[-1.86,1.86],stack:4,wing:-10.4},
    {no:132,until:13.67,trade:'boots',turn:'square',bays:3,tint:blue,dormers:[0],entry:0},
    {no:130,trade:'china',bays:3,tint:green,dormers:[-1.73,1.73],stack:4,wing:6.3}
  ],{parapet:true,ends:[-1]})
}

// James Street to Crown Street. Surveyed from the gap in the south
// frontage at 216. The three gables above the tailors and bootmaker
// survive (July 2026, looking back from Crown Street). The quiet end
// wall and shallow pitch of the corner premises are estimates.
function james(){
  const corner=range(site('136',[213.7,19.6],[201.3,19.2],12.4,9.21,2.1,red),[
    {no:136,bays:4,trade:'post',entry:0,tint:blue,stack:4,court:radboneCourt}
  ],{ends:[1],parapet:true,returnShop:'paper',tint:blue})
  corner.box(0,6.38,.04,corner.w,.27,.18,trim)
  range(site('138-142',[233.5,20.45],[214.5,19.64],8.9,6.45,2.49,brown),[
    {no:142,until:6.52,trade:'paper',tint:umber,entry:1,stack:4,wing:-5.7},
    {no:140,until:12.81,entry:1,tint:green},
    {no:138,trade:'paint',tint:blue,stack:3,wing:4.6}
  ])
  // The third gable covers four sashes across two ground plots.
  const boots=range(site('144-150',[249.9,21.2],[233.5,20.45],9.4,6.48,2.95,red),[
    {no:150,until:4.3,trade:'cigars',turn:'square',entry:1,tint:wine,gable:'round',stack:3},
    {no:148,until:8.34,tint:blue,gable:'round'},
    {no:146,until:12.62,trade:'tailor',entry:1,tint:green,gable:'round',shared:true,stack:3,wing:4.5},
    {no:144,bays:2,tint:umber}
  ])
  for(const x of [1.247,3.053])arch(boots,x-boots.w/2,5.84,.61,.49,.053,.124,brown)
  range(site('152',[255.8,21.5],[249.9,21.2],11.1,6.22,2.65,stock),[
    {no:152,trade:'iron',entry:-1,tint:green,stack:3}
  ],{ends:[-1]})
}

// The modern broad frontage west of the Bullingdon obliterates the
// old divisions. Retain the three shop plots and Clayton's larger
// ironmongery from the directory. A paired projecting window, lower
// range and separate roof over the inn survive east of the Bullingdon.
function crown(){
  range(site('154-158',[284.2,22.36],[268.5,21.64],9.2,6.71,2.85,red),[
    {no:158,until:5.32,trade:'drugs',turn:'bow',entry:1,tint:blue,wing:7.6},
    {no:156,until:10.04,trade:'cloth',awning:'striped',tint:green,stack:4},
    {no:154,trade:'bread',tint:umber,wing:12.1}
  ],{ends:[1]})
  range(site('160',[293.8,22.8],[284.2,22.36],10.2,8.93,2.44,stock),[
    {no:160,bays:3,trade:'iron',tint:blue,entry:'both',stack:4,wing:3.9}
  ])
  range(site('162',[303.2,23.2],[293.8,22.8],9.1,6.66,2.38,brown),[
    {no:162,bays:3,trade:'pub',tint:umber,name:'BULLINGDON ARMS',entry:0,arched:true,wing:6.8,stack:4}
  ])
  range(site('164-166',[313.2,23.67],[303.2,23.2],8.4,6.22,2.62,stock),[
    {no:166,until:4.83,trade:'paper',entry:1,tint:blue,stack:3},
    {no:164,trade:'tea',tint:green,awning:true,wing:8.3}
  ])
  range(site('168-170',[324.3,24.18],[313.2,23.67],9.16,6.49,2.83,red),[
    {no:170,until:5.56,trade:'paint',tint:wine,oriel:2.71,stack:4,wing:-9.9},
    {no:168,trade:'photographs',entry:1,tint:umber,oriel:2.75,dormers:[0]}
  ])
  range(site('172',[336.4,24.74],[324.3,24.18],11.62,6.12,3.16,red),[
    {no:172,trade:'pub',tint:green,name:'AMPNEY COTTAGE',entry:'both',bays:4,dormers:[-3.03,3.03],stack:4}
  ],{ends:[-1],returnShop:'beer'})
}

// The run after Bullingdon Road breaks twice, first at the taller
// tavern and again before the nursery. Street View July 2026 shows
// the closely spaced timber gable faces, not their date or finish.
function nursery(){
  const row=range(site('174-180',[371.3,28.38],[351,26.15],10.7,6.31,2.76,stucco),[
    {no:180,until:5.42,trade:'tailor',oriel:2.85,tint:wine,stack:3},
    {no:178,until:10.38,trade:'fruit',awning:true,gable:true,bays:3,span:.75,tint:green},
    {no:176,until:15.56,entry:1,gable:true,bays:3,span:.75,stack:3,wing:-9.18},
    {no:174,trade:'bread',gable:true,bays:3,span:.75,tint:umber,wing:11}
  ],{ends:[1]})
  for(const u of [7.9,12.97,18]){
    const x=u-row.w/2
    row.box(x,6.25,.14,4.75,.19,.14,umber)
    for(const k of [-1,1])row.box(x+k*.82,7.01,.115,.124,1.52,.116,umber)
  }
  range(site('182-184',[380.7,29.42],[371.3,28.38],10.1,9.04,2.52,red),[
    {no:184,until:4.09,bays:1,entry:-1,tint:green,stack:3},
    {no:182,trade:'pub',tint:wine,name:'CROWN TAVERN',oriel:3.36,entry:1,wing:11.3}
  ],{parapet:true})
  range(site('186-188',[391.9,30.66],[382,29.55],9.66,6.47,2.48,brown),[
    {no:188,until:4.77,trade:'parcels',tint:green,stack:3},
    {no:186,trade:'photographs',entry:1,tint:umber,wing:5.3}
  ],{ends:[-1]})
}

function princes(){
  // Oxford City Council, Heritage Asset Nomination, 2 April 2015,
  // p.97. The New Inn's present faience and gabled returns date to
  // 1916. The earlier elevations are conjectural on the OS plan.
  range(site('119',[180,-5.53],[189.4,-4.64],15.8,8.98,2.66,brown,'New Inn, pre-1916 elevation conjectural.'),[
    {no:119,trade:'pub',name:'NEW INN',entry:0,tint:wine,arched:true,bays:3,stack:4}
  ],{ends:[-1],returnShop:'beer',tint:wine})
  range(site('121-123',[190.25,-2.64],[198.1,-2.24],7.7,6.11,2.31,red),[
    {no:121,until:4.2,trade:'parcels',tint:green,bays:1,stack:3},
    {no:123,entry:1,tint:blue,bays:1}
  ])
  range(site('125-129',[198.1,-2.24],[210.1,-1.63],9.31,6.33,2.41,stock),[
    {no:125,until:3.93,trade:'boots',turn:'square',entry:1,tint:umber,oriel:2.33,wing:4},
    {no:127,until:8.1,trade:'tea',tint:green,oriel:2.39,stack:4},
    {no:129,entry:1,trade:'butcher',bays:1,tint:green}
  ])
  range(site('131-137',[210.1,-1.63],[227.65,-.74],8.93,6.18,2.26,stock),[
    {no:131,until:4.2,bays:1,wing:-4.13},
    {no:133,until:8.67,entry:1,trade:'bread',oriel:2.44,tint:wine,stack:3},
    {no:135,until:13.18,oriel:2.44,tint:blue,wing:3.74},
    {no:137,trade:'cloth',entry:1,tint:green,bays:1,stack:3}
  ])
  range(site('139-143',[227.65,-.74],[238.1,-.2],7.6,6.02,2.38,brown),[
    {no:139,until:3.8,trade:'photographs',tint:umber,bays:1},
    {no:141,until:7.15,entry:1,bays:1,stack:3},
    {no:143,bays:1,tint:wine}
  ])
  // POX0066485 / POX0066492 (1897) show Grafton's forecourt:
  // iron spearheads on dwarf masonry, deep pale splayed heads. The
  // Jubilee figure was temporary; the sculptor's yard stays open.
  const f=range(site('145',[238.1,-5.48],[242,-5.24],7.06,6.32,2.14,red,'POX0066485, POX0066492, forecourt attributed by trade.'),[
    {no:145,bays:1,entry:1,tint:umber,stack:3}
  ],{ends:[1]})
  // Five voussoirs, wider above. Keep the hairline mortar joints
  // converging below the head as in the close Jubilee photograph.
  const stone=new Color(trim),draw=mouldings(f)
  for(const [x,y] of [[-.76,2.47],[0,5.61]]){
    for(let i=-2;i<=2;i++){
      const a=(i-.474)/5,b=(i+.474)/5
      const l=[x+a*1.38,y,.045],r=[x+b*1.38,y,.045]
      draw(stone,l,r,[x+b*1.74,y+.45,.045],[x+a*1.74,y+.45,.045])
      draw(stone,l,[l[0],y,0],[r[0],y,0],r)
    }
  }
  f.box(-.69,.04,5,2.48,1.13,.24,brown)
  f.obstacle(-.69,5,2.48,.24)
  for(let j=0;j<14;j++)f.cyl(-1.87+j*.18,1.01,5,.019,.019,.93,umber,6)
  f.box(-.69,1.36,5,2.48,.042,.044,umber)
}

// Union Street and the school. Keep a break for the smith's access.
// The mill and smithy frontages have gone; the layout behind the
// two short road-facing blocks is particularly uncertain here.
function union(){
  range(site('147-151',[254.6,-.45],[266.6,.31],12,6.56,2.74,red),[
    {no:147,until:6.92,trade:'bread',tint:green,stack:4,wing:4.8},
    {no:151,trade:'paint',entry:1,tint:blue}
  ],{ends:[-1]})
  range(site('153-157',[311.55,3.92],[319.9,4.29],10.5,6.85,2.67,stock),[
    {no:153,until:4.36,trade:'corn',tint:umber,bays:1,wing:10.25},
    {no:157,trade:'boots',entry:1,tint:green,stack:3}
  ])
  range(site('159-161',[322.2,4.39],[329.1,4.71],7.95,5.92,2.35,brown),[
    {no:159,trade:'iron',entry:1,tint:umber,stack:3}
  ])
}

export function cowleyShops(){
  stockmore()
  marston()
  schoolEnd()
  james()
  crown()
  nursery()
  princes()
  union()
}
