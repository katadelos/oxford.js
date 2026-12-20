import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import * as T from 'three'
import {building} from '../../architecture/building.js'
import {block,elevation,cased,sash,opening,door,buolCorner} from './cornmarket.js'
import {masonry,material} from '../../architecture/materials.js'
import {face,run,pitch,arch,stack,pi,sides,iron,oak,trim,slate,brick,gilt,pane} from '../../architecture/range.js'

const rubble='#b7a78e',stone='#cabb9c',lead='#737879',tiles='#746456',lime='#e4d6bb'
const R=pi/2

// Keep the whole dial together. At pavement height the minute marks
// would fall below the mobile cutoff for individual fittings. Lettering
// and the position of the hands are inferred from other Oxford dials.
function towerClock(f){
  f.cyl(0,16.72,.137,.94,.94,.26,'#41382d',24,0,R)
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=256
  const g=sheet.getContext('2d')
  g.fillStyle='#212329'
  g.fillRect(0,0,256,256)
  g.translate(128,128)
  g.fillStyle=g.strokeStyle=gilt
  g.lineWidth=3
  for(const radius of [85,124]){
    g.beginPath()
    g.arc(0,0,radius,0,2*pi)
    g.stroke()
  }
  g.font='bold 34px serif'
  g.textAlign='center'
  for(const hour of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
    g.fillText(hour,0,-89,41)
    for(let j=0;j<5;j++){
      g.fillRect(-1.25,-124,2.5,8)
      g.rotate(pi/30)
    }
  }
  g.lineCap='round'
  for(const [x,y,w] of [[-58,-32,9],[87,-51,6]]){
    g.beginPath()
    g.moveTo(-x*.19,-y*.19)
    g.lineTo(x,y)
    g.lineWidth=w
    g.stroke()
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  const dial=new T.Mesh(new T.CircleGeometry(.897,32),new T.MeshBasicMaterial({map}))
  dial.position.set(0,16.72,.274)
  f.add(dial)
}

// 1876 OS XXXIII.15.17 (Ship Lane crop at Oxford History, 24–25
// Cornmarket), 25-inch City plate, Earth roof plan and EA 1 m DSM–DTM.
// The south face carries the clock in Valentine's 6388. The west face,
// north windows and porch follow the surviving fabric. Tracery inferred.
export function michael(s){
  const p=placed(s.level(275,130.6),275,130.6,.181,0)
  const b=p.box
  const r=3.04
  const model=building(face(p,-r,0,-R),{id:'cornmarket/st-michael',period:1912,width:2*r,depth:2*r,eaves:18.84,
    base:-.9,wall:material('rubble',rubble),source:'OS 1876 XXXIII.15.17, Valentine 6388, EA DSM–DTM and surviving fabric.',
    inferred:'Leading, tracery and louvres.'})
  masonry(p,0,8.97,0,2*r-.32,19.74,2*r-.32,rubble)
  p.block(0,0,2*r,2*r)
  b(0,18.87,0,6.12,.14,6.12,lead)
  for(let i=0;i<4;i++){
    const a=i*R
    const f=elevation(model,['clock','east','north','front'][i],face(p,r*Math.sin(a),r*Math.cos(a),a),{skin:true})
    masonry(f,0,19.08,-.18,6.08,.53,.36,rubble)
    f.box(0,19.36,-.17,6.18,.11,.47,stone)
    for(const y of [10.86,14.03]){
      f.box(0,y-.08,.06,1.71,.14,.29,stone)
      for(const k of sides){
        const x=k*.386
        // Open belfry, not a glazed casement. Leave the twin light
        // in deep shade behind the outer shafts and timber sound boards.
        f.opening({id:f.key('bell'),kind:'segmental',x,y:y+.715,width:.66,height:1.43,lights:1,rows:1,
          rise:.33,bars:0,trim:stone},()=>{
          f.box(x,y+.555,-.126,.66,1.11,.046,iron)
          f.cyl(x,y+1.1,-.124,.33,.33,.046,iron,14,0,R)
        })
        arch(f,x,y+1.10,.387,.397,.084,.112,stone)
        if(y>13)for(let j=0;j<5;j++)f.box(x,y+.13+.205*j,-.027,.64,.076,.125,{ornament:'#685948'},0,0,.32)
        f.box(k*.765,y+.56,.052,.119,1.1,.162,stone)
      }
      f.cyl(0,y+.54,.086,.093,.128,1.05,stone,10)
      for(const dy of [.09,1.02,1.113])f.box(0,y+dy,.094,.261,.104,.249,trim)
    }
    if(i===3||i===0){
      for(const k of sides)f.cyl(k*.77,10.04,.025,.126,.126,.11,iron,9,0,R)
      f.box(0,5.17,.04,.53,1.69,.11,stone)
      f.box(0,5.18,.106,.32,1.51,.051,'#322e2b')
      f.cyl(0,5.93,.105,.16,.16,.057,iron,12,0,R)
    }
  }
  towerClock(face(p,0,r))
  b(2.06,9.02,r+.12,.108,18.06,.116,iron)
  for(let y=2;y<19;y+=3)b(2.06,y,r+.12,.19,.074,.167,iron)
  p.cyl(0,21.12,0,.041,.087,4.6,oak)
  b(0,23.03,0,1.14,.062,.067,iron)
  b(-.42,23.04,0,.38,.32,.043,gilt)
  p.ball(0,23.46,0,.087,.121,.087,gilt)

  function light(plane,x,sill,width,h,lights){
    const height=h+width*.56
    const f=cased(model,'light-'+plane.survey(x,0).map(Math.round).join('-'),face(plane,x,0),
      {width:width+.28,base:sill-.15,top:sill+height+.15},stone)
    f.opening({id:'tracery',x:0,y:sill+height/2,width,height,lights,rows:Math.round(height/.4),
      kind:'tracery',pattern:'geometric',bars:0})
  }
  function range(q,w,d,h,rise,c,cutX=0,cutZ=0){
    // The transept roofs continue up the nave pitch, but the masonry
    // below stops against the nave wall.
    masonry(q,cutX/2,h/2-.41,cutZ/2,w-cutX,h+.82,d-cutZ,stone)
    q.block(cutX/2,cutZ/2,w-cutX,d-cutZ)
    pitch(q,0,h,0,w,d,rise,c,stone)
    for(const k of sides){
      q.box(0,h-.1,k*d/2,w,.21,.31,trim)
      q.box(0,.48,k*d/2,w,.31,.26,rubble)
      for(const t of sides)q.beam(k*w/2,h+rise+.09,0,k*w/2,h,t*d/2,.17,trim)
    }
  }
  // Nave, narrower chancel, north aisle, crossing and east chapel.
  range(face(p,11.61,0),17.16,7.28,7.43,3.76,lead)
  range(face(p,25.49,-.22),10.65,6.23,7.12,3.33,lead)
  range(face(p,8.32,-5.54),10.6,4.13,5.96,1.57,slate)
  range(face(p,16.73,-5.36,R),8.14,6.56,7.17,3.81,slate,2.35)
  range(face(p,24.06,-5.46),8.32,4.52,6.87,2.59,slate)
  light(face(p,30.82,-.22,R),0,1.91,3.85,4.15,5)
  light(face(p,16.73,-9.43,pi),0,1.78,3.09,3.52,4)
  light(face(p,3.02,-5.55,-R),0,1.57,2.17,2.77,3)
  for(const x of [5.78,10.93,22.08,26.1])light(face(p,x,x<13?-7.605:-7.72,pi),0,1.67,1.9,2.73,2)
  for(const x of [24.55,28.71])light(face(p,x,2.9),0,1.93,1.86,3.36,2)
  // South chapel and the lower, west-facing gable beside the porch.
  range(face(p,16.36,5.54),13.02,4.79,7.07,2.78,lead,0,.495)
  // Short return where the chancel is narrower than the nave.
  masonry(p,21.53,3.125,3.265,2.68,7.89,.75,stone)
  p.block(21.53,3.265,2.68,.75)
  const south=face(p,16.36,7.94)
  for(const x of [-4.24,0,4.24])light(south,x,1.84,2.31,3.29,3)
  for(const x of [-6.19,-2.12,2.12,6.19]){
    south.box(x,2.93,.22,.46,6.29,.51,stone)
    south.box(x,1.31,.54,.58,3.29,.31,rubble)
    for(const y of [2.99,6.13])south.box(x,y,y>4?.21:.41,.63,.15,.72,trim,0,0,.35)
  }
  for(const k of sides){
    const f=face(p,16.36+k*6.51,5.54,k*R)
    light(f,0,1.62,2.47,3.74,3)
    f.cyl(0,7.69,.071,.53,.53,.154,trim,16,0,R)
    for(let i=0;i<4;i++)f.cyl(.21*Math.sin(i*R),7.69+.21*Math.cos(i*R),.17,.202,.202,.07,pane,10,0,R)
    f.box(0,10.15,0,.121,1.05,.128,trim)
    f.box(0,10.32,0,.65,.12,.13,trim)
  }
  light(face(p,5.02,3.64),0,1.82,2.34,3.85,3)
  range(face(p,8.03,4.33,R),2.81,3.35,3.34,1.63,tiles)
  const porch=cased(model,'porch',face(p,8.03,5.74),{width:3.35,top:4.97},stone)
  porch.door({id:'west',x:0,width:1.93,sill:.116,height:2.074,paired:true,kind:'boarded',paint:oak,trim,
    fanlight:'round',fanHeight:.962})
  for(const k of sides){
    porch.box(k*1.09,1.03,.119,.23,2.39,.34,trim)
    for(const y of [.69,1.84])porch.box(.54*k,y,.168,.79,.102,.065,iron)
  }
  for(const radius of [1.04,1.22])arch(porch,0,2.19,radius,radius,.157,.169,trim)
  porch.box(0,1.51,.183,.044,3,.048,iron)
  porch.box(0,.077,.39,2.91,.17,.8,stone)
  // The two entrances are breaks in the railings. Ground follows the
  // street grade while the church is fixed to one sill.
  const g=placed(s,275,130.6,.181,0)
  g.box(4.03,.003,8.31,10.76,.095,7.85,'#78824e')
  g.box(19.81,.004,8.81,20.98,.092,4.34,'#78824e',.1)
  g.box(1.35,.003,-6.18,8,.085,6.3,'#738050')
  g.box(11.47,.001,-10.41,24,.085,2.54,'#738050')
  g.box(4.81,.007,4.88,10.01,.083,3.45,'#78824e')
  g.box(8.03,.042,9.14,2.16,.064,7.13,'#cbbb9d')
  g.box(5.37,.041,-8.61,15.96,.078,2.14,'#cbbb9d')
  for(const [x,z] of [[270.1,121],[270.69,123.42],[284.26,141.54],[286.56,140.91]]){
    s.box(x,.823,z,.127,1.72,.127,iron)
    s.box(x,.194,z,.237,.56,.237,iron)
    s.cyl(x,1.699,z,.139,.102,.125,iron,8)
    s.ball(x,1.86,z,.095,.119,.095,iron)
  }
  function fence(a,b,A,B){
    const w=Math.hypot(A-a,B-b),f=face(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a))
    f.block(0,0,w,.28)
    f.box(0,.064,0,w,.41,.39,rubble)
    for(const y of [.43,1.34])f.box(0,y,0,w,.061,.071,iron)
    const n=Math.ceil(w/.174)
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5),post=j%12===0||j===n
      f.box(x,.881,0,post?.083:.029,1.29,post?.083:.029,iron)
      if(post)f.ball(x,1.59,0,.089,.117,.089,iron)
      else f.cyl(x,1.558,0,.007,.055,.142,iron,4)
    }
  }
  for(const args of [[269,115,270.1,121],[270.69,123.42,271.9,128],[272.76,134,276.3,142.83],[276.3,142.83,284.26,141.54],[286.56,140.91,310.28,134.1],[310.28,134.1,308.7,125.7]])fence(...args)
  for(const [x,z,h] of [[279.28,138.19,10.6],[273,119,9.1],[304.8,131.76,10.87]])tree(s,x,z,h,0,x>300)
}

