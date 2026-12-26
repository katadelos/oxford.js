import {churchyard} from './fulbrookChurchyard.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {face,sides,pi,iron,oak,lead} from '../../architecture/range.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {wall,window,porch,roundArch,rubble,dress,shade,lip,slates,plaster} from './fulbrookChurchFabric.js'

// OS 25-inch SP2513, plot 104. The doorway and the NE projection fix
// the skew. Keep the old level platform just under the church, leaving
// the fall to the orchard. EA burford-dtm.tif is 114m OD near the porch.
const a=-25165,b=-6526.3,turn=-.155,c=Math.cos(turn),s=Math.sin(turn)
function foundation(){
  const level=site(0,0,a,b,turn).datum
  gradeTerrain(a-17,b-20,a+24,b+9,(X,Z,h)=>{
    const [A,B]=grid(X,Z),x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
    const r=Math.min(Math.max(Math.abs(x-.42)-8.83,Math.abs(z+4.21)-4.21),
      Math.max(Math.abs(x-13.01)-3.76,Math.abs(z+2.72)-2.19),
      Math.max(Math.abs(x-6.55)-2.7,Math.abs(z+8.96)-3.47),
      Math.max(Math.abs(x)-1.86,Math.abs(z-1.05)-1.14))
    const t=Math.max(0,Math.min(1,(r-2)/4.5))
    return level+(h-level)*t*t*(3-2*t)
  })
}

function south(f,model,order){
  // Taunt 1892 POX0132482–4. The west pair are staggered. At the east
  // end the hood gives way to the pointed two-light plate and small eye.
  const front=wall(model,'south',face(f,2.905,0),12.69,6.69)
  front.order=order
  porch(f,front,model)
  window(front,'west',-5.485,1.445,1.083,1.769,2)
  window(front,'clerestory-west',-5.25,3.872,1.251,1.658,2,0,'plain')
  window(front,'middle',-.239,1.38,1.127,1.754,2)
  window(front,'clerestory-middle',-.021,3.872,1.251,1.658,2)
  window(front,'plate',3.423,1.24,1.107,2.689,2,.797,'plate')
  window(front,'clerestory-east',3.423,4.224,1.251,1.306,2)
  const pipes=retain(front,'fulbrook-rainwater')
  for(const x of [-6.232,1.319,5.768]){
    pipes.cyl(x,2.889,.095,.053,.053,5.886,iron,10)
    pipes.cyl(x,5.813,.116,.166,.067,.271,iron,8)
    for(const y of [.23,1.386,3.617,5.592])pipes.box(x,y,.094,.158,.068,.188,iron)
  }
  // The patch of herringbone beside the bales (OHCT, Four Cotswold
  // Churches). Its precise buried limits behind the ivy are unclear.
  const patch=retain(front,'fulbrook-herringbone')
  for(const [y,start,n,tilt] of [[.614,1.707,6,-.63],[.801,1.684,6,.63],
    [.988,1.699,5,-.63],[1.175,1.671,6,.63],[1.362,1.824,4,-.63]]){
    for(let i=0;i<n;i++)patch.box(start+i*.166,y,-.013,.221,.085,.053,
      (i+n)%3?'#bba98c':'#ab9a7e',0,tilt)
  }
  front.box(0,6.01,-.114,12.74,.131,.412,shade)
  front.box(0,6.714,-.205,12.74,.132,.59,dress)
}

// 1913, after Walker & Son's restoration of 1892 and before the
// 2005 north aisle conversion. POX0115757 shows the pews and trusses.
export function fulbrookChurch(s){
  foundation()
  const f=site(0,0,a,b,turn)
  const outline=[[-8.41,0],[-1.86,0],[-1.86,2.172],[1.86,2.172],[1.86,0],
    [9.25,0],[9.25,-.53],[16.77,-.53],[16.77,-4.91],[9.25,-4.91],
    [9.25,-12.43],[3.85,-12.43],[3.85,-8.42],[-8.41,-8.42]]
  f.footprintPolygon(outline)
  const model=building(f,{id:'fulbrook/st-james',width:25.18,depth:14.602,eaves:6.69,
    wall:rubble,period:1913,outline:outline.map(p=>f.survey(...p)),
    source:'OS SP2513 plot 104, NHLE 1199969, Taunt POX0132482–4 and POX0115757',
    inferred:'Thickness, tower height, roof framing, secondary windows and carved sections'})
  const order=gothicOrder(f,{stone:dress,trim:lip,edge:shade,style:'earlyEnglish'})
  south(f,model,order)
  tower(f,model,order)
  aisle(f,model,order)
  chancel(f,model,order)
  nave(f,model)
  fittings(f)
  churchyard(s,order)
  order.finish()
}

