// Pantin, Oxford 1955 pp 79–80, leases of Colcutt (1797) and Sirman
// (1811). By 1907 the divided rooms over the gate form parts of the
// adjoining shops, with access from those houses. The three upper
// lights (POX0103694) rule out a straight division at the yard end.
// Partition jog, workroom, store, linen press and bed are inferences.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour,boardColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {carving} from '../../architecture/ornament/relief.js'
import {revolve,loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {gasPendant,picture,writingDesk,halfCurtain} from '../../architecture/sittingRoom.js'
import {chair} from '../../architecture/furnishings.js'
import {parcels,hat} from '../../architecture/drapery.js'
import {dressPlate,china,bottle} from '../../architecture/shopVessels.js'
import {bedstead} from './goldenChambers.js'

const oak=material('wood','#68432c'),walnut=material('wood','#492e21')
const skim=material('render','#ded2b7'),cream=material('paint','#d4c8a9')
const brass=material('brass','#ba9048'),iron=material('iron','#393932')
const stool=material('ashlar','#cabba3')
// Shared positions on the entrance axis. Measure the panel doors
// from the street, allowing for the 160 mm lining behind the cases.
export const privateDoors={tailor:4.962,restaurant:4.672}
export const shopThreshold=1.364
const mould=profile(-.006).fillet(.007).astragal(.005).projection(-.006)
  .ovolo(.012,.018).fillet(.007).projection(.005).points
const skirting=profile(-.004).projection(.029).fillet(.115).ovolo(-.01,.014)
  .fillet(.008).astragal(.006).points
const rim=profile(-.011).projection(.023).fillet(.006).ovolo(.009,.015)
  .fillet(.006).projection(-.004).astragal(.005).points

// A board with eased edges. Grain follows the long dimension and turns
// down the two edges instead of running through a projected elevation.
function timber(f,x,y,z,w,h,d,c=oak,bevel=.002){
  const tint=c.tint??c
  const grain=h>Math.max(w,d)?([u,v,t])=>[v,u+t]:
    d>w?([u,v,t])=>[t,u+v]:([u,v,t])=>[u,v+t]
  const paint=boardColour({role:'polishedWood',tint},grain)
  const a=w/2,b=d/2,r=Math.min(bevel,a*.25,b*.25,h*.22)
  const lines=(v,t)=>[[-a+r,-b+t],[a-r,-b+t],[a-t,-b+r],[a-t,b-r],
    [a-r,b-t],[-a+r,b-t],[-a+t,b-r],[-a+t,-b+r]].map(([u,q])=>[x+u,y+v,z+q])
  loft(f,paint,[lines(-h/2,.85*r),lines(-h/2+r,0),lines(h/2-r,0),lines(h/2,.85*r)],
    {smooth:false,caps:true,range:185})
}

function pane(f,x,y,z,w,h){
  for(const k of sides)clearPane(face(f,x,z+k*.13,k<0?pi:0),0,y,w,h)
}

function beads(f,w,h,y,z,colour,section=mould){
  const a=w/2,b=h/2
  runMoulding(f,{plane:'elevation',path:[[-a,y-b,z],[a,y-b,z],[a,y+b,z],[-a,y+b,z]],loop:true,
    section,colour})
}

// The two frames slide past one another. Run the fillets down to the
// meeting rails, set the weights in the cheeks, let the pulls project
// into the room over a continuous window board.
function boxSash(yard,x,y,width,height,lights,rows){
  yard.opening({id:yard.key('sash'),kind:'sash',x,y,width,height,lights,rows},()=>{
    const q=face(yard,x,0),w=width-.148,h=height-.102,b=y-height/2
    for(const k of sides){
      const u=k*(width/2-.037)
      q.box(u,y,-.097,.074,height,.144,cream)
      q.box(u+k*.031,y,-.023,.021,height,.024,cream)
      q.box(u-k*.034,y,-.092,.027,height,.013,oak)
      q.box(u-k*.033,y,-.171,.039,height,.021,cream)
      q.box(u-k*.019,y,-.194,.105,height+.025,.024,cream)
      q.box(u-k*.021,y,-.207,.012,height+.025,.011,oak)
      q.cyl(u-k*.044,y+h*.283,-.149,.003,.003,h*.396,oak,8)
      for(const v of [b+.12,b+height-.15])
        q.cyl(u,v,-.009,.006,.006,.009,brass,10,0,pi/2)
    }
    for(const k of sides){
      q.box(0,y+k*(height/2-.0255),-.093,w,.051,.151,cream)
      const z=k>0?-.059:-.125,v=y+k*(h/4-.006),a=h/2+.012
      pane(q,0,v,z,w-.084,a-.084)
      for(const j of sides){
        const station=j*(w/2-.021)
        q.box(station,v,z,.042,a,.049,cream)
        q.box(0,v+j*(a/2-.021),z,w-.084,.042,.049,cream)
        beads(face(q,0,z+j*.025,j<0?pi:0),w-.088,a-.088,v,0,cream,
          [[0,0],[.008,.007],[.007,.012],[0,.014]])
      }
      for(let i=1;i<lights;i++){
        const u=(w-.084)*(i/lights-.5)
        q.box(u,v,z,.021,a-.084,.032,cream)
        q.box(u,v,z-.019,.011,a-.084,.009,cream)
      }
      if(rows===4){
        q.box(0,v,z,w-.084,.02,.032,cream)
        q.box(0,v,z-.019,w-.084,.009,.012,cream)
      }
    }
    for(const k of sides){
      const u=k*w*.27
      for(const i of sides)q.cyl(u+i*.047,b+.073,-.177,.009,.009,.044,brass,12,0,pi/2)
      q.cyl(u,b+.073,-.198,.008,.008,.104,brass,12,pi/2)
    }
    q.box(0,y+.031,-.121,.077,.012,.072,brass)
    q.cyl(0,y+.045,-.121,.016,.016,.021,brass,16)
    q.box(.022,y+.058,-.121,.069,.009,.012,brass)
    q.box(0,b-.036,.013,width+.098,.079,.205,stool,0,0,.061)
    q.box(0,b-.062,.116,width+.104,.022,.016,stool)
    q.box(0,b-.015,-.188,width+.106,.036,.167,cream)
    q.box(0,b-.066,-.174,width+.011,.073,.042,cream)
    runMoulding(q,{path:[[-width/2-.045,b-.075,.111],[width/2+.045,b-.075,.111]],section:mould,colour:stool})
  })
}

function knob(p,x,y,z){
  p.cyl(x,y,z,.032,.032,.008,brass,20,0,pi/2)
  p.cyl(x,y,z+.021,.011,.013,.039,brass,12,0,pi/2)
  p.ball(x,y,z+.051,.025,.026,.027,brass)
  p.box(x,y-.071,z,.027,.05,.009,brass)
  p.ball(x,y-.066,z+.005,.005,.006,.003,iron)
  p.box(x,y-.074,z+.006,.005,.011,.003,iron)
}

// The plain doors go through to the stairs of the two adjoining
// houses. Stiles capture the rails and the four raised panels.
function houseDoor(p,w,h,c=oak){
  timber(p,0,.014,0,w+.078,.028,.194,oak)
  for(const k of sides){
    const x=k*(w/2-.051)
    p.box(x,h/2,0,.099,h,.043,c)
    p.box(x+k*.049,h/2,.011,.049,h,.131,c)
    for(const y of [.296,1.671,1.912]){
      const u=x+k*.017
      if(k>0)continue
      p.box(u,y,.025,.055,.088,.006,brass)
      p.cyl(u-.017,y,.031,.007,.007,.101,brass,12)
      for(const v of sides)p.cyl(u+.006,y+v*.029,.029,.004,.004,.005,iron,8,0,pi/2)
    }
  }
  for(const [y,d] of [[.101,.154],[.846,.126],[h-.056,.112]])
    p.box(0,y,0,w-.198,d,.043,c)
  for(const [lo,hi] of [[.178,.783],[.909,h-.112]]){
    const a=(w-.267)/2,y=(lo+hi)/2
    p.box(0,y,0,.069,hi-lo,.043,c)
    for(const k of sides){
      const x=k*(a+.069)/2
      p.box(x,y,0,a,hi-lo,.023,c)
      carving(p,{colour:c}).block(x,y,.011,a-.081,hi-lo-.081,.018,.009)
      beads(face(p,x,0),a-.069,hi-lo-.069,y,.018,c)
    }
  }
  beads(p,w-.025,h-.025,h/2,.072,c,rim)
  knob(p,w/2-.073,.965,.026)
}

// The front and back rows of books, boxes, napery or china are set
// on individual housed boards. The short cleats take their weight.
function dresser(p,w,trade){
  const draper=trade==='tailor',toys=trade==='toys'
  const n=Math.max(2,Math.floor(w/.504)),bay=w/n,d=.404
  p.box(0,1.093,.018,w,2.186,.036,walnut)
  const levels=[.158,.554,.957,1.347,1.758,2.164]
  for(let i=0;i<=n;i++)timber(p,(i-n/2)*bay,1.109,d/2,.033,2.197,d)
  for(const [i,y] of levels.entries()){
    timber(p,0,y-.016,d/2,w+.038,.032,d,oak)
    if(i===levels.length-1)continue
    for(let j=0;j<n;j++){
      const x=bay*(j+.5-n/2)
      for(const k of sides)p.box(x+k*(bay/2-.026),y-.043,.211,.021,.024,.329,walnut)
      const m=i+2*j
      if(trade==='linen'){
        if(i<3||j===1)napery(face(p,x,0),y,3+(i+j)%3)
        else china(p,x,y,.215,m,.946)
      }else if(draper){
        if(i===2&&j%2===0)hat(face(p,x,-.148),0,y,2)
        else parcels(p,x,y,m,i+j===0||m%4!==0||m%3===2,.29,.218)
      }else if(toys&&(i===1||i===3&&j!==1||i===4&&j===0)){
        for(let q=0;q<2;q++){
          const v=y+q*.152,c=(m+q+j)%2?'#864734':'#365352'
          p.box(x,v+.069,.211,.401,.138,.313,c)
          p.box(x,v+.139,.211,.417,.024,.325,c)
          p.box(x,v+.065,.369,.139,.077,.005,cream)
          for(let a=0;a<3;a++)p.box(x,v+.046+a*.018,.373,.07+a*.011,.006,.003,iron)
        }
      }else if(i>1&&(toys?i+j!==3:j!==0)){
        dressPlate(p,x,y,.18,m,.156)
        if((i+j)%3)china(p,x,y,.307,m,.66)
      }else if(!toys&&j>0&&i===1)napery(face(p,x,0),y,4)
      else for(let a=0;a<(toys&&j===3?2:3);a++)bottle(p,x+(a-1)*.121,y,.251,m+a,toys?'scent':'wine',.836)
    }
  }
  for(const [y,z] of [[.048,.406],[2.191,.408]])
    runMoulding(p,{path:[[-w/2-.037,y,z],[w/2+.037,y,z]],section:rim,colour:oak})
  timber(p,0,.066,.209,w+.04,.128,.418,walnut)
  timber(p,0,2.174,.211,w+.129,.033,.435)
  p.box(0,2.197,.211,w+.137,.029,.452,oak)
}

function roomWall(p,w,h,door,paint,span=.823,fan=false){
  function piece(a,b){
    const t=b-a,x=(a+b)/2
    p.box(x,h/2,-.039,t,h,.078,paint)
    runMoulding(p,{path:[[a,0,0],[b,0,0]],section:skirting,colour:oak})
  }
  if(door==null)piece(-w/2,w/2)
  else{
    piece(-w/2,door-span/2)
    piece(door+span/2,w/2)
    const top=fan?2.397:2.047
    p.box(door,(h+top)/2,-.039,span,h-top,.078,paint)
    houseDoor(face(p,door,-.042),span,2.047)
    if(fan){
      p.box(door,2.222,-.038,span,.348,.021,material('glass','#3f4849'))
      for(let i=-2;i<=2;i++)timber(p,door+i*(span-.037)/4,2.222,-.011,.032,.349,.083)
      for(const y of [2.068,2.375])timber(p,door,y,-.011,span,.046,.087)
    }
  }
  for(const y of [h-.341,h-.065])runMoulding(p,{path:[[-w/2,y,0],[w/2,y,0]],section:rim,colour:cream})
}

function deck(f,x,z,w,d,h){
  const n=Math.round(w/.159)
  f.box(x,-.069,z,w,.081,d,walnut)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),line=z+(i%3-1)*1.002
    for(const [a,b] of [[z-d/2,line],[line,z+d/2]]){
      timber(f,u,-.015,(a+b)/2,w/n-.001,.03,b-a-.001,i%4?'#835b3e':'#78533a',.001)
      for(const k of sides)for(const v of [a+.019,b-.019])
        f.cyl(u+k*.043,-.001,v,.003,.003,.003,iron,8)
    }
  }
  f.box(x,h+.037,z,w,.074,d,skim)
}

