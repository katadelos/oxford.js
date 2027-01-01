import {bridgeSurface} from '../../architecture/bridgeRoad.js'
import {bridgeBanks} from '../../architecture/bridgeApproach.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {railSurface} from '../../rail/ballast.js'
import {panelLength} from '../../rail/trackPanel.js'
import {pointwork} from '../../rail/pointwork.js'
import {yardRoads} from '../../rail/sidings.js'
import {gradeYards,turntable,bufferStop} from '../../rail/yardEquipment.js'
import {goodsDock} from '../../rail/goodsDock.js'
import {lineside} from '../../rail/lineside.js'
import {platformLuggage} from '../../rail/stationFurniture.js'
import {wagon,wagonLength} from '../../rail/goods.js'
import {angle,along,roadAngle,walkLevel,waltonAngle,waltonTop,waltonLanding,crossingHeight,osneyStair,osneyHeight,meadow,meadowHeight,roadCoordinates,pathLevel,pathCentre} from './railStationLevels.js'
import {gradeRewley} from './rewleyTerminus.js'
import {approach} from './gwrApproach.js'
import {subway} from './gwrSubway.js'
import {yardBuildings} from './gwrYard.js'
import {gwrPassenger} from './gwrPassenger.js'
import {building} from '../../architecture/building.js'
import {littlemore} from '../../rail/littlemore.js'
import {locomotive} from '../../rail/deanGoods.js'
import {layExtensions} from '../../rail/earthworks.js'
import {haltsAndBridges} from '../../rail/halts.js'
import {westStations} from '../../rail/westStations.js'
import {northStations} from '../../rail/northStations.js'
import {radleyStation} from '../../rail/radleyStation.js'
import {abingdonBridges} from '../../rail/abingdonBridges.js'
import {mainLines,formation,branch,centre,railLevel,railNorth} from '../../rail/line.js'
import {coalSpur} from '../../survey/grandpontSurvey.js'
import {bletchleyCrossing} from '../../survey/canalBanks.js'
import * as T from 'three'
import {grid,world} from '../../survey/southRoads.js'
import {gradeTerrain,surveyPoint} from '../../landscape/terrain.js'
import {placed,retain} from '../../core/placement.js'
import {material,masonry} from '../../architecture/materials.js'

// GWR after the 1891 reconstruction. 25-inch OS, Jericho to Osney;
// Culham Ticket Office's contemporary views of Botley Road station.
// The separate LNWR terminus and its approach belong to rewley.js.
const K=[-1,1],pi=Math.PI
const rail='#908a7c',iron='#343737',cream='#ded2af',red='#914938',wood='#644939',
  stone='#b49d7c',brown='#58392e',roof='#515052',green='#264138'
const gauges=[-5.55,-1.85,1.85,5.55]
const gasworksLine=[mainLines[2].at(-1),...coalSpur]

// Keep the railway horizontal across the platforms and over the two spans.
// The lower Botley carriageway and the separate southern footway pass below.
export function gradeRail(){
  // Work in short strips along the formation, including the yard
  // approaches. The transverse allowance covers the 4 m terrain cells.
  // The Bletchley line diverges across the canal. Grade each cutting
  // independently so the meadow between them keeps its measured level.
  for(let b=railNorth;b< -2466;b+=50){
    const end=Math.min(-2466,b+50)
    for(const track of [formation,branch]){
      const a=track(b).x,A=track(end).x
      gradeTerrain(Math.min(a,A)-33,b,Math.max(a,A)+33,end,(x,z,h)=>{
        const [u,v]=grid(x,z)
        if(v<b||v>=end)return h
        if(track===branch){
          if(v> -3720&&v< -3620)return h // Wolvercote Tunnel
          const [a,b]=bletchleyCrossing
          if(Math.abs(v-b-(u-a)*.99)<16)return h
        }
        return approachGrade(u,v,h)
      })
    }
  }
  for(let b=-2466;b<3056;b+=100){
    const end=Math.min(3056,b+100)
    const a=formation(b).x,A=formation(end).x
    gradeTerrain(a-36,b,b>900&&b<1042?-72:A+60,end,(x,z,h)=>{
      const [u,v]=grid(x,z)
      return v>=b&&v<end?approachGrade(u,v,h):h
    })
  }
  gradeTerrain(-685,-176,-435,326,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    if(x< -685||x> -435||z< -176||z>326)return h
    const u=x-centre(z)
    const mix=(base,d,w)=>T.MathUtils.lerp(base,h,T.MathUtils.smoothstep(d,0,w))
    if(z>202&&z<291&&Math.abs(u)<79){
      const [a,b]=roadCoordinates(x,z)
      const r=Math.abs(a)
      // Cut the carriageway under all four tracks. The terrain samples
      // are four metres apart, so extend the trench into the solid banks.
      const road=railLevel-4.44+Math.max(0,r-10)*(a<0?.041:.046)
      const bank=13+12*T.MathUtils.smoothstep(-b,19,39)
      const bed=mix(railLevel,Math.abs(u)-bank,15)
      const edge=b<0?-b-7.8:b-pathCentre(a)-.44
      const weight=T.MathUtils.smoothstep(Math.max(edge,(r-50)*.46),0,7)
      // The office sits on the retained band at the east bearing,
      // above the carriageway. Blend away from its garden door.
      const ledge=T.MathUtils.smoothstep(Math.max(a-17,-a-1,b+11.4,-b-19),0,2.26)
      return T.MathUtils.lerp(road,T.MathUtils.lerp(railLevel-.21,bed,ledge),Math.max(weight,1-ledge))
    }
    if(Math.abs(z+83)<14)return h
    // A continuous plane beneath the waiting horses. Fade out before
    // the LNWR carriage road and the fall to the Botley cutting.
    const court=T.MathUtils.smoothstep(z,67,92)*(1-T.MathUtils.smoothstep(z,186,202))
    const w=z< -97?12:z<205?25+(u>0?15:3)*court:12
    return mix(formation(z).y,Math.max(Math.abs(u)-w,-141-z,z-287),14)
  })
  // Excavate beyond the wells by one terrain cell. All four running
  // lines bear on the same continuous track slab above the crossing.
  gradeTerrain(-565,148,-507,188,(x,z,h)=>{
    const [a,b]=grid(x,z),u=Math.abs((a-centre(b))*along)
    const v=(a-centre(0))*Math.sin(angle)+b*along
    return u<18.95&&v>161.4&&v<180.4?railLevel-3.54:h
  })
  gradeRewley()
  gradeYards()
  gradeOverpasses()
}

