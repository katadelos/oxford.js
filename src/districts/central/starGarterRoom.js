// The 1847 particulars put the bar, tap and sitting room on the
// ground floor. Treat the part nearest the street as the tap. A
// glazed partition borrows light for the passage. Positions within
// this surviving plot width and all fittings are inferred for 1911.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {picture} from '../../architecture/sittingRoom.js'
import {tankard} from '../../architecture/innFittings.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {china,dressPlate} from '../../architecture/shopVessels.js'
import {shade} from '../north/lambRooms.js'
import {matchStand,fireGoods} from '../north/eagleRoomDetails.js'
import {brass,old,black,elm,nut,ebony,steel,edge,frame,pipe,turned,silver} from '../north/lambCabinet.js'

const ceiling=2.98,half=2.34,back=15.07
const cream=material('render','#f3dfba'),green=material('paint','#275347')
const deal=material('wood','#8b5736'),oak=material('wood','#593721')
const red=material('tile','#9f5032'),milk=material('tile','#d4b889'),coal=material('slate','#46433c')
const blue=material('tile','#256258'),ruby=material('tile','#713225')

function room(f){
  const d=back-.28,z=-.28-d/2
  f.box(0,-.323,z,half*2,.598,d,oak)
  const colours=['#845b40','#976843','#936040','#a47752','#805237'].map(c=>material('floorboard',c))
  const span=half*2/27
  for(let i=0;i<27;i++){
    const x=span*(i-13)
    for(let j=0,a=.28;a<back;j++){
      const b=Math.min(back,a+(j===0?1.294+i%4*.742:3.722))
      f.box(x,-.012,-(a+b)/2,span-.0024,.024,b-a-.002,colours[(2*i+3*j)%5])
      for(const k of sides)f.cyl(x+k*.051,0,-b+.028,.003,.003,.001,black,7)
      a=b
    }
  }
  // The dark outer course stays against the screen as far as its
  // return, then turns across the line of the two open posts.
  for(const [cx,n] of [[1.56,47],[-1.54,12]]){
    f.box(cx,.001,-.28-.077*n,1.386,.005,.154*n,coal)
    for(let i=-4;i<=4;i++)for(let j=0;j<n;j++){
      const m=Math.min(4-Math.abs(i),j,n-j-1)
      const c=m===0?ruby:m===1?coal:(i+j)%2?milk:red
      f.box(cx+i*.154,.005,-.28-(j+.5)*.154,.151,.006,.151,c)
    }
  }
  f.box(0,ceiling-.012,z,half*2,.024,d,cream)
  for(const k of sides){
    const p=face(f,k*half,z,-k*pi/2)
    for(const [y,w,h,c] of [[.084,.052,.164,oak],[1.051,.035,.109,nut],[2.47,.04,.059,oak],[2.854,.128,.149,cream]]){
      const stop=y<1.2?(back-9.019)/2:0
      p.box(k*stop,y,w/2,d-2*stop,h,w,c)
      edge(p,k*stop,y+h/2-.034,w,d-2*stop,c===cream?cream:deal)
    }
    if(k===1)for(let i=0;i<26;i++)
      panel(face(p,3.881+(i-12.5)*.27,.009),{width:.268,height:1.014,colour:green})
  }
  for(const a of [2.424,5.45,8.94,12.208]){
    f.box(0,2.88,-a,half*2,.197,.212,oak)
    for(const k of sides){
      f.box(0,2.79,-a+k*.086,4.31,.029,.029,deal,0,0,pi/4)
      f.box(k*2.258,2.748,-a,.164,.191,.25,oak)
      f.box(k*2.249,2.68,-a,.175,.062,.275,nut)
      f.beam(k*2.272,2.665,-a,k*2.097,2.815,-a,.085,oak)
    }
  }
}

function lamp(f,x,d,height){
  const p=face(f,x,-d)
  p.cyl(0,(height+ceiling)/2,0,.012,.012,ceiling-height,old,12)
  p.ball(0,height,0,.146,.16,.146,{gas:'#ffe5af',burner:3})
  shade(p,height,ceiling)
}

// A different hanging above the picture rail in the small sitting
// room. Pick up the red of the passage tiles in the painted dado.
function frieze(p,w){
  const n=Math.round(w/.142)
  for(let i=0;i<n;i++)tradePrint(p,'paper',w*((i+.5)/n-.5),2.627,.008,w/n,.238,1)
  p.box(0,2.75,.013,w,.025,.032,green)
}

