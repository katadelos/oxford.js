import {face,pi,pitch,trim,iron,slate,oak,gilt,sides,brick,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {carving} from '../../architecture/ornament/relief.js'
import {archPath} from '../../architecture/profiles.js'
import {block,elevation} from './cornmarket.js'
import {band,archivolt,crown,ledge} from './cornmarketEastJoinery.js'

const ash='#d4c19a',cream='#e1d1b6',lead='#545453',wood='#cec4a7'
const bed=material('ashlar',ash)
const rake=[[-.058,-.282],[-.058,.053],[-.032,.095],[.027,.095],[.027,.141],[.095,.141],[.106,-.282]]
const hood=profile(-.024).projection(.093).fillet(.047).ovolo(.035,.036).fillet(.013)
  .projection(.079).fillet(.053).weather(.209,.024).points
const h=10.198,depth=10

// John R. Wilkins's 1907 pair. Taunt POX0103813 shows Shepherd's transoms
// already in place, and just the two broad vertical posts beneath them.
// The opposed gables are centred on groups of THREE and TWO. See Oxford
// History 06_07_in_2026 for the surviving rakes, projecting stools & piers.
function attic(f,id,x,width){
  const e=width/2,a=Math.min(2.93,e-.409),b=Math.min(1.752,a-.473),start=h+.778,y=11.231,top=12.49
  const half=[[e,h],[e,start],[a,start],[b,12.081],[b,12.616],[b-.261,12.616],
    [.536,13.898],[.536,14.191]]
  const line=[...half.map(([u,v])=>[-u,v]),...half.slice().reverse()]
  const plane=face(f,x,0)
  const g=elevation(f.model,id,plane,{width,base:h,top:14.624})
  const stone=carving(g,{colour:ash,range:1600})
  const opening=[[-1.145,y],[1.145,y],[1.145,top],[-1.145,top]]
  stone.contour([{z:0,path:line,holes:[opening]},{z:-.265,path:line,holes:[opening]}])
  g.cut=()=>-.12
  g.opening({id:'attic',kind:'fixed',x:0,y:(y+top)/2,width:2.29,height:top-y,lights:4,rows:6,trim:iron})
  for(const j of [-1,0,1])g.box(j*.5725,(y+top)/2,.031,.112,top-y,.168,bed)
  for(const k of sides){
    const u=k*1.32
    g.box(u,11.792,.068,.282,1.683,.233,bed)
    for(const v of [11.153,12.499])g.box(u,v,.112,.36,.145,.325,trim)
    for(let j=0;j<3;j++)g.box(u,10.882+j*.061,.118,.29+j*.04,.059,.158+j*.028,bed)
    const path=half.slice(1).map(([u,v])=>[k*u,v,0])
    if(k>0)path.reverse()
    runMoulding(g,{path,section:rake,plane:'elevation',colour:cream})
  }
  band(g,11.064,3.094)
  band(g,12.543,3.316,0,trim,hood)
  band(g,14.086,1.328,0,trim,hood)
  const arch=archPath(0,14.241,.643,.282,false)
  stone.slab(arch,-.248,.285)
  runMoulding(g,{path:arch.map(p=>[...p,0]),section:rake,plane:'elevation',colour:trim})

  // The roofs are shallower than the coped screens. Close the mouths
  // behind each screen and return the slate to a plain rear gable.
  const roof=face(g,0,-depth/2-.133,pi/2)
  pitch(roof,0,h,0,depth-.326,width,2.482,slate,bed,[1])
}

function pier(f,x){
  // The chamfered pier runs across both storeys. Give it a true return
  // where it interrupts the strings, right down to the dark shop capital.
  const g=face(f,x,0),path=[[-.268,0],[-.268,.135],[-.138,.259],[.138,.259],[.268,.135],[.268,0]]
  const p=carving(g,{colour:ash,ceiling:true,y:11.128,range:640})
  p.slab(path,0,7.32,.021)
  for(const y of [3.756,7.019,9.771,10.117,10.978])
    runMoulding(g,{path:path.map(([x,z])=>[x,y,z]),section:y===9.771?hood:ledge,colour:cream})
  g.cyl(0,11.193,.026,.102,.391,.15,lead,8)
  const base=material('ashlar','#54524c')
  g.box(0,1.804,.016,.502,3.88,.567,base)
  for(const [y,w,d] of [[.201,.624,.691],[.388,.594,.626],[3.148,.542,.633],[3.592,.59,.762]])
    g.box(0,y,.026,w,.174,d,base)
  g.box(0,3.42,.135,.493,.311,.538,base)
}

function offices(f,u,width,n){
  const step=(width-.433)/n
  for(let i=0;i<n;i++){
    const x=u+(i-(n-1)/2)*step,w=step-.372
    // A single broad plate below each small-paned curved transom.
    for(const [kind,y,height,rise] of [['segmental',5.382,2.648,.487],['square',8.527,1.925,0]]){
      f.opening({id:f.key(kind),kind,x,y,width:w,height,lights:3,rows:2,rise,bars:0,trim:wood})
      const spring=y+height/2-rise,bar=spring-.168
      f.box(x,bar,-.014,w,.091,.162,wood)
      if(rise){
        archivolt(f,x,spring,w,rise,cream)
        for(let j=-5;j<=5;j++){
          if(Math.abs(j)===2)continue
          const length=.168+.482*Math.sqrt(1-(j/6)**2)
          f.box(x+j*w/12,bar+length/2,-.066,.016,length,.021,iron)
        }
      }else f.box(x,y+.508,-.031,w,.053,.125,wood)
    }
    band(f,3.893,w+.154,x)
    band(f,7.392,w+.154,x)
  }
}

export function marlborough(s){
  const f=block(s,'cornmarket/6-7',h,depth,ash,
    '6–7, Wilkins rebuild of 1907. Taunt POX0103813 and POX0103780, directory 1908, 06_07_old and 06_07_in_2026.',
    {period:1908,frontDepth:.85,roof:{rise:2.482,kind:'cross gables'},
      inferred:'Office glazing divisions and blind colours. Gable heights and roof return behind the parapet.'})
  const split=.07*f.w
  for(const [id,start,end,n,shop] of [
    ['shepherd',-f.w/2+.291,split,3,{name:'ARTHUR SHEPHERD',trade:'tailor',tint:'#243631',entry:0,lights:2,arched:true,awning:true}],
    ['civet-cat',split,f.w/2-.291,2,{name:'GOODALL & SHERRATT',trade:'toys',tint:'#622e32',entry:-1,lights:3,return:'bow',shelves:3}]
  ]){
    const width=end-start,x=(start+end)/2
    recessedShop(f,{x,width:width-.533,id,base:-1.04,setback:.601,shop:{...shop,font:'roman'}})
    offices(f,x,width,n)
    attic(f,n===3?'north-gable':'south-gable',x,width)
  }
  for(const y of [3.726,7.035,9.74])band(f,y,f.w,0,cream,y===9.74?crown:ledge)
  for(const x of [-f.w/2+.291,split,f.w/2-.291])pier(f,x)
  // Name from Oxford History 6–7 (HT13827 caption). The exact position
  // is uncertain. Keep it on the smaller shop's own string course.
  f.box(3.963,7.118,.169,4.744,.376,.157,oak)
  f.sign('THE  CIVET  CAT',3.963,7.117,.254,4.613,.318,oak,gilt)
  stack(f,-f.w/2+.865,11.661,-5.814,3,brick)
}
