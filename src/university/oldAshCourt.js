import {face,pi,sides} from '../architecture/range.js'
import {column} from '../architecture/classical/orders.js'
import {entablature} from '../architecture/classical/portico.js'
import {material,reliefColour} from '../architecture/materials.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,samples} from '../architecture/geometry/surfaces.js'
import {blade,carving,flower,garland,ornamentBand,rosette} from '../architecture/ornament/relief.js'
import {armorialShield,crown,scroll} from '../architecture/ornament/heraldry.js'
import {wallOpening,openingContour} from '../architecture/masonry/deepOpening.js'
import {flights,stepLevel,stepWidth,threshold,width,depth,back} from './oldAshPlan.js'
import {stone,pale,trim,wall,lead,rim,light,doubleDoor,ledge,inset,segment,pediment,crownCourse} from './oldAshFabric.js'
import {vase} from './oldAshScreen.js'

const leaf='#516249',or='#c5a161',red='#884435',blue='#384c5d'
const sidescreen=material('rubble','#af9c7c')
const {sin,cos}=Math

// RCHME plan and Thomas, POX0259571. Two pairs on common dies, not a
// continuous colonnade. The projecting cornices stop short of one another
// and a single hollow arc spans the gap, the book on its underside.
function arms(f){
  const options={x:0,y:14.174,z:.294,size:.787}
  const ring=(rx,ry)=>samples(48,t=>[rx*sin(2*pi*t),ry*cos(2*pi*t),.147],true)
  const g=carving(f,{...options,colour:or})
  g.tube(ring(.579,.667),.069,{loop:true})
  g.tube(ring(.657,.743),.025,{loop:true})
  armorialShield(f,{...options,division:'quarterly',field:[blue,or,blue,blue],colour:or,
    charges:[{size:1,kind:a=>{
      // Stuart quarters. Reduce the smallest charges to their silhouettes.
      for(const k of sides){
        const quarter=a.child(k*.223,-k*.223,.012)
        for(const d of sides){
          const lions=quarter.child(d*.112,d*.112,0)
          lions.tint(red).block(0,0,0,.224,.224,.039)
          for(let j=-1;j<=1;j++)lions.block(0,j*.063,.039,.151,.026,.017)
          for(const [x,y] of [[0,-.049],[-.047,.046],[.047,.046]])
            quarter.child(d*.112+x,-d*.112+y,.02,.076)
              .slab([[0,.53],[.16,.109],[.43,.24],[.27,-.11],[.104,-.1],[.137,-.413],[-.137,-.413],
                [-.104,-.1],[-.27,-.11],[-.43,.24],[-.16,.109]],0,.154)
        }
      }
      a.tint(red).tube([[.129,.081,.023],[.295,.261,.023],[.248,.379,.023]],.062)
      a.tube([[-.379,-.095,.018],[-.139,-.088,.018],[-.232,-.395,.018],[-.379,-.095,.018]],.02)
      for(let j=0;j<3;j++)a.block(-.307+.045*j,-.175,.022,.011,.164,.022)
    }}]})
  crown(g.child(0,.652,.202,.742),{arches:true})
  g.tube([[0,1.119,.213],[0,1.339,.213]],.032)
  g.tube([[-.068,1.26,.213],[.068,1.26,.213]],.028)
  for(const k of sides)garland(f,{x:k*1.045,y:13.954,z:.287,width:1.187,drop:.206,count:8,colour:stone})
}

function university(f,y,z){
  const g=carving(f,{y,z,ceiling:true,size:.732,colour:leaf})
  g.oval(0,0,.054,.676,.836,.12,20)
  for(let j=0;j<24;j++){
    const t=j*pi/12
    blade(g.child(.581*sin(t),.754*cos(t),.153,.218,-t+.834),{veins:false,lobes:2})
  }
  g.tint(blue).slab([[-.46,.531],[.46,.531],[.438,-.273],[.313,-.444],[0,-.581],
    [-.313,-.444],[-.438,-.273]],.107,.088,.021)
  for(const [x,v] of [[-.21,.299],[.21,.299],[0,-.376]]){
    g.tint(or).child(x,v,.194,.216).slab([[-.486,-.21],[.486,-.21],[.571,.297],[.262,.086],
      [0,.366],[-.262,.086],[-.571,.297]],0,.08,.021)
  }
  for(const k of sides){
    g.tint(or).slab([[0,-.207],[.324*k,-.242],[.324*k,.164],[0,.193]],.187,.07,.008)
    g.tint('#ddd0ae').slab([[0,-.16],[.26*k,-.199],[.26*k,.113],[0,.15]],.25,.035)
    for(let i=-1;i<=1;i++)g.tint(blue).block(k*.125,-.019+i*.076,.28,.146,.011,.008)
  }
}

