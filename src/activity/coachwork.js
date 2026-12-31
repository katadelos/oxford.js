import * as T from 'three'
import {coachbuilder,glass} from './bullnoseMetal.js'
import {row,axis,coachTools} from './coachMetal.js'
import {sides,iron,gold,oak,trim,silver,ivory,black,red} from './coachGear.js'
import {underframe,seat,squab,panel,lamps,leather,cloth,tan} from './coachTrim.js'
import {foldingHead} from './foldingHead.js'
import {quarter,sideLight,frontLight,roofRack} from './cabinet.js'
import {rearAxle} from './cabSeats.js'
import {indexedSurface} from '../core/indexedSurface.js'
import {vehicleColours} from '../core/paletteAttribute.js'

// Francis Frith 45181, Oxford High Street (1905), hansoms at Queen's.
// National Trust Carriage Museum, Arlington Court guide pp. 6–8, Turrill
// single brougham and early 1900s Chevening Victoria. The latter two are
// private types. Their availability for hire, trim and dimensions are
// illustrative. +X faces the horse, +Z is the coachman's right.
const satin='#923538',wine='#5b1f24'

// One material code per original surface, before lights or coat colours
// are applied. Share the pedestrian slots for hair, leather and brass.
const finishes=new Map([
  ['#77222b',30],['#f4e7cd',30],['#787974',32],['#942d33',30],
  ['#193051',30],['#263853',31],['#23486b',30],['#182725',30],['#31577b',30],
  ['#314b40',30],['#772d2e',30],['#713721',37],
  ['#b98638',30],['#3a2920',24],['#564131',31],['#485568',31],
  [silver,25],[gold,25],[trim,25],['#c49042',25],['#cc9e53',25],
  [black,24],[iron,32],['#242824',32],['#292a26',32],
  [leather,24],['#493127',24],['#39251d',24],['#39271d',24],['#44332d',24],
  [tan,24],['#773a39',24],[cloth,31],[satin,31],['#625146',31],['#733634',31],
  [oak,37],['#84552e',37],['#8a572e',37],['#8b623d',37],['#bd874e',37],
  [red,30],['#4e1727',30],[wine,30],['#223830',30],['#1c3046',30],['#ac492a',30],['#294539',30]
])
export function finish(tint,horse){
  if(tint===horse?.mane)return 2
  if(tint===horse?.coat||tint===horse?.shade)return 33
  return finishes.get(tint)??0
}

