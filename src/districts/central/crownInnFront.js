// The long view from the covered passage is almost tangent to this face.
// Carry the putty, sill throat and lead cap round both short ends.
import {face,pi,sides} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {brass,old,black,ebony,nut,elm,pipe,frame,edge,finish} from '../north/lambCabinet.js'
import {bay,span,projection,rise,entry,westDoor,step} from '../../survey/crownInn.js'

const ivy=material('paint','#17463c'),dark=material('paint','#102e2a')
const green=material('paint','#386053'),cream=material('paint','#f5e2bc')
const putty=material('paint','#d6c591'),gold='#efca7d',lead=material('lead','#64686a')
const stone=material('weatheredAshlar','#c3af91'),sill=rise+.751,head=2.839,rail=2.283

function screw(f,x,y,z){
  f.cyl(x,y,z,.005,.006,.004,brass,10,0,pi/2)
  f.box(x,y,z+.002,.008,.0015,.002,black,0,.63)
}

// Lead surrounds a small amber quarry in each corner of the hopper.
// Clear central sheet, with a pair of narrow ground lines just inside
// the putty. The thumb catch and two stay chains are on the room side.
function hopper(p,w,top){
  const y=(rail+top)/2,h=top-rail-.08
  for(const k of sides){
    const x=k*(w/2-.102)
    p.box(x,y,-.125,.009,h,.013,lead)
    for(const j of sides){
      const v=y+j*(h/2-.071)
      p.box(k*(w/2-.067),v,-.125,.069,.009,.013,lead)
      p.box(k*(w/2-.066),v+j*.036,-.125,.06,.061,.007,k===j?old:green)
      p.ball(x,v,-.116,.009,.009,.005,lead)
    }
    p.box(k*(w/2-.061),rail+.056,-.177,.049,.081,.011,old)
    p.cyl(k*(w/2-.061),rail+.038,-.186,.009,.009,.069,brass,10,pi/2)
    const a=k*(w/2-.041)
    pipe(p,[[a,y+.11,-.181],[a,y-.007,-.215],[a,y-.093,-.212],[a,y-.141,-.189]],.004,old,[1,0,0])
  }
  p.box(0,y,-.125,w-.2,.01,.014,lead)
  p.box(0,top-.05,-.176,.038,.079,.016,old)
  p.cyl(0,top-.082,-.199,.009,.009,.058,brass,10,0,pi/2)
  p.ball(0,top-.093,-.228,.017,.031,.009,brass)
}

function lights(wall,id,x,width,count,projected=false,lace=false){
  const bottom=projected?sill:sill+.129,top=projected?head:head-.162
  const h=top-bottom,y=bottom+h/2,c=projected?ivy:cream
  wall.opening({id,kind:'fixed',x,y,width,height:h,lights:count,rows:2,trim:c},()=>{
    const f=face(wall,x,0),p=retain(f,'crown-light'),d=projected?.23:.3
    for(const k of sides){
      p.box(k*(width/2-.019),y,-.122,.044,h,.161,c)
      p.box(k*(width/2+.006),y,-d+.002,.092,h+.108,.053,ebony)
      p.box(0,y+k*(h/2-.021),-.129,width,.052,.167,c)
      p.box(0,y+k*(h/2+.004),-d,width+.11,.076,.058,nut)
      clearPane(face(f,0,-.13+.13*k,k<0?pi:0),0,y,width-.074,h-.077)
    }
    const w=(width-.068)/count,b=bottom+.045,t=top-.045
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*w
      if(i){
        p.box(u-w/2,y,-.113,.064,h,.19,c)
        p.box(u-w/2,y,-.016,.041,h,.018,projected?green:putty)
        p.cyl(u-w/2,y,-.003,.008,.008,h,cream,10)
      }
      for(const [lo,hi] of [[b,rail-.031],[rail+.034,t]]){
        const v=(lo+hi)/2
        for(const k of sides){
          p.box(u+k*(w/2-.017),v,-.133,.036,hi-lo,.084,c)
          p.box(u,v+k*((hi-lo)/2-.016),-.133,w,.036,.084,c)
        }
        frame(f,u,v,-.112,w-.086,hi-lo-.083,projected?putty:cream,.011)
        frame(face(f,u,-.143,pi),0,v,0,w-.081,hi-lo-.08,nut,.009)
      }
      hopper(face(f,u,0),w,t)
      if(projected){
        for(const k of sides)for(const r of [.068,.08]){
          p.box(u+k*(w/2-r),(b+rail)/2,-.127,.003,rail-b-2*r,.002,cream)
          p.box(u,(b+rail)/2+k*((rail-b)/2-r),-.127,w-2*r,.003,.002,cream)
        }
      }
    }
    p.box(0,rail,-.115,width,.069,.149,c)
    edge(f,0,rail-.027,-.048,width,c)
    p.box(0,bottom-.019,-d+.035,width+.126,.042,.299,nut)
    p.cyl(0,bottom-.026,-d-.114,.016,.016,width+.126,elm,12,pi/2)
    if(lace)halfCurtain(face(f,0,-.079),0,bottom+.014,width-.111,.426)
    if(!projected){
      course(f,reliefColour(stone),[[-width/2-.094,bottom-.099,0],[width/2+.094,bottom-.099,0]],
        profile(-.107).projection(.19).drip(.015,.006).projection(.025)
          .fillet(.066).weather(.116,.025).points)
      f.box(0,top+.075,-.012,width+.36,.151,.174,cream)
      for(const k of sides)f.box(k*(width/2+.093),top+.061,.077,.011,.116,.009,putty)
    }
  })
}

