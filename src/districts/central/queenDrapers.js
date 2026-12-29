import {run,face,pitch,pi,sides,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {throughPassage} from '../../architecture/passage.js'
import {course} from '../../architecture/geometry/moulding.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {scroll,ironBar} from '../../architecture/craft/wrought.js'
import {windowDressing} from '../../architecture/shopDisplays.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {retain} from '../../core/placement.js'
import {plot,range,house,waters,coping,balusters} from './queenFabric.js'
import {bath,buff,red,stock,lime,oak,metal,brass,slate,clay,cream,pine,blue,wine,ink,
  band,crown,drip,shop,sash,service} from './queenJoinery.js'

// Kelly’s Oxfordshire 1907 p.252 numbers east to west. The frontages
// face north. Retain the bend towards Carfax and the skew behind No.11.
const fronts=[[318,339],[308.14,344.27],[303.48,346.38],[299.53,348.14],
  [295.18,350.05],[291.15,351.81],[287.7,353.4],[284.2,354.92],[279.28,356.87],
  [273.9,358.66],[268.05,359.94],[254.65,362.55]]
const mahogany=material('wood','#572d24'),dun=material('brick','#87503c')
const sashPaint='#cfc4ac'

// Taunt POX0105663 (1897): opal pendants on curled iron stays,
// below the projecting shop cornice. Their spacing and the diameter
// of the globes are judged from the full height of the shop door.
function pendant(f,x,height){
  const g=face(f,x,.118,-pi/2),arm=retain(g,'lamp-bracket')
  arm.box(.026,height-.145,0,.061,.422,.091,metal)
  for(const y of [height-.292,height]){
    arm.cyl(.066,y,0,.017,.017,.041,brass,6,0,0,pi/2)
    arm.box(.444,y,0,.806,.027,.029,metal)
  }
  for(const k of sides){
    scroll(g,{x:.396+.173*k,y:height-.142,radius:.132,start:k>0?0:pi,hand:k,width:.017,
      to:[.842,height-.292,0],colour:metal})
  }
  ironBar(g,samples(23,t=>[.813+.141*Math.sin(t*pi/2),height-.144+.144*Math.cos(t*pi/2),0]),{colour:metal})
  arm.beam(.954,height-.144,0,.954,height-.443,0,.027,metal)
  arm.beam(.832,height-.292,0,.954,height-.292,0,.026,metal)
  revolve(g,metal,[[-.519,.166],[-.492,.171],[-.485,.143],[-.463,.124],
    [-.415,.073],[-.386,.053],[-.371,.061],[-.362,.047]].map(([v,r])=>[height+v,r]),{x:.954,z:0,steps:24,caps:true})
  arm.ball(.954,height-.676,0,.196,.224,.196,{gas:'#f7e6c2'})
  arm.ball(.954,height-.889,0,.033,.04,.033,brass)
}

function pediment(f,x,h,w,r,z,stone){
  f.gable(x,h,z,.186,r,w,stone,pi/2)
  band(f,h-.069,stone,drip,w+.152,x,z+.07)
  course(f,bath,[[x-w/2,h,z+.114],[x,h+r,z+.114],[x+w/2,h,z+.114]],drip)
}

// POX0105739 & POX0105673 (Taunt 1907) show both ends of the
// pedimented range: a dark wall and a pale pierced rail over the fascia.
// OBI pp.93–94, JOJ 11 Oct 1890 records mahogany, plate glass and TWO
// entrances. Six axes and two groups of three are a reading of the
// foreshortened views. The Victoria Place flank uses Minn's workroom
// lights and boarded access, POX0106186–90 (25 June 1914), by analogy.
function badcock(){
  const spec=plot('badcock',fronts[10],fronts[11],11.61,11.48,2.807,dun,
    'POX0105739, POX0105673 and POX0105663. JOJ 11 Oct 1890 p.6d. Minn POX0106186–90.',
    {gableEnds:[1],endIds:{1:'victoria-place'}})
  const {front:f,ends}=range(spec,{rooms:5,serviceDoor:3,flues:4,hand:-1})
  const span=f.w/2,station=(f.w-.458)/6
  stack(f,span-.791,13.994,-5.805,3,red)
  for(const k of sides){
    const g=shop(f,{id:k<0?'piece-goods':'showroom',x:k*span/2,width:span,top:3.975,
      trade:'cloth',depth:.652,tint:mahogany.tint,entry:k*.29,style:'brass',lights:2,
      stall:.58,pier:.166,door:1.49,splay:.385})
    // The wider pane looks into the inside corner of the lobby.
    const jamb=k*.29*(span/2-.166-.745)
    for(const hand of sides){
      const a=jamb+hand*1.13,b=hand*(span/2-.166)
      windowDressing(g,(a+b)/2,Math.abs(a-b),2,{trade:'cloth',shelves:2})
    }
  }
  f.box(0,3.537,.074,f.w,.533,.083,mahogany)
  f.sign('C. BADCOCK & CO.     •     DRAPERS',0,3.54,.121,f.w-.394,.481,mahogany.tint,cream,0,{font:'roman'})
  for(const y of [3.301,3.779])f.box(0,y,.129,f.w,.009,.012,brass)
  for(const k of sides)for(const x of [1.18,span-1.224])pendant(f,k*x,3.332)
  band(f,3.929,bath,crown)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*station
    for(const [l,y,h,w] of [[1,5.924,2.411,1.31],[2,9.462,2.157,1.283]]){
      sash(f,'showroom-'+l+'-'+j,x,y,w,h,1,2,{trim:sashPaint})
      for(const k of sides)f.box(x+k*(w/2+.043),y,.021,.091,h,.109,buff)
      band(f,y-h/2-.091,bath,drip,w+.249,x)
      if(l===1)pediment(f,x,y+h/2+.109,w+.329,.319,.082,bath)
      else archBand(f,x,y+h/2,.066,w/2+.074,.176,.118,buff)
    }
  }
  for(let j=0;j<3;j++){
    const x=(j-1)*2*station
    balusters(f,station-.243,x,4.168,.073,8)
    for(const k of sides){
      const u=x+k*station*.742
      f.box(u,4.485,.082,station*.486,.632,.293,buff)
      f.box(u,4.482,.236,station*.41,.475,.05,bath)
      f.box(u,4.484,.265,station*.352,.374,.014,buff)
      band(f,4.787,bath,drip,station*.5,u,.175)
    }
  }
  for(const k of sides){
    const u=k*station*2
    f.box(u,4.52,.128,1.527,.713,.317,bath)
    f.box(u,4.511,.298,1.295,.497,.041,buff)
    pediment(f,u,4.873,1.58,.248,.184,bath)
  }
  band(f,7.851,buff)
  band(f,11.159,bath,crown)
  coping(f,spec.eaves,dun,.558)
  const lane=ends[1]
  service(lane,-3.985)
  for(const [j,x] of [-1.82,.416,2.542,4.466].entries()){
    sash(lane,'workroom-'+j,x,1.593,j===3?1.133:1.884,1.514,j===3?3:5,3,{kind:'casement',trim:'#958875'})
    band(lane,.734,buff,drip,j===3?1.294:1.984,x)
  }
  for(const [i,x] of [-3.41,.591,4.098].entries()){
    sash(lane,'side-'+i,x,5.094,1.356,1.847,3,4)
    if(i!==0)sash(lane,'loft-'+i,x,8.892,1.098,1.613,2,3,{kind:'casement'})
  }
  downpipe(lane,{path:[[4.992,11.418,.168],[4.992,10.91,.168],[4.992,10.773,.09],[4.992,.203,.09],[4.992,.112,.178]]})
}

