import * as T from 'three'
import {coachbuilder,axis,both,brass,gold,iron,patina,steel,tar,rubber,
  pi,row,arc} from './bullnoseMetal.js'
import {lamp} from './bullnoseBonnet.js'
import {handwheel,speedometer,motorControls} from './bullnoseCockpit.js'
import {motorGear,paint,plate} from './motorGear.js'
import {body} from './familyBodies.js'
import {mph,kmh} from './transmission.js'

// Four cars for late 1913. The longitudinal sections at each change
// of moulding give station behind axle midpoint, half breadth, elbow
// rail height. Width low down is limited by the rear wheel track.
// Coach dimensions, colour, instruments and numbers are interpretations.
// The garage's agencies identify makes, not individual Oxford vehicles.

// Ford Touring. THF87472, 100 in wheelbase. English 760 x 90 tyres
// (Model T Ford Register GB, General Interest), Manchester right-hand
// controls. High two-piece windscreen, dark irons and hood stays after
// H&H lot 14 (1913 tourer). Early blue finish and controls after
// FordModelT.net, 1913 Model Description (US detail assumed for GB).
export const ford=car({
  // American Heritage Museum 1913 Touring. SAHB Technical Talk 14,
  // epicyclic low and reverse through the 40/11 axle.
  drive:{cylinders:4,top:45*mph,gears:[10,40/11],reverse:160/11},
  model:'Ford Model T',number:'BW 703',wheelbase:2.54,track:1.422,radius:.38,
  transverse:true,frame:.536,colour:'#202939',wing:'#17191d',body:'#192c41',
  hide:'#342827',trim:'#89623e',wheelRadius:.178,seat:.887,
  dash:-.53,height:1.27,screen:1.825,seatZ:.056,rearZ:1,roof:true,
  doors:[[-.41,-.013],[.454,.925]],
  sides:[[-.53,.506,1.258],[-.493,.516,1.233],[-.445,.52,1.098],
    [-.411,.525,1.092],[.02,.549,1.095],[.172,.554,1.118],[.217,.557,1.243],
    [.281,.56,1.245],[.327,.563,1.103],[.434,.574,1.095],[.95,.593,1.103],
    [1.005,.597,1.115],[1.085,.599,1.257],[1.27,.596,1.302],
    [1.379,.567,1.313],[1.453,.5,1.322],[1.495,.398,1.326],[1.504,0,1.331]],
  face:-1.425,header:1.145,radiator:.258,bonnet:.364,arch:.078,vents:0
})

// Standard Motor Club, Model S Rhyl (advertised August 1913).
// Minute Man's alphabetical list, p.169, 7 ft 6 in and 700 x 80.
// The short straight screen, red wheels and flared rear guards follow
// the club's cream example. Here without the optional single dickey.
export const standard=car({
  // Minute Man's list p.169, 1913 S. Speed from Auta5P, Rhyl.
  drive:{cylinders:4,top:60*kmh,gears:[14.7,8.1,4.6],reverse:18.4},
  model:'Standard S Rhyl',number:'BW 519',wheelbase:2.286,track:1.116,radius:.35,
  frame:.489,colour:'#a23021',wing:'#191d21',body:'#e8dbac',
  hide:'#653122',trim:'#913b24',wheelRadius:.178,seat:.761,
  dash:-.169,height:1.219,screen:1.66,seatZ:.397,doors:[[-.072,.393]],flag:true,
  sides:[[-.169,.409,1.19],[-.128,.437,1.173],[-.07,.45,1.062],[.015,.458,1.044],
    [.384,.49,1.045],[.52,.499,1.074],[.688,.498,1.128],[.768,.47,1.151],
    [.826,.39,1.153],[.845,.274,1.153],[.849,0,1.153]],
  face:-1.295,header:1.15,radiator:.214,bonnet:.335,arch:.171,vents:9
})