// Fruit and shell pendants occupy the panels between the upper light
// and the angle pilasters. Dress each shell on converging radial ribs.
function shell(g){
  const rib=(u,t)=>{
    const a=2.18*(u-.5),v=.018+t*(.687+.023*cos(18*pi*u))
    return [v*sin(a),v*cos(a),.033+.139*sin(pi*t)+.034*t*cos(18*pi*u)]
  }
  g.skin(samples(11,t=>samples(36,u=>rib(u,t))))
  for(let j=0;j<=9;j++)g.tube(samples(8,t=>rib(j/9,t)),.019,{scale:t=>.253+.779*t})
  g.oval(0,0,0,.149,.108,.116)
}
function pendant(f,x,k){
  f.box(x,10.784,.128,1.043,4.337,.289,trim)
  inset(f,x,8.953,.788,3.749,.273)
  const g=carving(f,{x,y:12.261,z:.277,colour:pale})
  g.tube(samples(19,t=>[k*.094*sin(3*pi*t),-3.099*t,.057]),.046)
  for(let i=0;i<8;i++){
    const d=(i%2?1:-1)*k,y=-.41*i,u=d*.083
    const a=g.child(u,y,.071)
    for(const sign of sides)blade(a.child(0,0,0,.386,sign*1.96),{lobes:3,curl:.29})
    if(i===1||i===6)shell(a.child(0,-.205,.053,.477))
    else if(i===3||i===7)flower(a.child(0,-.059,.176,.338),7)
    else{
      a.oval(-d*.069,.059,.171,.162,.191,.146,12)
      for(let j=0;j<5;j++)a.oval(.079*sin(2*pi*j/5),-.087+.065*cos(2*pi*j/5),.294,.055,.06,.051,7)
    }
  }
}

function canopy(f){
  const y=7.433,r=3.152,rise=1.179,z=1.754
  const path=segment(r,rise,48).map(([x,v])=>[x,y+v,z])
  // The cove is open beneath. The first return is the soffit, the
  // last the rebated groove for the lead. Carry both back to the wall.
  rim(f,path,[[0,-z],[0,-.204],[.022,-.204],[.022,-.105],[.055,-.09],
    [.09,-.083],[.09,-.03],[.108,-.022],[.113,.041],[.195,.041],
    [.207,.015],[.25,.056],[.281,.063],[.287,-z]],pale)
  rim(f,path,[[.279,-z],[.279,.082],[.29,.089],[.303,.08],[.303,-z]],reliefColour(lead))
  // Return the haunches into the two horizontal beds.
  for(const k of sides){
    const end=path.slice(-5).map(([x,v])=>[k*x,v])
    end.push([end[0][0],y])
    loft(f,stone,[.101,z-.135].map(d=>end.map(([u,v])=>[u,v,d])),{smooth:false,caps:true})
  }
  const curve=segment(r,rise,26)
  for(const [i,[x,v]] of curve.entries()){
    const rot=Math.atan2(-x,(r*r-rise*rise)/(2*rise)+v)
    f.box(x,y+v+.006,z-.055,.088,.089,.173,trim,0,rot)
    if(i%2)rosette(f,{x,y:y+v-.046,z:z-.056,ceiling:true,size:.081,colour:stone})
  }
  const dentils=segment(r,rise,58)
  for(const [x,v] of dentils)f.box(x,y+v-.036,z-.287,.059,.099,.083,wall,0,
    Math.atan2(-x,(r*r-rise*rise)/(2*rise)+v))
  university(f,y+rise-.003,.954)
}

