import {pi,sides,run,face} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {gardenIron} from '../../architecture/railings.js'
import {yardGate} from '../../architecture/yardGate.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {throughPassage} from '../../architecture/passage.js'
import {coachDoors} from './queenCups.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {bow,house,range,plot,turn,waters,coping} from './queenFabric.js'
import {red,stock,lime,bath,buff,ink,oak,pine,cream,blue,wine,metal,brass,clay,band,crown,drip,shop,sash,service} from './queenJoinery.js'

const south='Taunt POX0105684 (1907) and Minn POX0106157 (9 July 1914), before Hall’s enlarged their frontage.'
const west='POX0027701, looking east over the railings. POX0105684, looking west from Hyde’s.'
const redBrown=material('brick','#844d39'),ochre=material('render','#cdb891')
const edge=[188.71,390]

// The shallow iron balcony is on the two tall windows *before* the
// projecting bay. Its outer corners curl back towards the brick piers.
function balcony(f){
  const iron=retain(f,'balcony')
  iron.box(0,3.942,.314,f.w-.169,.119,.751,metal)
  for(const [y,h] of [[4.056,.04],[4.767,.034],[4.919,.063]]){
    iron.box(0,y,.668,f.w-.214,h,.058,metal)
    for(const k of sides)iron.box(k*(f.w/2-.128),y,.341,.041,h,.646,metal)
  }
  for(let i=-8;i<=8;i++){
    const x=(f.w-.298)*i/16
    iron.cyl(x,4.454,.664,.013,.013,.94,metal,8)
    for(const y of [4.158,4.656])iron.ball(x,y,.664,.027,.047,.027,metal)
    if(i===8)break
    for(const k of sides)iron.beam(x,4.41+k*.311,.663,x+(f.w-.298)/16,4.41-k*.311,.663,.012,metal)
  }
  for(const k of sides){
    const x=k*(f.w/2-.128)
    for(let i=1;i<4;i++)iron.box(x,4.454,.167*i,.017,.937,.017,metal)
    iron.beam(x,3.578,0,x,3.933,.636,.052,metal)
  }
}

// Visible A-frame stays for the skyline boards. Positions of straps
// and relative sizes of the letters are conjectural.
function roofBoard(f,name,y,w,h,paint=ink,letter=cream){
  const g=retain(f,'roof-lettering')
  for(const k of sides){
    const x=k*(w/2-.199)
    g.box(x,y-.244,-.198,.074,h+.625,.086,metal)
    g.beam(x,y+.252,-.189,x,y-h/2-.077,-1.381,.058,metal)
    for(const j of sides)g.cyl(x,y+j*h*.347,-.088,.011,.011,.124,brass,8,0,pi/2)
  }
  g.box(0,y,-.107,w,h,.105,paint)
  for(const k of sides)g.box(0,y+k*(h/2-.026),-.049,w,.04,.026,letter)
  f.sign(name,0,y,-.046,w-.063,h-.083,paint,letter,0,{font:'block'})
}

