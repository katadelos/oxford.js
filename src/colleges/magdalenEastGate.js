import {Color} from 'three'
import {building} from '../architecture/building.js'
import {hoodMould} from '../architecture/hood.js'
import {material} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {face,pi,sides,ash,stone,trim,lead,iron} from '../architecture/range.js'
import {facade} from '../core/facade.js'
import {swithun} from '../survey/eastSurvey.js'
import {range} from './collegeGothic.js'
import {crest,octagon} from './magdalenStone.js'
import {carvedStop,squareLight} from './magdalenWindows.js'

const wall=material('ashlar','#c8ae83'),dress=material('ashlar','#d5c29f')
const width=5.96,depth=7.9,eaves=14.97,r=1.59,spring=2.36,rise=1.045,base=3.96
const pale=new Color(trim),shade=new Color('#b09a78')

// The plan marks two quadripartite bays. Each course runs out from
// the diagonal rib to the edge of the web and shares the portal curve.
function throughVault(f,rear){
  const head=archPath(0,spring,r,rise,true,9),q=mouldings(f,260)
  const half=depth/4
  for(const k of sides){
    const w=width/2-r,x=k*(r+w/2)
    f.box(x,base/2-.65,-depth/2,w,base+1.3,depth,wall)
    f.block(x,-depth/2,w,depth)
    for(const z of [-.09,-depth/2,-depth+.09]){
      f.cyl(k*r,spring/2,z,.111,.111,spring,trim,8)
      f.cyl(k*r,spring-.09,z,.179,.153,.19,ash,8)
      f.cyl(k*r,.23,z,.152,.19,.51,stone,8)
      f.obstacle(k*r,z,.34,.32)
    }
  }
  for(const z of [-half,-3*half]){
    for(const k of sides)for(const j of sides){
      let last
      for(const [x,y] of head.slice(0,10)){
        const a=-x/r,b=[a*k*r,y,z+a*j*half]
        if(last){
          const [u,v,t]=last
          q(shade,last,b,[k*r,y,b[2]],[k*r,v,t])
          q(shade,[u,v,z+j*half],[b[0],y,z+j*half],b,last)
          f.beam(u,v-.035,t,b[0],y-.035,b[2],.118,{ornament:trim})
        }
        last=b
      }
    }
    f.cyl(0,spring+rise-.096,z,.23,.132,.237,trim,8)
  }
  const profile=[[0,-.011],[0,.061],[.071,.133],[.119,.133],[.143,.088],
    [.198,.169],[.256,.195],[.306,.139],[.361,.216],[.409,.216],[.409,-.016]]
  for(const b of [f,rear]){
    const quad=mouldings(b),fill=masonryFaces(b,wall)
    for(let i=1;i<head.length;i++){
      const [x,y]=head[i-1],[u,v]=head[i]
      fill([x,y,0],[u,v,0],[u,base,0],[x,base,0])
    }
    section([[-r,-.53],...head,[r,-.53]],profile,(...p)=>quad(pale,...p))
    hoodMould(b,{x:0,spring:3.892,radius:2.076,drop:1.587})
    b.part('passage',{kind:'passage',x:0,y:(spring+rise)/2,width:2*r,height:spring+rise,spring,depth})
    for(const k of sides)carvedStop(b,k*2.076,2.286,.133,k)
  }
  const middle=mouldings(face(f,0,-depth/2))
  section(head,[[-.099,-.083],[-.099,.083],[0,.123]],(...p)=>middle(pale,...p))
}