const lead='#706863'
function station(p){
  subway(p)
  for(const k of K){
    // Separate Down and Up buildings, facing Cripley and the Rewley yard.
    const platform=placed(p,k*11.52,103,k*pi/2,0)
    for(let i=-54;i<55;i++)platform.box(i*2-.98,.79,-4.17,1.987,.148,.411,cream)
    for(const j of K){
      platform.box(j*112,.301,0,6.06,.17,8.68,'#948572',0,-j*Math.atan(.77/6))
      platform.box(j*112,.385,-4.17,6.06,.154,.41,cream,0,-j*Math.atan(.77/6))
    }
  }
}

const black='#252829'
// Centre adjacent vehicles on the same pair of buffer faces, including
// where the goods road curves. Allow some slack on the loose sidings.
function rake(types,first,place,slack=0){
  let end=first
  for(const [j,type] of types.entries()){
    const length=wagonLength(type)
    wagon(place(end+length/2),type,slack?j+1:0)
    end+=length+slack
  }
}
// Botley Road underbridge (DCL 6332), c.1908. The OS 25-inch line marked
// F.P. is a separate, higher passage on the south, not another road span.
// Oxford HUCA 3 p.3, Network Rail Botley Road DIA fig.1 (1.8 m clear),
// and the Botley Road station history at Culham Ticket Office for the low
// 12 ft headroom. Shape and colour of the ironwork before re-decking are
// inferred. The retaining wings follow the cut in the EA terrain.
const skew=Math.tan(angle-roadAngle),bridgeWidth=16.88
function botleyBridge(frame){
  const f=placed(frame,centre(248),248,roadAngle,0)
  const fence=retain(f,'botley-bank')
  const brick='#88483a',blue='#4c4546',sand='#bcaa8e',lining='#c2b399'
  const span=10.48,mid=-.36,foot=6.54,r=.92,spring=walkLevel+1.57
  // Skew plate girders along the rail lines. The short joists beneath
  // the ballast run parallel to the road, stepping across the skew.
  const slope=Math.sqrt(1+skew*skew)
  const bridge=placed(f,mid*skew,mid,angle-roadAngle,0)
  bridge.box(0,-.184,0,bridgeWidth/slope,.37,(span+2.65)*slope,iron)
  for(let i=-6;i<=6;i++){
    const z=mid+i*.827
    f.box(skew*z,-.476,z,bridgeWidth-.12,.29,.192,black)
    f.box(skew*z,-.617,z,bridgeWidth-.1,.071,.31,iron)
  }
  for(const x of gauges)for(const k of K){
    bridge.box(x+k*.75,-.503,0,.194,.54,(span+1.25)*slope,iron)
    bridge.box(x+k*.75,-.742,0,.36,.073,(span+1.28)*slope,black)
  }
  for(const k of K){
    const side=placed(bridge,k*(bridgeWidth/slope/2-.09),0,k*pi/2,0)
    const run=(span+1.55)*slope
    side.box(0,-.153,0,run,1.258,.18,green)
    for(const y of [-.753,.445])side.box(0,y,0,run+.14,.107,.47,black)
    for(let j=-5;j<=5;j++){
      const x=j*run/10
      side.box(x,-.161,.096,.102,1.19,.243,iron)
      for(let m=-2;m<=2;m++)side.cyl(x,-.15+m*.217,.225,.031,.031,.049,rail,8,0,pi/2)
      side.box(x,.913,0,.065,1.038,.065,iron)
    }
    for(const y of [.847,1.41])side.box(0,y,0,run,.066,.069,iron)
    for(const x of [-run/2,run/2]){
      side.box(x,-.86,0,1.16,.192,.83,black)
      side.box(x,-1.1,0,1.24,.32,.92,sand)
    }
  }
  // The retained earth on the station and signal-box sides carries
  // the fixed track bed right up to the bearings over the cutting.
  for(const [from,to] of [[-22,-5.6],[8.49,23]]){
    const z=(from+to)/2
    const bank=placed(f,skew*z,z,angle-roadAngle,0)
    bank.box(0,-2.62,0,16.16,5.23,(to-from-1.97)*slope,blue)
    bank.block(0,0,16.16,(to-from-1.97)*slope)
  }
  function abut(a,b,top,tint){
    const z=(a+b)/2,depth=b-a
    masonry(f,z*skew,(top-5.18)/2,z,bridgeWidth,top+5.18,depth,tint,0,'brick')
    f.block(z*skew,z,bridgeWidth,depth)
  }
  abut(-9.16,-5.6,-.034,brick)
  abut(4.88,foot-r,-.009,brick)
  abut(foot+r,10.45,-.009,brick)
  for(const z of [-5.617,4.897]){
    f.box(z*skew,-1.23,z,bridgeWidth+.09,.237,.27,sand)
    f.box(z*skew,-4.18,z,bridgeWidth,.82,.146,blue)
    for(let j=-2;j<=2;j++)f.box(z*skew+j*3.74,-2.87,z,.412,3.07,.271,brick)
  }
  // A hollow barrel with a continuous curved soffit. Extrude the
  // section in metres east along the passage, leaving both portals clear.
  const section=new T.Shape()
  section.moveTo(-r,0)
  for(let j=0;j<=24;j++){
    const a=j*pi/24
    section.lineTo(-r*Math.cos(a),spring+r*Math.sin(a))
  }
  section.lineTo(r,0)
  section.closePath()
  const geo=new T.ExtrudeGeometry(section,{depth:bridgeWidth,bevelEnabled:false})
  const vault=new T.Mesh(geo,new T.MeshLambertMaterial({color:brick}))
  vault.receiveShadow=vault.castShadow=true
  vault.rotation.y=pi/2
  vault.position.set(foot*skew-bridgeWidth/2,0,foot)
  f.add(vault)
  // Recess the thin ring joints into the springing. The joint spacing
  // and limewashed dado are inferred from the scale of the bore.
  for(let i=-3;i<=3;i++){
    const x=skew*foot+i*2.31
    for(let j=0;j<24;j++){
      const a=(j+.5)*pi/24
      f.box(x,spring+r*Math.sin(a),foot+r*Math.cos(a),.221,.124,.047,
        j%3?material('brick','#794336'):material('brick','#874534'),0,0,-a)
    }
  }
  for(const k of K){
    f.box(skew*foot,spring-.014,foot+k*(r-.031),bridgeWidth,.09,.086,sand)
    f.box(skew*foot,walkLevel+.136,foot+k*(r-.022),bridgeWidth,.273,.069,blue)
  }
  f.box(skew*foot,walkLevel-.44,foot,bridgeWidth,.88,2.02,'#817568')
  for(const k of K){
    f.box(skew*foot,walkLevel+.791,foot+k*(r+.014),bridgeWidth,1.59,.059,lining)
    for(const z of [-7.63,7.52]){
      const x=skew*z+k*(bridgeWidth/2-.17)
      masonry(f,x,.43,z,.37,1.01,3.94,brick,0,'brick')
      f.box(x,.965,z,.57,.158,4.08,sand)
    }
    const mouth=placed(f,skew*foot+k*(bridgeWidth/2+.46),foot,k*pi/2,0)
    const reveal=new T.Mesh(new T.ExtrudeGeometry(section,{depth:.51,bevelEnabled:false}),vault.material)
    reveal.position.z=-.51
    reveal.castShadow=reveal.receiveShadow=true
    mouth.add(reveal)
    masonry(mouth,0,.11,-.461,3.38,.64,.92,brick,0,'brick')
    mouth.box(0,.451,-.4,3.52,.135,1.04,sand)
    for(const j of K){
      masonry(mouth,j*1.286,-2.355,-.46,.732,4.74,.939,brick,0,'brick')
      mouth.box(j*1.084,walkLevel+.765,.026,.32,1.68,.33,lining)
      mouth.box(j*1.11,spring,.064,.401,.157,.38,sand)
    }
    for(let i=0;i<19;i++){
      const a=pi*(i+.5)/19
      mouth.box(1.076*Math.cos(a),spring+1.076*Math.sin(a),.062,i===9?.469:.33,.176,.382,i===9?cream:lining,0,a)
    }
    // Return the cutting wall into the bank behind the footway.
    const bank=placed(f,k*9.72+1.52,13.62,angle-roadAngle,0)
    masonry(bank,0,-2.27,0,2.95,4.59,8.35,brick,0,'brick')
    bank.box(0,.067,0,3.09,.21,8.43,sand)
    bank.block(0,0,2.95,8.35)
    for(let j=-4;j<=4;j++)bank.box(k*1.31,.61,j,.068,1.12,.068,iron)
    for(const y of [.574,1.16])bank.box(k*1.31,y,0,.069,.068,8.44,iron)
    for(const z of [-5.94,5.24]){
      const x=skew*z+k*(bridgeWidth/2+.26)
      masonry(f,x,-2.66,z,.812,3.34,.72,brick,0,'brick')
      f.box(x,-1.07,z,.938,.281,.864,sand)
      f.box(x,-4.06,z,.96,.87,.841,blue)
    }
  }
  // The western approach sweeps past the old turnpike. Each flagged
  // section rises from the level floor of the subway to the road outside.
  for(const k of K){
    const start=bridgeWidth/2+k*skew*foot
    const finish=surveyPoint(...world(...f.survey(k*52,pathCentre(k*52))))[2]-railLevel
    for(let i=0;i<11;i++){
      const a=start+i*(48-start)/10,b=i===10?52:start+(i+1)*(48-start)/10
      const low=pathLevel(k*a),high=i===10?finish:pathLevel(k*b)
      const t=(a+b)/2,z=(pathCentre(k*a)+pathCentre(k*b))/2,y=(low+high)/2
      const dz=pathCentre(k*b)-pathCentre(k*a),dy=high-low
      const w=Math.hypot(b-a,dz)
      const strip=placed(f,k*t,z,-Math.atan2(k*dz,b-a),y)
      // Local X points out of the tunnel. Positive Z is the outer
      // parapet on the east approach and the inner one on the west.
      const g=k<0?placed(strip,0,0,pi,0):strip
      const railings=retain(g,'botley-footway')
      g.box(0,-.89,0,w+.029,1.46,2.27,'#786b5c',0,Math.atan2(dy,w))
      g.box(0,-.065,0,w+.039,.13,2.27,'#a7977f',0,Math.atan2(dy,w))
      for(const j of K){
        const v=k*j*1.214
        g.box(0,-.675,v,w+.045,1.655,.337,material('brick',brick),0,Math.atan2(dy,w))
        g.block(0,v,w+.078,.334,false)
        g.box(0,.194,v,w+.04,.137,.464,sand,0,Math.atan2(dy,w))
        for(let m=-1;m<=1;m++)railings.box(m*w/3,.69+m*dy/3,v,.062,1.01,.062,iron)
        for(const h of [.651,1.145])railings.box(0,h,v,w+.08,.065,.068,iron,0,Math.atan2(dy,w))
      }
    }
    // Retaining walls against the station forecourts and the north
    // pavement. The top courses step down in the direction of each drive.
    for(let i=0;i<11;i++){
      const t=10.6+3.46*i,z=-5.88+(k<0?.035:.023)*(t-10)
      const top=-.279-i*.174
      masonry(f,k*t,top/2-2.54,z,3.55,top+5.08,.58,brick,0,'brick')
      f.block(k*t,z,3.53,.57,false)
      f.box(k*t,top,z,3.56,.183,.721,sand)
      for(let m=-5;m<=5;m++)fence.box(k*t+m*.317,top+.549,z,.047,1.1,.05,iron)
      for(const h of [.27,.994])fence.box(k*t,top+h,z,3.55,.074,.069,iron)
      fence.box(k*(t-1.69),top+.539,z,.135,1.26,.132,iron)
    }
    // Gas standards beyond the wing walls.
    for(const u of [15,41]){
      const x=k*u,z=pathCentre(x)+1.19,y=pathLevel(x)
      f.cyl(x,y+1.94,z,.061,.137,3.94,iron,8)
      f.cyl(x,y+.51,z,.153,.21,.94,iron,8)
      f.cyl(x,y+4.14,z,.372,.228,.636,{gas:'#f3e2ae'},4,0,0,pi/4)
      f.cyl(x,y+4.59,z,.059,.457,.29,iron,4,0,0,pi/4)
      f.ball(x,y+4.79,z,.077,.096,.077,iron)
    }
  }
}

