// The shop's trade determines what a person can see between the
// pilasters. Stock, colours and window dressing are interpretations.
import {Color} from 'three'
import {mouldings,patch} from './nearby.js'
import {loft,revolve,samples,sweep} from './geometry/surfaces.js'
import {pi,sides} from './range.js'
import {material} from './materials.js'
import {tradePrint} from './tradePrint.js'
import {bottle} from './shopVessels.js'

const brass=material('brass','#bc9958'),walnut=material('wood','#73432e')
const cream=new Color('#ebddba'),braid=new Color('#b4804f'),ink=new Color('#354453')
const claret=new Color('#874840'),wool=[claret,ink,new Color('#47675f'),new Color('#976b7a'),cream]
const range=95
const circle=r=>samples(10,t=>[r*Math.cos(t*2*pi),r*Math.sin(t*2*pi)],true)

// A raised pelmet above the top shelf. Draw the folds from pegs on
// the case head and turn the hem towards the rear. Clear the stock
// and the upper ends of shelf brackets against the same wall.
export function windowDressing(f,x,width,n,{trade,shelves}){
  if(!shelves||width/n<.4)return
  const hatter=trade==='hats',cloth=trade==='cloth'||trade==='tailor'
  const chemist=trade==='drugs'
  if(!hatter&&!cloth&&!chemist)return
  const lining=hatter?'#cead7b':chemist?'#d8cba3':'#b4a68b'
  f.box(x,1.571,.137,width-.082,1.93,.007,material('paint',lining))
  const silk=hatter?claret:chemist?new Color('#547064'):ink
  const pitch=width/n,h=Math.min(.57,2.427-(.653+(shelves-1)*.684))
  if(h<.19)return
  const draw=patch(f,range)
  for(let i=0;i<n;i++){
    const u=x+pitch*(i-(n-1)/2)
    // Fitted beading and a shallow recessed panel. The plate reflects
    // the street, but the lining belongs to the cabinetmaker.
    for(const k of sides){
      const end=u+k*(pitch/2-.069)
      f.box(end,1.597,.149,.028,1.851,.023,walnut)
      f.box(end-k*.017,1.597,.154,.009,1.851,.013,brass)
    }
    for(let j=0;j<shelves;j++){
      const y=.6755+.684*j
      f.box(u,y+.04,.15,pitch-.158,.071,.018,walnut)
      f.box(u,y+.078,.16,pitch-.158,.009,.019,brass)
    }
    function row(v,back=0){
      return samples(16,t=>{
        const s=Math.sin(t*pi),pleat=Math.cos(6*pi*v)
        return [u+(t-.5)*(pitch-.053),2.52-h*v*(.35+.65*s),.173+s*(.026+.017*pleat)-back]
      })
    }
    draw(silk,samples(12,t=>row(t)))
    draw(cream,[row(1),row(1.052,.004),row(1.054,.016)])
    for(const j of sides)f.box(u+j*(pitch/2-.037),2.457,.189,.033,.154,.124,brass)
  }
}

// Wind three pieces on separate cores. Show the unturned end and
// the selvage on the customer's side, and leave the core open above.
export function clothRolls(f,x,y,n){
  for(let i=0;i<3;i++){
    const u=x+(i-1)*.172,z=i===1?.417:.29,h=.408+.06*((n+i)%3)
    const tint=wool[(n+i)%5],r=.079-.005*i
    const turn=(c,p)=>revolve(f,c,p.map(([v,d])=>[y+v,d]),{x:u,z,steps:18,range})
    turn(walnut,[[0,.019],[h+.011,.019],[h+.011,.014],[h-.058,.014]])
    turn(tint,[[0,r-.005],[.012,r],[h-.012,r],[h,r-.004],[h,.02]])
    turn(cream,[[.015,r+.001],[.021,r+.001]])
    for(const d of [.008,.015,.022])turn(tint.clone().multiplyScalar(.68),[[h+.001,r-d],[h+.001,r-d-.002]])
    const d=z+r+.002
    tradePrint(f,'textile',u,y+h*.55,d,2.9*r,.194,n+i,{radius:r+.002})
    for(const v of [.19,.86])turn(braid,[[h*v,r+.002],[h*v+.012,r+.002]])
  }
}

