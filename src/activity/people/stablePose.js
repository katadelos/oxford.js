import * as T from '../../../lib/three.core.min.js'
import * as rig from './rig.js'

const {PI,sin,cos}=Math
const {smoothstep}=T.MathUtils

// Hands in the man's frame. Armatage, The Horse, 1896, "Harnessing
// and Putting-to", gives the order. Grip positions follow the modelled
// brasswork, from the low trace eye to the top of the hames.
export function stableGrip(out,i,spine,clip,t,reachHand){
  const a=2*PI*t,s=2*i-1,wave=sin(a),pull=cos(a)
  const grip=(x,y,z,curl=1.04)=>reachHand(out,i,spine,new T.Vector3(x,y,z),{curl})
  switch(clip){
    case rig.leadHorse:
    case rig.holdHorse:
      // Close hand at the head, the bight in the other palm.
      if(i)return grip(.122+.028*pull,.969+.024*wave,.279)
      return clip===rig.leadHorse?grip(-.412,1.304+.026*wave,.214-.035*pull):
        grip(-.144,1.329+.074*wave,.383-.041*pull)
    case rig.rubDown:{
      // Brush down and back with the lay, lifting off to recover.
      if(i)return grip(.244,1.398+.013*wave,.501,.24)
      const u=smoothstep(t,0,.59)-smoothstep(t,.61,1)
      return grip(.081-.342*u,1.406-.311*u,.399+.07*(1-u)**3-.117*Math.max(0,-wave),.58)
    }
    case rig.buckle:
      return i?grip(.069,1.176+.014*wave,.437):grip(-.07,1.252+.059*pull,.468-.046*wave)
    case rig.hookTrace:
      return i?grip(.084,.774+.066*wave,.636-.066*pull):grip(-.057,.737-.027*wave,.681)
    case rig.bellyBand:
      return i?grip(.093,1.095+.031*pull,.431):grip(-.021,.946+.125*wave,.592+.064*pull)
    case rig.gatherReins:
      return grip(.088*s+.026*pull,1.636+.063*s*wave,.419+.042*pull)
    case rig.liftShaft:{
      // First third of the lift comes up off the gravel irons. Return
      // over the second half of the clip so the end key matches.
      const u=2*Math.min(t,1-t),r=u<1/3?.157*(3*u-1):.228*(1.5*u-.5)
      const x=3.302-.124*s,y=.416-.015*s
      return grip(3.25-x*cos(r)+y*sin(r),.73+x*sin(r)+y*cos(r),.374)
    }
    case rig.offerPail:
      return grip(s*.14,1.064+.097*wave,.582+.021*pull)
    case rig.climbBox:
      return grip(.213*s,1.413+.242*s*wave,.386-.056*s*pull)
    case rig.boardCab:
      return grip(s*.258,1.145+.14*s*wave,.362,.62)
    case rig.stoop:
      return grip(s*.277,.756+.043*s*wave,.515,.49)
  }
}

export function stepUp(i,t,clip){
  const side=2*i-1
  if(clip===rig.climbBox){
    // Two rungs in one stride. The second boot remains on its iron
    // while the first lifts and sets down above it.
    const u=(t+.5*i)%1
    const lift=smoothstep(u,.5,.99)
    return new T.Matrix4().makeTranslation(0,.84*(lift-u+.25)+.066*sin(PI*lift),
      .157-.055*sin(PI*lift))
  }
  const body=rig.cabStep(t)
  const onto=smoothstep(t,i?.18:0,i?.384:.19)
  const over=smoothstep(t,i?.622:.361,i?.976:.716)
  const rise=.42*onto+.111*sin(PI*onto)+.3*over+.49*sin(PI*over)
  const across=1.109-.391*onto-.519*over
  return new T.Matrix4().makeTranslation(.003*side,rise-body.y,body.z-across)
}
