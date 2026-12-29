import {metalwork} from './metalwork.js'
const pi=Math.PI,sides=[-1,1]
const iron='#414143',black='#222325',tyre='#767573',steel='#b5b3a8'

// Viewed from outside the buffer beam. The loose screw shackle hangs
// below the drawhook, beside the hose returned onto its dummy coupling.
export function drawgear(end,projection=0,paint='#a53021'){
  const m=metalwork(end)
  end.box(0,1.031,.019,.31,.241,.038,iron)
  end.box(0,1.031,.105,.105,.125,.21,black)
  end.beam(0,1.007,.191,0,1.103,.24,.057,tyre)
  end.cyl(0,1.021,.142,.043,.043,.203,tyre,12,pi/2)
  for(const j of sides){
    end.beam(.067*j,1.022,.145,.054*j,.836,.168,.024,iron)
    end.beam(.051*j,.711,.182,.065*j,.535,.193,.022,iron)
    end.beam(.065*j,.535,.193,0,.503,.193,.023,iron)
    for(const k of sides)end.cyl(j*.115,1.031+.081*k,.049,.022,.022,.031,tyre,6,0,pi/2)
    for(const x of [.745,.995])for(const y of [.936,1.164])
      end.cyl(j*x,y,.024,.02,.02,.049,black,6,0,pi/2)
  }
  for(const y of [.836,.717])end.cyl(0,y,.175,.031,.031,.139,tyre,12,pi/2)
  end.cyl(0,.779,.174,.024,.024,.14,steel,10)
  end.beam(0,.779,.175,.089,.622,.203,.018,steel)
  const hose=[[.315,1.11,.012],[.315,1.12,.128],[.315,1.07,.179],[.315,.708,.28],
    [.277,.64,.302],[.208,.64,.289],[.16,.718,.227],[.153,.871,.092]]
  m.pipe(hose,.032,black)
  m.turn(.315,1.11,0,[[.064,.004],[.062,.021],[.034,.037],[.034,.119]],iron,'z',16)
  for(let i=0;i<14;i++){
    const h=1.046-i*.024
    end.cyl(.315,h,.186+i*.0068,.04,.04,.014,iron,12,0,-.27)
  }
  end.box(.152,.873,.07,.091,.076,.109,tyre)
  // Webbed casting with a polished ram and a shallow dished face.
  if(projection)for(const k of sides){
    const x=k*.87,y=1.05,p=projection,q=.576*p
    const turn=(tone,rows)=>m.turn(x,y,0,rows,tone,'z',32)
    end.box(x,y,.014,.319,.312,.034,paint)
    turn(paint,[[.151,.023,.57],[.148,.041],[.121,.084],[.106,q-.013],
      [.126,q],[.129,q+.033],[.12,q+.04],[.085,q+.04],[.08,q+.033,.46]])
    turn(steel,[[.078,q+.024,.4],[.082,q+.043],[.082,p-.092],[.084,p-.078],[.105,p-.051]])
    turn(iron,[[.088,p-.083,.61],[.108,p-.069,.77],[.152,p-.046],
      [.187,p-.038],[.196,p-.032],[.196,p-.017],[.186,p-.012],[.102,p-.005,.74],[0,p,.64]])
    for(const j of sides){
      for(const t of sides)end.cyl(x+.127*j,y+.115*t,.042,.022,.022,.022,black,6,0,pi/2)
      m.surface(3,4,paint,(i,l)=>{
        const z=.032+(q-.027)*i/3
        const [u,d,c]=[[.084,-.019,.49],[.142,-.015],[.142,.015],[.084,.019,.58],[.084,-.019,.49]][l]
        return [x+j*(u-.022*i/3),y+d,z,c]
      })
    }
  }
  m.finish()
}