const oval=new T.SphereGeometry(1,10,7),block=new T.BoxGeometry()
export function coachParts(build){
  const pieces=[],surfaces=new Map()
  // Thin glass travels with the body. Keep it in the same transparent
  // pass as the motor windscreens, independent of the opaque metal.
  let lights,panes
  const glazier=()=>lights??=coachbuilder(panes=new T.Group())
  let joint=0
  const axis=new T.Vector3(0,1,0),q=new T.Quaternion()
  function shape(type,x,y,z,w,h,d,tint){
    const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d))
    surface(type.clone().applyMatrix4(matrix),tint)
    q.identity()
  }
  // Join curved coachwork by moving part. Each wheel pair or body uses
  // one instanced draw regardless of the number of trim pieces or colours.
  function part(){
    if(!surfaces.has(joint))surfaces.set(joint,{vertices:[],indices:[],colours:[],binding:[]})
    return surfaces.get(joint)
  }
  function batch(tint,count,slot=finish(tint)){
    const mesh=part()
    for(let i=0;i<count;i++)mesh.binding.push(0,0,0,slot)
    return mesh
  }
  function surface(geometry,tint){
    const {position,color}=geometry.attributes
    const {vertices,indices,colours}=batch(tint,position.count,geometry.userData.finish)
    const start=vertices.length/3,c=new T.Color(tint)
    for(let i=0;i<position.count;i++){
      vertices.push(position.getX(i),position.getY(i),position.getZ(i))
      colours.push(c.r*(color?.getX(i)??1),c.g*(color?.getY(i)??1),c.b*(color?.getZ(i)??1))
    }
    const index=geometry.index
    for(let i=0;i<(index?.count??position.count);i++)indices.push(start+(index?index.getX(i):i))
  }
  build({
    ...coachTools(batch),surface,
    pane:rings=>glazier().sheet(glass,rings),
    lens:(c,dir,section,n)=>glazier().turn(c,dir,glass,section,n),
    placed(x,y,z,ry,fn){
      const {vertices}=part(),from=vertices.length,c=Math.cos(ry),s=Math.sin(ry)
      fn()
      for(let i=from;i<vertices.length;i+=3){
        const a=vertices[i],b=vertices[i+2]
        vertices[i]=x+a*c+b*s
        vertices[i+1]+=y
        vertices[i+2]=z-a*s+b*c
      }
    },
    box(x,y,z,w,h,d,tint,ry=0,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      shape(block,x,y,z,w,h,d,tint)
    },
    ball:(...args)=>shape(oval,...args),
    cyl(x,y,z,r,R,h,tint,n=12,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,0,rz))
      surface(new T.CylinderGeometry(r,R,h,n).applyQuaternion(q).translate(x,y,z),tint)
      q.identity()
    },
    beam(x,y,z,u,v,w,size,tint){
      const dir=new T.Vector3(u-x,v-y,w-z),l=dir.length()
      q.setFromUnitVectors(axis,dir.normalize())
      shape(block,(x+u)/2,(y+v)/2,(z+w)/2,size,l,size,tint)
    }
  },i=>joint=i)
  for(const [joint,{vertices,indices,colours,binding}] of surfaces){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',vehicleColours(colours))
    geometry.setAttribute('binding',new T.Uint8BufferAttribute(binding,4))
    geometry.setIndex(indices)
    indexedSurface(geometry)
    pieces.push({geometry,joint})
  }
  if(lights){
    lights.finish()
    const {geometry,material}=panes.children[0]
    pieces.push({geometry,material,joint:0})
  }
  return pieces
}

// Lay out the coach line on the surface itself so it holds its distance
// down the tumblehome, round the back and across the bowed half doors.
function border(s,face,a,b,h,H,colour,r=.004){
  const points=[]
  for(const [x,y,u,v] of [[a,h,b,h],[b,h,b,H],[b,H,a,H],[a,H,a,h]]){
    const d=Math.hypot(u-x,v-y),t=.017/d
    for(const q of [t,.21,.5,.79,1-t])points.push(face(x+q*(u-x),y+q*(v-y)))
  }
  s.pipe(points,r,colour,6,44,true)
}

