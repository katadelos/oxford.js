import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {brickPanel} from '../architecture/masonry/brickwork.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {facingDepth} from '../core/facade.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'
import {face,red,blue,buff,stone} from './kebleDetail.js'
import {chapelBands,chapelLabel,chapelLight,chapelPier,chapelFigure,chapelDoor,chapelRose,chapelScreen} from './kebleSanctuary.js'

const wall=material('brick',red),R=Math.PI/2,D=[-1,1]
// Butterfield 1m. Checks above the spring change colour every
// third bed. The diamond below the sill closes on the central header.
const palette={r:red,t:'#a45237',b:blue,c:'#e1c795'}
const checks=['CCRR','cCcrRt','CCRR','RRCC','rRtcCc','RRCC']
const diamond=['rrrrrcrrrr','rrrrcrcrrr','rrrcrrrcrr','rrcrrbrrcr','rcrrbbbrrc','crrbbbbbrr',
  'rcrrbbbrrc','rrcrrbrrcr','rrrcrrrcrr','rrrrcrcrrr','rrrrrcrrrr']
const roof='#858998',iron={ornament:'#373536'}

// AD 62/3/27 (1880s), read west to east from Liddon. Two nave
// triplets over five blind arches apiece, then the projecting triplet
// over six arches (2nd, 3rd, 5th, 6th pierced), three narrow lights
// under the lean-to and two paired choir windows. Butterfield 1 and
// 1m, Victorian Web (2012), for surviving masonry and the upper eye.
// OS north plate, Earth obliques and EA profiles for 27 m ridge.
export function kebleChapel(p){
  const order=gothicOrder(p,{stone:red,trim:stone,edge:buff,style:'decorated'})
  const paint=churchGlass()
  function shell(id,x,z,width,depth,eaves){
    const root=face(p,x,z),base=-1.3,t=facingDepth
    const model=building(root,{id:'keble/'+id,width,depth,eaves,base,wall,period:1908,
      source:'Keble AD 62/3/27, Victorian Web Butterfield 1, 1m, KC-2023-022, Street View 3LfdHGINjGkhWJd1cDF3Ig (March 2026)',
      inferred:'Gable ends, reverse of sculpture, painted glazing and depth of recesses.'})
    root.box(0,(eaves+base)/2,-depth/2,width-2*t,eaves-base,depth-2*t,wall)
    root.block(0,-depth/2,width,depth)
    function skin(name,a,b,angle,w){
      return model.elevation(name,face(p,a,b,angle),{width:w,skin:true})
    }
    return {front:skin('south',x,z,0,width),rear:skin('north',x,z-depth,Math.PI,width),
      east:skin('east',x+width/2,z-depth/2,R,depth-2*t),
      west:skin('west',x-width/2,z-depth/2,-R,depth-2*t)}
  }
  function bands(f,mitres,extension=0,top=19.9,stopAt=[]){
    // Return leaves fit between the long skins. Carry the weathering
    // past the leaf by its thickness to meet the full corner.
    const to=f.w/2+extension
    for(const [y,height,material] of chapelBands){
      if(y>=top)break
      const d=height>.22?.184:.059,h=height/2
      f.moulding({y,mitres,colour:material,from:-to,to,stopAt,
        profile:[[-.012,-h],[d,-h],[d,h*.48],[d*.5,h],[-.012,h]]})
    }
  }
  function pitch(b,w,d,y,h,cross=false){
    const span=Math.hypot(d/2,h)
    for(const k of D){
      if(!cross||k<0)b.gable(k*(w/2-.12),y,0,.24,h,d,red)
      const a=k*Math.atan2(h,d/2)
      b.box(0,y+h/2,k*d/4,w+.12,.16,span+.16,roof,0,0,a)
      for(let u=-w/2+.46;u<w/2;u+=.81)
        b.box(u,y+h/2+.074,k*d/4,.039,.067,span+.15,'#686d79',0,0,a)
      b.box(0,y,k*d/2,w+.16,.22,.33,blue)
    }
    b.box(0,y+h,0,w+.13,.172,.23,buff)
  }
  function gable(f,y,w,h,r,saint=false,transept=false){
    for(const k of D)f.beam(k*(w/2+.12),y,.124,0,y+h+.12,.124,.235,buff)
    chapelRose(f,y+h*.341,r,saint,transept)
    if(saint)chapelFigure(f,y+h)
    else{
      f.cyl(0,y+h+.868,0,.035,.061,1.81,iron,8)
      for(const d of [-.059,.059])f.box(0,y+h+1.162+d,0,1.11,.047,.071,iron)
      f.box(0,y+h+1.61,0,.52,.073,.076,iron)
      // The lozenges continue up the rake behind the wheel. The
      // gable already has a continuous bed, unlike the cut leaf below.
      const length=Math.floor(w/.228)*2
      const pattern=Array.from({length:18},(_,j)=>{
        const v=Math.round(Math.abs(j-9)*2/3)
        return Array.from({length:12},(_,i)=>{
          const u=Math.abs((i+6)%12-6)
          return u===v?'c':u+v===1?'b':(i+j)%3?'r':'t'
        }).join('')
      })
      for(let j=0;(j+1)*.076<h;j++){
        const n=Math.floor(w*(1-(j+1)*.076/h)/.228)
        if(n<1)break
        const row=pattern[j%18].repeat(Math.ceil(length/12)+1).slice((12-n%12)%12)
        brickPanel(f,{surface:true,positions:[{x:0,y:y+.076*j}],width:2*n*.114,
          pattern:[row],rows:1,palette})
      }
    }
  }
  function diapers(f,x,w,opening,diamonds=true){
    const width=(w-opening)/2-.163
    if(width>.114)brickPanel(f,{width,rows:34,pattern:checks,palette,
      positions:D.map(k=>({x:x+k*(w-width)/2,y:16.357}))})
    if(diamonds)brickPanel(f,{width:w,rows:diamond.length,pattern:diamond,palette,
      positions:[{x,y:9.091}]})
  }
  function arcade(f,x,w,count,lit=[]){
    const d=w/count,bays=[]
    for(let i=0;i<count;i++){
      const u=x+(i+.5-count/2)*d
      if(lit.includes(i+1))order.window(f,{id:'crypt-'+(i+1),x:u,sill:2.321,width:d*.565,
        height:3.244,rise:.463,design:{},stone:buff,trim:stone,jamb:.056,pitch:.18})
      else bays.push({x:u,y:2.198})
      f.box(u-d/2,3.626,.099,.143,2.969,.224,buff)
      order.label(f,{x:u,width:d-.141,spring:5.095,rise:.689,stops:false,
        profile:[[-.006,-.019],[-.006,.144],[.06,.181],[.108,.111],[.108,-.019]]})
    }
    if(bays.length)brickPanel(f,{positions:bays,width:d-.127,rows:38,palette,
      pattern:['Tr','rR','TR','rT','Rr','Tr','rrbr','C','cC']})
    f.box(x+w/2,3.626,.099,.143,2.969,.224,buff)
  }

  function blindSides(f,x){
    for(const k of D){
      const u=x+k*2.768
      chapelLabel(f,order,u,.856,16.29,.78,10.34)
      f.box(u,13.309,.025,.79,5.956,.075,'#944232')
    }
  }

  const nave=shell('chapel',-23.47,-64.3,38.5,13.7,19.9)
  pitch(face(p,-23.47,-71.15),38.5,13.7,19.9,7.14)
  for(let x=-42;x< -4.3;x+=1.07)p.cyl(x,27.29,-71.15,.019,.055,.61,iron,6)
  for(const [f,k] of [[nave.front,1],[nave.rear,-1]]){
    bands(f,k>0?[0,1]:[1,0],0,19.9,k>0?[]:['screen'])
    const bays=[['nave-west',-33.44,7.3,3.88,3],['nave-east',-26.14,7.3,3.88,3],
      ['choir-west',-11.41,5.84,2.92,2],['choir-east',-6.35,4.26,2.71,2]]
    if(k<0)bays.push(['crossing',-18.41,8.16,3.88,3])
    for(const [id,u,w,width,n] of bays){
      const x=(u+23.47)*k
      chapelLight(f,order,paint,id,x,10.34,width,7.49,n)
      diapers(f,x,w-.99,width)
      if(k<0||n===3||id==='choir-east')arcade(f,x,w-1.18,id==='crossing'?6:n===3?5:3)
      if(id==='crossing')blindSides(f,x)
    }
    // From Keble Road, east to west: 3, 3, 6, 5, 5 blind arches,
    // then the same paired screen as on the other face of the porch.
    if(k<0)chapelScreen(f,order,16.39)
    const spurs=k===1?[-29.79,-8.49,-4.71]:[-29.79,-8.49,-4.71,-36.98,-22.49,-14.33,-42.15]
    spurs.forEach((u,i)=>chapelPier(f,order,k*(u+23.47),i))
    f.course({y:19.57,height:.242,depth:.334,material:stone})
  }
  for(const [f,k] of [[nave.east,1],[nave.west,-1]]){
    if(k>0){
      bands(f,[1,1],facingDepth)
      chapelLight(f,order,paint,'east-light',0,10.31,7.14,8.88,7)
      for(const j of D)chapelPier(f,order,j*5.94,j)
      // Broad plinth spur beneath the blind east register.
      arcade(f,0,8.79,8)
      order.buttresses(f,{axes:[0],id:'east-bed',base:-.72,stages:[
        {width:1.56,depth:1.311,top:2.32},{width:1.338,depth:1.104,top:5.797}]})
    }else{
      // The neighbouring roof rises to 13.14 against the west wall.
      chapelLight(f,order,paint,'west-light',0,13.7,4.12,5.43,3)
    }
    diapers(f,0,13.32,7.14,k>0)
    gable(f,19.9,13.7,7.14,1.31)
  }

  const transept=shell('chapel-transept',-18.23,-59.04,8.68,5.26,19.9)
  pitch(face(p,-18.23,-64.52,R),10.96,8.68,19.9,4.87,true)
  const cross=transept.front
  bands(cross,[1,1])
  bands(transept.west,[0,1],facingDepth)
  bands(transept.east,[1,0],facingDepth)
  arcade(cross,0,6.63,6,[2,3,5,6])
  chapelLight(cross,order,paint,'transept-light',0,10.34,3.91,8.78,3)
  blindSides(cross,0)
  brickPanel(cross,{positions:D.map(k=>({x:k*2.696,y:17.171})),pattern:checks,palette,
    width:1.217,rows:34})
  for(const f of [transept.west,transept.east])diapers(f,0,4.932,0,false)
  for(const k of D)chapelPier(cross,order,k*3.83,k,20.66)
  gable(cross,19.9,8.68,4.87,1.03,false,true)

  const lean=shell('chapel-lean-to',-11.785,-60.1,4.21,4.2,6.89)
  lean.front.box(0,8.36,-2.1,4.23,.175,5.23,roof,0,0,.604)
  const cheek=mouldings(lean.east,830)
  cheek(new Color(red),[-2.1,6.89,0],[2.1,6.89,0],[2.1,9.847,0])
  bands(lean.front,[0,1],0,6.89)
  bands(lean.east,[1,0],facingDepth,6.89)
  arcade(lean.front,0,3.25,3,[1,2,3])

  const west=shell('chapel-porch',-39.86,-61.23,5.72,3.07,20.35)
  pitch(face(p,-39.86,-66.39,R),10.32,5.72,20.35,3.66,true)
  const porch=west.front
  for(const f of [west.west,west.east])bands(f,[0,0],facingDepth)
  for(const k of D)chapelPier(porch,order,k*2.31,k,20.51)
  brickPanel(porch,{positions:D.map(k=>({x:k*1.673,y:11.301})),width:.342,rows:112,pattern:checks,palette})
  for(const f of [west.west,west.east])brickPanel(f,{positions:[{x:0,y:16.357}],
    width:2.748,rows:34,pattern:checks,palette})
  brickPanel(porch,{positions:[{x:0,y:9.48}],width:3.615,rows:30,pattern:checks,palette})
  chapelScreen(porch,order)
  chapelDoor(porch,order)
  gable(porch,20.35,5.72,3.66,.98,true)
  // KC-2023-022 closes the narrow slot to Parks Road. The curve
  // of the OS north inset is the outer edge of a small forecourt,
  // visible in Street View x2nDNc1519eW6OKmC6bZrw (July 2026).
  const link=face(p,-5.448,-63.15,Math.atan2(-2.3,.696))
  link.box(0,1.161,0,2.46,3.072,.51,wall)
  link.obstacle(0,0,2.409,.51)
  for(const y of [.58,1.611,2.613])link.box(0,y,0,2.463,.158,.573,stone)
  const kerb=[[-4.22,-77.41],[-1.836,-75.669],[.324,-73.474],[2.085,-70.912],[3.381,-68.14],[4.23,-65.104],[4.58,-62]]
  for(let i=1;i<kerb.length;i++){
    const [a,b]=kerb[i-1],[u,v]=kerb[i]
    p.box((a+u)/2,-.167,(b+v)/2,Math.hypot(u-a,v-b)+.027,.446,.211,buff,Math.atan2(b-v,u-a))
  }
  order.finish()
  p.add(paint.mesh())
}
