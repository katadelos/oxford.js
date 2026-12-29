import {placed} from '../core/placement.js'
import {gauge} from './footplate.js'
import {mahogany,figuredOak,burrWalnut,lower,inset} from './coachFinish.js'
import {metalwork} from './metalwork.js'

// Didcot, Dean brake third 416 (1891), and Wye Valley Greenway,
// Coaches and Passenger Traffic, p.2: the side lookout is closed on
// the outside and glazed across the train. The view is along the rake.
// The van's partition, brake stand, locker and cargo are inferred.
const both=[-1,1],pi=Math.PI,iron='#302f30',black='#1c1818',steel='#757678',
  oak='#a16a41',wood='#6c4029',dark='#412719',cream='#efdfb8',brass='#cf9f54',
  brassLight='#e8b85c',red='#9e3324'

const zLookout=3.09375
export function atLookout(x,z){
  return x< -1.045&&x>=-1.419&&Math.abs(z-zLookout)<.159
}

export function brakeSide(f,k,{body,upper},glass){
  const z=zLookout,w=.8375
  lower(f,k,1.235,1.512,z,.131,.721,w,body)
  f.box(k*1.235,3.131,z,.131,.349,w,upper)
  for(const j of both){
    const post=z+j*(w/2-.041)
    f.box(k*1.237,2.43,post,.125,1.31,.087,upper)
    lower(f,k,1.302,2.146,post+j*.024,.035,1.99,.028,black)
    f.box(k*1.389,2.505,post-j*.048,.247,.818,.009,glass)
    f.box(k*1.484,2.506,post-j*.049,.021,.849,.039,wood)
    for(const y of [2.084,2.924])f.box(k*1.385,y,post-j*.047,.282,.051,.043,wood)
    for(const y of [1.982,2.959])f.box(k*1.385,y,post-j*.047,.274,.207,.039,upper)
    f.box(k*1.507,2.448,post-j*.052,.026,1.151,.027,black)
  }
  for(const y of [1.226,1.778,3.024,3.265]){
    f.box(k*(1.309-inset(y)),y,z,.025,.039,w,black)
    f.box(k*(1.324-inset(y)),y,z,.009,.013,w,brassLight)
  }
  f.box(k*1.513,2.456,z,.056,1.218,.658,upper)
  f.box(k*1.475,2.472,z,.026,1.133,.623,mahogany)
  for(const j of both){
    f.box(k*1.461,2.492,z+j*.274,.017,1.018,.024,dark)
    f.box(k*1.455,2.492+j*.489,z,.046,.041,.57,oak)
    f.box(k*1.459,2.492+j*.457,z,.017,.013,.525,brass)
    f.box(k*1.177,2.45,z+j*.359,.094,1.084,.057,mahogany)
    for(const y of [2.132,2.872])f.box(k*1.296,y,z+j*.325,.245,.023,.041,dark)
  }
  f.box(k*1.361,1.709,z,.069,.536,.639,body,0,-k*.721)
  f.box(k*1.39,3.091,z,.375,.059,.728,body,0,-k*.278)
  for(const y of [1.884,2.12,2.893,3.021])f.box(k*1.539,y,z,.029,.036,.643,black)
  for(const j of both)f.box(k*1.54,2.44,z+j*.302,.031,1.159,.039,black)
  f.box(k*1.331,1.896,z,.391,.057,.641,figuredOak)
  f.box(k*1.16,1.961,z,.052,.079,.806,wood)
  f.box(k*1.159,2.994,z,.074,.119,.818,wood)
  f.box(k*1.121,2.974,z,.021,.032,.772,oak)
  for(const z of [5.3,7.05]){
    // Framed double doors. Small barred lights, long drop bolt through
    // the astragal and a separate hasp across the meeting stiles.
    for(const j of both){
      const centre=z+j*.4375
      lower(f,k,1.229,1.701,centre,.126,1.058,.872,body)
      f.box(k*1.229,3.033,centre,.126,.554,.872,upper)
      f.box(k*1.157,1.701,centre,.038,1.052,.837,mahogany)
      f.box(k*1.157,3.021,centre,.038,.525,.837,figuredOak)
      f.box(k*1.242,2.499,centre,.01,.557,.469,glass)
      for(const s of both){
        const edge=centre+s*.417
        f.box(k*1.229,2.494,centre+s*.334,.126,.531,.208,upper)
        f.box(k*1.296,2.492,centre+s*.232,.046,.522,.051,wood)
        lower(f,k,1.304,2.241,edge,.028,2.052,.034,black)
        f.box(k*1.113,2.193,edge,.083,2.011,.062,oak)
        lower(f,k,1.314,1.501,edge-s*.025,.018,.519,.012,brassLight)
      }
      for(let n=-1;n<=1;n++)f.cyl(k*1.277,2.491,centre+n*.111,.011,.011,.553,iron,8)
      for(const y of [1.227,1.778,1.957,2.227,2.762,3.029,3.265]){
        f.box(k*(1.299-inset(y)),y,centre,.023,.035,.871,black)
        if(y<2||upper===body)f.box(k*(1.313-inset(y)),y,centre,.009,.012,.871,brassLight)
      }
      for(const y of [1.37,2.087,2.899]){
        f.box(k*(1.318-inset(y)/2),y,z+j*.72,.026+inset(y),.047,.309,iron)
        f.cyl(k*1.334,y,z+j*.839,.024,.024,.105,steel,8)
        for(const d of [.601,.764])f.cyl(k*1.337,y,z+j*d,.012,.012,.014,steel,8,pi/2)
      }
    }
    f.cyl(k*1.358,2.184,z,.024,.024,1.93,iron,8)
    for(const y of [1.331,1.915,2.94,3.137])f.box(k*1.353,y,z,.082,.043,.137,steel)
    f.box(k*1.384,1.983,z+.088,.041,.048,.241,iron)
    f.box(k*1.406,1.942,z+.187,.034,.086,.054,brass)
    f.sign('LUGGAGE',k*1.312,1.867,z+.434,.553,.108,body,brassLight,k*pi/2)
  }
}

