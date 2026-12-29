import {Float32BufferAttribute,Mesh,MeshLambertMaterial,PlaneGeometry} from 'three'
import {booking,tread,landing,rise,front} from './gwrApproachLevels.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {deckMetal,setts} from '../../landscape/sett.js'
import {mitres,layFlag} from '../../survey/streetProfile.js'
import {stationDrive} from '../../survey/canalSurvey.js'
import {tree} from '../../landscape/trees.js'
import {angle,world} from '../../survey/southRoads.js'
import {lamp} from '../central/pavement.js'
import {cabShelter,shelterEnds} from './gwrCabShelter.js'

// Oxford c.1907. OS Jericho and Osney insets: dotted walks stop at the
// gates. Set both gate posts and foot gates off the cab circuit bend.
// POX0145291 (1945) retains the iron fence, standard and rising drive.
// The precise swing of the leaves and flag joints are inferred.
const pi=Math.PI,iron='#343d39',paint='#40554c',sand='#bcaa90',edge='#a79a85'
const timber='#69503c',brass='#b79960',sides=[-1,1]
const base=material('brick','#764538')
const cast=material('iron','#373a34'),dark=material('iron','#2a2b28')
const coping=material('weatheredAshlar','#bbad93')
const board=stockSection('gwr-cross-board',[[-.5,-.5],[.5,-.5],[.5,.416],[.478,.5],[-.478,.5],[-.5,.416]])
const boards=['#78644f','#836c57','#856e55','#75624c'].map(t=>board(material('wood',t)))
const flag=stockSection('gwr-flag',[[-.5,-.5],[.5,-.5],[.5,.447],[.491,.5],[-.491,.5],[-.5,.447]])
const flags=['#b9ad98','#baac97','#afa38f','#b3a78f'].map(t=>flag(material('weatheredAshlar',t)))
const treadStone=stockSection('gwr-tread',[[-.5,-.5],[.366,-.5],[.387,-.379],[.408,-.379],
  [.417,-.5],[.478,-.5],[.5,-.34],[.5,.337],[.492,.449],[.468,.5],[-.5,.5]])
const gate=4,normals=mitres(stationDrive)
function margin(i,d){
  const [a,b]=stationDrive[i],[x,z]=normals[i]
  return [a+x*d,b+z*d]
}
export function standard(s,a,b){
  const f=placed(s.level(a,b),a,b,0,0)
  f.box(0,.015,0,.55,.24,.55,flag(coping))
  f.cyl(0,.219,0,.173,.232,.166,cast,8)
  f.cyl(0,.153,0,.246,.246,.036,dark,12)
  // The blow-off and service cock are behind a small hinged door on
  // the shaft. Leave the casting seam visible round the flush leaf.
  const g=retain(f,'gwr-standard')
  g.box(0,.628,.136,.148,.299,.033,dark,0,0,-.057)
  g.box(0,.628,.149,.135,.281,.021,material('paint',paint),0,0,-.057)
  g.cyl(.042,.642,.164,.012,.012,.015,brass,12,0,pi/2)
  g.box(.042,.64,.173,.004,.012,.003,dark)
  for(const k of sides){
    g.cyl(-.07,.632+.091*k,.155-.005*k,.009,.009,.048,cast,10)
    for(const j of sides){
      g.cyl(k*.183,.138,j*.183,.023,.023,.008,cast,14)
      g.cyl(k*.183,.149,j*.183,.014,.014,.016,dark,6)
      g.cyl(k*.183,.161,j*.183,.008,.008,.007,cast,10)
    }
  }
  g.cyl(0,3.198,0,.022,.022,.92,cast,12,pi/2)
  for(const k of sides){
    g.ball(k*.46,3.198,0,.042,.042,.042,brass)
    g.cyl(k*.414,3.198,0,.031,.031,.017,cast,10,pi/2)
    g.beam(k*.044,2.985,0,k*.247,3.187,0,.019,cast)
    g.cyl(0,3.169+k*.034,0,.07,.07,.021,cast,16)
  }
  lamp([a,b],.133,paint)
}