function roof(s,hansom){
  const a=hansom?-.646:-.984,b=hansom?.883:.804,w=.706
  const skin=(x,z,depth=0)=>{
    const corner=Math.max(0,Math.abs(z)-.58)**2*3
    return [x-corner*x,(hansom?2.319:2.352)-.132*z*z-.052*x*x-depth,z]
  }
  const interval=(start,end)=>row(Math.ceil((end-start)*12),t=>start+t*(end-start))
  // The lining sits higher at mid-span. Let the upper rails rise
  // into it so the back and the corners have no slit of sky.
  const seat=hansom?-.501:-.797
  for(const k of sides){
    panel(s,0,2.166,.61*k,.715-seat,.099,.083,black,
      (x,y,z)=>{
        const u=x+(.715+seat)/2
        return [u,y>0?skin(u,.61*k,.057)[1]-2.166:y,z]
      })
  }
  for(const x of [seat,.695]){
    panel(s,x,2.166,0,.054,.099,1.226,black,
      (u,y,z)=>[u,y>0?skin(x,z,.056)[1]-2.166:y,z])
  }
  // The roof, lining and returns share one camber. Cut right through
  // both skins at the fare hatch just forward of the high rear box.
  const xs=hansom?[a,-.417,-.131,b]:[a,b],zs=hansom?[-w,-.187,.187,w]:[-w,w]
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    if(i===2&&j===2)continue
    const u=interval(xs[i-1],xs[i]),v=interval(zs[j-1],zs[j])
    s.sheet(black,u.map(x=>v.map(z=>skin(x,z))))
    s.sheet(hansom?tan:cloth,u.reverse().map(x=>v.map(z=>skin(x,z,.072))))
  }
  for(const [x0,x1,z0,z1] of [[a,b,-w,w],...(hansom?[[-.131,-.417,-.187,.187]]:[])]){
    for(const k of sides){
      const u=interval(z0,z1),v=interval(Math.min(x0,x1),Math.max(x0,x1))
      const end=u.map(z=>[skin(k<0?x0:x1,z),skin(k<0?x0:x1,z,.072)])
      const edge=v.map(x=>[skin(x,k<0?z0:z1),skin(x,k<0?z0:z1,.072)])
      s.sheet(black,k>0?end.reverse():end)
      s.sheet(black,k*(x1-x0)>0?edge:edge.reverse())
      for(const seam of [end,edge]){
        s.pipe(seam.map(([p])=>p),.009,black)
        s.pipe(seam.map(([,p])=>p),.006,hansom?tan:trim)
      }
    }
  }
  if(hansom){
    s.box(-.275,2.351,0,.314,.025,.418,black,0,-.206)
    for(const k of sides){
      s.bar([-.127,2.331,k*.101],[-.127,2.331,k*.185],.011,gold)
      s.box(-.175,2.345,k*.139,.089,.009,.021,trim,0,-.206)
      s.bar([-.401,2.39,k*.064],[-.401,2.422,k*.064],.007,gold)
      s.bar([.791,2.255,k*.347],[.791,2.307,k*.347],.01,iron)
      s.ring([.791,2.335,k*.347],axis.x,.028,.006,gold,18,6)
    }
    s.bar([-.401,2.422,-.064],[-.401,2.422,.064],.007,gold)
  }else{
    // Wallington's single brougham has the roof staples, basket removed.
    for(const x of [-.623,.493])for(const k of sides){
      const p=skin(x,k*.551)
      s.pipe([[-.046,0],[-.038,.035],[.038,.035],[.046,0]]
        .map(([u,h])=>[x+u,p[1]+h,p[2]]),.006,iron)
    }
    roofRack(s,skin)
  }
}

function rearPanel(s,body,hansom){
  const x=hansom?-.506:-.814
  const bow=(y,z)=>x-.18*(.4-z*z)+(hansom?0:.18*(y-1.7)**2)
  panel(s,0,1.512,0,.076,1.415,1.26,body,(u,y,z)=>[u+bow(y+1.512,z),y,z])
  const lining=hansom?tan:cloth
  panel(s,0,1.943,0,.02,.522,1.155,lining,
    (u,y,z)=>[u+bow(y+1.943,z)+.046,y,z])
  const edge=(z,y)=>[bow(y,z)-.039,y,z]
  for(const k of sides){
    s.pipe(row(18,t=>edge(k*.588,.832+1.375*t)),.017,black)
    s.pipe(row(18,t=>edge(k*.555,.897+1.267*t)),.004,hansom?ivory:red)
  }
  for(const y of [.86,1.529,2.181]){
    s.pipe(row(14,t=>edge(t*1.18-.59,y)),.016,black)
  }
  border(s,(z,y)=>[bow(y,z)+.058,y,z],-.535,.535,1.733,2.135,lining,.01)
  if(!hansom){
    border(s,edge,-.526,.526,.942,1.462,red)
    panel(s,0,1.875,0,.017,.633,1.078,black,
      (u,y,z)=>[u+bow(y+1.875,z)-.044,y,z])
    s.box(-.716,1.669,0,.272,.035,1.151,cloth)
    s.bar([-.617,1.691,-.564],[-.617,1.691,.564],.012,leather)
  }
}

// Both half doors swing forward about the axes of the brass hinges.
// The driver trips the catch as the passenger steps up from the kerb.
export function hansomDoors(frames,{door,doorX,doorZ}){
  for(const k of sides){
    const leaf=frames[k<0?2:3]??=new T.Matrix4()
    if(door)leaf.makeRotationY(k*door).setPosition(doorX,0,k*doorZ).premultiply(frames[0])
    else leaf.copy(frames[0])
  }
}