// Oxford History, Cornmarket east, occupancy tables 21–32. Choose 1912:
// the Capital & Counties Bank is open, Treadwell's Yard has gone, but
// Martyr's low corner has not yet become William Baker House.
const green='#23443c',brown='#67332a',blue='#253644',gold='#f0cf89'
function house(s,id,h,d,c,source,options={}){
  return block(s,id,h,d,c,source,{period:1912,...options})
}

// The three bays of the former New Inn. Compare Oxford History's c.1905
// corner detail, the 'Motoring Outfits' view and the Ship Street photograph.
// Plaster still covered much of the frame before the 1986–87 restoration.
// Return bracing, rear pitches and display stock are interpretations.
function timber(s){
  const plaster=material('render','#dfcfb1')
  const model=building(s,{id:'cornmarket/26-28',width:s.w,period:1912,eaves:8.93,depth:9,base:-.91,
    wall:plaster,roof:{rise:2.83},
    source:'Oxford History 26–28. 1906 view, Motoring Outfits and Ship Street return, before exposure of timbers.',
    inferred:'Rear pitches, concealed frame, side braces and stock.'})
  const f=elevation(model,'front',s,{top:3.45,skin:true})
  const b=f.box,w=f.w,timber='#50382a'
  b(.08,1.28,-4.58,w-.16,4.38,8.84,plaster)
  f.block(0,-4.5,w,9)
  for(const [y,front] of [[4.815,.32],[7.56,.61]]){
    b(.08,y,(front-9.16)/2,w-.16,2.75,8.84+front,plaster)
    b(0,y-1.345,front,w+.08,.19,.22,timber)
    for(const k of [-1,-.32,.34,1])b(k*(w/2-.087),y,front,.146,2.75,.136,timber)
    for(let j=0;j<21;j++)b((j-10)*w/21,y-1.49,front-.083,.123,.161,.42,timber)
  }
  const bay=w/3
  const first=elevation(model,'first',face(f,0,.32),{base:3.44,top:6.19,skin:true})
  const upper=elevation(model,'second',face(f,0,.61),{base:6.19,top:8.935,skin:true})
  // Lower eaves above Harvey and the centre room, with the higher
  // cross gable still visible on the right in the street photographs.
  pitch(f,-bay/2,8.93,-2.4,2*bay,6.15,2.58,tiles,plaster)
  for(let i=-1;i<=1;i++){
    const x=i*bay,z=i===1?.75:-2.28
    pitch(face(f,x,(z-9)/2,R),0,8.93,0,z+9,bay,i===1?2.83:2.31,tiles,plaster)
    sash(first,x,4.82,i===-1?2.27:1.87,2.11,3)
    if(i)opening(upper,x,7.64,1.75,1.86,3,1,timber)
    if(i===-1)upper.sign('TEA BLENDERS',x,6.44,.142,bay-.24,.427,plaster.tint,oak)
    if(i===1){
      for(const k of sides){
        f.beam(x,11.82,.879,x+k*(bay/2+.09),8.87,.879,.169,timber)
        f.beam(x+k*(bay/2-.11),8.83,.691,x+k*(bay/2-.11),8.51,.398,.164,timber)
      }
      upper.sign('MOTORING OUTFITS',x,6.42,.229,bay-.2,.44,oak,gold)
    }
    if(!i){
      const centre=elevation(model,'outfitters',face(f,0,1.08),{width:3.02,base:6.51,top:8.95,skin:true})
      f.box(0,7.73,.751,3.02,2.43,.34,plaster)
      opening(centre,0,7.72,2.7,2.02,4,1,timber)
      pitch(face(f,0,-.02,R),0,8.97,0,3.02,3.28,.59,tiles,timber)
    }
  }
  f.shop({id:f.key('shop'),x:-bay,width:bay,name:'HARVEY BROS.',trade:'tea',tint:green,entry:-1})
  f.shop({id:f.key('shop'),x:bay*.5,width:bay*2,name:'ZACHARIAS & CO.',trade:'cloth',tint:brown,entry:1,awning:'striped'})
  const side=elevation(model,'ship',face(f,-w/2,-4.21,-R),{width:9.58,skin:true})
  for(const y of [3.48,6.19,8.91]){
    side.box(0,y,.099,9.5,.17,.23,timber)
    for(let j=0;j<14;j++)side.box(j*.67-4.36,y-.14,.139,.112,.139,.39,timber)
  }
  for(let j=0;j<=6;j++){
    const x=(j-3)*1.52
    side.box(x,6.15,.075,.137,5.44,.19,timber)
    if(j===6)continue
    for(const y of [3.56,6.26]){
      if((j===1||j===4)&&y>6)opening(side,x+.76,y+1.46,1.22,1.53,3,1,timber)
      else side.beam(x+.06,y+(j%2?.1:1.97),.092,x+1.45,y+(j%2?1.97:.1),.092,.141,timber)
    }
  }
  side.box(0,3.13,.09,9.43,.52,.23,oak)
  side.box(0,.32,.09,9.43,.68,.23,green)
  for(const x of [-3.12,0,3.12]){
    opening(side,x,1.74,2.59,2.11,5,1,green)
    for(const t of sides)side.box(x+t*1.469,1.76,.15,.16,2.94,.372,oak)
    for(let i=-2;i<=2;i++){
      const v=x+i*.514
      side.box(v,1.02,.184,.388,.432,.064,i%2?brown:'#9e7758')
      side.box(v,1.04,.224,.271,.186,.028,lime)
      side.box(v,1.32,.18,.42,.062,.118,gilt)
    }
  }
  // King post and braces on the return, set in the stone-slate gable.
  const u=1.879
  side.box(u,10.16,.109,.14,2.47,.17,timber)
  for(const k of sides){
    side.beam(u,11.56,.117,u+k*3.071,8.95,.117,.137,timber)
    side.beam(u,8.97,.118,u+k*1.636,10.06,.118,.136,timber)
  }
  side.sign('SHIP STREET',3.75,3.44,.246,1.46,.264,iron,lime)
  stack(f,-1.69,11.16,-4.66,2,brick)
}

