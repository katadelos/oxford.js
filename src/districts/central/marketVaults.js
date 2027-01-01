// 134 High Street, 1901. Oxford History, The High, 134: Mary Ann Allen,
// her two barmaid daughters and three barmen, before Will R. Rose shared
// the address. NHLE 1047262: C18 ashlar, three sashes to each floor,
// pedimented central architrave, parapet and two dormers in a mansard.
// Read the spacing, shorter upper lights, little flat dormer heads and
// projecting cornice from Jenkins's 2019 photograph, not the shop below.
import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {face,gradedSill,groundLevel,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism,solidLoft} from '../../architecture/geometry/solids.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {placed} from '../../core/placement.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {rise,half,eastWall,skew,entry} from '../../survey/marketVaults.js'
import {marketVaultsFront} from './marketVaultsFront.js'
import {marketVaultsRoom} from './marketVaultsRoom.js'
import {marketVaultsBar} from './marketVaultsBar.js'

const stone=material('ashlar','#decfb3'),shade=material('weatheredAshlar','#b7a68c')
const lime=material('render','#e3d5b8'),sash=material('paint','#eee7d1')
const lead=material('lead','#6e706f'),slate='#505359'
const ceiling=3.32,back=12.21
const outline=(a,b)=>[[eastWall(a),-a],[half,-a],[half,-b],[eastWall(b),-b]]

// The hood is confined to the centre first-floor light. Carry the
// architrave up to a flat frieze and let its bed mould turn round the
// ends before the raking pieces meet. The flanking sashes sit quite plain.
function upper(f,h){
  for(const i of [-1,0,1]){
    const x=i*1.689,w=i?1.016:1.073
    for(const [j,y,height] of [[1,5.556,2.049],[2,8.528,1.535]]){
      f.opening({id:'floor-'+j+'-'+(i+2),kind:'sash',x,y,width:w,height,
        lights:3,rows:4,trim:sash,sill:stone})
      const b=y-height/2
      f.box(x,b-.062,.043,w+.2,.086,.193,shade)
      f.box(x,b-.024,.088,w+.219,.052,.218,stone,0,0,.087)
      if(i||j===2){
        // Shallow gauged heads, with a slightly wider key.
        for(let k=-2;k<=2;k++){
          const u=x+k*.218
          f.box(u,y+height/2+.123,.008,.215,.244,.032,k===0?stone:shade)
        }
      }
    }
  }
  for(const [a,d,w] of [[.033,.067,.065],[.085,.099,.04],[.112,.081,.014],[.141,.133,.045]]){
    const u=.5365+a
    for(const k of sides)f.box(k*u,5.556+a/2,d/2,w,2.049+a,d,stone)
    f.box(0,6.58+a,d/2,2*u+w,w,d,stone)
  }
  f.box(0,6.829,.071,1.41,.18,.174,shade)
  for(const [y,w,d,t] of [[6.756,1.456,.188,.033],[6.915,1.514,.24,.054],
    [6.956,1.607,.268,.028],[7.007,1.714,.327,.074]])
    f.box(0,y,d/2,w,t,d,stone)
  f.gable(0,7.043,.08,.164,.332,1.679,stone,pi/2)
  for(const k of sides)for(const [y,z,w] of [[7.005,.164,.054],[7.04,.223,.096],[7.093,.287,.052]])
    f.beam(k*.877,y,z,0,y+.348,z,w,stone)
  for(const [y,t,d,c] of [[4.194,.064,.071,shade],[4.251,.059,.113,stone],
    [h-.685,.09,.083,shade],[h-.615,.061,.142,stone],[h-.553,.069,.182,shade],
    [h-.48,.083,.241,stone],[h-.398,.081,.294,stone]])
    f.box(0,y,d/2,f.w,t,d,c)
  for(let j=0;j<9;j++){
    const w=f.w/9
    f.box((j-4)*w,h+.046,-.068,w-.004,.096,.38,stone,0,0,-.05)
  }
}

