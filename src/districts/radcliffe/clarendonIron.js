import {face,pi,sides} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {carving} from '../../architecture/ornament/relief.js'
import {armorialShield} from '../../architecture/ornament/heraldry.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {scroll,castLeaf,collar,spear,ironBar} from '../../architecture/craft/wrought.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {material} from '../../architecture/materials.js'
import {arch,iron,stone,trim,wall,bed,depth} from './clarendonWindows.js'
import {spring,throat} from './clarendonPassage.js'
import {halfFlight} from './broadLevels.js'

const gilt=material('brass','#c59d51'),blue='#223456',silver='#ece3c8'
const edge=material('iron','#42423b')
function crown(g){
  g.slab([[-.45,-.24],[.44,-.24],[.5,.25],[.22,.04],[0,.318],[-.22,.04],[-.5,.25]],0,.08,.017)
  g.block(0,-.188,.078,.88,.08,.024)
}
function book(g){
  for(const k of sides){
    g.slab([[0,-.238],[k*.431,-.29],[k*.431,.267],[0,.289]],0,.033,.013)
    g.tint(silver).slab([[0,-.183],[k*.315,-.174],[k*.371,-.206],
      [k*.371,.221],[k*.17,.248],[0,.21]],.023,.026,.006)
    for(let i=-3;i<=3;i++)g.block(.462*k,i*.077,.018,.063,.033,.011)
  }
}

function arms(f){
  const y=spring+.562,size=.553
  armorialShield(f,{x:0,y,z:0,size,field:blue,colour:gilt,range:240,charges:[
    {kind:crown,x:-.214,y:.369,size:.283},{kind:crown,x:.214,y:.369,size:.283},
    {kind:crown,y:-.343,size:.252},{kind:book,y:.038,size:.85}
  ]})
  for(const k of sides){
    const words=k<0?['DOMI','NUS','ILLU']:['MINA','TIO','MEA']
    for(const [j,text] of words.entries())
      inscription(f,{text,x:k*.087,y:y+.053-.055*j,z:.108,colour:blue,height:.031,advance:.973,range:48})
  }
  // Two straps pick up the scrolls at the back of the shield.
  for(const v of [-.092,.178]){
    f.box(0,y+v,-.021,.692,.036,.023,iron)
    for(const k of sides){
      f.ball(k*.193,y+v,-.034,.012,.012,.008,edge)
      f.ball(k*.328,y+v,-.034,.011,.011,.007,edge)
    }
  }
}

// Edwin Gunn, Details pp.183–186, Old Clarendon Press. Keep the leaves
// hammered out on both sides above the waist. The vulnerable lowest
// panel uses scrolls instead. See also HE CC50/00372 and Oxon Recorder
// 98 (2024) pp.7–8 on the payments to Booth. Bends and gauges inferred.
function ring(f,x,y,r,z=0){
  ironBar(f,samples(33,t=>[x+r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t),z]),
    {width:.018,depth:.026,colour:edge})
}
function knot(f,x,y,r){
  ring(f,x,y,r)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    ironBar(f,samples(9,t=>{
      const b=a+.314*Math.sin(2*pi*t),d=r*(.512-.408*Math.cos(2*pi*t))
      return [x+d*Math.cos(b),y+d*Math.sin(b),.014]
    }),{width:.011,depth:.018,colour:edge})
  }
  f.ball(x,y,.024,r*.138,r*.138,.018,edge)
}

