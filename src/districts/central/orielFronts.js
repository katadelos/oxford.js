import {material} from '../../architecture/materials.js'
import {codd,coddEntry,casing,ledge,crest} from './highDressings.js'
import {building} from '../../architecture/building.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {goods} from '../../architecture/shopStock.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {run,face,pi,pitch,stack,sides,brick} from '../../architecture/range.js'
import {streetHouse,sash,slateRoof} from '../../architecture/streetHouse.js'

const green='#203c35',claret='#592b27',blue='#273640'
// The High between Oriel Street and King Edward Street, c.1901.
// Shared survey points in street order. Each frontage runs left to right
// as seen from the street, with its own level and bearing.
const king=[548.2,280.3],boffin=[553.2,278.9],wheeler=[563.1,276.5]
const rooms=[570.3,274.95],george=[574.5,273.7],adamson=[580.03,272.4],oriel=[587.598,270.842]
const deep={kind:'bay',width:3.94,projection:.79,frontWidth:1.78,lights:1,columns:3,returnColumns:2,rows:4,surround:'#dfd6bf'}
const shallow={...deep,width:2.993,projection:.47,frontWidth:1.75,columns:2,returnColumns:1,rows:2,brackets:true}
const tailorShop={tint:green,trade:'tailor',return:'bow'}
const sites=[
  {
    id:'high-street/107',from:wheeler,to:boffin,depth:14.532,eaves:10.338,
    source:'Oxford History, 106–107 High Street, 1901 census, Boffin’s Oxford Restaurant advert and 2025 elevation',
    wall:material('render','#b5b79d'),roof:{...slateRoof,rise:3.189,parapet:false,stacks:sides,chimney:brick},
    bays:2,storeys:[{...shallow,height:2.49,rows:2},{...sash,width:1.369,lights:1,rows:2}],
    // Three pale arched lights either side of the restaurant entrance.
    shop:{name:'BOFFIN',font:'block',number:'107',tint:green,trade:'confectioner',return:'square',lodging:true,spacing:.42,arched:true,lights:3}
  },
  {
    id:'high-street/106',from:rooms,to:wheeler,depth:14.313,eaves:9.426,
    source:'Oxford History, 106–107 High Street, 1901 census and 2025 elevation',
    wall:material('render','#bfc6c3'),roof:{...slateRoof,rise:3.388,parapet:false,dormers:[0],chimney:brick},
    // Bellamy shows one central dormer, unlike the modern pair.
    bays:2,storeys:[{...shallow,width:2.815,frontWidth:1.259,projection:.349,
      columns:3,returnColumns:2,tiers:[{rows:4},{rows:4}],courses:[6.694]}],
    shop:{name:'W. H. WHEELER',tint:blue,trade:'books',return:'square',arched:true,entry:'both',lights:4}
  },
  {
    id:'high-street/105',from:george,to:rooms,depth:11.174,eaves:12.634,
    source:'Oxford History, 105 High Street, private residence in 1901 census and 2018 elevation',
    wall:material('render','#debeaf'),roof:{...slateRoof,rise:1.967},
    bays:2,storeys:[{kind:'projection'},sash,sash],rearWindows:false,rooms:{bays:2,entrance:0,lightId:'ground'}
  },
  {
    id:'high-street/104',from:adamson,to:george,depth:13.479,eaves:12.954,
    source:'HE 1369389, three-storey bay. Oxford History, 104 High Street, 1901 census and 2018 elevation',
    wall:material('render','#e5dcc7'),roof:{...slateRoof,rise:2.77},
    bays:1,storeys:[{...deep,tiers:[{},{},{rows:4,columns:3}],courses:[6.778,9.869]}],dentils:true,
    shop:{name:'WILLIAM GEORGE’S SONS',tint:claret,trade:'books',style:'oak',entry:-1}
  },
  {
    id:'high-street/102-103',from:oriel,to:adamson,depth:15.334,eaves:12.947,
    source:'Oxford History, 102–103 High Street, 1901 census and 2018 elevation',
    wall:material('render','#d9d0bd'),roof:{...slateRoof,rise:2.39},
    bays:2,storeys:[5.167,8.279,11.392],
    shop:{...tailorShop,name:'ADAMSON  &  CO.'}
  }
]

