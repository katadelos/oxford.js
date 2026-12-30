import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {carving} from '../../architecture/ornament/relief.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {run,sides,pi} from '../../architecture/range.js'
import {herm} from '../../university/broadHerm.js'
import {axis,yaw,going,bow,treadRadius,treadWidth,treadTop} from '../../survey/theatreGate.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {X,Z,c,s,angle} from './broadLevels.js'

// Broad Street c.1905. POX0101367, POX0066153, POX0591116, OS north.
// The second set of thirteen, 1868. The wicket takes up the short
// western return, not a fourteenth pier. The iron section, split stays
// and paired scrolls follow Street View yqqqGB3ohQJOOswgjjPjMA and the
// April 2026 reverse view from (526.74,13.48). Smith's joints inferred.
const ash=material('ashlar','#c5b293'),bed=material('weatheredAshlar','#a1927d')
const light='#d8c6a7',dark='#837664',iron='#2b2b28',edge='#45423b'
const anchor=(u,v)=>[X+c*u+s*v,Z+c*v-s*u]
const point=k=>[axis[0]+k*Math.cos(.246),axis[1]-k*Math.sin(.246)]
const line=[[498.445,50.734],[498.41,47.21],[499.54,43.75],[501.36,40.62],
  [503.85,37.96],[506.92,36.12],point(-1.714),point(1.714),
  [517.36,33.78],[521.04,33.99],[524.6,34.87],[527.98,36.37],[531.11,38.48]]
