import {placed,retain} from '../core/placement.js'
import {streetRange} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {face,pitch,sides,pi,brickHead,gradedSill} from '../architecture/range.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {jointedArch,stoneBed} from '../architecture/masonry/jointedStone.js'
import {brickPanel} from '../architecture/masonry/brickwork.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {runMoulding} from '../architecture/geometry/moulding.js'
import {ivy} from '../landscape/shoots.js'
import {frontage,house,light,architrave,back,ledge,pier,gutter,lobby,iron,stone,dress,old,buff,red,
  putty,green,oak,lime,tiles,ridge,grey,fillet,cornice,keystone} from './streetFabric.js'

// The walk south from St Michael's. OS city plate SP 512 062, roof
// heights from the EA surface profile. Street View 2022-06 from
// 138.80,209.75; 142.99,218.85; 146.85,228.16; 153.99,247.05.
// A close-packed row of buff brick, stone mullions on the lower floor,
// paired shafts beside the upper sashes, pedimented roof lights. The
// vine is illustrative. Don't carry it across the openings or dormers.
const source='OS city plate SP 512 062; EA DSM; June 2022 obliques on New Inn Hall Street.'
const inferred='1909 interpretation. Distribution of rooms, yard windows, ivy and surviving joinery uncertain.'
const ends=[[141.43,207.76],[144.05,214.29],[146.48,220.5],[148.72,226.06],
  [150.41,230.52],[153.02,237.05],[156.49,245.54]]
const cream=material('brick','#b69975')
const chocolate=material('brick','#70483b')
function shell(s,n,id,depth,eaves,rise,wall,opts){
  return house(s,{id:'new-inn-hall/'+id,from:ends[n],to:ends[n+1],depth,eaves,rise,wall,
    period:1909,source,inferred,...opts})
}
function cellar(f,x,width){
  const g=retain(f,'basement')
  g.box(x,.38,.027,width,.438,.086,iron)
  for(let j=-3;j<=3;j++)g.box(x+j*width/7,.369,.079,.024,.417,.032,old)
  for(const k of sides)g.box(x+k*width/2,.366,.058,.068,.527,.104,old)
  ledge(f,x,.568,width+.225)
}
function lodgings(s,n,depth,h,r,sign,axes){
  const {front:f,rear}=shell(s,n,'lodgings-'+(n+1),depth,h,r,n?buff:cream,
    {dormers:axes.map(x=>x*.941),pots:[[sign*(Math.abs(axes[0])+.21),3]],setback:.547,
      drain:-sign*(Math.hypot(ends[n][0]-ends[n+1][0],ends[n][1]-ends[n+1][1])/2-.21)})
  const u=sign*(f.w/2-1.155),x=-sign*.945
  const spring=lobby(f,u,1.063,2.389,{id:'entry',step:.38,setback:.489,paint:n?putty:green,wall:buff,fan:.446})
  for(const k of sides){
    pier(f,u+k*.784,.142,3.137,.195,.175)
    cellar(f,x+k*.999,.65)
  }
  ledge(f,u,spring+.523,1.916,fillet,.105,dress,.162)
  const g=retain(f,'mullions')
  for(const j of [-1,0,1]){
    const width=j===0?1.044:.647,a=x+j*1.023
    light(f,'parlour-'+j,a,2.025,width,2.169,j?2:3,'fixed',5,n===2?putty:dress,
      {leaded:n===2,drape:n===0?'#8e765a':null,blind:n===1?.33:0})
  }
  for(const k of sides){
    g.box(x+k*.61,2.05,.036,.166,2.322,.184,stone)
    g.box(x+k*1.463,2.05,.026,.218,2.322,.183,stone)
  }
  ledge(f,x,.814,3.16,fillet,.111,dress,.202)
  ledge(f,x,3.124,3.235,fillet,.066,dress,.186)
  f.course({y:.776,height:.138,z:.018,depth:.161,material:stone})
  for(const [level,y,height] of [[1,5.064,2.252],[2,7.856,1.857],[3,10.257,1.433]]){
    for(const [i,a] of axes.entries()){
      const w=axes.length===3?1.087:1.234,top=y+height/2
      light(f,'sash-'+level+'-'+i,a,y,w,height,2,'sash',level===1?4:2,putty,
        {lift:level===1&&n===0&&i===1?.249:0,blind:level===2?.36:0,drape:level===1?'#b4a787':null})
      brickHead(f,a,top,w,chocolate)
      if(level===1){
        for(const k of sides)pier(f,a+k*(w/2+.092),y-height/2,height,.112,.103,old)
        ledge(f,a,top+.014,w+.48,fillet,.056,dress,.113)
      }else if(level===2)keystone(f,a,top,.235,.291,.084)
    }
    if(level<3)ledge(f,0,y-height/2-.195,f.w,fillet,0,stone)
  }
  ledge(f,0,h-.437,f.w,fillet)
  if(n!==0){
    const p=retain(f,'vine')
    const side=n===1?-1:1,root=side*(f.w/2-.412)
    for(const k of sides){
      const vine=[[root,.089,.192],[root-.227*side,2.491,.189],[root-.309*side,3.513,.156],
        [k*1.214,3.693,.236],[k*.598,4.801,.176],[k*.352,6.321,.158]]
      for(let i=1;i<vine.length;i++)p.beam(...vine[i-1],...vine[i],.096-i*.013,oak)
    }
    ivy(f,[[root,2.216,.169,.186,1.644],[0,3.615,.215,2.078,.198],[0,6.647,.183,2.51,.397],
      [0,8.946,.159,2.232,.245],[0,5.136,.09,.431,1.751],[0,8.216,.094,.497,1.57],
      [root,5.983,.127,.265,1.959]])
  }
  back(rear,axes.length,[4.851,7.726,10.206],sign===1?0:axes.length-1)
}