// A single width of service stair fits between the chimney and the
// eastern return. Its intermediate landings borrow the one narrow light
// at each half-storey. The whole arrangement to the yard is inferred.
function yard(s,model,h,d){
  const width=half-eastWall(d),centre=half-width/2
  const g=model.elevation('yard',face(s,centre,-d,pi),{width,top:h-.19,skin:true,wall:lime})
  const x=-.531,sill=gradedSill(g,x,.962,.124)
  const paint=material('paint','#435247'),iron=material('iron','#3d3831')
  g.door({id:'service',x,width:.962,height:2.024,sill,kind:'boarded',paint:paint.tint,trim:'#a49170'})
  g.box(x,sill+2.136,.016,1.33,.124,.184,shade)
  g.box(x,sill+2.21,.042,1.368,.03,.218,stone,0,0,.102)
  for(const [id,u,y,w,t] of [['stair-low',.791,2.172,.778,1.304],['stair-high',.791,5.688,.778,1.304],
    ['room',x,5.151,1.021,1.66],['attic-landing',.791,8.61,.778,1.259],['chamber',x,8.256,1.021,1.48]]){
    g.opening({id,kind:'sash',x:u,y,width:w,height:t,lights:u<0?3:2,rows:4,trim:sash,sill:stone})
    g.box(u,y+t/2+.065,.02,w+.24,.123,.146,stone)
    g.box(u,y-t/2-.044,.047,w+.174,.086,.209,shade,0,0,.086)
  }
  for(const y of [1.612,2.74]){
    g.box(.791,y,.074,.883,.039,.027,iron)
    for(const k of sides)g.ball(.791+k*.409,y,.089,.011,.011,.008,iron)
  }
  for(let i=-2;i<=2;i++)g.cyl(.791+.152*i,2.176,.07,.009,.009,1.201,iron,10)
  const u=centre-2.41
  g.box(0,h-.321,.028,width,.192,.14,paint)
  gutter(g,{path:[[-width/2,h-.32,.106],[width/2,h-.32,.106]]})
  const foot=groundLevel(g,u)
  downpipe(g,{path:[[u,h-.341,.115],[u,foot+.15,.115],[u,foot+.071,.241]],radius:.047})
}

function mansard(s,b,h,d){
  // Both roof cheeks follow the party lines, even above the change of
  // pitch. The rear flue sits over the private cross wall by the fire.
  const section=[[.32,h-.19],[1.47,h+2.174],[7.7,h+3.354],
    [d-1.81,h+1.511],[d+.054,h-.246]]
  const faces=section.slice(1).map(([v,y],i)=>{
    const [u,a]=section[i]
    return [[eastWall(u),a,-u],[half,a,-u],[half,y,-v],[eastWall(v),y,-v]]
  })
  for(const k of sides){
    const rows=[0,.169].map(w=>{
      const point=([v,y])=>[k<0?eastWall(v)+w:half-w,y,-v]
      return [[section[0][0],h-.54],...section,[d+.054,h-.54]].map(point)
    })
    masonryAssembly(s).add('rake',s,solidLoft(rows),lime).finish()
  }
  const openings=[]
  for(const k of sides){
    const x=k*1.177,y=h+.912,w=1.282
    const g=b.elevation('attic-'+(k<0?'east':'west'),face(s,x,-.437),
      {width:w,base:y-.829,top:y+.829,skin:true,wall:lead})
    g.opening({id:'sash',kind:'sash',x:0,y,width:1.071,height:1.413,lights:3,rows:4,trim:sash})
    s.box(x,y,-.843,w,1.646,.489,lime)
    for(const j of sides){
      s.box(x+j*.612,y,-.87,.069,1.644,.888,lead)
      s.box(x+j*.586,y,-.418,.075,1.651,.066,sash)
      s.box(x+j*.626,y,-.398,.018,1.651,.022,lead)
    }
    s.box(x,y+.819,-.866,w+.172,.097,1.023,sash)
    s.box(x,y+.884,-.866,w+.214,.056,1.098,lead,0,0,.051)
    s.box(x,y+.77,-.379,w+.139,.046,.097,sash)
    openings.push({plan:roofFootprint({x,z:-.86,width:w,depth:.812}),apron:.056,upstand:.073})
  }
  for(const [x,z,yaw,n,top] of [[1.31,-12.32,0,2,14.26],[2.098,-5.07,pi/2,3,14.57]]){
    openings.push({...roofStack(s,{x,z,yaw,flues:n,width:n*.409,depth:.611,
      base:h-.53,shoulder:h+.17,sill:top-.79,top,colour:new Color('#955d49')}),
      apron:.072,upstand:.129})
    s.flue(x,top+.941,z)
  }
  roofPlanes(s,{faces,openings,colour:slate,thickness:.118})
}

