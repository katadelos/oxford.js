import {placed,retain} from '../core/placement.js'
import {world,angle} from '../survey/southRoads.js'
import {recordFlag} from '../survey/streetProfile.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep,samples} from '../architecture/geometry/surfaces.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {clipsham,trim,shade,iron,drip} from './lincolnRearFabric.js'

const limestone=reliefColour(trim,'ashlar'),lead=reliefColour('#706c68','lead')
const casting=reliefColour(iron,'iron'),oak=material('wood','#604934')
const slates=material('cutSlate','#757167')

// Street View xZhtXoNx_pdXqYzg7QNKGw, Aug 2018. From below the kitchen
// there is one broad stack between the slits, another against the eastern
// gable. The 1908 interior shows the long gathering over the hearth.
// Heights, the buried gather and continuity of the shafts inferred.
export function kitchenRoof(f,depth){
  return [[0,-depth+.786,2.02,1.19,7.53,11.43],[3.86,-depth/2,.984,1.46,9.74,12.38]]
    .map(([x,z,width,d,shoulder,top])=>{
      const g=retain(face(f,x,z),'kitchen-stack')
      const ring=(y,w,b)=>roofFootprint({width:w,depth:b}).map(([a,c])=>[a,y,c])
      const section=(h,w,b,steps)=>loft(g,limestone,steps.map(([v,s])=>ring(h+v,w+s,b+s)),
        {smooth:false,caps:true})
      g.box(0,(5.16+shoulder)/2,0,width,shoulder-5.16,d,clipsham)
      section(shoulder,width,d,[[-.079,0],[-.061,.086],[-.039,.086],[-.029,.17],[.079,.17],[.131,0]])
      loft(g,limestone,[ring(shoulder+.121,width,d),ring(shoulder+.66,.934,.924),
        ring(shoulder+.732,.934,.924),ring(shoulder+.866,.682,.697)],{smooth:false})
      section(shoulder+.64,.934,.924,[[0,0],[.047,.088],[.098,.088],[.115,0]])
      g.box(0,(top+shoulder+.857)/2,0,.682,top-shoulder-.857,.697,clipsham)
      // The rim returns into the bore. Leave the soot seat below it.
      loft(g,limestone,[ring(top-.123,.682,.697),ring(top-.081,.79,.805),ring(top,.79,.805),
        ring(top+.027,.724,.739),ring(top+.027,.439,.454),ring(top-.053,.439,.454)],{smooth:false})
      g.box(0,top+.003,0,.436,.006,.451,'#302a24')
      g.flue(0,top+.03,0)
      return {plan:roofFootprint({x,z,width,depth:d}),apron:.152,upstand:.188}
    })
}

// Minn POX0104366 c.1900. Nine or so courses below the high pair.
// No post at the end by the door. Seat the outer plate on two knee
// braces and tuck the top course under a lead chase. Fixings conjectural.
function penthouse(f){
  const x=.803,w=3.301,d=1.31,fall=.487,top=3.13,angle=Math.atan(fall)
  const g=face(f,x,0),line=z=>top-z*fall
  g.box(0,top-.196,.049,w,.165,.144,oak)
  g.box(0,line(1.074)-.206,1.074,w-.08,.156,.133,oak)
  for(const k of sides){
    const u=k*1.348
    g.box(u,2.072,.087,.132,1.63,.157,oak)
    g.beam(u,1.392,.105,u,2.31,1.084,.102,oak)
    g.beam(u,2.38,.066,u,2.38,1.112,.121,oak)
    for(const y of [1.42,2.38,2.778])g.cyl(u,y,.168,.017,.021,.014,iron,8,0,pi/2)
  }
  for(let i=0;i<=8;i++){
    const u=(i-4)*.392
    g.beam(u,top-.103,.013,u,line(d-.087)-.103,d-.087,.105,oak)
    g.box(u,line(d-.122)-.134,d-.128,.077,.072,.164,oak,0,0,angle)
  }
  const n=9,p=d/n
  for(let i=0;i<n;i++){
    // The batten bears under the head, not under the projecting tail.
    const z=p*(i+.874),seat=z-.093
    g.box(0,line(seat)-.046,seat,w-.077,.034,.057,oak,0,0,angle)
    // Half-bond both ends. A broken joint must meet the next slate.
    const cut=i%2?.5:0,N=13
    for(let j=0;j<N+2*cut;j++){
      const l=Math.max(0,j-cut),r=Math.min(N,j+1-cut),u=w*((l+r)/(2*N)-.5)
      const mid=z-.052,width=(r-l)*w/N-.004
      g.box(u,line(mid)-.008,mid,width,.032,.247,slates,0,0,angle-.098)
      g.box(u,line(mid+.105)-.003,mid+.105,width-.008,.026,.046,slates,0,0,angle+.062)
    }
  }
  course(g,lead,[[-w/2,top,0],[w/2,top,0]],
    [[-.018,.152],[.012,.152],[.014,.026],[.205,-.063],[.214,-.07],[.206,-.077],[.201,-.069],[.007,.02],[.006,.145],[-.018,.145]])
}

