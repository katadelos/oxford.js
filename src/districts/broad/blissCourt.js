import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'
import {placed} from '../../core/placement.js'
import {face,groundLevel,pi,pitch,sides,slate,stack} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gasStandard} from '../../architecture/lampStandards.js'
import {material} from '../../architecture/materials.js'
import {carving} from '../../architecture/ornament/relief.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {ivy} from '../../landscape/shoots.js'

// Henry Minn, POX0101391 (15 Sept 1904), Bliss Court / Chaundy's Yard.
// The occupied side is taken as the east row. Oxford History 48–51
// Broad Street records nine houses in 1881 and six occupied by 1921.
// The individual tenancies, depth and relation of the cross-room to
// the far end are uncertain. Keep the second strip of daylight below it.
const iron=material('iron','#2f3431'),lead=material('lead','#66635c')
const brick=material('brick','#965e46'),soot=material('brick','#6d4e40')
const lime=material('render','#d3c7ad'),rubble=material('rubble','#aa9779')
const sill=material('ashlar','#bfb097'),cream=material('paint','#e1d9c2')
const oak=material('wood','#584537'),grey=material('paint','#46534e')
const right=1.014,left=-.981,span=3.443,still=15.66,cross=4.196
const sash={kind:'sash',lights:3,rows:4,trim:cream,sill}
function range(f,w,name,depth,eaves,wall,rise,ends){
  f.w=w
  return {id:'broad-street/bliss-'+name,period:1905,from:f.survey(-w/2,0),to:f.survey(w/2,0),
    width:w,depth,eaves,wall,roof:{kind:'pitched',rise,cover:slate},gableEnds:ends,
    source:'POX0101391, H. Minn 15.9.1904. Oxford History 48–51 Broad Street, census summaries.',
    inferred:'Orientation, dimensions, house count in 1905, far side of cross room, roofs and individual openings inferred.'}
}

function drain(f,x,h){
  f.cyl(x,(h-.13)/2,.063,.044,.044,h+.03,iron,14)
  f.box(x,h-.116,.077,.151,.136,.18,iron)
  f.box(x,h-.064,.079,.174,.032,.207,lead)
  for(let y=.324;y<h-.26;y+=1.647){
    f.cyl(x,y,.063,.059,.047,.084,iron,14)
    f.box(x,y,.022,.184,.036,.04,iron)
    for(const k of sides)f.ball(x+k*.079,y,.044,.008,.009,.006,lead)
  }
}
function cottages(yard){
  const d=6.803,w=8*span,h=5.213
  const s=face(yard,right,-w/2,-pi/2)
  const {front:f,rear,ends}=streetRange(range(s,w,'yard',d,h,brick,2.148,[1,-1]),s)
  const paint=['#483830','#344941','#46382f','#554032']
  for(let j=0;j<8;j++){
    const mid=w/2-(j+.5)*span,k=j%2?1:-1
    const u=mid-(j===5?1.029:.563)*k,x=mid+1.006*k
    const y=groundLevel(f,x,.117)+.131
    f.door({id:'cottage-'+j,x,sill:y,width:.839,height:1.961,
      kind:j===3||j===6?'boarded':'panelled',paint:paint[j%4],trim:cream})
    f.box(x,y-.134,.083,1.013,.268,.238,sill)
    f.box(x,y+2.095,.038,1.108,.081,.14,oak)
    const crossing=j===4||j===5
    f.opening({...sash,id:'low-'+j,x:u,y:y+1.209,width:j===5?.79:1.083,
      height:1.427,trim:j<3?grey:cream,lights:j===5?2:3})
    if(!crossing)f.opening({...sash,id:'loft-'+j,x:mid-.293*k,y:3.817,width:1.017,height:1.388})
    rear.opening({...sash,id:'bedroom-'+j,x:-mid,y:3.834,width:.918,height:1.285})
    rear.opening({...sash,id:'back-'+j,x:-u,y:y+1.227,width:.863,height:1.13,lights:2})
    if(k<0){
      stack(s,mid-span/2,h+1.918,-d/2,4,brick)
      drain(rear,-mid+span/2,h)
      if(!crossing)drain(f,mid-span/2,h)
    }
    const heads=[[u,y+2.008]]
    if(!crossing)heads.push([mid-.293*k,4.588])
    for(const [a,b] of heads){
      for(let i=-5;i<=5;i++)f.box(a+i*.11,b,.021,.104,.148,.043,soot,0,-i*.029)
    }
  }
  f.course({y:.208,height:.698,depth:.057,z:.009,material:soot})
  f.course({from:w/2-3*span,to:w/2-span,y:1.683,height:2.262,depth:.027,z:.006,material:lime})
  for(const k of sides)ends[k].opening({...sash,id:'attic',x:0,y:5.841,width:.809,height:.835,lights:2,rows:2})
  ivy(f,[[w/2-2.017,3.383,.083,1.604,.713],[w/2-1.567,2.837,.112,.479,.47],
    [w/2-8.832,2.817,.069,.882,.683],[w/2-9.868,3.264,.099,.882,.742]])
}

