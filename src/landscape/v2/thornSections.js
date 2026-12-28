import * as T from 'three'
import {sprays,timber} from './treeGeometry.js'
import {random} from './wood.js'

// Midland practice, NHLS AS2 §§2.2.1–4 and Wychwood Forest Trust,
// Foxburrow Wood. These guide the construction, not the date of any cut
// on the 1904 Crawley plan. The crop side shows the heels. The stakes sit
// about a handspan behind them and the thorny brush falls towards stock.
const pitch=.45,lace=.865,rail=.024
const V=(x,y,z)=>new T.Vector3(x,y,z)

// Each pleacher reaches three or four stake spaces. Keep the four which cross
// the splice identical at both ends, even where the next length has
// been patched or grown old. A taller tuft belongs to a whole stool.
function stools({laid,wild,variant,count,edge,stake,half}){
  const row=[],gap=Math.floor(count/2)-3
  for(let i=laid?-4:0;i<count;i++){
    const k=i<0?i:i-count
    const rand=random(65981+Math.imul(k,0x9e3779b9)+(k<-4?variant*17453:0))
    const x=stake(i)+.32*(rand()-.5)
    const shoulder=variant===3?.32:variant===4?.68:.5
    const head=Math.max(0,1-Math.abs((i+.5)/count-shoulder)*5)
    const old=!laid&&rand()<.34||variant===1||variant>2&&head>.46
    const failed=variant===2&&(i===gap||i===gap+1)
    const patch=variant===2&&(i===gap-1||i===gap+2)
    const size=(old?.077:.046)+.018*rand()
    const heel=V(x,.041+.031*rand(),laid?-.235+.063*rand():.33*(rand()-.5))
    const root=V(x-.043,-.2,heel.z+.031)
    // Stock noses into a run of younger shoots, leaving a high bare
    // underside. Rank thorn beside it can spread down to the bank.
    // These patches and the age of the last cut are inferred.
    const flush=.53*Math.sin(x*1.73+variant*3)+.31*Math.cos(x*3.36-variant)+.33*Math.sin(.82*x+variant)
    const browse=laid?Math.max(0,.32-.7*flush):0
    const top=(wild?.91+.26*flush:laid?.86+.138*flush+(old?.065:0):.927+.029*flush)*(patch?.56:1)
    const phase=6*rand(),reach=pitch*(k===-4?4:3.45+.62*Math.sin(phase))
    const face=laid?.78+.117*Math.sin(phase*2):top*(.54+.21*rand())
    const a=laid?Math.max(0,(-half-x)/reach):0,b=laid?Math.min(1,(half-x)/reach):1
    const n=laid?Math.ceil(7*(b-a)):4,spine=[],radii=[]
    const lean=.31*Math.sin(phase)
    for(let j=0;j<=n;j++){
      const t=a+(b-a)*j/n,hump=Math.sin(t*Math.PI)
      const y=heel.y+t*(face-heel.y)
      // Only laid wood crosses several neighbours. A sheared or
      // neglected stool has a standing stem and a crooked head.
      if(laid)spine.push(V(edge(x+t*reach),y+hump*(.064*Math.sin(t*8+phase)+.034*Math.cos(14*t)),
        heel.z+t*(rail-heel.z)+hump*.064*Math.sin(12*t+phase)))
      else spine.push(V(edge(x+t*lean+.096*hump*Math.sin(8*t+phase)),y,heel.z+t*.14*Math.cos(phase)))
      radii.push(((laid?.035:size*.82)*(1-t)+.01*t)*(1+.16*Math.sin(phase+5*t)))
    }
    const leader=V(edge(x+lean),top,.146+.088*Math.cos(phase))
    const crown=variant>2?head**2*(wild?.46:laid?.29:0):0
    const peak=top+(wild?.22:laid?.134:.026)*rand()+crown
    row.push({i,old,failed,patch,top,size,heel,root,spine,radii,phase,leader,peak,browse})
  }
  return row
}

// Turn just the last ring into the splice plane. Clamping a tilted ring
// alone leaves a crescent of daylight where two pleachers meet.
function through(sweep,path,radii,sides,half){
  const a=path[0],b=path.at(-1)
  if(a.x<=-half+.0001){
    path=[a,V(a.x+.007,a.y,a.z),...path.slice(1)]
    radii=[radii[0],...radii]
  }
  if(b.x>=half-.0001){
    path=[...path.slice(0,-1),V(b.x-.007,b.y,b.z),b]
    radii=[...radii,radii.at(-1)]
  }
  sweep(path,radii,sides)
}

