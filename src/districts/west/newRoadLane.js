import {material,reliefColour} from '../../architecture/materials.js'
import {groundLevel,gradedSill,sides,pi} from '../../architecture/range.js'
import {brickFace,flatArch} from '../../architecture/masonry/brickwork.js'
import {mouldings} from '../../architecture/nearby.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {retain} from '../../core/placement.js'
import {ivy} from '../../landscape/shoots.js'

const iron=material('iron','#383834'),stone=material('ashlar','#beaa8a'),brick=material('brick','#99513c')
const wood=material('wood','#533926'),dark='#342e2b'
const cap=stockSection('bulwarks-stool',[
  [-.5,-.5],[.271,-.5],[.294,-.439],[.32,-.439],[.337,-.5],[.476,-.5],
  [.5,-.457],[.5,.281],[.454,.334],[-.079,.488],[-.5,.5]
])(stone)

export function yardDrain(f,h,x=f.w/2-.18,z=.209){
  eavesGutter(f,f.w-.023,h-.011,z)
  fallPipe(f,x,h-.011,groundLevel(f,x,.153)+.048,z,.139)
}

// An iron grille set in the brick course below a cill. Recess the
// opening separately so that looking down the lane shows the lining.
function airBrick(f,x,y){
  const g=retain(f,'air-brick'),w=.361,h=.163
  f.aperture({x,width:w,base:y-h/2,top:y+h/2})
  g.box(x,y,-.081,w,h,.063,dark)
  for(const k of sides){
    g.box(x+k*.169,y,-.01,.024,h,.11,iron)
    g.box(x,y+k*.071,-.01,w,.021,.11,iron)
  }
  for(let i=-4;i<=4;i++)g.box(x+i*.034,y,.002,.007,.131,.022,iron)
  g.box(x,y,.006,w,.009,.024,iron)
}

// The opening belongs to an earlier, lost range. Give the workrooms
// shallow heads over broad banks of lights. Lay the skewbacks on
// perpendiculars to the actual elliptical crown of the iron frame.
export function worklight(f,id,x,y,width,height,rows=5){
  const rise=.23,spring=y+height/2-rise,r=width/2
  f.opening({id,x,y,kind:'segmental',width,height,lights:3,bars:1,rows,rise})
  const draw=mouldings(f,640),n=27
  const brick=reliefColour('#98432d','brick'),red=reliefColour('#a75438','brick')
  const point=(t,d,z)=>{
    const a=t*pi/2,u=Math.sin(a),v=Math.cos(a),s=d/Math.hypot(r*v,rise*u)
    return [x+u*(r+s*rise),spring+v*(rise+s*r),z]
  }
  // Use equal runs along the opening. At the spring an equal angular
  // pitch would have given the narrowest bricks the longest tails.
  const station=i=>Math.asin(2*i/n-1)*2/pi
  for(let i=0;i<n;i++){
    const l=station(i),u=station(i+1),a=l+.043*(u-l),b=u-.043*(u-l)
    for(const [z,d,w] of [[.003,.038,.199],[.012,.2,.225]]){
      const side=v=>[point(a,d,v),point(b,d,v),point(b,w,v),point(a,w,v)]
      brickFace(draw,i%3===1?brick:red,side(z),side(-.001))
    }
  }
  const base=y-height/2
  f.box(x,base-.087,.034,width+.264,.164,.269,cap)
  for(const k of sides){
    f.box(x+k*(r+.073),spring-.078,.028,.157,.153,.154,stone)
    f.box(x+k*(r-.175),base-.186,.051,.207,.063,.176,stone)
  }
  if(base<1.52)airBrick(f,x,Math.max(base-.451,groundLevel(f,x)+.296))
}

function plate(f,x,y){
  const g=retain(f,'joist-anchor')
  g.cyl(x,y,.022,.084,.084,.034,iron,14,0,pi/2)
  for(const k of [-1,0,1]){
    const a=k*pi/3,u=.168*Math.sin(a),v=.168*Math.cos(a)
    g.beam(x-u,y-v,.033,x+u,y+v,.033,.028,iron)
  }
  g.cyl(x,y,.046,.045,.045,.024,iron,10,0,pi/2)
  g.cyl(x,y,.069,.027,.027,.026,iron,6,0,pi/2)
  g.cyl(x,y,.088,.014,.014,.016,'#62574a',10,0,pi/2)
}

