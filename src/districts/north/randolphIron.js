import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {sides,pi} from '../../architecture/range.js'
import {glazing} from '../../architecture/glasshouse.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {loft,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {randolphPorch} from '../../survey/randolph.js'
import {centre,first,porch,recess,iron,stone,pale} from './randolphFabric.js'

const black=new Color(iron),fret='#514b40'
const ring=(x,y,r)=>samples(24,t=>[x+r*Math.cos(t*2*pi),y+r*Math.sin(t*2*pi),0],true)

// In Taunt's two coaching views the light circles are visible right
// across the dark guard. Each casting divides the ring into three.
function guard(frame,w){
  const f=retain(frame,'gallery-rail')
  const g=carving(f,{colour:fret,range:380})
  const n=Math.round(w/.501),pitch=w/n,r=pitch*.47
  for(const [y,h,d] of [[.084,.064,.062],[.172,.024,.04],[.698,.031,.044],[.788,.055,.073]])
    f.box(0,y,0,w,h,d,iron)
  for(let j=0;j<=n;j++){
    const x=j*pitch-w/2
    if(j===0||j===n||j%2===0){
      f.box(x,.391,0,.036,.809,.048,iron)
      f.box(x,.079,0,.076,.158,.074,iron)
    }
    if(j===n)break
    const u=x+pitch/2
    g.tube(ring(u,.431,r),.016,{loop:true})
    for(let k=0;k<3;k++){
      const a=k*2*pi/3+(j%2)*pi/3
      g.tube([[u,.431,0],[u+r*Math.sin(a),.431+r*Math.cos(a),0]],.011)
    }
    g.oval(u,.431,.005,.029,.029,.021)
    // Narrow pierced rails above and below the wheel.
    for(const y of [.143,.739])for(let i=0;i<4;i++){
      const v=x+pitch*i/4
      g.tube([[v,y-.034,0],[v+pitch/8,y+.032,0],[v+pitch/4,y-.034,0]],.009,{steps:4})
    }
  }
}
function gallery(f,left,right,d,bearing,metal){
  const w=right-left,x=(left+right)/2,n=Math.round(w/.962)
  const g=retain(f,'randolph-gallery')
  const plan=[[left+bearing,0],[left,d],[right,d],[right-bearing,0]]
  loft(f,black,[-.132,.012].map(h=>plan.map(([a,b])=>[a,first+h,b])),{smooth:false,caps:true})
  g.box(x,first-.102,d,w,.084,.083,iron)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*(w-2*bearing)/n
    g.box(u,first-.171,d/2,.093,.091,d+.056,metal?iron:stone)
    if(metal){
      g.box(u,first-.532,.087,.081,.902,.131,iron)
      g.beam(u,first-.943,.082,u,first-.192,d-.099,.066,iron)
    }else{
      g.box(u,first-.235,.196,.188,.225,.412,stone)
      g.box(u,first-.337,.118,.156,.167,.243,pale)
      g.beam(u,first-.374,.144,u,first-.199,d-.045,.121,stone)
    }
  }
  guard(placedRail(g,x,d),w)
}

function placedRail(f,x,z,a=0){
  return placed(f,x,z,a,first)
}

