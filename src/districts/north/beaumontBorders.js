// Private walks and the margins of the service yards, c.1907.
// Beds and the species planted are conjectural. Keep low foliage on
// the inside of the boundary where the narrow lanes need every inch.
import {Color} from 'three'
import {run,face,groundLevel,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {shrub} from '../../landscape/trees.js'
import {parcel} from '../../landscape/cover.js'
import {pavedApron} from '../../survey/pavedApron.js'

const iron=material('iron','#353933'),oak=material('wood','#634c34'),brass=material('brass','#a48141')
const greens=['#4c5734','#485b3a','#414939','#314640'].map(c=>material('paint',c))
const soil={colour:'#674935',priority:17,height:0}
const edge=material('brick','#9a5e45')
const tones=['#526536','#7a873f','#435d31','#88944d','#638043'].map(c=>new Color(c))
const colour=['#b15440','#d2a35a','#e5ddb6','#986884'].map(c=>new Color(c))

// Double ledged leaves. At the ends of garden walls open back to
// the stop, leaving room for a smith's curled tail and the pin set
// through the blockwork. A set of through flags joins the two paths.
export function wicket(f,side,h){
  const g=retain(f,'garden-wicket')
  const opening=f.w-.42,width=opening/2-.014,n=Math.ceil(width/.124)
  const height=Math.min(1.868,h-.235),paint=greens[n%4]
  pavedApron(f,-opening/2,-.371,opening,.742,Math.ceil(opening/.78),2,.057,.049)
  for(const k of sides){
    const a=k*opening/2,z=.277*side
    const y=groundLevel(f,a,z)+.113
    const leaf=face(g,a,z,.028*side*k)
    const mid=k*width/2
    for(let j=0;j<n;j++){
      const x=k*(j+.5)*width/n
      leaf.box(x,y+height/2,0,width/n-.003,height,.037,paint)
      leaf.box(x-.046*k,y+height/2,.019*side,.007,height-.006,.006,'#333b31')
    }
    leaf.box(mid,y+height+.009,0,width+.013,.04,.084,oak)
    leaf.box(mid,y+.074,-side*.026,width,.124,.04,paint)
    leaf.beam(.077*k,y+.313,-.041*side,(width-.073)*k,y+height-.304,-.041*side,.061,oak)
    for(const v of [y+.247,y+height-.238]){
      leaf.box(mid,v,-.039*side,width,.131,.048,oak)
      leaf.box(.31*k*width,v,.029*side,.651*width,.047,.021,iron)
      for(let j=0;j<4;j++)leaf.ball(k*(.067+.17*j)*width,v,.049*side,.011,.011,.009,iron)
      g.box(a+.089*k,v,side*.207,.207,.063,.064,iron)
      g.box(a,v,.243*side,.049,.068,.103,iron)
      g.cyl(a,v,z,.032,.032,.106,iron,11)
      g.cyl(a,v+.078,z,.017,.017,.056,iron,10)
    }
    const latch=k*(width-.064)
    leaf.box(latch,y+.963,.029*side,.065,.147,.021,iron)
    if(k===1){
      leaf.cyl(latch,y+.981,.068*side,.024,.021,.081,brass,10,0,Math.PI/2)
      leaf.box(latch-.061,y+.98,.112*side,.146,.022,.024,brass)
    }
    leaf.obstacle(mid,0,width,.113)
  }
}

// Each leaf folds up on one side of the midrib. The outer ends fall
// below the knee. Work in metres so the tip of the leaf above a brick
// hangs beyond the edge even when viewed from the opposite end.
function rosette(draw,x,y,z,scale,seed){
  const at=seed*2.398
  for(let i=0;i<12;i++){
    const a=at+2.39996*i,c=Math.cos(a),s=Math.sin(a),col=tones[(i+seed)%5]
    const w=(.017+i*.0018)*scale,r=(.083+.016*i)*scale,h=(.291+.064*c)*scale
    const p=(u,v,d)=>[x+u*r*c-v*w*s,y+d*h,z+u*r*s+v*w*c]
    const b=p(0,0,0),m=p(.413,0,.717),t=p(1,0,.926-i*.049)
    for(const k of sides){
      const l=p(.325,k,.747),q=p(.724,k*.683,.763-i*.023)
      draw(col,b,l,m)
      draw(col,l,q,t,m)
    }
  }
  if(seed%3)return
  const col=colour[Math.floor(seed/11)%4]
  const tip=y+scale*(.303+.123*Math.sin(at))
  draw(tones[0],[x-.004,y,z],[x+.004,y,z],[x+.006,tip,z],[x-.004,tip,z])
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+at,c=Math.cos(a),s=Math.sin(a)
    const p=(u,v,h)=>[x+u*c-v*s,tip+h+.017*s,z+u*s+v*c]
    draw(col,[x,tip,z],p(.032,-.019,.011),p(.048,0,.016),p(.032,.019,.011))
  }
}

export function border(s,from,to,side=1,scale=1){
  const f=run(...from,...to),at=(u,v)=>f.survey(u,side*v)
  const l=-f.w/2,r=f.w/2,d=.646*scale
  parcel([at(l,0),at(r,0),at(r,d),at(l,d)],soil)
  const n=Math.ceil(f.w/.229),w=f.w/n,draw=mouldings(f,75)
  const g=retain(f,'bed-edge')
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*w,z=side*d,y=groundLevel(f,x,z)
    g.box(x,y+.017,z,w-.006,.122,.089,edge)
    g.box(x,y+.079,z,w-.013,.012,.081,'#b17559')
    const u=(.296+.113*Math.sin(2.134*i))*scale
    if(i%5===1){
      const [a,b]=at(x,u)
      shrub(s,a,b,(.485+.227*Math.sin(i*.591))*scale)
    }
    rosette(draw,x,y-.008,side*(d-.178),scale*(.91+.165*Math.cos(i)),i)
    if(i%2)rosette(draw,x+.091,y-.015,side*u,1.193*scale,i+19)
  }
  for(const k of sides)g.box(k*(r-.044),groundLevel(f,k*r,0)+.029,d*.5*side,.083,.115,d-.073,edge)
}