// Front half doors, steps on gravel irons, high perch and operating
// handle after Forder's cab, c. 1900 (NT 272938.1). Cabmen passed
// fares through the roof. The linkage and finish are inferred.
function hansomBox(s,body,joint){
  const {box,bar,turn}=s
  const bow=(y,z)=>.755-.137*z*z-.223*(y-1.186)**2
  for(const k of sides){
    box(.692,1.17,k*.586,.069,.654,.052,body)
    joint(k<0?2:3)
    const face=(z,y)=>[bow(y,z)+.03,y,z*k]
    panel(s,0,1.18,k*.294,.058,.652,.579,body,(x,y,z)=>[x+bow(y+1.18,z+.294*k),y,z])
    panel(s,0,1.173,k*.298,.022,.507,.454,black,(x,y,z)=>[x+bow(y+1.173,z+.298*k)+.034,y,z])
    border(s,face,.055,.542,.906,1.439,tan,.009)
    border(s,(z,y)=>[bow(y,z)+.046,y,z*k],.084,.51,.946,1.402,ivory,.003)
    s.pipe(row(10,t=>face(.007+.566*t,1.497)),.015,trim)
    // The stile closes the joint where the apron bows ahead of the
    // corner post. Carry the lever back to a rose on the inside skin.
    turn([.728,1.38,k*.097],[-1,0,0],trim,[[0,.029],[.019,.031],[.027,.013],[.039,.01]],12)
    bar([.691,1.377,.097*k],[.679,1.432,.097*k],.01,gold)
    bar([.679,1.432,.055*k],[.679,1.432,.177*k],.014,gold)
    for(const y of [.96,1.351]){
      const x=.701
      turn([x+.022,y,k*.583],axis.y,gold,[[-.054,0],[-.054,.013],[.054,.013],[.054,0]],10)
      box(x+.029,y,k*.542,.011,.026,.077,trim)
      for(const z of [.515,.555])s.ball(x+.036,y,k*z,.006,.006,.006,gold)
    }
    joint(0)
    s.pipe([[.566,.781,k*.501],[.817,.476,k*.502],[.839,.372,k*.502],
      [.836,.156,k*.502],[.789,.138,k*.502]],.022,iron)
    box(.792,.138,k*.502,.134,.022,.062,iron)
    // Inferred tread extensions. Leave the trace eyes accessible on
    // either side of the centre tread, below the sweep of the doors.
    s.pipe([[.843,.459,k*.501],[1.197,.439,k*.597],[1.4,.391,k*.688],
      [1.4,.507,k*.66],[1.179,.692,k*.553]],.022,iron)
    box(1.4,.403,k*.69,.232,.028,.286,iron)
    for(let i=-3;i<=3;i++)box(1.4+.031*i,.417,k*.69,.014,.006,.266,black)
    bar([1.178,.693,k*.275],[1.474,.682,k*.275],.022,iron)
    // The driver's toes land just behind the body, above the inside
    // of each spring. The stays meet the underside of his seat board.
    s.pipe([[-.45,.825,k*.411],[-.584,1.076,k*.422],[-.976,1.616,k*.413],
      [-1.157,1.939,k*.413]],.028,body)
    s.pipe([[-.534,1.532,k*.407],[-.828,1.734,k*.407],[-.888,1.944,k*.407]],.021,iron)
    s.pipe([[-.789,1.958,k*.481],[-.814,2.159,k*.481],[-.987,2.19,k*.481],
      [-1.247,2.202,k*.481],[-1.25,1.949,k*.481]],.017,black)
    for(const x of [-1.25,-.794])turn([x,1.948,k*.48],axis.y,trim,[[0,.021],[.053,.022],[.061,.016]],12)
    box(-1.014,1.935,k*.49,.564,.009,.006,ivory)
  }
  box(1.38,.701,0,.238,.029,.686,iron)
  for(let i=-3;i<=3;i++)box(1.38+.031*i,.717,0,.013,.006,.663,black)
  box(.75,.846,0,.121,.026,1.182,black)
  box(.87,.463,0,.288,.053,1.084,iron)
  for(let i=0;i<7;i++)box(.75+i*.038,.493,0,.014,.012,1.052,black)
  box(1.011,.474,0,.015,.039,1.066,trim)
  box(-1.008,1.935,0,.575,.048,.977,body)
  squab(s,-1.025,2.1055,.511,.929,.151,leather,7)
  // Cabman's offside climbing irons. The stays return under the box
  // and pass behind the wheel. Exact number and spacing inferred.
  for(const x of [-1.137,-.943]){
    s.pipe([[x,1.93,.431],[x,1.76,.508],[x,1.24,.55],
      [x,.824,.62],[x,.397,.689]],.016,iron)
    bar([x,.824,.62],[-.556,1.311,.493],.013,iron)
  }
  for(const [y,z] of [[.42,.735],[.84,.661],[1.26,.595]]){
    box(-1.04,y-.015,z,.237,.029,.132,iron)
    for(const x of [-1.137,-.943])s.ball(x,y,z-.041,.011,.006,.011,trim)
    for(let j=-3;j<=3;j++)box(-1.04+.024*j,y,z,.013,.007,.117,black)
  }
  box(-.657,1.625,0,.268,.053,.887,iron)
  for(let i=0;i<6;i++)box(-.767+i*.038,1.655,0,.013,.009,.849,tan)
  bar([-1.245,2.198,-.481],[-1.245,2.198,.481],.017,black)
  s.pipe([[-.51,1.73,.455],[-.604,1.862,.497],[-.7,2.101,.514],[-.812,2.24,.517]],.011,iron)
  s.turn([-.808,2.229,.517],[-.6,.8,0],tan,[[-.042,.015],[.047,.017],[.052,0]],12)
}

