import {run,face,sides,iron,slate} from '../../architecture/range.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {treeSeed} from '../../landscape/v2/random.js'
import {entry,home,farm,dress,rubble,flags} from './astonLanes.js'

// 1905. OS SP3502 plots 200–203. The 1920 sale plates POX0071808/9
// show both ridges, the two attic gables in the middle and the long
// one-storey yard range. NHLE 1284444 places the parlour on the right,
// the two canted bays on the outer east face and the stair behind the hall.
// Estate changes between the two dates and hidden openings are uncertain.
const source='NLS OS 25-inch SP3502, 201. POX0071808, POX0071809 (1920), NHLE 1284444'
const house={period:1905,source,inferred:'Bay depths, stair geometry, levels, glazing and service openings.',
  wall:rubble,gableEnds:sides}
function windows(f,x,n=4){
  for(const [i,y] of [1.78,4.95].entries())stoneLight(f,'lights-'+x+'-'+i,x,y,n*.527,i?1.56:1.81,n)
}
function string(f,mitres=[1,1],stopAt=[]){
  const profile=[[0,-.069],[.096,-.069],[.116,-.049],[.116,.037],[.064,.072],[0,.072]]
  for(const y of [.34,3.09,6.15])f.moulding({y,mitres,profile,stopAt,colour:dress.tint})
}
function flues(f,x,z,base,n){
  const w=n*.74+.34
  f.box(x,base-.69,z,w,1.93,.91,rubble)
  f.box(x,base+.27,z,w+.13,.174,1.04,dress)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.74
    for(const [y,size,h] of [[1.61,.494,2.56],[2.61,.536,.115],[2.76,.563,.126],[2.87,.617,.109]])
      f.box(u,base+y,z,size,h,size,dress,Math.PI/4)
    f.box(u,base+2.93,z,.36,.016,.36,'#483930',Math.PI/4)
    f.flue(u,base+2.94,z)
  }
}
function courtGates(f){
  // The 18th-century court is much narrower than the drive. Fold
  // the gates back against the two returns and keep the paving clear.
  for(const k of sides){
    boundary([f.survey(k*12.1,7.86),f.survey(k*6.55,13.69),f.survey(k*2.22,13.69)],1.83)
    const x=k*2.22,z=13.69
    for(const [y,w,h] of [[.16,.84,.83],[1.36,.68,2.34],[2.54,.773,.129],[2.68,.9,.151],[2.87,.48,.271]])
      f.box(x,y,z,w,h,w,dress)
    f.ball(x,3.14,z,.44,.44,.44,dress)
    f.obstacle(x,z,.88,.88)
    const leaf=face(f,k*1.96,13.31,Math.PI/2)
    for(const y of [.23,.42,1.68,1.79])leaf.box(.914,y,0,1.832,.053,.054,iron)
    for(let j=0;j<=13;j++){
      const u=j*.14,h=1.83+.17*u*u
      leaf.box(u,h/2+.055,0,.026,h,.027,iron)
      leaf.cyl(u,h+.135,0,.008,.057,.162,iron,6)
    }
    leaf.obstacle(.914,0,1.835,.092)
  }
  path([[-15439,4140],[-15447,4154],f.survey(0,25),f.survey(0,13.69),f.survey(0,1)],3.27,gravel)
  parcel([f.survey(-5.87,.08),f.survey(5.87,.08),f.survey(5.87,13.66),f.survey(-5.87,13.66)],lawn)
}

