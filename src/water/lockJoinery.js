import {apronRadius} from './lockLevels.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {material,reliefColour,boardColour} from '../architecture/materials.js'
import {placed,retain} from '../core/placement.js'

// Single-leaf Oxford Canal locks, head recess on the towing side.
// Crawley POX0106276 and Google Street View -460.23,-125, Aug 2024:
// worn block arrises, iron-edged rebate, radial brick footholds, dark
// beam and pale ends. Rack gearing, bolts and sheathing are inferred.
const stone=['#b5a587','#bbac90','#af9e85'],soot=material('iron','#443e34')
const iron=material('iron','#323535'),wear=material('iron','#8a7862')
const pales=material('paint','#e3dcc6'),oak=material('wood','#665442')
const tar=material('wood','#3e362e'),sides=[-1,1],pi=Math.PI

export function copings(f,start,end,k,r,recess){
  const count=Math.ceil((end-start)/1.19),pitch=(end-start)/count
  // Leave a fine bed joint through the stone but keep the mortar bed
  // continuous. Let the dark wet face run beneath the overhang.
  f.box((start+end)/2,.343,k*(r+.241),end-start,.219,.525,'#716659')
  for(let i=0;i<count;i++){
    const x=start+(i+.5)*pitch
    const shape=[[-.049,.047],[-.049,.416],[-.046,.436],[-.035,.457],
      [-.019,.471],[.002,.478],[.027,.48],[.537,.48],[.546,.472],[.546,.289],[.044,.289],[.044,.047]]
    loft(f,reliefColour(stone[i%3],'weatheredAshlar'),sides.map(a=>
      shape.map(([d,y])=>[x+a*(pitch/2-.004),y,k*(r+d+(recess?.058:0))])),{smooth:false,caps:true,range:1600})
  }
}

export function bollard(f,x,z){
  const fix=retain(f,'mooring-foot')
  revolve(f,reliefColour(iron),[[.468,.168],[.496,.168],[.506,.161],[.506,.125],
    [.534,.107],[.665,.092],[.7,.096],[.719,.134],[.731,.145],[.762,.145],
    [.776,.13],[.784,.086],[.788,.018]],{x,z,steps:20,creases:[1,3,8,9],caps:true})
  for(const a of sides)for(const b of sides)
    fix.cyl(x+a*.101,.511,z+b*.101,.014,.014,.016,wear,6)
  f.obstacle(x,z,.232,.232)
}

export function quadrant(f,x,heel){
  // The balance beams on both gates swing
  // downstream over the coping. Recess a brick fan in the gravel.
  // Carry the outer part on a separate apron beyond the straight
  // edge of the chamber slab. The ties stop above the water face.
  const arc=Array.from({length:33},(_,i)=>{
    const a=i*pi/64
    return [[.066,-.72],[.066,.474],[apronRadius,.474],[apronRadius,-.72]]
      .map(([r,y])=>[x+r*Math.sin(a),y,heel+r*Math.cos(a)])
  })
  loft(f,reliefColour('#987b5a','rubble'),arc,{smooth:false,caps:true})
  const colours=['#8e5940','#85553d','#85503a','#825241']
  for(let j=0;j<8;j++){
    const r=1.84+j*.185,n=Math.ceil(pi/2*r/.119)
    for(let i=0;i<n;i++){
      const a=(i+.5)*pi/(2*n),z=heel+r*Math.cos(a)
      f.box(x+r*Math.sin(a),.472,z,pi*r/(2*n)-.005,.022,.18,colours[(i+j)%4],a)
    }
  }
  for(let i=1;i<=16;i++){
    const a=i*pi/34
    f.box(x+2.68*Math.sin(a),.498,heel+2.68*Math.cos(a),.101,.047,.396,'#694537',a)
  }
}

function pin(f,x,y,z,k=1){
  f.cyl(x,y,z,.023,.023,.006,iron,14,pi/2)
  f.cyl(x+k*.009,y,z,.014,.014,.013,wear,6,pi/2)
  f.cyl(x+k*.017,y,z,.008,.008,.005,soot,8,pi/2)
}
export function paddleStand(f,x,z){
  const k=Math.sign(z)
  f.box(x,.501,z,.411,.043,.343,iron)
  f.box(x,.941,z,.226,.854,.182,tar)
  for(const h of [.62,1.13]){
    f.box(x+.036,h,z,.319,.078,.218,iron)
    for(const s of sides)pin(f,x-.125,h,z+s*.067,-1)
  }
  for(const s of sides){
    f.box(x,1.308,z+s*.086,.276,.374,.034,soot)
    f.cyl(x,1.494,z+s*.086,.138,.138,.034,soot,20,0,pi/2)
    f.box(x+.177,1.364,z+s*.068,.122,.054,.035,iron)
  }
  f.cyl(x,1.494,z,.118,.118,.113,iron,20,0,pi/2)
  f.cyl(x,1.494,z+k*.133,.069,.069,.131,iron,16,0,pi/2)
  f.cyl(x,1.494,z+k*.235,.041,.041,.106,wear,4,0,pi/2)
  f.obstacle(x+.044,z,.364,.316)
}

export function headPaddle(f,z){
  f.box(0,.865,z,.055,1.641,.052,iron)
  for(let i=0;i<22;i++)f.box(-.033,.788+i*.042,z,.021,.019,.047,wear)
  f.box(0,1.688,z,.104,.038,.087,soot)
  f.box(0,-.245,z,.101,.603,.416,tar)
}

