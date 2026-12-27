import {spatialIndex} from '../../core/spatial.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {onRailway} from '../../rail/line.js'
import {wortonRoads} from '../../survey/worton.js'
import {begbrokeRoads} from '../../survey/begbroke.js'
import {yarntonRoads} from '../../survey/yarnton.js'
import {bladonSouthRoads} from '../../survey/bladonSouth.js'
import {estatePlanting} from './blenheimWoods.js'
import {woodstockMargins} from './woodstockMargins.js'
import {run,face,pi,sides,pitch,opening,stack,door,oak,trim,iron} from '../../architecture/range.js'
import {range,barn,boundary,rubble,stoneSlate,tile} from './wolvercotHouses.js'
import {laidHedge} from '../../landscape/v2/hedges.js'

// 1912. NLS OS 25-inch SP 44–46 12–14. The straight grass rides of Burleigh
// Wood are quite distinct from the paths converging on Keeper's Lodge
// and the two sides of the Round Castle earthwork. The marks govern
// the mix and limits of the stands. Individual stems are inferred.
const rides=[
  [[-6734,-7341],[-6647,-7119],[-6590,-6962],[-6452,-6754]],
  [[-6958,-7164],[-6835,-7109],[-6647,-7168],[-6395,-7256]],
  [[-6816,-7051],[-6647,-7119],[-6331,-7236]],
  [[-6777,-6988],[-6617,-7042],[-6311,-7150]],
  [[-6742,-6915],[-6590,-6962],[-6291,-7066]],
  [[-6686,-6846],[-6548,-6895],[-6307,-6984]],
  [[-6598,-6769],[-6499,-6828],[-6281,-6914]],
  [[-6001,-7112],[-5920,-7185],[-5799,-7335],[-5750,-7400],[-5728,-7429]],
  [[-5718,-7885],[-5755,-7655],[-5728,-7496],[-5713,-7473]],
  [[-5357,-7250],[-5329,-7191],[-5321,-6894]],
  [[-5363,-7499],[-5344,-7426],[-5364,-7340],[-5357,-7250]],
  [[-5357,-7250],[-5309,-7284],[-5191,-7337],[-5053,-7369],[-4823,-7544]],
  [[-5320,-7475],[-5387,-7423],[-5477,-7427],[-5684,-7478]],
  [[-5341,-7526],[-5164,-7512],[-5025,-7427],[-4954,-7311],[-5009,-7202],[-5094,-7154]],
  [[-4833,-7291],[-4954,-7311],[-5110,-7293],[-5191,-7337]],
  [[-4626,-6450],[-4503,-6456],[-4413,-6516],[-4249,-6603]],
  [[-4662,-6781],[-4554,-6835],[-4463,-6743],[-4343,-6692]],
  [[-4612,-6979],[-4554,-6835],[-4486,-6758],[-4425,-6648],[-4413,-6516]],
  [[-4569,-6937],[-4640,-6799],[-4600,-6668],[-4567,-6546],[-4497,-6573],
    [-4435,-6631],[-4343,-6692],[-4255,-6743]]
]

// Allow long views down the main rides, and a narrower gap along
// the coppice divisions. Use the same road and railway axes as walking.
function clearings(){
  const index=spatialIndex(56)
  function reserve(line,r){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i]
      if(Math.min(z,b)>-6010||Math.max(x,a)<-7110||Math.min(x,a)>-4120)continue
      index.add([x,z,a-x,b-z,r],Math.min(x,a)-r,Math.min(z,b)-r,Math.max(x,a)+r,Math.max(z,b)+r)
    }
  }
  for(const roads of [wortonRoads,begbrokeRoads,yarntonRoads,bladonSouthRoads])
    for(const [line,w] of roads)reserve(line,w/2+4.6)
  rides.forEach((line,i)=>reserve(line,i===0?7.5:4.3))
  return (a,b)=>{
    if(onRailway(a,b))return true
    if(Math.abs(a+5701)<28&&Math.abs(b+7458)<30)return true
    if(Math.abs(a+5668)<19&&Math.abs(b+7442)<15)return true
    if(Math.abs(a+6244)<31&&Math.abs(b+7212)<36)return true
    if(Math.abs(a+4570)<60&&b>-6454)return true
    return index.at(a,b)?.some(([x,z,u,v,r])=>{
      const t=Math.max(0,Math.min(1,((a-x)*u+(b-z)*v)/(u*u+v*v)))
      return (a-x-u*t)**2+(b-z-v*t)**2<r*r
    })
  }
}