// POX0069842 (1890–1910) shows the sloping aisle return from the NW
// despite the catalogue direction. The tower has a plain coping and
// a small dial set above the slit on the south (Taunt POX0132482).
function tower(f,model,order){
  const cx=-5.925,cz=-2.715
  for(const [side,x,z,theta,w] of [
    ['south',cx,0,0,4.97],['west',-8.41,cz,-pi/2,5.43],
    ['east',-3.44,cz,pi/2,5.43],['north',cx,-5.43,pi,4.97]]){
    const g=wall(model,'tower-'+side,face(f,x,z,theta),w,12.46,{depth:.57,lined:false})
    g.order=order
    window(g,'belfry',0,8.51,1.47,2.214,2,.823,'bells')
    order.label(g,{width:1.584,spring:9.901,rise:.881})
    if(side==='west')window(g,'lancet',-.793,1.902,.672,2.741,1,.479)
    if(side==='south'){
      window(g,'slit',.193,4.88,.316,.91,1,.239)
      g.part('dial',{kind:'dial',x:.193,y:6.544,width:.73,height:.767})
      const dial=retain(g,'fulbrook-dial')
      dial.box(.193,6.544,.055,.73,.767,.149,dress)
      dial.beam(.163,6.852,.139,.162,6.547,.366,.031,iron)
      dial.beam(.163,6.474,.136,.162,6.547,.366,.033,iron)
      for(let j=-4;j<=4;j++)dial.beam(.164+.254*Math.sin(j*.39),6.704-.32*Math.cos(j*.39),.135,
        .164+.309*Math.sin(j*.39),6.704-.392*Math.cos(j*.39),.135,.017,shade)
    }
    if(side==='east'){
      g.cutThrough({width:2.467,sill:-.1,head:3.99,rise:.812,pointed:true})
      g.part('arch',{kind:'passage',x:0,y:1.995,width:2.467,height:3.99})
      g.solid(-w/2,-1.2335)
      g.solid(1.2335,w/2)
      order.label(g,{spring:3.178,width:2.515,rise:.85,drop:3.06,stops:false})
    }else g.solid(-w/2,w/2)
  }
  for(const [y,t,w,d,col] of [[7.002,.11,5.192,5.655,dress],[11.722,.122,5.233,5.684,shade],
    [11.824,.093,5.311,5.764,dress],[12.482,.147,5.208,5.673,dress],[12.581,.068,5.065,5.541,lip]])
    for(const k of sides){
      f.box(cx,y,cz+k*(d-.588)/2,w,t,.588,col)
      f.box(cx+k*(w-.588)/2,y,cz,.588,t,d-1.176,col)
    }
  for(const y of [4.51,7.223])f.box(cx,y,cz,4.75,.164,5.25,oak)
  f.box(cx,12.127,cz,4.753,.125,5.241,lead)
  for(const k of sides)for(let j=0;j<27;j++){
    const w=j%2?.288:.411
    f.box(cx+k*(2.489-w/2),.219+j*.429,.006,w,.409,.031,j%3?dress:shade)
  }
}

function parapet(g,h){
  g.box(0,h-.648,-.106,g.w+.174,.126,.403,shade)
  g.box(0,h-.556,-.153,g.w+.238,.072,.536,dress)
  g.box(0,h+.006,-.206,g.w+.15,.146,.619,dress)
}

