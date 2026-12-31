import {pi,sides} from '../../architecture/range.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {ash,stone,soffit,colour,stonework,pediment,drumCourses} from './cameraExteriorStone.js'

const joint='#8c765a',rustics=['#b39a74','#c9af86','#bda17c','#c4aa84','#ad9573']
const returns=Math.tan(pi/16)
export const basementFace=i=>i%2?14.82:15.24
export const halfBay=i=>basementFace(i)*returns

// Gibbs III, VI and VIII. The break at each corner is a short return,
// square to neither opening. Set the perimeter and the stone from the
// same sixteen radii, including the joints down the face of the arris.
export function basement(f,wide,far=false){
  const s=stonework(f),v=basementFace(wide?0:1),w=v*returns,r=wide?1.37:1.03
  if(far){
    for(const k of sides){
      s.face(ash,k*(wide?r:0),k*w,-.58,6.08,v)
      if(wide)s.plane(soffit,[k*w,-.58,v],[k*w,6.08,v],
        [k*14.82*returns,6.08,14.82],[k*14.82*returns,-.58,14.82])
    }
    if(wide)s.strip(ash,8,t=>{
      const x=r*Math.cos(pi*t)
      return [[x,4+r*Math.sin(pi*t),v],[x,6.08,v]]
    })
    s.strip(ash,3,t=>{
      const a=(t-.5)*pi/8
      return [[15*Math.sin(a),6.08,15*Math.cos(a)],[14.71*Math.sin(a),7.794,14.71*Math.cos(a)]]
    })
    return
  }
  // The first four radial joints end on successively shorter beds.
  // Dimensions from the ten-foot scale on VIII, adjusted to this throat.
  const beds=[4,4.338,4.754,5.135,5.534,5.92]
  const ends=[r+.38,r+.23,r+.04,r-.21,r-.21]
  for(const k of sides){
    const pier=(a,b,low,top,back,front,c)=>s.block(c,k*a,k*b,low,top,back,front)
    pier(r,w,-.58,.65,13.1,v+.035,stone)
    s.face(joint,k*r,k*w,.65,5.94,v-.082)
    s.plane(soffit,[k*r,.65,13.1],[k*r,.65,v],[k*r,4,v],[k*r,4,13.1])
    // Dressed margin between the V-cut horizontal bed and the face.
    for(let j=0;j<13;j++){
      const low=j<8?.65+j*.39375:beds[j-8]
      const high=j<8?low+.39375:beds[j-7]
      const left=j<8?r:ends[j-8]
      const split=left+(w-left)*(j%2?.638:.345)
      const joints=[left,split,w]
      for(let i=1;i<joints.length;i++){
        const a=joints[i-1],b=joints[i]
        const x=k*(a+(i>1?.012:0)),X=k*(b-(b<w?.012:0))
        const c=rustics[(j*2+i+(k<0?2:0))%5]
        s.face(c,x,X,low+.022,high-.022,v)
        for(const [y,Y] of [[low,low+.022],[high,high-.022]])
          s.plane(c,[x,Y,v],[X,Y,v],[X,y,v-.084],[x,y,v-.084])
        for(const u of [x,X])s.plane(soffit,[u,low+.022,v],[u,high-.022,v],
          [u,high,v-.084],[u,low,v-.084])
      }
    }
    course(f,colour(stone),[[Math.min(k*r,k*w),3.80,v],[Math.max(k*r,k*w),3.80,v]],
      [[-.13,0],[.032,0],[.032,.116],[.105,.134],[.134,.166],[.134,.20],[-.13,.20]])
    if(wide){
      const back=14.82
      const p=(z,y)=>[k*z*returns,y,z]
      for(const [a,b] of [[-.58,.65],[3.8,4],[5.92,6.09]])
        s.plane(stone,p(back,a),p(v,a),p(v,b),p(back,b))
      for(let j=1;j<14;j++){
        const a=j<=8?.65+(j-1)*.39375:beds[j-9]
        const b=j<=8?a+.39375:beds[j-8]
        // Continue the V-cut round the short skew face to the next
        // bay. Both arrises terminate on the springer's original bed.
        const c=rustics[(2*j+1)%5]
        s.plane(c,p(back,a+.022),p(v,a+.022),p(v,b-.022),p(back,b-.022))
        for(const [y,h] of [[a,a+.022],[b,b-.022]]){
          s.plane(c,p(back,h),p(v,h),[k*w,y,v-.084],
            [k*(back*returns-.084*Math.sin(pi/8)),y,back-.084*Math.cos(pi/8)])
        }
      }
      s.plane(soffit,[k*r,4,13.1],[k*w,4,13.1],[k*w,5.94,13.1],[k*r,5.94,13.1])
    }
  }
  voussoirs(s,v,r,beds,ends)
  s.block(soffit,-w,w,5.92,6.09,13.1,v)
  course(f,colour(stone),[[-w,5.92,v],[w,5.92,v]],
    [[-.1,0],[.025,0],[.074,.048],[.159,.069],[.159,.171],[-.1,.171]])
  // The octagonal backing to the pediments changes to a circular
  // column bed. Upper jambs and their sill are clear of the apron.
  const curve=(x,R)=>Math.sqrt(R*R-x*x)
  for(const [r,heights] of [[14.97,[6.08,6.31,6.61]],[14.61,[6.67,7.01,7.336,7.665]]])
    drumCourses(s,r,heights,pi/16,14)
  for(const [a,b,y,h] of [[14.97,14.61,6.61,6.67],
    [14.61,14.711,7.665,7.721],[14.711,14.711,7.721,7.794],
    // Return into the thickness of the wall, clear of the oval stair.
    [14.711,13.16,7.794,7.794]]){
    s.strip(ash,14,t=>{
      const angle=(t-.5)*pi/8
      return [[a*Math.sin(angle),y,a*Math.cos(angle)],[b*Math.sin(angle),h,b*Math.cos(angle)]]
    })
  }
  s.strip(ash,6,t=>{
    const x=(2*t-1)*14.97*Math.sin(pi/16)
    return [[x,6.081,curve(x,14.97)],[x,6.081,13.1]]
  })
  if(wide)pediment(s,6.094,14.14,6.39,1.29,1.165)
}