// Auta5P 1412, Roztoky 2008, 10/12 HP 2+2 (1914 survivor of the
// 1911–16 series). 2550 mm wheelbase, 1600 mm breadth. One door, side
// spare opposite it, long black swept wings, closed occasional seat.
export const belsize=car({
  // Auta5P speed. Use the British K in Minute Man's list p.40
  // (four speeds, 4 7/15 top) over the survivor's three-speed listing.
  drive:{cylinders:4,top:65*kmh,gears:[15.6,9.9,6.6,4+7/15],reverse:19},
  model:'Belsize 10/12',number:'FC 458',wheelbase:2.55,track:1.335,radius:.4,
  frame:.543,colour:'#244731',wing:'#141917',body:'#1d4932',
  hide:'#382c20',trim:'#b9a055',wheelRadius:.195,seat:.837,
  dash:-.155,height:1.324,screen:1.88,seatZ:.463,doors:[[-.06,.368]],
  sides:[[-.155,.456,1.257],[-.122,.474,1.249],[-.057,.499,1.125],[.183,.531,1.127],
    [.355,.551,1.144],[.425,.565,1.159],[.574,.569,1.233],[.718,.554,1.263],
    [.799,.517,1.279],[.852,.47,1.283],[.889,.355,1.286],[.894,0,1.289]],
  face:-1.443,header:1.257,radiator:.252,bonnet:.363,arch:.116,vents:11
})

// Arrol-Johnston 15.9. Minute Man's list, p.29 (1913), 9 ft 3 in,
// 815 x 105. Scuttle radiator and raked apron after the 1912 tourer
// XUU 1 at Beamish. Brass shoulders stand clear of the closed nose.
export const arrolJohnston=car({
  // Four-speed, 4:1 axle (p.29). Estimate 2,100 rpm with the
  // touring body, about 50 mph on the 815 mm wheels.
  drive:{cylinders:4,top:50*mph,gears:[14,8.6,5.7,4],reverse:17.2},
  model:'Arrol-Johnston 15.9',number:'AC 820',wheelbase:2.8194,track:1.392,radius:.4075,
  frame:.568,colour:'#9a3d29',wing:'#221c1c',body:'#a3402b',
  hide:'#432722',trim:'#e4bf7b',wheelRadius:.202,seat:.903,
  dash:-.287,height:1.398,screen:1.865,seatZ:.313,rearZ:1.277,
  doors:[[-.129,.285],[.743,1.198]],
  sides:[[-.287,.471,1.324],[-.188,.504,1.274],[-.132,.52,1.17],[.051,.536,1.147],
    [.289,.553,1.158],[.419,.565,1.219],[.514,.571,1.238],[.605,.581,1.247],
    [.724,.588,1.185],[1.181,.598,1.204],[1.331,.602,1.289],[1.536,.599,1.317],
    [1.634,.56,1.332],[1.696,.461,1.344],[1.726,.327,1.347],[1.738,0,1.348]],
  face:-1.546,header:1.069,radiator:.269,bonnet:.361,arch:.155,vents:6,scuttle:true
})

