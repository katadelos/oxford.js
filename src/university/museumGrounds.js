import {parcel,surface,path,oval,gravel} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {tree,standard} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'
import {material,reliefColour} from '../architecture/materials.js'
import {sweep,samples,revolve} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {shrubbery} from './parksPlanting.js'

const iron=material('iron','#383c37'),stone=material('ashlar','#c4af8f')
const band=material('iron','#50514a')
const rails=[.291,.732,1.172]
const section=samples(10,t=>[.018*Math.cos(2*pi*t),.018*Math.sin(2*pi*t)],true)
const cap=profile(-.04,-.181).projection(.052).ovolo(.046,.049).fillet(.017).projection(.025)
  .drip(.019,.009).projection(.032).fillet(.061).weather(.138,.064).points

// The early museum view POX0070172 has long horizontal rails.
// Keep the posts plumb and run the bars through the collars at each
// change of level. Post sections and gate fittings are interpretive.
function railing(s,line){
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[X,Z]=line[j],d=Math.hypot(X-x,Z-z)
    const p=placed(s.level(x,z),x,z,Math.atan2(z-Z,X-x),0)
    const n=Math.ceil(d/2.39),stations=[]
    for(let i=0;i<=n;i++){
      const u=i*d/n,y=groundLevel(p,u,0)
      stations.push([u,y])
      if(i===0&&j>1)continue
      p.cyl(u,y+.528,0,.033,.042,1.593,iron,10)
      p.cyl(u,y+.107,0,.051,.066,.211,band,10)
      for(const a of rails){
        p.cyl(u,y+a,0,.049,.049,.088,band,10)
        p.cyl(u,y+a,.048,.009,.009,.014,iron,8,0,pi/2)
      }
      revolve(p,reliefColour(band),[[1.302,.034],[1.315,.048],[1.332,.048],[1.343,.029],
        [1.387,.055],[1.41,.049],[1.449,.006]].map(([v,r])=>[v+y,r]),{x:u,steps:10,caps:true,range:270})
    }
    for(const h of rails)sweep(p,reliefColour(iron),stations.map(([u,y])=>[u,y+h,0]),section,
      {closed:true,smooth:true,range:460,caps:true})
    p.obstacle(d/2,0,d,.085)
  }
}

function entrance(s,[x,z],[X,Z]){
  const a=Math.atan2(z-Z,X-x)
  for(const k of sides){
    const u=k<0?x:X,v=k<0?z:Z
    const p=placed(s.level(u,v),u,v,a,0)
    p.box(0,.746,0,.604,2.296,.604,stone)
    p.box(0,.024,0,.758,.392,.758,stone)
    const corners=y=>[[-.302,y,.302],[.302,y,.302],[.302,y,-.302],[-.302,y,-.302]]
    for(const y of [.395,1.987])course(p,reliefColour(stone),corners(y),cap,{loop:true,caps:false})
    for(let j=0;j<5;j++)p.box(0,.543+j*.255,0,.614,.248,.614,stone)
    p.box(0,2.041,0,.654,.115,.654,stone)
    p.cyl(0,2.126,0,.112,.189,.094,stone,18)
    p.ball(0,2.386,0,.238,.238,.238,stone)
    p.obstacle(0,0,.716,.716)
    // The leaves fold back inside, clear of the double drive.
    const leaf=face(p,-k*.272,-.395,pi/2)
    const width=Math.hypot(X-x,Z-z)/2-.383
    for(const q of [0,width])leaf.box(q,.825,0,.054,1.414,.059,iron)
    for(const h of [.211,.716,1.337]){
      leaf.box(width/2,h,0,width,.049,.041,iron)
      leaf.cyl(0,h,0,.043,.043,.121,band,12)
      leaf.box(-.078,h,0,.133,.048,.062,iron)
    }
    const n=Math.ceil(width/.153)
    for(let i=1;i<n;i++){
      const pos=width*i/n
      leaf.box(pos,.824,0,.021,1.219,.019,iron)
      leaf.ball(pos,1.453,0,.023,.041,.023,iron)
    }
    leaf.obstacle(width/2,0,width,.079)
  }
}

