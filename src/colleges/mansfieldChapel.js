import {sample,through} from '../architecture/geometry/sketch.js'
import {traceryLayout,piercedTracery,roundel} from '../architecture/gothic/tracery.js'
import {repeatRelief} from '../architecture/nearby.js'
import {frame} from './mansfieldSite.js'
import {building} from '../architecture/building.js'
import {face,pitch,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {facingDepth as skin} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {portals} from '../architecture/portal.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'

const wall=material('ashlar','#c9b792'),trim=material('ashlar','#e2d1af')
const roof=material('slate','#564f48'),weather=material('slate','#56565a')
const glass=material('glass','#354044'),base=-1.25
const length=25.44,span=10.68,eaves=12.55,rise=3.85
const bays=[-6.38,-2.42,1.5,5.45,9.88]

// MansfieldChapelHiraV (3 Nov 2007). The small voids beside and under
// each quatrefoil follow the forks, rather than a second stone transom.
function choirPlate(){
  const light={tiers:[{head:2.43,cusps:3,rise:.36},{cusps:3,rise:.42}]}
  const plate=traceryLayout({width:2.59,height:6.68,rise:1.59,jamb:.105,mullion:.083,rail:.086,
    design:{tiers:[{head:4.994,lights:[light,light,light]},{blind:true}]}})
  plate.holes.pop()
  function eye(mouth){plate.holes.push({mouth,maxBevel:.014})}
  function lens(x,y,w,h,lean=0){
    const a=[x-lean,y-h],b=[x+lean,y+h]
    eye(sample([through(a,[x-w,y],b),through(b,[x+w,y],a)],.003))
  }
  lens(0,6.22,.14,.251)
  for(const k of sides){
    eye(roundel(.415*k,5.50,.328,4).map(([x,y])=>[x,5.50+1.14*(y-5.50)]))
    lens(.212*k,6.005,.075,.133,.064*k)
    lens(.614*k,5.912,.068,.126,-.092*k)
    lens(.981*k,5.158,.125,.313,-.123*k)
    lens(.62*k,5.048,.109,.225,.123*k)
    lens(.202*k,5.063,.11,.224,-.118*k)
  }
  return plate
}

function lancets(f,order,axes,n=3){
  const width=n===3?2.59:1.91,height=6.68,sill=4.39,rise=1.59
  if(n===3){
    const layout=choirPlate()
    repeatRelief(f,axes.map(x=>({x,y:sill})),g=>piercedTracery(g,layout,{stone:trim,trim,wall,glass}))
  }
  axes.forEach((x,i)=>{
    const id='window-'+i
    if(n===3){
      f.opening({id,x,y:sill+height/2,width,height,rise,kind:'tracery',lights:3,bars:1,trim,glass},()=>{})
    }else{
      const light={tiers:[{head:2.43,cusps:3,rise:.35},{cusps:3,rise:.5}]}
      order.window(f,{id,x,sill,width,height,rise,glass,jamb:.1,mullion:.104,rail:.093,bars:1,
        design:{tiers:[{head:4.99,lights:[light,light]},{roundel:{y:5.81,radius:.48,foils:4}}]}})
    }
    order.label(f,{x,spring:9.48,width:width+.18,rise:1.69})
    f.box(x,4.33,.06,width+.28,.155,.34,trim)
  })
}

function piers(f,order,axes){
  order.buttresses(f,{axes,base,stages:[
    {top:.98,width:.91,depth:1.63,weather:.37},
    {top:5.08,width:.68,depth:1.45,weather:.48},
    {top:7.03,width:.6,depth:1.01,weather:.31},
    {top:9.81,width:.56,depth:.76,weather:.41},
    {top:12.47,width:.45,depth:.41}
  ]})
  for(const x of axes){
    for(const [y,z,w] of [[4.66,1.25,.66],[12.45,.2,.51]]){
      f.gable(x,y,z,.58,.39,w,trim,pi/2)
      f.cyl(x,y+.126,z+.295,.075,.075,.052,wall,8,0,pi/2)
    }
    for(const [y,z,w] of [[.76,1.59,.96],[6.83,.91,.67],[9.56,.68,.64]])
      f.box(x,y,z,w,.095,.27,weather,0,0,.62)
  }
}

function cornice(f){
  for(const [y,h,d,m] of [[11.69,.14,.31,weather],[11.81,.13,.39,trim],[12.13,.56,.22,wall],[12.48,.14,.42,trim]])
    f.box(0,y,d/2-.024,f.w+.11,h,d,m)
  for(let i=0;i<f.w-.4;i+=1.22)f.box(i-f.w/2+.55,11.53,.084,.21,.29,.21,trim)
}

// The low vestry lights sit in a projecting wall below a tiled lean-to.
function aisle(f,model,x,width,id){
  const g=model.elevation(id,face(f,x,1.07),{width,base,top:3.13,skin:true})
  g.block(0,-.535,width,1.07)
  g.box(0,.94,-.62,width,4.38,.92,wall)
  g.box(0,.39,.042,width,.88,.19,wall)
  g.box(0,.86,.073,width,.23,.25,weather,0,0,.45)
  for(const k of sides)g.opening({id:k<0?'left':'right',kind:'square',x:k*.84,y:2.12,
    width:.39,height:1.14,lights:1,rows:5,bars:0,glass,trim})
  g.box(0,3.64,-.5,width,.139,1.79,weather,0,0,.696)
  for(let i=0;i<6;i++)g.box(0,3.18+.18*i,.163-.216*i,width,.063,.132,weather,0,0,.696)
}

function statue(f,x,y,z,height){
  f.box(x,y-.066,z,.49,.14,.51,trim)
  drapedStatue(f,{x,y,z,height,colour:trim.tint,bow:.093,twist:.11})
}

function entrance(f,model,portal){
  const p=model.elevation('porch',face(f,bays[4],1.53),{width:4.21,top:5.68,base})
  p.block(0,-.765,p.w,1.53)
  p.box(0,1.36,-.775,p.w,5.22,1.55,wall)
  p.gable(0,3.97,-.775,1.55,1.64,p.w,wall,pi/2)
  pitch(face(p,0,-.775,pi/2),0,3.97,0,1.44,p.w,1.64,roof,wall,[])
  portal(p,{id:'chapel-door',width:2.37,height:3.29,spring:2.05})
  p.box(0,3.89,.08,p.w,.16,.3,trim)
  for(const k of sides){
    p.beam(k*2.16,4,.07,0,5.69,.07,.19,trim)
    p.box(k*1.74,1.87,.124,.235,4.55,.32,trim)
    for(let j=1;j<=4;j++){
      const h=1.61-j*.298
      p.box(k*j*.375,3.92+h/2,.081,.087,h,.177,trim)
    }
    statue(p,k*1.735,1.27,.394,1.31)
    p.gable(k*1.735,2.74,.355,.57,.32,.52,trim,pi/2)
  }
  statue(p,0,4,.236,1.24)
  p.box(0,5.42,.149,.57,.19,.633,trim)
}

function nave(f,model,order,portal){
  f.block(0,-span/2,length,span)
  f.box(0,(eaves+base)/2,-span/2,length-2*skin,eaves-base,span-2*skin,wall)
  pitch(f,0,eaves,-span/2,length-.22,span,rise,roof,wall,[])
  for(const k of sides){
    const quad=k<0,id=quad?'front':'road'
    const side=model.elevation(id,quad?f:face(f,0,-span,pi),{skin:true})
    // Clear the stair where it turns onto the first nave bay. Carry
    // those same bay lines through to the road side.
    lancets(side,order,bays.map(x=>-k*x))
    bays.forEach((x,i)=>{
      if(quad&&i===4)entrance(side,model,portal)
      else aisle(side,model,-k*x,i===4?4.45:3.62,id+'-aisle-'+i)
    })
    cornice(side)
    const axes=[-4.4,-.46,3.48,7.4,12.35]
    if(!quad)axes.unshift(-12.35,-8.34)
    piers(side,order,axes.map(x=>-k*x))

    const endId=quad?'north':'south',width=span
    const end=displayEnd(model,endId,face(f,k*length/2,-span/2,k*pi/2),width,eaves,rise)
    cornice(end)
    if(quad){
      lancets(end,order,[-2.86,0,2.86],2)
      end.opening({id:'attic',kind:'tracery',x:0,y:13.99,height:1.91,width:1.26,lights:2,bars:0,trim,glass})
    }else{
      lancets(end,order,[-2.46,2.46])
      for(const j of sides){
        aisle(end,model,2.46*j,4.48,j<0?'south-left':'south-right')
      }
      piers(end,order,[-4.94,0,4.94])
      end.box(0,13.49,.18,.45,2.43,.54,wall)
      end.gable(0,14.68,.18,.71,.47,.67,trim,pi/2)
    }
    statue(end,0,16.74,.016,1.22)
  }
}

function displayEnd(model,id,plane,width,eaves,rise){
  const end=model.elevation(id,plane,{width,top:eaves+rise})
  gableFace(end,{width,base,eaves,rise,wall})
  for(const k of sides)end.beam(k*width/2,eaves+.07,.012,0,eaves+rise+.18,.012,.236,trim)
  return end
}

// The two-light upper stage overlooks a blind middle storey. The return
// faces south into the quad, with the stair on its eastern arris.
function link(f,model,order,portal){
  const h=11.95,d=4.64,w=5.58
  const wing=face(f,7.43-18.89,d)
  wing.block(0,-d/2,w,d)
  wing.box(0,(h+base)/2,-d/2,w-2*skin,h-base,d-2*skin,wall)
  pitch(wing,0,h,-d/2,w-.18,d,1.8,roof,wall,[])
  const front=model.elevation('link',wing,{width:w,top:h,skin:true})
  const south=displayEnd(model,'link-return',face(wing,w/2,-d/2,pi/2),d,h,1.8)
  displayEnd(model,'link-back',face(wing,-w/2,-d/2,-pi/2),d,h,1.8)
  wing.box(0,(h+base)/2,-d+skin/2,w-2*skin,h-base,skin,wall)
  const stages=[
    {top:.96,width:.81,depth:.83,weather:.37},
    {top:3.12,width:.6,depth:.56},
    {top:5.12,width:.46,depth:.47},
    {top:8.59,width:.415,depth:.38},
    {top:11.99,width:.35,depth:.26}
  ]
  for(const g of [front,south]){
    for(const [y,t,m] of [[.43,.92,wall],[.88,.19,weather],[3.06,.124,weather],[8.56,.15,trim],
      [11.09,.15,weather],[11.54,.75,wall],[11.96,.18,trim]]){
      if(g===south&&y<1)g.box(-1.034,y,.045,2.632,t,.245,m)
      else g.box(0,y,.045,g.w+.06,t,.245,m)
    }
    const u=g.w/2-.32
    order.buttresses(g,{axes:g===front?[-u,0,u]:[-u,0],stages,base})
    for(const x of [-u,0,u])g.gable(x,11.96,.14,.43,.41,.49,trim,pi/2)
    for(const k of sides){
      const x=u*k/2,id=k<0?'left':'right'
      order.window(g,{id:'top-'+id,x,sill:8.71,width:1.18,height:2.13,glass,rise:.71,
        design:{lights:[{rise:.51,cusps:3},{rise:.51,cusps:3}]}})
      order.label(g,{x,spring:10.13,width:1.27,rise:.8})
      if(g===front){
        order.window(g,{id:'lower-'+id,x,sill:1.11,width:1.23,height:1.58,glass,rise:.57,
          design:{tiers:[{head:.904,lights:[{},{}]},{blind:true}]}})
        order.label(g,{x,spring:2.12,width:1.33,rise:.65})
      }
    }
  }
  front.box(0,3.216,.549,.46,.22,.392,wall)
  statue(front,0,3.38,.644,1.29)
  front.gable(0,4.84,.51,.73,.48,.67,trim,pi/2)
  statue(south,0,14.06,0,1.1)
  portal(south,{id:'stair-door',x:1.006,width:.979,height:2.13,spring:1.44})
  stair(wing)
  const neck=face(wing,-w/2-3.07,0)
  neck.block(0,-d/2,6.14,d)
  neck.box(0,2.55,-d/2,6.14,7.6,d-2*skin,wall)
  neck.box(0,2.55,-skin/2,6.14,7.6,skin,wall)
  const garden=model.elevation('garden',face(neck,0,-d,pi),{width:6.14,top:6.35,skin:true})
  for(const k of sides)garden.opening({id:k<0?'left':'right',kind:'square',x:k*1.44,y:3.98,
    width:1.92,height:2.32,lights:3,bars:1,rows:6,glass,trim})
  pitch(neck,0,6.35,-d/2,6.14,d,1.92,roof,wall,[-1])
}

// The slit windows wind round the shaft beneath an open belfry.
function stair(wing){
  const g=face(wing,2.82,-4.61)
  g.block(0,0,1.67,1.67)
  g.cyl(0,5.3,0,.898,.898,13.1,wall,8)
  g.cyl(0,12.36,0,.698,.698,1.27,'#352e28',8)
  for(const [y,r,h,m] of [[.74,.969,.31,weather],[11.79,1,.174,trim],[12.97,1.06,.2,trim],
    [13.16,.951,.21,wall],[13.41,.97,.41,wall]])g.cyl(0,y,0,r,r,h,m,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4,p=face(g,0,0,a),q=face(g,0,0,a+pi/8)
    p.box(0,12.37,.847,.188,1.19,.212,trim)
    p.box(0,12.84,.912,.263,.256,.342,trim)
    q.box(0,13.81,.783,.451,.434,.263,wall)
    q.box(0,14.038,.783,.49,.092,.312,trim)
    for(const k of sides)q.beam(k*.27,12.58,.811,0,12.81,.811,.074,trim)
  }
  for(let i=0;i<8;i++){
    const p=face(g,0,0,pi/8+i%3*pi/4),y=1.9+i*1.174
    p.box(0,y,.837,.23,.814,.04,glass)
    for(const k of sides)p.box(.16*k,y,.859,.082,.94,.095,trim)
    for(const k of sides)p.box(0,y+k*.451,.86,.41,.094,.124,trim)
  }
}

export function mansfieldChapel(){
  const f=frame(30.97,18.89,-pi/2)
  const model=building(f,{id:'mansfield/chapel',width:length,depth:span,eaves,wall,base,
    roof:{rise,cover:roof},period:1911,
    source:"OS 25-inch north sheet, EA ridge. Alden's Oxford Guide (1903), p.121. Quad, porch and gables from Geograph 7329822 and 7330755, MansfieldChapelHiraV.jpg and Mansfield_College_Chapel.jpg.",
    inferred:'Road side, lower north wall, rear of link, exact cusps, figures and masonry depths.'})
  const order=gothicOrder(f,{stone:wall,trim,style:'decorated'})
  const portal=portals({stone:wall.tint,trim:trim.tint})
  nave(f,model,order,portal)
  link(f,model,order,portal)
  order.finish()
}