function sherborne(){
  // Minn gives the trade divisions. The Shaw pair share a pitch and
  // fascias, the earlier OS division is kept between the two blinds.
  const a=[220.8,370.2],b=[216.337,371.086],c=[212.27,371.76],d=[203.43,372.56],e=[199.67,373.12]
  const {front:g}=house(plot('22',a,b,10.948,10.347,2.406,redBrown,south,
    {leftBoundary:[223.464,382.25],next:c}),{tint:pine,name:'R. J. GRUBB & SONS',trade:'bread',
    displayTrades:['bread','confectioner'],
    entry:-1,top:3.56,depth:.574,stall:.729,lights:2},
    [[5.177,2.235,1.098,[-1.109,.98],2,4],[8.525,2.012,1.081,[-1.109,.98],2,4]],{parapet:.376,hand:-1})
  balcony(g)
  roofBoard(g,'R. J. GRUBB & SONS',11.132,4.288,.887,cream,ink)
  for(const x of [-1.109,.98])for(const y of [6.393,9.624])band(g,y,buff,drip,1.392,x)

  const {front:p}=house(plot('23',b,c,9.374,9.973,2.217,lime,south,
    {previous:a,rightBoundary:[213.175,381.76]}),{tint:'#302824',trade:'beer',entry:1,
    style:'bar',top:3.822,stall:.939,depth:.652,lights:3,rows:1},[],
    {bay:[2.801,4.014,[[5.306,2.164],[8.419,2.253]],{projection:.646,frontWidth:1.449,
      lights:1,rows:4,trim:'#403126',surround:ochre}],parapet:.482})
  p.sign('THE AIR BALLOON',0,3.468,.058,3.838,.313,'#302824',cream)
  p.sign('MORRELL’S ALES & STOUT',0,3.176,.058,3.828,.197,'#302824',cream)
  band(p,6.799,buff,crown,1.682,0,.591)

  const shaw=plot('24-25',c,d,7.039,7.238,3.168,stock,south,
    {roof:{kind:'pitched',rise:3.168,cover:clay}})
  const {front:s}=range(shaw,{dormers:[[-2.34,1.593],[1.996,1.659]],flues:3})
  for(const [i,l,r] of [[0,-s.w/2,.147],[1,.147,s.w/2]]){
    const x=(l+r)/2,w=r-l
    shop(s,{id:'shaw-'+i,x,width:w,tint:blue,trade:i?'cloth':'hats',entry:i?-1:1,top:3.592,depth:.656,
      stall:.376,style:'brass',lights:2,blind:[2.242,1.425,.105]})
    for(const k of sides)sash(s,'over-'+i+'-'+k,x+k*.971,4.969,1.147,2.018,1,2)
  }
  s.box(0,6.533,.042,s.w,.596,.183,blue)
  band(s,6.206,oak)
  band(s,6.819,oak,crown)
  s.sign('SHAW  &  SONS',0,6.549,.142,s.w-.551,.482,blue,cream)
  waters(s,7.238,-1,3.618)

  const pub={tint:'#612519',trade:'beer',name:'THE SHERBORNE ARMS',top:3.479,style:'bar',depth:.61,stall:.86,
    entry:1,lights:2}
  const {front:f,ends}=house(plot('sherborne',d,e,6.47,10.617,2.315,ochre,south,
    {leftBoundary:[204.335,382.56],rightReturn:true,rightBoundary:[201.03,379.523],endDepth:{1:.908}}),
    pub,[],{parapet:.537,bay:[2.746,3.908,[[5.467,2.385],[8.937,2.171]],
      {frontWidth:2.413,projection:.777,trim:'#4c3022',surround:buff}],hand:-1})
  turn(ends[1],10.617,{...pub,width:3.981,side:1},3,true,'ST EBBE’S STREET')
  roofBoard(f,'SHERBORNE',11.566,3.673,.912)
  for(const x of [-1.133,1.133])f.beam(x,3.461,.095,x,3.934,.722,.114,buff)
  // The gable of the first St Ebbe's shop faces the rear kitchens.
  // The low yard boundary between them is inferred. Splay it to
  // retain a clear approach around the end of the public house.
  const wall=run(201.03,379.523,195.7,384.7)
  const centre=-.711,clear=1.534,pier=.353
  yardGate(wall,{clear,x:centre,height:1.492,wall:redBrown,pier})
  for(const k of sides){
    const u=centre+k*(clear+pier)/2
    band(wall,1.779,bath,drip,pier+.063,u,.099)
    const hinge=centre+k*(clear/2+.055)
    for(const y of [.19,1.592]){
      wall.cyl(hinge,y,-.2165,.036,.036,.139,metal,10)
      wall.cyl(hinge,y+.064,-.2165,.041,.041,.023,metal,10)
      wall.box(hinge,y,-.311,.019,.036,.168,metal)
    }
  }
  path([[196.004,380.651],wall.survey(centre,0),[199.88,382.48],[200.79,381.98],[202.15,381.002]],1.04)
}

