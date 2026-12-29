import {material} from '../../architecture/materials.js'
import {face,pi,sides,brickHead} from '../../architecture/range.js'
import {bracket,scroll} from '../../architecture/craft/wrought.js'
import {placed} from '../../core/placement.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath} from '../../architecture/profiles.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {shopAlphabet,shopHeight} from '../../architecture/shopfront.js'

const cream=material('ashlar','#dbcdb0'),iron=material('iron','#393b37')
const bronze=material('brass','#b3995c'),lead=material('iron','#76726a')
const bead=profile(-.014).projection(.105).fillet(.017).astragal(.011)
  .ovolo(.029,.031).fillet(.019).projection(.019).drip(.022,.012)
  .fillet(.054).weather(.18,.019).points

function cornice(f,path,y,section=bead,colour=cream){
  runMoulding(f,{path:path.map(([u,v])=>[u,y,v]),section,colour})
}

function cap(f,path,h,wall){
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[x,z]=path[j]
    const g=face(f,(a+x)/2,(b+z)/2,Math.atan2(b-z,x-a))
    g.box(0,h+.261,-.093,Math.hypot(x-a,z-b),.542,.186,wall)
  }
  cornice(f,path,h-.115)
  cornice(f,path,h+.504,[[-.212,0],[.042,0],[.064,.017],[.064,.074],[-.133,.102],[-.212,.102]])
}

// Bellamy POX0103621, 1902. Count from the inn arch. Both narrow
// houses have segmental hoods at the two principal floors. Strike the
// arcs from a centre below the lintel, mitring into the springing bed.
function sashHood(f,bottom,width,upper){
  const half=width/2+.176
  const run=[[-half,0],[half,0]]
  cornice(f,run,bottom)
  if(upper)return
  const y=bottom+.133,rise=.337,r=(half*half+rise*rise)/(2*rise)
  const arc=samples(26,t=>{
    const x=(2*t-1)*half
    return [x,y+Math.sqrt(r*r-x*x)+rise-r,0]
  })
  const draw=mouldings(f,185)
  for(let i=0;i<arc.length-1;i++){
    const [a,h]=arc[i],[b,k]=arc[i+1]
    draw(cream,[a,y,.073],[b,y,.073],[b,k,.073],[a,h,.073])
  }
  runMoulding(f,{plane:'elevation',colour:cream,path:arc,
    section:[[.016,.038],[.016,.119],[-.002,.141],[-.013,.138],
      [-.022,.162],[-.032,.197],[-.051,.219],[-.087,.219],[-.113,-.015]]})
  for(const k of sides){
    const x=k*(width/2+.063)
    f.box(x,bottom-.112,.054,.128,.262,.119,cream)
    f.box(x,bottom-.039,.095,.184,.078,.194,cream)
  }
}

export function postBoysPair(f,{wall,eaves:h,shop,id}){
  const inn=id==='high-street/139',half=f.w/2
  cap(f,[[-half,0],[half,0]],h,wall)
  for(const [i,[y,height]] of [[5.31,2.186],[8.489,2.024],[11.541,1.539]].entries()){
    const width=i===2?1.411:1.532
    f.opening({id:'floor-'+(i+1),kind:'sash',x:0,y,width,height,lights:2,rows:2,
      trim:inn?'#716454':'#574639',sill:cream})
    sashHood(f,y+height/2,width,i===2)
    for(const k of sides){
      const u=k*(width/2+.072)
      runMoulding(f,{plane:'elevation',path:[[u,y-height/2,0],[u,y+height/2,0]],
        colour:cream,section:[[-.071,.015],[-.07,.108],[-.056,.108],[-.049,.085],
          [.049,.085],[.056,.108],[.07,.108],[.071,.015]]})
    }
  }
  if(!inn)return
  // The plate does not resolve the inside of the arch. Keep the
  // premises closed here. The leaves, colour and ironwork are inferred.
  const width=2.307,r=width/2+.085
  f.door({id:'inn',x:0,width,sill:.105,height:2.003,kind:'boarded',paired:true,
    fanlight:'round',fanHeight:1.19,paint:'#423428',trim:'#3a332a'})
  const y=2.184
  for(const k of sides){
    const u=k*(half+r)/2
    f.box(u,1.473,.104,half-r,3.79,.223,wall)
    f.box(u,.263,.156,half-r+.05,.686,.32,cream)
    cornice(f,[[u-(half-r)/2-.031,0],[u+(half-r)/2+.031,0]],y-.162)
  }
  const path=archPath(0,y,r,1.087,false,23).map(p=>[...p,0])
  const draw=mouldings(f,185)
  for(let i=1;i<path.length;i++){
    const [x,v]=path[i-1],[a,b]=path[i]
    draw(wall,[x,v,.183],[a,b,.183],[a,3.483,.183],[x,3.483,.183])
  }
  runMoulding(f,{plane:'elevation',path,
    section:[[.051,-.018],[.051,.136],[.043,.159],[.018,.159],[0,.196],[-.014,.204],
      [-.042,.204],[-.053,.186],[-.073,.186],[-.085,.228],[-.129,.228],[-.129,-.02]],colour:cream})
  f.box(0,3.699,.137,f.w,.467,.3,shop.tint)
  f.sign(shop.name,0,3.703,.292,f.w-.138,.385,shop.tint,'#dfc596')
  cornice(f,[[-half,0],[half,0]],3.907)
  const arm=placed(f,half-.25,.014,-pi/2,4.085)
  bracket(arm,{width:1.434,height:.691})
  for(const d of [.674,1.289]){
    arm.cyl(d,.156,0,.013,.013,1.04,iron,10)
    scroll(arm,{x:d,y:.543,radius:.105,start:pi/2})
  }
  arm.box(.983,-.139,0,.928,.643,.058,shop.tint)
  for(const k of sides){
    arm.sign(shop.name,.983,-.139,k*.034,.817,.462,shop.tint,'#e6cb8f',k<0?pi:0)
    arm.box(.983,-.139+k*.291,0,.886,.025,.073,bronze)
  }
}

