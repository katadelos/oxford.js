import {placed} from '../../core/placement.js'
import {run,face,pi,sides,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {westBank,eastBank,offset,drains} from '../../survey/wheatsheaf.js'

const iron=material('iron','#373532'),edge=material('wood','#916340'),walnut=material('wood','#482b21')
const oak=material('wood','#643e28')
// Returns alongside the workshop, out of the walking line. The truck
// stands on its toe. A low cradle on the rails catches the cask belly.
function empties(f){
  const p=placed(f,0,.57,.093,groundLevel(f,0,.57)+.036)
  p.obstacle(0,0,1.67,.785)
  for(const [a,r,h] of [[-.448,.293,.834],[.124,.227,.643]]){
    const stave='#93613c'
    for(const k of sides){
      const v=k>0?r*.84:r,u=k<0?r*.84:r
      p.cyl(a,h*(.5+k*.25),0,v,u,h*.5,stave,18)
      for(const t of [.193,.439]){
        const radius=r*(1.014-.32*t)
        p.cyl(a,h*(.5+k*t),0,radius,radius,.037,iron,18)
      }
    }
    p.cyl(a,h+.007,0,.784*r,.784*r,.018,edge,18)
    for(let i=0;i<18;i++){
      const q=pi*i/9,x=r*Math.sin(q),z=r*Math.cos(q)
      p.beam(a+x,h/2,z,a+x*.84,h,z*.84,.0047,walnut)
      p.beam(a+x,h/2,z,a+x*.84,0,z*.84,.0047,walnut)
    }
    p.cyl(a+r*.42,h+.018,0,.033,.033,.014,walnut,12)
  }
  const cart=face(p,.656,0,-.088)
  cart.box(0,.02,.114,.439,.037,.374,iron)
  for(const h of [.33,.77,1.138])cart.box(0,h,-.184*h,.375,.074,.061,oak)
  for(const k of sides){
    cart.beam(k*.174,.042,0,k*.174,1.34,-.245,.057,edge)
    cart.cyl(k*.174,1.39,-.252,.028,.03,.196,walnut,10,0,.183)
    cart.beam(k*.174,.145,-.172,k*.174,.413,-.076,.031,iron)
    for(let j=0;j<12;j++){
      const q=j*pi/6,wheel=t=>[k*.238,.151+.141*Math.cos(t),-.164+.141*Math.sin(t)]
      cart.beam(...wheel(q),...wheel(q+pi/6),.024,iron)
      if(j%2===0)cart.beam(k*.238,.151,-.164,...wheel(q),.016,iron)
    }
  }
  cart.cyl(0,.151,-.164,.037,.037,.527,iron,12,pi/2)
}

// Set the two channel courses independently on the fall. The middle
// courses belong to the cobbled street surface. Keep the centre clear
// right through the turn behind the Blue Boar houses.
function channel(f,shoes){
  const n=Math.round(f.w/.287),pitch=f.w/n
  const kerb=material('ashlar','#887968'),gutter=material('ashlar','#726658')
  for(let i=0;i<n;i++){
    const x=(i+.5)*pitch-f.w/2,h=groundLevel(f,x,.18)
    if(shoes.some(u=>Math.abs(u-x)<.19))continue
    f.box(x,h-.034,.076,pitch-.005,.132,.154,kerb)
    f.box(x,h-.044,.216,pitch-.005,.127,.123,gutter)
  }
  for(const u of shoes){
    const h=groundLevel(f,u,.15)+.025
    f.box(u,h-.029,.17,.365,.043,.291,'#292720')
    for(const k of sides){
      f.box(u+k*.173,h,.17,.025,.025,.318,iron)
      f.box(u,h,.17+k*.147,.328,.026,.024,iron)
      for(const j of sides)f.ball(u+k*.174,h+.014,.171+j*.119,.009,.005,.009,'#77736b')
    }
    for(let i=-4;i<=4;i++)f.box(u+i*.035,h,.17,.012,.024,.285,iron)
  }
}

export function yardPaving(){
  for(const [i,a] of westBank.slice(1).entries()){
    const west=run(...a,...westBank[i]),east=run(...eastBank[i],...eastBank[i+1])
    channel(west,[[],drains.map(x=>x+offset),[4.68,-2.82,-9.82]][i])
    channel(east,[[],[-8.025,.318,7.839],[-3.504,1.675,7.47]][i])
  }
  empties(run(438.86,375.4,433.1,375.86))
}