// POX0561796 (1900), POX0105717 (1897), POX0097964 (1930). Four
// coupled showroom bays, a narrow top storey and rooms OVER the entry.
// Keep the surveyed court mouth near (313.5,341.5). Its registration
// against Seary's former storefront is less certain than the bay count.
// The studio and Savage's division after Seary is inferred from Kelly's.
function stationers(){
  const s=run(...fronts[0],...fronts[1])
  const d=10.6,h=12.33,x=-.427,w=2.463
  const spec=plot('portrait',fronts[0],fronts[1],d,h,2.274,lime,
    'POX0561796, POX0105717 and POX0097964, façade and covered entrance. POX0106193, rear roofs.')
  const {front:f,rear:r}=throughPassage(s,spec,{id:'court',x,width:w,height:3.035,clearance:2.81,
    cheekWall:stock,soffit:{material:oak,thickness:.128},reveals:[
      {side:-1,id:'studio',doors:[{id:'studio-door',at:2.43,width:1.061,height:2.112,kind:'glazed',
        paint:blue,trim:blue,fanlight:'square',fanHeight:.435}]},
      {side:1,id:'stationery',doors:[{id:'counter',at:4.28,width:1.03,height:2.081,kind:'panelled',paint:pine},
        {id:'stores',at:8.64,width:1.46,height:2.169,kind:'boarded',paint:'#714736',paired:true}]}]})
  const left=x-w/2-.192,right=x+w/2+.192
  shop(f,{id:'portraits',width:s.w/2+left,x:(left-s.w/2)/2,trade:'photographs',
    tint:blue,depth:.719,displayOnly:true,lights:3,top:3.482,stall:.411,rows:3})
  shop(f,{id:'savage',width:s.w/2-right,x:(s.w/2+right)/2,trade:'paper',
    tint:pine,entry:1,depth:.647,top:3.482,stall:.496,door:1.146,lights:3,rows:3})
  f.box(0,3.284,.081,s.w,.508,.198,mahogany)
  f.sign('A. SAVAGE   •   STATIONER',0,3.283,.184,s.w-.237,.418,mahogany.tint,cream,0,{font:'egyptian'})
  f.box(0,6.518,.029,s.w-.232,.383,.067,blue)
  f.sign('NOVELTY ART PORTRAIT CO.',0,6.518,.065,s.w-.27,.349,blue,cream)
  for(const y of [3.464,6.737,9.614])band(f,y,buff)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*s.w/4
    for(const [level,y,height] of [[1,4.996,2.293],[2,8.201,2.301]]){
      sash(f,'pair-'+level+'-'+i,u,y,2.176,height,2,1,{kind:'fixed',trim:'#6e5546'})
      f.box(u,y+height*.269,-.031,2.168,.061,.075,oak)
      band(f,y-height/2-.097,buff,drip,2.391,u)
    }
    sash(f,'attic-'+i,u,10.898,1.134,1.732,1,2,{trim:'#876d53'})
    band(f,11.775,bath,drip,1.419,u)
    for(const y of [4.988,8.07,10.949])sash(r,'court-'+i+'-'+y,-u,y,1.16,1.633,2,4)
    if(i!==1&&i!==2)sash(r,'yard-'+i,-u,1.691,1.43,1.411,3,3,{kind:'casement'})
  }
  for(const k of sides){
    const u=x+k*(w/2+.092)
    f.box(u,1.493,.021,.184,3.078,.235,mahogany)
    for(const h of [.373,2.789])band(f,h,mahogany,drip,.242,u,.117)
    for(const j of sides)f.box(u+j*.047,1.603,.141,.011,2.342,.013,brass)
    stack(s,k*4.749,h+2.093,-d/2,3,dun)
  }
  for(let i=0;i<=4;i++){
    const z=-.117-(d-.234)*i/4
    f.box(x,2.948,z,w,.177,.235,oak)
    for(const k of sides){
      f.beam(x+k*w/2,2.517,z,x+k*(w/2-.435),2.947,z,.093,oak)
      const u=x+k*(w/2-.123)
      f.box(u,2.766,z,.246,.294,.258,oak)
      for(const y of [2.703,2.808])f.cyl(u,y,z+.134,.011,.011,.018,metal,6,0,pi/2)
    }
    if(i===1||i===3){
      f.cyl(x,2.736,z,.019,.019,.285,metal,8)
      f.cyl(x,2.505,z,.129,.169,.309,{gas:cream},6)
      f.cyl(x,2.682,z,.041,.204,.093,metal,6)
    }
  }
  for(let i=0;i<17;i++)f.box(x+w*((i+.5)/17-.5),3.026,-d/2,w/17-.004,.018,d,oak)
  pitch(s,0,h,-d/2,s.w,d,spec.roof.rise,slate,lime)
  coping(f,h,lime,.453)
  waters(r,h)
}

