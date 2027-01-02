import * as T from 'three'
import {sprays,timber} from './treeGeometry.js'
import {random} from './random.js'
import {hedgeUv} from './hedgeLeaves.js'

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
    const head=Math.max(0,1-Math.abs((i+.5)/count-shoulder)*(variant===1?2.8:4.2))
    const old=!laid&&rand()<.34||variant===1||variant>2&&head>.46
    const failed=variant===2&&(i===gap||i===gap+1)
    const patch=variant===2&&(i===gap-1||i===gap+2)
    const size=(old?.059:.033)+.025*rand()
    const heel=V(x,.021+.077*rand()**2,laid?-.284+.205*rand():.33*(rand()-.5))
    const root=V(x-.053,-.2,heel.z+.031)
    // Stock noses into a run of younger shoots, leaving a high bare
    // underside. Rank thorn beside it can spread down to the bank.
    // These patches and the age of the last cut are inferred.
    const flush=.53*Math.sin(x*1.73+variant*3)+.31*Math.cos(x*3.36-variant)+.33*Math.sin(.82*x+variant)
    const browse=laid?Math.max(0,.32-.7*flush):0
    // On a laid hedge the stakes and the diagonal cut wood stop growing.
    // Successive flushes rise above the binding in groups, with lower
    // bites still showing the rods from the ploughed side.
    const crown=variant===1?.33*head:variant>2?.5*head**2:0
    const regrowth=.18+.15*flush+.56*crown+(old?.13:0)
    const top=(wild?.91+.26*flush+crown:laid?lace+regrowth:.927+.029*flush)*(patch?.56:1)
    const phase=6*rand(),reach=pitch*(k===-4?4:3.39+.7*Math.sin(phase))
    const face=laid?.718+.156*Math.sin(phase*2):top*(.54+.21*rand())
    const a=laid?Math.max(0,(-half-x)/reach):0,b=laid?Math.min(1,(half-x)/reach):1
    if(a>=b)continue
    const n=laid?Math.ceil(7*(b-a)):4,spine=[],radii=[]
    const lean=.31*Math.sin(phase)
    for(let j=0;j<=n;j++){
      const t=a+(b-a)*j/n,hump=Math.sin(t*Math.PI)
      const y=heel.y+t*(face-heel.y)
      // Only laid wood crosses several neighbours. A sheared or
      // neglected stool has a standing stem and a crooked head.
      if(laid)spine.push(V(edge(x+t*reach+.061*hump*Math.sin(9*t+phase)*Math.sin(Math.PI*(j/n))),
        y+hump*(.085*Math.sin(t*7+phase)+.032*Math.cos(11*t)+.068*Math.cos(phase)),
        heel.z+t*(rail-heel.z)+hump*.087*Math.sin(12*t+phase)))
      else spine.push(V(edge(x+t*lean+.096*hump*Math.sin(8*t+phase)),y,heel.z+t*.14*Math.cos(phase)))
      radii.push(((laid?.024+.009*Math.cos(phase):size*.82)*(1-t)+.008*t)*(1+.16*Math.sin(phase+5*t)))
    }
    const leader=V(edge(x+lean),top,.146+.088*Math.cos(phase))
    const peak=top+(wild?.22:laid?.134:.026)*rand()+(laid?.36*crown:0)
    row.push({i,old,failed,patch,top,size,heel,root,spine,radii,phase,leader,peak,browse,crown})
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

// Second-year shoots spread from just below the binding. Keep the
// same tips when the leaves drop and the ribs of the hedge show
// against snow. The extent of this uncut growth is inferred.
function brushTips(leader,peak,phase,edge){
  const tips=[]
  for(let i=0;i<3;i++){
    const angle=phase+i*2.4
    const run=(.32+.19*Math.sin(3*angle))*Math.cos(angle)
    tips.push(V(edge(leader.x+run),peak*(.97-.065*i),.34*Math.sin(angle)))
  }
  return tips
}