// West workshop, followed by the blank limewashed boundary and the
// projecting rainwater pipe. The lower brickwork shows below the lime.
function west(yard){
  const w=5.732,d=4.472,h=5.614
  const s=face(yard,left,-w/2,pi/2)
  const {front:f,rear,ends}=streetRange(range(s,w,'shop-back',d,h,soot,1.661,[1]),s)
  f.door({id:'shop',x:-1.941,sill:.085,width:1.165,height:2.098,kind:'boarded',trim:grey,paint:oak})
  for(const k of sides){
    f.opening({...sash,id:'high-'+k,x:k*1.314,y:4.023,width:1.368,height:1.705})
    rear.opening({...sash,id:'work-'+k,x:k*1.453,y:1.692,width:1.681,height:1.751})
  }
  ends[1].opening({...sash,id:'end',x:.351,y:4.115,width:1.117,height:1.391})
  stack(s,-.84,7.026,-d/2,2,brick)
  drain(f,.319,h)
  ivy(f,[[-.681,3.088,.037,.437,.41],[2.251,3.226,.072,.597,.69]])
  f.course({from:.46,y:2.454,height:3.192,depth:.039,z:.005,material:lime})
  const end=still-w
  const b=face(yard,left,-(w+end/2),pi/2)
  b.box(0,.236,-.208,end,1.492,.416,soot)
  b.box(0,1.981,-.204,end,2.006,.407,rubble)
  b.box(0,2.047,-.011,end,1.943,.047,lime)
  b.box(0,3.029,-.187,end,.106,.544,sill)
  b.block(0,-.208,end,.416,false)
  for(let j=-1;j<=1;j++){
    const x=j*2.62
    b.box(x,1.445,-.481,.341,3.098,.274,soot)
    b.box(x,2.971,-.461,.369,.081,.36,sill)
  }
  ivy(b,[[2.631,2.915,.093,1.46,.528],[1.518,2.677,.048,.628,.569]])
}

// A dark through-way with a little two-light sash directly over it.
function rooms(yard){
  const a=left-3.471,b=right,d=cross,w=b-a,h=5.697,t=2.667
  const s=face(yard,(a+b)/2,-still)
  const model=building(s,range(s,w,'rooms',d,h,lime,1.483))
  const lo=-.785,hi=.785
  const opening=(hi+lo-a-b)/2
  model.part('passage',{kind:'passage',x:opening,y:t/2,width:hi-lo,height:t,depth:d})
  yard.box((a+lo)/2,(t-.846)/2,-still-d/2,lo-a,t+.846,d-2*facingDepth,soot)
  yard.block((a+lo)/2,-still-d/2,lo-a,d)
  // Leave the two cottage doors in the shadow of the room usable.
  for(const v of [still+.156,still+d-.156]){
    yard.box((hi+b)/2,(t-.846)/2,-v,b-hi,t+.846,.312,soot)
    yard.block((hi+b)/2,-v,b-hi,.312)
  }
  s.box(0,(t+h)/2,-d/2,w,h-t,d-2*facingDepth,lime)
  for(const k of sides){
    const u=k>0?s:face(s,0,-d,pi)
    const f=model.elevation(k>0?'yard':'rear',u,{base:t,skin:true})
    f.opening({...sash,id:'light',x:k*opening,y:4.132,width:1.052,height:1.084,lights:2,rows:3})
    f.opening({...sash,id:'room',x:-k*1.231,y:4.058,width:1.226,height:1.551})
    f.box(0,t+.093,.019,w,.184,.161,oak)
    f.box(0,h-.04,.054,w,.145,.194,lead)
    f.box(k*opening,t+.384,.035,.601,.183,.102,sill)
    const lower=f.elevation('lower',face(u,k*(lo-b)/2,0),{width:lo-a,base:-.846,top:t,wall:soot,skin:true})
    const x=-k*.443,y=groundLevel(lower,x,.12)+.147
    lower.door({id:'store',x,width:.961,height:2.106,sill:y,kind:'boarded',paint:oak,trim:grey})
    lower.box(x,y-.162,.109,1.086,.322,.279,sill)
    lower.box(x,y-.024,.236,1.1,.041,.048,sill)
    drain(f,-k*(w/2-.206),h)
  }
  s.box(w/2-.056,t-.078,-d/2,.112,.165,d,oak)
  for(let j=0;j<=7;j++)s.box((lo-a)/2,t-.029,-d*j/7,b-lo,.083,.089,oak)
  pitch(s,0,h,-d/2,w,d,1.483,slate,lime)
}

