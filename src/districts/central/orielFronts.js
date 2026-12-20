import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {cantedBay} from '../../architecture/bay.js'
import {shopfront} from '../../architecture/shopfront.js'
import {doorway} from '../../architecture/door.js'
import {run,shell,face,stack,pediment,sides,pi,cream,trim,gilt,shadow,oak,stone,slate,brick} from '../../architecture/range.js'

const green='#203c35',claret='#592b27',blue='#273640'
const brass={ornament:'#a38657'},paint={ornament:cream},pipe='#605e54'

export function dormerFrame(s,x,h){
  const f=face(s,x,-.498)
  f.box(0,h+.786,-.827,1.829,1.701,1.753,'#d9d0bd')
  f.gable(0,h+1.626,-.982,2.117,.824,1.863,'#d9d0bd',pi/2)
  for(const k of sides)f.box(k*.449,h+2.092,-1.146,1.371,.111,2.654,slate,0,-k*.702)
  return face(f,0,.09)
}

export function lodgingDoor(f,x){
  doorway(f,{id:'door',x,width:1.123,height:2.4,sill:.1,
    kind:'panelled',paint:oak,trim,fanlight:'round',fanHeight:.67})
}

function sashTrim(f,x,y,w,h){
  // The box, sash leaves and cill belong to the common joinery.
  f.box(x,y+h/2+.063,.012,w+.207,.106,.134,'#ded4bd')
  f.box(x,y+h/2+.125,.033,w+.249,.032,.153,'#c8bca9')
}

function cornice(f,h,parapet,dentils){
  const w=f.w,u=w/2-.149
  f.cyl(u,h/2,.176,.052,.052,h,pipe,10)
  for(let y=.4;y<h-.45;y+=1.77)f.cyl(u,y,.176,.067,.072,.093,pipe,10)
  f.cyl(u,h-.32,.176,.145,.06,.255,pipe,8)
  f.cyl(0,h-.075,.193,.093,.093,w,pipe,12,pi/2)
  for(const [v,z,d,t] of [[-.32,.061,.264,.073],[-.247,.08,.331,.045],[-.176,.091,.364,.115],[.035,.101,.43,.059]])
    f.box(0,h+v,z,w,t,d,cream)
  if(dentils){
    const n=Math.floor(w/.38)
    for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),h-.381,.128,.167,.159,.202,trim)
  }
  if(parapet)f.box(0,h+.788,.018,w+.206,.07,.514,'#736857')
}

// Retain the silhouettes of stock on the compact street tiles.
const cloth=['#635346','#393939','#ad8265','#423d41','#6e6158','#a8a396','#433e39']
function tailor(f,x,y,i,j){
  const suit={ornament:cloth[(3*i+3)%7]}
  if(!j){
    for(let v=0;v<2+i*3%5;v++)
      f.box(x+.012*Math.sin(7*i+v),y+.031+v*.062,.456,.271-.015*v,.062,.227,{ornament:cloth[(i+v)%7]},.07*Math.sin(i+v))
  }else if(i%3===1){
    f.cyl(x,y+.17,.45,.023,.048,.34,brass,12)
    f.cyl(x,y+.428,.45,.15,.108,.453,suit,14)
    f.ball(x,y+.624,.45,.199,.094,.099,suit)
    f.cyl(x,y+.695,.457,.067,.081,.078,paint,12)
    for(const k of sides)f.beam(x+k*.064,y+.674,.557,x,y+.476,.592,.025,paint)
  }else{
    f.cyl(x,y+.126,.442,.02,.023,.252,brass,12)
    f.cyl(x,y+.266,.442,.147,.157,.028,suit,16)
    f.cyl(x,y+.345,.442,.098,.104,i%2?.17:.13,suit,16)
    f.cyl(x,y+.31,.442,.104,.105,.028,'#312927',16)
  }
}

function confectioner(f,x,y,i,j){
  if(j&&i%7===2){
    // Tiered cake on a footed stand.
    f.cyl(x,y+.064,.45,.039,.098,.128,brass,12)
    f.cyl(x,y+.149,.45,.149,.081,.043,paint,18)
    for(let k=0;k<3;k++){
      const r=.13-k*.032,level=y+.17+.112*k
      f.cyl(x,level+.056,.45,r,r,.112,paint,18)
      f.cyl(x,level+.023,.45,r+.003,r+.003,.023,{ornament:'#b37f71'},18)
    }
  }else if((i+2*j)%5===1){
    for(let k=0;k<2+i%3;k++)
      f.box(x,y+.042+k*.084,.461,.25,.084,.192,{ornament:k%2?'#7e4333':'#d3b17d'},.09*Math.sin(k+i))
  }else if((i+j)%3===0){
    f.cyl(x,y+.134,.446,.111,.102,.268,paint,18)
    f.cyl(x,y+.17,.446,.112,.109,.091,{ornament:'#a3613c'},18)
    f.cyl(x,y+.29,.446,.115,.115,.047,{ornament:gilt},18)
    f.ball(x,y+.325,.446,.029,.031,.029,'#895a39')
  }else{
    const r=.125+.011*Math.sin(14*i+j)
    f.cyl(x,y+.078,.445,.026,.073,.156,brass,10)
    f.cyl(x,y+.164,.445,r+.021,.066,.03,paint,16)
    f.cyl(x,y+.23,.445,r*.81,r*.88,.102,{ornament:i%2?'#98613d':'#af7647'},14)
    f.cyl(x,y+.294,.445,r*.843,r*.857,.026,{ornament:'#e9d8ad'},14)
    for(let l=-1;l<=1;l++)f.ball(x+l*.051,y+.31,.469,.026,.021,.026,'#843f32')
  }
}