export function magdalenEastGate(){
  const gate=range(swithun,57.605,-12.7,width,pi/2)
  const model=building(gate,{id:'magdalen/st-swithuns/east-gate',width,depth,eaves,base:-1.3,wall,period:1906,
    source:'Magdalen Riverside Project pl 2.31 (1906), Google Earth 1056,272 and Google Street View Wdw8XGFqudve1Y0WykfNKA and szpv0ofXsxk3U2Y7FIdbPg (July 2015)',
    inferred:'Heights, hidden west elevation, stair lights, rib profiles, carved panels and figure details.'})
  const f=model.elevation('front',gate),rear=model.elevation('rear',face(gate,0,-depth,pi))
  throughVault(f,rear)
  gate.box(-.17,(base+eaves)/2,-depth/2,width-.34,eaves-base,depth-.68,wall)
  for(const b of [f,rear]){
    b.cut=facade(b,width,eaves,base,wall,.34)
    squareLight(b,'attic',0,12.817,1.259,1.258,2,'plain')
    crest(face(b,0,-.176),width,eaves,5)
  }
  for(const k of sides)crest(face(gate,k*(width/2-.176),-depth/2,k*pi/2),depth-.71,eaves,6)
  gate.box(0,eaves,-depth/2,width-.36,.14,depth-.36,lead)
  stair(gate)
  northPinnacle(f)
  oriel(f)
  for(const [j,y] of [6.133,9.501].entries()){
    squareLight(rear,'court-'+j,0,y,2.123,2.044,3,'plain')
    rear.box(0,y-1.244,.065,width,.164,.318,trim)
  }
  const north=model.elevation('north',face(gate,width/2,-depth/2,pi/2),{width:depth-.68,base})
  north.cut=facade(north,north.w,eaves,base,wall,.34)
  for(const [i,x] of [-.871,1.789].entries())for(const [j,y] of [6.156,10.071].entries())
    squareLight(north,'room-'+i+'-'+j,x,y,.758,1.479,1,'plain')
  niche(f,0,14.184)
  for(const k of sides){
    eastButtress(f,k)
    niche(f,k*1.568,5.459)
    for(const [y,h] of [[4.655,.521],[7.782,.823],[9.006,.915]])
      panelOrnament(f,k*1.562,y,.682,h)
    for(const y of [4.31,5.01,7.273,8.31])f.box(k*1.674,y,.067,1.088,.114,.253,trim)
  }
}

// Wdw8XGFqudve1Y0WykfNKA shows two lights in the centre of each
// tier and one in either cant. The stone apron continues into the
// figure niches, with a deeper panelled band between the tiers.
function oriel(f){
  const quad=mouldings(f),span=1.09,run=.614,z=.56,seat=.17
  const bottom=4.31,top=10.997,w=span+2*run
  f.part('oriel',{kind:'oriel',width:w,height:top-bottom,y:(top+bottom)/2,x:0,projection:z+seat})
  for(const k of sides)f.box(k*(w/2-.069),(bottom+top)/2,seat/2,.138,top-bottom,seat,dress)
  for(const j of [0,-1,1]){
    const width=j?Math.hypot(run,z):span,n=j?1:2
    const plane=face(f,j*(span+run)/2,seat+(j?z/2:z),j*Math.atan2(z,run))
    const panel=f.elevation(j<0?'left':j?'right':'centre',plane,{width,base:bottom,top,skin:true,wall:dress})
    squareLight(panel,'lower',0,6.133,width-.101,2.073,n,'oriel')
    squareLight(panel,'upper',0,9.501,width-.101,2.162,n,'oriel')
    for(const y of [bottom,5.01,7.273,8.31,10.723,10.964])
      panel.box(0,y,.036,width+.088,.114,.204,trim)
    for(let i=0;i<n;i++)for(const [y,h] of [[4.655,.521],[7.782,.823]])
      panelOrnament(panel,(i-.5*(n-1))*width/n,y,width/n-.058,h)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*width/4
      for(const k of sides)panel.beam(x,11.2,.085,x+k*width/8,10.998,.085,.052,{ornament:trim})
    }
    const a=j===1?span/2:j?-w/2:-span/2,b=j===-1?-span/2:j?w/2:span/2
    const left=[a,bottom,seat+(j<0?0:z)],right=[b,bottom,seat+(j>0?0:z)]
    quad(pale,left,right,[b*.754,4.043,.002],[a*.754,4.043,.002])
    quad(shade,[a,top,left[2]],[b,top,right[2]],[b,top,0],[a,top,0])
    if(j)quad(pale,[j*w/2,bottom,0],[j*w/2,bottom,seat],[j*w*.377,4.043,0])
  }
  carvedStop(f,0,4.008,.188,1)
}

