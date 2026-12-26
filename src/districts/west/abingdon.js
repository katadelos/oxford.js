import {collegePitch} from '../../landscape/pitches.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import * as T from 'three'
import {brick,lights,rangeAt,returnBlock} from './grandpontRanges.js'
import {projection} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {material,masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {face,sash,opening,door,pitch,stack,arch,trim,oak,iron,slate,pi,sides} from '../../architecture/range.js'

// OS Berkshire VI.3 and adjoining 25-inch sheets. Centreline follows the
// horse tram as far as Lake Street, then the bend into New Hinksey.
// Use the turn-of-the-century plots, with the rebuilt Berkshire House.
export const abingdonRoads=[
  // NLS Grandpont plate. Use the paired kerbs, not the eccentric
  // single tram track. The western walk pinches past Grandpont Arms.
  profiledStreet([
    [448,1095,8.5,1.9,2.3],[452.3,1130,8.6,2.2,2.1],[457.4,1170,7.6,2.5,2.2],
    [464.5,1220,8,2.3,2.5],[468.7,1243,8.3,2.1,2.5],[476.5,1274,8.9,2,2.1],
    [490.3,1320,8.7,2.4,2.6],[503.4,1360,8.8,2.3,2.8],[516.3,1399,9,2.1,2.4],
    [531.6,1440,7.6,2.5,2.3],[546.35,1478,7,3.4,1.9],[558.5,1506,7,3.1,2.1],
    [576.2,1546,7.9,2.7,2.1],[595.9,1590,7.3,2.4,2.1],[610.9,1623,7.7,2.6,2]
  ],true),
  profiledStreet([
    [610.9,1623,7.7,2.6,2],[614.9,1632,8.2,2.4,2.5],[635,1674,7.5,2.5,1.65],
    [654.2,1715,7,2.4,1.55],[672.1,1755,8.2,2.5,2.5],[693,1800,8,2.7,2.5],
    [717.9,1858,9.3,3,2.5],[736.5,1903,9.5,2.7,2.7],[750.5,1940,8.8,2.5,2.7],
    [766.6,1986,8,2.1,1.9],[780.7,2026,8,2.5,2.6],[798.3,2070,7.6,2.3,2.7]
  ],false)
]
const red='#a05f48',dark='#884d3c',buff='#c09d70',brown='#865443',cream='#dcd1b9',stone='#b1a28a'
const paint=['#374c48','#5b3d33','#3b4349','#654133','#45544d']
function plot(s,x,z,yaw=0){return face(s.level(x,z),x,z,yaw)}
function front(s,x,z,X,Z){
  const p=plot(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  p.w=Math.hypot(X-x,Z-z)
  return p
}
function wall(s,points,h,col=red){
  for(let j=1;j<points.length;j++){
    const p=front(s,...points[j-1],...points[j])
    p.box(0,h/2-.58,0,p.w+.05,h+1.16,.298,col===buff?material('rubble',stone):col)
    p.box(0,h,0,p.w+.11,.128,.417,trim)
    p.block(0,0,p.w,.3)
  }
}
function hip(p,w,d,h,r,c){
  const x=w/2+.109,z=d/2+.109,l=Math.max(0,x-z)
  const points=[[-x,h,.109],[x,h,.109],[x,h,-d-.109],[-x,h,-d-.109],[-l,h+r,-d/2],[l,h+r,-d/2]]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  geo.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,0,4,3])
  const g=geo.toNonIndexed()
  g.computeVertexNormals()
  const roof=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  p.add(roof)
  for(const [a,b] of [[0,4],[1,5],[2,5],[3,4],[4,5]])if(l||a!==4)p.beam(...points[a],...points[b],.139,c)
}
function range(p,w,d,h,r,col,roof=slate,hipped=false){
  if(col===cream)p.box(0,h/2-1,-d/2,w,h+2,d,col)
  else masonry(p,0,h/2-1,-d/2,w,h+2,d,col,0,col===stone?'rubble':'brick')
  p.block(0,-d/2,w,d)
  if(hipped)hip(p,w,d,h,r,roof)
  else if(r)pitch(p,0,h,-d/2,w,d,r,roof,col)
  for(const k of [0,-d])p.box(0,h-.11,k,w+.12,.171,.319,iron)
  return face(p,0,-d,pi)
}
function gable(p,x,width,h,r,col){
  const a=face(p,x,.21)
  a.gable(0,h,-.21,.6,r,width,col,pi/2)
  for(const k of sides){
    a.box(k*width/4,h+r/2,-1.16,Math.hypot(r,width/2)+.165,.152,2.66,slate,0,-k*Math.atan2(2*r,width))
    a.beam(k*(width/2+.032),h,.212,0,h+r+.059,.212,.151,trim)
  }
  const apron=Math.min(.824,h-4.929)
  if(apron>0)a.box(0,h-apron/2,.026,width,apron,.161,col)
  sash(face(a,0,.111),0,h+.43,.873,1.087,2)
}
function fence(p,w,z){
  p.box(0,.041,z,w,.749,.277,red)
  p.box(0,.423,z,w+.02,.092,.352,trim)
  p.box(0,1.074,z,w,.071,.077,iron)
  for(let i=0;i<w/.229;i++)p.box(i*.229-w/2,.78,z,.031,.84,.045,iron)
  for(const k of sides){
    p.box(k*w/2,.418,z,.306,1.59,.309,red)
    p.box(k*w/2,1.217,z,.407,.119,.399,trim)
  }
  p.block(0,z,w,.28)
}
// Ridges from EA composite 1 m, façades checked in Earth L20 at
// 292:21 and 113:21. The bay types survive in groups. Individual
// openings, back additions, garden railings and colours are inferred.
function houses(s,line,n,h,col,type='',depth=8.17){
  const p=front(s,...line),w=p.w,lot=w/n
  const levels=h>7.39?3:2,tall=type==='gables',villa=type==='villa'
  const id='abingdon-'+line[0],wall=col===cream?material('render',cream):brick(col)
  const source='OS Berkshire VI.3, EA composite 1m and Earth L20. Woolley, Victorian Development in South Oxford'
  const inferred='Glazing, porch joinery, colours, rear extensions and yards'
  const {front:f,rear:back,ends}=villa?
    returnBlock(p,id,w,depth,h,wall,{rise:2.36,cover:slate},source,inferred):
    rangeAt(p,id,depth,h,2.36,wall,source,inferred)
  if(villa)hip(f,w,depth,h,2.36,slate)
  for(let i=0;i<n;i++){
    const x=lot*(i+.5-n/2),k=i%2?1:-1,u=x-k*lot*.154
    const down=x+k*lot*.282,name='plot-'+(i+1)
    f.door({id:name+'-entry',x:down,width:1,height:2.06,paint:paint[(i+n)%paint.length],
      fanlight:'square',fanHeight:.245})
    f.box(down,.049,.389,1.31,.199,.761,stone)
    arch(f,down,2.42,.697,.323,.14,.156,col===red?buff:red)
    const boxed=tall||type==='bay'
    if(boxed){
      const tiers=[{y:1.61,height:1.62}]
      if(tall)tiers.push({y:4.53,height:1.62})
      const width=Math.min(2.71,lot*.61)
      f.bay({id:name+'-bay',x:u,width,projection:1.06,frontWidth:1.29,lights:1,columns:2,
        tiers,base:-.78,top:tall?5.86:2.92,courses:tall?[2.75,5.66]:[2.75],surround:wall})
      f.obstacle(u,.49,width-.44,1.01)
    }
    for(let j=0;j<levels;j++){
      const y=Math.min(1.59+j*2.94,h-1.19)
      if(!boxed||(!tall&&j>0)){
        lights(f,name+'-room-'+j,u,y,1.21,1.62)
        f.box(u,y+.96,.068,1.55,.172,.231,villa?trim:buff)
      }
      if(j>0&&(villa||lot>5.9))lights(f,name+'-landing-'+j,down,y,.973,1.45)
      lights(back,name+'-yard-'+j,-x+k*lot*.214,y,1.067,1.46)
    }
    if(tall){
      const g=crossGable(f,name+'-attic',{x:u,width:3.48,eaves:h-.24,rise:2.38,depth:3.95,
        z:.23,base:h-1.05,wall,cover:slate})
      lights(g,'light',0,h+.53,.873,1.087)
    }
    if(i){
      const u=x-lot/2
      f.box(u,.386,-depth-2.99,.182,1.77,6.01,brown)
      f.box(u,1.277,-depth-2.99,.228,.103,6.09,stone)
      f.block(u,-depth-2.99,.18,6)
    }
    if(i%2===0)stack(f,x+(i===n-1?0:lot*.5),h+2.19,-depth/2,4,dark)
    const a=face(back,-x-k*lot*.21,3.6)
    const room=projection(back,name+'-scullery',a,{width:lot*.47,base:-1.21,top:3.16,depth:3.6,wall})
    a.block(0,-1.8,lot*.47,3.6)
    pitch(a,0,3.16,-1.8,lot*.47,3.6,1.08,slate,wall)
    lights(room,'light',0,1.65,1.12,1.42)
    if(boxed||villa)fence(face(f,x-k*.679,0),lot-1.59,villa?2.56:1.96)
    if(villa){
      f.box(down,2.831,.71,1.98,.184,1.59,slate,0,0,.163)
      for(const j of sides)f.cyl(down+j*.813,1.33,1.27,.075,.099,2.67,trim,8)
    }
  }
  if(villa){
    for(const y of [3.24,6.21,h-.33])f.box(0,y,.066,w+.11,.159,.239,trim)
    for(const k of sides){
      for(let j=0;j<levels;j++)for(const u of [-1.89,1.89])lights(ends[k],'room-'+j+'-'+u,u,Math.min(1.58+j*2.94,h-1.19),1.15,1.58)
    }
  }
  return f
}
// Grandpont House. NHLE 1299941. Donald Insall Associates, figs
// 2.11–12 (1876 and 1910 OS), 2.17 (Taunt 1900, east facade),
// 2.15 (OHC POX0251036). Retain the service roofs before 1911.
function grandpont(s){
  const p=plot(s,503.73,1052.79,1.224),course='#645544',paint=material('paint','#413930')
  const source='Donald Insall Associates, Grandpont House, figs 2.11–17 and §3.3. OHC POX0411179, POX0411180'
  const stucco=material('render',cream),inferred='Colour, roof pitch, side dimensions and blind recess depths'
  const {front:f,rear,ends}=returnBlock(p,'house',15.89,8.66,10.41,stucco,
    {rise:1.11,cover:slate},source,inferred,{1:brick(red)})
  // Two shallow ridges behind one parapet. Taunt's dark glazing bars
  // make the breaks between the three faces of each bay quite distinct.
  for(const z of [-.23,-4.34])hip(face(f,0,z),15.39,3.92,9.73,1.11,slate)
  const courses=[3.56,7.29,9.82,10.41]
  for(const k of sides){
    const x=4.64*k
    f.bay({id:k<0?'south-bay':'north-bay',x,width:3.48,frontWidth:1.32,projection:.802,
      lights:1,columns:3,returnColumns:3,base:-1.05,top:10.41,courses,
      tiers:[{y:1.79,height:2.37,rows:6},{y:5.59,height:2.64,rows:6},{y:8.64,height:1.46,rows:4}],
      trim:paint,surround:stucco})
    f.obstacle(x,.39,3.08,.78)
    stack(f,k*7.23,10.32,-4.33,4,buff)
    arch(f,k*2.29,-1.54,1.72,1.25,.14,.29,stone)
    lights(f,'venetian-'+k,k*.847,5.28,.386,2.23,1,6,{trim:paint})
    lights(f,'attic-'+k,k*.847,8.64,.386,1.47,1,4,{trim:paint})
  }
  for(const x of [-4.64,4.64])for(const y of courses){
    f.box(x,y,.905,1.391,.136,.09,course)
    for(const k of sides)f.beam(x+k*.671,y,.904,x+k*1.86,y,.018,.137,course)
  }
  for(const k of sides)f.box(k*.617,5.28,.061,.084,2.35,.155,course)
  arch(f,0,6.41,.617,.626,.062,.091,course)
  // The west end of the south wall is the only light on that side.
  lights(ends[-1],'ground',2.99,1.84,1.29,2.1,3,6,{trim:paint})
  for(const y of [1.81,5.52]){
    ends[1].cyl(-2.92,y,.053,.54,.54,.143,trim,24,0,pi/2)
    ends[1].cyl(-2.92,y,.132,.418,.418,.049,'#383637',24,0,pi/2)
    for(const k of sides)ends[1].box(-2.92,y,.159,.042,.817,.055,course,0,k*pi/4)
  }
  for(const y of courses){
    for(const g of [rear,...Object.values(ends)])g.box(0,y,.026,g.w+.17,.156,.19,course)
    for(const [x,w] of [[-7.14,1.71],[0,5.86],[7.14,1.71]])f.box(x,y,.025,w,.156,.19,course)
  }
  for(const g of [f,rear,...Object.values(ends)]){
    const n=Math.ceil(g.w/.23)
    for(let i=0;i<n;i++)g.box((i+.5-n/2)*g.w/n,9.681,.058,.113,.133,.138,course)
  }
  rear.door({id:'service',x:-6.14,width:1.21,height:2.17,fanlight:'square',fanHeight:.41,paint:oak})
  rear.box(-6.14,2.85,.37,1.93,.13,.86,slate,0,0,.11)
  for(const [y,h,n,live] of [[1.78,2.12,4,[]],[5.58,2.39,4,[0,3]],[8.64,1.47,7,[1,2,5]]]){
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*12.28/(n-1)
      if(live.includes(i))lights(rear,'room-'+y+'-'+i,x,y,1.18,h,3,n===7?4:6,{trim:paint})
      else if(y>2||i){
        rear.box(x,y,.008,1.18,h,.035,'#c5b99e')
        rear.box(x,y-h/2,.069,1.32,.083,.175,course)
      }
    }
  }
  // Garden trellis visible behind the planting in Taunt's photograph.
  for(const k of sides)for(const [x,w] of [[1.93,1.609],[7.11,1.251]]){
    const t=face(f,x*k,.091)
    for(const i of sides)for(let j=-4;j<8;j++){
      const a=Math.max(0,-.5*j),b=Math.min(w,3.19-.5*j)
      if(b>a)t.beam(i*(a-w/2),.5*j+a,.03,i*(b-w/2),.5*j+b,.03,.039,'#766751')
    }
  }
  f.door({id:'garden',x:0,width:1.53,height:2.12,sill:.23,paint:oak,paired:true,fanlight:'round',fanHeight:.765})
  for(let i=0;i<3;i++)f.box(0,-.163-i*.103,.298+i*.312,2.32+i*.215,.867,.62,stone)
  lights(f,'venetian',0,5.58,1.17,2.83,3,6,{kind:'fan',trim:paint})
  lights(f,'attic',0,8.64,1.17,1.47,3,4,{trim:paint})
  const w=plot(s,488.21,1058.72,.352)
  const wing=returnBlock(w,'west-wing',12.51,9.1,8.41,stucco,{rise:1.61,cover:slate},source,
    'Twin roof before 1911. Yard divisions estimated.')
  for(const z of [0,-4.55])hip(face(w,0,z),12.51,4.55,8.41,1.61,slate)
  for(const x of [-3.9,0,3.9])for(const y of [1.68,4.52,7.08]){
    lights(wing.front,'room-'+x+'-'+y,x,y,1.28,1.56,3,4,{trim:paint})
    wing.rear.box(-x,y,.023,1.28,1.56,.067,brown)
    wing.rear.box(-x,y,.058,1.12,1.43,.043,brick(dark))
  }
  const stable=rangeAt(front(s,450.72,1056.08,481.97,1053.11),'stables',5.94,4.39,1.82,brick(buff),
    source,'Coach openings and loft joinery estimated from the pre-1976 gable and turrets.')
  const yard=stable.front
  for(let i=-3;i<=3;i++){
    const x=i*4.27
    if(i<=0)yard.door({id:'coach-'+i,x,width:i?3.16:1.32,height:i?3.04:2.37,paired:!!i,kind:'boarded'})
    else lights(yard,'stall-'+i,x,2.21,1.28,1.51)
  }
  const loft=crossGable(yard,'loft',{x:0,width:4.24,base:4.11,eaves:4.39,rise:2.05,depth:3.11,
    wall:brick(buff),cover:slate,z:.19})
  lights(loft,'light',0,5.02,.96,1.14)
  for(const k of sides){
    lights(stable.rear,'hay-'+k,k*4.27,2.38,1.19,1.32)
    yard.box(k*2.11,4.62,.053,.49,1.83,.54,brick(buff))
    yard.box(k*2.11,5.51,.053,.62,.147,.67,trim)
    yard.cyl(k*2.11,5.94,.053,.042,.39,.77,slate,4)
    yard.ball(k*2.11,6.37,.053,.103,.13,.103,iron)
  }
  stack(yard,11.84,5.54,-2.96,2,red)
  wall(s,[[451,1055],[451.54,1068.46]],2.17,buff)
  wall(s,[[451.93,1073.28],[454.67,1101.92],[457.06,1119.84]],2.17,buff)
  for(const z of [1068.46,1073.28]){
    const p=plot(s,451.72,z,-1.49)
    p.box(0,1.04,0,.71,3.36,.71,buff)
    p.box(0,2.78,0,.921,.18,.918,trim)
    p.ball(0,3.13,0,.265,.271,.265,stone)
  }
  // Hogacre Ditch and the island garden, before the later buildings.
  // The narrow channels follow the graded land at this resolution.
  function strip(points,w,c,water=false){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],l=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
      const p=face(s,(x+X)/2,(z+Z)/2,a)
      p.box(0,-.048,0,l+.48,.21,w,c)
      if(water){
        for(const k of sides)p.box(0,.036,k*w/2,l+.29,.29,.33,'#74694e')
        if(x===481){
          for(const k of sides)p.block(k*(l+2.21)/4,0,(l-2.21)/2,w-.29,false)
        }else p.block(0,0,l,w-.29,false)
      }
    }
  }
  strip([[452,1071],[469,1068],[478,1065],[488,1061],[499,1057]],2.77,'#beab86')
  strip([[457,1123],[475,1128],[493,1132],[506,1131],[520,1125],[532,1115],[542,1098],[547,1078],[547,1059]],3.09,'#596d65',true)
  strip([[503,1057],[499,1077],[494,1094],[488,1105],[481,1110],[470,1112],[456,1111]],2.83,'#586e67',true)
  const draw=plot(s,475.6,1111.25,.127)
  for(let j=-6;j<=6;j++)draw.box(0,.307,j*.414,2.02,.17,.403,'#816348')
  for(const k of sides){
    draw.box(k*.91,1.21,0,.087,.101,5.51,oak)
    for(const z of [-2.54,0,2.54])draw.box(k*.91,.54,z,.131,1.51,.131,oak)
  }
  for(const [x,z,h] of [[473,1082,6],[461,1094,5],[509,1081,6],[522,1086,7],[536,1078,8],
    [532,1069,5],[500,1104,6],[520,1111,8],[486,1119,5],[505,1117,6],[531,1097,7]])tree(s,x,z,h,1900)
}
// Salter's dock and crane occupy the two narrow strips south of the cut.
// Compare the 1876 plan and OHC POX0251036, c.1919. Lost shop openings,
// board lettering, timber siding and the form of the jib are inferred.
function boatyard(s){
  const source='Grandpont House, Insall figs 2.11, 2.12, 2.15–16. OHC POX0251036, EPW000836'
  const inferred='Joinery and yard colour. Cross roofs visible c.1919 assumed in 1907.'
  // Across the cut, six short ridges face the yard. The upstream
  // door is visible round the end of the shed nearest the quay.
  for(const [id,x,z,X,Z,d,h] of [['salter-west',449.57,1023.26,479.43,1023.13,10.66,5.54],
    ['salter-east',501,1039.84,516.88,1039.82,8.8,4.98]]){
    const {front:f,rear,ends}=rangeAt(front(s,x,z,X,Z),id,d,h,d*.272,material('wood','#705443'),source,inferred)
    for(const k of sides){
      const a=ends[k]
      a.door({id:'dock',width:d*.627,height:3.52,kind:'boarded',paired:true,paint:oak})
      for(const t of sides)a.beam(t*d*.286,.17,.073,0,3.5,.073,.127,'#886744')
      a.box(0,3.73,.109,d*.791,.235,.257,iron)
      a.box(0,h+.54,.022,1.49,1.23,.098,'#392f28')
      for(let j=-2;j<=2;j++)a.box(0,h+.54+j*.21,.094,1.52,.112,.15,iron,0,0,.37)
      for(const t of sides)a.beam(t*d*.5,h,.104,0,h+d*.272,.104,.159,oak)
    }
    const n=Math.round(f.w/3.51)
    for(const a of [f,rear]){
      for(let i=0;i<n;i++){
        const u=f.w*((i+.5)/n-.5)
        lights(a,'bench-'+i,u,h*.642,2.11,1.43,4,3,{kind:'fixed',trim:material('paint',stone)})
        a.box(u-f.w/(2*n),h*.49,.079,.16,h,.22,oak)
      }
      for(const y of [.34,1.54,h-.38])a.box(0,y,.089,f.w,.118,.21,oak)
    }
  }
  const yard=front(s,450.17,1039.03,499.08,1040.47),step=yard.w/6
  for(let i=0;i<6;i++){
    const p=face(yard,(i-2)*step,-4.04,pi/2)
    p.w=8.08
    const {rear,ends}=rangeAt(p,'salter-shop-'+(i+1),step,5.68,2.49,material('wood','#694639'),source,inferred)
    for(const g of Object.values(ends)){
      for(const k of sides){
        lights(g,'bench-'+k,k*step*.228,3.38,2.61,1.83,5,3,{kind:'fixed'})
        g.box(k*(step/2-.083),2.71,.067,.152,5.94,.165,oak)
        g.beam(k*step/2,5.68,.117,0,8.17,.117,.158,oak)
      }
      g.box(0,5.38,.076,step,.178,.195,oak)
      lights(g,'loft',0,6.21,1.47,1.04,3,2,{kind:'fixed'})
    }
    if(!i){
      rear.door({id:'loading',width:4.81,height:3.83,paired:true,kind:'boarded',paint:oak})
      rear.sign('SALTER BROS.',0,4.64,.119,7.19,.94,'#37342f','#f2e4c0')
      rear.box(0,5.19,.13,7.47,.126,.31,iron)
    }
  }
  const quay=plot(s,468.34,1011.51,-.016)
  quay.box(0,.063,-.36,38.37,.42,2.32,'#8a6e50')
  for(let j=-8;j<=8;j++)quay.cyl(j*2.21,-.027,-1.42,.154,.187,1.49,oak,8)
  const crane=plot(s,481.33,1013.27,1.51)
  crane.cyl(0,2.39,0,.229,.32,5.79,iron,10)
  crane.beam(0,1.71,0,0,6.63,6.17,.318,'#795e3d')
  crane.beam(0,5.02,0,0,6.63,6.17,.092,iron)
  crane.cyl(0,6.61,6.17,.274,.274,.36,iron,12,pi/2)
  crane.cyl(0,5.54,6.38,.033,.033,2.22,iron,6)
  crane.box(0,4.41,6.38,.22,.36,.23,iron)
  for(let j=0;j<10;j++)crane.box(-4.19,.17+j*.174,-.82,2.4-.06*j,.159,8.71,'#9f7852')
}
// Liz Woolley, South Oxford, Pubs: Hare's White House Inn at 38
// (1897), Grandpont Arms at 1–3 Edith Road, New Hinksey Inn at 216.
// The earlier White House west of Hare's building survived until 1919.
// The Berkshire House elevation is inferred: Woolley dates the surviving
// building to 1938, Oxford Drinker 111, p.16 to 1900.
function inn(s,line,d,h,name,col,roof){
  const f=front(s,...line),w=f.w
  range(f,w,d,h,2.68,col,roof,true)
  const sign='#672e26'
  for(const a of [f,face(f,-w/2,-d/2,-pi/2)]){
    const l=a===f?w:d
    a.box(0,1.35,.044,l+.05,3.27,.14,sign)
    for(const k of sides){
      opening(a,k*l*.261,1.53,l*.286,1.95,4,2,cream)
      a.box(k*(l/2-.214),1.39,.17,.24,3.37,.32,trim)
      a.box(k*(l/2-.216),2.81,.181,.43,.162,.486,trim)
    }
    for(const i of [-1,0,1])sash(a,i*l*.319,4.73,1.39,1.68)
    door(a,0,1.26,2.46,oak)
    a.box(0,3.06,.193,l+.17,.674,.344,sign)
    a.sign(name,0,3.07,.397,l-.41,.596,sign,'#ebd6a0')
    a.box(0,3.44,.231,l+.36,.129,.591,trim)
  }
  for(const k of sides)stack(f,k*(w/2-1.52),h+1.63,-d/2,4,red)
  f.box(-w*.399,4.27,1.04,.103,.096,2.22,iron)
  f.box(-w*.399,3.49,1.68,.147,1.32,1.05,sign)
  return f
}
// White House Inn, H.T. Hare. The Builder's 1898 plate reproduced
// in the 2024 Heritage Statement (fig 4, p.3) looks SW across the tram
// line. Use the original cross gable, projecting porch and garden wall.
function whiteHouse(s){
  const p=front(s,454.64,1231.85,453.35,1219.31)
  const tile='#864931',render='#e2d7ba',w=p.w,d=9.23
  const source='White House Inn Heritage Statement fig 4, The Builder 1898'
  const inferred='Returns, rear wing fenestration and finishes'
  const {front:f,ends,model}=rangeAt(p,'white-house',d,6.29,3.97,material('render',cream),source,inferred,tile)
  for(const k of sides){
    stack(f,k*(w/2-.77),10.06,-d/2,3,buff)
    const g=ends[k]
    for(const t of sides)g.beam(t*4.77,6.18,.133,0,10.38,.133,.207,render)
    for(const y of [.61,3.47])g.box(0,y,.038,d+.03,.154,.249,trim)
    lights(g,'landing',0,5.87,1.74,1.16,3,2,{kind:'fixed'})
    arch(g,0,6.34,.68,.51,.211,.142,trim)
    lights(g,'bar',0,1.83,2.03,1.13,3,2,{kind:'fixed'})
    g.box(0,2.71,.184,2.86,.174,.616,tile,0,0,.211)
    for(const x of [-3.88,3.88]){
      for(let j=0;j<9;j++)g.box(x,1.31+j*.22,.057,.76-j*.041,.192,.149,buff)
    }
  }
  for(const y of [.61,3.47])f.box(0,y,.081,w+.04,.172,.271,trim)
  for(const [x,l] of [[-4.66,2.65],[3.79,3.89]]){
    lights(f,'bar-'+x,x,1.99,l,1.42,5,2,{kind:'fixed'})
    lights(f,'room-'+x,x,5.31,l*.599,1.34,3,2,{kind:'casement'})
  }
  const porch=projection(model,'porch',face(f,-.873,1.31),{width:4.59,base:-.87,top:6.26,depth:1.31,wall:material('render',render)})
  porch.block(0,-.655,4.59,1.31)
  porch.gable(0,6.26,-.72,1.52,2.693,4.62,render,pi/2)
  porch.box(0,3.44,-.626,4.85,.194,1.69,trim)
  for(const k of sides){
    porch.box(k*1.182,7.613,-2.01,3.81,.178,4.69,tile,0,-k*.851)
    porch.beam(k*2.42,6.17,.362,0,9.08,.362,.186,cream)
    porch.box(k*1.944,1.54,.116,.484,3.59,.436,buff)
  }
  lights(porch,'room',0,5.23,3.57,1.472,6,2,{kind:'casement'})
  porch.ball(0,7.51,.111,.399,.557,.107,trim)
  porch.sign('1897',0,7.49,.239,.607,.258,trim,oak)
  porch.door({id:'entrance',x:.613,width:1.38,height:2.22,paired:true,paint:oak})
  arch(porch,.613,2.34,1.057,.813,.357,.172,trim)
  lights(porch,'side',-1.18,2.01,.87,1.46,2,2,{kind:'fixed'})
  const wing=rangeAt(front(s,436.14,1227.94,445.19,1226.85),'white-house-wing',8.26,5.65,3.09,
    material('render',cream),source,inferred,tile)
  for(const k of sides)for(const y of [1.94,4.53])lights(wing.front,'room-'+k+'-'+y,k*2.12,y,1.24,1.54)
  wing.rear.bay({id:'oriel',x:-1.64,width:2.66,projection:.85,base:3.03,top:5.43,brackets:true,
    y:4.51,height:1.34,lights:4,joinery:'casement',rows:2,surround:material('render',render)})
  wall(s,[[434.86,1234.74],[432.72,1214.21],[454.74,1208.53],[457.99,1223.61]],1.22,brown)
  wall(s,[[458.71,1228.32],[459.45,1232.34],[451.61,1233.62]],1.22,brown)
  for(const z of [1223.61,1228.32]){
    const p=plot(s,457.99+(z-1223.61)*.153,z,-.151)
    p.box(0,.755,0,.57,2.21,.57,brown)
    p.box(0,1.915,0,.716,.164,.716,trim)
    p.ball(0,2.19,0,.195,.217,.195,trim)
  }
  const post=plot(s,458.44,1231.39,1.72)
  post.box(0,2.47,0,.159,5.71,.159,oak)
  post.box(0,5.21,.733,.139,.121,1.83,oak)
  for(const k of sides){
    const a=face(post,0,1.046,k*pi/2)
    a.box(0,4.52,0,1.14,1.29,.095,oak)
    a.sign('WHITE',0,4.73,.058,1.04,.372,'#39413a','#f4e3bb')
    a.sign('HOUSE',0,4.31,.058,1.04,.417,'#39413a','#f4e3bb')
  }
  tree(s,440,1216,8,1897)
  tree(s,450,1213,6,1897)
}
function street(s){
  houses(s,[419.79,1086.28,438.02,1084.01],4,5.89,red)
  // OS 25-inch college plate, south return on Marlborough Road.
  houses(s,[440.58,1122.81,439.28,1103.0],4,6.37,buff,'bay')
  houses(s,[431.31,1103.4,420.15,1104.92],2,5.89,red)
  whiteHouse(s)
  // Liz Woolley, Victorian Development in South Oxford: Grandpont
  // Villas, nos.65–85, c.1859. Five pairs and a detached eleventh.
  for(const [i,x,z,X,Z] of [[0,501.32,1322.31,504.86,1332.05],
    [1,507.15,1337.97,510.71,1348.32],[2,512.52,1353.24,515.78,1363.12],
    [3,516.16,1367.43,519.43,1377.23],[4,520.34,1380.32,523.86,1390.41],
    [5,524.46,1392.82,527.36,1399.99]])houses(s,[x,z,X,Z],i===5?1:2,i<3?8.86:8.35,i===3?buff:cream,'villa',9.07)
  houses(s,[504.4,1396.22,497.13,1375.63],4,8.61,buff,'bay')
  houses(s,[535.25,1470.83,510.23,1406.71],13,8.83,red,'gables')
  // OS Grandpont plate. PH occupies the south side of the lane.
  inn(s,[538.23,1484.4,524.91,1489.3],8.96,5.94,'GRANDPONT ARMS',red,slate)
  houses(s,[552.82,1520.52,547.69,1505.91],3,6.18,buff,'bay')
  houses(s,[621.47,1665.26,606.84,1633.42],6,5.69,buff)
  houses(s,[639.02,1701.39,634.81,1690.13],2,5.73,red,'bay')
  houses(s,[653.63,1733.97,640.29,1703.31],6,5.93,buff,'bay')
  inn(s,[660.14,1748.21,654.16,1735.33],10.19,6.05,'BERKSHIRE HOUSE',cream,'#834b3b')
  houses(s,[669.03,1771.61,663.42,1760.11],2,5.91,red)
  inn(s,[680.25,1796.37,674.84,1781.25],8.38,6.31,'NEW HINKSEY INN',buff,slate)
  houses(s,[702.45,1848.08,681.18,1797.48],10,8.24,red,'bay')
  houses(s,[731.28,1924.12,719.23,1892.15],6,5.79,buff,'bay')
  houses(s,[740.01,1953.63,736.07,1942.93],1,5.8,red,'bay')
}
export function abingdon(s){
  grandpont(s)
  boatyard(s)
  street(s)
  eastwyke(s)
  // Grandpont OS plate, field 29 in front of the pavilion. Square inferred.
  collegePitch(s,585,1210,-.37,61,51)
  pavilion(s)
  meadowEdges(s)
}

