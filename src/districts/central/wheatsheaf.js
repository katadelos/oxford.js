// Wheatsheaf Yard, 1913. Oxford History, 127–129 High Street, places
// Morrell's house among the workshops in the cobbled yard. Taunt's
// POX0137284 shows the lodge, with windows along one side. Read it
// looking north. The division of the shop wing, suspended sign, stair,
// transoms and grained work below the meeting room are interpretations.
import {placed} from '../../core/placement.js'
import {face,pi,sides,brickHead,groundLevel} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {barFloor,lodgeFloor,flight} from '../../survey/wheatsheaf.js'
import {pubRoom,sheaf} from './wheatsheafBar.js'
import {lodgeRoom} from './wheatsheafLodge.js'

const oak=material('wood','#643e28'),edge=material('wood','#916340'),walnut=material('wood','#482b21')
const green=material('paint','#194239'),ivory=material('paint','#f5e8c8'),brass=material('brass','#cc9948')
const iron=material('iron','#282928'),stone=material('ashlar','#bba789')
const buff=material('render','#e4d4b7'),white=material('render','#f0e8d7')
const doors=[-2,9.15],half=11.3

function bracket(f,x,y){
  const p=placed(f,x,0,0,y)
  p.box(0,-.14,.064,.138,.62,.128,iron)
  p.box(0,0,.349,.054,.062,.673,iron)
  p.beam(0,-.409,.097,0,0,.524,.033,iron)
  for(const h of [-.38,.098])p.ball(0,h,.133,.018,.018,.013,brass)
  gasLantern(face(p,0,.639,pi/4),{y:.392,h:.436,r:.231,base:.16,tint:'#ffdfa2'})
}

// Leave a clear sight of the corn from the arch. Two eyes hung under a
// stayed arm, with space above the board to lift its links off the hooks.
function board(f){
  const p=face(f,-10.59,0),bg=green.tint,fg='#ecc57a'
  p.box(0,3.76,.066,.167,1.48,.137,iron)
  p.box(0,3.83,.967,.062,.074,1.92,iron)
  p.beam(0,4.42,.094,0,3.85,1.51,.036,iron)
  p.ball(0,3.83,1.93,.068,.068,.068,brass)
  for(const k of sides){
    const z=1.12+k*.425
    p.cyl(0,3.677,z,.018,.018,.31,iron,10)
    for(const y of [3.795,3.583])p.ball(0,y,z,.032,.032,.032,brass)
  }
  p.box(0,3.077,1.12,.098,.939,1.264,green)
  for(const k of sides){
    p.box(0,3.077+k*.484,1.12,.15,.073,1.377,walnut)
    p.box(0,3.077,1.12+k*.642,.143,.936,.066,walnut)
    const q=face(p,k*.05,1.12,k*pi/2)
    for(const j of sides){
      q.box(j*.593,3.077,.002,.012,.85,.011,brass)
      q.box(0,3.077+j*.42,.002,1.19,.012,.011,brass)
    }
    sheaf(placed(q,0,.006,0,3.103))
    q.sign('WHEATSHEAF',0,2.817,.01,1.102,.198,bg,fg)
  }
}

function entrance(f,x,i){
  const w=1.294
  f.door({id:'door-'+i,x,width:w,height:2.249,sill:barFloor,kind:'clear',paired:true,
    walkThrough:'both',paint:green.tint,trim:green.tint,fanlight:'square',fanHeight:.46})
  for(const k of sides){
    const a=x+k*(w/2+.053)
    f.box(a,1.505,-.222,.098,2.77,.336,oak)
    f.box(a,1.502,-.405,.145,2.76,.072,walnut)
    f.box(a,.322,.079,.212,.371,.236,green)
    f.box(a,2.793,.081,.234,.144,.241,green)
    const leaf=face(f,x+k*(w/2-.006),-.046-w/4,-k*pi/2)
    for(const j of sides)clearPane(face(leaf,0,.13*j,j<0?pi:0),0,barFloor+1.733,w*.318,.888)
    f.obstacle(x+k*w/2,-.365,.062,.64)
  }
  f.box(x,2.901,-.202,1.538,.115,.469,walnut)
  f.box(x,barFloor-.136,-.023,1.556,.271,.728,stone)
  if(x===9.15)f.box(x,barFloor-.219,.525,1.64,.222,.378,stone)
  f.box(x,barFloor+.002,-.044,w,.006,.085,brass)
  for(let i=-3;i<=3;i++)f.box(x+i*.168,barFloor+.001,.228,.112,.004,.166,'#847566')
}

