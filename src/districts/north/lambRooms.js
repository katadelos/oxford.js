// Finish choices for 1911. The Oxford evidence is in lambInterior.js.
// Compare the drinking lobby at the Victoria, Great Harwood (1905,
// NHLE 1244858), its green skirting, bands and floral tiles. Here a
// small tiled return deals with splashes around the beer engine.
// The paper, print, table games and personal effects are staged.
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {retain} from '../../core/placement.js'
import {aleGlass,bottle,whisky} from '../../architecture/barStock.js'
import {tankard} from '../../architecture/innFittings.js'
import {kettle} from '../../architecture/copperware.js'
import {frame,edge,silver,pipe,turned,finish,brass,old,steel,black,elm,nut,ebony} from './lambCabinet.js'

const ivory=material('paint','#f0dfb8'),ochre=material('paint','#c69347')
const pine=material('paint','#405449'),moss=material('paint','#747348')
const glaze=c=>reliefColour(c,'glaze')
const tile=[glaze('#edddae'),glaze('#e7d3a2'),glaze('#eeddb5'),glaze('#f8e8c6')]
const green=glaze('#225447'),deep=glaze('#12392f'),berry=glaze('#a74933'),bud=glaze('#d9a548')
const rose=material('paint','#8f4c36')
const gas={gas:'#fff1c9',burner:3}

// A printed upright flower on plaster or a single fired tile. Stems
// spring from the two sides of a bud, each leaf printed in two tones.
function sprig(draw,x,y,z,r,stem,flower,seed){
  const at=(u,v)=>[x+r*u,y+r*v,z]
  draw(stem,at(-.05,-.88),at(.05,-.88),at(.031,.29),at(-.031,.29))
  for(const k of sides){
    const half=(ink,...points)=>draw(ink,...(k<0?points.reverse():points))
    half(stem,at(k*.02,-.59),at(k*.55,-.312),at(k*.79,.167),at(k*.39,-.07))
    half(stem,at(k*.02,-.23),at(k*.223,.032),at(k*.235,.236),at(k*.042,.078))
    half(flower,at(k*.014,.276),at(k*.321,.255),at(k*.483,.795),at(k*.173,.613))
  }
  draw(flower,at(0,.221),at(.18,.65),at(0,.97),at(-.18,.65))
  draw(seed,at(0,.107),at(.128,.295),at(0,.474),at(-.128,.295))
}

// Split the corner tiles at the last joint. The projecting top edge
// carries reflected light around each return, with a recess for grout.
function tiled(f,w,y,n){
  const draw=mouldings(f,95),m=Math.round(w/.151),d=w/m
  f.box(0,y+n*.0755,.006,w,n*.151,.012,'#998976')
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    const x=(i+.5)*d-w/2,h=y+j*.151,a=x-d/2+.0017,b=x+d/2-.0017
    const c=j===0||j===n-1?green:j===1||j===n-3?deep:tile[(i+3*j)%4]
    const rect=(a,b,z,lo,hi)=>[[a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z]]
    const rim=rect(a,b,.013,h+.0015,h+.1495)
    const flat=rect(a+.005,b-.005,.019,h+.0065,h+.1445)
    draw(c,...flat)
    for(let k=0;k<4;k++)draw(c,rim[k],rim[(k+1)%4],flat[(k+1)%4],flat[k])
    if(j===n-2)sprig(draw,x,h+.074,.021,.065,green,berry,bud)
  }
  for(const j of [1,n-2,n-1])f.box(0,y+j*.151,.023,w,.012,.016,ochre)
  edge(f,0,y+n*.151-.003,.022,w,pine)
}

// Distemper below and a light two-colour stencil above the rail. Keep
// the wall behind the public seats unpanelled, as in the house study.
function paper(f,w,low,top,full){
  f.box(0,(top+low)/2,.004,w,top-low,.008,material('paint',full?'#d6bc86':'#ddd0ad'))
  const draw=mouldings(f,95),n=Math.round(w/.232),d=w/n
  const hi=top-.194
  if(full){
    const print=material('paint','#b19461'),ground=material('paint','#8b855b')
    for(let j=0;j<6;j++){
      const y=low+.131+j*.273
      if(y+.088>hi)break
      for(let i=0;i<n-(j%2);i++){
        const x=(i+.5+.5*(j%2))*d-w/2
        sprig(draw,x,y,.009,.076,ground,print,ivory)
      }
    }
  }
  f.box(0,top-.104,.009,w,.172,.008,pine)
  for(const h of [.028,.173])f.box(0,top-h,.014,w,.009,.005,ochre)
  for(let i=0;i<n;i++){
    const x=(i+.5)*d-w/2
    sprig(draw,x,top-.101,.016,.067,moss,ivory,ochre)
    if(i)f.box(x-d/2,top-.104,.017,.023,.023,.004,ochre,0,pi/4)
  }
  runMoulding(f,{path:[[-w/2,hi-.044,.014],[w/2,hi-.044,.014]],
    section:profile(0,0).ovolo(.017,.019).astragal(.009).weather(.011,.012).points,colour:finish(nut)})
  runMoulding(f,{path:[[-w/2,top-.02,.002],[w/2,top-.02,.002]],
    section:profile(0,0).astragal(.012).cavetto(.083,.09).fillet(.017).points,colour:'#f0d9aa'})
}

