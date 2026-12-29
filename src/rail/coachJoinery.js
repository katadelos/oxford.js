import {metalwork} from './metalwork.js'
import {deck,tread,inset} from './coachFinish.js'

const both=[-1,1],pi=Math.PI,black='#292423',steel='#736b63',
  bronze='#a16a38',brass='#e1bb78',mahogany='#522c19',boxwood='#bd9467'

// Wooden treads on forged hangers. Keep the upper surface at 854 mm,
// the same step the travellers take crossing the opening. Give the
// boarding lights a worn edge and a water check on the inner sill.
export function footboards(f,m,{doorZ}){
  for(const k of both){
    let start=-7.925
    for(const end of [...doorZ.map(z=>z-.433),7.925]){
      const length=end-start,n=Math.ceil(length/3.787)
      for(let i=0;i<n;i++)board(start+length*(i+.5)/n,length/n,false)
      if(end<7.9)board(end+.433,.866,true)
      start=end+.866
    }
    function board(z,d,step){
      for(const s of both)f.box(k*(1.389+s*.073),.821,z,.143,.066,d-.006,step?tread:deck)
      f.box(k*1.54,.813,z,.03,.071,d-.006,black)
      f.cyl(k*1.543,.849,z,.011,.011,d-.01,step?steel:'#504842',8,0,pi/2)
      for(const s of both){
        const end=z+s*(d/2-.057)
        f.box(k*1.395,.785,end,.302,.08,.026,black)
        m.pipe([[1.22*k,1.016,end],[1.27*k,.977,end],[1.287*k,.799,end],
          [1.311*k,.769,end],[1.509*k,.769,end]],.018,black)
        for(const x of [1.342,1.465]){
          f.cyl(k*x,.857,end,.011,.011,.009,steel,8)
          f.box(k*x,.862,end,.015,.003,.004,black,.93)
        }
      }
      if(!step)return
      for(let i=0;i<4;i++)f.box(k*(1.397+.031*i),.857,z,.009,.007,d-.173,steel)
      f.box(k*1.218,1.158,z,.178,.055,.784,tread)
      f.box(k*1.309,1.146,z,.018,.059,.798,bronze)
      for(const x of [1.164,1.223,1.282])f.box(k*x,1.189,z,.009,.008,.764,brass)
      for(const s of both){
        const post=z+s*.476
        m.pipe([[k*1.28,1.386,post],[k*1.343,1.386,post],[k*1.365,1.414,post],
          [k*1.365,1.748,post],[k*1.342,1.77,post],[k*1.292,1.77,post]],.014,brass)
        for(const y of [1.386,1.77]){
          const x=1.292-inset(y)
          f.cyl(k*x,y,post,.037,.037,.029,bronze,16,pi/2)
          for(const u of both)f.cyl(k*(x+.015),y+u*.026,post,.006,.006,.008,brass,8,pi/2)
        }
      }
    }
  }
}

// Work round into the corners of the bolections. The darkest part
// belongs to the rebate, with two narrow highlights on the raised lip.
export function moulding(m,k,x,z,w,y,h,r,colour,depth,bow=false){
  const a=w/2-r,b=h/2-r
  m.surface(24,5,colour,(i,j)=>{
    const corner=Math.floor(i%24/6),angle=(corner+(i%6)/5)*pi/2
    const radius=r+depth*[0,.22,.35,.64,.77,1][j]
    const v=y+(corner<2?b:-b)+Math.sin(angle)*radius
    const u=z+(corner===0||corner===3?a:-a)+Math.cos(angle)*radius
    const edge=[0,.88,1,.77,.84,.12][j]*depth
    return [k*(x+edge-(bow?inset(v):0)),v,u,[.38,.91,1,.64,.88,.38][j]]
  })
}