// The linen is folded over twice, leaving one hem in view. A red
// stripe crosses the return as well as the flat of the top leaf.
function napery(f,y,count){
  const linen=reliefColour('#e6debf'),thread=reliefColour('#8a483e')
  linen.finishId=thread.finishId=24
  for(let i=0;i<count;i++){
    const v=y+.051*i,b=.362-(i%2)*.017
    const fold=t=>{
      const x=(t-.5)*b
      const layer=(z,h)=>[x,v+h+.002*Math.sin(3*pi*t),z-.014*i]
      return [layer(.093,.002),layer(.351,.002),layer(.367,.006),layer(.373,.014),
        layer(.365,.021),layer(.344,.024),layer(.362,.027),layer(.368,.041),
        layer(.353,.049),layer(.093,.05)]
    }
    loft(f,linen,samples(8,fold),{closed:true,caps:true,range:95})
    for(const a of [.071,.117]){
      const border=t=>fold(t).slice(1).map(([x,y,z])=>[x,y+.0017,z+.0016])
      loft(f,thread,[border(a),border(a+.019)],{closed:false,range:95})
    }
  }
}

function washTable(p){
  for(const k of sides)for(const j of sides){
    const x=k*.261,z=j*.174
    revolve(p,oak,[[0,.017],[.024,.023],[.038,.024],[.063,.019],[.087,.022],[.552,.029],
      [.573,.033],[.601,.029],[.654,.028]],{x,z,steps:18,caps:true})
    p.box(x,.704,z,.057,.124,.057,oak)
  }
  timber(p,0,.139,0,.558,.029,.383)
  timber(p,0,.71,0,.559,.098,.379,walnut)
  timber(p,0,.713,.195,.408,.081,.027)
  knob(p,0,.714,.209)
  p.box(0,.781,0,.661,.036,.477,stool)
  p.box(0,.848,-.219,.64,.101,.03,stool)
  napery(face(p,0,-.235),.154,3)
  const enamel=reliefColour('#ebe7ce'),band=reliefColour('#355364')
  enamel.finishId=band.finishId=26
  const throwClay=(f,c,path)=>revolve(f,c,path,{steps:32,caps:true,range:95})
  const bowl=placed(p,-.112,.011,0,.799)
  throwClay(bowl,enamel,[[0,.092],[.008,.094],[.013,.091],[.033,.122],[.076,.142],
    [.103,.16],[.109,.166],[.114,.166],[.116,.158],[.071,.135],[.024,.09]])
  revolve(bowl,band,[[.102,.161],[.106,.165]],{steps:32,range:95})
  const jug=placed(p,.168,-.053,.637,.799)
  throwClay(jug,enamel,[[0,.066],[.01,.068],[.027,.061],[.074,.089],[.155,.087],
    [.186,.043],[.221,.038],[.264,.055],[.259,.049],[.22,.031],[.194,.034]])
  for(const y of [.104,.115,.13])revolve(jug,band,[[y,.089],[y+.004,.089]],{steps:32,range:95})
  sweep(jug,enamel,[[.038,.225,0],[.094,.243,0],[.114,.216,0],[.113,.181,0],[.083,.149,0]],
    samples(10,t=>[.009*Math.sin(t*2*pi),.009*Math.cos(t*2*pi)],true),{up:[0,0,1],closed:true,range:95})
  const run=carving(jug,{colour:enamel})
  run.slab([[-.048,.25],[-.081,.267],[-.074,.27],[-.03,.263]],-.017,.034,.002)
}

