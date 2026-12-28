import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed,retain} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {samples,loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {patch} from '../architecture/nearby.js'
import {pale,honey} from './schoolsFabric.js'
import {libraryLevel,libraryAisles} from './libraryPlan.js'
import {libraryPaint} from './libraryAtlas.js'
import {libraryStairs} from './libraryStairs.js'
import {humfreyCeiling} from './humfreyCeiling.js'
import {stalls,press,table,chair} from './humfreyStalls.js'
import {galleries} from './humfreyGalleries.js'

// c.1905. Clark's Bodleian Guide (1906), pp.33–55 and plates VIII–IX,
// RCHME Oxford (1939) first-floor plan and interior plates. The 139 ft
// vista includes the window recesses. Keep the older centre clear of
// the galleries taken down in 1877 and the electric fittings of 1929.
const right=pi/2,oak='#70432a',walnut='#58331f',dark='#392117',edge='#925a34'
const brass='#b79453',vellum='#dcc690',wood=new T.Color(walnut)
const cover={fabric:new T.MeshLambertMaterial({transparent:true,opacity:.16,depthWrite:false}),tint:'#bad3d8'}

function floor(f,x,z,w,d){
  f.box(x,-.19,z,w,.37,d,walnut)
  const n=Math.ceil(d/.274)
  for(let i=0;i<n;i++){
    const c=['#976d4b','#a77952','#996e4e','#9e7551','#ab7c54'][(i*13)%5]
    f.box(x,-.023,z+d*((i+.5)/n-.5),w,.046,d/n-.006,c)
  }
}

// East and west openings have panelled oak soffits. Follow one intrados
// right through the masonry, returning the stepped architrave on both faces.
function opening(g,r,spring,rise,depth,point,top){
  const arch=(i,z,offset=0)=>{
    const angle=pi*(1-i),x=Math.cos(angle)
    return [(r+offset)*x,spring+(rise+offset)*Math.sin(angle)*(1-point*Math.abs(x)),z]
  }
  const ring=(z,e)=>samples(24,t=>arch(t,z,e))
  const surface=patch(g,54)
  surface(wood,[ring(0,0),ring(-depth,0)])
  const band=[[-.025,0],[.018,.047],[.044,.066],[.052,.138],[.092,.166],[.102,.198],[0,.198]]
  for(const k of sides){
    const z=k>0?0:-depth,p=ring(z,0)
    surface(wood,[p,p.map(([x,,a])=>[x,top,a])])
    sweep(g,new T.Color(oak),p,band.map(([a,b])=>[-b,k*a]),{up:[0,0,1],closed:true,range:54})
    g.box(0,spring+rise+.105,z+k*.076,.266,.364,.201,walnut)
    for(const a of sides){
      g.box(a*(r+.112),spring/2,z+k*.056,.218,spring,.155,oak)
      g.box(a*(r+.131),spring-.063,z+k*.079,.332,.127,.211,edge)
    }
  }
  for(let i=0;i<12;i++){
    const a=(i+.037)/12,b=(i+.963)/12
    const panel=(z,e)=>samples(3,t=>arch(a+t*(b-a),z,e))
    surface(new T.Color('#784f32'),[panel(-.117,-.019),panel(.117-depth,-.019)])
    for(const z of [-.091,.091-depth])surface(new T.Color(edge),
      [panel(z-.026,-.026),panel(z+.026,-.026)])
  }
  for(const a of sides)g.box(a*(r+.037),spring/2,-depth/2,.074,spring,depth,walnut)
}

// Clark pp.45–46. Marble 'nest' on the north jamb, plain recess and
// portrait opposite. Surviving sections in Bodleian photographs by
// Emma-Jane and Suzy Elizabeth. Silhouettes, not individual likenesses.
function niche(frame,a){
  const g=retain(frame,'arts-arch'),king=a<0
  const marble=new T.Color(pale),bronze=new T.Color(king?'#493a2c':'#302822')
  g.box(0,.914,0,1.028,1.828,.175,walnut)
  g.box(0,2.628,0,.958,1.568,.215,honey)
  for(const k of sides){
    g.box(k*.453,.902,.104,.076,1.804,.095,oak)
    g.box(k*.419,2.691,.14,.106,1.441,.134,pale)
    g.beam(k*.608,3.462,.269,0,3.714,.269,.086,pale)
  }
  g.gable(0,3.462,.171,.185,.233,1.139,honey,right)
  g.box(0,3.43,.159,1.19,.077,.337,pale)
  g.box(0,3.369,.123,1.048,.065,.29,honey)
  g.box(0,1.889,.178,1.056,.117,.498,pale)
  const turn=profile=>revolve(g,marble,profile,{z:.115,start:-right,angle:pi,steps:12,range:54})
  turn([[1.741,.26],[1.82,.412],[1.857,.416],[1.905,.391]])
  turn(king?[[1.93,.219],[1.975,.219],[2.038,.143],[2.136,.157]]:
    [[1.937,.359],[1.994,.327],[2.349,.327],[2.384,.349]])
  const lip=[[-.062,0],[-.04,.054],[.008,.069],[.02,.052],[.061,.04],[.067,0]]
  if(king){
    const rim=samples(25,t=>{
      const u=(t-.5)*pi*1.72
      return [.407*Math.sin(u),2.629+.616*Math.cos(u),.195]
    })
    sweep(g,marble,rim,lip,{up:[0,0,1],closed:true,range:54})
    for(const k of sides){
      const curl=samples(12,t=>{
        const u=t*pi*1.71,r=.154-.109*t
        return [k*(.324+r*Math.sin(u)),2.102+r*Math.cos(u),.27+t*.074]
      })
      sweep(g,marble,curl,lip,{up:[0,0,1],closed:true,range:54})
    }
    for(let i=-8;i<=8;i++)g.box(i*.055,3.347,.27,.033,.056,.048,pale)
  }else{
    const round=samples(14,t=>[.367*Math.cos(pi*t),2.811+.398*Math.sin(pi*t),.181])
    sweep(g,marble,round,lip,{up:[0,0,1],closed:true,range:54})
    for(const k of sides)g.box(k*.369,2.415,.184,.092,.806,.11,pale)
  }
  // A narrow neck set back into the collar, the chin forward of the
  // chest. Charles's longer hair falls on the shoulders of his mantle.
  const h=king?2.804:2.826
  const model=(rows,n=10)=>loft(g,bronze,rows.map(([y,x,z,w,d])=>samples(n,t=>
    [x+w*Math.sin(t*2*pi),y,z+d*Math.cos(t*2*pi)],true)),{range:54})
  model([[king?2.116:2.374,0,.205,king?.107:.28,.122],[h-.312,0,.231,.298,.161],
    [h-.242,0,.216,.304,.158],[h-.153,0,.214,.165,.117],[h-.119,0,.23,.121,.107],
    [h-.069,0,.234,.084,.084],[h-.034,0,.254,.095,.109]])
  model([[h-.123,0,.334,.027,.03],[h-.054,0,.278,.098,.11],[h+.027,0,.271,.118,.124],
    [h+.102,0,.263,.116,.119],[h+.162,0,.245,.083,.095],[h+.185,0,.241,.006,.01]])
  model([[h-.008,0,.388,.026,.027],[h+.057,0,.391,.009,.007]],5)
  for(const k of sides){
    model([[h-(king?.248:.072),k*.143,.213,.049,.061],[h-.041,k*.111,.221,.061,.08],
      [h+.098,k*.099,.216,.049,.116],[h+.171,k*.039,.217,.041,.064]],6)
    g.beam(k*.148,h-.136,.287,0,h-.213,.39,.041,king?'#69513b':'#534336')
  }
}

function artsArch(f,art){
  const g=face(f,-6.1,0,-right)
  opening(g,2.57,3.88,1.122,1.06,.075,7.33)
  for(const a of sides){
    const h=face(g,2.564*a,-.526,-a*right)
    niche(h,a)
    // The gate leaves are swung open against Archives E and F.
    const gate=face(f,-6.711,a*1.208,a<0?0:pi)
    gate.box(0,.637,0,1.039,.104,.089,oak)
    gate.box(0,.093,0,1.039,.121,.094,walnut)
    for(let j=-4;j<=4;j++)gate.box(j*.117,.356,0,.039,.467,.043,oak)
    gate.box(0,.997,0,1.058,.072,.108,edge)
    for(const k of sides)gate.box(k*.481,.522,0,.077,1.04,.078,walnut)
    gate.obstacle(0,0,1.039,.083)
    if(a>0)art.portrait(h,0,.921,.095,.639,.777,2)
  }
  for(const end of [g,face(g,0,-1.06,pi)]){
    end.box(0,5.368,.082,5.69,.184,.218,walnut)
    end.box(0,5.469,.131,5.737,.057,.275,edge)
  }
}

// Guide pp.37–41. Case 21 south of the librarian's desk held examples
// of detached chains. None remained tethered to the working books.
// The loose bindings, cover position and number of links are conjectural.
function showcase(frame,chains,covered){
  table(frame,.968,1.546)
  const g=retain(frame,'exhibition-case')
  g.box(0,.844,0,.945,.062,1.518,'#37332b')
  g.box(0,1.026,0,.919,.009,1.483,cover)
  for(const k of sides){
    for(const a of sides)g.box(.462*k,.946,.744*a,.036,.166,.036,oak)
    g.box(.462*k,1.03,0,.037,.035,1.524,edge)
    g.box(0,1.03,.744*k,.93,.035,.038,edge)
    const x=k*.192
    g.box(x,.911,-.348,.294,.069,.441,k>0?'#782d22':'#534126')
    g.box(x,.951,-.348,.249,.011,.381,brass)
    g.box(x,.959,-.348,.226,.009,.35,k>0?'#7a3427':'#605435')
    g.box(x,.884,-.056,.138,.014,.085,vellum)
    g.box(x,.914,.384,.233,.081,.331,'#8b5931')
  }
  if(chains){
    for(let i=0;i<14;i++){
      const x=.368-i*.056,z=.142+.06*Math.sin(i*.43)
      const loop=samples(8,t=>[x+.037*Math.cos(2*pi*t),.895+.014*(i%2)*Math.sin(2*pi*t),
        z+(i%2?.006:.018)*Math.sin(2*pi*t)],true)
      sweep(g,new T.Color('#756c57'),loop,[[-.005,0],[0,.006],[.005,0],[0,-.006]],
        {closed:true,loop:true,range:15})
    }
  }
  if(covered){
    g.box(0,1.063,.318,1.004,.026,.907,'#334561')
    for(const k of sides)g.box(k*.492,.933,.318,.021,.248,.908,'#2a334d')
    g.ball(.492,.814,.022,.017,.031,.031,brass)
  }
}

// Clark pp.35–36, Arch. A and B. The metal lattice had lost most of
// its blue by this date. Widths follow the space left beside the doors.
function archive(g,art,w){
  press(g,art,w,.085,2.286,5)
  g.obstacle(0,-.031,w,.522)
  const grid=patch(g,54),blue=new T.Color('#23262b'),gold=new T.Color(brass)
  for(const k of sides){
    const mid=k*w*.25
    g.box(mid,.219,.211,w/2-.009,.431,.064,oak)
    g.box(mid,.245,.252,w/2-.131,.259,.028,walnut)
    for(const a of sides)g.box(mid+a*(w/4-.029),1.384,.213,.049,1.915,.065,oak)
    for(const h of [.452,1.421,2.335])g.box(mid,h,.205,w/2-.015,.061,.076,edge)
    const l=mid-w/4+.047,r=mid+w/4-.047
    for(let i=1;i<6;i++){
      const u=l+i*(r-l)/6
      grid(blue,[.453,2.329].map(y=>[[u-.008,y,.222],[u+.008,y,.222]]))
    }
    for(let i=1;i<16;i++){
      const h=.453+i*.117
      grid(i%4?blue:gold,[h-.009,h+.009].map(y=>[[l,y,.228],[r,y,.228]]))
    }
    g.box(k*.044,1.127,.261,.082,.127,.044,brass)
  }
}

function artsEnd(f,art){
  floor(f,-2.335,0,5.41,26.7)
  floor(f,-5.57,0,1.06,5.14)
  galleries(f,art,false)
  artsArch(f,art)
  for(const k of sides){
    archive(face(f,.1,k*12.864,-right),art,.939)
    archive(face(f,-4.77,k*12.933,right),art,.792)
  }
  // Goldwin Smith, Oxford and Her Colleges (1895). Two slopes along
  // one catalogue case in the south. The other end held exhibitions.
  table(face(f,-2.335,6.342),1.017,6.573,'desk',art)
  press(face(f,.1,0,-right),art,5.947,.088,.559,1)
  f.obstacle(.143,0,.454,5.947)
  // Diagram 7, E.W.B. Nicholson and his importance to librarianship.
  // His own table faces west, down the length of the medieval room.
  table(face(f,-1.498,0),1.124,2.406,'registers',art)
  chair(face(f,-.746,0,-right))
  for(const z of [1.989,-1.989,-4.034,-5.681,-7.327,-8.974])
    showcase(face(f,z> -3?-1.82:-2.335,z),z>0,z< -5&&z> -7)
}

function foundersBell(f){
  const g=face(f,-40.211,0,right)
  g.obstacle(0,0,1.228,.684)
  for(const a of sides){
    g.box(a*.51,.598,0,.095,1.194,.096,oak)
    g.box(a*.51,.06,0,.159,.12,.688,walnut)
    for(const k of sides)g.beam(a*.51,.08,k*.283,a*.51,.633,0,.056,edge)
  }
  g.box(0,1.076,0,1.115,.102,.129,walnut)
  revolve(g,new T.Color('#826539'),[[.418,.32],[.421,.354],[.466,.342],[.53,.285],
    [.715,.214],[.941,.189],[.982,.141],[1.023,.082]],{steps:16,range:48})
  g.ball(0,.401,0,.065,.082,.065,dark)
  const rim=samples(24,t=>[.608,1.07+.445*Math.sin(2*pi*t),.445*Math.cos(2*pi*t)],true)
  sweep(g,wood,rim,[[-.029,-.024],[.029,-.024],[.029,.024],[-.029,.024]],
    {closed:true,loop:true,up:[1,0,0],range:48})
  for(let j=0;j<6;j++)g.beam(.608,1.07,0,...rim[j*4],.032,oak)
}

function seldenEnd(f,art){
  floor(f,-36.98,0,8.04,27.25)
  floor(f,-32.53,0,.86,5.39)
  const arch=face(f,-32.1,0,right)
  opening(arch,1.362,3.327,1.206,.86,.15,7.36)
  for(const g of [arch,face(arch,0,-.86,pi)]){
    g.box(0,4.872,.18,3.24,.148,.422,walnut)
    g.box(0,4.956,.229,3.311,.063,.471,edge)
    for(const k of sides)g.beam(0,5.462,.203,k*1.69,4.989,.203,.121,oak)
  }
  galleries(f,art,true)
  foundersBell(f)
  for(const k of sides){
    // The flanks above the stair doors close the high gap between the
    // flat ceiling and the last pair of sloping panels in the nave.
    f.box(-32.53,5.889,k*2.0285,.86,2.478,1.333,walnut)
    // Twenty seats (Guide p.53). The number of cross-cases is inferred
    // from the view towards the north window, with a desk in its light.
    for(const z of [3.41,6.916,10.422]){
      const g=face(f,-37,k*z)
      for(const a of sides)press(face(g,0,a*.27,a>0?0:pi),art,2.868,.093,1.087,3)
      g.obstacle(0,0,2.949,.967)
    }
    for(const z of [5.163,8.669,12.161]){
      const reading=z===5.163?(k>0?'park':'album'):z===12.161?(k>0?'milton':'tennyson'):null
      table(face(f,-37,k*z),2.74,.865,reading)
      for(const a of sides)for(const x of [-.731,.731]){
        if(z===12.161&&a===k)continue
        chair(face(f,-37+x,k*z+a*.713,a>0?pi:0))
      }
    }
  }
}

export function dukeHumfrey(s){
  // Keep the turrets on their own distance switches. In particular the
  // twisted work belongs to the stairwell, not the 139-foot vista.
  const inside=new Map()
  function room(x,y,z,offset,range,build){
    const group=new T.Group(),builder=workshop(group,true),f=placed(builder,0,0,0,0)
    build(f,builder)
    builder.finish()
    group.traverse(o=>{
      if(!o.isMesh)return
      // V2 relief shares its base material with exterior architecture.
      if(o.userData.relief){
        if(!inside.has(o.material))inside.set(o.material,o.material.clone())
        o.material=inside.get(o.material)
      }
      o.material.defines={...o.material.defines,AUDITORIUM:1}
    })
    const lod=new T.LOD()
    group.position.set(-x,-offset,-z)
    lod.addLevel(group,0)
    lod.addLevel(new T.Group(),range)
    placed(s,x,z,0,y+offset).add(lod)
  }
  for(const k of sides)room(4,0,k*12.79,4,23,f=>libraryStairs(f,k))
  room(-19.1,libraryLevel,0,0,76,(f,builder)=>{
    const art=libraryPaint()
    floor(f,-19.1,0,26,9.5)
    humfreyCeiling(f,art)
    stalls(f,art)
    artsEnd(f,art)
    seldenEnd(f,art)
    art.finish(f)
    libraryAisles(builder)
  })
}