// The west carriageway is on the mapped through-line to the yards.
// The precise spring and ironwork are conjectural. Keep the cart width
// all the way through and set the open leaves back from both arrises.
function carriage(s){
  const f=frontage(s,ends[3],ends[4]),depth=10.38,eaves=9.734,rise=2.639
  const model=building(f,{id:'new-inn-hall/coach',source,period:1909,width:f.w,eaves,depth,
    roof:{rise,cover:grey},wall:buff,inferred:'Opening section and rooms above the through drive.'})
  const [street,court]=jointedPassage(model,f,{wall:buff,depth,eaves,width:3.304,spring:2.819,
    rise:.738,ring:{band:.327,depth:.408,rows:8,count:17}})
  f.footprint(0,-depth/2,f.w,depth)
  pitch(f,0,eaves,-depth/2,f.w,depth,rise,grey,buff)
  for(const side of [street,court]){
    for(const y of [5.413,8.185])light(side,'landing-'+y,0,y,1.653,y>7?1.663:2.037,3)
    for(const y of [4.176,6.892])ledge(side,0,y,f.w,fillet)
    gutter(side,eaves)
  }
  for(const k of sides){
    const leaf=retain(face(f,1.596*k,-1.868,-k*pi/2),'folded-doors')
    for(let i=-5;i<=5;i++)leaf.box(.14*i,1.439,0,.136,2.655,.095,oak)
    leaf.beam(-.69,2.411,.085,.69,.468,.085,.11,oak)
    for(const y of [.416,2.419]){
      leaf.box(0,y,.079,1.546,.13,.091,oak)
      leaf.box(0,y,.136,1.455,.057,.026,iron)
      for(let i=-3;i<=3;i++)leaf.ball(.185*i,y,.153,.018,.018,.017,iron)
    }
    leaf.block(0,.04,1.53,.167,false)
    for(const z of [-.34,-depth+.34])f.cyl(k*1.486,.325,z,.078,.168,.63,iron,10)
  }
}

