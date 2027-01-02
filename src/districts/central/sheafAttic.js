// Wheatsheaf 1913. Riach 1864_002 A, 003, February 2021. Two
// sleeping chambers under the taller dormers. Keep the stack line,
// window lights, room order and enclosed roof void. At the narrow
// end take the passage past the foot of the dormers, where there is
// headroom. The stairs, partitions and household goods in 1913 are
// inferred. Assume a tin bath rather than today's plumbed bathroom.
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {gasPendant,teaTable,picture,writingDesk,halfCurtain} from '../../architecture/sittingRoom.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {kettle} from '../../architecture/copperware.js'
import {well,crossWalls,longWalls,beds,chests} from '../../survey/sheafAttic.js'

const oak=material('wood','#704533'),dark=material('wood','#4c3126'),edge=material('wood','#915b3a')
const cream=material('paint','#eee0bc'),brass=material('brass','#c89b58'),iron=material('iron','#312e2d')
const lime=material('render','#ece3c8'),blue=material('paint','#5e7c7e')
const china=reliefColour('#f8efdd','glaze'),navy=reliefColour('#425e82','glaze')
const bright=reliefColour(brass),tin=reliefColour('#93999a','iron')
const floor=['#a27250','#966442','#a5734e','#986545','#9c704a'].map(c=>material('floorboard',c))
const dormers=[-3.79,0,5.01,9.18]

function floorboards(f){
  const {a,b,front,back}=well
  for(const [d0,d1,intervals] of [[.27,front,[[-5.685,11.39]]],
    [front,back,[[-5.685,a],[b,11.39]]],[back,5.01,[[-5.685,11.39]]]]){
    const count=Math.round((d1-d0)/.14),width=(d1-d0)/count
    for(const [start,end] of intervals){
      f.box((start+end)/2,-.114,-(d0+d1)/2,end-start,.171,d1-d0,dark)
      f.box((start+end)/2,-.211,-(d0+d1)/2,end-start,.025,d1-d0,lime)
      for(let i=0;i<count;i++){
        const d=d0+width*(i+.5)
        let cut=start
        while(cut<end){
          const next=Math.min(cut+(cut===start?1.26+(i*5%6)*.42:4.2),end)
          f.box((cut+next)/2,-.014,-d,next-cut-.002,.028,width-.002,floor[(i+Math.floor(next)+10)%5])
          if(next-cut>.09)for(const x of [cut+.029,next-.029])for(const k of sides)
            f.cyl(x,.0003,-d+k*.041,.004,.004,.0016,iron,8)
          cut=next
        }
      }
    }
  }
  for(const x of [a-.041,b+.041])for(const d of [front-.039,back+.039]){
    f.box(x,.49,-d,.082,.98,.082,oak)
    f.box(x,.953,-d,.105,.041,.105,dark)
    f.cyl(x,.991,-d,.063,.041,.05,oak,12)
    f.ball(x,1.043,-d,.053,.051,.053,edge)
  }
  function flight(p,w){
    const n=Math.round(w/.126)
    p.box(w/2,-.062,0,w,.364,.087,oak)
    p.box(w/2,.084,0,w,.037,.112,edge)
    handrail(p,[[0,.932,0],[w,.932,0]],{colour:dark})
    for(let i=1;i<n;i++){
      const x=i*w/n
      for(const y of [.178,.79])p.box(x,y,0,.036,.156,.036,oak)
      revolve(p,reliefColour(oak),[[.255,.018],[.273,.023],[.28,.023],[.293,.016],[.345,.012],
        [.421,.022],[.44,.016],[.45,.019],[.464,.013],[.688,.014],[.702,.023],[.717,.017]],
        {x,steps:10,range:90})
    }
  }
  for(const d of [front-.039,back+.039])flight(face(f,a-.041,-d),b-a+.082)
  flight(face(f,b+.041,-front+.039,pi/2),back-front+.078)
}

