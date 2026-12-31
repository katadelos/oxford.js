// Attachments use the same compressed meshes and pose atlas as the
// walker. The named slots below belong to the attachment clips only.
import * as T from '../../../lib/three.core.min.js'
import {sculpt,tint} from './figure.js'
import {spaniel,collie,whippet} from './dogData.js'
import {joints,parasol,rolling,pramGrip,leadGrip,axles,tyre,dogs} from './rig.js'

const {PI,sin,cos,abs,sign,max}=Math,tau=2*PI
const {smoothstep}=T.MathUtils
const sides=[-1,1],white='#ffffff',brass='#c99e58',steel='#8e8c7d',iron='#312e2b'
const frame=parasol,wheel=14,body=0,head=1,ear=3,tail=5,upper=19,lower=23,paw=27
const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))

// Taunt, Walton St POX0101274 and POX0032737 (1908) for use in the
// street. C springs, hanging straps and metal wheels after the 1904
// Hitchings Lund carriage, Museum Wales ab6653e5-cabb-3a39-b565-00bcec6d173c.
// Reconstructed proportions, hood, bedding, trim and enamel colours.
function pram({joint,loft,line,oval,surface},fine){
  const linen='#e5dbc6',hide='#573727',rubber='#231f1e'
  const {height,reach}=pramGrip,centre=(axles[0]+axles[1])/2
  const spokes=fine?16:8
  for(const [i,z] of axles.entries()){
    joint(frame)
    line(iron,.012,[[-.285,tyre,z],[.285,tyre,z]])
    joint(wheel+i)
    for(const side of sides){
      const x=side*.278
      // Keep the tyre's outer radius on the same circle that sets the
      // rotation per metre. Expose the inner rolled edge of the felloe.
      function rim(rad,r,c){
        surface(fine?36:16,fine?7:4,(u,v)=>{
          const a=u*tau,b=v*tau,d=rad+r*cos(b)
          return [x+r*sin(b),tyre+d*cos(a),z+d*sin(a),c]
        },true)
      }
      rim(tyre-.012,.012,rubber)
      if(fine)rim(tyre-.027,.006,steel)
      for(let k=0;k<spokes;k++){
        const a=k*tau/spokes
        line(steel,fine?.0028:.004,[[x+(k%2?.018:-.018),tyre,z],
          [x,tyre+.191*cos(a),z+.191*sin(a)]])
      }
      line(iron,.025,[[x-.031,tyre,z],[x+.031,tyre,z]])
      oval(brass,x+.033*side,tyre,z,.012,.019,.019,20,12)
    }
  }
  joint(frame)
  line(hide,.019,[[-.257,height,reach],[.257,height,reach]])
  for(const side of sides){
    const x=side*.228
    line(iron,.015,[[x,height,reach],[x,.933,.499],[x,.667,.677],[x,.35,.816],[x,tyre,.918]])
    oval(brass,side*.25,height,reach,.018,.023,.023,24,16)
    line(iron,.022,[[x,tyre,.69],[x,tyre,1.39]])
    for(const d of sides){
      const a=(y,z)=>[x,y,centre+d*z]
      line(steel,.015,[a(.215,.112),a(.246,.338),a(.354,.418),a(.50,.389),a(.533,.32)],0,5,24)
      line(hide,.014,[a(.53,.32),a(.448,.293),a(.44,.23)])
      if(fine){
        line(iron,.007,[a(.226,.14),a(.262,.336),a(.366,.405),a(.47,.385)],0,4,20)
        oval(brass,...a(.53,.32),.018,.017,.017,24,14)
      }
    }
    line(iron,.016,[[x,.445,.711],[x,.445,1.363]])
  }
  const round=t=>sign(t)*abs(t)**.45
  const tub=(p,a,i,rows)=>{
    const [y,w,d]=rows[i]
    p[0]=w*round(sin(a));p[2]=centre+d*round(cos(a))
    p[1]=y+.022*abs(cos(a))**4
  }
  function shell(rows,colour){
    loft(rows,colour,fine?48:16,(p,a,i)=>tub(p,a,i,rows),true)
  }
  joint(frame,'enamel')
  shell([[.44,0,0],[.44,.218,.355],[.466,.224,.394],[.665,.244,.466],[.764,.248,.485],
    [.781,.235,.476],[.765,.219,.456],[.605,.198,.407],[.595,0,0]],white)
  joint(frame)
  shell([[.744,.248,.484],[.752,.25,.486],[.759,.248,.485]],brass)
  if(fine)shell([[.483,.227,.402],[.488,.228,.405]],'#cebc8a')
  // A pillow, cap and sleeping face under the hood, facing back towards
  // the crossbar. Fold the eiderdown over below the chin.
  oval(linen,0,.683,1.31,.191,.095,.165,36,20,[-.26,0,0])
  oval('#f2e7cc',0,.757,1.265,.098,.092,.096,34,22)
  joint(frame,'skin')
  oval('#dca17d',0,.781,1.233,.071,.079,.078,38,26)
  oval('#d59671',0,.829,1.166,.012,.01,.016,16,10)
  joint(frame)
  if(fine){
    for(const d of sides)line('#5c3e30',.002,[[d*.012,.831,1.177],[d*.028,.824,1.177],[d*.039,.825,1.185]])
    line('#a16055',.003,[[-.012,.808,1.162],[0,.806,1.16],[.012,.808,1.162]])
  }
  oval('#e4d5b6',0,.703,.92,.227,.124,.296,46,22)
  line(linen,.035,[[-.205,.725,1.098],[0,.80,1.105],[.205,.725,1.098]],0,6,22)
  if(fine)for(let i=0;i<5;i++){
    const z=.762+.067*i
    line('#c3af8a',.003,samples(14,u=>{
      const x=(u-.5)*.344
      return [x,.704+.124*Math.sqrt(max(0,1-(x/.227)**2-((z-.92)/.296)**2)),z]
    }))
  }

  // All five bows fold around the same pair of brass pivots. Draw the
  // lining separately so the hollow under the front bow stays in shade.
  const pivotY=.774,pivotZ=1.132,arc=1.914
  function bow(t,u,inside=false){
    const a=arc*t,r=.406-.016*sin(4*PI*t)**2-(inside?.008:0)-.036*(2*u-1)**6
    return [(.49-(inside?.009:0))*(u-.5),pivotY+r*sin(a),pivotZ+r*cos(a)]
  }
  for(const inside of [false,true]){
    const fabric=inside?'#ae976f':white
    joint(frame,inside?'fixed':'enamel')
    surface(fine?12:5,fine?24:8,(u,v)=>[...bow(v,u,inside),tint(fabric,.92-.2*sin(4*PI*v)**2)],false,inside)
    for(const d of [0,1])surface(fine?24:8,2,(u,v)=>{
      const [x,y,z]=bow(u,d,inside)
      return [x,pivotY+v*(y-pivotY),pivotZ+v*(z-pivotZ),tint(fabric,.78+.15*v-.22*sin(4*PI*u)**2)]
    },false,!d!==inside)
  }
  joint(frame)
  for(const d of [0,1]){
    const x=(d-.5)*.5
    for(const t of [0,.25,.5,.75,1])line(t===1?brass:iron,.006,
      [[x,pivotY,pivotZ],bow(t,d)])
    oval(brass,x,pivotY,pivotZ,.013,.027,.027,22,16)
  }
  line(brass,.007,samples(14,u=>bow(1,u)),0,5,40)
}