function southPair(s){
  const {front:f,rear:r}=shell(s,4,'white-house',10.71,9.69,2.72,lime,{pots:[[2.831,3]]})
  const x=-2.016
  lobby(f,x,1.081,2.413,{step:.269,fan:.406})
  for(const k of sides)pier(f,x+k*.711,.095,3.074,.165,.133)
  ledge(f,x,3.119,1.94,cornice,.09,dress,.174)
  light(f,'parlour',1.232,1.953,2.363,2.001,4)
  for(const y of [4.968,7.941])for(const k of sides)
    light(f,'room-'+y+'-'+k,k*1.663,y,1.329,y>6?1.664:2.099)
  back(r,3,[4.864,7.838])

  // Frewin end, oblique from the lane. Twin high gablets with recessed
  // brick panels. The arc between the pilasters of the middle floor is
  // blind, leaving a straight lintel directly over each sash.
  const {front:g,lofts,rear,returns}=shell(s,5,'frewin-pair',11.75,9.655,3.398,buff,{
    ends:[1],pots:[[0,4]],gables:sides.map(k=>({id:'roof-'+k,x:k*2.232,width:3.283,rise:1.331,
      coping:old,z:.113})),setback:.473})
  const trim=retain(g,'polychrome')
  for(const y of [3.457,6.695,9.346]){
    ledge(g,0,y,g.w,fillet,.091,old,.104)
    for(const k of sides)trim.box(0,y+.055+.118*k,.033,g.w,.099,.112,chocolate)
  }
  // The two lower stripes die into the door jambs, not the leaves.
  for(const [left,right] of [[-g.w/2,-2.052],[-.764,.764],[2.052,g.w/2]]){
    ledge(g,(left+right)/2,.713,right-left,fillet,.091,old,.104)
    for(const k of sides)trim.box((left+right)/2,.768+.118*k,.033,right-left,.099,.112,chocolate)
  }
  for(const [j,k] of sides.entries()){
    const x=k*2.232
    for(const a of [x-1.914,x+1.914]){
      trim.box(a,4.904,.062,.422,9.481,.202,buff)
      for(const y of [.753,3.465,6.687,9.385])trim.box(a,y,.102,.47,.268,.222,dress)
    }
    for(const u of [x-k*.824,x+k*.824]){
      let head
      if(k*u<2.22)head=lobby(g,u,1.049,2.381,{paint:oak,wall:buff,fan:.347,setback:.408,id:'lobby-'+k})+.347
      else{
        light(g,'base-'+k,u,1.986,1.162,1.834,3)
        head=2.903
      }
      brickHead(g,u,head,1.186,red)
      keystone(g,u,head,.225,.307)
    }
    for(const [y,height] of [[4.851,1.794],[7.875,1.865]]){
      light(g,'sash-'+k+'-'+y,x,y,1.359,height,2)
      if(y<6){
        jointedArch(face(g,x,.12),{width:1.514,base:3.637,spring:5.795,band:.186,count:13,rows:7,
          palette:[red,chocolate,red,buff],key:false,depth:.243,arris:.008,joint:.008})
        g.box(x,5.804,.057,1.555,.132,.159,stone)
      }else{
        brickHead(g,x,y+height/2,1.359,red)
        keystone(g,x,y+height/2,.227,.342)
      }
      for(const side of sides){
        const u=x+side*1.315
        brickPanel(g,{positions:[{x:u,y:y-.911}],width:.6,rows:24,pattern:['RRr','rRR'],
          palette:{r:red}})
        for(const a of [-.336,.336])trim.box(u+a,y,.048,.076,1.884,.126,chocolate)
      }
    }
    const roof=lofts[j]
    roof.box(0,10.063,.056,.612,.527,.102,chocolate)
    for(let i=-2;i<=2;i++)roof.box(0,10.066+i*.091,.138,.55,.049,.126,iron,0,0,.338)
    for(const d of sides)roof.beam(0,11.071,.161,d*1.743,9.676,.161,.116,chocolate)
  }
  for(const z of [-3.85,-.653,2.64])for(const y of [4.963,7.873])
    light(returns[1],'alley-'+z+'-'+y,z,y,1.118,1.728,2)
  back(rear,4,[4.88,7.952],2)
}

