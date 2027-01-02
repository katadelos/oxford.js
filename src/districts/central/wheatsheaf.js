import {sheafLounge} from './sheafLounge.js'
import {sheafKitchen} from './sheafKitchen.js'
import {sheafAttic} from './sheafAttic.js'
import {upstairs} from './sheafOffice.js'
// Wheatsheaf Yard, 1913. Oxford History, 127–129 High Street, places
// Morrell's house among the workshops in the cobbled yard. Taunt's
// POX0137284 shows the lodge, with windows along one side. Read it
// looking south. The division of the shop wing, suspended sign, stair,
// transoms and grained work below the meeting room are interpretations.
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {placed} from '../../core/placement.js'
import {face,pi,sides,brickHead} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {barFloor,lodgeFloor,atticFloor,stair,southEnd,offset,yardDoor,kitchenDoor,stairDoor} from '../../survey/wheatsheaf.js'
import {pubRoom,sheaf} from './wheatsheafBar.js'
import {staircase} from './wheatsheafStair.js'
import {lodgeRoom} from './wheatsheafLodge.js'

const oak=material('wood','#643e28'),edge=material('wood','#916340'),walnut=material('wood','#482b21')
const green=material('paint','#194239'),ivory=material('paint','#f5e8c8'),brass=material('brass','#cc9948')
const iron=material('iron','#282928'),stone=material('ashlar','#bba789')
const buff=material('render','#e4d4b7'),white=material('render','#f0e8d7')
const half=11.30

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
  const p=face(f,5.128+offset,0),bg=green.tint,fg='#ecc57a'
  p.box(0,3.76,.066,.167,1.48,.137,iron)
  p.box(0,3.83,.967,.062,.074,1.92,iron)
  for(const y of [3.14,3.67,4.34])for(const k of sides)p.ball(k*.048,y,.133,.017,.017,.014,brass)
  for(const k of sides){
    const path=samples(26,t=>{
      const a=t*pi*1.67,r=.231-.19*t
      return [.027*k,3.801-r*Math.sin(a),.355-r*Math.cos(a)]
    })
    for(let i=1;i<path.length;i++)p.beam(...path[i-1],...path[i],.021,iron)
  }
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
    for(let j=-6;j<=6;j++)q.beam(j*.005,3.077,.011,j*.021,2.923,.011,.009,brass)
    q.sign('WHEATSHEAF',0,2.817,.01,1.102,.198,bg,fg)
  }
}

function entrance(f,u,i,w){
  const x=u+offset
  f.door({id:'door-'+i,x,width:w,height:2.249,sill:barFloor,kind:'clear',paired:true,
    walkThrough:'both',paint:green.tint,trim:green.tint,fanlight:'square',fanHeight:.46})
  for(const k of sides){
    const a=x+k*(w/2+.053)
    f.box(a,1.505,-.222,.098,2.77,.336,oak)
    f.box(a,1.502,-.405,.145,2.76,.072,walnut)
    f.box(a,.048,.079,.212,.918,.236,green)
    f.box(a,2.793,.081,.234,.144,.241,green)
    const leaf=face(f,x+k*(w/2-.006),-.046-w/4,-k*pi/2)
    for(const j of sides)clearPane(face(leaf,0,.13*j,j<0?pi:0),0,barFloor+1.733,w*.318,.888)
    f.obstacle(x+k*w/2,-.365,.062,.64)
  }
  f.box(x,2.901,-.202,w+.244,.115,.469,walnut)
  f.box(x,barFloor-.136,-.023,w+.262,.271,.728,stone)
  if(u<0)f.box(x,barFloor-.351,.525,w+.253,.296,.378,stone)
  f.box(x,barFloor+.002,-.044,w,.006,.085,brass)
  for(let i=-2;i<=2;i++)f.box(x+i*.168,barFloor+.001,.228,.112,.004,.166,'#847566')
}


// Two independent box sashes under shallow segmental heads. Leave
// their centre pier in the cut wall. The dark outer case shows around
// the cream runners. CAMRA OXF/C/50 (2014) and 2024 walk, looking north.
const casePaint=material('paint','#282e27'),wash=material('brick','#ede3c7')
const throat=stockSection('wheatsheaf-sill',[[-.5,-.5],[.23,-.5],[.239,-.39],[.28,-.36],[.31,-.5],
  [.43,-.5],[.5,-.39],[.5,.16],[-.15,.42],[-.16,.5],[-.5,.5]])(casePaint)
