import {run,face,sides,pi,groundLevel,gradedSill,brick} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {spray} from '../../architecture/beddingPlants.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {gravel,parcel,path,lawn} from '../../landscape/cover.js'
import {ivy} from '../../landscape/shoots.js'
import {standard,shrub} from '../../landscape/trees.js'
import {iron} from '../../union/streetFabric.js'

const rubble=material('rubble','#b39f81'),buff=material('weatheredAshlar','#c7b392')
const red=material('brick',brick),tile=material('tile','#894937')
const lime='#a5947c',paint=material('wood','#394c40'),oak=material('wood','#634631')
const soil={...gravel,colour:'#674e35',priority:31},hoggin={...gravel,colour:'#af9974',priority:24}

// Oxford Archaeology West Quadrangle §1.3.27. Keep the division
// walls low behind the higher Alfred Street enclosure. Local steps
// in the coping follow the falls along the long narrow plots.
export function boundary(a,b,A,B,h=1.81,c){
  const length=Math.hypot(A-a,B-b),count=Math.ceil(length/7.4)
  const dx=(A-a)/count,dz=(B-b)/count,brickwork=c===brick
  for(let i=0;i<count;i++){
    const f=run(a+i*dx,b+i*dz,a+(i+1)*dx,b+(i+1)*dz)
    const w=f.w,body=brickwork?red:rubble
    f.box(0,h/2-.39,0,w+.041,h+.78,.281,body)
    f.box(0,.059,0,w+.028,.415,.335,body)
    f.box(0,h+.009,0,w+.043,.056,.352,brickwork?red:lime)
    f.block(0,0,w,.281,false)
    const n=Math.ceil(w/(brickwork?.233:.684)),u=w/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*u-w/2
      if(brickwork){
        for(const k of sides)f.box(x,h+.068,k*.091,u-.006,.052,.213,tile,0,0,k*.357)
      }else{
        f.box(x,h+.087,0,u-.007,.103,.374,buff)
        f.box(x,h+.143,0,u-.022,.023,.344,buff)
      }
    }
    if(i===0||i===count-1||h>=2){
      for(const k of sides){
        if(k<0&&i>0)continue
        const x=k*w/2
        f.box(x,h/2-.164,0,.354,h+.438,.36,body)
        f.box(x,h+.101,0,.414,.134,.426,buff)
        f.box(x,h+.196,0,.386,.058,.394,buff)
      }
    }
    if(h>=2&&w>4.97&&i%3!==1){
      for(const k of sides){
        const g=face(f,0,k*.143,k===1?0:pi),x=k*(1.23-i%2)
        ivy(g,[[x,1.048,.023,.387,1.061],[x+.36,1.646,.031,.765,.443],
          [x-.691,1.31,.032,.718,.512],[x-.451,.387,.053,.927,.396]])
      }
    }
  }
}

// Each leaf swings well back against the inside of its wall. The
// pintles are on the projecting arris, above a single graded crossing.
export function gardenGate(a,b,A,B,hand,height=2.04,swing=2.304){
  const f=run(a,b,A,B),w=f.w,clear=w-.438
  for(const k of sides){
    const x=k*w/2
    f.box(x,height/2-.227,0,.414,height+.613,.435,rubble)
    f.box(x,height+.183,0,.501,.152,.519,buff)
    f.box(x,height+.278,0,.447,.061,.477,buff)
    f.obstacle(x,0,.414,.435)
  }
  for(const k of clear>2.6?sides:[-1]){
    const pivot=k*(clear/2+.027)
    // On a carriage opening, fold one leaf each way. Keep the free
    // corners clear of the coping and the street approach.
    const angle=-hand*(k<0?swing:pi-swing)
    const g=face(f,pivot,hand*.268,angle)
    const span=clear>2.6?clear/2:clear
    gateLeaf(g,span,height-.168,gradedSill(g,span/2,span,.12))
    for(const y of [.309,height-.258])f.box(pivot+k*.056,y,hand*.221,.126,.091,.099,iron)
  }
  pavedApron(f,-clear/2,-.511,clear,1.022,Math.max(2,Math.round(clear/.627)),2,.072,.052)
}