// Outside each drive the ground is longer grass. Low banks gather
// beneath the trees, widening towards the laboratories. Keep a window
// across the lawn opposite Keble. OS north and Taunt POX0144030–31,
// species, crown spread and 1914 understory estimated.
function borders(s){
  const north=[395,-428],n=[397,-423],south=[416,-369],q=[418.17,-363.54]
  railing(s,[[386,-456],north])
  railing(s,[n,[406,-397],south])
  // Before the later library wing there is room for a little lawn
  // against Jackson's west windows. Return the Park rail to the
  // projecting pavilion. The planting and last length are inferred.
  const turn=[436.42,-323.61],corner=[446.92,-327.71]
  railing(s,[q,[426.47,-343.18],[434.3,-323.11],turn,corner])
  entrance(s,north,n)
  entrance(s,south,q)
  const turf={colour:'#78884b',height:.113}
  parcel([[386,-456],[403,-450],[434,-447],[428,-436],[417,-438],north],turf)
  parcel([n,[417,-433],[430,-429],[441,-410],[450,-393],[440,-381],[428,-373],south],turf)
  parcel([q,[438,-373],[451,-365],[454,-333],turn],turf)
  parcel([turn,corner,[442.61,-339.64],[437.54,-342.82],[429.34,-335.78],[434.3,-323.11]],
    {colour:'#81914e',height:.052,priority:1})
  shrubbery(s,[444.87,-330.08],[442.38,-337.54],1.12,1.043)
  shrubbery(s,[439.09,-324.74],[442.02,-326.26],.87,.795)
  for(const [a,b,h,kind] of [
    [386.64,-473.11,14.6,'elm'],[389.63,-461.1,16.1,'lime'],[392.6,-450.8,15.33,'plane'],
    [396.9,-440.5,13.1,'lime'],[397.33,-434.52,9.38,'holly'],[404.7,-444.29,12.9,'beech'],
    [417.43,-446.61,12.6,'elm'],[427.19,-444.87,11.4,'pine'],
    [401.03,-419.66,13.1,'lime'],[404.04,-410.78,15.64,'elm'],[405.68,-404.14,10.07,'maple'],
    [410.42,-395.22,13.88,'plane'],[415.19,-386.48,11.4,'lime'],[418.49,-376.78,13.6,'elm'],
    [422.45,-360.46,14.12,'lime'],[425.21,-352.35,15.43,'beech'],[429.47,-343.43,13.22,'lime'],
    [434.32,-332.38,14.56,'elm'],[440.94,-330.36,9.77,'holly'],[436.44,-353.42,12.81,'maple'],
    [447.6,-361.84,11.76,'ash'],[453.38,-382.2,12.39,'birch'],[459.91,-374.42,10.7,'pine'],
    [462.17,-369.81,12.6,'maple'],[467.64,-383.27,10.63,'lime']
  ])standard(s,a,b,h,kind)
  shrubbery(s,[387.1,-471.06],[394.41,-442.22],2.28,2.97)
  shrubbery(s,[397.24,-439.88],[399.08,-432.28],1.49,2.22)
  shrubbery(s,[404.81,-442.47],[417.97,-443.78],2.75,3.02)
  shrubbery(s,[400.75,-419.88],[405.31,-406.12],1.46,1.71)
  shrubbery(s,[412.63,-390.18],[417.84,-375.61],2.07,1.87)
  shrubbery(s,[421.89,-361.74],[429.62,-342.57],1.95,2.73)
  shrubbery(s,[433.15,-334.31],[435.84,-328.11],1.46,2.16)
  shrubbery(s,[450.59,-377.66],[458.9,-373.5],2.64,2.44)
  shrubbery(s,[461.77,-372.3],[467.23,-378.91],2.45,2.67)
}

