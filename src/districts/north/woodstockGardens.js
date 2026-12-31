import {face,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {standard,shrub} from '../../landscape/trees.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {parcel,path,lawn,gravel,oval} from '../../landscape/cover.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {lamp} from '../central/pavement.js'

const red=material('brick','#a05a41'),buff=material('brick','#b19975')
const stone=material('weatheredAshlar','#c3b395'),iron=material('iron','#36352d')
const mulch={colour:'#655d36',height:.174},earth={colour:'#79643e',height:.022}
const cap=stockSection('woodstock-coping',[[-.5,-.41],[-.47,-.5],[-.412,-.5],[-.4,-.415],
  [-.38,-.415],[-.367,-.5],[.367,-.5],[.38,-.415],[.4,-.415],[.412,-.5],
  [.47,-.5],[.5,-.41],[.5,.198],[.425,.444],[0,.5],[-.425,.444],[-.5,.198]])(stone)
const spear=stockSection('woodstock-spear',[[0,-.5],[.23,-.22],[.5,-.08],[0,.5],
  [-.5,-.08],[-.23,-.22]])(iron)

function side(s,[x,z],[a,b]){
  const f=face(s,x,z,Math.atan2(z-b,a-x))
  f.w=Math.hypot(a-x,b-z)
  return f
}
function hedge(s,points,height,width,species='privet'){
  fieldHedges(s,[{points,management:'trimmed',species,height,width,obstacle:false}],false)
}
function stand(s,trees){
  for(const [x,z,h,species,spread=1] of trees)standard(s,x,z,h,species,{spread})
}

// Two depths of planting. Reserve a low fringe at the coping, with the
// larger stools set back into the plot, leaving breaks around the gate.
function border(s,a,b,w,h){
  const f=side(s,a,b),n=Math.ceil(f.w/.864)
  parcel([f.point(0,w/2),f.point(f.w,w/2),f.point(f.w,-w/2),f.point(0,-w/2)],mulch)
  for(let j=0;j<n;j++){
    const u=f.w*(j+.5)/n
    const rise=h*(.76+.14*Math.sin(1.83*u)+.1*Math.cos(3.41*u))
    shrub(s,...f.point(u,-.187*w),rise)
    if(j%4!==2)shrub(s,...f.point(u+.23,.25*w),rise*.55)
  }
}

function pier(f,x,height,c){
  f.box(x,(height-.5)/2,0,.452,height+.5,.452,c)
  f.box(x,.144,0,.507,.297,.508,c)
  f.box(x,height-.083,0,.488,.059,.488,c)
  f.box(x,height+.047,0,.588,.129,.585,cap)
  f.obstacle(x,0,.494,.494)
}

// Leave the mortar core just below the raised arrises. The projecting
// weathering falls both ways, with a drip behind either edge.
function wall(f,a,b,h,c,railing=false){
  const w=b-a,n=Math.ceil(w/.711),dx=w/n
  f.box((a+b)/2,h/2-.29,0,w,h+.58,.312,c)
  f.box((a+b)/2,h+.038,0,w,.069,.364,stone)
  for(let i=0;i<n;i++)f.box(a+dx*(i+.5),h+.056,0,dx-.006,.119,.421,cap)
  f.obstacle((a+b)/2,0,w,.321)
  if(!railing)return
  const span=w-.452,bars=Math.round(span/.149)
  for(const y of [.185,.683])f.box((a+b)/2,h+y,0,span+.033,.034,.044,iron)
  for(let j=0;j<bars;j++){
    const u=a+.226+span*(j+.5)/bars,r=j%9?.021:.032
    f.box(u,h+.437,0,r,.691,r,iron)
    f.box(u,h+.796,0,.022,.121,.064,spear)
    f.box(u,h+.731,0,.036,.021,.036,iron)
  }
}

// 1876 OS XXXIII.15.1 (POX0582091) and Minn, April 1908 POX0144685.
// The trees on the east read as a mass of garden growth over a low
// boundary, with a tall narrow crown standing proud at the corner.
// Use the North Ward sheet for the break at Bevington. The later
// institutions have obscured the earlier gates. Centre on each
// surviving door axis. Depths, species, clipping and ironwork inferred.
const stations=[[48,-651],[35.6,-675],[22.4,-700],[10.21,-728],[.49,-751],[-10.91,-777],
  [-23.99,-802.9],[-41.24,-837.42]]
const height=[1.05,.614,.85,.638,1.18,1.137,1.228]
export function frontGarden(s,house,index){
  const f=side(s,stations[index+1],stations[index]),h=height[index]
  const c=[buff,red,buff,red,buff,red,buff][index]
  const rail=index===1||index===3,paired=index===6
  const at=(u,v)=>house.survey(u,v)
  function interval(a,b){
    wall(f,a,b,h,c,rail)
    const left=f.point(a+.42,-.62),right=f.point(b-.42,-.62)
    if([0,2,4,5,6].includes(index))hedge(s,[left,right],1.48+.14*(index%3),.795,index===5?'yew':'privet')
    else border(s,left,right,.84,1.19)
    if(index<3||b-a>10)
      border(s,f.point(a+1.59,-1.493),f.point(a+(b-a)*.57,-1.61),1.19,1.642)
  }
  let start=0
  for(const door of paired?[-6.8,6.8]:[0]){
    const [x,z]=at(door,0),[a,b]=f.point(0,0)
    const u=((x-a)*Math.cos(house.yaw)-(z-b)*Math.sin(house.yaw))/Math.cos(house.yaw-f.yaw)
    const dx=paired?1.097:index<3?1.439:1.046
    interval(start,u-dx)
    const gate=f.point(u,0)
    path([[x,z],gate,f.point(u,2.26)],paired?1.53:1.67)
    for(const k of sides){
      pier(f,u+k*dx,rail?1.553:h+.353,c)
      const stop=u+k*(dx-.225)
      for(const y of [.349,1.112]){
        f.box(stop,y,-.077,.126,.037,.037,iron)
        f.cyl(stop-k*.046,y+.039,-.077,.013,.013,.088,iron,10)
      }
    }
    start=u+dx
  }
  interval(start,f.w)
  if(rail)for(const u of [0,f.w])pier(f,u,1.553,c)
  const span=paired?7.85:house.w/2
  parcel([f.point(0,-.12),f.point(f.w,-.12),at(span+1.2,0),at(-span-1.2,0)],lawn)
  const sideDepth=[6.2,7.1,9.84,1.95,1.98,2.75,2.46][index]
  for(const k of sides){
    const end=span+1.11,depth=sideDepth
    if(index<3){
      border(s,at(k*end,depth-.58),at(k*end,.56),1.15,1.78)
      hedge(s,[at(k*1.6,2.35),at(k*1.6,depth-.117)],.576,.377,'box')
    }
    for(const j of [-1,0,1])shrub(s,...at(k*(span*.58+j*.597),depth*.71+.467),.65+.176*Math.cos(index+j))
    const length=index<3?10.5:6.7
    hedge(s,[at(k*(span+2.54),depth-.141),at(k*(span+2.54),-length)],1.56,.59)
  }
}

export function eastGardens(s){
  // Low pairs at the gates give way to taller, older trees on the
  // side boundaries. Leave the Royal Oak apron open, as in POX0116292.
  stand(s,[
    [66.4,-631.32,11.6,'beech'],[75.76,-653.84,13.1,'lime'],[79.04,-640.91,9.5,'holly'],
    [48.51,-655.72,8.2,'holly'],[44.45,-672.93,12.8,'elm'],[60.48,-679.01,11.4,'beech'],
    [36.91,-679.41,9.2,'maple'],[28.43,-696.68,13.7,'lime'],[47.81,-701.07,10.2,'pine'],
    [26.15,-700.87,8.76,'yew'],[18.04,-719.88,12.41,'elm'],[34.21,-727.2,14.2,'beech'],
    [11.89,-730.6,11.44,'lime'],[4.12,-749.43,7.56,'holly'],[19.94,-757.05,12.8,'beech'],
    [-.138,-755.73,13.55,'poplar'],[-5.82,-774.71,8.14,'maple'],[10.41,-779.34,10.38,'yew'],
    [-10.34,-778.27,7.93,'holly'],[-17.76,-797.78,10.71,'lime'],[-12.79,-799.47,12.49,'elm']
  ])
  border(s,[65.12,-637.68],[76.87,-641.42],1.694,2.35)
  border(s,[43.72,-670.95],[57.88,-676.73],1.46,2.54)
  border(s,[31.43,-700.31],[48.65,-706.23],2.14,2.63)
  border(s,[6.2,-751.56],[22.33,-757.65],1.74,2.14)
  border(s,[-7.86,-776.45],[6.68,-782.22],1.98,2.42)
}

// St John's Terrace. Separate the small walled beds, preserving the
// changing depth and alternating doors. The last two make the turn
// to Observatory Street well before the end of the straight frontage.
export function terraceGarden(s,p,j,w,k,door){
  const d=[9.46,9.82,10.15,10.5,10.36,10.36][j]
  const at=(u,v)=>p.survey(u,v)
  p.box(-w/2,.194,d/2,.211,1.26,d,red)
  p.obstacle(-w/2,d/2,.214,d)
  if(j===5){
    // A square end would run out into Observatory Street. Turn the
    // last approach to the splay and carry its rails along the return.
    const turn=at(-.438,8.66),end=at(w/2,2.089)
    const line=side(s,turn,end)
    parcel([at(-w/2,0),at(-w/2,d),turn,end,at(w/2,0)],lawn)
    const lead=side(s,at(-w/2,d),turn)
    wall(lead,0,lead.w,.884,red,true)
    pier(lead,0,1.506,red)
    pier(line,0,1.506,red)
    wall(line,0,2.11,.884,red,true)
    wall(line,3.991,line.w,.884,red,true)
    for(const u of [2.11,3.991,line.w])pier(line,u,1.506,red)
    const heel=side(s,end,at(w/2,0))
    wall(heel,0,heel.w,.884,red,true)
    pier(heel,heel.w,1.506,red)
    path([at(door,0),at(.486,2.76),line.point(3.051,-1.06),line.point(3.051,1.88)],1.121)
    hedge(s,[at(-1.196,8.583),at(-1.89,9.22)],1.167,.73)
    border(s,at(-1.819,1.26),at(-1.819,8.41),.962,1.512)
    standard(s,...at(-1.177,6.627),5.62,'orchard',{spread:.57})
    return
  }
  const x=k*.689
  parcel([at(-w/2,0),at(w/2,0),at(w/2,d),at(-w/2,d)],lawn)
  path([at(door,0),at(door,d-1.91),at(-k*1.825,d),at(-k*1.825,d+.55)],1.064)
  const l=k>0?-w/2+1.439:-w/2,r=k>0?w/2:w/2-1.439
  const a=face(p,0,d)
  wall(a,l,r,.884,red,true)
  pier(a,k>0?l:r,1.506,red)
  pier(a,-w/2,1.506,red)
  hedge(s,[at(x-k*.941,d-.54),at(x+k*1.374,d-.54)],.879,.57,'box')
  border(s,at(k*1.896,1.047),at(k*1.896,d-1.21),.771,1.08+.16*(j%3))
  for(const u of [1.84,2.78,d-2.61])shrub(s,...at(x,u),.73+.14*(j%4))
  if(j===0||j===3)standard(s,...at(k*1.251,d*.574),j===0?6.1:5.53,'orchard',{spread:.62})
}

// Minn POX0144685, April 1908. The near trunk rises from the edge of
// the South Parade flags without an upright guard. Snow hides the foot.
// Infer a flush soil bed with short stone closers, narrow side to kerb.
const edging=stockSection('south-parade-stone',[[-.5,-.5],[.5,-.5],[.5,.37],[.405,.5],
  [-.436,.5],[-.5,.413]])(material('weatheredAshlar','#ab9e81'))
function pavementTree(s,x,z,h,spread,yaw){
  standard(s,x,z,h,'ash',{spread,diameter:.044})
  const f=face(s,x,z,yaw)
  f.box(0,.101,0,1.211,.038,.844,material('render','#776345'))
  for(const k of sides){
    for(const t of sides)f.box(t*.341,.103,k*.464,.677,.064,.088,edging)
    f.box(k*.641,.103,0,.831,.064,.081,edging,Math.PI/2)
  }
  for(let i=0;i<17;i++){
    const u=.511*Math.sin(i*2.4),v=.336*Math.cos(i*2.4)
    f.ball(u,.119,v,.037+.012*Math.cos(i),.009,.019,i%3?'#695337':'#9b896e')
  }
}

// The 1910 Horse & Jockey view (POX0109662) has another, higher
// group on a raised strip between the inn lane and the through road.
function edge(s,a,b){
  const f=side(s,a,b),n=Math.ceil(f.w/.935)
  for(let i=0;i<n;i++)
    f.box((i+.5)*f.w/n,.043,0,f.w/n-.006,.128,.172,edging)
}

export function paradeTrees(s,shops,inn){
  pavementTree(s,-48.73,-813,10.28,.965,2.032)
  pavementTree(s,-53.28,-823.15,9.03,.87,2.032)
  pavementTree(s,-57.19,-832.26,10.49,.87,1.968)
  // The public walk leaves a widening triangular space as the road
  // turns (back edge 1.38 to 3.92 m out from the parade's brickwork).
  for(let i=0;i<6;i++){
    const w=shops.w/6
    pavedApron(shops,-shops.w/2+i*w,.767,w,1.185+.426*i,6,2+Math.floor(i/2),.124,.111)
  }
  parcel([shops.survey(-shops.w/2,.12),shops.survey(shops.w/2,.12),
    shops.survey(shops.w/2,4.63),shops.survey(-shops.w/2,1.86)],gravel)
  lamp([-38.91,-821.18],.093)

  const at=(x,z)=>inn.survey(x,z)
  pavedApron(inn,-inn.w/2,0,inn.w,1.564,21,2,.09)
  parcel([at(-inn.w/2,1.54),at(inn.w/2,1.54),[-75.64,-865.11],[-66.87,-843.73],[-65.13,-839.3]],gravel)
  path([at(-inn.w/2,3.58),at(inn.w/2,3.58)],4.03)
  const belt=[[-66.83,-845.12],[-70.73,-852.28],[-75.43,-861.34]]
  stand(s,[[...belt[0],12.96,'elm'],[...belt[1],14.53,'lime'],[...belt[2],13.67,'elm']])
  parcel([[-66,-844.91],[-76.18,-864.9],[-80.71,-862.11],[-71.16,-843.87]],{...mulch,priority:24})
  edge(s,[-71.16,-843.87],[-80.71,-862.11])
  edge(s,[-71.16,-843.87],[-66.15,-844.97])
  edge(s,[-80.71,-862.11],[-76.18,-864.9])
  border(s,[-69.86,-847.23],[-75.56,-859.94],1.71,1.146)
}

// Keep the opening opposite the projecting porch. A narrow drive
// runs between the trimmed garden and the west return of the chapel.
export function conventGrounds(s){
  stand(s,[[-37.28,-831.46,13.91,'poplar'],[-34.52,-836.43,8.5,'holly'],[-23.58,-838.37,11.47,'lime'],
    [-27.1,-809.71,8.25,'ash'],[-16.57,-814.5,11.8,'maple'],
    [-52.22,-865.53,8.41,'holly'],[-44.13,-860.54,11.65,'elm'],[-32.17,-865.14,10.19,'lime'],
    [-63.53,-896.05,9.75,'holly'],[-67.87,-904.02,12.81,'beech'],[-74.58,-917.43,13.1,'lime'],
    [-70.95,-925,9.17,'yew'],[-47.03,-937.34,12.41,'oak']])
  border(s,[-39.09,-835.62],[-33.67,-838.08],1.79,2.21)
  border(s,[-51.68,-865.67],[-40,-864.54],1.54,1.522)
  border(s,[-64.35,-896.82],[-69.24,-907.37],1.54,2.14)
  border(s,[-69.11,-910.11],[-77.48,-928.27],1.67,2.688)
  for(const [a,b,h] of [
    [[-84.86,-933],[-73.7,-906],1.66],[[-73.7,-906],[-61.88,-880.18],1.66],
    [[-59.26,-874.98],[-51.78,-859.37],1.55],[[-51.78,-859.37],[-49.74,-858.46],1.55],
    [[-49.74,-858.46],[-24,-868],1.55]
  ]){
    const edge=side(s,a,b)
    wall(edge,0,edge.w,h,buff)
    if(a[1]===-906)pier(edge,edge.w,1.931,buff)
    if(a[1]===-874.98)pier(edge,0,1.931,buff)
  }
  path([[-62.99,-876.37],[-60.51,-877.59]],2.37)
  hedge(s,[[-81.66,-931.55],[-71.67,-907.08],[-66.49,-895.45]],1.973,1.177)
  hedge(s,[[-50.24,-860.24],[-38.94,-864.09],[-25.3,-869.01]],1.64,.881,'yew')
  hedge(s,[[-83.91,-931.57],[-55.21,-942.82],[-41.07,-948.11]],1.44,.978)
}

// The view from St Giles' tower (POX0144696, 1906) gives an open
// foreground, then crowns rising behind the house roofs. Keep the
// narrow southern flags clear. At the Observatory, use the long outer
// boundary for cover, well east of the meridian, not the open lawn.
export function observatoryBelt(s){
  stand(s,[
    [114.93,-515.08,11.5,'elm'],[112.21,-531.46,10.47,'lime'],[119.72,-543.32,9.7,'holly'],
    [111.1,-565.12,12.96,'beech'],[101.4,-589.15,9.79,'lime'],[90.57,-614.64,12.61,'elm'],
    [29.46,-637.94,11.38,'lime'],[16.53,-642.75,9.88,'maple'],[11.63,-673.89,7.76,'holly'],
    [5.13,-683.28,9.91,'elm'],[.31,-697.82,8.94,'lime'],[-5.68,-710.23,7.59,'maple'],
    [-9.81,-718.77,9.65,'elm'],[-15.6,-734.15,7.19,'holly'],[-23.84,-754.27,8.74,'lime'],
    [-30.22,-759.34,7.13,'maple']
  ])
  border(s,[28.27,-635.47],[18.37,-638.81],1.357,1.773)
  border(s,[14.79,-663.36],[6.673,-686.72],1.427,1.968)
  border(s,[4.81,-690.73],[-.87,-705.19],1.13,1.61)
  border(s,[-3.16,-709.65],[-9.43,-720.85],1.573,1.981)
  border(s,[-15.17,-733.437],[-24.99,-755.98],1.116,1.81)
}

// POX0108749 and POX0109655 (15 August 1911). Tall trees by the chapel
// and a lower, denser screen just inside the wall. Keep the drive clear
// through the open gates and the centre of the court low round Triton.
// The groups and beds on each side are reconstructed, not a tree count.
export function infirmaryBeds(s,g){
  for(const k of sides){
    const at=(x,z)=>g.point(k*x,z)
    for(const [x,z,h,kind] of [[16,6,8.43,'maple'],[8.74,34.6,6.01,'holly'],
      [18.37,33.92,k>0?13.84:10.92,'lime'],[20.91,9.91,9.27,'elm']])
      standard(s,...at(x,z),h,kind)
    for(let j=-1;j<=1;j++){
      const x=18.95+j*.17,z=18.38+j*7.47
      g.cyl(k*x,.048,z,2.28,2.28,.149,'#79864a',24)
      oval(...at(x,z),2.04,2.04,0,earth)
      for(let i=0;i<11;i++){
        const a=2*Math.PI*i/11
        shrub(s,...at(x+1.574*Math.cos(a),z+1.574*Math.sin(a)),.91+.21*Math.sin(3*a+j))
      }
      for(const t of sides)shrub(s,...at(x+t*.48,z+t*.251),1.64+.213*Math.cos(x+z+t))
    }
    hedge(s,[at(4.24,36.26),at(12.74,36.26),at(21.87,36.26)],1.412,.876)
    border(s,at(12.28,35.15),at(21.94,35.15),1.527,2.23)
    border(s,at(11.583,4.221),at(21.91,4.221),1.628,1.825)
    border(s,at(7.97,34.87),at(4.371,34.87),1.14,1.571)
  }
}
