import {bed,lawn,surround,path,parcel,gravel} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {tree} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'
import {masonry} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {courtReturn} from './wadhamCourt.js'
import {wadhamEast} from './wadhamEast.js'
import {wadhamWest} from './wadhamWest.js'
import {precinct,gardenBuildings} from './wadhamLodgings.js'

// HE 1001293, Wills's circuit before Rhodes House. On the north
// sheet the later building and its dividing wall occupy the lawn.
function gardens(s){
  const light='#e2cda7'
  function segments(pts,fn){
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[x,z]=pts[i]
      fn((x+a)/2,(z+b)/2,Math.hypot(x-a,z-b),Math.atan2(b-z,x-a))
    }
  }
  function walk(...pts){path(pts,2.13)}
  function wall(...pts){
    segments(pts,(x,z,w,a)=>{
      const f=placed(s.level(x,z),x,z,a,0)
      masonry(f,0,1.11,0,w+.26,4.38,.54,'#ae9b7a')
      f.box(0,3.33,0,w+.31,.223,.73,light)
      f.obstacle(0,0,w,.54)
    })
  }
  // Cut the turf along the irregular property lines rather than projecting
  // rectangular lawns through the walls into Parks Road and Love Lane.
  function turf(...points){
    parcel(points,{colour:'#76874c',height:.085})
  }
  turf([513,-132],[477,-206],[479,-228],[468,-249],[504,-262],[485,-322],[548,-345.4],[600,-214],[611,-151],[634,-108],[596,-98],[577,-141],[526,-123])
  turf([545,-72],[590,-90],[600,-92],[604,-49],[590,-53],[555,-47])
  wall([507.6,-142.96],[482.79,-203.21])
  wall([480.03,-223.94],[475.42,-230.2],[469.85,-242.6],[463,-245],[504,-262],[485,-322],[548,-345.4],[578,-280],[599,-213],[611,-156],[635,-107],[607,-99])
  wall([492.78,-204.54],[506.8,-205.8],[519,-209.6])
  wall([523,-210],[539.9,-156.76])
  wall([540.6,-154.56],[548.45,-129.95])
  // Original garden doorway in the dividing wall, RCHME Wadham.
  // Position inferred between the two perimeter paths.
  const gate=placed(s.level(540.25,-155.66),540.25,-155.66,-1.263,0)
  for(const k of [-1,1]){
    masonry(gate,k*.955,.84,0,.57,4.34,.54,'#ae9b7a')
    gate.obstacle(k*.955,0,.57,.54)
  }
  gate.box(0,2.996,0,1.34,.668,.54,light)
  gate.box(0,3.33,0,2.48,.223,.73,light)
  portals({stone:'#c6ae88',trim:light})(placed(gate,0,.27,0,0),{width:1.34,height:2.662,spring:2.16,depth:.54})
  walk([535,-156],[540.25,-155.66],[546,-154])
  wall([524,-210],[590,-215])
  wall([597,-215],[599,-213])
  wall([522,-213],[509,-240],[504,-262])
  wall([528.65,-210.36],[525.65,-218.36])
  wall([531,-221],[547,-212])
  // HE 1001293: late C19 opening-out of Back Quad. Follow the
  // angled service boundary on the OS, leaving the yard beside Hall.
  wall([602.27,-91.54],[603.69,-87.05],[599,-84.96],[601.1,-73.36])
  wall([602.68,-65.42],[604.63,-55.37],[595,-54])
  wall([560,-49],[590,-54.4])
  // Separate side entrance between Staircase 9 and the former
  // warehouse (Holywell). The pier profiles are conjectural.
  for(const [a,b] of [[546.03,-56.42],[547.31,-52.72]]){
    const pier=placed(s.level(a,b),a,b,.35,0)
    masonry(pier,0,.78,0,.64,3.32,.64,'#b6a080')
    pier.box(0,2.51,0,.81,.19,.81,light)
    pier.box(0,2.66,0,.68,.13,.68,light)
    pier.obstacle(0,0,.64,.64)
  }
  walk([543.6,-53.5],[545.22,-54.09],[554.4,-57.74],[558,-61])
  walk([548.91,-66.26],[553,-68])
  walk([521.1,-128.74],[525,-136],[532,-141])
  walk([515,-137],[493,-184],[493,-193],[498,-199],[519,-206],[535,-156],[532,-141],[518,-136])
  walk([519,-206],[521,-210],[525,-215])
  walk([525,-215],[513,-245],[509,-262],[490,-319],[544,-341])
  walk([593,-215],[580,-210],[532,-206],[549,-145],[571,-150],[604,-162],[620,-119],[605.49,-121.52],[598,-118.8])
  walk([571.4,-141.59],[568,-149.5])
  walk([590.95,-88.05],[577,-80],[554,-73],[553,-68],[558,-61],[574,-67],[589,-81])
  walk([589,-81],[597,-84],[597,-91])
  for(const [x,z,h] of [[499,-174,10],[508,-164,9],[515,-195,12],[518,-182,6],[531,-202,9],[538,-192,8],[546,-182,10],[560,-170,7],[592,-179,14],[601,-186,10],[587,-202,9],[556,-204,9],[618,-121,12],[611,-116,13],[580,-232,10],[552,-232,11],[535,-242,9],[553,-261,14],[570,-266,8],[544,-277,9],[519,-281,11],[504,-303,15],[545,-314,12],[537,-335,10],[525,-324,9],[481,-248,10],[483,-237,7],[494,-252,11],[562,-59,7],[590,-72,6]])tree(s,x,z,h)
  // July 1904. The cedar between the antechapel and garden walk
  // (POX0064477, Delamotte POX0065210) survived until the April 1908
  // snowstorm (Fletcher, A Handy Guide to Oxford, ch. 5).
  landmarkTree(s,569,-161,14,'cedar')
  // Earthwork along Love Lane. The stone cow house sits into its west side.
  // DTM already carries the raised bank. Keep the path on that surface.
  walk([593,-215],[594,-223],[584,-253],[574,-279],[560,-307],[544,-341])
}

// July 1904, Taunt POX0099467. Before the common-room roof conversion
// (1911) and division of Warden's Close for Rhodes House (1929).
export function wadham(s){
  const m=placed(s.level(563.6,-110),563.6,-110,.35,0)
  const g=placed(s,563.6,-110,.35,0)
  gardens(s)
  // plotscape reserves the whole precinct. Trace only occupied ground.
  bed(g,-.55,2.05,41.1,37.1,surround)
  bed(g,-.55,2.05,32.22,28.92,{...surround,colour:'#d7c7a4'})
  bed(g,-.55,2.05,31.73,28.42,lawn,12)
  for(const z of [-21,24.35])bed(g,18.16,z,2.57,11,surround)
  bed(g,-24.95,1.14,8.09,3.26,{...gravel,colour:'#b4a78e'})
  wadhamWest(m)
  wadhamEast(m)
  courtReturn(m,true)
  courtReturn(m,false)
  precinct(m,g)
  gardenBuildings(s)
}
