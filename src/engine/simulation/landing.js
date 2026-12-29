// Check the centre and the full skid radius against the same deck.
// Both clients search this spiral in order when a landing is obstructed.
export function landingSites({free,elevation,crowded,roof}){
  function clear(x,z){
    if(!free(x,z)||crowded(x,z))return false
    const y=elevation(x,z)
    if(roof(x,z)>y+.4)return false
    for(let i=0;i<12;i++){
      const a=x+1.45*Math.cos(i*Math.PI/6),b=z+1.45*Math.sin(i*Math.PI/6)
      if(!free(a,b)||Math.abs(elevation(a,b)-y)>.055)return false
    }
    return true
  }
  function site(x,z,search=true){
    if(clear(x,z))return {x,z}
    if(!search)return
    for(let r=1;r<=80;r+=1.5){
      for(let a=0;a<Math.PI*2;a+=1.6/r){
        const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
        if(clear(u,v))return {x:u,z:v}
      }
    }
  }
  return {clear,site}
}
