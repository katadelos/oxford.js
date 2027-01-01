// Star & Garter Hotel ("The Tunnel"), 1911, Samuel J. Pickering.
// Oxford History, 18–20 Cornmarket, 1876 plan, Salter's width and the
// 1847 sale particulars. Taunt POX0103736 (1901) under W.G. Phillips:
// six lights above, first and third pairs arched, blinds below the
// springing, brackets grouped under the middle sills. Assume the same
// joinery at the change of licensee. 13_20_old looks up the street
// from Market Street and gives little of this house behind the Bell.
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {storeyLight,sash} from '../../architecture/streetHouse.js'
import {face,pi,sides,trim,pitch,stack,slate,brick} from '../../architecture/range.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {material} from '../../architecture/materials.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {pipeSocket,pipeShoe} from '../../architecture/roofs/eavesIron.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {depth,rise} from '../../survey/starGarter.js'
import {band,archivolt,crown} from './cornmarketEastJoinery.js'
import {starGarterFront,blind} from './starGarterFront.js'
import {starGarterBar} from './starGarterBar.js'
import {starGarterRoom} from './starGarterRoom.js'

const eaves=12.183,base=-1.04,top=rise+2.98
const stucco=material('render','#d5c4a6'),paper=material('render','#e2c79e')
const stone=material('ashlar','#d3bd95'),shadow=material('ashlar','#a59173')
const iron=material('iron','#373630')

function chambers(f,back){
  const w=f.w,span=(eaves-3.61)/3
  const lights=[
    {kind:'fan',width:1.312,height:2.487,lights:2,rows:3},
    {...sash,width:1.314,height:1.974,lights:2},
    {kind:'fan',width:1.253,height:1.648,lights:2,rows:2}
  ]
  for(const [j,light] of lights.entries()){
    const y=3.61+span*(j+.5),{width,height}=light
    for(const [i,k] of sides.entries()){
      const x=k*w/4
      storeyLight(f,j,i,{...light,x,y})
      storeyLight(back,j,i,{...sash,x,y,width:1.135,height:j===2?1.46:1.73,lights:2})
      if(j===1){
        band(f,y+1.063,1.793,x,trim,crown)
        for(let m=-1;m<=1;m++){
          const a=x+.384*m
          f.box(a,6.422,.076,.133,.216,.197,stone)
          f.box(a,6.475,.151,.149,.116,.127,stone)
          f.cyl(a,6.401,.158,.048,.048,.154,trim,12,pi/2)
        }
        band(f,6.559,1.638,x)
      }else{
        const spring=y+(height-width)/2
        archivolt(f,x,spring,width,width/2)
        for(const side of sides){
          const a=x+side*(width/2+.063)
          f.box(a,spring-.026,.048,.189,.062,.119,stone)
          f.box(a,spring+.013,.06,.214,.019,.149,trim)
        }
        if(!j)blind(f,x,y-height/2,spring,width)
      }
    }
  }
  band(f,6.296)
  band(f,9.261)
  band(f,eaves-.351,w,0,trim,crown)
  // Paired narrow drops punctuate the much darker soffit in Taunt.
  f.box(0,eaves-.382,.109,w,.095,.232,shadow)
  for(let j=0;j<7;j++){
    const x=(j-3)*w/7
    for(const k of sides){
      const a=x+k*.151
      f.box(a,eaves-.492,.106,.124,.267,.232,stone)
      f.box(a,eaves-.409,.187,.143,.129,.192,trim)
      f.cyl(a,eaves-.516,.191,.067,.067,.126,stone,10,pi/2)
      f.box(a,eaves-.601,.124,.132,.041,.257,trim)
    }
  }
}

