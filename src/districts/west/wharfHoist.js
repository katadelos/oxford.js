import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {pi,sides} from '../../architecture/range.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {timber} from '../../architecture/craft/timber.js'

const iron=material('iron','#3b3832'),brass=material('brass','#967342'),dark=material('iron','#232320')
const rope=material('wood','#9f8059'),oak=material('wood','#634833')
const forged=reliefColour(iron)
const round=r=>samples(12,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true)

// Rope socket, turning shoulder and forged bill. Leave the throat
// open to take a sling. Heights measured down from the rope end.
export function craneHook(f,x,y,z,yaw=0){
  const p=retain(placed(f,x,z,yaw,y),'hoist-hook',380)
  revolve(p,forged,[[-.19,.033],[-.175,.048],[-.139,.048],[-.128,.036],
    [-.116,.036],[-.103,.051],[-.064,.051],[-.013,.024],[.009,.024]],
    {steps:18,caps:true,creases:[1,2,3,4,5,6]})
  p.cyl(0,-.123,0,.043,.043,.016,brass,18)
  p.cyl(0,-.085,0,.018,.018,.123,iron,10,pi/2)
  for(const k of sides)p.cyl(k*.063,-.085,0,.022,.022,.014,brass,6,pi/2)
  sweep(p,forged,[[0,-.168,0],[0,-.219,0],[-.022,-.277,0],[-.069,-.326,0],[-.092,-.366,0],
    ...samples(24,t=>[-.099*Math.cos(t*pi),-.409-.099*Math.sin(t*pi),0]),
    [.094,-.372,0],[.079,-.335,0],[.076,-.314,0]],round(.038),{
      up:[0,0,1],closed:true,smooth:true,caps:true,scale:t=>t<.64?.79+.21*Math.sin(t*pi):.97-.883*(t-.64)/.36})
}

// Twin timber cheeks leave the running rope clear of the iron tie.
// Inferred winding tackle above the vertical pair of delivery doors.
export function wharfHoist(f,{x=0,y,reach=2.2,drop=3.5}){
  const p=retain(placed(f,x,0,0,y),'wall-hoist',380),a=reach-.189
  // Crank the wall plate out over the folded leaves. Above each
  // door a broad oak lintel takes both through-bolts into the wall.
  p.box(0,-.057,-.006,2.498,.207,.271,oak)
  for(const k of sides){
    const u=k*.142,lug=k*1.033
    timber(p,[u,0,-.426],[u,0,reach+.103],{width:.142,depth:.241,colour:oak,chamfer:.009})
    timber(p,[lug,-.838,.372],[u,-.056,a-.293],{width:.117,depth:.141,chamfer:.008})
    p.box(lug,-.418,.369,.178,.967,.072,iron)
    p.box(lug,-.061,.19,.174,.133,.428,iron)
    p.beam(lug,-.791,.372,lug,-.051,.102,.071,iron)
    for(const v of [-.841,-.633,-.07])
      p.cyl(lug,v,.419,.032,.032,.034,iron,6,0,pi/2)
    for(const z of [.289,a-.241,a+.137]){
      p.box(u,0,z,.166,.258,.062,iron)
      p.cyl(k*.231,0,z,.021,.021,.024,dark,6,pi/2)
    }
    p.cyl(k*.228,0,a,.059,.059,.044,brass,16,pi/2)
    p.cyl(k*.049,0,a,.207,.207,.028,dark,30,pi/2)
  }
  p.cyl(0,0,a,.034,.034,.506,iron,12,pi/2)
  p.cyl(0,0,a,.173,.173,.083,iron,32,pi/2)
  const route=[[0,.189,-.521],...samples(14,t=>[0,.189*Math.cos(t*pi/2),a+.189*Math.sin(t*pi/2)]),[0,-drop,reach]]
  sweep(p,reliefColour(rope),route,round(.016),{up:[1,0,0],closed:true,smooth:true})
  for(const k of sides){
    const strand=samples(Math.ceil(drop/.02),t=>[
      k*.0123*Math.sin(76*t*drop),-drop*t,reach+k*.0123*Math.cos(76*t*drop)])
    sweep(p,reliefColour(k<0?oak:rope),strand,round(.0046),{up:[1,0,0],closed:true,smooth:true,range:185})
  }
  // The returning fall winds on the hand drum behind the lintel.
  for(const k of sides){
    p.box(k*.449,-.029,-.701,.091,.256,.894,oak)
    p.cyl(k*.334,.022,-.891,.217,.217,.057,iron,28,pi/2)
    p.cyl(k*.517,.022,-.891,.048,.048,.122,brass,12,pi/2)
  }
  p.cyl(0,.022,-.891,.149,.149,1.026,oak,22,pi/2)
  for(let i=-8;i<=8;i++)p.cyl(.034*i,.022,-.891,.168,.168,.033,rope,18,pi/2)
  p.box(0,.189,-.709,.031,.029,.389,rope)
  p.beam(.558,.022,-.891,.558,-.349,-1.067,.049,iron)
  p.cyl(.689,-.349,-1.067,.027,.033,.269,oak,12,pi/2)
  craneHook(p,0,-drop,reach,.29)
}

export function crate(p,x,y,z,rows=1,obstacle=true){
  const plank=material('wood','#75523c'),board=material('wood','#a2784e')
  const f=retain(placed(p,x,z,0,y),'wharf-packing')
  for(let j=0;j<rows;j++){
    const b=.892*j
    for(let i=-2;i<=2;i++){
      for(const k of sides){
        f.box(.214*i,b+.439,k*.486,.211,.773,.033,(i+j)%3?board:plank)
        f.box(k*.546,b+.439,.188*i,.027,.773,.184,plank)
      }
      f.box(.214*i,b+.832,0,.211,.038,.955,board)
    }
    for(const k of sides){
      for(const h of [.057,.833]){
        f.box(0,b+h,k*.497,1.147,.112,.058,plank)
        f.box(k*.545,b+h,0,.063,.112,.964,board)
        for(const i of [-2,-1,0,1,2])f.cyl(i*.213,b+h,k*.531,.009,.009,.014,iron,8,0,pi/2)
      }
      f.box(k*.504,b+.441,k*.526,.084,.719,.048,plank)
      f.beam(-.463,b+.107,k*.543,.463,b+.798,k*.543,.074,board)
      for(const j of sides)f.box(k*.394,b+.442,j*.542,.042,.894,.012,iron)
      for(const h of [.014,.882])f.box(k*.394,b+h,0,.043,.019,1.079,iron)
    }
  }
  if(obstacle)p.obstacle(x,z,1.18,1.143)
}