export function hallStreet(s){
  lodgings(s,0,10.37,11.62,3.28,-1,[-2.203,0,2.203])
  lodgings(s,1,11.61,11.43,3.16,1,[-1.738,1.738])
  lodgings(s,2,10.03,11.68,3.48,-1,[-1.524,1.524])
  carriage(s)
  southPair(s)
  frewinArch(s)
  meetingHouse(s)
  twinGables(s)
}

// HE 1122646, RCHM 124. Looking east into the west gate of Frewin,
// vault springers remain on the right and the north light is blocked.
// Two tangent arcs on each side. The mouldings share the soffit stations.
function frewinArch(s){
  const f=placed(s.level(157.94,247.97),157.94,247.97,.31-pi/2,0)
  const rubble=material('rubble','#b9a37e'),depth=9.64,w=5.33,r=1.835,y=2.54
  const gate=building(f,{id:'new-inn-hall/frewin-gate',period:1909,width:w,depth,eaves:4.532,wall:rubble,
    source:'HE 1122646, RCHM 124. OS street boundary.',inferred:'Arch radii, stops and height of vault remnants.'})
  const mouth=gate.elevation('street',f)
  const turn=.91,R=.78,top=3.2,u=r-R*(1-Math.cos(turn)),v=y+R*Math.sin(turn)
  const last=Math.acos(Math.cos(turn)-u/top)
  const shoulder=samples(12,t=>[r-R*(1-Math.cos(turn*t)),y+R*Math.sin(turn*t)])
  const head=samples(15,t=>{
    const a=turn+t*(last-turn)
    return [u+top*(Math.cos(a)-Math.cos(turn)),v+top*(Math.sin(a)-Math.sin(turn))]
  })
  const half=shoulder.concat(head.slice(1)),path=half.slice(0,-1).map(([x,h])=>[-x,h]).concat(half.reverse())
  const bed=stoneBed(f,{arris:.009})
  bed.block([...path,[r,4.532],[-r,4.532]],0,.948,rubble,0)
  mouth.part('west-arch',{kind:'passage',x:0,y:head.at(-1)[1]/2,width:2*r,height:head.at(-1)[1],depth})
  const reveal=[[-r,.17,0],...path.map(p=>[...p,0]),[r,.17,0]]
  runMoulding(f,{path:reveal,plane:'elevation',section:[[-.312,-.117],[-.312,.076],[-.279,.109],
    [-.236,.109],[-.218,.073],[-.161,.073],[-.118,.122],[-.083,.122],[-.019,.062],[0,.015],[0,-.114]],colour:stone})
  runMoulding(f,{path:path.map(p=>[...p,0]),plane:'elevation',colour:dress,
    section:[[-.403,-.03],[-.403,.102],[-.33,.18],[-.276,.169],[-.276,-.041]]})
  for(const k of sides){
    f.box(k*2.25,1.716,-4.82,.83,5.632,depth,rubble)
    f.block(k*2.25,-4.82,.83,depth)
    f.box(k*2.25,.186,.029,.764,.554,.231,old)
    f.box(k*2.238,y-.087,.067,.419,.318,.283,stone)
    const inside=face(f,k*r,-depth/2,-k*pi/2)
    ledge(inside,0,4.49,depth,fillet,.091,stone)
    for(let j=0;j<12;j++)inside.box(j*.804-4.422,4.637,-.407,.795,.144,1.049,old)
  }
  ledge(f,0,4.468,w+.09,fillet,.098)
  f.box(0,4.626,-.451,w+.179,.141,1.234,old)
  const south=face(f,r,-depth/2,-pi/2)
  for(const x of [-3.43,-.013,3.394]){
    for(const [h,width,d] of [[2.076,.26,.126],[2.229,.322,.19],[2.383,.419,.279]])
      south.box(x,h,d/2,width,.161,d,old)
    for(const k of [-1,0,1]){
      const rib=samples(7,t=>[x+k*.517*t*t,2.453+.853*t,.134+.482*t*t])
      runMoulding(south,{path:rib,plane:'elevation',colour:stone,
        section:[[-.103,-.128],[-.103,.046],[-.053,.086],[0,.115],[.053,.086],[.103,.046],[.103,-.128]]})
    }
  }
  const north=face(f,-r,-depth/2,pi/2)
  jointedArch(face(north,0,.116),{width:1.36,spring:2.841,base:1.25,rise:.423,band:.174,depth:.188,
    key:false,rows:5,count:11})
  ledge(north,0,1.124,1.927,fillet,.117)
  north.box(0,2.067,.026,.124,1.717,.167,old)
}

