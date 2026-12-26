import {gradeRewley,rewleyHeight} from './rewleyTerminus.js'
import {approach,bookingHeight} from './gwrApproach.js'
import {subway,stairHeight} from './gwrSubway.js'
import {yardBuildings,engineRoad} from './gwrYard.js'
import {gwrPassenger} from './gwrPassenger.js'
import {building} from '../../architecture/building.js'
import {littlemore} from '../../rail/littlemore.js'
import {layExtensions} from '../../rail/earthworks.js'
import {haltsAndBridges} from '../../rail/halts.js'
import {westStations} from '../../rail/westStations.js'
import {northStations} from '../../rail/northStations.js'
import {radleyStation} from '../../rail/radleyStation.js'
import {abingdonBridges} from '../../rail/abingdonBridges.js'
import {mainLines,formation,branch,centre,railLevel,railHead,railNorth} from '../../rail/line.js'
import {coalSpur} from '../../survey/grandpontSurvey.js'
import {bletchleyCrossing} from '../../survey/canalBanks.js'
import * as T from 'three'
import {grid,world} from '../../survey/southRoads.js'
import {gradeTerrain,surveyPoint} from '../../landscape/terrain.js'
import {placed,retain} from '../../core/placement.js'
import {material,masonry} from '../../architecture/materials.js'
import {botleyWalk} from '../../survey/canalSurvey.js'

// GWR after the 1891 reconstruction. 25-inch OS, Jericho to Osney;
// Culham Ticket Office's contemporary views of Botley Road station.
// The separate LNWR terminus and its approach belong to rewley.js.
const K=[-1,1],pi=Math.PI,angle=Math.atan(.196),along=Math.cos(angle)
const rail='#908a7c',iron='#343737',cream='#ded2af',red='#914938',wood='#644939',
  stone='#b49d7c',brown='#58392e',roof='#515052',green='#264138',glass='#43565b'
const gauges=[-5.55,-1.85,1.85,5.55]
const roadAngle=Math.atan(.052),co=Math.cos(roadAngle),si=Math.sin(roadAngle)
const walkLevel=-3.41
const gasworksLine=[mainLines[2].at(-1),...coalSpur]
const waltonAngle=-.172,waltonTop=-.48
function waltonHeight(u){
  const d=Math.abs(u)-20
  return waltonTop-Math.max(0,d)*(u<0?.093:.046)
}
// OS Jericho sheet, Walton Bridge. Continue the railway approach over
// the next channel to the EA east bank at 61.4 m. The intermediate
// DTM samples follow the bed. The precise deck construction is inferred.
const waltonLanding=81,waltonEast=-2.6
function crossingHeight(u){
  if(u<=44)return waltonHeight(u)
  return T.MathUtils.lerp(waltonHeight(44),waltonEast,(u-44)/(waltonLanding-44))
}
function roadCoordinates(a,b){
  const dx=a-centre(248),dz=b-248
  return [dx*co-dz*si,dx*si+dz*co]
}
const pathLevel=x=>walkLevel+Math.max(0,Math.abs(x)-10)*(x<0?.021:.027)
// Project the actual transition to the Osney walk. A single tangent
// through the western wing puts a parapet across the final two metres.
const footPoints=[roadCoordinates(-580,261.8),roadCoordinates(-559,258.45),
  [-10,6.54],[10,6.54],...botleyWalk.slice(2).map(q=>roadCoordinates(...q))]
function pathCentre(x){
  let i=1
  while(i<footPoints.length-1&&x>footPoints[i][0])i++
  const [a,b]=footPoints[i-1],[A,B]=footPoints[i]
  return b+(B-b)*(x-a)/(A-a)
}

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
}

