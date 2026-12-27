import {building} from '../../architecture/building.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,wall,slate,oak,pitch} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {cottages,red,common,stock,washed,flags,rain} from './stClementsHouses.js'

const source='OS 25-inch East and Headington SP5206, plots before Morrell Avenue. Kelly 1911 p.243 junctions only.'
const inferred='Original sash bars, colours, heights, yard structures and subdivisions under map lettering.'
function row(name,from,to,count,depth,eaves,wall,options){
  return cottages({id:'st-clements/'+name,from,to,count,depth,eaves,wall,source,inferred,
    period:1899,rows:4,head:'plain',...options})
}

export function cherwellHouses(){
  // The river path enters through the open end, west of the first
  // ten houses. The two further blocks stop either side of a cart gap.
  // Surviving red front at 1661.58,256.53 (Street View May 2022):
  // pale sill band and two upper boxes, white dressings around the bay.
  row('river-pair',[1627.91,259.88],[1615.99,255.41],2,8.42,6.13,stock,
    {upper:2,ends:[-1,1],head:'stone'})
  row('cherwell-river',[1631.9,239.98],[1653.14,249.47],6,6.47,5.56,stock,
    {garden:1.06,wing:2.68,yard:13.2,ends:[-1],head:'gauged'})
  row('cherwell-bays',[1653.14,249.47],[1667.94,255.94],4,6.64,5.93,red,
    {garden:1.59,wing:3.68,yard:13.08,bays:[null,null,'canted','canted'],
      upper:[1,1,2,2],band:'pale',head:'stone',rails:true,rows:2,
      source:source+' Street View May 2022, Cherwell St at 1661.58,256.53.'})
  row('cherwell-middle',[1667.94,255.94],[1698.53,270.55],7,6.88,5.73,common,
    {yard:10.68,wing:[0,2.15,2.15,0,0,0,0],ends:[1],head:'gauged',hand:-1})
  row('cherwell-east',[1702.1,271.98],[1721.34,280.28],5,7.04,5.67,stock,
    {wing:1.88,yard:5.11,ends:[-1,1],hand:-1})
  row('cherwell-south',[1730.37,296.27],[1706.21,284.64],6,8.18,6.08,common,
    {wing:[0,0,0,2.67,2.67,2.67],yard:6.22,hand:-1,head:'stone',ends:[1]})
  // Short return fronting the Marston road. Leave the PH and yard
  // behind it, not another row through the side of the public house.
  row('cherwell-return',[1752.22,290.43],[1749.77,277.86],3,6.24,6.11,red,
    {upper:1,head:'stone',ends:[-1,1]})
  row('little-brewery-north',[1696.33,299.33],[1689.33,312.67],4,8.37,5.74,red,
    {head:'gauged',wing:[1.91,1.91,0,1.91]})
  row('little-brewery-south',[1684.67,320],[1674,340.33],5,6.94,5.79,stock,
    {wing:2.15,hand:-1})
}

// The long continuous print opposite the six small New Street plots
// has no domestic divisions. Keep a low working range on that side.
function newStreet(){
  const from=[1566.21,326.49],to=[1581.4,317.14],depth=6.83,eaves=4.16
  const {front:f,ends}=streetRange({id:'st-clements/new-street-north',period:1899,source,
    inferred:'Use, door positions and roof section.',from,to,depth,eaves,wall:common,
    gableEnds:[-1,1],roof:{kind:'pitched',rise:1.734,cover:slate}})
  f.door({id:'folding',x:-5.18,width:2.252,height:2.73,sill:.068,paint:oak,kind:'boarded',paired:true})
  for(const x of [-1.63,1.71,5.05])f.opening({id:'bench-'+x,x,y:1.971,width:2.136,
    height:1.642,kind:'fixed',lights:4,rows:3})
  ends[1].opening({id:'loft',kind:'casement',x:0,y:3.82,width:1.12,height:1.249,lights:2,rows:3})
  rain(f,eaves,[-f.w/2+.17])
  wall(1566.21,326.49,1557.34,331.86,1.71,common)
  row('george-head',[1577.04,309.8],[1570.33,300.33],3,7.2,5.82,common,
    {hand:-1,head:'gauged',ends:[-1]})
  row('george-court',[1620,371.33],[1594.1,387.36],6,6.13,5.39,common,
    {hand:-1,head:'stone',ends:[-1,1]})
  row('george-brewery',[1621.67,362.33],[1629.33,373.33],3,7.12,5.59,stock,
    {wing:1.96})
  row('george-south',[1641.33,410],[1624.33,383],7,7.31,5.58,red,
    {wing:2.46,yard:5.64,hand:-1,head:'gauged',ends:[1]})
}