const covers=['#683428','#33403d','#805439','#384556','#5a353d']
function books(f,x,y,i,j){
  if((i+j)%3===0){
    for(let k=-2;k<=2;k++){
      const h=.25+.034*((k+2+i)%4),u=x+.058*k
      f.box(u,y+h/2,.467,.056,h,.207,{ornament:covers[(i+2+k)%5]})
      for(const v of [.16,.77])f.box(u,y+h*v,.573,.052,.012,.009,brass)
    }
  }else{
    const h=.29+(i*7+j*11)%6*.039
    f.box(x,y+h/2,.464,.293,h,.056,{ornament:covers[(i+j)%5]})
    f.box(x,y+h/2,.496,.249,h-.041,.014,paint)
    f.box(x,y+h/2,.51,.21,h-.107,.016,{ornament:j?shadow:'#796453'})
  }
}

// The High between Oriel Street and King Edward Street, c.1901.
// Shared survey points in street order. Each frontage runs left to right
// as seen from the street, with its own level and bearing.
const king=[548.2,280.3],boffin=[553.2,278.9],wheeler=[563.1,276.5]
const rooms=[570.3,274.95],george=[574.5,273.7],adamson=[580.03,272.4],oriel=[587.598,270.842]
const sash={kind:'sash',lights:3,rows:4}
const pedimented={...sash,pediment:true}
const deep={kind:'bay',width:2.993,projection:.763,frontWidth:2.993*.43,lights:3,returnLights:2}
const shallow={...deep,projection:.414,frontWidth:2.993*.586}
const slateRoof={kind:'pitched',cover:material('slate',slate),parapet:true,stacks:[1],chimney:stone}
const tailorShop={tint:green,goods:'tailor',glazed:true,spacing:.42}
const sites=[
  {
    id:'high-street/108',from:boffin,to:king,depth:19.84,eaves:12.778,
    source:'Oxford History, 108 High Street, 1901 census and occupiers',
    wall:material('ashlar',stone),roof:{...slateRoof,rise:2.031},
    bays:2,storeys:[pedimented,sash,sash],pilasters:true,dentils:true,
    shop:{name:'HITCHCOCK  &  CO.',tint:blue,goods:'chemists'},
    side:{id:'king-edward-street',end:1,z:-9.922,bays:7,spacing:2.711,levels:[5.388,8.553,11.392],
      width:1.162,height:1.896,pediments:6.541,
      shops:[
        {id:'chemist',x:5.211,width:9.34,name:'HITCHCOCK  &  CO.    CHEMISTS',tint:blue,goods:'chemists'},
        {id:'second-case',x:-4.614,width:10.177,name:'',tint:blue,goods:'parcels'}
      ]}
  },
  {
    id:'high-street/107',from:wheeler,to:boffin,depth:14.532,eaves:10.338,
    source:'Oxford History, 106–107 High Street, 1901 census, Boffin’s Oxford Restaurant advert and 2025 elevation',
    wall:material('render','#b5b79d'),roof:{...slateRoof,rise:3.189,stacks:sides,chimney:brick},
    bays:2,storeys:[shallow,sash],
    // Three pale arched lights either side of the restaurant entrance.
    shop:{name:'B O F F I N',number:'107',tint:green,goods:'confectioner',glazed:true,arched:true,lights:3}
  },
  {
    id:'high-street/106',from:rooms,to:wheeler,depth:14.313,eaves:9.426,
    source:'Oxford History, 106–107 High Street, 1901 census and 2025 elevation',
    wall:material('render','#bfc6c3'),roof:{...slateRoof,rise:3.388,parapet:false,dormers:true,chimney:brick},
    bays:2,storeys:[sash,sash],
    shop:{name:'W. H. WHEELER',tint:blue,goods:'books',glazed:true}
  },
  {
    id:'high-street/105',from:george,to:rooms,depth:11.174,eaves:12.634,
    source:'Oxford History, 105 High Street, private residence in 1901 census and 2018 elevation',
    wall:material('render','#debeaf'),roof:{...slateRoof,rise:1.967},
    bays:2,storeys:[sash,sash,sash],rearWindows:false,entrance:'left'
  },
  {
    id:'high-street/104',from:adamson,to:george,depth:13.479,eaves:12.954,
    source:'HE 1369389, three-storey bay. Oxford History, 104 High Street, 1901 census and 2018 elevation',
    wall:material('render','#e5dcc7'),roof:{...slateRoof,rise:2.77},
    bays:1,storeys:[deep,{...deep,brackets:true},{...deep,brackets:true}],dentils:true,
    shop:{name:'WILLIAM GEORGE’S SONS',tint:claret,goods:'books',glazed:true,entry:1}
  },
  {
    id:'high-street/102-103',from:oriel,to:adamson,depth:15.334,eaves:12.947,
    source:'Oxford History, 102–103 High Street, 1901 census and 2018 elevation',
    wall:material('render','#d9d0bd'),roof:{...slateRoof,rise:2.39},
    bays:3,storeys:[pedimented,sash,sash],pilasters:true,dentils:true,
    shop:{...tailorShop,name:'ADAMSON  &  CO.'},
    side:{id:'oriel-street',end:-1,z:-7.692,bays:5,spacing:2.97,levels:[5.282,8.395,11.234],
      width:1.416,height:2.047,
      shops:[{...tailorShop,width:15.276,name:'ADAMSON  &  CO.     TAILORS'}]}
  }
]

