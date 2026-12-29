import {run,face,pi,sides,gradedSill,groundLevel,slate,stack,brickHead,pitch} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {gardenIron} from '../../architecture/railings.js'
import {airBrick,approach,pairedHead,plainBayHead,sashDressings,wallCoping} from '../../architecture/masonry/terraceMasonry.js'
import {brickPanel,brickFace} from '../../architecture/masonry/brickwork.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {bayDeck,bayEaves,bayOutlet} from '../../architecture/roofs/bayEaves.js'
import {facingDepth} from '../../core/facade.js'
import {crossGable} from '../../architecture/gable.js'
import {shrub} from '../../landscape/trees.js'

// 1914. OS 25-inch, Osney inset SP 499 061–500 062. City Engineers
// Deposited Estate Plans 2 and 30 (Woolley & Smith, Kingerlee 150,
// pp 26–28) set out the sales, not the limit of actual building.
const red='#a4563c',clay='#994b38',buff='#b19768',pale='#ddc9a2'
const white='#e8deca',paint=['#31463f','#493029']
const stone=material('ashlar',pale),paleStone=material('ashlar',white),backBrick=material('brick','#a46247')
function window(f,id,x,y,width,height,lights=1,sill=stone){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:2,sill})
}

function fence(a,b){
  const f=run(...a,...b)
  f.box(0,.39,0,f.w,1.58,.13,'#745940')
  f.box(0,1.19,0,f.w,.06,.17,'#605040')
  f.block(0,0,f.w,.13,false)
}

// Two kitchens share one transverse roof. Split the core at the
// outside walls so both yard doorways open down the side of the wing.
function kitchens(f,model,id,axis,span,d,length,pair,tall){
  const w=Math.min(2.49,span*.52),width=pair?2*w:w
  const h=tall?5.37:5.04,rise=width*.325
  const g=face(f,axis,-d-length/2),skin=facingDepth
  g.box(0,(h-.94)/2,skin/2,width-2*skin,h+.94,length-skin,backBrick)
  g.block(0,0,width,length)
  pitch(face(g,0,0,pi/2),0,h,0,length,width,rise,slate,backBrick)
  const leaf=(name,plane,w)=>model.elevation(id+'-'+name,plane,{width:w,base:-.94,top:h,wall:backBrick,skin:true})
  const end=leaf('end',face(g,0,-length/2,pi),width)
  for(const k of pair?sides:[0]){
    window(end,'kitchen-'+k,k*w/2,1.45,.97,1.29,2)
    window(end,'room-'+k,k*w/2,h-1.19,.96,1.27,2)
  }
  for(const k of sides){
    const side=leaf(k<0?'left':'right',face(g,k*width/2,0,k*pi/2),length)
    if(pair||k<0){
      const x=k*(length/2-.77)
      side.door({id:'yard',x,width:.84,sill:gradedSill(side,x,.94,.12),height:1.97,kind:'boarded',paint:paint[0]})
      side.opening({id:'sink',x:-x,y:1.54,width:1.07,height:1.08,kind:'casement',lights:2,rows:2})
      window(side,'landing',-.32*k,h-1.23,.78,1.21)
    }
    const outlet=k*(length/2-.15)
    eavesGutter(side,length,h-.033)
    fallPipe(side,outlet,h-.033,groundLevel(side,outlet))
  }
}

function garden(f,entry,x,w,k,g,wall,rails,sill){
  const y=groundLevel(f,x,g),gate=1.48,m=x-k*gate/2,L=w-gate
  f.box(m,y-.145,g/2,L,.36,g,'#707446')
  approach(f,{x:entry,width:1.12,sill,threshold:-.245,stone,gate:g,level:groundLevel(f,entry,g)})
  f.box(m,y+.18,g,L,.91,.215,wall)
  wallCoping(f,{x:m,y:y+.635,z:g,length:L+.015})
  f.block(m,g,L,.243,false)
  if(rails)gardenIron(f,{x:m,z:g,base:y,bed:y+.748,top:y+1.235,width:L,hand:k,leaf:1.28})
}

function division(f,edge,g,wall){
  const y=groundLevel(f,edge,g)
  f.box(edge,y+.144,g/2,.127,.85,g,wall)
  wallCoping(face(f,edge,g/2,pi/2),{y:y+.569,length:g,round:true})
  f.block(edge,g/2,.127,g,false)
}