// A short return of studwork carries the boxed beam. The frame
// shoulders into both jambs and the applied staff bead stops below it.
function screen(p,w,h,paint){
  const clear=.912,r=(w-clear)/2
  for(const k of sides){
    const x=k*(w+clear)/4
    p.box(x,1.035,0,r,2.07,.123,paint)
    timber(p,k*(clear/2+.029),1.046,0,.058,2.092,.161)
    for(const j of sides)timber(p,x,.066,.065*j,r,.132,.031)
  }
  p.box(0,(h+2.07)/2,0,w,h-2.07,.123,paint)
  timber(p,0,2.065,0,clear+.119,.12,.16,oak)
  for(const k of sides){
    const q=face(p,0,0,k>0?0:pi)
    runMoulding(q,{path:[[-clear/2-.078,2.109,.081],[clear/2+.078,2.109,.081]],
      section:rim,colour:walnut})
    for(const j of sides){
      const u=j*(clear/2+.032)
      runMoulding(q,{plane:'elevation',path:[[u,.119,.081],[u,2.061,.081]],
        section:mould.map(([d,b])=>[j*b,d]),colour:oak})
      for(const y of [1.989,2.047])q.cyl(u,y,.084,.008,.008,.008,walnut,10,0,pi/2)
    }
  }
}