// Honey-coloured architraves on both faces. Hinge the leaves right
// back into the chambers. Neither a jamb nor a lock crosses the opening.
function door(p,w,hinge,sliding){
  const high=1.925
  p.box(0,.009,0,w,.018,.18,oak)
  p.box(0,high+.024,0,w,.048,.165,cream)
  for(const k of sides){
    p.box(k*(w/2-.024),high/2,0,.048,high,.165,cream)
    for(const j of sides){
      p.box(k*w/2,.965,j*.091,.088,1.93,.024,cream)
      p.box(k*(w/2+.027),.965,j*.105,.012,1.93,.011,edge)
      p.box(k*w/2,.09,j*.101,.105,.18,.056,cream)
    }
    p.box(0,high+.052,k*.091,w+.107,.104,.028,cream)
    p.box(0,high+.078,k*.107,w+.107,.014,.015,edge)
  }
  // A straight track for the shallow service rooms leaves the passage
  // and the sink clear, even when both lights are being used.
  const span=sliding?w+.023:w-.103
  const q=sliding?face(p,-span,-.155):face(face(p,hinge*(w/2-.053),.097,hinge*pi/2),-hinge*span/2,0)
  if(sliding){
    p.box(-span/2,2.045,-.154,2*span,.042,.032,iron)
    for(const k of sides){
      const x=-span+k*span*.35
      p.box(x,1.97,-.154,.042,.159,.023,iron)
      p.cyl(x,2.05,-.17,.037,.037,.027,iron,12,0,pi/2)
      p.ball(x,2.05,-.189,.011,.011,.011,brass)
      p.box(-span/2+k*.813*span,2.048,-.11,.044,.067,.116,iron)
    }
  }
  q.box(0,.97,0,span,1.883,.027,oak)
  for(const k of sides){
    q.box(k*(span/2-.041),.97,0,.082,1.88,.048,edge)
    for(const y of [.109,.914,1.864])q.box(0,y,0,span-.08,y>1?.089:.145,.048,edge)
    for(const [y,h] of [[.512,.652],[1.404,.83]])for(const j of sides){
      q.box(k*(span/2-.097),y,j*.02,.028,h,.019,dark)
      q.box(0,y+h/2*k,j*.02,span-.168,.022,.018,dark)
    }
    q.box(-hinge*(span/2-.055),.92,.026*k,.051,.137,.008,iron)
    q.ball(-hinge*(span/2-.055),.942,.055*k,.029,.029,.035,brass)
    if(!sliding)q.cyl(hinge*span/2,.964+k*.692,0,.011,.011,.133,brass,10)
  }
}