// The light Roman capitals in POX0146874 stand out beyond the dark
// wheels. Set their feet and heads against the two narrow rails. The
// stroke weights and the thickness of the dark cast returns are inferred.
function hotelLetters(f,x,z){
  const letters='RANDOLPH HOTEL',pitch=.946,unit=.054
  const oval=(w,h)=>samples(32,t=>[6+w*Math.cos(2*pi*t),6+h*Math.sin(2*pi*t)],true)
  const stem=[[0,0],[0,.8],[1.5,1],[1.5,11],[0,11.2],[0,12]]
  const bowl=[[7,12],[8.8,11.8],[10.2,11],[10.95,9.7],[11,8.8],[10.6,7.3],[9.33,6.2]]
  const eye=[[3.6,11],[6.7,11],[8.1,10.6],[8.8,9.55],[8.8,8],[8.1,7],[6.7,6.6],[3.6,6.6]]
  const shapes={
    R:[[...stem,...bowl,[7.9,5.8],[11.2,.87],[12,.74],[12,0],[8.98,0],[5.6,5.6],[3.6,5.6],[3.6,1],[5,.8],[5,0]],eye],
    A:[[[0,0],[0,.76],[1,.93],[5.64,12],[6.68,12],[11.02,.93],[12,.76],[12,0],[7,0],[7,.76],[8.7,1],[7.58,3.86],[3.42,3.86],[2.29,1],[3.9,.76],[3.9,0]],
      [[3.83,4.91],[5.56,9.11],[7.19,4.91]]],
    N:[[...stem.slice(0,3),[1.5,10.89],[0,11.2],[0,12],[3.5,12],[9.5,3.52],[9.5,11],[8,11.2],[8,12],[12,12],[12,11.2],[10.6,11],[10.6,0],[9.35,0],[2.58,9.54],[2.58,1],[4,.8],[4,0]]],
    D:[[...stem,[5.94,12],[8.52,11.69],[10.47,10.47],[11.6,8.64],[12,6],[11.6,3.36],[10.47,1.53],[8.52,.31],[5.94,0]],
      [[3.6,11],[6.15,11],[8.08,10.48],[9.32,8.82],[9.71,6],[9.32,3.18],[8.08,1.52],[6.15,1],[3.6,1]]],
    O:[oval(5.86,6.17),oval(3.55,5.1)],
    L:[[...stem,[5,12],[5,11.2],[3.6,11],[3.6,1.06],[8.47,1.06],[10,3.44],[10.8,3.44],[10.24,0]]],
    P:[[...stem,...bowl,[7,5.6],[3.6,5.6],[3.6,1],[5,.8],[5,0]],eye],
    H:[[...stem,[5,12],[5,11.2],[3.6,11],[3.6,6.82],[8.4,6.82],[8.4,11],[7,11.2],[7,12],
      ...stem.map(([u,v])=>[12-u,12-v]),[7,0],[7,.8],[8.4,1],[8.4,5.72],[3.6,5.72],[3.6,1],[5,.8],[5,0]]],
    T:[[[3.2,0],[3.2,.8],[4.95,1],[4.95,11],[1.97,11],[.87,8.75],[0,8.75],[.27,12],[11.73,12],[12,8.75],[11.13,8.75],[10.03,11],[7.05,11],[7.05,1],[8.8,.8],[8.8,0]]],
    E:[[...stem,[10.19,12],[10.52,9],[9.62,9],[8.72,11],[3.6,11],[3.6,6.74],[7.1,6.74],[7.49,8.08],[8.3,8.08],[8.3,4.3],[7.49,4.3],[7.1,5.71],[3.6,5.71],[3.6,1],[9,1],[10.22,3.1],[11,3.1],[10.6,0]]]
  }
  const trace=stoneTrace(mouldings(f,380)),cream=new Color('#fff4d8')
  for(const [i,ch] of [...letters].entries()){
    if(ch===' ')continue
    const centre=x+(i-(letters.length-1)/2)*pitch
    const paths=shapes[ch].map(loop=>loop.map(([u,v])=>[centre+unit*(u-6),first+.11+unit*v]))
    trace.plane(black,z+.017,paths[0],paths.slice(1))
    const [face,...holes]=paths.map((path,j)=>{
      const rim=insetContour(path,j?-.008:.008)
      trace.bevel(black,path,z+.017,path,z+.083)
      trace.bevel(cream,path,z+.083,rim,z+.092)
      return rim
    })
    trace.plane(cream,z+.092,face,holes)
  }
}

export function balconies(g,front){
  if(!front){
    // Both ends die into the splayed cheeks. No solid board behind
    // the separate raised letters in POX0146874.
    const d=.976,offset=1.09*d/1.04
    gallery(g,-11.1+2.16-offset,10.7-2.16+offset,d,offset,true)
    hotelLetters(g,-.2,d)
    return
  }
  for(const k of sides){
    gallery(g,k<0?-centre:porch/2,k<0?-porch/2:centre,.955,0,false)
    const end=recess+.18-.955
    guard(placedRail(g,k*porch/2,.955+end/2,k*pi/2),end)
  }
  guard(placedRail(front,0,.03),porch-.86)
  // POX0146870 resolves the shallow lettered band under the centre rail.
  front.box(0,6.034,.057,4.051,.346,.168,stone)
  for(const y of [5.837,6.231])front.box(0,y,.084,4.057,.066,.211,pale)
  front.box(0,5.755,.047,4.057,.111,.172,stone)
  inscription(front,{text:'RANDOLPH HOTEL',x:0,y:5.923,z:.146,
    height:.213,advance:1.142,colour:'#746149',range:380})
  for(const k of sides)retain(front,'porch-lettering').cyl(k*1.849,6.033,.152,.078,.078,.048,'#a38b6a',8,0,pi/2)
}