function gateLeaf(g,clear,h,rise){
  const n=Math.round(clear/.123),step=clear/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*step
    g.box(x,rise+h/2,0,step-.004,h,.041,paint)
    g.box(x+.5*step-.009,rise+h/2,-.021,.015,h,.018,paint)
  }
  for(const y of [rise+.189,rise+h-.209]){
    g.cyl(0,y,0,.029,.029,.133,iron,12)
    g.box(clear/2,y,.056,clear,.115,.085,oak)
    g.box(clear*.295,y,-.031,clear*.601,.067,.019,iron)
    for(let i=0;i<4;i++)g.cyl(.086+i*clear*.151,y,-.048,.013,.013,.016,iron,8,0,pi/2)
  }
  g.beam(.071,rise+.247,.06,clear-.076,rise+h-.27,.06,.085,oak)
  g.box(clear/2,rise+h,.006,clear+.01,.049,.079,paint,0,0,.146)
  g.box(clear-.076,rise+.921,-.027,.071,.231,.017,iron)
  g.box(clear-.076,rise+.921,-.087,.024,.184,.027,iron)
  for(const k of sides)g.box(clear-.076,rise+.921+k*.083,-.067,.025,.023,.079,iron)
  g.obstacle(clear/2,.028,clear,.159)
}

// These are uses of the enclosed strips, not records of planting or
// species. Keep high fruit bushes to the rear, the bean sticks up the
// middle and a pair of plank ends retaining the loose soil at the path.
function kitchen(s,a,b,A,B,beans){
  const g=run(a,b,A,B),n=Math.ceil(g.w/.824),l=g.w/n
  parcel([[-g.w/2,-.676],[g.w/2,-.676],[g.w/2,.676],[-g.w/2,.676]].map(p=>g.survey(...p)),soil)
  for(const k of sides){
    const u=k*(g.w/2-.026)
    g.box(u,groundLevel(g,u)+.044,0,.047,.189,1.352,oak)
    for(const j of sides)g.box(u-k*.054,groundLevel(g,u)+.064,j*.544,.075,.317,.068,oak)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*l-g.w/2,y=groundLevel(g,x)
    for(const k of sides){
      const z=k*.632
      g.box(x,y+.042,z,l-.005,.166,.089,red)
      shrub(s,...g.survey(x,k*.312),beans?.617+.094*(i%3):.328+.057*((i+(k+1))%3))
      if(beans)g.beam(x,y,k*.41,x,y+1.813,-k*.092,.028,oak)
      else spray(g,x-.201,y+.041,k*.228,i+1,k<0?'#d09b79':'#e5daac')
    }
    if(beans){
      g.box(x,y+1.49,0,l+.021,.031,.031,oak)
      if(i%2)shrub(s,...g.survey(x,0),1.232)
    }
  }
}

