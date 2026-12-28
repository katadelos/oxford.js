import {costs} from '../core/inspection.js'
import {facade,facingDepth} from '../core/facade.js'
import {face,sides,oak,gilt} from './range.js'
import {material,reliefColour} from './materials.js'
import {shopBlind} from './shopBlind.js'
import {doorway} from './door.js'
import {plateGlass} from './plateGlass.js'
import {goods} from './shopStock.js'
import {ironShelf} from './copperware.js'
import {carboy} from './shopVessels.js'
import {caseLining,shopJoinery} from './shopJoinery.js'
import {mouldings} from './nearby.js'

const brass={...material('brass','#a38657'),ornament:'#a38657'}
const joineryPaint=(style,tint)=>material(style==='oak'?'wood':style==='iron'?'iron':'paint',tint)
const entryGap=1.184,pilaster=.235
export const shopHeight=3.724

// Sweep the exposed soffit, chamfer and face into the street's relief
// batch. The case hides the back and the cornice covers the top.
function archedLights(f,x,w,n,tint){
  const width=w/n,r=width/2,quad=mouldings(f),paint=reliefColour(tint)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    for(const k of sides){
      let last
      for(let j=0;j<=6;j++){
        const t=j/6,a=x+u+k*r*t*(1.62-.62*t),y=2.87-t*(.34+.22*t)
        const profile=[[a,y,.591],[a,y,.675],[a,y+.017,.69],[a,2.992,.69]]
        if(last)for(let m=0;m<3;m++)quad(paint,last[m],profile[m],profile[m+1],last[m+1])
        last=profile
      }
    }
    f.box(x+u,2.622,.562,width-.052,.571,.033,{inset:'#d0c29d'})
    f.box(x+u,2.318,.626,width,.074,.095,tint)
    f.box(x+u,2.34,.68,width,.021,.023,brass)
  }
}

// Keep an unbroken dark lining behind the stock. At the entrance the
// plate, transom and sill turn back to the jamb on the same radius.
function display(f,x,w,left,right,spec,joinery){
  const {style,arched,lights,spacing,shelves,shuttered}=spec
  const tint=joineryPaint(style,spec.tint)
  const {centre:u,span}=plateGlass(f,x,w,spec,left,right)
  const n=lights??Math.max(1,Math.ceil(span/(style==='iron'?1.92:1.64)))
  if(spec.recessed&&!(n>0&&span/n>.074))
    throw Error(spec.id+': display posts leave no clear glass')
  f.box(x,1.761,.109,w,2.252,.048,{inset:style==='oak'?'#3a251b':'#29221e'})
  // A solid plinth, panel backing, and cap carry the display above the
  // paving. A stone foot extends under the flanks of the pilasters.
  f.box(u,.041,.312,span,.191,.656,style==='stone'?'#aa977b':'#393634')
  f.obstacle(u,.312,span,.656)
  f.box(u,.343,.326,span,.424,.578,tint)
  f.box(u,.587,.351,span+.025,.11,.673,tint)
  if(!shuttered&&!spec.trade&&shelves==null)caseLining(f,u,span,n,left,right,style)
  // A chemist's show bottle needs more than the ordinary 25 inches
  // between boards. Interrupt the middle shelf behind a whole light,
  // with an extra bracket under each cut end. Keep the upper run intact.
  const globe=spec.trade==='drugs'&&span>=1.42&&!spec.displayTrades&&!/PERFUMER/.test(spec.name)
  const light=n%2?0:(x>0?-.5:.5)
  const bottle=u+(span>=2.34?light*span/n:(x>0?1:-1)*(span/2-.318))
  const board=[[u-span/2,u+span/2]]
  const divided=globe?[[u-span/2,bottle-.278],[bottle+.278,u+span/2]].filter(([a,b])=>b-a>.52):board
  for(let j=0;j<shelves&&!shuttered;j++){
    const y=.653+j*.684
    for(const [a,b] of j===1?divided:board){
      const centre=(a+b)/2,width=b-a,sections=Math.max(1,Math.ceil((width-.152)/1.16))
      f.box(centre,y,.353,width-.062,.045,.42,material('wood',oak))
      f.box(centre,y,.565,width-.062,.02,.023,brass)
      // Short angle brackets let daylight in under the shelf. Their tails
      // pass the gap between its back edge and the lining.
      if(j)for(let k=0;k<=sections;k++){
        const t=centre+(width-.152)*(k/sections-.5)
        f.box(t,y-.082,.136,.036,.131,.017,brass)
        f.box(t,y-.032,.29,.027,.02,.318,brass)
        f.beam(t,y-.137,.141,t,y-.035,.338,.015,brass)
      }
    }
    if(spec.trade==='iron'&&!spec.displayTrades&&span/n>1.31){
      ironShelf(f,u,y+.0225,span,n,j)
      continue
    }
    if(globe&&!j)carboy(f,bottle,y+.0225,x>0?1:0)
    // Keep complete sets together. The bookseller fills the board
    // from the ends, while the draper leaves room between the stands.
    const stride=j&&!spec.displayTrades?(spec.trade==='prints'?.677:spec.trade==='books'?.505:
      spec.trade==='stationer'?.487:spec.trade==='tea'?.46:spacing):spacing
    let station=x>0?4:0
    for(const [a,b] of j<2?divided:board){
      const count=Math.max(1,1+Math.floor((b-a-.61)/stride))
      for(let i=0;i<count;i++){
        const centre=(a+b)/2+stride*(i-(count-1)/2)
        const stock=spec.displayTrades?{...spec,trade:spec.displayTrades[centre<0?0:1]}:spec
        goods(f,centre,y+.0225,station++,j,stock)
      }
    }
  }
  // Behind the plate, a solid boarded shutter still reads at the end
  // of the street. The nearer joinery batch carries the board joints.
  if(shuttered)f.box(u,1.58,.427,span,1.94,.071,tint)
  const transom=2.564
  for(let i=0;i<=n;i++){
    const a=u+span*(i/n-.5),outer=!i||i===n
    const post=outer?.074:style==='iron'?.044:.058
    f.box(a,1.755,.599,post,2.269,.11,tint)
  }
  if(arched)archedLights(f,u,span,n,tint)
  else{
    f.box(u,transom,.611,span,.076,.116,tint)
    f.box(u,2.73,.513,span,.268,.053,{inset:style==='oak'?'#8a785c':'#766e5c'})
  }
  joinery(u,span,n,transom)
}