function brokenScroll(f){
  // The little pediment inside the great one breaks at Halton's arms.
  ornamentBand(f,{kind:'egg',count:21,width:1.986,y:5.685,z:.101,height:.112,depth:.079,colour:pale})
  ledge(f,0,5.737,2.108,.011)
  const g=carving(f,{z:.033,y:5.919,colour:stone})
  for(const k of sides){
    g.slab([[k*.213,0],[k*1.01,0],[k*.635,.307],[k*.441,.353],[k*.274,.294]],0,.113,.008)
    scroll(g.child(k*.473,.189,.102,.883,k*.22),{side:k})
    g.tube([[k*.969,.016,.167],[k*.601,.344,.19],[k*.452,.381,.196]],.035)
  }
  armorialShield(f,{size:.393,y:6.128,z:.089,colour:or,field:red})
  for(const k of sides)blade(g.child(.175*k,.081,.107,.275,-k*.395),{curl:.235})
}

function order(f){
  const base=1.066,bearing=6.301,amount=7.433-bearing
  entablature(f,{width:depth,y:bearing,height:amount,depth:.14,colour:pale,dentils:.106,modillions:.211})
  for(const k of sides){
    const x=k*2.337
    f.box(x,.151,.502,1.517,1.788,1.298,wall)
    f.box(x,.621,.513,1.571,.087,1.318,trim)
    f.box(x,1.015,.516,1.588,.102,1.349,trim)
    for(const u of [1.974,2.7]){
      column(f,{x:k*u,y:base,z:.796,height:bearing-base,order:'corinthian',
        radius:.242,ratio:.869,drums:4,colour:stone,trim:pale})
      // Back responds seen between the paired shafts.
      column(f,{x:k*u,y:base,z:-.012,height:bearing-base,order:'corinthian',
        radius:.205,ratio:.869,drums:4,colour:stone,trim:pale})
    }
    f.obstacle(x,.583,1.572,1.18)
    const front=face(f,x,0)
    f.box(x,bearing+amount/2,.542,1.426,amount,1.085,wall)
    const path=[[-.699,bearing,.102],[-.699,bearing,1.041],[.699,bearing,1.041],[.699,bearing,.102]]
    entablature(front,{path,height:amount,depth:.105,colour:pale,dentils:.093,modillions:.178})
    garland(front,{y:6.941,z:1.068,width:1.301,drop:.175,count:10,colour:stone})
    ornamentBand(front,{kind:'egg',count:17,width:1.544,y:6.64,z:1.182,height:.089,depth:.073,colour:stone})
    for(const d of sides){
      const flank=face(front,d*.833,.578,d*pi/2)
      garland(flank,{y:6.932,z:-.084,width:.816,drop:.153,count:7,colour:stone})
      ornamentBand(flank,{kind:'egg',count:11,width:.889,y:6.64,z:0,height:.093,depth:.07,colour:pale})
    }
  }
  canopy(f)
}

function steps(f,stair,id){
  const {head,foot,count}=stair,going=(foot-head)/count
  for(let i=0;i<count;i++){
    const y=stepLevel(stair,i)-f.datum,z=foot-i*going,r=stepWidth(stair,i)
    const w=2*r
    f.box(0,(y-.623)/2,z-going/2,w,y+.495,going,wall)
    const nosing=profile(-going,-.064).projection(going+.012).ovolo(.012,.015)
      .fillet(.03).weather(.012,.017).weather(going+.012,.002)
    course(f,pale,[[-r,y,z],[r,y,z]],nosing.points)
    if(i>=3&&i<6)for(const k of sides)f.obstacle(k*r,z-going/2,.019,going)
  }
  f.part(id,{kind:'stairs',x:0,y:threshold/2,z:(foot+head)/2,width:2*stepWidth(stair,0),
    height:threshold,depth:foot-head,count})
}

