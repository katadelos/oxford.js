import {facade} from '../../core/facade.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {doorway} from '../../architecture/door.js'
import {hoodMould} from '../../architecture/hood.js'
import {districtPlan} from '../../architecture/districtPlan.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {housePlan} from '../../architecture/housePlan.js'
import {face,shell,stack,sash,door,pitch,arch,opening,trim,cream,slate,brick,pane,iron,sides,pi} from '../../architecture/range.js'
import {manorPoint,gardens,banburyNorth,bradmore,norhamRoad,crick} from '../../survey/manorRoads.js'

// See manorRoads for the OS tracing frame. Dimensions in metres, ridge
// heights sampled on EA composite 1m DSM minus DTM. Altered houses take
// the outline on the survey. Rear lights, garden planting, paint colours
// and bay divisions outside the photographed houses are interpretations.
const buff='#be9e73',stock='#b39671',warm='#ab7953',rose='#9c5741',pale='#c7af89',tile='#764b40'
function cross(f,x,y,w,h,d,c,roof){
  const p=face(f,x,.3,pi/2)
  pitch(p,d/2-.24,y,0,d,w,h,roof,c)
  for(const k of sides)f.beam(x+k*w/2,y,.58,x,y+h,.58,.16,trim)
  sash(face(f,0,.46),x,y+.83,1.04,1.29,2)
}
// The depth and rise follow the existing survey. The small sections
// of stone, leadwork and porch mouldings are construction inferences.
const stone=reliefColour(trim,'ashlar'),bed=reliefColour(cream,'ashlar')
const drip=profile(-.016,-.101).projection(.083).drip(.016,.009)
  .projection(.024).fillet(.07).ovolo(.018,.018).fillet(.016).weather(.141,.021).points
const crown=profile(-.014,-.139).projection(.056).astragal(.011).fillet(.012)
  .cymaRecta(.071,.064).projection(.036).fillet(.049).weather(.163,.034).points
const tread=stockSection('bradmore/tread',[[-.5,-.5],[.415,-.5],[.415,.25],[.485,.25],
  [.5,.307],[.5,.398],[.491,.446],[.461,.468],[-.5,.5]])(trim)