// S.B. on the 25-inch plan opposite the southern throat of the station.
// Timber operating floor over the brick locking room. Glazing,
// access stair and semaphore details are interpretive.
function southCabin(s){
  const f=placed(s.level(-534.1,278.74),-534.1,278.74,angle+pi/2,0)
  const length=11.25,depth=4.08
  // Preserve the existing locking-room site on the Osney sheet.
  // A continuous sill returns to the door at the top of the stair.
  const brick=material('brick',red),boards=material('paint',cream)
  const model=building(placed(f,0,depth/2,0,0),{id:'gwr-station/oxford-south',
    period:1907,source:'OS 25-inch Osney, box beside the southern crossings.',
    inferred:'Signal-box window schedule, board, stair and lever colours.',
    width:length,depth,eaves:5.55,wall:brick,roof:{kind:'pitched',rise:1.29,cover:roof}})
  f.block(0,0,length,depth)
  f.box(0,2.987,0,length+.44,.172,depth+.44,brown)
  f.box(0,5.56,0,length+.44,.163,depth+.44,brown)
  for(const k of K){
    const long=placed(f,0,k*depth/2,k<0?pi:0,0)
    const end=placed(f,k*length/2,0,k*pi/2,0)
    for(const [g,id,w,n] of [[long,k>0?'front':'rear',length,8],[end,k>0?'north':'south',depth,3]]){
      const low=model.elevation(id,g,{skin:true,base:-2.4,top:3,width:w})
      if(n===8)for(let i=-2;i<=2;i++)low.opening({id:'locking-'+i,kind:'sash',x:2.03*i,y:1.69,
        width:1.22,height:1.03,lights:2,rows:4})
      const upper=model.elevation(id+'-cabin',placed(g,0,.108,0,0),
        {skin:true,base:3,top:5.48,width:w+.216,wall:boards})
      const spacing=(w-.06)/n,head=5.4475
      for(let i=0;i<n;i++){
        if(id==='north'&&i===2){
          upper.door({id:'landing',x:1.34,sill:3.045,width:1.056,height:2.012,
            kind:'boarded',paint:brown,fanlight:'square',fanHeight:head-3.045-2.012})
          continue
        }
        upper.opening({id:'light-'+i,kind:'fixed',x:(i-(n-1)/2)*spacing,y:head-1.543/2,
          width:spacing-.077,height:1.543,lights:3,rows:2,trim:boards})
      }
      for(let i=-2;i<=2;i++)upper.moulding({y:3.455+i*.14,mitres:[1,1],colour:wood,
        profile:[[0,-.025],[.042,-.025],[.044,.013],[0,.021]]})
      upper.moulding({y:3.837,mitres:[1,1],colour:brown,
        profile:[[0,-.065],[.11,-.065],[.11,.025],[.025,.065],[0,.065]]})
      upper.box(0,5.57,.161,w+.536,.175,.368,cream)
      if(n===8)upper.sign('O X F O R D   S O U T H',0,3.43,.129,5.53,.611,black,cream)
    }
    f.box(0,6.18,k*1.27,11.97,.161,2.86,roof,0,0,k*.471)
    f.gable(k*5.68,5.55,0,.187,1.29,4.57,brown)
    for(const j of K)end.beam(0,6.92,.241,j*2.56,5.61,.241,.18,cream)
  }
  f.box(0,6.86,0,12.07,.176,.171,lead)
  f.box(-4.28,6.37,-.72,.77,2.89,.82,red)
  f.box(-4.28,7.79,-.72,.96,.21,1,stone)
  f.cyl(-4.28,8.17,-.72,.135,.19,.72,red)
  const stair=placed(f,5.77,-1.34,pi/2,0)
  stair.box(0,2.97,.661,1.31,.189,1.49,wood)
  for(const k of K){
    const x=k*.605
    stair.box(x,1.39,1.22,.121,3.36,.121,brown)
    stair.box(x,3.53,1.22,.078,1.18,.078,cream)
    stair.box(x,3.971,.71,.083,.078,1.39,cream)
    for(const y of [2.85,3.97])stair.beam(x,y,1.36,x,y-3.04,5.66,.107,y<3?brown:cream)
  }
  for(let i=0;i<16;i++){
    stair.box(0,2.84-.191*i,1.56+.268*i,1.27,.087,.286,wood)
    if(i%2===1)for(const k of K)stair.box(k*.605,3.36-.191*i,1.56+.268*i,.067,1.13,.067,cream)
  }
  stair.block(0,2.81,1.31,5.69)
  const signal=placed(s.level(-506.9,275),-506.9,275,angle,0)
  signal.block(0,0,.25,.25)
}

