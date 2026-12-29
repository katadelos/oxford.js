import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {tradePrint} from '../architecture/tradePrint.js'
import {brass,dark,elm,ivory,oak,pi,sides} from './chamberFabric.js'

const hide=material('paint','#923e29'),welting=material('paint','#69261e')
const felt=material('paint','#364a38'),sycamore=material('wood','#c28e54')
const maple=material('wood','#ae7a49')
const board=stockSection('debating-boards',[[-.5,-.5],[.5,-.5],[.5,.468],[.482,.5],[-.482,.5],[-.5,.468]])
const cushion=stockSection('debating-pads',[
  [-.443,-.444],[-.5,-.131],[-.5,.17],[-.467,.376],[-.392,.461],[-.195,.493],[0,.5],
  [.242,.484],[.4,.443],[.466,.354],[.5,.208],[.493,-.24],[.417,-.454],[0,-.5]])
const crest=stockSection('debating-splat',[
  [-.387,-.438],[-.493,-.241],[-.5,.113],[-.413,.289],[-.224,.409],[-.021,.46],
  [.26,.45],[.417,.379],[.49,.228],[.5,-.175],[.411,-.402],[.213,-.5],[-.124,-.488]])

// Follow the continuous sawn edge from the toe, up behind the squab,
// around the upholstered bolster and down to the cusp between the feet.
// Profile from Commons, UnionBuildingsDebateChamber.jpg. The closer
// ranks in Cole already show the padded back, the outer ranks bare rails.
function standard(){
  const outline=[[-.302,0],[-.291,.062]]
  function arc(x,y,u,v){
    const [a,b]=outline.at(-1)
    outline.push(...samples(5,t=>[(1-t)**2*a+2*t*(1-t)*x+t*t*u,(1-t)**2*b+2*t*(1-t)*y+t*t*v]).slice(1))
  }
  arc(-.282,.106,-.202,.161)
  arc(-.119,.262,-.211,.297)
  arc(-.315,.311,-.315,.408)
  arc(-.319,.487,-.256,.493)
  arc(.057,.479,.107,.552)
  arc(.185,.631,.162,.805)
  arc(.168,.961,.281,.969)
  arc(.397,.976,.386,.849)
  arc(.297,.464,.294,.283)
  arc(.288,.179,.334,.131)
  arc(.381,.087,.381,0)
  outline.push([.231,0],[.212,.063])
  arc(.145,.085,.144,.113)
  arc(.093,.134,.048,.173)
  arc(.01,.129,-.053,.121)
  arc(-.068,.083,-.119,.072)
  outline.push([-.142,0])
  return stockSection('debating-standard',outline.map(([z,y])=>[(z-.036)/.71,y-.485]))
}

const cheek=standard()
function bench(g,w,padded){
  const f=retain(g,'debating-bench'),n=Math.max(1,Math.round(w/1.824)),step=(w-.094)/n
  g.block(0,.024,w,.722,false)
  f.box(0,.377,-.024,w-.034,.089,.467,oak)
  f.box(0,.321,.089,w-.041,.118,.099,dark)
  for(let j=0;j<=n;j++){
    const x=(j-n/2)*step
    if(padded){
      f.box(x,.485,.036,.087,1,.71,cheek(elm))
      for(const k of sides)for(const [y,z] of [[.392,-.122],[.838,.273]])
        f.ball(x+k*.043,y,z,.006,.011,.011,brass)
    }else{
      f.box(x,.226,-.024,.062,.45,.326,elm)
      f.box(x,.432,.215,.073,.867,.064,oak,0,0,.112)
      f.box(x,.044,.012,.098,.089,.547,oak)
    }
    if(j===n)continue
    if(padded){
      f.box(x+step/2,.462,-.036,step-.071,.132,.525,cushion(hide))
      f.box(x+step/2,.834,.261,step-.069,.249,.176,crest(hide),0,0,.14)
      f.box(x+step/2,.451,-.293,step-.07,.014,.012,welting)
      f.box(x+step/2,.929,.219,step-.07,.016,.024,welting)
    }else{
      for(const z of [-.134,.094])f.box(x+step/2,.45,z,step,.07,.22,cushion(maple))
      f.box(x+step/2,.793,.235,step,.154,.046,crest(elm))
    }
  }
}