// The long, worn course goes through both passages. Bricks turn across
// the thresholds of the cottages. Stop the wider side strips at the
// shoulders of the cross-room.
function paving(s){
  const step=1.57/7,paver=material('tile','#98735a'),run=27.66
  const row=run/127
  const brick=(x,z,w,d,c,h=.032)=>s.box(x,groundLevel(s,x,z)+h-.041,z,w-.006,.082,d-.006,c)
  for(let i=0;i<127;i++){
    const v=(i+.5)*row
    for(let j=-3;j<=3;j++){
      const x=j*step
      if(j===-1){
        brick(x,-v,step,row,'#736253',.022)
        continue
      }
      if(j>=2&&v<still){
        brick(x,-v,step,row,'#a18b75')
        continue
      }
      for(const k of sides)brick(x+k*step/4,-v,step/2,row,paver)
    }
    if(v<still||v>still+cross){
      brick((left-.785)/2,-v,-.785-left,row,paver)
    }
    brick((right+.785)/2,-v,right-.785,row,paver)
  }
}

function standard(s){
  const x=-.562,v=5.142
  const f=placed(s,x,-v,pi/4,groundLevel(s,x,-v)+.032)
  f.obstacle(0,0,.342,.342)
  gasStandard(f,{post:iron.tint,y:3.047,h:.356,r:.234,base:.153,rest:false})
  f.box(0,.105,0,.239,.221,.239,iron)
  for(const k of sides){
    f.box(0,.436,k*.126,.136,.229,.035,iron)
    f.box(0,.436,k*.146,.094,.181,.009,'#202624')
    for(const j of sides)f.ball(0,.436+j*.074,k*.156,.009,.009,.005,lead)
  }
}

// A small rectangular wire cage on two iron stays outside the shop.
function cage(s){
  const f=placed(s,left,-3.861,pi/2,2.394)
  for(const k of sides){
    const x=k*.194
    f.box(x,.026,.196,.033,.028,.433,iron)
    f.box(x,-.087,.013,.042,.289,.029,iron)
    f.beam(x,-.192,.019,x,.019,.351,.024,iron)
    f.ball(x,-.208,.032,.009,.009,.006,lead)
  }
  f.box(0,.068,.221,.546,.062,.381,oak)
  f.box(0,.104,.221,.508,.024,.368,'#3b3125')
  for(const k of sides){
    const x=k*.249,z=.221+k*.168
    for(const h of [.123,.326,.532]){
      f.box(0,h,z,.509,.018,.017,oak)
      f.box(x,h,.221,.017,.018,.332,oak)
    }
    for(const d of sides)f.box(x,.324,.221+.168*d,.021,.436,.021,oak)
    for(let i=-10;i<=10;i++)f.cyl(i*.022,.325,z,.0018,.0018,.41,iron,5)
    for(let i=-6;i<=6;i++)f.cyl(x,.325,.221+i*.024,.0018,.0018,.41,iron,5)
  }
  f.box(0,.561,.219,.569,.045,.419,oak)
  f.box(0,.59,.219,.588,.018,.439,lead)
  for(const k of sides){
    f.box(k*.093,.248,.398,.008,.247,.009,iron)
    f.box(0,.248+k*.12,.398,.194,.008,.009,iron)
    f.cyl(-.093,.248+k*.066,.403,.008,.008,.034,lead,8)
  }
  f.box(.102,.24,.404,.064,.01,.006,lead)
  f.ball(.081,.241,.409,.005,.005,.003,iron)
  f.cyl(-.16,.132,.313,.046,.034,.041,sill,12)
  f.cyl(-.16,.154,.313,.039,.039,.004,'#866846',12)
  f.cyl(.028,.184,.221,.009,.009,.373,oak,10,0,pi/2)
  const bird=carving(f,{x:.026,y:.251,z:.222,colour:'#504334',range:90})
  bird.oval(0,0,0,.066,.051,.039,13)
  bird.oval(.043,.046,.002,.034,.036,.034,12)
  bird.tube([[-.033,.003,0],[-.131,-.029,.005]],.017,{scale:t=>1-.49*t})
  bird.tint('#a67e4c').tube([[.068,.044,0],[.099,.038,.003]],.012,{scale:t=>1-.96*t})
  for(const k of sides){
    bird.tint('#2c2b25').oval(-.023,.004,k*.028,.052,.032,.016,9)
    bird.tint('#131311').oval(.056,.051,k*.031,.005,.005,.003,6)
    bird.tube([[.019,-.022,k*.013],[.002,-.066,k*.013]],.003)
  }
}