function near(row,section,rand,add){
  const {laid,wild,edge,count}=section
  const builder=timber(true),{limb,sweep}=builder
  if(laid)bindings(builder,rand,section)
  for(const {i,old,failed,patch,top,size,heel,root,spine,radii,phase,leader,peak,browse,crown} of row){
    if(!failed)through(sweep,spine,radii,5,section.half)
    if(i<0)continue
    const cut=heel.clone().add(V(-.44*size,.018,.19*size))
    // A sloping cut beside the surviving strip of wood. An old stump
    // can be all that remains in the bottom of a hole.
    sweep([root,V(root.x,.005,root.z),cut],[size*.87,size*1.32,size*.82],6)
    if(failed)continue
    // A ridge of root shows above the soil on one or both sides.
    for(let j=0;j<(old?3:1);j++){
      const a=phase+2.4*j,f=Math.cos(a),g=Math.sin(a),r=.064+size
      const foot=V(edge(heel.x+r*f),.019+.013*g,heel.z+r*g)
      const toe=V(edge(foot.x+.144*f),-.103,foot.z+.14*g)
      sweep([heel,foot,toe],[size*.84,size*.52,.009],4)
    }
    // Suckers follow older heels along the crop edge. They fork close
    // to the ground, at intervals, keeping the clean side of a fresh
    // cut and the mouths of the gates visible through winter.
    if(laid&&!patch&&(old||browse<.35||phase>4.96)){
      const sign=phase<3?-1:1,run=sign*(.25+.34*rand())
      const shoot=V(edge(heel.x+run*.23),heel.y+.052,heel.z-.071)
      const fork=V(edge(heel.x+run*.6),.13+.21*rand(),-.343)
      const tip=V(edge(heel.x+run),fork.y-.094+.29*rand(),-.425)
      sweep([heel,shoot,fork,tip],[.014,.011,.006,.002],3)
      const sprig=V(edge(fork.x-.15*sign),fork.y+.13+.14*rand(),-.39)
      limb(fork,sprig,.004,.001,3)
      add(fork.x,fork.y,fork.z,.224,.151,phase*.23,.37,.94)
      add(sprig.x,sprig.y,sprig.z,.195,.14,-.44,.82,1)
      add(tip.x,tip.y,tip.z,.193,.127,phase-.4,-.74,1.07)
      const side=V(edge(shoot.x-.09*sign),.192,-.313)
      limb(shoot,side,.005,.002,3)
      add(side.x,side.y,side.z,.164,.146,phase,.13,.84)
    }
    // Coppice from the stool runs against the lay. Keep some of the
    // winter holes at knee height, others close up with forked wood.
    if(!patch&&(old&&phase<4.5||phase>3.74)){
      const h=(.54+.22*Math.cos(phase*3))*top
      const node=laid&&phase>2?spine[1]:heel
      const bend=V(edge(node.x-.09*rand()),node.y+.084,heel.z+.13)
      const fork=V(edge(bend.x-.28+.19*Math.cos(phase)),.7*h,.19)
      const tip=V(edge(fork.x-.21),h,.31)
      sweep([node,bend,fork,tip],[old?.021:.016,.014,.009,.003],4)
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
    // A lateral whip grows from an elbow near the bound top. Its own
    // short spurs sweep across neighbouring uprights before dipping
    // over the field face. Where stock have reached up, leave a thin
    // tip on the wood, not another leafy column above every heel.
    if((laid||wild)&&!patch&&(old||browse<.32)){
      const elbow=spine[Math.floor((spine.length-1)*.7)]
      const sign=phase<3?-1:1
      const run=.39+.3*rand()+.18*crown
      const height=top*(.84+.14*rand())
      const fork=V(edge(elbow.x+sign*.26*run),height-.16,.22)
      const arch=V(edge(elbow.x+sign*.67*run),height,.32+.093*rand())
      const last=V(edge(elbow.x+sign*run),height-.12-.18*rand(),.427)
      sweep([elbow,fork,arch,last],[.016,.012,.007,.002],3)
      const angle=.58*(rand()-.5)
      add(fork.x,fork.y,fork.z,.27,.22,angle,.51,.86)
      add(arch.x,arch.y,arch.z,.276,.24,angle-.4,-.16,1)
      if(browse<.52)add(last.x,last.y,last.z,.21,.16,angle+.55,.34,1.13)
      const twig=V(edge(arch.x+.196*sign),arch.y+.08+.26*crown,.18)
      limb(arch,twig,.007,.001,3)
      add(twig.x,twig.y,twig.z,.23,.155,angle,1.08,1.07)
    }
    // The upper fork turns back across the stock face. Looking along
    // the lane, its short lateral fills the space between the whip and
    // the binding without closing the gaps down at the heels.
    if((laid||wild)&&!patch&&top>1.04){
      const side=Math.sin(phase),x=leader.x
      const fork=V(edge(x+.17*side),top-.16,-.073)
      const tip=V(edge(x+.34*side),top-.09+.08*Math.cos(phase),-.29)
      sweep([leader,fork,tip],[.009,.006,.002],3)
      add(fork.x,fork.y,fork.z,.22,.17,1.32+.34*side,.26,.88)
      add(tip.x,tip.y,tip.z,.19,.146,side,-.43,1.03)
    }
    const shoots=patch?2:laid?4:5
    for(let j=0;j<shoots;j++){
      const flying=laid&&j===3&&(old||phase<2.13)
      const rear=flying||j===0||j===2||j===4
      const low=j===2||j===3&&(laid?!flying:phase>.85)
      const thickness=j===0&&old?.024:laid?.014:.022
      // The long sweep already carries the weight. Uprights spring
      // from uncut side wood along it. Few start at the heel itself.
      const node=j===0?.21+.37*rand():j===3?.19*rand():.19+.47*rand()
      const foot=!laid&&j===0?spine.at(-1):spine[Math.round((spine.length-1)*node)]
      const z=rear?.24+.18*rand()-.131*browse:laid?-.22-.057*rand():-.27-.106*rand()
      const y=low?.153+.135*rand()+(rear?.244*browse:0):top*(laid&&!rear?(old?.86:.59):.68+.26*rand())
      const tip=j===0?leader:V(edge(foot.x+.42*rand()-.18),y,z*(low?1:.73))
      const bend=foot.clone().lerp(tip,.48)
      bend.x=edge(bend.x+.21*rand()-.078)
      bend.z+=rear?.081:-.046
      const elbow=bend.clone().lerp(tip,.46)
      elbow.x=edge(elbow.x+.097*rand()-.055)
      elbow.z+=.067*rand()-.026
      sweep([foot,bend,elbow,tip],[thickness,thickness*.76,.006,.0028],3)
      if(j===0&&!patch){
        // Spring alternate forks from the actual bends, carrying short
        // spurs back into the neighbouring stool. Leave the heels open.
        for(const [k,end] of brushTips(leader,peak,phase,edge).entries()){
          const base=k===1?elbow:bend
          const joint=base.clone().lerp(end,.54)
          joint.x=edge(joint.x+.083*Math.sin(phase+2*k))
          joint.z+=.063*Math.cos(phase-k)
          sweep([base,joint,end],[.012,.008,.002],3)
          for(let m=0;m<4;m++){
            const a=phase+2.4*m+k
            const bud=m<2?base.clone().lerp(joint,.46+.34*m):joint.clone().lerp(end,.22+.37*(m-2))
            const spur=V(edge(bud.x+.22*Math.cos(a)),Math.min(peak,bud.y+.14+.09*Math.sin(2*a)),
              bud.z+.15*Math.sin(a))
            limb(bud,spur,.005,.0014,3)
          }
          add(end.x,end.y,end.z,.16,.129,phase+k,.46,1.03)
        }
      }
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
        const tilt=.46+.9*rand()
        add(p.x,p.y,p.z,.149,.132,phase,tilt,1.09)
        // A high whip shows both faces against the sky. The younger
        // spur turns out of its parent's plane, starting one node
        // below it, with its own petioles carried back over the wood.
        if(laid&&peak>lace+.046){
          const neck=tip.clone().lerp(p,.71)
          const side=phase<3?1:-1
          const spur=V(edge(neck.x+.067*side),neck.y+.018,neck.z-.069)
          limb(neck,spur,.0032,.0012,3)
          add(spur.x,spur.y,spur.z,.093,.081,phase+1.25*side,tilt-1.03,1.03)
        }
        if(j===0&&peak-top>.145){
          const joint=tip.clone().lerp(p,.46)
          for(const side of [-1,1]){
            const spur=V(edge(joint.x+side*.154),joint.y+.065,joint.z-.122)
            limb(joint,spur,.004,.001,3)
            add(spur.x,spur.y,spur.z,.128,.095,phase+side,.53,1.06)
            if(laid){
              const node=joint.clone().lerp(spur,.72)
              const bud=V(edge(node.x-.028*side),node.y+.046,node.z-.059)
              limb(node,bud,.003,.001,3)
              add(bud.x,bud.y,bud.z,.098,.069,phase-.38*side,-.46,1.09)
            }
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
    const grain=.89+.135*Math.sin(3.61*x+7*z)+.091*Math.cos(13.3*x-y)
    const rod=hazel?1.48+.12*Math.sin(26*x+88*z):1
    const tone=(cut?1.57:hazel?rod:y<.18?.66:1)*grain
    tint.push(tone*(hazel?1.18:1),tone*(hazel||cut?1.12:1),tone*(cut?1.09:1))
  }
  wood.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  return wood
}

// At the horizon one fan covers up to three stools. Keep the tallest
// actual leader and limit the spread to the surviving part of the group.
// The incoming pleacher at the splice has no leaves in this section.
function skyline(row){
  const heads=[]
  for(let j=0;j<row.length;){
    if(row[j].i<0){
      if(row[j].i===-3)heads.push(row[j])
      j++
      continue
    }
    const group=row.slice(j,j+3).filter(stool=>!stool.failed)
    j+=3
    if(!group.length)continue
    const high=group.reduce((a,b)=>a.peak>b.peak?a:b)
    heads.push({...high,centre:(group[0].i+group.at(-1).i)*.5,spread:.333*group.length})
  }
  return heads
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
  for(const {i,failed,root,spine,leader,peak,browse,phase,patch,centre=i,spread=.442} of horizon?skyline(row):row){
    if(failed)continue
    const first=spine[0],last=spine.at(-1)
    if(horizon){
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
    if(!patch){
      const tips=brushTips(leader,peak,phase,edge)
      const joint=root.clone().lerp(leader,.61)
      if(horizon)taper(joint,tips[0],.115,.41)
      else for(const tip of tips)taper(joint,tip,.041,tip.z)
    }
    if(peak-leader.y>.13)taper(leader,V(leader.x,peak,leader.z+.045),.023,.4)
    const x=stake(centre),foot=.023+.19*browse
    const r=spread*(patch?.74:1),tilt=.27*Math.sin(phase)
    // The close tips carry a short spray beyond the growing point.
    // Keep that reach independent of stem height on the taller whips.
    const tip=.12
    add(x,(peak+foot)*.5,.142,r,(peak-foot)*.5+tip,tilt,.17,.97)
    add(horizon?x:leader.x,peak-.012,.036,r,.39,-tilt*.53,1.32+tilt*.67,1.08)
    if(!horizon){
      add(x+.059,(laid?.36:.51)*peak,-.17,r,peak*(laid?.36:.48),-tilt,-.31,.92)
      if(!patch)add(leader.x,.61*peak,.036,.436,.39*peak+tip,1.47+tilt,.11,.91)
      if(laid&&!patch&&browse<.5)
        add(leader.x+.15,peak*.65,.325,r*.9,peak*.32,.42+tilt,-.23,.94)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(points.length).fill(1),3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Ivy climbs in patches on the old wood. Its reach is inferred. Keep
// the low skirts and occasional high column in leaf through winter,
// leaving the gaps at failed stools and the thorn tips above them.
function ivyCover(row,{stake,variant,laid,wild},detail){
  const close=detail==='near',far=detail==='horizon'
  return sprays(.4,.5,add=>{
    for(const {i,failed,patch,heel,leader,phase,centre=i,spread=.4} of far?skyline(row):row){
      if(i<0||failed||patch)continue
      const x=stake(centre),wave=1.37*x+2.4*variant
      const cover=.52+.35*Math.sin(wave)+.19*Math.cos(2.7*x-variant)+.12*Math.cos(phase)
      if(cover<.19)continue
      const top=leader.y*Math.min(.96,(wild?.5:laid?.36:.28)+.62*cover)
      const lean=.29*Math.cos(phase)
      if(!close){
        add(x,top*.53,.029,spread,top*.57,lean,.15,.94)
        if(!far)add(leader.x,top*.55,.034,.39,top*.52,1.48+lean,-.22,.87)
        continue
      }
      // Follow each stem up from its heel. Pairs of short lateral fans
      // turn round it, then lean out across the two faces of the hedge.
      const n=Math.ceil(7*top)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,a=phase+j*2.4
        const u=heel.x+(leader.x-heel.x)*t+.11*Math.cos(a)
        const z=heel.z+(leader.z-heel.z)*t
        for(const side of [-1,1]){
          const turn=a+.81*side
          add(u+.09*side,t*top,z+.19*side,.237,.165,turn,.57*Math.sin(turn),.83+.19*t)
        }
      }
    }
  },close)
}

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
  const ivy=ivyCover(row,section,detail)
  dress(leaves,section,close)
  dress(ivy,section,close)
  const parts={wood,leaves,ivy}
  if(import.meta.worldCompiler&&close){
    for(const [part,g] of Object.entries(parts))g.userData.thorn={management,variant,repeats,part}
  }
  return parts
}

// The survey stretches the whole section in one frame. Never let a spray
// cross an open gate. Retain the original attachment for wind motion.
function dress(leaves,{edge,half,laid,wild},close){
  const {position:p,normal:n,twigOffset:d,uv,color}=leaves.attributes
  for(let i=0;i<p.count;i++){
    const dx=d.getX(i),dy=d.getY(i)
    let dz=d.getZ(i)
    const x=edge(p.getX(i)-dx),y=p.getY(i)-dy,z=Math.max(-.528,Math.min(.554,p.getZ(i)-dz))
    const roll=Math.sin(x*7+z*13-y*5)
    if(close){
      // Independent tips peel away from a common shoot. Keep the
      // heel of each spray fixed and turn the outside edge to light.
      const curl=roll*(.24*dx+.15*dy+2.1*dx*dy)
      dz+=curl
      color.setX(i,color.getX(i)*(1+.126*roll))
      color.setZ(i,color.getZ(i)*(1-.17*roll))
    }
    // Clip each blade back towards its twig. Flattening the tips on a
    // common plane used to turn a cut hedge into an opaque slab at a gate.
    let t=1
    if(dx)t=Math.min(t,((dx>0?half:-half)-x)/dx)
    if(dz)t=Math.min(t,((dz>0?.554:-.528)-z)/dz)
    const top=laid||wild?Infinity:1+.018*Math.sin(3.4*x)
    if(dy>0)t=Math.min(t,Math.max(0,top-y)/dy)
    if(t<1)uv.setXY(i,.5+(uv.getX(i)-.5)*t,.5+(uv.getY(i)-.5)*t)
    hedgeUv(uv,i,x,y,z)
    const u=x+t*dx,v=Math.min(y,top)+t*dy,w=z+t*dz
    if(laid&&v>.75){
      // Keep the raised, sunward whips below the yellow of a cereal
      // ear. Apply the same roll-off to each scale of the section.
      const k=1-.13*T.MathUtils.smoothstep(v,.75,1.2)
      color.setXYZ(i,k*color.getX(i),k*color.getY(i),k*color.getZ(i))
    }
    p.setXYZ(i,u,v,w)
    d.setXYZ(i,t*dx,t*dy,t*dz)
    const a=.21*Math.sin(u*8+w*7+v*4)
    const normal=V(a+.154*roll+dx*1.19,.19+Math.max(0,v-.51)*2.2+dy*.89,w*2.35+dz*.71).normalize()
    n.setXYZ(i,normal.x,normal.y,normal.z)
  }
}
