// Stair in a well with the front of the first riser at z=0 and the
// landing edge at -run. No additional tread over the landing boards.
// The tread end enters a 12 mm housing in each string. Plumb-cut string
// ends seat against the top trimmer. A returned rail clears the jambs.
import {placed} from '../../core/placement.js'
import {boardColour,reliefColour} from '../materials.js'
import {loft,sweep,samples} from '../geometry/surfaces.js'
import {profile} from '../geometry/moulding.js'

const railSection=profile(-.018,-.032,.0003).projection(.036).fillet(.009)
  .ogee(.012,.013).torus(.006,.027).cavetto(-.007,.009).weather(.012,.004).points
const rail=[...railSection,...railSection.slice(1).reverse().map(([u,v])=>[-u,v])]
const nose=samples(16,t=>[.011+.019*Math.sin(t*Math.PI),.019*(Math.cos(t*Math.PI)-1)])
const bracket=[[0,.049],[.004,.049],[.006,.043],[.011,.043],[.014,.031],[.016,.026],[.016,.01]]

export function housedStair(frame,flight,{board,string,lip,lining=string,metal,grip=string}){
  const {from,yaw,low,width,run,count,rise,cheek,step,going,pitch,steps,grips,gripHeight,underside}=flight
  const f=placed(frame,...from,yaw,low),span=width/2-cheek,end=span+.012
  const cut=boardColour(lip,([x,y,z])=>[x,y+z])
  for(const [i,{d,y}] of steps.entries()){
    const h=y-low,z=-d
    f.box(0,h-(step+.038)/2,z-.011,2*end,step-.038,.022,string)
    if(i<count-1){
      f.box(0,h-.019,z-going/2,2*end,.038,going,board)
      for(const k of [-1,1])f.cyl(k*(span-.048),h,z-.052,.004,.004,.001,metal,12)
    }
    // Half-round nosing with the top arris tangent to the board.
    const points=nose.map(([d,v])=>[z+d,h+v])
    const edge=x=>points.map(([d,v])=>[x,v,d])
    loft(f,cut,[edge(-end),edge(end)],{closed:false,range:185})
    f.box(0,h-.019,z+.0055,2*end,.038,.011,lip)
    f.box(0,h-.045,z+.005,2*end,.014,.01,grip)
  }
  const start=step+.057,high=rise+.057
  const plank=boardColour(string,([x,y,z])=>[(y*pitch-z)/Math.hypot(1,pitch),y+z*pitch+x])
  for(const k of [-1,1]){
    const side=k*(width-cheek)/2
    const band=(top,z)=>[[-cheek/2,-step-.19],[cheek/2,-step-.19],[cheek/2,-.009],
      [cheek/2-.009,0],[.009-cheek/2,0],[-cheek/2,-.009]].map(([x,v])=>[side+x,top+v,z])
    loft(f,plank,[band(start,0),band(high,-run)],{caps:true,smooth:false,range:185})
  }
  // Underside boards span from string to string. Run the lining straight
  // over the rear of every wedge without dropping it below the strings.
  const n=Math.ceil(run*Math.hypot(1,pitch)/.14)
  for(let j=0;j<n;j++){
    const strip=d=>[[-span,-.02],[span,-.02],[span,0],[-span,0]].map(([x,h])=>[x,underside(d)-low+.02+h,-d])
    loft(f,reliefColour(lining),[strip(j*run/n),strip((j+1)*run/n-.0015)],{smooth:false,caps:true,range:95})
  }
  for(const {wall,u:x,path} of grips){
    const k=Math.sign(wall)
    const grain=boardColour(grip,([u,y,z])=>[(y*pitch-z)/Math.hypot(1,pitch),u+y+pitch*z])
    sweep(f,grain,path,rail,{caps:true,closed:true,range:185})
    const gap=Math.ceil(run/.849)
    for(let i=0;i<=gap;i++){
      const d=.133+i*(run-.266)/gap,y=gripHeight(d)-low
      const boss=t=>bracket.map(([u,r])=>[wall-k*u,y-.116+r*Math.cos(t),-d+r*Math.sin(t)])
      loft(f,reliefColour(metal),samples(20,t=>boss(t*2*Math.PI)),{smooth:false,range:95})
      f.beam(wall-k*.01,y-.115,-d,x,y-.065,-d,.017,metal)
      f.cyl(x,y-.051,-d,.009,.009,.046,metal,14)
      f.box(x,y-.038,-d,.036,.012,.06,metal,0,0,Math.atan(pitch))
      for(const j of [-1,1])f.ball(wall-k*.009,y-.116+j*.035,-d,.005,.005,.005,metal)
    }
  }
}
