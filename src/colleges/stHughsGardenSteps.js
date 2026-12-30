import {retain} from '../core/placement.js'
import {groundLevel} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'

const iron=material('iron','#393933'),black=reliefColour(iron)
const grip=[[-.026,-.014],[.026,-.014],[.026,-.008],[.021,-.006],
  [.028,.003],[.024,.011],[.013,.017],[0,.019],[-.013,.017],[-.024,.011],
  [-.028,.003],[-.021,-.006],[-.026,-.008]]
const flat=[[-.018,-.009],[.018,-.009],[.018,.009],[-.018,.009]]

// Pass the handrail round the corners once. Set the post feet in the
// bed below, with small square bars tenoned between two horizontal flats.
function guard(f,path,lift=0){
  const bottom=lift+.095,top=.921
  for(const [h,section] of [[bottom,flat],[top,grip]]){
    const rail=path.map(([x,y,z])=>[x,y+h,z])
    sweep(f,black,rail,section,{closed:true,caps:true,range:380})
  }
  for(const [i,[x,y,z]] of path.entries()){
    const h=top-lift
    f.box(x,y+lift+h/2,z,.04,h,.04,iron)
    f.cyl(x,y+lift-.011,z,.043,.049,.062,iron,12)
    f.cyl(x,y+lift+.032,z,.026,.032,.034,iron,12)
    f.box(x,y+top-.063,z,.049,.024,.049,iron)
    if(!i)continue
    const [a,b,d]=path[i-1],n=Math.ceil(Math.hypot(x-a,z-d)/.146)
    for(let j=1;j<n;j++){
      const t=j/n
      f.box(a+(x-a)*t,b+(y-b)*t+(bottom+top)/2,d+(z-d)*t,.017,top-bottom,.017,iron)
    }
  }
}

// Both landings are flagged to a narrow leading edge. Return the drip
// under the outer 30 mm and set the inner end under the door threshold.
const flag=stockSection('hughs-landing',[[-.5,-.5],[.468,-.5],[.471,-.44],
  [.478,-.44],[.481,-.5],[.495,-.5],[.5,-.462],[.5,.383],[.494,.423],[-.5,.5]])
function flags(f,left,right,depth,level,stone){
  const n=3,w=(right-left)/n
  f.box((left+right)/2,level-.155,(depth-.05)/2,right-left,.147,depth-.05,stone)
  for(let i=0;i<n;i++)f.box(left+w*(i+.5),level-.054,depth/2,
    w-.004,.108,depth,flag(stone))
}

// Davis and the tennis view leave the balcony supports in shadow.
// Two plain wrought knees bear outside the service window jambs.
export function balcony(f,x,sill,stone){
  const p=retain(f,'garden-balcony'),y=sill-.016,left=x-.92,right=x+.78
  flags(p,left,right,1,y,stone)
  for(const u of [x-.73,x+.67]){
    p.box(u,y-.539,.031,.086,.71,.07,iron)
    p.box(u,y-.255,.46,.089,.065,.92,iron)
    p.beam(u,y-.79,.048,u,y-.278,.818,.061,iron)
    for(const h of [.366,.652,.842])p.cyl(u,y-h,.073,.012,.016,.019,iron,6,0,Math.PI/2)
  }
  guard(p,[[left+.064,y,.051],[left+.064,y,.929],[right-.064,y,.929],[right-.064,y,.051]])
}

// Project the rounded nose 29 mm past the riser. A narrow fillet and
// throat separate it from the vertical bed. Depth includes the overhang.
const tread=stockSection('hughs-lawn-tread',[[-.5,-.5],[.409,-.5],[.409,.142],
  [.434,.142],[.44,.193],[.456,.193],[.46,.151],[.478,.17],[.496,.213],
  [.5,.293],[.497,.365],[.478,.452],[-.5,.5]])