// The north aisle roof cuts against the north edge of the nave.
// NHLE 1199969, POX0069842 and the low ridge on POX0010866.
function aisle(f,model,order){
  const back=wall(model,'aisle',face(f,-2.28,-8.42,pi),12.26,3.992)
  back.order=order
  back.solid(-6.13,6.13)
  parapet(back,3.992)
  window(back,'east',-4.712,1.327,1.362,1.586,2)
  for(const x of [1.676,4.679])window(back,x<2?'middle':'west',x,.824,1.248,2.208,2,.63,'aisle')
  back.part('blocked',{kind:'door',x:-1.872,y:1.21,width:1.398,height:2.42})
  roundArch(face(back,-1.872,.004),.699,1.704,.017)
  const west=wall(model,'aisle-west',face(f,-8.41,-6.925,-pi/2),2.99,3.992,
    {rake:[[1.495,6.175]]})
  west.order=order
  west.solid(-1.495,1.495)
  window(west,'lancet',.109,1.659,.442,.877,1,.238)
  for(const h of [3.38,3.99])west.beam(-1.496,h,.014,1.495,h+2.172,.014,.149,dress)
  const incline=Math.atan2(2.172,2.99),length=Math.hypot(2.172,2.99)
  f.box(-2.28,4.464,-6.925,11.789,.186,length,slates,0,0,-incline)
  for(let j=1;j<6;j++){
    const x=-8.41+12.26*j/6
    f.box(x,4.233,-6.925,.124,.192,length,oak,0,0,-incline)
  }
  for(let j=1;j<4;j++)f.beam(-8.41+3.067*j,3.562,-8.27,-8.41+3.067*j,5.63,-5.44,.072,lead)

  // POX0069842 shows a stone parapet returning round both angles.
  const arm=wall(model,'transept',face(f,6.55,-12.43,pi),5.4,5.81)
  arm.order=order
  window(arm,'north',.046,1.056,1.839,3.287,2,1.199,'net')
  order.label(arm,{x:.046,spring:3.144,width:1.939,rise:1.265})
  arm.solid(-2.7,2.7)
  parapet(arm,5.81)
  const right=wall(model,'transept-east',face(f,9.25,-8.93,pi/2),7,5.81)
  right.order=order
  window(right,'three',1.305,1.715,1.86,2.08,3)
  right.solid(-3.5,3.5)
  parapet(right,5.81)
  const left=wall(model,'transept-west',face(f,3.85,-10.425,-pi/2),4.01,5.81)
  left.solid(-2.005,2.005)
  parapet(left,5.81)
  f.box(4.102,4.519,-6.925,.501,1.468,2.99,rubble)
  f.box(6.55,5.289,-8.93,5.129,.169,6.926,lead)
  for(const z of [-8.86,-11.92])f.box(6.55,5.056,z,5.137,.252,.201,oak)
  for(let i=-2;i<=2;i++)f.box(6.55+i*.902,5.139,-8.93,.109,.152,6.694,oak)
  f.box(6.55,5.626,-8.925,.188,.113,6.979,dress)
  arm.box(0,6.039,-.184,.113,.538,.147,dress)
}

function chancel(f,model,order){
  // The short window sits over a lintelled door, off centre.
  // Three unequal lancets fit under one head in POX0132483.
  const south=wall(model,'chancel-south',face(f,13.01,-.53),7.52,4.112)
  south.order=order
  south.solid(-3.76,3.76)
  window(south,'low',-2.046,2.267,1.304,1.316,2,0,'plain')
  window(south,'east',1.627,1.387,1.427,2.049,2)
  south.cutThrough({width:.918,x:-2.046,sill:.006,head:1.992})
  south.part('priest',{kind:'door',x:-2.046,y:1,width:.918,height:1.986})
  for(let i=-3;i<=3;i++)south.box(-2.046+i*.13,.99,-.229,.128,2.009,.074,oak)
  const straps=retain(south,'fulbrook-priest-door')
  for(const y of [.36,1.57])straps.box(-2.046,y,-.184,.757,.063,.039,iron)
  south.box(-2.046,2.064,-.067,1.129,.153,.28,dress)
  for(const k of sides)south.box(-2.046+k*.539,1,.001,.157,2.126,.166,dress)
  const north=wall(model,'chancel-north',face(f,13.01,-4.91,pi),7.52,4.112)
  north.order=order
  north.solid(-3.76,3.76)
  window(north,'lancet',1.752,1.193,.689,2.068,1,.463)
  const east=wall(model,'east',face(f,16.77,-2.72,pi/2),4.38,4.112,{rake:[[0,6.696]]})
  east.order=order
  east.solid(-2.19,2.19)
  window(east,'lewis',0,1.817,1.464,2.784,3,.72,'east')
  order.label(east,{spring:3.881,width:1.61,rise:.804})
  for(const k of sides){
    east.beam(k*2.261,4.109,.007,0,6.832,.007,.139,dress)
    f.box(13.016,5.404,-2.72+k*1.095,7.444,.137,3.528,slates,0,0,k*.868)
  }
  east.box(0,6.806,-3.729,.143,.139,7.612,dress)
  const cross=retain(east,'fulbrook-east-cross')
  cross.box(0,7.015,-.079,.091,.678,.099,dress)
  cross.box(0,7.093,-.079,.463,.113,.102,dress)
  for(const z of [-6.863,-4.958,-3.065,-1.232]){
    east.box(0,4.08,z,3.802,.166,.155,oak)
    for(const k of sides){
      east.beam(k*1.917,4.071,z,0,6.423,z,.156,oak)
      east.beam(k*1.528,3.72,z,k*.601,5.225,z,.12,oak)
      east.box(k*1.739,3.874,z,.173,.814,.147,oak)
    }
    east.box(0,5.237,z,2.015,.158,.144,oak)
  }
  for(const k of sides)east.box(k*1.04,5.037,-3.841,.144,.168,6.811,oak)
}