function lights(f,x,i){
  f.opening({id:'bar-'+i,x,y:1.91,width:2.07,height:1.88,lights:4,rows:2,kind:'fixed',trim:green},o=>{
    const w=o.width,h=o.height,y=o.y,frame=face(f,x,0)
    for(const k of sides){
      frame.box(k*(w/2-.039),y,-.13,.079,h,.187,green)
      frame.box(k*(w/2+.037),y,-.39,.104,h+.195,.087,oak)
      frame.box(0,y+k*(h/2-.039),-.132,w,.079,.189,green)
      frame.box(0,y+k*(h/2+.034),-.307,w+.196,.073,.287,oak)
      frame.box(0,y+k*(h/2+.053),.035,w+.308,.105,.302,stone)
    }
    frame.box(0,2.317,-.119,w,.115,.206,green)
    for(const y of [2.251,2.381])frame.box(0,y,-.035,w,.021,.057,brass)
    for(let n=-1;n<=1;n++){
      const a=n*.495
      frame.box(a,y,-.136,.068,h,.158,green)
      frame.cyl(a,y,-.057,.021,.021,h,oak,10)
      for(const t of [1.112,2.205,2.416,2.739])frame.cyl(a,t,-.057,.032,.032,.038,brass,10)
    }
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.495
      for(const k of sides){
        clearPane(face(frame,0,-.13+.13*k,k<0?pi:0),a,y,.493,h-.132)
        frame.box(a+k*.208,2.577,-.127,.041,.389,.022,j%2?'#854732':'#437965')
        frame.box(a,2.577+k*.168,-.127,.409,.043,.022,'#ab7634')
        frame.beam(a+k*.191,2.577,-.115,a,2.728,-.115,.014,iron)
        frame.beam(a+k*.191,2.577,-.115,a,2.426,-.115,.014,iron)
      }
    }
    // A pair of low guard rails above the window seat.
    for(const y of [1.365,1.513])frame.cyl(0,y,-.321,.013,.013,w,brass,10,pi/2)
    for(const a of [-.996,0,.996])frame.box(a,1.44,-.318,.035,.217,.038,oak)
  })
}