function parlourWall(p,w){
  frieze(p,w)
  p.box(0,.564,.007,w,.906,.014,material('paint','#844936'))
  p.box(0,.071,.026,w,.142,.051,ebony)
  p.box(0,1.052,.023,w,.078,.045,oak)
  edge(p,0,1.046,.044,w,nut)
}

// Shallow plate rack beside the door. The two wire guards pass
// through holes in the cheeks. The lower wire clears the handles
// so that a jug slides out under it.
function rack(p){
  p.box(0,1.667,.022,1.166,1.073,.036,green)
  for(let j=-5;j<=5;j++)p.box(.098*j,1.667,.041,.006,1.063,.005,'#1e4038')
  for(const k of sides){
    p.box(k*.561,1.669,.112,.039,1.097,.197,nut)
    p.beam(k*.43,.996,.017,k*.43,1.134,.159,.042,oak)
    for(const y of [1.376,1.792])p.cyl(k*.576,y,.174,.014,.014,.03,old,10,pi/2)
  }
  for(const y of [1.154,1.578,2.074]){
    p.box(0,y,.121,1.211,.039,.223,deal)
    edge(p,0,y-.022,.218,1.211,nut)
  }
  for(const y of [1.376,1.792])p.cyl(0,y,.174,.004,.004,1.16,brass,10,pi/2)
  for(const k of sides){
    dressPlate(p,k*.338,1.598,.109,2+k,.142)
    china(p,k*.367,1.174,.121,k>0?2:1,.519)
    china(p,k*.129,1.174,.117,k>0?1:2,.486)
  }
  dressPlate(p,0,1.598,.109,2,.173)
  p.box(0,2.22,.109,1.243,.065,.22,nut)
  edge(p,0,2.217,.217,1.261,elm)
  p.obstacle(0,.117,1.261,.234)
}

function parlour(f){
  const span=back-9.019
  for(const k of sides){
    parlourWall(face(f,k*half,-back+span/2,-k*pi/2),span)
    parlourWall(face(f,k*1.564,-9.02,pi),1.552)
    const p=face(f,k*1.493,-back)
    parlourWall(p,1.674)
    p.box(0,2.477,.021,1.676,.063,.053,oak)
    if(k<0)rack(p)
    else picture(p,0,1.783,.009,0,1.04,2.479)
  }
  const p=face(f,0,-back)
  frieze(p,1.312)
  frieze(face(f,0,-9.02,pi),1.576)
  p.box(0,2.487,.046,1.563,.077,.092,nut)
  edge(p,0,2.486,.093,1.589,deal)
  p.box(.444,.969,.069,.118,.147,.029,black)
  p.cyl(.444,.969,.112,.029,.029,.106,old,14,0,pi/2)
  p.ball(.444,.969,.166,.039,.039,.021,brass)
  // A fibre mat and its bound edge stop before the last seat.
  p.box(0,.005,.337,1.191,.009,.614,'#70583a')
  for(let i=-18;i<=18;i++)p.box(.03*i,.011,.34,.009,.005,.531,'#907044')
  for(const k of sides)p.box(0,.009,.34+k*.277,1.126,.01,.017,oak)
}

export function starGarterRoom(f){
  room(f)
  screen(f)
  parlour(f)
  table(f,-1,10.72)
  table(f,1,13.31)
  fire(face(f,-half,-13.68,pi/2))
  pegs(face(f,half,-10.264,-pi/2))
  pegs(face(f,half,-5.541,-pi/2))
  picture(face(f,half,-2.402,-pi/2),0,1.764,.009,2,.863,2.461)
  picture(face(f,-half,-2.105,pi/2),0,1.751,.011,0,.907,2.46)
  for(const [x,d,h] of [[-.656,1.616,2.237],[1.553,3.26,2.296],[1.553,6.807,2.296],
    [-.364,4.292,2.251],[-.158,7.893,2.316],[-1.013,10.721,2.046],[1.047,13.301,2.086]])
    lamp(f,x,d,h)
}