function fascia(f,w,{name,number,tint:background,style,font,recessed}){
  const tint=joineryPaint(style,background)
  const pier=style==='stone'?'#cdbb9f':tint
  for(const k of sides){
    const u=k*(w/2-.135)
    f.box(u,1.547,.326,.221,2.822,.704,pier)
    f.box(u,.146,.321,.264,.564,.764,style==='stone'?'#a5967e':tint)
    f.obstacle(u,.321,.264,.764)
    f.box(u,.454,.589,.27,.085,.296,pier)
    f.box(u,2.836,.595,recessed?.27:.276,.149,.296,pier)
    f.box(u,3.249,.745,.236,.663,.052,pier)
  }
  f.box(0,2.926,.361,w,.139,.818,tint)
  f.box(0,3.253,.345,w,.521,.798,tint)
  // A cap carried into a reveal dies at the jamb. On a return even
  // a short projecting end can break into the case on the other street.
  f.box(0,3.569,.397,recessed?w:w+.024,.135,.819,pier)
  f.box(0,3.664,.432,recessed?w:w+.031,.074,.965,pier)
  f.box(0,shopHeight-.012,.442,recessed?w:w+.052,.024,.979,'#56554c')
  if(name)f.sign(name,0,3.249,.751,w-.578,.423,background,gilt,0,{style,font,number})
}

// These are inferred defaults for a trade. A site's evidence can
// override any of them without replacing how the case is built.
const trades={
  chair:{style:'oak',spacing:.86,shelves:1},antiques:{style:'oak',spacing:.86,shelves:1},
  cloth:{spacing:.65},tailor:{style:'iron',spacing:.65},robes:{spacing:.62},
  trunks:{style:'oak',spacing:.61},boots:{style:'oak'},saddles:{style:'oak'},
  clock:{style:'oak'},silver:{style:'oak'},prints:{style:'oak',spacing:.57},
  books:{shelves:3},agent:{shelves:3},photographs:{style:'oak',shelves:3},
  paper:{shelves:3},beer:{spacing:.61},pub:{spacing:.61,shelves:1},
  umbrellas:{shelves:1},cycles:{style:'iron',shelves:0,lights:2}
}

// Identity stays with the tenant across adjoining premises and returns.
const faces=['roman','egyptian','grotesque','italic','block','roman']
export function shopAlphabet(name){
  let key=0
  for(const c of name.replace(/[^A-Z]/g,''))key=(31*key+c.charCodeAt(0))>>>0
  return faces[key%faces.length]
}

