import {facingDepth} from '../../core/facade.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {streetRange,gateTower} from '../../architecture/stoneRange.js'
import {hedge} from './summertownGardens.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel,oval} from '../../landscape/cover.js'
import {groundLevel,run,face,pitch,arch,sides,pi,lead,iron,oak,pane,trim,brick} from '../../architecture/range.js'

// Woodstock c.1905. OS 25-inch at BM 327.3, Park Street and Market
// Place, and EA 1 m DSM/DTM at E444360–444488 N216630–216750.
// Stone finishes, leaded glazing and the two heraldic groups approximate.
const stone='#c3ad8a',ashlar='#cdb792',cream='#e8ddc4',shadow='#a79274'
const tiles='#766756',slate='#5b6065',gilt='#c09a58',paint='#344639'

function survey(id,f,depth,eaves,rise,col,cover,kind='pitched'){
  const role=col===cream?'render':col===ashlar?'ashlar':'rubble'
  return {id:'woodstock/'+id,period:1905,source:'OS 25 inch SP 4416, BM 327.3. EA DSM/DTM.',
    inferred:'Joinery, colours, rear openings and internal roof divisions',
    from:f.survey(-f.w/2,0),to:f.survey(f.w/2,0),width:f.w,depth,eaves,
    wall:material(role,col),roof:{kind,rise,cover:material('slate',cover)}}
}

function sash(f,x,y,w,h,n=2,rows=3){
  f.opening({id:'sash-'+x+'-'+y,x,y,width:w,height:h,kind:'sash',lights:n,rows})
  for(const k of sides)f.box(x+k*(w/2+.106),y,.038,.138,h+.24,.174,trim)
  f.box(x,y+h/2+.14,.073,w+.51,.188,.186,trim)
  f.box(x,y-h/2-.131,.106,w+.47,.165,.34,trim)
}

function roundHead(f,x,y,r,louvres=false){
  const bottom=y-2*r
  f.cyl(x,y,.024,r,r,.079,louvres?iron:pane,22,0,pi/2)
  f.box(x,bottom+r,.052,2*r,2*r,.102,{inset:louvres?iron:pane})
  arch(f,x,y,r+.101,r+.101,.127,.217,trim)
  for(const k of sides)f.box(x+k*(r+.105),bottom+r,.129,.215,2*r+.11,.25,trim)
  f.box(x,y+r+.088,.184,.31,.46,.315,trim)
  f.box(x,bottom-.089,.151,2*r+.68,.19,.452,trim)
  if(louvres){
    for(let j=-8;j<4;j++)f.box(x,y+j*r*.233,.136,1.89*r*(j>0?Math.sqrt(1-(j*.235)**2):1),.064,.109,'#645c50',0,0,.29)
  }else{
    for(const k of sides){
      f.box(x+k*r/3,bottom+r,.141,.051,r*2,.063,cream)
      f.beam(x,y,.145,x+k*r*.706,y+r*.706,.145,.044,cream)
    }
    for(let i=0;i<=3;i++)f.box(x,bottom+2*r*i/3,.14,2*r,.054,.06,cream)
  }
}

function cornice(f,w,y){
  f.box(0,y-.24,.12,w+.23,.18,.34,shadow)
  f.box(0,y,.251,w+.82,.19,.663,trim)
  const n=Math.round(w/.54)
  for(let j=0;j<n;j++)f.box(w*((j+.5)/n-.5),y-.173,.307,.173,.244,.326,stone)
}

