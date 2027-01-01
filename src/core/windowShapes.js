import {indexedSurface} from './indexedSurface.js'
import {arcSteps} from '../architecture/geometry/curves.js'
import {section,archPath} from '../architecture/profiles.js'
import {tracery} from '../architecture/tracery.js'
import * as T from 'three'

// Fixed lights and casements sit in one plane. Equal sashes occupy two
// sliding channels. The frame covers the seams between panes.
export function timberGlass(kind,width,rows){
  if(kind==='sash'&&width!==undefined&&rows%2===0)return 'sash'
  if((kind==='casement'||kind==='fixed')&&width>=.32)return 'fixed'
}

// Weathered top, a short nose and the throat that breaks water running
// back along the underside. The projection depends on the wall finish.
export function sillShape(){
  const section=new T.Shape()
  section.moveTo(.5,.5)
  // A flat seat behind the glazing, then a single weathering
  // down to the crisp arris. A 6–8 mm throat behind the lower lip
  // leaves a continuous line of shade, even on the shortest nose.
  section.lineTo(-.205,.5)
  section.lineTo(-.491,.342)
  section.lineTo(-.5,.315)
  section.lineTo(-.5,-.471)
  section.lineTo(-.491,-.5)
  section.lineTo(-.429,-.5)
  section.lineTo(-.426,-.405)
  section.lineTo(-.418,-.384)
  section.lineTo(-.401,-.384)
  section.lineTo(-.393,-.405)
  section.lineTo(-.39,-.5)
  section.lineTo(.5,-.5)
  section.closePath()
  const g=new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false})
  g.translate(0,0,-.5).rotateY(Math.PI/2)
  g.type='WindowSill'
  return g
}

// Measured apertures use full-size sections before normalising for instancing.
// A whole frame shares one instance, including the narrowest glazing bars.
// The faces are open at the back, against the glass or the masonry reveal.
// Straight members have two independent dimensions. Their positions
// are a fraction of the opening plus a fixed section offset in metres.
// Sample at twice the span to separate these terms once per pattern.
export function windowShape(spec,part,distant=false){
  if(!spec.measured)return shapeFor(spec,part,distant)
  const sample={...spec,width:1.2,height:1.8}
  const g=shapeFor(sample,part,distant)
  const wide=shapeFor({...sample,width:2.4,height:3.6},part,distant)
  const a=g.attributes.position,b=wide.attributes.position
  const offset=new Float32Array(a.count*2)
  for(let i=0;i<a.count;i++){
    offset[2*i]=2.4*(a.getX(i)-b.getX(i))
    offset[2*i+1]=3.6*(a.getY(i)-b.getY(i))
  }
  g.setAttribute('sectionOffset',new T.BufferAttribute(offset,2))
  g.userData.joinery={...spec,part}
  return g
}