// Two stirrup irons, leather toe piece and ribbed plate tread.
// The front and back wheels leave this strip clear at the sill.
function stirrup(s,x,k){
  for(const i of sides){
    const u=x+i*.148
    s.pipe([[u,.77,k*.519],[u,.707,k*.594],[u,.476,k*.733],
      [u,.451,k*.83]],.018,iron)
  }
  s.box(x,.469,k*.788,.446,.044,.227,iron)
  for(let i=-6;i<=6;i++)s.box(x+.032*i,.496,k*.788,.017,.014,.217,black)
  s.box(x,.484,k*.904,.432,.011,.006,silver)
  s.box(x,.542,k*.682,.443,.131,.019,leather)
  s.box(x,.61,k*.682,.441,.01,.026,tan)
}

// NT 582146, single front light, blue panels and red lining, elliptic
// springs. Fittings combine the Turrill examples (NT 272873 and 582146):
// inside the front boot are three open pockets, a drawer and a bell.
function broughamBoot(s,body){
  s.box(.7,1.182,0,.071,.676,1.227,body)
  s.box(.753,1.066,0,.077,.458,1.143,body)
  s.box(.654,1.177,0,.035,.638,1.161,cloth)
  s.box(.659,1.507,0,.134,.043,1.147,oak)
  s.box(.61,1.309,0,.074,.202,1.029,leather)
  s.box(.573,1.23,0,.021,.044,1.056,tan)
  for(const z of [-.511,-.168,.168,.511]){
    s.box(.565,1.312,z,.086,.149,.018,tan)
    for(const y of [1.268,1.345])s.ball(.523,y,z,.014,.015,.015,ivory)
  }
  for(const y of [1.268,1.345])s.bar([.521,y,-.518],[.521,y,.518],.008,ivory)
  s.box(.612,1.098,0,.072,.19,1.042,'#713721')
  border(s,(z,y)=>[.574,y,z],-.498,.498,1.03,1.164,oak,.005)
  for(const k of sides){
    s.turn([.578,1.096,k*.26],[-1,0,0],ivory,[[0,.019],[.018,.009],[.034,.018],[.038,0]],14)
    stirrup(s,.431,k)
  }
  s.turn([.614,1.436,.394],[-1,0,0],gold,[[-.042,.019],[.009,.022],[.014,.011],[.045,.01]],12)
  s.ball(.562,1.436,.394,.022,.025,.025,ivory)
  s.pipe([[.708,2.154,.469],[.571,2.119,.489],[.541,1.98,.49],[.541,1.774,.491]],.005,trim)
  s.turn([.541,1.769,.491],axis.y,gold,[[-.049,.017],[-.023,.024],[0,.017],[.02,.008]],12)
  for(let i=-2;i<=2;i++)s.bar([.541,1.735,.491],[.541,1.66,.491+.013*i],.009,wine,7)
}

