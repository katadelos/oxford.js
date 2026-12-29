import {railHead} from '../../rail/line.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {weatherboard} from '../../architecture/station.js'
import {face,pitch,slate,oak,iron,pi,sides} from '../../architecture/range.js'
import {stop,platforms,stepX,approach} from '../../survey/curbridgeValeRail.js'

// Bampton, 1910. OS 25-inch SP3005, parcel 302. Brize Norton Through
// the Ages (2013) p.15, later view along the south platform: two stacks,
// short stone range without canopy, glazed box beyond. The name change
// and the sidings for the airfield postdate this scene. The parish
// Neighbourhood Plan, App.06 p.6 (1920/30) shows the view from the bridge.
const source='OS SP3005, 302. Brize Norton Through the Ages p.15, Brize Norton Neighbourhood Plan App.06 p.6.'
const inferred='Earlier fittings and paint, platform heights and rear openings.'
const wall=material('rubble','#bbaa8e'),dress=material('ashlar','#d6c7aa')
const brick=material('brick','#844f39'),board=material('wood','#dfd3b6')
const cream='#ecdfbb',brown='#553a30',wood='#776147'
const record={period:1910,source,inferred}
const floor=stop.top

function platformsAndBoards(f){
  const {west,east,length}=stop
  for(const [l,r] of platforms){
    const z=(l+r)/2,w=r-l,lip=z<0?r-.21:l+.21
    const mid=(west+east)/2,span=east-west-2*length
    f.box(mid,(floor-.54)/2,z,span,floor+.32,w-.12,wall)
    f.box(mid,floor-.057,z,span,.114,w,'#aa987d')
    for(let x=west+length+.5;x<east-length;x++)f.box(x,floor-.055,lip,.994,.13,.42,dress)
    for(const k of sides){
      const x=mid+k*(span+length)/2,y=(floor+railHead)/2,rise=floor-railHead
      const slope=-k*Math.atan2(rise,length),len=Math.hypot(length,rise)
      f.box(x,y-.73,z,len,1.24,w-.12,wall,0,slope)
      f.box(x,y-.057,z,len,.114,w,'#aa987d',0,slope)
      f.box(x,y-.055,lip,len,.132,.42,dress,0,slope)
    }
  }
  // A barrow has to get over both rails of both roads. Follow the heel
  // of the turnout with separate boards, keeping the flangeways open.
  for(const [l,r] of [[-8.46,-3.17],[-2.96,-1.75],[-1.54,.51],[.76,1.94],[2.19,7.76]]){
    const n=Math.ceil((r-l)/.27),d=(r-l)/n
    for(let i=0;i<n;i++)f.box(-40.5,railHead-.072,l+(i+.5)*d,3,.144,d-.009,wood)
  }
  // Leave room beside the ticket-office steps for wheeled access
  // from the forecourt. The position of this ramp is conjectural.
  const {x,width,start,end}=approach
  const d=end-start,r=Math.atan2(floor,d),length2=Math.hypot(floor,d)
  f.box(x,floor/2-.67,(start+end)/2,width,1.19,length2,wall,0,0,r)
  f.box(x,floor/2-.045,(start+end)/2,width,.09,length2,'#aa987d',0,0,r)
  for(const k of sides){
    const side=x+k*(width/2-.08)
    f.box(side,floor/2+.073,(start+end)/2,.16,.19,length2,dress,0,0,r)
    f.beam(side,floor+.97,start,side,.97,end,.078,wood)
    for(const t of [0,.5,1])f.box(side,(1-t)*floor+.48,start+d*t,.108,.96,.108,wood)
    f.obstacle(side,(start+end)/2,.13,d)
  }
  // Open post-and-rail beyond the north platform and stop short of
  // the barrow ramp. The foreground of the parish plate shows both.
  for(let x=-166;x<=-31;x+=2.5)f.box(x,.61,-9.06,.145,1.66,.145,cream)
  for(const y of [.43,.92,1.31])f.box(-98.5,y,-9.06,135,.095,.062,wood)
  f.obstacle(-98.5,-9.06,135,.14)
  for(const [x,z,k] of [[-74,7.2,-1],[-130,-8,1]]){
    const q=face(f,x,z,k<0?pi:0)
    for(const j of sides){
      q.box(j*1.84,floor+1.46,0,.148,2.92,.143,brown)
      q.obstacle(j*1.84,0,.15,.15)
      q.ball(j*1.84,floor+2.94,0,.103,.126,.103,cream)
    }
    q.box(0,floor+2.28,0,3.68,.62,.13,brown)
    q.sign('BAMPTON',0,floor+2.28,.081,3.61,.57,brown,cream)
    for(const rise of [1.974,2.586])q.box(0,floor+rise,0,3.7,.055,.198,cream)
  }
}

