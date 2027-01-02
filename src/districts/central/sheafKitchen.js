// Wheatsheaf, 1913. F.H. Benbow, Lion Brewery, 17 July 1956,
// Oxford 56/05436/A_H drawing 844549, upper plan as existing (south
// at left). Use the divided bar parlour, three yard doors, diagonal
// larder and old scullery. No 1956 lift, bar extension or new back
// windows. Fittings and finishes inferred. Compare UWE, Victorian &
// Edwardian Services §5 and North Lanarkshire's Coatbridge range,
// c.1900, for the hearth, wash-up and water services.
import {face,sides,pi} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {gasPendant,picture} from '../../architecture/sittingRoom.js'
import {pan} from '../../architecture/workshopStock.js'
import {kettle,coffeePot} from '../../architecture/copperware.js'
import {produce} from '../../architecture/foodDisplay.js'
import {plateStack,cheese} from './marketProvisions.js'
import {tankard} from '../../architecture/innFittings.js'
import {bottle,aleGlass} from '../../architecture/barStock.js'
import {brass,old,black,steel,elm,nut,ebony,finish,edge,frame,pipe,turned} from '../north/lambCabinet.js'
import {settleBack} from '../north/lambRooms.js'

const plaster=material('render','#e8d7b6'),mist=material('paint','#b5bc9c')
const cream=material('paint','#efe2c5'),green=material('paint','#355448')
const ivory=material('paint','#eee8d7'),blue=material('paint','#33676c')
const pine=material('wood','#c29360'),coal=material('iron','#272624')
const copper=material('brass','#b47245'),stone=material('ashlar','#948878')
const height=3.46,floor=.014

// An interior line runs between drawing coordinates [x, depth].
// Door stations are measured from its start along the actual splay.
function line(f,[x,d],[u,v]){
  return [face(f,x,-d,Math.atan2(v-d,u-x)),Math.hypot(u-x,v-d)]
}

function tiles(p,x,y,w,h,z){
  const n=Math.round(w/.1524),m=Math.round(h/.1524)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    p.box(x+(i+.5-n/2)*w/n,y+(j+.5)*h/m,z,w/n-.002,h/m-.002,.013,
      j===m-2?green:j===0?blue:ivory)
  p.box(x,y+h+.008,z,w,.023,.027,green)
  p.box(x,y+h+.025,z,w,.011,.017,ivory)
}

function partition(f,a,b,{thick=.107,door,finish=green}={}){
  const [p,w]=line(f,a,b),z=thick/2
  function wall(start,end){
    const l=end-start,x=start+l/2
    p.box(x,height/2,0,l,height,thick,plaster)
    p.obstacle(x,0,l,thick)
    for(const k of sides){
      p.box(x,.091,k*(z+.009),l,.182,.021,finish)
      p.box(x,.188,k*(z+.007),l,.015,.019,finish)
      p.box(x,.201,k*(z+.003),l,.009,.012,finish)
      p.box(x,height-.042,k*(z+.011),l,.084,.025,cream)
      p.cyl(x,height-.088,k*(z+.012),.012,.012,l,cream,12,pi/2)
    }
  }
  if(!door){wall(0,w);return}
  const [at,clear,swing]=door
  const r=clear/2,h=2.074,jamb=.042
  wall(0,at-r-jamb)
  wall(at+r+jamb,w)
  const g=face(p,at,0)
  g.box(0,(height+h)/2+.024,0,clear+2*jamb,height-h-.048,thick,plaster)
  g.box(0,h+.023,0,clear+2*jamb,.048,thick+.014,finish)
  for(const k of sides){
    g.box(k*(r+jamb/2),h/2,0,jamb,h,thick+.014,finish)
    g.box(0,h+.039,k*(z+.013),clear+.136,.071,.024,finish)
    for(const s of sides){
      g.box(s*(r+.035),h/2,k*(z+.013),.066,h+.014,.024,finish)
      g.cyl(s*(r+.058),h/2,k*(z+.024),.008,.008,h+.006,finish,10)
      g.box(s*(r+.033),.118,k*(z+.021),.076,.232,.033,finish)
    }
  }
  if(swing==null)return
  // Two pairs of sunk panels and a broad lock rail. Set against the
  // hinge stile so that the open leaf clears the return moulding.
  const hinge=face(g,-(r-.017),swing<0?z+.022:-z-.022,swing)
  const leaf=face(hinge,r-.018,0),u=clear-.035
  leaf.box(0,h/2+.005,0,u,h-.04,.028,finish)
  leaf.obstacle(0,0,u,.046)
  for(const k of sides){
    const q=face(leaf,0,0,k<0?pi:0)
    for(const s of sides){
      q.box(s*(u/2-.046),h/2+.005,.018,.092,h-.04,.016,finish)
      for(const [y,b] of [[.562,.755],[1.529,.858]])
        frame(q,s*(u/4-.025),y,.019,u/2-.151,b,finish,.023)
    }
    for(const [y,b] of [[.105,.16],[1.018,.124],[2.004,.103]])
      q.box(0,y,.019,u-.181,b,.018,finish)
    q.cyl(k*(u/2-.075),1.016,.031,.036,.036,.014,old,18,0,pi/2)
    q.ball(k*(u/2-.075),1.016,.071,.032,.032,.045,ebony)
    for(const y of [.26,1.838])
      hinge.cyl(0,y+.022*k,-.017,.009,.009,.043,old,12)
  }
}

