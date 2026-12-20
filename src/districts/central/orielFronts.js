import {material} from '../../architecture/materials.js'
import {sides,stone,brick} from '../../architecture/range.js'
import {streetHouse,sash,pedimented,slateRoof} from '../../architecture/streetHouse.js'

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
    id:'high-street/108',from:boffin,to:king,depth:19.84,eaves:12.778,
    source:'Oxford History, 108 High Street, 1901 census and occupiers',
    wall:material('ashlar',stone),roof:{...slateRoof,rise:2.031},
    bays:2,storeys:[pedimented,sash,sash],pilasters:true,dentils:true,
    shop:{name:'HITCHCOCK  &  CO.',tint:blue,trade:'drugs'},
    side:{id:'king-edward-street',end:1,z:-9.922,bays:7,spacing:2.711,levels:[5.388,8.553,11.392],
      width:1.162,height:1.896,pediments:6.541,
      shops:[
        {id:'chemist',x:5.211,width:9.34,name:'HITCHCOCK  &  CO.    CHEMISTS',tint:blue,trade:'drugs'},
        {id:'second-case',x:-4.614,width:10.177,name:'',tint:blue,trade:'parcels'}
      ]}
  },
  {
    id:'high-street/107',from:wheeler,to:boffin,depth:14.532,eaves:10.338,
    source:'Oxford History, 106–107 High Street, 1901 census, Boffin’s Oxford Restaurant advert and 2025 elevation',
    wall:material('render','#b5b79d'),roof:{...slateRoof,rise:3.189,stacks:sides,chimney:brick},
    bays:2,storeys:[shallow,sash],
    // Three pale arched lights either side of the restaurant entrance.
    shop:{name:'BOFFIN',font:'block',number:'107',tint:green,trade:'confectioner',return:'square',lodging:true,spacing:.42,arched:true,lights:3}
  },
  {
    id:'high-street/106',from:rooms,to:wheeler,depth:14.313,eaves:9.426,
    source:'Oxford History, 106–107 High Street, 1901 census and 2025 elevation',
    wall:material('render','#bfc6c3'),roof:{...slateRoof,rise:3.388,parapet:false,dormers:'per-bay',chimney:brick},
    bays:2,storeys:[sash,sash],
    shop:{name:'W. H. WHEELER',tint:blue,trade:'books',return:'bow'}
  },
  {
    id:'high-street/105',from:george,to:rooms,depth:11.174,eaves:12.634,
    source:'Oxford History, 105 High Street, private residence in 1901 census and 2018 elevation',
    wall:material('render','#debeaf'),roof:{...slateRoof,rise:1.967},
    bays:2,storeys:[sash,sash,sash],rearWindows:false,rooms:{bays:2,entrance:0,lightId:'ground'}
  },
  {
    id:'high-street/104',from:adamson,to:george,depth:13.479,eaves:12.954,
    source:'HE 1369389, three-storey bay. Oxford History, 104 High Street, 1901 census and 2018 elevation',
    wall:material('render','#e5dcc7'),roof:{...slateRoof,rise:2.77},
    bays:1,storeys:[{...deep,tiers:[{},{},{rows:2,columns:2}]}],dentils:true,
    shop:{name:'WILLIAM GEORGE’S SONS',tint:claret,trade:'books',style:'oak',entry:-1}
  },
  {
    id:'high-street/102-103',from:oriel,to:adamson,depth:15.334,eaves:12.947,
    source:'Oxford History, 102–103 High Street, 1901 census and 2018 elevation',
    wall:material('render','#d9d0bd'),roof:{...slateRoof,rise:2.39},
    bays:3,storeys:[pedimented,sash,sash],pilasters:true,dentils:true,
    shop:{...tailorShop,name:'ADAMSON  &  CO.'},
    side:{id:'oriel-street',end:-1,z:-7.692,bays:5,spacing:2.97,levels:[5.282,8.395,11.234],
      width:1.416,height:2.047,
      shop:{...tailorShop,width:15.276,name:'ADAMSON  &  CO.     TAILORS'}}
  }
]

export function orielFronts(){
  for(const site of sites)streetHouse({...site,period:1901,cornice:true,hoods:true,
    inferred:'OS plot depths, storey heights, sash groupings, rear openings, mouldings, shop colours, lettering and stock'})
}
