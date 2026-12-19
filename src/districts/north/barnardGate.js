import {site} from '../../core/site.js'
import {parcel,path,clay} from '../../landscape/cover.js'

// NLS OS 25-inch, SP 37–41 09/10. Distances from the M.S. labels.
// Rounded heads and lettering inferred from the Burford road treatment.
function milestone(a,b,bearing,miles){
  const f=site(0,0,a,b,bearing),stone='#c4b79e',ink='#403a32'
  f.box(0,.38,0,.81,1.36,.34,stone)
  f.cyl(0,1.06,0,.405,.405,.34,stone,16,0,Math.PI/2)
  f.sign('OXFORD '+(11-miles),0,.95,.175,.74,.15,stone,ink)
  f.sign('WITNEY '+miles,0,.69,.175,.71,.15,stone,ink)
  f.obstacle(0,0,.81,.34)
}

export function barnardGate(){
  milestone(-13886,-3232,.36,1)
  milestone(-10838,-4038,Math.PI-.25,3)
  milestone(-9313,-3660,.41,4)

  // Allotment gardens opposite the park gate. Individual beds are
  // indicative within the mapped enclosures. Keep the headlands clear.
  const soil=[{colour:'#8c7953',height:.03},{colour:'#788849',height:.17},
    {colour:'#9b895f',height:.04},{colour:'#707f44',height:.21}]
  for(const [a,b,end] of [[-10753,-4051,-10670],[-10651,-4071,-10607]]){
    path([[a,b],[end,b]],1.3,clay)
    for(let x=a;x+5<end;x+=6){
      for(let z=b+3;z+18<-3931;z+=22){
        parcel([[x,z],[x+5,z],[x+5,z+18],[x,z+18]],soil[Math.abs(x+z/2)%4|0])
      }
    }
  }
}