function inside(line,x,z){
  let [a,b]=line.at(-1),hit=false
  for(const [u,v] of line){
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
    a=u;b=v
  }
  return hit
}

const woodland={colour:'#696e3f',height:.097},copse={colour:'#727949',height:.163}
const furze={colour:'#838142',height:.385},heath={colour:'#8b884e',height:.34}
const ride={colour:'#889152',height:.072,priority:4}

// OS SP 44 13 plot 81, SP 45 13 plot 83. EA DSM/DTM at E444600–445500
// N213500–214100 has a low ridge (5.1 m) at Burleigh and a two-storey
// house (9.7 m) at Keeper's. The latter has a different modern bearing.
// Use the OS angles. Window divisions, porch and well gear inferred.
function well(a,b){
  const f=run(a-.83,b,a+.83,b)
  f.cyl(0,.03,0,.812,.857,1.28,rubble,12)
  f.obstacle(0,0,1.59,1.59)
  for(let i=0;i<12;i++){
    const t=i*pi/6
    f.box(.698*Math.sin(t),.74,.698*Math.cos(t),.381,.21,.29,trim,t)
  }
  f.cyl(0,.656,0,.558,.558,.036,iron,12)
  for(const k of sides)f.box(k*.813,.99,0,.158,2.8,.171,oak)
  f.cyl(0,1.83,0,.164,.164,1.65,'#896951',10,pi/2)
  f.beam(0,.69,.16,0,1.83,.16,.025,'#ae9373')
  f.beam(.96,1.83,0,.96,1.49,.22,.058,iron)
  f.beam(.96,1.49,.22,1.26,1.49,.22,.057,oak)
  pitch(face(f,0,0,pi/2),0,2.32,0,1.39,2.16,.582,tile,oak)
}

function lodges(g,{stand,close}){
  // Burleigh Lodge. The small isolated roof beyond the ride is a
  // separate stipple on the 25-inch sheet, on the far side of W.
  const burleigh=range(-6248.79,-7196.27,-6257.14,-7196.87,6.44,2.83,2.26,rubble,stoneSlate)
  for(const k of sides){
    opening(burleigh,k*2.69,1.41,1.31,1.23,2,2)
    opening(burleigh.back,k*2.6,1.39,1.14,1.21,2,2)
    const end=face(burleigh,k*burleigh.w/2,-3.22,k*pi/2)
    opening(end,0,1.43,1.85,1.23,3,2)
    end.box(0,2.26,.121,2.28,.14,.253,trim)
    end.box(0,3.48,.083,.467,.352,.18,iron)
  }
  door(burleigh,0,1.01,2.11,'#35483d')
  stack(burleigh,.46,4.92,-3.22,3,rubble)
  barn(-6234.9,-7233.7,-6229,-7230.3,3.39,2.45,tile)
  path([[-6253,-7205],[-6253,-7197]],1.81)
  parcel([[-6258,-7190],[-6258,-7203],[-6246,-7203],[-6243,-7190]],lawn)
  boundary([[-6257,-7202.9],[-6257.7,-7188],[-6244,-7187],[-6244,-7200]],.81)
  well(-6241,-7210)
  // Keeper's Lodge and detached service buildings, between two rides.
  const keeper=range(-5717.58,-7444.85,-5707.76,-7440.53,8.21,5.71,3.77,rubble,stoneSlate)
  door(keeper,0,1.16,2.43,'#4b5142')
  for(const k of sides){
    const x=k*3.22
    for(const side of [keeper,keeper.back]){
      opening(side,x,1.66,1.73,1.52,3,2)
      opening(side,x,4.47,1.39,1.38,2,2)
      side.box(x,2.59,.143,2.18,.142,.285,trim)
    }
    const end=face(keeper,k*keeper.w/2,-4.12,k*pi/2)
    for(const y of [1.65,4.54])opening(end,-2.17*k,y,1.19,1.43,2,2)
    stack(keeper,k*4.58,9.12,-4.11,3,'#99664e')
    keeper.box(k*.899,1.07,1.38,.133,3.09,.146,oak)
    keeper.beam(k*.899,1.89,1.38,k*.09,2.58,1.38,.095,oak)
  }
  opening(keeper,0,4.47,1.22,1.38,2,2)
  pitch(face(keeper,0,.82,pi/2),0,2.59,0,1.87,2.34,.83,stoneSlate,oak)
  barn(-5674.9,-7451.2,-5668.62,-7447.96,3.44,2.84,stoneSlate)
  barn(-5662.8,-7436.06,-5657.4,-7434.18,3.47,2.46,tile)
  well(-5697,-7455)
  parcel([[-5724,-7449],[-5706,-7484],[-5681,-7473],[-5698,-7437]],lawn)
  parcel([[-5715,-7441],[-5708,-7451],[-5697,-7444],[-5703,-7434]],gravel)
  path([[-5715,-7433],[-5713,-7441]],1.57)
  path([[-5693,-7428],[-5683,-7441],[-5674,-7446]],1.85)
  path([[-5708,-7440],[-5698,-7449],[-5697,-7454]],1.13)
  // Leave the full frontage open for the two separate ways in.
  const hedge=[[-5724,-7449],[-5714,-7470],[-5706,-7484],[-5681,-7473],[-5698,-7437]]
  path(hedge,1.68,{colour:'#656438',height:.17,priority:5})
  laidHedge(g,hedge,1.17,{management:'trimmed',brush:-1})
  for(const [x,z,h,species] of [
    [-6240,-7220,13,'ash'],[-6250,-7223,9,'birch'],[-6234,-7196,7,'maple'],
    [-6241,-7185,14,'oak'],[-6221,-7217,12,'ash'],[-5753,-7474,11,'birch'],
    [-5743,-7450,16,'oak'],[-5706,-7472,8,'birch'],[-5696,-7465,6,'hazel'],
    [-5685,-7452,10,'ash'],[-5678,-7438,7,'holly'],[-5703,-7417,13,'ash']
  ])close(x,z,h,species)
  stand(-5663,-7464,14,false,5,false,'beech')
  stand(-5653,-7447,12,false,5,false,'ash')
}

