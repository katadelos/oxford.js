import {mitres} from '../../survey/streetProfile.js'
import {thomasRoads} from '../../survey/thomasSurvey.js'
import {retain} from '../../core/placement.js'
import {run,face,sides,pi,stack,wall,pediment,iron,cream,brick,slate} from '../../architecture/range.js'
import {portals} from '../../architecture/portal.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {industrialRange} from '../../architecture/industrial.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {crossGable} from '../../architecture/gable.js'
import {cutLights,archedLight,stoneWash} from '../../architecture/pointedLights.js'
import {archOrder} from '../../architecture/lombard.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {archedPorch} from './thomasChurch.js'

const source='POX0081074 and OS town plan. Oxford Heritage Walks IV pp.25–27. POX0108943 (1968), POX0134017/18 (1906), POX0202410 (1972).'
const red=material('brick','#a24e36'),rubble=material('rubble','#ad9e83'),stone='#cbb896'
const tile=material('tile','#814737'),grey=material('slate',slate)
const portal=portals({stone,trim:cream})

function range(id,from,to,depth,eaves,rise,wall,cover=grey,gableEnds=sides){
  return streetRange({id:'st-thomas/'+id,period:1907,source,from,to,wall,depth,eaves,gableEnds,
    roof:{type:'pitched',rise,cover},inferred:'Plate controls outline. Secondary light schedules, heights and court-facing doors estimated.'})
}

function light(g,id,x,y,width,height,lights=2){
  g.opening({id,x,y,width,height,lights,kind:'square',sill:false,bars:height>1.97?1:0,rows:5})
  stoneWash(g,{x,sill:y-height/2-.028,width,stone,ear:.016})
}

function vicarage(){
  // Rolfe 1893, City Engineer 2061 OS. The tall porch crosses the
  // string. The smaller gable belongs to the next window, not the bay.
  const {front,rear}=range('vicarage',[-398,312.6],[-375,311.24],8.55,6.99,4.17,red,tile)
  for(const x of [-8.36,2.58,8.07]){
    light(front,'upper-'+x,x,5.13,x===2.58?2.09:1.72,1.59,x===2.58?3:2)
    if(x===2.58)for(const k of sides)light(front,'paired-'+k,x+k*1.23,1.92,1.34,1.91)
    else if(x<0)light(front,'lower',x,1.94,1.93,2.03,2)
    else front.bay({id:'study',x,width:4.05,frontWidth:3.3,base:.39,top:3.02,projection:.67,
      height:1.87,y:1.79,lights:4,columns:2,rows:5,surround:stone})
  }
  for(const x of [-8.48,-4.58,-.68])for(const y of [1.85,5.04])light(rear,'room-'+x+'-'+y,-x,y,1.57,1.74)
  for(const [y,h] of [[.75,.143],[3.6,.107],[4.18,.082],[5.99,.096]])
    front.course({y,height:h,depth:.062,material:stone})
  const small=crossGable(front,'east-gable',{x:2.58,width:3.72,eaves:6.99,rise:1.94,depth:2.44,wall:red,cover:tile,coping:stone})
  small.box(0,7.03,.06,3.54,.15,.19,stone)
  const porch=face(front,-3.02,1.84)
  porch.w=5.71
  const g=archedPorch(porch,{id:'vicarage-entry',depth:1.84,eaves:6.99,rise:2.64,width:1.92,
    height:3.11,spring:1.92,continued:true,stone,trim:cream,wall:red,cover:tile,source})
  light(g,'chamber',0,5.11,2.78,1.61,4)
  for(const k of sides){
    const slope=face(porch,k*porch.w/2,-.92,k*pi/2)
    eavesGutter(slope,2.017,6.861,.222)
    fallPipe(slope,.548*k,6.861,0,.222)
    for(const y of [4.18,5.99])slope.box(0,y,.018,1.84,.082,.083,stone)
    for(const y of [1.872,4.181,5.984,6.95])g.box(k*2.706,y,.018,.338,.11,.107,stone)
    g.beam(k*2.86,7.087,.128,0,9.822,.128,.081,cream)
  }
  eavesGutter(front,7.09,6.869,.231,-7.718)
  eavesGutter(front,4.927,6.869,.231,8.004)
  for(const x of [-10.624,10.06])fallPipe(front,x,6.869,0,.231,.191)
  g.box(0,7.836,.061,.648,1.113,.151,stone)
  for(const k of sides)g.box(k*.112,7.886,.147,.173,.819,.04,iron)
  for(let i=0;i<8;i++)g.box(0,7.502+.106*i,.185,.467,.051,.106,tile,0,0,.618)
  for(const y of [4.18,5.99])g.box(0,y,.017,5.71,.082,.086,stone)
  portal(front,{id:'front-door',x:-3.02,cut:true,width:1.61,height:2.96})
  stack(front,-10,10.77,-4.17,4,brick)
  stack(front,5.35,11.47,-4.09,5,brick)
  const wing=range('vicarage-wing',[-375.51,302.7],[-376.09,293.01],8.52,7.21,4.21,red,tile,[-1,1])
  for(const x of [-3.18,0,3.18]){
    if(x)light(wing.front,'ground-'+x,x,1.91,1.63,1.81)
    else wing.front.door({id:'yard',width:1.29,height:2.29,kind:'boarded'})
    light(wing.front,'upper-'+x,x,5.21,1.55,1.72)
    light(wing.rear,'back-'+x,-x,4.94,1.48,1.71)
  }
  const annex=range('vicarage-west',[-404.59,312.93],[-398,312.6],5.66,3.55,2.12,red,tile,[-1])
  annex.front.opening({id:'west',x:0,y:1.85,kind:'tracery',pattern:'panel',width:2.64,height:2.37,rise:.95,lights:3,bars:0})
  // Two separate outbuildings on the Becket Street plot strips. The
  // eastern garden wall steps out at the southern one, below the cart shed.
  for(const [id,a,z,d,w,h] of [['north',-421.99,296.03,5.28,6.59,2.96],['south',-420.96,306.71,4.93,6.62,3.21]]){
    const shed=range('becket-'+id,[a,z],[a,z+w],d,h,d*.32,red,grey,[1])
    shed.front.door({id:'shed',x:-1.23,width:1.49,height:2.25,kind:'boarded',paint:'#504539'})
    light(shed.front,'work',1.14,1.68,1.49,1.26)
    light(shed.ends[1],'end',0,2.39,1.13,.83)
    wall(a+d,z+w,-407.43,z+w-.29,1.51,brick)
  }
  const hall=range('hall',[-353.83,306.19],[-335.33,305.2],6.73,5.43,3.49,red)
  for(const i of [-2,-1,0,1,2]){
    for(const f of [hall.front,hall.rear])
      f.opening({id:'hall-'+i,x:i*3.37,y:2.77,width:1.93,height:3.11,kind:'tracery',pattern:'y',lights:2,bars:0,rise:.98})
  }
  portal(hall.ends[1],{id:'door',cut:true,width:1.63,height:2.83})
}