// S.P. marks at the facing points and beside the signal box. Timber
// lower-quadrant posts, at danger. Lamp, ladder and arm height inferred.
function signals(f){
  for(const [x,z,k] of [[-34,-4.63,-1],[-135,7.09,1],[-407,3.62,1]]){
    const p=face(f,x,z,k*pi/2),y=x===-135?floor:x===-407?.88:0
    p.box(0,y+3.12,0,.189,6.4,.189,cream)
    p.box(0,y+.52,0,.226,1.15,.226,iron)
    p.obstacle(0,0,.24,.24)
    p.cyl(0,y+6.53,0,.041,.126,.38,brown,8)
    p.box(-.81,y+5.87,.124,1.79,.274,.046,'#ae412b')
    p.box(-1.34,y+5.87,.155,.222,.278,.026,cream)
    p.box(.19,y+5.87,.125,.32,.4,.235,iron)
    p.ball(.19,y+5.87,.244,.099,.099,.031,'#971d1a')
    for(const j of sides)p.beam(j*.168,y,-.96,j*.168,y+5.92,-.185,.04,iron)
    for(let i=1;i<=20;i++)p.box(0,y+i*.28,-.96+i*.0367,.371,.032,.037,iron)
  }
}

function bookingOffice(f){
  const house=face(f,stepX,7.76,pi)
  house.w=17.8
  const {front,rear,ends}=streetRange({...record,id:'bampton-station/booking-office',
    depth:4.78,eaves:floor+3.35,wall,gableEnds:sides,roof:{cover:slate,rise:1.86}},house)
  for(const [side,doors,lights] of [
    [front,[-6.86,-.9,4.91],[-4.83,-2.92,1.12,3.04,6.95]],
    [rear,[0],[-6.55,-3.74,3.74,6.55]]
  ]){
    for(const x of doors){
      const width=side===rear?1.56:1.04
      side.door({id:'entry-'+x,x,width,sill:floor+.035,height:2.38,paired:width>1.3,paint:brown,trim:cream,kind:'glazed'})
      side.box(x,floor+2.53,.014,width+.36,.205,.17,dress)
    }
    for(const x of lights){
      side.opening({id:'sash-'+x,x,y:floor+1.67,width:1.073,height:1.58,
        lights:2,rows:4,kind:'sash',trim:cream,sill:dress})
      side.box(x,floor+2.56,.012,1.41,.198,.151,dress)
    }
    side.box(0,floor+3.31,.16,18.24,.158,.178,brown)
    for(const k of sides)side.box(k*8.67,floor+1.65,.082,.104,3.29,.105,iron)
  }
  for(const k of sides){
    const end=ends[k]
    end.door({id:'end-door',x:-.65*k,width:1.05,sill:floor+.035,height:2.26,kind:'boarded',paint:brown,trim:cream})
    for(const j of sides)end.beam(0,floor+5.22,.16,j*2.55,floor+3.31,.16,.164,cream)
    const x=k*5.62
    house.box(x,floor+5.18,-2.39,.92,2.43,.72,brick)
    for(const y of [6.14,6.35])house.box(x,floor+y,-2.39,1.09,.119,.88,brick)
    for(const j of sides)house.cyl(x+j*.209,floor+6.65,-2.39,.132,.151,.49,'#a86046',10)
    house.flue(x,floor+6.91,-2.39)
  }
  // Eight risers to the rear threshold. The tread nosings and walkable
  // surface use the same station in the forecourt.
  for(let i=0;i<7;i++){
    const h=(7-i)*floor/8
    f.box(stepX,h/2-.1,12.71+i*.34,2.2,h+.2,.34,dress)
  }
  for(const k of sides){
    const x=stepX+k*1.055
    f.beam(x,floor+.92,12.54,x,.92,14.92,.061,iron)
    for(const z of [12.62,14.82])f.box(x,(z<14?floor:.16)+.4,z,.054,.96,.054,iron)
  }
}