// Both faces of the partition are worked. Set the brass sash lifts
// on the lower rail, clear of the beaded ledge on either side.
function glazed(f,width,lift){
  const w=width-.071,b=1.045,t=2.285,y=(b+t)/2
  f.box(0,.518,0,w,1.036,.041,oak)
  f.box(0,2.854,0,w,.246,.083,cream)
  for(const k of sides){
    const p=face(f,0,0,k<0?pi:0)
    panel(face(p,0,.023),{width:w-.007,height:.996,colour:nut})
    frame(p,0,y,.025,w-.093,t-b-.084,deal,.016)
    clearPane(face(p,0,.13),0,1.889,w,1.76)
    for(const j of sides){
      p.box(j*(w/2-.063),y+.018,.006,.006,t-b-.148,.004,'#d7ccae')
      p.box(j*w*.344,2.51,.014,.024,.398,.034,deal)
      p.beam(j*(w/2-.023),2.702,.007,0,2.334,.007,.009,old)
      p.beam(j*(w/2-.023),2.329,.007,0,2.703,.007,.009,old)
    }
    p.box(0,2.519,.009,.097,.097,.016,green,0,pi/4)
    for(const h of [1.028,2.302,2.718])edge(p,0,h-.024,.046,w,deal)
    if(lift){
      p.box(0,1.121,.036,w,.065,.071,deal)
      pipe(p,[[-.082,1.125,.068],[-.082,1.125,.118],[.082,1.125,.118],[.082,1.125,.068]],.007,brass)
      for(const side of sides)p.cyl(side*.082,1.125,.073,.017,.017,.008,old,12,0,pi/2)
    }
  }
  for(const h of [1.009,2.289,2.737])f.box(0,h,0,width,.076,.101,oak)
  if(lift)f.box(0,1.689,.009,w,.048,.074,nut)
}

function screen(f){
  const p=face(f,.767,0,pi/2)
  for(const [a,b,n] of [[.314,1.312,2],[2.83,7.186,7]]){
    const w=(b-a)/n
    p.obstacle((a+b)/2,0,b-a+.092,.121)
    for(let i=0;i<=n;i++){
      const x=a+i*w
      p.box(x,1.481,0,.071,2.962,.116,oak)
      p.box(x,.134,0,.1,.268,.135,ebony)
      p.box(x,2.681,0,.12,.093,.167,nut)
      for(const k of sides)p.cyl(x,1.673,k*.057,.008,.008,1.177,deal,9)
      if(i<n)glazed(face(p,x+w/2,0),w,i===3)
    }
  }
  p.box(2.071,2.612,0,1.45,.687,.118,oak)
  for(const k of sides)frame(face(p,2.071,0,k<0?pi:0),0,2.502,.062,1.31,.29,deal,.035)
  // Cross wall, centred opening into the back sitting room. Keep the
  // space before it clear across the full width of the house.
  const q=face(f,0,-8.94)
  q.box(0,2.675,0,1.48,.596,.148,cream)
  for(const k of sides){
    q.box(k*1.54,1.49,0,1.6,2.98,.158,cream)
    q.obstacle(k*1.524,0,1.632,.212)
    for(const j of sides){
      const g=face(q,0,0,j<0?pi:0)
      g.box(k*.776,1.195,.081,.138,2.39,.092,oak)
      g.box(k*.775,.107,.098,.169,.214,.101,ebony)
      if(j>0){
        g.box(k*1.577,.066,.093,1.474,.132,.049,oak)
        g.box(k*1.577,1.048,.093,1.474,.098,.049,nut)
        edge(g,k*1.577,1.053,.121,1.474,deal)
      }
      picture(g,k*1.58,1.753,.079,k+j+2,.72,2.412)
    }
    const g=face(q,0,0,k<0?pi:0)
    g.box(0,2.39,.084,1.742,.111,.114,oak)
    edge(g,0,2.4,.14,1.79,deal)
    g.box(0,2.45,.083,4.68,.036,.052,nut)
  }
}

function settle(p){
  p.obstacle(0,.325,1.7,.65)
  p.box(0,.426,.346,1.7,.056,.566,oak)
  p.box(0,.4595,.36,1.694,.011,.54,deal)
  p.cyl(0,.439,.629,.026,.026,1.698,nut,14,pi/2)
  p.box(0,.336,.571,1.649,.132,.063,nut)
  p.box(0,.826,.076,1.7,.729,.076,oak)
  for(let i=-1;i<=1;i++){
    const x=i*.538
    p.box(x,.823,.113,.443,.576,.032,nut)
    frame(p,x,.823,.131,.393,.514,deal,.019)
    for(const z of [.094,.543]){
      p.box(i*.748,.198,z,.098,.401,.097,oak)
      p.box(i*.748,.063,z,.106,.126,.106,ebony)
      p.cyl(i*.748,.342,z+.058,.013,.013,.012,elm,9,0,pi/2)
    }
    p.box(i*.748,.145,.313,.062,.082,.433,nut)
  }
  p.box(0,1.204,.082,1.74,.063,.132,nut)
  edge(p,0,1.192,.139,1.732,deal)
}