// Four pointed spans as NHLE 1199969 and POX0115757, though Kelly's
// Oxfordshire p.96 describes five round arches. The short columns have
// a flared scalloped neck below a square abacus. Preserve the side
// view through all four arches towards the north font.
function nave(f,model){
  const arcade=wall(model,'arcade',face(f,2.905,-4.91),12.69,6.69,
    {base:2.164,paint:plaster,lined:false})
  const step=3.043
  for(let i=-2;i<=2;i++){
    const x=i*step
    if(i<2){
      const u=x+step/2
      arcade.cutThrough({x:u,width:2.477,sill:2.164,head:3.719,rise:1.4,pointed:true})
      arcade.part('arch-'+(i+2),{kind:'passage',x:u,y:1.86,width:2.477,height:3.72})
    }
    const p=retain(face(arcade,x,-.26),'fulbrook-arcade')
    p.cyl(0,1.106,0,.268,.268,1.914,dress,18)
    p.cyl(0,.166,0,.353,.382,.229,shade,14)
    p.cyl(0,1.874,0,.309,.302,.061,lip,14)
    p.cyl(0,1.995,0,.372,.266,.214,dress,16)
    for(let j=0;j<12;j++){
      const t=j*pi/6
      p.cyl(.318*Math.cos(t),2.006,.318*Math.sin(t),.081,.019,.191,lip,8)
    }
    p.box(0,2.137,0,.799,.127,.779,dress)
    p.obstacle(0,0,.662,.662)
  }
  // Complete the two end responds against their cross walls.
  f.box(-3.245,1.112,-5.173,.421,2.293,.519,plaster)
  f.box(9.001,1.112,-5.173,.498,2.293,.519,plaster)
  const rear=face(f,2.905,-5.43,pi)
  rear.w=arcade.w
  parapet(rear,6.69)
  const g=wall(model,'chancel-arch',face(f,9.25,-2.715,pi/2),5.43,6.69)
  g.cutThrough({width:2.829,sill:-.137,head:3.362,rise:1.4145})
  g.part('chancel-arch',{kind:'passage',x:0,y:1.687,width:2.829,height:3.362})
  g.solid(-2.715,-1.4145)
  g.solid(1.4145,2.715)
  const opening=retain(face(f,8.73,-2.715,-pi/2),'fulbrook-chancel-arch')
  for(const j of [0,1]){
    const r=1.4145+j*.226
    roundArch(opening,r,1.9475,.022+j*.114)
    for(const k of sides){
      opening.cyl(k*(r+.113),1.009,.109+j*.109,.098,.098,1.741,dress,12)
      opening.cyl(k*(r+.113),1.818,.109+j*.109,.154,.101,.156,lip,12)
    }
  }
  // Seven bays on short posts and braces with carved pendants.
  // Shallow lead pitches fall behind the parapet.
  for(const k of sides){
    f.box(2.905,6.15,-2.715+k*1.201,12.572,.17,2.484,lead,0,0,k*.118)
    f.box(2.905,5.952,-2.715+k*1.018,12.404,.159,.111,oak)
  }
  for(let j=0;j<=7;j++){
    const x=-3.207+j*1.695
    f.box(x,5.735,-2.715,.173,.198,4.53,oak)
    f.cyl(x,5.602,-2.715,.129,.064,.154,oak,8)
    for(const k of sides){
      f.box(x,5.197,-2.715+k*2.136,.157,1.139,.16,oak)
      f.beam(x,4.914,-2.715+k*2.121,x,5.685,-2.715+k*1.392,.115,oak)
      f.box(x,5.88,-2.715+k*1.161,.142,.179,2.356,oak,0,0,k*.116)
      for(let i=1;j<7&&i<4;i++)f.box(x+i*.424,6.026,-2.715+k*1.161,.073,.121,2.356,oak,0,0,k*.116)
    }
  }
  f.box(2.905,6.154,-2.715,12.496,.132,.202,lead)
  for(const [x,z,w,d] of [[.42,-4.21,17.418,8.23],[13.01,-2.72,7.622,4.147],[6.55,-10.175,5.14,4.023]])
    f.box(x,-.038,z,w,.228,d,'#b4aa99')
}

