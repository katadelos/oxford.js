import {carving} from '../../architecture/ornament/relief.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {retain} from '../../core/placement.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {buol} from './cornmarketBuol.js'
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
  f.cyl(0,16.72,.127,.94,.94,.29,'#41382d',24,0,R)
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
    const angle=i*R
    const f=elevation(model,['clock','east','north','front'][i],face(p,r*Math.sin(angle),r*Math.cos(angle),angle),{skin:true})
    masonry(f,0,19.08,-.18,6.08,.53,.36,rubble)
    f.box(0,19.36,-.17,6.18,.11,.47,stone)
    // Twin semicircular heads, with a single turned shaft between
    // them. Return the arch stones to the dark face of the louvres.
    const a=retain(f,'saxon-belfry',380)
    for(const y of [10.86,14.03]){
      a.box(0,y-.08,.06,1.71,.14,.29,stone)
      for(const k of sides){
        const x=k*.386
        // Open belfry, not a glazed casement. Leave the twin light
        // in deep shade behind the outer shafts and timber sound boards.
        f.opening({id:f.key('bell'),kind:'segmental',x,y:y+.715,width:.66,height:1.43,lights:1,rows:1,
          rise:.33,bars:0,trim:stone},()=>{
          a.box(x,y+.555,-.126,.66,1.11,.046,iron)
          a.cyl(x,y+1.1,-.124,.33,.33,.046,iron,14,0,R)
        })
        for(let j=0;j<11;j++){
          const angle=(j+.5)*pi/11
          a.box(x+.391*Math.cos(angle),y+1.1+.391*Math.sin(angle),.003,.113,.156,.261,
            j%3?stone:trim,0,angle+R)
        }
        if(y>13)for(let j=0;j<5;j++)a.box(x,y+.13+.205*j,-.027,.64,.076,.125,'#685948',0,0,.32)
        a.box(k*.765,y+.56,.052,.119,1.1,.162,stone)
      }
      a.cyl(0,y+.539,.061,.101,.123,1.073,stone,12)
      for(const dy of [.166,.912,.968])a.cyl(0,y+dy,.061,.143,.148,.051,stone,12)
      for(const dy of [.09,1.02,1.113])a.box(0,y+dy,.094,.261,.104,.249,trim)
    }
    if(i===3||i===0){
      for(const k of sides)a.cyl(k*.77,10.04,.025,.126,.126,.11,iron,9,0,R)
      a.box(0,5.17,.04,.53,1.69,.11,stone)
      a.box(0,5.18,.106,.32,1.51,.051,'#322e2b')
      a.cyl(0,5.93,.105,.16,.16,.057,iron,12,0,R)
    }
  }
  towerClock(face(p,0,r))
  b(2.06,9.02,r+.12,.108,18.06,.116,iron)
  for(let y=2;y<19;y+=3)b(2.06,y,r+.12,.19,.074,.167,iron)
  const vane=retain(p,'michael-vane',380)
  vane.cyl(0,21.12,0,.041,.087,4.6,oak)
  vane.box(0,23.03,0,1.14,.062,.067,iron)
  vane.box(-.42,23.04,0,.38,.32,.043,gilt)
  vane.ball(0,23.46,0,.087,.121,.087,gilt)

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
  const hood=retain(porch,'porch-order')
  for(const k of sides){
    porch.box(k*1.09,1.03,.119,.23,2.39,.34,trim)
    for(const y of [.69,1.84]){
      hood.box(.54*k,y,-.058,.79,.101,.104,iron)
      hood.box(.893*k,y,.003,.12,.239,.124,iron)
      for(let j=0;j<4;j++)hood.ball(k*(.236+j*.181),y,.011,.027,.027,.025,iron)
    }
  }
  for(const radius of [1.04,1.22])arch(hood,0,2.19,radius,radius,.157,.169,trim)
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
  const gate=retain(s,'churchyard-iron')
  for(const [x,z] of [[270.1,121],[270.69,123.42],[284.26,141.54],[286.56,140.91]]){
    gate.box(x,.823,z,.127,1.72,.127,iron)
    gate.box(x,.194,z,.237,.56,.237,iron)
    gate.cyl(x,1.699,z,.139,.102,.125,iron,8)
    gate.ball(x,1.86,z,.095,.119,.095,iron)
  }
  function fence(a,b,A,B){
    const w=Math.hypot(A-a,B-b),f=face(gate,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a))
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