// Set out the ceiling from the intersections of the common rafters,
// dormer roofs and flat collars. The valley moves as the pitch changes.
// Continue the partitions into this lining, even in the eaves cupboards.
const collar=2.575,knee=.284
function slopes(x){
  const south=x<2.191,m=(south?3.078:2.774)/2.635
  const near=Math.min(...dormers.map(a=>Math.abs(x-a)))
  return {m,hip:knee+(south?2.91:2.606)*(1-near/1.691)}
}
function height(x,d){
  const {m,hip}=slopes(x)
  return Math.min(collar,Math.max(knee+m*Math.min(d,5.27-d),d<2.635?hip:0))
}
function lining(f){
  for(const [a,b,r] of [[-5.69,2.191,2.91],[2.191,11.37,2.606]]){
    const {m}=slopes((a+b)/2),d=(collar-knee)/m
    const corner=1.691*(1-(collar-knee)/r)
    const knots=[a,b]
    for(const x of dormers)for(const k of sides)for(const u of [corner,1.691*(1-.244*m/r)]){
      const t=x+u*k
      if(t>a&&t<b)knots.push(t)
    }
    const colour=reliefColour(lime),angle=Math.atan(m)
    knots.sort((a,b)=>a-b)
    const rows=knots.map(x=>{
      const hip=slopes(x===b?x-.0001:x).hip
      const y=Math.min(collar-.001,Math.max(knee+.244*m,hip))
      return [[x,y,-.243],[x,y,-(y-knee)/m],[x,collar,-d]]
    })
    for(let i=1;i<rows.length;i++)for(let j=0;j<2;j++){
      const p=rows[i-1],q=rows[i],ring=([x,y,z],[u,v,w])=>[[x,y,z],[u,v,w],[u,v+.056,w],[x,y+.056,z]]
      loft(f,colour,[ring(p[j],p[j+1]),ring(q[j],q[j+1])],{smooth:false,caps:true})
    }
    f.box((a+b)/2,collar+.025,-2.635,b-a,.052,5.27-2*d+.016,lime)
    f.box((a+b)/2,(knee+collar)/2+.028,-5.27+d/2,b-a,.038,d/Math.cos(angle),lime,0,0,-angle)
    for(const t of [d,5.27-d]){
      f.box((a+b)/2,collar-.043,-t,b-a,.09,.103,oak)
      f.box((a+b)/2,collar-.088,-t,b-a,.024,.111,dark)
    }
  }
  for(const x of [-5.61,-1.91,1.798,3.236,5.41,6.43,8.752,11.24]){
    f.box(x,collar-.064,-2.635,.111,.131,1.424,oak)
    for(const k of sides)f.cyl(x,collar-.132,-2.635+k*.417,.015,.015,.011,iron,10)
  }
  for(const [i,x] of dormers.entries()){
    const w=i<2?1.582:1.629,h=i<2?1.235:1.121
    f.box(x,.544,-.294,w+.13,.063,.229,cream)
    for(const k of sides){
      f.box(x+k*(w/2+.026),.572+h/2,-.285,.052,h,.073,cream)
      f.box(x,.572+h/2+k*(h/2+.019),-.285,w+.145,.044,.079,cream)
    }
    halfCurtain(face(f,0,-.177),x,.59,w,i===2?.845:.51)
  }
  // Close the thin step where the ridges and the two rake lines meet.
  for(const side of sides){
    const ring=d=>{
      const z=side===1?-d:d-5.27
      const h=knee+d*2.774/2.635
      return [[2.167,h-.005,z],[2.223,h-.005,z],[2.223,h+.284,z],[2.167,h+.284,z]]
    }
    loft(f,reliefColour(lime),[ring(.24),ring(2.241)],{caps:true,smooth:false})
  }
}

function partitions(f){
  function wall(cross,[at,a,b,centre,width]){
    const p=cross?face(f,at,0,pi/2):face(f,0,-at)
    const atHead=v=>cross?height(at,v):height(v,at)
    function length(l,r,base=0){
      const cut=[l,r]
      if(cross){
        const {m,hip}=slopes(at),e=(collar-knee)/m
        for(const t of [(hip-knee)/m,e,5.27-e])if(t>l&&t<r&&t<5)cut.push(t)
      }else for(let v=l+.093;v<r;v+=.093)cut.push(v)
      cut.sort((x,y)=>x-y)
      const ring=v=>[[v,base,.063],[v,base,-.063],[v,atHead(v)+.043,-.063],[v,atHead(v)+.043,.063]]
      loft(p,reliefColour(lime),cut.map(ring),{smooth:false,caps:true})
      if(!base)for(const k of sides){
        p.box((l+r)/2,.07,k*.072,r-l,.14,.024,blue)
        p.box((l+r)/2,.145,k*.079,r-l,.017,.022,cream)
      }
    }
    if(!width)return length(a,b)
    length(a,centre-width/2)
    length(centre-width/2,centre+width/2,1.945)
    length(centre+width/2,b)
    door(face(p,centre,0,at===-1.91?pi:0),width,
      cross?(at<0?-1:1):centre<1?1:centre>5?1:-1,at===1.778)
  }
  for(const row of crossWalls)wall(true,row)
  for(const row of longWalls)wall(false,row)
}