export function hip(f,w,d,h,r,c){
  const a=w/2+.19,b=d/2+.19,t=Math.max(0,a-b)
  const p=[[-a,h,.19],[a,h,.19],[a,h,-d-.19],[-a,h,-d-.19]]
  const l=[-t,h+r,-d/2],u=[t,h+r,-d/2]
  const verts=[...p[0],...p[1],...u,...p[0],...u,...l,...p[1],...p[2],...u,
    ...p[2],...p[3],...l,...p[2],...l,...u,...p[3],...p[0],...l]
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geom.computeVertexNormals()
  const roof=new T.Mesh(geom,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  f.add(roof)
  for(const [i,v] of p.entries())f.beam(...v,...(i===1||i===2?u:l),.112,c)
  if(t)f.beam(...l,...u,.128,c)
}

function shield(f,y,r){
  f.ball(0,y,.24,r*.56,r*.68,.16,gilt)
  for(const k of sides){
    f.ball(k*r*.22,y+r*.21,.391,r*.19,r*.233,.064,k>0?'#923924':'#4a5d72')
    f.ball(k*r*.22,y-r*.21,.39,r*.18,r*.211,.067,k<0?'#923924':'#4a5d72')
    const color=k<0?cream:'#a64429'
    f.ball(k*r*.95,y,.24,.28*r,.51*r,.18,color)
    f.ball(k*r*.84,y+.47*r,.254,.28*r,.247*r,.192,color)
    for(const j of sides)f.beam(k*r*.98,y,.26,k*.53*r,y+j*r*.22,.3,r*.12,color)
    f.beam(k*r*1.19,y-.64*r,.21,0,y-.79*r,.22,.116,trim)
  }
  f.cyl(0,y+.79*r,.25,r*.43,.27*r,.31*r,gilt,8)
}

// Chambers' 1766 hall with the 1898 infill and south fountain (1861).
// NHLE 1203847. Geograph 4363959: three arches, rustication, doorway,
// giant west pediment. No later street signs or benches.
function townHall(){
  // POX0116102 from Park Street and POX0170308 from High Street.
  // The printed east and west returns straddle the BM 327.3 triangle.
  const p=site(0,0,-6528.8,-10238.75,.067)
  const front=face(p,0,6.415)
  front.w=17.14
  const spec=survey('town-hall',front,12.83,10.56,3.34,ashlar,tiles,'hipped')
  const hall=building(front,spec)
  parcel([[-6562,-10246],[-6536,-10251],[-6517,-10250],[-6517,-10224],[-6541,-10231]],gravel)
  p.block(0,0,17.14,12.83)
  p.box(0,4.51,0,17.14,12.08,12.83,spec.wall)
  hip(face(p,0,6.415),17.14,12.83,10.56,3.34,tiles)
  for(let i=0;i<4;i++){
    const side=i%2===0,w=side?17.14:12.83
    const f=hall.elevation(['south','east','north','west'][i],
      face(face(p,0,0,i*pi/2),0,side?6.415:8.57),{width:w})
    for(let j=0;j<15;j++){
      const y=.172+j*.386
      const n=j%2?8:9
      for(let m=0;m<n;m++)f.box(w*((m+.5)/n-.5),y,.042,w/n-.024,.361,.099,j%4?ashlar:stone)
    }
    f.box(0,.22,.148,w+.34,.48,.341,shadow)
    for(const y of [5.84,6.49])f.box(0,y,.126,w+.52,.224,.49,trim)
    cornice(f,w,10.54)
    for(let j=-1;j<=1;j++){
      const x=w*j*.273,bay=face(f,x,.11)
      if(side&&!j){
        bay.box(0,8.33,.057,1.56,2.59,.17,shadow)
        for(const k of sides)bay.box(k*.856,8.33,.157,.147,2.83,.23,trim)
      }else sash(f,x,8.31,1.49,2.68,3,4)
      if(i===3&&!j){
        f.door({id:'west-door',x,z:.21,width:1.63,height:3.2,paired:true,paint:oak})
        for(const k of sides){
          bay.box(k*.99,1.81,.161,.23,3.57,.33,trim)
          bay.beam(k*1.31,3.76,.32,k*.16,4.44,.32,.19,trim)
        }
        shield(bay,3.68,.38)
      }else{
        if(side&&j===-1){
          f.door({id:'side-door',x,z:.21,width:2.17,height:3.33,paired:true,paint:oak})
          bay.cyl(0,3.63,.065,1.12,1.12,.084,pane,22,0,pi/2)
          arch(bay,0,3.63,1.22,1.22,.127,.217,trim)
          bay.box(0,3.52,.233,2.48,.16,.36,trim)
        }else{
          f.opening({id:'arch-'+j,x,y:3.07,width:2.24,height:3.36,kind:'fan'},
            ()=>roundHead(bay,0,3.63,1.12))
        }
      }
      for(let m=0;m<11;m++){
        const a=(m+.5)*pi/11
        bay.box(1.55*Math.cos(a),3.63+1.55*Math.sin(a),.117,m===5?.74:.59,.364,.23,trim,0,a)
      }
    }
    if(i===3){
      f.gable(0,10.61,0,.69,2.66,13.49,stone,pi/2)
      for(const k of sides)f.beam(k*6.87,10.62,.362,0,13.41,.362,.277,trim)
      shield(face(f,0,.29),11.49,.95)
    }
    if(!i){
      const x=7.19
      f.box(x,1.42,.25,1.39,2.83,.58,stone)
      f.gable(x,2.83,.25,.61,.54,1.61,trim,pi/2)
      f.box(x,1.62,.556,.89,1.67,.13,shadow)
      f.cyl(x,.89,.69,.617,.39,.39,trim,12)
      f.box(x,1.59,.751,.111,.13,.398,iron)
      f.obstacle(x,.51,1.36,1.1)
    }
  }
}

// St Mary Magdalene, NHLE 1262223. Yenn's 1785 tower, north aisle
// and nave after Blomfield's 1878 work. Geograph 2451801 and Britain
// Express 7596: clock stage, lantern, clerestory, south doorway and
// churchyard. Tracery simplified. No later war memorial on Park Street.
function clockTower(p){
  const t=face(p,3.39,3.28)
  const base=face(t,0,3.28)
  base.w=6.78
  const spec=survey('magdalene-tower',base,6.56,21.83,0,ashlar,lead,'flat')
  const tower=building(base,spec)
  t.box(0,10.11,0,6.78,23.44,6.56,spec.wall)
  t.block(0,0,6.78,6.56)
  for(const y of [.51,6.2,12.12,15.37,21.42]){
    t.box(0,y,0,7.14,.215,6.92,trim)
    t.box(0,y-.17,0,7.03,.124,6.79,shadow)
  }
  for(let i=0;i<4;i++){
    const f=tower.elevation(['south','east','north','west'][i],
      face(face(t,0,0,i*pi/2),0,i%2?3.39:3.28),{width:i%2?6.56:6.78})
    for(const k of sides){
      for(let j=0;j<22;j++){
        const w=j%2?.71:.94
        f.box(k*(3.32-w/2),.34+j*.532,.045,w,.496,.142,trim)
      }
      f.box(k*1.06,18.04,.16,.38,3.72,.419,stone)
      f.box(k*1.06,19.89,.241,.581,.177,.545,trim)
      f.beam(k*2.44,14.71,.104,k*1.61,13.99,.132,.107,shadow)
      f.beam(k*1.61,13.99,.132,k*.76,14.41,.149,.111,shadow)
    }
    if(i===2){
      f.door({id:'tower-entry',width:1.81,height:2.92,paired:true,paint:oak})
      f.box(0,3.38,.31,2.74,.23,.83,trim)
      for(const k of sides)f.box(k*1.06,3.04,.21,.257,.531,.44,shadow)
    }
    f.opening({id:'belfry-light',kind:'fan',x:0,y:8.475,width:1.62,height:2.43},
      ()=>roundHead(f,0,8.88,.81))
    f.cyl(0,13.88,.148,.94,.94,.246,trim,32,0,pi/2)
    f.cyl(0,13.88,.314,.773,.773,.134,'#28343f',32,0,pi/2)
    for(let m=0;m<12;m++){
      const a=m*pi/6
      f.box(.64*Math.sin(a),13.88+.64*Math.cos(a),.411,.052,.174,.047,gilt,0,-a)
    }
    f.beam(0,13.88,.429,-.351,14.11,.429,.062,gilt)
    f.beam(0,13.88,.437,.462,14.23,.437,.047,gilt)
    roundHead(f,0,18.71,.789,true)
    arch(f,0,18.71,1.27,1.22,.222,.234,trim)
    f.box(0,16.59,.156,1.87,.88,.362,stone)
    cornice(f,6.79,21.93)
    f.box(0,23.33,0,6.77,.205,.488,trim)
    for(let j=-5;j<=5;j++){
      f.cyl(j*.451,22.65,0,.128,.145,1.23,trim,8)
      f.cyl(j*.451,22.73,0,.189,.123,.493,stone,8)
    }
  }
  for(const x of sides)for(const z of sides){
    const u=x*3.02,v=z*2.91
    t.box(u,22.84,v,.825,1.93,.864,stone)
    t.box(u,23.82,v,.93,.21,.93,trim)
    t.cyl(u,24.32,v,.209,.449,.92,stone,8)
    t.ball(u,24.89,v,.257,.354,.257,trim)
    t.cyl(u,25.41,v,.022,.179,.82,trim,8)
  }
  t.cyl(0,24.27,0,.046,.065,4.94,cream,8)
}

function buttress(f,x,h){
  f.box(x,h/2-.72,.403,.687,h+1.44,.86,stone)
  for(const y of [.72,h*.62,h])f.box(x,y,.443,.813,.238,1.056,trim,0,0,.294)
  f.obstacle(x,.41,.68,.847)
}

function church(){
  const p=site(0,0,-6631.8,-10226.65,.012)
  clockTower(p)
  function range(id,left,right,front,rear,h,r,roof=lead){
    const f=face(p,(left+right)/2,rear)
    f.w=right-left
    const spec=survey('magdalene-'+id,f,rear-front,h,r,stone,roof)
    if(id==='chancel')spec.gableEnds=[1]
    return streetRange(spec,f)
  }
  function lancet(f,x,bottom,width,height,lights,rise){
    f.opening({id:'light-'+x,kind:'tracery',x,y:bottom+height/2,width,height,
      lights,rise,bars:height>5?2:1,rows:Math.ceil(height/.41)})
  }
  const nave=range('nave',1.89,24.91,6.56,14.48,8.89,.81)
  const {rear:north}=range('north',6.78,38.72,1.56,6.56,5.52,.72,tiles)
  const {front:south}=range('south',1.89,24.91,14.48,19.74,5.08,.61)
  const chancel=range('chancel',24.91,38.72,6.56,16.26,6.73,2.44,tiles)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*3.97
    lancet(north,x,1.18,i<3?1.93:1.55,3.52,i<3?3:2,1.16)
    buttress(north,x-1.985,4.91)
  }
  north.box(0,5.95,0,31.97,1.01,.39,stone)
  for(let j=-12;j<=12;j++){
    north.box(j*1.292,6.59,0,.71,.482,.48,stone)
    north.box(j*1.292,6.85,0,.76,.12,.54,trim)
  }

  south.box(0,5.39,0,23.04,.45,.461,trim)
  for(let i=0;i<5;i++){
    const x=(i-2)*4.58
    for(const f of [nave.front,nave.rear]){
      lancet(f,x,6.59,2.23,1.84,3,.53)
      f.box(x,8.91,0,4.61,.32,.47,trim)
    }
    buttress(south,x-2.08,4.51)
    if(i===2){
      south.door({id:'south-door',x,width:1.62,height:2.17,paired:true,paint:oak})
      south.cyl(x,2.35,.139,.87,.87,.248,oak,24,0,pi/2)
      for(const r of [.92,1.14,1.36]){
        for(const k of sides)south.box(x+k*r,1.14,.237,.163,2.41,.39,trim)
        arch(south,x,2.31,r,r,.243,.186,trim)
      }
      for(let j=0;j<28;j++){
        const a=j*pi/28
        south.box(x+1.38*Math.cos(a),2.31+1.38*Math.sin(a),.387,.122,.23,.109,shadow,0,a+pi/4)
      }
    }else lancet(south,x,1.01,1.97,3.14,2,1.26)
  }
  const choir=chancel.front
  for(const k of sides)lancet(choir,k*3.44,1.64,2.39,3.91,k<0?2:3,1.12)
  buttress(choir,0,5.26)
  const east=chancel.ends[1]
  lancet(east,0,1.28,4.96,5.99,5,2.19)
  const west=nave.model.elevation('west',face(p,1.89,10.52,-pi/2),{width:7.92})
  lancet(west,0,4.27,4.56,4.51,5,1.78)
  const entry=range('porch',-.61,1.89,7.61,13.49,3.35,1.33,tiles)
  const porch=entry.model.elevation('west',face(p,-.61,10.54,-pi/2),{width:5.88})
  porch.door({id:'porch-door',width:1.89,height:2.11,paired:true,paint:oak})
  arch(porch,0,2.37,1.11,.94,.212,.223,trim)
  for(const k of sides)buttress(porch,k*2.61,2.91)
}