function brakeStand(f){
  // Screw handbrake (holding the stationary train), vacuum gauge
  // and emergency valve above. Positions and dial pressure illustrative.
  const x=.477,z=3.041
  const m=metalwork(f)
  f.box(x,1.237,z,.278,.077,.224,iron)
  m.turn(x,1.275,z,[[.101,0],[.102,.026],[.089,.036],[.084,.058],[.073,.106],
    [.067,.134],[.057,.508],[.066,.564],[.082,.578],[.082,.616],[.068,.636]],iron)
  m.turn(x,1.897,z,[[.073,0],[.084,.018],[.078,.036],[.078,.096],[.068,.104],[0,.104]],steel)
  for(const j of both)for(const s of both)f.cyl(x+j*.114,1.281,z+s*.087,.012,.012,.027,steel,6)
  f.cyl(x,2.091,z,.031,.031,.272,brass,12)
  for(let i=0;i<6;i++)f.cyl(x,2.02+i*.026,z,.039,.039,.011,steel,12)
  f.cyl(x,2.204,z,.071,.071,.069,iron,12)
  const rim=i=>[x+.232*Math.cos(i*pi/6),2.204,z+.232*Math.sin(i*pi/6)]
  m.pipe(Array.from({length:12},(_,i)=>rim(i)),.018,iron,true)
  for(let i=0;i<12;i+=3)m.pipe([[x,2.204,z],rim(i)],.014,steel)
  f.cyl(x-.232,2.269,z,.022,.022,.145,brass,8)
  m.turn(x-.232,2.254,z,[[.023,0],[.032,.009],[.029,.016],[.024,.058],[.028,.099],
    [.031,.105],[.025,.114],[0,.122]],burrWalnut.tint,'y',16)
  f.cyl(x,2.065,2.791,.032,.032,1.697,iron,12)
  for(const h of [1.34,2.295]){
    f.box(x,h,2.759,.137,.046,.105,iron)
    f.cyl(x,h,2.791,.046,.046,.047,brass,12)
  }
  f.cyl(x,2.474,2.791,.072,.072,.16,brass,12)
  gauge(placed(f,x,2.911,pi,0),0,2.819,.127,30,23,0)
  f.cyl(x,2.465,2.866,.051,.051,.122,steel,12,0,pi/2)
  m.pipe([[x,2.465,2.933],[x-.048,2.467,2.933],[x-.199,2.531,2.933],[x-.236,2.539,2.933]],.016,red)
  f.ball(x-.236,2.539,2.933,.039,.038,.031,red)
  // Stow the guard's furled flags in clips beside the gauge.
  for(const j of both){
    const u=-.04+j*.068
    f.cyl(u,2.719,2.861,.015,.015,.788,oak,8)
    f.cyl(u,2.868,2.861,.042,.042,.497,j<0?red:'#216447',12)
    for(const y of [2.381,3.076]){
      const path=[]
      for(let i=-3;i<=3;i++)path.push([u+.048*Math.sin(i*pi/6),y,2.861+.048*Math.cos(i*pi/6)])
      m.pipe([[u-.047,y,2.749],...path,[u+.047,y,2.749]],.008,brass)
      f.box(u,y,2.748,.137,.045,.045,iron)
    }
  }
  m.finish()
}