// The quilt turns over both long sides, leaving the rail visible.
// The three narrow stripes are stitched over that same rolled edge.
export function bedstead(p,w,double){
  const tone=double?'#813c39':'#436064'
  for(const k of sides){
    const z=k*.953,high=k<0?1.223:.89
    for(const j of sides){
      const u=j*w/2
      if(k>0)p.box(u,.388,0,.042,.063,1.928,iron)
      p.cyl(u,high/2,z,.019,.019,high,iron,14)
      for(const h of [.04,.384,high-.095,high-.042])
        p.cyl(u,h,z,.025,.027,.031,brass,12)
      p.ball(u,high+.021,z,.043,.046,.043,brass)
      p.ball(u,.024,z,.024,.024,.024,iron)
    }
    for(const y of [.385,.541,high-.111])p.cyl(0,y,z,.014,.014,w,iron,12,pi/2)
    const n=double?11:9
    for(let i=1;i<n;i++){
      const x=w*(i/n-.5)
      p.cyl(x,(high+.281)/2,z,.008,.008,high-.5,iron,10)
      for(const h of [.545,high-.111])p.ball(x,h,z,.018,.019,.018,brass)
      if(i%2===1)p.cyl(x,high-.045,z,.019,.019,.023,brass,10)
    }
  }
  for(let i=0;i<16;i++)p.box(0,.404,(i-7.5)*.117,w,.024,.079,oak)
  p.box(0,.503,0,w-.041,.17,1.842,'#efe5cb')
  for(const k of double?sides:[0]){
    const x=k*w*.239
    p.ball(x,.642,-.668,w*(double?.239:.414),.095,.197,'#f5ead4')
    p.box(x,.625,-.666,w*(double?.464:.806),.022,.376,'#eee4ce')
  }
  const drape=(t,lift=0)=>samples(36,a=>{
    const side=2*a-1,s=Math.abs(side)
    const x=Math.min(1.012,s*1.25),drop=Math.max(0,s-.758)
    return [Math.sign(side)*(x*w/2+lift),.601+lift+.012*Math.sin(17*t+side*4)
      +.021*Math.cos(side*1.4)-.223*(drop/.242)**1.7,-.466+t*1.396]
  })
  loft(p,reliefColour(tone),samples(23,t=>drape(t)),{closed:false,range:95})
  for(const t of [.786,.816,.865])loft(p,reliefColour('#d2b084'),
    [drape(t,.004),drape(t+.013,.004)],{closed:false,range:95})
  loft(p,reliefColour('#f1e8d4'),[drape(0,.006),drape(.06,.013),drape(.107,.016),
    drape(.117,.005)],{closed:false,range:95})
}

export function rug(f,x,d,w,l,tone){
  f.box(x,.007,-d,w,.014,l,tone)
  for(const k of sides){
    for(const [a,v] of [[.031,.013],[.057,.007],[.093,.016]]){
      f.box(x+k*(w/2-a),.014,-d,v,.002,l-2*a,cream)
      f.box(x,.014,-d+k*(l/2-a),w-2*a,.002,v,cream)
    }
    for(let i=0;i<Math.round(w/.022);i++)
      f.box(x-w/2+i*.022+.009,.004,-d+k*(l/2+.018),.014,.007,.044,cream)
  }
  const n=Math.floor(l/.513)
  for(let i=0;i<n;i++){
    const p=face(f,x,-d+l*((i+.5)/n-.5),pi/4)
    for(const k of sides){
      p.box(k*.125,.015,0,.021,.002,.271,'#ae7848')
      p.box(0,.015,k*.125,.271,.002,.021,'#ae7848')
    }
    p.box(0,.015,0,.116,.002,.116,'#ceae74')
  }
}

function jug(p){
  revolve(p,china,[[0,.067],[.007,.072],[.036,.081],[.076,.088],[.152,.069],[.178,.053],
    [.207,.049],[.218,.062],[.224,.064],[.225,.061],[.206,.045],[.152,.063],[.107,.073]],{steps:24,caps:true,range:90})
  revolve(p,navy,[[.202,.052],[.207,.051],[.215,.061]],{steps:24,range:90})
  sweep(p,china,[[.055,.192,0],[.104,.201,0],[.127,.161,0],[.121,.111,0],[.078,.089,0]],
    samples(10,t=>[.011*Math.cos(t*pi*2),.011*Math.sin(t*pi*2)],true),{closed:true,range:90})
}