function front(f){
  for(const [i,x] of [-9.31,-5.65,-2,1.67,5.35,9.15].entries()){
    f.opening({id:'chamber-'+i,x,y:5.67,width:1.41,height:1.97,lights:3,rows:4,kind:'sash',trim:ivory},(o,wall)=>{
      f.box(x,o.y,0,o.width,o.height,.06,{window:{...o,wall,blind:true}})
      for(const k of sides){
        clearPane(face(f,0,k>0?.049:0),x,o.y+k*(o.height-.144)/4,o.width-.157,(o.height-.144)/2)
        f.box(x+k*.744,o.y,-.366,.083,2.063,.091,ivory)
        // Inner beads of the box sash. The meeting rails in the two
        // planes overlap behind the sliding lower frame.
        f.box(x+k*.673,o.y,-.221,.061,1.962,.23,ivory)
        f.box(x+k*.617,o.y,-.178,.065,1.96,.083,ivory)
        const mid=o.y+k*.471,z=k>0?-.123:-.186
        for(const j of sides){
          f.box(x+j*.201,mid,z,.022,.932,.042,ivory)
          f.box(x,mid+j*.461,z,1.21,.055,.062,ivory)
        }
        f.box(x,mid,z,1.21,.021,.041,ivory)
      }
      f.box(x,4.664,-.277,1.684,.061,.361,ivory)
      f.box(x,6.69,-.35,1.606,.107,.137,ivory)
    })
    brickHead(f,x,6.66,1.41)
    if(doors.includes(x))entrance(f,x,i)
    else lights(f,x,i)
  }
  f.course({y:.344,z:.019,height:1.054,depth:.104,material:green})
  f.course({y:.806,z:.047,height:.094,depth:.183,material:green})
  for(const [y,h,z,d,col] of [[3.022,.136,.048,.194,stone],[3.173,.123,.074,.21,green],
    [3.526,.616,.034,.153,green],[3.847,.051,.091,.192,brass],[3.937,.143,.066,.292,green],
    [4.048,.109,.076,.395,stone]])f.box(0,y,z,f.w,h,d,col)
  f.sign('WHEATSHEAF',-2,3.523,.119,4.86,.504,green.tint,'#f4d28e')
  for(const x of [-7.48,-3.47,-.457,3.54,7.22,10.716]){
    f.box(x,1.934,.039,.207,2.194,.157,green)
    f.box(x,1.924,.128,.128,1.892,.04,oak)
    for(const y of [.89,2.94])f.box(x,y,.095,.322,.17,.238,green)
  }
  for(const x of [-3.47,7.22])bracket(f,x,2.405)
  board(f)
}

function dado(g,left,right){
  const w=right-left,n=Math.ceil(w/.667)
  for(let i=0;i<n;i++)panel(face(g,left+w*(i+.5)/n,.021),{width:w/n,height:.763,colour:oak})
  const mid=(left+right)/2
  for(const [y,h,d,col] of [[.068,.136,.081,walnut],[.741,.046,.083,oak],[.782,.036,.11,edge]])
    g.box(mid,y,d/2,w,h,d,col)
}

function room(inn,pub){
  const {front:f,rear,left,right}=inn
  for(const [wall,depth] of [[f,.38],[rear,.37],[left,f.w/2-half],[right,f.w/2-half]]){
    lineWall(wall,{base:barFloor,top:lodgeFloor+4,depth:depth-wall.cut.leaf,material:buff})
    wallPiers(wall,depth)
  }
  // Keep the dado and cornice mitres within the inside faces.
  const back=face(pub,0,-4.9),windows=face(pub,0,-.38,pi)
  dado(back,-half,half)
  for(const [a,b] of [[-half,-9.935],[-8.365,1.215],[2.785,half]])dado(windows,a,b)
  for(const k of sides)dado(face(pub,k*half,-2.64,-k*pi/2),-2.258,2.258)
  for(const [y,h,d,col] of [[3.273,.054,.041,ivory],[3.339,.08,.083,buff],
    [3.405,.058,.139,ivory],[3.448,.03,.201,white]]){
    for(const k of sides){
      pub.box(0,y,-2.64+k*(2.26-d/2),22.6,h,d,col)
      pub.box(k*(half-d/2),y,-2.64,d,h,4.52-2*d,col)
    }
  }
}

function floors(f){
  const {foot,d,width,going,count}=flight
  const head=foot-going*count
  const planks=['#986c49','#987050','#916647','#91694b'].map(t=>material('wood',t))
  function boards(left,right,a,b,y,depth){
    const w=right-left,n=Math.round((b-a)/.152),pitch=(b-a)/n
    f.box((left+right)/2,y-depth/2-.012,-(a+b)/2,w,depth-.024,b-a,y===barFloor?walnut:white)
    if(y===lodgeFloor)f.box((left+right)/2,y-.03,-(a+b)/2,w,.009,b-a,walnut)
    for(let i=0;i<n;i++){
      const z=-a-(i+.5)*pitch
      for(let x=left,j=i;x<right-.001;j++){
        const r=Math.min(right,x+(x===left?1.3+i%4*.78:4.21))
        f.box((x+r)/2,y-.012,z,r-x-.003,.024,pitch-.003,planks[(j+i*2)%4])
        x=r
      }
    }
  }
  boards(-half,half,.38,4.9,barFloor,.48)
  boards(-half,head,.38,4.9,lodgeFloor,.14)
  boards(head,half,.38,d-width/2,lodgeFloor,.14)
  boards(head,half,d+width/2,4.9,lodgeFloor,.14)
  boards(foot,half,d-width/2,d+width/2,lodgeFloor,.14)
  f.box(0,lodgeFloor+4.078,-2.64,22.63,.156,4.57,white)
}