function cabinSide(s,body,k,hansom){
  const start=hansom?-.518:-.815
  const width=y=>.681-.31*(y-1.195)**2
  for(const [a,b] of hansom?[[start,.708]]:[[start,.15],[.157,.686]]){
    panel(s,(a+b)/2,1.18,0,b-a,.726,.053,body,(x,y,z)=>[x,y,z+k*(width(y+1.18)-.026)])
    quarter(s,k,body,hansom,a,b,width)
    const face=(x,y)=>[x,y,k*(width(y)-.059)]
    panel(s,(a+b)/2,1.194,0,b-a-.064,.566,.02,hansom?tan:cloth,
      (x,y,z)=>[x,y,z+k*(width(y+1.194)-.061)])
    border(s,face,a+.043,b-.043,.91,1.46,leather,.012)
  }
  const w=.718-start,mid=(.718+start)/2,z=.611*k
  for(const [y,h,c] of [[1.522,.055,body],[1.55,.021,oak],[2.163,.076,body]]){
    s.box(mid,y,z,w,h,.092,c)
    s.box(mid,y+.011,.66*k,w,.009,.008,hansom?ivory:red)
  }
  for(const x of [start+.038,hansom?-.206:.13,.692]){
    s.box(x,1.854,z,.061,.606,.075,body)
    for(const u of [-.026,.026])s.box(x+u,1.84,k*.648,.008,.567,.014,black)
  }
  if(hansom){
    s.box(-.341,1.823,z,.26,.64,.068,body)
    s.box(-.34,1.843,k*.571,.247,.579,.018,tan)
    border(s,(x,y)=>[x,y,.646*k],-.448,-.238,1.588,2.102,black,.01)
    sideLight(s,k,true,-.178,.665,0)
    return
  }
  // Fixed rear quarter, raised sash, inside hand hold and brass T pull.
  panel(s,.151,1.175,0,.028,.68,.031,black,(x,y,z)=>[x,y,z+k*(width(y+1.175)-.027)])
  s.box(-.651,1.852,z,.27,.609,.071,black)
  s.box(-.514,1.843,z,.037,.602,.082,body)
  for(const [a,b] of [[-.495,.099],[.162,.661]]){
    s.box((a+b)/2,2.109,k*.577,b-a,.05,.054,cloth)
    s.box((a+b)/2,1.573,z,b-a,.029,.048,body)
    sideLight(s,k,false,a,b,a<0?.112:.058)
  }
  s.pipe([[.138,2.086,k*.572],[.111,1.899,k*.518],[.132,1.798,k*.521],
    [.162,1.893,k*.518],[.139,2.089,k*.573]],.011,cloth)
  s.turn([.139,2.094,k*.607],[0,0,-k],gold,[[0,.021],[.037,.023],[.045,.015],[.047,0]],10)
  for(const side of sides){
    const pos=k*side,dep=side>0?width(1.366)-.006:width(1.366)-.047
    const point=[.57,1.366,dep*k]
    s.turn(point,[0,0,pos],gold,[[0,.027],[.016,.024],[.022,.011],[.049,.011]],14)
    const u=point[2]+.05*pos
    s.turn([.57,1.366,u],axis.x,side>0?gold:ivory,
      [[-.074,0],[-.073,.014],[-.055,.011],[.055,.011],[.073,.014],[.074,0]],14)
  }
}