export function washstand(p,w){
  for(const k of sides)for(const j of sides){
    const x=k*(w/2-.059),z=j*.193
    p.ball(x,.044,z,.043,.044,.043,oak)
    p.box(x,.103,z,.058,.097,.058,dark)
  }
  p.box(0,.441,0,w-.044,.632,.443,oak)
  for(const y of [.213,.39,.563,.688]){
    const h=y<.41?.165:y<.6?.155:.078
    p.box(0,y,.228,w-.08,h,.037,edge)
    for(const k of sides){
      p.box(0,y+k*(h/2-.014),.251,w-.093,.011,.014,oak)
      p.cyl(k*w*.269,y,.26,.018,.012,.037,brass,10,0,pi/2)
      p.ball(k*w*.269,y,.28,.017,.016,.013,brass)
    }
  }
  p.box(0,.778,0,w,.042,.503,cream)
  p.box(0,.881,-.235,w,.169,.031,cream)
  p.box(0,.968,-.233,w,.018,.044,blue)
  revolve(p,china,[[.799,.098],[.815,.099],[.858,.152],[.882,.186],[.903,.191],[.908,.181],
    [.899,.174],[.838,.11],[.821,.085]],{x:-.119,z:.029,steps:32,caps:true})
  revolve(p,navy,[[.883,.187],[.889,.189]],{x:-.119,z:.029,steps:32})
  jug(placed(p,.202,-.024,0,.801))
}

function bedrooms(f){
  for(const [x,d,w] of beds)bedstead(face(f,x,-d),w,w>1.2)
  for(const [x,d,w] of chests)washstand(face(f,x,-d,-pi/2),w)
  rug(f,-3.257,1.987,.729,1.672,'#304b56')
  rug(f,-.347,1.313,.502,1.385,'#8f4235')
  const p=face(f,-3.558,-2.904)
  for(const k of sides)for(const j of sides)p.box(k*.175,.31,j*.167,.037,.62,.037,oak)
  for(const h of [.164,.62])p.box(0,h,0,.442,.035,.415,edge)
  revolve(p,bright,[[.64,.081],[.65,.091],[.667,.064],[.679,.018],[.767,.017],
    [.784,.034],[.798,.037],[.809,.018]],{steps:24,caps:true})
  p.cyl(0,.852,0,.016,.016,.108,cream,16)
  p.cyl(0,.909,0,.002,.002,.009,iron,8)
  picture(face(f,-5.608,-2.22,pi/2),0,1.549,0,2,.723,2.08)
  picture(face(f,-1.83,-1.789,pi/2),0,1.472,0,0,.632,1.96)
  gasPendant(f,-3.356,-2.579,collar,2.19)
  gasPendant(f,.493,-2.242,collar,2.174)
}

