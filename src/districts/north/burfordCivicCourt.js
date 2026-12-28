import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {flutedRespond} from '../../architecture/classical/pilaster.js'
import {balustrade} from '../../architecture/circulation/stairs.js'
import {acanthus} from '../../architecture/classical/orders.js'
import {pediment,entablature} from '../../architecture/classical/portico.js'
import {scroll,spear,ironBar} from '../../architecture/craft/wrought.js'
import {stoneBed,stoneSteps} from '../../architecture/masonry/jointedStone.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {face,groundLevel,gradedSill,sides,pi,trim,oak,iron,slate} from '../../architecture/range.js'
import {ashlar,honey} from './burfordStone.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {plot,light,entry,cornice,stoneChimney,lime,gold,walling,putty} from './burfordCivicDetail.js'

// The service gate retains its shallow segment. The police doorway
// uses the same rebated jambs and a separate four-centred head.
function archLeaf(f,id,x,width,sill,spring,rise,paint,pointed=false){
  const r=width/2,head=archPath(x,spring,r,rise,pointed,9)
  const draw=mouldings(f),trace=stoneTrace(draw)
  f.door({id,x,width,height:spring-sill,sill,paint,kind:'boarded',paired:!pointed})
  f.aperture({x,width,base:spring,top:spring+rise})
  const stone=new Color(ashlar)
  trace.plane(stone,0,[...head.slice(0,10),[x-r,spring+rise]])
  trace.plane(stone,0,[...head.slice(9),[x+r,spring+rise]])
  trace.bevel(new Color(honey),head,0,head,-.092)
  trace.plane(new Color(paint),-.092,head)
  const order=[[x-r,sill],...head,[x+r,sill]]
  section(order,[[0,-.04],[0,.034],[.062,.113],[.097,.092],[.132,.145],[.2,.143],[.2,-.006]],
    (...p)=>draw(stone,...p))
}

function capitals(f){
  flutedRespond(placed(f,0,.053,0,2.353),
    {width:.567,depth:.203,height:5.997,flutes:6,colour:ashlar,cable:.295,frontOnly:true})
  for(const j of [-1,0,1])
    acanthus(face(f,j*.203,.204),{y:8.377,radius:.051,width:.296,height:.418,colour:trim})
  for(const j of sides)
    acanthus(face(f,j*.158,.19),{y:8.629,radius:.052,width:.32,height:.349,colour:ashlar,angle:.388*j})
}

function pier(f,x){
  f.box(x,2.124,.108,.724,.504,.389,gold)
  f.box(x,8.348,.101,.659,.083,.433,lime)
  f.box(x,8.661,.071,.584,.576,.397,gold)
  for(const j of sides){
    f.cyl(x+j*.291,8.891,.289,.096,.117,.193,lime,12,0,pi/2)
  }
  f.box(x,9.003,.128,.872,.104,.546,lime)
}

// The oversailing key at the head of one sash is also the pendant
// beneath the next. Stop the horizontal rustication at the apron.
function key(f,bed,x,y,apron){
  const a=y+.484
  const shape=(l,r,L,R,b,t,c,z)=>bed.stone([[x+l,b],[x+r,b],[x+R,t],[x+L,t]],z,z+.006,new Color(c))
  for(const k of sides){
    const p=k*.421,q=k*.534
    shape(p-.237,p+.237,q-.284,q+.284,y,a,honey,.103)
  }
  shape(-.183,.183,-.253,.253,y-.033,apron?a+.349:a+.034,trim,.159)
  if(apron){
    for(const k of sides)f.box(x+k*.537,a+.252,.048,.441,.517,.167,lime)
    f.box(x,a+.425,.04,.719,.183,.212,lime)
  }
}

function standards(s,x,z,y,w,h,n,points){
  const f=retain(s,'forecourt')
  for(const j of [.045,h-.124])f.box(x,y+j,z,w,.047,.054,iron)
  for(let j=0;j<=n;j++){
    const u=x+w*(j/n-.5)
    f.box(u,y+h/2,z,j===0||j===n?.046:.026,h,.033,iron)
    if(points)points.push({x:u,y:y+h-.052,z})
  }
}

