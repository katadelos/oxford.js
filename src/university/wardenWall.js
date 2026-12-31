import {placed} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {carving} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {tradePrint} from '../architecture/tradePrint.js'
import {ivy} from '../landscape/shoots.js'

const ash=material('weatheredAshlar','#bdaa87'),rubble=material('rubble','#afa181')
const lime=material('render','#94866d'),iron=material('iron','#37352e')
const red=material('paint','#ac3023'),lip=material('paint','#b9412d')
const seam=material('paint','#611f1b'),black=material('iron','#241e1a')

// Oxford History, Victorian wall boxes, South Parks Road (Kelly 1889).
// Scale the July 2026 view from 436.56,-315.14 to the 8-inch aperture.
// Plain V and R, unlike the script on the freestanding pillar boxes.
function crown(f,y){
  const g=carving(f,{y,z:.003,size:.001,colour:lip,range:95})
  const bead=path=>g.tube(path.map(([x,v])=>[x,v,0]),3,{caps:true})
  for(const k of sides){
    inscription(f,{text:k<0?'V':'R',x:k*.11,y:y-.028,z:.001,height:.059,colour:lip,range:95})
    bead([[0,23],[15*k,28],[29*k,27],[38*k,19],[40*k,13],[27*k,-12]])
    bead([[0,26],[11*k,17],[13*k,7],[8*k,-9]])
    bead([[0,-5],[13*k,-9],[21*k,-3],[31*k,-11]])
    g.oval(25*k,-20,0,4,4,4)
  }
  for(const v of [-29,-12])bead([[-27,v],[0,v+2],[27,v]])
  bead([[0,26],[0,46]])
  bead([[-8,39],[8,39]])
  g.oval(0,27,0,7,7,6)
  g.oval(0,-19,0,5,5,5)
}

function wallBox(f){
  // Cut the letter mouth into the casting. The deep hollow behind it
  // uses the spare thickness of the wall on this short splayed face.
  const half=.1016,top=1.044,bottom=.999,w=.474,h=1.237
  const g=carving(f,{colour:red,range:185})
  f.box(0,h/2,-.079,w,h,.046,black)
  for(const k of sides){
    f.box(k*(w/2+half)/2,(bottom+top)/2,-.028,w/2-half,top-bottom,.056,red)
    g.block(k*(w/2-.011),h/2,-.002,.022,h,.014,.004)
    g.block(0,k*(h/2-.009)+h/2,-.002,w-.036,.018,.014,.004)
  }
  f.box(0,bottom/2,-.028,w,bottom,.056,red)
  f.box(0,(h+top)/2,-.028,w,h-top,.056,red)
  g.block(0,bottom-.009,-.002,.237,.018,.023,.005)
  loft(f,red,sides.map(k=>[[0,.048],[.052,.04],[.081,.013],[.081,.003],[.074,-.003],
    [.05,.017],[0,.021]].map(([z,y])=>[k*.14,y+top,z-.002])),{smooth:false,caps:true,range:185})
  for(const k of sides)g.block(k*.118,top-.008,-.004,.03,.077,.033,.006)
  crown(f,1.143)

  f.box(0,.445,.003,.398,.777,.009,seam)
  g.block(0,.445,.005,.383,.762,.015,.004)
  for(const v of [.158,.726]){
    f.cyl(.194,v,.022,.01,.01,.106,red,12)
    for(const k of sides)f.cyl(.194,v+.024*k,.022,.011,.011,.027,lip,12)
  }
  f.box(0,.693,.025,.156,.247,.014,seam)
  f.box(0,.693,.034,.137,.225,.009,material('paint','#e5dbbe'))
  tradePrint(f,'collection',0,.693,.039,.133,.219)
  // The changeable tablet has no recorded collection number here.
  f.box(-.126,.795,.027,.052,.054,.021,red)
  f.box(-.126,.795,.039,.039,.036,.006,material('paint','#d8d3be'))
  for(const k of sides)for(const v of [.581,.803])f.ball(k*.072,v,.033,.004,.004,.004,iron)
  g.block(-.133,.439,.019,.068,.066,.015,.004)
  f.cyl(-.133,.439,.035,.022,.022,.009,material('brass','#957447'),16,0,pi/2)
  f.cyl(-.133,.443,.041,.006,.006,.006,black,12,0,pi/2)
  f.box(-.133,.433,.042,.006,.014,.004,black)
  g.tube([[-.164,.13,.018],[-.16,.13,.044],[-.151,.13,.051],[-.108,.13,.051],
    [-.099,.13,.044],[-.095,.13,.018]],.007,{steps:10})
  inscription(f,{text:'W.T. ALLEN & CO. LONDON',y:.026,z:.001,height:.014,advance:1.021,colour:lip,range:95,
    glyphs:{'.':[[[3,0],[3,1]]],'&':[[[6,0],[1,6],[2,8],[4,8],[5,6],[0,2],[2,0],[4,0],[6,4]]]}})
}

