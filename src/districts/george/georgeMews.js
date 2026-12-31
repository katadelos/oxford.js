import {mitredRange} from '../../architecture/mitredRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {timber} from '../../architecture/craft/timber.js'
import {gardenIron} from '../../architecture/railings.js'
import {gate} from '../../architecture/craft/wrought.js'
import {face,pi,brickHead,gradedSill,sides} from '../../architecture/range.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {frontage,light,gutter,ridge,ledge,fillet,dress,putty,red,buff,grey,old,iron} from '../../union/streetFabric.js'
import {pavedWalk} from '../../survey/pavedApron.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'

const source='Oxford Archaeology OXWOCPBA, fig. 10 (OS revision of 1900), George Street Mews and Bulwarks Alley. Oxford Chronicle, 11 October 1879, playground entrances.'
const inferred='Doors to yards, lofts, heights, materials, exact positions of gates, planting and equipment.'
const rubble=material('rubble','#af9c80'),oak=material('wood','#654433'),blue=material('paint','#465554')
const coping=stockSection('mews-saddle',[[-.5,-.43],[-.46,-.5],[-.411,-.5],[-.395,-.39],
  [-.369,-.39],[-.358,-.5],[.358,-.5],[.369,-.39],[.395,-.39],[.411,-.5],[.46,-.5],
  [.5,-.43],[.5,.087],[.467,.172],[0,.5],[-.467,.172],[-.5,.087]])(old)

// The printed height near the turn is a bench mark, not steps. The
// wide road to the stables gives way to a narrower gravel surface past
// the school gates. Set the worn granite channel clear of the sills.
function channel(s,a,b){
  const p=face(s,...a,Math.atan2(a[1]-b[1],b[0]-a[0]))
  const d=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.round(d/.273)
  const stone=['#9c907d','#9a9284','#857e71','#877e6e'].map(c=>material('weatheredAshlar',c))
  for(const k of sides)for(let j=0;j<n;j++)
    p.box(d*(j+.5)/n,.011,k*.067,d/n-.008,.077,.128,stone[(j*7+Math.floor(j/3)+k+1)%4],0,0,k*.093)
}

function boundary(s,points,h,wall=red){
  let last=h
  for(let i=1;i<points.length;i++){
    const f=frontage(s,points[i-1],points[i]),n=Math.ceil(f.w/3.72)
    for(let j=0;j<n;j++){
      const w=f.w/n,x=(j+.5)*w-f.w/2,y=gradedSill(f,x,w,h,0),count=Math.ceil(w/.746)
      f.box(x,y/2-.6,0,w,y+1.2,.342,wall)
      f.box(x,y-.108,0,w,.095,.388,wall)
      for(let k=0;k<count;k++)
        f.box(x+(k+.5)*w/count-w/2,y+.016,0,w/count-.007,.147,.463,coping)
      if(j||i>1){
        const top=Math.max(last,y)
        f.box(x-w/2,top/2-.43,0,.483,top+1.01,.489,buff)
        f.box(x-w/2,top+.113,0,.553,.128,.577,coping)
      }
      last=y
    }
    f.obstacle(0,0,f.w,.374)
  }
}

export function hoist(f,x,y){
  // Brace into a through-bolt above the hatch. Pulley axle held in
  // a pair of cheeks. One fall returns down inside the upper opening.
  const a=face(f,x,0)
  for(const k of sides){
    const z=k*.065
    timber(a,[z,y,-.19],[z,y,1.544],{width:.084,depth:.203,stop:.077,chamfer:.007})
    a.cyl(z,y,1.311,.047,.047,.116,iron,10,pi/2)
  }
  timber(a,[0,y-.935,.021],[0,y-.087,.891],{width:.091,depth:.134})
  a.cyl(0,y,1.311,.173,.173,.044,iron,20,pi/2)
  const rope=reliefColour('#785b38','wood')
  sweep(a,rope,[[0,y-1.284,.117],[0,y+.181,.117],...samples(16,t=>
    [0,y+.181*Math.cos(t*pi/2),1.311+.181*Math.sin(t*pi/2)]),[0,y-1.87,1.492]],
    samples(8,t=>[.014*Math.cos(t*pi*2),.014*Math.sin(t*pi*2)],true),{closed:true,caps:true,up:[1,0,0]})
  sweep(a,reliefColour(iron,'iron'),[[0,y-1.862,1.492],...samples(19,t=>
    [.071-.071*Math.cos(t*pi*1.37),y-2.005-.071*Math.sin(t*pi*1.37),1.492])],
    [[-.009,-.011],[.009,-.011],[.009,.011],[-.009,.011]],{closed:true,caps:true,up:[0,0,1]})
}