function pier(p,head){
  const w=head?.72:1.125
  p.obstacle(0,0,w,w)
  p.box(0,-.022,0,w+.158,1.51,w+.158,bed)
  p.box(0,.776,0,w+.159,.093,w+.159,dark)
  p.box(0,.856,0,w+.112,.076,w+.112,light)
  p.box(0,.906,0,w+.047,.036,w+.047,ash)
  const top=head?3.566:3.4
  p.box(0,(top+.924)/2,0,w,top-.924,w,ash)
  if(head){
    p.box(0,top-.037,0,w+.03,.078,w+.03,light)
    return
  }
  for(const [h,d,b,col] of [[3.422,.04,.046,dark],[3.48,.127,.076,ash],
    [3.554,.182,.072,light],[3.635,.288,.091,bed],[3.72,.225,.082,light],
    [4.061,.024,.60,ash],[4.396,.133,.081,dark],[4.499,.231,.134,light],
    [4.594,.296,.068,bed],[4.65,.206,.061,ash]])p.box(0,h,0,w+d,b,w+d,col)
}
const flat=[[-1,-.64],[1,-.64],[1,.64],[-1,.64]]
function curl(g,x,y,k,r,z=0,flip=1){
  const path=samples(28,t=>{
    const a=t*pi*1.83,R=r*(1-.859*t)
    return [x+k*Math.sin(a)*R,y+flip*Math.cos(a)*R,z]
  })
  g.tube(path,.012,{section:flat,caps:true})
  g.oval(...path.at(-1),.017,.017,.014,7)
}
function panel(a,b,press=false,r=.332){
  // The east return dies into the wider pier on one side only.
  // The last coping runs all the way into the press wall.
  const axis=run(...a,...b),l=press?.535:.332
  const f=placed(axis,(l-r)/2,0,0,0),w=axis.w-l-r
  const top=press?1.17:1.806,base=press?.5:.815
  const p=retain(f,'theatre-iron',185)
  f.obstacle(0,0,w,.492)
  f.box(0,base/2-.37,0,w,base+.74,.486,bed)
  f.box(0,base+.017,0,w,.041,.518,light)
  f.box(0,(base+top)/2,0,w,top-base-.026,.396,ash)
  for(const [h,d,t,col] of [[-.159,.425,.046,dark],[-.111,.469,.052,ash],
    [-.068,.538,.044,light],[-.04,.519,.012,dark],[0,.55,.073,bed]])
    f.box(0,top+h,0,w,t,d,col)
  const bar=press?1.37:1.97,mid=top+bar*.604,g=carving(f,{colour:iron,range:185})
  for(const y of [top+.154,mid])p.box(0,y,0,w,.036,.051,iron)
  const n=2*Math.round(w/.279)
  for(let i=1;i<n;i++){
    const x=(i/n-.5)*w,stay=i===n/2,h=top+bar+(stay?.211:0)
    p.box(x,(top+h)/2,0,stay?.046:.029,h-top,.032,iron)
    p.cyl(x,h+.064,0,.002,.022,.135,iron,4,0,0,pi/4)
    f.box(x,top+.046,0,.048,.019,.052,edge)
    for(const y of [mid,top+.154])f.box(x,y,.028,.022,.022,.009,edge)
    if(stay){
      for(const k of sides)curl(g,x+k*.056,h-.191,k,.05)
      const side=press?-1:1
      g.tube([[x,mid+.03,.021*side],[x,mid-.14,.128*side],[x,top+.134,.537*side],
        [x,top+.055,.516*side],[x,top+.04,.16*side]],.023,{section:flat})
      f.box(x,top+.048,.196*side,.102,.018,.119,iron)
      for(const j of sides)f.cyl(x+.033*j,top+.062,.18*side,.009,.009,.016,edge,6)
      for(const k of sides)curl(g,x+k*.059,top+.203,k,.056,0,-1)
    }
  }
}
function flight(f){
  // A single arc across each riser, concentric with its nosing. Cut
  // the bed back 19 mm under the lip and ease the top arris by 6 mm.
  for(let i=0;i<5;i++){
    const w=treadWidth(i),r=treadRadius(i),y=treadTop(i),g=carving(f,{colour:i%2?'#afa38d':'#b6aa96'})
    const ring=(h,d)=>[[-w+d,h,-.31],[w-d,h,-.31],...samples(40,t=>{
      const x=(1-2*t)*(w-d)
      return [x,h,bow(x,r-d)]
    })].reverse()
    g.skin([ring(-.22,.019),ring(y-.067,.019),ring(y-.06,0),ring(y-.006,0),ring(y,.006)],true,false,true)
    if(i)f.box(0,y-.25,-.31-(i-.5)*going,2.76,.5,going,bed)
  }
}
function entrance(){
  const f=site(0,0,...axis,-yaw)
  flight(f)
  // Wren's royal door is just off the centre of the iron gates. The
  // bed starts at the last inward riser and runs to the bottom tread.
  pavedApron(f,-1.388,-10.035,2.776,10.035-.31-4*going,3,13,.052)
  // Both leaves swing into the court. Fixed crest on the transom.
  const g=carving(f,{colour:iron})
  for(const y of [2.976,3.05])f.box(0,y,0,2.748,.055,.082,iron)
  for(const k of sides){
    const leaf=placed(f,k*1.302,0,-k*pi/2,.63),b=retain(leaf,'royal-gate',185)
    const scroll=carving(leaf,{colour:iron})
    for(const u of [0,1.263])b.box(-k*u,1.157,0,.053,2.264,.056,iron)
    for(const y of [.075,.853,.996,2.251])b.box(-k*.633,y,0,1.303,.041,.063,iron)
    for(let i=1;i<18;i++){
      const x=-k*i*1.263/18
      if(i%2){
        b.box(x,.289,0,.021,.407,.023,iron)
        b.cyl(x,.539,0,.001,.026,.1,iron,4)
      }else{
        b.box(x,1.161,0,.028,2.17,.028,iron)
        curl(scroll,x,.924,k,.06)
        for(const y of [.853,.996,2.251]){
          leaf.box(x,y,0,.044,.058,.069,iron)
          for(const j of sides)leaf.ball(x,y,j*.035,.008,.008,.004,edge)
        }
      }
    }
    for(const y of [.294,2.06]){
      leaf.cyl(0,y,0,.053,.053,.168,edge,12)
      leaf.box(0,y,.053,.124,.116,.082,iron)
      for(const j of sides){
        leaf.cyl(0,y+j*.081,0,.058,.058,.012,iron,16)
        leaf.ball(j*.035,y,.096,.013,.013,.007,edge)
      }
    }
    leaf.obstacle(-k*.633,0,1.32,.073)
    curl(g,.33*k,3.288,k,.221)
    curl(g,.714*k,3.204,-k,.135)
    curl(g,1.041*k,3.166,k,.094)
    curl(g,.092*k,3.69,-k,.079)
    curl(g,.164*k,3.32,-k,.114,0,-1)
    curl(g,.508*k,3.155,-k,.077)
    curl(g,.267*k,3.548,k,.091)
    g.tube([[0,3.488,0],[k*.11,3.605,0],[k*.179,3.632,0],[k*.259,3.64,0]],.012,{section:flat})
    g.tube([[0,3.104,0],[k*.103,3.125,0],[k*.201,3.215,0],[k*.414,3.234,0],
      [k*.583,3.213,0],[k*.719,3.083,0]],.013,{section:flat})
    for(const [u,y] of [[.33,3.507],[.718,3.339],[1.04,3.255],[.163,3.21]]){
      g.block(k*u,y,-.024,.03,.059,.048,.003)
      g.oval(k*u,y,.025,.007,.007,.005,8)
    }
    g.tube([[0,3.08,0],[k*.067,3.166,0],[k*.158,3.417,0],[k*.326,3.51,0],
      [k*.559,3.473,0],[k*.743,3.332,0],[k*1.044,3.259,0],[k*1.271,3.066,0]],.017,{section:flat})
  }
  f.box(0,3.477,0,.035,.814,.041,iron)
  f.cyl(0,3.937,0,.001,.054,.156,iron,5)
}
export function theatreScreen(){
  const f=run(...line[0],...line.at(-1))
  const m=building(f,{id:'broad-street/theatre-screen',period:1905,width:f.w,depth:.72,eaves:4.9,wall:ash,
    outline:line.concat(line.slice().reverse().map(([a,b])=>[a,b+.72])),
    source:'OS north plate. POX0101367, POX0066153, POX0591116. Street View yqqqGB3ohQJOOswgjjPjMA.',
    inferred:'Pier centres, iron sections, court steps, mantle folds and 1868 portraits.'})
  for(const [i,a] of line.entries()){
    const [u,v]=line[Math.max(i-1,0)],[x,z]=line[Math.min(i+1,12)]
    const turn=i===0?pi+.235:pi+Math.atan2(v-z,x-u)
    const p=site(0,0,...a,-turn)
    pier(p,true)
    herm(placed(p,0,0,0,3.565),i)
    m.elevation('head-'+i,p,{width:.72}).part('bust',{kind:'bust',x:0,y:4.21,z:0,width:.96,height:1.41})
    if(i&&i!==7)panel(line[i-1],a)
  }
  entrance()
  const corner=anchor(-17.9,-44.5),inner=anchor(-17.9,-40.63)
  for(const a of [corner,inner])pier(site(0,0,...a,-angle),false)
  panel(corner,inner,true,.535)
  panel(inner,line[11],true)
  panel(line.at(-1),anchor(-16.88,-29.1),false,-.015)
}