function shapeFor({kind,lights:n,rows,bars,rise:ratio,width,height:openingHeight,pattern},part,distant=false){
  const glass=part==='glass'
  const fan=kind==='fan',sash=kind==='sash'||fan,casement=kind==='casement'
  const wood=sash||casement||kind==='fixed'
  const pointed=kind==='pointed'||kind==='tracery',arched=pointed||kind==='segmental'
  const W=width??(wood?(casement?.53*n:1.21):Math.max(.74,n*.79))
  const H=openingHeight?openingHeight*(fan?1-ratio:1):wood?(casement?1.29:1.79):(arched?2.9:2.04)
  const height=fan?H/(1-ratio):H
  const L=-W/2,R=W/2,B=-height/2,Tp=B+H
  const positions=[],uv=[],indices=[]
  function quad(a,b,c,d){
    const i=positions.length/3
    for(const p of [a,b,c,d])positions.push(p[0]/W,p[1]/height,p[2]/.16)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Sweep the chamfer, face and two returns together. Mitre successive
  // sections so curved labels meet at the crown without exposed box ends.
  function mould(path,width,back,front,bevel){
    if(part!=='frame')return
    const r=width*.5,b=Math.min(r*.78,bevel)
    // Beyond the bevel range keep the outline of fine glazing bars
    // and the full returns of the deeper jambs and stone mullions.
    const profile=distant&&width<.055?[[-r,front],[r,front]]:
      distant?[[-r,back],[-r,front],[r,front],[r,back]]:
      [[-r,back],[-r,front-b],[b-r,front],[r-b,front],[r,front-b],[r,back]]
    // Retain cusps and right-angle corners. At distance the midpoint
    // of a smooth arc can be omitted when its chord misses by < 15 mm.
    if(distant&&path.length>3){
      const coarse=[path[0]]
      for(let i=1;i<path.length-1;i++){
        const [x,y]=path[i-1],[u,v]=path[i],[a,b]=path[i+1]
        if(coarse.at(-1)===path[i-1]&&(2*u-x-a)**2+(2*v-y-b)**2<.03**2)continue
        coarse.push(path[i])
      }
      coarse.push(path.at(-1))
      path=coarse
    }
    section(path,profile,quad)
  }
  const upright=(x,y,t,...args)=>mould([[x,y],[x,t]],...args)
  const rail=(y,x,r,...args)=>mould([[x,y],[r,y]],...args)
  function sheet(x,y,r,t,z,cols,high,offset=0){
    if(!glass)return
    quad([x,y,z],[r,y,z],[r,t,z],[x,t,z])
    uv.push(0,offset,cols,offset,cols,offset+high,0,offset+high)
  }
  const panes=glass&&timberGlass(kind,width,rows)
  if(panes==='sash'){
    sheet(L,B,R,0,-.13,n,rows/2)
    sheet(L,0,R,Tp,-.081,n,rows/2,rows/2)
  }else if(panes==='fixed'){
    sheet(L,B,R,Tp,-.085,n,rows)
  }else if(wood){
    if(fan){
      const crown=[],h=height-H
      const n=6*Math.ceil(arcSteps(Math.max(R,h),Math.PI,.001)/6)
      for(let i=0;i<=n;i++){
        const t=Math.PI*i/n,x=-R*Math.cos(t),y=Tp+h*Math.sin(t)
        if(i){
          const [u,v]=crown.at(-1)
          if(glass){
            quad([u,Tp,-.096],[x,Tp,-.096],[x,y,-.096],[u,v,-.096])
            for(const [a,b] of [[u,Tp],[x,Tp],[x,y],[u,v]])uv.push((a-L)/W,rows+(b-Tp)/h)
          }else if(part==='spandrel')quad([u,v,0],[x,y,0],[x,B+height,0],[u,B+height,0])
        }
        crown.push([x,y])
        if(i&&i<n&&i%(n/6)===0)mould([[0,Tp],[x,y]],.024,-.102,-.067,.005)
      }
      mould(crown,.077,-.125,-.019,.014)
    }
    // Outer lining and the projecting staff bead. The upper sash runs in
    // the outside channel. Its bottom rail overlaps the inner meeting rail.
    if(part==='frame'){
      // The staff bead overlaps the outside lining. Sweep the exposed
      // contour once, inwards from each jamb, avoiding two hidden faces.
      const back=casement?-.11:-.145
      const jamb=[[-.003,back],[-.003,-.028],[.002,-.023],[.02,-.023],
        [.022,-.027],[.024,-.027],[.027,-.022],[.031,-.021],[.036,-.023],
        [.041,-.028],[.041,-.045],[.046,-.045],[.05,-.049],[.05,casement?-.099:-.117]]
      for(const k of [-1,1]){
        if(distant)upright(k*(R-.022),B,Tp,.05,back,-.023,.005)
        else{
          const lining=profile=>section([[k*R,B],[k*R,Tp]],
            k>0?profile:profile.map(([x,z])=>[-x,z]).reverse(),quad)
          lining(jamb)
          // The parting slip runs between the two sashes. It is exposed
          // below the check rail when looking along the face of the glass.
          if(sash)lining([[.05,-.103],[.059,-.103],[.061,-.101],[.061,-.099],[.05,-.097]])
        }
      }
    }
    rail(Tp-.018,L,R,.042,casement?-.11:-.145,-.019,.006)
    rail(B+.017,L,R,.038,casement?-.11:-.145,-.028,.008)
    // A planted weather bar stops short of the hinge stile. Turn the
    // underside up behind the nose, closing both ends against the rail.
    function weatherBar(left,right,y,z){
      const profile=[[.011,z],[.002,z+.043],[.017,z+.043],[.035,z]]
      section([[left,y],[right,y]],profile,quad)
      const end=x=>profile.map(([v,d])=>[x,y+v,d])
      quad(...end(left))
      quad(...end(right).reverse())
    }
    function leaf(left,right,low,high,z,cols,lines,offset,top,bottom){
      const stile=.044
      const x=left+stile,r=right-stile,y=low+bottom,t=high-top
      sheet(x,y,r,t,z,cols,lines,offset)
      if(part!=='frame')return
      if(distant){
        upright(left+stile/2,low,high,stile,z-.014,z+.026,.006)
        upright(right-stile/2,low,high,stile,z-.014,z+.026,.006)
        rail(low+bottom/2,x,r,bottom,z-.014,z+.027,.005)
        rail(high-top/2,x,r,top,z-.014,z+.027,.005)
      }else{
        // Run the stiles through, tenon the rails between them. The
        // mitred rebate and putty form one continuous edge to the glass.
        const face=z+.026,arris=.005
        function member(a,b,width,exposed){
          const edge=[[0,face-arris],[arris,face],[width-arris,face]]
          if(exposed)edge.unshift([0,z-.014])
          section([a,b],edge,quad)
        }
        member([left,high],[left,low],stile,casement)
        member([right,low],[right,high],stile,casement)
        member([x-arris,low],[r+arris,low],bottom,low!==B+.033)
        member([r+arris,high],[x-arris,high],top,high!==Tp-.036)
        const mid=(t+y)/2
        section([[x,mid],[x,y],[r,y],[r,t],[x,t],[x,mid]],
          [[-arris,face],[0,face-arris],[0,z+.013],[.006,z-.001]],quad)
        if(casement)weatherBar(left+.011,right-.011,low,face)
      }
      if(cols===1&&lines===1)return
      // Sloped putty fillets shed water onto the glass. Only this fillet
      // and the narrow painted face of each glazing bar are exposed.
      const putty=distant?[[-.0095,z+.01],[.0095,z+.01]]:
        [[-.0095,z-.001],[-.0045,z+.01],[-.0035,z+.012],[.0035,z+.012],[.0045,z+.01],[.0095,z-.001]]
      const pitch=(r-x)/cols
      for(let i=1;i<cols;i++){
        const u=x+pitch*i
        section([[u,y],[u,t]],putty,quad)
      }
      for(let j=1;j<lines;j++){
        const v=y+(t-y)*j/lines
        if(distant||cols===1)section([[x,v],[r,v]],putty,quad)
        else for(let i=0;i<cols;i++){
          // Scribe each end into the continuous vertical ovolo. The full
          // width of the putty stops before the narrow face of the bar.
          const a=x+pitch*i,b=a+pitch
          const end=(u,k)=>putty.map(([d,w])=>[u+k*Math.max(.0035,Math.abs(d)),v+d,w])
          const left=end(a,i?1:0),right=end(b,i+1<cols?-1:0)
          for(let k=1;k<left.length;k++)quad(left[k-1],right[k-1],right[k],left[k])
        }
      }
    }
    if(sash){
      const low=Math.floor(rows/2),meeting=B+.035+(H-.07)*low/rows
      leaf(L+.046,R-.046,B+.033,meeting+.025,-.13,n,low,0,.047,.076)
      leaf(L+.046,R-.046,meeting-.025,Tp-.036,-.081,n,rows-low,low,.046,.046)
      // The check on the outer meeting rail laps back over the inside
      // sash. Its small weathering runs all the way into the lining.
      if(!distant&&part==='frame')section([[L+.046,meeting],[R-.046,meeting]],
        [[-.016,-.105],[-.03,-.047],[-.027,-.043],[-.017,-.043],[-.011,-.055]],quad)
    }else{
      const count=casement?(n>=4&&n%2===0?n/2:n):1,pitch=(W-.092)/count
      // Keep the hinge knuckles above the weather bar on short lights.
      const inset=.1+H*.08
      for(let i=0;i<count;i++){
        const x=L+.046+pitch*i
        leaf(x,x+pitch,B+.033,Tp-.036,-.085,n/count,rows,i*rows,.046,.056)
        if(casement&&!distant)for(const y of [B+inset,Tp-inset]){
          const u=i%2?x+pitch-.014:x+.014
          if(part!=='frame')continue
          // Three knuckles with two running clearances between the leaves.
          const pin=Array.from({length:11},(_,j)=>{
            const a=j*Math.PI/10
            return [-.008*Math.cos(a),-.059+.008*Math.sin(a)]
          })
          for(const [a,b] of [[-.044,-.024],[-.022,.022],[.024,.044]])
            section([[u,y+a],[u,y+b]],pin,quad)
          upright(u,y-.046,y+.046,.008,-.061,-.054,.002)
        }
      }
    }
  }else{
    const step=W/n,rise=pointed?H*ratio:arched?(ratio?H*ratio:.23):0
    const spring=Tp-rise
    const arch=(x,y,r,h,steps)=>archPath(x,y,r,h,pointed,steps)
    const crown=arched?arch(0,spring,R,rise):[[L,Tp],[R,Tp]]
    const reveal=[[L,B],...crown,[R,B]]
    if(distant){
      mould(reveal,.124,-.15,.004,.033)
      mould(reveal,.064,-.026,.031,.012)
    }else if(part==='frame'){
      // One continuous section through the lining, hollow and roll.
      // A lap under the glass closes the inside corner at the springing.
      section(reveal,[[-.062,-.15],[-.062,-.126],[-.052,-.113],[-.052,-.094],
        [-.058,-.089],[-.058,-.071],[-.049,-.053],[-.045,-.027],[-.032,-.011],
        [-.032,.014],[-.029,.022],[-.023,.028],[-.014,.031],[.013,.031],
        [.023,.027],[.032,.014],[.032,.004],[.043,-.001],[.054,-.015],
        [.062,-.032],[.062,-.15]],quad)
    }
    rail(B+.015,L,R,.056,-.143,-.017,.012)
    // The soffit and spandrels close the rectangular wall cut above the arch.
    if(arched)for(let i=1;i<crown.length;i++){
      const [x,y]=crown[i-1],[u,v]=crown[i]
      if(glass){
        quad([x,spring,-.126],[u,spring,-.126],[u,v,-.126],[x,y,-.126])
        for(const [a,b] of [[x,spring],[u,spring],[u,v],[x,y]])uv.push(n*(a-L)/W,(b-B)*rows/H)
      }else if(part==='spandrel')quad([x,y,0],[u,v,0],[u,Tp,0],[x,Tp,0])
    }
    sheet(L,B,R,spring,-.126,n,rows*(spring-B)/H)
    const cap=Math.min(step*.58,rise*.5)
    const start=spring-cap*.28
    for(let i=1;i<n;i++){
      const x=L+i*step
      upright(x,B,pointed?start:arched?spring+rise*Math.sqrt(1-(x/R)**2):Tp,.102,-.14,-.016,.028)
    }
    for(let j=1;j<=bars;j++)rail(B+(spring-B)*(j+.22)/(bars+1),L,R,.087,-.143,-.024,.022)
    if(part==='frame'&&pointed&&n>1)
      tracery({pattern,n,step,L,R,B,Tp,rise,spring,cap,start,crown,arch,mould,upright,rail,kind})
  }
  const g=new T.BufferGeometry()
  g.userData.joinery={kind,lights:n,rows,bars,rise:ratio,width,height:openingHeight,pattern,part}
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  if(glass){
    // Negative U marks leaded lights. Reserve the first full interval so
    // even the outside edge has the same sign as the rest of the pane.
    if(!wood)for(let i=0;i<uv.length;i+=2)uv[i]=-1-uv[i]
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  g.setIndex(indices)
  indexedSurface(g)
  g.type=glass?'WindowGlass':part==='frame'?'WindowFrame':'Spandrel'
  return g
}
