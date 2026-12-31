import {Matrix4,Vector3,MathUtils} from '../../../lib/three.core.min.js'
import * as rig from './rig.js'
import {beerPivots,gripHeight,nozzles,pullAngle,drawPint} from './pumpStroke.js'

const {sin,cos,PI}=Math
const {smoothstep}=MathUtils

// +Z faces the table or counter. The right hand is at -X. Measure
// everything from the vessel, including the handle and the near lip.
export function pubPose(out,clip,t,reachHand,pivot){
  const spine=out[rig.chest],head=out[rig.head]
  const a=2*PI*t,wave=sin(a),beat=sin(2*a)
  const fade=(lo,hi)=>smoothstep(t,lo,hi)
  const hand=(i,point,curl=1.16,lap=false)=>reachHand(out,i,spine,point,
    {palm:new Vector3(...rig.reinGrip(2*i-1)),curl,lap})
  const cup=out[rig.bag]=new Matrix4()
  const grip=new Vector3(-.078,0,0)
  const pour=clip===rig.lambPull||clip===rig.eaglePull||clip===rig.roebuckPull
  const wipe=clip===rig.wipeGlass
  if(pour||wipe||clip===rig.barWait||clip===rig.barWalk||clip===rig.barTurn||clip===rig.serve){
    const centre=new Vector3(.064,1.134+.008*beat,.283)
    const right=new Vector3(-.158,.897+.009*wave,.203)
    let tilt=0,turn=0
    if(pour){
      const index=clip===rig.lambPull?0:clip===rig.eaglePull?1:2
      const [x,y,z]=beerPivots[index],[nx,ny,nz]=nozzles[index]
      const r=gripHeight[index],angle=pullAngle(index,t)
      // Clear the return of the counter before sliding under the
      // outlet. Keep both hands in contact until the second return.
      const slide=fade(.091,.196)-fade(.723,.87)
      const lower=fade(.004,.094)-fade(.869,.98)
      const hold=fade(.012,.196)-fade(.751,.953)
      centre.x+=(nx-centre.x)*slide
      centre.y+=(ny-.094-centre.y)*lower
      centre.z+=(nz-centre.z)*slide
      right.lerp(new Vector3(x,y+r*cos(angle),z-r*sin(angle)),hold)
      right.z+=.11*sin(PI*hold)
      head.multiply(pivot(0,1.475,.012,.43*hold,-.268*hold))
      const {fill,flow}=drawPint(t)
      const surface=centre.y-.05+.104*fill
      // The heel remains fixed as the beer rises. The head expands
      // independently on the surface. Keep its contact with the jet
      // through interpolation between the 32 samples of the pour.
      const bore=smoothstep(fill,0,.01)
      out[rig.caseHand]=new Matrix4().makeScale(bore,fill,bore)
        .setPosition(centre.x,centre.y-.05*(1-fill),centre.z)
      const cap=smoothstep(fill,0,.12)
      out[rig.rainHand]=new Matrix4().makeScale(cap,cap*(.56+.44*fill+.27*flow),cap)
        .setPosition(centre.x,surface,centre.z)
      const width=Math.sqrt(flow)
      out[rig.parasol]=new Matrix4().makeScale(width,ny+.002-surface,width)
        .setPosition(nx,surface,nz)
    }else if(wipe){
      const rub=fade(.035,.24)-fade(.76,.965)
      turn=.56*wave*rub
      tilt=.14*beat*rub
      centre.y+=.038*rub
      right.lerp(new Vector3(centre.x-.035+.028*sin(4*a),centre.y+.079+.012*cos(4*a),
        centre.z+.022*cos(4*a)),rub)
      out[rig.parasol]=new Matrix4().makeRotationY(-.59*sin(4*a))
        .multiply(new Matrix4().makeRotationX(tilt)).setPosition(right)
      head.multiply(pivot(0,1.475,.012,.326*rub,.09*rub))
    }else if(clip===rig.serve){
      const reach=fade(.065,.887)
      centre.lerp(new Vector3(.093,1.135,.575),reach)
      centre.y+=.064*sin(PI*reach)
      head.multiply(pivot(0,1.475,.012,.226*reach))
    }
    cup.makeRotationX(tilt).multiply(new Matrix4().makeRotationY(PI+turn)).setPosition(centre)
    hand(1,grip.applyMatrix4(cup))
    hand(0,right,wipe?.84:pour?1.15:.39)
    return
  }
  const seated=clip<=rig.seatListen
  const sip=clip===rig.seatSip||clip===rig.standSip
  const talk=clip===rig.seatTalk||clip===rig.standTalk
  const centre=new Vector3(-.094,seated?.871:1.127,seated?.366:.294)
  const left=new Vector3(.143,seated?.837:1.054,seated?.334:.24)
  let tilt=0
  if(sip){
    const lift=fade(.153,.428)-fade(.633,.894)
    const swallow=fade(.428,.537)-fade(.562,.633)
    tilt=-.097*lift-.569*swallow
    head.multiply(pivot(0,1.475,.012,.092*lift-.184*swallow))
    // Keep the near edge at the actual lip through the turn of the
    // head. Move the base away first so it clears the chin on rising.
    const lip=new Vector3(0,1.509,.118).applyMatrix4(head)
    cup.makeRotationX(tilt)
    const rim=new Vector3(0,.065,-.043).applyMatrix4(cup)
    centre.lerp(lip.sub(rim),lift)
    centre.z+=.062*sin(PI*lift)
  }else if(clip===rig.receive){
    const reach=1-fade(.09,.871)
    centre.lerp(new Vector3(-.093,1.135,.575),reach)
    centre.y+=.056*sin(PI*reach)
    head.multiply(pivot(0,1.475,.012,.226*reach))
  }else if(talk){
    const explain=smoothstep(sin(a-.56),-.23,.78)
    left.x+=explain*(.078+.044*beat)
    left.y+=explain*(.174+.059*sin(3*a))
    left.z+=explain*(.082-.075*wave)
    centre.y+=.033*explain
    head.multiply(pivot(0,1.475,.012,.086*explain*sin(3*a)))
  }else{
    const nod=fade(.26,.4)-fade(.45,.65)
    head.multiply(pivot(0,1.475,.012,.139*nod,.19*wave))
    left.x-=.046*nod
    left.y+=.024*wave
  }
  cup.makeRotationX(tilt).setPosition(centre)
  hand(0,grip.applyMatrix4(cup))
  hand(1,left,talk?.33:.56,!talk)
}