// Taunt POX0115757 shows the aisles free at the crossing path by
// the door. Packer POX0192361 adds the pulpit and rail. The panel
// divisions, lamp heights and number of seats are readings of those
// views. The 2005 service enclosure and removable seating are later.
function fittings(f){
  const timber='#765236',bead='#936e49'
  function pew(x,z,w){
    const p=face(f,x,z,pi/2)
    p.box(0,.551,.032,w,.077,.409,timber)
    p.box(0,.578,-.178,w,.743,.074,timber)
    p.box(0,.924,-.171,w+.052,.071,.099,bead)
    for(const k of sides){
      const u=k*w/2
      p.box(u,.518,0,.086,.911,.547,timber)
      p.box(u,.874,-.161,.113,.341,.183,timber)
      p.cyl(u,1.036,-.16,.032,.095,.164,bead,8)
    }
    for(let j=-1;j<2;j++)p.box(j*(w-.092)/3,.686,-.224,(w-.226)/3,.351,.025,'#61432e')
    p.obstacle(0,0,w+.071,.548)
  }
  for(let i=-3;i<=8;i++){
    if(i===0)continue
    const x=.807*i
    pew(x,-4.139,1.386)
    if(Math.abs(i)>1)pew(x,-1.276,1.265)
    if(i>1&&i<8)pew(x,-6.233,1.125)
  }
  // Romanesque drum font in the west of the aisle on a spreading foot.
  const font=face(f,-5.98,-6.623)
  for(const [y,a,b,h,col] of [[.135,.721,.776,.172,shade],[.284,.394,.613,.181,dress],
    [.419,.449,.363,.091,lip],[.702,.47,.453,.484,dress],[.969,.495,.488,.08,lip]])
    font.cyl(0,y,0,a,b,h,col,20)
  font.cyl(0,1.013,0,.394,.394,.013,'#6b6a5c',20)
  font.obstacle(0,0,1.266,1.266)
  const desk=face(f,7.655,-1.249)
  desk.cyl(0,.328,0,.414,.532,.517,dress,8)
  desk.cyl(0,.652,0,.596,.412,.153,shade,8)
  desk.cyl(0,1.071,0,.554,.559,.821,timber,6)
  for(let i=0;i<6;i++){
    const u=face(face(desk,0,0,i*pi/3+pi/6),0,.477)
    u.box(0,1.105,0,.466,.596,.058,bead)
    u.box(0,1.105,.028,.377,.49,.029,timber)
  }
  desk.cyl(0,1.51,0,.635,.634,.097,oak,6)
  desk.obstacle(0,0,1.115,1.114)
  const altar=face(f,15.613,-2.727,-pi/2)
  altar.box(0,.567,0,2.081,1.019,.738,timber)
  altar.box(0,1.101,0,2.198,.079,.793,'#dfd7bc')
  altar.box(0,1.263,-.412,2.501,.281,.124,timber)
  altar.obstacle(0,0,2.184,.854)
  for(const k of sides){
    const rail=retain(face(altar,k*1.014,1.562),'fulbrook-communion-rail')
    rail.box(0,.821,0,1.158,.071,.124,timber)
    rail.box(0,.208,0,1.162,.088,.098,oak)
    for(const u of [-.528,.528])rail.box(u,.144,0,.087,.188,.103,oak)
    for(let j=-3;j<=3;j++){
      rail.cyl(j*.176,.423,0,.047,.025,.379,bead,8)
      rail.cyl(j*.176,.691,0,.024,.048,.196,timber,8)
    }
    rail.obstacle(0,0,1.148,.111)
  }
  // Two families recorded by Kelly's, on the north chancel wall.
  // Retain the architectural outline without conjectural lettering.
  const tablet=face(f,13.951,-4.39)
  tablet.box(0,2.198,.067,1.632,1.821,.133,shade)
  tablet.box(0,2.143,.136,1.136,1.311,.1,'#dfd9c7')
  for(const k of sides){
    tablet.cyl(k*.717,2.208,.172,.086,.104,1.428,dress,10)
    tablet.beam(k*.931,3.019,.156,0,3.353,.156,.108,dress)
  }
  for(const y of [1.435,2.938])tablet.box(0,y,.187,1.849,.162,.236,lip)
  tablet.box(1.427,2.188,.027,.713,1.01,.129,'#a19c93')
  tablet.box(1.427,2.188,.093,.612,.927,.058,'#d6d3c8')
  const lamp=retain(f,'fulbrook-lamps')
  for(const x of [1.878,5.268]){
    lamp.cyl(x,4.332,-2.691,.012,.012,2.716,iron,6)
    lamp.cyl(x,2.911,-2.691,.123,.079,.093,iron,9)
    lamp.ball(x,3.036,-2.691,.134,.146,.134,'#e6dcc7')
    lamp.cyl(x,3.183,-2.691,.044,.056,.174,'#c0b5a4',8)
  }
}
