import {samples} from '../geometry/surfaces.js'
import {carving} from '../ornament/relief.js'
import {coronet,inscription} from '../ornament/sculpture.js'
import {figureRelief} from '../ornament/figureRelief.js'

const {sin,cos,PI}=Math,sides=[-1,1]

// Three overlapping ranks of flight feathers. A curved central rachis
// divides the two vanes and the end of each feather turns towards the bed.
export function wings(g,{spread=1,fall=1}={}){
  for(const k of sides){
    const wing=g.child(0,0,-.144)
    wing.tube(samples(12,t=>[k*(.128+.351*t),-.268+.297*sin(t*PI*.791),-.026*t]),.053,
      {scale:t=>1-.896*t*t*t,caps:true})
    for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
      const x=.191+.054*i,y=.062-.115*Math.abs(i-1.5)/3-.147*(2-j)
      const len=(.313+.047*i-.044*j)*fall
      wing.skin(samples(6,t=>{
        const u=x+spread*(.066+.018*i)*sin(t*1.79),v=y-t*len,d=.033*j+.062*sin(PI*t)
        const w=.055*Math.pow(.015+sin(PI*t),.54)
        return [[k*(u-w),v,d],[k*u,v,d+.03],[k*(u+w),v,d]]
      }))
    }
  }
}

// The anchor is at eye level, as in figureRelief. The hips turn sideways
// over the cornice. In a spandrel, the robe trails down the arch instead.
export function seatedAngel(f,{x,y,z,size=1,side=1,spandrel=false,colour,range=130}){
  const g=carving(f,{x,y,z,size,colour,range})
  const outer=[side*.343,1.047,.323],inner=[-side*.295,spandrel?1.308:1.077,.23]
  figureRelief(f,{x,y,z,scale:size,colour,range,lady:true,compression:.94,look:-.39*side,
    hands:side>0?[inner,outer]:[outer,inner],
    dress({joint,loft}){
      joint(0,.98)
      loft([[.816,.245,.204,.027],[.923,.208,.177],[1.052,.157,.139],[1.242,.205,.172],[1.36,.238,.151],[1.432,.164,.105],[1.487,.077,.067]],'white',58,
        (p,a,j)=>{p[2]+=.018*cos(a*7+j*.55)})
    }})
  wings(g,{spread:spandrel?.65:1.14})
  // Pinned cloak over the shoulders and the two knees under a folded hem.
  for(const k of sides){
    g.skin(samples(9,t=>samples(7,u=>[k*(.029+t*.224),-.22+.096*t-.131*u-.079*t*t,
      .193-.146*t*t+.038*u+.022*sin(4*PI*u)])))
    g.oval(k*.135,-.641,.184,.159,.148,.229)
  }
  g.oval(0,-.221,.202,.046,.044,.023)
  g.skin(samples(9,t=>samples(17,u=>{
    const a=PI*(u-.5)
    return [.31*sin(a),-.524-.171*t-.054*cos(a),.19+(.216+.019*sin(PI*4*t+3*a))*cos(a)]
  })))
  g.skin(samples(13,t=>samples(16,u=>{
    const a=(u-.5)*PI
    const w=.321-.171*t
    return [side*(.037+.207*t+w*sin(a)),-.564-(spandrel?.526:.266)*t+.1*sin(a)*t,
      .153+(.225+.028*cos(8*PI*t+2*sin(a)))*cos(a)-t*.112]
  })))
  for(let i=0;i<9;i++){
    const a=(i-4)*.477
    g.oval(.106*sin(a),.058+.05*cos(a),.088*cos(a),.041,.048,.034,6)
  }
}

export function cherub(f,{x,y,z,size=.38,colour,range=100}){
  const g=carving(f,{x,y,z,size,colour,range})
  wings(g,{spread:.63,fall:.78})
  figureRelief(f,{x,y,z,scale:size*1.32,lady:true,colour,range,compression:.94,
    hands:[[-.044,1.229,.246],[.044,1.229,.246]],dress({joint,loft}){
      joint(0,.92)
      loft([[1.105,.086,.094],[1.193,.181,.146],[1.31,.176,.143],[1.402,.143,.116],[1.49,.065,.071]],'white',26)
    }})
}

// The spine stands proud of the cover. Cast each line on the corresponding
// leaf so its baseline follows the camber and leaves the gutter open.
export function crownedBook(f,{x=0,y,z,size=1,colour,lines,ink='#735f45',range=155}){
  const g=carving(f,{x,y,z,size,colour,range})
  g.block(0,0,0,.99,.98,.187,.024)
  for(const k of sides){
    const point=t=>.197+.031*sin(t*PI)
    g.skin([-.454,.454].map(v=>[[0,v,.18],...samples(12,t=>[k*.45*t,v,point(t)]),[k*.45,v,.18]]),true,true,true)
    for(let j=0;j<8;j++)g.block(k*.473,j*.113-.4,.169,.07,.047,.059)
    coronet(g.child(.235*k,.452,.117,.421))
    for(const [i,line] of lines.entries()){
      const word=line[k>0?1:0]
      for(let j=0;j<word.length;j++){
        const t=(k>0?j+.5:word.length-j-.5)/word.length
        inscription(f,{x:x+k*t*.446*size,y:y+(.221-i*.262)*size,z:z+(point(t)+.011)*size,
          height:.101*size,text:word[j],colour:ink,range})
      }
    }
  }
  coronet(g.child(0,-.882,.052,.386))
}