// Side view along the brickwork makes the pedal, fork and the two
// sides of the hub separate. Lean the bar against the wall while the
// tyres keep both points of contact on the outer row of pavers.
function cycle(s){
  const x=right-.408,v=7.734
  const f=placed(s,x,-v,-pi/2,groundLevel(s,x,-v)+.032)
  f.obstacle(0,-.096,1.839,.361)
  const g=carving(f,{colour:iron,range:125,transform:([u,h,z])=>[u,h+.119*z,z-.119*h]})
  const nickel=g.tint('#918e7e'),rubber=g.tint('#22221f')
  const rim=(a,b,z,r,n=40)=>samples(n,t=>[a+r*Math.cos(2*pi*t),b+r*Math.sin(2*pi*t),z],true)
  for(const u of [-.532,.532]){
    rubber.tube(rim(u,.347,0,.334),.019,{loop:true,steps:8})
    nickel.tube(rim(u,.347,0,.312),.011,{loop:true,steps:7})
    nickel.tube([[u,.347,-.063],[u,.347,.063]],.025,{caps:true,steps:12})
    const points=rim(u,.347,0,.313,32)
    for(const [i,p] of points.entries()){
      const a=2*pi*(i+(i%4<2?3:-3))/32
      nickel.tube([[u+.021*Math.cos(a),.347+.021*Math.sin(a),i%2?.049:-.049],p],.0013,{steps:4})
    }
    // Sheet guards rolled over the wheels. Turn both edges down past
    // the sidewalls, leaving a finger of air over the tread.
    const guard=(t,r,z)=>{
      const a=u<0?.201+2.81*t:1.162+1.705*t
      return [u+r*Math.cos(a),.347+r*Math.sin(a),z]
    }
    g.skin(samples(30,t=>[guard(t,.352,-.033),guard(t,.368,-.027),
      guard(t,.372,0),guard(t,.368,.027),guard(t,.352,.033)]))
    for(const k of sides)nickel.tube([[u,.347,.053*k],guard(.964,.363,.031*k)],.0035)
  }
  const axle=[-.532,.347,0],seat=[-.203,.829,0],crank=[-.054,.293,0],fork=[.333,.824,0]
  g.tube([crank,seat,fork,[.394,.671,0],crank],.016,{steps:10})
  for(const k of sides){
    const rear=[axle[0],axle[1],k*.059]
    g.tube([seat,rear,[crank[0],crank[1],k*.046]],.011,{steps:7})
    g.tube([[.388,.672,0],[.421,.608,.051*k],[.47,.398,k*.052],[.532,.347,k*.055]],.014)
    nickel.tube([[crank[0],crank[1],0],[crank[0],crank[1],k*.091],
      [-.054+.046*k,.293+.159*k,k*.091],[-.054+.046*k,.293+.159*k,k*.184]],.009)
    rubber.block(-.054+.046*k,.293+.159*k,k*.138-.042,.061,.033,.086,.006)
    const grip=[.224,.994,k*.264]
    nickel.tube([[.298,1.002,0],[.377,1.006,k*.133],grip],.011)
    rubber.tube([grip,[.121,.983,.268*k]],.017,{caps:true})
  }
  nickel.tube([fork,[.298,1.002,0]],.013)
  nickel.oval(.298,1.002,0,.019,.015,.019,9)
  nickel.oval(.357,1.027,.099,.032,.022,.032,12)
  nickel.tube([seat,[-.232,.931,0]],.014)
  g.tint('#563824').oval(-.224,.947,0,.117,.033,.081,14)
  for(const k of sides){
    nickel.tube([[-.231,.906,0],[-.301,.889,k*.044],[-.301,.921,k*.044]],.004)
    nickel.tube(samples(30,t=>[-.301+.014*Math.cos(8*pi*t),.89+.037*t,k*.044+.014*Math.sin(8*pi*t)]),.002)
    nickel.oval(-.29,.969,k*.039,.004,.004,.004,6)
  }
  nickel.tube(rim(crank[0],crank[1],.074,.102),.009,{loop:true})
  nickel.tube(rim(axle[0],axle[1],.074,.047,18),.009,{loop:true})
  for(const p of rim(crank[0],crank[1],.074,.099,6))nickel.tube([[crank[0],crank[1],.074],p],.006)
  for(const k of sides)g.tube([[-.532,.347+k*.047,.074],[-.054,.293+k*.102,.074]],.005)
}

export function blissYard(){
  const angle=Math.atan2(2.89,11.03)
  const s=site(0,0,479.21+.785*Math.cos(angle)-10*Math.sin(angle),
    28.38-.785*Math.sin(angle)-10*Math.cos(angle),-angle)
  cottages(s)
  west(s)
  rooms(s)
  paving(s)
  standard(s)
  cage(s)
  cycle(s)
}