function hall(){
  // The hall is set well behind both wing ends. Its smaller roofs
  // cut the two pitches independently, leaving the main ridge unbroken.
  const f=run(-15472.97,4196.6,-15483.53,4190.9)
  const spec={...house,id:'aston/cote-house/hall',depth:8.6,eaves:6.6,roof:{rise:4.19,cover:flags}}
  const heads=sides.map(k=>joinedGable(spec,{id:'dormer-'+k,x:k*2.86,z:.068,width:5.39,rise:3.37,coping:dress}))
  const rearWings=heads.map(({wing})=>({...wing,z:-8.6-wing.z}))
  spec.roof.crossings=[...heads.map(h=>h.wing),...rearWings]
  const {front,rear}=streetRange(spec,f)
  for(const plane of [front,rear]){
    string(plane,[0,0])
    for(const [i,head] of heads.entries()){
      const x=sides[i]*2.86,g=head.build(plane)
      windows(plane,x)
      stoneLight(g,'attic',0,7.56,1.87,1.12,4,0)
      g.cyl(0,10.14,0,.072,.106,.47,dress,8)
      g.ball(0,10.39,0,.19,.19,.19,dress)
    }
  }
  const top=entry(front,'hall',0,1.41,2.32,'#51412e','panelled')
  for(const k of sides)front.box(.798*k,top/2,.047,.175,top+.08,.259,dress)
  for(const [y,w,h,d] of [[.063,1.93,.127,.315],[.163,1.83,.09,.359],[.257,1.88,.098,.399],[.345,2.11,.089,.458]])
    front.box(0,top+y,.08,w,h,d,dress)
  rear.box(0,3.79,.42,1.83,8.91,1.31,rubble)
  rear.obstacle(0,.56,1.83,1.16)
  flues(rear,0,.42,8.98,3)
  courtGates(front)
  return front
}

function wings(f){
  for(const k of sides){
    const left=k<0,head=left?6.59:7.71,tail=left?-10.03:-8.7,d=left?5.85:6.16
    const p=face(f,k*f.w/2,(head+tail)/2,-k*Math.PI/2)
    p.w=head-tail
    const host=streetRange({...house,id:'aston/cote-house/'+(left?'service':'parlour'),
      depth:d,eaves:6.48,roof:{rise:left?3.75:3.44,cover:flags}},p)
    const court=host.ends[k],garden=host.ends[-k]
    for(const wall of [garden,court]){
      string(wall)
      windows(wall,0)
      for(const j of sides)wall.beam(j*d/2,6.53,.076,0,left?10.32:10.01,.076,.2,dress)
      wall.cyl(0,left?10.54:10.25,.063,.085,.17,.55,dress,8)
    }
    if(left)stoneLight(court,'attic',0,7.77,1.87,1.11,4,0)
    string(host.front)
    for(const z of [1.58,head-1.72])windows(host.front,k*(z-(head+tail)/2),3)
    if(left){
      // Window returns reach the wall before the smaller wing joins it.
      string(host.rear,[1,1],[.8,5.53].map(x=>({x,width:3.72})))
      for(const x of [.8,5.53]){
        host.rear.bay({id:'oriel-'+x,x,width:3.72,frontWidth:2.08,projection:1.05,lights:4,
          joinery:'square',returnLights:1,surround:dress,courses:[3.09],base:-.3,top:6.12,
          tiers:[{y:1.78,height:1.81},{y:4.95,height:1.56}],roof:{out:.12,ridge:[[0,6.59,-.05]],colour:slate}})
        host.rear.obstacle(x,.47,3.46,1)
      }
    }else{
      string(host.rear)
      windows(host.rear,-4.95)
      windows(host.rear,4.53)
    }
    flues(host.front,k*(-2.39-(head+tail)/2),-d/2,9.44,left?2:3)
  }
  const tower=face(f,-4.24,-12.18,Math.PI)
  tower.w=3.5
  const stair=streetRange({...house,id:'aston/cote-house/stair',depth:3.58,eaves:10.33,
    roof:{rise:1.14,kind:'hipped',cover:flags}},tower)
  for(const y of [1.5,4.65,7.73,9.64])stoneLight(stair.front,'stair-'+y,0,y,.51,.86,1,0)
  stair.front.course({y:10.18,z:.036,height:.21,depth:.24,material:dress})
}