// Fold the bonnet about a continuous piano hinge. The straight bevel
// on the T gives way to a deep elliptic crown on the Standard.
function bonnet(b,c){
  const {dash,face,header,radiator,bonnet,arch,body,frame,vents,scuttle,transverse}=c
  const start=face+(scuttle?0:.104),end=dash-(scuttle?.137:.027),foot=frame+.017
  const at=(u,z)=>{
    const t=(z-start)/(end-start),w=radiator+(bonnet-radiator)*t
    const top=header+(scuttle?.142:transverse?.031:.038)*t
    const x=u*w
    const f=transverse?Math.min(1,(1-u)*3.1):Math.max(0,1-u**(scuttle?3:4))**.5
    return [x,top-arch*(1-f),z]
  }
  const line=(z,k)=>row(32,t=>{
    const [x,y]=at(1-(1-t)**2,z)
    return [k*x,y,z]
  })
  const stations=[start,start+.021,end-.023,end]
  if(scuttle){
    // A black baffle behind the side cores seals the two triangular
    // openings above the shoulders of the bonnet.
    b.box(0,(c.height+frame)/2-.041,end+.036,2*bonnet+.027,c.height-frame-.082,.039,tar)
  }
  b.box(0,foot-.014,(start+end)/2,2*bonnet,.028,end-start,iron)
  b.bar(at(0,start),at(0,end),.0058,iron)
  for(let i=0;i<13;i++){
    const d=(end-start)/13
    b.bar(at(0,start+i*d),at(0,start+(i+.66)*d),.0067,body)
  }
  for(const k of both){
    b.sheet(body,stations.map(z=>line(z,k)))
    const side=(z,h=foot,d=0)=>[k*(at(1,z)[0]+d),h,z]
    const shoulder=z=>side(z,at(1,z)[1])
    b.sheet(body,stations.map(z=>[shoulder(z),side(z),[k*bonnet,foot,z]]))
    b.bar(shoulder(start),shoulder(end),.0038,iron)
    for(let j=0;j<15;j++){
      const d=(end-start)/15,z=start+j*d
      b.bar(shoulder(z),shoulder(z+.75*d),.0051,body)
      b.ball(side(z,at(1,z)[1]-.015,.002),.003,body,8)
    }
    b.bar(side(start),side(end),.004,body)
    for(const z of [start+.009,end-.009])b.pipe(line(z,k),.0038,c.wing,8,32)
    for(let i=0;i<vents;i++){
      const z=start+(.19+i*.61/vents)*(end-start)
      const louvre=t=>{
        const h=foot+.074+t*(at(1,z)[1]-foot-.146)
        const q=Math.sqrt(Math.max(0,1-(2*t-1)**6))
        return [side(z-.025*q,h),side(z-.018*q,h,.008*q),
          side(z-.008*q,h,.014*q),side(z+.003*q,h,.014*q),side(z+.005*q,h)]
      }
      b.sheet(body,row(14,t=>louvre(t).slice(0,4)))
      b.sheet(tar,row(14,t=>louvre(t).slice(3)))
    }
    for(const z of [start+.064,end-.062]){
      b.turn(side(z,foot,.016),axis.y,patina,[[0,.014],[.011,.014],[.013,.006],
        [.118,.005],[.123,.008],[.135,.005],[.138,0]],14)
      b.bar(side(z-.023,foot+.12,.015),side(z+.023,foot+.12,.015),.005,brass)
      for(const h of [foot+.006,foot+.103])
        b.bar(side(z,h),side(z,h,.017),.0065,brass)
    }
    if(scuttle){
      b.sheet(body,[line(face,k),line(face,k).map(([x])=>[x,foot,face-.099])])
      b.pipe([...line(face,k),[k*radiator,foot,face-.099]],.007,brass)
      b.bar([0,header,face],[0,foot,face-.099],.0054,brass)
      for(let i=0;i<6;i++){
        const h=foot+.084+i*.044,z=face-.099*(header-h)/(header-foot)
        b.bar([k*.07,h,z-.009],[k*.198,h,z-.009],.007,iron)
        b.bar([k*.068,h+.005,z-.011],[k*.201,h+.005,z-.011],.005,body)
      }
    }
  }
  const crank=face-(scuttle?.157:.089)
  b.turn([0,frame+.024,crank],axis.z,iron,[[0,0],[0,.018],[.035,.018],[.045,.025],[.18,.024]])
  b.bar([0,frame+.024,crank],[-.098,frame-.062,crank],.012,iron)
  b.turn([-.098,frame-.062,crank],axis.z,steel,[[-.109,0],[-.107,.015],[-.099,.016],
    [-.095,.014],[-.015,.014],[-.011,.017],[.008,.016],[.009,0]])
}