function upperFloors(b,front,rear,{eaves:h,bays,storeys,roof,rearWindows=true}){
  const w=front.w,pitch=(h-3.61)/storeys.length
  for(const [j,window] of storeys.entries()){
    const y=window.y??3.61+(j+.5)*pitch,top=j===storeys.length-1
    const height=window.height??Math.min(pitch*.696,2.341)*(top?.844:1)
    for(let i=0;i<bays;i++){
      const x=w*((i+.5)/bays-.5),id='floor-'+(j+1)+'-bay-'+(i+1)
      if(window.kind==='bay')cantedBay(front,{...window,id,x,y,height})
      else{
        const width=window.width??Math.min(1.314,w/bays*.608)
        front.opening({...window,id,x,y,width,height})
        sashTrim(front,x,y,width,height)
        if(window.pediment)pediment(front,x,y+height/2+.199,1.567,.308)
      }
      if(top&&roof.dormers){
        const dormer=b.elevation('dormer-'+(i+1),dormerFrame(front,x,h),
          {width:1.829,base:h-.065,top:h+1.626,wall:material('render','#d9d0bd')})
        dormer.opening({id:'light',kind:'square',x:0,y:h+.804,width:1.471,height:1.295,lights:2,bars:1,sill:trim})
      }
      if(rearWindows)rear.opening({...sash,id,x,y,width:1.135,height:height*.871,lights:2})
    }
  }
}

function cornerReturn(b,s,{side,depth},fitShop){
  const {id,end,z,bays,spacing,levels,width,height,pediments,shops}=side
  const f=b.elevation(id,face(s,end*s.w/2,z,end*pi/2),{width:depth,base:-1.42})
  for(const shop of shops)fitShop(f,shop)
  for(const [j,y] of levels.entries())for(let i=0;i<bays;i++){
    const x=(i-(bays-1)/2)*spacing
    f.opening({...sash,id:'floor-'+(j+1)+'-bay-'+(i+1),x,y,width,height})
    if(pediments&&j===0)pediment(f,x,pediments,1.564,.31)
  }
}

export function orielFronts({chemists,parcels}){
  const stock={chemists,parcels,confectioner,books,tailor}
  function fitShop(f,spec){
    shopfront(f,spec,stock[spec.goods])
  }
  for(const site of sites){
    const {from,to,depth,eaves:h,wall,roof,shop,side,entrance}=site
    const s=run(...from,...to),w=s.w
    const b=building(s,{...site,width:w,period:1901,
      inferred:'OS plot depths, storey heights, sash groupings, rear openings, mouldings, shop colours, lettering and stock'})
    const back=shell(s,depth,h,roof.rise,wall,roof.cover)
    const front=b.elevation('front',s,{base:-1.42})
    const rear=b.elevation('rear',back,{base:-1.42})
    if(roof.parapet){
      s.box(0,h+.284,0,w,.768,.384,wall)
      s.box(0,h+.681,0,w+.176,.16,.476,trim)
    }
    cornice(front,h,roof.parapet,site.dentils)
    upperFloors(b,front,rear,site)
    if(site.pilasters)for(const k of sides)s.box(k*(w/2-.166),h/2,.139,.344,h,.316,trim)
    for(const k of roof.stacks)stack(s,k*(w/2-.521),h+roof.rise-.278,-depth/2,3,roof.chimney)
    if(shop)fitShop(front,shop)
    if(entrance){
      const x=entrance==='left'?-w/4:w/4
      lodgingDoor(front,x)
      front.opening({...sash,id:'ground',x:-x,y:1.945,width:Math.min(1.39,w/2*.636),height:2.034})
      front.box(0,3.534,.108,w,.17,.336,trim)
    }
    if(side)cornerReturn(b,s,site,fitShop)
  }
}
