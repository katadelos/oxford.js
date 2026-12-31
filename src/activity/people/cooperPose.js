import {Matrix4,Vector3,MathUtils} from '../../../lib/three.core.min.js'
import * as rig from './rig.js'

// All contacts in the worker's frame, +Z towards the work. The same
// motion atlas drives the tool, the arms and both viewers' silhouettes.
const {sin,cos,PI}=Math
const point=(x,y,z)=>new Vector3(x,y,z)

export function cooperPose(out,clip,t,reachHand,pivot){
  const cycle=t*2*PI,wave=sin(cycle)
  const ease=(a,b)=>MathUtils.smoothstep(t,a,b)
  const spine=out[rig.chest],head=out[rig.head]
  const tool=out[rig.bag]=new Matrix4()
  function hand(i,at,curl=1.04){
    reachHand(out,i,spine,at,{palm:point(...rig.reinGrip(2*i-1)),curl})
  }
  function look(down,turn=0){
    head.multiply(pivot(0,1.475,.012,down,turn))
  }
  if(clip===rig.pushBarrow||clip===rig.holdBarrow){
    // The handles take the same grip as the pram. Ten full turns from
    // apron to boiling room. The retreat reverses feet and wheels together.
    tool.setPosition(0,.84,1.06)
    const roll=clip===rig.holdBarrow?0:cycle
    const r=rig.stepLength[rig.pushBarrow]/PI
    out[rig.caseHand]=new Matrix4().makeRotationX(roll).setPosition(0,r,.74)
    out[rig.rainHand]=new Matrix4().makeRotationX(roll).setPosition(0,r,1.38)
    look(.142)
  }else if(clip===rig.passCrate||clip===rig.carryCrate){
    // Keep both thumbs on the top slat. A single crate changes hands
    // at full extension, at the same height and centre as its cart bed.
    const reach=clip===rig.passCrate?ease(.036,.477)-ease(.523,.964):0
    const y=.921+.091*sin(PI*reach)-.081*reach
    const z=.377+.323*reach
    tool.setPosition(0,y,z)
    for(let i=0;i<2;i++)hand(i,point((2*i-1)*.223,y+.155,z-.112))
    look(.244+.105*reach)
  }else if(clip===rig.stirPan){
    // Brace the butt with the left hand, lever with the other. Roll
    // the blade under the surface, well inside the rolled copper rim.
    tool.makeRotationY(.358*wave-.128).multiply(new Matrix4().makeRotationX(-.765+.127*wave))
      .setPosition(.061+.031*wave,1.445+.038*wave,.294+.065*cos(cycle))
    hand(1,point(0,-.037,0).applyMatrix4(tool),1.24)
    hand(0,point(0,-.34,0).applyMatrix4(tool),1.24)
    look(.164,.162*wave)
  }else if(clip===rig.scoopSugar){
    // Measured to the two pails, 520 mm apart. Lift before changing
    // sides. The sugar leaves the lip as the scoop turns in the wrist.
    const across=ease(.119,.406)-ease(.694,.955)
    const tip=ease(.372,.488)-ease(.557,.683)
    const x=.26-.52*across,y=.938+.228*(ease(.048,.178)-ease(.903,.991))
    tool.makeRotationZ(1.88*tip).setPosition(x,y,.51)
    hand(1,point(0,.061,-.213).applyMatrix4(tool))
    hand(0,point(-.098+.17*(x-.26),1.036+.047*tip,.396))
    const full=1-ease(.446,.561)+ease(.97,1)
    out[rig.caseHand]=tool.clone().multiply(new Matrix4().makeScale(full,full,full))
    const flow=ease(.43,.466)-ease(.545,.59)
    const lip=point(-.061,.064,0).applyMatrix4(tool)
    out[rig.parasol]=new Matrix4().makeScale(flow,(lip.y-.932)*flow,flow).setPosition(lip.x,.932,lip.z)
    look(.19,.51*x)
  }else if(clip===rig.cutFruit){
    // The chair is 17 mm below the atlas seat. Run the heel down to
    // the cutting board, then draw back clear of the steadying thumb.
    const cut=ease(.24,.49)-ease(.59,.92)
    const blade=point(-.012-.049*(1-cut),.872+.119*(1-cut),.321+.056*cut)
    tool.makeRotationX(-.261*(1-cut)).setPosition(blade)
    hand(0,blade)
    hand(1,point(.067+.018*wave,.887+.013*wave,.449),.68)
    look(.373,.06*wave)
  }else if(clip===rig.tiePot){
    // The two free ends of the string follow the hands pulling the
    // knot tight just below the turned-down paper cap.
    const draw=ease(.365,.647)-ease(.719,.964)
    for(let i=0;i<2;i++){
      const s=2*i-1,x=.041*s,y=.992,z=.448
      const dx=s*(.047+.113*draw),dy=.071-.04*draw+.032*sin(cycle+i*PI),dz=-.081+.049*wave
      out[i?rig.parasol:rig.bag]=new Matrix4().set(dx,0,0,x,dy,1,0,y,dz,0,1,z,0,0,0,1)
      hand(i,point(x+dx,y+dy,z+dz),.839)
    }
    look(.203)
  }else if(clip===rig.packPot){
    // Turn the label and settle the pot into straw before letting go.
    const over=ease(.164,.322)-ease(.749,.923)
    const raised=ease(.008,.149)-ease(.914,1)
    const rest=ease(.322,.492)-ease(.605,.75)
    const x=-.049*wave,y=1.061+.162*raised-.242*rest,z=.342+.294*over
    tool.makeRotationY(1.28*wave).setPosition(x,y,z)
    hand(0,point(x-.067,y+.094,z-.01))
    hand(1,point(x+.066,y+.105,z+.019*wave),.813)
    look(.25,.125*wave)
  }else if(clip===rig.ledger){
    const write=ease(.11,.77),lift=1-ease(.052,.11)+ease(.77,.864)
    const nib=point(-.121+.154*(write-ease(.789,.993)),.801+.045*lift,
      .511-.023*write+.006*sin(10*cycle))
    tool.makeRotationX(-.53).multiply(new Matrix4().makeRotationZ(.477)).setPosition(nib)
    hand(0,point(0,.053,0).applyMatrix4(tool),.86)
    hand(1,point(.154,.858,.449-.042*write),.22)
    look(.423-.264*lift,-.136+.187*write)
  }else if(clip===rig.punchClock){
    // Lift straight out of one pocket, clear the front of the case
    // and drop square into the time recorder. The opposite hand takes
    // the stamped card to the other rack. Reverse this path at clock-out.
    const side=ease(.6875,.78125)+ease(.21875,.3125)-1
    const centre=1-Math.abs(side)
    const lift=ease(.09375,.15625)-ease(.84375,.90625)
    const clear=ease(.15625,.21875)-ease(.78125,.84375)
    const insert=ease(.3125,.40625)-ease(.59375,.6875)
    const x=.29*side,y=1.326+.12*lift-.193*centre-.108*insert
    const z=.556-.121*clear+.025*centre-.048*sin(PI*centre)
    tool.setPosition(x,y,z)
    out[rig.parasol]=tool.clone().setPosition(x,y,z-(t>=.5?.001:0))
    out[rig.caseHand]=tool.clone().setPosition(x,y,z-(t<=.5?.001:0))

    const take=ease(0,.09375)-ease(.40625,.5)
    const file=ease(.53125,.59375)-ease(.90625,1)
    const reach=ease(.24,.40625)-ease(.59375,.82)
    const press=ease(.40625,.5)-ease(.5,.59375)
    const right=point(-.213,.873,.183).lerp(point(x-.029,y+.132,z-.014),take)
    // The low knuckles of the curled grip meet the button 53 mm below
    // the grip anchor. Lift them clear before collecting the stamped card.
    const left=point(.213,.873,.183).lerp(point(.147,1.294-.063*press,.409),reach)
      .lerp(point(x+.029,y+.132,z-.014),file)
    hand(0,right,.53+.36*take)
    hand(1,left,.53+.36*file)
    look(.04+.195*insert,.39*side)
  }
}
