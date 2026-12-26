import {Color} from 'three'
import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {roofWing,roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofLight,leadRolls} from '../architecture/roofs/leadwork.js'
import {course} from '../architecture/geometry/moulding.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {repeatRelief} from '../architecture/nearby.js'
import {carving,flower} from '../architecture/ornament/relief.js'
import {sides,pi} from '../architecture/range.js'
import {bassae,plait} from './ashmoleanPortico.js'

const stone=material('ashlar','#e2d2b6'),cap=material('ashlar','#eee0c7')
const portland=new Color(stone.tint),light=new Color(cap.tint)
const bed=material('ashlar','#bda583'),iron=material('iron','#4c4946')

// 1 m EA DSM and Earth L20 above the surviving arms. Taylor section at
// (206.59,-63.44) to (192.02,-59.89) gives 17.97 / 20.90 m and up to
// 22.98 m on the cross stacks. The west arm's glass has been renewed.
// Use the paired strips and the wider northern light as a guide only,
// before the 1939-40 street extension. The count of lead rolls, glazing
// bars and small flues at the south hip is inferred.
export function pavilionRoof(b,{width,depth,eaves},east){
  const g=retain(b,'pavilion-roof',380)
  const wing={width:depth,depth:width,hip:6.4,yaw:pi/2,rise:east?2.66:2.52,y:eaves}
  const slopes=roofWing(wing),openings=[]
  function light(facet,x,z,w,d,bars){
    const plan=roofFootprint({x,z,width:w,depth:d})
    if(facet<2)plan.push(plan.shift())
    openings.push(roofLight(g,{bearing:slopes[facet],plan,bars,glass:'#68797d'}))
  }
  function stack(x,z,w,d,low,top,count){
    openings.push({plan:roofFootprint({x,z,width:w,depth:d}),apron:.154,upstand:.162})
    g.box(x,(low+top)/2,z,w,top-low,d,stone)
    for(const [dy,r,h,c] of [[-.31,.062,.138,bed],[-.173,.119,.167,stone],[-.031,.208,.109,cap]])
      g.box(x,top+dy,z,w+2*r,h,d+2*r,c)
    for(let i=0;i<count;i++)g.box(x+((i+.5)/count-.5)*w,top+.032,z,.69*w/count,.04,d*.56,iron)
    if(count>1){
      for(const k of sides){
        g.box(x+k*(w/2-.167),(low+top)/2-.123,z,.33,top-low-.25,d+.172,stone)
        for(let i=-7;i<=7;i++)g.box(x+i*.415,top-.444,z+k*d/2,.149,.224,.174,cap)
      }
    }
  }
  if(east)for(const k of sides){
    stack(0,k*6.43,6.88,1.19,19,22.45,8)
    light(k===1?3:2,1.47,12.65*k,1.57,1.49,3)
  }else{
    for(const k of sides){
      const facet=k>0?1:0
      light(facet,k*1.774,-6.11,3.17,6.11,11)
      for(const z of [-1.04,2.88,6.8])light(facet,k*1.98,z,2.48,2.96,6)
      for(const z of [-6.16,6.17])stack(k*6.43,z,.77,.71,18.02,20.17,1)
      stack(k*2.23,14.36,.89,.78,18.08,20.32,1)
    }
  }
  const deck=roofPlanes(b,{faces:slopes,openings,colour:'#646264',flashing:'#8d8982',thickness:.096})
  leadRolls(b,deck,{spacing:.69,radius:.024})
}

// The plait stops at the outer orders on the street. Between them the
// architrave is carried lower to clear the half-rounds. A second, deeper
// cornice with consoles shadows the whole attic. POX0110097, POX0109909.
export function belts(b,{width,depth},east){
  const a=width/2,c=depth/2
  const path=y=>[[-a,y,c],[a,y,c],[a,y,-c],[-a,y,-c]]
  const band=(y,profile)=>course(b,portland,path(y),profile,{loop:true,caps:false,range:1600})
  band(7.435,[[-.017,0],[.083,0],[.124,.048],[.124,.084],[.184,.092],
    [.184,.255],[.227,.265],[.227,.295],[.067,.307]])
  band(12.66,[[-.014,0],[.404,0],[.404,.255],[.49,.27],[.49,.322],
    [.513,.376],[.533,.421],[.532,.455],[.414,.455],[.414,.615],[.308,.623]])
  // Mitre the projecting course continuously round the two Beaumont
  // corners. Stop at the outside edge of each row of detached columns.
  for(const k of sides){
    const court=k===(east?-1:1),stop=court?6.30:east?6.48:-c
    const rail=[[k*2.325,13.81,c],[k*a,13.81,c],[k*a,13.81,stop]]
    course(b,portland,k>0?rail:rail.reverse(),cornice)
    b.box(k*(a+.115),7.29,c+.115,.286,9.81,.286,stone)
    b.box(k*(a+.187),13.535,c+.187,.414,.59,.414,bed)
  }
  if(east)course(b,portland,[[a,13.81,-6.48],[a,13.81,-c]],cornice)
  band(16.26,[[-.023,0],[.15,0],[.16,.068],[.211,.079],[.211,.113],[.09,.137]])
  band(17.273,[[-.018,0],[.319,0],[.381,.092],[.418,.118],
    [.765,.118],[.765,.092],[.829,.092],[.829,.273],[.877,.293],[.907,.364],
    [.954,.374],[.954,.473],[.682,.56],[.032,.57]])
}