function covered(s,body,hansom,joint){
  rearPanel(s,body,hansom)
  roof(s,hansom)
  for(const k of sides)cabinSide(s,body,k,hansom)
  frontLight(s,hansom)
  s.box(.696,2.163,0,.062,.108,1.221,body)
  s.cyl(.654,2.112,0,.036,.036,1.145,hansom?leather:cloth,16,0,Math.PI/2)
  s.box(.627,2.085,0,.018,.014,1.115,trim)
  if(hansom)hansomBox(s,body,joint)
  else broughamBoot(s,body)
  lamps(s,.716,1.751)
}

// The raised back of the quarter dies down behind the passenger's
// arm. Bind the edge where the padded roll turns over the painted
// side, taking the same welt into the hollow beside the tread.
function victoriaQuarter(s,k){
  const path=new T.CatmullRomCurve3([
    [-.767,1.55],[-.54,1.558],[-.271,1.536],[-.056,1.481],
    [.084,1.39],[.15,1.279],[.211,1.093],[.278,.948],[.363,.899]
  ].map(([x,y])=>new T.Vector3(x,y,0)))
  const section=row(32,t=>{
    const {x,y}=path.getPointAt(t)
    const f=1-T.MathUtils.smoothstep(t,.42,1)*.91
    return [[x,y-.004,k*.663],[x,y+.022*f,k*.657],[x,y+.032*f,k*.618],
      [x,y+.026*f,k*(.601-.022*f)],[x,y-.021*f,k*(.602-.026*f)],
      [x,y-.123*f,k*(.594-.023*f)],[x,y-.165*f,k*.589],[x,y-.164*f,k*.604]]
  })
  s.sheet(satin,k>0?section.map(r=>r.slice().reverse()):section)
  for(const [j,c,r] of [[1,wine,.007],[3,satin,.006],[5,wine,.005]])
    s.pipe(section.map(line=>line[j]),r,c,7,38)
  for(let i=2;i<25;i+=2){
    const [x,y,z]=section[i][5]
    s.ball(x,y,z-k*.004,.007,.007,.004,trim)
  }
}

function brakeBlock(s,k){
  // The shoe follows a short arc of the rear tyre, with a finger's
  // clearance when released. A curved iron back carries the two bolts.
  const centre=rearAxle('victoria')
  const toe=(t,r,z)=>[centre+Math.cos(t)*r,.73+Math.sin(t)*r,k*.85+z]
  for(const [r,R,w,c] of [[.751,.803,.051,oak],[.801,.82,.055,iron]]){
    const ring=t=>[toe(t,r,-w),toe(t,r,w),toe(t,R,w),toe(t,R,-w)]
    s.sheet(c,row(10,u=>ring(.291*u-.152)),true)
    for(const t of [-.152,.139]){
      const corners=ring(t),mid=toe(t,(r+R)/2,0)
      s.sheet(c,[t<0?corners.reverse():corners,corners.map(()=>mid)],true)
    }
  }
  for(const a of [-.114,.109]){
    const p=toe(a,.819,0)
    s.turn(p,[Math.cos(a),Math.sin(a),0],silver,[[0,.012],[.008,.012],[.01,.009],[.01,0]],6)
  }
  s.bar([.344,.69,k*.729],[.344,.69,k*.901],.024,iron)
  s.beam(.344,.689,k*.814,.307,.746,k*.814,.032,iron)
  s.beam(.344,.689,k*.814,.286,.685,k*.719,.037,iron)
  s.turn([.285,.685,.617*k],[0,0,k],iron,[[0,.043],[.059,.044],[.075,.035]],14)
  s.beam(.286,.687,k*.647,.182,.779,k*.576,.038,iron)
}