// Taunt POX0103584 (1907), looking east from Queen Street. Brick,
// shallow heads and a continuous shop turning round Carfax. The
// nearest three bays are visible. Farther stations, colours, the
// raised blinds on the return and the contents are interpretations.
export const caseDepth=.708
export function wyatt(b,f,{depth,shop,wall,eaves:h,returnSign}){
  const half=f.w/2
  const g=b.elevation('return',face(f,half,-depth/2,pi/2),{width:depth,base:shopHeight,skin:true})
  const display=b.elevation('return-case',face(f,half-caseDepth,-depth/2,pi/2),{width:depth,top:shopHeight})
  display.shop({...shop,displayOnly:true,recessed:true,name:returnSign,font:shopAlphabet(shop.name),
    lights:7,awning:false,spacing:.675})
  const post=material('paint',shop.tint)
  const corner=face(f,half,.203,pi/2)
  corner.box(0,1.482,0,.938,2.923,.074,post)
  corner.box(0,.236,.026,.987,.481,.083,post)
  corner.box(0,.445,.062,.987,.051,.066,post)
  for(const k of sides){
    const x=k*.371
    runMoulding(corner,{path:[[x,.491,0],[x,2.813,0]],plane:'elevation',colour:post,
      section:[[-.047,.026],[-.046,.053],[-.031,.069],[-.022,.069],[-.009,.053],
        [.009,.053],[.022,.069],[.031,.069],[.046,.053],[.047,.026]]})
    corner.box(x,1.646,.056,.011,2.278,.009,bronze)
  }
  const panel=[[-.26,.674],[.26,.674],[.26,2.628],[-.26,2.628]]
  runMoulding(corner,{path:panel.map(p=>[...p,0]),loop:true,plane:'elevation',colour:post,
    section:[[-.032,.035],[-.016,.059],[0,.066],[.012,.061],[.021,.043],[.032,.034]]})
  // The end boxing of the front fascia meets the blind pilaster on
  // the return. Take the flashing and cap around as one swept profile.
  const path=[[-half,0],[half,0],[half,-depth]]
  cap(f,path,h,wall)
  const apron=[[-half,.78],[half+.143,.78],[half+.143,-depth]]
  cornice(f,apron,shopHeight-.072,[[-.83,0],[.173,0],[.173,.058],[.143,.063],
    [.143,.082],[-.18,.139],[-.819,.141]],lead)
  for(const [p,count] of [[f,3],[g,5]]){
    for(let j=0;j<count;j++){
      const x=p.w*((j+.5)/count-.5)
      for(const [i,[y,width,height]] of [[5.294,1.304,2.052],[8.402,1.246,1.873],[11.577,1.21,1.396]].entries()){
        p.opening({id:'floor-'+(i+1)+'-'+(j+1),kind:'sash',x,y,width,height,
          lights:2,rows:i===1?4:2,trim:'#624a39',sill:cream})
        brickHead(p,x,y+height/2,width,'#8f503c')
        cornice(p,[[x-width/2-.085,0],[x+width/2+.085,0]],y-height/2-.151,
          [[-.011,0],[.071,0],[.127,.049],[.163,.059],[.163,.111],[-.011,.127]])
      }
    }
  }
  // Stop in the gutter behind the shop cap. There is no drainpipe
  // down the middle of a plate.
  const u=depth/2-.204
  downpipe(g,{radius:.047,path:[[u,h-.147,.104],[u,3.931,.104],[u,3.858,.144]]})
}