// Split some of the thicker beds. Smaller packers let an irregular
// course recover its level before the long stones of the next lift.
const faces=['#b5a487','#bdac8d','#b1a183','#a89778','#b5a180','#c2af90','#ad9c81']
  .map(tint=>material('weatheredAshlar',tint))
const levels=[0,.172,.313,.462,.702,.839,1.013,1.241,1.429,1.54,1.72,1.953,2.18]
function fieldstones(f,x0,x1,shoulder,depth,centre){
  const bed=stoneBed(f,{joint:.009,arris:.005,range:95})
  const level=(x,j)=>shoulder(x)-levels[j]+(j===0||j===7?0:.011*Math.sin(3*x+7*j))
  function block(l,r,j,i,lo,hi){
    if(r-l<.049)return
    const shade=faces[(3*i+j)%faces.length]
    const z=.274+.008*Math.cos(32*l+3*j)+(j>9?.014:0)
    const u=.012+.005*Math.sin(i),v=.013+.008*Math.cos(i)
    const left=t=>level(l,j)*(1-t)+level(l,j+1)*t
    const right=t=>level(r,j)*(1-t)+level(r,j+1)*t
    bed.stone([[l+u,left(lo)],[r-v,right(lo)],[r,right(lo)-v],[r-.005,right(hi)+u],
      [r-u,right(hi)],[l+v,left(hi)],[l+.004,left(hi)+v],[l,left(lo)-u]],z,z-depth+.009,shade)
  }
  function course(start,end,j){
    let l=start
    for(let i=j*7;l<end;i++){
      const length=.319+.107*Math.cos(7*j+5*l)+.079*Math.sin(8*l+j)
      const r=end-l<length+.152?end:l+length
      if((i+j)%4===1&&r-l>.26&&levels[j+1]-levels[j]>.173){
        const e=l+(r-l)*.53
        block(l,e,j,i,.511,1)
        block(e,r,j,i+2,.511,1)
        block(l,r,j,i+5,0,.511)
      }else block(l,r,j,i,0,1)
      l=r
    }
  }
  for(let j=0;j<levels.length-1;j++){
    if(centre!==undefined&&j<7){
      course(x0,centre-.233,j)
      course(centre+.233,x1,j)
    }else course(x0,x1,j)
  }
}