function post(f,x){
  const p=retain(face(f,x,0),'crown-bar-post')
  p.box(0,1.52,.044,.148,2.897,.144,ivy)
  for(const [y,h,w,d,c] of [[.26,.409,.194,.164,dark],[.501,.075,.213,.191,green],
    [.574,.073,.178,.16,ivy],[2.598,.131,.176,.17,green],[2.702,.079,.201,.18,ivy],
    [2.764,.046,.238,.236,green],[2.816,.063,.254,.256,dark]])
    p.box(0,y,d/2-.008,w,h,d,c)
  for(const y of [.47,.598,2.511,2.723])edge(p,0,y,.132,.183,ivy)
  for(const k of [-1,0,1]){
    const u=k*.034
    p.cyl(u,1.562,.116,.008,.008,1.753,green,10)
    for(const j of sides)p.ball(u,1.562+j*.882,.116,.008,.014,.008,green)
  }
  for(const k of sides){
    p.box(k*.063,1.562,.118,.005,1.858,.004,old)
    for(const [y,z] of [[.359,.157],[.527,.184],[2.68,.173]])screw(p,k*.061,y,z)
    // A pair of small console cheeks carry the cornice out over
    // the face of the shaft. A brass pin passes through both eyes.
    const q=face(p,k*.059,0)
    pipe(q,[[0,2.572,.118],[0,2.599,.166],[0,2.671,.181],[0,2.754,.227],
      [0,2.773,.277],[0,2.753,.296],[0,2.728,.271]],.016,ivy,[1,0,0])
  }
  p.cyl(0,2.747,.267,.009,.009,.154,brass,10,pi/2)
}

// One mitred run for all three sides. Keep the drip beyond the
// panelling below it, with a small upstand against the plaster.
function cap(g){
  const a=span/2
  function wrap(y,c,section){
    course(g,finish(c),[[-a,y,-projection],[-a,y,0],[a,y,0],[a,y,-projection]],section.points)
  }
  wrap(sill-.125,ivy,profile(-.092).projection(.18).drip(.02,.007).projection(.036)
    .fillet(.014).ovolo(.011,.019).fillet(.024).weather(.132,.045).fillet(.023))
  wrap(2.826,dark,profile(-.043).projection(.104).ovolo(.053,.041).fillet(.021)
    .projection(.019).cymaRecta(.067,.082).fillet(.034).projection(.093).fillet(.047))
  wrap(2.877,old,profile(.115).projection(.024).fillet(.008))
  wrap(3.056,ivy,profile(-.032).projection(.32).fillet(.143))
  wrap(3.197,green,profile(-.045).projection(.339).ovolo(.018,.024).fillet(.021))
  wrap(3.237,lead,profile(.241).projection(.092).fillet(.033).astragal(.007).weather(.07,.006))
  g.box(0,3.122,-.486,span+.28,.198,1.536,ivy)
  g.box(0,3.277,-.458,span+.574,.073,1.521,lead,0,0,.043)
  for(let i=-4;i<=4;i++){
    g.cyl(.783*i,3.318,-.457,.019,.019,1.506,lead,12,0,pi/2+.043)
    g.box(.783*i,3.36,-1.198,.052,.129,.05,lead)
  }
  g.box(0,3.376,-1.208,span+.606,.135,.04,lead)
  g.box(0,3.083,.027,span+.1,.15,.538,ivy)
}