function quarry(f,x1,x2){
  const n=Math.ceil((x2-x1)/.153),m=30,w=(x2-x1)/n,d=4.52/m
  const clay=['#a8573a','#a45238','#994e35','#ab5c43'].map(c=>material('paint',c))
  f.box((x1+x2)/2,.004,-2.64,x2-x1,.008,4.52,stone)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const colour=i===1||i===n-2||j===1||j===m-2?coal:clay[(3*i+2*j+i*j)%4]
    f.box(x1+(i+.5)*w,.01,-.38-(j+.5)*d,w-.003,.008,d-.003,colour)
  }
}

// Glazed borrowed light between scullery and gentlemen's convenience.
// The small opening into the kitchen has a separate larder to its left.
function plan(f){
  quarry(f,-15.068,-7.56)
  partition(f,[-12.038,.38],[-12.038,4.90],{door:[3.401,.913]})
  partition(f,[-10.741,.38],[-10.741,2.329])
  partition(f,[-12.038,2.30],[-10.741,2.30])
  partition(f,[-10.727,1.765],[-10.044,2.397],{door:[.46,.71,0]})
  partition(f,[-10.106,.38],[-10.106,.94])
  partition(f,[-10.106,.94],[-9.311,1.637])
  partition(f,[-9.311,1.637],[-10.048,2.381],{thick:.068})
  partition(f,[-9.311,1.637],[-8.515,2.411],{door:[.549,.924]})
  partition(f,[-8.542,2.39],[-7.568,2.39])
  partition(f,[-7.568,.38],[-7.568,4.9],{thick:.219,door:[1.213,.968,-pi/2],finish:nut})
  partition(f,[-4.174,.38],[-4.174,3.47],{thick:.148,finish:nut})
  const s=face(f,-13.58,-2.30)
  for(const [y,h] of [[.812,1.624],[3.027,.866]])s.box(0,y,0,2.978,h,.101,plaster)
  s.obstacle(0,0,2.978,.101)
  for(let i=-1;i<=1;i++){
    s.box(.954*i,2.108,0,.94,.961,.012,mist)
    for(const k of sides)frame(s,.954*i,2.108,.016*k,.866,.899,green,.022)
  }
  for(const x of [-1.444,-.477,.477,1.444])s.box(x,2.109,0,.053,.974,.104,green)
  for(const y of [1.622,2.59])s.box(0,y,0,2.972,.059,.128,green)
  for(const [x,d] of [[-13.53,3.42],[-9.962,3.29],[-5.928,2.34],[-13.58,1.25],[-11.4,1.22]])
    gasPendant(f,x,-d,height,2.51)
}