// Codd's 1873 corner shop. The 1901 chemist traded across the splay.
// Keep the bearing and the two party ends, clip the rectangular envelope
// to the corner door, and carry the hip down to all three parapets.
function hitchcock(){
  const s=run(...boffin,...king),w=s.w,r=w/2,d=19.84,c=1.867,h=13.649
  const wall=material('brick','#ac936e'),base=-1.42
  const plan=[[-r,0],[r-c,0],[r,-c],[r,-d],[-r,-d]]
  const b=building(s,{id:'high-street/108',period:1901,width:w,depth:d,from:boffin,to:king,
    eaves:h,bays:2,storeys:[5.52,8.921,11.896],base,wall,roof:{kind:'hipped',rise:2.031},
    outline:plan.map(p=>s.survey(...p)),source:'Oxford History 108, Codd 1873, 1901 census. Street View March and July 2026, splay, quoins, bracketed sills and shop door.',
    inferred:'Cut length, roof pitch, shop joinery, stock and lane bay spacing.'})
  const angle=face(s,r-c/2,-c/2,pi/4)
  s.footprintPolygon(plan)
  s.obstacle(0,-(d+c)/2,w,d-c)
  s.obstacle(-c/2,-c/2,w-c,c)
  angle.obstacle(0,-.545,c*Math.SQRT2,1.09)
  const front=b.elevation('front',face(s,-c/2,0),{skin:true,width:w-c})
  const corner=b.elevation('splay',angle,{skin:true,width:c*Math.SQRT2})
  const side=b.elevation('king-edward-street',face(s,r,-(d+c)/2,pi/2),{skin:true,width:d-c})
  const y=(base+h)/2
  s.box(-.08,y,-(d+c)/2,w-.16,h-base,d-c,wall)
  s.box(-c/2,y,-(c+.16)/2,w-c,h-base,c-.16,wall)
  angle.box(0,y,-.916,c*Math.SQRT2,h-base,1.512,wall)
  const [a,bay,east,eastBack,westBack]=plan.map(([x,z])=>[x,h,z])
  const start=[0,h+2.031,-3.173],end=[0,h+2.031,-d+r]
  roofPlanes(s,{faces:[[a,bay,start],[bay,east,start],[east,eastBack,end,start],
    [eastBack,westBack,end],[westBack,a,start,end]],thickness:.097})
  for(const z of [-6.72,-15.38])stack(s,-1.529,h+1.368,z,3,wall)
  codd(front,{bays:2,ends:sides,parapet:wall})
  codd(corner,{bays:1,ends:sides,parapet:wall})
  codd(side,{bays:6,ends:sides,parapet:wall})
  coddEntry(corner,blue,'HITCHCOCK')
  const spec={name:'HITCHCOCK  &  CO.',trade:'drugs',tint:blue,style:'stone',return:'square'}
  side.shop({...spec,id:'chemist',name:'HITCHCOCK  &  CO.    CHEMISTS',x:-side.w/4,width:side.w/2})
  side.shop({...spec,id:'second-case',name:'',trade:'parcels',x:side.w/4,width:side.w/2})
  const width=front.w-.416
  front.part('shop',{...spec,kind:'shopfront',x:0,y:1.856,width:front.w,height:3.712,projection:.65})
  front.obstacle(0,.336,front.w,.607)
  plateGlass(front,0,width,spec,false,false)
  front.box(0,1.819,.052,width,2.64,.095,'#302a24')
  front.box(0,.25,.278,front.w,.813,.619,'#bfa582')
  for(let i=0;i<3;i++){
    const y=.677+i*.574
    front.box(0,y,.36,width,.052,.47,'#734b31')
    for(let j=-2;j<=2;j++)goods(front,j*.487,y+.026,j+2,i,spec)
    front.box((i-1)*width/2,1.766,.61,.076,2.221,.097,blue)
  }
  for(const k of sides)front.box(k*(front.w/2-.108),1.53,.278,.23,3.56,.646,'#ccb693')
  front.box(0,2.964,.277,front.w,.258,.724,blue)
  front.sign(spec.name,0,3.352,.537,front.w,.544,blue,'#e9cc8d')
  ledge(front,0,3.612,front.w,blue,false,.481)
}