function apron(f,x,w,n){
  const p=face(f,x,0)
  p.box(0,.289,.017,w,.291,.066,dark)
  p.box(0,.434,.058,w,.043,.039,green)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    p.box(u,.665,.015,w/n-.023,.396,.038,ivy)
    frame(p,u,.665,.036,w/n-.097,.311,green,.025)
    frame(p,u,.665,.038,w/n-.138,.27,old,.005)
    p.box(u,.665,.039,w/n-.18,.239,.012,dark)
  }
  edge(p,0,.831,.061,w,green)
}

export function projectingBar(model,f){
  const g=face(f,bay,projection)
  const skin=(name,p,width)=>{
    const v=model.elevation(name,p,{width,base:-.46,top:rise+2.81,skin:true,wall:ivy})
    lineWall(v,{base:-.46,top:rise+2.81,depth:.07,material:ebony})
    return v
  }
  const main=skin('bar',g,span)
  for(let i=-1;i<=1;i++){
    lights(main,'snug-'+(i+1),2.1*i,1.937,3,true)
    apron(g,2.1*i,1.96,2)
  }
  for(const x of [-3.15,-1.05,1.05,3.15])post(g,x)
  wallPiers(main,.23)
  for(const k of sides){
    const side=skin(k<0?'passage-return':'door-return',
      face(f,bay+k*span/2,(projection-.16)/2,k*pi/2),projection-.16)
    lights(side,'return',0,.856,1,true)
    apron(side,0,1.056,1)
    wallPiers(side,.23)
    g.box(k*(span/2-.081),1.53,-.063,.17,2.853,.158,ivy)
    g.box(k*(span/2-.015),1.531,.017,.051,2.83,.055,green)
  }
  cap(g)
}

function threshold(f,x,west){
  const width=1.26,h=2.14,side=west?-1:1
  f.door({id:west?'parlour':'public',x,width,height:h,sill:rise,kind:'clear',
    walkThrough:west?'left':'right',paint:ivy.tint,trim:dark.tint})
  const q=face(f,x,0),p=placed(q,0,0,0,rise)
  p.obstacle(side*(width/2-.036),-.67,.062,1.248)
  // A rubbed brass nosing screwed to the step. Keep the fine dark
  // run below the tongue and the separate drain holes out of the sill.
  p.box(0,-.209,.035,1.56,.416,2*(step-.035),stone)
  p.box(0,-.011,.324,1.55,.021,.081,stone,0,0,.073)
  p.box(0,.001,.154,1.264,.005,.077,brass)
  for(let j=-5;j<=5;j++)p.cyl(j*.116,.004,.154,.005,.006,.003,black,9)
  for(const z of [.129,.14,.151])p.box(0,.003,z,1.229,.002,.003,old)
  for(const k of sides){
    const a=k*(width/2+.083)
    p.box(a,1.077,-.25,.155,2.169,.126,nut)
    p.box(a,1.077,-.314,.132,2.194,.029,ebony)
    p.box(a,1.143,.028,.143,2.329,.119,ivy)
    p.box(a,.15,.058,.201,.349,.159,dark)
    p.box(a,.341,.081,.192,.044,.137,green)
    for(const j of [-1,0,1])p.cyl(a+.032*j,1.207,.087,.009,.009,1.62,green,10)
    p.box(a,2.076,.079,.179,.092,.141,green)
    edge(p,a,2.114,.141,.195,ivy)
    if(k===side)for(const y of [.296,1.093,1.86]){
      p.cyl(k*.625,y,-.069,.011,.011,.091,old,12)
      p.ball(k*.625,y+.048,-.069,.012,.01,.012,brass)
    }
  }
  p.box(0,2.205,-.263,1.56,.124,.133,nut)
  p.box(0,2.338,.048,1.693,.347,.208,ivy)
  if(!west)p.sign('JOHN  TAYLOR',0,2.332,.156,1.531,.235,ivy.tint,gold)
  else for(let i=-3;i<=3;i++)p.box(i*.203,2.332,.16,.114,.114,.019,green,0,pi/4)
  frame(p,0,2.332,.173,1.565,.247,old,.009)
  course(p,finish(dark),[[-.87,2.49,.017],[-.87,2.49,.142],[.87,2.49,.142],[.87,2.49,.017]],
    profile(-.033).projection(.067).ovolo(.024,.027).fillet(.017).projection(.039)
      .drip(.012,.005).projection(.022).fillet(.023).weather(.141,.017).points)
}