function parishSchools(){
  // The inset separates two ranges with a small court in the middle.
  // Both are still standing after the transfer of pupils to Osney Lane.
  for(const [id,a,z,A,Z,d] of [['girls-west',-349.32,339.13,-350.28,319.48,5.24],
    ['girls-east',-333.58,338.46,-334.55,318.96,6.24]]){
    const {front,rear,ends}=range(id,[a,z],[A,Z],d,7.23,3.19,rubble)
    for(const g of [front,rear]){
      for(let i=-2;i<=2;i++)for(const y of [1.87,5.19]){
        if(id==='girls-west'&&g===front&&i===-2&&y<3)continue
        light(g,'class-'+i+'-'+y,i*3.78,y,2.19,2.06,3)
      }
    }
    light(ends[-1],'class',0,4.99,2.58,2.33,3)
    ends[-1].door({id:'entry',width:1.42,height:2.51,kind:'boarded'})
    light(ends[1],'rear',0,4.94,2.44,2.13,3)
    stack(front,6.74,10.34,-d/2,3,brick)
  }
  const link=range('girls-link',[-349.53,321.64],[-341.11,321.2],4.97,4.22,2.59,rubble,grey,[])
  link.front.door({id:'yard',width:1.29,height:2.48})
  for(const k of sides)light(link.front,'class-'+k,k*2.53,2.01,1.81,2.23)
  // Short return at the school end of the court. The OS projection is
  // clearer than POX0081074 here. Low eaves and entrance use inferred.
  // Keep the ridge below the first upper sill of the west range.
  const entry=range('girls-porch',[-349.24,340.73],[-343.83,340.47],5.58,3.04,.91,rubble)
  entry.front.door({id:'porch',width:1.34,height:2.43,kind:'boarded',paint:'#514539'})
  for(const k of sides){
    light(entry.front,'entry-'+k,k*1.71,1.82,1.07,1.48)
    light(entry.ends[1],'side-'+k,k*1.33,1.98,1.63,1.35)
  }
  // Coombe's dated panel faces north. The pediment turns into the
  // narrow former Church Street, through the east gable (CHR 627228).
  const {front,rear,ends}=range('coombe',[-361.54,356.33],[-370.95,356.11],7.03,5.91,3.94,
    material('rubble','#99886e'),material('slate','#837665'))
  for(const k of sides){
    for(const y of [1.57,4.44])light(front,'school-'+k+'-'+y,k*2.89,y,1.82,1.57,3)
    light(rear,'upper-'+k,k*2.47,4.47,1.76,1.39)
    const g=crossGable(front,'dormer-'+k,{x:k*2.66,z:-.439,width:1.62,depth:2.16,
      base:5.91,eaves:7.64,rise:.85,wall:rubble,cover:grey,coping:stone})
    g.opening({id:'loft',x:0,y:7.04,width:1.12,height:1.01,kind:'casement',lights:2,rows:3})
  }
  // The date is readable. Keep the rest of the tablet unlettered.
  front.box(0,4.43,.048,1.54,1.27,.19,stone)
  front.box(0,5.147,.109,1.962,.169,.357,cream,0,0,.11)
  front.box(0,5.027,.136,1.81,.089,.238,stone)
  front.box(0,3.809,.102,1.73,.126,.341,stone)
  for(const k of sides){
    front.box(k*.732,4.438,.149,.098,1.148,.101,cream)
    for(const y of [3.921,4.944])front.box(k*.731,y,.128,.176,.106,.186,stone)
    for(const y of [1.57,4.44]){
      front.box(k*2.89,y+.831,.018,1.994,.073,.113,stone)
    }
    eavesGutter(front,4.791,5.801,.241,k*2.398)
    fallPipe(front,k*4.326,5.801,0,.241,.137)
  }
  inscription(front,{text:'1702',y:4.34,z:.155,height:.235,colour:'#6c5943'})
  ends[-1].door({id:'school-door',width:1.16,height:2.37,paint:'#49362a'})
  pediment(ends[-1],0,2.64,1.81,.61)
  light(ends[-1],'east',0,4.44,1.43,1.58)
  stack(front,3.99,10.03,-3.51,3,brick)
  const boys=range('boys',[-369.7,364],[-369.7,379.2],8.62,4.96,3.9,rubble)
  for(let i=-1;i<=1;i++)boys.front.opening({id:'hall-'+i,x:i*4.59,y:2.54,width:2.61,
    height:2.83,kind:'tracery',lights:3,bars:0,rise:1.03})
  boys.ends[-1].door({id:'yard',width:1.45,height:2.63,kind:'boarded'})
  for(let i=-1;i<=1;i++)light(boys.rear,'rear-'+i,i*4.59,2.54,2.12,2.64,3)
}