function ceiling(f,x,z,w,d,y){
  for(let i=0;i<4;i++){
    const k=face(f,x,z,i*pi/2),length=i%2?d:w,end=i%2?w:d
    for(const inset of [.205,.234])
      k.box(0,y-.009,-end/2+inset,length-2*inset+.011,.018,inset>.21?.013:.03,ivory)
  }
}

function lobby(f){
  // Keep the two opposing entrances and the bar's short dog-leg clear.
  tiled(face(f,-2.893,-10.015),2.802,0,13)
  tiled(face(f,-3.58,-6.204,pi/2),1.269,0,13)
  tiled(face(f,-2.755,-5.563,pi),1.628,0,13)
  tiled(face(f,-3.1,-4.748,pi),2.354,0,9)
  tiled(face(f,.035,-6.072),1.524,0,9)
  tiled(face(f,.035,-8.098,pi),1.524,0,9)
  paper(face(f,-2.893,-10.015),2.79,2.014,3.13,false)
  paper(face(f,-2.755,-5.563,pi),1.62,2.014,3.13,false)
  const back=face(f,-4.3,-8.445,pi/2)
  paper(back,3.142,2.4,3.13,false)
  // Across the open side a patterned course of clay pavers abuts the
  // flagstones between the brass rail and the narrow stair.
  const draw=mouldings(f,95)
  for(let i=0;i<22;i++){
    const z=-6.866-i*.14,x=-1.758
    draw(deep,[x-.066,.002,z+.068],[x+.066,.002,z+.068],[x+.066,.002,z-.068],[x-.066,.002,z-.068])
    draw(i%2?berry:bud,[x-.063,.003,z],[x,.003,z+.063],[x+.063,.003,z],[x,.003,z-.063])
  }
  for(const x of [-1.835,-1.681])f.box(x,.001,-8.336,.015,.004,3.08,ebony)
  // A narrow light over the passage return.
  for(const [x,z,w] of [[-.74,-4.68,1.36],[-.79,-10.0825,1.244]]){
    for(const side of sides){
      const p=face(f,x,z+side*.069,side<0?pi:0)
      frame(p,0,2.349,.016,w-.068,.241,ebony,.034)
      p.box(0,2.349,.01,w-.06,.244,.019,nut)
      for(let j=-2;j<=2;j++){
        const u=j*w*.177
        p.box(u,2.349,.027,w*.159,.209,.017,material('iron','#97a79d'))
        p.box(u,2.349,.041,.104,.104,.015,ivory,0,pi/4)
        p.box(u,2.349,.052,.083,.083,.016,pine,0,pi/4)
        p.ball(u,2.349,.064,.024,.024,.013,old)
      }
      clearPane(face(p,0,.205),0,2.349,w-.076,.228)
      edge(p,0,2.489,.076,w+.129)
    }
  }
}

export function wallFinishes(s){
  const f=retain(s,'paper-and-tiles')
  lobby(f)
  paper(face(f,-4.30,-2.504,pi/2),4.206,1.045,3.12,true)
  paper(face(f,-2.938,-4.612),2.706,.98,3.12,true)
  paper(face(f,-1.74,-.4,pi),5.114,2.45,3.12,false)
  paper(face(f,-3.94,-14.156,pi/2),7.977,1.089,2.655,false)
  ceiling(f,-1.741,-2.506,5.118,4.203,3.23)
  ceiling(f,-1.727,-8.451,5.107,3.109,3.23)
  // Two narrow brass lanterns flanking the recess above the pumps.
  const back=face(f,-4.3,-8.445,pi/2)
  for(const k of sides){
    const x=k*1.105
    back.cyl(x,2.646,.033,.078,.078,.054,old,16,0,pi/2)
    pipe(back,[[x,2.646,.039],[x,2.646,.273],[x,2.652,.358],
      [x,2.685,.419],[x,2.735,.429]],.013,brass,[1,0,0])
    turned(back,x,2.681,.43,old,[[0,.016],[.025,.037],[.036,.028],[.066,.084],[.082,.081]])
    back.ball(x,2.846,.43,.101,.12,.101,gas)
  }
  // A narrow strip of matchboarding behind the rear-room settles.
  const w=7.97,n=64
  const p=face(f,-3.94,-14.156,pi/2)
  for(let i=0;i<n;i++){
    const u=(i+.5)*w/n-w/2
    p.box(u,.543,.009,w/n-.003,1.086,.018,i%3?pine:material('paint','#45584d'))
    p.cyl(u-w/(2*n),.537,.017,.006,.006,1.037,pine,7)
  }
  edge(p,0,1.054,.031,w,nut)
}

