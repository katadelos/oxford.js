import {run,face,pi,sides,oak,iron,gradedSill,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {light} from '../north/duckRanges.js'
import {house,barn} from '../north/ducklington.js'
import {dryWall} from '../north/duckWalls.js'
import {parcel,lawn,path,gravel} from '../../landscape/cover.js'
import {churchClose} from './burfordValeNorthChurch.js'

// Shilton, 1913. OS 25-inch SP2608–2708. Plot edges, gaps between
// ranges and the two smithies from the hatch. Except for the buildings
// below, cottage elevations use neighbouring Ducklington as an analogue.
// The map does not identify every barn or divide the houses internally.
const stone='#bead8e',cover='#777065',trim='#d4c5a5',slate='#60605d'
const wall=material('rubble',stone),dress=material('ashlar',trim)
const spec={period:1913,wall,gableEnds:sides,
  inferred:'Pitch, stack sections, sill levels and yard openings'}

function atticRange(id,ends,d,h,r,gables,source){
  const s=run(...ends)
  const plot={...spec,id:'shilton/'+id,depth:d,eaves:h,source,roof:{cover,rise:r}}
  const heads=gables.map(([x,width,rise,z])=>joinedGable(plot,{id:'attic-'+x,x,width,rise,z,coping:trim}))
  plot.roof.crossings=heads.map(g=>g.wing)
  const range=streetRange(plot,s)
  for(const [i,gable] of heads.entries()){
    const [x,width,rise,z]=gables[i],g=gable.build(range.front)
    stoneLight(g,'attic',0,h+rise*.266,width*.29,rise*.356,2,0)
    if(z>.18){
      for(const k of sides)s.box(x+k*(width/2-.148),h/2-.42,z/2,.296,h+.84,z,wall)
      s.obstacle(x,z/2,width,z)
    }
  }
  return range
}

function roseAndCrown(){
  // NHLE 1266167. Retain the two casements, centred dormer, brick
  // stacks and 1701 return. Door position inferred without the C20 porch.
  const source='OS SP2608 plot 27. Rose and Crown Inn, NHLE 1266167'
  const {front:f,rear}=atticRange('rose-and-crown',[-24245.6,-2102.3,-24235.3,-2094.4],
    6.08,4.99,2.9,[[0,2.24,1.83,.06]],source)
  for(const k of sides){
    for(const y of [1.51,3.89])light(f,'bar-'+k+'-'+y,k*3.54,y,1.56,1.29,false,3)
    if(k<0)light(rear,'kitchen',4.25,1.59,1.51,1.15,false,3)
    stack(f,k*(f.w/2-.64),7.86,-3.04,2,'#984f37')
  }
  f.door({id:'bar-door',width:1.07,height:2.08,kind:'boarded',paint:'#465043',sill:gradedSill(f,0,1.07)})
  const {front:g}=atticRange('rose-wing',[-24226,-2108,-24232,-2099.4],5.09,4.61,2.55,
    [[.52,2.33,1.92,.067]],source)
  for(const x of [-2.91,3.18])for(const y of [1.48,3.62])light(g,'room-'+x+'-'+y,x,y,1.34,1.06)
  g.cyl(.52,3.62,.03,.31,.31,.12,dress,26,0,pi/2)
  g.sign('1701',.52,3.59,.096,.39,.15,trim,oak)
  g.door({id:'yard',x:.47,width:.97,height:2.03,kind:'boarded',sill:gradedSill(g,.47,.97)})
  path([[-24254,-2101],[-24248,-2101],[-24242,-2106]],2.82)
  dryWall([[-24242,-2095],[-24237,-2090],[-24232,-2086]],.78)
}

function hillHouse(){
  // OS Hill House at 46, listed later as Manor House, NHLE 1266168.
  // Two pairs of cross windows and a third gable carried forward over
  // the door. Each string turns onto the porch before crossing its face.
  const source='OS SP2608 plot 46. Hill House, NHLE 1266168'
  const h=5.88
  const {front:f,rear}=atticRange('hill-house',[-24466,-1931.2,-24448.3,-1942.7],
    7.92,h,3.64,[[-6.05,5.61,3.09,.1],[0,4.68,3.45,1.72],[6.05,5.61,3.09,.1]],source)
  const porch=f.elevation('porch',face(f,0,1.72),{width:4.68,base:-1,skin:true})
  porch.door({id:'hall',width:1.35,height:2.32,sill:gradedSill(porch,0,1.35),paint:oak})
  stoneLight(porch,'upper',0,4.27,1.58,1.78,2)
  for(const x of [-8.07,-4.07,4.07,8.07]){
    stoneLight(f,'room-'+x,x,1.59,1.89,1.83,3,x<0?0:1)
    stoneLight(f,'chamber-'+x,x,4.32,1.76,1.71,3)
    stoneLight(rear,'yard-'+x,-x,4.32,1.42,1.53,2)
    for(const k of sides)for(const y of [2.71,5.35])f.box(x+k*.99,y-.19,.089,.105,.38,.19,dress)
  }
  for(const y of [2.71,5.35]){
    const profile=[[-.013,-.081],[.149,-.081],[.156,.023],[.048,.097],[-.013,.097]]
    for(const k of sides){
      const p=f.elevation('cheek-'+y+'-'+k,face(f,k*2.34,.86,k*pi/2),{width:1.72})
      p.moulding({y,profile,colour:trim,mitres:[k,-k]})
      f.moulding({y,profile,colour:trim,from:k>0?2.34:-f.w/2,to:k>0?f.w/2:-2.34,
        mitres:k>0?[-1,0]:[0,-1]})
    }
    porch.moulding({y,profile,colour:trim,mitres:[1,1]})
  }
  for(const k of sides)stack(f,k*9.82,9.47,-3.96,3,dress)
  for(const [x,y,z] of [[0,9.48,1.72],[-6.05,9.13,.1],[6.05,9.13,.1]]){
    f.box(x,y+.09,z,.286,.39,.32,dress)
    f.ball(x,y+.35,z,.216,.216,.216,dress)
  }
  const {front:stair}=atticRange('hill-stair',[-24462.2,-1949.3,-24466.2,-1946.7],
    3.08,5.9,2.12,[],source)
  for(const y of [2.26,5.07])stoneLight(stair,'landing-'+y,0,y,1.58,1.46,2)
  house([-24446.6,-1943.6,-24435.2,-1951],6.88,5.03,2.87,'wdsw','wwww',cover,'r')
  path([[-24443,-1925],[-24452,-1930],[-24456,-1935]],2.3)
}

function smithies(){
  // The smithy by the ford is separate from the cottage smithy
  // up Church Lane. The ford workshop shares its long side with
  // the lane while the smaller forge fronts the green.
  barn([-24298.9,-1986.3,-24297.1,-1996.2],5.3,3.58,2.34,cover)
  barn([-24292,-1994.8,-24281.6,-1998],3.27,2.56,1.76,cover)
  const forge=run(-24291.9,-1987.2,-24291.5,-1989.3)
  forge.box(0,2.46,0,1.57,6.17,1.2,wall)
  forge.box(0,5.48,0,1.23,1.59,1.01,'#834535')
  forge.box(0,6.26,0,1.43,.17,1.21,trim)
  forge.flue(0,6.35,0)
  forge.obstacle(0,0,1.57,1.21)
  // NHLE 1266173, single storey and attic beside the later pair
  // of upper windows. Slighter roof beyond the hearth on the east.
  house([-24333.4,-1899.2,-24328.3,-1892.6],6.32,4.81,2.74,'ws','ww',cover,'l')
  const {front:f}=atticRange('old-forge',[-24328,-1892.2,-24322.7,-1885.4],
    5.87,3.08,2.63,[[1.11,2.63,2.15,.063]],'OS SP2608 plot 40, NHLE 1266173')
  light(f,'sash',-2.72,1.41,1.14,1.44,true)
  light(f,'parlour',2.42,1.44,1.36,1.14)
  f.door({id:'door',x:-.37,width:.96,height:2.04,sill:gradedSill(f,-.37,.96),kind:'boarded'})
  stack(f,3.55,5.69,-2.94,2,stone)
  barn([-24308.4,-1875.4,-24318.1,-1884.8],4.06,3.03,1.92,cover)
  path([[-24300,-1886],[-24312,-1876],[-24325,-1890]],2.81)
}

function hillside(){
  hillHouse()
  smithies()
  // Hill House and its immediate neighbours on the inside of
  // the bend. The backs of the byres make the upper courtyard.
  house([-24487,-1913.3,-24469,-1923.2],6.04,4.83,2.74,'wdwwdw','www-ww',cover)
  barn([-24489,-1913,-24494,-1922],2.93,2.41,1.74,cover)
  barn([-24462,-1959,-24471,-1972],5.79,4.09,2.82,cover)
  barn([-24471,-1974,-24458,-1983],4.9,3.13,1.98,cover)
  barn([-24445,-1968,-24460,-1987],4.31,2.94,2.04,cover)
  barn([-24461,-1988,-24472,-2002],3.35,2.57,1.8,cover)
  dryWall([[-24443,-1968],[-24431,-1957]],1.27)
  // The stone cottages across from the forecourt face uphill.
  house([-24445,-1916.7,-24454.6,-1909.6],3.91,4.76,2.1,'wdw','www',cover)
  house([-24423.9,-1940.2,-24439.2,-1928.2],6.67,4.86,2.79,'wdwwdw','w-ww-w',cover)
  barn([-24377,-1959,-24369,-1963],3.41,2.64,1.66,cover)
  house([-24345,-1943,-24355,-1959],4.53,4.96,2.41,'wddw','wwww',cover)
  house([-24318,-1954,-24324.4,-1988],6.05,4.73,2.69,'wdwwdwwdwwdw','w-ww-ww-ww-w',cover,'lmr')
  dryWall([[-24324,-1951],[-24323,-1936],[-24331,-1931]],.91)
  // West approach, farm 45 and cottages up to the pump.
  house([-24523,-1902,-24514,-1909],4.82,4.46,2.33,'wdw','w-w',cover)
  barn([-24517,-1920,-24530,-1910],6.17,3.21,2.12,cover)
  barn([-24524,-1930,-24540,-1922],4.14,2.86,1.92,cover)
  barn([-24529,-1944,-24541,-1969],4.49,3.45,1.97,cover)
  barn([-24541,-1969,-24525,-1977],5.82,3.77,2.58,cover)
  house([-24557,-1960,-24545,-1966.5],5.68,4.46,2.56,'wwdw','w-ww',cover)
  barn([-24579,-1948,-24561,-1958],4.22,2.82,1.83,cover)
  barn([-24508,-1969,-24496,-1976],5.09,3.27,1.84,cover)
  house([-24611,-1836,-24621,-1828],5.43,4.71,2.52,'wdw','www',cover)
  barn([-24635,-1840,-24614,-1847],4.45,3.02,1.87,cover)
  path([[-24534,-1883],[-24535,-1901],[-24542,-1918],[-24545,-1937]],2.74)
  // Orchard side of the school, the vicarage court and its stable.
  house([-24395,-1874,-24385,-1868],4.75,4.35,2.11,'wdw','w-w',cover)
  house([-24348,-1877,-24357,-1889],5.19,4.68,2.34,'wdww','ww-w',cover)
  house([-24327,-1853,-24333,-1846],4.93,4.54,2.27,'wdw','www',cover)
  house([-24303.7,-1805.1,-24312.3,-1818.9],7.57,5.26,3.02,'ssdsw','sssss',cover)
  barn([-24324,-1811,-24317,-1816],4.24,2.76,1.77,cover)
  barn([-24349,-1798,-24357,-1806],5.72,3.09,2.31,cover)
  parcel([[-24332,-1860],[-24320,-1885],[-24299,-1884],[-24282,-1878],
    [-24270,-1851],[-24288,-1842]],lawn)
  path([[-24293,-1840],[-24306,-1831],[-24311,-1828],[-24307,-1815]],2.54)
}

function northStreet(){
  // Upper fork at the guide post. The long runs step sideways as
  // well as down the slope, with short wings at right angles.
  house([-24144,-2428,-24148,-2438],5.03,4.58,2.21,'wdw','www',cover)
  house([-24167.4,-2410.1,-24154.3,-2423.2],5.69,4.62,2.56,'wdwdw','w-w-w',cover)
  house([-24176,-2397,-24169,-2404],6.7,4.65,2.65,'wdw','www',cover)
  house([-24198,-2388,-24187,-2379.9],6.66,4.52,2.8,'wwd','www',cover,'l')
  barn([-24195,-2401,-24207,-2414],4.55,3.24,2.07,cover)
  barn([-24212,-2394,-24199,-2378],3.51,2.61,1.65,cover)
  barn([-24239,-2392,-24232,-2401],6.27,3.62,2.46,cover)
  dryWall([[-24190,-2368],[-24180,-2386],[-24172,-2395]],.93)
  dryWall([[-24151,-2417],[-24146,-2424]],.82)
  path([[-24190,-2360],[-24202,-2380],[-24223,-2392]],2.55)
  house([-24251,-2326,-24240,-2320],7.37,5.19,2.92,'sds','sss',cover)
  barn([-24248,-2338,-24254,-2343],4.45,2.42,1.74,cover)
  path([[-24199,-2333],[-24226,-2336],[-24236,-2332],[-24243,-2322]],2.7)
  house([-24186,-2257,-24188,-2269],7.54,4.87,2.77,'wdw','www',cover)
  barn([-24176,-2273,-24179,-2282],3.37,2.64,1.78,slate)
  barn([-24199,-2301,-24185,-2301],3.12,2.65,1.52,slate)
  // Pump, plots 62, 16a and 17 just below the upper crossing.
  house([-24223,-2208,-24211,-2199],5.67,4.56,2.39,'wwdw','ww-w',cover)
  house([-24194.6,-2198,-24192.8,-2206],6.41,4.52,2.12,'wdw','w-w',cover,'r')
  barn([-24198,-2185,-24190,-2183],3.33,2.64,1.73,cover)
  house([-24215,-2148,-24209,-2159],6.54,4.83,2.52,'wdw','www',cover)
  barn([-24209,-2144,-24196,-2138],5.28,3.03,1.99,cover)
  house([-24231,-2122,-24217,-2138],5.19,4.68,2.31,'wdwwdw','wwwwww',cover)
  barn([-24224,-2117,-24206,-2111],3.7,2.64,1.76,cover)
  house([-24232,-2141,-24220,-2159],5.09,4.51,2.4,'wdwwdw','w-ww-w',cover)
  barn([-24239,-2154,-24249,-2166],5.33,3.26,2.42,cover)
  house([-24253,-2135,-24243,-2129],5.89,4.52,2.5,'wdw','www',cover)
  house([-24268,-2107,-24260,-2117],9.09,5.14,2.92,'wsd','www',cover)
  barn([-24280,-2118,-24270,-2127],7.02,3.84,2.81,cover)
  house([-24280,-2075,-24272,-2088],7.35,4.59,2.55,'wwdw','ww-w',cover)
  barn([-24291,-2098,-24316,-2118],7.9,3.69,2.82,cover)
  barn([-24260,-2126,-24256,-2130],3.63,2.59,1.73,cover)
  barn([-24200,-2109,-24194,-2108],3.07,2.57,1.57,cover)
  roseAndCrown()
  dryWall([[-24271,-2070],[-24261,-2058],[-24248,-2067]],.94)
  dryWall([[-24230,-2092],[-24223,-2088],[-24206,-2097]],1.02)
  dryWall([[-24270,-2092],[-24292,-2110]],.84)
  // Plot 53 is a fold with an opening to the lane at its north end.
  house([-24325,-2030,-24320,-2040],6.29,4.56,2.64,'wdw','www',cover)
  barn([-24311,-2019,-24323,-2026],3.85,2.71,1.76,cover)
  barn([-24331,-2028,-24344,-2018],6.24,3.38,2.38,cover)
  barn([-24347,-2050,-24340,-2059],7.8,3.86,2.65,cover)
  barn([-24350,-1994,-24354,-2006],3.71,2.87,1.66,cover)
  path([[-24307,-2028],[-24315,-2039],[-24322,-2045],[-24335,-2046]],2.62)
}

function manorFarm(){
  // Dovecote NW of the old manor, NHLE 1225800, OS SP2608 plot 29.
  // A narrow drip encircles the barrel below the eaves. The low entry
  // opens south, clear of both the cart road and the long barn.
  const f=run(-24176.5,-1990.5,-24169.5,-1990.5)
  f.cyl(0,1.72,0,3.41,3.57,6.08,wall,36)
  f.cyl(0,3.75,0,3.65,3.65,.143,dress,36)
  f.cyl(0,4.78,0,3.65,3.47,.222,dress,36)
  f.cyl(0,6.48,0,.36,3.83,3.51,cover,36)
  f.cyl(0,8.23,0,.39,.52,.27,dress,24)
  f.cyl(0,8.91,0,.026,.039,1.44,iron,8)
  f.box(.21,9.4,0,1.16,.031,.037,iron)
  f.box(.57,9.51,0,.41,.23,.021,iron)
  const door=face(f,0,3.52)
  door.box(0,.71,0,1.23,2.1,.13,oak)
  for(const k of sides){
    door.box(k*.63,.61,.02,.203,2.15,.224,dress)
    door.box(0,.84+k*.49,.089,.94,.05,.046,iron)
  }
  door.box(0,1.71,.04,1.61,.18,.29,dress)
  for(let i=0;i<5;i++)f.obstacle(0,(i-2)*1.43,Math.sqrt(3.68**2-((i-2)*1.43)**2)*2,1.43)
  f.footprintPolygon(Array.from({length:24},(_,i)=>[3.52*Math.sin(i*pi/12),3.52*Math.cos(i*pi/12)]))
  // Long barn laid against the stream, little lean-to at its foot.
  barn([-24213,-1964,-24194.6,-1980.6],8.71,4.76,3.15,cover)
  barn([-24230,-1949,-24216,-1962],3.44,2.58,1.64,cover)
  barn([-24195,-1977,-24179,-1964],3.11,2.62,1.42,slate)
  barn([-24216,-1938,-24203,-1949],3.46,2.74,1.56,slate)
  barn([-24149,-1951,-24128,-1930],5.13,3.08,2.19,cover)
  house([-24161,-1949,-24173,-1938],9.17,5.45,3.41,'wwdsw','wwwww',cover)
  barn([-24195,-1951,-24188,-1945],3.7,2.38,1.5,cover)
  barn([-24187,-1882,-24175,-1873],3.54,2.91,1.84,cover)
  barn([-24213,-1872,-24199,-1867],4.03,2.66,1.96,cover)
  barn([-24191,-2027,-24187,-2022],4.86,2.6,1.62,cover)
  // SP2608. The large square outbuilding beyond the orchard and
  // the small one in its eastern wall. Use and roof form uncertain.
  barn([-24134,-2025.5,-24118,-2024.9],15.81,4.03,3.79,cover)
  barn([-24109.3,-2034.9,-24109.8,-2043.6],3.04,2.31,1.22,cover)
  dryWall([[-24112,-2061],[-24109.3,-2048],[-24109.8,-2043.6]],1.04)
  dryWall([[-24109.3,-2034.9],[-24111,-2025],[-24115,-2015],[-24122,-2009],
    [-24130,-2007],[-24137,-2008],[-24148,-2014],[-24161,-2019],[-24177,-2027]],1.12)
  // Plot 29 flares out from the barn to the ford. The opposite
  // bank of the brook forms one side of the small close marked 28.
  dryWall([[-24215,-1975],[-24246,-2015],[-24225,-2022],[-24211,-2004]],.887)
  dryWall([[-24284,-2014],[-24283,-2024],[-24281,-2036],[-24278,-2044],
    [-24269,-2049],[-24260,-2040],[-24255,-2035]],.714)
  dryWall([[-24229,-1948],[-24206,-1927],[-24201,-1930]],1.38)
  parcel([[-24202,-1972],[-24184,-1959],[-24175,-1949],[-24192,-1934],
    [-24211,-1954]],gravel)
  path([[-24202,-1989],[-24186,-1976],[-24181,-1963],[-24189,-1956],[-24209,-1942]],3.12)
}

export function village(){
  churchClose()
  hillside()
  northStreet()
  manorFarm()
}