function sheepwashBridge(p,v,d){
  const f=placed(p,0,v,0,0)
  f.box(0,-.33,0,16.92,.68,d,iron)
  for(const k of K){
    const x=k*8.39
    f.box(x,.19,0,.28,1.88,d+.16,green)
    for(const y of [-.71,1.12])f.box(x,y,0,.53,.154,d+.4,black)
    for(let j=0;j<d;j+=1.2){
      f.box(x,.19,j-d/2+.25,.47,1.77,.103,iron)
      for(const y of [-.47,.19,.88])f.cyl(x+k*.26,y,j-d/2+.25,.042,.042,.088,rail,7,pi/2)
    }
    f.box(0,-3.22,k*(d/2+1.27),17.14,6.54,2.56,red)
    f.box(0,-.71,k*(d/2+.62),17.74,.43,1.5,stone)
    // Water still blocks passage at Sheepwash.
    f.block(0,k*(d/2+1.27),17,2.52)
  }
  for(let j=-4;j<=4;j++)f.box(j*1.85,-.63,0,.22,.42,d,black)
}

export function gradeOverpasses(){
  bridgeBanks(meadow.a,meadow.b,-meadow.angle,1.42,24,78.5,78.5,meadowHeight)
  // Keep both the railway and the stream below Walton. Backfill just
  // the dry ends of the approaches and leave the arch mouths clear.
  bridgeBanks(-704,-838,-waltonAngle,3,31,52,0,crossingHeight)
  bridgeBanks(-704,-838,-waltonAngle,3,70,0,waltonLanding,crossingHeight)
}

