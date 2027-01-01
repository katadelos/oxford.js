import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {face,sides,cream,iron,pi} from '../../architecture/range.js'
import {bread} from '../../architecture/foodDisplay.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {carving} from '../../architecture/ornament/relief.js'
import {samples,revolve,loft} from '../../architecture/geometry/surfaces.js'
import {section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {field} from './thomasJoinery.js'

const walnut='#573928',buff='#d0be9f',old='#644d38',bottle='#344739'
const brass='#b18e54',putty='#bea877'

// A narrow bolection beds the sliding shutters. The white fascia has
// a separate sheet-metal drip and two quirks under the projecting lip.
export function cornice(f,x,y,z,w,h,c,tint){
  const g=retain(f,'fascia')
  f.box(x,y+h/2,z/2,w,h,z,c)
  const draw=mouldings(f,380),paint=new Color(tint)
  section([[x-w/2,y+h],[x+w/2,y+h]],
    [[0,.003],[0,z],[.019,z+.012],[.023,z+.038],[.047,z+.044],[.054,z+.063],
      [.069,z+.071],[.089,z+.101],[.116,z+.118],[.117,z+.151],[.169,z+.151],[.179,z+.14],[.179,.003]],
    (...p)=>draw(paint,...p))
  g.box(x,y+h+.188,(z+.157)/2,w+.082,.023,z+.157,'#716e66')
  g.box(x,y+h+.181,z+.158,w+.082,.035,.008,'#79736c')
  for(const k of sides){
    g.box(x+k*(w/2-.046),y+h/2,z,.092,h,.072,tint)
    g.box(x,y+h/2+k*(h/2-.022),z+.009,w,.044,.038,tint)
    g.box(x,y+h/2+k*(h/2-.053),z+.014,w-.147,.012,.016,putty)
    g.box(x+k*w/2,y+h+.081,z/2+.067,.053,.182,z+.133,tint)
  }
}

// Taunt HT10577. A lamp above the left shutter of the tall shop, on
// an unusually long arm. The two scrolls share the same lower strap.
function lamp(f,x){
  const g=retain(face(f,x,0),'shop-lamp'),z=1.424,y=3.975
  g.box(0,4.25,.064,.144,.796,.123,iron)
  g.box(0,4.386,z/2,.045,.044,z,iron)
  for(const j of [-1,0,1])g.cyl(0,4.25+j*.326,.134,.018,.018,.021,brass,8,0,pi/2)
  const strap=carving(g,{colour:iron,range:380})
  for(const k of sides){
    strap.tube(samples(57,t=>{
      const a=t*2.51*pi,r=.273-.248*t
      return [0,4.115+r*Math.cos(a),.826+r*Math.sin(a)*k]
    }),.016,{section:[[-1,-.64],[1,-.64],[1,.64],[-1,.64]],caps:true})
  }
  g.cyl(0,4.32,z,.021,.021,.146,iron,8)
  for(const [v,r] of [[4.231,.091],[4.176,.243],[3.709,.144]]){
    g.box(0,v,z,r*2,.028,r*2,iron)
    g.box(0,v+.021,z,r*2+.014,.013,r*2+.014,old)
  }
  for(const k of sides)for(const j of sides)
    g.beam(k*.143,3.709,z+j*.143,k*.232,4.179,z+j*.232,.022,iron)
  for(let i=0;i<4;i++){
    const side=face(g,0,z,pi*i/2)
    clearPane(face(side,0,.314),0,3.943,.3,.478,.189)
  }
  g.ball(0,y,z,.078,.139,.078,'#dfc394')
  revolve(g,new Color(iron),[[3.554,.004],[3.59,.044],[3.625,.012],[3.647,.048],[3.71,.147]],{z,steps:16})
  g.cyl(0,4.215,z,.089,.324,.071,iron,4,0,0,pi/4)
}

function jamb(f,x,z,h,w,c){
  const g=retain(f,'pilaster')
  f.box(x,h/2,z/2,w,h,z,c)
  for(const j of [-1,0,1]){
    g.box(x+j*w*.256,h/2,z,w*.147,h-.384,.036,c)
    g.box(x+j*w*.256,h/2,z+.017,.008,h-.421,.009,putty)
  }
  for(const [y,b,d] of [[.092,.184,.067],[.204,.049,.045],[h-.186,.039,.024],[h-.119,.094,.039],[h-.041,.083,.083]])
    g.box(x,y,(z+d)/2,w+d,b,z+d,c)
  f.obstacle(x,z/2,w+.045,z+.067)
}

// Applied sash cases in HT10577. Each light has a boarded sill, an
// independently set plinth and an actual pane in front of the shelves.
// The two low white windows farther east have no arched top lights.
function casework(f,x,w,sill,head,z,n,c,kind){
  const g=retain(f,'show-case'),h=head-sill,y=(head+sill)/2,step=(w-.088)/n
  const baked=kind==='baker',dark=kind==='dark',bead=dark?'#8f7151':baked?'#996344':buff
  f.part('window-'+kind,{kind:'shopfront',width:w,x,height:head,y:head/2,depth:z,lights:n})
  f.box(x,y,.016,w,h,.036,{inset:dark?'#352c26':'#403730'})
  f.box(x,sill/2-.084,z/2,w,sill+.168,z,c)
  f.obstacle(x,z/2,w,z+.049)
  for(const k of sides){
    f.box(x+k*(w/2-.031),y,z/2,.062,h,z,c)
    g.box(x,y+h*k/2,z/2,w,.079,z,c)
    g.box(x,y+h*k/2,z,w+.043,.026,.047,bead)
  }
  g.box(x,.092,z*.5,w+.025,.22,z+.02,'#584a42')
  g.box(x,sill-.069,z/2,w+.078,.069,z+.114,c)
  g.box(x,sill-.141,z,w+.034,.025,.044,bead)
  g.box(x,sill-.165,z+.019,w,.009,.009,brass)
  clearPane(face(f,0,z+.089),x,y,w-.088,h-.044)
  for(let i=0;i<n;i++){
    const a=x+(i+.5-n/2)*step
    field(f,a,(sill+.04)/2,z+.002,step-.023,sill-.407,c,bead)
    if(i){
      const u=a-step/2
      g.box(u,y,z-.026,.067,h,.107,c)
      g.box(u,y,z+.035,.042,h,.024,bead)
      for(const k of sides)g.box(u+k*.023,y,z+.045,.009,h,.013,c)
    }
    if(baked){
      const draw=mouldings(f,265),paint=new Color(walnut),gold=new Color(brass)
      const arch=samples(24,t=>[a+step*(t-.5),head-.099-.302*(1-Math.sin(t*pi)**.55)])
      section(arch,[[0,z-.069],[0,z+.003],[.013,z+.024],[.024,z+.024],[.046,z+.013],[.046,z-.061]],(...p)=>draw(paint,...p))
      section(arch,[[.018,z+.025],[.025,z+.025]],(...p)=>draw(gold,...p))
      for(let j=1;j<arch.length;j++){
        const [a,b]=arch[j-1],[A,B]=arch[j]
        draw(paint,[a,b,z],[A,B,z],[A,head,z],[a,head,z])
      }
      g.box(a,head-.055,z+.041,.089,.128,.102,walnut)
      g.ball(a,head-.124,z+.084,.041,.052,.038,brass)
    }
  }
  for(const v of [sill+.084,sill+.573,sill+1.08]){
    const d=z-.133
    g.box(x,v,.041+d/2,w-.134,.028,d,'#ab916a')
    g.box(x,v-.015,.041+d,w-.131,.052,.014,'#765337')
    g.box(x,v+.011,.041+d,w-.131,.007,.018,cream)
    const count=Math.floor((w-.241)/.479)
    if(baked)for(let i=0;i<count;i++)
      bread(g,x+(i-(count-1)/2)*.479,v+.014,i+(v>sill+.64?1:0))
  }
  if(!baked){
    g.box(x,head-.478,z,w,.059,.082,c)
    g.box(x,head-.443,z+.041,w,.013,.018,bead)
    for(let i=0;i<n;i++)g.box(x+(i+.5-n/2)*step,head-.241,z,.028,.48,.033,bead)
  }
}

export function tallShop(f){
  // Three recessed upper sashes become two on the top floor. The
  // lamp bracket springs from the left jamb of the first sash.
  casework(f,-1.779,4.277,.744,2.918,.589,5,walnut,'baker')
  for(const x of [-4.035,.478])jamb(f,x,.575,2.92,.231,walnut)
  cornice(f,-1.773,2.914,.614,4.826,.511,buff,putty)
  f.door({id:'entry',x:1.28,height:2.44,width:1.083,paint:walnut,kind:'glazed',fanlight:'square',fanHeight:.331})
  f.opening({id:'side',kind:'sash',x:3.088,y:1.638,width:1.292,height:1.944,rows:4,lights:2})
  cornice(f,0,8.738,.244,f.w,.359,buff,cream)
  lamp(f,-3.317)
}

export function lowShops(f){
  casework(f,-2.07,2.518,.619,2.414,.308,4,buff,'west')
  casework(f,1.361,2.879,.608,2.414,.312,4,buff,'east')
  f.door({id:'shop',x:3.355,height:2.314,width:.909,paint:bottle,kind:'glazed'})
  cornice(f,.202,2.421,.308,7.396,.126,buff,cream)
}

export function doubleShop(f){
  casework(f,-.588,6.93,.813,2.861,.403,7,'#433630','dark')
  f.door({id:'right',x:3.715,height:2.317,width:1.144,paint:walnut,kind:'glazed',fanlight:'square',fanHeight:.406})
  for(const x of [-4.211,3.041,4.471])jamb(f,x,.408,2.878,.213,walnut)
  cornice(f,0,2.874,.441,f.w-.344,.374,buff,old)
}

// The 1906 oblique in 8 Hollybush Row, Heritage Impact Assessment,
// pp.9,14. Assign the two gables with paired boxes beside the cart to
// Allen's beerhouse. The cart conceals its bar. Infer glazed screens
// and keep the south passage clear. The 1983 photo is the later pub.
export function beerhouse(f){
  const colour='#49332d'
  for(const k of sides){
    f.door({id:'entry-'+k,x:3.989*k,width:1.11,height:2.348,kind:'glazed',fanlight:'square',fanHeight:.394,paint:colour})
    const x=1.594*k
    f.opening({id:'screen-'+k,x,y:1.798,width:2.896,height:1.764,kind:'fixed',lights:4,rows:2,trim:buff,chamber:{station:f.survey(x,0),use:'tap'}})
    field(f,x,.518,.067,2.939,.619,colour,old)
    for(const i of [-1,0,1])field(f,x+i*.888,.519,.099,.871,.518,colour,old)
    for(const u of [3.185,4.725])jamb(f,k*u,.249,2.877,.271,colour)
  }
  jamb(f,0,.209,2.878,.238,colour)
  cornice(f,0,2.888,.297,f.w-.151,.508,colour,old)
  f.sign('THE  ALBION',0,3.148,.317,4.411,.367,colour,cream)
}