// Two air spaces between the hot plate and the timber shelf. The
// fender runs between the two outer cheek pieces. Pull up the short
// centre flap to clear the basket without moving the copper kettle.
function cooking(p){
  const h=.843
  p.obstacle(0,.416,2.04,.832)
  p.box(0,.041,.449,2.235,.061,.898,stone)
  p.box(0,2.567,.214,2.038,height-1.674,.428,plaster)
  p.box(0,1.947,.422,2.114,.101,.082,nut)
  p.box(0,2.048,.516,2.227,.089,.207,pine)
  edge(p,0,1.976,.61,2.221,nut)
  for(const k of sides){
    p.box(k*.903,.873,.21,.233,1.609,.42,plaster)
    p.box(k*.905,1.813,.44,.127,.275,.047,nut)
    p.beam(k*.905,1.743,.441,k*.905,2.012,.585,.079,nut)
    tiles(face(p,k*.788,.218,-k*pi/2),0,.069,.424,1.606,0)
    tiles(p,k*.902,.069,.219,1.606,.422)
  }
  p.box(0,1.364,.023,1.569,.65,.046,black)
  p.box(0,.394,.298,1.533,.633,.596,coal)
  p.box(0,.115,.341,1.564,.096,.682,black)
  p.box(0,.741,.363,1.583,.117,.726,black)
  p.box(0,h-.024,.363,1.609,.048,.74,coal)
  p.box(0,h-.022,.727,1.61,.042,.017,steel)
  p.box(0,.935,.075,1.558,.186,.142,black)
  for(const y of [.87,.982,1.03])p.box(0,y,.154,1.561,.011,.022,steel)
  for(const k of sides){
    const x=.499*k
    p.box(x,.424,.612,.527,.487,.047,black)
    frame(p,x,.424,.638,.451,.413,steel,.014)
    frame(p,x,.424,.641,.396,.348,coal,.024)
    p.box(x,.423,.663,.24,.036,.023,coal)
    p.ball(x-k*.179,.434,.672,.025,.027,.043,brass)
    p.box(x-k*.206,.434,.652,.094,.023,.015,steel)
    for(const y of [.261,.59]){
      p.box(x+k*.23,y,.642,.09,.039,.017,black)
      p.cyl(x+k*.252,y,.674,.013,.013,.075,steel,10)
      p.ball(x+k*.225,y,.659,.008,.008,.007,steel)
    }
    for(const j of [0,1,2]){
      const r=.166-.042*j
      p.cyl(x*.812,h+.001+j*.002,.441,r,r,.003,steel,28)
      p.cyl(x*.812,h+.003+j*.002,.441,r-.006,r-.006,.002,black,28)
    }
    for(const a of [.744,.201]){
      p.cyl(k*a,.761,.782,.016,.016,.133,brass,12,0,pi/2)
      p.ball(k*a,.761,.841,.026,.026,.024,old)
    }
    p.box(k*.175,.401,.662,.041,.426,.09,black)
  }
  p.cyl(0,.761,.837,.014,.014,1.622,steel,16,pi/2)
  for(let i=0;i<15;i++)
    p.ball(.091*(i%3-1),.285+.067*Math.floor(i/3),.61,.057,.054,.056,i%4?black:'#943f21')
  for(let i=0;i<5;i++)p.cyl(0,.281+.066*i,.688,.011,.011,.319,steel,10,pi/2)
  p.box(0,.211,.651,.321,.072,.091,black)
  p.ball(0,.209,.714,.034,.019,.03,old)
  p.box(0,.622,.657,.323,.051,.072,steel)
  p.cyl(0,1.212,.115,.092,.116,.367,black,20)
  p.cyl(0,1.512,.099,.096,.094,.371,coal,20)
  for(const y of [1.047,1.342,1.547])p.cyl(0,y,.113,.104,.106,.034,steel,20)
  for(const k of sides){
    p.box(.434*k,1.207,.054,.262,.103,.023,coal)
    frame(p,.434*k,1.207,.062,.241,.088,steel,.009)
    p.cyl(.434*k,1.207,.083,.013,.013,.056,brass,12,0,pi/2)
    p.ball(.434*k,1.207,.114,.023,.023,.021,old)
  }
  for(const [r,h,c] of [[.074,.633,old],[.061,.644,ivory]])
    p.cyl(.499,.532,h,r,r,.028,c,24,0,pi/2)
  for(let i=-4;i<=4;i++){
    const a=.436*i
    p.box(.499+.049*Math.sin(a),.532+.049*Math.cos(a),.659,.004,.011,.004,coal,0,-a)
  }
  p.beam(.499,.532,.662,.521,.568,.662,.004,black)
  kettle(p,-.389,h+.009,.455,32,-.46)
  pan(p,.411,h+.009,.438,1)
  for(const i of [-1,0,1])jar(p,i*.172,2.093,.517,i<0)
}