// Three buildings between the bend and the cart entrance on Castle
// Street. Treat the outfitter's three hanging sheets as drawn adverts,
// not blocked windows. The printing and the western trade are uncertain.
function castle(){
  const a=[186.6,376.53],b=[181.36,377.52],c=[176.72,378.5],d=[171.43,379.74]
  const turnCase={tint:'#272c2b',trade:'cloth',top:3.864,depth:.658,entry:-1,lights:3,style:'brass',stall:.424}
  const h=10.631
  const {front:f,ends}=house(plot('castle-corner',a,b,13.627,h,3.029,stock,west,
    {leftBoundary:edge,leftReturn:true,endDepth:{[-1]:.928},next:c}),turnCase,
    [[5.643,2.474,1.14,[-1.525,0,1.525],1,2],[8.806,2.189,1.051,[-1.525,0,1.525],1,2,'segmental']],
    {parapet:.501,flues:3})
  // Only the last letters of the roof sign are clear. Keep the
  // fretwork and ties. Lettering here needs a better reading.
  for(const x of [-1.525,0,1.525]){
    for(const y of [4.261,7.062,7.551])band(f,y,bath,drip,1.455,x)
    for(const k of sides){
      f.box(x+k*.637,5.735,.074,.109,2.747,.161,bath)
      f.box(x+k*.666,8.503,.05,.14,1.773,.123,bath)
    }
  }
  for(const i of [-2,-1,0,1,2]){
    const x=i*1.131
    f.box(x,11.648,-.111,.046,1.559,.066,metal)
    f.beam(x,12.327,-.122,x,11.052,-1.442,.042,metal)
  }
  for(const y of [11.337,12.34])f.box(0,y,-.092,f.w-.314,.057,.085,metal)
  turn(ends[-1],h,{...turnCase,width:6.48,side:-1},5,true,'ST EBBE’S STREET')

  const {front:t}=house(plot('foster',b,c,10.788,10.583,2.372,lime,west,{previous:a,next:d}),
    {entry:1,depth:.573,tint:blue,trade:'tailor',top:3.684,lights:2,stall:.417,blind:[2.199,1.956]},
    [[5.047,1.925,.901,[-1.408,0,1.408],2,3],[8.944,1.911,.901,[-1.408,0,1.408],2,3]],
    {parapet:.346,hand:-1})
  t.box(0,6.925,.049,t.w,1.257,.15,blue)
  t.sign('FOSTER BROTHERS',0,7.162,.133,t.w-.114,.597,blue,cream,0,{font:'block'})
  t.sign('CLOTHING COMPANY LTD',0,6.62,.133,t.w-.114,.427,blue,cream)
  const display=retain(t,'clothing-panels')
  for(const x of [-1.408,0,1.408]){
    display.box(x,5.031,.172,1.023,1.809,.014,cream)
    for(const k of sides){
      display.cyl(x,5.031+k*.898,.17,.027,.027,1.129,oak,10,0,0,pi/2)
      display.box(x+k*.4,5.931,.071,.019,.023,.209,metal)
      display.box(x+k*.193,5.242,.194,.161,.315,.026,k<0?wine:blue)
      display.ball(x+k*.193,5.482,.193,.079,.086,.015,ink)
      for(const j of sides){
        display.box(x+k*.193+j*.04,4.869,.192,.068,.46,.018,ink)
        display.box(x+k*.193+j*.112,5.243,.194,.048,.337,.022,ink,0,j*.174)
      }
    }
  }
  const {ends:gable}=house(plot('castle-gate',c,d,9.962,9.157,3.262,redBrown,west,
    {previous:b,rightBoundary:[172.64,391.008],rightReturn:true}),
    {tint:wine,trade:'parcels',entry:0,depth:.679,return:'bow',lights:1,awning:'striped'},
    [[4.949,1.762,1.243,[-1.166,.977],2,4],[7.625,1.616,1.247,[-1.166,.977],2,4]],{hand:-1})
  const q=gable[1]
  for(const x of [-2.103,1.394,3.492]){
    if(x===3.492)service(q,x)
    else sash(q,'shop-'+x,x,1.956,1.269,1.401,3,4,{kind:'fixed'})
    sash(q,'loft-'+x,x,5.08,1.029,1.684,2,4)
    if(x!==1.394)sash(q,'room-'+x,x,7.626,1.068,1.399)
  }
  waters(q,9.157)
}

