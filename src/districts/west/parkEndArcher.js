import {tradePrint} from '../../architecture/tradePrint.js'
import {shopCase,shoulder,shopPlinth} from '../../architecture/shopCase.js'
import {castEaves,drip} from '../../architecture/industrialCourt.js'
import {pipeSocket} from '../../architecture/roofs/eavesIron.js'
import * as T from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {wallInfill} from '../../architecture/gable.js'
import {arch,face,gradedSill,iron,pi,pitch,run,sides,slate,trim} from '../../architecture/range.js'
import {ironwork} from '../../architecture/railings.js'
import {industrialRange} from '../../architecture/industrial.js'
import {retain} from '../../core/placement.js'
import {cartTrack} from './parkEndEagle.js'
import {facingDepth} from '../../core/facade.js'

const red=material('brick','#904432'),dress=material('ashlar','#d3bd96'),teak='#503025'
const source='Archer Cowley invoice 1905 (phils-pba-hstry.com/1905-acco-invoice.jpg), CEDBP 87 NS, 7 Aug 1901 (Woolley plates 10–11), POX0071184, POX0071228, POX0081074.'

// The billhead puts a semicircle on the top ledge. Below it the rake
// turns sharply back up at the neck. Carry both arrises across in brick.
function crest(host,x,span,large){
  const f=retain(host,'parapet')
  const a=span/2,b=a*.36,r=large?1.25:.42
  const top=large?14.49:13.21
  const side=[[a,11.94],[a,12.24],[a-.23,12.24],[b+.51,top-.42],
    [b+.22,top-.35],[b+.058,top-.19],[b,top],[b+.08,top],[b+.08,top+.096],[r,top+.096]]
  const edge=side.concat(Array.from({length:11},(_,j)=>{
    const t=(j+1)*pi/12
    return [r*Math.cos(t),top+.096+r*.8*Math.sin(t)]
  }),[...side].reverse().map(([u,v])=>[-u,v]))
  const path=new T.Shape(edge.map(([u,v])=>new T.Vector2(x+u,v)))
  const {vertices,pose}=wallInfill(f,red)
  const g=new T.ExtrudeGeometry(path,{depth:.48,bevelEnabled:false})
  g.translate(0,0,-.385).applyMatrix4(pose)
  vertices.push(...g.attributes.position.array)
  for(let i=1;i<edge.length;i++){
    const [u,y]=edge[i-1],[v,h]=edge[i]
    f.beam(x+u,y,.103,x+v,h,.103,.124,'#8b523e')
  }
  if(large){
    f.box(x,top-.21,.098,3.28,.333,.141,dress)
    f.box(x,top+.073,.081,3.79,.107,.341,dress)
    f.box(x,top+.61,.121,.162,1.18,.149,dress)
    f.ball(x,top+1.24,.056,.148,.167,.148,red)
  }
}

function pavilion(f,x,id){
  const keys=retain(f,'pavilion-'+id)
  for(let j=-1;j<=1;j++){
    const u=x+2.74*j,h=j?2.47:3.16
    f.opening({id:id+'-lower-'+j,x:u,y:6.09,width:2.16,height:2.21,kind:'square',lights:2,rows:4,bars:0,trim:dress})
    f.box(u,7.32,.051,2.54,.237,.215,dress)
    if(j)arch(keys,u,7.432,.364,.236,.041,.113,dress)
    else for(const k of sides)f.beam(u,7.75,.068,u+k*.637,7.46,.068,.111,dress)
    const spring=8.33+h-1.09
    f.opening({id:id+'-head-'+j,x:u,y:8.33+h/2,width:2.18,height:h,kind:'segmental',
      lights:2,rows:5,bars:0,rise:1.09,trim:dress})
    arch(keys,u,spring,1.204,1.204,.056,.16,'#713a30')
    if(id==='west')f.box(u,spring,.009,2.17,.115,.138,dress)
    for(const m of [-2,-1,0,1,2]){
      const t=m*pi/6
      keys.box(u+1.222*Math.sin(t),spring+1.222*Math.cos(t),.091,.149,m?.223:.36,.216,dress,0,-t)
    }
  }
  for(const k of [-1.5,-.5,.5,1.5]){
    const u=x+k*2.74
    f.box(u,8.36,.063,.342,7.58,.199,red)
    f.box(u,9.71,.099,.423,.166,.255,dress)
  }
  crest(f,x,8.77,true)
}