// NHLE 1369700, RCHM 293. Stone T-plan with the irregular attic gables
// on the west side, and a two-light in the cross-wing. EA ridge 8.5 m.
// The working yard and barn outlines follow the OS before the hotel.
function eastwyke(s){
  const west=front(s,665.29,1559.45,670.03,1571.33)
  range(west,west.w,8.42,5.31,3.41,stone,'#857560')
  door(west,-.822,1.21,2.16)
  for(const x of [-4.18,2.92])for(const y of [1.52,4.21])opening(west,x,y,1.61,1.44,2,1,trim)
  gable(west,-3.62,3.01,5.06,2.17,stone)
  stack(west,2.27,8.05,-4.13,3,buff)
  const cross=front(s,666.12,1576.41,682.38,1569.46)
  range(cross,cross.w,7.17,5.61,3.06,stone,'#857560')
  for(let i=-2;i<=2;i++)for(const y of [1.56,4.23])opening(cross,i*3.25,y,1.46,1.21,2,1,trim)
  const end=face(cross,-cross.w/2,-3.57,-pi/2)
  for(const y of [1.56,4.26,6.58])opening(end,0,y,1.67,1.38,2,1,trim)
  for(const k of sides)end.beam(3.61*k,5.62,.141,0,8.74,.14,.163,trim)
  stack(cross,5.68,7.9,-3.59,3,red)
  function barn(line,d,h,r,col){
    const p=front(s,...line)
    range(p,p.w,d,h,r,col,col===red?'#80533c':slate)
    const n=Math.round(p.w/4.17)
    for(let i=0;i<n;i++){
      const x=p.w*((i+.5)/n-.5)
      if(i===Math.floor(n/2)){
        p.box(x,h*.383,.114,3.43,h*.868,.25,oak)
        for(const k of sides)p.beam(x+k*1.62,.14,.269,x,h*.739,.269,.149,'#927454')
      }else opening(p,x,h*.64,1.41,1.11,3,1,buff)
    }
    for(const k of sides){
      const g=face(p,k*p.w/2,-d/2,k*pi/2)
      g.box(0,h+.68,.082,1.33,1.03,.217,oak)
      for(let j=-2;j<=2;j++)g.box(0,h+.68+j*.198,.226,1.39,.081,.138,brown)
    }
  }
  barn([690.44,1570.54,679.69,1549.81],6.18,4.58,2.37,stone)
  barn([690.42,1575.65,710.63,1567.19],6.46,4.49,2.43,red)
  barn([700.74,1588.09,716.11,1582.54],5.14,3.33,2.06,red)
  barn([721.84,1597.52,733.91,1592.91],5.92,3.71,2.24,brown)
  barn([695.81,1556.87,700.46,1564.83],5.92,3.78,2.24,brown)
  wall(s,[[658.79,1556.21],[662.78,1568.38],[645.66,1574.11],[638.29,1557.21]],1.14,stone)
  wall(s,[[668.42,1576.16],[674.78,1589.04],[690.41,1584.72]],1.39,stone)
  wall(s,[[679.51,1550.91],[690.74,1545.82],[702.61,1559.38]],1.58)
  for(const [x,z,h] of [[625,1551,8],[645,1589,6],[653,1557,6],[679,1544,8],[689,1590,7],[728,1579,9]])tree(s,x,z,h,1903)
  for(const [x,z] of [[712,1566],[704,1592],[717,1574]]){
    const p=plot(s,x,z,.35)
    p.cyl(0,1.26,0,2.31,1.79,3.33,'#b69b5d',12)
    p.cyl(0,3.63,0,.27,2.45,1.77,'#907745',12)
  }
}