// 1911 bank photograph, Oxford History 24–25. Portland stone with paired
// mullioned oriels and a six-light attic, above the broad segmental arch.
function bank(s){
  const c='#e3daca',f=house(s,'cornmarket/24-25',14.27,12,c,'24–25, Capital & Counties Bank photograph, 1911',
    {roof:{rise:4.64}})
  const b=f.box,w=f.w
  pitch(f,0,14.27,-5.91,w,11.79,4.19,tiles,c)
  pitch(face(f,0,-2.47,R),0,14.27,0,5.16,w*.83,4.64,tiles,c)
  for(const k of sides){
    b(k*(w/2-.216),7,.11,.422,14.48,.49,c)
    f.beam(0,19.03,.231,k*w*.431,14.29,.231,.274,c)
    const x=k*w*.214
    const bay=elevation(f.model,'oriel-'+k,face(f,x,.714),{width:2.99,base:4.31,top:13.73,skin:true,wall:c})
    for(let j=0;j<3;j++){
      const y=5.78+j*3.24
      b(x,y,.254,2.99,3.22,.601,c)
      opening(bay,0,y,2.55,2.44,3,1,c)
      b(x,y+1.39,.542,3.26,.174,1.12,c)
    }
    b(k*2.06,2.45,.19,.389,4.9,.53,c)
    f.door({id:k<0?'bank':'chambers',x:k*3.08,width:1.38,height:3.26,sill:.13,paint:oak,trim:c,
      kind:'panelled',paired:true,fanlight:'round',fanHeight:.654})
    arch(f,k*3.08,3.43,.733,.612,.168,.151,c)
    stack(f,k*(w/2-.57),17.46,-5.58,3,brick)
  }
  for(const y of [4.19,7.4,10.58,13.98,14.24])b(0,y,.214,w+.18,.161,.584,c)
  const attic=cased(f.model,'gable',face(f,0,.126),{width:w,base:14.27,top:18.91},c)
  opening(attic,0,15.57,4.46,1.69,6,1,c)
  f.opening({id:'hall',x:0,y:1.933,width:3.74,height:3.34,lights:5,rows:6,bars:2,kind:'segmental',rise:.52,trim:oak})
  arch(f,0,3.13,1.92,.52,.279,.24,stone)
  f.sign('CAPITAL & COUNTIES BANK LTD',0,3.863,.272,w-.54,.495,c,iron)
  b(0,.084,.32,w,.162,.88,stone)
}