// Pitt Rivers loading yard. Leave a firm apron for the high door and
// a clear turning space between the annexe and the park service path.
function yard(s){
  parcel([[508,-454],[526,-464],[541,-467],[550,-464],[548,-458],[531,-459],[511,-451]],
    {colour:'#a39679',height:0,priority:14})
  path([[525.88,-461.82],[525.13,-465.59],[523.74,-466.8]],2.36)
  const bank={colour:'#798443',height:.167}
  // The gravel dies into grass on the laboratory side. Keep the
  // entrance to the loading door and the branch to the east distinct.
  parcel([[495,-464],[508,-467],[524,-476],[541,-480],[547,-476],[532,-473],[512,-460],[500,-455]],bank)
  shrubbery(s,[501.2,-460.49],[511.91,-465.86],1.89,2.26)
  shrubbery(s,[514.33,-467.14],[520.17,-470.44],1.74,1.85)
  parcel([[552,-483],[565,-472],[582,-436],[571,-415],[567,-429],[559,-449]],bank)
  parcel([[566,-427],[572,-449],[584,-452],[609,-423],[571,-413]],bank)
  for(const [x,z,h,kind] of [
    [504.44,-461.98,10.11,'birch'],[511.34,-466.39,9.84,'maple'],[518.4,-469.78,12.21,'lime'],
    [542.63,-475.41,10.37,'holly'],[550.69,-467.41,14.84,'ash'],[555.91,-455.38,11.74,'lime'],
    [550.84,-450.81,10.88,'ash'],[559.18,-438.62,10.27,'birch'],[563.12,-420.11,11.2,'maple'],[561.4,-411.29,9.84,'yew'],
    [557.38,-399.25,10.34,'birch'],[570.11,-419.36,14.48,'elm'],[570.56,-428.97,13.99,'ash'],
    [573.92,-442.48,16.73,'oak'],[577.39,-454.44,15.28,'beech'],[569.53,-463.18,11.73,'birch'],
    [562.23,-474.71,16.83,'lime'],[558.74,-482.69,12.52,'pine'],[583.57,-441.66,12.86,'beech'],
    [581.86,-423.96,14.46,'oak'],[581.36,-407.79,10.6,'birch'],[573.62,-393.4,10.56,'maple']
  ])if(s.free(x,z))standard(s,x,z,h,kind)
  shrubbery(s,[536.12,-475.54],[547.89,-475.95],2.06,2.17)
  shrubbery(s,[547.63,-451.73],[550.72,-445.68],1.32,2.17)
  shrubbery(s,[544.37,-465.97],[546.06,-461.81],1.42,1.91)
  shrubbery(s,[555.43,-455.06],[559.6,-443.81],1.58,1.98)
  shrubbery(s,[558.62,-441.96],[561.94,-430.4],2.11,2.86)
  shrubbery(s,[570.83,-418.19],[573.18,-435.26],2.18,3.15)
  shrubbery(s,[575.64,-440.89],[574.64,-454.83],3.22,3.06)
  shrubbery(s,[568.72,-463.67],[561.93,-479.62],2.24,2.85)
  shrubbery(s,[567.15,-397.51],[578.46,-386.75],2.4,2.13)
}

// The photograph labelled c.1909 in University Parks' “Gardeners restore
// Museum lawn” shows a striped cut on the open lawn. Sections follow the
// inside edge of the two curving drives in gilesSurvey, in facade metres.
function lawn(m){
  const edges=[[-25.6,19.5],[-19.4,14.5],[-7.4,11.8],
    [.72,9.97],[7.03,6.1],[16.8,5.9],[21.47,6.78],
    [25.32,10.49],[30.55,21.43],[33.5,35.7]]
  // Blend each corner of the cut turf round the gravel bend.
  const curve=edges.flatMap(([x,z],i)=>{
    if(!i||i===edges.length-1)return [[x,z]]
    const [a,b]=edges[i-1],[u,v]=edges[i+1]
    return samples(9,t=>[x+.39*((1-t)**2*(a-x)+t*t*(u-x)),z+.39*((1-t)**2*(b-z)+t*t*(v-z))])
  })
  const boundary=[...curve,[33.5,44],[-25.6,44]].map(p=>m.point(...p))
  parcel(boundary,{colour:'#778446',height:.065})
  const xs=boundary.map(p=>p[0]),zs=boundary.map(p=>p[1])
  surface([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],
    {colour:'#7d8a4e',height:.065},g=>{
      g.beginPath()
      for(const p of boundary)g.lineTo(...p)
      g.clip()
      const e=m.matrix.elements
      g.transform(e[0],e[2],e[8],e[10],e[12],e[14])
      for(let i=-8;i<=9;i++)g.fillRect(i*3.5,0,1.75,44)
    })
}