// POX0112612 (Corpus Christi, 1913) and POX0116102 (the Bear, Woodstock)
// show companion dogs in and around Oxford. The choice of breeds,
// coat colours, collars and leads is illustrative. Mint CC0 geometry,
// fitted here to Oxford's stride and articulated from the standing pose.
const spine=.44
const breeds=[
  {hide:spaniel,neck:[.363,.537,.26,.075,.081,.075],dock:[.295,.198],
    hind:[.06,.264,.248,.159,.278,.075,.196],fore:[.067,.29,.52,.157,.469,.046,.522]},
  {hide:collie,neck:[.492,.562,.63,.082,.066,.135],dock:[.392,.188],
    hind:[.07,.371,.252,.226,.283,.126,.169],fore:[.07,.373,.549,.219,.48,.062,.531]},
  {hide:whippet,neck:[.483,.603,.73,.055,.06,.082],dock:[.394,.164],
    hind:[.071,.393,.243,.249,.26,.135,.142],fore:[.056,.415,.592,.246,.532,.063,.565]}
]

function dogMesh(breed,fine){
  const {hide,neck,dock}=breed
  const {count,coarse,indices}=hide,n=fine?count:coarse
  const buffer=Uint8Array.from(atob(hide.data),c=>c.charCodeAt(0)).buffer
  const xyz=new Int16Array(buffer,0,n*3)
  const positions=Float32Array.from(xyz,(v,k)=>v/8192+(k%3===0?spine:0))
  const normals=Float32Array.from(new Int8Array(buffer,count*6,n*3),v=>v/127)
  const colours=new Float32Array(n*3),rgb=new Uint8Array(buffer,count*9,n*3),t=new T.Color()
  for(let i=0;i<rgb.length;i+=3)
    t.setRGB(rgb[i]/255,rgb[i+1]/255,rgb[i+2]/255,T.SRGBColorSpace).toArray(colours,i)
  const faces=new Uint16Array(buffer,count*12)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(positions,3))
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3))
  geometry.setAttribute('color',new T.BufferAttribute(colours,3))
  geometry.setIndex(new T.BufferAttribute(fine?faces.subarray(0,indices):faces.subarray(indices),1))

  // Partition the welded surface into continuous two-bone seams. On
  // the whippet the brush hangs between the two hocks, on the other
  // dogs it clears the back of both legs.
  function bind(k){
    const x=positions[3*k]-spine,y=positions[3*k+1],z=positions[3*k+2],w=abs(x)
    if(z<dock[1]+.012&&(hide===whippet?w<.025&&y>.103:y>dock[0]-.104))
      return [tail,body,smoothstep(z,dock[1]-.033,dock[1]+.012)]
    const along=(y-neck[0])*cos(neck[2])+(z-neck[1])*sin(neck[2])
    if(along>-.048&&z>.35){
      if(w>.063&&along>.052)return [head,ear+ +(x>0),smoothstep(w,.063,.101)]
      return [body,head,smoothstep(along,-.048,.081)]
    }
    const front=z>.36,i=(x>0?2:0)+ +front
    const [,root,station,knee,,hock]=front?breed.fore:breed.hind
    const edge=abs(z-station)
    if(y>root+.035||edge>.162||w<.011)return [body]
    const pad=hock+.016
    if(y<pad)return [paw+i,lower+i,smoothstep(y,hock-.024,pad)]
    if(y<knee+.026)return [lower+i,upper+i,smoothstep(y,knee-.028,knee+.026)]
    const merge=max(smoothstep(y,root-.085,root+.035),smoothstep(edge,.089,.162),1-smoothstep(w,.011,.056))
    return [upper+i,body,merge]
  }
  return {geometry,dye:hide===collie?'fixed':'fur',bind}
}