// NHLE 1223874 and POX0005937. Two close pairs of scroll standards,
// spear heads and a high crest over the meeting stiles of the gates.
// Set the leaves back against the yard for an open approach.
function gates(s){
  const z=6.47,a=1.212,low=gradedSill(s,0,2*a,.033,z)
  const f=face(s,0,z),bar=retain(f,'gate'),points=[]
  for(const k of sides){
    const j=k*(s.w/2+a)/2,w=s.w/2-a
    const h=low+.906
    // The wider course bears on the wall. Stop the core at its bed
    // so only one material owns the exposed end by the gate.
    f.box(j,h-1.194,0,w,1.595,.359,gold)
    f.box(j,h-.136,0,w,.521,.398,lime)
    f.box(j,h+.163,0,w+.037,.119,.487,trim)
    f.obstacle(j,0,w,.409)
    standards(f,j,0,h+.202,w,1.477,26,points)
    for(const x of [k*(a+.121),j]){
      for(const side of sides)bar.box(x+side*.121,low+1.791,.027,.044,1.894,.069,iron)
      // A single alternating waved flat bar ties each paired standard.
      ironBar(f,Array.from({length:32},(_,j)=>[x+.121*Math.cos(j*pi/5),low+1.123+j*.048,.069]),
        {colour:iron,width:.019})
      scroll(f,{x,y:low+2.715,z:.04,radius:.159,turns:.877,colour:iron})
    }
    const leaf=face(f,k*a,0,-k*pi/2)
    standards(leaf,-k*a/2,0,low+.049,a,2.528,9,false)
    leaf.obstacle(-k*a/2,0,a,.072)
    for(const d of [.274,2.196])bar.box(k*a,low+d,0,.136,.083,.137,iron)
    for(let n=0;n<4;n++){
      const y=low+2.704+n*.222,x=k*(a-.24*n)
      scroll(f,{x,y,z:.021,radius:.161,turns:1.098,start:k*pi/2,hand:k,colour:iron,
        to:[x-k*.21,y+.087,.021]})
    }
    scroll(f,{x:k*.224,y:low+3.536,z:.016,radius:.231,turns:1.25,start:pi/2,hand:k,
      colour:iron,to:[0,low+3.736,.019]})
  }
  repeatRelief(f,points,g=>spear(g,{height:.171,colour:iron}))
  for(const h of [2.596,2.694])
    ironBar(f,Array.from({length:23},(_,i)=>[a*(i/11-1),low+h+.465*(1-Math.cos(pi*i/11)),0]),
      {width:.031,depth:.048,colour:iron})
  bar.box(0,low+3.68,0,.056,.628,.077,iron)
  spear(f,{x:0,y:low+3.954,height:.221,colour:iron})
}

function stair(f){
  const foot=gradedSill(f,0,2.47,-.015,2.584),sill=foot+1.073
  const rise=(sill-foot)/6
  stoneSteps(placed(f,0,2.579,0,foot),{count:6,going:.335,rise,width:2.529,splay:.011})
  // The main steps bridge the basement door. The bottom part of
  // the areaway is lost within the 1 m terrain surface.
  f.box(0,sill-.113,.311,2.426,.224,.764,lime)
  for(const k of sides){
    f.box(k*1.255,sill-.712,.316,.249,1.528,.793,gold)
    f.beam(k*1.263,sill-.069,.534,k*1.263,foot+.026,2.537,.242,lime)
    const rail=retain(f,'stair-rail')
    const path=[[k*1.253,sill+.925,.093],[k*1.253,sill+.925,.659],[k*1.253,foot+.97,2.541]]
    ironBar(f,path,{width:.054,depth:.072,colour:iron,up:[1,0,0]})
    for(let i=0;i<10;i++)rail.box(k*1.253,foot+.463+i*rise*.583,2.522-i*.208,.029,.981,.028,iron)
    rail.box(k*1.253,foot+.337,2.519,.087,1.436,.085,iron)
  }
  f.obstacle(0,1.298,2.709,2.608)
  f.door({id:'basement',width:1.024,height:.963,sill:sill-1.226,kind:'boarded',paint:oak})
  f.door({id:'entrance',width:1.175,sill,height:3.562-sill,paint:oak,trim:putty,paired:true,fanlight:'square',fanHeight:.542})
  for(const k of sides)for(let i=0;i<7;i++){
    const h=(4.136-sill)/7
    f.box(k*.791,sill+(i+.5)*h,.106,i%2?.282:.395,h-.012,.336,i%2?lime:gold)
  }
  f.box(0,4.356,.092,1.677,.477,.306,lime)
  for(const k of sides)f.box(k*.759,4.37,.195,.219,.522,.323,gold)
  pediment(f,{y:4.657,z:.344,width:1.877,rise:.552,depth:.379,colour:trim,stonework:honey})
}

