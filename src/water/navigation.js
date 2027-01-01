import {gasStandard} from '../architecture/lampStandards.js'
import {stoneBridge} from '../architecture/stoneBridge.js'
import {bridgePaving} from '../architecture/bridgePaving.js'
import {bridgeSurface} from '../architecture/bridgeRoad.js'
import {bridgeBanks} from '../architecture/bridgeApproach.js'
import {northRoads} from '../survey/castleSurvey.js'
import {world,angle} from '../survey/southRoads.js'
import {bridges,steps,canalRoad} from './canalLevels.js'
import {narrowboat,moor,osneyBoat} from './narrowboat.js'
import {thruppLevel} from '../survey/thruppCanal.js'
import {upperCanal} from '../survey/godstow.js'
import {canalLevel} from '../survey/lockSites.js'
import {osneyPool} from './thamesLevels.js'
import {placed} from '../core/placement.js'
import {path} from '../landscape/cover.js'
import {pound,lower,sheepwash,isisPaths,lockBridge,wharfSection} from '../survey/canalSurvey.js'
import {mitres,layFlag} from '../survey/streetProfile.js'
import {isisApproach} from './isis.js'
import {tree} from '../landscape/trees.js'
import {material,reliefColour} from '../architecture/materials.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {towDistance} from './bankSurface.js'

// Jericho and Hythe Bridge. Keep the surveyed face and width, bringing
// the backing masonry up under each jointed coping. The depth of the
// wet brickwork and positions of the timber repairs are inferred.
const soaked=material('brick','#594538'),wash=material('brick','#79513d')
const brick=material('brick','#92634e'),cap=material('weatheredAshlar','#baa687')
const heart=material('wood','#71553d'),soakedOak=material('wood','#47392b')
const bends=mitres(pound)
function retainingEdge(edge,k,r,d,quay,start,end,foot){
  // Carry the same mitre down from the coping to the submerged foot.
  // Closing each offset course square left water-filled wedges outside
  // the bends and crossed the adjacent board on the inside.
  const z=k*r
  function course(y,h,width,tint,count=1,joint=0,arris=0){
    const half=width/2
    if(!start&&!end&&!arris){
      edge.box(0,y,z,d-joint,h,width,tint)
      return
    }
    const bottom=y-h/2,top=y+h/2
    const profile=arris?[[bottom,-half],[top-arris,-half],[top,-half+arris],
      [top,half-arris],[top-arris,half],[bottom,half]]:
      [[bottom,-half],[top,-half],[top,half],[bottom,half]]
    function ring(t,pad){
      return profile.map(([Y,v])=>{
        const Z=z+v
        return [(t-.5)*d+Z*((1-t)*start+t*end)+pad,Y,Z]
      })
    }
    const colour=reliefColour(tint)
    for(let j=0;j<count;j++)
      loft(edge,colour,[ring(j/count,joint/2),ring((j+1)/count,-joint/2)],{smooth:false,caps:true})
  }
  // Thicker submerged sill and a bearing for the stakes where the
  // steep west embankment runs down to the channel at Walton.
  if(foot)course(-.37,.91,.62,soakedOak)
  else course(-.39,.87,.33,quay?soaked:soakedOak)
  if(quay){
    course(.091,.092,.322,wash)
    course(.249,.224,.32,brick)
    course(.407,.11,.47,cap,Math.ceil((d+z*(end-start))/1.15),.012,.014)
  }else{
    course(.118,.148,.32,soakedOak,1,.007)
    course(.279,.164,.32,heart,1,.009,.016)
    edge.box(-d/2+start*k*(r-.193),.03,k*(r-.193),.138,.76,.124,soakedOak)
  }
}

export function gradeCanalBridges(){
  for(const p of bridges)if(p.ends)
    bridgeBanks(p.x,p.z,-p.yaw,p.d/2,10,p.west,p.east,u=>canalRoad(p,u))
}