// Beyond the gate. HE 1047200 records three sashes beneath two and
// distinguishes the plain entrance of 34 from the pediment of 32.
// Omit the 1949 stucco. The hip follows the extant roof, its dress
// and the colour of the joinery before the repairs are inferred.
function meetingHouse(s){
  const rubble=material('rubble','#b6a489')
  const {front:f,rear,returns}=house(s,{id:'new-inn-hall/32-34',source:source+' HE 1047200.',inferred,
    from:[160.34,254.47],to:[165.02,269.49],depth:8.96,eaves:6.23,rise:2.68,wall:rubble,
    hip:true,ends:[-1,1],pots:[[0,3]],setback:.366})
  for(const [i,x] of [-5.83,.08,5.72].entries())
    light(f,'parlour-'+i,x,1.74,1.47,1.75,3,'sash',4,putty,{drape:i===2?'#906858':'#b6a685'})
  for(const k of sides){
    const x=k*2.56
    light(f,'chamber-'+k,k*3.79,4.59,1.64,1.88,3,'sash',4,putty,{lift:k===1?.218:0})
    const t=lobby(f,x,1.19,2.43,{paint:k<0?green:oak,step:.165,id:'entry-'+k,fan:0,wall:rubble})
    if(k===1){
      for(const j of sides)pier(f,x+j*.739,.144,t-.099,.123,.119,putty)
      ledge(f,x,t-.052,1.843,cornice,.074,putty,.148)
      f.gable(x,t+.287,.109,.281,.473,1.884,putty,pi/2)
      runMoulding(f,{path:[[x-.99,t+.292,.259],[x,t+.809,.259],[x+.99,t+.292,.259]],
        plane:'elevation',section:[[-.06,-.212],[-.06,.076],[-.031,.083],[.015,.039],[.046,.039],[.046,-.212]],colour:putty})
    }
    const g=returns[k]
    for(const y of [1.764,4.527])light(g,'end-'+y,-k*1.229,y,1.079,1.546,2)
  }
  back(rear,5,[4.622],1)
}

