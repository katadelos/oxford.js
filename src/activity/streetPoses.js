// Simulation publishes completed positions. The renderer owns stride,
// foot anchors, sound beats and detail hysteresis for each stable id.
export function streetPoses(){
  const actors=[],visible=[]
  let generation=0
  function publish(people){
    visible.length=0
    generation++
    for(const p of people){
      const a=actors[p.id]??={
        id:p.id,phase:p.phase,style:p.style,scale:p.scale,build:p.build,lady:p.lady,
        child:p.child,counter:p.counter,casework:p.casework,slot:p.slot,pace:p.pace,seed:p.seed,
        party:p.party&&{id:p.party.id,pace:p.party.pace}
      }
      const continuous=a.generation===generation-1&&
        (a.toX-p.x)**2+(a.toZ-p.z)**2+(a.toY-p.y)**2<.25
      a.fromX=continuous?a.toX:p.x
      a.fromY=continuous?a.toY:p.y
      a.fromZ=continuous?a.toZ:p.z
      a.toX=p.x;a.toY=p.y;a.toZ=p.z
      a.generation=generation
      const turn=continuous?p.heading-a.toHeading:0
      a.turn=Math.atan2(Math.sin(turn),Math.cos(turn))
      a.toHeading=p.heading
      a.route=!!p.route;a.visit=!!p.visit;a.focused=p.focused
      a.aside=p.aside
      a.step=p.step;a.gait=p.gait;a.look=p.look;a.socialLook=p.socialLook
      a.talking=p.talking;a.speaking=p.speaking;a.umbrella=p.umbrella
      a.hello=p.hello;a.gatherStart=p.gatherStart;a.gatherUntil=p.gatherUntil
      if(a.party){
        a.party.file=p.party.file
        a.party.reverse=p.party.reverse
      }
      visible.push(a)
    }
  }
  function sample(alpha,eye){
    for(const a of visible){
      a.x=a.fromX+alpha*(a.toX-a.fromX)
      a.y=a.fromY+alpha*(a.toY-a.fromY)
      a.z=a.fromZ+alpha*(a.toZ-a.fromZ)
      a.heading=a.toHeading-(1-alpha)*a.turn
      a.sin=Math.sin(a.heading);a.cos=Math.cos(a.heading)
      a.distance=Math.sqrt((a.x-eye.x)**2+(a.y+.94-eye.y)**2+(a.z-eye.z)**2)
    }
    return visible
  }
  function reset(){actors.length=visible.length=0}
  return {publish,sample,reset}
}