export function osneyBridge(s){
  const {a,b,angle,head,pitch,count,top}=osneyStair
  const base=s.level(a,b),p=placed(base,a,b,angle,top-base.height)
  const n=144,step=2*head/n
  // Bear the floorboards on the two longitudinal girders. Keep the
  // worn nosings and iron rail feet clear of the 1.9 m stair opening.
  for(let i=0;i<n;i++)p.box((i+.5)*step-head,-.057,0,step-.005,.114,2.23,i%4?wood:'#785840')
  for(const k of K){
    const z=k*1.12
    p.box(0,-.38,z,2*head,.65,.18,green)
    for(const y of [-.7,-.09,1.15])p.box(0,y,z,2*head,.095,.21,iron)
    p.obstacle(0,z,2*head,.18)
    for(let i=-17;i<=17;i++){
      p.box(i,.49,z,.077,1.21,.072,green)
      p.beam(i-.5,0,z,i+.5,1.11,z,.049,iron)
    }
    const f=placed(p,k*head,0,k<0?pi:0,0),run=count*pitch
    const h=i=>osneyHeight(k*(head+(i+.5)*pitch))-top
    for(let i=0;i<count;i++){
      const x=(i+.5)*pitch
      f.box(x,h(i)-.051,0,pitch+.013,.102,2.16,wood)
      f.box(x-pitch/2,h(i)-.022,0,.025,.043,2.159,'#988266')
    }
    for(const j of K){
      const v=j*1.044
      for(const y of [-.18,.52,1.12])
        f.beam(0,y,v,run,h(count-1)+y,v,y<0?.19:.078,y<0?green:iron)
      for(let i=0;i<=count;i+=3)f.box(i*pitch,h(i)+.54,v,.084,1.28,.079,green)
      f.obstacle(run/2,v,run,.14)
      for(const u of [.35,run*.5]){
        const height=h(Math.floor(u/pitch))
        f.box(u,height/2-4,v,.203,8+height,.21,green)
        f.beam(u,height-.24,v,u,height-1.72,-v,.114,iron)
      }
    }
  }
}

