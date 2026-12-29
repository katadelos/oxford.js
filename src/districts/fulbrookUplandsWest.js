import {face,run,stack,pi,sides,slate} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {gableFace} from '../architecture/gable.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {path,parcel,gravel} from '../landscape/cover.js'
import {house,shed,hovel,range,step,light,fabric} from './north/fulbrookPlots.js'
import {stoneRoof,rubble,ashlar,honey} from './north/burfordStone.js'

// 1913 set-out. NLS 25-inch mosaic, exact revisions uncertain. The
// distinction between open and closed sheds and the divisions of the
// cottages are provisional. Continue the limestone sections at Fulbrook.
const evidence='OS 25-inch SP2413–2617, Fulbrook to Upper Milton'
const estimate='Uses, roof sections, doors and casements inferred from the adjoining Fulbrook ranges'
function dwelling(id,line,d,h,r,down,up,options){
  return house(id,line,d,h,r,down,up,{evidence,estimate,...options})
}
function fold(id,line,d,h=2.88,r=1.86){
  shed(id,line,d,h,r,{evidence,estimate})
}

// NHLE 1368147, SP2589817008. Two outer gables over four-, three-
// and two-light openings. Use the yard face towards the road, omit
// the later joinery. Depth of the rear lean-to remains uncertain.
function oldHouse(){
  const f=run(-25105,-10514,-25108,-10499),d=6.92,h=5.18,r=3.31
  const wall=fabric(rubble),width=5.44,offset=(f.w-width)/2-.32
  const {model,front,rear}=streetRange({id:'upper-milton/old-house',period:1913,
    source:evidence+', NHLE 1368147',inferred:'West aspect, heights, casements and door finish',
    depth:d,eaves:h,wall,gableEnds:sides,roof:{rise:r,cover:stoneRoof}},f,()=>{
    roofPlanes(f,{colour:stoneRoof,thickness:.11,wings:[
      {width:f.w+.25,depth:d+.24,z:-d/2,y:h,rise:r+.12},
      ...sides.map(k=>({x:k*offset,z:-1.67,y:h,width:3.65,depth:width+.21,rise:2.89,yaw:pi/2}))]})
  })
  step(front,'lobby',0,1.05)
  light(front,'landing',0,4.07,1.32,1.13,'c',3)
  for(const k of sides){
    const x=k*offset,plane=face(f,x,.014)
    gableFace(plane,{width,base:h,eaves:h,rise:2.78,wall})
    const attic=model.elevation('attic-'+k,plane,{width,base:h,top:h+2.78})
    light(attic,'loft',0,h+.92,1.01,1.07)
    light(front,'chamber-'+k,x,4.04,1.69,1.18,'c',3)
    light(front,'room-'+k,x,1.48,2.16,1.31,'c',4)
    light(rear,'rear-'+k,-x,3.88,1.37,1.06)
    stack(front,k*(f.w/2-.6),h+r-.18,-d/2,2,k>0?ashlar:rubble)
  }
}

// NHLE 1284447. The lower kitchen turns out into the close on the
// left, concealing the dairy. Segmental heads and projecting keys.
function coldstream(){
  const {front:f}=range('upper-milton/coldstream',[-25057,-10879,-25044,-10880],6.55,5.2,2.73,
    {tint:ashlar,cover:slate,evidence:evidence+', NHLE 1284447',estimate:'Kitchen length, head rise and pre-replacement lights'})
  function key(x,y,w){
    for(const k of sides)f.beam(x,y+.23,.043,x+k*(w/2+.16),y+.097,.043,.17,honey)
    f.box(x,y+.218,.066,.209,.388,.21,ashlar)
  }
  key(0,step(f,'entry',0,1.08),1.08)
  for(const [x,y,w,h] of [[4.11,1.46,1.1,1.02],[4.11,3.96,1.32,1.25],[0,3.96,1.24,1.25]]){
    f.opening({id:'room-'+x+'-'+y,x,y,width:w,height:h,kind:'casement',lights:2,rows:3})
    key(x,y+h/2,w)
  }
  stack(f,-5.76,7.71,-3.27,2,ashlar)
  stack(f,5.76,7.71,-3.27,2,'#944f38')
  dwelling('upper-milton/kitchen',[-25052.2,-10866,-25052.66,-10872.65],4.65,3.72,2.13,
    'dc','-c',{cover:slate,chimneys:[-2.62,2.67],rear:false})
}