function hooks(f,linen=false){
  timber(f,0,1.687,.019,1.245,.141,.039,walnut,.005)
  for(let j=-2;j<=2;j++){
    const u=j*.266
    f.box(u,1.686,.046,.04,.084,.015,brass)
    for(const k of sides)f.cyl(u,1.687+.027*k,.056,.004,.004,.006,iron,10,0,pi/2)
    sweep(f,brass,[[u,1.673,.042],[u,1.644,.088],[u,1.658,.121],[u,1.701,.128]],
      samples(9,t=>[.006*Math.sin(t*2*pi),.006*Math.cos(t*2*pi)],true),{closed:true,up:[1,0,0]})
    f.ball(u,1.701,.128,.011,.012,.011,brass)
  }
  if(linen){
    const cloth=reliefColour('#e6d6ba'),welt=reliefColour('#8a5741')
    cloth.finishId=welt.finishId=24
    const fold=(v,raise=0)=>samples(26,t=>{
      const a=(t-.5)*2
      return [a*(.031+.151*Math.sqrt(v)),1.685-.517*v-.136*a*a*v,
        .086+.014*Math.sin(t*6*pi+.46*v)+raise]
    })
    loft(f,cloth,[0,.016,.08,.162,.34,.68,.831,1].map(v=>fold(v)),{closed:false})
    for(const h of [.842,.895])loft(f,welt,[fold(h,.002),fold(h+.013,.002)],{closed:false})
    return
  }
  const leather=reliefColour('#613329')
  leather.finishId=23
  const q=face(f,.127,.124)
  carving(q,{colour:leather}).block(0,1.175,-.075,.393,.347,.122,.018)
  loft(q,leather,[[1.335,-.068],[1.354,-.051],[1.354,.047],[1.338,.061],[1.189,.068]].map(([v,z])=>
    [[-.198,v,z],[.198,v,z]]),{closed:false})
  for(const k of sides){
    q.box(k*.103,1.174,.07,.031,.259,.011,walnut)
    q.box(k*.103,1.203,.078,.039,.039,.01,brass)
    q.cyl(k*.103,1.187,.085,.006,.006,.008,brass,12,0,pi/2)
  }
  sweep(q,leather,[[-.182,1.33,-.037],[-.108,1.626,-.024],[.012,1.642,-.024],
    [.119,1.63,-.024],[.182,1.33,-.037]],[[-.017,0],[.017,0],[.017,.006],[-.017,.006]],
    {up:[0,0,1],closed:true,caps:true,range:95})
}