export function bladonHeath(g){
  const planting=estatePlanting(g,[wortonRoads,begbrokeRoads,yarntonRoads,bladonSouthRoads])
  const {stand,close}=planting,reserved=clearings()
  lodges(g,planting)
  // At Burleigh a strip of light follows the longer grass ride.
  // Keep the shorter hazel on the cut side of the beech.
  for(const [x,z,h,species] of [
    [-6663,-7126,20,'beech'],[-6670,-7117,14,'ash'],[-6659,-7121,3.7,'hazel'],
    [-6636,-7136,17,'birch'],[-6631,-7132,11,'birch'],[-6633,-7111,19,'oak'],
    [-6640,-7096,4.5,'holly'],[-6652,-7097,16,'beech']
  ])if(!reserved(x,z))close(x,z,h,species,h>12?6:3)
  const timber=['beech','ash','oak','beech','oak']
  const stools=['hazel','birch','ash','oak','ash','birch']
  function plant(line,ground,step,low,high,pine=0){
    parcel(line,ground)
    const xs=line.map(p=>p[0]),zs=line.map(p=>p[1])
    const right=Math.max(...xs),bottom=Math.max(...zs),left=Math.min(...xs),top=Math.min(...zs)
    let seed=(left*73856093)^(top*19349663)
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const scrub=ground===heath||ground===furze
    const mix=ground===woodland?timber:stools
    for(let z=top;z<bottom;z+=step)for(let x=left;x<right;x+=step){
      // The compartment divides grow together behind the cut. Close
      // the canopy on each approach to the two principal crossings,
      // keeping the light along the full length of the intersecting rides.
      const crossing=!scrub&&(Math.hypot(x+6651,z+7118)<111||Math.hypot(x+5705,z+7441)<119)
      const pitch=crossing?step*.5:step
      for(let k=0;k<(crossing?4:1);k++)recruit(x+pitch*((k&1)+rand()),z+pitch*((k>>1)+rand()),pitch,crossing)
    }
    function recruit(a,b,pitch,crossing){
      if(!inside(line,a,b)||reserved(a,b))return
      const h=low+rand()*(high-low)
      const species=scrub?(h>4?'birch':'blackthorn'):rand()<pine?'pine':mix[Math.floor(rand()*mix.length)]
      const height=species==='hazel'?Math.min(h,4.1+rand()*2.4):h
      if(!stand(a,b,height,species==='pine',pitch*.48,!scrub,species))return
      // A second stool under occasional standards. The southern heath
      // remains low with thorn used for the indistinct furze symbols.
      if(rand()>(scrub?.62:crossing?.46:.12))return
      const angle=rand()*Math.PI*2,r=scrub?3.4:8.6
      const u=a+r*Math.cos(angle),v=b+r*Math.sin(angle)
      if(!reserved(u,v)&&inside(line,u,v))stand(u,v,1.7+rand()*(scrub?1.56:3.7),
        false,2.8,true,scrub?'blackthorn':rand()<.23?'holly':'hazel')
    }
  }

  // Burleigh Wood, plots 76–79. Round head above the railway cutting,
  // straight southeastern edge and a small triangular tongue of scrub.
  plant([[-6957,-7162],[-6891,-7278],[-6841,-7317],[-6718,-7364],[-6640,-7381],
    [-6565,-7373],[-6473,-7334],[-6460,-7346],[-6370,-7288],[-6294,-7236],
    [-6271,-7193],[-6275,-7068],[-6304,-6953],[-6259,-6830],[-6411,-6725],
    [-6531,-6643],[-6759,-6865],[-6837,-7004],[-6874,-7065]],woodland,24,14,23)
  plant([[-6531,-6643],[-6411,-6725],[-6374,-6676],[-6482,-6605]],furze,35,2.1,4.4)

  // Narrow belt out of Bladon and the higher mixed plantation,
  // changing to more open woods on the downhill side of the lodge.
  plant([[-6310,-7992],[-6247,-7946],[-6224,-7854],[-6224,-7799],[-6171,-7778],
    [-5990,-7734],[-5954,-7656],[-5980,-7644],[-6010,-7712],[-6165,-7750],
    [-6189,-7731],[-6223,-7767],[-6250,-7794],[-6260,-7888]],copse,18,12,19,.14)
  plant([[-5980,-7644],[-5954,-7656],[-5808,-7591],[-5771,-7646],[-5744,-7802],
    [-5495,-7718],[-5477,-7774],[-5330,-7724],[-5336,-7506],[-5575,-7501],
    [-5790,-7490],[-5982,-7492]],woodland,22,12,22,.32)
  plant([[-6256,-7202],[-6219,-7277],[-6128,-7391],[-6078,-7441],[-5982,-7492],
    [-5790,-7490],[-5575,-7501],[-5336,-7506],[-5330,-7724],[-5077,-7619],
    [-4971,-7583],[-4856,-7569],[-4829,-7428],[-4825,-7320],[-4842,-7277],
    [-4968,-7156],[-5063,-7017],[-5285,-7184],[-5486,-7203],[-5665,-7218],
    [-5844,-7115],[-5998,-7150],[-6097,-7103]],copse,26,11,21,.09)
  plant([[-6097,-7103],[-5998,-7150],[-5844,-7115],[-5742,-7058],[-5842,-6967],
    [-5953,-6899],[-6031,-7029]],copse,32,6,13,.13)

  // Low scrub symbols on Worton Heath and Frogwelldown Gorse.
  // Preserve the view towards the railway.
  plant([[-5844,-7115],[-5665,-7218],[-5486,-7203],[-5285,-7184],[-5063,-7017],
    [-4942,-7109],[-4780,-6960],[-4911,-6858],[-5111,-6897],[-5388,-7028],
    [-5591,-7084],[-5742,-7058]],furze,39,1.9,4.8)
  plant([[-5842,-6967],[-5742,-7058],[-5591,-7084],[-5388,-7028],[-5111,-6897],
    [-4911,-6858],[-4974,-6667],[-5272,-6773],[-5362,-6848],[-5575,-6924]],heath,61,2,6.6)
  plant([[-5100,-6231],[-4910,-6323],[-4762,-6294],[-4914,-6048]],furze,26,2,4.1)

  // Begbroke Wood north of Spring Hill Farm. The western broadleaves
  // run in narrow strips up to the head of the lane.
  plant([[-4672,-6822],[-4579,-6870],[-4631,-6990],[-4538,-7035],[-4415,-7121],
    [-4391,-7090],[-4482,-7016],[-4400,-6887],[-4344,-6692],[-4435,-6631],
    [-4497,-6573],[-4567,-6546],[-4619,-6553],[-4644,-6662],[-4627,-6667]],woodland,22,12,20,.05)
  plant([[-4619,-6553],[-4567,-6546],[-4497,-6573],[-4435,-6631],[-4344,-6692],
    [-4228,-6736],[-4171,-6586],[-4232,-6573],[-4250,-6572],[-4240,-6511],
    [-4434,-6427],[-4451,-6402],[-4526,-6429],[-4599,-6444]],copse,24,10,18,.08)
  rides.forEach((line,i)=>{
    path(line,(i===0?5.7:3.3)+2.4,{colour:'#84884b',height:.22,priority:3})
    path(line,i===0?5.7:3.3,ride)
  })
  planting.finish()
  woodstockMargins(g)
}