function consolePattern(g){
  const profile=[[0,0],[.223,0],[.223,.109],[.275,.146],[.275,.264],
    [.351,.457],[.548,.659],[.651,.671],[.651,.86],[.706,.87],[.706,1.017],[0,1.017]]
  course(g,portland,[[-.114,0,0],[.114,0,0]],profile)
  course(g,light,[[-.149,0,0],[.149,0,0]],[[-.002,.851],[.692,.851],[.727,.892],[.727,.952],[.753,.97],[.753,1.012],[.013,1.012]])
}

function meander(g){
  const p=[[-.5,-.05],[-.274,-.05],[-.274,.061],[.144,.061],[.144,-.051],
    [-.07,-.051],[-.07,0],[.03,0]]
  const draw=carving(g,{colour:cap.tint})
  for(const k of sides)draw.tube(p.map(([u,v])=>[k*.34*u,k*v,.192]),.012,
    {steps:4,section:[[-1,-1],[1,-1],[1,1],[-1,1]]})
}

export function attic(g,span,publicFace){
  const n=Math.round((span-.746)/.737)
  const positions=Array.from({length:n+1},(_,i)=>({x:(i/n-.5)*(span-.746),y:16.374,z:-.013}))
  repeatRelief(g,positions,consolePattern)
  const f=retain(g,'attic-cornice',380)
  for(const [i,{x}] of positions.entries()){
    f.box(x,16.302,.122,.182,.25,.284,stone)
    if(i%6===3)f.box(x-.366,16.94,.022,.32,.448,.069,iron)
  }
  if(publicFace)repeatRelief(g,Array.from({length:Math.floor(span/.34)},(_,i)=>
    ({x:-span/2+.17+.34*i,y:7.607})),meander)
}

export function pilaster(g,x){
  const f=retain(g,'pilaster',380)
  f.box(x,7.29,.128,1.02,9.81,.268,stone)
  for(const [y,h,w,z,c] of [[2.377,.121,1.165,.351,cap],[2.469,.066,1.089,.285,stone],
    [12.239,.082,1.06,.31,cap],[12.355,.15,1.13,.342,stone],[12.47,.08,1.22,.396,bed],
    [12.585,.15,1.29,.443,cap]])f.box(x,y,z/2,w,h,z,c)
}

function urn(g){
  revolve(g,portland,[[0,.238],[.053,.238],[.087,.19],[.14,.147],[.2,.178],
    [.23,.234],[.33,.306],[.47,.369],[.65,.403],[.761,.374],[.796,.321],
    [.83,.363],[.875,.364],[.897,.303],[.95,.238],[.993,.116],[1.05,.103],[1.08,.018]],
    {radius:(r,a,y)=>y>.21&&y<.8?r+.031*Math.cos(16*a):r,steps:48,creases:[1,4,10,11,13],caps:true})
  for(const k of sides)carving(g,{colour:cap.tint}).tube(
    [[k*.29,.717,0],[k*.43,.756,0],[k*.466,.884,0],[k*.338,.942,0],[k*.27,.891,0]],.042)
}

const die=14.27,columnBase=2.318
export function order(g,axes,{street=false,court=false}={}){
  const z=1.12
  const places=axes.map(x=>({x,z}))
  bassae(g,places,{base:columnBase,bearing:12.66,radius:.591,flutes:24})
  const f=retain(g,'order',380)
  const pedestal=(x,y,Y,w,c)=>{
    f.box(x,(y+Y)/2,z,w,Y-y,w,c)
  }
  for(const x of axes){
    pedestal(x,1.365,1.527,1.624,stone)
    pedestal(x,1.527,2.145,1.459,stone)
    pedestal(x,2.145,2.214,1.513,bed)
    pedestal(x,2.214,columnBase,1.612,cap)
    if(court)g.obstacle(x,z,1.624,1.624)
    for(const [a,b,w,c] of [[12.66,12.96,1.36,stone],[12.96,13.055,1.451,cap],
      [13.055,13.18,1.553,stone],[13.18,13.884,1.422,stone],[13.884,14.052,1.579,stone],
      [14.052,14.161,1.718,cap],[14.161,die,1.825,stone]]){
      f.box(x,(a+b)/2,(z+w/2)/2,w,b-a,z+w/2,c)
    }
    for(let j=-3;j<=3;j++)f.box(x+j*.218,13.907,z+.814,.119,.17,.141,cap)
    const ornament=carving(g,{x,y:13.535,z:z+.704,colour:cap.tint})
    for(const k of sides){
      const curve=samples(18,t=>{
        const a=t*2.96*pi,r=.248*(1-.88*t)
        return [k*(.344-r*Math.cos(a)),r*Math.sin(a),.04]
      })
      ornament.tube(curve,.045,{scale:t=>1-.46*t,steps:5})
    }
    flower(ornament.child(0,0,.03,.48),7)
  }
  if(!street)repeatRelief(g,places.map(p=>({...p,y:die})),urn)
  return places.map(p=>({...p,y:die,width:1.65,depth:1.65}))
}