// Timber pens by the LNWR goods road and at the foot of Becket Street.
// OS 25-inch, cattle pens and weigh machines. Partitions are inferred.
function pens(f,n){
  const w=n*5.4
  f.box(0,.26,0,w,1.02,6.44,'#877564')
  f.block(0,0,w,6.44)
  for(let i=0;i<=n;i++){
    const x=5.4*i-w/2
    for(const z of [-3.16,0,3.16])f.box(x,1.42,z,.19,1.97,.19,wood)
    for(let j=0;j<4;j++)f.box(x,1.07+.37*j,0,.137,.139,6.38,wood)
    if(!i)continue
    for(const k of K){
      const z=3.16*k
      for(let j=0;j<4;j++)f.box(x-2.7,1.07+.37*j,z,5.26,.139,.12,wood)
      f.beam(x-5.26,1.06,z,x-.16,2.19,z,.151,wood)
      f.box(x-.26,1.67,z,.22,1.43,.23,iron)
    }
  }
  for(const k of K)f.box(0,.78,k*3.14,w,.14,.29,stone)
}
function southernSidings(s){
  pens(placed(s.level(-476.24,159.17),-476.24,159.17,-1.047,0),4)
  pens(placed(s.level(-450,426),-450,426,-1.465,0),7)
  goodsDock(s)
  osneyBridge(s)
}
export function gwrStation(s){
  const frame=s.level(centre(140),140)
  const p=placed(frame,centre(0),0,angle,0)
  station(p)
  gwrPassenger(s,frame,p)
  platformLuggage(p)
  approach(s,p)
  yardBuildings(s,p)
  botleyBridge(frame)
  southCabin(s)
  return {frame,p}
}
export function* railStation(s){
  const {p}=gwrStation(s)
  yield
  sheepwashBridge(p,-83/along,24.6)
  yield
  locomotive(placed(p,1.85,173,pi/2,0))
  yield
  southernSidings(s)
  yield
  approaches(s)
  yield
  haltsAndBridges()
  littlemore(s)
  westStations(s)
  northStations(s,wagon)
  radleyStation()
  abingdonBridges()
}

// GWR and LNWR formations. Blend only the shoulders back into the
// measured slopes. The bridge abutments retain the ends of the fill.
function approachGrade(x,z,h){
  const {x:a,y,slope}=formation(z)
  const u=(x-a)/Math.hypot(1,slope)
  const width=z<950?11.2:8.8
  const gap=Math.max(13-Math.abs(z+83),11-Math.abs(z-248),
    27-Math.abs(z-878+u*.48),10-Math.abs(z-1139+u*.5),6-Math.abs(z-1450+u*.5))
  if(Math.abs(u)<width+8){
    const bed=T.MathUtils.lerp(y,h,T.MathUtils.smoothstep(gap,0,5))
    h=T.MathUtils.lerp(Math.min(y,bed),h,T.MathUtils.smoothstep(Math.abs(u),width,width+8))
  }
  if(z< -940){
    const line=branch(z)
    h=T.MathUtils.lerp(line.y,h,T.MathUtils.smoothstep(Math.abs(x-line.x-1.85),7,14))
  }
  // Coal spur peels east from the embankment. Stop grading at the
  // abutment so that the towpath and the river remain below the rails.
  if(z>934&&z<1042&&u>4&&x< -80){
    for(let i=1;i<=9;i++){
      const [a,b,y]=gasworksLine[i-1],[A,B,Y]=gasworksLine[i]
      const u=A-a,v=B-b,t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1)
      const d=Math.hypot(x-a-u*t,z-b-v*t)
      if(d<8)h=T.MathUtils.lerp(y+t*(Y-y),h,T.MathUtils.smoothstep(d,3,8))
    }
  }
  return h
}