function signalBox(f){
  const q=face(f,-123.2,4.13,pi)
  q.w=6.36
  const {front,rear,ends}=streetRange({...record,id:'bampton-station/signal-box',
    depth:3.79,eaves:6.76,wall:board,gableEnds:sides,roof:{cover:slate,rise:1.34}},q)
  for(const e of [front,rear,ends[-1],ends[1]]){
    const end=e.w<4,n=end?2:e===front?4:1,d=end?1.53:1.45
    for(let i=0;i<n;i++){
      if(e===ends[1]&&i===1)e.door({id:'landing',x:.835,width:1.05,sill:4.04,height:2.29,
        kind:'glazed',paint:brown,trim:cream})
      else e.opening({id:'frame-'+i,x:(i-(n-1)/2)*d,y:5.385,
        width:d-.103,height:1.87,kind:'fixed',lights:3,rows:3,bars:0,trim:cream})
    }
    e.box(0,1.961,.005,e.w,4.074,.064,brick)
    e.box(0,3.987,.064,e.w+.123,.095,.203,brown)
    weatherboard(e,{base:4.32,top:6.71})
    if(end)for(let i=0;i<4;i++)e.box(0,7+i*.096,.062,.77,.08,.12,brown)
  }
  q.box(3.31,3.99,-2.73,.322,.095,1.11,brown)
  for(let i=0;i<15;i++)q.box(3.58+i*.23,3.82-i*.186,-2.73,.248,.087,1.11,brown)
  for(const z of [-2.22,-3.24]){
    q.beam(3.3,3.94,z,6.83,1.07,z,.132,wood)
    q.beam(3.3,4.93,z,6.83,2.06,z,.085,cream)
    for(let i=0;i<=3;i++)q.box(3.36+i*1.14,4.412-i*.918,z,.082,1,.082,cream)
  }
  q.obstacle(5.01,-2.73,3.61,1.11)
}

function shelter(f){
  const s=face(f,-88,-6.6)
  const model=building(s,{...record,id:'bampton-station/waiting-shelter',width:5,depth:1.8,base:floor,eaves:3.87,wall:board})
  model.elevation('platform',s).part('opening',{kind:'passage',x:0,width:4.71,height:2.66})
  s.footprint(0,-.9,5,1.8)
  s.box(0,floor+1.33,-1.735,5,2.66,.13,board)
  s.obstacle(0,-1.735,5,.13)
  for(const k of sides){
    s.box(k*2.43,floor+1.33,-.84,.14,2.66,1.68,board)
    s.obstacle(k*2.43,-.84,.14,1.68)
    s.box(k*2.43,floor+1.33,.01,.16,2.66,.16,brown)
    s.beam(k*2.43,3.1,0,k*2.43,3.85,.52,.119,brown)
    s.box(k*1.86,floor+.21,-1.37,.11,.42,.44,brown)
  }
  s.box(0,floor+.459,-1.37,4.59,.081,.49,wood)
  s.obstacle(0,-1.37,4.59,.49)
  for(let i=0;i<14;i++)s.box(0,floor+.105+i*.187,-1.66,4.74,.018,.044,'#ac967e')
  pitch(s,0,3.87,-.63,5.35,2.47,.684,slate,board)
}