function churchyard(g){
  // SP4416 NW, St Mary's Church and Grave Yard. The diagonal
  // curves round the west porch, then bends again near the south gate.
  parcel([[-6638.9,-10241.8],[-6592,-10234],[-6592,-10139.58],
    [-6604.4,-10139.98],[-6624.21,-10143.86],[-6635.28,-10191.35],[-6638.69,-10214.22]],lawn)
  const walk=[[-6632.68,-10243],[-6632.81,-10227.3],[-6635.74,-10224.1],[-6636.1,-10216.1],
    [-6635.4,-10210],[-6631.3,-10206.3],[-6629.1,-10203.1],
    [-6625.8,-10194.4],[-6621.3,-10179.6],[-6616.4,-10162.3],
    [-6613.5,-10155.3],[-6604.45,-10139.9],[-6603.6,-10135.5]]
  path(walk,1.92)
  path([[-6636.1,-10216.1],[-6632.45,-10216.1]],2.12)
  path([[-6629.1,-10203.1],[-6618.6,-10203.2],[-6594.3,-10203.4],[-6591.7,-10204.1]],1.47)
  path([[-6618.6,-10203.2],[-6618.6,-10206.75]],1.89)
  // Two openings in the low churchyard wall, one on the tower door
  // and the other on the west path. Leave the churchyard route clear.
  for(const ends of [
    [-6631.05,-10240.36,-6629.68,-10240.21],[-6626.72,-10239.71,-6613.56,-10237.66],
    [-6638.69,-10214.22,-6635.28,-10191.35],[-6635.28,-10191.35,-6624.21,-10143.86],
    [-6624.21,-10143.86,-6606.11,-10140.09],[-6602.81,-10139.98,-6592.28,-10139.58]
  ]){
    const f=run(...ends)
    f.box(0,.064,0,f.w,1.71,.42,stone)
    f.box(0,.95,0,f.w+.05,.15,.51,trim)
    f.obstacle(0,0,f.w,.43)
  }
  for(const [a,b] of [[-6634.3,-10240.85],[-6631.05,-10240.36],[-6629.68,-10240.21],[-6626.72,-10239.71]]){
    const post=site(0,0,a,b)
    post.box(0,.48,0,.61,2.48,.61,ashlar)
    post.box(0,1.74,0,.78,.15,.78,trim)
    post.ball(0,1.99,0,.22,.23,.22,stone)
    post.obstacle(0,0,.61,.61)
  }
  path([[-6628.18,-10241.6],[-6628.43,-10226.67]],1.68)
  // Grave positions are conjectural. Keep chest tombs and markers
  // beyond the gravel edge, including the outer corners at each bend.
  function nearWalk(x,z,clearance){
    return walk.slice(1).some(([u,v],i)=>{
      const [a,b]=walk[i],dx=u-a,dz=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      return Math.hypot(x-a-t*dx,z-b-t*dz)<clearance
    })
  }
  const planting=[[-6630,-10192,7.65],[-6618.6,-10197,8.3],[-6597.8,-10178.8,9.15],
    [-6620.3,-10149.7,6.87],[-6599.6,-10145.7,7.46]]
  for(let j=0;j<11;j++)for(let i=0;i<9;i++){
    const a=-6624.3+i*3.38,b=-10200+j*4.86
    if(a< -6624+j*1.31||a> -6595||(j*11+i*17)%5===0)continue
    const z=b+.14*((i+j)%4),chest=(j+3*i)%8===0
    if(nearWalk(a,z,chest?2.51:1.78)||planting.some(([x,y])=>Math.hypot(a-x,z-y)<2.21))continue
    const f=site(0,0,a,z,.05)
    const h=.74+((i*11+j*7)%8)*.049
    if(chest){
      f.box(0,.25,0,1.89,1.04,.832,stone)
      f.box(0,.836,0,2.11,.192,.982,trim)
      f.obstacle(0,0,1.89,.83)
    }else{
      f.box(0,h/2-.27,0,.17,h+.54,.666,ashlar)
      f.cyl(0,h,0,.33,.33,.17,ashlar,13,pi/2)
      f.obstacle(0,0,.2,.67)
    }
  }
  for(const [a,b,h] of planting)broadleaf(g,a,b,h)
}