export function doorGear(m,k,z){
  // Escutcheons and the curved, tapered grip on the outside.
  const stem=z+.302
  for(const [x,y,b,s] of [[1.296,1.908,stem,k],[1.163,1.916,z+.235,-k]]){
    m.turn(k*x,y,b,[[.045,-.006*s],[.045,.003*s],[.038,.009*s],[.021,.012*s],
      [.019,.044*s],[.026,.051*s],[.026,.057*s],[0,.059*s]],bronze,'x',20)
  }
  m.pipe([[1.332*k,1.908,stem],[1.356*k,1.913,stem],[1.372*k,1.917,stem-.022],
    [1.378*k,1.91,stem-.078],[1.376*k,1.9,stem-.104]],.013,brass)
  m.pipe([[1.159*k,1.917,z+.232],[1.112*k,1.917,z+.232],[1.097*k,1.919,z+.211],
    [1.102*k,1.914,z+.129]],.013,brass)
  const u=z-.289
  m.pipe([[1.296*k,1.783,u],[1.347*k,1.786,u],[1.364*k,1.811,u],[1.364*k,1.985,u],
    [1.347*k,2.007,u],[1.296*k,2.009,u]],.013,brass)
  for(const y of [1.783,2.009])m.turn(k*1.296,y,u,[[.029,-.008*k],[.029,.008*k],[.018,.016*k]],bronze,'x',12)
}

export function leafPull(f,k,jamb){
  const z=jamb+.071*k
  for(const y of [2.054,2.197]){
    f.cyl(-.462,y,z,.026,.026,.012,bronze,12,pi/2)
    f.cyl(-.475,y,z,.011,.011,.038,brass,12,pi/2)
    f.ball(-.494,y,z,.014,.014,.014,brass)
  }
  f.cyl(-.494,2.124,z,.01,.01,.148,brass,12)
  f.cyl(-.494,2.124,z,.013,.013,.071,mahogany,12)
  for(const y of [2.083,2.164])f.cyl(-.494,y,z,.014,.014,.01,brass,12)
}

export function cornice(f,m,bays){
  for(const z of bays){
    const v=z+.827
    for(const k of both){
      const point=(u,b)=>[k*(.874+u*.918),3.353-.157*u-.088*u*u+b,v]
      m.surface(14,4,mahogany,(i,j)=>{
        const [x,y]=point(i/14-.5,[0,-.04,-.051,-.04,0][j])
        return [x,y,v+[-.037,-.026,0,.026,.037][j],[.48,.81,1,.84,.48][j]]
      })
      m.pipe(Array.from({length:8},(_,i)=>point(i/7-.5,-.049)),.007,boxwood)
      f.box(.456*k,3.586,v,.057,.246,.071,mahogany)
      m.pipe([[1.141*k,3.128,v],[1.102*k,3.191,v],[1.054*k,3.239,v],
        [.941*k,3.289,v]],.018,boxwood)
    }
    m.surface(20,4,mahogany,(i,j)=>{
      const x=(i-10)*.047,y=3.725-.083*(x/.492)**2
      return [x,y-[0,.024,.031,.024,0][j],v+[-.036,-.032,0,.032,.036][j],[.52,.87,1,.78,.52][j]]
    })
    m.turn(.11,3.47,z,[[.181,-.032],[.187,-.013],[.179,0],[.13,.016],
      [.11,.026],[.108,.038],[.099,.043],[.082,.045],[.074,.093]],brass)
    for(let i=0;i<6;i++){
      const c=Math.cos(i*pi/3),s=Math.sin(i*pi/3)
      m.pipe([[.11+.161*c,3.469,z+.161*s],[.11+.097*c,3.525,z+.097*s],
        [.11+.096*c,3.556,z+.096*s],[.11+.067*c,3.6,z+.067*s]],.007,bronze)
    }
  }
}

// Hinged leaves have their own moving frame.
export function movingJoinery(f,k,z,w){
  const m=metalwork(f)
  doorGear(m,k,z)
  lightAndPanel(m,k,z,w,true)
  m.finish()
}

export function lightAndPanel(m,k,z,w,door){
  moulding(m,k,1.297,z,w-.193,2.479,.869,.04,'#7e472a',.022)
  moulding(m,k,1.292,z,w-.074,1.502,.461,.048,'#51291b',.015,true)
  if(door||w>.967)moulding(m,k,1.299,z,w-.092,1.502,.439,.041,'#dcb266',.006,true)
}
