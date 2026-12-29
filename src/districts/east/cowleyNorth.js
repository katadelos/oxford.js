import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,iron,pi,run,sides,slate,stack,trim} from '../../architecture/range.js'
import {gardenIron} from '../../architecture/railings.js'
import {brickPanel} from '../../architecture/masonry/brickwork.js'
import {airBrick,approach,keyedHead,plainBayHead,wallCoping} from '../../architecture/masonry/terraceMasonry.js'
import {bayDeck,bayEaves} from '../../architecture/roofs/bayEaves.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {cowleyWest as w} from '../../survey/eastStreetSurvey.js'

const red=material('brick','#99513e'),stock=material('brick','#bba67e')
const pale=material('render','#d9ceb5'),stone=material('ashlar','#d7c29a')
const source='OS 25-inch Headington SP5206. Oxford History north-east renumbering, 1891/93. POX0147141. Street View July 2026 at (1690.72,726.95) and (1700.45,731.20).'
const inferred='Pre-shop ground floors west of 111, roof heights, side doors, sash bars, colours, folded gates and service yards. Bay details at 115–117 inferred from 113.'

// Pembroke Street to the boys’ school. The five roof groups
// correspond to nine households. At 111–117 the single upper lights
// and open passages at the ends survive. Do not carry the modern cases
// across the front gardens of 101–109. POX0147141 shows the railings.
const houses=[
  [101,103,95.6,-2.9,106.2,-2.8,9.6,8.9,red],
  [105,107,107.6,-2.7,117.9,-2.4,8.1,6.21,red],
  [109,109,119.1,-2.4,124.9,-2.4,8.4,8.55,stock],
  [111,113,126.2,-2.4,138.5,-2.5,8.4,6.18,pale],
  [115,117,140.6,-2.6,150,-2.6,8.1,6.15,red]
]

// At 109 the red closers have to turn the corner. A horizontal band
// separates the smaller upper sash from the five stones over the first.
function dress109(front,ends,depth,eaves){
  const palette={a:'#9d563f',b:'#954d3a',c:stock}
  const rows=116,y=eaves-rows*.076
  for(const k of sides){
    brickPanel(front,{width:.456,rows,palette,pattern:['Abc','BaA'],mirror:k>0,
      positions:[{x:k*(front.w-.456)/2,y}]})
    const start=depth/2-.16
    brickPanel(ends[k],{width:.342,rows,palette,pattern:['aB','Aa'],mirror:k<0,
      positions:[{x:-k*(start-.171),y}]})
  }
  const h=eaves-34*.076
  front.course({y:h-.076,height:.152,depth:.087,material:red})
  front.course({y:h-.037,height:.074,depth:.153,material:red})
}