function writingDesk(f){
  // Drop flap into the guard's compartment, folded papers and pen.
  f.box(.524,1.978,4.173,1.114,.052,.395,figuredOak)
  f.box(.524,1.98,3.978,1.115,.026,.031,dark)
  f.box(.524,2.018,4.356,1.131,.044,.037,dark)
  for(const x of [.088,.956]){
    f.beam(x,1.691,4.371,x,1.956,4.037,.039,iron)
    f.box(x,1.952,4.117,.041,.049,.307,iron)
    f.cyl(x,1.997,4.329,.019,.019,.144,brass,8,pi/2)
  }
  f.box(.472,2.017,4.181,.436,.018,.272,cream,.059)
  const ledger=placed(f,.472,4.181,.059,0)
  for(let j=0;j<10;j++)ledger.box(.01,2.027,j*.022-.102,.354,.002,.004,'#ae9981')
  for(const x of [-.146,-.089,.091,.128])ledger.box(x,2.027,0,.004,.002,.213,'#935842')
  f.box(.748,2.013,4.156,.02,.016,.197,dark,.356)
  f.cyl(.918,2.047,4.242,.045,.048,.084,'#163533',12)
  f.cyl(.918,2.095,4.242,.036,.036,.023,brass,12)
  for(const x of [.205,.769]){
    f.box(x,2.631,4.263,.538,.835,.219,mahogany)
    f.box(x,2.626,4.139,.439,.735,.029,figuredOak)
    for(const j of both)f.box(x-.233,2.626+j*.288,4.132,.033,.087,.043,brass)
    f.box(x+.159,2.494,4.119,.047,.107,.018,brass)
    f.ball(x+.159,2.527,4.098,.027,.028,.027,brass)
  }
  f.box(.485,3.057,4.237,1.145,.049,.283,dark)
}

function trunk(f,x,y,z,w,h,d,tint){
  const top=y+h
  f.box(x,y+h/2,z,w,h,d,tint)
  f.box(x,top-.052,z,w+.018,.025,d+.013,dark)
  for(const k of both){
    const end=z+k*d*.316
    f.box(x,y+h/2,end,w+.029,h+.011,.04,dark)
    f.box(x-w/2-.019,top-.068,end,.015,.078,.058,brass)
    f.box(x-w/2-.032,top-.071,end,.019,.036,.033,dark)
    f.box(x-w/2-.02,y+h*.483,z+k*.093,.042,.066,.043,brass)
    for(const j of both)f.box(x-w/2-.016,y+h/2+j*(h/2-.038),z+k*(d/2-.036),.025,.067,.069,brass)
  }
  f.box(x-w/2-.056,y+h*.48,z,.039,.036,.199,dark)
  f.box(x-w/2-.02,top-.045,z,.041,.081,.058,brass)
}