function voussoirs(s,v,r,beds,ends){
  // Thirteen stones. A shallow plain band separates their wedge faces
  // from the deep soffit, except for the oversailing key at the crown.
  const R=r+.103,span=pi/13
  s.arch(stone,4,[[r,13.1],[r,v+.006],[R,v+.006],[R,v-.08]],39)
  const crown=5.92
  const outline=[[ends[0],4],...ends.slice(0,4).map((x,j)=>[x,beds[j+1]]),
    [r*.573,crown],[.29,crown],[-.29,crown]]
  for(const k of sides){
    for(let j=0;j<(k===1?7:6);j++){
      const [x,y]=outline[j],[X,Y]=outline[j+1]
      const rim=(t,z)=>[k*R*Math.cos((j+t)*span),4+R*Math.sin((j+t)*span),z]
      const c=j===6?stone:rustics[(j+(k===1?1:3))%5],z=v+(j===6?.135:.019)
      const end=(t,z)=>[k*(X+(j<4?0:(x-X)*(1-t))),y+(Y-y)*t,z]
      const start=[k*x,y,z]
      s.strip(joint,3,t=>[rim(t,v-.064),end(t,v-.064)])
      s.strip(c,3,t=>[rim(.025+.95*t,z),end(.025+.95*t,z)])
      s.strip(soffit,3,t=>[rim(t,v-.072),rim(t,z)])
      if(j>0&&j<4){
        s.plane(joint,rim(0,v-.064),[k*x,y,v-.064],end(0,v-.064))
        s.plane(c,rim(.025,z),start,end(.025,z))
        s.plane(soffit,start,end(.025,z),end(0,v-.064),[k*x,y,v-.064])
      }else if(j===4){
        const shoulder=[k*x,Y,z]
        s.plane(c,start,shoulder,end(1,z))
        s.plane(soffit,start,[k*x,y,v-.084],[k*x,Y,v-.084],shoulder)
      }
      s.plane(soffit,rim(.025,z),start,[k*x,y,v-.064],rim(0,v-.064))
      s.plane(soffit,rim(.975,z),end(.975,z),end(1,v-.064),rim(1,v-.064))
      if(j!==4)s.plane(soffit,end(0,z),end(1,z),end(1,v-.085),end(0,v-.085))
    }
  }
}