export function shade(f,y,h){
  // The gas pipe terminates in a cock with a turned thumb-piece,
  // above the brass gallery and its four wire shade supports.
  turned(f,0,h-.139,0,ivory,[[0,.043],[.026,.052],[.044,.101],[.061,.117],
    [.075,.103],[.102,.154],[.119,.223],[.135,.235]],24)
  turned(f,0,y+.136,0,brass,[[0,.125],[.019,.139],[.032,.114],[.062,.061],
    [.079,.061],[.084,.032],[.12,.029],[.131,.046],[.154,.025],[.168,.021]])
  f.cyl(.035,y+.266,0,.011,.012,.083,old,9,pi/2)
  f.ball(.082,y+.266,0,.01,.036,.019,ebony)
  for(let i=0;i<4;i++){
    const p=face(f,0,0,i*pi/2)
    pipe(p,[[0,y-.169,.042],[0,y-.107,.134],[0,y-.04,.166],
      [0,y+.046,.167],[0,y+.12,.124],[0,y+.158,.11]],.005,old,[1,0,0])
    p.ball(0,y+.15,.126,.012,.011,.011,brass)
  }
  turned(f,0,y-.234,0,brass,[[0,.009],[.018,.021],[.029,.013],[.046,.063],[.059,.064]])
  for(let i=0;i<16;i++){
    const a=i*pi/8
    f.ball(.121*Math.cos(a),y+.181,.121*Math.sin(a),.008,.01,.008,ebony)
  }
}

export function settleBack(f,length){
  const n=Math.ceil(length/.65),pitch=(length-.078)/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*pitch
    f.box(x,.749,.108,pitch-.058,.539,.029,material('wood','#8b5837'))
    frame(f,x,.749,.123,pitch-.128,.469,nut,.026)
  }
  edge(f,0,1.063,.095,length,elm)
  for(const s of sides){
    const x=s*(length/2-.039)
    f.ball(x,.686,.512,.032,.029,.024,old)
    turned(f,x,.429,.47,nut,[[0,.039],[.051,.035],[.072,.024],[.097,.033],
      [.125,.035],[.18,.019],[.199,.037],[.236,.04]])
  }
}

export function stairJoinery(f){
  const q=face(f,-.751,-7.612,-pi/2)
  frame(q,0,1.717,.04,.468,.79,elm,.044)
  frame(q,0,.578,.04,.468,.762,elm,.044)
  for(const z of [-6.203,-6.903]){
    f.ball(-.800,1.013,z,.019,.039,.037,old)
    f.cyl(-.788,.899,z,.039,.039,.014,black,12,0,pi/2)
  }
  for(const h of [.237,.899]){
    f.box(-.752,h,-6.808,.018,.066,.204,black)
    for(let i=0;i<3;i++)f.ball(-.761,h,-6.887+.067*i,.005,.008,.008,old)
  }
}

// Broad-bellied creamware. The bands pass round the neck above the
// join of the handle, clear of the thumb when pouring.
function jug(f,x,y,z,k=1){
  const p=face(f,x,z)
  turned(p,0,y,0,ivory,[[0,.049],[.008,.054],[.017,.047],[.051,.069],
    [.087,.073],[.121,.066],[.142,.042],[.166,.042],[.179,.052],
    [.187,.052],[.189,.046],[.181,.044],[.146,.037],[.11,.057],[.04,.046],[.019,.031]],20)
  for(const v of [.151,.161])p.cyl(0,y+v,0,.043,.043,.004,pine,20)
  pipe(p,[[.042*k,y+.158,0],[.083*k,y+.161,0],[.101*k,y+.14,0],
    [.097*k,y+.102,0],[.071*k,y+.063,0]],.009,ivory,[0,0,1])
  for(let i=0;i<9;i++){
    const a=face(p,0,0,2*pi*i/9)
    a.ball(0,y+.091,.071,.007,.008,.003,rose)
    for(const d of sides)a.ball(.012*d,y+.076,.069,.008,.006,.003,pine)
  }
}