// POX0103629. Two distinct houses above a single shop. No.102
// has only two upper storeys and a pediment over its upper triplet.
function adamsonHouse(site){
  const s=run(...site.from,...site.to),w=s.w,r=w/2,division=-.74
  const {depth:d,wall,eaves:h}=site,low=10.536
  const b=building(s,{...site,base:-1.42,width:w})
  s.block(0,-d/2,w,d)
  const f=b.elevation('front',s,{skin:true,top:low})
  const lane=b.elevation('oriel-street',face(s,-r,-d/2,-pi/2),{skin:true,width:d,top:low})
  s.box(.08,(low-1.42)/2,-(d+.16)/2,w-.16,low+1.42,d-.16,wall)
  f.shop(site.shop)
  lane.shop({...tailorShop,name:'ADAMSON  &  CO.     TAILORS'})
  for(const y of [5.167,8.279])for(let i=0;i<5;i++)
    lane.opening({...sash,id:'lane-'+y+'-'+i,x:(i-2)*2.974,y,width:1.34,height:2.053})
  ledge(lane,0,low-.241,d,'#d3c3af',true)
  const width=r-division,centre=r-width/2
  const upper=b.elevation('103-attic',face(s,centre,0),{skin:true,width,base:low,top:h})
  upper.box(0,(low+h)/2,-(d+.16)/2,width,h-low,d-.16,wall)
  ledge(upper,0,h-.231,width,'#d3c3af',true)
  pitch(s,centre,h,-d/2,width,d,2.39,site.roof.cover,wall)
  pitch(s,-r+(r+division)/2,low,-d/2,r+division,d,1.8,site.roof.cover,wall)
  stack(s,centre+.752,h+2.02,-d/2,3,brick)
  f.box(division,7.114,.032,.119,6.683,.125,'#988466')
  for(const [j,y] of [5.167,8.279,11.392].entries())for(const k of sides){
    const corner=k<0
    if(corner&&j===2)continue
    const x=division*.5+k*f.w/4
    const spans=corner?[.409,1.097,.409]:j?[.573,1.374,.573]:[.789,.789,.789,.789]
    const width=spans.reduce((a,b)=>a+b)+.138*(spans.length-1),height=[2.194,2.06,1.602][j]
    const host=j===2?upper:f,axis=j===2?0:x
    let u=axis-width/2
    for(const [i,w] of spans.entries()){
      host.opening({...sash,id:(corner?'102-':'103-')+(j+1)+'-'+(i+1),x:u+w/2,y,width:w,height,
        lights:w>1?3:w>.72?2:1,rows:4})
      u+=w+.138
    }
    casing(host,axis,y,width,height,{hood:j<2,gable:corner&&j===1})
    if(corner&&j===1)ledge(f,x,10.371,3.121,'#d3c3af',true)
  }
}

export function orielFronts(){
  hitchcock()
  for(const site of sites){
    const spec={...site,period:1901,cornice:true,hoods:true,
      source:site.source+'. POX0103629 (1899), window groups, arches, dormer and cresting. Street View July 2026 for surviving details.',
      inferred:'OS plot depths, storey heights, rear openings, mouldings, shop colours, lettering and stock'}
    if(site.id==='high-street/102-103'){
      adamsonHouse(spec)
      continue
    }
    const {front}=streetHouse(spec)
    if(site.id==='high-street/107'){
      crest(front,front.w-.187)
      for(const k of sides)ledge(front,k*front.w/4,6.746,2.148,'#dacdb6',false,.451)
    }
    if(site.id==='high-street/105'){
      front.bay({...shallow,id:'floor-1-bay-1',y:5.114,height:2.186,projection:.402,
        frontWidth:2.06,width:3.432,rows:4,columns:4,brackets:false})
      ledge(front,0,6.424,front.w)
    }
  }
}