function jar(p,x,y,z,dark=false){
  const colour=dark?elm:ivory
  turned(p,x,y,z,colour,[[0,.048],[.008,.056],[.13,.058],[.149,.053],
    [.151,.059],[.163,.059],[.166,.051],[.176,.049],[.179,.017]])
  for(const h of [.024,.124])p.cyl(x,y+h,z,.059,.059,.006,blue,16)
  p.ball(x,y+.184,z,.014,.015,.014,dark?ebony:blue)
}

function tap(p,x,y,z){
  p.cyl(x,y,z+.017,.037,.037,.043,brass,16,0,pi/2)
  pipe(p,[[x,y,z+.03],[x,y,z+.171],[x,y-.014,z+.199],[x,y-.034,z+.211],
    [x,y-.092,z+.211]],.016,old,[1,0,0])
  turned(p,x,y-.021,z+.092,brass,[[0,.018],[.022,.024],[.052,.021],[.061,.027],
    [.077,.024],[.089,.016],[.133,.009]])
  p.cyl(x,y+.115,z+.092,.009,.009,.106,brass,12,pi/2)
  for(const k of sides)p.ball(x+k*.05,y+.115,z+.092,.014,.016,.016,old)
  p.cyl(x,y-.091,z+.211,.022,.024,.026,brass,14)
}

// Glazed fireclay basin, including the return of the rim into the
// hollow and the fall to a small brass strainer. The outlet turns in
// a lead trap to the service wall, behind the hardwood bearers.
function sink(p,w,d,y){
  const ring=(h,r)=>samples(40,t=>{
    const angle=t*2*pi,corner=v=>Math.sign(v)*Math.abs(v)**.263
    return [corner(Math.sin(angle))*(w/2-r),y+h,d/2+corner(Math.cos(angle))*(d/2-r)]
  },true)
  loft(p,finish(ivory),[[-.21,.034],[-.194,.014],[-.022,0],[0,.004],[.006,.01],
    [.007,.031],[0,.042],[-.145,.054],[-.16,.074],[-.167,.111]].map(a=>ring(...a)),
    {range:95,caps:true})
  p.cyl(0,y-.164,d/2,.031,.031,.009,brass,20)
  for(let i=-2;i<=2;i++)p.box(.009*i,y-.159,d/2,.004,.003,.046-.008*Math.abs(i),black)
  const x=d/2
  pipe(p,[[0,y-.204,x],[0,y-.374,x],[0,y-.411,x-.036],[0,y-.411,x-.091],
    [0,y-.385,x-.114],[0,y-.338,x-.114],[0,y-.308,x-.139],[0,y-.308,.012]],.023,steel,[1,0,0])
  for(const k of sides){
    p.box(k*w*.33,(y-.208)/2,d*.74,.055,y-.208,.055,green)
    p.box(k*w*.33,y-.232,d/2,.067,.046,d*.92,green)
  }
  p.obstacle(0,d/2,w,d)
  tap(p,.047,y+.224,.028)
  p.cyl(.047,(y+.225)/2,.026,.015,.015,y+.225,copper,12)
  for(const h of [.234,.731])p.cyl(.047,h,.026,.022,.022,.032,old,12)
}

function washUp(p){
  tiles(p,0,.015,2.893,1.686,.007)
  sink(face(p,-.37,.027),1.064,.618,.822)
  const q=face(p,.737,0)
  for(const k of sides){
    q.box(.434*k,.402,.553,.066,.78,.064,pine)
    q.box(.434*k,.741,.316,.067,.109,.56,pine)
    q.beam(.434*k,.41,.553,.434*k,.719,.084,.047,elm)
  }
  q.box(0,.868,.064,.978,.04,.027,green)
  q.box(0,.808,.345,1.09,.052,.598,pine,0,.017)
  for(let i=0;i<9;i++)q.box(0,.838,.097+i*.062,1.062,.016,.038,pine,0,.017)
  q.obstacle(0,.349,1.031,.602)
  // The slatted rack straddles the washing board with a plate
  // between consecutive pegs. Water drops back onto the channels.
  for(const k of sides){
    q.box(k*.516,1.424,.223,.039,.59,.382,green)
    q.beam(k*.516,.93,.041,k*.516,1.171,.381,.063,green)
    q.box(0,1.137,.222+k*.129,1.038,.048,.04,pine)
    q.box(0,1.527,.222+k*.148,1.038,.029,.039,green)
  }
  q.box(0,1.713,.229,1.102,.046,.422,pine)
  for(let i=0;i<=16;i++){
    const x=.06*(i-8)
    q.cyl(x,1.338,.351,.007,.007,.382,pine,10)
    if(i>0&&i<10){
      q.cyl(x-.032,1.257,.217,.156,.141,.026,ivory,24,pi/2)
      q.cyl(x-.047,1.257,.217,.143,.145,.006,blue,24,pi/2)
    }
  }
  plateStack(q,-.19,.85,.321,3)
  pan(q,.249,.855,.314,0)
  coffeePot(q,.257,1.737,.194,.281,-.36)
  for(const i of [-2,-1,0])jar(q,i*.163,1.737,.224)
}