// Lucy's glazed shelter, in Taunt POX0146869 and POX0146872. The
// gas lanterns stand above the roof. The inscription is on the brick
// piers, leaving the pierced iron tympanum open against the arch.
function lamp(g,x,z){
  const shaft=[[.018,.136],[.193,.136],[.246,.125],[.272,.092],[.665,.086],[.694,.111],[.759,.111],
    [.81,.079],[1.045,.068],[1.064,.082],[1.112,.082],[1.137,.061],[2.967,.05],[2.986,.072],
    [3.049,.072],[3.071,.053],[3.467,.053],[3.497,.093],[3.602,.114],[3.685,.206],[3.763,.225]]
  revolve(g,black,shaft,{x,z,steps:16,creases:[1,3,4,6,8,10,12,14,16,19],caps:true})
  g.obstacle(x,z,.277,.277)
  for(const y of [.376,.584,1.226,2.84,3.198,3.476]){
    const r=y<1?.104:.073
    g.cyl(x,y,z,r,r,.039,iron,12)
  }
  // Octagonal bell glass between a shallow basket and a vented crown.
  const cage=[[3.745,.244],[3.872,.26],[4.092,.26],[4.179,.255]]
  g.cyl(x,3.962,z,.25,.236,.434,{gas:'#f4e5c7'},8)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    const edge=carving(g,{colour:iron})
    edge.tube(cage.map(([y,r])=>[x+r*Math.sin(a),y,z+r*Math.cos(a)]),.014)
  }
  revolve(g,black,[[4.157,.239],[4.18,.276],[4.208,.276],[4.34,.124],[4.353,.103],
    [4.394,.104],[4.413,.141],[4.441,.141],[4.507,.042],[4.55,.02]],{x,z,steps:16,creases:[2,4,5,7]})
  g.ball(x,4.548,z,.047,.064,.047,iron)
  g.cyl(x,4.632,z,.006,.027,.104,iron,10)
}

function scrolls(g,x,z,k){
  const metal=carving(g,{x,y:3.147,z,colour:iron,range:185})
  metal.tube([[0,-.475,0],[-.051*k,-.342,0],[-.164*k,-.213,0],[-.331*k,-.121,0],
    [-.51*k,-.05,0],[-.615*k,-.058,0],[-.653*k,-.122,0],[-.624*k,-.188,0],[-.552*k,-.18,0]],.023)
  metal.tube([[0,-.42,0],[0,-.31,-.11],[0,-.155,-.28],[0,-.073,-.474],
    [0,-.064,-.591],[0,-.132,-.663],[0,-.186,-.61],[0,-.162,-.542]],.023)
  for(const s of [1,-1])metal.tube([[0,-.291,0],[s*.064,-.236,0],[s*.12,-.229,0],
    [s*.147,-.295,0],[s*.107,-.312,0]],.013)
}

export function carriageShelter(f){
  const g=retain(f,'randolph-carriage-shelter')
  const z=3.34-randolphPorch.front,r=1.201,y=3.211,rise=.403
  const pane=glazing(g,{paint:iron,bay:1.58,pitch:.316,lap:.665})
  f.part('shelter',{kind:'canopy',x:0,y:3.385,width:2*r+.23,height:.61,projection:z})
  for(const k of sides){
    lamp(g,k*1.24,z)
    scrolls(g,k*1.24,z,k)
    g.box(k*r,y-.01,z/2,.084,.113,z+.19,iron)
    pane.light([k*r,y,.028],[k*r,y,z+.046],[0,y+rise,z+.046],[0,y+rise,.028])
    g.beam(0,y+rise,z+.066,k*(r+.103),y-.026,z+.066,.073,iron)
    g.beam(0,y+rise-.081,z+.014,k*r,y-.056,z+.014,.056,iron)
  }
  pane.finish()
  g.box(0,y+rise+.051,z/2,.088,.061,z+.22,iron)
  g.box(0,y-.061,z+.048,2*r+.161,.064,.101,iron)
  const grille=carving(f,{y,z:z+.048,colour:iron,range:185})
  for(let i=-5;i<=5;i++){
    const x=i*.182,r=.086-.01*Math.abs(i)
    grille.tube(ring(x,r-.018,r),.018,{loop:true})
    if(Math.abs(i)<5)grille.tube([[x,-.028,0],[x,rise*(1-Math.abs(x)/1.2)-.07,0]],.014)
  }
  for(const k of sides)grille.tube([[0,.328,0],[k*.288,.168,0],[k*.529,.115,0],
    [k*.57,.049,0],[k*.528,.015,0],[k*.482,.044,0]],.014)
}