function roof(f,back){
  const r=f.w/2
  pitch(f,0,eaves,-depth/2,f.w,depth,2.29,slate,stucco)
  // Retain the south stack. The small pair to the north picks up
  // the parlour flue. The rear fall is hidden in the street views.
  stack(f,1.796,14.461,-depth/2,3,brick)
  stack(f,-2.042,13.409,-13.68,2,brick)
  for(const g of [f,back])gutter(g,{path:[[-r,eaves-.043,.179],[r,eaves-.043,.179]]})
  const x=-r+.216
  downpipe(f,{radius:.044,colour:iron,path:[[x,eaves-.428,.202],[x,3.94,.202],
    [x,3.683,.425],[x,3.471,.425],[x,3.237,.283],[x,.293,.283]]})
  for(const y of [.293,1.752,3.212])pipeSocket(f,x,y,.283,.044,iron)
  pipeShoe(f,x,.293,.283,.044,iron)
  downpipe(back,{path:[[r-.246,eaves-.408,.126],[r-.246,.176,.126],[r-.246,.086,.236]]})
}

// The shoe discharges between the sill and Buol's post. Stop the
// inner course of flags on the socket stone and sink a strainer into it.
function apron(f){
  const left=-f.w/2
  pavedApron(f,left+.336,0,f.w-.336,.764,7,2,.092,.081)
  pavedApron(f,left,.521,.336,.243,1,1,.085,.081)
  const p=face(f,left+.216,.392)
  p.box(-.048,-.07,-.133,.335,.312,.515,shadow)
  p.box(0,.088,0,.224,.007,.218,'#261f1c')
  for(const k of sides){
    p.box(k*.108,.094,0,.017,.012,.233,iron)
    p.box(0,.094,k*.108,.201,.012,.017,iron)
    for(const j of sides)p.cyl(k*.108,.101,j*.094,.005,.003,.003,iron,8)
  }
  for(let i=-4;i<=4;i++)p.box(i*.022,.094,0,.01,.011,.202,iron)
}

function yard(f){
  f.door({id:'yard',x:0,width:1.16,height:2.204,sill:rise,kind:'boarded',paint:'#522d21'})
  // The yard door is shut. Give the inside face its own ledges and bolt.
  const p=face(f,0,-.271,pi)
  for(let i=-4;i<=4;i++)p.box(.128*i,1.262,0,.126,2.196,.052,'#70452e')
  for(const y of [.411,1.18,2.116])p.box(0,y,.037,1.126,.129,.047,'#673d26')
  p.beam(-.452,.457,.04,.436,1.106,.04,.089,'#79482b')
  p.beam(-.452,1.254,.04,.436,2.038,.04,.089,'#79482b')
  p.cyl(.442,1.182,.078,.018,.018,.334,'#352d25',9,pi/2)
  for(const k of sides)p.box(k*.603,1.269,.03,.091,2.296,.086,'#492d20')
  p.box(0,2.428,.03,1.295,.1,.086,'#492d20')
}

export function starGarter(s){
  const w=s.w,model=building(s,{id:'cornmarket/20',width:w,depth,base,eaves,wall:stucco,
    period:1911,roof:{kind:'pitched',rise:2.29},
    source:'Oxford History 18–20 Cornmarket, 1911 directory, 1876 OS and Jackson’s Oxford Journal 9 Jan 1847. Taunt POX0103736 (1901).',
    inferred:'Survival of the earlier bar and back room. Passage hand and extent within the front range, roof behind cornice, paint, glass patterns and furnishings. Yard and stable ranges beyond the back door omitted.'})
  s.footprint(0,-depth/2,w,depth)
  const f=model.elevation('front',s,{skin:true})
  const back=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  s.box(0,(top+eaves)/2,-depth/2,w,eaves-top,depth-.32,stucco)
  for(const k of sides){
    const thick=w/2-2.34,x=k*(2.34+thick/2)
    s.box(x,(top+base)/2,-depth/2,thick,top-base,depth-.32,stucco)
    s.box(k*2.346,(top+rise)/2,-depth/2,.016,top-rise,depth-.56,paper)
    s.obstacle(x,-depth/2,thick,depth)
  }
  chambers(f,back)
  roof(f,back)
  starGarterFront(f)
  yard(back)
  for(const wall of [f,back]){
    lineWall(wall,{base,top,depth:.12,width:4.68,material:paper})
    wallPiers(wall,.28)
  }
  const pub=placed(s,0,0,0,rise)
  starGarterRoom(pub)
  model.part('servery',{x:-.82,y:rise+.5085,z:-5.46,width:.52,height:1.017,depth:4.36})
  starGarterBar(face(pub,-1.38,-5.46,pi/2))
  apron(s)
}