function lights(f,x,id,w,sill=1.036,head=2.852,panes=1){
  const h=head-sill,y=head-h/2,r=w/2,vent=h<.8
  f.opening({id:'bar-'+id,x,y,width:w,height:h,lights:panes,rows:vent?1:2,kind:vent?'fixed':'sash',trim:ivory},()=>{
    const p=face(f,x,0),height=h-.264,width=w-.214
    const arch=samples(22,t=>[w*(t-.5),head-.094*(2*t-1)**2])
    loft(p,reliefColour(wash),arch.map(([u,v])=>[[u,v,.018],[u,head+.008,.018],
      [u,head+.008,-.313],[u,v,-.313]]),{smooth:false,caps:true})
    for(const k of sides){
      p.box(k*(r-.043),y,-.177,.086,h,.218,casePaint)
      p.box(k*(r-.091),y,-.093,.019,h-.144,.031,casePaint)
      p.box(k*(r-.058),y,-.339,.117,h,.097,oak)
      p.box(k*(r+.039),y,-.391,.092,h+.145,.048,edge)
      p.box(k*(r+.012),y,-.42,.021,h+.105,.019,walnut)
      p.box(0,y+k*(h/2-.068),-.174,w,.136,.208,casePaint)
      p.box(0,y+k*(h/2+.022),-.351,w+.16,.069,.126,oak)
    }
    for(const k of vent?[0]:sides){
      const span=vent?height:height/2+.023,mid=y+k*(height/4-.0115),z=k>0?-.139:-.195
      for(const j of sides){
        p.box(j*(width/2-.023),mid,z,.049,span,.053,ivory)
        p.box(0,mid+j*(span/2-.028),z,width,.058,.055,ivory)
        p.box(0,mid+j*(span/2-.061),z+.011,width-.086,.012,.019,ivory)
        clearPane(face(p,0,z+j*.13,j<0?pi:0),0,mid,width-.069,span-.088)
      }
      for(let i=1;i<panes;i++)p.box((i/panes-.5)*width,mid,z,.023,span,.046,ivory)
      if(panes>1&&!vent)p.box(0,mid,z,width,.024,.044,ivory)
    }
    if(!vent){
      p.box(0,y+.034,-.239,.098,.021,.043,brass)
      p.cyl(0,y+.051,-.25,.022,.022,.024,brass,14)
      p.beam(0,y+.054,-.244,.071,y+.068,-.253,.012,brass)
      for(const v of [1.358,1.469]){
        p.cyl(0,v,-.328,.012,.012,w,brass,12,pi/2)
        for(const j of sides)p.box(j*(r-.064),v,-.33,.041,.068,.063,brass)
      }
    }
    p.box(0,sill-.049,-.022,w+.113,.111,.371,throat)
    p.box(0,sill+.009,-.047,w+.026,.028,.263,casePaint)
    p.box(0,sill-.025,-.308,w+.184,.064,.317,edge)
  })
}