// The boxed upright in Minn is on the return beneath the small window.
// The trough sits against the inner end of the bearer. The low outlet
// and handle are an interpretation of the shadows under the casing.
function trough(f){
  const g=face(f,.431,.403)
  g.box(0,.044,0,1.142,.147,.819,shade)
  g.box(0,.121,0,.981,.108,.68,clipsham)
  const rim=(y,a,b)=>roofFootprint({width:a,depth:b}).map(([x,z])=>[x,y,z])
  loft(g,limestone,[rim(.138,.979,.68),rim(.365,.979,.68),rim(.379,.952,.658),
    rim(.379,.806,.504),rim(.369,.794,.488),rim(.17,.794,.488)],{smooth:false})
  g.box(0,.195,0,.788,.035,.486,'#65594a')
  g.box(0,.223,0,.787,.009,.483,material('glass','#615e4e'))
  const u=-.738
  g.box(u,1.011,-.18,.43,1.29,.343,oak)
  for(let i=-1;i<=1;i++)g.box(u+i*.138,1.014,-.003,.134,1.282,.023,material('wood','#775c42'))
  for(const y of [.481,1.537]){
    g.box(u,y,.012,.444,.032,.008,iron)
    for(const k of sides)g.ball(u+k*.165,y,.019,.009,.009,.006,iron)
  }
  g.box(u,1.669,-.18,.484,.043,.427,oak,0,0,.164)
  g.box(u,1.696,-.18,.499,.007,.445,lead,0,0,.164)
  g.box(u,1.653,.038,.499,.018,.007,lead)
  for(const t of [-.749,.24,.789]){
    f.beam(t,.712,.003,t,.712,.529,.064,oak)
    f.beam(t,.471,.063,t,.709,.489,.059,oak)
  }
  for(const z of [.236,.43])f.box(.03,.791,z,1.92,.107,.086,oak)
  g.box(u,.386,-.183,.493,.081,.446,oak)
  g.box(u,.164,-.18,.247,.398,.264,shade)
  const barrel=samples(16,t=>[.034*Math.cos(2*pi*t),.034*Math.sin(2*pi*t)],true)
  sweep(g,casting,[[u+.182,.951,-.128],[-.475,.951,-.128],[-.392,.951,-.079],
    [-.276,.951,.114],[-.194,.951,.154],[-.108,.937,.154],[-.078,.883,.154],[-.078,.782,.154]],barrel,{closed:true,smooth:true})
  revolve(g,casting,[[.817,.034],[.803,.041],[.782,.041],[.782,.028],[.813,.028]],
    {x:-.078,z:.154,steps:16,creases:[1,2,3]})
  g.cyl(u,1.269,.056,.048,.046,.15,iron,14,0,pi/2)
  g.beam(u,1.269,.117,u-.31,1.092,.117,.044,iron)
  g.beam(u-.31,1.092,.117,u-.364,.834,.117,.044,iron)
  g.cyl(u-.355,.888,.117,.031,.032,.205,oak,12,.19)
}