// A roller towel over the deal draining bench. The two unequal leaves
// turn over the rail, with narrow blue stripes carried around the fold.
function sculleryBench(p){
  p.box(0,.797,.323,1.462,.072,.629,pine)
  p.obstacle(0,.315,1.462,.63)
  for(const k of sides){
    p.box(0,.712,.32+k*.256,1.316,.113,.032,elm)
    for(const j of sides){
      p.box(k*.62,.392,.32+j*.228,.07,.752,.073,pine)
      p.box(k*.62,.048,.32+j*.228,.084,.064,.082,black)
    }
    p.box(.319+k*.321,1.806,.086,.037,.158,.154,green)
    p.ball(.319+k*.321,1.818,.164,.013,.016,.013,old)
  }
  for(let i=0;i<6;i++)p.box(0,.197,.089+i*.091,1.331,.029,.078,pine)
  produce(p,-.291,.215,.322,1,true,'#718038')
  produce(p,.296,.215,.322,2,false,'#a64b2a')
  p.cyl(.319,1.818,.116,.027,.027,.626,pine,16,pi/2)
  const cloth=(a,b,n,c,off)=>{
    const path=[[1.231,.081],[1.683,.085],...samples(9,t=>[
      1.818+.031*Math.sin(pi*t),.116-.031*Math.cos(pi*t)]),[1.641,.15],[1.087,.163]]
    loft(p,finish(c),path.map(([y,z])=>samples(n,t=>{
      const x=a+(b-a)*t,s=Math.max(0,1.817-y)
      return [x,y+s*.009*Math.sin(46*x),z+off+s*.022*Math.sin(64*x)]
    })),{closed:false,range:95})
  }
  cloth(.091,.545,36,ivory,0)
  for(const x of [.121,.134,.501,.514])cloth(x,x+.006,1,blue,.002)
  for(const k of sides){
    const x=-.384+k*.119
    turned(p,x,.834,.303,ivory,[[0,.067],[.014,.073],[.077,.106],[.081,.111],
      [.088,.112],[.089,.103],[.077,.096],[.018,.057]],22)
    p.cyl(x,.911,.303,.108,.106,.005,blue,24)
  }
}

function closet(p){
  // Waste-preventing cistern on two angle brackets. Keep the wood
  // pull at shoulder height and to one side of the descending pipe.
  p.box(0,2.073,.161,.613,.381,.293,green)
  frame(p,0,2.07,.314,.513,.263,old,.014)
  p.box(0,2.276,.162,.637,.037,.319,ebony)
  for(const k of sides){
    p.box(k*.243,1.872,.169,.029,.025,.313,black)
    p.beam(k*.243,1.655,.02,k*.243,1.872,.283,.024,black)
  }
  pipe(p,[[0,1.894,.167],[0,.424,.167],[0,.389,.192],[0,.389,.316]],
    .019,steel,[1,0,0])
  for(const h of [.474,1.64,1.864])p.cyl(0,h,.167,.027,.027,.043,brass,14)
  p.cyl(.262,2.209,.36,.008,.008,.233,brass,10,pi/2)
  p.cyl(.271,2.209,.31,.013,.013,.109,old,12,0,pi/2)
  for(let i=0;i<34;i++)p.ball(.366,2.19-i*.021,.361,.005,.012,.005,old)
  turned(p,.366,1.341,.361,nut,[[0,.019],[.016,.028],[.035,.028],[.093,.015],[.144,.018]])
  const ring=(y,w,d)=>samples(34,t=>[w*Math.sin(t*2*pi),y,.456+d*Math.cos(t*2*pi)],true)
  loft(p,finish(ivory),[[floor,.16,.202],[.051,.16,.204],[.066,.135,.172],
    [.155,.125,.154],[.331,.185,.249],[.354,.198,.252],[.392,.195,.25],
    [.398,.159,.206],[.33,.152,.196],[.131,.069,.102]].map(a=>ring(...a)),{range:95,caps:true})
  loft(p,finish(nut),[[.413,.199,.256],[.438,.202,.261],[.449,.194,.255],
    [.45,.131,.191],[.438,.123,.187],[.409,.127,.19],[.413,.199,.256]].map(a=>ring(...a)),{range:95})
  for(const k of sides)p.cyl(k*.085,.418,.23,.011,.011,.092,brass,12,pi/2)
  p.obstacle(0,.439,.398,.548)
}

