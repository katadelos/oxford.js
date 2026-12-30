import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../architecture/materials.js'
import {groundLevel,pi} from '../architecture/range.js'
import {pipeShoe,pipeSocket} from '../architecture/roofs/eavesIron.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {retain} from '../core/placement.js'
import {greyBrick,slate} from '../districts/east/cowleyPlace.js'

const lead=material('lead','#72706c'),iron=material('iron','#393633')
const bed=12.39,girth=.775
// The 1911 view (POX0150673) and fig.6 show the drain at the joint
// with Brodie. Collect the small hood gutters from the ends nearest
// these party walls. Hopper sizes, outlet and offsets are estimates.
export function water(f,x,outlet){
  const s=retain(f,'rainwater')
  // Day's chute ends at 12.203. Give it daylight above the rolled rim.
  const z=.17,base=groundLevel(f,x,z),lip=12.18,neck=lip-.336
  const path=[[x,neck,.226],[x,11.716,.226],[x,11.606,z],[x,base+.286,z]]
  downpipe(s,{path,radius:.047,colour:iron})
  const square=(y,r)=>[[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1]]
    .map(([u,v])=>[x+u*r,y,.226+v*r])
  // Close the four spandrels of the casting around the open pipe.
  loft(s,iron,[square(neck,.055),samples(10,t=>[
    x-.047*Math.cos(2*pi*t),neck,.226+.047*Math.sin(2*pi*t)],true)],{smooth:false})
  course(s,iron,square(lip,.209),[[-.004,-.008],[.004,-.008],[.007,-.005],
    [.007,.001],[.004,.004],[-.004,.004]],{loop:true,caps:false})
  course(s,lead,[[x-.094,12.296,0],[x+.094,12.296,0]],
    [[-.381,-.02],[.221,-.126],[.221,-.139],[.236,-.139],[.236,-.105],
      [.017,-.06],[.017,.049],[-.381,.049]])
  if(outlet!=null){
    sweep(s,iron,[[outlet,5.293,.17],[outlet,5.087,.17],[x,4.739,z]],
      [[-.035,0],[-.026,.026],[0,.035],[.026,.026],[.035,0],[.026,-.026],[0,-.035],[-.026,-.026]],
      {smooth:true,closed:true,up:[0,0,1]})
    s.cyl(outlet,5.255,z,.048,.043,.033,iron,12)
  }
  for(const h of [base+.326,4.719,8.184,11.606])pipeSocket(s,x,h,z,.047,iron)
  pipeShoe(s,x,base+.286,z,.047,iron)
}

const roll=[[-.041,0],[-.028,.008],[-.023,.029],[-.013,.045],[.013,.045],
  [.023,.029],[.028,.008],[.041,0]]
const channel=[[-.537,.005],[-.303,.005],[-.303,.149],[-.324,.149],[-.324,.145],
  [-.308,.145],[-.308,.011],[-.414,.011],[-.537,.055]]

// In fig.6 the middle pair is unequal. The taller tube is on
// the left. Flue counts elsewhere, salt-glazed clay and the moulding
// inside each mouth are choices. Seat the sockets in the flaunching.
function pots(f,x,z,top,heights){
  const clay=material('brick','#955d41')
  for(const [i,h] of heights.entries()){
    const u=x+(i-(heights.length-1)/2)*.447
    const profile=[[.249,.149],[.33,.149],[.346,.145],[.361,.131],
      [h-.089,.112],[h-.075,.129],[h-.063,.14],[h-.011,.14],
      [h-.003,.135],[h,.126],[h,.091],[h-.008,.086],[.322,.096]]
    revolve(f,clay,profile.map(([y,r])=>[y+top,r]),
      {x:u,z,steps:20,creases:[1,3,4,6,7,9,10,11],range:640})
    f.cyl(u,top+.327,z,.099,.099,.015,'#372b28',16)
  }
}

function stacks(f,model){
  // The north stack rises on the lower hip. Keep the wider brick
  // breast vertical right through both the slate and its apron.
  const openings=[]
  for(const [i,x,z,heights,top,shoulder] of [[0,-8.72,-4.8,[.97,.97,.97],14.45,13.65],
    [1,-1.61,-4.69,[1.49,.839],15.43,14.69],[2,4.57,-4.92,[.817,.817,.817],15.38,14.69]]){
    const n=heights.length,w=n*.447
    model.part('stack-'+i,{kind:'chimney',x:x-.312,y:(top+11.86)/2,z:z+.391,width:w,height:top-11.86,depth:girth})
    roofStack(f,{x,z,width:w,depth:girth,flues:n,colour:reliefColour(greyBrick,'brick'),
      base:11.86,shoulder,sill:shoulder+.075,top,pots:false})
    pots(f,x,z,top,heights)
    openings.push({plan:roofFootprint({x,z,width:w+.24,depth:girth+.24}),apron:.153,upstand:.152})
  }
  return openings
}

// The rectified Hall edges are from the OS registration. EA 1 m DSM
// across southing 604 has a garden crest about 14.2 m and a second
// crest 14.37 m above present grade, separated by a dip. Fig.6 shows
// only the forward hip. Pitch, central valley and east tie-in inferred.
export function hallRoof(f,model,hall){
  const {north,south,front,rear,corner,returnAt}=hall
  const x=(north+south)/2,width=south-north-.82
  const openings=stacks(f,model)
  roofPlanes(f,{wings:[
    {x,z:-4.461,width,depth:7.32,y:bed,rise:1.77,hip:3.66},
    {x,z:-7.377,width,depth:6.554,y:bed,rise:1.92,hip:3.277},
    {x:.44,z:-11.44,width:6.1,depth:5.214,y:bed,rise:1.173,hip:2.607,yaw:pi/2}
  ],openings,colour:slate,thickness:.09})
  // The rear corner continues 489 mm beyond Day's gable. Sheet the
  // shoulders of the return up to the slate and turn up the lead
  // just inside the brick parapets.
  const apron=[[-3.693,-2.167],[3.047,10.464]]
  for(const [a,b] of apron){
    const n=Math.ceil((b-a)/.81)
    f.box((a+b)/2,12.314,-11.882,b-a,.064,2.63,lead)
    for(let j=1;j<n;j++){
      const u=a+j*(b-a)/n
      sweep(f,lead,[[u,12.345,-13.12],[u,12.345,-10.661]],roll,{caps:true})
    }
  }
  // The sheet laps over the end of Day’s valley and turns up
  // against the short length of gable behind the drive return.
  course(f,lead,[[south-.439,12.345,returnAt],[corner-.307,12.345,returnAt]],
    [[-.167,0],[-.025,.011],[-.025,.169],[.005,.18],[.005,.172],
      [-.019,.164],[-.019,.004],[-.167,-.005]])
  const e=12.302
  course(f,lead,[[north,e,front],[south,e,front]],channel)
  course(f,lead,[[corner,e,returnAt],[corner,e,-13.5],[3.457,e,-13.5],
    [3.457,e,-14.9],[-2.577,e,-14.9],[-2.577,e,-13.5],[-4,e,-13.5],[-4,e,rear],
    [north,e,rear]],channel)
  course(f,lead,[[north,12.28,rear],[north,12.28,front]],
    [[-.504,0],[0,0],[0,.155],[-.004,.18],[-.026,.18],[-.026,.024],[-.504,.024]])
}
