import * as T from 'three'
import {portraitBust} from '../../architecture/ornament/figureRelief.js'
import {mobile} from '../../core/device.js'
import {lazyTexture} from '../../core/lazyTextures.js'
import {sweep,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {stairs,spiral,oval,winding,gallery,reading,aisle,well,south,cut,entrance,store,storeSill,stepRadius,rx,rz,consoleShelf} from './cameraFloor.js'
import {doorPlane} from './cameraExteriorStair.js'

const pi=Math.PI,stone='#d8c6a9',lime='#ecddc3',soffit='#b59f82',joint='#8e7c65'
const iron='#211d1b',copper='#ac7844',oak='#58331e',rail='#723820'
const tint=new T.Color(rail)

// Gibbs XV. The upright stands on a little copper foot behind the nose,
// while the lower band, the scrolls and the polished cap follow the pitch.
function handrail(f){
  const path=[]
  for(const {a,b,y,rise} of stairs){
    const n=rise?1:4
    const point=(u,v,d=0)=>{
      const t=a+(b-a)*u
      return [-(rx*.535+.045+d)*Math.sin(t),y-rise*(1-u)+v,well-(rz*.535+.045+d)*Math.cos(t)]
    }
    if(!path.length)path.push(point(0,.94))
    for(let i=0;i<n;i++){
      const l=i/n,r=(i+1)/n
      path.push(point(r,.94))
      const [x,h,z]=point(l,0)
      f.box(x,(y+h+.915)/2,z,.026,h+.915-y,.026,iron,-a)
      f.cyl(x,y+.036,z,.031,.055,.072,copper,7)
      for(const v of [.18,.855])f.beam(...point(l,v),...point(r,v),.022,iron)
      // Pierced S-scrolls flanking a hammered rosette. Each flat is cut in
      // its own inclined plane, taking up the unequal panel widths on the oval.
      const at=(u,v,d)=>point(l+(.5+u)/n,.516+v,d)
      const cx=(l+r)/2
      f.beam(...point(cx,.18),...point(cx,.855),.014,iron)
      for(const k of [-1,1]){
        const count=mobile?6:10
        const curl=(i,w)=>{
          const t=i/count,angle=t*1.72*pi,r=.29*(1-t*.79)+w
          return at(r*Math.cos(angle),k*(.224+.34*r*Math.sin(angle)),.005)
        }
        for(let j=0;j<count;j++)f.quad(iron,curl(j,-.028),curl(j,.028),curl(j+1,.028),curl(j+1,-.028))
        for(const sign of [-1,1]){
          f.quad(copper,at(0,k*.025,.009),at(sign*.152,k*.073,.022),at(sign*.21,k*.137,.009),at(sign*.05,k*.094,.008))
        }
      }
      for(let j=0;j<10;j++){
        const petal=k=>at((k%2?.12:.212)*Math.cos(k*pi/5),(k%2?.039:.076)*Math.sin(k*pi/5),.011)
        f.tri(copper,petal(j),petal(j+1),at(0,0,.042))
      }
    }
  }
  sweep(f,tint,path,[[-.047,-.04],[-.062,-.014],[-.05,.022],[0,.036],[.05,.022],[.062,-.014],[.047,-.04]],{closed:true,caps:true,range:48})
  for(const p of [path[0],path.at(-1)]){
    const [x,y,z]=p
    revolve(f,new T.Color(iron),[[y-.95,.062],[y-.81,.045],[y-.74,.062],[y-.71,.035],[y-.15,.033],[y-.1,.059],[y,.055]],
      {x,z,steps:10,range:48})
    f.ball(x,y+.037,z,.074,.065,.074,rail)
  }
}
function galleryRail(f,{railRadius}){
  // The rising rail stands on the stone treads. The level guard stands
  // on the timber lip. The newels receive both rails in their cheeks.
  const lower=cut-.065,post=(lower+railRadius)/2
  const at=(t,y,r)=>[r*Math.cos(t),y,south+r*Math.sin(t)]
  f.cyl(0,(aisle+gallery+.98)/2,south,.145,.145,gallery+.98-aisle,oak,14)
  for(const y of [aisle+.12,gallery+.9])f.cyl(0,y,south,.18,.18,.14,rail,14)
  f.ball(0,gallery+1.03,south,.13,.13,.13,rail)
  for(const {a,b,y,rise} of spiral){
    if(!rise){
      for(let j=0;j<5;j++){
        const r=.145+j*(post-.145)/4
        const [x,h,z]=at(b,y,r)
        f.box(x,h+.46,z,.039,.92,.039,iron)
      }
      f.beam(...at(b,y+.94,.145),...at(b,y+.94,post),.081,rail)
      continue
    }
    for(const [lo,hi,radius] of [[y-rise,y,lower],[gallery,gallery,railRadius]]){
      for(const v of [.84,.94])f.beam(...at(a,lo+v,radius),...at(b,hi+v,radius),v===.94?.079:.021,v===.94?rail:iron)
      for(const j of [.16,.67]){
        const [x,h,z]=at(a+j*(b-a),hi,radius)
        f.box(x,h+.429,z,.022,.88,.022,iron)
        f.cyl(x,h+.103,z,.027,.04,.095,copper,6)
      }
    }
  }
  for(const t of [spiral[0].a,spiral.at(-2).b]){
    const [x,h,z]=at(t,gallery,post)
    f.cyl(x,h+.478,z,.045,.064,.966,oak,9)
    f.ball(x,h+1.016,z,.07,.079,.07,rail)
  }
}
function flight(f,steps,point,deck){
  for(const [j,{a,b,y,rise}] of steps.entries()){
    const angles=deck?deck.opening.spans[j]:samples(rise?2:8,t=>a+(b-a)*t)
    for(let i=0;i<angles.length-1;i++){
      const t=angles[i],u=angles[i+1]
      const p=point(t,y),q=point(u,y),r=point(u,y,true),s=point(t,y,true)
      const h=y-.19
      f.quad(stone,p,q,r,s)
      // Splay the three sills from the very same chords as the landings.
      if(point===oval&&!rise&&(y===store||y===entrance||y===reading)){
        const sill=([x])=>[x,y,y===entrance?-doorPlane:y===store?storeSill:-Math.sqrt(stepRadius**2-x*x)]
        const l=sill(p),r=sill(q)
        f.quad(stone,p,q,r,l)
        f.quad(soffit,point(t,h),point(u,h),[r[0],h,r[2]],[l[0],h,l[2]])
      }
      f.quad(soffit,point(t,h),point(u,h),point(u,h,true),point(t,h,true))
      f.quad(lime,s,r,point(u,h,true),point(t,h,true))
      if(point===winding){
        // The lining owns the face above the soffit. Only the projecting
        // part of a tread below it needs its own edge.
        const top=Math.min(y,deck.bottom)
        if(top>h)f.quad(oak,point(t,top),point(u,top),point(u,h),point(t,h))
      }else if(rise){
        // Stepped stone skirting beds the wide ends into the curved wall.
        const lip=(t,h)=>[-(rx-.043)*Math.sin(t),h,well-(rz-.043)*Math.cos(t)]
        f.quad(soffit,lip(t,y-rise),lip(u,y-rise),lip(u,y+.129),lip(t,y+.129))
        f.quad(stone,lip(t,y+.129),lip(u,y+.129),point(u,y+.135),point(t,y+.135))
        if(!i)f.quad(stone,lip(t,y),lip(t,y+.129),point(t,y+.135),point(t,y))
      }
      if(!i){
        f.quad(soffit,p,s,point(t,h,true),point(t,h))
        if(rise){
          const d=point===winding?.016:.012
          f.quad(lime,p,s,point(a-d,y,true),point(a-d,y))
          f.quad(stone,point(a-d,y),point(a-d,y,true),point(a-d,y-.03,true),point(a-d,y-.03))
          f.quad(joint,point(a-d,y-.03),point(a-d,y-.03,true),point(a,y-.055,true),point(a,y-.055))
        }
      }
      if(i===angles.length-2)f.quad(soffit,q,r,point(u,h,true),point(u,h))
    }
  }
}

// Cut the half-ellipse at the jambs themselves. The upper window is
// narrower than the Victorian doorway through the original lower light.
function stairWall(f){
  const top=14.04
  for(const side of [-1,1]){
    const north=side<0
    const point=(x,y)=>[x,y,well+side*rz*Math.sqrt(Math.max(0,1-(x/rx)**2))]
    const w=north?1.055:.76,head=x=>4+.94*Math.sqrt(Math.max(0,1-(x/w)**2))
    const cuts=[-rx,rx,-w,w,-.706,.706]
    for(let i=-23;i<=23;i++)cuts.push(rx*Math.sin(pi*i/48))
    const xs=cuts.sort((a,b)=>a-b)
    for(let j=1;j<xs.length;j++){
      const l=xs[j-1],r=xs[j],u=Math.abs((l+r)/2)
      // Gibbs X shows the pavement continuing under the lower turn.
      // The stone ends at the same oval as the wall, clear of the boards.
      const bed=store-.014
      f.tri(stone,[0,bed,well],point(north?r:l,bed),point(north?l:r,bed))
      const panel=(a,b,c=a,d=b)=>f.quad(lime,point(l,a),point(r,c),point(r,d),point(l,b))
      if(u>=w)panel(bed,top)
      else if(north){
        panel(bed,entrance)
        panel(head(l),u<.706?8.97:top,head(r))
        const front=(x,y)=>[x,y,-doorPlane]
        f.quad(stone,point(l,head(l)),point(r,head(r)),front(r,head(r)),front(l,head(l)))
        if(u<.706)panel(10.37,12.18)
      }else{
        panel(store+2.5,reading)
        panel(reading+2.74,top)
      }
    }
    for(const k of [-1,1]){
      const x=k*w
      if(north)f.quad(stone,point(x,entrance),point(x,4),[x,4,-doorPlane],[x,entrance,-doorPlane])
      else for(const base of [store,reading]){
        // Stop at the back of the two stone linings, clear of their returns.
        const high=base+(base===store?2.5:2.74),end=base===store?-7.388:-7.4545
        f.quad(oak,point(x,base),point(x,high),[x,high,end],[x,base,end])
      }
    }
    if(!north)for(const base of [store,reading]){
      const high=base===store?2.5:2.74
      for(const k of [-1,1]){
        f.box(k*.816,base+high/2,-7.826,.138,high,.16,oak)
        f.box(k*.88,base+high/2,-7.888,.044,high,.076,rail)
        f.box(k*.754,base+high/2,-7.895,.036,high,.044,'#a46c3b')
      }
      for(const [v,d,h,c] of [[0,.12,.15,oak],[.12,.18,.09,rail],[.205,.231,.049,oak]]){
        f.box(0,base+high+v+h/2,-7.79,1.84+d,h,d,c)
      }
      const end=base===reading?-7.4545:-7.388
      f.box(0,base+high+.05,(end-7.82)/2,1.53,.10,end+7.82,oak)
    }
  }
  for(const [base,h] of [[8.97,1.4],[12.18,2.88]]){
    for(const k of [-1,1])f.box(k*.727,base+h/2,-13.058,.042,h,.094,soffit)
    f.box(0,base-.061,-13.003,1.61,.124,.22,stone)
  }
  // Gibbs X shows a coved head interrupted by the window.
  const trace=[[0,top],[.09,top+.046],[.103,top+.132],[.19,top+.174],
    [.19,14.4],[.23,14.6],[.39,14.96],[.71,15.33],[1.12,15.57],[1.67,15.7],[2.64,15.71]]
  const t=Math.asin(.706/rx)
  for(let j=0;j<64;j++){
    const a=t+(2*pi-2*t)*j/64,b=t+(2*pi-2*t)*(j+1)/64
    const pt=(u,[d,y])=>[-(rx-d)*Math.sin(u),y,well-(rz-d)*Math.cos(u)]
    for(let i=1;i<trace.length;i++)f.quad(i<4?stone:lime,pt(a,trace[i-1]),pt(b,trace[i-1]),pt(b,trace[i]),pt(a,trace[i]))
  }
  f.box(0,15.42,-12.1,1.44,.72,2.08,lime)
  f.cyl(0,15.72,well,.62,.62,.034,stone,32)
  for(const k of [-1,1])f.box(k*.701,14.6,-12.226,.06,1.16,1.55,lime)
  // Electric lighting by 1905. The drop and the opal fitting are inferred.
  f.cyl(0,13.07,well,.014,.014,5.28,iron,8)
  f.cyl(0,10.46,well,.047,.089,.135,copper,10)
  f.cyl(0,10.31,well,.078,.215,.182,{pendant:'#fff0c4'},12)
}

// W. Monk, Old Clarendon Building, Broad Street. Study after the 1905
// Almanack etching reproduced as the frontispiece to The Oxford University
// Press '1468'-1911. Only the plate is known. Typesetting schematic.
const almanack=lazyTexture('camera-almanack',mesh=>{
  const texture=mesh.material.map=new T.Texture()
  texture.colorSpace=T.SRGBColorSpace
  mesh.onBeforeRender=()=>{
    if(texture.image)return
    const canvas=texture.image=document.createElement('canvas')
    canvas.width=300
    canvas.height=424
    const g=canvas.getContext('2d')
    const ink='#443b30',half='#988b73',paper='#ebddbd'
    const cut=(c,path)=>{g.fillStyle=c;g.fill(new Path2D(path))}
    g.fillStyle=paper
    g.fillRect(0,0,300,424)
    g.translate(20,20)
    g.strokeStyle=ink
    g.strokeRect(0,0,260,195)
    cut(half,'M0 3L46 32 108 19 137 58 132 59 137 153 0 180Z M132 156L132 109 146 114 155 104 165 115 185 115 202 131 222 121 230 92 260 78 260 154 224 142 189 143Z')
    cut(ink,'M0 0L48 29 101 21 49 35 0 9Z M45 36L80 31 127 58 79 41 45 43Z M85 32L108 22 129 51Z M0 40L39 62 42 155 0 174Z M46 52L75 49 125 68 124 134 47 140Z')
    cut(half,'M0 190Q98 189 174 148L231 153 231 181H115Q46 195 0 192Z')
    g.fillStyle=ink
    for(let i=0;i<9;i++)g.fillRect(3+5*i,13+2.6*i,2.5,12-i*.45)
    for(let i=0;i<5;i++){
      const x=46+20*i,y=45+6*Math.abs(i-1)
      g.fillStyle=half
      g.fillRect(x,y,8,145-y)
      g.fillStyle=paper
      g.fillRect(x,y,2,145-y)
      g.fillRect(x-2,y,11,2)
    }
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      g.fillStyle=ink
      g.fillRect(231+6*i,99-3*i+j*17,3,8+i)
      g.fillRect(140+9*i,119+j*9,3,6)
    }
    for(let i=0;i<140;i++){
      g.fillStyle=i%3?half:ink
      g.fillRect(66+32*Math.cos(i)*Math.sin(3*i),119+25*Math.sin(i),6,3)
    }
    g.stroke(new Path2D('M73 26L75 3 M75 9L80 12 M0 169L159 146 M0 173L162 148 M0 180L166 149 M0 192Q96 189 167 151'))
    g.fillStyle=ink
    g.textAlign='center'
    g.font='15px serif'
    g.fillText('THE OXFORD ALMANACK',130,219)
    g.font='12px serif'
    g.fillText('1905',130,235)
    for(let i=0;i<12;i++){
      const u=i%4*66,v=245+Math.floor(i/4)*49
      g.fillRect(u+14,v,32,2)
      for(let j=0;j<10;j++)g.fillRect(u,v+5+3.7*j,58-j%3*3,.86)
    }
    texture.needsUpdate=true
  }
})
function landing(f){
  // Clark p.79, facing into the room.
  const y=reading+1.61
  f.box(1.32,y,-8.024,.718,1.007,.126,oak,.365)
  const sheet=new T.Mesh(new T.PlaneGeometry(.651,.934),new T.MeshLambertMaterial())
  sheet.rotation.y=pi+.365
  sheet.position.set(1.32-.072*Math.sin(.365),y,-8.024-.072*Math.cos(.365))
  sheet.receiveShadow=true
  almanack(sheet)
  f.add(sheet)
  // The portrait and its bracket are recorded, their modelling inferred.
  const [x,z,width,depth,yaw]=consoleShelf
  f.box(x,y-.4,z,width,.088,depth,stone,yaw)
  f.box(x,y-.55,z+.063,.228,.255,.244,soffit,yaw)
  revolve(f,new T.Color(lime),[[y-.36,.14],[y-.312,.14],[y-.276,.088],[y-.22,.138],[y-.191,.171]],{x,z,steps:14,range:48})
  portraitBust(f,{x,y:y-.191+.568*.82,z,scale:.82,yaw:pi-.39,bow:.08,look:.14,
    detail:0,range:48,colour:'#f7e9d0',dress({joint,line,oval}){
      joint(0,1)
      for(const k of [-1,1]){
        line(lime,.028,[[k*.212,1.294,.078],[k*.157,1.239,.125],[k*.079,1.179,.137],[0,1.143,.127]])
        line(lime,.018,[[k*.048,1.412,.072],[k*.039,1.35,.123],[k*.012,1.264,.152]])
        for(let j=0;j<5;j++)oval(stone,k*(.088+.012*j),1.634-.047*j,-.014,.045,.049,.087)
      }
    }})
}
export function cameraStairs(f){
  stairWall(f)
  flight(f,stairs,oval)
  handrail(f)
  landing(f)
}

export function galleryStair(f,deck){
  flight(f,spiral,winding,deck)
  galleryRail(f,deck)
}