// Give the end of a square roof to its neighbour as a real party
// bearing. The others take the bisector of the changing street line.
function party(a,b,at){
  const [x,y]=fronts[a],[X,Y]=fronts[b]
  return [fronts[at][0]+Y-y,fronts[at][1]+x-X]
}

const eastPlate='Taunt POX0105717. POX0115480, surviving first floors during demolition. '
const middlePlate='POX0089667 looking west (1885), checked for retention against POX0105739 (1907) and POX0115480. '
const westPlate='Taunt POX0105673 (1907) looking west, and POX0105739 looking east. '

function clothiers(){
  const boots=plot('boots',fronts[1],fronts[2],11.392,9.644,2.306,lime,eastPlate,
    {leftBoundary:party(0,1,1),next:fronts[3]})
  house(boots,{trade:'boots',name:'FREEMAN HARDY & WILLIS',entry:1,tint:'#47332a',lights:3,
    style:'oak',return:'bow',depth:.696,arched:true,awning:true,font:'roman'},[
    [5.433,2.045,1.112,[-1.134,1.156],1],[8.235,1.614,1.063,[-1.134,1.156],1]
  ],{hand:-1,rooms:2,parapet:.406,trim:'#8e785f'})
  const star=plot('star',fronts[2],fronts[3],11.859,8.788,2.64,stock,eastPlate,
    {previous:fronts[1],rightBoundary:party(3,4,3)})
  const {front:g}=house(star,{trade:'grocer',name:'STAR SUPPLY STORES',tint:pine,
    depth:.531,top:3.329,entry:-1,door:.962,lights:2,rows:3,splay:.181,stall:.348,
    blind:[2.208,1.496,.381],font:'block'},[
    [4.827,1.947,2.905,[0],3,2,'fixed'],[7.446,1.617,1.517,[0],2]
  ],{flues:2,parapet:.35})
  band(g,5.988,bath)
  const office=plot('marychurch',fronts[3],fronts[4],11.373,10.239,3.429,red,
    eastPlate+'OBI p.94, No.6 rebuilt, JOJ 11 Oct 1879. Multiple offices in Kelly’s.',
    {square:true})
  const {front:f}=range(office,{flues:3,hand:-1})
  shop(f,{trade:'tailor',name:'MARYCHURCH & BLACKLER',style:'iron',tint:ink,
    lodging:true,return:'splay',depth:.672,lights:1,font:'egyptian'})
  f.bay({id:'offices',width:3.754,frontWidth:2.552,projection:.756,base:3.744,lights:3,
    joinery:'sash',rows:2,aperture:.681,returnAperture:.675,trim:cream,surround:buff,
    courses:[6.965],tiers:[{y:5.477,height:2.257,apron:{wall:red}},{y:8.662,height:2.159}],
    gable:{host:office,rise:2.24,barge:{width:.115,material:bath},post:.104},
    support:{strips:[[[3.61,.833,.45],[3.675,.919,.759],[3.744,1]]]}})
  const corner=3.754/2
  for(const k of sides){
    const x=k*corner
    f.box(x,3.982,.103,.168,.411,.224,buff)
    band(f,4.155,bath,drip,.258,x,.118)
  }
  // The narrow watch shop sits next to the broader office bay. Its
  // projecting dial is visible along the street in POX0089667.
  const kirner=plot('kirner',fronts[4],fronts[5],10.885,10.746,2.273,dun,
    middlePlate+'Clock form and time inferred.',{leftBoundary:party(3,4,4),next:fronts[6]})
  const {front:k}=house(kirner,{trade:'clock',name:'KIRNER BROS.',tint:'#412f26',entry:0,
    door:1.062,top:3.681,depth:.734,lights:1,stall:.789,splay:.198,style:'brass',font:'roman'},[
    [5.577,2.389,1.181,[-.962,.962],1,2,'segmental'],[8.97,2.084,1.233,[-.962,.962],1,2,'segmental']
  ],{clock:1.946,flues:3,parapet:.68})
  for(const y of [4.116,7.014,7.627,10.326])band(k,y,bath)
  for(const x of [-1.907,0,1.907])k.box(x,7.13,.028,.153,6.391,.071,buff)
}