function radiator(b,c){
  const {scuttle,transverse,frame,bonnet,body}=c
  const w=scuttle?.456:c.radiator,z=scuttle?c.dash-.137:c.face
  const h=scuttle?c.height-.031:c.header,y=frame+.027
  const crown=x=>h-(transverse?.058:scuttle?.038:c.arch*.67)*Math.abs(x/w)**(transverse?14:scuttle?7:3.1)
  const metal=scuttle?body:brass
  // The scuttle radiator has an exposed strip above the bonnet and
  // a cheek on either side. Don't run the core through the engine.
  const core=scuttle?c.header+.135:y+.024
  const paths=scuttle?[[-w+.027,-bonnet,y+.044],[bonnet,w-.027,y+.044],[-bonnet,bonnet,core]]:
    [[-w+.028,w-.028,core]]
  for(const [l,r,bottom] of paths){
    const high=x=>crown(x)-(transverse?.091:.061)
    const rail=(x,d=0)=>[x,high(x),z+.019-d]
    b.sheet('#1e1b18',row(36,t=>{
      const x=l+(r-l)*t
      return [[x,bottom,z+.019],rail(x)]
    }))
    const n=Math.ceil((r-l)/.009)
    for(let i=1;i<n;i++){
      const x=l+(r-l)*i/n
      b.sheet('#4b463e',[-.0016,0,.0016].map(a=>[
        [x+a,bottom,z+.014+Math.abs(a)],rail(x+a,.005-Math.abs(a))]))
    }
    for(let v=bottom+.011;v<high(0);v+=.011){
      const a=w*Math.max(0,(h-(transverse?.091:.061)-v)/(transverse?.058:scuttle?.038:c.arch*.67))**(1/(transverse?14:scuttle?7:3.1))
      if(Math.min(r,a)>Math.max(l,-a))
        b.bar([Math.max(l,-a),v,z+.012],[Math.min(r,a),v,z+.012],.0012,'#6e614e',5)
    }
    b.pipe(row(26,t=>rail(l+(r-l)*t,.013)),.0041,gold,8,30)
  }
  for(const k of both){
    const x=k*(w-.014),top=crown(w-.026)-.012
    b.box(x,(top+y)/2,z+.054,.032,top-y,.112,metal)
    b.bar([x,y,z-.003],[x,top,z-.003],.004,gold)
    if(scuttle)b.box(k*(bonnet-.002),(core+y)/2,z+.047,.018,core-y,.091,brass)
  }
  b.box(0,y+.014,z+.051,2*w,.033,.104,metal)
  b.sheet(metal,row(60,t=>{
    const x=w*(t*2-1),a=crown(x),v=a-(transverse?.091:.062)
    return [[x,v,z+.025],[x,v,z+.003],[x,v+.008,z-.004],[x,a-.016,z-.004],
      [x,a-.004,z],[x,a,z+.015],[x,a,z+.101],[x,v-.032,z+.103]]
  }))
  if(!scuttle)b.sheet(body,[row(48,t=>[w*(2*t-1),crown(w*(2*t-1)),z+.103]),
    row(48,t=>[w*(2*t-1),y,z+.103])])
  b.pipe(row(48,t=>[w*(2*t-1),crown(w*(2*t-1))-.011,z-.004]),.003,gold,8,54)
  b.turn([0,h,z+.055],axis.y,brass,[[-.014,.046],[.002,.043],[.007,.032],[.028,.032],
    [.032,.042],[.044,.042],[.047,.035],[.051,0]],48)
  for(const a of arc(36,t=>t)){
    const x=.042*Math.sin(a),d=z+.055+.042*Math.cos(a)
    b.bar([x,h+.033,d],[x,h+.043,d],.0012,patina,5)
  }
  if(transverse){
    // Loop of the pressed Ford script in the header.
    const strokes=[
      [[-60,9],[-66,16],[-51,23],[-20,17],[7,19],[-8,14],[-50,15],[-53,11]],
      [[-17,16],[-30,7],[-46,-13],[-59,-14],[-62,-8],[-51,-5]],
      [[-45,0],[-21,3],[-18,6],[-23,5],[-17,-4]],
      [[-17,-5],[-8,4],[-2,1],[-9,-11],[-17,-10],[-12,2],[-4,1],[5,6],[0,-9],[13,6],[15,-2],[23,0]],
      [[38,1],[28,4],[19,-8],[24,-11],[49,17],[36,-9],[46,-5]]
    ]
    for(const path of strokes)b.pipe(path.map(([x,v])=>[x*.0015,h-.052+v*.0015,z-.006]),.002,brass)
  }else{
    b.turn([0,h-.033,z-.006],axis.z,brass,[[-.005,.026],[0,.029],[.005,.028]])
    b.turn([0,h-.033,z-.012],axis.z,c.flag?'#17345d':c.trim,[[0,0],[0,.023]])
    b.ring([0,h-.033,z-.013],axis.z,.022,.0014,gold)
    // Circular Union Flag badge from 1908 (British Motor Museum,
    // Standard 20 hp, collection 76417800370).
    if(c.flag){
      for(const [d,r,colour] of [[.013,.0028,'#fff7e8'],[.015,.0013,'#b42e28']]){
        for(const k of both)b.bar([-.017,h-.033-k*.01,z-d],[.017,h-.033+k*.01,z-d],r,colour)
        b.bar([-.02,h-.033,z-d],[.02,h-.033,z-d],1.54*r,colour)
        b.bar([0,h-.053,z-d],[0,h-.013,z-d],1.54*r,colour)
      }
    }else if(scuttle){
      for(const k of both)b.bar([-.006,h-.021,z-.014],[-.006+k*.008,h-.045,z-.014],.0018,gold)
      b.bar([-.011,h-.038,z-.014],[0,h-.038,z-.014],.0016,gold)
      b.pipe([[.01,h-.021,z-.014],[.01,h-.042,z-.014],[.005,h-.043,z-.014]],.0018,gold)
    }else{
      b.bar([-.008,h-.021,z-.014],[-.008,h-.045,z-.014],.0018,gold)
      for(const a of [-.027,-.039])b.pipe([[-.008,h+a+.006,z-.014],[.004,h+a+.006,z-.014],
        [.01,h+a,z-.014],[.004,h+a-.006,z-.014],[-.008,h+a-.006,z-.014]],.0018,gold)
    }
  }
}