export function pump(plane){
  plane.part('pump',{kind:'penthouse',x:.803,y:1.58,z:.655,width:3.301,height:3.2,depth:1.31})
  const f=retain(plane,'pump')
  penthouse(f)
  const p=placed(f,-.885,1.129,pi/2,groundLevel(f,-.4,1.06))
  trough(p)
  p.obstacle(.026,.391,1.949,.827)
  // The square yard grating is turned on the diagonal to its bars.
  // A bed joint runs to each corner of the drain. The flags in the
  // alcove follow the yard grade, clear of the threshold and trough.
  const x=1.088,z=2.341
  const rows=[0,.566,1.11,1.639,z-.261,z+.261,2.911]
  const stone=reliefColour('#b3a188','ashlar')
  for(let i=1;i<rows.length;i++){
    // Keep a continuous foundation under the pump bearer and trough.
    const left=i<5?-.031:-.885
    const bounds=i===5?[left,-.041,x-.261,x+.261,2.181,3.052,4.115]:
      i%2?[left,.839,1.684,2.491,3.27,4.115]:[left,.284,1.18,2.11,2.988,3.797,4.115]
    if(i<5)bounds.unshift(-.885)
    const v=(rows[i]+rows[i-1])/2
    recordFlag?.(...world(...f.survey((left+4.115)/2,v)),f.yaw-angle,4.115-left,rows[i]-rows[i-1],0,
      [f.survey(left,v),f.survey(4.115,v)],true,.014,.014)
    for(let j=1;j<bounds.length;j++){
      if(i===5&&j===3)continue
      const foundation=i<5&&j===1
      if(foundation&&i>1)continue
      const ring=(inset,height)=>{
        const l=bounds[j-1]+inset,r=bounds[j]-inset,a=rows[i-1]+inset,b=rows[foundation?4:i]-inset
        return [[l,a],[l,b],[r,b],[r,a]].map(([u,v])=>[u,groundLevel(f,u,v)+height,v])
      }
      loft(f,stone,[ring(.003,-.064),ring(.003,.009),ring(.008,.014)],{caps:true,smooth:false,range:185})
    }
  }
  const g=placed(f,x,z,0,groundLevel(f,x,z)+.005)
  g.box(0,0,0,.514,.019,.514,shade)
  g.box(0,.012,0,.421,.011,.421,'#393632')
  for(const k of sides){
    g.box(k*.214,.018,0,.022,.012,.45,iron)
    g.box(0,.018,k*.214,.406,.012,.022,iron)
  }
  for(let i=-5;i<=5;i++){
    const u=.036*i
    g.box(u,.021,u,.016,.009,2*Math.SQRT2*(.203-Math.abs(u)),material('iron','#69655a'),-pi/4)
  }
}

// The paired rails run into the gables on both sides of the service
// screen. Pattern and rake after xZhtXoNx_pdXqYzg7QNKGw, date uncertain.
export function screenRail(gate){
  const g=retain(gate,'iron-crest'),a=gate.w/2
  g.box(0,3.731,-.255,gate.w,.171,.572,clipsham)
  for(const k of sides){
    const f=face(g,0,k*.255-.255,k<0?pi:0)
    course(f,limestone,[[-a,3.817,0],[a,3.817,0]],drip)
  }
  g.box(0,3.878,-.255,gate.w,.118,.511,shade)
  for(let i=0;i<=48;i++){
    const x=(i-24)*(gate.w-.184)/48,d=i%12?.018:.039
    g.box(x,4.375,-.209,d,.903,d,iron)
    g.box(x,4.081,-.209,d+.019,.038,d+.019,iron)
    for(const k of sides){
      g.beam(x,4.794,-.209,x,4.951,k*.073-.209,.016,iron)
      g.cyl(x,4.958,k*.076-.209,.001,.015,.094,iron,6,0,k*.44)
    }
  }
  for(const y of [4.065,4.656])g.box(0,y,-.217,gate.w,.031,.044,iron)
}
