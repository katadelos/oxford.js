import {maryStone as tone} from './maryStone.js'
import {porchFloor} from '../../survey/maryDeck.js'
// Oxford History, St Mary's Church, postcard and 2026 comparison. Street
// View July 2026 from High Street for the turns, soffit and broken scrolls.
// Figure poses, vault rib spacing and depths are interpretations.
import {Color} from 'three'
import {face,sides,pi,lead} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {samples,sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {brokenPediment,shellNiche,sweptWing} from '../../architecture/baroque/pediment.js'
import {seatedAngel,cherub,crownedBook} from '../../architecture/baroque/figures.js'
import {porchVault} from './maryVault.js'
import {solomonicColumn} from '../../architecture/baroque/column.js'
import {carving,carvedLeaf} from '../../architecture/ornament/relief.js'
import {keystone} from '../../architecture/ornament/sculpture.js'
import {madonna} from './maryMadonna.js'

const ash=tone.wall,stone=new Color(tone.dress),pale=new Color(tone.edge),bed=tone.reveal
const {sin,cos}=Math
const sectionProfile=[[0,-.02],[0,.02],[.034,.045],[.062,.045],[.076,.024],[.092,.024],[.114,.066],[.136,.066],[.162,.026],[.171,-.025]]
function archivolt(f,path,z,scale=1){
  const draw=mouldings(f,640)
  section(path,sectionProfile.map(([d,p])=>[d*scale,z+p*scale]),(...p)=>draw(stone,...p))
}

function passage(f){
  const arc=archPath(0,3.45,1.535,1.535,false,22)
  const g=carving(f,{colour:ash,range:640})
  const span=[...arc,[2.61,3.45],[2.61,5.35],[-2.61,5.35],[-2.61,3.45]]
  g.slab(span,-.24,.32)
  g.slab(span,-2.61,.08)
  porchVault(f)
  archivolt(f,[[-1.535,.227],...arc,[1.535,.227]],.08,1.57)
  // Flowers in the recessed soffit strip, rotated with each voussoir.
  for(let j=1;j<20;j++){
    const a=pi*j/20
    if(j===10)continue
    const flower=carving(f,{colour:pale})
    flower.skin([[1.54,.088],[1.497,.097],[1.476,.041],[1.454,.022]].map(([r,d])=>
      samples(28,t=>{
        const b=t*2*pi,l=d*(1+.22*cos(7*b))
        return [r*cos(a)-l*sin(a)*cos(b),3.45+r*sin(a)+l*cos(a)*cos(b),-.084+l*sin(b)]
      },true)),true,true,true)
  }
  const draw=mouldings(f,640)
  for(const z of [-.24,-2.53]){
    section(arc,[[0,z-.064],[-.044,z-.052],[-.05,z-.027],[-.079,z],[-.05,z+.027],[-.044,z+.052],[0,z+.064]],
      (...p)=>draw(stone,...p))
  }
  for(const k of sides){
    const x=k*2.0725
    f.box(x,1.685,-1.265,1.075,3.53,2.69,ash)
    f.obstacle(x,-1.265,1.075,2.69)
    f.box(x,4.4,-1.385,1.075,1.9,2.29,ash)
    for(const y of [.247,3.353]){
      course(f,stone,[[k*1.536,y,-1.31+k*1.30],[k*1.536,y,-1.31-k*1.30]],
        profile(-.01).projection(.042).fillet(.025).ovolo(.047,.048).fillet(.026).points)
    }
    const flank=face(f,2.61*k,-1.265,k*pi/2)
    const niche=archPath(0,3.64,.94,.94,false,14)
    carving(flank,{colour:bed,range:640}).slab([[-.94,.6],...niche,[.94,.6]],-.01,.022)
    archivolt(flank,[[-.94,.6],...niche,[.94,.6]],.015,1.42)
    keystone(flank,{mask:false,y:4.69,z:.11,size:.36,colour:stone})
  }
  cherub(f,{y:4.955,x:0,z:.223,size:.341,colour:pale})
}

function twist(f,k){
  const x=2.092*k,z=.342,col=face(f,x,z)
  f.obstacle(x,z,.904,.9)
  col.box(0,.704,0,.826,1.056,.82,ash)
  const path=y=>[[-.413,y,-.335],[-.413,y,.41],[.413,y,.41],[.413,y,-.335]]
  course(col,stone,path(.227),profile(-.018).projection(.088).fillet(.08).weather(.055,.05).astragal(.016).points)
  course(col,stone,path(1.092),profile(-.014).projection(.038).fillet(.028).ogee(.059,.068).fillet(.044).points)
  sweptWing(f,{x:2.477*k,y:1.25,z:.078,side:k,width:.624,height:1.614,depth:.43,
    colour:stone,trim:pale})
  const wing=carving(f,{x:k*2.57,y:1.34,z:.079,size:.535,colour:stone})
  carvedLeaf(wing,{veins:false,curl:.51})
  carvedLeaf(wing.child(0,.718,.021,.66,-k*.42),{veins:false,curl:.51})
  solomonicColumn(col,{y:1.232,height:4.118,radius:.261,turns:k*4.5,colour:stone,trim:pale})
}

function entablature(f){
  f.box(0,5.735,-1.265,5.22,.77,2.69,ash)
  const path=y=>[[-2.61,-2.61],[-2.61,.73],[-1.604,.73],[-1.604,.08],[-.616,.08],[-.616,-.153],[.616,-.153],[.616,.08],[1.604,.08],[1.604,.73],[2.61,.73],[2.61,-2.61]].map(([x,z])=>[x,y,z])
  for(const k of sides)f.box(k*2.107,5.735,.401,1.006,.77,.658,ash)
  course(f,stone,path(5.35),profile(-.01).projection(.056).fillet(.041).projection(.029).fillet(.061)
    .astragal(.014).cavetto(.033,.051).fillet(.024).weather(.11,.024).points)
  course(f,stone,path(5.8),profile(-.01).projection(.043).fillet(.038).astragal(.012).projection(.04)
    .fillet(.075).ovolo(.048,.051).fillet(.036).cymaRecta(.071,.067).fillet(.029).points)
  course(f,new Color(lead),path(6.116),[[-.016,0],[.208,0],[.208,.036],[-.016,.052]])
  f.box(0,6.134,-1.28,5.204,.054,2.656,lead)
  const line=path(5.917)
  for(let i=1;i<line.length;i++){
    const [x,y,z]=line[i-1],[u,,v]=line[i],n=Math.round(Math.hypot(u-x,v-z)/.134)
    if(Math.abs(x)<.73&&Math.abs(u)<.73)continue
    const edge=face(f,x,z,Math.atan2(z-v,u-x))
    for(let j=0;j<n;j++)edge.box((j+.5)*Math.hypot(u-x,v-z)/n,y,.103,.072,.099,.081,pale)
  }
}

function tabernacle(f){
  const g=carving(f,{colour:pale,range:640})
  // The back curves inward behind the statue. Radial flutes run from
  // the shell's hinge to the scalloped edge of the hood.
  const spring=6.759
  f.box(0,6.783,-.173,1.498,1.346,.4,ash)
  const hood=shellNiche(f,{y:spring,z:.655,radius:.5,depth:.458,base:5.399,width:1.494,top:7.464,colour:pale})
  archivolt(f,hood,.64,.83)
  for(const k of sides){
    const x=k*.608
    f.box(x,6.047,.414,.217,1.46,.704,stone)
    f.box(x,6.45,.095,.28,.89,.171,stone)
    for(const y of [5.34,6.678,7.386]){
      const edge=y===7.386?.807:.141
      if(edge>.5&&k<0)continue
      const u=edge>.5?0:x
      course(f,pale,[[u-edge,y,.13],[u-edge,y,.777],[u+edge,y,.777],[u+edge,y,.13]],
        profile(-.009).projection(.034).fillet(.029).ovolo(.037,.045).fillet(.034).points)
    }
    cherub(f,{x,y:5.239,z:.744,size:.373,colour:stone})
    keystone(f,{x,y:7.289,z:.652,size:.354,colour:pale,mask:"face"})
  }
  revolve(f,stone,[[5.026,.18],[5.136,.282],[5.197,.298],[5.208,.354],[5.302,.388],[5.337,.425],[5.417,.425]],
    {z:.459,steps:8,caps:true,faceted:true})
  g.slab([[-.951,7.465],[.951,7.465],[0,8.024]],-.201,1.009)
  const rake=[[-.951,7.465],[0,8.024],[.951,7.465]]
  sweep(f,stone,rake.map(([x,y])=>[x,y,.776]),[[-.103,-.99],[-.103,.061],[.009,.061],[.009,-.99]],
    {up:[0,0,1],closed:true,caps:true})
  archivolt(f,rake,.838,.894)
  crownedBook(f,{y:7.786,z:.794,size:.577,colour:pale,lines:[['DOMI','MINA'],['NVS','TIO'],['ILLV','MEA']]})
  madonna(f)
}

export function southPorch(f){
  f.part('arch',{kind:'passage',x:0,y:2.606,width:3.07,height:4.758,spring:3.45})
  f.footprint(0,-1.265,5.22,2.69)
  f.box(0,porchFloor.height-.17,-1.265,porchFloor.width,.34,porchFloor.front-porchFloor.back,ash)
  passage(f)
  entablature(f)
  brokenPediment(f,{y:6.194,z:.938,halfWidth:2.626,rise:.747,eye:.995,radius:.293,depth:.827,
    fold:.295,opening:.708,colour:stone,cover:lead,dentils:5})
  for(const k of sides){
    const side=k<0?'west':'east'
    f.part(side+'-spiral',{kind:'column',x:k*2.092,y:3.276,width:.834,height:4.154})
    twist(f,k)
    f.part(side+'-scroll',{kind:'pediment',x:k*1.648,y:6.916,width:1.97,height:1.724})
    f.part(side+'-angel',{kind:'sculpture',x:k*1.368,y:7.28,z:.52,width:1.04,height:.93})
    seatedAngel(f,{x:k*1.368,y:7.526,z:.333,side:k,size:.819,colour:pale})
    seatedAngel(f,{x:k*1.133,y:5.191,z:.184,side:k,size:.547,colour:stone,spandrel:true})
  }
  f.part('virgin-and-child',{kind:'niche',x:0,y:6.817,width:1.82,height:3.4})
  f.part('madonna',{kind:'sculpture',x:0,y:6.284,z:.645,width:1.03,height:1.854})
  tabernacle(f)
}