function front(f){
  // Riach 1864_003, from the south. The three windows under the
  // unbroken pitch and two beneath the high gables light the hall.
  for(const [i,u] of [-13.58,-10.55,-7.48,-3.79,0,8.27,10.267].entries()){
    const x=u+offset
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
  }
  for(const [i,u,w,h] of [[0,2.71,.688,1.441],[1,4.42,1.18,.914],[2,5.916,.588,1.277]]){
    const x=u+offset
    f.opening({id:'landing-'+i,x,y:5.87,width:w,height:h,kind:'casement',lights:i===1?2:1,rows:3,trim:ivory},()=>{
      for(const k of sides){
        clearPane(face(f,x,-.166+k*.13,k<0?pi:0),0,5.87,w-.086,h-.086)
        f.box(x+k*(w/2-.038),5.87,-.188,.076,h,.229,ivory)
        f.box(x,5.87+k*(h/2-.041),-.188,w,.082,.229,ivory)
        f.box(x,5.87+k*h/6,-.167,w,.029,.066,ivory)
        f.box(x+k*(w/2+.028),5.87,-.391,.087,h+.111,.061,ivory)
      }
      if(i===1)f.box(x,5.87,-.167,.058,h,.112,ivory)
      f.box(x,5.84-h/2,-.136,w+.173,.076,.647,ivory)
    })
    brickHead(f,x,5.87+h/2,w)
  }
  // Existing plan, F.H. Benbow, Lion Brewery, 17 July 1956.
  // Left to right along the lane. Use two independent sash boxes
  // in the wide openings. The sanitary lights are set high.
  const light=(u,...args)=>lights(f,u+offset,...args)
  light(-14.34,'men',.711,2.201,2.862,2)
  light(-12.50,'women',.481,2.201,2.862)
  for(const [u,w] of [[-13.62,.716],[-11.29,.852]]){
    const x=u+offset
    f.door({id:'service-'+u,x,width:w,height:2.188,sill:barFloor,
      kind:'boarded',paint:green.tint,trim:green.tint,fanlight:'square',fanHeight:.494})
    for(let i=0;i<3;i++)f.box(x,barFloor-.129-i*.164,.123+i*.25,w+.14,.257,.277,stone)
  }
  light(-8.31,'kitchen',.612,1.28,2.731,2)
  light(-6.67,'parlour',1.048,1.063,2.85)
  light(-5.10,'short',.506,1.282,2.855)
  light(2.55,'off',.695,1.112,2.831)
  for(const [u,w] of [[-2.98,1.81],[.74,1.81],[6.35,1.73],[9.45,1.84]])
    for(const k of sides)light(u+k*(w+.084)/4,u+'-'+k,(w-.084)/2)
  entrance(f,kitchenDoor,0,.884)
  entrance(f,yardDoor,1,.963)
  entrance(f,stairDoor,2,1.43)
  f.course({y:.072,z:-.006,height:1.788,depth:.061,material:material('brick','#39362d')})
  f.course({y:2.303,z:-.008,height:2.677,depth:.05,material:wash})
  for(const [y,h,z,d] of [[3.134,.038,.018,.061],[3.186,.074,.038,.127],
    [3.238,.032,.074,.156],[3.654,.079,.021,.081],[3.718,.061,.033,.128]])
    f.box(0,y,z,f.w,h,d,ivory)
  for(const x of [-10.285,-1.989,3.077])bracket(f,x+offset,2.405)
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
  for(const [wall,depth] of [[f,.38],[rear,.37],[left,.322],[right,.322]]){
    lineWall(wall,{base:barFloor,top:lodgeFloor+4,depth:depth-wall.cut.leaf,material:buff})
    wallPiers(wall,depth)
  }
  // Keep the dado and cornice mitres within the inside faces.
  const windows=face(pub,0,-.38,pi)
  for(const [a,b] of [[-half,-4.94],[-3.23, .272],[1.541,4.1]])dado(windows,a,b)
  for(const [y,h,d,col] of [[3.273,.054,.041,ivory],[3.339,.08,.083,buff],
    [3.405,.058,.139,ivory],[3.448,.03,.201,white]])
    pub.box(3.60,y,-.38-d/2,15.4,h,d,col)
}

function floors(f){
  const {foot,end,front}=stair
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
  boards(southEnd,half,.38,4.9,barFloor,.63)
  boards(southEnd,foot,.38,4.9,lodgeFloor,.14)
  boards(foot,end,.38,front,lodgeFloor,.14)
  boards(end,half,.38,4.9,lodgeFloor,.14)
  // The attic floor carries its own soffit beyond this junction.
  f.box((southEnd-5.685)/2,7.7565,-2.64,-5.685-southEnd,.14,4.52,white)

}

export function wheatsheaf(inn){
  const f=face(inn.front,offset,0),bar=placed(f,0,0,0,barFloor)
  front(inn.front)
  room(inn,bar)
  floors(f)
  staircase(bar)
  upstairs(placed(f,0,0,0,lodgeFloor))
  pubRoom(bar)
  sheafKitchen(bar)
  sheafLounge(bar)
  sheafAttic(placed(f,0,0,0,atticFloor))
  lodgeRoom(placed(f,-3.96,0,0,lodgeFloor))
}
