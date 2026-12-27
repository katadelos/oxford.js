import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,iron,pi,run,sides,slate,stack,trim} from '../../architecture/range.js'
import {cowleyWest as w} from '../../survey/eastStreetSurvey.js'

const red=material('brick','#99513e'),stock=material('brick','#ba9768')
const pale=material('render','#d9ceb5'),stone=material('ashlar','#d7c29a')
const source='OS 25-inch Headington SP5206. Oxford History north-east renumbering, 1891/93. Street View July 2026 from Pembroke Street to Princes Street.'
const inferred='Pre-shop ground floors, roof heights, side doors, sash bars, colours and service yards.'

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

export function pembrokePairs(){
  for(const [i,[first,last,u,v,U,V,depth,eaves,wall]] of houses.entries()){
    const from=w(u,v),to=w(U,V),s=run(...from,...to),rise=depth*.27
    const {front,rear,ends}=streetRange({id:'cowley-road/'+(first===last?first:first+'-'+last),
      from,to,period:1905,source,inferred,depth,eaves,wall,gableEnds:sides,
      roof:{kind:'pitched',rise,cover:slate}},s)
    const single=first===last,span=single?s.w:s.w/2
    for(const k of single?[-1]:sides){
      const number=k<0?first:last,x=single?0:k*span/2
      const side=ends[k],tall=number===101
      const sill=gradedSill(side,k*1.41,1.02,.136)
      side.door({id:'entry',x:k*1.41,width:1.02,height:2.1,sill,
        fanHeight:.42,fanlight:'square',paint:'#374138'})
      side.box(k*1.41,sill-.105,.174,1.17,.191,.373,stone)
      side.box(k*1.41,sill+2.63,.053,1.34,.209,.18,stone)
      side.opening({id:'stair',kind:'sash',x:-k*1.09,y:3.36,width:.84,height:1.37,lights:2,rows:2})
      const tiers=[{y:1.63,height:1.69}]
      if(tall)tiers.push({y:4.67,height:1.57},{y:7.37,height:1.43})
      front.bay({id:'bay-'+number,x,width:2.61,frontWidth:1.44,projection:.83,lights:1,
        tiers,base:-.62,top:tall?8.44:2.88,plinth:wall.tint,surround:tall?stock:stone,
        courses:tall?[2.91,5.9]:[],
        roof:tall?undefined:{ridge:[[-.45,3.38,0],[.45,3.38,0]],colour:slate,out:.089,thickness:.077}})
      front.block(x,.41,2.56,.82)
      for(const y of eaves>8?[4.67,7.37]:[4.57]){
        const light={kind:'sash',y,width:1.13,height:y>6?1.34:1.56,lights:2,rows:2}
        if(!tall)front.opening({...light,id:'chamber-'+number+'-'+y,x})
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
      fence.box(0,.42,0,rail,.09,.27,stone)
      fence.box(0,.99,0,rail,.044,.05,iron)
      for(let j=0;j<=Math.floor(rail/.15);j++)fence.box(j*.15-rail/2,.79,0,.025,.68,.025,iron)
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
      front.box(gate-k*.659,.489,z,.108,1.186,.102,iron)
      const down=end-k*.144
      front.box(down,eaves/2,.109,.081,eaves,.087,iron)
      front.beam(down,.176,.109,down,.097,.269,.083,iron)
    }
    for(const f of [front,rear])f.box(0,eaves-.091,.09,f.w,.142,.189,iron)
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