function lantern(f,x,y){
  const p=placed(f,x,0,0,y)
  p.box(0,-.094,.026,.102,.682,.067,black)
  for(const k of sides){
    p.ball(0,-.094+k*.294,.068,.026,.026,.024,old)
    for(const v of [-.292,.098])screw(p,k*.034,v,.06)
  }
  p.box(0,-.18,.367,.041,.044,.671,black)
  pipe(p,[[0,-.387,.046],[0,-.367,.208],[0,-.341,.327],[0,-.257,.486],
    [0,-.181,.536],[0,-.139,.581],[0,-.105,.543],[0,-.121,.513]],.014,black,[1,0,0])
  p.cyl(0,-.182,.677,.042,.038,.076,brass,12)
  gasLantern(face(p,0,.677,pi/4),{y:.201,h:.362,r:.241,base:.147,tint:'#ffe2a0'})
}

// Gilt linework at the empty ends of the house board. A small bow
// springs from each end of the circlet and meets under the cross.
function crown(p){
  const stroke=path=>pipe(p,path.map(([x,y])=>[x,y,.004]),.007,brass,[0,0,1])
  for(const k of sides){
    stroke([[k*.098,-.081],[k*.136,.036],[k*.071,-.031],[0,.061]])
    stroke([[k*.122,.018],[k*.124,.042],[k*.108,.074],[k*.066,.095],[0,.093]])
    p.ball(k*.136,.038,.007,.014,.014,.008,brass)
    p.ball(k*.068,-.024,.007,.01,.01,.01,brass)
    p.box(k*.093,-.062,.004,.013,.048,.011,brass,0,-k*.32)
    p.box(0,-.068+k*.016,.005,.203,.012,.014,brass)
    p.box(k*.308,0,.006,.276,.007,.009,old)
    p.box(k*.484,0,.007,.027,.027,.011,brass,0,pi/4)
  }
  p.box(0,.112,.005,.012,.071,.011,brass)
  p.box(0,.121,.005,.046,.011,.011,brass)
  for(let i=-3;i<=3;i++)p.ball(i*.023,-.068,.008,.006,.006,.006,brass)
}

function fascia(f){
  const p=face(f,-.059,0),w=6.393
  p.box(0,3.216,.08,w,.548,.187,ivy)
  p.sign('THE  CROWN  INN',0,3.219,.181,3.779,.42,ivy.tint,gold)
  frame(p,0,3.216,.186,w-.142,.471,old,.012)
  for(const k of sides){
    crown(placed(p,2.504*k,.19,0,3.196))
    p.box(k*w/2,3.216,.099,.098,.553,.224,dark)
    p.box(0,3.216+k*.283,.109,w+.201,.059,.259,dark)
    for(const y of [3.038,3.39])screw(p,k*w/2,y,.213)
  }
  p.box(0,3.539,.129,w+.233,.022,.303,lead,0,0,.067)
  p.cyl(0,3.527,.279,.009,.009,w+.237,lead,10,pi/2)
}

export function yardFront(f){
  const upper=[-9.46,-6.62,-3.17,.29,3.64,7.24,9.64]
  for(const [i,x] of upper.entries()){
    const w=i===3?.861:1.22
    f.opening({id:'chamber-'+i,kind:'sash',x,y:4.519,width:w,height:1.728,
      lights:2,rows:4,trim:cream,sill:stone})
    f.box(x,5.454,.017,w+.297,.138,.114,cream)
    for(const k of sides){
      f.box(x+k*(w/2+.04),4.535,.012,.08,1.744,.048,cream)
      f.box(x+k*(w/2+.009),4.533,.035,.013,1.741,.022,putty)
    }
  }
  threshold(f,entry,false)
  threshold(f,westDoor,true)
  lights(f,'taproom',.247,2.486,4,false,true)
  lights(f,'hearth',6.241,2.221,3)
  lights(f,'west',9.344,1.766,3,false,true)
  fascia(f)
  lantern(face(f,0,projection+.112),bay+3.15,2.444)
  for(const x of [4.711,8.011])lantern(f,x,2.728)
  for(const [a,b] of [[-f.w/2,bay-span/2],[bay+span/2,entry-.788],
    [entry+.788,westDoor-.788],[westDoor+.788,f.w/2]]){
    f.box((a+b)/2,.154,.026,b-a,.853,.066,dark)
    f.box((a+b)/2,.593,.038,b-a,.048,.083,ivy)
  }
}