const wedge=stockLoft('pembroke-key',[-.5,.5].map(y=>{
  const w=y<0?.314:.5
  return [[-w,y,-.5],[w,y,-.5],[w,y,.5],[-w,y,.5]]
}))(stone)
// 111 is quite plain. Next door the key descends through the architrave
// and the deep cornice wraps the whole projection below a lead crest.
function pembrokeBay(front,number,x,wall,tall){
  const id='bay-'+number,width=2.61,base=-.62
  const plain=number===111,keyed=number>=113
  const top=tall?8.44:keyed?3.37:plain?2.91:2.8
  const tiers=[{y:1.63,height:1.69}]
  if(tall)tiers.push({y:4.67,height:1.57},{y:7.37,height:1.43})
  const roof=number<111&&!tall?{y:2.88,ridge:[[-.45,3.38,0],[.45,3.38,0]],colour:bayDeck,
    lining:trim,out:.089,thickness:.077}:undefined
  front.aperture({x,width,base,top,part:id})
  front.bay({id,x,width,frontWidth:1.44,projection:.83,lights:1,
    tiers,base,top,plinth:wall,surround:tall?stock:plain?pale:stone,
    columns:plain?1:2,aperture:plain?1.03:1.117,returnAperture:.65,
    head:tall?undefined:plainBayHead(plain?pale:stone,top-2.475,plain?.014:.035),
    courses:tall?[2.91,5.9]:[],roof,
    compose(bay){
      const centre=bay.facets[1].plane
      if(number<111)airBrick(centre,0,.212)
      if(roof)bayEaves(face(front,x,0),bay,roof)
      if(keyed){
        centre.box(0,2.579,.024,.218,.286,.103,wedge)
        const arch=profile().projection(.034).fillet(.031).cavetto(.032,.048)
          .fillet(.019).projection(.041).fillet(.043).weather(.107,.019)
        bay.band(2.638,stone,arch.points)
        bay.band(2.832,pale,profile().ovolo(.043,.062).fillet(.018)
          .projection(.074).fillet(.066).weather(.117,.033).points)
        bay.band(3.235,stone,profile().projection(.03).cymaRecta(.039,.069)
          .fillet(.014).projection(.052).fillet(.032).weather(.121,.02).points)
      }
      if(plain||keyed)bay.band(top-.04,'#5d6265',[[0,0],[.069,0],[.082,.012],[.082,.058],[.072,.061],[0,.048]])
    }})
  front.block(x,.41,2.56,.82)
}

export function pembrokePairs(){
  for(const [i,[first,last,u,v,U,V,depth,eaves,wall]] of houses.entries()){
    const from=w(u,v),to=w(U,V),s=run(...from,...to),rise=depth*.27
    const {front,rear,ends}=streetRange({id:'cowley-road/'+(first===last?first:first+'-'+last),
      from,to,period:1905,source,inferred,depth,eaves,wall,gableEnds:sides,
      roof:{kind:'pitched',rise,cover:slate}},s)
    const single=first===last,span=single?s.w:s.w/2
    if(first===109)dress109(front,ends,depth,eaves)
    for(const k of single?[-1]:sides){
      const number=k<0?first:last,x=single?0:k*span/2
      const side=ends[k],tall=number===101
      const sill=gradedSill(side,k*1.41,1.02,.136)
      // Sink the casing flush with the jamb. At 107 and 109 these two
      // fanlights face each other across barely a metre of passage.
      const seat=-.112
      side.door({id:'entry',x:k*1.41,z:seat,width:1.02,height:2.1,sill,
        fanHeight:.42,fanlight:'square',paint:'#374138'})
      approach(side,{x:k*1.41,sill,stone,width:1.17,threshold:seat+.148,nose:.359})
      keyedHead(side,{x:k*1.41,top:sill+2.52,width:1.02,stone})
      side.opening({id:'stair',kind:'sash',x:-k*1.09,y:3.36,width:.84,height:1.37,lights:2,rows:2})
      pembrokeBay(front,number,x,wall,tall)
      for(const y of eaves>8?[4.67,7.37]:[4.57]){
        const light={kind:'sash',y,width:1.13,height:y>6?1.34:1.56,lights:2,rows:2}
        if(!tall){
          const upper=number===109&&y>6
          front.opening({...light,id:'chamber-'+number+'-'+y,x,
            width:upper?.89:light.width,lights:upper?3:2})
          if(!upper&&wall!==pale)keyedHead(front,{x,top:y+light.height/2,width:light.width,stone,flush:number===109})
        }
        rear.opening({...light,id:'back-'+number+'-'+y,x:-x})
      }
      const wing=-x+k*(span/2-1.12),d=number===101?4.05:2.96
      rear.box(wing,1.1,(d-.16)/2,2.21,3.64,d-.16,wall)
      rear.block(wing,d/2,2.21,d)
      rear.box(wing,3.11,d/2,2.32,.15,d+.23,slate,0,0,.16)
      const yard=rear.elevation('scullery-'+number,face(rear,wing,d),{base:-.72,top:2.92,width:2.21,wall,skin:true})
      yard.door({id:'yard',x:0,sill:gradedSill(yard,0,.88),width:.88,height:2.05,kind:'boarded',paint:'#524232'})
      rear.opening({id:'kitchen-'+number,x:-x-k*1.04,y:1.48,width:1,height:1.33,kind:'sash',lights:2,rows:2})
      const rail=span-1.18,z=1.62+(u-95)*.022
      const fence=face(front,x-k*.59,z)
      fence.box(0,.09,0,rail,.59,.21,wall)
      wallCoping(fence,{y:.385,length:rail,stone})
      gardenIron(fence,{bed:.484,top:1.142,width:rail,hand:k,leaf:1.078})
      fence.obstacle(0,0,rail,.21)
      // Side entrances turn off the passage. Keep both sides of the
      // passage clear where the two flights face one another.
      const gate=x+k*(span/2-.59),end=k*s.w/2,level=groundLevel(front,gate,z)
      const next=houses[i+k],gap=next?(k<0?u-next[4]:next[2]-U):2.2
      const half=gap/2,centre=end+k*half/2,turn=1.078
      front.box(gate,level-.056,(z+turn)/2,1.076,.158,z-turn,stone)
      front.box(end+k*(half-1.128)/2,level-.056,turn/2,half+1.128,.158,turn,stone)
      const length=depth/2+1.41,fall=level-groundLevel(front,centre,-length)
      front.box(centre,level-fall/2-.056,-length/2,half,.158,Math.hypot(length,fall),stone,0,0,-Math.atan2(fall,length))
    }
    const lip=eaves-.033
    for(const f of [front,rear])eavesGutter(f,f.w,lip)
    const outlet=single?-s.w/2+.207:0
    fallPipe(front,outlet,lip,groundLevel(front,outlet),.162,single?.14:.104)
    fallPipe(rear,-outlet,lip,groundLevel(rear,-outlet))
    stack(s,single?s.w/2-.68:0,eaves+rise-.27,-depth/2,single?3:4,red)
  }
}