export function marketVaults(s,w,d,plot){
  const {id,period,wall,eaves:h,shop}=plot,top=ceiling+rise
  const plan=outline(0,d)
  const model=building(s,{id,period,wall,eaves:h,base:-.65,width:w,depth:d,storeys:3,
    outline:plan.map(p=>s.survey(...p)),tenant:shop.name,roof:{kind:'mansard',cover:slate,rise:3.354},
    source:'Oxford History, The High 134, census 1901 and 2019 elevation. NHLE 1047262. OS city plate.',
    inferred:'Apportioned width and skew rear, heights, shop below the first sill, hanging board, finishes, flues, rooms, personnel and fittings.'})
  s.footprintPolygon(plan)
  const f=model.elevation('front',s,{skin:true})
  upper(f,h)
  marketVaultsFront(f,shop)
  wallPiers(f,.32)
  lineWall(f,{base:-.65,top,depth:.16,material:lime,width:w-.42})
  // The shared change of bearing takes nearly two metres out of the
  // back. Never fill the acute corner with a rectangular collision box.
  const volume=(id,shape,a,b,c)=>masonryAssembly(s).add(id,s,prism(shape,a,b),c).finish()
  volume('upper',outline(.16,d-.16),top+.071,h-.19,wall)
  volume('ceiling',outline(.16,back),top,top+.071,lime)
  volume('cellar',outline(.16,back),-.65,rise-.022,lime)
  volume('private',outline(back,d-.16),-.65,top+.071,wall)
  // The end of the skew wall forms a triangular closer behind the
  // square return of the rear facing.
  volume('closer',[[eastWall(d),-d],[eastWall(d-.16),-d+.16],[eastWall(d),-d+.16]],-.65,h-.19,wall)
  yard(s,model,h,d)
  s.obstacle((eastWall(back)+half)/2,-back-.13,half-eastWall(back),.26)
  s.obstacle((eastWall(d)+half)/2,-d+.11,half-eastWall(d),.22)
  const angle=pi/2-Math.atan(skew),length=Math.hypot(1,skew)
  const east=face(s,-half,0,angle)
  for(const [side,k] of [[east,length],[face(s,half,0,-pi/2),-1]]){
    const x=k*(back+.16)/2,width=Math.abs(k)*(back-.16)
    side.box(x,(top-.65)/2,.11,width,top+.65,.22,lime)
    side.obstacle(k*(d+.16)/2,.11,Math.abs(k)*(d-.16),.22)
  }
  mansard(s,model,h,d)
  const room=placed(s,0,0,0,rise)
  marketVaultsRoom(room,ceiling,back)
  model.part('servery',{x:.61,y:rise+.5085,z:-5.735,width:.68,height:1.017,depth:2.79})
  marketVaultsBar(placed(room,.61,-5.68,-pi/2,0,0,-5.68))
  // Carry the slate foot under the guard. The flags start at its nose,
  // 238 mm out from the ashlar, and meet the doorstep on both sides.
  s.box(0,-.083,.119,w,.351,.238,material('slate','#5d5851'))
  pavedApron(s,-half,.238,w,1.082,6,2,.111,.097)
  room.box(entry,-.139,.031,1.612,.278,.698,stone)
}