// Street View -215.35,237.87, March 2026, looking SW. Count 2, 3,
// 2 under the small gables, one door centred on the middle bay. The
// slender ironwork shoulders are sprung below the fillets at the tops
// of the posts. The four wide piers run up from the red stall riser.
// Project that rhythm back under the 1905 fascia. West pavilion and
// stock interpreted from the firm's removal and furnishing business.
function showrooms(shop,w){
  const white='#cec7ad',post='#b5ad95',a=-w/2,b=a+9.45
  const east=shopCase(shop,'showcase-0',(a+b)/2,9.45,{tint:white,rail:3.191,top:3.734,
    depth:.432,lining:'#776555'})
  const {light,f,pier,head}=east
  // Continuous fanlight rail only above the actual door. The other
  // six panes are single sheets down to a low, stone-capped wall.
  for(const u of [-4.579,-1.539,1.539,4.579])pier(u,.362,white,shopPlinth)
  for(const k of sides){
    const u=k*3.054
    light(u-1.34,u+1.34,[u],{sill:.428,bar:.06,frame:white,
      foot:true,stall:shopPlinth})
    light(k===-1?-1.356:.596,k===-1?-.596:1.356,[],{sill:.428,
      bar:.062,frame:white,foot:true,stall:shopPlinth})
    for(const j of sides){
      const x=k*1.534+j*.105
      for(let i=0;i<4;i++)f.box(x+i*.037*j,3.454,.497,.016,.304,.01,post)
    }
  }
  east.entry(-.596,.596,{finish:post,height:2.117})
  for(const [i,[left,right]] of [[-4.394,-3.054],[-3.054,-1.714],[-1.356,-.596],
    [-.596,.596],[.596,1.356],[1.714,3.054],[3.054,4.394]].entries()){
    shoulder(f,left,right,2.995,.478,white,.431,(right-left)*.511)
    if(i===3)continue
    const x=(left+right)/2
    for(const y of [.591,2.554])f.box(left,y,.472,.087,.048,.121,white)
    f.box(x,3.099,.441,.021,.188,.049,post)
  }
  // Shallow sample frames and protective packing. The coloured
  // landscape is illustrative, without a customer or destination.
  for(const k of sides){
    const x=k*3.054
    for(const [j,v] of [.516,.773,1.03].entries()){
      const width=[1.646,1.212,1.443][j],u=x+k*[.124,.287,-.088][j]
      f.box(u,v+.062,.235,width,.212,.268,'#997546')
      for(const t of sides){
        f.box(u,v+.062+t*.094,.374,width,.019,.021,'#b59766')
        f.box(u+t*(width/2-.13),v+.062,.381,.031,.209,.021,teak)
      }
    }
    for(const v of [1.743,2.269]){
      const u=x+(v>2?.564:-.561)
      f.box(u,v,.174,.891,.582,.047,'#8c6b42')
      f.box(u,v,.194,.851,.533,.02,'#e8dfc4')
      tradePrint(east.plane,'landscape',u,v,.209,.771,.46,(k>0?2:0)+(v>2?1:0))
      for(const t of sides)f.beam(u+t*.312,v+.283,.168,u,v+.486,.121,.008,teak)
    }
  }
  head(-4.725,4.725,'',white)
  const width=w-9.45,c=width/2-.181
  const west=shopCase(shop,'showcase-1',b+width/2,width,{tint:'#756249',
    top:3.734,rail:3.156,depth:.673,lining:'#4e3627'})
  west.head(-width/2,width/2,'')
  for(const k of sides)west.pier(k*(width/2-.14),.263,dress,red)
  west.light(-c,-1.721,[-3.528],{sill:.541,stall:shopPlinth,foot:true,
    transom:2.697,steps:5,trade:'trunks',shelves:[.587,1.284],spacing:.734})
  west.entry(-1.721,.092,{paired:true,fan:'diagonal',height:2.453})
  west.light(.092,c,[1.706,3.256],{sill:.541,stall:shopPlinth,foot:true,
    transom:2.697,steps:5,trade:'chair',shelves:[.587],spacing:.897})
}