function runner(p,w,d,c){
  const cloth=reliefColour(c),trim=material('paint','#cdb682')
  cloth.finishId=24
  carving(p,{y:.009,ceiling:true,colour:cloth}).block(0,0,0,w,d,.01,.003)
  for(const k of sides){
    for(const t of [.018,.042,.046]){
      p.box(k*(w/2-t),.01,0,.004,.002,d-.029,trim)
      p.box(0,.01,k*(d/2-t),w-.031,.002,.004,trim)
    }
    for(let i=1;i<=32;i++){
      const u=(i/33-.5)*w
      p.beam(u,.004,k*d/2,u+.004,.003,k*(d/2+.034),.005,cream)
    }
  }
}

function upper(f,high){
  const h=high?3.272:2.481,stop=high?-.592:-.0625
  const ends=[-1.6605,1.6605],pale=material('render',high?'#cec5a9':'#cbbf9f')
  deck(f,0,-4.55,3.477,8.78,h)
  // A dogleg behind the transverse screens moves the wall off the small
  // sash. A separate door on each side opens into the adjoining house.
  for(const k of sides){
    const side=k<0?ends[0]:ends[1],paint=k<0?pale:skim
    const mouth=-.0625+k*.078
    screen(face(f,(side+mouth)/2,-4.396),Math.abs(side-mouth),h,paint)
    if(k<0){
      hooks(face(f,side,-5.337,pi/2),high)
      runner(face(f,-.861,-2.394),.721,2.958,high?'#744237':'#4f645b')
    }else{
      runner(face(f,.831,-2.517),.932,2.738,high?'#526457':'#995947')
      if(high){
        washTable(face(f,-.252,-5.075,pi/2))
        runner(face(f,.078,-7.143),.584,1.574,'#775246')
        hooks(face(f,side,-1.671,-pi/2))
      }else{
        dresser(face(f,side,-6.126,-pi/2),2.472,'linen')
        hooks(face(f,.0155,-5.411,pi/2),true)
      }
    }
    roomWall(face(f,side,-4.55,-k*pi/2),8.78,h,k*1.391,paint)
    for(const [a,b,x] of [[-.16,-4.548,-.0625],[-4.548,-8.94,stop]]){
      const z=(a+b)/2,w=Math.abs(side-x)-.078
      const g=face(f,x+k*.078,z,k*pi/2)
      roomWall(g,a-b,h,null,paint)
      const front=a===-.16,m=(side+x+k*.078)/2
      if(front){
        const wall=face(f,m,a,pi)
        for(const y of [.005,h-.341,h-.065])
          runMoulding(wall,{path:[[-w/2,y,0],[w/2,y,0]],section:y<.1?skirting:rim,colour:y<.1?oak:cream})
        dresser(wall,w-.176,k<0?'tailor':high?'linen':'restaurant')
        picture(g,0,1.48,0,high?2:1,.716,h-.32)
      }else{
        if(k>0&&!high)dresser(face(f,m,b),w-.103,'restaurant')
        if(k<0&&high){
          const p=face(f,side,-7.03,pi/2)
          dresser(p,1.775,'tailor')
          chair(face(f,m,-8.246,.233),0,0,1,'oak')
        }
        if(k<0&&!high){
          writingDesk(f,side+.433,-7.766,pi/2)
          picture(g,1.154,1.457,0,2,.75,h-.319)
        }
      }
      // Offset the burner clear of the taller side presses.
      const lamp=k<0&&high&&!front?m+.123:k>0&&!high&&!front?m-.174:m
      gasPendant(f,lamp,z,h,h-.431)
    }
  }
  if(high){
    roomWall(face(f,(stop-.0625)/2,-4.47),-.0625-stop,h,null,skim)
    roomWall(face(f,(stop-.0625)/2,-4.626,pi),-.0625-stop,h,null,skim)
    bedstead(face(f,.991,-6.576),'#79473c')
    picture(face(f,1.66,-6.429,-pi/2),0,1.696,0,3,.811,h-.312)
    chair(face(f,.127,-8.322,.153),0,0,3,'hotel')
    halfCurtain(face(f,-.045,-9.1,pi),0,.529,.693,.471)
    halfCurtain(face(f,1.164,-9.1,pi),0,.529,.624,.471)
  }
}