// The Bear, NHLE 1252557. Compare British Listed Buildings photograph
// 411807 and Wikimedia Commons "The Bear Hotel in Woodstock": use the
// three different roof lines, square bay, paired brackets and archway.
// Sign artwork and doors inferred. Exclude modern infill of the carriage
// yard; model the narrow wings on the 25-inch plan.
function hotelStack(f,x,y,z){
  f.box(x,y-.06,z,1.27,2.39,.77,brick)
  for(const v of [.72,1.11])f.box(x,y+v,z,1.44,.13,.939,'#874e3b')
  for(const k of sides)f.cyl(x+.31*k,y+1.55,z,.124,.172,.79,'#844f3b',8)
}

function dormer(f,x,y,h){
  const d=face(f,x,-.57)
  const wall=material('rubble',stone)
  d.box(0,y+.84,-.92-facingDepth/2,1.65,1.68,1.84-facingDepth,wall)
  if(h)hip(face(d,0,.14),1.94,2.02,y+1.68,.596,tiles)
  else pitch(face(d,0,-.91,pi/2),0,y+1.68,0,2.26,1.88,.762,tiles,stone)
  const front=f.elevation('dormer-'+x,d,{width:1.65,base:y,top:y+1.68,wall,skin:true})
  front.opening({id:'light',kind:'casement',x:0,y:y+1.02,width:1.22,height:1.09,
    lights:2,rows:3,trim:material('paint',cream)})
}