// One little folding crib board with two runs of thirty holes each
// way. The turn is marked by a brass line, the open hand faces the bench.
function crib(p){
  const g=face(p,0,-.048,-.157)
  g.box(0,.01,0,.301,.02,.081,oak)
  for(const k of sides){
    g.box(0,.021,k*.019,.293,.003,.035,elm)
    for(let j=0;j<30;j++){
      const x=(j-14.5)*.0086+(Math.floor(j/5)-2.5)*.005
      for(const z of [.012,.027]){
        g.cyl(x,.0225,k*z,.0019,.0019,.001,ebony,7)
        if(j===(k<0?16:23)&&z===.012||j===(k<0?18:26)&&z===.027)
          g.cyl(x,.037,k*z,.003,.0017,.031,k<0?black:brass,8)
      }
    }
    g.box(k*.143,.023,0,.003,.001,.072,brass)
  }
  for(let j=0;j<4;j++){
    const card=face(p,.213+.032*j,.09-.006*j,.24-.16*j)
    const y=.001+j*.0012
    card.box(0,y,0,.061,.001,.09,'#f0e5c9')
    for(const k of sides){
      card.box(k*.021,y+.0007,k*.034,.006,.0005,.006,ruby,pi/4)
      card.box(0,y+.0007,k*.013,.012,.0005,.012,ruby,pi/4)
    }
  }
  p.box(-.224,.009,.046,.064,.018,.092,'#e9dfc4',.19)
  p.box(-.224,.019,.046,.059,.001,.086,green,.19)
}

function table(f,k,d){
  const p=face(f,k*half,-d,-k*pi/2)
  settle(p)
  const q=face(p,0,1.27)
  q.obstacle(0,0,1.44,.7)
  for(const j of sides){
    const x=.487*j
    q.box(x,.052,0,.128,.089,.614,ebony)
    q.box(x,.679,0,.159,.109,.578,oak)
    for(const n of sides)q.ball(x,.05,.265*n,.081,.048,.072,nut)
    turned(q,x,.096,0,oak,[[0,.092],[.024,.093],[.036,.08],[.043,.072],[.061,.077],
      [.091,.056],[.251,.045],[.353,.056],[.408,.084],[.458,.086],[.512,.063],[.537,.096]])
  }
  q.box(0,.163,0,1.13,.073,.061,deal)
  q.box(0,.687,0,1.245,.074,.112,oak)
  for(let j=-1;j<=1;j++)q.box(0,.751,j*.233,1.44,.042,.232,j===0?deal:nut)
  for(const j of sides)q.cyl(0,.75,.348*j,.02,.02,1.431,nut,12,pi/2)
  const top=placed(q,0,0,0,.772)
  tankard(top,.502,0,-.137,true,.14)
  tankard(top,-.434,0,-.182,k===1,2.713)
  matchStand(top,-.539,0,.158)
  if(k<0)crib(top)
  else{
    // A folded newspaper, the second leaf turned under the flask.
    const page=face(top,.138,-.036,-.17)
    page.box(0,.004,0,.233,.008,.308,'#c5b898')
    page.box(.006,.01,0,.232,.004,.299,'#e0d5b5')
    for(let j=-1;j<=1;j++){
      for(let i=-14;i<=14;i++){
        if(j===1&&i>4)continue
        page.box(j*.068,.0124,i*.008,(i+14)%6===0?.043:.061,.0008,.0016,'#6f6554')
      }
      page.box(j*.068,.0124,.124,.061,.001,.005,coal)
    }
    page.box(.066,.0124,.082,.058,.001,.068,'#8e826c')
    turned(top,-.183,0,.044,green,[[0,.042],[.018,.047],[.139,.047],[.168,.021],[.213,.018],[.219,.023]])
    top.cyl(-.183,.229,.044,.015,.015,.025,'#b59766',14)
  }
  picture(p,0,1.887,.016,k<0?1:3,1.076,2.472)
}