// The same four open webs as the jamb piers. Full-width flanges,
// web stiffeners over their bearings and a separate soffit of narrow
// boards. The working drawings do not resolve the underside. Rivets,
// lacing and the seats on the brick piers are reconstructions.
function carriageSoffit(host,gate,w,depth){
  const f=retain(face(host,gate,0),'carriage-beams',380)
  const n=Math.ceil(w/.153)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),4.221,-depth/2,w/n-.003,.066,depth,'#866447')
  for(const z of [-.331,-3.46,-7.18,-10.9]){
    f.box(0,4.032,z,w+.141,.33,.017,iron)
    for(const k of sides){
      f.box(0,4.032+k*.164,z,w+.161,.026,.236,iron)
      for(let j=-8;j<=8;j++)f.cyl(j*.296,3.852,z+k*.075,.011,.014,.017,iron,10)
      const u=k*(w/2-.086)
      f.box(u,3.823,z,.281,.064,.324,iron)
      f.box(u,3.687,z,.264,.204,.307,dress)
      for(const t of [-1,1]){
        const x=u-k*.104
        f.box(x,4.032,z+t*.056,.022,.319,.108,iron)
        f.box(x-k*.042,4.032,z+t*.017,.108,.319,.023,iron)
        for(const y of [3.938,4.036,4.129])
          f.cyl(x-k*.059,y,z+t*.036,.014,.014,.016,iron,10,0,pi/2)
      }
    }
  }
}