export function traders(){
  const a=278.91,b=150.12,[A,B]=buolCorner,len=Math.hypot(A-a,B-b)
  const point=u=>[a+(A-a)*u/len,b+(B-b)*u/len]
  const plot=(u,v)=>run(...point(u),...point(v))
  timber(plot(0,12.89))
  bank(plot(12.89,21.6))
  // Matching bow fronts before W.H. Smith, Oxford History 22–23.
  for(const [i,name] of ['GILLMAN & SON','ANDREWS'].entries()){
    const f=house(plot(21.6+i*7.12,28.72+i*7.12),i?'cornmarket/22':'cornmarket/23',
      12.83,13.28,lime,'22–23, paired bow fronts before W.H. Smith',{role:'render',roof:{rise:2.76}})
    const b=f.box,w=f.w
    pitch(f,0,12.83,-6.64,w,13.28,2.76,slate,lime)
    for(const k of sides){
      const x=k*w*.245
      // The Andrews photograph shows continuous pale aprons between
      // tiers and a stepped parapet following each projection.
      const faces=f.bay({id:f.key('oriel'),x,width:2.89,frontWidth:1.531,projection:.76,lights:1,
        columns:2,returnColumns:2,trim,surround:lime,rows:4,
        tiers:[{y:5.13,height:2.527,rows:6},{y:8.32,height:2.19},{y:11.51,height:2.19,rows:2,columns:1,returnColumns:1}]})
      for(const side of faces){
        side.box(0,13.102,-.067,side.w+.049,.934,.173,lime)
        for(const y of [12.862,13.56])side.box(0,y,.02,side.w+.108,.125,.217,trim)
      }
      b(x,13.557,.334,1.594,.112,.85,slate)
    }
    // The 1876 and City plates show parallel back ranges. Detached
    // kitchens with rooms over are recorded at 22. Roof heights inferred.
    const yard=face(f,0,-14.87)
    yard.w=w-.66
    const rear=house(yard,i?'cornmarket/22-kitchen':'cornmarket/23-wing',6.09,i?8.81:7.67,brick,
      '22–23, OS City plate and kitchen description',{role:'brick',rear:false,ends:[1],roof:{rise:1.84}})
    const depth=rear.right.w
    pitch(face(rear,0,-depth/2,R),0,6.09,0,depth,yard.w,1.84,slate,brick)
    door(rear,0)
    for(const t of sides)sash(rear.right,t*1.83,4.45,1.07,1.56,2)
    stack(f,w/2-.71,15.8,-6.6,3,brick)
    f.shop({id:f.key('shop'),width:w,name,trade:i?'cloth':'boots',tint:i?brown:blue,entry:i?1:-1,awning:true,hatsOnly:!!i})
    b(0,3.74,.891,w,.069,.064,iron)
    for(let j=0;j<37;j++)b((j-18)*.19,3.608,.891,.039,.39,.041,iron)
  }
  // Buol's postcard and Jackson's Oxford Journal, 15 July 1899, via
  // Oxford History 21. Allow 62 ft for each dining room behind the
  // balcony lounge. Infer 5.3 m for the lounge, stairs and walls.
  const f=house(plot(35.84,len),'cornmarket/21',12.83,24.2,stone,'21, Buol’s postcard, Salter elevation and JOJ 15 July 1899',
    {roof:{rise:6.82}})
  const b0=f.box,w=f.w
  pitch(face(f,0,-12.1,R),0,12.83,0,24.2,w,6.82,tiles,lime)
  for(const k of sides){
    f.beam(0,19.7,.166,k*w/2,12.83,.166,.236,oak)
    for(let j=0;j<5;j++){
      const x=k*(.49+j*.988),h=6.72-Math.abs(x)*13.47/w
      b0(x,12.83+h/2,.115,.139,h,.211,oak)
      if(j<4)f.beam(x,12.85+h,.128,x-k*.95,11.73+h,.128,.114,oak)
    }
    b0(k*(w/2-.294),8.09,.146,.58,9.37,.54,trim)
  }
  for(const y of [7.79,12.84,15.63])b0(0,y,.127,y>13?6:w,.225,.57,trim)
  const gable=cased(f.model,'gable',face(f,0,.109),{width:w,base:12.83,top:19.65})
  opening(gable,0,14.18,4.89,2.07,6,1,trim)
  opening(f,0,9.88,6.54,2.62,8,1,trim)
  for(const k of sides)arch(f,k*.89,10.48,.89,.74,.272,.134,trim)
  opening(f,0,5.49,7.74,2.78,8,1,oak)
  b0(0,3.97,.666,5.57,.3,1.57,stone)
  b0(0,4.98,1.37,5.54,.115,.13,iron)
  for(let j=-16;j<=16;j++)b0(j*.166,4.55,1.36,.039,1,.037,iron)
  f.shop({id:f.key('shop'),width:w,name:'BUOL’S   •   RESTAURANT',trade:'bread',tint:brown,awning:'striped'})
  stack(f,w/2-.61,16.31,-9.4,4,brick)
  stack(f,-w/2+.72,16.45,-18.51,3,brick)
}

