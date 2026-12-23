import {Color} from 'three'
import {figureRelief,portraitBust} from '../architecture/ornament/figureRelief.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {sides} from '../architecture/range.js'

// Google Street View SPSAr6TDS0hBmyl_8Ll4TA, August 2024. Charles I has
// a staff and a gathered cloak. Charles II wears Roman military dress.
// Stance and folds below the hands are interpreted from the frontal view.
const limestone='#e1d2b7'
function locks({joint,oval,loft},long,beard){
  joint(3,.87)
  for(const k of sides){
    for(let i=0;i<(long?6:3);i++){
      const a=i*1.94
      oval('white',k*(.082+.009*i),1.638-.046*i,.006+.027*Math.sin(a),.034,.057,.054,12,9,[.24,0,k*.29])
    }
    if(beard)oval('white',k*.027,1.529,.104,.032,.013,.017,10,6,[0,0,-k*.31])
  }
  if(beard)loft([[1.423,.008,.012,.082],[1.466,.039,.032,.079],
    [1.507,.046,.034,.068]],'white',24)
}

function royalDress(kit,roman){
  const {joint,loft,line,oval,surface}=kit
  joint(0,.97)
  for(const k of sides){
    const x=k*.094,z=k*.046
    loft([[.034,.047,.064,z,x],[.14,.043,.048,z,x],[.32,.067,.071,z*.42,x],
      [.454,.057,.068,z*.28,x],[.712,.087,.098,0,x],[.945,.092,.1,0,x]],'white',30)
    oval('white',x,.049,z+.048,.061,.049,.142,16,9)
    if(roman)for(const y of [.116,.308,.346])loft([[y,.07,.078,z*.65,x],
      [y+.022,.071,.079,z*.65,x]],'white',22)
  }
  loft([[.784,.184,.14],[.93,.146,.136],[1.053,.153,.124],[1.251,.218,.148],
    [1.338,.214,.137],[1.4,.143,.106],[1.46,.067,.068,.011]],'white',44)
  if(roman){
    // Separate overlapping lappets under the cuirass.
    for(let j=-4;j<=4;j++){
      const a=j*.345
      loft([[.602,.032,.013,.195],[.629,.042,.019,.2],[.846,.036,.018,.148],
        [.931,.027,.011,.144]],'white',16,p=>{
          const [x,,z]=p
          p[0]=x*Math.cos(a)+z*Math.sin(a)*1.25
          p[2]=z*Math.cos(a)-x*Math.sin(a)
          p[1]+=.04*Math.sin(2*a)
        })
    }
  }else{
    loft([[.29,.203,.164],[.44,.206,.167],[.72,.189,.158],[.93,.151,.139]],
      'white',74,(p,a,j)=>{
        p[1]+=(3-j)*.041*Math.cos(a+.84)
        p[2]+=.019*Math.cos(a*9+j*.68)
      })
    line('white',.014,[[-.311,.018,.304],[-.306,1.137,.304]])
    oval('white',-.306,1.169,.304,.033,.046,.033)
  }
  joint(0,.88)
  surface(36,8,(t,v)=>{
    const a=(t-.5)*Math.PI*1.18,r=.229+.032*Math.sin(11*a+v)+.049*v
    return [r*Math.sin(a),1.375-v*(roman?1.12:1.272)+.052*Math.cos(5*a)*v,-r*Math.cos(a)*.74,'white']
  })
  joint(0,1.05)
  // Carry the cloth over the shoulder and under the bent arm. The
  // raised folds share a continuous bed all the way to the clasp.
  surface(18,10,(t,v)=>{
    const a=(t-.5)*2.36
    return [.254*Math.sin(a),1.443-v*.139-.132*Math.cos(a)+.036*Math.sin(a),
      (.181+.016*Math.cos(v*Math.PI*5))*Math.cos(a),'white']
  })
  surface(22,10,(t,v)=>{
    const a=Math.PI*t
    return [.209+.083*Math.sin(a)-.293*t*t,
      1.325-.57*t-.155*v,.065+.137*Math.sin(a*.76)+.02*Math.cos(5*v*Math.PI)-.104*t**8,'white']
  })
  locks(kit,!roman,!roman)
  if(roman){
    joint(3,1.04)
    loft([[1.648,.096,.119],[1.689,.101,.124],[1.734,.038,.081],[1.76,.009,.01]],'white',34)
  }
}

export function sovereign(f,k){
  const roman=k>0
  figureRelief(f,{x:0,y:2.831+1.58*1.015,z:-.098,scale:1.015,detail:0,
    compression:1,look:roman?-.19:.16,bow:-.055,colour:limestone,range:185,
    hands:roman?[[.12,1.18,.211],[.178,.944,.19]]:[[-.306,1.119,.304],[.121,.922,.203]],
    dress:kit=>royalDress(kit,roman)})
}

// Vanderstein's 1695 portrait of Henry Danvers, on a turned foot.
export function danvers(f){
  const y=6.516,scale=1.23
  revolve(f,new Color(limestone),[[y,.194],[y+.037,.194],[y+.061,.144],
    [y+.128,.111],[y+.155,.139],[y+.19,.164]],{z:-.085,steps:18,caps:true})
  portraitBust(f,{x:0,y:y+.18+scale*(1.58-1.012),z:-.085,scale,look:.21,
    bow:-.08,detail:0,colour:limestone,range:185,dress(kit){
      const {line,joint,surface}=kit
      joint(0,1.05)
      surface(24,16,(t,v)=>{
        const a=2.21*t-1.11,fold=Math.sin(Math.PI*t),tuck=Math.sin(v*Math.PI)**.35
        return [(.125+.096*t)*Math.sin(a),1.265+.158*Math.sin(a)-.107*v+.074*v*(1-t)**3,
          (.104+fold*tuck*(.082+.018*Math.cos(7*v*Math.PI+.4*Math.sin(3*a))))*Math.cos(a),'white']
      })
      for(const k of sides)line('white',.021,[[k*.202,1.355,.044],[k*.238,1.265,.072],
        [k*.209,1.19,.104],[k*.123,1.121,.133],[.009,1.123,.148]])
      locks(kit,false,true)
    }})
}