// A modest glazed landscape print of pollard willows and a wherry,
// a choice of subject for the room, not an identified picture.
function riverPrint(f,y){
  frame(f,0,y,.06,.972,.575,nut,.053)
  frame(f,0,y,.083,.978,.578,old,.008)
  f.box(0,y,.043,.98,.582,.035,ivory)
  f.box(0,y,.063,.837,.443,.009,material('paint','#84745b'))
  f.box(0,y,.068,.826,.436,.005,'#dacba5')
  const sepia='#5f503a',light='#b09f7b'
  f.box(0,y-.117,.071,.825,.2,.002,'#ac9a79')
  for(let i=0;i<15;i++){
    const x=i*.054-.379,h=.02+.017*Math.sin(i*.86)
    f.box(x,y-.02+h/2,.073,.055,h,.002,'#907d5a')
    f.ball(x,y+h-.021,.073,.028,.01,.001,'#907d5a')
  }
  for(const [x,h] of [[-.324,.153],[-.26,.186],[-.162,.117],[.347,.128]]){
    f.beam(x-.014,y-.046,.076,x,y+.444*h,.076,.011,sepia)
    for(let j=-2;j<=2;j++){
      f.beam(x,y+.444*h,.076,x+.011*j,y+.616*h,.076,.005,sepia)
      f.ball(x+.013*j,y+.645*h,.077,.018,h*(.34-.061*Math.abs(j)),.002,j===-2?light:sepia)
    }
    f.box(x-.014,y-.089,.077,.008,.068,.002,'#6f6247')
  }
  for(let i=0;i<23;i++){
    const x=.301*Math.sin(i*4.75),z=.041+(i%9)*.019
    f.box(x,y-z,.079,.036+.025*(i%6),.004,.003,i%4?ivory:'#817254')
  }
  const d=mouldings(f,95),ink=material('paint',sepia)
  d(ink,[-.09,y-.089,.081],[.231,y-.089,.081],[.277,y-.062,.081],[-.137,y-.073,.081])
  for(let i=0;i<2;i++){
    const x=.031+i*.083
    f.box(x,y-.042,.083,.025,.049,.003,sepia,0,.224)
    f.ball(x-.008,y-.012,.083,.01,.011,.002,sepia)
    f.box(x-.008,y-.005,.083,.038,.005,.003,sepia)
    f.box(x,y-.082,.085,.156,.006,.003,sepia,0,-.47)
  }
  clearPane(face(f,0,.222),0,y,.966,.568)
}

function scuttle(p,x,z){
  const f=face(p,x,z,.42)
  turned(f,0,.054,0,black,[[0,.089],[.02,.112],[.032,.105],[.215,.138],
    [.23,.145],[.242,.14],[.24,.13],[.055,.087]],20)
  for(let i=0;i<10;i++){
    const u=i*1.94
    f.ball(Math.cos(u)*.081,.274+.016*Math.sin(i),Math.sin(u)*.084,.038,.035,.04,
      i%3?black:material('iron','#524d42'))
  }
  f.ball(0,.297,0,.055,.042,.065,black)
  pipe(f,[[-.148,.222,0],[-.14,.351,0],[-.094,.403,0],[-.061,.419,0],
    [.061,.419,0],[.094,.403,0],[.14,.351,0],[.148,.222,0]],.007,old,[0,0,1])
  f.cyl(0,.419,0,.016,.016,.139,ebony,12,pi/2)
  for(const k of sides)f.ball(k*.143,.222,0,.011,.022,.022,brass)
}

export function mantel(p,rear){
  if(rear){
    riverPrint(face(p,0,.524),2.038)
    kettle(p,-.377,1.584,.562,25,.18)
    jug(p,.538,1.584,.533)
    scuttle(p,.432,.716)
    const f=face(p,0,.061)
    for(let j=0;j<11;j++){
      const n=j%2?5:6
      for(let i=0;i<n;i++)f.box(.245*(i-(n-1)/2),.1+j*.094,.011,
        .239,.089,.019,material('render',j<5?'#45352a':i%2?'#73503a':'#644934'))
    }
  }else{
    silver(p,0,1.796,.301,.736,.788)
    edge(p,0,2.242,.342,1.022)
    jug(p,-.517,1.272,.424,-1)
    for(let i=0;i<3;i++){
      p.box(.469,1.289+.033*i,.416,.238,.032,.159,ebony,.042*i)
      p.box(.468,1.288+.033*i,.424,.223,.024,.149,ivory,.042*i)
    }
    whisky(p,.469,1.373,.427,.18)
    for(const k of sides){
      p.cyl(k*.553,.966,.492,.045,.044,.018,old,16,0,pi/2)
      for(let i=0;i<6;i++){
        const a=i*pi/3
        p.ball(k*.553+.027*Math.cos(a),.966+.027*Math.sin(a),.508,.009,.009,.006,brass)
      }
    }
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*(rear?.073:.057),z=rear?.373:.473
    p.ball(x,.196+.031*Math.cos(i*2.6),z,.03,.016,.014,{gas:i%3?'#da7029':'#b0441c',burner:3})
  }
}