function conveniences(f){
  const women=face(f,-11.4,-2.24),men=face(f,-12.106,-1.574,-pi/2)
  tiles(women,0,floor,1.163,1.511,.012)
  tiles(men,0,floor,1.316,1.512,.012)
  closet(women)
  closet(men)
  // Gents' screen between the entrance and the open stall.
  const p=face(f,-14.6,-1.371,pi/2)
  tiles(face(f,-15.057,-1.371,pi/2),0,floor,1.727,1.873,.006)
  p.box(0,.183,-.246,1.327,.341,.39,ivory)
  p.box(0,.413,-.061,1.327,.128,.052,ivory)
  for(const k of sides)p.box(.652*k,.417,-.228,.033,.136,.394,ivory)
  p.obstacle(0,-.246,1.31,.409)
  p.cyl(0,1.502,-.388,.019,.019,1.31,brass,12,pi/2)
  p.cyl(.553,.767,-.381,.012,.012,1.47,copper,12)
  p.box(0,.894,-.184,.043,1.763,.511,stone)
  tiles(face(f,-13.598,-2.244),0,floor,2.949,1.526,.009)
  sink(face(f,-13.445,-2.233),.62,.386,.827)
}

function dresser(p){
  p.box(0,.431,.275,1.513,.759,.521,green)
  p.box(0,.082,.282,1.57,.149,.56,nut)
  p.box(0,.829,.329,1.613,.064,.648,pine)
  p.obstacle(0,.323,1.606,.639)
  for(const k of sides){
    p.box(.381*k,.423,.551,.747,.541,.038,mist)
    frame(p,.381*k,.424,.573,.641,.428,green,.024)
    p.box(.381*k,.744,.554,.747,.087,.041,mist)
    for(const y of [.744,.547])p.ball(k*(y>.6?.381:.077),y,.598,.019,.02,.027,old)
    for(const y of [.215,.624])p.box(.724*k,y,.574,.053,.026,.009,black)
    p.box(.738*k,1.594,.135,.044,1.48,.271,green)
    for(const h of [1.371,1.812,2.23])p.beam(.703*k,h-.137,.019,.703*k,h,.212,.029,green)
  }
  for(const h of [1.371,1.812,2.23]){
    p.box(0,h,.134,1.563,.04,.273,pine)
    edge(p,0,h-.028,.273,1.56,elm)
  }
  for(let i=-2;i<=2;i++)bottle(p,.136*i+.344,2.25,.124,i+3)
  for(let i=-3;i<=3;i++)jar(p,i*.187,1.832,.13,i%2===0)
  for(const x of [-.45,0,.47])pan(p,x,1.391,.138,x?0:1)
  p.box(-.352,.885,.406,.561,.048,.396,pine)
  cheese(p,-.337,.909,.415,0)
  plateStack(p,.476,.861,.328,4)
  p.box(.048,.878,.381,.048,.018,.241,steel,.16)
  p.box(.074,.883,.534,.038,.029,.132,ebony,.16)
}