// Four guards are swept from the outer end toward the board. A shallow
// bead dies into the crease where the toe of the guard lies on the mat.
function wings(b,c,k){
  const {frame,track,radius:r,wheelbase,wing,transverse,scuttle}=c
  const end=wheelbase/2-r-.208,board=frame-.205
  const x=track/2,w=transverse?.096:scuttle?.112:.115,edge=x+w
  for(const sign of both){
    const z=sign*wheelbase/2,y=2*r+(transverse?.092:.113)
    const nose=transverse?[[.46,y-.007],[.405,y-.009],[.196,y-.006]]:
      scuttle?[[.523,y-.181],[.447,y-.176],[.284,y-.08]]:
        [[.464,y-.103],[.394,y-.107],[.269,y-.052]]
    const tip=sign===1?[[r+.119,y-.317],[r+.076,y-.257],[r-.041,y-.145],[.203,y-.048]]:nose
    const curve=new T.CatmullRomCurve3([...tip,[.012,y],[-.171,y-.026],[-.29,y-.109],
      [-r-.012,y-.29],[-r-.109,board+.081],[-r-.159,board+.013],[-r-.208,board]]
      .map(([u,h])=>new T.Vector3(x,h,z+sign*u)))
    const spine=curve.getSpacedPoints(48)
    function point(i,t){
      const p=spine[i],a=spine[Math.max(0,i-1)],d=spine[Math.min(48,i+1)]
      const l=Math.hypot(a.z-d.z,a.y-d.y)
      const m=(transverse?.004:.016)*(1-t*t)+.005*Math.exp(-(((Math.abs(t)-.83)*18)**2))
      const h=m*Math.min(1,(48-i)/7)
      return [k*(x+w*t),p.y+sign*h*(a.z-d.z)/l,
        p.z-sign*(h*(a.y-d.y)/l+.047*t**6*Math.max(0,1-i/6))]
    }
    b.sheet(wing,spine.map((p,i)=>row(28,t=>point(i,2*t-1))))
    for(const j of both)b.pipe(spine.map((p,i)=>point(i,j)),.0055,wing,8,52)
    b.pipe(row(20,t=>point(0,2*t-1)),.005,wing,8,24)
    for(const i of [12,24]){
      const [u,h,d]=point(i,-.85)
      b.pipe([[k*track*.28,frame-.02,z],[k*(x-w-.076),h-.086,d],[u,h-.018,d],
        [k*(x+.7*w),h-.018,d]],.008,iron,9,16)
      for(const j of both)b.bar(point(i,.71*j),point(i,.71*j).map((v,n)=>n===1?v-.044:v),.005,steel)
    }
  }
  const inside=c.sides[0][1]-.074
  const side=transverse?wing:c.body
  b.sheet(side,[[-end,inside],[0,c.sides[3][1]*.84],[end,c.sides.at(-5)[1]*.822]].map(
    ([z,u])=>[[k*u,frame+.009,z],[k*u,frame-.009,z],[k*(inside+.028),board+.014,z],
      [k*(inside+.037),board,z]]))
  b.bar([k*(inside+.037),board,-end],[k*(inside+.037),board,end],.005,side)
  b.box(k*(inside+edge)/2,board-.018,0,edge-inside,.032,2*end,wing)
  b.box(k*edge,board-.013,0,.009,.029,2*end,transverse?iron:brass)
  for(let i=0;i<21;i++)
    b.box(k*(inside+(i+.5)*(edge-inside)/21),board-.001,0,.009,.005,2*end,rubber)
  for(const f of [-.91,-.43,.14,.81]){
    b.pipe([[k*track*.28,frame-.033,f*end],[k*(inside-.041),board-.033,f*end],
      [k*(inside+.016),board-.045,f*end],[k*(edge-.057),board-.037,f*end]],.011,iron)
    b.turn([k*edge,board-.013,f*end],[k,0,0],steel,[[0,.005],[.008,.005],[.008,0]],6)
  }
}

