import {millRooms} from './witneyMill.js'
import {millWorker} from './millStations.js'

// Early's, c.1904, before the January 1905 fire. OHC B1/8/1/2Y/1–2
// (1891, 1893) name the stock house, weaving shed, boiler house,
// gig shop and dye house in the front buildings. B1/8/1/2Y/3 (1901)
// locates water tanks, river and works. The catalogue also lists
// department plans B1/8/5/Y1/7–8 (1949). Drawings not seen. Specific
// floors, loom counts and connections are inferred within the OS ranges.
export const millStorey=3.17
// Leave the lampholder and cap below the joists, including the low
// upper ceiling in the counting house.
export const millTop=room=>room===millRooms.office?5.7:room.levels*millStorey
export const pendantDrop=.45
function row(id,z,...xs){
  return xs.map(x=>({id,x,z,yaw:0,attended:id!=='stock'}))
}
function facing(id,z,...xs){
  return row(id,z,...xs).map(item=>({...item,yaw:Math.PI}))
}
const plan={
  east:[
    row('fleece',-7.17,-3.58,3.58).concat(facing('fleece',-2.96,-3.26,.5)),
    row('fleece',-7.17,-3.58,.05,3.65).concat(facing('fleece',-2.96,-3.26,.5))
  ],
  upper:[
    row('fleece',-6.72,-13.41,-9.65,-2.49,1.47,5.57,13.55).concat(facing('carding',-2.85,-6.9,4.7)),
    row('carding',-6.72,-10.68,0,10.68).concat(facing('carding',-2.85,-6.9,5.52))
  ],
  main:[
    row('fulling',-8,-14.14,-4.96,-1.22,2.58,13.62).concat(facing('scouring',-3,-10,-5,0,5,10,14.4)),
    row('carding',-8,-11.6,0,11.6).concat(facing('carding',-3,-8.5,1.5,11.5)),
    row('spinning',-8,-11.2,0,11.2).concat(facing('spinning',-3,-8.2,2.38)),
    row('winding',-8,-11.2,0,11.2).concat(facing('spinning',-3,-8.2,2.38))
  ],
  furnace:[row('boiler',-21,0).concat(row('engine',-13,0),row('engine',-5,0))],
  leat:[
    row('dyeing',-7.2,-15,-10,-5,0,5,10,15).concat(facing('scouring',-2.95,-12.5,-7.5,-2.5,6.5,11.5)),
    row('winding',-7.2,-12,0,12).concat(facing('drying',-2.95,-13,-8,-3,2,7,12))
  ],
  street:[
    row('weaving',-8.89,-11.93,2.25,12.38).concat(facing('weaving',-3.14,-9.1,.67,10.1)),
    row('weaving',-8.89,-11.93,-.32,11.58).concat(facing('weaving',-3.14,-10.56,-.55,9.46)),
    row('winding',-8.89,-11.91,-.32,11.58).concat(facing('weaving',-3.14,-10.56,-.55,9.46))
  ],
  cross:[
    row('raising',-14.94,-6.1,6.1).concat(row('raising',-9.29,-6.1,6.1),facing('raising',-3.15,0)),
    row('shearing',-14.94,-6.1,6.1).concat(row('shearing',-9.29,-6.1,6.1),facing('raising',-3.15,-7.3,3.48)),
    row('inspection',-14.94,-6.1,6.1).concat(row('shearing',-9.29,-6.1,6.1),facing('folding',-3.15,-7.3,3.48))
  ],
  drying:[row('drying',-2.47,-13.58,-6.4,-2.5,1.4,9.65,13.34)],
  'drying-return':[row('drying',-2.47,-12.52,-5,-1.3,2.4,12.58)],
  south:[
    row('inspection',-12.65,-19.75,-6.68,6.68,19.75).concat(facing('folding',-3.1,-17,-6.31,7.44)),
    row('inspection',-12.65,-19.75,-6.68,6.68,19.75).concat(facing('folding',-3.1,-18,-6.3,5.4,17.1))
  ],
  'south-return':[
    row('folding',-8.68,-23,-11,1,13).concat(facing('stock',-3.1,-18,-11,-5,5,11,17),
      [{id:'baling',x:27.9,z:-4.4,yaw:-Math.PI/2,attended:false}]),
    row('folding',-8.68,-24,-12,0,12,24).concat(facing('stock',-3.1,-22,-15,-8,-1,6,13,20,27))
  ],
  stores:[row('stock',-5.18,-5.62,0,5.62)],
  office:[facing('office',-2.99,-1.92),row('office',-4.72,-1.92)]
}

// Keep one set of operator positions for both clearance and animation.
export const millHalls=Object.entries(millRooms).map(([name,room])=>({
  room,floors:plan[name].map((layout,n)=>({
    name,room,n,floor:room.floor+n*millStorey,
    layout:layout.map(station=>({...station,position:millWorker(station)}))
  }))
}))
export const millFloors=millHalls.flatMap(hall=>hall.floors)
