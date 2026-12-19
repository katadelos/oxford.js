import * as T from 'three'
import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {run,face,pitch,shell,passage,arch,door,sides,pi,lead,iron,oak,pane,trim,brick} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'

// Woodstock c.1905. OS 25-inch at BM 327.3, Park Street and Market
// Place, and EA 1 m DSM/DTM at E444360–444488 N216630–216750.
// Stone finishes, leaded glazing and the two heraldic groups approximate.
const stone='#c3ad8a',ashlar='#cdb792',cream='#e8ddc4',shadow='#a79274'
const tiles='#766756',slate='#5b6065',gilt='#c09a58',paint='#344639'

function sash(f,x,y,w,h,n=2,rows=3){
  framedSash(f.box,x,y,0,w,h,pane,cream,trim,n,rows,1,f.cut?.(x,y,w,h)??.046)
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
  const p=site(0,0,-6529.05,-10240.17,.061)
  parcel([[-6562,-10246],[-6536,-10251],[-6517,-10250],[-6517,-10224],[-6541,-10231]],gravel)
  p.block(0,0,17.14,12.83)
  p.box(0,4.51,0,17.14,12.08,12.83,ashlar)
  hip(face(p,0,6.415),17.14,12.83,10.56,3.34,tiles)
  for(let i=0;i<4;i++){
    const side=i%2===0,w=side?17.14:12.83
    const f=face(face(p,0,0,i*pi/2),0,side?6.415:8.57)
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
        door(bay,0,1.63,3.32,oak)
        for(const k of sides){
          bay.box(k*.99,1.81,.161,.23,3.57,.33,trim)
          bay.beam(k*1.31,3.76,.32,k*.16,4.44,.32,.19,trim)
        }
        shield(bay,3.68,.38)
      }else{
        roundHead(bay,0,3.63,1.12)
        if(side&&j===-1){
          door(bay,0,2.17,3.45,oak)
          bay.box(0,3.52,.233,2.48,.16,.36,trim)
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
  t.box(0,10.11,0,6.78,23.44,6.56,ashlar)
  t.block(0,0,6.78,6.56)
  for(const y of [.51,6.2,12.12,15.37,21.42]){
    t.box(0,y,0,7.14,.215,6.92,trim)
    t.box(0,y-.17,0,7.03,.124,6.79,shadow)
  }
  for(let i=0;i<4;i++){
    const f=face(face(t,0,0,i*pi/2),0,i%2?3.39:3.28)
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
      door(f,0,1.81,3.04,oak)
      f.box(0,3.38,.31,2.74,.23,.83,trim)
      for(const k of sides)f.box(k*1.06,3.04,.21,.257,.531,.44,shadow)
    }
    roundHead(f,0,8.88,.81)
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
  function range(left,right,front,rear,h,r,roof=lead){
    const w=right-left,d=rear-front,x=(left+right)/2,z=(front+rear)/2
    p.box(x,h/2-.87,z,w,h+1.74,d,stone)
    pitch(p,x,h,z,w,d,r,roof,stone)
    p.block(x,z,w,d)
  }
  range(1.89,24.91,6.56,14.48,8.89,.81)
  range(6.78,38.72,1.56,6.56,5.52,.72,tiles)
  range(1.89,24.91,14.48,19.74,5.08,.61)
  range(24.91,38.72,6.56,16.26,6.73,2.44,tiles)
  const north=face(p,22.75,1.56,pi)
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
  const south=face(p,0,19.74)
  south.box(13.4,5.39,0,23.04,.45,.461,trim)
  for(let i=0;i<5;i++){
    const x=4.18+i*4.58
    for(const f of [face(p,x,14.48),face(p,x,6.56,pi)]){
      lancet(f,0,6.59,2.23,1.84,3,.53)
      f.box(0,8.91,0,4.61,.32,.47,trim)
    }
    buttress(south,x-2.08,4.51)
    if(i===2){
      door(south,x,1.62,2.29,oak)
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
  const choir=face(p,31.82,16.26)
  for(const k of sides)lancet(choir,k*3.44,1.64,2.39,3.91,k<0?2:3,1.12)
  buttress(choir,0,5.26)
  lancet(face(p,38.72,11.41,pi/2),0,1.28,4.96,5.99,5,2.19)
  const west=face(p,1.89,10.52,-pi/2)
  lancet(west,0,4.27,4.56,4.51,5,1.78)
  range(-.61,1.89,7.61,13.49,3.35,1.33,tiles)
  const porch=face(p,-.61,10.54,-pi/2)
  door(porch,0,1.89,2.23,oak)
  arch(porch,0,2.37,1.11,.94,.212,.223,trim)
  for(const k of sides)buttress(porch,k*2.61,2.91)
}

function churchyard(g){
  parcel([[-6640,-10240],[-6592,-10234],[-6592,-10140],[-6615,-10140],[-6639,-10213]],lawn)
  path([[-6637,-10243],[-6636,-10215],[-6628,-10203],[-6622,-10175],[-6604,-10139]],1.92)
  path([[-6636,-10215],[-6631,-10215]],2.12)
  path([[-6629,-10203],[-6591,-10203]],1.47)
  // Two openings in the low churchyard wall, one on the tower door
  // and the other on the west path. Leave the churchyard route clear.
  for(const ends of [
    [-6634.89,-10241.13,-6629.68,-10240.21],[-6626.72,-10239.71,-6613.56,-10237.66],
    [-6638.69,-10214.22,-6635.28,-10191.35],[-6635.28,-10191.35,-6624.21,-10143.86],
    [-6624.21,-10143.86,-6606.11,-10140.09],[-6602.81,-10139.98,-6592.28,-10139.58]
  ]){
    const f=run(...ends)
    f.box(0,.064,0,f.w,1.71,.42,stone)
    f.box(0,.95,0,f.w+.05,.15,.51,trim)
    f.obstacle(0,0,f.w,.43)
  }
  for(const [a,b] of [[-6634.89,-10241.13],[-6629.68,-10240.21],[-6626.72,-10239.71]]){
    const post=site(0,0,a,b)
    post.box(0,.48,0,.61,2.48,.61,ashlar)
    post.box(0,1.74,0,.78,.15,.78,trim)
    post.ball(0,1.99,0,.22,.23,.22,stone)
    post.obstacle(0,0,.61,.61)
  }
  path([[-6627,-10230],[-6628,-10226]],1.68)
  for(let j=0;j<11;j++)for(let i=0;i<9;i++){
    const a=-6624.3+i*3.38,b=-10200+j*4.86
    if(a< -6624+j*1.31||a> -6595||(j*11+i*17)%5===0)continue
    const f=site(0,0,a,b+.14*((i+j)%4),.05)
    const h=.74+((i*11+j*7)%8)*.049
    if((j+3*i)%8===0){
      f.box(0,.25,0,1.89,1.04,.832,stone)
      f.box(0,.836,0,2.11,.192,.982,trim)
      f.obstacle(0,0,1.89,.83)
    }else{
      f.box(0,h/2-.27,0,.17,h+.54,.666,ashlar)
      f.cyl(0,h,0,.33,.33,.17,ashlar,13,pi/2)
      f.obstacle(0,0,.2,.67)
    }
  }
  for(const [a,b,h] of [[-6621,-10200,8.4],[-6601,-10198,9.15],[-6598,-10156,7.16]])tree(g,a,b,h)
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
  d.box(0,y+.83,-.9,1.65,1.75,1.84,stone)
  if(h)hip(face(d,0,.14),1.94,2.02,y+1.68,.596,tiles)
  else pitch(face(d,0,-.91,pi/2),0,y+1.68,0,2.26,1.88,.762,tiles,stone)
  sash(d,0,y+.88,1.22,1.17,2,2)
}

function bear(){
  const main=run(-6571.87,-10232.49,-6590.52,-10235.21)
  const d=9.82
  passage(main,d,9.47,1.97,2.71,.91,stone)
  pitch(main,0,9.47,-d/2,main.w,d,3.47,tiles,stone)
  for(const k of sides){
    hotelStack(main,k*8.77,12.66,-4.97)
    for(const i of [1,2]){
      const x=k*i*3.77
      sash(main,x,1.79,1.4,2.12)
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
    sash(main,x,5.28,1.41,2.23)
    sash(main,x,8.11,1.41,1.22,3,1)
    dormer(main,x,9.73,true)
    const rear=face(main,0,-d,pi)
    for(const y of [5.12,8.17])sash(rear,x,y,1.16,1.42)
  }
  const wing=run(-6591.09,-10235.25,-6607.22,-10236.65)
  shell(wing,8.98,6.78,3.38,stone,tiles)
  for(const x of [-6.31,-2.2,1.82,6.12])sash(wing,x,5.02,1.62,2.21)
  for(const x of [-6.31,-2.2,3.89,6.12])sash(wing,x,1.81,1.41,2.03)
  door(wing,.86,1.79,2.65,paint)
  arch(wing,.86,2.78,.95,.62,.21,.133,trim)
  wing.box(.86,3.49,.61,2.99,.173,1.48,lead)
  for(const k of sides){
    const x=.86+1.19*k
    wing.beam(x,2.46,.14,x,3.42,1.21,.067,iron)
    arch(face(wing,x,.63,pi/2),0,3.04,.337,.337,.02,.055,iron)
    dormer(wing,k*4.26,7.11,false)
    hotelStack(wing,k*7.71,10.23,-4.48)
  }
  const sign=face(wing,-7.79,0)
  sign.box(0,3.39,1.48,.148,7.31,.148,cream)
  sign.box(0,6.79,1.48,.194,.142,2.38,iron)
  for(const k of sides)sign.sign('THE BEAR',k*.077,5.85,1.54,1.91,1.31,'#422e20','#edd798',k*pi/2)
  sign.obstacle(0,1.48,.17,.17)

  const end=run(-6607.22,-10236.65,-6613.41,-10237.18)
  end.box(0,2.65,-5.29,end.w,8.41,10.58,cream)
  end.block(0,-5.29,end.w,10.58)
  pitch(face(end,0,-5.29,pi/2),0,6.85,0,10.81,end.w,3.25,tiles,cream)
  sash(end,0,7.43,2.11,1.09,2,2)
  sash(end,0,4.89,1.61,2.17)
  end.box(0,1.26,.5,4.01,3.77,1.16,cream)
  end.box(0,3.19,.61,4.29,.19,1.36,lead)
  for(const k of sides)sash(face(end,0,1.08),k*.916,1.72,1.44,2.13)
  parcel([[-6586,-10223],[-6578,-10222],[-6577,-10160],[-6585,-10160]],gravel)
  path([[-6581.27,-10237],[-6582.76,-10225],[-6582,-10214]],3.44)
  for(const [a,b,A,B,w,h,r] of [
    [-6584.6,-10201.3,-6584.84,-10224.28,5.41,6.12,2.78],
    [-6584.5,-10159.5,-6584.74,-10199.78,7.07,4.53,2.45],
    [-6570.95,-10217.37,-6570.32,-10204.6,5.28,4.15,2.65],
    [-6573.45,-10203.23,-6572.81,-10184.76,6.23,3.97,2.32],
    [-6573.74,-10167.21,-6573.61,-10142.38,5.86,3.83,2.2]
  ]){
    const yard=run(a,b,A,B)
    shell(yard,w,h,r,stone,slate)
    const n=Math.round(yard.w/4.91)
    for(let j=0;j<n;j++){
      const x=yard.w*((j+.5)/n-.5)
      if(j%3===0)door(yard,x,1.44,2.54,oak)
      else sash(yard,x,1.68,1.27,1.47)
      if(h>4.41)sash(yard,x,h-1.07,1.11,1.16)
    }
  }
}

// South side between the churchyard and Park Gate. Follow the plot
// breaks and back ranges on SP4416 NW. Heights from EA DSM/DTM.
// Provisional window spacing, roof materials and entrances.
function parkGateHouses(){
  const line=run(-6641.18,-10240.19,-6691.63,-10250.88)
  function range(start,end,d,h,r,n,entry,wall,roof){
    const f=face(line,(start+end-line.w)/2,0)
    f.w=end-start
    const rear=shell(f,d,h,r,wall,roof)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(entry===i){
        door(f,x,1.13,2.36,paint)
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
  range(0,10.53,11.02,8.84,3.15,3,1,ashlar,slate)
  range(10.53,23.62,12.28,7.79,3.57,4,2,stone,tiles)
  range(23.62,33.34,10.01,8.21,2.88,3,0,cream,slate)
  range(35.26,43.22,8.16,6.78,3.57,2,1,stone,tiles)
  range(43.22,line.w,7.98,6.46,3.44,2,0,ashlar,tiles)
  for(const [a,b,A,B,d,h,r] of [
    [-6640.18,-10215.11,-6640.05,-10228.57,5.14,5.88,2.56],
    [-6659.34,-10213.04,-6661.27,-10230.74,5.52,4.59,2.36],
    [-6671.91,-10228.57,-6675.75,-10241.08,4.55,3.77,2.39]
  ]){
    const f=run(a,b,A,B)
    shell(f,d,h,r,stone,tiles)
    door(f,-3.61,1.12,2.32,oak)
    for(const x of [0,3.79])sash(f,x,1.73,1.23,1.29)
  }
}

export function woodstockCentre(g){
  parkGateHouses()
  townHall()
  church()
  churchyard(g)
  bear()
}