// Shallow strokes on the plaster let the light and colour of the
// wall show through the counters of each painted letter.
function lettering(f,text,x,y,width,height,z=.012){
  inscription(f,{text,x,y:y-height/2,z,height,advance:Math.min(.968,width/text.length/height),
    colour:'#41342b',glyphs:{'&':[[[6,0],[1,6],[2,8],[4,8],[5,6],[0,2],[1,0],[3,0],[6,4]]],
      '/':[[[0,0],[6,8]]],'-':[[[1,4],[5,4]]]}})
}

// POX0101834 (1904) and Taunt POX0103977 (1911), checked against
// Oxford History 28, c.1905 and 26–27, Motoring Outfits. The painted
// plaster runs straight over the braces. At Ship Street the upper
// jetty stands above a blind return, and the roof hips back from it.
function timber(s){
  const plaster=material('render','#dfcfb1'),w=s.w,bay=w/3
  const model=building(s,{id:'cornmarket/26-28',width:w,period:1912,eaves:8.93,depth:9,base:-.91,
    wall:plaster,roof:{rise:2.83},
    source:'Taunt POX0103977, Ship Street 1911. POX0101834. Oxford History 26–28.',
    inferred:'Rear slope, hidden framing, paint colours, Zacharias display and side door.'})
  const f=elevation(model,'front',s,{top:3.72,skin:true})
  const t=retain(f,'ship-jetty',380),board='#57402f',ink='#3f332e'
  f.block(0,-4.5,w,9)
  // The street shop, first floor and garret have three different
  // corners. Carry each floor back to Ship Street on its own plane.
  const floors=[[0,3.72,0,0],[3.72,6.26,.34,.22],[6.26,8.93,.61,.46]]
  const levels=floors.map(([low,high,z,out],i)=>{
    const height=high-low,y=(high+low)/2,depth=9+z
    f.box((.16-out)/2,y,(z-9.16)/2,w+out-.16,height,depth-.16,plaster)
    const a=elevation(model,'ship-'+i,face(f,-w/2-out,(z-9)/2,-R),{width:depth,base:low,top:high,skin:true})
    const front=i?elevation(model,i===1?'first':'second',face(f,-out/2,z),{width:w+out,base:low,top:high,skin:true}):f
    const side=retain(a,'jetty-return-'+i)
    if(i){
      side.box(0,low-.038,0,depth,.145,.184,board)
      t.box(-out/2,low-.03,z,w+out,.148,.184,board)
      for(let j=0;j<16;j++)side.box(((j+.5)/16-.5)*depth,low-.151,-.104,.098,.119,.433,board)
      for(let j=0;j<21;j++)t.box(((j+.5)/21-.5)*(w+out)-out/2,low-.151,z-.102,.099,.123,.502,board)
    }
    return {a,front}
  })
  const first=levels[1].front,upper=levels[2].front
  const left=-w/2-.593,right=bay/2
  roofPlanes(f,{wings:[{x:(left+right)/2,y:8.988,z:-4.111,width:right-left,depth:9.744,rise:2.69,hip:[2.998,0]},
    {x:bay,y:8.99,z:-4.116,width:9.992,depth:bay+.274,rise:2.97,yaw:R}],thickness:.152,colour:slate})
  f.gable(bay,8.92,-4.105,9.722,2.963,bay+.133,plaster,R)
  for(const k of sides){
    t.beam(bay,11.956,.876,bay+k*(bay/2+.147),8.95,.876,.154,board)
    t.beam(bay,11.911,.962,bay+k*(bay/2+.143),8.917,.962,.046,trim)
    t.box(bay+k*(bay/2-.073),8.752,.698,.15,.396,.355,oak)
  }
  t.box((left+right)/2,8.915,.692,right-left,.169,.234,board)
  // The two double-hung sashes at the corner leave narrow piers for
  // tea prices. The upstairs room over the outfitter has a shallow bay.
  sash(first,-bay+.11,5.044,1.822,2.067,2)
  sash(upper,-bay+.23,8.066,1.249,1.307,2)
  for(const x of [.11,bay+.11])sash(first,x,5.036,1.899,2.138,2)
  opening(upper,bay+.23,7.695,1.783,1.761,3,1,board)
  upper.bay({id:'outfitters',x:.23,width:3.202,frontWidth:2.634,projection:.397,
    lights:3,returnLights:0,joinery:'casement',y:7.664,height:1.975,rows:3,surround:board,trim})
  pitch(face(f,0,.508,R),0,8.81,0,1.254,3.445,.568,slate,board)
  for(const k of sides){
    t.box(k*1.53,6.145,.5,.182,5.316,.364,board)
    const x=-bay+.23+k*1.407
    for(const [y,line,h] of [[8.48,'TEA',.324],[8.06,'FOR THE',.192],[7.638,k<0?'MANSION':'MILLION',.221]])
      lettering(upper,line,x,y,1.254,h)
  }
  lettering(upper,'DIRECT TEA IMPORTERS',-bay+.23,7.019,4.132,.218)
  lettering(upper,'FROM INDIA CHINA AND CEYLON',-bay+.23,6.556,4.163,.186)
  for(const [i,name] of ['HARVEY','BROTHERS','FAMOUS FOR','TEA & COFFEE'].entries())
    lettering(first,name,-bay-1.362,5.765-i*.396,1.059,.119)
  t.box(bay,6.485,.724,bay-.093,.439,.159,board)
  f.sign('MOTORING OUTFITS',bay,6.485,.809,bay-.201,.396,board,gold)
  f.shop({id:'harvey',x:-bay,width:bay,name:'HARVEY BROS. & CO.',trade:'tea',tint:green,entry:-1,number:28,shelves:3})
  f.shop({id:'zacharias',x:bay*.5,width:bay*2,name:'ZACHARIAS & CO.',trade:'cloth',tint:brown,entry:1,style:'oak',lights:4})
  const ground=levels[0].a
  door(ground,-3.516,1.17,2.872,green)
  const side=retain(ground,'harvey-case')
  side.box(2.961,1.637,.092,3.078,3.454,.197,green)
  side.box(2.974,3.272,.216,3.06,.62,.614,green)
  side.box(2.952,3.616,.323,3.092,.121,.777,oak)
  for(let i=0;i<3;i++){
    const x=1.971+i*.977
    side.box(x,1.746,.212,.874,2.206,.113,board)
    for(let j=0;j<5;j++){
      side.box(x,1.008+.374*j,.291,.687,.313,.052,i===1?'#967653':lime)
      for(let k=0;k<3;k++)side.box(x,1.074+.374*j-.044*k,.319,.47-k*.025,.018,.013,ink)
    }
    side.box(x-.472,1.746,.283,.071,2.434,.275,oak)
  }
  // Morris's Garage on Longwall Street advertised on the blank
  // ground-floor panel, distinct from the shop's tall painted signs.
  side.box(-.767,1.652,.026,3.886,1.874,.068,lime)
  for(const [i,name] of ['REPAIRS','MORRIS GARAGE','LONGWALL STREET','CARS FOR HIRE'].entries())
    lettering(ground,name,-.767,2.326-.451*i,3.427,i===1?.327:.218,.071)
  ground.sign('SHIP STREET',3.562,3.256,.533,1.615,.286,iron,lime)
  const lower=levels[1].a,cheek=levels[2].a
  sash(cheek,-3.513,7.956,1.182,1.221,2)
  // The two bottom lines run UNDER the side sash. A smaller sash
  // interrupts the field of lettering one floor down (POX0103977).
  lettering(cheek,'HARVEY BROS & CO',1.073,8.478,6.694,.416)
  lettering(cheek,'FRENCH COFFEE 1/4 LB IN TINS',1.073,7.709,6.728,.256)
  lettering(cheek,'TEA FOR THE MANSION AND MILLION',.091,6.994,8.866,.294)
  lettering(cheek,'THE ORIGINAL OXFORD TEA & COFFEE DISTRIBUTORS',.091,6.547,8.873,.206)
  sash(lower,-1.243,5.357,1.192,1.228,2)
  lettering(lower,'JAVA RICH COFFEE',1.973,5.713,4.727,.289)
  lettering(lower,'IN ONE POUND TINS',1.974,5.241,4.428,.218)
  lettering(lower,'1',1.852,4.616,1,.723)
  lettering(lower,'/-',2.396,4.757,.691,.398)
  stack(f,-3.917,11.451,-4.113,2,brick)
  stack(f,-5.231,10.579,-2.44,1,brick)
}
// 1911 bank photograph, Oxford History 24–25. Portland stone with paired
// mullioned oriels and a six-light attic, above the broad segmental arch.
function bank(s){
  const c='#e3daca',f=house(s,'cornmarket/24-25',14.27,12,c,'24–25, Capital & Counties Bank photograph, 1911',
    {roof:{rise:4.64}})
  const order=retain(f,'portland-bank',380),b=order.box,w=f.w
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
      for(const [dy,d,h] of [[1.264,.823,.077],[1.366,.984,.13],[1.461,.887,.061]])
        b(x,y+dy,d/2-.052,2.99+d*.26,h,d,c)
      for(const t of sides){
        b(x+t*1.405,y,.673,.171,2.529,.325,c)
        b(x+t*1.405,y-1.19,.739,.218,.169,.266,trim)
      }
    }
    b(k*2.06,1.804,.19,.389,3.836,.53,c)
    for(const t of sides){
      const u=3.08*k+t*.749
      b(u,1.534,.096,.13,2.892,.312,c)
      for(const y of [.245,.39,2.875])b(u,y,.153,.225,.103,.343,trim)
    }
    f.door({id:k<0?'bank':'chambers',x:k*3.08,width:1.362,height:2.721,sill:.13,paint:oak,trim:c,
      kind:'panelled',paired:true,fanlight:'round',fanHeight:.631})
    for(const r of [.738,.821])arch(order,k*3.08,2.842,r,r-.062,.168,.089,c)
    for(const u of [x-.947,x+.947]){
      b(u,4.261,.36,.276,.38,.854,c)
      b(u,4.197,.324,.216,.186,.719,stone)
    }
    for(let i=0;i<4;i++)b(k*3.68,14.371+i*.154,.135,.512-i*.067,.153,.624-i*.072,c)
    stack(f,k*(w/2-.57),17.46,-5.58,3,brick)
  }
  for(const y of [4.19,7.4,10.58,13.98,14.24])b(0,y,.214,w+.18,.161,.584,c)
  const attic=cased(f.model,'gable',face(f,0,.126),{width:w,base:14.27,top:18.91},c)
  opening(attic,0,15.57,4.46,1.69,6,1,c)
  f.opening({id:'hall',x:0,y:1.933,width:3.74,height:3.34,lights:5,rows:6,bars:2,kind:'segmental',rise:.52,trim:oak})
  arch(order,0,3.083,1.925,.54,.129,.183,c)
  arch(order,0,3.088,1.975,.614,.168,.068,trim)
  b(0,3.912,.219,w-.382,.443,.586,c)
  lettering(f,'CAPITAL & COUNTIES BANK LTD',0,3.911,w-.871,.27,.523)
  for(const y of [3.684,4.12])b(0,y,.294,w-.22,.062,.557,trim)
  b(0,16.606,.121,4.86,.124,.472,c)
  b(0,16.733,.101,4.694,.143,.362,c)
  b(0,18.918,.086,.257,.761,.341,c)
  order.cyl(0,19.386,.099,.046,.155,.419,c,8)
  order.ball(0,19.616,.099,.108,.13,.108,trim)
  b(0,17.494,.067,1.048,.618,.152,c)
  order.ball(0,17.494,.169,.249,.253,.082,trim)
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
      12.83,13.28,lime,'22–23, paired bow fronts before W.H. Smith',{role:'render',frontDepth:.565,roof:{rise:2.76}})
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
    const shop=recessedShop(f,{id:'shop',setback:.38,base:-1.04,shop:{name,number:i?22:23,
      trade:i?'cloth':'boots',tint:i?brown:blue,entry:i?1:-1,hatsOnly:!!i,return:'bow'}})
    shopBlind(shop,{id:'canvas',width:w-.19,head:[3.026,.808],rail:[2.49,2.41],pivot:[2.134,.702]})
    // Andrews photograph. The ironwork stands above the blind roller
    // in front of the stepped bow bases. The ogees are inferred.
    const guard=retain(f,'bow-guard'),g=carving(f,{y:3.777,z:.925,colour:iron})
    guard.box(0,3.729,.412,w,.071,1.106,slate)
    for(const y of [3.779,4.208])guard.box(0,y,.925,w,.042,.051,iron)
    for(let j=0;j<=30;j++){
      const x=(j-15)*w/30
      guard.box(x,3.986,.925,.024,.479,.024,iron)
      if(j<30)g.tube([[x,.376,0],[x+.059,.248,0],[x+w/60,.119,0],[x+.178,.248,0],[x+w/30,.376,0]],.012)
      if(j%5===0){
        guard.ball(x,4.268,.925,.047,.067,.047,iron)
        guard.box(x,4.211,.825,.044,.044,.241,iron)
      }
    }
  }
  buol(plot(35.84,len))
}