function fittings(b,c,k){
  const {frame,track,face,dash,height,transverse,scuttle,radiator}=c
  const x=k*(radiator+.135),y=frame+(transverse?.316:.244),z=face-(scuttle?.11:.035)
  const s=scuttle?1.36:transverse?1.17:1.034
  lamp(b,k,true,x,y,z,s,transverse?iron:brass)
  b.bar([k*track*.28,frame-.021,z+.053],[x,y-.146*s,z+.018*s],.013,iron)
  b.pipe([[x,y-.11*s,z],[x,frame+.043,z+.081],[k*.315,frame,face+.42]],.004,patina)
  const u=k*(c.sides[0][1]+.055),h=height-.178
  lamp(b,k,false,u,h,dash-.041,.624,transverse?iron:brass)
  for(const d of [-.041,.046]){
    b.bar([k*(c.sides[0][1]-.062),h+d,dash],[u,h-.05,dash-.041],.007,brass)
  }
}

function car(c){
  const {wheelbase,track}=c
  const width=track+.244,length=wheelbase+1.06
  return {make:c.model,wheelbase,track,width,length,radius:c.radius,drive:c.drive,build:()=>build(c,width,length)}
}

// The two levers stay on the column as the wheel turns. The tail of
// each lever passes under a short toothed arc cast in the quadrant.
function quadrant(b,[x,y,z],axis){
  for(const k of both){
    const at=(a,r,h=0)=>[x+k*r*Math.cos(a),y+r*Math.sin(a)*axis.z+h*axis.y,
      z-r*Math.sin(a)*axis.y+h*axis.z]
    b.sheet(brass,row(36,t=>{
      const a=1.55*t-.76,h=(Math.round(t*36)%2)*.0025
      return [at(a,.087,-.064),at(a,.108,-.064),at(a,.108,-.061+h),at(a,.087,-.061+h)]
    }),true)
    for(const a of [-.76,.79])b.bar(at(a,.016,-.063),at(a,.095,-.063),.0047,brass)
    const a=k*.19
    b.bar(at(a,.012,-.068),at(a,.132,-.068),.0038,brass)
    b.slab(brass,[at(a,.122,-.071),at(a+.066,.155,-.071),
      at(a-.066,.155,-.071)],[0,.005,.005])
  }
}

function build(c,width,length){
  paint(c.body,c.wing,c.colour)
  const group=new T.Group(),b=coachbuilder(group)
  group.name=c.model
  const rolling=motorGear(group,b,c)
  bonnet(b,c)
  radiator(b,c)
  for(const k of both){
    wings(b,c,k)
    fittings(b,c,k)
  }
  const {wheelbase,track,wheelRadius,dash,height,frame,seat,seatZ,rearZ}=c
  const driver=[c.sides[0][1]*.527,seat,seatZ],wheel=[driver[0],seat+.461,seatZ-.402]
  const passengers=[[-driver[0],seat,seatZ]]
  if(rearZ)for(const k of both)passengers.push([k*.252,seat+.05,rearZ])
  body(b,c,group,rolling)
  const normal=new T.Vector3(0,.62,.785).normalize()
  const rim=handwheel(group,b,wheel,wheelRadius,(wheel[2]-dash+.017)/normal.z,
    normal,c.transverse?c.wing:undefined)
  if(c.transverse)quadrant(b,wheel,normal)
  const needle=speedometer(group,[c.transverse?-.206:0,height-.128,dash+.052])
  for(const k of both)plate(b,c.number,k,frame-.094,k*(wheelbase/2+.426))
  b.finish()
  const controls=motorControls(rolling,rim,needle)
  return {group,...controls,wheelbase,track,wheelRadius,width,length,
    driver,wheel,passengers}
}