const hingeHeights=[.322,1.084,2.88,3.423]
function leaf(f,hand){
  const w=1.246
  const p=retain(f,'clarendon-gate',185)
  for(const k of sides){
    for(const u of [.533,.602])p.box(k*u,1.869,0,u>.54?.041:.021,3.582,.058,iron)
    for(const y of [.14,.801,.977,2.989,3.61]){
      p.box(k*.602,y,.002,.074,.069,.082,edge)
      f.ball(k*.602,y,.052,.014,.014,.012,iron)
    }
    if(k===hand)for(const y of hingeHeights){
      p.cyl(k*.619,y,0,.039,.039,.152,iron,12)
      collar(f,{x:k*.619,y:y-.062,r:.047,colour:edge})
      collar(f,{x:k*.619,y:y+.062,r:.047,colour:edge})
    }
  }
  for(const y of [.088,.157,.799,.958,3.011,3.161,3.557,3.642])
    p.box(0,y,0,w,.038,.059,iron)
  for(const y of [.878,3.088])for(let i=-4;i<=4;i++)ring(f,i*.118,y,.056)
  knot(f,0,.474,.142)
  knot(f,0,1.992,.202)
  knot(f,0,3.356,.125)
  for(const k of sides){
    for(const j of sides){
      scroll(f,{x:k*.322,y:.474+j*.147,radius:.144,turns:1.26,start:pi*j/2,hand:k*j,
        to:[k*.079,.474+j*.113,0],colour:iron})
      const shoe=.474+j*.301
      p.box(k*.322,shoe,0,.059,.051,.049,edge)
      f.ball(k*.322,shoe,.026,.009,.009,.006,iron)
      scroll(f,{x:k*.281,y:1.992+j*.33,radius:.232,turns:1.34,start:pi*j/2,hand:k*j,
        to:[k*.127,1.992+j*.144,0],colour:iron})
      scroll(f,{x:k*.265,y:1.992+j*.77,radius:.177,turns:1.14,start:-pi*j/2,hand:-k*j,
        to:[k*.047,1.992+j*.911,0],colour:iron})
      ironBar(f,[[0,1.992+j*.193,0],[k*.086,1.992+j*.212,0],[k*.134,1.992+j*.478,0],
        [k*.068,1.992+j*.734,0],[k*.047,1.992+j*.911,0]],{width:.016,depth:.023,colour:edge})
      ironBar(f,[[k*.281,1.992+j*.562,0],[k*.265,1.992+j*.593,0],
        [k*.376,1.992+j*.643,0],[k*.53,1.992+j*.558,0]],{width:.019,depth:.026,colour:iron})
      p.box(k*.274,1.992+j*.578,0,.054,.036,.051,edge)
      f.ball(k*.274,1.992+j*.578,.027,.009,.009,.006,iron)
      for(const side of sides)for(const [u,v,a] of [[.086,.212,.16],[.134,.478,.73],[.068,.734,-.197]]){
        const plate=side>0?f:face(f,0,0,pi)
        castLeaf(plate,{x:k*u,y:1.992+j*v,angle:(j<0?pi:0)+k*j*a,
          length:.235,width:.082,colour:edge})
      }
      ironBar(f,[[0,1.992+j*.194,.008],[k*.042,1.992+j*.744,.013],[0,1.992+j*.997,0]],
        {width:.019,depth:.025,colour:iron})
    }
    scroll(f,{x:k*.308,y:3.356,radius:.161,hand:k,start:pi/2,to:[k*.106,3.356,0],colour:iron})
    ironBar(f,[[k*.318,3.555,0],[k*.308,3.517,0],[k*.466,3.432,0],
      [k*.453,3.297,0],[k*.264,3.212,0],[k*.236,3.163,0]],{width:.016,depth:.019,colour:edge})
    castLeaf(f,{x:k*.264,y:3.212,angle:k*.476,length:.147,width:.061,colour:edge})
  }
  const x=-hand*.418,boss=carving(f,{x,y:.883,z:.014,colour:iron})
  p.box(-hand*.533,.883,.047,.181,.045,.022,edge)
  boss.block(0,0,0,.168,.204,.057,.007)
  boss.oval(0,0,.058,.036,.032,.018)
  for(const i of sides)for(const j of sides)
    boss.oval(i*.063,j*.079,.058,.007,.007,.004,6)
  ring(f,x,.831,.054,.086)
}

export function gates(f){
  const y=spring-.015,z=-.249
  const g=face(f,0,z)
  f.part('gates',{kind:'gate',x:0,y:2.566,z,width:throat*2,height:5.132})
  g.box(0,y-.065,0,throat*2,.123,.119,iron)
  g.box(0,y-.102,.066,throat*2,.024,.019,edge)
  for(const r of [1.241,1.338])ironBar(g,arch(0,y,r,r,48).map(([u,v])=>[u,v,0]),
    {width:.044,depth:.078,colour:iron})
  for(const k of sides){
    const x=1.244*k
    g.box(1.328*k,y/2,0,.088,y,.101,iron)
    g.box(1.297*k,.237,0,.093,.146,.134,edge)
    const open=face(g,x,-.638,-k*pi/2)
    for(const h of hingeHeights)g.box(k*1.284,h,-.017,.093,.039,.058,iron)
    leaf(open,k)
    open.obstacle(0,0,1.246,.097)
    for(const [u,v,r,a,X,Y] of [[.474,.332,.25,-1.57,.136,.04],[.932,.301,.201,1.57,.571,.637],
      [.488,.834,.195,0,.292,1.176],[.126,1.076,.109,0,0,.826],
      [.477,.662,.113,-1.57,.339,.618],[.769,.764,.123,1.57,.488,.834],
      [.939,.589,.097,0,.824,.134],[.668,.413,.116,0,.486,.082]]){
      const spiral=scroll(g,{x:u*k,y:y+v,radius:r,start:k<0?pi-a:a,turns:1.411,hand:k,
        to:[X*k,y+Y,0],colour:iron})
      const [x,h]=spiral[0]
      castLeaf(g,{x,y:h,angle:-k*.643,length:r*.921,width:r*.359,colour:edge})
    }
    for(let i=0;i<6;i++){
      const a=(i+.5)*pi/12
      g.ball(k*1.286*Math.cos(a),y+1.286*Math.sin(a),0,.038,.038,.041,edge)
    }
    ironBar(g,[[0,y+.02,.027],[k*.227,y+.178,.027],[k*.339,y+.618,.017],
      [k*.143,y+.87,0],[0,y+1.229,0]],{width:.024,depth:.028,colour:edge})
    const branch=[[.227,.178],[.474,.082],[.686,.197],[.824,.134],[1.106,.105],[1.242,.035]]
    ironBar(g,branch.map(([u,v])=>[k*u,y+v,0]),{width:.023,depth:.033,colour:iron})
    for(const [u,v,a] of [[.474,.082,1.221],[.686,.197,.211],[.824,.134,-.89],
      [1.106,.105,.403],[.339,.618,.86],[.143,.87,.984]]){
      castLeaf(g,{x:k*u,y:y+v,angle:k*a,length:.209,width:.072,colour:edge})
      g.ball(k*u,y+v,.016,.017,.017,.012,edge)
    }
  }
  arms(g)
}