export function overGate(front,yard){
  boxSash(yard,1.003,4.777,1.121,1.794,3,4)
  boxSash(yard,-1.164,7.478,.624,1.361,2,4)
  boxSash(yard,.045,7.469,.693,1.38,1,2)
  boxSash(yard,1.285,7.493,.673,1.366,2,4)
  upper(placed(front,0,0,0,3.65),false)
  upper(placed(front,0,0,0,6.312),true)
  front.box(0,9.743,-4.55,front.w,.191,8.78,skim)
  for(const k of sides)front.box(k*(front.w/2-.072),6.224,-4.55,.144,.181,8.78,oak)
}

// Plate glass, set in a separate groove from the raised kick panel.
// The fanlight is fixed to the head and the short bar handles stand
// clear of the moulding even on Shepherd's narrow paired doors.
function shopDoor(f,w,top,c,paired){
  const h=2.223,t=.066,opening=w-2*t,n=paired?2:1
  for(const k of sides){
    const x=k*(w-t)/2
    timber(f,x,top/2,0,t,top,.161,c,.004)
    timber(f,x-k*.027,top/2,-.051,.043,top,.034,c)
    timber(f,x+k*.022,top/2,.086,.062,top,.021,c)
  }
  for(const y of [h+.032,top-.031]){
    timber(f,0,y,0,opening,.063,.127,c)
    f.box(0,y+.012,.066,opening,.018,.013,brass)
  }
  pane(f,0,(top+h)/2,0,opening,top-h-.12)
  for(let j=1;j<4;j++){
    const u=(j/4-.5)*opening
    timber(f,u,(top+h)/2,0,.026,top-h-.126,.044,c)
    f.box(u,(top+h)/2,.022,.009,top-h-.126,.008,brass)
  }
  for(let i=0;i<n;i++){
    const p=face(f,opening*((i+.5)/n-.5),0)
    const span=opening/n-.005,u=span-.144,k=i?1:-1
    for(const j of sides)timber(p,j*(span/2-.036),h/2,0,.072,h-.011,.066,c)
    for(const [v,b] of [[.076,.145],[.521,.109],[h-.051,.094]])
      timber(p,0,v,0,u,b,.064,c)
    pane(p,0,(h+.478)/2,0,u,h-.674)
    for(const j of sides){
      const q=face(p,0,0,j<0?pi:0)
      beads(q,u-.035,h-.708,(h+.478)/2,.029,c)
      beads(q,u-.049,.268,.309,.027,c)
      carving(q,{colour:c}).block(0,.31,.011,u-.082,.231,.023,.012)
    }
    p.box(0,.31,0,u,.331,.027,c)
    p.box(0,.069,.035,span-.034,.109,.004,brass)
    for(const j of sides)for(const y of [.031,.107])
      p.cyl(j*(span/2-.029),y,.039,.003,.003,.005,iron,10,0,pi/2)
    const x=-k*(span/2-.038)
    for(const y of [.948,1.182]){
      p.cyl(x,y,.041,.025,.025,.014,brass,18,0,pi/2)
      p.cyl(x,y,.077,.01,.01,.064,brass,12,0,pi/2)
    }
    revolve(p,brass,[[.926,.009],[.933,.016],[.958,.016],[.971,.01],[1.015,.016],
      [1.118,.016],[1.157,.01],[1.169,.016],[1.197,.016],[1.202,.009]],{x,z:.107,steps:18,caps:true})
    for(const y of [.293,1.337,1.989]){
      const u=k*(span/2+.002)
      p.cyl(u,y,.04,.008,.008,.116,brass,12)
      for(const j of sides){
        p.box(u+j*.013,y,.036,.026,.093,.005,brass)
        for(const m of sides)p.cyl(u+j*.018,y+m*.031,.04,.004,.004,.005,iron,8,0,pi/2)
      }
    }
  }
  timber(f,0,-.013,0,w,.027,.243,oak,.004)
  f.box(0,.001,.114,w,.005,.017,brass)
}