export function archer(){
  // OS city sheet, western reveal on Park End Place. The 1901 roof truss
  // matches the surviving section (EA 1 m, ridge 14.97, north pitch 27°).
  // The 1905 billhead shows two triplets enclosing three small gables.
  const f=run(-204.29,246.68,-232.46,248.76),width=f.w,depth=11.37,eaves=12,rise=2.97
  const model=building(f,{id:'park-end/depository',period:1907,width,depth,eaves,wall:red,
    roof:{kind:'pitched',rise,cover:slate},source,
    inferred:'Ground shop arrangement follows the invoice. Yard door spacing, west office finish and gate position inferred. Later extensions omitted.'})
  const rear=face(f,0,-depth,pi),base=4.26,gate=-8.21,clear=5.46
  f.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,red)
  pitch(f,0,eaves,-depth/2,width,depth,rise,slate,red)
  const front=model.elevation('front',f,{base,skin:true})
  const back=model.elevation('rear',rear,{base,skin:true})
  cartTrack(f,gate,-.2,16,clear-.25)
  model.part('cart-way',{kind:'passage',x:gate,y:base/2,width:clear,height:base})
  for(const k of sides){
    const wing=width/2-k*gate-clear/2,x=k*(width-wing)/2
    f.box(x-k*facingDepth/2,(base-1.36)/2,-depth/2,wing-facingDepth,base+1.36,depth-2*facingDepth,red)
    f.block(x,-depth/2,wing,depth)
    const shop=model.elevation(k<0?'porter':'shops',face(f,x,0),{base:-1.36,top:base,width:wing,skin:true})
    if(k<0){
      shop.door({id:'office',x:0,width:1.59,height:2.67,paired:true,fanlight:'square',fanHeight:.66,paint:teak,sill:gradedSill(shop,0,1.59)})
    }else{
      showrooms(shop,wing)
    }
    const yard=model.elevation(k<0?'yard-east':'yard-west',face(rear,-x,0),{base:-1.36,top:base,width:wing,skin:true})
    const n=k<0?1:5
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*wing/n
      if(i===1||i===3)yard.opening({id:'room-'+i,x:u,y:2.2,width:2.14,height:2.36,kind:'segmental',lights:3,rows:5,trim:dress})
      else yard.door({id:'store-'+i,x:u,width:2.11,height:2.8,kind:'boarded',paired:true,paint:teak,
        fanlight:'square',fanHeight:.52,sill:gradedSill(yard,u,2.11)})
    }
    const side=model.elevation(k<0?'east':'office',face(f,k*width/2,-depth/2,k*pi/2),{base:-1.36,width:depth,skin:true})
    if(k===1){
      const u=-3.52
      side.opening({id:'office-plate',kind:'fixed',x:u,y:2.01,width:2.52,height:2.69,lights:1,rows:1})
      arch(side,u,1.7,1.23,1.38,-.018,.062,trim)
      for(const k of sides)side.box(u+k*1.23,1.18,-.018,.062,1.06,.072,trim)
      for(let i=0;i<4;i++)side.box(u,.222+i*.12,.037,2.83,.105,.163,'#8b4333')
      side.sign('OFFICE',u,1.28,-.072,1.57,.31,'#53564c','#d4c49b')
      side.door({id:'staff',x:.19,width:1.18,sill:gradedSill(side,.19,1.18),height:2.38,fanHeight:.55,fanlight:'square',paint:teak})
      for(const y of [2.05,6.09,9.7])for(const x of y===2.05?[3.69]:[-3.49,0,3.69])
        side.opening({id:'side-'+x+'-'+y,kind:'segmental',x,y,width:1.94,height:2.19,lights:2,rows:4,trim:dress})
      for(const y of [4.26,7.79])side.box(0,y,.042,depth,.172,.195,dress)
    }
    // Fold the iron leaves into the reveal. The left pavilion alone
    // carries storage over the carriageway, behind the continuous fascia.
    const post=gate+k*(clear/2-.071)
    ironwork(retain(f,'carriage-gates'),{x:post,z:-.34,width:clear/2,height:3.81,rails:[.19,1.13,2.53,3.57,3.76],fold:1})
    f.box(post,2.1,-.28,.211,4.32,.257,iron)
    f.box(post,.42,-.28,.321,.997,.373,iron)
    for(let j=0;j<3;j++)f.box(post,2.05,-3.46-j*3.72,.176,4.39,.214,red)
  }
  carriageSoffit(f,gate,clear,depth)
  front.box(0,4.025,.23,width,.628,.53,teak)
  front.sign('ARCHER, COWLEY & CO.',-9.36,4.037,.51,8.98,.572,teak,trim)
  front.sign('REMOVAL CONTRACTORS & WAREHOUSEMEN',4.61,4.037,.51,18.33,.572,teak,trim)
  for(const y of [4.44,7.93])front.box(0,y,.062,width+.13,.181,.368,dress)
  for(const y of [4.421,7.968])drip(front,0,y,.234,width+.163,dress)
  for(const x of [-4.733,4.733]){
    const pipe=retain(front,'gable-downpipes')
    pipe.cyl(x,8.047,.233,.061,.061,7.296,iron,16)
    for(const v of [4.51,6.032,7.894,9.534,11.647])pipeSocket(pipe,x,v,.233,.061,iron)
    pipe.box(x,11.737,.186,.319,.226,.327,iron)
    pipe.box(x,11.873,.193,.382,.055,.362,iron)
  }
  pavilion(front,-9.27,'east')
  pavilion(front,9.27,'west')
  for(let j=-1;j<=1;j++){
    const x=j*3.15
    for(const i of [-1,0,1]){
      const u=x+i*.781,w=i?.482:.927
      front.opening({id:'lower-'+j+'-'+i,x:u,y:6.09,width:w,height:2.21,kind:'fixed',lights:i?1:2,rows:5})
      const h=i?2.11:2.334
      front.opening({id:'head-'+j+'-'+i,x:u,y:8.33+h/2,width:w,height:h,kind:'segmental',rise:w/2,lights:i?1:2,rows:4,bars:0,trim:dress})
      front.box(u,8.33+h+.1,.05,.125,.236,.166,dress)
    }
    front.box(x,7.297,.041,2.41,.167,.217,dress)
    for(const k of sides){
      for(const [v,h,w] of [[6.09,2.32,.113],[5.064,.253,.149],[7.077,.179,.169],[6.951,.043,.135]]){
        front.box(x+k*.531,v,.066,w,h,.183,dress)
        front.box(x+k*.531,v,.157,w-.049,h,.024,dress)
      }
      const u=x+k*1.366
      front.box(u,8.132,.041,.258,7.261,.149,red)
      front.box(u,11.644,.089,.37,.138,.183,red)
      front.box(u,11.74,.117,.394,.077,.237,red)
    }
    crest(front,x,2.48,false)
  }
  for(let j=-4;j<=4;j++){
    const x=j*3.027
    for(const [level,y] of [6.17,9.79].entries())back.opening({id:'warehouse-'+j+'-'+level,kind:'fixed',
      x,y,width:2.09,height:level?1.34:1.94,lights:4,rows:level?3:4})
    if(j%3===0)castEaves(back,x+1.361,11.972,width/3,undefined,x)
  }
  const bay=industrialRange({id:'park-end/archer-store',period:1907,from:[-220.9,279.78],to:[-222.5,262.2],depth:7.18,
    levels:2,floor:3.82,bays:5,doors:[1],hoist:1,ends:[-1],segmental:true,graded:true,rise:2.28,
    wall:material('brick','#985a43'),source,inferred:'Rear store footprint from OS. Lifts and lighting inferred from use.'})
  bay.front.box(0,3.97,.057,bay.front.w,.17,.231,dress)
  // Parallel to the first store but shorter on the invoice side. Keep
  // the loading lane against its east wall in line with the gate. The
  // later surface height includes extensions absent from the valuation.
  const packing=industrialRange({id:'park-end/packing',period:1907,source,
    from:[-211.51,283.53],to:[-213.88,263.12],depth:5.63,levels:2,floor:3.57,bays:5,
    doors:[1,3],hoist:3,graded:true,rearBays:3,rearDoors:[],ends:[-1],segmental:1,
    rise:2.08,wall:red,inferred:'Narrow west alley, two working floors, jib and packing use.'})
  const roof=packing.front,station=roof.w/5
  // The projecting jib has its own boarded pentice above the hook.
  roof.box(station,7.87,.79,2.82,.117,2.72,slate,0,0,.105)
  for(const k of sides){
    roof.box(station+k*1.19,7.777,.79,.114,.16,2.72,teak,0,0,.105)
    roof.beam(station+k*1.19,7.09,.07,station+k*1.19,7.69,1.68,.143,teak)
  }
  // The last break in the yard turns diagonally against the plots
  // running north from St Thomas Street. Leave the splay clear.
  industrialRange({id:'park-end/yard-stores',period:1907,source,
    from:[-223.38,299.04],to:[-229.08,289.09],depth:8.21,levels:1,floor:3.71,bays:3,
    doors:[0,1],graded:true,rearBays:2,rearDoors:[],ends:[1],segmental:true,
    rise:2.85,wall:material('brick','#865141'),inferred:'OS splay and POX0081074. Estimated eaves and yard lighting.'})
}