// The basement screen turns off Broad before the Catte Street corner.
// The last bay at the south end lands on the existing Old Schools pier.
function panel(f,w,low,high,wallTop){
  const p=retain(f,'clarendon-screen',185)
  if(wallTop){
    f.box(0,low/2-.969,0,w,low+1.8,.411,wall)
    course(f,stone,[[-w/2,low-.166,0],[w/2,low-.166,0]],
      profile(-.246,0).projection(.481).fillet(.044).ovolo(.042,.044).fillet(.064).weather(.523,.014).points)
  }
  f.obstacle(0,0,w,wallTop?.418:.055)
  const n=Math.round(w/.156)
  for(const y of [low+.078,high-.105])p.box(0,y,0,w,.035,.054,iron)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),stay=i%10===5
    p.box(x,(low+high)/2,0,stay?.048:.027,high-low,.032,iron)
    p.box(x,low+.036,0,.052,.039,.054,edge)
    spear(f,{x,y:high-.033,height:stay?.175:.122,colour:iron})
    for(const y of [high-.106,low+.077])f.ball(x,y,.029,.01,.011,.006,edge)
    if(stay){
      ironBar(f,[[x,high-.102,-.014],[x,high-.262,-.126],[x,low+.107,-.244],
        [x,low+.063,-.231],[x,low+.022,-.126]],{width:.026,depth:.029,colour:iron,up:[1,0,0]})
      for(const k of sides)scroll(f,{x:x+k*.075,y:high-.238,radius:.059,
        turns:.917,start:pi/2,hand:k,to:[x,high-.105,0],colour:edge})
    }
  }
}
function pier(f){
  f.block(0,0,1.125,1.125,false)
  f.box(0,.79,0,1.125,4.01,1.125,wall)
  f.box(0,3.283,0,1.126,.912,1.126,trim)
  for(const [y,w,h,c] of [[.223,1.238,.143,trim],[2.813,1.231,.133,bed],[2.951,1.344,.153,trim],
    [3.739,1.282,.142,bed],[3.89,1.426,.16,trim],[4.008,1.304,.076,wall]])f.box(0,y,0,w,h,w,c)
}
export function railings(wing){
  const start=halfFlight+.017,last=18.824
  for(const k of sides){
    const limit=k<0?17.9:last,w=limit-start-.545
    panel(face(wing,k*(start+w/2),-11.1,pi),w,.076,1.759,true)
    const back=face(wing,0,depth+.813)
    panel(face(back,k*3.59,0),1.384,-.519,.296,false)
    const run=10.728
    for(const y of [-.035,.417])back.box(k*11.482,y,0,run,.034,.043,iron)
    for(let j=0;j<=6;j++){
      const x=k*(6.118+j*run/6)
      back.cyl(x,.004,0,.026,.034,1.064,iron,10)
      back.ball(x,.53,0,.066,.067,.066,iron)
      for(const y of [.417,-.036])collar(back,{x,y,r:.046,colour:edge})
    }
    back.obstacle(k*11.482,0,run,.048)
  }
  for(const v of [-11.1,-7.556])pier(face(wing,last,v))
  const side=face(wing,last,0,pi/2)
  panel(face(side,9.328,0),2.427,.075,1.759,true)
  panel(face(side,-.492,0),14.95,.632,2.338,true)
}