export function gardenStrips(s){
  gardenGate(107.88,-192.51,109.64,-193.09,1)
  gardenGate(110.16,-183.18,112.01,-183.82,1)
  gardenGate(88.15,-148.06,90.12,-142.7,-1)
  gardenGate(119.2,-257.21,116.5,-256.26,1,1.63,1.793)
  // The back path below the school meets the head of Alfred Lane
  // outside the garden division. Its surface and planting are inferred.
  path([[46.2,-251.2],[44.99,-255.68],[45.51,-257.43],[52.07,-260.77],
    [60.92,-265.278],[69.11,-269.28]],1.484,hoggin)
  for(const [a,b,A,B,n] of [[47.34,-256.78,68.95,-267.58,16],[53.76,-262.996,67.59,-269.96,11]]){
    const f=run(a,b,A,B)
    for(let i=0;i<n;i++)if(i%5!==2)
      shrub(s,...f.survey(f.w*((i+.5)/n-.5),.138*Math.sin(i)),.916+.204*Math.cos(i))
  }
  // Paving in the actual arch of the Eagle and Child is drawn by
  // eagleYardLane; these are the beaten surfaces between the rows.
  for(const points of [
    [[82.29,-239.03],[114.32,-251.59],[120.05,-253.48],[119.2,-257.21],[78.5,-240.54]],
    [[85.74,-230.92],[117.36,-242.89],[119.11,-241.99],[118.51,-240.26],[87.52,-228.65]],
    [[130.04,-239.52],[141.83,-242.68],[143.09,-238.29],[131.37,-236.34]],
    [[77.83,-403.82],[95.34,-410.694],[96.29079,-403.65172],[77.74,-396.29]],
    [[107.88,-192.51],[148.8,-206.78],[150.96,-197.26],[110.16,-183.18]],
    [[77,-181.51],[87.87,-185.39],[91.21,-176.62],[79.94,-172.75]]
  ])parcel(points,gravel)
  for(const points of [
    [[88.15,-148.06],[160.49,-172.74],[169.63,-144.48],[96.91,-119.73]],
    [[57.23,-367.98],[91.44,-308.95],[126.04,-324.01],[102.24,-389.62]],
    [[49.12,-255.61],[84.11,-272.36],[101.92,-253.78],[77.96,-241.38]]
  ])parcel(points,lawn)
  // Stop at each wall. The branches meet actual steps at the east
  // end of the meeting room and either end of the domestic chapel.
  for(const line of [
    [[108.565,-193.34],[111.085,-183.50],[114.023,-174.31],[117.96,-175.698],[120.329,-172.688]],
    [[111.085,-183.50],[91.53,-176.77],[94.23,-169.14]],
    [[121.71,-190.62],[144.57,-198.29]],
    [[89.135,-145.38],[109.37,-152.32],[120.74,-156.196],[137.86,-162.062],[136.831,-165.237]],
    [[98.19,-123.24],[126.19,-132.658],[129.69,-122.91]],
    [[117.72,-256.71],[117.06,-257.998],[115.52,-257.865],[114.353,-258.937],
      [107.804,-256.559],[104.614,-255.073],[104.133,-256.105]],
    [[107.804,-256.559],[107.324,-257.591]],
    [[78.49,-301.96],[91.13,-308.5],[93.25,-305.24],[119.87,-316.57]],
    [[82.6,-269.26],[65.31,-261.05],[67.66,-254.5]],
    [[65.18,-368.66],[84.98,-377.77]],[[70.52,-351.5],[95.81,-360.217]],
    [[82.665,-328.49],[98.12,-334.17]],[[95.43,-310.42],[111.19,-316.93]]
  ])path(line,1.132,hoggin)
  for(const [a,b,A,B,beans] of [
    [96,-141,114,-147,true],[99,-128,119,-135,false],[126,-161,136,-164.4,false],
    [91,-224,114,-232,true],[92,-221,115,-229,false],[74,-272,86,-278,true],
    [75,-268,83,-272,false],[88,-326,99,-330,false],[73,-354,88,-360,true]
  ])kitchen(s,a,b,A,B,beans)
  // POX0149564 after clearance: a tall crown behind Nos 57–59.
  // Its site and species are estimated from the retained garden width.
  for(const [x,z,h] of [[141.24,-191.61,13.78],[99.76,-179.11,8.446],[87.59,-168.47,6.941],
    [105.16,-158.39,8.33],[116.66,-141.64,8.12],[127.39,-147.62,9.37],[95.14,-267.39,8.16],
    [85.91,-349.47,7.9],[88.74,-338.39,8.885],[76.44,-370.26,9.86]])
    standard(s,x,z,h,'orchard',{spread:.637})
  for(const [a,b,A,B,n] of [
    [81.25,-173.97,105.89,-182.47,18],[79.31,-180.89,105.28,-190.15,19],
    [92.71,-137.34,118.33,-146.236,19],[94.82,-132.924,123.94,-143.1,21],
    [98.411,-118.58,119.21,-125.62,16],[98.91,-149.04,114.96,-154.38,12],
    [74.68,-340.55,91.11,-347.13,13],[71.1,-358.81,90.551,-366.96,15],
    [69.12,-371.35,81.26,-376.77,10],[94.38,-305.91,113.67,-314.12,15],
    [96.51,-249.617,108.705,-254.748,11],[86.112,-270.84,92.76,-258.91,11],[66.18,-264.31,80.97,-271.66,12]
  ]){
    const f=run(a,b,A,B)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5),z=.153*Math.sin(.67*i)
      shrub(s,...f.survey(x,z),[1.15,1.36,.883,.759,1.01][i%5])
    }
  }
}
