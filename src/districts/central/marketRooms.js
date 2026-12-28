import {face,pi,sides} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {stairs,balustrade} from '../../architecture/circulation/stairs.js'
import {panel,shelves} from '../../architecture/craft/oak.js'
import {goods} from '../../architecture/shopStock.js'
import {flight} from './marketPlan.js'
import {material} from '../../architecture/materials.js'

const oak='#754c32',plaster='#decdb0',board='#ac7d4d'
const {base,rise,count,run,width,centre}=flight
const show=ornament=>({ornament})
const level=base+rise,lip=run/2,near=centre-width/2,far=centre+width/2

// The long edges of the stairwell carry the trimmed floorboards. The
// low end of the flight lies to the right as seen from the avenue.
export function upperRoom(f,bay,back){
  const w=bay.len,r=w/2
  f.part('upper-room',{kind:'store',x:0,y:level+1.04,width:w,height:2.08,depth:back})
  f.part('stair',{kind:'stair',x:0,y:base+rise/2,z:-centre,width:run,height:rise,depth:width})
  f.box(0,4.853,-back/2,w,.083,back,plaster)
  const floor=(x,d,b,l)=>{
    const n=Math.ceil(l/.158),pitch=l/n
    f.box(x,level-.106,-d,b,.136,l,oak)
    for(let j=0;j<n;j++){
      const z=-d+pitch*(j+.5)-l/2
      const joint=b>3.5?b/2+(j%3-1)*.61:b
      f.box(x+(joint-b)/2,level-.019,z,joint-.002,.038,pitch-.002,
        material('wood',(j+Math.floor(j/4))%3?board:'#a7774c'))
      if(joint<b)f.box(x+joint/2,level-.019,z,b-joint-.002,.038,pitch-.002,
        material('wood',j%4?board:'#a7774c'))
    }
  }
  floor(0,near/2,w,near)
  floor(0,(back+far)/2,w,back-far)
  for(const k of sides){
    floor(k*(r+lip)/2,centre,r-lip,width)
    f.box(k*(r-.044),3.8,-back/2,.086,2.25,back,plaster)
    f.box(k*(r-.102),level+.079,-back/2,.036,.161,back,oak)
  }
  // The writing shelf sits at the window. Board the knee wall and
  // turn the chair rail onto the two plastered returns.
  const dairy=bay.k===4,paint=dairy?'#465e62':'#865436'
  const front=placed(f,0,-.222,pi,level)
  f.box(0,3.17,-.127,w,.685,.15,plaster)
  for(let i=-3;i<=3;i++)panel(face(front,i*(w-.2)/7,0),{width:(w-.2)/7,height:.664,colour:paint})
  front.box(0,.681,0,w-.19,.051,.193,oak)
  for(const k of sides){
    f.box(k*(r-.11),level+.681,-back/2,.058,.067,back,paint)
    f.box(k*(r-.115),4.747,-back/2,.095,.126,back,board)
  }
  f.box(0,3.8,-back+.055,w,2.25,.109,plaster)
  f.obstacle(0,-centre,run-.46,width)
  const well=retain(f,'market-stairwell'),stair=face(well,0,-centre,pi/2)
  stairs(stair,{y:base,rise,count,run,width,colour:oak,foundation:base,guards:[1],railStyle:'iron',nosing:.022})
  for(const k of sides){
    const d=centre+k*width/2
    well.beam(-lip,level-.07,-d,lip,base+.078,-d,.103,oak)
    well.box(0,level-.109,-d,run,.219,.082,oak)
    // The flight is closed below the string, with a handrail on the
    // wall side. Keep both the foot and upper landing unobstructed.
    for(let j=0;j<count;j++){
      const h=(j+1)*rise/count
      well.box(lip-(j+.5)*run/count,base+h/2,-d,run/count,h,.052,board)
    }
  }
  balustrade(well,{path:[[-lip,level,-near],[lip,level,-near],[lip,level,-far],[-lip,level,-far]],
    style:'iron',spacing:.184,height:.89,colour:oak})
  // Interpret the two trades differently. The crockery needs taller
  // shelves, the baker's tins stack under a row of cooling boards.
  const room=placed(f,0,-back+.141,0,level),tiers=dairy?3:4
  shelves(room,{width:3.56,height:1.68,tiers,colour:oak})
  const stock=face(room,0,-.155)
  for(let j=0;j<tiers;j++)for(const k of sides)for(let i=0;i<2;i++){
    const u=k*(.48+i*.72),y=.11+j*1.507/tiers
    if(dairy)goods(stock,u,y,i+j,j,{trade:j===1?'china':'jars'})
    else if(j===3)room.box(u,y+.055,.2,.58,.107,.354,board)
    else{
      const tin=face(room,u,.19)
      for(let n=0;n<=i;n++){
        const h=y+.112*n
        tin.box(0,h+.013,0,.376,.024,.23,show('#434240'))
        for(const side of sides){
          tin.box(side*.18,h+.056,0,.019,.102,.23,show('#716862'))
          tin.box(0,h+.056,side*.109,.36,.102,.014,show('#615c55'))
        }
      }
    }
  }
  const desk=face(front,0,.22)
  desk.box(0,.762,0,1.82,.062,.53,oak)
  desk.box(0,.665,.189,1.74,.137,.073,paint)
  for(const k of sides){
    for(const d of sides)desk.box(k*.819,.38,d*.19,.079,.76,.079,show(oak))
    desk.box(k*.417,.666,.233,.787,.104,.028,show(board))
    desk.ball(k*.417,.666,.268,.033,.033,.027,show('#b08a4d'))
  }
  const book=face(desk,dairy?-.3:.3,0,.15)
  book.box(0,.813,0,.48,.038,.295,show('#553b2b'))
  for(const k of sides){
    book.box(k*.114,.841,0,.224,.023,.279,show('#eddfbc'))
    for(let j=-3;j<=3;j++)book.box(k*.114,.854,j*.031,.172,.003,.004,show('#977d61'))
  }
  desk.cyl(dairy?.56:-.56,.858,0,.055,.078,.13,show('#2d413d'),8)
}