// Oxford Archaeology's 2023 watching brief records spearheads at
// Becket Street and a Barlow rail reused as a gatepost.
export function paling(s,line,h=1.31,spears=false){
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[A,B]=line[j],w=Math.hypot(A-a,B-b)
    const f=placed(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
    f.block(0,0,w,.19,false)
    f.box(0,-.09,0,w,.49,.28,base)
    const beds=Math.ceil(w/1.65)
    for(let i=0;i<beds;i++)f.box(w*((i+.5)/beds-.5),.166,0,w/beds-.005,.092,.328,flag(coping))
    const run=retain(f,'gwr-boundary')
    const n=Math.ceil(w/(spears?.195:.253))
    for(let i=0;i<n;i++){
      const x=w*(i/n-.5),post=i%10
      run.box(x,h/2+.086,0,post?.026:.071,h-.148,post?.031:.071,cast)
      if(spears)run.cyl(x,h+.077,0,.004,.057,.159,cast,4)
      if(!post){
        run.box(x,.244,0,.094,.084,.101,dark)
        run.box(x,h-.015,0,.096,.032,.096,dark)
        run.cyl(x,h+.023,0,.025,.069,.048,cast,4,0,0,pi/4)
        for(const j of sides)for(const y of [.359,h-.188]){
          run.box(x,y,j*.037,.125,.078,.019,dark)
          run.ball(x,y,j*.048,.011,.011,.008,cast)
        }
      }
    }
    for(const y of [.359,h-.188])run.box(0,y,0,w+.035,.047,.073,paint)
  }
}

function ironwork(leaf,length,k){
  const gunmetal=material('brass','#96764c')
  for(const y of [.266,1.47]){
    // The eye turns between the two shoulders of the pintle.
    for(const j of sides){
      leaf.cyl(0,y+.098*j,-.005,.043,.043,.023,dark,12)
      leaf.box(0,y+.098*j,.054,.052,.027,.111,cast)
    }
    leaf.cyl(0,y+.118,-.005,.025,.025,.022,gunmetal,12)
    for(let i=0;i<4;i++){
      const z=-.124-i*.165
      leaf.cyl(.074*k,y,z,.019,.019,.014,dark,12,pi/2)
      leaf.cyl(.086*k,y,z,.012,.012,.012,gunmetal,6,pi/2)
      leaf.ball(-.055*k,y,z,.015,.015,.009,cast)
    }
  }
  for(const j of sides){
    // Forked shoe under the toe stile. The axle bears through both
    // cheek plates, with one cotter proud on the outside.
    const x=j*.043,z=.164-length
    leaf.box(x,.178,z,.019,.176,.086,cast)
    leaf.cyl(x,.126,z,.034,.034,.022,cast,12,pi/2)
    leaf.cyl(x*1.38,.126,z,.019,.019,.018,gunmetal,6,pi/2)
  }
  const x=.089*k,z=.049-length
  for(const y of [.423,.862]){
    leaf.box(k*.068,y,z,.046,.049,.069,cast)
    leaf.cyl(x,y,z,.028,.028,.064,dark,10)
  }
  leaf.cyl(x,.623,z,.012,.012,.844,cast,10)
  leaf.box(x,1.032,z+.079,.024,.023,.168,cast)
  leaf.cyl(x,.984,z+.149,.017,.017,.111,gunmetal,12)
  leaf.ball(x,.923,z+.149,.018,.018,.018,dark)
}

function gatepost(g,x,railPost){
  const post=placed(g,x,0,0,0)
  post.block(0,0,.24,.29,false)
  if(railPost){
    post.box(0,1.065,0,.091,2.29,.107,iron)
    for(const k of sides){
      post.box(k*.075,1.065,-.065,.145,2.29,.034,iron,k*.614)
      post.box(k*.156,1.065,-.103,.079,2.29,.037,iron)
    }
  }else{
    post.box(0,1.012,0,.203,2.222,.203,paint)
    for(const y of [.13,1.83,2.067])post.box(0,y,0,.259,.096,.259,iron)
    post.cyl(0,2.176,0,.09,.171,.167,iron,4,0,0,pi/4)
    post.ball(0,2.306,0,.092,.113,.092,brass)
  }
}