function conventGate(){
  // Rolfe 1886. POX0202410 shows the canopy and robed figure above the
  // point. The corrugated shed beyond and later locked grille are omitted.
  const gate=run(-355.42,357.24,-361.5,357.18)
  const g=archedPorch(gate,{id:'convent-gate',depth:1.09,eaves:4.18,rise:2.47,
    width:3.27,height:3.89,spring:2.23,stone:'#99583b',trim:'#b58967',wall:red,cover:tile,source})
  g.box(0,4.62,.129,.69,.144,.49,stone)
  g.box(0,4.49,.061,.48,.13,.34,stone)
  drapedStatue(g,{x:0,y:4.69,z:.16,height:1.03,bow:.106,folds:6,colour:cream,range:185})
  g.box(0,5.88,.114,.74,.174,.59,stone)
  const canopy=retain(g,'convent-canopy')
  for(let i=-2;i<=2;i++)canopy.cyl(i*.142,5.746,.36,.068,.016,.197,stone,6)
  g.part('figure',{kind:'statue',x:0,y:5.24,width:.81,height:1.72,projection:.41})
  for(const k of sides){
    const leaf=face(g,k*1.58,-.56,k*pi/2)
    for(let j=0;j<8;j++)leaf.box((j-3.5)*.136,1.24,0,.034,2.52,.037,iron)
    for(const y of [.25,2.33])leaf.box(0,y,0,1.12,.059,.059,iron)
  }
}