const ports=[-.71,-1.732]
export function tailPaddle(f){
  for(const z of ports){
    f.box(-.131,.486,z,.042,1.843,.043,iron)
    f.box(-.125,-.413,z,.074,.466,.521,tar)
    for(const h of [-.598,-.262]){
      f.box(-.166,h,z,.016,.048,.524,iron)
      for(const k of sides)pin(f,-.177,h,z+k*.179,-1)
    }
    for(let i=0;i<18;i++)f.box(-.131,.69+i*.041,z+.027,.044,.021,.021,wear)
  }
}

function sluice(f,z){
  for(const k of sides){
    f.box(-.111,-.186,z+k*.28,.095,1.042,.035,soot)
    f.box(-.186,-.186,z+k*.263,.023,1.042,.066,iron)
    for(const y of [-.597,-.207,.258])pin(f,-.201,y,z+k*.273,-1)
  }
  // Mount the winding spindle on the landward face of the open gate.
  f.box(-.153,1.183,z+.114,.147,.361,.084,iron)
  f.cyl(-.139,1.344,z+.122,.105,.105,.116,soot,18,pi/2)
  f.cyl(-.213,1.344,z+.122,.054,.054,.057,iron,14,pi/2)
  f.cyl(-.284,1.344,z+.122,.034,.034,.091,wear,4,pi/2)
  for(const y of [.45,.91])f.box(-.148,y,z,.131,.054,.137,iron)
}

export function gateLeaf(frame,depth,tail){
  const f=placed(frame,0,0,0,0),bottom=.72-depth
  // A bottom rail below the two ports, a head rail carrying the beam.
  // Split the sheathing around the ports so the slide really opens.
  function boards(a,b,low,high,n){
    const d=(b-a)/n
    // The V seams finish on a tongue. A pin of daylight through
    // the boarding would also be a leak at the full head of water.
    for(let i=1;i<n;i++)f.box(0,(high+low)/2,a+i*d,.096,high-low-.006,.016,tar)
    for(let i=0;i<n;i++){
      const z=a+(i+.5)*d,u=d/2-.0015
      const profile=[[-.079,-u+.005],[-.074,-u],[.072,-u],[.078,.005-u],
        [.078,u-.005],[.072,u],[-.074,u],[-.079,u-.005]]
      loft(f,boardColour(i%3?'#504031':'#473930',([x,y,v])=>[y,v+x]),
        [low,high].map(y=>profile.map(([x,h])=>[x,y,z+h])),{smooth:false,caps:true,range:1600})
    }
  }
  if(tail){
    boards(-2.34,-.082,-.204,.72,12)
    boards(-2.34,-.082,bottom,-.614,12)
    for(const [a,b,n] of [[-2.34,-1.966,2],[-1.498,-.944,3],[-.476,-.082,2]])boards(a,b,-.614,-.204,n)
    for(const z of ports)sluice(f,z)
  }else boards(-2.34,-.082,bottom,.72,12)
  for(const z of [-.044,-2.343]){
    f.box(0,.841-depth/2,z,.231,depth+.242,.194,tar)
    for(const y of [.662,.058,bottom+.122]){
      f.box(0,y,z,.252,.105,.211,iron)
      for(const k of sides)pin(f,k*.129,y,z,k)
    }
  }
  for(const y of [.719,.058,bottom+.122]){
    f.box(.122,y,-1.194,.089,.179,2.136,oak)
    for(let i=0;i<6;i++)pin(f,.169,y,-.254-i*.377)
  }
  f.beam(.114,.643,-.16,.114,.147,-2.24,.095,tar)
  if(tail)f.beam(.114,-.697,-.16,.114,bottom+.204,-2.24,.095,tar)
  else f.beam(.114,-.023,-.16,.114,bottom+.204,-2.24,.095,tar)
  f.cyl(0,.84,0,.129,.125,.536,iron,16)
  f.cyl(0,1.176,0,.093,.093,.169,soot,18)
  f.cyl(0,1.259,0,.063,.063,.015,wear,8)
  const profile=[[-.117,-.129],[.117,-.129],[.129,-.117],[.129,.117],[.117,.129],
    [-.117,.129],[-.129,.117],[-.129,-.117]]
  for(const [a,b,c] of [[-2.443,-2.136,pales],[-2.136,2.647,tar],[2.647,3.38,pales]])
    loft(f,boardColour(c,([x,y,z])=>[z,x+y]),[a,b].map(z=>
      profile.map(([x,h])=>[x,1.075+h,z])),{smooth:false,caps:true,range:1600})
  for(const z of [-2.167,-.35,.276,.578,2.615]){
    f.box(0,1.075,z,.268,.268,.062,iron)
    for(const k of sides)pin(f,k*.137,1.075,z,k)
  }
  // Slim return rail and downstream footboard. Keep the boat side of
  // the open gate inside a 202 mm envelope from the quoin axis.
  f.box(-.203,.549,-1.218,.233,.061,2.432,oak)
  for(const z of [-.115,-1.208,-2.301]){
    f.box(-.193,.506,z,.296,.037,.061,iron)
    f.cyl(.144,1.064,z,.018,.018,.963,pales,9)
    f.ball(.144,1.545,z,.024,.024,.024,pales)
  }
  f.cyl(.144,1.545,-1.208,.019,.019,2.186,pales,10,0,pi/2)
}