// Measure the requested interval on the full elevation. A return stops
// at the back of the adjoining wall, leaving its other jamb in place.
// The shop has its own cuttable back and door in that inset plane.
export function recessedShop(f,{id,x=0,width=f.w,setback,base=-1.42,shop}){
  const {left,right,depth}=f.facing,half=f.w/2
  const a=x-width/2,b=x+width/2,lining=depth-setback
  if(!id||shop?.tint==null)throw Error('A recessed shop needs an ID and tint')
  if(!(a>=-half-1e-7&&b<=half+1e-7&&setback>0&&lining>=facingDepth-1e-7))
    throw Error(id+': check shop extent, setback and backing depth')
  const start=Math.max(a,left-half),end=Math.min(b,half-right)
  const u=(start+end)/2,w=end-start
  const doors=shop.entry==='both'||shop.lodging?2:1
  if(!(w>doors*entryGap+2*pilaster&&base<=0))
    throw Error(id+': no room for the shop after the corner reservations')
  if(!(f.aperture({part:id,x:u,width:w,base,top:shopHeight})<0))
    throw Error(id+': shop opening outside host')
  const plane=face(f,u,-setback)
  plane.cut=facade(plane,w,shopHeight,base,shop.tint,lining)
  const back=f.elevation(id,plane,{width:w,base,top:shopHeight})
  back.shop({...shop,x:0,width:w,recessed:true})
  const foot=Math.max(base,-.415),height=shopHeight-foot
  for(const k of sides)
    f.box(u+k*(w/2-.025),foot+height/2,-setback/2,.05,height,setback,shop.tint)
  // Compare the entire occupied recess, including its backing, with
  // cases on other elevations in the same physical workshop.
  f.solid?.(id,{group:'shop recesses',x:u,y:(base+shopHeight)/2,z:-depth/2,
    width:w,height:shopHeight-base,depth})
  return back
}

// Entry is left (-1), central (0), right (1), or 'both' for a central
// showcase. Some shops also kept a separate door to the rooms above.
export function shopfront(s,site){
  const spec={style:'paint',return:'splay',spacing:.55,shelves:site.trade?2:undefined,...trades[site.trade],...site}
  spec.font??=shopAlphabet(spec.name??'')
  const {id='shop',x:offset=0,width:w=s.w,tint,entry=0,lodging=false}=spec
  if(costs)s=costs.part(s,id)
  const f=offset?face(s,offset,0):s
  const gap=entryGap,end=(w-gap-.37)/2
  const entries=entry==='both'?[-end,end]:lodging?[-(gap+.14)/2,end]:[entry*end]
  const details=shopJoinery(f,w,entries,spec)
  s.part(id,{...spec,kind:'shopfront',x:offset,y:shopHeight/2,width:w,height:shopHeight,projection:.69})
  const width=.963,height=2.29,sill=.1,fanHeight=.47,head=sill+height+fanHeight
  // A blue-grey painted backboard must stay opaque behind the stock.
  // Only the plate in front is glazing, regardless of the shop colour.
  const backboard=material('paint',tint)
  let backing=-w/2,pier=-w/2+pilaster
  for(let i=0;i<=entries.length;i++){
    const last=i===entries.length,x=entries[i]
    const stop=last?w/2:x-width/2,jamb=last?w/2-pilaster:x-gap/2
    f.box((backing+stop)/2,1.533,.028,stop-backing,3.678,.089,backboard)
    if(jamb>pier)display(f,(jamb+pier)/2,jamb-pier,i>0,!last,spec,details)
    if(last)break
    f.box(x,(3.372+head)/2,.038,width,3.372-head,.181,tint)
    f.obstacle(x,.074,width,.06)
    f.box(x,.023,.413,gap,.138,.528,'#55483c')
    f.box(x,.061,.685,gap,.068,.083,'#b6a181')
    doorway(s,{id:id+(i?'-side-door':'-door'),x:offset+x,z:.074,width,height,sill,
      kind:i&&lodging?'panelled':'glazed',paint:tint,trim:tint,fanlight:'square',fanHeight})
    backing=x+width/2
    pier=x+gap/2
  }
  fascia(f,w,spec)
  if(spec.awning)shopBlind(s,{id:id+'-blind',x:offset,width:w-.19,
    tint:spec.awningTint??tint,striped:spec.awning==='striped'})
}