// A quarter turn on the floor, then a straight flight. The carpet is
// caught by rods between brass eyes at the back of each tread.
function staircase(p){
  const {foot,d,width,going,count,rise}=flight
  const height=rise*count,head=foot-going*count
  const runner=material('tile','#86382e')
  for(let i=0;i<count;i++){
    const x=foot-i*going,h=(i+1)*rise
    p.box(x-going/2,h/2,-d,going,h,width,oak)
    p.box(x-going/2+.012,h-.018,-d,going+.024,.036,width+.034,edge)
    p.box(x-going/2+.008,h+.003,-d,going+.022,.008,.846,runner)
    p.box(x+.003,h-rise/2,-d,.009,rise,.846,runner)
    p.cyl(x-going+.02,h+.017,-d,.008,.008,.933,brass,10,0,pi/2)
    for(const k of sides){
      p.box(x-going/2+.008,h+.009,-d+k*.374,going+.022,.005,.014,brass)
      p.ball(x-going+.02,h+.017,-d+k*.457,.015,.017,.018,brass)
    }
  }
  function newel(x,h,z){
    p.box(x,h+.468,z,.119,1.102,.119,walnut)
    for(const y of [.169,.888,1.02])p.box(x,h+y,z,.146,.038,.146,edge)
    p.ball(x,h+1.105,z,.079,.079,.079,oak)
  }
  function spindle(x,h,z,top){
    p.cyl(x,(h+top)/2,z,.018,.018,top-h,oak,8)
    for(const y of [h+.107,top-.114])p.cyl(x,y,z,.029,.028,.078,edge,8)
    p.cyl(x,top-.24,z,.02,.034,.166,walnut,8)
  }
  for(const k of sides){
    const z=-d+k*width/2
    newel(foot,0,z)
    newel(head,height,z)
    newel(foot,height,z)
    p.obstacle((head+foot)/2,z,foot-head,.113)
    p.beam(foot,.047,z,head,height+.047,z,.134,oak)
    p.beam(foot,.957,z,head,height+.957,z,.073,walnut)
    p.box((foot+head)/2,height+.964,z,foot-head,.071,.074,walnut)
    for(let j=1;j<count*2;j++){
      const x=foot-j*going/2,h=rise*j/2
      spindle(x,h+.048,z,h+.952)
      if(j<count*2-10)spindle(x,height,z,height+.961)
    }
  }
  p.box(foot,height+.964,-d,.074,.071,width,walnut)
  for(let j=1;j<11;j++)spindle(foot,height,-d+width*(j/11-.5),height+.961)
  // The last spindles of the stair rail join the level rail
  // below it. A short, returned rail closes the gap beside the flight.
  for(const k of sides)for(let j=1;j<=10;j++){
    const x=head+j*going/2,z=-d+k*width/2
    spindle(x,height+.961-j*rise/2,z,height+.961)
  }
}

export function wheatsheaf(inn){
  const f=inn.front,bar=placed(f,0,0,0,barFloor)
  front(f)
  room(inn,bar)
  floors(f)
  staircase(bar)
  pubRoom(bar)
  lodgeRoom(placed(f,0,0,0,lodgeFloor))
  paving(f)
}