// Use the scale of a portable kitchener (UWE, Victorian & Edwardian
// Services), with an iron plate and a narrow side oven. Blue tile,
// enclosed firebox and plate rail after Holst Victorian House's range.
function kitchener(p){
  p.box(0,.015,0,1.096,.03,.702,'#615550')
  for(const k of sides)for(const j of sides){
    const x=k*.406,z=j*.193
    p.cyl(x,.098,z,.042,.027,.154,iron,8)
    p.box(x,.042,z,.086,.028,.089,dark)
  }
  p.box(0,.431,0,.948,.552,.503,iron)
  for(const y of [.184,.681,.714])p.box(0,y,0,.978,.021,.524,'#71665c')
  for(let i=-2;i<=2;i++)for(let j=0;j<(i===-2?2:3);j++)
    p.box(i*.151,.81+j*.151,-.294,.146,.146,.028,blue)
  p.box(0,.389,.261,.917,.408,.014,'#221d1a')
  for(const k of sides){
    p.box(.204+k*.207,.414,.279,.027,.431,.032,iron)
    p.box(.204,.414+k*.195,.279,.417,.032,.031,iron)
    p.box(.027,.416+k*.131,.296,.09,.034,.042,'#888078')
    p.cyl(k*.239,.731,0,.179,.179,.012,iron,24)
    p.cyl(k*.239,.738,0,.13,.13,.006,'#534a42',24)
  }
  p.box(.206,.416,.27,.317,.319,.019,iron)
  p.cyl(.321,.416,.331,.013,.013,.091,brass,12,0,pi/2)
  p.box(.368,.416,.361,.137,.027,.036,oak)
  for(let i=0;i<6;i++)p.cyl(-.226,.319+i*.05,.286,.011,.011,.347,iron,12,pi/2)
  for(const k of sides)p.box(-.226+k*.169,.425,.284,.03,.376,.036,iron)
  p.box(-.226,.243,.274,.36,.083,.049,'#4a4540')
  p.ball(-.226,.243,.303,.018,.018,.014,brass)
  p.cyl(-.194,.934,-.117,.071,.071,.461,iron,16)
  p.cyl(-.194,1.166,-.178,.074,.074,.267,iron,16,0,pi/2)
  for(const h of [.768,1.086])p.cyl(-.194,h,-.117,.082,.082,.046,'#514a46',16)
  kettle(p,.208,.741,.027,28,.19)
}

function kitchen(f){
  kitchener(face(f,2.627,-1.152,pi/2))
  const p=face(f,4.036,-.721,pi)
  for(const k of sides)for(const j of sides)p.box(k*.436,.421,j*.192,.048,.841,.048,oak)
  for(const y of [.231,.667])p.box(0,y,0,.955,.037,.473,edge)
  for(const k of sides){
    p.box(-.174+k*.266,.779,0,.032,.198,.486,cream)
    p.box(-.174,.779,k*.232,.508,.198,.034,cream)
  }
  p.box(-.174,.701,0,.53,.043,.458,cream)
  p.cyl(-.398,.723,0,.026,.026,.008,iron,12)
  for(let i=0;i<6;i++)p.box(.253,.81,(i-2.5)*.074,.279,.034,.066,edge)
  p.cyl(-.2,.526,-.227,.017,.017,1.043,brass,12)
  p.cyl(-.2,.979,-.123,.017,.017,.219,brass,12,0,pi/2)
  p.cyl(-.2,.973,-.026,.021,.021,.061,brass,12)
  p.cyl(-.2,1.017,-.125,.012,.012,.073,brass,10)
  p.cyl(-.2,1.054,-.125,.011,.011,.091,brass,10,pi/2)
  for(let i=0;i<4;i++)p.cyl(.303,.263+i*.046,.057,.089,.119,.043,cream,24)
  for(const x of [-.32,-.126,.05])jug(placed(p,x,.047,0,.25))
}

// A turned-over lip all round the oval and two bail handles on the
// ends. The little corner stand remains reachable from the threshold.
function washroom(f){
  const p=face(f,5.526,-.789)
  const trace=[[.003,.542,.221],[.019,.563,.244],[.059,.572,.243],[.439,.719,.327],
    [.464,.737,.341],[.472,.753,.347],[.486,.754,.345],[.497,.737,.34],
    [.484,.716,.327],[.446,.707,.316],[.067,.56,.233],[.031,.545,.219]]
  loft(p,tin,trace.map(([y,w,d])=>samples(56,t=>{
    const a=pi*2*t
    return [w*Math.sin(a),y+.097*Math.pow(Math.sin(a),6)*y,d*Math.cos(a)]
  },true)),{caps:true,range:90})
  for(const k of sides){
    for(const j of sides)p.ball(k*.688,.364,.069*j,.019,.014,.016,iron)
    sweep(p,reliefColour(iron),[[.678,.367,-.069],[.732,.345,-.068],[.741,.293,-.046],
      [.741,.293,.046],[.732,.345,.068],[.678,.367,.069]].map(([x,y,z])=>[k*x,y,z]),
      samples(10,t=>[.008*Math.cos(2*pi*t),.008*Math.sin(2*pi*t)],true),{closed:true,range:95})
  }
  const stand=face(f,4.901,-1.432,pi/2)
  for(const k of sides)for(const j of sides)stand.box(k*.183,.38,j*.138,.037,.76,.037,oak)
  stand.box(0,.778,0,.459,.041,.368,edge)
  revolve(stand,china,[[.799,.086],[.813,.091],[.856,.144],[.89,.162],[.899,.146],[.83,.08]],
    {steps:28,caps:true})
  stand.cyl(0,1.279,-.164,.012,.012,.424,brass,10,pi/2)
  for(const k of sides)stand.cyl(.201*k,1.279,-.19,.021,.021,.066,brass,10,0,pi/2)
  for(const k of sides)stand.box(0,1.117,-.164+k*.014,.231,.345,.011,cream)
  stand.box(0,.988,-.146,.231,.019,.016,blue)
}