export function courtFront(f,door){
  const recess=1.354
  f.aperture({width:2.674,base:-1.12,top:6.304,part:'portico'})
  for(const k of sides){
    f.box(k*1.472,2.599,-recess/2,.27,7.431,recess,wall)
    const x=k*(depth/2-.649)
    for(const [b,t] of [[.672,6.299],[7.447,13.278]]){
      f.box(x,(b+t)/2,.046,1.264,t-b,.15,trim)
      inset(f,x,b+.274,.878,t-b-.549,.121)
    }
    f.box(x,-.111,.065,1.298,1.659,.211,wall)
    ledge(f,x,.535,1.337,.09)
    pendant(f,2.098*k,k)
  }
  f.box(0,6.412,-recess/2,2.671,.221,recess,trim)
  doubleDoor(door,'panelled-door',1.737,threshold,2.564,-.113)
  brokenScroll(door)
  light(f,'portico-light',0,8.945,1.974,3.51)
  ledge(f,0,13.241,6.084,.176,crownCourse)
  pediment(f,0,13.655,.284,5.82,1.121,false)
  arms(f)
  order(f)
  steps(f,flights[0],'main-flight')
}

function pier(f,x,y,z){
  f.box(x,1.881,z,.609,5.053,.638,wall)
  f.box(x,.146,z,.788,1.428,.788,trim)
  f.box(x,y-.016,z,.838,.122,.821,trim)
  vase(f,x,y+.045,z)
}

// The line of the old city wall encloses the raised strip on the south.
// A visitor approaching from Broad sees the entire side stair through
// the round head. The 20th-century lift beside the portico is omitted.
export function gardenWall(f,p){
  const edge=width/2-.169,last=back+3.344,axis=flights[1].axis
  const g=face(f,-edge,axis,-pi/2),h=4.311,open=1.565,r=open/2,spring=2.741
  const arc=openingContour({width:open,sill:-.81,head:spring+r,rise:r,steps:23})
  wallOpening(face(g,0,.228),{width:2.464,base:-.81,top:h,depth:.456,front:wall,back:wall,lining:pale,
    layers:[{depth:0,cut:arc},{depth:.456,cut:arc}]})
  for(const k of sides){
    g.obstacle(k*(2.464+open)/4,0,(2.464-open)/2,.457)
    const pf=face(g,0,k*.228,k>0?0:pi)
    rim(pf,arc.map(([x,y])=>[x,y,0]),[[0,-.012],[0,.022],[.018,.032],[.028,.07],
      [.055,.085],[.076,.09],[.076,.103],[.125,.103],[.142,.089],[.173,.089],[.185,.12],[.207,.12],[.207,-.016]])
    for(const d of sides)pf.box(d*.974,spring,.032,.426,.096,.241,trim)
  }
  for(const [a,b] of [[-last,axis-1.232],[axis+1.232,-depth]]){
    const foot=face(f,-edge,(a+b)/2,-pi/2)
    foot.box(0,1.798,0,b-a,5.026,.449,sidescreen)
    foot.obstacle(0,0,b-a,.45)
    ledge(foot,0,.871,b-a,.111)
  }
  const ledgeLine=face(f,-edge,-(last+depth)/2,-pi/2)
  ledge(ledgeLine,0,h-.273,last-depth,.062,crownCourse)
  for(const z of [-last+.223,-15.951,axis-r-.523,axis+r+.523,-depth-.35])pier(f,-edge,h+.102,z)
  // Return the enclosure to the line of the city wall.
  const widthEnd=edge+flights[1].wall
  f.box(-edge+widthEnd/2,.502,-last,widthEnd,3.502,.394,wall)
  f.obstacle(-edge+widthEnd/2,-last,widthEnd,.394)
  for(const k of sides){
    const side=face(p,k*.907,1.51,k*pi/2)
    const high=threshold+.737,low=stepLevel(flights[1],4)-p.datum+.737
    const path=[[-1.516*k,high,0],[1.516*k,low,0]]
    const section=[[0,-.07],[.112,-.07],[.135,-.032],[.135,0],[-.135,0],[-.135,-.032],[-.112,-.07]]
    course(side,pale,path,section)
    loft(side,stone,[-.105,.105].map(z=>[[-1.516*k,-.361,z],[-1.516*k,high-.056,z],[1.516*k,low-.056,z],
      [1.516*k,-.361,z]]),{smooth:false,caps:true})
    p.obstacle(k*.907,1.517,.227,3.034)
  }
  doubleDoor(p,'garden-door',1.445,threshold,2.309,-.143)
  steps(p,flights[1],'garden-flight')
}