function parlour(f){
  const p=face(f,-5.015,-.388,pi)
  p.box(0,.395,.288,1.416,.058,.543,nut)
  p.box(0,.207,.478,1.382,.353,.063,ebony)
  p.box(0,.207,.099,1.382,.393,.054,nut)
  p.obstacle(0,.286,1.416,.541)
  for(const k of sides){
    p.box(k*.346,.442,.304,.687,.041,.476,green)
    frame(p,k*.342,.22,.511,.563,.219,nut,.019)
    for(let i=-7;i<=7;i++)p.ball(k*.346+i*.041,.441,.543,.005,.005,.005,old)
  }
  settleBack(p,1.392)
  const t=face(p,0,.912)
  t.obstacle(0,0,1.225,.582)
  t.box(0,.732,0,1.227,.068,.586,elm)
  for(const k of sides){
    const x=.373*k
    t.box(x,.039,0,.082,.065,.514,black)
    turned(t,x,.057,0,black,[[0,.048],[.037,.071],[.052,.043],[.143,.041],[.162,.052],
      [.176,.029],[.442,.028],[.502,.047],[.558,.048],[.629,.126],[.649,.126]])
    for(const j of sides)t.ball(x,.069,j*.205,.017,.018,.017,steel)
    edge(t,0,.71,k*.291,1.221,nut)
  }
  t.cyl(0,.177,0,.023,.023,.733,black,12,pi/2)
  aleGlass(t,.17,.766,.038,.61)
  tankard(t,-.328,.766,-.09,true,.4)
  const q=face(f,-4.249,-1.965,-pi/2)
  for(let i=-2;i<=2;i++){
    q.box(.601*i,.58,.023,.599,1.08,.039,nut)
    frame(q,.601*i,.581,.044,.486,.914,elm,.026)
  }
  edge(q,0,1.132,.06,3.019,nut)
  q.box(0,2.597,.031,3.012,.039,.052,nut)
  picture(q,0,1.845,.005,2,1.188,2.594)
  // A narrow return to the left of the keeper's route. Leave the
  // whole opening from 3.51 to 4.48 and the turn behind it clear.
  const b=face(f,-7.443,-3.605,pi/2)
  b.box(0,.493,.215,1.833,.945,.431,ebony)
  b.box(0,.979,.254,1.929,.062,.507,nut)
  b.obstacle(0,.244,1.915,.471)
  for(const i of [-1,0,1]){
    const x=i*.599
    b.box(x,.494,.449,.594,.817,.041,nut)
    frame(b,x,.495,.471,.463,.637,elm,.029)
    b.ball(x+.191,.746,.502,.019,.019,.039,brass)
    plateStack(b,x,1.01,.194,3+i)
  }
  for(let i=0;i<5;i++)aleGlass(b,-.396+i*.167,1.01,.411,0)
  picture(b,0,1.943,0,3,1.206)
  b.box(0,2.635,.031,2.325,.047,.057,nut)
  const back=face(f,-5.761,-4.89)
  back.box(0,.567,.027,3.329,1.134,.054,nut)
  for(let i=-2;i<=2;i++)frame(back,i*.651,.605,.059,.535,.844,elm,.025)
  back.box(0,1.139,.065,3.329,.054,.08,nut)
  edge(back,0,1.062,.093,3.329,elm)
  back.box(0,.071,.072,3.329,.14,.039,ebony)
  back.box(0,1.717,.037,2.091,.181,.066,nut)
  edge(back,0,1.769,.072,2.091,elm)
  for(let i=-2;i<=2;i++){
    const x=i*.407
    back.cyl(x,1.712,.081,.038,.038,.014,old,12,0,pi/2)
    for(const [h,d] of [[.094,.092],[-.037,.122]]){
      pipe(back,[[x,1.712,.079],[x,1.7+h,.124],[x,1.716+h,d+.051],
        [x,1.741+h,d+.056]],.009,brass,[1,0,0])
      back.ball(x,1.741+h,d+.056,.014,.014,.014,old)
    }
  }
}

export function sheafKitchen(f){
  plan(f)
  conveniences(f)
  cooking(face(f,-9.676,-4.893))
  dresser(face(f,-7.691,-3.516,-pi/2))
  washUp(face(f,-13.557,-4.895))
  sculleryBench(face(f,-15.047,-3.298,pi/2))
  const l=face(f,-10.655,-1.215,pi/2)
  for(const y of [.422,.964,1.421,1.877]){
    l.box(0,y,.172,.902,.037,.344,pine)
    for(const k of sides)l.beam(.342*k,y-.208,.012,.342*k,y,.316,.032,green)
    for(const i of [-1,0,1])jar(l,i*.222,y+.018,.143,i<0)
  }
  produce(f,-10.29,floor,-1.683,0,false,'#b88a3d')
  parlour(f)
}