function sitting(f){
  const p=face(f,9.466,-3.777)
  for(const k of sides)for(const j of sides){
    p.cyl(k*.836,.134,j*.268,.031,.052,.253,oak,12)
    p.ball(k*.836,.038,j*.268,.044,.037,.044,oak)
  }
  p.box(0,.258,0,1.87,.157,.722,dark)
  p.box(0,.318,.345,1.895,.04,.071,edge)
  const velvet='#526650'
  p.box(0,.563,-.312,1.827,.621,.111,oak)
  for(const k of sides){
    p.ball(k*.874,.479,0,.109,.199,.389,velvet)
    p.cyl(k*.877,.524,.009,.108,.108,.719,velvet,24,0,pi/2)
    p.ball(k*.877,.524,.374,.11,.11,.039,velvet)
    p.ball(k*.877,.524,.403,.036,.036,.019,brass)
  }
  for(let i=-1;i<=1;i++){
    const x=i*.535
    p.ball(x,.434,.035,.323,.113,.344,velvet)
    p.ball(x,.668,-.231,.354,.321,.126,velvet)
    for(const k of sides)for(const j of sides)p.ball(x+k*.122,.667+j*.104,-.122,.017,.017,.014,oak)
  }
  // Centre the register on the north breast shown on the plan.
  const q=face(f,11.019,-2.448,-pi/2)
  q.box(0,1.281,-.173,1.372,2.562,.405,lime)
  q.box(0,.029,0,1.516,.063,.555,'#73625a')
  q.box(0,.423,.043,.704,.741,.105,'#211d19')
  for(const k of sides){
    q.box(k*.515,.542,.077,.226,1.084,.191,oak)
    q.box(k*.513,.511,.18,.181,.816,.041,edge)
    q.box(k*.513,.082,.166,.251,.153,.102,dark)
    for(let i=0;i<5;i++)q.box(k*.349,.171+i*.136,.113,.133,.132,.061,blue)
    q.box(k*.244,.419,.121,.071,.723,.107,iron)
  }
  for(let i=0;i<6;i++)q.cyl(0,.177+i*.048,.199,.014,.014,.431,iron,12,pi/2)
  q.box(0,.905,.083,1.15,.163,.124,oak)
  for(const [y,w,d] of [[.998,1.302,.363],[1.037,1.41,.408],[1.081,1.452,.463]])
    q.box(0,y,.063,w,.047,d,edge)
  picture(q,0,1.689,.031,1,.802,2.117)
  teaTable(f,8.925,-1.486,0,0)
  rug(f,9.028,2.567,1.756,1.273,'#943e33')
  writingDesk(f,6.968,-3.736,pi/2)
  gasPendant(f,9.124,-2.392,collar,2.224)
}

export function sheafAttic(f){
  floorboards(f)
  lining(f)
  partitions(f)
  bedrooms(f)
  kitchen(f)
  washroom(f)
  sitting(f)
  gasPendant(f,4.098,-2.27,collar,2.201)
}