function luggage(f,local){
  // Low partitions and a barred sliding grille facing the side gangway.
  // Shelves and straps stop the top layer reaching the drop lights.
  f.box(-.4,1.652,6.12,.059,.942,3.379,mahogany)
  f.box(-.4,2.121,6.12,.097,.067,3.379,oak)
  f.box(-.4,3.138,6.12,.093,.127,3.379,dark)
  for(let i=0;i<29;i++){
    const z=4.468+i*.118
    if(i%7===0){
      f.box(-.4,2.177,z,.082,2.019,.052,oak)
      f.box(-.45,1.627,z,.024,.776,.021,brass)
    }else f.cyl(-.4,2.616,z,.011,.011,.953,iron,8)
  }
  for(const y of [1.224,1.997])f.box(-.437,y,6.12,.029,.038,3.387,oak)
  f.box(-.463,2.027,6.117,.039,.092,.249,iron)
  f.box(-.482,1.946,6.174,.045,.122,.084,brass)
  for(const z of [4.872,6.123,7.391]){
    f.box(.378,1.184,z,1.473,.019,1.214,'#795339')
    f.box(.378,2.65,z,1.501,.064,.054,iron)
    f.beam(.941,2.644,z,1.106,2.334,z,.043,iron)
  }
  f.box(.361,2.684,6.122,1.411,.047,3.317,oak)
  f.box(-.336,2.742,6.122,.043,.131,3.321,wood)
  // A flat-backed trunk stack and corded parcels. Vary the loads on
  // the two workings while keeping the clear path through the gangway.
  for(let i=0;i<3;i++){
    const z=5.077+i*1.041,x=i===1?.146:.056
    trunk(f,x,1.201,z,.514,.529,.929,local?'#583126':'#824523')
    trunk(f,x,1.741,z,.467,.366,.881,i===1?'#766348':'#372a21')
    if(!local||i===0)trunk(f,x,2.118,z,.414,.288,.688,'#974f2e')
    trunk(f,.812,1.202,z,.507,.594,.98,'#6e553c')
    for(let j=0;j<2;j++){
      const p=placed(f,.092,z+(j?-.234:.236),(i-j)*.094,2.711)
      p.box(0,.104,0,.636,.201,.385,j?'#b39764':'#d6b48a')
      p.box(0,.105,0,.643,.207,.011,cream)
      p.box(0,.105,0,.012,.207,.391,cream)
      p.box(-.178,.209,.041,.122,.006,.081,cream,.132)
    }
  }
  if(local){
    f.cyl(.149,2.277,6.117,.245,.245,.316,'#ce9b66',24)
    f.cyl(.149,2.443,6.117,.262,.262,.046,wood,24)
    f.cyl(.149,2.157,6.117,.253,.253,.029,wood,24)
  }
}

export function brakeRoom(f,local){
  f.box(.374,2.28,2.699,1.561,2.18,.048,mahogany)
  f.box(.374,2.28,4.425,1.561,2.18,.076,mahogany)
  for(const z of [2.764,4.359]){
    const side=z<3?1:-1
    f.box(.365,2.927,z,1.535,.781,.039,cream)
    f.box(.365,2.543,z,1.535,.054,.052,oak)
    f.box(.365,2.573,z,1.535,.015,.058,brass)
    for(const y of [1.268,2.068,3.199])f.box(.365,y,z,1.535,.079,.047,dark)
    for(let i=0;i<5;i++){
      const x=i*.355-.34
      f.box(x,1.908,z,.049,1.381,.051,burrWalnut)
      f.box(x,2.817,z+side*.021,.026,.498,.006,oak)
    }
    f.box(-.393,2.185,z,.085,2.023,.083,dark)
    f.box(-.411,2.156,z,.107,.583,.068,oak)
  }
  for(let i=0;i<10;i++)f.box(-.29+i*.15,1.191,3.548,.146,.021,1.648,i%2?figuredOak:'#986543')
  brakeStand(f)
  writingDesk(f)
  luggage(f,local)
}