// A bolt tipped over a rail. The upright runs between the two ends
// of the throw. Pinch it where it turns and release it into folds at
// the foot. The fringe follows the hem instead of a horizontal datum.
export function hangingSample(f,x,y,n){
  const top=y+.819+.067*(n%3),z=.382,c=wool[n%4]
  revolve(f,walnut,[[y,.131],[y+.014,.133],[y+.027,.084],[y+.037,.047],
    [y+.059,.035],[y+.061,.016],[top,.016]],{x,z,steps:14,caps:true,range})
  sweep(f,brass,[[x-.262,top,z],[x+.262,top,z]],circle(.014),{range,closed:true,smooth:true,caps:true})
  for(const k of sides)f.ball(x+k*.266,top,z,.022,.023,.023,brass)
  const panels=patch(f,range)
  const edge=(t,v)=>{
    const a=(2*t-1),hang=Math.sin(pi*t),flare=.187+.046*v
    return [x+a*flare,top-(top-y-.136)*v+v*(.085*a-.054*hang),
      z+.018+(.015+.076*v)*hang+.041*v*Math.sin(7*pi*t)]
  }
  const row=v=>samples(24,t=>edge(t,v))
  const back=(h,d)=>samples(24,t=>[x+(2*t-1)*.187,top+h,z+d])
  panels(c,[back(-.435,-.097),back(-.012,-.017),back(.011,-.013),back(.017,.003),back(.012,.013),row(0)])
  panels(c,[row(0),row(.562),row(.91)])
  for(const [start,end,tint] of [[.91,.93,cream],[.93,.943,c],[.943,.957,braid],[.957,1,c]])
    panels(tint,[row(start),row(end)])
  const quad=mouldings(f,range)
  // The pattern crosses the folds. Bias the narrow stripes by 2 mm
  // along the depth of the weave so both faces keep their colour.
  const stripe=(t,v)=>{
    const [a,b,d]=edge(t,v)
    return [a,b,d+.002]
  }
  for(const a of [2,3,8,14,20,21]){
    const t=a/24
    panels(a%2?braid:cream,[0,.562,.91].map(v=>[stripe(t,v),stripe(t+.009,v)]))
  }
  for(const v of [.473,.49,.778,.813]){
    panels(cream,[v,v+.006].map(h=>samples(24,t=>stripe(t,h))))
  }
  for(let i=0;i<40;i++){
    const a=edge(i/40,1),b=edge((i+.61)/40,1)
    const loose=([u,v,d])=>[u+.004,v-.047,d+.005*Math.sin(i)]
    quad(cream,a,b,loose(b),loose(a))
  }
}

// An oval pasteboard box with an overlapping lid, cord through the
// eyelets and a paper ticket. The loop hangs clear of the front.
export function hatBox(f,x,y,n){
  const z=.355,h=.217+(n%3)*.029,c=n%2?new Color('#d8bd8a'):new Color('#83938c')
  const ring=(v,d=0)=>samples(26,t=>[x+(.197+d)*Math.sin(t*2*pi),y+v,z+(.174+d)*Math.cos(t*2*pi)],true)
  loft(f,c,[ring(0),ring(h)],{range,caps:true})
  loft(f,ink,[ring(h-.033),ring(h-.033,.005),ring(h,.005),ring(h+.004,.002)],{range})
  loft(f,braid,[ring(h-.024,.006),ring(h-.02,.006)],{range})
  tradePrint(f,'card',x,y+h*.39,z+.176,.105,.062,n,{radius:.201})
  sweep(f,cream,samples(12,t=>[x+.214*(t-.5),y+h-.061-.087*Math.sin(pi*t),
    z+.145+.056*Math.sin(pi*t)]),circle(.004),{range,up:[0,0,1],closed:true,smooth:true})
  for(const k of sides)f.cyl(x+k*.107,y+h-.061,z+.145,.011,.011,.014,brass,10,0,pi/2)
  return h
}

// Small pharmacy jars on stepped mahogany. The glazed shoulder,
// collar and cap rise above a printed paper label.
export function pharmacySet(f,x,y,n){
  const enamel=new Color('#efe6cd')
  f.box(x,y+.066,.263,.469,.132,.222,walnut)
  f.box(x,y+.135,.263,.482,.014,.235,brass)
  for(let j=-1;j<=1;j++){
    const u=x+j*.153
    bottle(f,u,y+.142,.263,n+2,'chemist',j?1:1.24)
    const h=j?.138:.178,z=.463,r=.057
    const turn=(c,p)=>revolve(f,c,p.map(([a,b])=>[y+a,b]),{x:u,z,range,steps:22,caps:true})
    turn(enamel,[[0,r-.006],[.011,r],[h-.015,r],[h-.004,r-.007],[h,r-.008]])
    turn(ink,[[h,r],[h+.016,r],[h+.023,r-.006],[h+.034,.017]])
    turn(brass,[[h+.034,.01],[h+.048,.011],[h+.053,.016],[h+.058,.014]])
    tradePrint(f,'chemist',u,y+h*.51,z+r+.002,.129,h*.57,n,{radius:r+.002})
  }
}