// Carry the bed joint round the mitres. Divide each facet between
// whole and half bricks to avoid a finger-width slip on the last arris.
// Two courses leave room for the cast grille under the centre light.
function facingBricks(f,panels,colour){
  const a=reliefColour(colour,'brick'),b=a.clone().multiplyScalar(.82)
  for(const [width,{vent,positions}] of panels)repeatRelief(f,positions,g=>{
    const draw=mouldings(g),n=Math.round(width/.114),pitch=width/n
    const at=i=>(i-n/2)*pitch
    for(let row=0;row<12;row++){
      const clear=vent&&(row===5||row===6)
      const low=row*.076+.004,high=low+.068
      function lay(i,j){
        const l=at(i)+.004,r=at(j)-.004
        const face=z=>[[l,low,z],[r,low,z],[r,high,z],[l,high,z]]
        brickFace(draw,(row+i)%5?a:b,face(.005),face(0))
      }
      let units=row%2?2:1
      for(let i=0;i<n;){
        const j=Math.min(n,i+units)
        if(!clear||j<=n/2-1||i>=n/2+1)lay(i,j)
        else if(i<n/2-1)lay(i,n/2-1)
        else if(j>n/2+1)lay(n/2+1,j)
        i=j
        units=3-units
      }
    }
  })
}

function terrace(id,from,to,n,colour,gardenDepth,boundary,type){
  const ferry=type==='ferry',henry=type==='henry',parade=type==='parade'||type==='gabled'
  const roadside=parade||henry
  const d=ferry?9.03:roadside?8.76:7.43,eaves=ferry?5.63:roadside?6.34:5.73
  const f=run(...from,...to),w=f.w/n,wall=material('brick',colour)
  const rise=ferry?2.44:roadside?2.78:2.31
  const {model,front,rear}=streetRange({id,period:1914,storeys:2,
    source:henry?'OS SP 500 062. Street View July 2014 from Henry Road, west gable and low square bays.':parade?'POX0146376, 1910–20 from Helen Road. OS 25-inch SP 499 062. Street View September 2024 and May 2019.':'OS 25-inch Osney inset SP 499 061. Kingerlee 150 pp 26–28. Street View Ferry Hinksey March 2026, Hill View and Oatlands July 2023, Alexandra June 2022.',
    inferred:'Rear joinery, original pane divisions, brick and paint colours, planting, exact wing and railing heights. Coping sections, quarry tile layout and drainage fittings reconstructed from surviving examples.',
    depth:d,eaves,wall,frontDepth:.49,roof:{type:'pitched',rise,cover:slate}},f)
  const lip=eaves-.033
  const aprons=new Map(),reveals=[]
  for(const g of [front,rear])eavesGutter(g,f.w,lip)
  for(let i=0;i<=n;i++){
    const l=(i-n/2)*w
    division(f,l,gardenDepth,wall)
    if(i===n||i%2===0)fence(f.point(l,-d),boundary(i,f,w))
    if(i===n)break
    const key='house-'+(i+1),x=l+w/2,k=i%2?-1:1
    const entry=x+k*(w/2-.76),u=x-k*.716
    const sill=gradedSill(f,entry,1.12,.161)
    const bayWidth=Math.min(roadside?2.95:2.62,w-1.76)
    // On Alexandra the widest stone is over the pair of front doors.
    // Its top bed meets both bays. One uninterrupted light over each leaf.
    const top=roadside?2.8:ferry?2.62:2.47
    front.door({id:key+'-door',x:entry,z:-.393,sill,width:1.04,height:top-sill-.36,
      fanlight:ferry?'round':roadside?'square':'plain',fanHeight:.36,trim:white,paint:paint[i%2]})
    if(ferry)brickHead(front,entry,top,1.04,'#ae7651')
    else pairedHead(front,{x:entry,top,stone,hand:k,toBay:Math.abs(entry-u)-bayWidth/2})
    if(!ferry)for(const side of sides){
      const y=top-.16-15*.076
      front.box(entry+side*.521,y,-.172,.005,30*.076,.342,'#907b6b')
      reveals.push({x:entry+side*.5185,y:y-15*.076,z:-.172,yaw:-side*pi/2})
    }
    if(ferry&&i<2){
      window(front,key+'-room',u,1.61,1.65,1.56,2)
      brickHead(front,u,2.39,1.65)
    }else if(parade){
      roadsideBay(front,key,u,bayWidth,wall,type==='gabled')
    }else{
      const base=-.27,projection=.917
      const roof=henry?undefined:{out:.102,y:2.739,ridge:[[-.61,3.317,0],[.61,3.317,0]],colour:bayDeck,lining:white}
      front.aperture({x:u,width:bayWidth,base,top:2.66,part:key+'-bay'})
      front.bay({id:key+'-bay',x:u,width:bayWidth,frontWidth:henry?bayWidth:1.39,projection,lights:henry?3:1,columns:henry?1:2,
        base,top:2.66,plinth:'#907b6b',surround:white,trim:white,y:1.62,height:1.62,roof,
        head:henry?undefined:plainBayHead(paleStone,.23),
        compose(bay){
          for(const [i,{width,plane}] of bay.facets.entries()){
            const [x,z]=plane.point(0,0)
            if(!aprons.has(width))aprons.set(width,{vent:i===1,positions:[]})
            aprons.get(width).positions.push({x:x+u,y:.7-12*.076,z,yaw:plane.yaw-front.yaw})
          }
          airBrick(bay.facets[1].plane,0,.244)
          if(roof)bayEaves(face(front,u,0),bay,roof)
        }})
      f.block(u,projection/2,bayWidth,projection,false)
    }
    if(ferry){
      window(front,key+'-chamber',u,4.21,1.15,1.49,2)
      window(front,key+'-landing',entry,4.21,.725,1.45)
      for(const [v,width] of [[entry,.725],[u,1.15]])brickHead(front,v,4.96,width,'#a56140')
    }else if(type==='triple'){
      // The two thin stone uprights are planted on a continuous sill.
      window(front,key+'-middle',u,4.27,1.03,1.54,2,false)
      for(const side of sides)window(front,key+'-side-'+side,u+side*.852,4.27,.482,1.54,1,false)
      sashDressings(front,{x:u,base:3.5,top:5.04,width:2.186,stone,
        mullions:sides.map(k=>[u+k*.563,.096])})
    }else if(!parade){
      for(const [name,v] of [['chamber',u],['landing',entry]]){
        window(front,key+'-'+name,v,4.27,1.025,1.5,2,false)
        sashDressings(front,{x:v,base:3.52,top:5.02,width:1.025,stone})
      }
    }
    garden(f,entry,x,w,k,gardenDepth,wall,roadside,sill)
    // Low planting against the side wall leaves the passage, ventilation
    // grille and lower lights clear. Individual gardens are conjectural.
    if(!roadside&&i%3!==0){
      const bed=x-k*(w/2-.56)
      shrub(f,bed,gardenDepth*.57,k>0?.91:1.14,{level:true})
      if(i%3===1)shrub(f,bed+k*.44,gardenDepth-.46,.62,{level:true})
    }
    const back=x-k*w*.26
    for(const y of [1.56,4.16])window(rear,key+'-back-'+y,-back,y,1.06,1.38,2)
    f.box(back,-.102,-d-2.72,w*.46,.32,5.44,'#948371')
    if(k===1){
      const pair=i+1<n,length=ferry?5.05:parade?4.69:4.75
      const axis=pair?l+w:l+w-Math.min(2.49,w*.52)/2
      kitchens(f,model,key,axis,w,d,length,pair,!ferry)
      if(pair)fence(f.point(axis,-d-length),boundary(i+1,f,w))
      const flue=ferry?axis:l+(i?0:.41)
      stack(face(f,flue,-d/2,pi/2),0,eaves+rise-.27,0,4,clay)
      const outlet=i?l:l+.11
      fallPipe(front,outlet,lip,groundLevel(front,outlet))
      fallPipe(rear,-outlet,lip,groundLevel(rear,-outlet))
      if(i&&!roadside&&(!ferry||i>=4))bayOutlet(front,l,2.721,w-1.432-bayWidth)
      if(i+2>=n&&pair&&!ferry)stack(face(f,f.w/2-.41,-d/2,pi/2),0,eaves+rise-.27,0,2,clay)
    }
  }
  facingBricks(front,aprons,colour)
  if(reveals.length)repeatRelief(front,reveals,g=>{
    brickPanel(g,{width:.342,rows:30,surface:true,positions:[{x:0,y:0}],
      pattern:['Aa','aA'],palette:{a:colour}})
  })
  if(parade)front.course({y:3.149,height:.18,depth:.113,material:stone})
  front.course({y:.213,height:.33,depth:.077,material:material('brick','#75432f')})
}