// A small cast insert. Retain a deep open space above the bars, with
// chipped coal visible behind them and a turned-down projecting hood.
function fire(p){
  p.obstacle(0,.313,1.419,.626)
  p.box(0,1.476,.068,1.353,2.952,.144,cream)
  frieze(face(p,0,.14),1.353)
  p.box(0,2.475,.159,1.404,.054,.052,oak)
  for(const k of sides){
    frieze(face(p,k*.6765,.07,k*pi/2),.14)
    p.box(k*.686,2.475,.076,.036,.054,.171,oak)
  }
  p.box(0,.017,.362,1.414,.034,.522,coal)
  p.box(0,.482,.154,.948,.886,.043,black)
  p.box(0,.385,.185,.444,.613,.03,'#201915')
  for(const k of sides){
    p.box(k*.524,.471,.209,.199,.867,.172,oak)
    p.box(k*.527,.137,.228,.228,.193,.203,nut)
    p.box(k*.527,.824,.228,.226,.132,.203,nut)
    turned(p,k*.524,.234,.291,deal,[[0,.061],[.024,.058],[.033,.042],[.041,.048],
      [.076,.045],[.084,.036],[.35,.031],[.413,.045],[.454,.058],[.492,.044],[.508,.063],[.525,.063]])
    p.box(k*.31,.423,.218,.209,.769,.119,black)
    for(let i=0;i<6;i++){
      const y=.106+i*.122
      p.box(k*.309,y,.278,.151,.119,.014,blue)
      for(const j of sides)p.box(k*.309+j*.043,y,.287,.042,.042,.004,milk,0,pi/4)
    }
    p.cyl(k*.213,.404,.286,.011,.011,.711,steel,10)
    p.box(k*.173,.216,.372,.022,.291,.027,black)
    p.ball(k*.173,.364,.372,.018,.024,.018,old)
    p.cyl(k*.483,.83,.336,.033,.033,.015,old,16,0,pi/2)
  }
  p.box(0,.911,.221,1.302,.109,.206,nut)
  p.box(0,.993,.263,1.414,.064,.308,deal)
  edge(p,0,.908,.332,1.339,elm)
  p.box(0,.788,.244,.817,.193,.137,black)
  p.box(0,.683,.294,.422,.167,.052,black,0,0,-.532)
  p.cyl(0,.612,.343,.011,.011,.44,steel,10,pi/2)
  p.box(0,.069,.289,.381,.064,.223,black)
  p.cyl(0,.074,.412,.019,.019,.054,old,12,0,pi/2)
  for(let j=0;j<4;j++)p.cyl(0,.125+.066*j,.371,.009,.009,.354,black,10,pi/2)
  p.ball(0,.218,.268,.163,.083,.057,{gas:'#e56829',burner:3})
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
    const u=.044*i+.006*Math.cos(i+3*j),v=.145+.058*j+.012*Math.sin(j+4*i)
    p.box(u,v,.308,.06,.057,.05,(i+j)%3?black:'#83391a',.4*i,j*.37)
    p.ball(u,v+.026,.331,.014,.009,.008,(i+j)%3?'#c55225':'#f9973f')
  }
  fireGoods(p,true)
  silver(p,0,1.755,.164,.859,.923)
  frame(p,0,1.755,.18,.918,.984,oak,.041)
  p.box(0,2.322,.186,1.186,.068,.116,nut)
  edge(p,0,2.33,.241,1.248,deal)
}

function pegs(p){
  p.box(0,1.736,.037,1.59,.134,.053,oak)
  for(let j=-2;j<=2;j++){
    const x=j*.316
    p.box(x,1.736,.071,.038,.096,.018,old)
    for(const k of sides)p.cyl(x,1.736+k*.038,.081,.006,.006,.004,brass,8,0,pi/2)
    pipe(p,[[x,1.723,.081],[x,1.723,.103],[x,1.771,.178],[x,1.824,.188]],.009,old,[1,0,0])
    p.ball(x,1.826,.188,.016,.016,.016,brass)
  }
  const hat=face(p,-.316,.173)
  hat.cyl(0,1.756,.016,.156,.153,.011,black,30,0,pi/2)
  hat.cyl(0,1.756,.048,.103,.104,.052,'#262526',28,0,pi/2)
  hat.ball(0,1.756,.076,.099,.098,.078,'#484341')
}