// Brasenose cricket field. The OS marks the detached pavilion and
// keeper's lodge, 63 Abingdon Road (H.T. Hare, 1902). Veranda
// and decorative details approximate. Keep the meadow side open.
function pavilion(s){
  const source='OS Grandpont, field 29. H.T. Hare, 63 Abingdon Road, 1902'
  const inferred='Roof pitch, window pattern, veranda and colours'
  const wall=material('render',cream)
  const house=rangeAt(front(s,479.47,1239.19,483.28,1252.82),'keepers-lodge',6.48,4.84,2.62,wall,source,inferred,'#894a32').front
  house.door({id:'entry',x:-1.11,width:1.09,height:2.07})
  for(const x of [-4.23,2.88,5.08])lights(house,'room-'+x,x,1.71,1.49,1.46,3,2,{kind:'casement'})
  const loft=crossGable(house,'loft',{x:3.15,width:4.17,eaves:4.6,base:3.71,rise:2.59,z:.23,depth:3.3,wall,cover:'#894a32'})
  lights(loft,'light',0,4.81,.96,1.21)
  stack(house,-4.2,7.26,-3.31,3,red)
  const f=front(s,529.21,1299.6,543.98,1306.42)
  const open=returnBlock(f,'pavilion',f.w,8.15,3.84,brick(red),{rise:2.68,cover:'#8a5542'},source,inferred).rear
  hip(f,f.w,8.15,3.84,2.68,'#8a5542')
  for(const k of sides){
    lights(open,'room-'+k,k*4.68,1.91,4.58,2.11,6,3,{kind:'fixed'})
    stack(f,k*6.08,5.54,-4.1,2,red)
  }
  open.door({id:'entry',width:1.71,height:2.5,paired:true,kind:'glazed'})
  open.box(0,3.28,1.27,16.52,.185,2.88,'#815339',0,0,.246)
  open.box(0,-.17,1.18,16.44,.63,2.74,stone)
  for(let i=-4;i<=4;i++){
    open.box(i*2,1.49,2.46,.149,2.99,.156,cream)
    for(const k of sides)open.beam(i*2,2.21,2.46,i*2+k*.69,2.91,2.46,.091,cream)
    if(i!==0&&i!==-1)open.box(i*2+.93,.981,2.46,1.92,.085,.145,cream)
  }
}