function platform(g,w,d){
  g.box(0,.119,0,w,.238,d,oak)
  const a=w/2,b=d/2
  course(g,elm,[[-a,.197,-b],[-a,.197,b],[a,.197,b],[a,.197,-b]],
    profile(-.009).projection(.057).astragal(.021).points,{loop:true,caps:false})
  for(let i=0;i<14;i++)g.box(0,.247,d*((i+.5)/14-.5),w-.01,.022,d/14,board(maple))
}

// President's chair, turned uprights and a pierced, raised, three-lobed
// crest. The box feet and the twisted table legs follow the present
// furniture. Continuity of these individual pieces to 1909 is uncertain.
function chair(g){
  const f=retain(g,'president')
  f.box(0,.503,0,1,.138,.813,cushion(hide))
  f.box(0,.423,0,1.016,.102,.818,oak)
  f.box(0,1.071,-.337,.918,1.13,.132,hide,0,0,-.052)
  for(const k of sides){
    const x=k*.49
    for(const z of [-.383,.332])revolve(f,elm,[[0,.07],[.044,.08],[.109,.062],[.185,.039],
      [.257,.076],[.332,.057],[.402,.069],[.487,.069],[.609,.038],[.722,.065],[.807,.061]],
      {x,z,steps:12,creases:[1,2,6,7],caps:true})
    f.box(x,1.212,-.393,.108,.926,.109,oak)
    f.box(x,.817,0,.134,.093,.871,cushion(elm))
    revolve(f,oak,[[1.606,.071],[1.718,.093],[1.749,.047],[1.833,.095],[1.93,.021]],
      {x,z:-.393,steps:12,caps:true})
    for(let j=0;j<10;j++)f.ball(x*.82,.607+j*.105,-.236-j*.005,.013,.013,.009,brass)
  }
  const path=samples(32,t=>[t-.5,1.601+.072*Math.cos(3*pi*t)**2+.122*Math.sin(pi*t),-.35])
  sweep(f,elm,path,[[-.065,-.08],[.065,-.08],[.065,.054],[.044,.094],[-.065,.094]],
    {up:[0,0,1],closed:true,caps:true,range:185})
  f.cyl(0,1.647,-.272,.11,.11,.059,oak,16,0,pi/2)
  f.ball(0,1.649,-.237,.065,.065,.023,brass)
  f.block(0,0,1.117,.93,false)
}

function table(g){
  const f=retain(g,'table')
  f.box(0,.798,0,3.123,.078,1.292,oak)
  f.box(0,.839,0,2.77,.009,1.061,felt)
  f.block(0,0,3.125,1.308,false)
  course(g,elm,[[-1.55,.772,-.638],[-1.55,.772,.638],[1.55,.772,.638],[1.55,.772,-.638]],
    profile(-.014).projection(.027).astragal(.018).fillet(.027).points,{loop:true,caps:false})
  for(const k of sides){
    f.box(0,.696,k*.544,2.95,.152,.092,oak)
    f.box(k*1.405,.696,0,.121,.152,1.106,oak)
    for(const j of sides){
      const x=1.396*k,z=.547*j
      revolve(f,dark,[[0,.059],[.037,.063],[.088,.04],[.135,.073],[.186,.05],[.607,.05],[.655,.094],[.783,.084]],
        {x,z,steps:14,caps:true,creases:[1,4,5,6]})
      const stem=samples(62,t=>[x+.045*Math.cos(6*pi*t),.154+t*.441,z+.045*Math.sin(6*pi*t)])
      sweep(g,oak,stem,samples(9,u=>[.035*Math.cos(2*pi*u),.035*Math.sin(2*pi*u)],true),
        {smooth:true,closed:true,caps:true,range:185})
      for(const y of [.16,.614])f.cyl(x,y,z,.082,.082,.043,oak,12)
    }
    const box=placed(f,-.126,k*.308,k>0?pi:0,.844)
    box.box(0,.149,0,1.007,.298,.502,oak)
    box.box(0,.303,0,1.028,.057,.534,dark)
    for(const j of sides){
      box.box(j*.5035,.153,0,.011,.236,.376,brass)
      box.cyl(j*.516,.155,0,.049,.049,.03,dark,12,pi/2)
      box.box(j*.417,.149,.255,.078,.293,.012,brass)
    }
    box.box(0,.197,.255,.192,.155,.02,brass)
    box.ball(0,.201,.27,.02,.031,.007,dark)
    for(const k of sides){
      const p=placed(box,k*.522,0,k*pi/2,.156)
      const ring=samples(18,t=>[.055*Math.cos(t*2*pi),.054*Math.sin(t*2*pi)-.009,.021],true)
      sweep(p,brass,ring,samples(6,t=>[.009*Math.cos(t*2*pi),.009*Math.sin(t*2*pi)],true),
        {loop:true,closed:true,smooth:true,up:[0,0,1],range:185})
      p.box(0,.043,.009,.043,.032,.038,brass)
    }
  }
  for(const k of sides){
    f.box(1.02,.849,k*.234,.302,.012,.378,ivory,k*.087)
    f.box(1.022,.856,k*.231,.302,.004,.378,ivory,k*.048)
    f.beam(.892,.865,k*.153,1.082,.865,k*.323,.011,dark)
    f.beam(.871,.865,k*.134,.892,.865,k*.153,.009,brass)
    f.cyl(.711,.892,k*.153,.049,.066,.087,dark,8)
    f.cyl(.711,.951,k*.153,.039,.049,.035,brass,8)
  }
}

