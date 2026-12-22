import {maryStone as tone} from './maryStone.js'
import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {run,groundLevel,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {course} from '../../architecture/geometry/moulding.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {compoundPier} from '../../architecture/masonry/compoundPier.js'
import {overthrow} from '../../architecture/craft/overthrow.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {gate} from '../../architecture/craft/wrought.js'

const railIron={ornament:iron}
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
  const f=boundary(id,p,q,h+bars,d),n=Math.ceil(f.w/3),w=f.w/n
  if(id==='catte'||id==='passage'||id==='west-wall'){
    const ends=id==='catte'?[-1,1]:id==='passage'?[-1]:[1]
    for(const k of ends){
      const x=k*f.w/2,y=groundLevel(f,x,0),r=.265
      compoundPier(f,{free:true,plan:[[x-r,-r],[x-r,r],[x+r,r],[x+r,-r]],colour:cap,
        stages:[{y:y-.48},{y:y+1.57}],courses:[.19,1.12,1.355].map(h=>({y:y+h,section:coping}))})
      f.obstacle(x,0,2*r,2*r)
    }
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2,y=groundLevel(f,x,0)+h,r=w/2
    f.box(x,y-h/2-.26,0,w,h+.52,d,stone)
    course(f,cap,[[x-r,y-.124,0],[x+r,y-.124,0]],
      [[-d/2-.056,0],[d/2+.056,0],[d/2+.056,.073],[d/2,.14],[0,.191],[-d/2,.14],[-d/2-.056,.073]])
    f.obstacle(x,0,w,d)
    for(const v of [.152,bars-.148])f.box(x,y+v,0,w,.044,.067,railIron)
    const count=Math.round(w/.15)
    for(let j=0;j<count;j++){
      const a=x-r+j*w/count
      f.box(a,y+bars/2,0,j?.024:.048,bars,.032,railIron)
      f.cyl(a,y+bars+.028,0,.003,.041,.121,railIron,4)
    }
  }
}
function highGate(p,q){
  const f=boundary('high-gate',p,q,3.42,.72),post=.32,height=2.58
  const width=f.w-2*(post+.336)
  // Flags span the strip of churchyard between the opened leaves.
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=(i-1.5)*width/4,z=-.24-j*.73
    f.box(x,groundLevel(f,x,z)-.055,z,width/4-.006,.159,.724,'#9e9484')
  }
  for(const k of [-1,1]){
    const x=k*(f.w/2-.03),y=groundLevel(f,x,0),r=.286
    compoundPier(f,{free:true,plan:[[x-r,-r],[x-r,r],[x+r,r],[x+r,-r]],colour:cap,
      stages:[{y:y-.42},{y:y+2.09}],courses:[.13,1.746,1.88].map(h=>({y:y+h,section:coping}))})
    revolve(f,cap,[[0,.192],[.067,.196],[.124,.099],[.214,.076],[.267,.15],
      [.388,.184],[.412,.216],[.459,.213],[.498,.112],[.555,.084],[.63,.106],[.742,.013]]
      .map(([h,r])=>[y+2.09+h,r]),{x,steps:12,faceted:true,caps:true})
    f.obstacle(k*(width/2+.328),0,.656,.604)
    f.obstacle(k*width/2,-width/4,.09,width/2)
  }
  gate(f,{width,height:height-.035,open:-Math.PI/2})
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
  if(open){
    gate(f,{width,height:height-.15,open:-Math.PI/2})
    for(const k of [-1,1])f.obstacle(k*width/2,-width/4,.09,width/2)
  }
}

export function maryYard(){
  const nw=[577.15,208.51],ne=[622.68,200.3],sw=[585.67,252.41],se=[637.99,238.13]
  const north=[[600.87,204.24],[604.8,203.52]],south=[[591.8,250.74],[595.7,249.68]]
  const east=[[611.79,245.31],[614.4,244.6]]
  rail('square-west',nw,north[0])
  rail('square-east',north[1],ne)
  rail('catte',ne,se)
  rail('west-wall',[581.08,229.96],nw)
  rail('passage',sw,[585.08,248.12])
  rail('high-west',sw,south[0],true)
  rail('high-centre',south[1],east[0],true)
  rail('high-east',east[1],se,true)
  entry('square-gate',north[1],north[0],2.48,true)
  highGate(...south)
  entry('east-gate',...east,1.32,false)
}