// HE 1369403, RCHM 128. Both attics have bracketed hoods. The southern
// casement and sliding lights belong to 22. The flues start on a common
// stone base in the valley between the two *full depth* gabled roofs.
function twinGables(s){
  const from=[166.53,273.64],to=[169.33,281.63]
  const mid=from.map((x,i)=>(x+to[i])/2),paint=material('paint','#cabc9c')
  for(const k of sides){
    const south=k>0,u=south?mid:from,v=south?to:mid
    const span=Math.hypot(v[0]-u[0],v[1]-u[1]),depth=7.44,h=6.48,r=2.62
    const f=frontage(s,u,v)
    // Turn the range along the ridge. The street and yard own the gable ends.
    const side=face(f,-span/2,-depth/2,-pi/2)
    side.w=depth
    const {front,rear,ends}=streetRange({id:'new-inn-hall/'+(south?'22':'24'),period:1909,
      source:source+' HE 1369403.',inferred,depth:span,eaves:h,wall:lime,roof:{rise:r,cover:tiles},
      gableEnds:[-1,1],endDepth:{[-1]:.464,1:.464}},side)
    const g=ends[1],yard=ends[-1]
    lobby(g,k*1.128,1.072,2.36,{paint:south?oak:'#323732',wall:lime,fan:0,setback:.171})
    const x=-k*.686
    light(g,'parlour',x,1.713,south?1.917:1.384,1.65,south?4:3,south?'casement':'sash',4,putty,
      {slide:south,drape:south?'#966a4a':'#9a917f'})
    light(g,'chamber',0,4.71,1.41,1.92,3,'sash',4,putty,{blind:south?.421:.23})
    light(g,'garret',0,7.319,1.094,1.177,2,south?'casement':'sash',3)
    const reach=south?.617:.432
    for(const j of sides){
      const p=face(g,j*.629,0,pi/2)
      const path=samples(12,t=>[-(reach-.062)*t*t,7.545+.417*(2*t-t*t),0])
      runMoulding(p,{plane:'elevation',path,colour:paint,
        section:[[-.07,-.045],[-.07,.045],[-.054,.059],[.015,.059],[.015,-.045]]})
      g.box(j*span*.25,7.819,.076,Math.hypot(span/2,r)+.212,.143,.217,paint,0,-j*Math.atan2(r,span/2))
    }
    g.box(0,8.054,reach/2,1.61,.083,reach,paint,0,0,.177)
    g.box(0,8.111,reach/2,1.664,.035,reach+.062,material('lead','#686564'),0,0,.177)
    ledge(g,0,3.249,span,fillet,.041,paint,.082)
    const outer=south?rear:front
    if(!south)outer.course({y:1.04,height:3.662,z:.004,depth:.021,material:red})
    for(const y of [1.625,4.751])light(outer,'flank-'+y,1.246,y,1.073,1.368,2)
    gutter(outer,h)
    back(yard,2,[4.705])
    light(yard,'garret',0,7.288,1.039,1.123,2,'casement',3)
  }
  const g=frontage(s,from,to)
  g.box(0,8.173,-3.604,1.141,3.594,1.491,old)
  for(const y of [9.544,9.824])ledge(g,0,y,1.226,fillet,-2.814,dress,1.588)
  ridge(g,0,9.961,-3.604,3)
}

// The two pinched plots carry the ridge back from the road. The
// shallow lean workshop stops short of the Baptist east wall, leaving
// its little passage open. Rear openings are an interpretation.
function schoolReturn(s,id,from,to,depth,eaves,rise,wall){
  const f=frontage(s,from,to),w=f.w
  const plane=face(f,-w/2,-depth/2,-pi/2)
  plane.w=depth
  const {front,rear,ends}=streetRange({id:'new-inn-hall/'+id,period:1909,
    source:'OS city plate and EA heights. Baptist Chapel surveyed east flank.',
    inferred:'Gable, classroom side, front hatch and stair lights.',
    depth:w,eaves,wall,roof:{rise,cover:grey},gableEnds:sides,endDepth:{1:.577,'-1':.42}},plane)
  for(const side of [front,rear])gutter(side,eaves)
  const street=ends[1],yard=ends[-1]
  if(id==='workshop-end'){
    for(const [k,g] of [yard,street].entries()){
      historicDoor(g,{id:'yard-door',x:0,head:'square',sill:gradedSill(g,0,.923),height:2.148,width:.923,
        kind:'boarded',paint:k?green:oak,hardware:'strap'})
      ledge(g,0,2.318,1.302,fillet,.046,dress,.127)
      light(g,'vent',0,3.054,.729,.796,2,'casement',3)
    }
    for(const side of [front,rear])for(const x of [-5.879,-4.433]){
      // Only the last four metres show in the narrow yard.
      const u=side===front?x:-x
      light(side,'side-'+x,u,2.194,1.041,1.203,3,'casement',3)
      brickHead(side,u,2.812,1.041,red)
    }
    return
  }
  for(const g of [street,yard]){
    light(g,'loft',0,eaves+.443,.852,1.138,2,'casement',3)
    brickHead(g,0,eaves+1.012,.873,chocolate)
    for(const k of sides)g.beam(0,eaves+rise+.035,.086,k*w*.518,eaves-.063,.086,.137,old)
  }
  // Upper room looks over the court at the back of Hannington.
  for(const u of [-6.958,-4.667,-2.358])for(const y of [1.85,4.827]){
    const x=-u
    light(rear,'court-'+u+'-'+y,x,y,1.062,1.738,3,'sash',4,putty)
    brickHead(rear,x,y+.87,1.064,chocolate)
  }
  return {front:street,rear:yard}
}