export function workshopEnd(f,h,pitch){
  // The narrow solid part between lighting banks takes the straps
  // and the ends of the floor. The iron is let past the brick string.
  const v=h>8?4.129:3.53
  for(const k of sides)plate(f,k*pitch/2,v)
  for(const y of [v-.207,h-.493]){
    f.box(0,y,.011,f.w,.063,.052,brick)
    f.box(0,y+.073,.029,f.w,.069,.09,brick)
  }
  for(const k of sides){
    const x=k*(f.w/2-.179)
    f.box(x,(h-.47)/2,.011,.339,h-.122,.119,brick)
    f.box(x,h-.495,.046,.38,.144,.164,stone)
  }
  yardDrain(f,h,-f.w/2+.407)
}

export function laneHouse(p,id,h){
  // The three short OS divisions have room for one stair beside
  // a sash. Keep the door at the opposite hand at the bend.
  const g=p.front,back=p.rear,k=id==='case'?-1:1,buff=id==='stores'
  const x=.968*k,sill=gradedSill(g,x,.899,.126),w=.899,height=2.134
  const cx=-k*.831,sx=id==='case'?-.862:0,sw=buff?.939:1.267
  const coat=buff?'#38463e':k>0?'#60412e':'#443734',head=sill+height
  historicDoor(g,{id:'entry',x,width:w,sill,height,kind:'panelled',head:'square',
    trim:buff?'#87765a':'#b6a17e',paint:coat,projection:.068,rows:[.287,.179,.534],
    profile:[[-.012,-.137],[-.012,-.044],[.012,-.037],[.017,-.01],[.031,.004],
      [.054,.004],[.06,.026],[.079,.026],[.085,.051],[.113,.051],[.113,-.013]]})
  g.box(x,sill-.089,.051,w+.313,.176,.236,cap)
  // The head is a separate weather board with a scotia underneath.
  g.box(x,head+.098,.078,w+.348,.127,.281,cap)
  for(const side of sides){
    const u=x+side*.511
    g.box(u,sill+.124,.024,.131,.242,.128,stone)
    g.box(u,head-.084,.028,.13,.204,.126,wood)
  }
  const panel=retain(g,'scraper')
  for(const i of sides)panel.cyl(x+.662*k+i*.112,sill-.009,.139,.011,.014,.206,iron,8)
  panel.box(x+.662*k,sill+.079,.139,.244,.048,.009,iron)
  g.opening({id:'desk',x:cx,y:1.672,width:1.078,height:1.515,kind:'sash',lights:3,rows:4})
  g.opening({id:'above',x:sx,y:h-1.296,width:sw,height:1.398,kind:'sash',lights:3,rows:4})
  for(const [u,y,width] of [[cx,2.4295,1.078],[sx,h-.597,sw]]){
    if(buff)g.box(u,y+.089,.018,width+.31,.176,.174,cap)
    else flatArch(g,{width,positions:[{x:u,y}],field:brick,brick:'#9c4733',joint:.006,camber:.019})
  }
  airBrick(g,cx,.478)
  yardDrain(g,h,k*(g.w/2-.182))
  yardDrain(back,h,.232-back.w/2)
  back.door({id:'back-door',x:-k*.95,width:.919,height:1.976,paint:coat,kind:'boarded',
    sill:gradedSill(back,-k*.95,.919,.082)})
  back.opening({id:'wash',x:k*.889,y:1.628,width:1.134,height:1.189,kind:'casement',lights:2,rows:3})
  if(buff)ivy(back,[[1.653,2.596,.016,.43,2.388],[.622,3.044,.012,1.091,.475]])
}

export function yardGate(f,x,width){
  const y=gradedSill(f,x,width,.086),h=2.673
  historicDoor(f,{id:'yard',x,sill:y,width,height:h,paint:'#3b423f',kind:'boarded',paired:true,
    head:'segmental',rise:.251,boards:7,trim:'#a9987d',projection:.076})
  const g=retain(f,'yard-braces')
  for(const k of sides){
    const u=x+k*(width/2+.197)
    g.box(u,y+1.213,.068,.132,2.56,.236,wood)
    g.box(u,y+.219,.094,.182,.521,.308,iron)
    for(const j of [0,1])g.cyl(u,y+.166+j*.187,.26,.018,.021,.037,iron,6,0,pi/2)
    g.beam(u,y+2.346,.168,u,y+2.803,.539,.081,wood)
  }
  g.box(x,y+h+.186,.219,width+.768,.104,.762,wood)
  g.box(x,y+h+.253,.214,width+.846,.031,.855,'#5c5c59')
  g.box(x,y+h+.239,.649,width+.846,.052,.026,iron)
}