function panelOrnament(f,x,y,w,h){
  const quad=mouldings(f),a=w*.41
  const path=[[x-a,y-h*.45],...archPath(x,y+h*.132,a,h*.32,true,4),[x+a,y-h*.45]]
  section(path,[[0,0],[0,.044],[.031,.058],[.042,0]],(...points)=>quad(pale,...points))
  for(const k of sides)for(const j of sides)
    f.beam(x+k*a*.724,y,.026,x,y+j*h*.262,.026,.047,{ornament:ash})
}

// Simplified robed figures beneath steep gabled canopies.
function niche(b,x,y){
  const f=face(b,x,.074),p={ornament:trim}
  f.box(0,y+.61,0,.516,1.229,.15,'#877458')
  f.cyl(0,y,.127,.341,.186,.199,stone,6)
  f.cyl(0,y+.463,.166,.126,.195,.784,p,7)
  f.cyl(0,y+.931,.165,.109,.095,.243,p,7)
  for(const k of sides){
    f.beam(k*.14,y+.748,.253,k*.031,y+.546,.319,.079,p)
    f.box(k*.294,y+.684,.115,.073,1.47,.259,p)
    f.beam(k*.32,y+1.143,.236,0,y+1.611,.236,.094,p)
    f.cyl(k*.295,y+1.522,.128,.015,.095,.358,p,5)
  }
  f.gable(0,y+1.149,.074,.237,.451,.63,ash,pi/2)
  f.cyl(0,y+1.698,.185,.076,.094,.179,p,6)
}

function eastButtress(f,k){
  const b=face(f,k*2.512,0)
  for(const [a,t,w,d] of [[-1.31,1.112,.927,.762],[1.112,4.397,.859,.626],
    [4.397,8.402,.787,.534],[8.402,14.57,.708,.443],[14.57,15.23,.483,.31]]){
    b.box(0,(a+t)/2,d/2,w,t-a,d,dress)
    b.box(0,t-.062,d/2+.025,w+.057,.145,d+.111,stone)
    b.box(0,t+.074,d/2+.032,w+.075,.118,d+.172,ash,0,0,.239)
  }
  b.obstacle(0,.38,.93,.79)
  carvedStop(b,0,15.221,.328,k)
  b.cyl(0,15.608,.271,.051,.203,.587,{ornament:trim},5)
}

// North-west vice in the 1906 plan, rising above the flat lead roof.
function stair(gate){
  const f=face(gate,2.69,-7.63)
  octagon(f,[[-1.35,1.19],[.951,1.19],[1.114,1.09,trim],[4.46,1.09],
    [4.528,1.166,trim],[4.692,1.166,stone],[4.78,1.056,trim],[13.85,1.056],
    [14,1.143,trim],[14.2,1.143,stone],[14.24,1.074,trim],[15.91,1.074],
    [16.09,1.213,trim],[16.261,1.213,stone],[16.326,1.231,trim]])
  f.obstacle(0,0,2.21,2.21)
  for(let i=0;i<8;i++){
    const a=i*pi/4,b=face(f,1.072*Math.sin(a),1.072*Math.cos(a),a)
    if(i===2||i===4||i===3)for(const j of [0,1,2]){
      const y=2.86+i*1.022+j*3.334
      b.box(0,y,0,.282,.898,.044,iron)
      b.box(0,y-.467,.038,.404,.089,.18,trim)
    }
    b.box(0,16.523,.05,.423,.428,.29,ash)
    b.box(0,16.761,.05,.492,.086,.351,trim)
  }
  f.cyl(0,16.361,0,1.305,1.305,.114,lead,8,0,0,pi/8)
}

function northPinnacle(f){
  const b=face(f,2.596,-.464)
  octagon(b,[[15.27,.363],[16.267,.363],[16.387,.429,trim],[16.458,.345,stone],
    [17.59,.055,ash]])
  for(let i=0;i<4;i++){
    const y=16.532+i*.265,d=.357-i*.073
    b.cyl(0,y,0,d,d+.107,.123,{ornament:trim},5)
  }
  b.cyl(0,17.65,0,.096,.123,.24,{ornament:trim},6)
}