// OS Jericho and Alan Baxter, GWML Route Structures Gazetteer (2012),
// DCL 6408. Two girder spans with brick approaches. The parapets, span
// widths and springing of the surviving arches in 1908 are conjectural.
function waltonBridge(fixed){
  const f=placed(fixed,-704,-838,waltonAngle,waltonTop)
  const level=x=>crossingHeight(x)-waltonTop
  const stations=[-52,-20,-16,16,20,44,waltonLanding]
  bridgeSurface(f,{stations,half:3,level})
  const wall=material('brick',red)
  for(const k of K){
    const r=k<0?52:44,mid=k*(r+20)/2
    // Set out the brick arches from one springing line per opening.
    // Recess the bed under the road and return the ring into the barrel.
    const arches=Array.from({length:(r-20)/8},(_,i)=>{
      const x=24+8*i
      return {x:k*x-mid,spring:level(k*x)-3.94,span:6.62,rise:2.93,stones:37}
    }).sort((a,b)=>a.x-b.x)
    stoneBridge(placed(f,mid,0,0,0),{length:r-20,width:6.28,base:-8.1,
      bed:x=>level(x+mid)-.118,wall,arches,ringWidth:.39,dress:['#8a4534','#9b5840','#874432']})
  }
  for(let i=-52;i<waltonLanding;i++){
    const y=level(i),Y=level(i+1),pitch=Math.atan(Y-y),w=Math.hypot(1,Y-y)
    const x=i+.5,h=(y+Y)/2
    f.box(x,h-.187,0,w+.012,.306,6.08,iron,0,pitch)
    for(const side of K){
      const z=side*3
      if(Math.abs(x)<20){
        f.box(x,h+.33,z,w+.01,1.42,.18,green,0,pitch)
        for(const H of [-.4,1.04])f.box(x,h+H,z,w+.01,.086,.33,iron,0,pitch)
        if(!(i%2))f.box(i,y+.33,side*3.11,.099,1.41,.14,iron)
      }else if(x<44){
        f.box(x,h+.47,z,w+.014,1.11,.43,wall,0,pitch)
        f.box(x,h+1.07,z,w-.01,.135,.55,stone,0,pitch)
      }else{
        for(const H of [.44,1.08])f.beam(i,y+H,z,i+1,Y+H,z,.1,iron)
        if(!(i%2))f.box(i,y+.54,z,.13,1.14,.13,iron)
        f.box(x,h-.5,side*2.81,w+.01,.54,.16,green,0,pitch)
        f.box(x,h-.77,side*2.81,w+.01,.076,.32,iron,0,pitch)
      }
    }
  }
  for(const side of K)for(const [u,v,w] of [[-52,-20,.43],[-20,20,.18],[20,44,.43],[44,waltonLanding,.14]])
    f.obstacle((u+v)/2,side*3,v-u,w)
  for(const x of [-19.3,2.6,19.3,47.5,77.5]){
    const w=x>44?2.4:1.36
    f.box(x,level(x)-4,0,w,6.7,6.56,wall)
    f.box(x,level(x)-.57,0,w+.25,.45,6.86,stone)
  }
}