function counter(f,w,trade){
  const h=.947,n=Math.round(w/.544),span=(w-.151)/n
  f.box(0,h/2-.03,0,w-.121,h-.061,.476,walnut)
  timber(f,0,.069,0,w-.063,.137,.544,oak)
  timber(f,0,h-.032,0,w,.064,.612,'#815136',.007)
  for(const k of sides){
    const p=face(f,0,0,k<0?pi:0)
    runMoulding(p,{path:[[-w/2+.033,h-.102,.25],[w/2-.033,h-.102,.25]],section:mould,colour:oak})
    for(let i=0;i<n;i++){
      const q=face(p,(i-(n-1)/2)*span,.241)
      beads(q,span-.079,.605,.489,.002,oak)
      carving(q,{colour:oak}).block(0,.489,-.004,span-.093,.591,.022,.011)
      if(k<0){
        timber(q,0,.762,.025,span-.094,.125,.027)
        knob(q,0,.759,.043)
      }
    }
  }
  // A covered half-bound account book and inkwell at the cash end.
  const q=placed(f,-w/2+.225,.038,.15,h)
  const leather=reliefColour('#642f28')
  leather.finishId=23
  carving(q,{colour:leather,ceiling:true,y:.038}).block(0,0,0,.211,.289,.038,.004)
  q.box(0,.019,.144,.194,.027,.003,cream)
  q.box(.104,.019,0,.004,.027,.273,cream)
  q.cyl(-.103,.019,0,.018,.018,.289,walnut,16,0,pi/2)
  for(const z of [-.122,.122])q.cyl(-.104,.019,z,.019,.019,.009,brass,16,0,pi/2)
  q.cyl(.142,.032,-.184,.037,.046,.064,iron,8)
  q.cyl(.142,.069,-.184,.031,.031,.013,brass,12)
  if(trade==='tailor')parcels(f,.47,h,4,false,.365,.013)
  else{
    const ceramic=reliefColour('#eee4d1')
    ceramic.finishId=26
    for(let i=0;i<(trade==='restaurant'?5:2);i++){
      const y=h+.016*i
      revolve(f,ceramic,[[y,.069],[y+.006,.075],[y+.022,.121],[y+.022,.13],[y+.026,.13],[y+.016,.068]],
        {steps:36,caps:true,x:.227,z:.068})
    }
    if(trade==='toys')bottle(f,.46,h,-.012,3,'scent')
  }
}