function range(s,id,A,B,d,h,wall,bays,loft=false,party={}){
  const f=frontage(s,B,A),roof={rise:d*(d>7?.211:.281),cover:grey}
  const {front,rear,ends}=mitredRange({id:'george/mews/'+id,source,inferred,period:1907,
    depth:d,eaves:h,wall,roof,frontDepth:.297,rearDepth:.255,...party},f)
  for(const p of [front,rear]){
    const rearFace=p===rear
    gutter(p,h,p.w/2-.159)
    const n=rearFace?Math.max(1,Math.round(p.w/3.36)):bays
    const step=p.w/n
    function window(x,y,w,v,j,upper){
      light(p,(upper?'upper-':'bench-')+j,x,y,w,v,2,upper?'sash':'casement',upper?4:3,upper?putty:blue)
      if(wall!==rubble)brickHead(p,x,y+v/2,w,'#8b4a36')
    }
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-p.w/2,entry=j===(rearFace?0:Math.floor(n/2)),cart=entry&&loft&&!rearFace
      if(entry){
        const w=Math.min(step-.564,cart?2.938:1.39),sill=gradedSill(p,x,w,.085)
        const height=cart?2.71:2.075
        historicDoor(p,{id:'yard',x,sill,width:w,height,kind:'boarded',head:cart?'segmental':'square',
          rise:cart?.235:0,paint:cart?oak:blue,trim:old,paired:cart,boards:cart?8:9,z:-.161})
        p.box(x,sill-.109,0,w+.178,.211,.47,old)
        if(!cart)p.box(x,sill+height+.125,.034,w+.379,.177,.251,oak)
      }else window(x,1.519,Math.min(step*.54,1.472),1.312,j,false)
      if(h>4.63){
        if(cart){
          historicDoor(p,{id:'hay',x,sill:3.067,width:1.468,height:1.712,head:'square',
            paired:true,paint:oak,trim:old,z:-.164})
          ledge(p,x,2.932,1.914,fillet,.064,old,.09)
          hoist(p,x,h-.256)
        }else window(x,h-1.317,Math.min(1.106,step*.497),1.273,j,true)
      }
    }
  }
  if(h>4.9)ridge(front,-f.w*.266,h+roof.rise,-d/2,2)
  for(const k of sides)if(ends[k]&&d>=4.2&&h>3.2){
    const p=ends[k]
    if(id==='stable'||id==='planks'||id==='inn-return'||id==='mount'){
      light(p,'yard-end',0,1.682,1.368,1.27,3,'casement',3)
      if(h>4.83)light(p,'gable',0,h-.69,1.021,1.226,2)
    }else if(d>5){
      const w=Math.min(1.62,d*.247)
      light(p,'vent',0,h+.191,w,.598,3,'fixed',2)
    }
  }
}

// Short individual staves and iron hoops at the two working beerhouses.
function casks(s,x,z,n){
  const p=face(s,x,z,.167)
  for(let j=0;j<n;j++){
    const X=j%3*.825,Z=Math.floor(j/3)*.846
    const g=face(p,X,Z)
    const radius=t=>.313+.067*Math.sin(t*pi)
    for(let k=0;k<16;k++)revolve(g,reliefColour(k%3?oak:'#725139','wood'),
      samples(8,t=>[.016+t*.949,radius(t)]),{start:k*pi/8,angle:pi/8-.009,steps:2})
    g.cyl(0,.485,0,.311,.311,.916,oak,24)
    for(const t of [.042,.213,.771,.936])
      g.cyl(0,.016+t*.949,0,radius(t+.023)+.009,radius(t-.023)+.009,.044,iron,32)
    g.cyl(.121,.948,-.11,.034,.034,.023,'#b1916b',12)
    g.obstacle(0,0,.744,.744)
  }
}