function milton(){
  oldHouse()
  coldstream()
  fold('upper-milton/wash',[-25135,-10518,-25139,-10481],5.43,3.54,2.46)
  fold('upper-milton/pump',[-25127,-10522,-25116,-10520],4.12)
  dwelling('upper-milton/manor',[-25115,-10625,-25094,-10624],10.41,5.63,3.96,'sspss','sssss',
    {chimneys:[-9.3,9.3],tint:honey})
  fold('upper-milton/manor-west',[-25086,-10630,-25087,-10611],6.87,3.71,2.85)
  fold('upper-milton/manor-north',[-25085,-10627,-25067,-10626],4.91)
  fold('upper-milton/manor-east',[-25071,-10609,-25069,-10623],9.47,4.37,3.53)
  hovel('upper-milton/manor-south',[-25036,-10596,-25062,-10600],5.1,2.86,1.88,stoneRoof,evidence)
  path([[-25123,-10614],[-25097,-10611],[-25083,-10607],[-25062,-10604]],3.15)
  dwelling('upper-milton/orchard',[-25027,-10847,-25035,-10860],5.29,4.42,2.2,'cdcc','ccc')
  dwelling('upper-milton/bend',[-25081,-10858,-25063,-10876],5.59,4.67,2.54,'cdccdccd','cccccc')
  fold('upper-milton/footbridge',[-25031,-10911,-25039,-10923],4.14)
  dwelling('upper-milton/bank',[-25013,-11041,-25003,-11050],6.8,4.49,2.66,'ccdc','ccc')
  dwelling('upper-milton/north',[-25005,-11079,-25016,-11092],6.21,4.79,2.97,'cdccdc','cccc')
  dwelling('upper-milton/east',[-24961,-11022,-24976,-11031],9.35,5.19,3.64,'ccdcs','cccc')
  fold('upper-milton/east-yard',[-24968,-11060,-24939,-11044],6.24,3.55,2.92)
  fold('upper-milton/east-end',[-24937,-11026,-24930,-11040],4.6)
  hovel('upper-milton/east-fold',[-24925,-11009,-24942,-11019],4.8,2.68,1.86,stoneRoof,evidence)
  dwelling('upper-milton/road',[-24930,-11387,-24906,-11406],5.2,4.55,2.29,'cdccdccdc','cccccc')
  dwelling('milton/new-road-west',[-24766,-11483,-24749,-11498],6.1,4.91,2.36,'cdccdc','cccc')
  dwelling('milton/new-road-mid',[-24731,-11445,-24708,-11468],5.37,4.84,2.51,'cdccdccdc','cccccc')
  dwelling('milton/new-road-end',[-24699,-11428,-24682,-11443],6.63,4.58,2.77,'ccddcc','cccc')
  dwelling('milton/new-road-pair',[-24673,-11399,-24654,-11416],6.14,4.78,2.66,'cdccdc','cccc')
  dwelling('milton/new-road-east',[-24655,-11383,-24639,-11397],6.05,4.63,2.73,'cdccdc','cccc')
}

export function fulbrookUplandsWest(g){
  upperFulbrook()
  farms()
  milton()
}

function farms(){
  // Springhill plot 221. Long open front turned towards the house,
  // a gate to the west between the two large detached stock barns.
  dwelling('springhill/house',[-25381,-10271,-25367,-10273],8.3,5.36,3.38,'scdcs','sssss')
  fold('springhill/west',[-25407,-10319,-25406,-10294],5.6)
  fold('springhill/cross',[-25379,-10297,-25380,-10316],7.55,3.96,3.27)
  fold('springhill/east',[-25352,-10299,-25352,-10318],5.17)
  hovel('springhill/court',[-25401,-10316,-25347,-10319],5.12,2.94,2.25,stoneRoof,evidence)
  fold('springhill/stock',[-25415,-10355,-25415,-10330],6.75,4.12,3.16)
  fold('springhill/grain',[-25381,-10350,-25381,-10334],9.19,4.03,3.62)
  parcel([[-25414,-10318],[-25342,-10321],[-25341,-10298],[-25410,-10293]],gravel)
  path([[-25419,-10283],[-25386,-10285],[-25373,-10285]],2.94)
  dwelling('springhill/cottages',[-25315,-10430,-25301,-10427],8.21,4.77,3.22,'cdccdc','cccc')
  fold('springhill/store',[-25310,-10447,-25301,-10446],4.3)
  // High Lodge, OS 99a, 100. The approach crosses the narrow strip
  // between the two roadside ranges and the farmhouse.
  dwelling('high-lodge/house',[-25718,-10825,-25707,-10839],9.74,5.34,4.2,'ccdcc','cccc')
  dwelling('high-lodge/cottage',[-25764,-10786,-25750,-10796],6.46,4.38,2.69,'cdc','ccc')
  fold('high-lodge/road',[-25803,-10838,-25773,-10796],6.77,3.53,2.83)
  fold('high-lodge/east',[-25714,-10832,-25728,-10859],6.26,3.41,2.73)
  hovel('high-lodge/middle',[-25774,-10818,-25729,-10852],4.67,2.7,1.93,stoneRoof,evidence)
  fold('high-lodge/cross',[-25749,-10831,-25740,-10818],7.56,3.82,3.38)
  fold('high-lodge/head',[-25771,-10841,-25751,-10854],6.42,3.63,2.66)
  fold('high-lodge/wing',[-25768,-10851,-25778,-10866],8.42,3.91,3.76)
  path([[-25665,-10822],[-25694,-10832],[-25707,-10832]],3.11)
  // Hill Farm on the cut towards the Barringtons.
  dwelling('hill-farm/east',[-26566,-11264,-26544,-11295],10.46,5.1,4.16,'ccdccdcc','ccccccc')
  fold('hill-farm/cross',[-26602,-11294,-26582,-11316],5.75)
  fold('hill-farm/head',[-26615,-11333,-26591,-11314],6.3,3.81,2.76)
  fold('hill-farm/west',[-26618,-11334,-26632,-11314],6.33,3.45,2.74)
  hovel('hill-farm/south',[-26611,-11292,-26631,-11313],3.4,2.47,1.35,stoneRoof,evidence)
  path([[-26575,-11249],[-26581,-11271],[-26591,-11291]],3)
  // The long bridle road leads directly along the downhill edge of 257.
  fold('milton-down/west',[-25181,-9083,-25185,-9059],5.2)
  fold('milton-down/head',[-25178,-9078,-25158,-9074],9.76,3.89,3.63)
  fold('milton-down/east',[-25154,-9055,-25149,-9076],4.1)
  hovel('milton-down/yard',[-25123,-9067,-25148,-9073],4.2,2.4,1.84,stoneRoof,evidence)
  fold('milton-down/end',[-25124,-9054,-25122,-9067],4.76)
  parcel([[-25186,-9054],[-25180,-9080],[-25142,-9072],[-25147,-9049]],gravel)
  fold('fulbrook/hill-barn',[-26553,-8540,-26522,-8545],6.45,3.8,3.17)
  hovel('fulbrook/hill-yard',[-26560,-8582,-26530,-8587],3.41,2.45,1.49,stoneRoof,evidence)
  fold('fulbrook/hill-outbuilding',[-26507,-8504,-26521,-8499],5.11)
}