// Worcester Street crosses on a stone barrel. Keep the iron parapet at
// Walton Well, with short returns clear of both west-bank horse ramps
// and the stair on the works side. Span sections are reconstructions.
function canalCrossing(f,p){
  const {w,d,west,east,kerb,y}=p,half=d/2
  const top=u=>canalRoad(p,u)-y,stations=[-west,-8,-2,2,8,east]
  const iron='#343b38'
  // Set out the two kerbs and the outside edges separately as the
  // northern approach narrows and turns into the coal wharf lane.
  function turn(u,v){
    if(u<=12)return v
    const {centre,road,edge}=wharfSection(u),d=Math.abs(v)
    return centre+Math.sign(v)*(d<=kerb?road*d/kerb:road+(edge-road)*(d-kerb)/(half-kerb))
  }
  if(kerb)stations.splice(-1,0,12)
  bridgeSurface(f,{stations,half:kerb??half,level:top,offset:kerb?turn:null})
  if(kerb){
    bridgePaving(f,{joints:stations,kerb,edge:()=>half,road:top,walk:u=>top(u)+.1,offset:turn})
    stoneBridge(f,{length:w,width:d,base:canalLevel-y-.92,bed:u=>top(u)-.14,wall:cap,
      arches:[{x:0,span:11.2,spring:-1.84,rise:1.15,stones:35}],
      ringWidth:.46,dress:['#cbbc9f','#baa78a','#c3ae8f']})
  }else{
    for(let j=-7;j<=7;j+=2)f.box(j,top(j)-.43,0,.22,.52,d,iron)
    for(const k of [-1,1]){
      f.box(k*7.24,-2.89,0,1.52,4.94,d+.18,brick)
      f.box(k*7.24,-.48,0,1.67,.31,d+.28,cap)
      f.box(0,-.46,k*(half-.14),w,.67,.17,iron)
      for(const h of [-.78,-.17])f.box(0,h,k*(half-.14),w,.085,.32,'#514f45')
    }
  }
  for(let i=-west;i<east;i++){
    const a=top(i),b=top(i+1),x=i+.5,h=(a+b)/2,w=Math.hypot(1,b-a),pitch=Math.atan(b-a)
    const {centre,edge}=kerb?wharfSection(x):{centre:0,edge:half}
    f.box(x,h-.1,centre,w+.008,.163,2*edge,'#95866e',0,pitch)
    if(Math.abs(x)>8){
      const depth=Math.abs(x)<14?4.5:.7
      f.box(x,h-depth/2-.136,centre,w+.012,depth,2*edge-.08,brick,0,pitch)
    }
    for(const k of [-1,1]){
      if(kerb){
        const parapet=x>=-p.parapet[0]&&x<p.parapet[1]
        const inside=turn(x,k*(kerb+.19)),outside=turn(x,k*(half-(parapet?.51:0)))
        const mid=u=>(turn(u,k*(kerb+.19))+turn(u,k*half))/2
        const slope=mid(i+1)-mid(i),length=Math.hypot(1,slope)
        layFlag(...world(...f.survey(x,(inside+outside)/2)),f.yaw-angle-Math.atan(slope),
          length,Math.abs(outside-inside)/length,k,northRoads[2][0],.1,.1,true)
        if(!parapet)continue
        const z=k*(half-.23)
        f.box(x,h+.56,z,w+.003,1.14,.56,cap,0,pitch)
        f.box(x,h+1.195,z,w-.008,.16,.68,'#decbab',0,pitch)
        f.box(x,h-.15,z,w-.006,.185,.69,cap,0,pitch)
      }else{
        if(i< -9||i>=17||k>0&&i>=9&&i<12)continue
        const z=k*half
        f.box(i,a+.52,z,.104,1.32,.104,iron)
        f.box(i,a+.09,z,.176,.25,.17,iron)
        for(const r of [.5,1.14])f.beam(i,a+r,z,i+1,b+r,z,.087,iron)
        if(i===16||k>0&&i===8)f.box(i+1,b+.52,z,.104,1.32,.104,iron)
      }
    }
  }
  if(kerb)for(const k of [-1,1]){
    const [start,end]=p.parapet,z=k*(half-.23)
    f.obstacle((end-start)/2,z,start+end,.56)
    // Shortened gas standards on level socket stones. The positions
    // are inferred, leaving the narrow flagged walks clear.
    const x=k>0?-start+.5:end-.5
    f.box(x,top(x)+1.324,z,.69,.176,.686,cap)
    gasStandard(placed(f,x,z,0,top(x)+1.412),{post:'#242824',y:2.38})
  }else{
    f.obstacle(4,-half,26,.12)
    f.obstacle(0,half,18,.12)
    f.obstacle(14.5,half,5,.12)
  }
}