export function railwayCrossings(s){
  const b=s.level(meadow.a,meadow.b),fixed=placed(b,0,0,0,-b.height)
  waltonBridge(fixed)
  const f=placed(fixed,meadow.a,meadow.b,meadow.angle,meadow.top)
  const h=x=>meadowHeight(x)-meadow.top
  const count=180
  for(let i=0;i<count;i++)f.box((i+.5)*45/count-22.5,-.077,0,45/count-.006,.154,2.84,wood)
  for(const k of K){
    const z=k*1.41
    f.box(0,1.08,z,45,.127,.141,green)
    f.box(0,-.265,z,45,.47,.21,iron)
    f.obstacle(0,z,45,.21)
    for(let i=-22;i<=22;i++){
      f.box(i,.45,z,.057,1.3,.057,green)
      f.beam(i-.5,-.08,z,i+.5,1.02,z,.067,iron)
    }
    f.box(k*21.55,-3.36,0,2.59,6.08,3.74,red)
    // Timber approach follows the graded embankment down to the lane.
    for(let i=0;i<56;i++){
      const x=k*(22.5+i),X=x+k,H=h(x),Y=h(X),tilt=k*Math.atan(Y-H)
      for(let j=0;j<4;j++)f.box(x+k*(j+.5)/4,H+(Y-H)*(j+.5)/4-.076,0,
        Math.hypot(1,Y-H)/4-.005,.15,2.84,wood,0,tilt)
      const depth=i<12?6.96:.54
      f.box((x+X)/2,(H+Y-depth)/2-.15,0,Math.hypot(1,Y-H)+.01,depth,2.97,stone,0,tilt)
      for(const j of K){
        const v=j*1.41
        f.beam(x,H-.12,v,X,Y-.12,v,.22,green)
        f.beam(x,H+1.08,v,X,Y+1.08,v,.114,green)
        f.beam(x,H+.53,v,X,Y+.53,v,.065,iron)
        if(!(i%2))f.box(x,H+.46,v,.102,1.25,.102,green)
      }
    }
    for(const j of K){
      f.box(k*78.5,h(k*78.5)+.46,j*1.41,.117,1.25,.117,green)
      f.obstacle(k*50.5,j*1.41,56,.19)
    }
  }
}
function sidings(fixed,trackway){
  for(const {line,stop,stock,offset} of yardRoads){
    trackway(line,true)
    const [u,v,y]=line.at(-1),[U,V]=line.at(-2)
    if(stop)bufferStop(placed(fixed,u,v,Math.atan2(u-U,v-V),y))
    if(!stock)continue
    let j=line.length-1,run=0
    rake(stock,offset,d=>{
      for(;;j--){
        const [a,b,h]=line[j],[x,z,H]=line[j-1],length=Math.hypot(x-a,z-b)
        if(d<=run+length){
          const f=(d-run)/length
          return placed(fixed,a+(x-a)*f,b+(z-b)*f,Math.atan2(a-x,b-z)-pi/2,h+(H-h)*f)
        }
        run+=length
      }
    },.046)
  }
  turntable(fixed)
}
function approaches(s){
  const mat=railSurface(),p=s.level(-421,677)
  const fixed=placed(p,0,0,0,-p.height)
  const points=pointwork(fixed)
  function trackway(line,siding=false,bank=false,run=0){
    const vertices=[],uv=[],indices=[],ends=[]
    const section=bank?[[-2.25,-.28],[-1.85,.067],[1.85,.067],[2.25,-.28]]:
      [[-1.85,siding?.056:.067],[1.85,siding?.056:.067]]
    const stride=section.length,step=6*(stride-1)
    let from=run
    points.track(line,siding,run)
    for(let i=0;i<line.length;i++){
      const [x,z,y]=line[i],[a,b,h]=line[Math.max(0,i-1)],[A,B]=line[Math.min(i+1,line.length-1)]
      const norm=Math.hypot(A-a,B-b)
      if(i){
        run+=Math.hypot(x-a,z-b)
        if(run-from>=180||i===line.length-1){ends.push(i);from=run}
        for(let j=0;j<stride-1;j++){
          const n=i*stride+j
          indices.push(n-stride,n,n-stride+1,n-stride+1,n,n+1)
        }
      }
      for(const [off,lift] of section){
        vertices.push(x+off*(B-b)/norm,y+lift,z-off*(A-a)/norm)
        uv.push(.5+off/3.7,run/panelLength)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    // Split the bed only after shading the entire alignment. Both strips
    // retain the same section, normals and sleeper phase at the joint.
    let first=0
    for(const end of ends){
      const strip=ends.length===1?geo:new T.BufferGeometry()
      if(strip!==geo){
        for(const [name,{array,itemSize}] of Object.entries(geo.attributes)){
          const row=stride*itemSize
          strip.setAttribute(name,new T.BufferAttribute(array.subarray(first*row,(end+1)*row),itemSize))
        }
        strip.setIndex(indices.slice(first*step,end*step).map(i=>i-first*stride))
      }
      const mesh=new T.Mesh(strip,mat)
      mesh.receiveShadow=true
      fixed.add(mesh)
      first=end
    }
    return run
  }
  for(const line of mainLines)trackway(line)
  layExtensions(trackway)
  sidings(fixed,trackway)
  trackway(gasworksLine)
  points.finish()
  lineside(fixed)
  // Paired plate girders over the Thames with the towpath on the south.
  function span(a,b,y,angle,length,width){
    const f=placed(fixed,a,b,angle,y)
    f.box(0,-.22,0,width,.55,length,iron)
    for(const k of K){
      f.box(k*width/2,.21,0,.18,1.42,length,green)
      for(const h of [-.51,.9])f.box(k*width/2,h,0,.37,.105,length+.1,black)
      for(let i=1;i<length;i+=2)f.box(k*width/2,.21,i-length/2,.29,1.43,.101,iron)
      f.box(0,-1.95,k*(length/2-1),width+.24,3.71,2.24,red)
      f.box(0,-.41,k*(length/2-1),width+.61,.32,2.71,stone)
    }
  }
  span(-302,878,-5.24,.61073,75,12.95)
  span(-148,1139,-6.35,.525,29,8.76)
  span(42,1450,-7.25,.516,19,8.61)
  railwayCrossings(s)
  for(const [a,b,y,r,w] of [[-840,-1782,-5.6,.26,35],[-1004,-2296,-5.43,.31,37]]){
    const crossing=placed(fixed,a,b,r,y)
    crossing.box(0,.112,0,w,.12,2.16,wood)
    for(const k of K){
      for(const j of K)crossing.box(k*w/2,.73,1.12*j,.2,1.83,.2,cream)
      crossing.box(k*(w/2+1.07),.98,1.12,2.22,.12,.1,cream)
    }
  }
}