function community(){
  // The former Church Street ends here. Leave access to the sisters'
  // buildings but no continuation out to Osney Lane (closure in 1892).
  conventGate()
  for(const [id,from,to,depth,h,n] of [
    ['cloister-east',[-332.92,368.26],[-332.6,395.1],5.85,8.32,6],
    ['cloister-west',[-345.84,395.07],[-345.94,369.52],6.96,7.46,5],
    ['refectory',[-354.11,401.88],[-340.92,401.58],6.33,6.19,3],
    ['lodge',[-355.82,368.95],[-355.77,376.3],2.64,6.88,2],
    ['infirmary',[-343.42,438.69],[-323.75,435.26],6.76,6.93,5]]){
    const {front,rear,ends}=range(id,from,to,depth,h,depth*.53,material('brick',id==='infirmary'?'#995442':'#9c5b41'),tile)
    for(let i=0;i<n;i++){
      const x=front.w*((i+.5)/n-.5)
      for(const g of [front,rear]){
        if(i===1&&g===front)g.door({id:'door',x,width:1.34,height:2.5,kind:'boarded',paint:'#453226'})
        else light(g,'lower-'+i,x,1.71,1.86,1.88,3)
        g.opening({id:'room-'+i,x,y:h-1.57,width:1.24,height:1.81,kind:'sash',lights:2,rows:4})
      }
    }
    if(depth<4)light(ends[1],'landing',0,4.53,1.22,1.97)
    if(depth>4)for(const k of sides)light(ends[k],'loft',0,h+.81,1.06,1.12)
    stack(front,-front.w*.31,h+depth*.53,-depth/2,3,brick)
  }
  const chapel=range('chapel',[-335.78,415.53],[-324,415.1],8.38,6.96,5.54,rubble,grey,[1])
  const arm=range('transept',[-335.62,418.67],[-336.21,402.02],9.36,7.07,5.68,rubble,grey)
  // Cut plate tracery inferred. Carry a fine roll round each foil
  // and a deeper weather moulding above the encompassing arch.
  const order=gothicOrder(chapel.front,{stone,trim:cream,style:'earlyEnglish'})
  function piercedHead(g,{id,x,sill,width,height,lights,rise,lower,foils}){
    cutLights(g,{id,x,sill,width,height,lights,rise,stone,trim:cream,holes:[
      ...lower,...foils.map(([u,v,r,n])=>({mouth:roundel(u,v,r,n),maxBevel:.021}))]})
    order.label(g,{x,width:width+.131,spring:sill+height-rise,rise:rise+.092,drop:.103})
    for(const [u,v,r] of foils)archOrder(g,x+u,sill+v,r+.011,.031,.044,[stone],{angle:2*pi,depth:.042})
  }
  for(const [g,n] of [[chapel.front,3],[chapel.rear,3],[arm.rear,4]]){
    for(let i=0;i<n;i++)piercedHead(g,{id:'lancet-'+i,x:g.w*((i+.5)/n-.5),sill:1.745,width:1.99,
      height:3.83,lights:2,rise:1.34,lower:sides.map(k=>archedLight(.44*k,.128,.739,2.146,.451,{cusps:3})),
      foils:[[0,3.012,.416,4]]})
    const lip=g===arm.rear?6.942:6.831
    eavesGutter(g,g.w+.113,lip,.207)
    for(const k of sides)fallPipe(g,k*(g.w/2-.354),lip,0,.207)
  }
  for(const g of [chapel.ends[1],arm.ends[-1]])piercedHead(g,{id:'great',x:0,sill:1.845,width:3.77,height:5.07,
    lights:4,rise:2.08,lower:[-3,-1,1,3].map(i=>archedLight(.444*i,.134,.754,2.585,.471,{cusps:5})),
    foils:[[-.819,3.488,.418,4],[.819,3.488,.418,4],[0,4.019,.509,6]]})
  order.finish()
  portal(arm.front,{id:'side',x:-6.28,width:1.21,height:2.56,cut:true})
  wall(-357.6,395.7,-356,440.54,1.93)
  wall(-356,440.54,-343.4,438.69,1.91)
  // POX0081074. Start behind the convent's Hollybush return. Take
  // the sweep of the back of the flags and return to the infirmary
  // before Osney Lane. Keep the coping wholly behind that boundary.
  const [line,,,profile]=thomasRoads[5],normal=mitres(line)
  const boundary=line.map(([a,b],i)=>{
    const d=profile[i].right+profile[i].width/2+.285
    return [a+normal[i][0]*d,b+normal[i][1]*d]
  })
  const at=b=>{
    const i=boundary.findIndex(p=>p[1]>=b)
    const [x,z]=boundary[i-1],[X,Z]=boundary[i]
    return [x+(X-x)*(b-z)/(Z-z),b]
  }
  const garden=[[-323.94,366.85],at(366.85),...boundary.filter(([,b])=>b>366.85&&b<434.7),
    at(434.7),[-323.88,434.94]]
  for(let i=1;i<garden.length;i++)wall(...garden[i-1],...garden[i],1.75,brick)
  wall(-361.18,390.76,-357.6,395.7,1.84)
}