// OBI p.94, JOJ 16 Oct 1897 and 13 Oct 1900. The footpath predates
// the replanted garden. Leave the Tirah memorial and the chapel rail
// in newRoadChapel.js. The path line and gate positions are estimates.
function churchyard(){
  const nw=[163.978,339.316],ne=[181.418,333.052],e=[189.919,354.545],se=[189.283,356.936]
  const sw=[175.104,358.824],step=[174.329,352.748],w=[168.293,349.557]
  // The 25-inch plan shows the loop and its Queen Street spur. Take
  // the other exit through the street railing, clear of the school yard.
  const a=[182.86,336.7],b=[183.91,339.35],c=[181.293,357.985],d=[183.912,357.633]
  parcel([nw,ne,e,se,sw,step,w],lawn)
  const loop=Array.from({length:32},(_,i)=>[175+6.12*Math.cos(pi*i/16),346.15+6.12*Math.sin(pi*i/16)])
  path([...loop,loop[0]],1.732)
  path([[182.602,357.809],[181.04,354.29],loop[5]],1.946)
  path([loop[28],[180.58,339.53],[183.385,338.025],[184.52,337.58]],1.946)
  for(const [p,q] of [[a,ne],[ne,nw],[nw,w],[w,step],[step,sw],[sw,c],[d,se],[se,e],[e,b]]){
    const r=run(...p,...q)
    const n=Math.ceil(r.w/3.663)
    r.box(0,-.133,0,r.w,1.019,.356,buff)
    r.box(0,.387,0,r.w,.112,.387,bath)
    r.obstacle(0,0,r.w,.372)
    for(let i=0;i<n;i++){
      const x=r.w*((i+.5)/n-.5)
      gardenIron(r,{x,width:r.w/n+.142,bed:.431,top:1.544,hand:1})
      if(i)r.box(x-r.w/(2*n),.394,0,.006,.104,.396,buff)
    }
  }
  for(const p of [a,b,c,d]){
    const s=site(0,0,...p,-.136)
    s.box(0,.629,0,.393,2.141,.393,bath)
    s.box(0,1.707,0,.455,.124,.455,bath)
    s.cyl(0,1.965,0,.008,.315,.431,bath,4,pi/4)
    s.obstacle(0,0,.464,.464)
  }
  for(const [a,b,h] of [[172.151,343.935,10.29],[176.716,349.194,8.16],[183.144,345.434,9.53]]){
    tree(site(0,0,a,b),0,0,h)
  }
}

export function fork(){
  sherborne()
  castle()
  churchyard()
}

// Minn 28 Aug 1913: on the right, the suspended pan, a row of round
// heads over the toys and ironmongery, a tall wooden bay, then a break
// in scale and an arch before the line of blinds leading up to Cape's.
const ebbes='POX0108237–8, POX0105789 (1907), Oxford Heritage Walks 5 p.5, OHC C.E. 3492 OS (via OHW).'
const row=[edge,[192.26,397.66],[195.07,404.55],[198.24,412.42],[200.95,420.47],
  [203.55,428.32],[206.27,436.43],[209.26,445.47],[211.87,453.45]]
function flank(i,id,d,h,r,finish,options){
  const spec=plot('ebbes-'+id,row[i+1],row[i],d,h,r,finish,ebbes,
    {previous:row[i+2],next:row[i-1],...options})
  spec.source='OS city plate. '+ebbes
  spec.inferred='Plot divisions and positions along the street estimated from sightlines. Back elevations and yard entry depth conjectural.'
  return spec
}

// The shop sign is a pan seen in elevation, the front lip folded
// through twice to round its cutting edge. The handle hangs on a hook.
function dustpan(f){
  const u=3.057
  f.box(u,5.429,.04,.086,.859,.131,metal)
  f.beam(u,5.697,0,u,5.697,1.607,.043,metal)
  f.beam(u,5.129,.064,u,5.681,.866,.034,metal)
  const p=face(f,u,1.109,pi/2)
  p.cyl(0,5.341,0,.044,.044,.714,oak,12)
  p.cyl(0,5.162,0,.068,.09,.359,metal,10)
  const width=y=>.388-(y-4.268)*.183
  const pan=retain(p,'dustpan')
  loft(p,metal,[4.268,4.283,4.978,5.008].map(y=>{
    const a=width(y),z=.035+(y-4.268)*.14
    return [[-a,y,z],[a,y,z],[a,y,-z],[-a,y,-z]]
  }),{caps:true,smooth:false})
  pan.box(0,4.273,0,.793,.031,.106,brass)
  for(const k of sides){
    pan.beam(k*.383,4.285,.032,k*.261,4.998,.141,.021,brass)
    pan.beam(k*.383,4.285,-.032,k*.261,4.998,-.141,.021,brass)
    face(p,0,0,k<0?0:pi).sign('DUSTPAN',0,4.567,.122,.608,.104,ink,cream)
  }
}

