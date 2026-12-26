import {Color} from 'three'
import {witney,village,manorDrive,farmLane,parkLane,berryham,margin,gateways} from '../../survey/hardwick.js'
import {mitres} from '../../survey/streetProfile.js'
import {run,sides,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {gate,boundary} from './hardwickWalls.js'
import {yard,oak} from './hardwickRanges.js'

const marl={colour:'#ab9778',height:0,priority:22}
const wheel={colour:'#998362',height:0,priority:23}
const earth={colour:'#937754',height:0,priority:20}
const worn={colour:'#999056',height:.062,priority:15}
const rough={colour:'#89834d',height:.23,priority:12}
const damp={colour:'#657144',height:.31,priority:12}

// Each cross section carries a separately measured width of grass.
// Short turf at the edge, a deeper strip against the bank, outworn
// patches at junctions. Use ground paint so fine tracks follow the DTM.
function verge(rows){
  const normals=mitres(rows)
  for(const side of sides){
    const outer=margin(rows,side)
    const inner=rows.map(([x,z,w],i)=>{
      const r=side*w/2
      return [x+normals[i][0]*r,z+normals[i][1]*r]
    })
    for(let i=1;i<rows.length;i++){
      const [x,z]=rows[i]
      const edge=j=>inner[j].map((v,k)=>v+.32*(outer[j][k]-v))
      const wet=rows===village?x> -12880:rows===parkLane?side>0:z< -27&&side<0
      parcel([edge(i-1),outer[i-1],outer[i],edge(i)],wet?damp:rough)
      parcel([inner[i-1],edge(i-1),edge(i),inner[i]],worn)
    }
  }
}

function track(line,width,soil=earth){
  const normals=mitres(line)
  path(line,width,{...worn,priority:18})
  for(const k of sides){
    const rut=line.map(([x,z],i)=>{
      const gap=.74*k
      return [x+gap*normals[i][0],z+gap*normals[i][1]]
    })
    path(rut,.41,soil)
  }
}

function stile(x,z,a,b){
  const f=run(x,z,a,b)
  for(const k of sides){
    f.box(k*.74,.54,0,.139,1.61,.14,oak)
    f.box(k*.6,-.015,0,.13,.27,.845,'#806144')
    f.obstacle(k*.74,0,.132,.15)
  }
  f.box(0,.138,0,1.61,.071,.66,'#9b825b')
  f.box(-.72,.94,0,.15,.16,.48,oak)
}

// OS 31 and 27 are open gravel workings. 281 beside the southern
// boundary is an OLD pit, with marsh marks. The cut faces are local
// shelves above the existing ground, with rough grasses on the top.
function pit(line,old=false){
  const c=new Color(old?'#86774f':'#a28a63'),r=new Color(old?'#6e703f':'#ac9978')
  for(let i=1;i<line.length;i++){
    const f=run(...line[i-1],...line[i]),draw=mouldings(f,380)
    const n=Math.ceil(f.w/2.4)
    function lip(j){
      const x=f.w*(j/n-.5),u=groundLevel(f,x,0),h=(old?.38:.61)+.134*Math.sin(2.18*x+i)
      const d=1.29+.21*Math.sin(j)
      return [[x,u-.22,-d],[x,u+h,0],[x,u+h-.03,.54],[x,u-.22,1.24]]
    }
    let left=lip(0)
    for(let j=1;j<=n;j++){
      const right=lip(j)
      for(let k=0;k<3;k++)draw(k?r:c,left[k],right[k],right[k+1],left[k+1])
      left=right
    }
  }
}

export function hardwickRoad(){
  for(const line of [witney,village,farmLane,parkLane])verge(line)
  path(berryham,1.27,earth)
  for(const {l,r,side,at:[x,z],span} of gateways){
    const a=(l[0]+r[0])/2,b=(l[1]+r[1])/2,h=Math.hypot(a-x,b-z)
    const point=t=>[a+(a-x)*t/h,b+(b-z)*t/h]
    path([[x,z],point(1.95)],span-.25,marl)
    if(x===-12712||x===-13277)continue
    if(span<3)stile(...l,...r)
    else if(span<5)gate(l,r,side)
    else if(x===-14188||x===-13519)gate(l,r,side,true,false)
    if(span<5)path([point(1.95),point(5.8)],span*.6,earth)
  }
  // Worn fans across the verges at the GP and the mill turn.
  parcel([[-13292,673],[-13285,674],[-13275,675],[-13265,666],[-13262,669],
    [-13270,684],[-13266,696],[-13270,699],[-13280,688],[-13295,699],[-13298,694],[-13284,682]],marl)
  parcel([[-13121,461],[-13120,455],[-13113,445],[-13104,448],[-13091,450],
    [-13089,457],[-13105,458],[-13115,464]],marl)
  parcel([[-12850,534],[-12838,536],[-12828,546],[-12837,544],[-12842,551],[-12847,549]],marl)
  track(manorDrive,2.79,wheel)
  track([[-13277,682],[-13284,687],[-13332,725],[-13432,801],[-13531,879],[-13604,933]],3.16)
  track([[-14188,-412],[-14191,-403],[-14194,-388],[-14191,-373],[-14141,-262],
    [-14063,-129],[-13998,-22],[-13931,124]],3.36)
  track([[-13519,365],[-13526,369],[-13557,408],[-13586,442],[-13596,452]],2.77)
  track([[-12664,1506],[-12657,1502],[-12597,1478],[-12531,1532],[-12420,1628]],2.94)
  for(const line of [farmLane,parkLane])path(line.map(([x,z])=>[x,z]),1.12,{...worn,priority:14})
  // Path west from the mill to 32a and the footway past the rick-yard.
  path([[-13111,456],[-13127,459],[-13134,456],[-13145,451.5],[-13153,450],[-13210,433],[-13231,434],[-13444,445],[-13459,442],[-13464,447]],1.14,earth)
  path([[-12959,705],[-12948,722],[-12922,762],[-12920,767],[-12906,788],[-12903,791],[-12885,810],
    [-12858,835],[-12864,845]],1.18,earth)
  path([[-13519,365],[-13525.9,367.55],[-13531,365],[-13549,337],[-13590,305],[-13643,284],[-13670,275],[-13709,269]],1.35)
  path([[-13723,-43],[-13717.75,-47.65],[-13714.76,-50.3],[-13698,-74],[-13678.55,-96.83],[-13670.3,-106.7],[-13667,-107.5]],1.43)
  path([[-14041,-328],[-14035.5,-337.8],[-14016,-345.23],[-13999,-353.59],[-13985,-363]],1.77,earth)
  gate([-12924,757],[-12920,765],-1,false,false)
  boundary([[-12919,766],[-12908,782],[-12895,795]],.86)
  oval(-13388,692,13,18,-.5,earth)
  oval(-13290,747,9,13,.45,earth)
  pit([[-13397,683],[-13388,669],[-13378,678],[-13370,695],[-13384,709]])
  pit([[-13363,819],[-13330,787],[-13309,766],[-13283,758],[-13278,749]])
  pit([[-12425,1810],[-12471,1855],[-12510,1890],[-12498,1926],[-12474,1977]],true)
  path([[-12830,1319],[-12837,1325],[-12843,1330],[-12841,1351],
    [-12837,1358],[-12830.7,1357.1],[-12832.6,1353.8]],2.46,yard)
}