// Six plots on the west side of Ferry Hinksey. The south pair has
// been altered. Keep the four northern canted bays. The gate and
// boarded shed opposite are visible in POX0102638 (24 March 1913).
export function ferryTerrace(){
  terrace('new-botley/ferry-hinksey',[-940.7,350.96],[-937.84,324.6],6,'#ac895d',2.47,
    line(6,-964.1,349.1,-961.04,322.22),'ferry')
}

// POX0146376 shows the pale posts continuing through both tiers,
// with broad brick aprons between them, contrary to the plain attic
// dormer suggested by the roof plan. Stop the gables short of the ridge.
function roadsideBay(f,key,u,w,wall,gabled){
  const top=gabled?7.945:5.83,projection=1.034,base=-.32
  const tiers=[{y:1.76,height:1.85},{y:4.58,height:1.9}]
  if(gabled)tiers.push({y:6.94,height:1.51})
  f.aperture({x:u,width:w,base,top:Math.min(top,5.86),part:key+'-bay'})
  f.bay({id:key+'-bay',x:u,width:w,frontWidth:gabled?1.82:1.49,projection,
    lights:gabled?2:1,columns:gabled?1:2,tiers,base,top,plinth:wall,
    surround:pale,trim:white,courses:gabled?[.52,3.12,5.84]:[.52,3.12]})
  f.block(u,projection/2,w,projection,false)
  if(!gabled)return
  const head=crossGable(f,key+'-gable',{x:u,z:1.14,width:w+.14,depth:5.52,
    eaves:top,rise:1.32,wall,cover:slate,coping:'#594537'})
  f.gable(u,top,-4.32,.127,1.32,w+.14,wall,pi/2)
  head.box(0,top+.094,.03,w+.16,.146,.144,'#765038')
  for(const k of sides){
    f.box(u+k*(w/2-.056),7.13,-.821,.112,1.63,3.59,wall)
    f.beam(u+k*w/2,top+.12,1.22,u,top+1.28,1.22,.072,white)
  }
}