export function gateway(s,from,to,kind='drive'){
  const barlow=kind==='weighbridge'
  const [a,b]=from,[A,B]=to,w=Math.hypot(b-B,a-A)
  const frame=placed(s.level((a+A)/2,(b+B)/2),(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
  for(const k of sides){
    gatepost(frame,k*w/2,barlow)
    const l=w*.487
    // Throw the dock leaves right back against the fence. A
    // quarter-turn alone would put the toe over the siding.
    const swing=kind==='dock'?-k*(pi/2-.053):barlow?(k<0?-.638:-.332):k*.064
    const leaf=retain(placed(frame,k*w/2,-.147,swing,0),'gwr-gate')
    leaf.block(0,-l/2,.137,l,false)
    for(const j of [0,1])leaf.box(0,.964,-j*l,.11,1.64,.111,paint)
    for(const y of [.266,1.47]){
      leaf.box(0,y,-l/2,.103,.137,l,paint)
      leaf.cyl(0,y,-.005,.086,.086,.165,iron,8)
      leaf.box(k*.062,y,-.353,.034,.077,.654,iron)
    }
    leaf.beam(0,.29,-.047,0,1.47,-l,.079,paint)
    const n=Math.ceil(l/.188)
    for(let j=1;j<n;j++){
      leaf.box(0,.964,-l*j/n,.043,1.424,.037,iron)
      leaf.cyl(0,1.73,-l*j/n,.006,.058,.165,iron,4)
    }
    leaf.cyl(0,.126,-l+.164,.126,.126,.055,iron,24,pi/2)
    if(kind==='drive')ironwork(leaf,l,k)
  }
}

function walk(s,i,k){
  const [x,z]=margin(i,k*3.9),[X,Z]=margin(i-1,k*3.9),yaw=Math.atan2(z-Z,X-x)
  const f=placed(s,(x+X)/2,(z+Z)/2,yaw,0),l=Math.hypot(X-x,Z-z),n=Math.ceil(l/1.42)
  // A separate kerb and a broken joint between the two courses. Take
  // the cut flags at the ends, never a sliver in the middle of a run.
  for(let j=0;j<n;j++){
    const u=l*((j+.5)/n-.5)
    f.box(u,-.035,k*.744,l/n-.005,.25,.192,flag(coping))
    f.box(u,-.009,k*.276,l/n-.006,.198,.736,flags[(i+j)%4])
  }
  for(let j=0;j<=n;j++){
    const u=l*(Math.max(0,j-.5)/n-.5),v=l*(Math.min(n,j+.5)/n-.5)
    f.box((u+v)/2,-.009,-k*.468,v-u-.006,.198,.736,flags[(2*i+j)%4])
  }
  layFlag(...world((x+X)/2,(z+Z)/2),yaw-angle,l,1.68,k,stationDrive)
}

function boardwalk(p,k){
  const f=placed(p,k*front(k),booking,k*pi/2,0)
  // Taunt POX0089686 (1897): the narrow dark divisions run out from
  // the wall. Nail the ends to the outer bearers. Break the two long
  // edge members at different joints, clear of the public stair.
  const l=65,mid=k*2,n=432,step=l/n
  f.box(mid,-.059,1.348,l,.276,2.634,timber)
  for(const z of [.112,.931,1.751,2.578])f.box(mid,.032,z,l,.106,.104,'#4c382d')
  for(let i=0;i<n;i++){
    const x=mid+(i+.5)*step-l/2
    const start=Math.abs(x)<2.25?landing+3*tread+.021:.022
    f.box(x,.1075,(2.682+start)/2,2.682-start,.045,step-.005,boards[(i+Math.floor(i/7))%4],pi/2)
    for(const z of [.112,2.578])if(z>start)
      for(const j of sides)f.cyl(x+.041*j,.13,z,.0055,.0055,.002,cast,6)
  }
  for(let i=0;i<14;i++){
    const a=mid+(i/14-.5)*l
    f.box(a+l/28,.014,2.692,l/14-.005,.214,.049,material('wood','#553f2f'))
    for(let j=0;j<7;j++)f.cyl(a+(j+.5)*l/98,.077,2.719,.011,.011,.011,cast,8,0,pi/2)
  }
  for(let i=0;i<4;i++){
    const depth=i?tread:landing,z=i?landing+(i-.5)*tread:landing/2
    const top=.77-rise*i
    f.box(0,(top-.035)/2,z,4.491,top-.123,depth,edge)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*1.125
      f.box(x,top-.048,z+.013,1.121,.096,depth+.026,treadStone(j%2?coping:sand))
      f.box(x,top-.136,z+depth/2,1.121,.08,.017,coping)
    }
  }
}

// A pale, rolled court in Taunt's photograph. Bed harder pitched
// stone under the standing horses. The two darker lines are the tyre
// tracks, faint on the setts and broader on the grit of the drive.
function surface(f,x,z,width,length,top,standing=false){
  const road=new PlaneGeometry(width,length,Math.ceil(width/.146),Math.ceil(length/.637))
  road.rotateX(-pi/2)
  const {position,uv}=road.attributes,colours=[]
  for(let i=0;i<position.count;i++){
    const a=position.getX(i),b=position.getZ(i)
    const edge=Math.min(1,(width/2-Math.abs(a))/.48)
    const line=standing?a:a+x-(x>0?31.55:-29.7)+.09*Math.cos(.51*b)
    const wear=Math.max(0,1-Math.abs(Math.abs(line)-.85)/(standing?.181:.362))
    const tint=(standing?.8:1.166)*(.85+.15*edge-.129*wear+.03*Math.cos(b*1.6+a))
    colours.push(tint*1.041,tint,tint*.91)
    uv.setXY(i,a/4,b/4)
    position.setXYZ(i,a+x,top-.007*wear-.008*(1-edge),b+z)
  }
  road.setAttribute('color',new Float32BufferAttribute(colours,3))
  road.computeVertexNormals()
  const plane=new Mesh(road,new MeshLambertMaterial({map:standing?setts():deckMetal(),vertexColors:true}))
  plane.receiveShadow=true
  f.add(plane)
}

function gully(f){
  // Recess the bars below the paving edge. Leave the slots dark and
  // the end webs carrying on the rebated frame, clear of the wheel.
  const g=retain(f,'gully')
  g.box(0,.041,0,.291,.017,.607,'#252422')
  for(const j of sides){
    g.box(j*.139,.059,0,.019,.033,.609,cast)
    g.box(0,.059,j*.298,.261,.033,.015,cast)
    for(const k of sides)g.cyl(j*.137,.077,k*.264,.007,.007,.005,dark,6)
  }
  for(let j=-5;j<=5;j++)g.box(0,.062,j*.052,.266,.026,.022,cast)
}

function cabCourt(s,p){
  const apron=placed(s,...p.survey(0,0),Math.atan(.196),0)
  // Leave the turning head north of the last cab. Horses and cabs
  // belong to the traffic service, 5.8 m east of the drive.
  surface(apron,31.35,151.5,17.9,114,.027)
  surface(apron,-27.97,154,17.8,108,.027)
  for(const k of sides)boardwalk(p,k)
  for(const i of [123,158,187]){
    standard(s,...p.survey(39.4,i))
    standard(s,...p.survey(-34.24,i-2))
  }
  surface(apron,37.33,154,3.06,42,.052,true)
  const gullies=[137,154,171]
  for(const v of gullies)gully(placed(apron,38.906,v,0,0))
  let a=133
  for(const v of [...gullies,175.305]){
    const b=v-.305,n=Math.ceil((b-a)/1.235),step=(b-a)/n
    for(let i=0;i<n;i++)
      apron.box(38.906,.022,a+step*(i+.5),step-.005,.109,.28,flag(coping),pi/2)
    a=v+.305
  }
  cabShelter(p)
  paling(s,[p.survey(40.25,97),p.survey(40.25,shelterEnds[0])])
  paling(s,[p.survey(40.25,shelterEnds[1]),p.survey(40.25,172),p.survey(40.1,194),[-491,201]])
  // Cripley Road approach to the Down side and mapped horse trough.
  const drive=[[-584,240],[-580,214],[-577,193],[-576,160],[-577,130]]
  for(let i=1;i<drive.length;i++){
    const [a,b]=drive[i-1],[A,B]=drive[i]
    s.box((a+A)/2,-.05,(b+B)/2,Math.hypot(A-a,B-b)+1,.16,8.6,'#a79276',Math.atan2(b-B,A-a))
  }
  const tub=placed(s.level(-581.2,234.6),-581.2,234.6,.21,0)
  tub.block(0,0,.89,3.35,false)
  for(const k of sides){
    tub.box(0,.339,1.02*k,.71,.729,.5,edge)
    tub.box(.395*k,.871,0,.129,.549,3.28,sand)
    tub.box(0,.871,k*1.57,.723,.549,.149,sand)
  }
  tub.box(0,.719,0,.721,.216,3.11,'#596562')
}

export function approach(s,p){
  cabCourt(s,p)
  // Finish the flags against the forecourt, clear of the turning head.
  for(let i=2;i<=9;i++)for(const k of sides)walk(s,i,k)
  gateway(s,margin(gate,-2.94),margin(gate,2.94))
  const west=margin(gate,-5.16),east=margin(gate,5.16)
  for(const [a,b] of [west,east])standard(s,a,b)
  paling(s,[[-505.2,208],west,[-484.8,232],[-475.8,238.16],[-480.12,239],[-507.72,239.84]])
  paling(s,[east,[-477,220],[-468,224],[-460,226],[-453,227]])
  for(const [a,b,h] of [[-502,220,9],[-497,232,10],[-488,234.4,7],[-504.7,235,7],
    [-565,210,9],[-567,219,9],[-557,229,11],[-546,236,8],[-563,232,10]])
    tree(s,a,b,h,1897)
  paling(s,[[-554,203],[-573,205],[-574,225],[-569,236],[-562,240],[-545,241]])
  standard(s,-473.5,239.62)
  standard(s,-583,229)
}