// Invert the rigid station frames. A point on Botley Road or the raised
// footway must stay at street level below the bridge, even on the rail axis.
export function railHeight(a,b,h){
  if(b> -853&&b< -819&&a> -760&&a< -620){
    const x=a+704,z=b+838,c=Math.cos(waltonAngle),t=Math.sin(waltonAngle)
    const u=x*c-z*t
    if(Math.abs(z*c+x*t)<=2.96&&u>=-52&&u<=waltonLanding)return Math.max(h,crossingHeight(u))
  }
  if(a< -610||a> -360||b< -15||b>282)return h
  if(b>229){
    const [x,z]=roadCoordinates(a,b)
    if(Math.abs(x)<=52&&Math.abs(z-pathCentre(x))<1.36){
      const t=Math.max(0,(Math.abs(x)-48)/4)
      return T.MathUtils.lerp(railLevel+pathLevel(x),h,t)
    }
    return h
  }
  const signed=(a-centre(b))*along,u=Math.abs(signed)
  const v=(a-centre(0))*Math.sin(angle)+b*along
  const hall=bookingHeight(signed,v)
  if(hall!=null)return hall
  const step=stairHeight(u,v)
  if(step!=null)return railLevel+step
  if(u>7.15&&u<15.86&&v>=-12&&v<=218){
    const t=Math.min(1,(v+12)/6,(218-v)/6)
    return railLevel+t*(u<7.56?.864:.77)
  }
  if(u<7.15&&v>=-12&&v<=218)return railLevel+.156
  return rewleyHeight(a,b,h)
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

// Stock positions and liveries are illustrative. All axle centres are
// referred to the rail head and wheel centres lie on the gauge lines.
const black='#252829',brass='#c79b4f',tyre='#595753'
function wheel(f,x,r,spokes){
  const y=.256+r
  f.cyl(x,y,0,.12,.12,1.82,black,10,0,pi/2)
  for(const k of K){
    f.cyl(x,y,k*.75,r,r,.131,tyre,20,0,pi/2)
    f.cyl(x,y,k*.84,r-.07,r-.07,.061,black,20,0,pi/2)
    for(let i=0;i<spokes;i++)f.box(x,y,k*.88,r*1.8,.052,.05,green,0,i*pi/spokes)
    f.cyl(x,y,k*.94,.127,.127,.11,rail,12,0,pi/2)
  }
}
function buffers(f,L,y){
  for(const k of K){
    f.box(k*L,y,0,.14,.35,2.5,red)
    for(const j of K){
      f.cyl(k*(L+.16),y,j*.86,.105,.105,.31,iron,10,pi/2)
      f.cyl(k*(L+.35),y,j*.86,.195,.195,.086,black,14,pi/2)
    }
  }
}
function locomotive(f){
  for(const x of [-1.87,.31,2.51])wheel(f,x,.783,9)
  f.box(0,1.37,0,7.42,.69,1.24,black)
  f.box(0,1.87,0,7.39,.16,2.39,green)
  buffers(f,3.71,1.39)
  for(const k of K){
    f.box(.32,1.12+k*.29,1.04*k,4.62,.135,.085,rail)
    for(const x of [-1.87,.31,2.51]){
      f.cyl(x,1.12+k*.29,1.07*k,.119,.119,.11,brass,9,0,pi/2)
      f.box(x,1.88,k*1.07,1.46,.071,.26,brass)
    }
    f.box(-2.83,2.38,k*1.13,1.75,.98,.113,green)
    f.box(-2.83,2.38,k*1.21,.92,.42,.076,brass)
    f.box(-2.83,2.38,k*1.26,.83,.34,.046,black)
    for(const j of K)f.box(-2.83+j*.79,3.32,k*1.14,.104,1.34,.103,green)
    f.box(.34,2.6,k*.87,5.01,.059,.054,brass)
  }
  f.cyl(.14,2.49,0,.724,.724,4.44,green,28,pi/2)
  for(const x of [-1.53,-.27,1.19])f.cyl(x,2.49,0,.742,.742,.058,brass,24,pi/2)
  f.cyl(2.8,2.49,0,.758,.758,1.13,black,24,pi/2)
  f.cyl(3.43,2.49,0,.653,.653,.13,iron,22,pi/2)
  f.cyl(3.55,2.49,0,.123,.123,.16,brass,10,pi/2)
  f.cyl(2.83,3.6,0,.258,.224,.931,black,16)
  f.cyl(2.83,4.066,0,.354,.252,.173,'#b37c4d',16)
  f.cyl(.51,3.24,0,.331,.39,.46,green,16)
  f.ball(.51,3.49,0,.328,.23,.33,green)
  f.cyl(-.96,3.37,0,.193,.28,.51,brass,14)
  f.box(-1.99,3.01,0,.131,1.84,2.28,green)
  for(const k of K){
    f.cyl(-1.9,3.47,k*.67,.32,.32,.058,brass,18,pi/2)
    f.cyl(-1.85,3.47,k*.67,.26,.26,.056,glass,18,pi/2)
    f.box(-2.93,3.99,k*.64,2.19,.12,1.36,black,0,0,k*.106)
  }
  f.block(0,0,7.54,2.43)
  const tender=placed(f,-6.87,0,0,0)
  for(const x of [-1.52,0,1.52])wheel(tender,x,.492,5)
  buffers(tender,2.37,1.39)
  tender.box(0,1.29,0,4.68,.39,2.41,black)
  tender.box(0,2,0,4.61,1.27,2.48,green)
  tender.block(0,0,4.74,2.51)
  for(const k of K){
    for(const y of [1.62,2.46])tender.box(0,y,k*1.251,4.32,.03,.023,brass)
    tender.sign('G   W   R',0,2.05,k*1.26,2.39,.61,green,cream,k>0?0:pi)
  }
  for(let j=0;j<14;j++)tender.ball((j%7-3)*.53,2.66,j<7?-.39:.39,.64,.32,.64,'#393635')
}
function wagon(f,i){
  const colour=[brown,'#7a766c','#7d4635','#575854'][i%4]
  for(const x of [-1.57,1.57])wheel(f,x,.428,4)
  f.box(0,1.09,0,5.98,.28,2.36,wood)
  buffers(f,3,1.23)
  f.block(0,0,6.3,2.36)
  for(const k of K){
    f.box(k*2.93,1.87,0,.12,1.42,2.41,colour)
    for(let j=0;j<7;j++)f.box(0,1.32+.194*j,k*1.14,5.92,.18,.099,colour)
    for(let j=-2;j<=2;j++)f.box(j*1.43,1.89,k*1.21,.096,1.49,.075,iron)
    f.sign(i%3?'G . W . R .':'C O A L',0,1.94,k*1.263,3.12,.57,colour,cream,k===1?0:pi)
  }
  if(i%3!==1)for(let j=-1;j<=1;j++)f.ball(j*1.61,2.43,0,1.33,.46,1.09,'#393537')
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
  signal.box(0,4.697,0,.248,9.83,.236,cream)
  signal.block(0,0,.25,.25)
  signal.box(0,.64,0,.295,1.63,.285,black)
  signal.cyl(0,9.94,0,.06,.23,.68,iron,6)
  // The semaphore arm and lamp are operated by rail/signals.
  for(const k of K)signal.box(k*.23,4.64,.37,.048,9.3,.051,iron)
  for(let i=0;i<27;i++)signal.box(0,i*.331+.34,.37,.481,.041,.046,iron)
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

function osneyBridge(s){
  const p=placed(s.level(-490,470),-472.5,467,.17,0)
  p.box(0,7.68,0,35.51,.31,2.36,wood)
  for(const k of K){
    p.box(0,7.45,k*1.12,35.71,.65,.18,green)
    p.box(0,8.99,k*1.12,35.71,.105,.091,iron)
    for(let i=-17;i<=17;i++){
      p.box(i,8.41,k*1.12,.077,1.21,.072,green)
      p.beam(i-.5,7.82,k*1.12,i+.5,8.95,k*1.12,.049,iron)
    }
    const f=placed(p,k*16.59,0,k>0?pi:0,0)
    for(let i=0;i<40;i++)f.box(0,7.68-i*.193,i*.257,2.16,.19,.31,wood)
    for(const j of K){
      f.beam(j,7.49,0,j,-.22,10.29,.19,green)
      f.beam(j,8.99,0,j,1.28,10.29,.083,iron)
      for(const u of [-1,1])f.box(j,3.32,u,.22,8.71,.21,green)
      for(let i=0;i<40;i+=3)f.box(j,8.23-i*.193,i*.257,.065,1.44,.068,iron)
    }
    f.block(0,4.53,2.22,11.79)
  }
}

function engineYard(s){
  const pivot=placed(s.level(-725,-262),-725,-262,.37,0)
  pivot.cyl(0,.02,0,10.12,10.3,.26,red,44)
  pivot.cyl(0,.154,0,9.73,9.73,.058,iron,44)
  pivot.box(0,.27,0,3.8,.23,19.7,wood)
  for(const k of K){
    pivot.box(k*.748,.438,0,.078,.129,19.74,rail)
    pivot.box(k*1.78,.98,0,.065,.066,19.65,green)
    for(let i=-9;i<=9;i+=2)pivot.box(k*1.78,.67,i,.071,.71,.071,iron)
  }
  for(const d of [0,1]){
    const f=placed(s.level(-683,-227),-683+7*d,-239,pi/2,0)
    for(let j=0;j<4;j++)wagon(placed(f,j*6.91,0,0,0),j+d)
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
  const dock=placed(s.level(-457,321),-457.33,321,1.576,0)
  dock.box(0,.279,0,69,1.22,3.61,stone)
  dock.block(0,0,69,3.61)
  for(const k of K)dock.box(0,.91,k*1.71,69,.151,.31,wood)
  for(const [x,z,n] of [[-21,0,4],[-6,-.34,3],[18,.11,5]]){
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const a=x+i*1.43,b=z+j*1.25-.6
      dock.box(a,1.51,b,1.32,1.11,1.17,'#976b44')
      for(const k of K){
        dock.box(a+k*.52,1.51,b,.097,1.16,1.21,wood)
        dock.beam(a-.56,1.02,b+k*.59,a+.56,2.02,b+k*.59,.084,wood)
      }
    }
  }
  // A pair of hand cranes on the open transfer bank.
  for(const x of [-28,9]){
    dock.cyl(x,2.34,0,.21,.38,3.18,iron,12)
    dock.cyl(x,1.32,0,.59,.7,.67,iron,12)
    dock.beam(x,1.66,0,x,5.94,4.36,.268,wood)
    dock.beam(x,3.94,0,x,5.94,4.36,.081,iron)
    dock.cyl(x,5.94,4.36,.27,.27,.19,iron,12,pi/2)
    dock.box(x,4.92,4.61,.043,2.17,.043,iron)
    dock.ball(x,3.81,4.61,.12,.18,.12,iron)
  }
  osneyBridge(s)
}
export function gwrStation(s){
  const frame=s.level(centre(140),140)
  const p=placed(frame,centre(0),0,angle,0)
  station(p)
  gwrPassenger(s,frame,p)
  approach(s,p)
  yardBuildings(s,p)
  botleyBridge(frame)
  southCabin(s)
  return {frame,p}
}
export function* railStation(s){
  const {frame,p}=gwrStation(s)
  yield
  passengers(p)
  sheepwashBridge(p,-83/along,24.6)
  yield
  locomotive(placed(p,1.85,62,pi/2,0))
  for(let j=0;j<7;j++)wagon(placed(p,1.85,74.87+j*6.89,pi/2,0),j)
  yield
  engineYard(s)
  yield
  southernSidings(s)
  yield
  approaches(s,p)
  yield
  haltsAndBridges()
  littlemore(s)
  westStations(s)
  northStations(s,wagon)
  radleyStation()
  abingdonBridges()
}

// Small groups waiting clear of the stairheads and the platform edge.
function passengers(p){
  const cases=['#77412c','#916039','#63513a','#68543d']
  function trunk(f,y,i){
    const hide=cases[i%cases.length]
    f.box(0,y+.218,0,.88,.42,.53,hide)
    f.box(0,y+.426,0,.9,.056,.55,hide)
    for(const k of K){
      f.box(.293*k,y+.235,0,.056,.462,.559,brown)
      f.box(.293*k,y+.266,.284,.089,.086,.026,brass)
      f.box(.12*k,y+.485,0,.037,.085,.038,black)
    }
    f.box(0,y+.534,0,.271,.041,.044,black)
    f.box(-.143,y+.231,.269,.136,.081,.014,cream,0,-.16)
  }
  for(const [u,v,a] of [[14.3,79,.12],[-11.8,116,-.15],[13.46,150,.03]]){
    const cart=placed(p,u,v,a,.77)
    for(const k of K){
      for(const j of K)cart.cyl(j*.495,.227,k*.68,.216,.216,.097,iron,11,pi/2)
      cart.beam(k*.4,.42,1.23,k*.4,1.12,1.57,.066,green)
    }
    cart.box(0,1.13,1.57,.89,.073,.075,green)
    cart.box(0,.463,0,1.13,.127,2.5,wood)
    cart.block(0,.11,1.06,2.75)
    for(let i=-1;i<=1;i++)trunk(placed(cart,0,i*.72,0,0),.532,i+2)
    trunk(placed(cart,-.04,.04,.08,0),.996,1)
  }
  let i=0
  for(const [u,v,a] of [[12,70,-1.48],[11.45,71.3,-2.78],[11.8,81,-1.79],
    [12.68,106,-1.24],[13.36,108,-2.63],[9.88,119,-1.34],[12,140,-1.23],
    [13.49,152,-.74],[-12.14,51,1.63],[-11.23,92,1.48],[-13.4,111,1.25],
    [-10.25,130,1.78],[-10,131.21,2.52],[-11.9,181,1.46]]){
    const f=placed(p,u,v,a,.77)
    const dress=i%3===1,coat=['#454340','#6a4850','#485053','#2e3841','#526057'][i%5]
    const skin=i%2?'#bf8e71':'#d2a080'
    for(const k of K){
      f.ball(k*.105,.068,.05,.086,.067,.15,black)
      if(!dress)f.cyl(k*.106,.459,0,.099,.079,.797,coat,7)
      f.beam(k*.194,1.366,0,k*.246,.887,.085,.127,coat)
      f.ball(k*.25,.85,.09,.062,.082,.061,skin)
    }
    if(dress)f.cyl(0,.551,0,.158,.325,.91,coat,10)
    f.ball(0,1.16,0,.21,.36,.151,coat)
    f.ball(0,1.372,.127,.078,.109,.041,cream)
    f.ball(0,1.44,.159,.061,.032,.021,red)
    f.cyl(0,1.494,0,.092,.097,.111,cream,8)
    f.ball(0,1.615,.023,.118,.152,.124,skin)
    f.ball(0,1.663,-.037,.129,.133,.116,brown)
    f.ball(0,1.607,.148,.025,.029,.03,skin)
    for(const k of K)f.ball(k*.042,1.639,.136,.011,.009,.008,iron)
    const brim=dress?.221:.171
    f.cyl(0,1.739,0,brim,brim,.028,black,12)
    f.cyl(0,1.811,0,.112,.132,.132,dress?coat:black,12)
    if(i%4===1)trunk(placed(f,-.82,0,.12,0),0,i)
    i++
  }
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

// Ballast and sleeper shadows remain legible after the small timber
// and steel instances leave the detail bands on distant track.
function railSurface(){
  const image=document.createElement('canvas')
  image.width=128;image.height=256
  const g=image.getContext('2d')
  g.fillStyle='#877968';g.fillRect(0,0,128,256)
  for(let j=0;j<2700;j++){
    g.fillStyle=['#685f52','#a9957b','#776f64'][j%3]
    g.fillRect((j*3271)%128,(j*j*89+j*13)%256,2,2)
  }
  for(let j=0;j<8;j++){
    g.fillStyle=j%3?'#554135':'#604b3b'
    g.fillRect(16,32*j+12,96,9)
    for(const k of K){
      g.fillStyle='#362e29';g.fillRect(58+26*k,32*j+11,12,10)
    }
  }
  for(const k of K){
    g.fillStyle='#352f29';g.fillRect(61+26*k,0,6,256)
    g.fillStyle='#ada698';g.fillRect(62+26*k,0,2.8,256)
  }
  const texture=new T.CanvasTexture(image)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapT=T.RepeatWrapping
  texture.anisotropy=8
  return new T.MeshLambertMaterial({map:texture,side:T.DoubleSide})
}
// OS Jericho and Alan Baxter, GWML Route Structures Gazetteer (2012),
// DCL 6408. Two girder spans with brick approaches. The parapets, span
// widths and springing of the surviving arches in 1908 are conjectural.
function waltonBridge(fixed){
  const f=placed(fixed,-704,-838,waltonAngle,waltonTop)
  const length=waltonLanding-44,drop=waltonHeight(44)-waltonEast
  const mid=44+length/2,span=Math.hypot(length,drop),slope=-Math.atan2(drop,length)
  const deck=placed(f,mid,0,0,crossingHeight(mid)-waltonTop)
  deck.box(0,-.18,0,span,.36,6.08,'#988773',0,slope)
  for(const side of K){
    for(const y of [.44,1.08])deck.box(0,y,side*3,span,.1,.12,iron,0,slope)
    for(let j=-9;j<=9;j++)deck.box(2*j,.54-2*j*drop/length,side*3,.13,1.14,.13,iron)
    deck.obstacle(0,side*3,length,.14)
    deck.box(15*side,-3.26-15*side*drop/length,0,2.4,6.08,6.18,red)
  }
  f.box(0,-.174,0,40,.35,6.08,'#988773')
  for(const x of [-19.3,2.6,19.3]){
    f.box(x,-3.43,0,1.36,6.2,6.56,red)
    f.box(x,-.5,0,1.61,.4,6.86,stone)
  }
  for(const k of K){
    f.box(0,.33,k*3.07,40,1.42,.18,green)
    for(const y of [-.4,1.04])f.box(0,y,k*3.07,40,.086,.33,iron)
    for(let i=-20;i<=20;i+=2)f.box(i,.33,k*3.18,.099,1.41,.14,iron)
    const end=k<0?52:44,fall=waltonTop-waltonHeight(k*end)
    const ramp=placed(f,k*(20+end)/2,0,0,-fall/2),pitch=-k*Math.atan(fall/(end-20))
    const length=Math.hypot(end-20,fall)
    ramp.box(0,-.58,0,length,1.16,6.31,red,0,pitch)
    ramp.box(0,-.064,0,length,.13,5.94,'#988773',0,pitch)
    for(const j of K){
      ramp.box(0,.47,j*3.02,length,1.11,.43,red,0,pitch)
      ramp.box(0,1.07,j*3.02,length,.135,.55,stone,0,pitch)
    }
    const arches=k<0?4:3
    for(let i=0;i<arches;i++){
      const x=k*(24+i*8),h=waltonHeight(x)-waltonTop
      f.box(x+4*k,h-4,0,2.21,7.15,6.28,red)
      for(let j=0;j<18;j++){
        const a=(j+.5)*pi/18
        f.box(x+3.36*Math.cos(a),h-3.89+3.36*Math.sin(a),0,.64,1.07,6.3,red,0,a-pi/2)
      }
    }
  }
}
// Fans traced on the Jericho and Osney plates. Run each group out
// through a shared lead. Individual point blades and throws are inferred.
function sidings(fixed,platform,trackway){
  function lead(b,k){
    const {x,slope}=formation(b)
    return [x+k*5.55*Math.hypot(1,slope),b]
  }
  function yard(points,stop=true,stock){
    const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const coords=path.getSpacedPoints(Math.ceil(path.getLength()/3)).map(({x,z})=>
      [x,z,surveyPoint(...world(x,z))[2]])
    trackway(coords,true)
    // Measure back along the actual goods road from its buffer.
    // Every wagon follows its own tangent, including at the dock.
    if(stock)for(let i=0;i<4;i++){
      const t=1-(stock+6.87*i)/path.getLength()
      const {x,z}=path.getPointAt(t),v=path.getTangentAt(t)
      wagon(placed(fixed,x,z,Math.atan2(v.x,v.z)-pi/2,surveyPoint(...world(x,z))[2]),i)
    }
    const [x,z,h]=coords[0],[a,b]=coords[1]
    const toe=placed(fixed,x,z,Math.atan2(a-x,b-z),h)
    for(const k of K){
      toe.box(.649*k,.197,5.1,.051,.112,5.7,iron)
      toe.box(.59*k,.197,8.22,.049,.112,.58,iron,-k*.21)
    }
    toe.box(0,.155,1.9,2.44,.063,.082,iron)
    if(!stop)return
    const [u,v,y]=coords.at(-1),[U,V]=coords.at(-2)
    const buffer=placed(fixed,u,v,Math.atan2(u-U,v-V),y)
    buffer.box(0,1.27,-.17,2.43,.285,.218,red)
    for(const k of K){
      buffer.beam(k*.748,.168,-1.74,k*.748,1.33,-.01,.147,iron)
      buffer.box(k*.748,.774,-.01,.147,1.23,.16,iron)
      buffer.box(k*.86,1.27,-.3,.35,.28,.073,black)
    }
    buffer.block(0,-.86,2.44,1.83,false)
  }
  for(const k of K){
    const throat=(x,z)=>platform.point(k*x,z)
    yard([throat(5.55,-69),throat(7.1,-58),throat(13.2,-36),throat(18.5,-14),
      throat(19,1),throat(19,81)])
    yard([throat(13.2,-36),throat(21.7,-12),throat(23.2,8),throat(23.2,78)])
  }
  // Oxford engine yard. The running line lies east of the turntable,
  // carriage roads and long shed. Keep the radial roads clear of it.
  yard([lead(-742,-1),[-713,-690],[-711,-634],[-700,-515],[-686,-435],
    [-678,-380],[-663,-323],[-647,-269],[-630,-204],[-619,-156],engineRoad(0)],false)
  for(let i=1;i<=4;i++){
    const d=i*4
    yard([[-700,-515],[-686-d*.54,-435],[-678-d,-380],[-663-d,-323],
      [-647-d,-269],[-630-d,-204],[-619-d,-156],engineRoad(i)],false)
  }
  for(let i=0;i<4;i++){
    yard([[-711,-634],[-708-i*4.2,-580],[-704-i*4.2,-478],[-699-i*4.2,-397]])
    yard([[-686,-435],[-685+i*3,-367],[-690+i*7,-308],[-690+i*7,-205]])
  }
  yard([[-686,-435],[-690,-377],[-716,-313],[-728.6,-271.4]],false)
  // Becket Street goods roads and the transfer dock.
  yard([lead(444,-1),[-503,393],[-516,365],[-530,282]])
  yard([[-503,393],[-511,365],[-525,282]])
  yard([lead(466,1),[-469,440],[-478,393],[-482,342],[-493,274]],true,27)
  for(const x of [-487,-480])yard([[-469,440],[x+14,393],[x+11,342],[x,274]],true,27)
  // The three short sidings flank the transfer dock and the
  // weighbridge. Leave a cart width clear between the buffer beams.
  yard([lead(422,1),[-463,405],[-461,351],[-461.15,282]])
  yard([[-469,440],[-457,413],[-453,366],[-453.63,322],[-454.15,282]],true,43)
  yard([[-457,413],[-445,370],[-447,323],[-447.72,283]])
}

function approaches(s,platform){
  const mat=railSurface(),p=s.level(-421,677)
  const fixed=placed(p,0,0,0,-p.height)
  function trackway(line,siding=false,bank=false){
    const vertices=[],uv=[],indices=[]
    const section=bank?[[-2.25,-.28],[-1.85,.067],[1.85,.067],[2.25,-.28]]:
      [[-1.85,siding?.056:.067],[1.85,siding?.056:.067]]
    let run=0,next=.455
    for(let i=0;i<line.length;i++){
      const [x,z,y]=line[i],[a,b,h]=line[Math.max(0,i-1)],[A,B]=line[Math.min(i+1,line.length-1)]
      const norm=Math.hypot(A-a,B-b)
      if(i){
        const length=Math.hypot(x-a,z-b),yaw=Math.atan2(x-a,z-b),pitch=Math.atan2(h-y,length)
        const c=Math.cos(yaw),t=Math.sin(yaw)
        for(const k of K){
          const off=k*.748
          fixed.box((x+a)/2+c*off,(y+h)/2+railHead-.063,(z+b)/2-t*off,
            .061,.126,length+.023,rail,yaw,0,pitch)
        }
        for(;next<run+length;next+=.91){
          const f=(next-run)/length
          fixed.box(a+(x-a)*f,h+(y-h)*f+.097,b+(z-b)*f,2.61,.081,.245,wood,yaw,0,pitch)
        }
        run+=length
        const stride=section.length
        for(let j=0;j<stride-1;j++){
          const n=i*stride+j
          indices.push(n-stride,n,n-stride+1,n-stride+1,n,n+1)
        }
      }
      for(const [off,lift] of section){
        vertices.push(x+off*(B-b)/norm,y+lift,z-off*(A-a)/norm)
        uv.push(.5+off/3.7,run/7.28)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    mesh.receiveShadow=true
    fixed.add(mesh)
  }
  for(const line of mainLines)trackway(line)
  layExtensions(trackway)
  sidings(fixed,platform,trackway)
  trackway(gasworksLine)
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
  waltonBridge(fixed)
  // Aristotle Lane and the Port Meadow field crossings.
  const lane=placed(fixed,-759.8,-1339.9,.19,-5.74)
  lane.box(0,5.52,0,45,.31,2.84,wood)
  for(const k of K){
    lane.box(0,6.69,k*1.41,45,.127,.141,green)
    lane.box(0,5.41,k*1.41,45,.47,.21,iron)
    for(let i=-22;i<=22;i++){
      lane.box(i,6.05,k*1.41,.057,1.3,.057,green)
      lane.beam(i-.5,5.55,k*1.41,i+.5,6.65,k*1.41,.067,iron)
    }
    lane.box(k*21.55,2.37,0,2.59,6.08,3.74,red)
    lane.box(k*50.52,2.83,0,56.31,.31,2.83,wood,0,-k*.095)
    for(let j=0;j<7;j++)lane.box(k*(26.5+j*8),1.86-j*.38,0,7.96,6.08-j*.76,3.21,stone)
  }
  for(const [a,b,y,r,w] of [[-840,-1782,-5.6,.26,35],[-1004,-2296,-5.43,.31,37]]){
    const crossing=placed(fixed,a,b,r,y)
    crossing.box(0,.112,0,w,.12,2.16,wood)
    for(const k of K){
      for(const j of K)crossing.box(k*w/2,.73,1.12*j,.2,1.83,.2,cream)
      crossing.box(k*(w/2+1.07),.98,1.12,2.22,.12,.1,cream)
    }
  }
}