// A small timber gable and long runs of glass in the 1885 view looking
// west. The photograph fixes their order better than the lease boundaries.
// The large overhang and exposed framing are confined to this one plot.
function supply(){
  const spec=plot('education',fronts[5],fronts[6],10.525,7.087,3.544,lime,middlePlate,
    {square:true,roof:{kind:'pitched',rise:3.544,cover:clay}})
  const {front:f}=house(spec,{trade:'books',name:'OXFORD EDUCATIONAL SUPPLY CO.',tint:'#4b3525',
    top:3.218,depth:.527,entry:-1,lights:3,pier:.123,door:.956,stall:.677,splay:.145,font:'block'},[
    [5.059,2.272,3.051,[0],5,4,'casement']
  ],{gable:{id:'attic',x:0,z:.147,width:3.561,rise:2.929,coping:oak},
    flues:2,hand:-1,atticWidth:1.393,trim:oak})
  for(const y of [3.395,6.418,6.944]){
    f.box(0,y,.061,f.w,.15,.255,oak)
    band(f,y+.047,oak,drip,f.w,0,.149)
  }
  for(const k of sides){
    f.box(k*1.698,5.133,.059,.141,3.573,.182,oak)
    f.box(k*.799,7.768,.164,.107,1.52,.155,oak)
    f.beam(k*.701,8.562,.186,k*.114,9.807,.186,.087,oak)
    f.beam(k*1.687,7.079,.212,0,9.957,.212,.127,oak)
    for(const x of [.48,1.48]){
      f.box(k*x,3.291,.072,.167,.126,.286,oak)
      for(const j of sides)f.cyl(k*x+.039*j,3.274,.218,.008,.008,.014,metal,6,0,pi/2)
    }
  }
  f.box(0,8.545,.175,1.672,.115,.157,oak)
  f.box(0,9.318,.157,.113,1.494,.147,oak)
}

