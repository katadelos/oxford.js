import {streetRange} from '../architecture/stoneRange.js'
import {run,stack} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {drain,yardDoor,yardLight} from './somervilleYardJoinery.js'
import {loftVent,yardHood} from './somervilleYardRoof.js'

const stock=material('brick','#b38b68'),rust=material('brick','#9f6550')
const paint=material('paint','#c8c3aa'),plinth=material('brick','#795848')
const red=material('brick','#915641')
const foot=[[-.012,-.61],[.055,-.61],[.055,-.052],[.05,-.042],[.014,0],[-.012,0]]
const band=[[-.012,-.08],[.037,-.08],[.037,-.035],[.044,-.03],[.044,-.016],
  [.039,-.012],[.039,-.007],[.061,-.007],[.061,.048],[.026,.08],[-.012,.08]]

// Plate 3's 1879 plan separates two ranges on the Infirmary side.
// Keep that break even though the later OS shows a continuous run.
// The projected lines run into the red ward in infirmary.js (grounds,
// -41,-13.01). Its south corners are (5.59,-534.17) and (37.50,-550.03).
// Read the OS lines as the back of the ranges on the college side,
// leaving another 1.21 m behind the stores for the skew and ward door
// and one brick behind the yard range to pass its western corner.
// This choice keeps the original stations, including the 6.34 m break.
// Chimneys, eaves levels, vents and the unseen elevations are estimates.
function range(id,start,end,depth,eaves,rise,wall,inferred,advance=0){
  const line=run(...start,...end)
  const from=line.survey(-line.w/2,advance),to=line.survey(line.w/2,advance)
  const s=run(...from,...to)
  const site={id:'somerville/'+id,period:1900,
    source:'Through the decades plate 3, 1879 plan and OS north. Somerville Section album 1918, Entrance. OXSCW17 §1.3.18.',
    inferred,from,to,depth,eaves,wall,gableEnds:[-1,1],roof:{rise,cover:'#575559'}}
  const {front,rear,ends}=streetRange(site,s)
  for(const f of [front,rear,...Object.values(ends)]){
    f.moulding({y:.36,mitres:[1,1],profile:foot,colour:plinth})
    f.moulding({y:eaves-.373,mitres:[1,1],profile:band,colour:red})
  }
  for(const f of Object.values(ends))loftVent(f,eaves)
  return {s,front,rear,ends}
}

// Looking down the drive, 1918-06-1 shows a low slate roof, two
// little gabled door hoods, pale segmental heads and a higher sill
// at the right. Assume the western building retains that section from
// 1900. The east pair of doors, use and positions along it are choices.
function stores(){
  const h=3.53
  const {s,front,rear,ends}=range('stores',[15.51,-539.18],[28.64,-545.02],3.72,h,1.42,stock,
    'Survival of low building from 1900 to the 1918 photo, rear limit, last bay, returns and use.',4.93)
  for(const [i,x] of [-5.12,-.78,4.07].entries()){
    const wide=i===2
    const top=yardDoor(front,'store-'+i,x,{width:wide?1.98:1.034,height:wide?2.36:2.03,headed:wide})
    if(!wide)yardHood(front,x,top)
  }
  for(const [i,x] of [-2.95,1.34,6.03].entries()){
    const high=i===1
    yardLight(front,'hay-'+i,x,high?1.68:1.54,i===0?1.43:1.08,high?1.04:1.32,
      {kind:'casement',lights:i===0?4:2,rows:3,arched:true,trim:paint,brick:stock,use:'store'})
    airBrick(front,x,.486)
  }
  for(const k of [-1,1])yardLight(ends[k],k<0?'west':'east',0,1.72,.88,1.25,
    {kind:'casement',rows:3,trim:paint,use:'works'})
  drain(front,s.w,h,-6.8,2.49)
  drain(rear,s.w,h,-6.8)
}

function infirmaryWall(){
  const h=5.94,depth=4.39
  const {s,front,rear,ends}=range('yard',[34.43,-547.6],[63,-560.32],depth,h,1.94,rust,
    'Two storeys towards the road, depth towards the yard, rooms and stair.',4.62)
  // Keep a blank back along the hospital. Level the chamber windows
  // over the two different pier widths either side of the stair.
  const room={kind:'casement',rows:3,trim:paint,brick:stock}
  for(const [i,x] of [-13.55,-10.49,-7.43,-3.31,.04,3.4,6.76,10.12,13.48].entries()){
    const stair=i===3
    if(stair||i===7)yardDoor(front,'yard-'+i,x,{brick:stock})
    else{
      yardLight(front,'room-'+i,x,1.59,1.11,1.46,{...room,lights:4,use:i<4?'works':'kitchen'})
      airBrick(front,x,.484)
    }
    yardLight(front,'upper-'+i,x,stair?3.63:4.39,.96,stair?1.77:1.36,
      {...room,use:stair?'landing':'chamber'})
  }
  for(const x of [-8.96,5.08,11.8])stack(s,x,7.53,-depth/2,2,rust)
  for(const f of Object.values(ends))yardLight(f,'end',0,4.25,.88,1.25,room)
  yardDoor(ends[-1],'lane',0,{brick:stock})
  drain(front,s.w,h,-15.19,-5.39,5.08,15.18)
  drain(rear,s.w,h,-15.19,0,12.18)
}

function hostel(){
  // OXSCW17 §1.3.18 dates Lane's coach-house replacement to 1898.
  // Attribution to the detached cross range rather than the boundary
  // stores is provisional. Eleanor Smith Cottages was never completed.
  const h=6.06
  const {s,front,rear,ends}=range('hostel',[39.25,-528.36],[34.25,-539.24],5.53,h,2.09,stock,
    'Coach-house location, domestic sash layout, stair position, fittings and colour.')
  for(const f of [front,rear]){
    const drive=f===front
    for(const [i,x] of [-4.25,-1.48,1.48,4.25].entries()){
      const entrance=drive?i===1:i===2
      if(entrance){
        const top=yardDoor(f,'entry',x,drive?{boarded:false,fanHeight:.364,scraper:true}:{})
        if(drive)yardHood(f,x,top)
      }else{
        yardLight(f,'work-'+(drive?i:3-i),x,1.61,1.19,1.57,{lights:3,use:drive?'college':'kitchen'})
        airBrick(f,x,.479)
      }
      const stair=entrance&&!drive
      yardLight(f,'upper-'+i,x,stair?3.77:4.48,.88,stair?1.89:1.25,
        {use:stair?'landing':'chamber',plain:!stair})
    }
    drain(f,s.w,h,drive?-5.68:5.68)
  }
  for(const y of [1.67,4.48])yardLight(ends[-1],'drive-'+y,0,y,1.34,1.49,
    {lights:3,use:y<2?'college':'chamber'})
  yardDoor(ends[1],'court',0,{width:1.76})
  stack(s,2.86,7.86,-2.765,3,stock)
}

export function somervilleService(){
  stores()
  infirmaryWall()
  hostel()
}