function bindings({sweep},rand,{count,half,stake}){
  for(let i=0;i<count;i++){
    const x=stake(i)
    sweep([V(x+.06*rand()-.03,-.15,rail),V(x,lace+.045,rail),
      V(x-.006,lace+.059+.041*rand(),rail-.008)],[.026,.021,.02],5)
  }
  // Paired hazel rods roll over one another between the stakes.
  for(const sign of [-1,1]){
    const rod=[]
    for(let j=0;j<=6*count;j++){
      const a=j*Math.PI/6
      rod.push(V(-half+j*pitch/6,lace+sign*.014*Math.cos(a),rail+sign*.034*Math.sin(a)))
    }
    through(sweep,rod,rod.map(()=>.0125),4,half)
  }
}

function near(row,section,rand,add){
  const {laid,wild,edge,count}=section
  const builder=timber(),{limb,sweep}=builder
  if(laid)bindings(builder,rand,section)
  for(const {i,old,failed,patch,top,size,heel,root,spine,radii,phase,leader,peak,browse} of row){
    if(!failed)through(sweep,spine,radii,5,section.half)
    if(i<0)continue
    const cut=heel.clone().add(V(-.037,.019,.016))
    // A sloping cut beside the surviving strip of wood. An old stump
    // can be all that remains in the bottom of a hole.
    sweep([root,V(root.x,.008,root.z),cut],[size*.87,size*1.16,size*.71],6)
    if(failed)continue
    if(old||phase<2){
      // Swollen root flares break ground briefly beside the stool.
      const foot=V(edge(heel.x+.13*Math.sin(phase)),.023,heel.z+.096)
      sweep([heel,foot,V(edge(foot.x+.14),-.124,foot.z+.137)],[.054,.038,.014],4)
    }
    // Coppice from the stool runs against the lay. Keep some of the
    // winter holes at knee height, others close up with forked wood.
    if(!patch&&(old||phase>1.25)){
      const h=(.51+.29*Math.cos(phase*3))*top
      const bend=V(edge(heel.x-.12),.16,heel.z+.15*Math.sin(phase))
      const fork=V(edge(heel.x-.32+.14*Math.cos(phase)),.7*h,.19)
      const tip=V(edge(fork.x-.17),h,.31)
      sweep([heel,bend,fork,tip],[old?.034:.024,.019,.012,.004],4)
      const spur=V(edge(fork.x+.24),h+.11,.18+.15*Math.sin(phase))
      limb(fork,spur,.013,.003,3)
      limb(bend,V(edge(bend.x-.26),.31,heel.z-.051),.011,.002,3)
      add(tip.x,tip.y,tip.z,.22,.18,phase,.57,.84)
      add(spur.x,spur.y,spur.z,.25,.19,phase+.52,-.21,.96)
    }
    // Fresh pleachers carry most of the brush behind the stakes. Older
    // cuts put up stronger upright forks, including on the clean face.
    // The tip, side shoots and leaf clusters all share the same joints.
    // Leave a long, low side branch running back across the next heel.
    // On the slope at Crawley 88 this makes a continuous stock face,
    // while the woven rods are still clear from the arable side.
    if(laid&&!patch&&browse<.85){
      const p=spine[Math.floor(spine.length*.5)]
      const height=top*(.47+.185*Math.sin(phase))+.16*browse
      const q=V(edge(heel.x+.171),height,.236)
      const r=V(edge(heel.x-.168),height+.114,.394-.117*browse)
      const tip=V(edge(r.x-.13-.19*rand()),r.y+.22*rand(),r.z-.069)
      sweep([p,q,r,tip],[.019,.014,.009,.003],3)
      add(q.x,q.y,q.z,.284,.216,phase,.23,.94)
      add(r.x,r.y,r.z,.248,.199,phase+.91,-.27,1)
      add(tip.x,tip.y,tip.z,.224,.157,phase-.47,.51,1.07)
    }
    const shoots=patch?2:laid?4:5
    for(let j=0;j<shoots;j++){
      const flying=laid&&j===3&&phase<2.13
      const rear=flying||j===0||j===2||j===4
      const low=j===2||j===3&&(laid?!flying:phase>.85)
      const thickness=j===0&&old?.037:laid?.019:.022
      const foot=j===0?(laid?heel:spine.at(-1)):j===3?heel:spine[Math.floor((spine.length-1)*(.18+.42*rand()))]
      const z=rear?.24+.18*rand()-.131*browse:laid?-.22-.057*rand():-.27-.106*rand()
      const y=low?.153+.135*rand()+(rear?.244*browse:0):top*(laid&&!rear?.53:.68+.26*rand())
      const tip=j===0?leader:V(edge(foot.x+.42*rand()-.18),y,z*(low?1:.73))
      const bend=foot.clone().lerp(tip,.48)
      bend.x=edge(bend.x+.21*rand()-.078)
      bend.z+=rear?.081:-.046
      const elbow=bend.clone().lerp(tip,.46)
      elbow.x=edge(elbow.x+.097*rand()-.055)
      elbow.z+=.067*rand()-.026
      sweep([foot,bend,elbow,tip],[thickness,thickness*.76,.009,.0034],3)
      const light=rear?1.01:.93
      add(tip.x,tip.y,tip.z,rear?.216:.173,.156,rand()*1.7-.85,rand()-.46,light)
      add(elbow.x,elbow.y,elbow.z,rear?.228:.19,.172,rand()-.5,rand()-.42,.91*light)
      add(bend.x,bend.y,bend.z,.224,.174,1.04+rand(),rand()-.5,.83*light)
      for(let k=0;k<3;k++){
        const p=k===0?bend:k===1?elbow:elbow.clone().lerp(tip,.46)
        const q=V(edge(p.x+(k===0?-.23:.23)*(.32+.68*rand())),
          p.y+(low?.13:.18)*rand(),p.z+(rear?1:-1)*.116*rand())
        if(!laid&&!wild)q.y=Math.min(q.y,top)
        limb(p,q,.007,.0025,3)
        const spur=p.clone().lerp(q,.38)
        const fork=V(edge(q.x+.16*rand()-.094),q.y+.083*rand(),q.z+.072*rand()-.036)
        limb(spur,fork,.0038,.001,3)
        const r=.148+.057*rand(),angle=rand()*2.6,lean=rand()-.52,tone=light*(.89+.31*rand())
        add(q.x,q.y,q.z,r,.14,angle,lean,tone)
        if(k===2)add(fork.x,fork.y,fork.z,r*.72,.125,angle+1.27,lean+.82,1.06*tone)
      }
      // Flying brush above the heathering. On a trimmed line it is
      // the cut ends which catch the light.
      if(j===0||j===4){
        const p=V(edge(tip.x+.27*rand()-.12),j===0?peak:tip.y+(wild?.15:.022)*rand(),tip.z+.045)
        limb(tip,p,.006,.002,3)
        add(p.x,p.y,p.z,.149,.132,phase,.46+.9*rand(),1.09)
        if(j===0&&peak-top>.145){
          const joint=tip.clone().lerp(p,.46)
          for(const side of [-1,1]){
            const spur=V(edge(joint.x+side*.154),joint.y+.065,joint.z-.122)
            limb(joint,spur,.004,.001,3)
            add(spur.x,spur.y,spur.z,.128,.095,phase+side,.53,1.06)
          }
        }
      }
    }
    // Shadowed dead thorn and a trailing cane rooted on the stock side.
    if((wild||old||laid)&&browse<.36&&i<count-2&&!patch&&rand()<.68){
      const p=V(heel.x-.03,-.15,.19),q=V(heel.x+.18,.23+.23*rand(),.36)
      const r=V(heel.x+.49,.16,.438),tip=V(heel.x+.69,.046,.429)
      sweep([p,q,r,tip],[.012,.008,.006,.003],3)
      for(const point of [q,r,tip]){
        const shoot=V(point.x+.127,point.y+.113,.492)
        limb(point,shoot,.006,.0015,3)
        add(shoot.x,shoot.y,shoot.z,.161,.132,.24,.45,.86)
        add(point.x,point.y,point.z,.17,.13,phase,.76,.74)
      }
    }
  }
  const wood=builder.finish(),{position:p,normal:n}=wood.attributes
  const tint=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    p.setX(i,edge(x))
    const hazel=laid&&Math.abs(z-rail)<.055&&y>lace-.032
    const cut=n.getY(i)>.78&&(y<.14||hazel)
    const tone=cut?2.23:hazel?1.55:y<.18?.79:1
    tint.push(tone,tone*(hazel||cut?1.14:1),tone*(cut?1.1:1))
  }
  wood.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  return wood
}