// The Baxter receipt of 1861 records three sequoias. Two smaller
// conifers appear beyond the redwood in the SW photograph. Heights,
// species of the smaller specimens and growth by 1914 are inferred.
export function museumGrounds(s){
  borders(s)
  yard(s)
  const m=placed(s,448,-416,-1.208,0)
  lawn(m)
  // The drive crosses the tower obliquely. Flare the gravel across
  // the lowest tread, taking the longer side out to the northern bend.
  parcel([[-3.44,2.93],[3.44,2.93],[3.513,5.077],[4.232,6.551],
    [2.921,7.18],[-2.98,8.539],[-4.432,7.924],[-3.538,5.891]].map(p=>m.point(...p)),gravel)
  for(const [x,z,r] of [[426,-398,1.57],[427,-419,.68],[407,-424,.72]])
    oval(x,z,r,r,0,{colour:'#645238',height:.054})
  landmarkTree(s,426,-398,12.4,'sequoia')
  tree(s,427,-419,3.24,0,true)
  tree(s,407,-424,3.81,0,true)
  for(const [x,z,h] of [
    [580,-458,8],
    [585,-471,11],[594,-464,8],[594,-452,9],[601,-433,8],[589,-428,11],[575,-420,7],
    [609,-460,12],[616,-452,11],[612,-468,10],[581,-478,8],[572,-475,10],
    [651,-442,9],[662,-444,7],[671,-461,11],[683,-450,9],[690,-462,7],[701,-473,10],
    [564,-526,9],[579,-535,8],[587,-551,11],[643,-594,10],[651,-605,9],[666,-615,11]]){
    if(s.free(x,z))tree(s,x,z,h)
  }
  for(const [x,z,h] of [[574,-437,7],[577,-429,9],[599,-444,8],[602,-458,9],[607,-454,7],
    [674,-451,9],[683,-459,10],[694,-474,7],[638,-611,9]])tree(s,x,z,h,0,true)
  // The avenue and the shrub bank on the eastern edge of the Parks.
  for(let j=0;j<10;j++)tree(s,675+j*10.9,-579-j*4.97,9.2+2.5*Math.sin(j*3.78))
  // Frith 1922. Distinct clumps with gaps beneath the lower lights.
  // Reserve the porch and keep the narrow southern branch of the drive
  // clear beyond the drip line.
  for(const [x,X,z,w,h] of [[-28,-20,1.82,2.42,3.3],[-18,-13,1.56,1.98,2.75],[-10,-6,1.74,2.28,2.96],
    [6,10,.71,.98,2.13],[17,21,.81,.97,1.91],[25,28,1.44,1.58,2.34]])
    shrubbery(s,m.point(x,z),m.point(X,z),w,h)
  shrubbery(s,[572,-482],[591,-476],1.83,2.64)
  shrubbery(s,[590,-475],[604,-465],1.93,2.27)
  shrubbery(s,[586,-434],[600,-441],1.94,2.29)
  shrubbery(s,[665,-460],[689,-471],1.79,2.36)
  railing(s,[[634,-419],[656,-429],[679,-440]])
  // OS boundary and the open approach to the University Observatory.
  railing(s,[[603,-548],[596,-548],[591,-555],[591,-582],[605,-587],[644,-586],[648,-575],[647,-548],[639,-544],[615,-547]])
}