function bay(f,x,n,c){
  const p=face(f,x,0),top=3.57*n+.25
  const bay=projection(p,cantedPlan({width:4.68,frontWidth:2.39,projection:1.37}))
  const wall=material(c===rose||c===brick?'brick':'render',c)
  for(const [i,{plane,width}] of bay.facets.entries()){
    plane.cut=facade(plane,width,top,-1.1,wall,.182)
    for(let j=0;j<n;j++){
      const y=2.14+j*3.48,w=i===1?1.87:1.03,h=j?1.85:2.13
      sash(plane,0,y,w,h,i===1?3:2)
      hoodMould(plane,{spring:y+h/2+.105,radius:w/2+.08,drop:.226,thickness:.104,colour:cream})
    }
  }
  for(let j=0;j<n;j++){
    bay.band(2.14+j*3.48-(j?.925:1.065)-.051,bed,drip)
    bay.band(3.67+j*3.55,stone,crown)
  }
  // Return the eaves and the hipped lead cap into the actual face of
  // the house. The old rectangular slab missed both angled cheeks.
  bay.roof({y:top+.014,out:.16,bed:top-.093,lining:cream,
    ridge:[[-.953,top+.293,0],[.953,top+.293,0]],colour:material('lead','#6b6a6c'),
    hip:{width:.038,material:material('lead','#787779')}})
}
function porch(f,x,gothic){
  const sill=.424
  doorway(f,{x,width:1.26,sill,height:2.01,fanHeight:.355,fanlight:'square',trim:cream})
  const p=face(f,x,1.27)
  for(const k of sides){
    const u=k*1.06
    p.box(u,1.35,-.55,.29,3.03,1.48,trim)
    const perimeter=y=>[[u-.145,y,-1.27],[u-.145,y,.19],[u+.145,y,.19],[u+.145,y,-1.27]]
    course(p,bed,perimeter(2.573),crown)
    course(p,stone,perimeter(.47),drip)
  }
  if(gothic){
    p.gable(0,2.89,-.54,1.76,1.65,2.86,slate,pi/2)
    p.gable(0,2.89,.37,.14,1.47,2.53,trim,pi/2)
    hoodMould(face(p,0,.189),{spring:2.57,radius:.99,rise:.989,pointed:true,drop:.058,thickness:.196,colour:cream})
  }else{
    p.box(0,3.38,-.56,2.65,.24,1.74,trim)
    arch(p,0,2.57,.96,.79,.12,.21)
    hoodMould(face(p,0,.146),{spring:2.57,radius:.966,rise:.79,thickness:.145,colour:cream})
    course(p,bed,[[-1.325,3.417,-1.27],[-1.325,3.417,.31],[1.325,3.417,.31],[1.325,3.417,-1.27]],crown)
  }
  // One landing and two treads meet the path. Stop them between
  // the piers and set the door above the landing, clear of the plinth.
  p.box(0,.146,-.513,1.83,.554,1.52,tread)
  for(let j=0;j<2;j++)p.box(0,.156-j*.127,.403+j*.31,2.22,.264,.355,tread)
}
function front(s,u,v,a,d){
  const [x,z]=manorPoint([u,v])
  return placed(s.level(x,z),x,z,a,0,0,-d/2)
}
function fence(s,[x,z],[X,Z],h,c,rail=false){
  const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
  const p=placed(s,(x+X)/2,(z+Z)/2,a,0)
  p.box(0,h/2-.24,0,w,h+.48,.38,c)
  p.obstacle(0,0,w,.38)
  if(rail){
    p.box(0,h,0,w,.11,.47,trim)
    p.box(0,h+.72,0,w,.06,.07,iron)
    const n=Math.ceil(w/.38)
    for(let j=0;j<n;j++)p.box((j+.5)*w/n-w/2,h+.42,0,.045,.91,.045,iron)
  }
}
// Project only the drive end onto its own street, keeping the house rigid.
function drive(s,start,[line,width,,sections],span,c){
  let end,dist=Infinity,setback=width*.69
  const [x,z]=start
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    const u=a+t*dx,v=b+t*dz,d=Math.hypot(x-u,z-v)
    if(d>=dist)continue
    end=[u,v]
    dist=d
    if(sections){
      const side=dx*(z-v)-dz*(x-u)<0?'left':'right'
      const edge=section=>section.width/2+section[side]
      setback=(1-t)*edge(sections[i-1])+t*edge(sections[i])
    }
  }
  const length=dist-setback-(span.verge??0)
  if(length<1)return
  const p=placed(s,x,z,Math.atan2(end[0]-x,end[1]-z),0)
  p.box(0,.012,length/2,2.12,.085,length,'#bba989')
  for(const k of sides){
    p.box(1.51*k,.69,length,.49,2.01,.49,c)
    p.box(1.51*k,1.73,length,.66,.16,.66,trim)
    p.obstacle(k*1.51,length,.49,.49)
    // The gate follows the doorway, even on asymmetric villa plots.
    const extent=typeof span==='number'?span:span.half-k*span.offset
    const hedge=span.hedge
    fence(s,p.point(k*1.71,length),p.point(k*extent,length),.58,c,!hedge)
    if(hedge){
      p.box(k*(extent+1.71)/2,.58,length,extent-1.71,.11,.48,trim)
      // The clipped screen stands inside the boundary wall. Keep
      // its foot free of field scrub and stop at each gate pier.
      hedge([p.point(k*1.71,length-.5),p.point(k*extent,length-.5)])
    }
  }
}
function villa(s,road,[u,v,a,w,d,ridge,c,gable,bays,entry,span]){
  return surveyVilla(s,road,...manorPoint([u,v]),-a,w,d,ridge,c,gable,bays,entry,span)
}
export function surveyVilla(s,road,x,z,bearing,w,d,ridge,c,gable,bays,entry,span){
  // A deep plot can gain several risers between its centre and the
  // street. Take the one rigid datum at the foot of the porch steps.
  const entryX=(entry-(bays-1)/2)*(w/bays)
  const foot=placed(s,x,z,-bearing,0,0,-d/2).point(entryX,2.14)
  const f=placed(s.level(...foot),x,z,-bearing,0,0,-d/2)
  f.w=w
  housePlan(f,'districts/north/bradmore#villa',[w,d,ridge,c,gable,bays,entry],drawVilla)
  if(road)drive(s,f.point(entryX,.11),road,span,c)
  return f
}
function drawVilla(f,w,d,ridge,c,gable,bays,entry){
  const h=ridge-(gable?4.16:3.05),roof=c===rose?tile:slate
  f.w=w
  const back=shell(f,d,h,ridge-h,c,roof)
  const floors=h>10.04?3:2
  const step=w/bays
  for(let i=0;i<bays;i++){
    const x=(i-(bays-1)/2)*step
    const projection=i===(gable<0?0:bays-1)&&i!==entry
    if(projection)bay(f,x,gable===3?3:gable?2:1,c)
    for(let j=0;j<floors;j++){
      const y=2.14+j*3.48
      sash(back,x,y,1.28,j?1.83:2.11,2)
      if(!j&&i===entry)porch(f,x,gable!==0)
      else if(!projection||j>=(gable===3?3:gable?2:1)){
        sash(f,x,y,step>4?1.94:1.19,j?1.89:2.17,step>4?3:2)
        f.box(x,y+(j?1.11:1.26),.14,step>4?2.42:1.61,.22,.36,trim)
      }
    }
    if(gable&&projection)cross(f,x,h,step+.14,ridge-h,d*.58,c,roof)
    else if(gable&&i!==entry&&i%2===0){
      const dormer=face(f,x,-1.01)
      dormer.box(0,h+.62,-.64,2.19,1.88,1.34,c)
      cross(dormer,0,h+.92,2.36,1.84,2.47,c,roof)
    }
  }
  const station=(entry-(bays-1)/2)*step
  for(const y of [.58,3.78,h-.49]){
    const limit=y<1?1.205:0
    const line=(a,b)=>course(f,gable?stone:reliefColour(warm,'brick'),[[a,y,0],[b,y,0]],drip)
    if(!limit)line(-w/2,w/2)
    else{
      line(-w/2,station-limit)
      line(station+limit,w/2)
    }
  }
  for(const k of sides){
    const end=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-d*.22,d*.22])for(let j=0;j<floors;j++)sash(end,x,2.15+j*3.43,1.02,1.69,2)
    if(gable)sash(end,0,h+1.13,1.11,1.45,2)
    stack(f,k*(w/2-1.08),ridge-.21,-d/2,3,c)
  }
}