// A concave shell turned up into a quarter sphere, with a small light in
// the head of each stair-well niche. Keep the bench clear of the wall.
export function niche(s,y,b,r,v,d,light,beds){
  const divisions=16
  if(light)s.plane(ash,[-light,y,13.1],[light,y,13.1],[light,y,v-d],[-light,y,v-d])
  const p=(t,a)=>[r*Math.cos(a)*Math.sin(t),y+r*Math.sin(a),v-d*Math.cos(a)*Math.cos(t)]
  // Run the wall beds through the hollow. The back of each incision
  // retreats from the surface, not into the clear volume of the niche.
  const levels=[b,...beds.filter(h=>h>b+.02&&h<y-.02),y]
  const point=(t,h,j=0)=>[(r+j)*Math.sin(t),h,v-(d+j)*Math.cos(t)]
  const band=(c,a,h,start=0,end=0)=>s.strip(c,divisions,t=>
    [point((t-.5)*pi,a,start),point((t-.5)*pi,h,end)])
  for(let i=1;i<levels.length;i++){
    const a=levels[i-1],h=levels[i]
    if(a>b)band(soffit,a,a+.007,.008)
    band(i%3?ash:'#c4aa84',a>b?a+.007:a,h<y?h-.007:h)
    if(h<y)band(soffit,h-.007,h,0,.008)
  }
  for(let j=0;j<divisions;j++){
    const a=pi*(j/divisions-.5),A=a+pi/divisions
    if(light&&j>=6&&j<10){
      const edge=t=>[light*Math.sin(t*4),y+light*Math.cos(t*4),v-d]
      s.plane(soffit,p(a,0),p(A,0),[edge(A)[0],y,v-d],[edge(a)[0],y,v-d])
      s.plane(soffit,edge(a),edge(A),[edge(A)[0],edge(A)[1],13.1],[edge(a)[0],edge(a)[1],13.1])
      s.plane(soffit,edge(a),edge(A),p(A,pi/6),p(a,pi/6))
      if(j===6||j===9){
        const t=j===6?a:A
        s.plane(soffit,p(t,0),edge(t),p(t,pi/6))
      }
    }else s.plane(ash,p(a,0),p(A,0),p(A,pi/6),p(a,pi/6))
    for(let m=1;m<3;m++)s.plane(ash,p(a,m*pi/6),p(A,m*pi/6),p(A,(m+1)*pi/6),p(a,(m+1)*pi/6))
    s.plane(ash,[0,b,v],[p(a,0)[0],b,p(a,0)[2]],[p(A,0)[0],b,p(A,0)[2]])
  }
}

export function seat(f,spiral){
  const s=stonework(f),v=14.82
  s.block(stone,-1.03,1.03,-.58,.65,13.1,v+.035)
  s.block(ash,-1.03,1.03,.65,1.74,13.1,14.44)
  s.block(stone,-.807,.807,1.15,1.8,13.38,14.6)
  s.block(stone,-.89,.89,1.69,1.828,13.35,14.7)
  // Rubbed edge and a throating beneath it. Return the profile at
  // the ends, with a slight outward fall across the seat. The joint
  // with the two console stones and their sections are inferred.
  const slab=[[.238,-.032],[.246,-.029],[.246,-.021],[.238,-.018],[.238,-.007],
    [.245,0],[.358,0],[.369,-.003],[.377,-.01],[.38,-.018]]
  loft(f,colour(ash),slab.map(([y,d])=>{
    const w=1.08+d
    return [[-w,y+.011,14.8],[-w,y,15.2+d],[w,y,15.2+d],[w,y+.011,14.8]]
  }),{smooth:false,caps:true})
  for(const k of sides){
    s.block(ash,k*.71,k*1.03,1.74,4,13.44,14.43)
    const x=k*.7815
    course(f,colour(soffit),[[x-.052,0,v],[x+.052,0,v]],
      [[0,.027],[.098,.027],[.111,.037],[.111,.061],[.135,.067],
        [.158,.099],[.197,.13],[.265,.154],[.287,.17],[.297,.19],
        [.297,.202],[.312,.209],[.312,.246],[0,.253]])
  }
  s.arch(ash,4,[[.71,14.43],[1.03,14.43],[1.03,14.8]])
  niche(s,4,1.828,.71,14.43,.58,spiral?.23:0,[2.225,2.61875,3.0125,3.40625,3.8])
}