function cooper(){
  const {front:f}=house(flank(0,'cooper',9.458,11.621,2.944,red,
    {rightBoundary:[179.37,391.765]}),
    {entry:1,trade:'iron',style:'brass',name:'G. R. COOPER',tint:ink,top:3.924,
      displayTrades:['toys','iron','china'],
      depth:.676,stall:.453,door:1.545,lights:4,rows:3},[],{parapet:.441,flues:4})
  for(let j=-1;j<=1;j++){
    const x=j*2.323
    f.opening({id:'show-'+j,x,y:5.977,kind:'segmental',width:1.714,height:3.187,rise:.817,
      lights:2,bars:1,rows:3,trim:'#342c24'})
    for(const [r,d,z] of [[.915,.107,.052],[1.021,.084,.086]])archBand(f,x,6.753,z,r,r,d,buff)
    sash(f,'upper-'+j,x,9.612,1.531,2.048,2,2)
    for(const y of [4.216,8.069,10.728])band(f,y,bath,drip,2.054,x)
  }
  for(const i of [-3,-1,1,3]){
    f.box(i*1.162,7.469,.031,.283,6.988,.163,redBrown)
    for(const y of [4.146,6.52,8.172,10.762])band(f,y,bath,drip,.397,i*1.162,.096)
  }
  band(f,7.934,buff,crown)
  f.sign('TOYS, GAMES & PRIZES',2.401,4.336,.181,2.101,.247,cream,ink)
  dustpan(f)
  // The end division has a double-storey bay facing directly down
  // the street in Minn’s view. The ironmonger’s case turns under it.
  const {front:g}=range(flank(1,'rowley',9.07,11.174,3.439,red),{hand:-1,flues:3})
  const w=g.w
  shop(g,{id:'wares',width:3.983,x:(3.983-w)/2,entry:0,trade:'china',tint:'#4a3026',top:3.827,
    lights:1,depth:.566,stall:.556,displayOnly:true,style:'brass'})
  shop(g,{id:'next',width:w-3.983,x:3.983/2,entry:-1,trade:'stationer',tint:pine,top:3.513,lights:2,depth:.64})
  bow(g,'reading',3.259,4.177,[[5.693,2.229],[9.088,2.274]],
    {x:-1.743,projection:.777,frontWidth:2.06,trim:'#694733',surround:buff})
  for(const x of [.784,2.267])for(const y of [5.643,9.116])sash(g,'office-'+x+'-'+y,x,y,1.069,2.155,2,2)
  band(g,10.676,bath,crown)
  coping(g,11.174,red,.469)
}