function bear(){
  // POX0070159 (1900–10) and POX0128535: five dormers, short top
  // lights and a horizontal hotel board immediately above the passage.
  const frame=run(-6571.87,-10232.49,-6590.52,-10235.21)
  const d=9.82
  const spec=survey('bear',frame,d,9.47,3.47,cream,tiles)
  const hotel=building(frame,spec)
  const [main,rear]=gateTower(hotel,frame,{...spec,radius:1.97,spring:2.71,rise:.91})
  const lower=hotel.elevation('ground',frame,{top:3.66})
  main.sign('THE BEAR HOTEL',0,3.89,.22,5.21,.73,'#322b24','#ebdab2')
  pitch(main,0,9.47,-d/2,main.w,d,3.47,tiles,stone)
  for(const k of sides){
    hotelStack(main,k*8.77,12.66,-4.97)
    for(const i of [1,2]){
      const x=k*i*3.77
      sash(lower,x,1.79,1.4,2.12,3,4)
      main.box(x,3.36,.167,3.81,.204,.34,trim)
      main.box(x,7.02,.167,3.81,.173,.34,trim)
    }
    main.box(k*2.06,1.38,.22,.29,2.74,.46,trim)
    main.box(k*2.01,1.38,-2.01,.094,2.72,3.91,oak)
    main.obstacle(k*2.01,-2.01,.094,3.91)
  }
  cornice(main,main.w,9.42)
  for(let i=-2;i<=2;i++){
    const x=i*3.77
    sash(main,x,5.28,1.41,2.23,3,4)
    sash(main,x,8.11,1.41,1.22,3,2)
    dormer(main,x,9.73,true)
    for(const y of [5.12,8.17])sash(rear,x,y,1.16,1.42)
  }
  const west=run(-6591.09,-10235.25,-6607.22,-10236.65)
  const {front:wing}=streetRange(survey('bear-west',west,8.98,6.78,3.38,stone,tiles),west)
  for(const x of [-6.31,-2.2,1.82,6.12])sash(wing,x,5.02,1.62,2.21)
  for(const x of [-6.31,-2.2,3.89,6.12])sash(wing,x,1.81,1.41,2.03)
  wing.door({id:'lobby',x:.86,width:1.79,height:2.53,paired:true,paint})
  arch(wing,.86,2.78,.95,.62,.21,.133,trim)
  wing.box(.86,3.49,.61,2.99,.173,1.48,lead)
  for(const k of sides){
    const x=.86+1.19*k
    wing.beam(x,2.46,.14,x,3.42,1.21,.067,iron)
    arch(face(wing,x,.63,pi/2),0,3.04,.337,.337,.02,.055,iron)
    dormer(wing,k*4.26,7.11,false)
    hotelStack(wing,k*7.71,10.23,-4.48)
  }
  // Taunt POX0116102, looking towards the hall, and POX0070159:
  // freestanding painted post, dark foot and pierced crest over the board.
  // The heraldic painting is indistinct, so use lettering on both faces.
  const sign=face(wing,5.86,0)
  sign.box(0,3.39,1.48,.148,7.31,.148,cream)
  sign.box(0,6.79,1.48,.194,.142,2.38,iron)
  for(const k of sides)sign.sign('THE BEAR',k*.077,5.85,1.54,1.91,1.31,'#422e20','#edd798',k*pi/2)
  sign.box(0,.49,1.48,.31,1.18,.31,paint)
  for(const y of [1.08,4.94,6.95])sign.box(0,y,1.48,.34,.12,.34,trim)
  for(const k of sides){
    sign.beam(0,6.87,1.48+k*1.14,0,7.61,1.48,.064,iron)
    sign.box(0,5.86,1.48+k*1.04,.13,1.87,.094,iron)
    sign.cyl(0,6.99,1.48+k*1.04,.012,.092,.37,iron,7)
  }
  sign.box(0,5.04,1.48,.16,.1,2.19,iron)
  sign.ball(0,7.66,1.48,.11,.15,.11,gilt)
  sign.obstacle(0,1.48,.31,.31)

  const gable=run(-6607.22,-10236.65,-6613.41,-10237.18)
  const flank=face(gable,gable.w/2,-5.29,pi/2)
  flank.w=10.58
  const terminal=streetRange({...survey('bear-gable',flank,gable.w,6.85,3.25,cream,tiles),
    gableEnds:[-1]},flank)
  const end=terminal.ends[-1]
  sash(end,0,7.43,2.11,1.09,2,2)
  sash(end,0,4.89,1.61,2.17)
  end.box(0,1.26,.5,4.01,3.77,1.16,cream)
  end.box(0,3.19,.61,4.29,.19,1.36,lead)
  const bay=terminal.model.elevation('bay',face(end,0,1.08),{width:4.01,top:3.19})
  for(const k of sides)sash(bay,k*.916,1.72,1.44,2.13)
  // SP4416 NW. The cart doors and loft shutters are inferred.
  parcel([[-6585,-10223],[-6571,-10220],[-6569,-10185],[-6573,-10170],
    [-6573,-10142],[-6585,-10142],[-6586,-10182]],gravel)
  path([[-6581.27,-10237],[-6582.76,-10225],[-6582,-10214],
    [-6580,-10190],[-6578,-10154],[-6578,-10138]],3.44,gravel)
  for(const [a,b,A,B,w,h,r] of [
    // Short return beside the carriage arch. The passage itself is
    // shaded on the plan but open in POX0070159.
    [-6580.23,-10217.38,-6574.56,-10216.85,6.11,5.86,2.04],
    [-6584.6,-10201.3,-6584.84,-10224.28,5.41,6.12,2.78],
    [-6586.18,-10181.8,-6586.2,-10201.2,5.12,4.53,2.45],
    [-6584.72,-10157.5,-6585,-10181.75,7.07,4.53,2.45],
    [-6586.3,-10147.65,-6586.3,-10157.5,6.13,3.68,2.19],
    [-6583.25,-10147.5,-6591.4,-10147.5,5.18,3.18,1.53],
    [-6570.95,-10217.37,-6570.95,-10204.6,6.92,4.15,2.65],
    [-6570.95,-10204.45,-6569.69,-10184.95,3.39,3.97,2.02],
    [-6573.74,-10167.21,-6573.61,-10142.38,5.86,3.83,2.2]
  ]){
    const f=run(a,b,A,B)
    const {front:yard}=streetRange(survey('bear-yard-'+Math.abs(b),f,w,h,r,stone,slate),f)
    const n=Math.round(yard.w/4.91)
    for(let j=0;j<n;j++){
      const x=yard.w*((j+.5)/n-.5)
      if(j%3===0||h<4&&j===1){
        const cart=h<4.41&&n>2
        yard.door({id:'door-'+j,x,width:cart?2.85:1.44,height:cart?2.79:2.42,
          paint:cart?paint:oak,paired:true})
        if(cart)for(const k of sides)for(const y of [.48,2.27])yard.box(x+k*.96,y,.095,.88,.059,.04,iron)
      }else sash(yard,x,1.68,1.27,1.47)
      if(h>4.41)sash(yard,x,h-1.07,1.11,1.16)
    }
  }
  // The pale tint continues behind the dashed west edge between
  // the stables. Interpret as an open cart shed. Bay spacing inferred.
  const shed=run(-6572.64,-10182.17,-6572.29,-10167.42)
  const depth=4.31
  const cart=building(shed,survey('bear-cart-shed',shed,depth,3.31,1.52,stone,slate))
  shed.footprint(0,-depth/2,shed.w,depth)
  pitch(shed,0,3.31,-depth/2,shed.w,depth,1.52,slate,stone)
  shed.box(0,1.33,-depth+.17,shed.w,3.96,.34,stone)
  shed.obstacle(0,-depth+.17,shed.w,.34)
  shed.box(0,3.17,-.14,shed.w,.28,.24,oak)
  cart.elevation('yard',shed).part('arcade',{kind:'frame',count:4,height:3.31})
  for(let i=0;i<4;i++){
    const x=(shed.w-.42)*(i/3-.5)
    shed.box(x,1.63,-.14,.21,3.06,.21,oak)
    shed.box(x,.04,-.14,.37,.93,.37,ashlar)
    shed.obstacle(x,-.14,.37,.37)
    for(const k of sides)if(i+k>=0&&i+k<=3)shed.beam(x,2.34,-.14,x+k*.84,3.12,-.14,.121,oak)
  }
}