// OS school outline, Princes Street. April 2021 Street View at
// (1741.81,738.84) for the high segmental head, steep tile roof and
// open bellcote. Shorter classroom wing and earlier glazing inferred.
export function princesSchool(){
  const from=w(164,-2.2),to=w(164,-25),s=run(...from,...to)
  const depth=10.23,eaves=5.2,rise=4.28
  const {front,ends}=streetRange({id:'cowley-road/princes-school',period:1905,from,to,
    depth,eaves,wall:red,roof:{kind:'pitched',rise,cover:'#984e38'},gableEnds:sides,
    source:'Headington 25-inch. Princes Street Street View April 2021 and Cowley Road July 2026.',
    inferred:'Classroom bays, north gable, roof section and joinery.'},s)
  for(let j=0;j<5;j++){
    const x=(j-2)*4.41
    front.opening({id:'class-'+j,kind:'segmental',x,y:2.98,width:2.49,height:3.24,lights:3,rows:6,rise:.48})
    front.box(x-2.19,1.86,.22,.52,4.81,.53,red)
  }
  const end=ends[-1]
  for(const k of sides){
    end.opening({id:'room-'+k,kind:'segmental',x:k*2.29,y:2.89,width:2.88,height:3.36,lights:4,rows:6,rise:.43})
    end.beam(k*depth/2,eaves,.07,0,eaves+rise,.07,.21,red)
  }
  end.opening({id:'loft',kind:'segmental',x:0,y:6.66,width:.85,height:1.22,lights:2,rise:.42})
  const bell=face(s,-5.7,-depth/2,pi/4)
  bell.box(0,9.06,0,1.41,2.13,1.41,red)
  for(const k of sides)for(const l of sides)bell.box(k*.51,10.79,l*.51,.126,1.38,.126,trim)
  bell.cyl(0,10.84,0,.14,.29,.52,iron,8)
  bell.cyl(0,12.19,0,.044,1.19,1.71,slate,4,0,0,pi/4)
}