export function floor(m){
  // Cut individual boards to the canted ends. Stagger the scarf joints
  // and keep the last board underneath the skirt at each corner.
  const boards=retain(m,'floorboard-ends')
  for(let i=-32;i<=32;i++){
    const z=i*.188,r=11.21-Math.max(0,Math.abs(z)-3.804)
    const butt=1.236*(i%4)-1.77
    let x=-r
    for(let j=-3;j<=4;j++){
      const end=Math.min(r,butt+j*4.928)
      if(end<=x)continue
      boards.box((x+end)/2,-.069,z,end-x,.138,.188,board((i+j)%3?sycamore:maple))
      x=end
    }
  }
  for(const k of sides)for(const j of sides){
    for(let row=0;row<5;row++){
      const x=k*(k<0?4.113:4.824),len=k<0?5.817:7.238
      bench(placed(m,x,j*(1.824+.893*row),j<0?pi:0,0),len,row<2)
    }
  }
  platform(placed(m,-9.517,0,0,0),2.877,6.092)
  chair(placed(m,-9.62,0,pi/2,.258))
  table(placed(m,-5.212,0,0,0))
  for(const k of sides){
    bench(placed(m,-9.718,1.836*k,-pi/2,.258),1.924,false)
    bench(placed(m,9.834,1.882*k,pi/2,0),2.425,false)
  }
}

// The plate records two sizes of dark-framed portrait and a few small
// oblongs. Use anonymous impressions. The sitters cannot be identified.
export function pictures(f,i){
  const row=i===0?[-7.12,-6.15,-5.19,-3.53,-2.47,-.77,.564,2.59,3.514,5.354,6.671,7.392]:
    i===4?[2.503,3.496,4.686,5.836,6.954]:i%2?[.833]:[0]
  if(i===6)for(const k of [-1,0,1]){
    const p=placed(f,3.477*k,-.517,pi,k?7.192:7.789),w=k?.409:.822,h=k?.578:1.28
    p.box(0,0,0,w,h,.069,dark)
    tradePrint(p,'portrait',0,0,.036,w-.073,h-.073,k?0:1)
    sweep(p,brass,[[-w/2,-h/2,.032],[-w/2,h/2,.032],[w/2,h/2,.032],[w/2,-h/2,.032]],
      [[0,0],[.018,.018],[.036,.013],[.038,-.012]],{up:[0,0,1],loop:true,closed:true,range:120})
  }
  for(const [j,x] of row.entries()){
    const wide=j%4===2,h=wide?.491:j%3===1?.931:.662,w=wide?.647:h*.754
    const p=placed(f,x,-.507,pi,j%3?2.288:2.149)
    p.box(0,0,0,w,h,.062,dark)
    p.box(0,0,.033,w-.078,h-.078,.012,ivory)
    tradePrint(p,wide?'landscape':'portrait',0,0,.041,w-.178,h-.171,j+i)
    sweep(p,brass,[[-w/2,-h/2,.032],[-w/2,h/2,.032],[w/2,h/2,.032],[w/2,-h/2,.032]],
      [[0,0],[.018,.018],[.036,.013],[.038,-.012]],{up:[0,0,1],loop:true,closed:true,range:120})
  }
}