// South side between the churchyard and Park Gate. Follow the plot
// breaks and back ranges on SP4416 NW. Heights from EA DSM/DTM.
// Provisional window spacing, roof materials and entrances.
function parkGateHouses(g){
  function range(start,ends,d,h,r,n,entry,wall,roof){
    const frame=run(...ends)
    const {front:f,rear}=streetRange(survey('park-gate-'+start,frame,d,h,r,wall,roof),frame)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(entry===i){
        f.door({id:'entry',x,width:1.13,height:2.24,paint})
        f.box(x,2.69,.24,1.92,.166,.633,trim)
      }else sash(f,x,1.72,1.32,1.68,3,4)
      sash(f,x,4.68,1.26,1.52,3,4)
      if(h>7.84)sash(f,x,7.28,1.18,1.21)
      if(h<7.84&&i%2===0)dormer(f,x,h+.12,false)
      sash(rear,x,4.49,1.17,1.36)
    }
    cornice(f,f.w,h)
    for(const k of sides)hotelStack(f,k*(f.w/2-.82),h+r-.36,-d/2)
  }
  // Separate chords preserve the passage and the change of bearing
  // west of the churchyard. The west end runs to the gate.
  range(-7.75,[-6634.3,-10239.5,-6641.42,-10240.21],11.47,6.93,2.89,2,1,stone,tiles)
  range(0,[-6641.42,-10240.21,-6651.7,-10241.78],10.5,8.84,3.15,3,1,ashlar,slate)
  range(10.53,[-6651.7,-10241.78,-6668,-10246.5],10.9,7.79,3.57,4,2,stone,tiles)
  range(23.62,[-6668,-10246.5,-6676.75,-10248.9],9.8,8.21,2.88,3,0,cream,slate)
  range(35.26,[-6679,-10250.7,-6686.5,-10252.1],7,6.78,3.57,2,1,stone,tiles)
  range(43.22,[-6686.5,-10252.1,-6692.4,-10253.2],10,6.46,3.44,2,0,ashlar,tiles)
  range('west',[-6692.4,-10253.2,-6703.1,-10255.55],8.1,6.97,3.14,4,1,stone,tiles)
  for(const [a,b,A,B,d,h,r] of [
    [-6708.51,-10252.68,-6719.68,-10249.16,5.12,6.06,2.71],
    [-6708.48,-10228.95,-6712.31,-10240.38,5.94,5.96,2.81],
    [-6715.12,-10228.08,-6719.06,-10239.57,5.09,4.1,2.08],
    [-6682.83,-10226.8,-6689.27,-10241.15,5.72,4.15,2.32],
    [-6635.73,-10106.41,-6639.42,-10121.29,5.83,4.21,2.47],
    [-6640.18,-10215.11,-6639.77,-10228.43,5.14,5.88,2.56],
    [-6659.87,-10214,-6661.85,-10230.95,4.13,4.59,2.36],
    [-6668.25,-10235,-6669.7,-10228.3,3.45,3.77,2.39],
    [-6684.87,-10220.21,-6679.98,-10216.48,4.63,3.51,1.54],
    [-6664.02,-10208.9,-6669.88,-10213.26,5.61,3.32,1.61],
    [-6690.8,-10218.98,-6696.9,-10226.63,3.47,3.15,1.4],
    [-6649.8,-10211.68,-6653.25,-10211.68,7.72,2.68,1.19],
    [-6641.6,-10211.76,-6647,-10211.76,5.92,3.15,1.36],
    [-6634.1,-10187.9,-6637.65,-10187.2,3.14,2.53,1.18],
    [-6655,-10148,-6655.75,-10140.5,3.1,2.86,1.37]
  ]){
    const frame=run(a,b,A,B)
    const {front:f}=streetRange(survey('park-yard-'+Math.abs(a),frame,d,h,r,stone,tiles),frame)
    f.door({id:'entry',x:f.w>4?-f.w*.29:0,width:1.12,height:2.2,paint:oak})
    if(f.w>4)sash(f,f.w*.25,1.57,1.09,1.07)
    if(f.w>9)sash(f,0,1.73,1.23,1.29)
  }
  // Narrow gardens between the lane and churchyard. Plot divisions
  // follow the plate, with inferred planting, paving and coping heights.
  parcel([[-6657,-10210],[-6640,-10210],[-6639,-10184],[-6654,-10181]],lawn)
  parcel([[-6659,-10231],[-6645,-10229],[-6645,-10212],[-6659,-10213]],gravel)
  path([[-6657,-10233],[-6656,-10212],[-6654,-10184]],1.18,gravel)
  for(const [a,b,A,B] of [[-6652.5,-10205,-6652,-10181],[-6640.5,-10204,-6639.75,-10183.5],
    [-6656,-10179,-6634,-10184],[-6696,-10197,-6688,-10157],[-6688,-10157,-6659,-10162]]){
    const f=run(a,b,A,B)
    const left=groundLevel(f,-f.w/2,0),right=groundLevel(f,f.w/2,0)
    const slope=Math.atan2(right-left,f.w),mid=(left+right)/2
    f.box(0,mid+.48,0,f.w,1.75,.3,stone,0,slope)
    f.box(0,mid+1.39,0,f.w,.12,.39,shadow,0,slope)
    f.obstacle(0,0,f.w,.3)
  }
  hedge(g,-6648,-10204,-6647.6,-10184,0,1.06)
  hedge(g,-6668,-10195,-6660,-10166,0,1.48)
  for(const [x,z,h] of [[-6650,-10201,4.5],[-6644,-10190,5.7],[-6650,-10186,4.8],
    [-6678,-10186,10],[-6669,-10172,14],[-6698,-10190,11],[-6694,-10178,8],[-6691,-10167,13],[-6688,-10157,10],[-6685,-10147,12]])
    broadleaf(g,x,z,h,h>7)
}