export function bathAndGeorge(){
  newStreet()
  // 1899, before the cut through the plots opposite. The east side was
  // mostly rebuilt. POX0108195 (1962) and POX0100788 (1971) provide
  // local analogues for the alternating brick bands and narrow sashes.
  const bath=source+' POX0108195, POX0100788. Oxford City Council St Clements appraisal p.14.'
  row('bath-east-head',[1568.33,372.06],[1581,392],5,6.54,5.58,stock,
    {source:bath,band:'buff',upper:2,rows:2,head:'gauged',wing:[2.42,2.42,0,0,0]})
  const end=row('bath-east-tail',[1582.19,393.91],[1607,432.33],12,6.23,5.23,common,
    {source:bath,hand:-1,head:'gauged',yard:4.79,wing:0})
  // POX0135568 (Dec 1979), slate and boarded end of the little
  // outbuilding against the high wall. Positions from the dotted plots.
  for(const i of [2,5,8]){
    const x=end.rear.w*(.5-(i+.5)/12),f=end.rear
    f.box(x,.86,3.79,1.57,2.34,1.793,washed)
    f.obstacle(x,3.79,1.57,1.79)
    f.box(x,.988,2.862,.754,1.916,.096,oak)
    f.box(x,2.068,3.79,1.77,.126,2.08,slate,0,0,-.151)
  }
  bathEntry(bath)
  // West Nos 3–6, three floors, one rubble end against the brick.
  row('bath-six',[1580.08,410.32],[1577.28,405.92],1,7.18,8.17,
    material('rubble','#b5a17c'),{source:bath,upper:2,head:'stone',wing:3.06})
  row('bath-three-five',[1588.15,423.66],[1580.08,410.32],3,7.22,8.29,red,
    {source:bath,upper:2,head:'gauged',wing:3.07,hand:-1})
  const alley=run(1582.24,393.62,1581.18,391.94)
  flags(alley,0,-.25,12.68,1.22)
}

// The lane meeting Bath at (1578.5,397) continues to the small
// interior range. The crossing is mapped, its section is inferred.
function bathEntry(bath){
  const from=[1574.32,401.27],to=[1572.69,398.71],s=run(...from,...to)
  const depth=6.95,eaves=5.62,rise=depth*.296
  const pair={source:bath,head:'stone',wing:2.27,hand:-1}
  row('bath-west-south',[1577.28,405.92],from,1,depth,eaves,stock,{...pair,upper:2})
  row('bath-west-north',to,[1568.2,391.65],2,depth,eaves,stock,pair)
  const spec={id:'st-clements/bath-entry',period:1899,from,to,source:bath,
    inferred:'Segmental entry, upper room, paving and yard elevation.',width:s.w,depth,eaves,
    wall:stock,roof:{kind:'pitched',rise,cover:slate}}
  const model=building(s,spec)
  const faces=jointedPassage(model,s,{depth,eaves,wall:stock,width:2.16,spring:2.03,rise:.346,
    ring:{count:13,band:.217,depth:.31,rows:8,key:false,arris:.005,scale:'medium'}})
  pitch(s,0,eaves,-depth/2,s.w,depth,rise,slate,stock,[])
  for(const f of faces){
    f.opening({id:'over-entry',x:0,y:4.32,width:1.057,height:1.391,kind:'sash',lights:2,rows:4})
    rain(f,eaves,[])
  }
  flags(s,0,1.72,-9.84,1.92)
}