// Keep views over the water meadows through the post and rail fences.
// Fences follow the OS field edges. Planting and gate widths inferred.
function meadowEdges(s){
  const centre=abingdonRoads.flatMap(([path],i)=>path.slice(i))
  function margin(z,offset){
    const j=centre.findIndex(q=>q[1]>=z)
    const [x0,z0]=centre[j-1],[x1,z1]=centre[j]
    return [x0+(x1-x0)*(z-z0)/(z1-z0)+offset,z]
  }
  for(const [start,end,offset,hedge] of [
    [1127,1228,8.89,1],[1255,1313,8.95],[1403,1507,9.06],[1515,1541,9.07,1],
    [1550,1616,9.98],[1629,1738,9.79],[1746,1810,9.8,1],[1820,1934,9.68],
    [1939,2001,9.63,1],[2012,2068,9.61],
    [1129,1207,-9.07],[1251,1326,-9.21,1],[1340,1371,-9.84],[1542,1609,-9.74],
    [1669,1685,-9.49],[1858,1886,-9.81],[1960,2013,-9.89],[2021,2069,-9.75]
  ]){
    const n=Math.ceil((end-start)/8.8)
    for(let i=0;i<n;i++){
      const z=start+i*(end-start)/n,Z=start+(i+1)*(end-start)/n
      const p=front(s,...margin(z,offset),...margin(Z,offset))
      for(const h of [.49,.978])p.box(0,h,0,p.w+.112,.111,.089,'#72634f')
      for(let j=0;j<=3;j++)p.box(p.w*(j/3-.5),.292,0,.146,1.762,.141,'#67553d')
      p.block(0,0,p.w,.163,false)
      if(hedge)for(let j=0;j<7;j++){
        const t=j*9.12+i*5.43
        p.ball(p.w*((j+.5)/7-.5),.51,.551*Math.sign(offset),1.18,.821+.213*Math.sin(t),.764,j%3?'#606638':'#747442')
      }
    }
  }
  for(const z of [1139,1160,1167,1203,1221,1271,1293,1310,1423,1434,1478,1525,1533,
    1561,1598,1638,1688,1699,1734,1761,1795,1803,1854,1871,1915,1942,1956,1984,2021,2060]){
    const [x]=margin(z,13.79+1.71*Math.sin(z))
    tree(s,x,z,5.96+2.09*Math.cos(z),1897)
  }
}