function collar({joint,oval,line,surface},breed){
  const [y,z,a,w,back,front]=breed.neck
  function around(u,v){
    const x=u*tau,d=cos(x),r=d*(d>0?front:back)
    return [spine+w*sin(x),y-sin(a)*r+cos(a)*v,z+cos(a)*r+sin(a)*v]
  }
  joint(body)
  surface(28,3,(u,v)=>[...around(u,(v-.5)*.023),tint('#813b26',v===0||v===1?.6:1)],true)
  const buckle=around(.603,.008)
  oval(brass,...buckle,.013,.015,.012,18,14)
  joint(frame)
  line('#482c1e',.005,[leadGrip,[.272,.803,.266],[.288,y+.086,.32],[.328,y+.03,buckle[2]-.082],buckle],0,5,38)
  line('#482c1e',.006,[leadGrip,[.317,.951,.204],[.299,.914,.183],leadGrip],0,5,22)
}

export function companions(){
  const groups=[]
  for(const breed of [null,...breeds])for(const fine of [true,false]){
    const model=sculpt(fine?0:1)
    if(breed)collar(model,breed)
    else pram(model,fine)
    const parts=model.finish(()=>{})
    // The axles and paws follow the street grade. Ease it out up the
    // leather lead and the push rods so the grip stays in the hand.
    // These vertices have the same free signed byte as the eyelids.
    for(const part of parts)if(part.joint===frame){
      const p=part.geometry.attributes.position
      part.expression=new Int8Array(p.count*2)
      for(let i=0;i<p.count;i++){
        const grip=breed?smoothstep(p.getY(i),.645,.89):
          smoothstep(p.getY(i),.782,.92)*(1-smoothstep(p.getZ(i),.46,.64))
        part.expression[2*i]=Math.round(127*grip)
      }
    }
    if(breed)parts.push(dogMesh(breed,fine))
    groups.push(parts)
  }
  return groups
}