// Semi-detached pairs south of Norham Road. Wilkinson's 30/31 (1880):
// Berrys heritage report p.14, paired two-storey bays and four dormers.
// The adjoining pairs follow the divisions in A. Saint, Oxoniensia 1970.
function pair(s,u,v,w,d,a,r,c){
  const f=front(s,u,v,a,d)
  f.w=w
  const h=r-4.05
  const back=shell(f,d,h,4.05,c)
  for(const k of sides){
    const x=k*w*.36
    bay(f,k*w*.14,2,c)
    door(f,x,1.21,2.86)
    f.box(x,3.15,.27,2.47,.23,.71,trim)
    sash(f,x,5.67,1.27,2,2)
    for(const b of [x,k*w*.14]){
      const p=face(f,b,-.41)
      p.box(0,h+.51,-.66,2.42,1.42,1.43,c)
      pitch(face(p,0,0,pi/2),1.05,h+1.22,0,2.89,2.75,1.72,slate,c)
      opening(p,0,h+.63,1.56,1.55,2)
      for(const y of [2.1,5.61,8.94])sash(back,b,y,1.27,1.74,2)
    }
    drive(s,f.point(x,0),norhamRoad,3.86,c)
  }
  stack(f,0,r-.14,-d/2,4,brick)
}
function service(s,u,v,a,w,d,h,c){
  const f=front(s,u,v,a,d)
  f.w=w
  drawService(f,w,d,h,c)
}
function drawService(f,w,d,h,c){
  f.w=w
  shell(f,d,h,d*.32,c)
  door(f,-w*.23,1.38,2.31)
  sash(f,w*.21,1.59,1.13,1.38,2)
}
// Donald Insall, Wycliffe Hall, plates 2.13–14. The 1896 chapel links
// the two houses; omit the 1913 dining hall and later circulation ranges.
function wycliffe(s){
  villa(s,null,[159,828,-1.68,20.6,14.8,15.5,stock,0,5,2])
  villa(s,null,[182,913,-1.7,14.7,15.3,14.8,warm,-1,3,1])
  service(s,172,795,-1.68,14.1,8.48,8.07,stock)
  const link=front(s,175,856,-1.68,11.51)
  link.w=12.1
  shell(link,11.51,8.75,3.08,stock)
  for(const x of [-3.94,0,3.94]){
    sash(link,x,6.28,1.43,2.12,2)
    if(x)sash(link,x,2.59,1.43,2.4,2)
    else porch(link,0,false)
  }
  for(const y of [4.18,8.23])link.box(0,y,.05,12.24,.24,.31,trim)
  // Short covered passages connecting the two residences to the chapel.
  for(const v of [871,895]){
    const passage=front(s,178,v,-1.68,6.85)
    passage.w=5.07
    shell(passage,6.85,4.85,1.92,rose)
    opening(passage,0,2.41,2.42,2.35)
  }
  const p=front(s,183,883,-.1,8.64)
  p.w=18.73
  shell(p,8.64,7.57,4.17,rose,'#51615b')
  for(const a of [0,pi]){
    const b=a?face(p,0,-8.64,pi):p
    for(let i=-2;i<=2;i++){
      const x=i*3.55
      opening(b,x,3.67,1.93,3.33,3,1)
      arch(b,x,5.32,1.04,1.31,.22,.22)
      b.cyl(x,5.81,.12,.44,.44,.18,pane,16,0,pi/2)
      b.box(x-1.68,3.15,.19,.44,7.12,.62,rose)
    }
  }
  const west=face(p,-9.37,-4.32,-pi/2)
  for(const x of [-2.31,0,2.31]){
    west.box(x,1.24,.13,1.75,3.14,.21,'#463b35')
    arch(west,x,2.67,.92,.86,.32,.19)
    sash(west,x,5.13,1.18,1.87,2)
  }
  for(const [y,h,r,c] of [[5.72,12.9,1.59,rose],[10.5,.23,1.72,trim],[12.13,.37,1.74,trim]]){
    p.cyl(-9.25,y,-.31,r,r,h,c,8)
  }
  for(let i=0;i<8;i++){
    const f=face(p,-9.25,-.31,(i+.5)*pi/4)
    f.box(0,11.27,1.47,.53,1.07,.09,iron)
  }
  p.cyl(-9.25,14.62,-.31,.09,1.79,4.68,slate,8)
  p.block(-9.25,-.31,3.1,3.1)
  drive(s,p.point(-9.71,-4.32),banburyNorth,6,brick)
}

