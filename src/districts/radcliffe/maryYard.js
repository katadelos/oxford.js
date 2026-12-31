import {churchyard} from '../../survey/radcliffeSquare.js'
import {maryStone as tone} from './maryStone.js'
import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {run,groundLevel,iron} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {course} from '../../architecture/geometry/moulding.js'
import {revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {compoundPier} from '../../architecture/masonry/compoundPier.js'
import {overthrow} from '../../architecture/craft/overthrow.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {gate,collar,spear} from '../../architecture/craft/wrought.js'

const railIron={ornament:iron},metal=reliefColour(iron,'iron')
const stone=material('weatheredAshlar',tone.yard),cap=new Color(tone.bed)
const coping=[[-.038,0],[.035,0],[.075,.051],[.075,.138],[0,.216]]
function boundary(id,p,q,h,d){
  const s=run(...p,...q)
  return building(s,{id:'st-mary/'+id,kind:'boundary',width:s.w,eaves:h,depth:d,wall:stone,period:1900,
    outline:[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>s.survey(i*s.w/2,j*d/2)),
    source:'OS 25-inch, Oxford History High Street postcard, Radcliffe Square 2018 and High Street 2026.',
    inferred:'Pier caps, rail pitch, ironwork and date of eastern opening.'}).elevation('street',s)
}
function rail(id,p,q,high=false){
  const h=high?1.11:.49,d=high?.58:.36,bars=high?.69:1.26
  const f=boundary(id,p,q,h+bars,d)
  if(id==='catte'||id==='catte-south'||id==='passage'||id==='west-wall'){
    const k=id==='catte'||id==='passage'?-1:1
    const x=k*f.w/2,y=groundLevel(f,x,0),r=.265
    compoundPier(f,{free:true,plan:[[x-r,-r],[x-r,r],[x+r,r],[x+r,-r]],colour:cap,
      stages:[{y:y-.48},{y:y+1.57}],courses:[.19,1.12,1.355].map(h=>({y:y+h,section:coping}))})
    f.obstacle(x,0,2*r,2*r)
  }
  // Taunt POX0110237, 1901. Two flats and close-set points above a
  // continuous stone base. Keep the flats together as the ground falls.
  // Stop short of each gate pier. The throating and sockets are inferred.
  const l=-f.w/2+(id==='west-wall'||id==='catte-south'?0:.24)
  const u=f.w/2-(id==='passage'||id==='catte'?0:.24)
  const n=Math.ceil((u-l)/3),w=(u-l)/n
  const stations=Array.from({length:n+1},(_,i)=>{
    const x=l+i*w
    return [x,groundLevel(f,x,0)+h,0]
  })
  const r=d/2
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*w,y=groundLevel(f,x,0)+h
    f.box(x,y-h/2-.29,0,w,h+.51,d,stone)
  }
  f.obstacle(0,0,f.w,d)
  const side=[[r+.015,-.14],[r+.018,-.131],[r+.026,-.131],[r+.029,-.14],
    [r+.049,-.14],[r+.056,-.133],[r+.056,-.076],[r+.051,-.068],[r,-.012],[.061,.05]]
  sweep(f,cap,stations,[...side,[0,.061],...side.slice().reverse().map(([z,y])=>[-z,y])],{closed:true,caps:true})
  for(const v of [.152,bars-.148])course(f,metal,stations,
    [[-.032,v-.018],[.032,v-.018],[.032,v+.014],[.029,v+.018],[-.032,v+.018]],{range:185})
  const count=Math.round((u-l-.272)/.15)
  for(let j=0;j<=count;j++){
    const x=l+.136+j*(u-l-.272)/count,y=groundLevel(f,x,0)+h
    const post=Math.round(Math.round(j*n/count)*count/n)===j
    const a=post?.046:.024
    f.box(x,y+bars/2,0,a,bars,.032,railIron)
    f.cyl(x,y+.062,0,a*.84,a*1.03,.024,railIron,8)
    if(post)for(const v of [.152,bars-.148])collar(f,{x,y:y+v,r:.044,colour:iron})
    collar(f,{x,y:y+bars-.023,r:.023,colour:iron})
    spear(f,{x,y:y+bars-.012,height:.133,colour:iron})
  }
}

