import {westTrees,eastTrees} from '../../survey/gilesTrees.js'
import {face,pi} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings,patch} from '../../architecture/nearby.js'
import {carriagewayHeight} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {standard} from '../../landscape/trees.js'
import {shrubbery} from '../../university/parksPlanting.js'

const stave=material('wood','#67503a'),iron=material('iron','#44423b')

const earth=material('render','#6a5843'),grit=material('rubble','#8e806c')
const casting=material('iron','#48443c'),worn=material('iron','#655f53')
const gritEdge=material('weatheredAshlar','#a09683')

// Minn, July 1911, POX0108693 and 108694. The kerb is behind the
// trees. A short curved lip catches the light round the nearest trunk.
// The material is unclear. Use a split iron grate here, a worn rim of
// road metal elsewhere. Boulnois, Municipal and Sanitary Engineer's
// Handbook (1883), pp. 324–5, gives the radiating vents and the pierced
// outer band. The round edge, width and sizes around older trunks are
// inferred. Keep the central hole clear of the spreading root buttresses.
function grille(f,bed,inner,r){
  const pen=mouldings(f,90)
  function lift([x,z,y]){
    return [x,bed(x,-z)+y,-z]
  }
  const cut=stoneTrace((col,...points)=>pen(col,...points.map(lift)))
  const n=2*Math.round(pi*r/.103),step=2*pi/n
  const point=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d]
  const arc=(a,b,r,count)=>Array.from({length:count+1},(_,i)=>point(a+(b-a)*i/count,r))
  for(const a of [0,pi]){
    const start=a+.003,end=a+pi-.003
    const frame=[...arc(start,end,r,n),...arc(end,start,inner,n)]
    const holes=[]
    for(let j=0;j<n/2;j++){
      const t=a+step*(j+.5)
      const vent=[[0,inner+.026],[.138,inner+.029],[.216,inner+.039],
        [.263,r-.132],[.213,r-.121],[0,r-.117],[-.213,r-.121],
        [-.263,r-.132],[-.216,inner+.039],[-.138,inner+.029]]
      const eye=[[0,r-.094],[.262,r-.061],[0,r-.024],[-.262,r-.061]]
      for(const shape of [vent,eye])holes.push(shape.map(([offset,d])=>point(t+offset*step,d)))
    }
    cut.plane(casting,.043,frame,holes)
    cut.bevel(casting,frame,.043,frame,.008)
    for(const h of holes)cut.bevel(casting,h,.043,h,.011)
    const bead=arc(start,end,r-.013,n)
    cut.bevel(worn,bead,.043,arc(start,end,r-.009,n),.047)
    cut.bevel(worn,arc(start,end,r-.009,n),.047,arc(start,end,r,n),.043)
    for(const edge of [start+step/2,end-step/2]){
      const [u,v]=point(edge,r-.106)
      f.cyl(u,bed(u,-v)+.044,-v,.009,.011,.007,worn,6)
    }
  }
}

function treePit(s,x,z,r,inner){
  const f=face(s.level(x,z),x,z,.28),draw=patch(f,90)
  const bed=(u,v)=>carriagewayHeight(...world(...f.survey(u,v)))-f.datum
  const ring=(offset,lift,wear=0)=>Array.from({length:72},(_,i)=>{
    const a=i*pi/36,c=Math.cos(a),t=Math.sin(a)
    const reach=(r+offset)*(1+.037*Math.sin(5*a+x)+.022*Math.cos(9*a+z))
    const u=c*reach,v=t*reach*.93
    return [u,bed(u,v)+lift-wear*(1-c)/2,v]
  })
  if(inner){
    const surface=(d,y)=>Array.from({length:72},(_,i)=>{
      const u=d*Math.cos(i*pi/36),v=d*Math.sin(i*pi/36)
      return [u,bed(u,v)+y,v]
    })
    draw(earth,[surface(.077,.026),surface(inner,.014),surface(r,.011)],{wrap:true})
    draw(grit,[surface(r,.029),ring(.084,.01),ring(.142,-.012)],{wrap:true})
    grille(f,bed,inner,r)
    return
  }
  const shoulder=ring(-.112,.018),inside=ring(-.073,.047,.029)
  const crest=ring(-.043,.051,.032),outside=ring(.036,.035,.023)
  draw(earth,[ring(-r*.92,.037),ring(-r*.51,.027),shoulder],{wrap:true})
  draw(grit,[shoulder,inside],{wrap:true})
  draw(gritEdge,[inside,crest,outside],{wrap:true})
  draw(grit,[outside,ring(.096,.009),ring(.139,-.015)],{wrap:true})
  for(const [i,k] of [[1,.042],[4,.028],[12,.031],[18,.033],[23,.044],[29,.027],[32,.047]]){
    const [u,y,v]=shoulder[i]
    f.ball(u,y+.005,v,k,.016,k*.81,grit)
  }
}

// POX0066131, looking north from the Taylorian. The two hoops bind
// narrow standing laths. The feet stand a little wider than the heads.
// The number of staves, fastenings and sapling ages are estimates.
function guard(s,x,z){
  const f=retain(face(s.level(x,z),x,z),'plane-guard')
  const n=15,step=2*pi/n
  f.obstacle(0,0,.803,.803)
  for(let i=0;i<n;i++){
    const a=i*step,g=face(f,0,0,a)
    g.box(0,.658,.347,.068,1.443,.049,stave,0,0,-.047)
    g.box(0,1.385,.313,.069,.028,.051,stave,0,0,.21)
    for(const y of [.196,1.258]){
      const r=.375-(y-.658)*.047
      g.beam(0,y,r,r*Math.sin(step),y,r*Math.cos(step),.031,iron)
      g.cyl(0,y,r+.018,.011,.011,.015,iron,8,0,pi/2)
    }
  }
}

export function gilesAvenueTrees(s){
  for(const [x,z,h] of westTrees){
    const young=h<7
    standard(s,x,z,h,'plane',{spread:young?.84:1.04,diameter:young?0:.055})
    if(z> -192){
      const opening=young?.423:.061*h
      treePit(s,x,z,opening+(young?.254:.378),opening)
    }else treePit(s,x,z,.414+.04*h)
    if(young)guard(s,x,z)
  }

  for(const [x,z,h,kind,spread] of eastTrees){
    standard(s,x,z,h,kind,{spread})
    treePit(s,x,z,.429+.039*h)
  }

  // The exposed wall beyond the wicket in POX0119039, and the higher
  // garden trees behind it. Keep both the wicket and the side walk free.
  standard(s,254.78,-91.7,15.9,'elm',{spread:1.24})
  standard(s,251.57,-99.6,12.8,'lime',{spread:1.13})
  shrubbery(s,[249.28,-90.2],[246.86,-100.4],1.25,1.61)
}