// OS north plate, LB and the break on the way up South Parks Road.
// Read the stepped head from the March and July 2026 obliques. A broad
// skew stone lies directly over the box. The covering diminishes to a
// thin slab on South Parks Road and climbs towards the gardener's house.
// Splay length, intermediate heights, course sizes and piers estimated.
function gardenWall(s,points,patches){
  const nodes=points.map(([x,z,b,r])=>({x,z,b:b+s.level(x,z).datum,r}))
  const yaw=nodes.slice(1).map((p,i)=>Math.atan2(nodes[i].z-p.z,p.x-nodes[i].x))
  for(let i=0;i<yaw.length;i++){
    const a=nodes[i],b=nodes[i+1],w=Math.hypot(a.x-b.x,a.z-b.z)
    const f=face(s.level(a.x,a.z),a.x,a.z,yaw[i])
    const left=Math.tan((yaw[i]-(yaw[i-1]??yaw[i]))/2),right=Math.tan(((yaw[i+1]??yaw[i])-yaw[i])/2)
    const shoulder=t=>a.b-f.datum+t*(b.b-a.b),rise=t=>a.r+t*(b.r-a.r)
    function piece(x,X,profile,c,range=640){
      const ends=[x,X].map(u=>profile(shoulder(u/w),rise(u/w)).map(([d,y])=>
        [u+(u===0?-left:u===w?right:0)*d,y,d]))
      loft(f,c,ends,{smooth:false,caps:true,range})
    }
    const box=points[i][4],depth=box?.208:.256
    piece(0,w,h=>[[-.256,-.83],[depth,-.83],[depth,h],[-.256,h]],rubble)
    f.obstacle(w/2,0,w,.57)
    // Shoulder course and its drip turn on the same mitres as the
    // rubble. Cross joints in the sloping flags break with the ridge.
    piece(0,w,h=>[[-.308,h],[.256,h],[.26,h+.008],[.27,h+.008],[.275,h],[.304,h],
      [.311,h+.007],[.311,h+.048],[.293,h+.066],[-.295,h+.066],[-.308,h+.05]],ash)
    const n=Math.max(1,Math.round(w/.644))
    piece(0,w,(h,r)=>[[-.273,h+.064],[.273,h+.064],[.069,h+r-.064],[-.069,h+r-.064]],lime)
    for(let j=0;j<n;j++){
      piece(j?w*j/n+.003:0,j===n-1?w:w*(j+1)/n-.003,(h,r)=>[
        [-.297,h+.066],[.297,h+.066],[.295,h+.084],[.094,h+r-.067],[-.094,h+r-.067]],rubble)
    }
    piece(0,w,(h,r)=>[[-.081,h+r-.069],[.081,h+r-.069],[.081,h+r-.019],[-.081,h+r-.019]],lime)
    for(let j=0;j<=n;j++){
      piece(j?w*(j-.5)/n+.003:0,j===n?w:w*(j+.5)/n-.003,(h,r)=>[
        [-.108,h+r-.068],[.108,h+r-.068],[.108,h+r-.016],[.083,h+r],[-.083,h+r],[-.108,h+r-.016]],ash)
    }
    const z=.273,centre=box?w/2-.135:undefined
    fieldstones(f,-left*z,w+right*z,x=>shoulder(x/w),depth,centre)
    fieldstones(face(f,w,0,pi),right*z,w-left*z,x=>shoulder(1-x/w),.256)
    if(box)wallBox(placed(f,centre,.303,0,shoulder(centre/w)-1.241))
    for(const [fraction,span,drop] of patches[i]??[]){
      const x=fraction*w,h=shoulder(fraction),r=rise(fraction)
      ivy(f,[[x,h-drop/2,.27,span*.67,drop/2+.117],
        [x,h+r*.31,.261,span,r*.37],[x-span*.1,h+r*.77,.144,span*.82,r*.303]])
    }
  }
}

function post(f,x,k){
  const p=face(f,x,0)
  p.obstacle(0,0,.718,.718)
  p.box(0,1.076,0,.628,3.14,.628,lime)
  for(let i=0;i<10;i++){
    const r=i?.356:.389
    loft(p,ash,[[i*.292-.285,r],[i*.292-.011,r],[i*.292-.005,r-.006]].map(([y,a])=>
      [[a,y,a],[a,y,-a],[-a,y,-a],[-a,y,a]]),{smooth:false,caps:true,range:380})
  }
  loft(p,ash,[[2.621,.355],[2.673,.38],[2.682,.38],[2.682,.441],[2.738,.441],
    [2.755,.427],[2.764,.412],[2.834,.17]].map(([y,a])=>
      [[a,y,a],[a,y,-a],[-a,y,-a],[-a,y,a]]),{smooth:false,caps:true,range:380})
  for(const v of [.367,2.047]){
    p.box(k*.383,v,0,.114,.026,.04,iron)
    p.cyl(k*.424,v+.043,0,.018,.018,.094,iron,12)
  }
}

export function wardenWall(s){
  const west=[458.9,-314.3],east=[462.3,-315.5]
  const gate=face(s.level(460.6,-314.9),...east,Math.atan2(east[1]-west[1],west[0]-east[0]))
  post(gate,0,1)
  post(gate,Math.hypot(3.4,1.2),-1)
  gardenWall(s,[[485,-322,2.041,.177],[474.28,-319.03,2.052,.181],[...east,2.059,.189]],
    [[[.27,1.723,.52]],[[.41,1.89,.416]]])
  gardenWall(s,[[...west,2.057,.186],[449.11,-310.82,2.053,.183],
    [443.993,-308.911,1.947,.512,true],[442.866,-306.568,1.947,.512],
    [446.94,-294.421,1.972,.548],[452.54,-277.33,1.993,.577],
    [458.684,-258.44,2.079,.707],[463,-245,2.127,.817]],
    [[],[],[],[[.596,1.713,.347],[.75,1.994,1.832]],[[.303,1.298,.211],[.891,2.153,1.792]],
      [[.09,2.876,.661],[.304,3.562,1.981],[.576,2.604,.431],[.842,2.711,1.85]],
      [[.087,1.875,.436],[.523,2.372,.547],[.811,1.49,.291]]])
}