// Taunt shows two short brick arches above tall sash pairs beside
// the seed merchant. The second storey returns to much smaller glass.
function merchants(){
  const lane=plot('lane',fronts[6],fronts[7],11.24,9.082,2.718,dun,middlePlate,
    {leftBoundary:party(5,6,6),next:fronts[8]})
  const {front:f}=house(lane,{name:'J. R. LANE',trade:'tailor',tint:blue,
    top:3.518,entry:1,depth:.699,door:1.083,lights:1,stall:.56,rows:2,blind:[2.332,1.387]},[
    [5.074,1.932,1.174,[-.795,.81],1,2,'segmental'],[7.765,1.537,1.039,[-.795,.81],1]
  ],{rooms:2,serviceDoor:1,flues:2})
  band(f,6.377,buff)
  const seeds=plot('jefferies',fronts[7],fronts[8],10.915,8.553,2.57,red,westPlate,
    {previous:fronts[6],next:fronts[9]})
  const {front:g}=house(seeds,{name:'J. JEFFERIES & CO.',trade:'corn',tint:'#283f35',
    style:'paint',return:'square',entry:0,lights:2,depth:.575,arched:true,font:'block'},[
    [5.155,1.937,1.198,[-1.665,.049,1.743],1,2,'segmental'],
    [7.352,1.517,1.126,[-1.665,.049,1.743],1,2,'segmental']
  ],{flues:3,hand:-1,trim:sashPaint})
  band(g,6.283,bath)
  // Small packets above the seed sacks, faces forward on a stepped rack.
  const paper=material('paint','#d0bc92')
  for(const hand of sides){
    const x=hand*1.508
    const rack=face(g,x,-.413)
    for(let j=0;j<2;j++){
      const h=1.889+j*.205,z=.147-.075*j
      rack.box(0,h,z,.942,.018,.092,oak)
      for(const k of sides)rack.box(k*.447,h-.017,z/2,.025,.019,z+.062,brass)
      for(let i=-3;i<=3;i++){
        const u=i*.125
        rack.box(u,h+.097,z,.116,.177,.025,paper)
        rack.box(u,h+.151,z+.013,.091,.014,.003,pine)
        for(const k of sides)rack.box(u+.019*k,h+.073,z+.013,.022,.055,.004,k===hand?pine:wine,0,k*.48)
      }
      rack.box(0,h+.021,z+.033,.942,.027,.006,brass)
    }
    for(const k of sides)rack.box(k*.447,1.733,-.027,.026,.762,.026,oak)
  }
}

