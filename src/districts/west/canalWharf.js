import {laneWall} from '../central/bulwarksWall.js'
import {wharfQuays} from './canalWharfQuays.js'
import {scaleDeck} from './canalWharfLevels.js'
import {apronFlags} from '../../water/canalPaving.js'
import {bridges,canalRoad} from '../../water/canalLevels.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {goodsWarehouse} from './canalWharfGoods.js'
import {wharfStores} from './canalWharfStores.js'
import {trade} from './canalWharfTrade.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {run,groundLevel,sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'

const wall=material('rubble','#b19f86'),freestone=material('weatheredAshlar','#c1b397')
const cap='#cabb9e',wood='#604632',iron='#3b3732'

function boundary(points,h,stone=wall){
  for(let j=1;j<points.length;j++){
    const f=run(...points[j-1],...points[j])
    const n=Math.ceil(f.w/3.5),span=f.w/n
    let y=groundLevel(f,-f.w/2)
    for(let i=0;i<n;i++){
      const x=(i+.5)*span-f.w/2,Y=groundLevel(f,x+span/2),top=h+(y+Y)/2
      const pitch=Math.atan2(Y-y,span),w=Math.hypot(span,Y-y)
      f.box(x,top-h/2-.72,0,w+.037,h+1.44,.425,stone,0,pitch)
      f.box(x,top+.068,0,w+.067,.164,.544,cap,0,pitch)
      if(i)f.box(x-span/2,y+.5*h-.39,0,.452,h+.926,.578,stone)
      y=Y
    }
    f.obstacle(0,0,f.w,.425)
  }
}

// The high bridge sits clear of the yard ground. Take the coping
// directly to the end of each parapet, keeping the bed joints plumb.
function bridgeReturn(start,along,side,h,stone=wall){
  const bridge=bridges[1],{x,z,d,c,t,parapet}=bridge
  const u=along*parapet[Number(along>0)],v=side*(d/2-.23)
  const f=run(...start,x+u*c+v*t,z-u*t+v*c)
  const first=groundLevel(f,-f.w/2)+h,last=canalRoad(bridge,u)+1.115-f.datum
  const ends=[[-f.w/2-.073,first],[f.w/2+.032,last]]
  loft(f,reliefColour(stone),ends.map(([a,b])=>[
    [a,b-4.41,-.243],[a,b,-.243],[a,b,.243],[a,b-4.41,.243]
  ]),{caps:true,smooth:false})
  const length=Math.hypot(f.w,last-first),n=Math.ceil(length/.879)
  for(let i=0;i<n;i++){
    const p=(i+.5)/n
    f.box((p-.5)*f.w,first+(last-first)*p+.068,0,length/n-.005,.164,.612,cap,0,Math.atan2(last-first,f.w))
  }
  f.obstacle(0,0,f.w,.486)
}

function pier(x,z,h=2.42){
  const f=site(0,0,x,z)
  f.box(0,h/2-.47,0,.73,h+.94,.73,freestone)
  f.box(0,h-.164,0,.794,.098,.794,cap)
  f.box(0,h+.071,0,.972,.159,.972,cap)
  f.cyl(0,h+.205,0,.274,.644,.14,cap,4,0,0,Math.PI/4)
  f.obstacle(0,0,.749,.749)
}

// New Road gate. Road offices on either side are in newRoadCanal.
// Keep the leaves against the stops, clear of both the footway and
// the weighing deck. Gauge and mechanism inferred from WM, fig 10.
function scales(){
  boundary([[40.38,286.14],[43.6,287.64]],2.1,freestone)
  boundary([[50.81,290.78],[53.62,291.89]],2.1,freestone)
  for(const [x,z,k] of [[43.6,287.64,-1],[50.81,290.78,1]]){
    pier(x,z,2.9)
    const g=site(0,0,x+.21,z-.481,-1.154+k*.109)
    for(let i=0;i<14;i++)g.box(.116+i*.233,1.071,0,.22,1.93,.114,wood)
    for(const h of [.35,1.71])g.box(1.63,h,.061,3.26,.117,.112,iron)
    g.beam(.054,.38,.079,3.19,1.68,.079,.115,wood)
    g.obstacle(1.63,0,3.26,.174)
  }
  const {x,z,bearing,level,width,half,run:length,drop}=scaleDeck
  const g=site(0,0,x,z,bearing),top=level-g.datum
  for(let j=-9;j<=9;j++){
    const v=j*.352
    g.box(0,top-.132,v,width,.264,.346,j%2?'#796049':'#685440')
    for(const k of sides){
      g.cyl(k*1.283,top,v,.024,.024,.007,iron,10)
      g.cyl(k*1.283,top+.006,v,.014,.014,.008,iron,6)
    }
  }
  for(const k of sides){
    g.box(k*1.51,top-.081,0,.119,.19,6.69,iron)
    g.box(0,top-.104,k*(half-.088),3.36,.208,.175,iron)
    g.box(0,top-drop/2-.212,k*(half+length/2),width,.249,Math.hypot(length,drop),
      freestone,0,0,k*Math.atan2(drop,length))
    apronFlags(g,length,width,(u,v)=>[-k*v,top-drop*u/length,k*(half+u)])
  }
}