// The leaves swing into the churchyard. Locate the lower and upper
// hooks in the masonry on the same axis as the two forged collars.
function leaves(f,width,height){
  gate(f,{width,height,open:-Math.PI/2})
  for(const k of [-1,1]){
    const x=k*width/2
    for(const y of [.246,height-.59]){
      f.cyl(x,y,0,.026,.026,.189,railIron,10)
      f.box(x+.096*k,y-.076,0,.214,.044,.049,railIron)
      f.cyl(x,y-.097,0,.036,.036,.016,railIron,10)
    }
    f.obstacle(x,-width/4,.09,width/2)
  }
}

function highGate(p,q){
  const f=boundary('high-gate',p,q,3.42,.72),post=.32,height=2.58
  const width=f.w-2*(post+.336)
  for(const k of [-1,1]){
    const x=k*(f.w/2-.03),y=groundLevel(f,x,0),r=.286
    compoundPier(f,{free:true,plan:[[x-r,-r],[x-r,r],[x+r,r],[x+r,-r]],colour:cap,
      stages:[{y:y-.42},{y:y+2.09}],courses:[.13,1.746,1.88].map(h=>({y:y+h,section:coping}))})
    revolve(f,cap,[[0,.192],[.067,.196],[.124,.099],[.214,.076],[.267,.15],
      [.388,.184],[.412,.216],[.459,.213],[.498,.112],[.555,.084],[.63,.106],[.742,.013]]
      .map(([h,r])=>[y+2.09+h,r]),{x,steps:12,faceted:true,caps:true})
    f.obstacle(k*(width/2+.328),0,.656,.604)
  }
  leaves(f,width,height-.035)
  overthrow(f,{width,height,post,badge:(g,y)=>{
    shield(g,{y,size:.297,colour:'#273247',charge:field=>{
      const book=field.child(0,0,.015,1,0,1)
      for(const k of [-1,1])book.block(k*.143,0,0,.256,.314,.043,.019)
    }})
    for(const k of [-1,1])g.box(k*.041,y,.059,.068,.093,.016,{ornament:'#b7964b'})
  }})
  f.part('entrance',{kind:'passage',x:0,y:height/2,width,height})
}

function entry(id,p,q,height,open){
  const f=boundary(id,p,q,height,.72),r=open?.36:.253
  for(const k of [-1,1]){
    const x=k*f.w/2,y=groundLevel(f,x,0)
    compoundPier(f,{free:true,plan:[[x-r,-r],[x-r,r],[x+r,r],[x+r,-r]],colour:cap,
      stages:[{y:y-.5},{y:y+height}],courses:[.09,height-.51,height-.215].map(v=>({y:y+v,section:coping}))})
    revolve(f,cap,[[height,.71],[height+.224,.48],[height+.253,.49]].map(([h,a])=>[y+h,a*2*r]),
      {x,steps:4,start:Math.PI/4,faceted:true,caps:true})
    f.obstacle(x,0,2*r,2*r)
  }
  const width=f.w-2*r-.07
  f.part('entrance',{kind:'passage',x:0,y:height/2,width,height})
  if(open)leaves(f,width,height-.15)
}

export function maryYard(){
  const {nw,ne,sw,se,north,south,east}=churchyard
  rail('square-west',nw,north[0])
  rail('square-east',north[1],ne)
  // OS city. The line returns into Congregation House. Its east
  // door, vestry and chancel stand directly on the public walk.
  rail('catte',ne,[628.38,212.06])
  rail('catte-south',[635.32,232.2],se)
  rail('west-wall',[581.08,229.96],nw)
  rail('passage',sw,[585.08,248.12])
  rail('high-west',sw,south[0],true)
  rail('high-centre',south[1],east[0],true)
  rail('high-east',east[1],se,true)
  entry('square-gate',north[1],north[0],2.48,true)
  highGate(...south)
  entry('east-gate',...east,1.93,false)
}