function goods(f){
  // Run the return siding through the unblocked north bay. The little
  // stone shed and adjacent cattle pens are separate on the 25-inch OS.
  const s=face(f,-192.7,14.14)
  const model=building(s,{...record,id:'bampton-station/goods-shed',width:9.4,depth:11.33,eaves:5.27,wall})
  s.footprint(0,-5.665,9.4,11.33)
  s.box(0,.48,-3.25,9.36,1.57,6.44,brick)
  s.obstacle(0,-3.25,9.36,6.44)
  s.box(0,2.37,-11.13,9.4,5.8,.4,wall)
  s.obstacle(0,-11.13,9.4,.4)
  const yard=model.elevation('yard',s)
  yard.part('sliding-door',{kind:'entrance',x:0,width:3.1,height:3.31})
  for(const k of sides){
    s.box(k*3.125,2.48,-.195,3.15,5.58,.39,wall)
    const e=face(s,k*4.5,-5.665,k*pi/2)
    e.box(-2.48*k,2.4,0,6.37,5.74,.415,wall)
    e.box(5.19*k,2.4,0,.95,5.74,.415,wall)
    e.box(2.76*k,4.98,0,4.09,.58,.42,wall)
    e.box(2.76*k,4.69,0,4.3,.27,.53,oak)
    e.box(2.76*k,4.4,0,4.24,.27,.48,dress)
    s.box(k*3.67,.94,.58,1.08,2.15,1.13,wall)
    s.box(k*3.67,2.08,.58,1.26,.14,1.23,dress)
  }
  s.box(0,4.93,-.19,3.1,.68,.38,wall)
  for(let j=0;j<20;j++)s.box((j-9.5)*.155,2.88,-.103,.151,3.3,.099,brown)
  s.box(0,4.555,.042,6.42,.165,.18,iron)
  for(const k of sides)s.box(0,2.85+k*1.13,-.029,3.11,.14,.074,wood)
  for(const x of [-4,0,4]){
    s.box(x,5.22,-5.665,.212,.235,11.2,oak)
    for(const k of sides)s.beam(x,5.2,-5.665+5.5*k,x,7.93,-5.665,.186,oak)
  }
  pitch(s,0,5.27,-5.665,9.68,11.67,2.83,slate,wall)

  const p=face(f,-260,13.4)
  p.box(0,.44,-2.87,12,1.39,5.74,brick)
  p.box(0,1.186,-2.87,12,.108,5.74,dress)
  for(const z of [-5.52,-2.87,-.2]){
    for(let i=-3;i<=3;i++)p.box(i*1.93,1.83,z,.163,1.39,.163,wood)
    for(const y of [1.45,1.81,2.17,2.53])p.box(0,y,z,11.66,.109,.111,wood)
    p.obstacle(0,z,11.66,.166)
  }
  for(const x of [-5.79,0,5.79]){
    for(const y of [1.45,1.81,2.17,2.53])p.box(x,y,-2.87,.12,.11,5.3,wood)
    p.obstacle(x,-2.87,.166,5.3)
  }
  // Small parcels 302 and 312 meet behind the weighbridge. Face the
  // weighing office onto the cart road so the clerk sees the whole deck.
  const hut=face(f,-159,25.5,pi)
  hut.w=4.22
  const {front,rear}=streetRange({...record,id:'bampton-station/weighbridge',
    depth:2.62,eaves:2.69,wall,roof:{cover:slate,rise:1.06}},hut)
  front.door({id:'entry',x:-1.31,sill:.11,height:2.09,width:.94,paint:brown,kind:'boarded'})
  for(const e of [front,rear])e.opening({id:'counter',x:e===front?.63:0,y:1.51,
    width:1.77,height:1.23,lights:3,rows:3,kind:'fixed',sill:dress,trim:cream})
  hut.box(0,.042,2.11,5.91,.09,2.75,iron)
  for(let i=-11;i<=11;i++)hut.box(i*.25,.1,2.11,.244,.04,2.61,wood)
}

export function stationYard(f){
  platformsAndBoards(f)
  signals(f)
  bookingOffice(f)
  signalBox(f)
  shelter(f)
  goods(f)
}