const cornice=[[-.021,0],[.445,0],[.503,.07],[.503,.265],[.612,.265],[.612,.33],
  [.696,.358],[.696,.497],[.501,.581],[.055,.627]]
export function fascia(g,start,end){
  const x=(start+end)/2,w=end-start
  const f=retain(g,'plait',380)
  f.box(x,13.535,.194,w,.59,.406,bed)
  plait(g,{x,y:13.54,z:.397,width:w,height:.54})
  const n=Math.round(w/.215)
  for(let i=0;i<n;i++)f.box(start+(i+.5)*w/n,13.972,.554,.105,.187,.147,cap)
}

// Winged beasts on the long reliefs. Remi Mathis, Oxford - Ashmolean
// Museum - coté (Commons, 2011), and March 2026 St Giles. Extent from
// POX0110097. The feathering, altars and medallion faces are inferred.
function griffin(h){
  h.slab([[-.93,-.31],[-.844,-.165],[-.653,-.061],[-.583,.229],[-.656,.348],
    [-.782,.387],[-.704,.459],[-.526,.477],[-.414,.555],[-.428,.41],
    [-.302,.195],[-.052,.066],[.287,.093],[.513,.03],[.714,-.154],[.9,-.25],
    [.839,-.293],[.551,-.243],[.282,-.137],[.039,-.193],[-.264,-.225],
    [-.407,-.181],[-.588,-.252],[-.817,-.384]],0,.088,.018)
  h.oval(-.541,.403,.084,.047,.038,.026,7)
  h.tube([[-.413,-.118,.084],[-.506,-.316,.099],[-.793,-.462,.082],[-.97,-.434,.045]],.058,{steps:5})
  h.tube([[.279,-.062,.081],[.173,-.294,.078],[.537,-.413,.059],[.433,-.477,.028]],.074,{steps:5})
  h.tube([[.484,.009,.072],[.805,.067,.053],[.945,.247,.069],[.878,.382,.067],[.789,.297,.064]],.036,{steps:5})
  h.slab([[-.328,-.033],[-.22,.271],[.037,.456],[.273,.502],[.841,.519],
    [.656,.341],[.484,.218],[.231,.092],[.005,-.039]],.074,.084,.02)
  for(let j=0;j<5;j++)h.tube([[-.244+.036*j,.066,.163],[-.027+.081*j,.183,.17],
    [.14+.117*j,.43,.161]],.029,{steps:4})
}

export function relief(g,x,wide){
  const y=15.092,w=wide?6.358:3.023,z=.078
  g.box(x,y,.027,w,1.146,.091,bed)
  const f=retain(g,'griffins')
  for(const k of sides){
    f.box(x+k*w/2,y,.051,.054,1.205,.138,stone)
    f.box(x,y+k*.584,.052,w+.054,.041,.138,stone)
  }
  for(const u of wide?[-1.759,1.759]:[0]){
    const k=wide?Math.sign(u):Math.sign(x)
    griffin(carving(g,{colour:stone.tint,range:380,transform:([a,b,d])=>[x+u-k*a,y+b,z+d]}))
    for(const j of sides){
      const v=x+u+j*1.182
      f.box(v,y-.075,.09,.153,.728,.146,stone)
      f.box(v,y+.26,.127,.312,.102,.177,cap)
      f.cyl(v,y+.364,.106,.169,.087,.143,stone,8)
      f.box(v,y-.423,.11,.276,.125,.166,stone)
    }
  }
  if(wide){
    const c=carving(g,{x,y,z,colour:stone.tint,range:380})
    c.oval(0,0,.023,.463,.461,.092,18)
    c.tube(samples(24,t=>[.492*Math.cos(pi*2*t),.5*Math.sin(pi*2*t),.076],true),.048,{loop:true,steps:5})
    for(const k of sides)c.slab([[0,-.153],[.244*k,-.19],[.244*k,.185],[.122*k,.213],[0,.174]],.107,.049,.013)
  }
}