export function bradmoreVillas(s){
  districtPlan(s,'north/bradmore',drawDistrict)
}

export function drawDistrict(s){
  wycliffe(s)
  villa(s,gardens,[268,858,2.16,16.6,15.96,11.9,warm,-1,3,1,6])
  // Centre of range, bearing, width, depth, ridge, stock, cross gable,
  // bays, entrance bay and extent of the short front railing.
  for(const b of [
    [163,755,-1.68,18.7,13.46,14.5,buff,0,4,2,8],
    [155,706,-1.63,17.8,8.53,12.2,pale,1,4,1,9],
    [157,650,-1.62,15.92,16.7,11.98,stock,-1,3,1,8],
    [151,593,-1.61,15.6,14.35,13.49,buff,1,3,1,8],
    [146,500,-1.62,16.42,15.83,12.6,rose,-1,3,1,8],
    [144,456,-1.66,18.2,13.43,15.04,stock,1,4,1,8]
  ])villa(s,banburyNorth,b)
  for(const b of [

    [297,812,1.96,14.94,15.78,13.95,buff,1,3,1,6],
    [310,764,1.79,19.78,9.46,13.36,stock,-1,4,2,8],
    [314,709,1.58,19.91,11.18,14.05,buff,1,4,1,8],
    [311,650,1.56,18.31,13.39,14.4,stock,-1,4,2,8],
    [308,589,1.52,19.84,12.39,14.18,pale,1,4,1,8],
    [301,534,1.51,19.73,11.12,14.42,warm,-1,4,2,8],
    [293,466,1.45,11.7,12.94,13.9,buff,1,3,1,6]
  ])villa(s,bradmore,b)
  villa(s,norhamRoad,[262,390,3.39,19.48,10.36,13.78,buff,1,5,1,8])
  for(const b of [
    [368,345,-1.85,13.81,11.96,13.8,stock,1,3,1,6],
    [376,381,-1.81,16.31,8.91,11.9,buff,-1,3,1,6],
    [382,431,-1.76,13.14,13.78,11.86,warm,1,3,1,6],
    [389,456,-1.76,10.45,12.54,11.38,buff,-1,3,1,5],
    [401,495,-1.87,21.46,14.07,12.43,rose,1,5,2,8]
  ])villa(s,bradmore,b)
  for(const b of [
    [509,449,.43,18.9,13.8,14.29,stock,-1,4,2,8],
    [565,425,.47,15.41,11.46,14.48,buff,1,3,1,7],
    [609,407,.51,13.55,11.38,12.81,pale,-1,3,1,6],
    [643,388,.52,17.4,12.39,14.09,buff,3,4,1,7],
    [685,361,.49,21.32,10.56,13.84,stock,-1,5,2,8],
    [731,336,.48,14.39,10.96,14.2,buff,1,3,1,7]
  ])villa(s,crick,b)
  for(const b of [[446,295,16.69,10.18,3.54,14.42,warm],[478,282,15.55,10.47,3.54,14.13,buff],
    [512,269,17.82,10.49,3.54,13.77,stock],[551,253,16.71,10.46,3.54,13.42,buff],
    [592,238,16.4,11.63,3.54,13.46,buff],[641,221,20.33,11.77,3.54,14.42,stock]])pair(s,...b)
  villa(s,norhamRoad,[684,201,3.54,13.39,12.22,13.72,warm,1,3,1,6])
  // North side of Norham Road below Park Town. The smaller detached
  // houses at the bend precede the paired Wilkinson plots of 1877–80.
  for(const b of [[217,302,.36,15.6,13.47,12.6,buff,1,3,1,7],
    [252,298,.36,10.56,11.38,11.68,stock,-1,3,1,5],
    [279,289,.36,11.37,12.28,12.28,buff,1,3,1,5],
    [317,269,.49,13.62,12.68,12.92,warm,-1,3,1,6],
    [354,245,.47,10.22,10.83,12.91,buff,1,3,1,4],
    [384,230,.46,14.26,12.09,13.72,stock,-1,3,1,6],
    [421,213,.4,14.17,10.18,13.51,buff,1,3,1,6],
    [679,111,.41,12.71,10.88,13.11,buff,1,3,1,6],
    [718,93,.41,12.82,10.68,12.07,warm,-1,3,1,6]]){
    villa(s,norhamRoad,b)
  }
  for(const b of [[459,195,16.9,11.42,.399,13.94,buff],[494,181,16.78,11.39,.399,14.31,stock],
    [531,166,16.12,10.87,.399,13.74,buff],[568,152,17.26,11.32,.399,13.45,stock],
    [606,137,15.72,10.89,.399,12.98,buff],[643,121,16.11,11.1,.399,13.63,stock]])pair(s,...b)
  banburyWest(s)
  for(const b of [[207,546,1.51,13,8,3.4],[218,474,1.42,11,6,4.3],[485,473,.42,8.2,6.9,3.71],
    [456,407,.4,7.3,4.1,3.04],[381,403,-1.8,6.81,4.22,3.12],[298,486,1.54,5.2,6.17,3.09]])service(s,...b,brick)
  for(const line of [
    [[224,435],[221,535],[228,727],[232,777],[205,868],[264,900]],
    [[100,477],[221,474],[298,437]],[[108,533],[221,525],[329,493]],
    [[112,562],[222,555],[325,555]],[[115,631],[224,623],[333,618]],
    [[119,676],[225,668],[334,676]],[[122,727],[228,725],[332,731]],
    [[129,780],[231,780],[323,796]],[[224,816],[302,842]],
    [[375,361],[453,334],[638,240],[742,205]],
    [[410,419],[503,386],[691,286],[754,252]],
    [[421,395],[452,475]],[[473,389],[519,505]],[[515,366],[560,459]],
    [[553,348],[595,436]],[[593,322],[636,409]],[[630,306],[675,381]],[[678,281],[719,359]],
    [[414,291],[457,402]],[[458,273],[501,374]],[[488,261],[530,356]],
    [[526,247],[565,338]],[[565,232],[603,319]],[[606,214],[640,298]],[[651,197],[688,271]]
  ])for(let i=1;i<line.length;i++)fence(s,manorPoint(line[i-1]),manorPoint(line[i]),1.39,'#626337')
  for(const [u,v,h] of [[153,969,13],[174,953,9],[143,899,11],[209,881,8],[138,788,9],[213,774,12],
    [251,803,10],[260,741,11],[199,736,9],[198,688,12],[247,644,13],[193,615,8],[273,610,11],
    [193,553,13],[271,562,7],[250,506,9],[195,447,12],[155,404,11],[278,419,8],[384,397,7],
    [430,368,9],[478,352,10],[421,459,9],[536,381,8],[600,344,11],[649,327,8],[726,302,9],
    [401,323,8],[534,314,10],[579,306,8],[689,244,7],[189,323,9],[320,299,8]])tree(s,...manorPoint([u,v]),h)
}