// Further south on the west side of the street. The school has two
// pavilion doors of its own. Leave the alley and the narrow blind flank
// beside the last pair clear of doorsteps.
export function schoolNeighbours(s){
  const south=[169.93,307.39],bend=[172.04,312.42],end=[177.74,326.92],gap=[178.33,328.41]
  for(const [id,from,to,depth,eaves,rise,wall,stations,door] of [
    ['school-north',[161.44,286.74],[160.11,283.05],17.92,6.68,2.91,red,[-.94,.94],-.94],
    ['school-south',bend,south,5.78,8.81,2.97,red,[-1.24,1.24],1.24],
    ['school-lodgings',end,bend,8.22,9.32,2.83,lime,[-6.24,-3.12,0,3.12,6.24],0],
    ['workshop-end',gap,end,14.12,4.13,.868,stone,[],0],
    ['yard-pair',[180.88,332.91],gap,9.62,7.01,2.76,red,[-1.24,1.24],-1.24]
  ]){
    const w=Math.hypot(to[0]-from[0],to[1]-from[1])
    const gabled=id==='school-north'||id==='workshop-end'
    const range=gabled?schoolReturn(s,id,from,to,depth,eaves,rise,wall):house(s,{id:'new-inn-hall/'+id,source:'OS city plate and EA roof heights.',
      inferred:'Eaves, lost upper storeys, joinery, paint and door positions.',from,to,depth,eaves,rise,wall,
      pots:stations.length?[[w*.5-.754,3]]:[],setback:.451})
    if(!stations.length)continue
    const {front:f,rear}=range
    for(const x of stations){
      if(x===door){
        const y=lobby(f,x,1.13,2.328,{step:.159,paint:wall===lime?green:oak,round:wall===lime,
          fan:wall===lime?.565:.319,setback:.431,wall})
        ledge(f,x,y+(wall===lime?.637:.424),1.733,fillet,.089,dress,.118)
      }
      for(const y of [1.84,4.97,7.91]){
        if(y>eaves-.86||y===1.84&&x===door)continue
        const width=Math.min(1.35,w/stations.length*.57),h=eaves-y<1.96?1.38:1.91
        light(f,'sash-'+x+'-'+y,x,y,width,h,3,'sash',4,putty,
          {drape:y===1.84?'#988772':null,lift:wall===lime&&y===4.97&&x===3.12?.203:0})
        if(wall===red)brickHead(f,x,y+h/2,width,chocolate)
        else architrave(f,x,y,width,h,y<7)
      }
    }
    for(const k of sides){
      const u=door+k*.622,end=k*f.w/2
      if(k*(end-u)>.02)f.box((u+end)/2,.42,.018,Math.abs(end-u),.527,.137,old)
    }
    ledge(f,0,3.278,f.w)
    ledge(f,0,eaves-.299,f.w,fillet)
    back(rear,stations.length,eaves>8?[4.851,7.657]:[4.933])
  }
}