// A raised apron of flags with a cast grating below each shoe. Let
// the width of the sett courses follow the splay of the yard wall.
function paving(f){
  const stones=['#928671','#998d77','#9e947e','#8c836e'].map(t=>material('ashlar',t))
  const bays=Math.ceil(f.w/.79),dx=f.w/bays
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays,x=f.w*(t-.5)
    const y=groundLevel(f,x,.53)
    f.box(x,y-.022,.507,dx-.008,.136,1.014,stones[i%4])
    f.box(x,y-.038,1.101,dx-.004,.134,.159,'#645c51')
  }
  for(const x of [-f.w/2+.631,f.w/2-.25]){
    const h=groundLevel(f,x,.39)+.052
    f.box(x,h,.389,.442,.016,.489,iron)
    for(let i=-4;i<=4;i++)f.box(x+.044*i,h+.013,.392,.017,.019,.417,'#656254')
  }
}

export function workshopYard(f){
  empties(f)
  paving(f)
  for(const x of [-8.32,4.45])bracket(f,x,2.56)
  for(const x of [-10,-6.6,-2.8,1.3,10]){
    brickHead(f,x,2.529,1.46)
    for(const k of sides){
      const p=face(f,x+k*1.107,.04,.046*k)
      for(let i=-2;i<=2;i++)p.box(i*.138,1.843,.041,.134,1.374,.064,green)
      for(const y of [1.346,2.346]){
        p.box(0,y,.078,.701,.078,.042,oak)
        p.box(-k*.07,y,.105,.527,.042,.014,iron)
        for(const a of [-.266,.135])p.ball(k*a,y,.118,.012,.012,.011,iron)
      }
      p.beam(-k*.27,1.394,.081,k*.27,2.301,.081,.061,oak)
    }
  }
}

// Returns alongside the workshop, out of the walking line. The truck
// stands on its toe. A low cradle on the rails catches the cask belly.
function empties(f){
  const p=placed(f,2.91,.57,.093,groundLevel(f,2.91,.57)+.049)
  p.obstacle(0,0,1.67,.785)
  for(const [a,r,h] of [[-.448,.293,.834],[.124,.227,.643]]){
    const stave='#93613c'
    for(const k of sides){
      const v=k>0?r*.84:r,u=k<0?r*.84:r
      p.cyl(a,h*(.5+k*.25),0,v,u,h*.5,stave,18)
      for(const t of [.193,.439]){
        const radius=r*(1.014-.32*t)
        p.cyl(a,h*(.5+k*t),0,radius,radius,.037,iron,18)
      }
    }
    p.cyl(a,h+.007,0,.784*r,.784*r,.018,edge,18)
    for(let i=0;i<18;i++){
      const q=pi*i/9,x=r*Math.sin(q),z=r*Math.cos(q)
      p.beam(a+x,h/2,z,a+x*.84,h,z*.84,.0047,walnut)
      p.beam(a+x,h/2,z,a+x*.84,0,z*.84,.0047,walnut)
    }
    p.cyl(a+r*.42,h+.018,0,.033,.033,.014,walnut,12)
  }
  const cart=face(p,.656,0,-.088)
  cart.box(0,.02,.114,.439,.037,.374,iron)
  for(const h of [.33,.77,1.138])cart.box(0,h,-.184*h,.375,.074,.061,oak)
  for(const k of sides){
    cart.beam(k*.174,.042,0,k*.174,1.34,-.245,.057,edge)
    cart.cyl(k*.174,1.39,-.252,.028,.03,.196,walnut,10,0,.183)
    cart.beam(k*.174,.145,-.172,k*.174,.413,-.076,.031,iron)
    for(let j=0;j<12;j++){
      const q=j*pi/6,wheel=t=>[k*.238,.151+.141*Math.cos(t),-.164+.141*Math.sin(t)]
      cart.beam(...wheel(q),...wheel(q+pi/6),.024,iron)
      if(j%2===0)cart.beam(k*.238,.151,-.164,...wheel(q),.016,iron)
    }
  }
  cart.cyl(0,.151,-.164,.037,.037,.527,iron,12,pi/2)
}