// Carry the source diagonals and the upper and lower forks to the next
// scales. The bark narrows towards the tip, retaining windows in February.
// Alternate the rake of the cuts so an eye above the line sees wood too.
function distant(row,{edge,half,laid,stake},horizon,add){
  const points=[],uv=[],index=[]
  function taper(a,b,w,skew){
    const k=points.length/3
    const d=V(b.y-a.y,a.x-b.x,skew).normalize().multiplyScalar(w)
    for(const s of [-1,1])points.push(edge(a.x+s*d.x),a.y+s*d.y,a.z+s*d.z)
    points.push(b.x,b.y,b.z)
    uv.push(0,0,1,0,.5,3)
    index.push(k,k+1,k+2)
  }
  if(laid){
    for(const sign of [-1,1])for(const x of [-half,half]){
      points.push(x,lace+sign*.023,rail+sign*.017)
      uv.push(x,sign)
    }
    index.push(0,1,2,2,1,3)
  }
  for(const {i,failed,root,spine,leader,peak,browse,phase,patch} of row){
    if(failed)continue
    const first=spine[0],last=spine.at(-1)
    if(horizon){
      if(i%3&&peak-leader.y<.24)continue
      taper(first,last,.131,.8)
      if(i<0)continue
      taper(root,leader,.147,-.65)
    }else{
      taper(first,last,.061,i%2?.32:-.64)
      if(i<0)continue
      taper(root,leader,.053,-.45)
      if(laid){
        const x=stake(i)
        taper(V(x,-.14,rail),V(x,lace+.074,rail),.051,.14)
      }else taper(spine[1],V(edge(root.x+.39),.86*peak,-.28),.046,.65)
    }
    // Keep the same bite out of the stock face and the same high
    // shoot as the close section when the near stream gives way.
    if(peak-leader.y>.13)taper(leader,V(leader.x,peak,leader.z+.045),.023,.4)
    const x=stake(i)+(horizon?.45:0),foot=.023+.19*browse
    const r=(horizon?.998:.442)*(patch?.74:1),tilt=.27*Math.sin(phase)
    add(x,(peak+foot)*.5,.142,r,(peak-foot)*.54,tilt,.31,.98)
    if(!horizon)add(x+.059,(laid?.34:.51)*peak,-.17,r,peak*(laid?.34:.48),-tilt,-.31,.98)
    add(horizon?x:leader.x,peak*.937,.036,r,.39,-tilt*.53,1.34+tilt,1.1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(points.length).fill(1),3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// The survey stretches the whole section in one frame. Never let a spray
// cross an open gate. Retain the original attachment for wind motion.
export function thornSection(management,variant,detail,repeats=6){
  const laid=management==='laid',wild=management==='overgrown',close=detail==='near'
  const count=repeats*4,half=count*pitch/2
  const edge=x=>Math.max(-half,Math.min(half,x))
  const stake=i=>(i+.5)*pitch-half
  const section={laid,wild,variant,count,edge,stake,half}
  const row=stools(section)
  let wood
  const leaves=sprays(.4,.5,add=>{
    wood=close?near(row,section,random(8912+variant*7369),add)
      :distant(row,section,detail==='horizon',add)
  },close)
  const {position:p,normal:n,twigOffset:d,uv}=leaves.attributes
  for(let i=0;i<p.count;i++){
    const dx=d.getX(i),dy=d.getY(i),dz=d.getZ(i)
    const x=edge(p.getX(i)-dx),y=p.getY(i)-dy,z=Math.max(-.528,Math.min(.554,p.getZ(i)-dz))
    // Clip each blade back towards its twig. Flattening the tips on a
    // common plane used to turn a cut hedge into an opaque slab at a gate.
    let t=1
    if(dx)t=Math.min(t,((dx>0?half:-half)-x)/dx)
    if(dz)t=Math.min(t,((dz>0?.554:-.528)-z)/dz)
    const top=laid||wild?Infinity:1+.018*Math.sin(3.4*x)
    if(dy>0)t=Math.min(t,Math.max(0,top-y)/dy)
    if(t<1)uv.setXY(i,.5+(uv.getX(i)-.5)*t,.5+(uv.getY(i)-.5)*t)
    const u=x+t*dx,v=Math.min(y,top)+t*dy,w=z+t*dz
    p.setXYZ(i,u,v,w)
    d.setXYZ(i,t*dx,t*dy,t*dz)
    const a=.21*Math.sin(u*8+w*7+v*4)
    const normal=V(a+dx*.8,.14+Math.max(0,v-.51)*2.2+dy*.43,w*2.35+dz*.48).normalize()
    n.setXYZ(i,normal.x,normal.y,normal.z)
  }
  return {wood,leaves}
}