export function navigation(s){
  for(const [line,width] of isisPaths)path(line,width)
  isisApproach(s)
  const tar='#353331',stone='#a99578',iron='#343b38'
  const crossings=[[-646,-827,7],[-548,-80,7],[-147,151,8],[bridges[0].x,bridges[0].z,7],[...lockBridge,4]]
  for(const [line,radius] of [[pound,5],[lower,8.5],[sheepwash,7]]){
    for(let i=1;i<line.length;i++){
      const [x,z,W=radius*2]=line[i-1],[X,Z,D=radius*2]=line[i],w=Math.hypot(X-x,Z-z)
      const f=placed(s,x,z,Math.atan2(z-Z,X-x),0)
      const n=Math.ceil(w/3),d=w/n
      const skew=([u,v])=>(u*(X-x)+v*(Z-z))/w
      for(let j=0;j<n;j++){
        const u=d*(j+.5),r=(W+(D-W)*u/w)/2,[a,b]=f.point(u,0)
        if(crossings.some(([h,k,v])=>Math.hypot(a-h,b-k)<v))continue
        // The footbridge crosses the mill stream diagonally. Its
        // deck takes precedence over water in the valley collision map.
        if(line!==lower||b< -141||b> -89)f.obstacle(u,0,d,2*r-.25)
        if(line===lower||line===sheepwash){
          if(j%6===1&&b< -160){
            const p=f.point(u,r+3)
            if(towDistance(...p)>2.91)tree(s,...p,6+i%6)
          }
          continue
        }
        const quay=b< -282&&b> -752||b>75
        const wall=s.level(a,b)
        const top=canalLevel
        const edge=placed(wall,a,b,Math.atan2(z-Z,X-x),top-wall.height)
        for(const k of [-1,1]){
          if(line===pound&&b> -170&&b< -135&&k>0)continue
          const foot=k>0&&b> -845&&b< -768
          retainingEdge(edge,k,r,d,quay,j===0?skew(bends[i-1]):0,j===n-1?skew(bends[i]):0,foot)
          if(j%3===1)edge.cyl(0,.31,k*(r-.24),.12,.14,.86,tar,8)
        }
      }
    }
  }
  for(const p of bridges){
    const {x,z,yaw,w,d,y,ramp}=p,base=s.level(x,z),f=placed(base,x,z,yaw,y-base.height)
    if(p.ends){canalCrossing(f,p);continue}
    f.box(0,-.135,0,w,.27,d,'#95866e')
    for(const k of [-1,1]){
      const u=k*(w/2+ramp),h=canalLevel+.48
      // Stepped bridge at the fork. One stair lands on the narrow
      // tongue between the wharf pound and the head of the lock.
      f.box(u+.615*k,h-y-1.1,0,1.23,1.94,d,brick)
      for(const v of [-.5,.5])f.box(u+.615*k,h-y-.065,v*d/2,1.223,.13,d/2-.005,cap)
      for(let j=0;j<11;j++){
        const run=(j+.5)/11,top=(h-y)*run
        f.box(k*(w/2+run*ramp),(top-4)/2,0,ramp/11+.005,4+top,d,'#85543f')
        f.box(k*(w/2+run*ramp),top-.052,0,ramp/11+.025,.106,d+.1,stone)
      }
      for(const side of [-1,1]){
        const v=side*d/2
        for(const t of [.5,1])f.box(k*(w/2+t*ramp),t*(h-y)+.52,v,.089,1.24,.092,iron)
        for(const t of [.54,1.12])f.beam(k*w/2,t,v,u,h-y+t,v,.082,iron)
      }
      f.box(k*(w/2-.6),-2.22,0,1.24,4.25,d+.14,'#827365')
      for(let j=0;j<=10;j++)f.box(w*(j/10-.5),.61,k*d/2,.145,1.26,.137,iron)
      for(const y of [.49,1.15])f.box(0,y,k*d/2,w,.11,.12,iron)
      f.obstacle(0,k*d/2,w+2*ramp,.12)
    }
  }
  const landing=s.level(steps.x,steps.z)
  const stairs=placed(landing,steps.x,steps.z,bridges[0].yaw,steps.y-landing.height)
  const run=steps.length
  for(const k of [-1,1]){
    for(const h of [.54,1.05])stairs.beam(k*1.11,h,0,k*1.11,h-steps.drop,run,.071,iron)
    for(let j=0;j<=4;j++)stairs.box(k*1.11,.43-j*steps.drop/4,j*run/4,.082,1.28,.082,iron)
    stairs.obstacle(k*1.11,run/2,.087,run)
  }
  for(let i=0;i<16;i++){
    const rise=steps.drop*(i+.5)/16
    stairs.box(0,-rise/2-1.8,(i+.5)*run/16,2.32,3.6-rise,.55,stone)
  }
  function boat(x,z,a,side,col,load,water=canalLevel){
    const base=s.level(x,z),f=placed(base,x,z,a,water-base.height)
    narrowboat(f,col,load,water===osneyPool)
    if(side)moor(f,side*1.58)
  }
  // Illustrative moorings parallel to the surveyed bank. Even on the
  // 9 m reach at Thrupp, keep a full beam clear down the centre.
  boat(-2856.69,-9322.3,.769,-1,'#214c46',true,thruppLevel)
  boat(-2789.95,-9386.15,.7854,-1,'#863b2e',false,thruppLevel)
  // Either side of the narrowed approach and bridge at Wolvercot.
  // The east bank of summertownCut leaves the west towpath free.
  boat(-1731.91,-3473.03,-.9064,-1,'#4a644a',false,upperCanal)
  boat(-1586.93,-3274.10,-.91795,-1,'#813c34',true)
  // The loaded boat passing under the navigable arch has no bank lines.
  boat(...osneyBoat,0,'#7a3430',true,osneyPool)
  boat(-589.4,-681.89,-1.5627,-1,'#7b3029',true)
  boat(-578.06,-420.75,-1.4914,-1,'#305342',false)
  boat(-564.4,-322.58,-1.3361,-1,'#8a4032',true)
  boat(-526.09,-223.71,-1.0621,-1,'#29544e',false)
  boat(-362.58,-34.87,-.7198,1,'#81382b',true)
  boat(-230.95,53.51,-.5435,-1,'#364960',false)
}