function schoolGate(s){
  const t=frontage(s,[27.45,200.65],[24.02,194.81])
  for(const k of sides){
    const x=k*t.w/2,y=gradedSill(t,x,.735,2.373)
    t.box(x,y/2-.58,0,.722,y+1.16,.722,red)
    t.box(x,.116,0,.828,.461,.828,rubble)
    t.box(x,y-.138,0,.839,.094,.839,dress)
    t.box(x,y+.045,0,.906,.166,.915,coping)
    t.obstacle(x,0,.813,.813)
    t.obstacle(x-k*.433,1.43,.128,2.84)
  }
  gate(t,{width:t.w-.867,height:2.34,open:pi/2})
  pavedWalk(s,[24.74,198.29],[27.49,196.67],5.937,.054)
}

export function georgeMews(s){
  const lot=(...args)=>range(s,...args)
  // Pivot about the mouth rather than laying two rectangular sheds
  // over one another. Keep the edge at the end of the coal-wharf wall.
  const joint=[-58.76,188.42],end=[-49.82,190.04],start=[-62.93,192.08]
  lot('mount',joint,end,5.16,5.68,buff,3,true,{next:start})
  lot('mount-end',start,joint,4.26,4.13,red,2,false,{previous:end})
  lot('mount-east',[18.16,201.37],[14.87,212.11],4.79,5.04,red,4)
  lot('wash',[6.08,209.09],[9.63,210.18],3.21,3.12,buff,2)
  lot('school-yard',[26.47,184.12],[27.94,191.43],3.88,3.57,red,3)
  lot('school-shed',[27.91,189.24],[31.11,188.39],2.92,3.03,buff,1)
  lot('school-store',[39.12,199.37],[43.89,207.34],4.49,4.19,rubble,3)

  // The shop backs overlook genuinely separate courts, with each
  // store entered from both the yard and the dray road.
  lot('stable',[-45.6,182.06],[-57.9,179.96],7.46,5.67,buff,3,true)
  lot('stable-end',[-58.387,172.309],[-59.317,164.507],3.57,5.34,red,3,false,{
    leftBoundary:[-49.217,166.365],rightBoundary:[-56.645,172.606]})
  lot('cellar',[-48.36,166.84],[-48.98,172.09],3.31,3.64,rubble,2)
  lot('planks',[-40.2,180.06],[-44.42,179.33],10.48,4.62,red,2)
  for(const [id,A,B,d,h,c,n,loft] of [
    ['timber',[-33.3,184.39],[-38.89,183.38],12.92,4.42,rubble,2],
    ['agents',[-27.7,185.4],[-32.97,184.45],7.62,5.24,red,2],
    ['co-op',[-12.2,187.62],[-27.45,185.45],9.91,5.86,buff,4,true],
    ['stores',[-3.81,188.77],[-11.96,187.65],11.2,4.62,red,3],
    ['toy-works',[3.48,189.62],[-3.61,188.81],7.73,5.64,rubble,2,true],
    ['yard',[30.72,177.93],[23.67,179.02],5.22,3.55,red,2],
    ['court',[37.28,176.71],[34.6,177.09],6.64,3.13,rubble,1],
    ['coal',[47.27,175.07],[44.19,175.57],5.84,3.41,buff,1],
    ['bench',[53.65,174],[47.76,174.97],5.63,4.39,red,2],
    ['inn-return',[108.91,154.02],[111.24,159.01],7.91,4.16,buff,2],
    ['inn-yard',[111.24,159.01],[118.29,174.09],9.05,6.09,red,5],
    ['inn-shed',[114.75,178.55],[103.25,182.68],2.09,4.14,buff,3]
  ])lot(id,A,B,d,h,c,n,loft)

  // Close against the four yards' rear walls, clear of the service
  // doors. At the eastern end the playground wall turns back onto the
  // corner of the hall before meeting the New Inn Hall Street mews.
  for(const [a,b,h] of [
    [[-33.19,168.443],[-33.921,171.26],1.84],[[-20.85,172.007],[-21.41,176.367],1.53],
    [[-5.474,170.121],[-6.34,177.179],1.85],[[4.76,172.481],[4.258,181.979],1.93],
    [[21.44,180.37],[57.11,174.45],1.93],[[105.67,153.531],[106.418,155.207],2.232]
  ])boundary(s,[a,b],h)
  boundary(s,[[88.29,172.559],[89.461,176.654],[99.69,173.78]],2.12)
  boundary(s,[[21.44,180.37],[21.92,191.49],[24.02,194.81]],2.12)
  boundary(s,[[27.45,200.65],[32.17,208.31],[39.43,221.03]],2.06)
  // St Peter's heritage impact assessment, p.5, 1920 aerial. Keep the
  // low bank and the change of enclosure at the school playground.
  const turn=[[39.43,221.03],[42.79,227.26],[43.59,233.9]]
  boundary(s,turn,.824)
  for(let i=1;i<turn.length;i++){
    const f=frontage(s,turn[i-1],turn[i])
    const division=Math.ceil(f.w/3.72)
    for(let j=0;j<division;j++){
      const w=f.w/division,x=(j+.5)*w-f.w/2,y=gradedSill(f,x,w,.824,0)
      gardenIron(f,{x,bed:y+.049,top:y+1.228,width:w+.148,hand:1})
    }
  }
  schoolGate(s)
  casks(s,-42.63,166.61,3)
  casks(s,-30.63,169.11,4)
  casks(s,26.61,173.27,3)

  // Keep the court open. The pair of trees on the old playground
  // recorded by Oxford History were not planted until 1979.
  parcel([[21.51,180.48],[60.1,173.41],[92,169.16],[113,186.19],[82,201.8],
    [77.14,205.98],[52.13,223.45],[43.59,233.9],[42.79,227.26],[21.92,191.49]],gravel)
  parcel([[-58,164],[11,169],[16.1,194],[-58.1,181.52]],gravel)
  parcel([[19,168],[54,162.08],[54.59,174.87],[21.41,180.57]],gravel)
  parcel([[-20,204.63],[3.06,207.79],[2.07,212.65],[-20,208.89]],lawn)
  parcel([[-60.09,179.36],[-42.31,180.79],[7.04,186.73],[18.57,195.65],[12.96,200.06],[-39.38,192.51],[-60.23,188.97]],gravel)
  path([[19,158.8],[19.36,167.69],[19.72,189.16],[19.98,197.19]],3.823)
  path([[32.12,164],[33.11,172.05],[33.21,177.87]],2.57)
  path([[26.46,197.36],[38.71,191.24],[65.71,187.51],[110.43,185.47],[120.1,181.2]],4.76)
  for(const [a,b] of [
    [[-61.11,181.04],[-40.46,184.86]],[[-39,185.32],[3.44,191.59]],
    [[-39,190.53],[7.07,197.31]],[[21.06,191.75],[21.11,183.05]],
    [[28.54,205.05],[36.79,219.71]]
  ])channel(s,a,b)
  for(const [x,z,h,species] of [
    [-47.57,194.36,8.27,'elm'],[-18.34,206.3,5.79,'orchard'],[1.86,208.95,5.25,'orchard'],
    [32.51,183.75,7.46,'lime'],[50.43,177.39,5.2,'holly'],[96.43,176.58,8.96,'elm']
  ])standard(s,x,z,h,species,{spread:.749})
  for(const [a,b] of [[[29.11,204.39],[39.88,220.63]],[[40.41,221.23],[42.78,225.66]],
    [[31.24,182.29],[49.43,178.61]],[[46.84,228.7],[51.78,222.75]],
    [[-47.61,194.56],[-39.9,195.72]],[[94.35,175.95],[103.21,173.62]]]){
    const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.952)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      if(j%6!==2)shrub(s,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.94+.36*Math.sin(1.83*j)+.17*Math.cos(.713*j))
    }
  }
}