function cashStores(){
  const {front:f}=range(flank(2,'shops',9.172,8.719,3.213,lime),{hand:-1})
  const partition=-.614
  shop(f,{id:'provisions',x:(partition-f.w/2)/2,width:f.w/2+partition,
    entry:1,trade:'jars',tint:wine,depth:.605,top:3.335,lights:1,stall:.732})
  shop(f,{id:'stores',x:(partition+f.w/2)/2,width:f.w/2-partition,
    entry:0,trade:'grocer',tint:pine,depth:.667,return:'bow',lights:1,awning:true})
  sash(f,'family',-2.433,4.905,2.166,1.896,3,3,{kind:'casement'})
  for(const [i,x] of [-2.471,.586,2.825].entries()){
    if(i)sash(f,'over-'+i,x,4.933,1.024,1.746,2,4)
    sash(f,'top-'+i,x,7.474,1.055,1.581)
  }
  waters(f,8.719,1,3.737)

  const low=flank(3,'cottages',8.982,6.338,3.744,ochre,{leftBoundary:[191.889,423.47],
    roof:{kind:'pitched',rise:3.744,cover:clay}})
  const {front:g}=range(low,{flues:2,hand:-1})
  shop(g,{id:'tea',x:-.903,width:g.w-1.806,tint:blue,top:3.711,depth:.544,lights:3,trade:'tea',
    entry:-1,stall:.489,blind:[2.154,1.244]})
  service(g,g.w/2-.813,'lodgings','panelled')
  for(const i of [-1,0,1])sash(g,'old-'+i,i*2.641,4.965,1.623,1.691,3,3,{kind:'casement'})
  waters(g,6.338,1)

  // The low span next to the horse in POX0108238 opens into the
  // narrow strip between the long back stores and the shop kitchens.
  const gate=flank(4,'entry',9.181,9.744,2.62,redBrown)
  const s=run(...gate.from,...gate.to),x=-2.17
  const {front:q,rear:r,section}=throughPassage(s,gate,{id:'yard',x,width:2.599,height:3.461,
    clearance:2.86,reveals:[{side:1,id:'inside',doors:[{id:'store',at:4.634,width:1.104,height:2.116,
      paint:pine,kind:'boarded'}]}]})
  coachDoors(q,section)
  const w=q.w/2-(x+1.611)
  shop(q,{id:'adjoining',x:(q.w-w)/2,width:w,tint:ink,entry:1,depth:.631,trade:'paper',lights:2,return:'square'})
  service(r,-1.099)
  sash(r,'rear',-2.824,1.871,1.342,1.762)
  for(const p of [-2.46,0,2.46]){
    for(const [y,h] of [[5.302,1.951],[8.284,1.593]]){
      sash(q,'stairs-'+p+'-'+y,p,y,1.275,h,2,3)
      sash(r,'office-'+p+'-'+y,p,y-.186,1.087,h,2,4)
    }
  }
  band(q,6.577,buff)
  waters(q,9.744,1)
  waters(r,9.744,1)

  house(flank(5,'outfitter',9.463,10.842,2.35,stock,{rightBoundary:[194.489,431.32]}),
    {entry:-1,trade:'wool',tint:'#463724',top:3.697,depth:.621,stall:.525,lights:4,blind:[2.324,1.379]},
    [[5.587,2.202,1.139,[-3.019,-1.09,.856,2.789],2,3],[8.796,1.874,1.18,[-3.019,-1.09,.856,2.789],2,3]],
    {parapet:.321})
  for(const i of [6,7]){
    const last=i===7
    const h=last?10.614:10.251
    const spec=flank(i,last?'cape-south':'cape-north',last?10.875:10.24,h,last?3.287:2.921,redBrown,
      last?{leftBoundary:[201.089,456.91]}:{})
    const axes=last?[-2.647,-.251,2.152]:[-3.51,-1.149,1.207,3.53]
    const {front:u}=house(spec,{tint:'#493023',trade:last?'cloth':'hats',name:last?'CAPE & CO.':'CAPE & CO.   •   DRAPERS',
      top:last?3.823:3.687,style:'brass',entry:last?-1:1,depth:last?.579:.681,lights:last?3:4,
      stall:last?.574:.403,door:last?1.533:1.146,blind:last?[2.487,1.437]:[2.252,1.316]},
      [[5.639,2.489,1.406,axes,2,3,'segmental'],[8.836,1.716,1.317,axes,2,2,'segmental']],
      {parapet:.342,hand:last?1:-1,flues:last?3:4})
    band(u,7.122,bath,drip)
    const X=last?-2.997:-.034
    u.beam(X,6.823,-.082,X,6.823,1.554,.062,metal)
    for(const z of [.49,1.344])u.box(X,6.607,z,.031,.444,.04,metal)
    for(const k of sides){
      const p=face(u,X,.923,k*pi/2)
      p.box(0,6.021,.029,1.316,.814,.066,blue)
      p.sign('CAPE & CO.',0,6.031,.073,1.241,.344,blue,cream)
    }
  }
}

export function ebbesShops(){
  cooper()
  cashStores()
}