function upperFulbrook(){
  // Close 69: turn the longer ranges into the yards behind the lane.
  dwelling('fulbrook/top-fork',[-25003,-6660,-24993,-6668],4.67,4.38,2.18,'dc','cc')
  dwelling('fulbrook/top-pair',[-25068,-6729,-25060,-6710],5.71,4.73,2.57,'cdccdc','cccc')
  dwelling('fulbrook/top-yard',[-25076,-6722,-25079,-6748],7.78,5.21,3.32,'ccdscc','ccccc')
  fold('fulbrook/top-yard-west',[-25096,-6721,-25083,-6722],6.24)
  fold('fulbrook/top-barn',[-25085,-6779,-25088,-6804],8.44,3.79,3.44)
  dwelling('fulbrook/top-court',[-25068,-6819,-25068,-6807],6.98,4.44,2.94,'ccdcd','cccc')
  dwelling('fulbrook/top-row',[-25084,-6848,-25100,-6875],4.73,4.52,2.29,'cdccdccdc','cccccc',
    {chimneys:[-11.52,-4.33,4.12,11.52]})
  fold('fulbrook/top-west',[-25100,-6840,-25107,-6874],6.29,3.44,2.68)
  hovel('fulbrook/top-cart',[-25146,-6842,-25120,-6846],6.4,3.08,2.41,stoneRoof,evidence)
  dwelling('fulbrook/top-head',[-25119,-6882,-25099,-6886],8.8,4.96,3.14,'ccdcs','cccc')
  dwelling('fulbrook/springs',[-24950,-6738,-24936,-6727],6.32,4.52,2.98,'cdccdc','cccc')
  dwelling('fulbrook/springs-upper',[-24911,-6784,-24901,-6797],9.24,5.23,3.95,'scdcs','sssss')
  // Waterloo Farm, OS 26–29. Access between unequal courts.
  dwelling('waterloo/cottages',[-24640,-7106,-24655,-7102],6.09,4.52,2.77,'cdccdc','cccc')
  dwelling('waterloo/house',[-24779,-7410,-24766,-7398],11.1,5.46,4.39,'scdcs','sssss')
  fold('waterloo/north',[-24800,-7430,-24780,-7410],4.39)
  fold('waterloo/west',[-24809,-7412,-24796,-7425],5.25,3.39,2.16)
  hovel('waterloo/bay',[-24788,-7415,-24806,-7396],4.2,2.59,1.71,stoneRoof,evidence)
  fold('waterloo/south',[-24788,-7374,-24761,-7394],6.43,3.71,2.91)
  fold('waterloo/orchard',[-24754,-7389,-24743,-7401],6.67)
  fold('waterloo/east',[-24747,-7409,-24737,-7437],4.63)
  hovel('waterloo/cart',[-24725,-7466,-24715,-7486],6.66,3.22,2.41,stoneRoof,evidence)
  parcel([[-24805,-7397],[-24781,-7422],[-24760,-7399],[-24784,-7374]],gravel)
}