function victoria(s,body){
  // The low waist sweeps down to a clear step between the wheels.
  // NT 272903: single straight head joints, welted valance, leather
  // apron, hand brake and wooden blocks. Lamp pair and livery inferred.
  const side=new T.Shape()
  side.moveTo(-.819,1.531)
  side.bezierCurveTo(-.37,1.581,.026,1.526,.133,1.31)
  side.bezierCurveTo(.24,1.094,.225,.88,.438,.88)
  side.bezierCurveTo(.739,.88,.65,1.245,.858,1.353)
  side.lineTo(.858,.758)
  side.lineTo(-.596,.758)
  side.bezierCurveTo(-.821,.804,-.82,1.043,-.819,1.531)
  const back=(x,y,z)=>[x-.23*(.4-z*z)+.37*y*y,y,z]
  panel(s,-.791,1.202,0,.067,.699,1.258,body,back)
  panel(s,-.687,1.269,0,.206,.498,1.173,satin,back)
  for(const h of [.989,1.451]){
    s.pipe(row(16,u=>{
      const z=1.204*u-.602
      return [-.825-.23*(.4-z*z)+.37*(h-1.202)**2,h,z]
    }),.006,red)
  }
  for(const k of sides){
    const z=.625*k
    const cheek=new T.ExtrudeGeometry(side,{depth:.052,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:10})
    s.surface(cheek.translate(0,0,z-.026),body)
    const rim=[[-.802,1.499],[-.407,1.501],[-.128,1.455],[.082,1.311],
      [.206,.978],[.309,.87],[.441,.847],[.626,.908],[.803,1.248]]
    for(const [d,c,r] of [[0,red,.007],[-.024,trim,.003]])
      s.pipe(rim.map(([x,y])=>[x,y+d,k*.664]),r,c,6,44)
    s.pipe([[-.743,.97],[-.667,.845],[-.519,.806],[.431,.806],[.791,.8]]
      .map(([x,y])=>[x,y,k*.664]),.006,red)
    victoriaQuarter(s,k)
    stirrup(s,.482,k)
  }
  foldingHead(s,-1,-.129,-.797)
  // The apron is strapped into a roll on the rear of the panel boot.
  s.box(.819,1.061,0,.039,.47,1.199,body)
  s.box(.793,1.033,0,.014,.377,1.116,cloth)
  for(const y of [.886,1.112])s.box(.784,y,0,.008,.009,1.112,tan)
  s.bar([.745,1.194,-.53],[.745,1.194,.53],.06,black,18)
  for(const k of sides){
    const z=.343*k
    s.turn([.745,1.194,z],axis.z,tan,[[-.017,.058],[-.017,.066],[.017,.066],[.017,.058]],16)
    s.box(.677,1.21,z,.009,.042,.042,gold)
    s.box(.676,1.21,z,.013,.026,.03,tan)
  }
  s.bar([.286,.685,-.72],[.286,.685,.72],.027,iron)
  for(const k of sides)brakeBlock(s,k)
  s.pipe([[.284,.683,.634],[.716,.648,.632],[1.118,.794,.614],
    [1.172,1.314,.627],[1.202,1.498,.62]],.015,iron)
  s.turn([1.178,1.358,.62],[.148,1,0],leather,[[0,.019],[.012,.023],[.14,.024],[.156,.026],[.16,0]],14)
  s.turn([1.169,1.312,.594],axis.z,silver,[[0,.029],[.052,.025],[.055,.014],[.06,0]],14)
  lamps(s,.934,1.556)
}

export function coachwork(s,joint,kind){
  const hansom=kind==='hansom',open=kind==='victoria'
  const body=hansom?'#182725':open?wine:'#23486b'
  const wheels=hansom?'#314b40':open?'#772d2e':'#31577b'
  underframe(s,joint,body,wheels,hansom,rearAxle(kind))
  if(!hansom)s.box(-.694,.792,0,.206,.107,1.253,body)
  s.placed(hansom?0:-.143,0,0,0,()=>seat(s,open?satin:hansom?tan:cloth))
  if(open)victoria(s,body)
  else covered(s,body,hansom,joint)
}