// Oxford History 30–32. Elliott's Dutch gable (Quinton, 1904), Drug
// Company (1912), then the flat-roofed corner before the 1914 rebuilding.
// The clipped corner and the two rear tenements have uncertain divisions.
export function northEnd(){
  // A single level and clipped plan up to Baker's party wall. Trace the
  // stepped survey strips inside the oblique walls, leaving the kerbs free.
  const s=run(263.94,92.13,265.53,99.27),p=face(s,s.w/2,0)
  const outline=[[0,0],[-s.w,0],[-10.698,-5.005],[-12.032,-10.332],[0,-11.147]]
  const wall=material('render',lime)
  const model=building(s,{id:'cornmarket/32',period:1912,width:s.w,depth:11.147,eaves:7.28,base:-1,wall,
    source:'Oxford History 32, A. Martyr and Buckell & Ballard, before the 1914 rebuild. OS City plate.',
    inferred:'Clipped plan, roof and subdivision of display cases.'})
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const roof=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color:lead}))
  roof.rotation.x=-R
  roof.position.y=7.31
  p.add(roof)
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[X,Z]=outline[(i+1)%outline.length]
    const w=Math.hypot(x-X,z-Z),a=Math.atan2(Z-z,x-X)
    const plane=face(p,(x+X)/2,(z+Z)/2,a)
    plane.box(0,3.15,-.31,w+.025,8.3,.31,wall)
    if(i>2)continue
    const f=elevation(model,['front','corner','broad'][i],plane,{width:w,skin:true})
    for(const y of [3.83,6.99,7.48])f.box(0,y,.03,w+.17,.19,.49,trim)
    for(const k of sides)sash(f,k*w*.237,5.41,1.51,2.17)
    if(i===2){
      // The offices were upstairs, entered separately from Broad Street.
      door(f,-1.61,1.26,2.78,blue)
      sash(f,.76,1.864,2.43,1.946)
      f.sign('BUCKELL & BALLARD',0,3.37,.105,w-.25,.516,blue,gilt)
    }else f.shop({id:f.key('shop'),width:w,name:i?'A. MARTYR':'HAIRDRESSER',trade:'drugs',tint:blue,entry:i?0:-1})
  }
  for(let i=0;i<10;i++){
    const v=i*1.056,w=v<5?s.w+v*.676:10.698+(v-5)*.25
    p.block(-w/2,-v-.528,w,1.056)
  }
  const drug=house(run(265.53,99.27,267.06,105.95),'cornmarket/31',11.57,10.47,brick,
    '31, Oxford Drug Company, 1912 photograph',{role:'brick',roof:{rise:3.84}})
  pitch(face(drug,0,-5.4,R),0,11.57,0,10.8,drug.w,3.84,tiles,lime)
  for(const y of [6.97,9.91,10.35,11.51])drug.box(0,y,.074,drug.w,.128,.29,stone)
  for(const k of sides){
    drug.beam(0,15.47,.183,k*3.57,11.52,.183,.243,oak)
    for(let i=1;i<4;i++){
      const u=i*.837
      drug.box(k*u,13.51-u*.56,.114,.122,3.81-u*1.12,.13,oak)
      drug.beam(k*(u-.8),14.16-u,.137,k*u,15.09-u,.137,.116,oak)
    }
  }
  for(const [y,w,h] of [[5.22,5.26,2.54],[8.45,3.71,2.16]])opening(drug,0,y,w,h,4,1,oak)
  const attic=cased(drug.model,'gable',face(drug,0,.113),{base:10.99,top:15.47})
  opening(attic,0,11.82,2.59,1.52,4,1,oak)
  drug.shop({name:'OXFORD DRUG CO.',trade:'drugs',tint:green,entry:1,style:'iron'})
  const ell=house(run(267.06,105.95,269.37,115.61),'cornmarket/30',10.01,10.31,stone,
    '30, Elliott’s Dutch gable, Quinton, 1904',{roof:{rise:3.41}})
  const w=ell.w
  pitch(ell,0,10.01,-5.35,w,10.7,3.41,slate,stone)
  ell.box(0,6.69,.16,3.86,6.47,.38,stone)
  for(const x of [-3.46,0,3.46]){
    const q=elevation(ell.model,'bay-'+x,face(ell,x,x?0:.51),{width:x?2.99:3.86,base:3.46,skin:!x})
    for(const y of [5.14,8.16])opening(q,0,y,x?1.71:3.07,1.95,x?2:3,1)
    arch(q,0,8.93,x?.96:1.61,.71,.191,.156)
    for(const k of sides){
      const u=k*(x?1.17:1.82)
      q.box(u,6.64,.112,.34,6.51,.36,trim)
      for(let j=0;j<15;j++)q.box(u,3.74+j*.421,.14,.412,.33,.37,stone)
    }
    if(x){
      q.cyl(0,10.08,.021,.782,.782,.19,pane,16,0,R)
      arch(q,0,10.08,.841,.943,.18,.16)
    }
  }
  for(const y of [3.42,9.89])ell.box(0,y,.26,w+.16,.27,.86,trim)
  ell.gable(0,9.9,.23,.64,3.45,5.54,stone,R)
  const dutch=cased(ell.model,'gable',face(ell,0,.55),{width:5.54,base:9.9,top:13.35})
  opening(dutch,0,10.88,2.34,1.49,3)
  arch(ell,0,12.38,.86,.94,.65,.24)
  for(const k of sides){
    ell.beam(k*.79,12.68,.67,k*1.79,12.19,.67,.246,trim)
    ell.beam(k*1.79,12.19,.67,k*2.92,9.95,.67,.254,trim)
    ell.ball(k*1.79,12.19,.67,.21,.21,.21,trim)
  }
  ell.shop({id:ell.key('shop'),width:w,name:'ELLIOTT   •   BOOT MAKER',trade:'boots',tint:brown,entry:-1,awning:true})
  stack(ell,4.13,13.36,-5.31,3,brick)
  // Ship Street south, east of the jettied return.
  for(const [a,b,A,B,h,d] of [[295.61,145.15,287.77,147.14,8.17,8.7],[306.82,142.43,295.61,145.15,10.54,10.43]]){
    const f=house(run(a,b,A,B),a<300?'ship-street/return':'ship-street/east',h,d,stone,
      '26–28 Ship Street photograph, south side east of the return',{roof:{rise:3.11}})
    pitch(f,0,h,-d/2,f.w,d,3.11,slate,stone)
    for(let j=-1;j<=1;j++){
      const x=j*f.w*.313
      if(j===-1)door(f,x,1.31,2.76)
      else sash(f,x,1.78,1.72,1.81)
      for(let y=4.98;y<h-.94;y+=3.03)sash(f,x,y,1.4,1.87)
    }
    stack(f,f.w*.39,h+3.29,-d/2,2,brick)
  }
}
export function northgate(s){
  michael(s)
  traders()
  northEnd()
}