function yards(){
  // The hatching on the eastern side of 201 continues into the low
  // range facing the tree, then a barn turns back towards the orchard.
  const id=name=>'cote-house/'+name
  home(id('range'),[-15462.9,4207.2,-15466.9,4205.1],6.05,4.71,2.65,[1.02],[3.1],[2.21],[.76],{source})
  farm(id('store'),[-15454.9,4212.6,-15462.9,4208.43],5.6,2.89,2.42,[[1.98,2.37],[6.55,1.39]],{source})
  farm(id('pump'),[-15460.4,4212.2,-15467.5,4224.5],5.01,2.64,2.03,[[3.2,3.31],[11,1.38]],{source})
  home(id('gate'),[-15428.3,4163.8,-15398.6,4182.1],5.76,4.21,2.61,
    [1.78,6.91,12.8,18.42,24.6,28.17,33.16],[4.09,15.67,30.35],[1.61,6.9,12.89,18.47,24.61,28.3,33.3],
    [.61,11.1,22.4,34.12],{source,rearLights:[1.86,7,12.71,18.6,25.2,30.53]})
  farm(id('yard'),[-15427.2,4206.5,-15399.5,4222],7.73,4.64,3.12,
    [[3.2,2.64],[11.6,3.41],[22.18,2.4],[29.05,1.6]],{source,back:[11.6,3.41],loft:1,vents:[7.2,16,18,25.7]})
  farm(id('cart'),[-15441.5,4221.6,-15406.8,4242.1],5.61,3.17,2.37,
    [[2.5,1.66],[11.8,2.24],[17.47,3.08],[23.54,1.37],[29.28,3.32],[37.21,2.08]],{source,vents:[6,14.98,26,33.2]})
  farm(id('back'),[-15442.2,4222.2,-15464,4262.2],5.55,3.3,2.31,
    [[4,1.5],[10.69,1.23],[20.57,3.2],[29,2.97],[42,1.79]],{source,vents:[13.96,24,37.8]})
  farm(id('return'),[-15421,4234.64,-15434,4258.9],7.43,2.89,2.52,[[3.8,1.45],[12.37,3.41],[23.42,3.12]],{source})
  farm(id('east'),[-15377.9,4251.2,-15366.32,4257.7],8.61,3.44,2.6,[[2.1,1.74],[9.07,3.41]],{source})
  path([[-15447,4154],[-15442,4176],[-15426,4186],[-15410,4194],[-15392,4209],
    [-15399,4228],[-15425,4212]],3.82,gravel)
  path([[-15430,4184],[-15441,4198],[-15449,4214],[-15440,4228],[-15416,4244]],3.31,gravel)
  boundary([[-15463,4225],[-15479,4254],[-15497,4292],[-15537,4267],[-15612,4173],
    [-15616,4156],[-15591,4125],[-15565,4118],[-15546,4123]],1.57)
  boundary([[-15546,4123],[-15524,4082],[-15460,4130],[-15478,4165]],1.69)
  boundary([[-15498,4292],[-15420,4342],[-15392,4364]],1.08)
}

export function coteHouse(g){
  const f=hall()
  wings(f)
  yards()
  const orchard=[[-15604,4151],[-15591,4125],[-15565,4118],[-15544,4127],
    [-15493,4169],[-15471,4227],[-15499,4291],[-15531,4268],[-15615,4166]]
  parcel(orchard,{colour:'#858744',height:.23,priority:3})
  const stems=[]
  for(const [b,lo,hi] of [[4136,-15582,-15544],[4152,-15598,-15537],
    [4171,-15596,-15512],[4192,-15577,-15498],[4212,-15562,-15504],
    [4233,-15543,-15486],[4253,-15524,-15493],[4273,-15502,-15495]]){
    for(let a=lo;a<=hi;a+=19)stems.push({a,b,height:6.29,species:'orchard',seed:treeSeed(a,b)})
  }
  for(const [a,b,height] of [[-15496,4152,16],[-15401,4186,12],[-15561,4122,13]])
    stems.push({a,b,height,species:'elm',seed:treeSeed(a,b)})
  plantStand(g,stems)
}