// Former Jordan mansion. POX0005937 c.1905 anchors the 1849 facade:
// five sash axes with deep aprons, six cable-fluted responds and the
// Wesleyan inscription under the pierced balustrade. No earlier vases.
export function chapel(front){
  const w=front.w-1.745,s=face(front,0,0),d=10.95,h=10.097
  s.w=w
  const {front:f,rear,ends}=streetRange({...plot(s,'wesleyan',d,h,3.258,lime,
    'POX0005937, NHLE 1223964, 1223874','Rear sash heights, basement extent, capitals and gate scrolls',slate),
    gableEnds:[1]},s)
  const bay=(w-.64)/5,bed=stoneBed(f,{scale:'medium',joint:.014})
  for(let i=-2;i<=2;i++){
    const x=i*bay
    if(i){
      light(f,'low-'+i,x,.851,1.014,1.098,'segmental',3,2,{rise:.124})
      light(f,'chapel-'+i,x,3.457,.977,2.132,'sash',1,2)
      key(f,bed,x,4.552,true)
    }
    light(f,'gallery-'+i,x,6.816,1.007,2.176,'sash',1,2)
    f.box(x,5.672,.056,1.201,.104,.304,lime)
    key(f,bed,x,7.931,false)
  }
  const run=bay-.806
  repeatRelief(f,[-2,-1,0,1,2].map(i=>({x:i*bay,y:h+.069,z:.024})),g=>
    balustrade(g,{path:[[-run/2,0,0],[run/2,0,0]],spacing:run/5,height:.731,colour:trim}))
  repeatRelief(f,Array.from({length:6},(_,i)=>({x:(i-2.5)*bay})),capitals)
  stair(f)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*bay
    pier(f,x)
    f.box(x,h+.413,.031,.673,.883,.364,lime)
  }
  f.box(0,h+.038,.023,w,.158,.422,gold)
  f.box(0,h+.891,.019,w+.144,.163,.514,trim)
  for(let i=0;i<20;i++)f.course({y:2.291+i*.339,z:.022,height:.312,depth:.081,material:lime})
  f.course({y:1.973,z:.066,height:.207,depth:.395,material:gold})
  const span=w/2+.106
  entablature(f,{path:[[-span,9.053,-.41],[-span,9.053,0],[span,9.053,0],[span,9.053,-.41]],
    depth:.303,height:1.044,colour:ashlar,modillions:.416})
  f.sign('W E S L E Y A N   C H A P E L   1 8 4 9',0,9.551,.419,6.217,.343,honey,'#f2e7c9')
  for(let i=-3;i<=3;i++){
    const x=i*1.523
    for(const y of [3.447,6.56])light(rear,'rear-'+i+'-'+y,x,y,1.042,1.973,'segmental',3,5,{rise:.141})
    if(!(i%2))light(rear,'yard-'+i,x,.919,1.239,.937,'square',2,3)
  }
  for(const k of sides)for(let i=0;i<21;i++)
    rear.box(k*(w/2-.229),.185+i*.458,.021,i%2?.397:.571,.438,.124,gold)
  const side=ends[1]
  archLeaf(side,'side-entrance',1.387,1.812,gradedSill(side,1.387,1.812),2.572,.314,oak)
  gates(s)
  const sideW=front.w-w+.589,z=6.47,x=w/2+sideW/2
  const court=f.elevation('yard-gate',face(s,x,z),{width:sideW,base:-1,top:3.157,wall:gold,skin:true})
  const sill=gradedSill(court,0,1.64)
  archLeaf(court,'gate',0,1.611,sill,2.614,.232,'#564431')
  cornice(court,0,3.121,.039,sideW+.135)
  court.box(0,2.937,.083,.234,.347,.231,lime)
  for(const k of sides)for(let i=0;i<8;i++)
    court.box(k*.999,.175+i*.364,.049,i%2?.203:.296,.35,.205,lime)
  court.box(0,1.063,-.258,sideW,4.183,.213,walling)
  court.block(0,-.176,sideW,.413)
  parcel([s.survey(-w/2,0),s.survey(w/2,0),s.survey(w/2,6.5),s.survey(-w/2,6.5)],gravel)
  path([s.survey(0,0),s.survey(0,8.53)],2.58)
}