// OS 25-inch SP4416NW. The rectory and Woodstock House are separated
// by the churchyard bend. The returns and service courts are estimated.
function rectoryLane(g){
  // NHLE 1262191. Fell's gable between Strong's parapeted additions.
  // Keep the late Victorian bay, omit the later narrow modern lights.
  const axis=run(-6683.8,-10215.6,-6695.6,-10215.1)
  const spine=face(axis,2.37,-8.32,pi/2)
  spine.w=16.64
  const core=streetRange({...survey('rectory',spine,4.74,7.16,3.18,stone,tiles),
    gableEnds:[-1,1]},spine)
  const entry=core.ends[-1]
  entry.door({id:'entry',paired:true,width:1.68,height:2.44,paint})
  entry.box(0,2.98,.4,2.72,.21,1.02,trim)
  for(const k of sides){
    entry.beam(k*.97,2.44,.12,k*.97,2.88,.69,.14,trim)
    hotelStack(spine,k*6.36,10.16,-2.37)
  }
  sash(entry,0,4.62,1.23,1.83,3,2)
  sash(entry,0,7.63,1.07,1.38,3,2)
  sash(core.ends[1],0,4.51,1.35,1.76,3,2)
  for(const k of sides){
    const f=face(axis,k*4.29,-.27)
    f.w=3.84
    const {front,rear}=streetRange(survey('rectory-'+(k<0?'east':'west'),f,12.56,6.23,2.25,ashlar,tiles),f)
    front.box(0,6.49,0,f.w,.84,.35,ashlar)
    front.box(0,6.93,0,f.w+.14,.15,.47,trim)
    for(const j of sides)front.box(j*1.7,3.34,.09,.37,7.52,.42,trim)
    if(k<0)front.bay({id:'canted',x:0,width:3.05,frontWidth:1.86,projection:.87,
      base:0,top:2.88,y:1.64,height:1.89,surround:cream,trim})
    else sash(front,0,1.71,1.64,2.04,1,2)
    front.opening({id:'upper',kind:'segmental',x:0,y:4.54,width:1.52,height:1.95,lights:3,rows:2})
    front.box(0,5.59,.13,.25,.34,.31,trim)
    sash(rear,0,4.53,1.27,1.78,3,2)
  }
  for(const side of [core.front,core.rear]){
    sash(side,side===core.front?7.15:-7.15,1.84,1.18,1.74,3,2)
    sash(side,side===core.front?7.15:-7.15,4.64,1.18,1.74,3,2)
  }
  path([[-6688,-10219],[-6690,-10215.6]],1.95)

  // NHLE 1252573. Six bays, Doric portico, storey bands and rear
  // return. The covering before the concrete re-roofing is inferred.
  const f=run(-6628.5,-10083.7,-6634.08,-10102.9)
  // SP4416 NW places the back wall on the lane, beyond the
  // narrower service return. Keep the portico on its measured axis.
  const depth=16.47
  const spec=survey('woodstock-house',f,depth,9.64,3.21,ashlar,tiles,'hipped')
  const house=building(f,spec)
  f.block(0,-depth/2,f.w,depth)
  // The garden terrace falls nearly two metres at the back corner.
  f.box(0,3.01,-depth/2,f.w,13.26,depth,spec.wall)
  hip(f,f.w,depth,9.64,3.21,tiles)
  const facade=house.elevation('garden',f)
  const side=house.elevation('north',face(f,f.w/2,-depth/2,pi/2),{width:depth})
  const back=house.elevation('rear',face(f,0,-depth,pi))
  const south=house.elevation('south',face(f,-f.w/2,-depth/2,-pi/2),{width:depth})
  for(const wall of [facade,side,back,south]){
    const count=wall===south?4:6
    for(let i=0;i<count;i++){
      const x=wall.w*((i+.5)/count-.5)
      const main=wall===facade&&(i===2||i===3)
      if(wall===side&&i>=3)continue
      if(wall===side&&(i===0||i===2)){
        wall.door({id:'door-'+i,x,width:1.19,height:2.14,fanlight:'round',fanHeight:.59,paint})
        if(i===0)wall.box(x,3.01,.49,2.18,.21,1.17,trim)
      }else if(!main)sash(wall,x,1.74,1.15,1.89,3,2)
      sash(wall,x,5.02,1.15,1.86,3,2)
      sash(wall,x,8.09,1.09,1.43,3,2)
    }
    for(const y of [3.36,6.64])wall.box(0,y,.06,wall.w+.11,.174,.22,trim)
    cornice(wall,wall.w,9.61)
  }
  facade.door({id:'portico',width:1.48,height:2.3,fanlight:'square',fanHeight:.46,paint})
  facade.box(0,3.26,.93,4.61,.42,2.27,trim)
  for(const k of sides){
    facade.cyl(k*1.74,1.57,1.69,.21,.26,2.94,ashlar,12)
    for(const y of [.17,2.95])facade.box(k*1.74,y,1.69,.64,.21,.64,trim)
    facade.obstacle(k*1.74,1.69,.52,.52)
    f.box(k*6.72,11.97,-depth/2,1.34,3.86,.82,'#b79767')
  }
  // The ground drops behind the house. Survey the service wing on
  // its own sill so that the lower end rests on the lane level.
  const wing=run(...f.survey(f.w/2,-5.91),...f.survey(f.w/2+7.65,-5.91))
  const {front}=streetRange(survey('woodstock-house-wing',wing,8.23,7.33,2.71,stone,tiles),wing)
  for(const x of [-1.43,1.43])for(const y of [1.74,4.83])sash(front,x,y,1.09,1.71,3,2)
  // Woodstock House, SP4416 NW. Dotted oval carriage drive, lane
  // entrance and path to Home Lodge. The open centre is grass. Follow
  // the conifer and broadleaf symbols round the eastern and south beds.
  parcel([[-6634,-10127],[-6576,-10126.4],[-6572,-10042],[-6618,-10038],
    [-6626,-10064],[-6633,-10088]],lawn)
  oval(-6604,-10095,22.6,26.55,0,gravel,.864)
  path([[-6599.7,-10132],[-6599.7,-10126.6],[-6595.6,-10124.3],
    [-6592.8,-10120.5],[-6589.8,-10113.6]],3.16)
  path([[-6629.32,-10093.8],[-6624.82,-10094.2]],3.34)
  path([[-6599.3,-10070.6],[-6597.9,-10066.6],[-6597.4,-10062.2]],1.27)
  hedge(g,-6576.3,-10125.4,-6574.6,-10080.9,0,1.49)
  hedge(g,-6574.6,-10080.9,-6572.2,-10043.4,0,1.18)
  hedge(g,-6628.3,-10082.1,-6620.1,-10063.2,0,1.23)
  for(const [a,b,h] of [[-6578.7,-10095.2,10.8],[-6579.3,-10067.6,12.5],
    [-6602.4,-10057.3,11.4],[-6622.2,-10117.7,8.9]])broadleaf(g,a,b,h,true)
  for(const [a,b,h,seed] of [[-6579.8,-10104.7,10.6,440],[-6580.3,-10078.4,9.3,441],
    [-6590.2,-10064.2,12.1,442],[-6576.4,-10055.3,11.2,443],
    [-6586.9,-10054.2,9.7,444],[-6614.8,-10052.1,10.6,445]])tree(g,a,b,h,seed,true)
}

export function woodstockCentre(g){
  rectoryLane(g)
  parkGateHouses(g)
  // POX0117212 (Taunt, 1906). Pruned trees staggered along both
  // kerbs. Their exact spacing and crown sizes are estimated.
  for(const [a,b,h] of [[-6682,-10254.15,5.6],[-6666,-10251.4,6.1],[-6650,-10248.2,5.3],
    [-6632,-10245.7,5.8],[-6617,-10242.7,5.2],[-6674,-10262.8,5.4],[-6658,-10260.7,6.2],
    [-6641,-10258.8,5.7],[-6625,-10257.1,5.1],[-6611,-10255.5,5.9]])broadleaf(g,a,b,h)
  townHall()
  church()
  churchyard(g)
  bear()
}