// Core and tyre are separate turnings. A narrow polished tread falls
// towards the outside chamfer, rising sharply into the inside flange.
// Taper the cast spokes into the rim and swell their roots into the boss
// (GWR.org.uk small-prairies/4509wheelboss.jpg). Mirror the section across
// the axle. Only the crankpins and balance weights are quartered.
export function wheels(f,R,crank,n=crank?8:5){
  const m=metalwork(f),boss=crank?.138:.116
  m.turn(0,0,0,[[.09,-.76],[.09,.76]],black,'x')
  for(const k of sides){
    const turn=(paint,rows,segments=48)=>m.turn(.75*k,0,0,rows.map(([r,d,c])=>[r,k*d,c]),paint,'x',segments)
    turn(tyre,[[R-.059,.045,.32],[R-.057,.058,.58],[R-.048,.065],[R-.011,.066,.91],
      [R-.002,.061,1.25],[R-.003,-.024,1.38],[R,-.04],[R+.007,-.05,.79],
      [R+.024,-.058],[R+.028,-.066,.72],[R+.026,-.072,.5],[R+.019,-.078,.5],
      [R-.057,-.078,.43],[R-.059,.045,.32]])
    turn(black,[[R-.101,-.041,.36],[R-.098,.036,.53],[R-.087,.049,.98],[R-.048,.05,.95],
      [R-.047,-.05,.72],[R-.093,-.052,.59],[R-.101,-.041,.36]])
    turn(iron,[[.08,-.088,.5],[boss-.013,-.087],[boss,-.069],[boss,.051,.65],
      [boss-.007,.072],[boss-.022,.084],[.069,.084,.58],[.069,.091,.78],[.001,.091,.57]],24)
    for(let i=0;i<2*n;i++){
      const a=pi*i/n
      const stations=[[boss-.019,.06,.047],[boss+.031,.037,.044],
        [boss+.088,.027,.042],[R-.197,.019,.034],[R-.129,.022,.035],[R-.085,.041,.043]]
      m.surface(stations.length-1,8,iron,(j,t)=>{
        const [u,w,d]=stations[j],b=t*pi/4,v=w*Math.sin(b)
        return [k*(.75+d*Math.cos(b)),u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a),
          [.53,.84,.82,.85,.72,.54][j]*(.88+.16*Math.cos(b))]
      })
    }
    if(!crank)continue
    // A segment of the wheel, not a straight block between the spokes.
    const phase=k>0?0:pi/2
    const chord=R-.217
    const arc=Math.acos(chord/(R-.071))
    m.surface(24,5,black,(i,j)=>{
      const a=arc*(i/12-1),angle=a+phase
      const [u,d,c]=[[chord/Math.cos(a),-.036,.61],[chord/Math.cos(a),.069,.55],
        [(chord+.009)/Math.cos(a),.079,.99],[R-.068,.079],[R-.064,-.036,.63],
        [chord/Math.cos(a),-.036,.61]][j]
      return [k*(.75+d),-u*Math.cos(angle),-u*Math.sin(angle),c]
    })
    const y=crank*Math.cos(phase),z=crank*Math.sin(phase)
    m.turn(.75*k,y,z,[[.106,-k*.035],[.108,k*.042],[.091,k*.081],[.072,k*.089],
      [.061,k*.1],[.061,k*.175]],iron,'x',20)
    m.surface(3,10,iron,(j,i)=>{
      const t=i*pi/5,d=[0,.13,.81,1][j],w=[.126,.118,.092,.081][j]*Math.sin(t)
      return [k*(.776+.053*Math.cos(t)),d*y-w*Math.sin(phase),d*z+w*Math.cos(phase)]
    })
  }
  m.finish()
}

// Two straps flank the shoe. The pivot bolt is centred on the block
// and the pull rod is pinned through the bottom of both hangers.
export function brake(f,m,k,z,r){
  const x=.75*k
  m.surface(9,8,iron,(j,i)=>{
    const a=.244*(j/4.5-1),[u,v,c]=[[.008,-.058,.33],[.01,.058,.49],[.019,.067],
      [.072,.061],[.089,.042,.87],[.089,-.042,.66],[.072,-.061],[.019,-.067],[.008,-.058,.33]][i]
    return [x+k*v,r+(r+u)*Math.sin(a),z+(r+u)*Math.cos(a),c]
  })
  for(const j of sides){
    const u=x+j*.077
    f.beam(u,r+.542,z+r-.091,u,r,z+r+.067,.039,iron)
    f.beam(u,r,z+r+.067,u,.271,z+r+.126,.039,iron)
  }
  for(const [y,w] of [[r,r+.067],[.271,r+.126]]){
    f.cyl(x,y,z+w,.045,.045,.207,iron,12,pi/2)
    f.cyl(x+k*.11,y,z+w,.024,.024,.029,tyre,6,pi/2)
  }
}

// Pile angular pieces into an iron bunker, feathering to fragments at
// the lip. The pile is built in its own frame, long dimension across X.
export function bunkerCoal(f,x,y,z,width,depth,rise){
  const m=metalwork(f)
  const n=Math.ceil(width/.095),l=Math.ceil(depth/.107)
  const colour=['#212025','#29272a','#3b3735','#35343a','#292831']
  const top=(u,v)=>rise*(1-.59*(u*2)**2)*(1-.84*(v*2)**2)*(.87+.13*Math.cos(8*u+4*v))
  // Slack in between the larger pieces keeps light from showing through
  // the steep edges. Turn its four skirts down inside the bunker.
  m.surface(n+2,l+2,colour[0],(i,j)=>{
    const u=Math.min(n,Math.max(0,i-1))/n-.5,v=Math.min(l,Math.max(0,j-1))/l-.5
    const low=!i||!j||i===n+2||j===l+2
    return [x+u*width,y+(low?-.034:top(u,v)-.029),z+v*depth,.72]
  })
  for(let i=0;i<n;i++)for(let j=0;j<l;j++){
    const t=11.213*i+9.207*j
    const u=(i+.5+.195*Math.sin(t))/n-.5,v=(j+.5+.19*Math.cos(t))/l-.5
    const h=top(u,v)
    const d=.088+.032*Math.sin(t*.637)
    m.surface(2,6,colour[(i+3*j)%5],(a,b)=>{
      const ang=pi*b/3+t,radial=[1.23,1,.375][a]*d
      const w=radial*(1+.19*Math.sin(4*ang+t))
      return [x+width*u+w*Math.sin(ang),y+h+[-.127,-.014,.054][a]+.025*Math.cos(ang+t),
        z+depth*v+.87*w*Math.cos(ang),[.21,.67,1][a]]
    })
    m.surface(1,6,colour[(i+3*j)%5],(a,b)=>{
      const ang=pi*b/3+t,w=a?0:.375*d*(1+.19*Math.sin(4*ang+t))
      return [x+width*u+w*Math.sin(ang),y+h+.054+(a?.009:.025*Math.cos(ang+t)),
        z+depth*v+.87*w*Math.cos(ang),1+.22*Math.sin(ang)]
    })
  }
  m.finish()
}