// Taunt POX0105673 puts the projecting FRANKS DENTIST lettering across
// two plain sashes above Quelch. The angled plate has a white stall rail.
// Fayers is a storey taller, with a broad glazed room over the shop.
function quelch(){
  const leather=plot('quelch',fronts[8],fronts[9],11.267,11.702,2.217,lime,westPlate,
    {previous:fronts[7],next:fronts[10]})
  const {front:f}=house(leather,{name:'S. QUELCH & SON',trade:'saddles',tint:'#452e21',entry:1,
    top:3.721,door:1.146,pier:.148,depth:.544,lights:1,splay:.528,rows:1,stall:.407,style:'brass'},[
    [5.263,2.154,1.311,[-1.374,1.246],1],[7.987,1.992,1.188,[-1.374,1.246],1],
    [10.446,1.496,1.136,[-1.374,1.246],1]
  ],{parapet:.41,rooms:2,flues:3,trim:'#594236'})
  // Individual letters cast separate shadows in the photograph.
  // Dark returns set into the render behind the pale faces.
  for(const [text,x] of [['FRANKS',-1.46],['DENTIST',1.279]]){
    const letters={text,x,y:6.472,height:.427,advance:.866}
    inscription(f,{...letters,colour:metal,transform:([a,b,z])=>[a,b,.011+3.8*z]})
    inscription(f,{...letters,colour:cream,z:.061})
  }
  const sill=face(f,-.838,0)
  band(sill,.317,bath,drip,3.731,0,.047)
  const spool=face(f,-2.373,.228,-pi/2)
  // The loop hung at the left-hand post in the plate is read as a
  // coiled belt. Separate turns and a strap, clear of the pavement.
  f.beam(-2.374,2.67,.036,-2.374,2.67,.483,.026,metal)
  f.beam(-2.374,2.67,.411,-2.374,2.378,.411,.021,metal)
  for(const [j,r] of [.255,.28,.305].entries()){
    const loop=samples(48,t=>[.156+r*Math.sin(2*pi*t),2.098+r*Math.cos(2*pi*t),j*.014],true)
    ironBar(spool,loop,{width:.038,depth:.023,colour:material('wood','#bd915d')})
  }
  spool.box(.156,2.381,.011,.054,.109,.103,oak)
  spool.box(.156,1.871,.011,.035,.01,.086,cream)
  for(const k of sides){
    spool.box(.156,1.819,.011+.043*k,.186,.123,.007,cream,0,.24)
    spool.box(.156,1.817,.011+.047*k,.092,.012,.004,ink,0,.24)
    spool.box(.156,1.838,.011+.043*k,.035,.073,.009,cream)
  }
  const fayers=plot('fayers',fronts[9],fronts[10],11.609,12.731,2.494,
    material('render','#caba9e'),westPlate,{previous:fronts[8],rightBoundary:party(10,11,10)})
  const {front:g}=house(fayers,{name:'W. E. FAYERS',trade:'tailor',tint:'#2f3942',entry:0,
    depth:.712,lights:1,style:'iron',return:'bow'},[
    [5.091,2.284,4.81,[0],4,1,'fixed'],
    [8.235,2.171,1.317,[-1.403,1.365],1],[11.191,2.029,1.36,[-1.403,1.365],1]
  ],{parapet:.42,hand:-1,rooms:2,flues:3,trim:'#674b35'})
  g.box(0,6.672,.042,5.639,.716,.166,oak)
  g.sign('W. E. FAYERS',0,6.673,.131,5.439,.539,oak.tint,cream,0,{font:'roman'})
  for(const y of [6.254,6.956])band(g,y,oak,drip,5.683,0,.101)
}

export function drapers(){
  stationers()
  clothiers()
  supply()
  merchants()
  quelch()
  badcock()
}