// OS west sheet. Oxford History, Banbury Road numbering table: the
// seven North Parade houses predate the nursery's 1897 glasshouse.
function banburyWest(s){
  for(const b of [
    [67,1037,1.8,16.8,14.4,13.07,warm,-1,3,1,7],
    [58,1001,1.76,15.8,11.79,12.57,buff,1,3,1,7],
    [52,931,1.84,13.7,14.02,13.34,stock,-1,3,1,6],
    [48,906,1.77,10.2,10.71,12.9,buff,1,3,1,4],
    [45,881,1.78,10.56,11.7,12.18,stock,1,3,1,4],
    [56,803,1.64,16.94,10.23,13.92,warm,1,4,1,7],
    [52,773,1.63,11.57,10.88,13.41,buff,-1,3,1,5],
    [51,728,1.63,13.76,12.25,15.71,stock,1,3,1,6],
    [46,702,1.62,11.94,13.52,13.63,warm,-1,3,1,6],
    [46,678,1.62,7.8,12.7,12.95,buff,1,2,0,3],
    [48,651,1.62,10.47,10.91,12.89,pale,-1,3,1,5],
    [45,621,1.62,10.17,13.04,13.38,buff,1,3,1,5],
    [44,592,1.61,11.3,12.17,12.21,stock,-1,3,1,5],
    [42,566,1.63,10.61,9.84,12.54,warm,1,3,1,5],
    [25,391,1.82,10.39,9.65,11.56,buff,-1,3,1,5],
    [8,363,1.82,10.68,12.26,11.41,stock,1,3,1,5],
    [4,335,1.82,12.49,11.91,12.38,buff,-1,3,1,5],
    [-15,306,1.82,16.93,12.4,13.06,stock,1,3,1,6]
  ])villa(s,banburyNorth,b)
  const row=front(s,43,478,1.71,9.02)
  row.w=32.9
  shell(row,9.02,9.69,2.68,pale)
  for(let i=0;i<7;i++){
    const x=(i-3)*4.7
    door(row,x-1.16,1.06,2.4)
    for(const y of [1.98,5.16,8.21]){
      sash(row,x+.87,y,1.31,1.81,2)
      if(y>2)sash(row,x-1.16,y,1.11,1.81,2)
    }
    if(i%2)stack(row,x+2.31,12.34,-4.58,4,brick)
    for(const y of [3.53,9.32])row.box(x,y,.14,4.7,.19,.29,cream)
  }
  // Victoria Nursery glass, iron ribs and low brick plinth.
  for(const [u,v,w,d] of [[47,538,14.62,5.83],[-4,557,26.18,6.46]]){
    const g=front(s,u,v,.22,d)
    g.block(0,-d/2,w,d)
    g.box(0,.19,-d/2,w,1.49,d,rose)
    g.box(0,1.86,-d/2,w,1.94,d,'#627776')
    pitch(g,0,2.84,-d/2,w,d,1.84,'#798986',pane)
    for(let x=-w/2;x<=w/2;x+=.96)for(const k of sides){
      g.box(x,1.87,(k-1)*d/2,.067,2.16,.14,cream)
      g.beam(x,2.94,(k-1)*d/2,x,4.81,-d/2,.11,cream)
    }
  }
  for(const [u,v,h] of [[27,1013,11],[83,958,9],[16,908,12],[77,778,10],[8,733,9],[12,677,13],
    [14,639,8],[7,583,11],[7,410,10],[183,292,9],[277,236,9],[355,191,8],[444,151,11],
    [489,134,8],[564,108,9],[625,79,12],[683,63,8]])tree(s,...manorPoint([u,v]),h)
}