const coping=[[-.139,0],[-.12,0],[-.117,.007],[-.109,.007],[-.106,0],
  [.106,0],[.109,.007],[.117,.007],[.12,0],[.139,0],[.139,.091],
  [.133,.098],[.023,.126],[-.023,.126],[-.133,.098],[-.139,.091]]

// Stop the horizontal beds against the raking cap. Give the last
// stone of each course the whole cut, avoiding a thin wedge at the toe.
function cheek(f,head,end,z,crest,stone){
  const beds=10,run=(end-head)/beds,rise=(crest(head)-crest(end))/beds
  const base=crest(end)-3*rise
  const {block,stone:ashlar}=stoneBed(f,{joint:.006,arris:.0025})
  block([[head,base],[end,base],[end,crest(end)],[head,crest(head)]],
    z+.093,.186,material('render','#958574'),0)
  for(let i=-3;i<beds;i++){
    const y=crest(end)+i*rise
    const right=end-Math.max(i,0)*run,top=end-Math.max(i+1,0)*run
    let left=head
    for(let x=head+(i%2?.5:1)*.54;x<top-.24;x+=.54){
      ashlar([[left,y],[x,y],[x,y+rise],[left,y+rise]],z+.098,.196,stone)
      left=x
    }
    const last=[[left,y],[right,y],[top,y+rise]]
    if(top>left+.001)last.push([left,y+rise])
    ashlar(last,z+.098,.196,stone)
  }
}

// 1903 hockey team (W&W p.22): a pale sloping cheek behind the group.
// Davis p.26 fixes the direction of descent. The post spacing, caps,
// exact going and dark opening below the landing are reconstructed.
export function diningStair(f,x,sill,stone){
  const left=x-.75,head=x+1.26,count=16,going=.29,foot=head+(count-1)*going
  const top=sill-.016,ground=groundLevel(f,foot,.76),step=(top-ground)/count
  f.part('stone-flight',{kind:'stair',x:(left+foot)/2,y:(top+ground)/2,
    width:foot-left,height:top-ground,depth:1.52,z:.76})
  f.obstacle((left+foot)/2,.76,foot-left,1.52)
  const p=retain(f,'stone-flight'),shade=reliefColour(stone)
  flags(p,left,head,1.52,top,stone)
  for(const u of [left+.157,head-.157]){
    const base=groundLevel(f,u,1.305)-.31
    p.box(u,(base+top-.228)/2,1.305,.265,top-.228-base,.309,stone)
    p.box(u,top-.278,1.305,.308,.101,.345,stone)
    p.box(u,base+.303,1.305,.307,.606,.345,stone)
  }
  // Leave the channel at the wall clear for the stair-head downpipe.
  // The cheek follows one straight pitch instead of copying each riser.
  const wall=.193,z=1.374
  for(let i=1;i<count;i++){
    const y=top-step*i,u=head+(i-.5)*going
    p.box(u+.0145,y-step/2,(wall+z)/2,z-wall,step,going+.029,tread(stone),Math.PI/2)
    const bed=ground-.28
    p.box(u,(bed+y-step)/2,(wall+z)/2,going,y-step-bed,z-wall,stone)
  }
  const crest=u=>top-(u-head)*step/going+.328
  cheek(p,head,foot,z,crest,stone)
  const cap=x=>coping.map(([d,h])=>[x,crest(x)+h,z+d])
  for(let i=0;i<5;i++){
    const width=(foot-head)/5,u=head+width*i
    loft(p,shade,[cap(u+.002),cap(u+width-.002)],{smooth:false,caps:true})
  }
  const floor=u=>crest(u)-.328
  guard(p,[[left+.074,top,.057],[left+.074,top,z],[head,top,z]])
  guard(p,[head+.06,head+5*going,head+10*going,foot-.053].map(u=>[u,floor(u),z]),.454)
  p.beam(head,top+.921,z,head+.06,floor(head+.06)+.921,z,.037,iron)
  const back=[head-.06,head+5*going-.06,head+10*going-.06,foot-.06]
    .map(u=>[u,floor(u+.06),wall+.059])
  guard(p,back)
}