export function companionPose(clip,t,hinge,segment,pivot){
  const index=(clip-rolling)>>1,breed=breeds[index],dog=dogs[index]
  const moving=(clip-rolling)%2===0,a=t*tau
  const out=Array.from({length:joints},()=>new T.Matrix4())
  if(!index)for(const [i,z] of axles.entries())out[wheel+i]=pivot(0,tyre,z,moving?a:0)
  const sniff=moving?0:smoothstep(sin(a),-.24,.92)
  const rise=moving?-.013*cos(a*2-.25):.003*cos(a)
  const [neckY,neckZ]=breed.neck,[dockY,dockZ]=breed.dock
  out[body].makeTranslation(0,rise,0)
  out[head]=out[body].clone().multiply(pivot(spine,neckY,neckZ,
    moving?.057*cos(a*2):.69*sniff,-.08+.24*sin(a),.036*cos(a)))
  for(let i=0;i<2;i++)out[ear+i]=out[head].clone().multiply(
    pivot(spine,neckY+.086,neckZ+.078,(moving?.16:.05)*cos(2*a+i),0,(i?1:-1)*.076*sin(2*a)))
  out[tail]=out[body].clone().multiply(pivot(spine,dockY,dockZ,.13*sin(a),.49*sin(3*a),-.19*sin(3*a)))
  // The diagonal pair bears weight together. Keep pads level through
  // stance, then fold the elbow back and the stifle forward on recovery.
  for(let i=0;i<4;i++){
    const fore=i%2,side=i<2?-1:1
    const [width,sy,sz,ky,kz,hy,hz]=fore?breed.fore:breed.hind
    const x=spine+side*width
    const root=new T.Vector3(x,sy,sz),bind=new T.Vector3(x,ky,kz),hock=new T.Vector3(x,hy,hz)
    const phase=(t+(side>0?.5:0)+(fore?.5:0))%1,swing=max(0,2*phase-1)
    const reach=moving?dog.run*(.25-phase+smoothstep(swing,0,1)):0
    out[paw+i].makeTranslation(0,moving?.054*sin(PI*swing)**2:0,reach)
    const start=root.clone().applyMatrix4(out[body]),end=hock.clone().applyMatrix4(out[paw+i])
    const bend=new T.Vector3(.06*side,0,fore?-1:1)
    const knee=hinge(start,end,root.distanceTo(bind),bind.distanceTo(hock),bend)
    out[upper+i]=segment(start,knee,...root,bind.clone().sub(root).normalize())
    out[lower+i]=segment(knee,end,...bind,hock.clone().sub(bind).normalize())
  }
  return out
}