export function behindLobby(g,x,width,base,top,id,wood,offset,houseWidth,depth){
  const w=width-.116,paired=width>1.26
  const cut=g.aperture({x,width:w,base,top,part:id})
  g.part(id,{kind:'entrance',x,y:(base+top)/2,z:-.08,width:w,height:top-base,sill:base,depth:cut,
    leaf:'glazed',leafHeight:2.223,paired,fanlight:'square',fanHeight:top-base-2.223})
  shopDoor(placed(g,x,-.08,0,base),w,top-base,wood,paired)
  const p=placed(g,offset,-.16,0,base)
  const h=3.45-base,d=depth-.16
  deck(p,0,-d/2,houseWidth,d,h)
  p.box(0,-.311,-d/2,houseWidth,.424,d,skim)
  p.box(0,h+.134,-d/2,houseWidth,.112,d,skim)
  const screen=houseWidth/2-.078
  const narrow=id==='restaurant',tailor=id==='tailor'
  // Inside face of the private doors off the carriageway. The
  // adjacent run of shelves stops before the architrave.
  for(const k of sides){
    const wall=face(p,k*screen,-d/2,-k*pi/2)
    if(tailor&&k>0||narrow&&k<0){
      const station=privateDoors[id]
      roomWall(wall,d,h,k*(d/2+shopThreshold+.16-station),skim,.981,true)
    }else roomWall(wall,d,h,null,skim)
  }
  roomWall(face(p,0,-d+.078),screen*2,h,(id==='restaurant'?-1:1)*(screen-.682),skim)
  const c=narrow?.619:0
  dresser(face(p,c,-d+.08),narrow?2.141:tailor?4.914:2.863,id)
  counter(face(p,narrow?.355:-.132,-2.338),narrow?2.068:tailor?3.631:2.579,id)
  gasPendant(p,0,-1.446,h,2.439)
  if(tailor){
    for(const k of sides){
      const q=face(p,k*3.321,k>0?-1.494:-1.993,-k*pi/2)
      dresser(q,k>0?2.164:2.88,id)
    }
  }else{
    const q=face(p,-screen,-1.512,pi/2)
    picture(q,0,1.817,0,narrow?1:3,.928,h-.323)
    chair(face(q,0,.044),0,0,2,'oak')
  }
  if(!narrow)chair(face(p,.317,-3.59),0,0,3,'wood')
}