// 1907. OS 1900 (OXWOCPBA fig 10) against the two 1878 enlargements,
// figs 8–9. Check the school corner, the bend by the Wharfinger's
// House and the turn of the mews. Keep the separate pairs of gates
// either side of Worcester Street shown in the 1852 plan, fig 17.
// The office and the northern gate are in worcester.js.
export function wharf(s){
  wharfQuays(s)
  goodsWarehouse()
  wharfStores(s)
  trade(s)
  scales()

  boundary([[-130.46,155.98],[-135.58,157.01],[-138.84,158.82]],1.82)
  boundary([[-100.45,152.30],[-88.5,151.39],[-84.2,152]],2.13)
  boundary([[-72.57,179.53],[-74.52,181.81]],2.04)
  boundary([[-82.28,185.8],[-88.57,189.45],[-97.98,192.63]],2.04)
  bridgeReturn([-97.98,192.63],1,-1,2.04)
  pier(-74.52,181.81)
  pier(-82.28,185.8)
  boundary([[-119.07,214.09],[-114.23,208.93]],1.9)
  bridgeReturn([-114.23,208.93],-1,-1,1.9)
  pier(-119.07,214.09)
  // The corner is a quadrant of bonded stone, not a square yard
  // end. The identifying board also appears from behind in fig 22.
  boundary([[-97.41,224.51],[-101.12,222.87],[-102.96,220.86],[-103.36,218.12]],2.06,freestone)
  bridgeReturn([-103.36,218.12],-1,1,2.06,freestone)
  boundary([[-97.41,224.51],[-78.55,230.17],[-56.86,239.43],[-36.13,248.57],
    [-13.04,260.15],[13.29,274.39],[20.5,279.4]],2.06,freestone)
  const board=site(0,0,-93.14,225.79,.292)
  for(const k of sides){
    board.box(k*2.93,2.68,0,.158,1.56,.164,wood)
    board.beam(k*2.93,3.19,0,k*2.93,2.1,-.63,.124,wood)
    board.box(k*2.93,2.07,-.286,.156,.148,.849,wood)
  }
  board.box(0,3.13,0,7.41,1.24,.136,wood)
  board.sign('OXFORD CANAL',0,3.416,.084,7.29,.583,'#413b32','#ecd9b1')
  board.sign('COAL WHARF',0,2.843,.084,7.29,.573,'#413b32','#ecd9b1')
  bridgeReturn([-89.51,199.22],1,1,2.17,freestone)
  boundary([[-89.51,199.22],[-80.76,193.69],[-76.82,191.65]],2.17,freestone)
  pier(-76.82,191.65)
  pier(-71.98,189.54)
  boundary([[-71.98,189.54],[-65.9,186.94],[-62.93,192.08]],1.87)
  laneWall(s,[[13.8,217.06],[24.3,218.42],[33,218.77],[34.34,220.49],[37.72,228.27]],
    2.14,{width:.537,green:[2,4],reverse:true})
  // The long retaining wall turns the corner in a tight sweep beside
  // the two posts, then forks to enclose the wharfinger's garden.
  laneWall(s,[[37.72,228.27,-.23],[38.76,231.82],[39.15,239.81,.344],
    [39.41,243.73,.384],[39.61,245.43,.297],[42.54,247.47],[54.31,252.9],
    [63.33,260.14],[66.37,268.62],[65.79,285.44,-.268]],
    2.361,{width:.537,green:[2,5,9],reverse:true})
  laneWall(s,[[54.31,252.9],[63.424,256.021],[70.96,259.931],[76.12,263.446],[81.01,266.15]],
    1.964,{green:[2],reverse:true})
}