function line(n,a,b,A,B){
  return i=>[a+(A-a)*i/n,b+(B-b)*i/n]
}

// The 1901 layout is not the 1937 build-out. Keep the southern field,
// the seven plots before the kink, and both offsets east of Alexandra.
export function oatlandsMeadow(){
  terrace('new-botley/oatlands-west',[-1120.1,383.7],[-1117.6,328.4],12,red,2.14,line(12,-1142.3,382.4,-1138.9,327.1),'double')
  terrace('new-botley/oatlands-east',[-1103.4,330],[-1106.3,394.1],14,red,2.16,line(14,-1080.3,330.4,-1083.2,395.2),'double')
  terrace('new-botley/alexandra-head',[-1058.5,364.5],[-1057.1,331],7,clay,2.46,line(7,-1081.9,363.2,-1080.3,330.4),'double')
  terrace('new-botley/alexandra-west',[-1062.3,449.4],[-1059.5,384],14,red,2.64,line(14,-1085,448.5,-1082.6,383),'double')
  terrace('new-botley/alexandra-east',[-1040.5,329.4],[-1044.8,415.5],19,red,1.97,line(19,-1019.4,330.6,-1026.1,417.3),'triple')
  terrace('new-botley/alexandra-end',[-1045.7,434.6],[-1046.5,452.2],4,red,2.09,line(4,-1028.6,435.3,-1031.1,453.1),'triple')
}

// Hill View predates the Oatlands layout (Kingerlee 150 p 26, first
// plots acquired 1896). The six Ferry Hinksey gardens bite a rectangle
// out of the longer east plots. No divisions across their kitchens.
export function hillViewRoad(){
  terrace('new-botley/hill-west',[-1003.64,397.26],[-998.4,327.2],15,clay,2.19,line(15,-1024.4,396.7,-1019.4,330.6),'triple')
  terrace('new-botley/hill-west-bend',[-1013.25,453.7],[-1003.7,398],12,red,2.12,line(12,-1031.1,453.1,-1024.4,396.7),'double')
  const short=line(5,-961.04,322.22,-964.1,349.1),long=line(9,-940.75,353.1,-947.1,401.7)
  terrace('new-botley/hill-east',[-983.1,325.8],[-987.9,398.8],14,red,2.24,
    i=>i<5?short(i):long(i-5),'double')
  terrace('new-botley/hill-east-bend',[-987.9,398.8],[-997.7,455.4],11,clay,2.11,line(11,-947.1,401.7,-967.3,456.2),'double')
  fence(short(0),short(5))
  fence(long(0),long(9))
}

// Front boundaries and rear lanes on SP 499 062. The eastern group
// has a lower roof than the three-tier bays either side of the mission.
export function botleyRoadParade(){
  const rear=depth=>(i,f,w)=>f.point(i*w-f.w/2,-8.76-depth)
  terrace('new-botley/binsey-parade',[-1077.29,283.19],[-1063.13,283.41],3,red,2.28,rear(13.76),'gabled')
  terrace('new-botley/helen-parade',[-1034.59,282.16],[-992.95,281.73],8,buff,3.15,rear(14.57),'gabled')
  terrace('new-botley/henry-parade',[-974.97,281.03],[-949.98,280.31],5,buff,2.4,rear(11),'henry')
  terrace('new-botley/alexandra-parade',[-1054.46,304.21],[-1080.92,303.23],5,buff,2.56,rear(9.37),'gabled')
  terrace('new-botley/hill-parade',[-1003.48,302.09],[-1041.17,303.81],8,buff,2.56,rear(10.84),'parade')
  terrace('new-botley/ferry-parade',[-934.28,299.32],[-982.46,301.55],10,'#b49b71',2.56,rear(10.84),'parade')
}