function simonds(){
  // OS Osney, Cattle Pens opposite. A short lodge, open court
  // and then the long bottling hall. Carry the pitched roof over
  // the whole range. The old west return cut across Becket Street.
  for(const [id,from,to,d,n,levels] of [
    ['bottling',[-407.28,450.89],[-412.57,422.07],9.44,7,2],
    ['barley',[-386.8,417.36],[-404.2,418.34],11.98,4,2],
    ['cellar',[-385,410],[-380.8,442.4],6.51,7,2],
    ['stores',[-374,413],[-373.48,438.74],6.43,5,1],
    ['depot',[-418.28,415.76],[-419.46,409.04],5.46,2,1]]){
    const hall=id==='bottling'
    const {left}=industrialRange({id:'st-thomas/'+id,source,period:1907,from,to,depth:d,bays:n,levels,
      wall:material('brick',id==='depot'?'#94503a':'#98583d'),rise:Math.min(d*.34,3.57),segmental:true,
      floor:id==='barley'?3.89:levels===1?3.86:3.08,hoist:hall?3:undefined,
      graded:true,doors:n>5?[1,n-2]:[1],rearDoors:id==='depot'?[0]:[],
      inferred:'Hoist, brickwork and service bays on the depot plan.'})
    if(hall){
      left.sign('SIMONDS',0,3.24,.134,7.24,.53,'#50332b',cream)
    }
  }
  wall(-407.28,450.89,-403.6,448.79,2.14,brick)
  wall(-396.51,447.62,-363.11,441.34,2.14,brick)
  // POX0081074: two transverse ranges behind the malt house. Set
  // their long axes separately. The access from the east narrows
  // distinctly before the end wall. Do not copy the sorting office.
  const bays=range('malt-yard',[-415.63,415.28],[-388.72,411.97],5.81,4.58,2.05,red)
  for(let i=-3;i<=3;i++){
    const x=i*3.83
    if(i===2||i===-2)bays.front.door({id:'load-'+i,x,width:2.81,height:3.14,kind:'boarded',paired:true})
    else light(bays.front,'yard-'+i,x,2.16,1.84,1.94,3)
    light(bays.rear,'vent-'+i,-x,3.59,1.38,.67)
  }
  bays.ends[1].door({id:'entry',width:1.31,height:2.33,kind:'boarded'})
  const lean=range('malt-lane',[-414.61,404.63],[-391.36,404.63],3.23,2.92,1.17,
    material('wood','#6d5642'),grey,[1])
  for(let i=-2;i<=2;i++){
    lean.front.door({id:'stall-'+i,x:i*4.56,width:2.86,height:2.31,kind:'boarded',paired:true,paint:'#544536'})
    lean.front.box(i*4.56,2.43,.054,3.12,.17,.214,'#4a382a')
  }
  // Separated service buildings, clear of both the east malt wall
  // and the rear of the boys' school. Roof breaks and uses estimated.
  for(const [id,a,z,d,w,h] of [['east',-376.72,396,3.29,11.62,3.54],
    ['south',-379.08,408.61,4.21,7.19,3.01],['court',-368.1,410.57,5.82,6.83,3.43]]){
    const shed=range('malt-'+id,[a,z],[a,z-w],d,h,d*.39,red)
    shed.front.door({id:'yard',x:-w*.207,width:1.76,height:2.47,kind:'boarded',paired:true})
    light(shed.front,'high',w*.23,h-.99,1.74,1.11,3)
    if(d>4)light(shed.ends[1],'loft',0,h+.27,1.24,.86)
  }
}

export function parish(){
  vicarage()
  parishSchools()
  community()
  simonds()
}