// 164 High Street, William Wilkinson 1869. NHLE 1224739 and OS SP2512.
// Individual plate sashes sit behind chamfered mullions. The string
// climbs twice to clear the pointed doorway. Lettering unconfirmed.
export function policeCourt(front){
  const s=face(front,0,-1.436),w=front.w,d=7.337
  s.w=w
  const {front:f,rear}=streetRange(plot(s,'police',d,6.74,3.357,walling,
    'NHLE 1224739','Setback, inscription, exact plinth steps, rear openings','#875e4f'),s)
  const draw=mouldings(f),colour=new Color(ashlar)
  function surround(path,profile){
    section(path,profile,(...p)=>draw(colour,...p))
  }
  for(const [x,y,n] of [[-4.34,2.109,3],[4.34,2.109,3],[-4.34,5.243,2],[0,5.243,2],[4.34,5.243,2]]){
    const step=n===3?.853:.926,width=step*n-.123,r=width/2,h=n===3?.918:.887
    for(let i=0;i<n;i++){
      const u=x+step*(i-(n-1)/2)
      light(f,'sash-'+x+'-'+y+'-'+i,u,y,step-.123,h*2,'sash',1,2)
      if(i)surround([[u-step/2,y-h],[u-step/2,y+h]],
        [[-.063,-.01],[-.063,.072],[-.025,.121],[.025,.121],[.063,.072],[.063,-.01]])
    }
    surround([[x-r,y-h],[x-r,y+h],[x+r,y+h],[x+r,y-h]],
      [[0,-.022],[0,.071],[.076,.123],[.165,.123],[.165,-.022]])
    f.box(x,y-h-.067,.057,width+.386,.142,.284,lime)
    f.box(x,y-h-.161,.041,width+.298,.074,.181,gold)
  }
  const low=gradedSill(f,0,1.63)
  archLeaf(f,'station',0,1.544,low,2.449,.481,'#374653',true)
  f.box(0,low-.178,.162,2.011,.343,.488,lime)
  f.sign('POLICE',0,3.402,.103,1.574,.374,'#364056',trim)
  surround([[-w/2,3.331],[-1.582,3.331],[-1.366,3.826],[1.366,3.826],[1.582,3.331],[w/2,3.331]],
    [[-.105,0],[-.105,.117],[-.049,.202],[.031,.202],[.081,.155],[.081,.035],[.081,-.011]])
  for(const k of sides){
    stoneChimney(s,k*(w/2-.537),10.016,-d/2,.932,1.229,walling)
    for(const x of [1.831,4.539])light(rear,'upper-'+x*k,x*k,5.065,1.107,1.726)
    light(rear,'yard-'+k,4.332*k,2.449,1.687,1.682,'sash',2,2)
    const n=4,len=(w/2-1.296)/n
    for(let j=0;j<n;j++){
      const x=k*(1.296+len*(j+.5)),z=1.439,top=gradedSill(s,x,len,.412,z)
      s.box(x,top-.753,z,len,1.437,.281,gold)
      s.box(x,top-.021,z,len,.122,.349,lime)
      s.obstacle(x,z,len,.313)
      standards(s,x,z,top,len-.019,1.074,7,false)
    }
  }
  entry(rear,'yard',0,1.179,oak)
  // Worn approach on the lower side of the standard on the bank.
  path([[-25899.43,-5530.26],[-25902.2,-5532.59],[-25904.4,-5532.36],s.survey(0,.114)],1.48)
}