function dominoes(p){
  const dots=[[],[0],[-4,4],[-4,0,4],[-4,-2,2,4],[-4,-2,0,2,4],[-4,-2,-1,1,2,4]]
  for(const [x,z,a,l,r] of [[-.059,0,.014,6,3],[0,0,-.009,3,2],[.044,.001,pi/2,2,2],
    [.084,.025,.086,2,4],[-.112,-.013,.068,1,6],[-.157,-.09,.44,3,5],[.131,-.093,-.734,1,2]]){
    const q=face(p,x,z,a)
    q.box(0,.78,0,.054,.008,.027,ebony)
    q.box(0,.786,0,.053,.005,.026,ivory)
    q.box(0,.789,0,.001,.001,.024,black)
    for(const k of sides)for(const d of dots[k<0?l:r]){
      q.cyl(k*.013+.0065*Math.round(d/3),.789,.0065*(d===0?0:((d%3+4)%3)-1),.0019,.0019,.001,black,8)
    }
  }
}

function news(p){
  p.box(0,.779,0,.235,.006,.319,'#ad9b78')
  p.box(.005,.783,0,.234,.003,.315,'#e7d6a8')
  for(let i=-1;i<=1;i++){
    for(let j=0;j<31;j++){
      if(i<0&&j<9)continue
      const end=j%7===0?.044:.062
      p.box(i*.071+.003,.785,j*.009-.136,end,.0008,.0025,'#71654e')
    }
    if(i<1)p.box(.039+i*.071,.785,0,.001,.001,.281,'#5b5141')
  }
  p.box(-.068,.785,-.1,.061,.002,.069,'#917956')
  p.box(.005,.785,.139,.206,.001,.003,black)
  p.box(.005,.785,.146,.206,.001,.002,black)
}

// A game of dominoes and a folded newspaper leave working room for
// the hands of the seated drinkers. Keep the centre strip clear.
export function dressTables(s){
  const f=retain(s,'table-settings')
  dominoes(face(f,-3.342,-1.778,-.31))
  whisky(f,-3.542,.776,-1.066,.2)
  news(face(f,-3.331,-3.197,.123))
  jug(f,-.235,.776,-.797,-1)
  whisky(f,-.1,.776,-1.163,0)
  bottle(f,-3.178,.776,-11.682,3,'beer',.8)
  aleGlass(f,-2.965,.776,-11.718,.38)
  turned(f,-3.023,.776,-16.623,ivory,[[0,.083],[.008,.095],[.022,.133],[.026,.131],[.013,.091]],24)
  for(let i=0;i<3;i++){
    f.box(-3.044+.008*i,.802+i*.014,-16.613,.126,.016,.085,'#ae7139',.143*i)
    f.box(-3.044+.008*i,.808+i*.014,-16.613,.117,.007,.077,'#e0be80',.143*i)
  }
  f.box(-2.931,.816,-16.627,.046,.05,.065,'#d8a53f',.27)
  f.box(-3.021,.78,-16.782,.113,.006,.017,steel)
  f.box(-3.111,.784,-16.782,.091,.016,.018,ebony)
  for(const x of [-2.103,-1.938,-1.781])tankard(f,x,2.043,-13.975,false,-.96)
  // A soft felt hat left on the unused end of the peg rail.
  const p=face(f,-4.3,-2.526,pi/2)
  p.box(0,1.875,.093,.022,.085,.023,black)
  p.cyl(0,1.756,.117,.173,.174,.019,material('iron','#4e4335'),28,0,pi/2)
  p.cyl(0,1.756,.166,.113,.134,.102,material('iron','#55483c'),24,0,pi/2)
  p.cyl(0,1.756,.147,.133,.136,.029,ebony,24,0,pi/2)
  p.ball(0,1.756,.213,.113,.113,.034,'#55483c')
}