// POX0137316 looking down Cornmarket in 1912, checked against the
// closer oblique POX0104096 (1914). Buckell's upstairs room straddles
// the barber's shop. The lettering turns onto all three planes.
function martyr(f,i){
  const r=retain(f,'martyr-cornice',380),w=f.w,paint='#382f30'
  const creamPaper='#e8ddc6'
  const sashBox=x=>{
    sash(f,x,5.455,1.367,1.943,2,2)
    r.box(x,4.416,.087,1.652,.133,.296,paint)
    for(const k of sides)r.box(x+k*.746,5.455,.046,.104,2.023,.173,paint)
    for(const [y,l,d] of [[6.494,1.615,.177],[6.601,1.77,.242],[6.697,1.924,.353]])
      r.box(x,y,d*.39,l,.104,d,paint)
  }
  for(const [y,h,d,tint] of [[3.758,.105,.442,trim],[3.887,.134,.301,lime],
    [6.958,.09,.208,stone],[7.06,.127,.378,trim],[7.316,.398,.306,lime],[7.547,.088,.419,lead]])
    r.box(0,y,d*.31,w+d*.41,h,d,tint)
  if(i===1){
    for(const k of sides)sashBox(k*2.067)
    for(const [j,text] of ['BUCKELL SON & BALLARD','AUCTIONEERS','AND','VALUERS'].entries())
      lettering(f,text,0,6.124-j*.433,2.468,[.136,.25,.174,.286][j])
    // The name on the fascia clears the glazed corner door.
    f.shop({id:'perfumery',name:'HAIRDRESSER   MARTYR   PERFUMER',trade:'drugs',
      tint:paint,style:'oak',entry:0,shelves:3,lights:1,spacing:.342,return:'bow'})
    const scroll=carving(f,{y:4.533,z:.045,colour:paint})
    for(const k of sides){
      scroll.tube([[0,.132,0],[k*.435,.134,0],[k*.847,.049,0],[k*1.138,.069,0],[k*1.189,.158,0],[k*1.12,.201,0]],.025)
      arch(r,k*1.673,3.776,.824,.437,.063,.084,paint)
      for(let j=0;j<4;j++){
        const x=k*(1.195+j*.337)
        r.box(x,.819,.493,.254,.325,.114,j%2?creamPaper:blue)
        r.box(x,.819,.555,.151,.193,.019,creamPaper)
      }
    }
    f.sign('CORNMARKET STREET',0,4.145,.044,2.371,.193,iron,trim)
  }else{
    const station=i===2?w*.332:w*.351
    for(const k of sides)sashBox(k*station)
    for(const [j,text] of ['HOUSE & ESTATE','AGENCY OFFICES'].entries())lettering(f,text,0,5.788-j*.556,2*station-1.609,i?.181:.279)
    if(i===2){
      // The separate Broad Street entrance and the auction lists set
      // back in the two cases with a carved hood over the whole.
      f.shop({id:'agency',name:'BUCKELL SON & BALLARD',trade:'agent',entry:-1,tint:paint,style:'oak',lights:2})
      for(let j=0;j<2;j++)for(let k=0;k<3;k++){
        const x=-.313+j*1.788,y=1.099+.555*k
        if(!k)r.box(x,1.654,.441,1.327,1.987,.069,paint)
        r.box(x,y,.501,1.274,.549,.091,creamPaper)
        for(let n=0;n<5;n++)r.box(x,y+.147-n*.071,.542,.956-.143*(n%3),n?.021:.037,.023,iron)
      }
      arch(r,0,3.715,1.854,.546,.373,.093,paint)
      r.box(0,3.778,.29,3.842,.096,.43,paint)
      for(const k of sides){
        r.beam(k*1.414,4.064,.384,k*.252,3.812,.384,.081,paint)
        r.cyl(k*2.389,3.926,.271,.036,.115,.416,paint,8)
        r.ball(k*2.389,4.184,.271,.086,.104,.086,paint)
      }
    }else{
      const x=.976
      for(const k of sides){
        sash(f,x+k*.883,1.906,1.493,1.952,1,2)
        arch(r,x+k*.883,3.741,.881,.417,.04,.088,paint)
      }
      for(const y of [.834,2.975])r.box(x,y,.068,3.671,.136,.274,paint)
      for(const u of [-1.72,0,1.72])r.box(x+u,1.906,.038,.174,2.016,.213,paint)
      door(f,-2.723,1.073,2.927,paint)
      r.box(0,3.351,.154,w,.619,.362,paint)
      f.sign('HAIR CUTTING ROOMS',x,3.344,.348,4.127,.414,paint,gold)
      for(const [j,text] of ['LADIES','CUTTING','AND','HAIR','DRESSING','ROOMS'].entries())
        lettering(f,text,-1.489,2.713-j*.356,1.026,.119)
      r.box(.883,.31,.051,w-1.766,.564,.173,stone)
    }
  }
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
    source:'Oxford History 32, A. Martyr and Buckell & Ballard, POX0137316 (1912), POX0104096 (1914). OS City plate.',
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
    // Stop the party leaf at the inner face of Broad Street. Its
    // square end would otherwise show through the office fanlight.
    const inset=i===3?.473:0
    plane.box(-inset/2,3.15,-.317,w+.025-inset,8.3,.314,wall)
    if(i>2)continue
    const f=elevation(model,['front','corner','broad'][i],plane,{width:w,skin:true})
    martyr(f,i)
  }
  p.box(-3.854,7.966,-7.813,1.351,1.911,.722,brick)
  stack(p,-3.854,8.551,-7.813,3,brick)
  for(let i=0;i<10;i++){
    const v=i*1.056,w=v<5?s.w+v*.676:10.698+(v-5)*.25
    p.block(-w/2,-v-.528,w,1.056)
  }
  const drug=house(run(265.53,99.27,267.06,105.95),'cornmarket/31',11.57,10.47,brick,
    '31, Oxford Drug Company, 1912 photograph',{role:'brick',frontDepth:.641,roof:{rise:3.84}})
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
  recessedShop(drug,{id:'chemist',base:-1.04,setback:.432,shop:{name:'OXFORD DRUG COMPANY',trade:'drugs',
    tint:green,entry:1,style:'iron',shelves:3,spacing:.39,number:31}})
  const chemist=retain(drug,'drug-company')
  for(const k of sides){
    chemist.box(k*3.144,7.594,.086,.257,7.806,.376,oak)
    for(let j=0;j<4;j++)chemist.box(k*(1.987+j*.327),9.583,.113,.076,3.676,.132,oak)
    chemist.cyl(k*3.153,11.621,.116,.172,.123,.349,oak,8)
  }
  for(const y of [3.84,6.697,7.248,9.708])chemist.box(0,y,.076,y<7?5.847:4.44,.095,.374,oak)
  const ell=house(run(267.06,105.95,269.37,115.61),'cornmarket/30',10.01,10.31,stone,
    '30, Elliott’s Dutch gable, Quinton, 1904',{roof:{rise:3.41}})
  const w=ell.w,order=retain(ell,'elliott-gable',380)
  pitch(ell,0,10.01,-5.35,w,10.7,3.41,slate,stone)
  ell.box(0,6.69,.16,3.86,6.47,.38,stone)
  for(const x of [-3.46,0,3.46]){
    const q=elevation(ell.model,'bay-'+x,face(ell,x,x?0:.51),{width:x?2.99:3.86,base:3.46,skin:!x})
    for(const y of [5.14,8.16])opening(q,0,y,x?1.71:3.07,1.95,x?2:3,1)
    const dress=retain(q,'elliott-dressing')
    arch(dress,0,8.93,x?.96:1.61,.71,.191,.156)
    for(const k of sides){
      const u=k*(x?1.17:1.82)
      dress.box(u,6.64,.112,.34,6.51,.36,trim)
      for(let j=0;j<15;j++)dress.box(u,3.74+j*.421,.14,.412,.33,.37,stone)
    }
    if(x){
      dress.cyl(0,10.08,.021,.782,.782,.19,pane,16,0,R)
      arch(dress,0,10.08,.841,.943,.18,.16)
    }
  }
  for(const y of [3.42,9.89])ell.box(0,y,.26,w+.16,.27,.86,trim)
  ell.gable(0,9.9,.23,.64,3.45,5.54,stone,R)
  const dutch=cased(ell.model,'gable',face(ell,0,.55),{width:5.54,base:9.9,top:13.35})
  opening(dutch,0,10.88,2.34,1.49,3)
  arch(order,0,12.38,.86,.94,.65,.24)
  for(const k of sides){
    order.beam(k*.79,12.68,.67,k*1.79,12.19,.67,.246,trim)
    order.beam(k*1.79,12.19,.67,k*2.92,9.95,.67,.254,trim)
    order.ball(k*1.79,12.19,.67,.21,.21,.21,trim)
  }
  ell.shop({id:'elliott',width:w,name:'ELLIOTT   •   BOOT MAKER',trade:'boots',tint:brown,style:'oak',entry:-1,number:30})
  shopBlind(ell,{id:'elliott-blind',width:w-.41,head:[3.018,.801],rail:[2.448,2.246],striped:true,tint:brown})
  stack(ell,4.13,13.36,-5.31,3,brick)
  // Ship Street south, east of the jettied return.
  {
    const [a,b,A,B,h,d]=[295.61,145.15,287.77,147.14,8.17,8.7]
    const f=house(run(a,b,A,B),'ship-street/return',h,d,stone,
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
