import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {angiers} from './wallingfordAngiers.js'
import {lowerWharf} from './wallingfordLowerWharf.js'
import {bradfordBridge} from './bradfordBridge.js'
import {industrialRange} from '../../architecture/industrial.js'
import {run,face,pi,pitch,brick,stone,trim,slate,oak,stack,arch,gradedSill,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange,hip} from '../../architecture/hipped.js'
import {facingDepth} from '../../core/facade.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {hoodMould} from '../../architecture/hood.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'

// OS 25-inch SU6089SE. EA composite DSM minus DTM, E460500 N189300,
// for surviving roof sections. Keep the lost gates as open street junctions.
const tile='#884f3d',lime='#e0d6be',flint='#90897b',red='#864536'
function spec(id,depth,eaves,rise,c,cover,source=''){
  const role=c===flint||c==='#ada28e'?'rubble':c===stone?'ashlar':c===lime?'render':'brick'
  return {id:'wallingford/south/'+id,period:1905,source:'OS SU6089SE, EA LiDAR '+source,
    inferred:'Opening spacing, finishes, rear elevations and heights of demolished ranges',
    depth,eaves,wall:material(role,c),roof:{rise,cover}}
}

// OS SU6089SE, NHLE 1048505. Hakewill's 1849 works as seen c.1905.
// Britain Express 5119/5120/5129 (north), 5125/5126 (tower and aisle),
// 5128 (apse), ACNY 2614 south view. Modern photos for surviving fabric.
// EA DSM–DTM ridges ~11 and 10 m. Tower height, paint, leadwork,
// weathered masonry limits and positions of blocked lights are estimated.
function leonard(){
  const dress='#c6b18a',dark='#3a3029',lead='#534c45',cover='#8c5036'
  // Ross 5119, 5126 and 5128. Flint in lime on the nave, aisle and
  // chancel, with tighter coursed work on the tower and curved apse.
  const field=material('flint','#a49c8d')
  const church=(id,d,h,r)=>({
    ...spec('leonard/'+id,d,h,r,flint,cover,'NHLE 1048505, Ross 5119–20 and 5125–29'),
    wall:id==='tower'||id==='apse'?material('rubble','#a09279'):field,
    inferred:'Flint repairs, window depths, finishes and tower height'
  })
  function light(f,x,y,w,h,round=false){
    f.opening({id:'light-'+x+'-'+y,x,y,width:w,height:h,kind:round?'segmental':'pointed',
      lights:1,bars:0,rise:w*(round?.5:.67),trim:material('ashlar',dress)})
    for(const k of sides)f.box(x,y+k*h*.184,-.081,w-.081,.026,.031,lead)
  }
  // Ross 5125, 5126 and 5128. The larger pale stones turn the
  // corners in alternate courses, leaving darker work between them.
  const ashlar=['#d6c6a7','#c8b89d','#c1ac8b','#d8c8ac','#c9b496'].map(c=>new Color(c))
  function bond(f,x,k,base,top,short,long,course=.31,z=.054){
    const quad=mouldings(f),n=Math.round((top-base)/course),step=(top-base)/n
    for(let i=0;i<n;i++){
      const y=base+i*step+.008,h=step-.016
      const u=x+k*((i%2?long:short)+.017*Math.sin(i*4))
      const c=ashlar[(i*3+k+1)%ashlar.length]
      quad(c,[x,y,z],[u,y,z],[u,y+h,z],[x,y+h,z])
      quad(c,[u,y,z],[u,y,0],[u,y+h,0],[u,y+h,z])
      quad(c,[x,y+h,z],[u,y+h,z],[u,y+h,0],[x,y+h,0])
    }
  }
  function quoin(f,top,base=0){
    for(const k of sides)bond(f,k*(f.w/2+.046),-k,base,top,.267,.484,.337,.046)
  }
  // Separate radial joints in the doorway and the paired round heads.
  function voussoirs(f,x,y,r,w,count){
    const quad=mouldings(f)
    const point=(a,d)=>[x+d*Math.cos(a),y+d*Math.sin(a),.065]
    for(let i=0;i<count;i++){
      const a=pi*i/count+.006,b=pi*(i+1)/count-.006
      quad(ashlar[i%5],point(a,r),point(a,r+w),point(b,r+w),point(b,r))
    }
  }
  function offset(f,x,w,d,h){
    f.box(x,h/2-.35,d/2-.02,w,h+.7,d+.06,material('ashlar',stone))
    f.box(x,h+.071,d*.49,w+.086,.14,d+.093,dress)
    f.box(x,h+.23,d*.46,w+.052,.145,d*1.19,dress,0,0,.44)
    const pier=face(f,x,d+.011)
    for(const k of sides){
      const short=w*.322,long=w*.598
      bond(pier,k*(w/2+.021),-k,0,h,k>0?short:long,k>0?long:short,.324,.028)
      const cheek=face(f,x+k*w/2,d,k*pi/2)
      bond(cheek,0,k,0,h,d*(k>0?.88:.408),d*(k>0?.408:.88),.324,.021)
    }
    f.block(x,d/2,w,d,false)
  }
  const west=run(9835.5,17419.6,9831.45,17419.71)
  const tower=hippedRange({...church('tower',4.05,14.55,2.53),cornice:dress},west)
  for(const f of [tower.front,tower.left,tower.rear,tower.right]){
    quoin(f,14.33,f===tower.right?10.32:0)
    voussoirs(f,0,12.79,1.082,.208,17)
    for(const x of [-.485,.485]){
      f.opening({id:'bell-'+x,kind:'segmental',x,y:12.21,width:.81,height:2.38,rise:.405,
        lights:1,bars:0,glass:material('glass','#241f1d')})
      for(let i=0;i<11;i++){
        const width=i===10?.51:i===9?.66:.722
        f.box(x,11.14+i*.203,-.018,width,.157,.14,'#645343',0,0,.48)
      }
    }
    for(const x of [-.97,0,.97]){
      f.cyl(x,11.99,.075,.082,.087,1.94,dress,8)
      for(const y of [11.08,12.94])f.box(x,y,.079,.225,.16,.235,dress)
    }
    for(const r of [1.04,1.27])hoodMould(f,{spring:12.79,radius:r,rise:r,thickness:.169,colour:dress})
    for(const k of sides)f.box(k*1.67,12.79,.073,.78,.095,.215,dress)
    for(const y of [3.58,10.83,14.34])f.box(0,y,.05,f.w,.158,.23,dress)
    for(let i=-2;i<=2;i++){
      const x=i*.53
      f.box(x,10.38,.021,.42,.34,.057,'#615544')
      hoodMould(f,{x,spring:10.29,radius:.265,rise:.32,thickness:.134,colour:stone})
    }
    for(let i=-4;i<=4;i++)f.box(i*.446,14.16,.089,.163,.21,.237,dress)
  }
  for(const k of sides)offset(tower.right,k*1.61,.76,.41,10.06)
  offset(tower.rear,-1.61,.75,.38,10.07)
  light(tower.right,0,6.14,.664,2.96,true)
  hoodMould(tower.right,{spring:7.29,radius:.487,rise:.487,drop:2.68,colour:dress})
  light(tower.right,0,2.04,.51,1.44,true)
  // Gilt weathercock on the pyramid.
  west.cyl(0,17.49,-2.03,.024,.044,1.41,dark,7)
  west.box(0,17.69,-2.03,.75,.047,.056,'#ba9650')
  west.ball(.04,18.02,-2.03,.19,.107,.059,'#ce9f48')
  west.ball(.18,18.144,-2.03,.068,.081,.051,'#ce9f48')
  for(const a of [.38,.82])west.box(-.154,18.11,-2.03,.244,.084,.042,'#c39346',0,-a)
  const stairs=face(west,.66,-4.35)
  stairs.cyl(0,4.23,0,.99,.99,10.5,material('rubble',flint),18)
  stairs.cyl(0,9.96,0,.05,1.13,1.05,cover,18)
  stairs.block(0,0,1.72,1.82)
  for(const h of [3.58,9.36])stairs.cyl(0,h,0,1.041,1.041,.13,stone,18)
  for(const [h,a] of [[1.77,pi],[5.04,pi/2],[8.66,pi]]){
    const slit=face(stairs,.97*Math.sin(a),.97*Math.cos(a),a)
    slit.box(0,h,.019,.282,.84,.082,stone)
    slit.box(0,h,.069,.092,.62,.024,dark)
  }
  const nave=streetRange({...church('nave',7.3,7.12,3.92),gableEnds:[1]},run(9849.7,17417.6,9835.5,17418))
  const chancel=streetRange(church('chancel',5.35,6.66,3.28),run(9856.1,17418.4,9849.7,17418.6))
  const f=nave.front
  quoin(f,6.96)
  for(const x of [-5.15,2.15]){
    for(const k of sides)light(f,x+k*.397,3.324,.65,2.55)
    voussoirs(f,x,4.131,.727,.183,11)
    hoodMould(f,{x,spring:4.131,radius:.798,rise:.798,thickness:.121,colour:dress})
    for(const k of sides)f.box(x+k*.79,4.1,.069,.235,.114,.202,stone)
  }
  light(f,-1.66,3.47,.55,2.21,true)
  // Alternating courses of sloping limestone between the flint bands.
  // The extent of the surviving patch is approximate.
  const relief=mouldings(f),limestone=[new Color(dress),new Color('#d2c6ae')]
  for(let j=0;j<4;j++)for(let i=0;i<59;i++){
    if((j===0&&i<12)||(j===3&&i>51))continue
    const x=-6.37+i*.219+(j%2)*.064
    const y=5.389+j*.237+.019*Math.sin(i),v=(j%2?.091:-.091)+.009*Math.sin(i*4)
    section([[x-.103,y-v],[x+.103,y+v]],[[-.061,-.002],[-.049,.031],[.049,.031],[.061,-.002]],
      (...points)=>relief(limestone[Number((i+j)%3===0)],...points))
  }
  const x=5.03,sill=gradedSill(f,x,1.34),spring=sill+2.24
  f.door({id:'north-door',x,width:1.34,height:2.11,paint:'#623927',trim:stone,sill})
  // Blind tympanum, roll mouldings and paired shafts. Keep the iron
  // straps on the face of the recessed leaf, clear of the jambs.
  const rim=a=>[x+.752*Math.cos(a),spring+.752*Math.sin(a),.064]
  for(let i=0;i<24;i++)relief(limestone[0],[x,spring,.064],rim(i*pi/24),rim((i+1)*pi/24))
  f.box(x,spring-.046,.108,1.555,.159,.184,dress)
  f.box(x,spring+.195,.104,.132,.232,.071,dark)
  voussoirs(f,x,spring,.867,.265,15)
  for(const r of [.762,.904,1.122])hoodMould(f,{x,spring,radius:r,rise:r,
    thickness:r===.904?.175:.094,colour:r===.904?dress:stone})
  for(const k of sides){
    bond(f,x+k*.75,k,sill,spring,.234,.316,.287)
    const u=x+k*.833
    f.cyl(u,spring/2,.127,.089,.105,spring,stone,10)
    for(const v of [sill+.086,spring-.102]){
      f.box(u,v,.112,.258,.176,.294,dress)
      f.cyl(u,v+(v<1?.116:-.116),.127,.13,.141,.076,stone,10)
    }
  }
  for(const y of [sill+.441,sill+1.656]){
    f.box(x-.094,y,.028,1.076,.046,.034,dark)
    for(const k of sides)for(const u of [-.354,.09]){
      const a=x+u
      f.beam(a-.102,y,.04,a+.016,y+k*.171,.04,.034,dark)
      f.beam(a+.016,y+k*.171,.04,a-.059,y+k*.215,.04,.034,dark)
      f.ball(a-.073,y+k*.209,.04,.033,.032,.022,dark)
    }
  }
  f.ball(x+.485,sill+1.018,.042,.065,.065,.062,dark)

  const back=chancel.rear
  for(const u of [-2,0,2])light(chancel.front,u,3.17,.71,2.33,true)
  for(const u of [-2.21,-.47,1.37])light(back,u,3.94,u===-.47?.748:.572,2.06)
  // The south chancel's western corner is buried by the aisle.
  bond(back,back.w/2,-1,0,6.48,.191,.327)
  bond(chancel.front,-chancel.front.w/2,1,0,6.48,.191,.327)
  // Blocked south door with steep tiled label. The flint filling and
  // outline of the earlier high light remain visible from the churchyard.
  back.box(1.58,1.211,.022,1.14,2.49,.068,field)
  for(const k of sides){
    back.box(1.58+k*.618,1.144,.063,.146,2.426,.163,'#a36143')
    back.beam(1.58+k*.71,2.273,.104,1.58,2.916,.104,.159,cover)
  }
  back.gable(1.58,2.34,.041,.081,.535,1.19,material('rubble',flint),pi/2)
  hoodMould(back,{x:1.58,spring:2.272,radius:.551,rise:.444,pointed:true,colour:stone})
  back.box(-1.41,4.842,.012,.693,1.13,.055,field)
  hoodMould(back,{x:-1.41,spring:5.41,radius:.403,rise:.381,drop:1.12,colour:stone})
  back.cyl(2.841,3.28,.113,.054,.054,6.56,lead,8)
  // Radius and spring line from the OS eastern return. Each tangent
  // plane carries its own V2 skin, with windows in alternate facets.
  const end=run(9856.22,17423.75,9856.05,17418.4)
  const radius=end.w/2,step=pi/9,reach=radius*Math.cos(step/2),span=2*radius*Math.sin(step/2)
  const curve=Array.from({length:10},(_,i)=>[-radius*Math.cos(i*step),radius*Math.sin(i*step)])
  const apse=building(end,{...church('apse',radius,6.56,3.24),width:end.w,
    outline:curve.map(p=>end.survey(...p))})
  end.footprintPolygon(curve)
  for(let i=-4;i<=4;i++){
    const a=i*step
    const plane=face(end,reach*Math.sin(a),reach*Math.cos(a),a)
    const bay=apse.elevation('return-'+i,plane,{width:span+.008,base:-1,skin:true})
    if(i%3===0){
      light(bay,0,3.94,.61,2.38,true)
      voussoirs(bay,0,4.825,.343,.111,7)
    }
    if(Math.abs(i)===4)bond(bay,Math.sign(i)*span/2,-Math.sign(i),0,6.26,.176,.354,.286)
    for(const y of [.315,2.512,6.351])bay.box(0,y,.031,span+.051,.156,.145,dress)
    bay.obstacle(0,-.186,span,.38)
  }
  end.cyl(0,8.18,0,.029,radius+.123,3.24,cover,18,0,0,step/2)
  end.cyl(0,6.55,0,radius+.136,radius+.136,.112,lead,18,0,0,step/2)
  end.box(0,10.228,0,.105,.953,.116,dress)
  end.box(0,10.404,0,.581,.109,.122,dress,pi/2)
  const s=run(9835.88,17429.37,9850.55,17428.96)
  const aisle=church('aisle',4.1,3.08,2.03)
  const model=building(s,{...aisle,width:s.w,base:-1,roof:{...aisle.roof,kind:'lean-to'}})
  s.block(0,-2.05,s.w,4.1)
  s.box(0,1.04,-2.05-facingDepth/2,s.w,4.08,4.1-facingDepth,aisle.wall)
  const cheeks=mouldings(s,800)
  for(const k of sides){
    const edge=k*s.w/2
    cheeks(new Color(stone),[edge,3.08,0],[edge,3.08,-4.1],[edge,5.11,-4.1])
    s.box(k*(s.w/2-.062),4.221,-2.05,.139,.238,4.81,stone,0,0,.46)
  }
  s.box(0,4.095,-2.05,s.w+.04,.16,4.83,cover,0,0,.46)
  const south=model.elevation('south',s,{skin:true})
  quoin(south,2.92)
  const y=gradedSill(south,-2.18,1.03)
  south.door({id:'aisle-door',x:-2.18,width:1.03,height:2.26,sill:y,kind:'boarded',trim:stone})
  south.box(-2.18,y+2.39,.062,1.51,.214,.22,dress)
  for(const k of sides)south.box(-2.18+k*.626,1.157,.041,.164,2.387,.163,dress)
  for(const u of [-5.4,.63,3.36,5.81])light(south,u,1.79,.647,1.993)
  offset(south,-4.412,.698,.562,3.36)
  south.box(-4.412,2.799,.276,.792,.172,.694,dress)
  south.box(0,3.009,.114,s.w,.103,.136,lead)
  for(const u of [-.147,6.91])south.cyl(u,1.47,.119,.048,.048,2.987,lead,7)
  const leading=mouldings(nave.rear),came=new Color(lead)
  for(const u of [-4.6,0,4.6]){
    const h=6.022
    nave.rear.opening({id:'clerestory-'+u,kind:'pointed',x:u,y:h,width:1.39,height:1.391,
      rise:1.087,lights:1,bars:0})
    for(let i=0;i<3;i++){
      const a=2*pi*i/3
      const loop=Array.from({length:25},(_,j)=>[
        u+.284*Math.sin(a)+.243*Math.sin(j*pi/12),h-.129+.284*Math.cos(a)+.243*Math.cos(j*pi/12)])
      section(loop,[[-.024,-.037],[.024,-.037]],(...points)=>leading(came,...points))
    }
  }
}

// Offsets from E460500 N189300. Short runs preserve the different
// building lines either side of the square and access to the back yards.
function house(id,x,z,X,Z,d,h,c,bays,doors,cover=tile){
  const s=run(9500+x,17200+z,9500+X,17200+Z)
  const r=Math.min(3,d*(cover===tile?.39:.29))
  const {front:f,rear}=streetRange(spec(id,d,h,r,c,cover),s)
  const pitch=s.w/bays
  for(let i=0;i<bays;i++){
    const u=(i+.5)*pitch-s.w/2
    const width=Math.min(pitch*.53,1.16)
    if(doors.includes(i))f.door({id:'door-'+i,x:u,width:.97,height:2.08,sill:gradedSill(f,u,.97),paint:c===red?oak:'#374e45'})
    else f.opening({id:'lower-'+i,kind:'sash',x:u,y:1.58,width,height:1.56})
    if(h>4.8)f.opening({id:'upper-'+i,kind:'sash',x:u,y:h-1.14,width,height:1.48})
    if(i%2===0)rear.opening({id:'rear-'+i,kind:'casement',x:-u,y:h-1.14,width,height:1.36,lights:2})
  }
  if(h>4.8)for(const k of s.w>13?sides:[1])stack(s,k*(s.w/2-.87),h+r-.36,-d/2,2,brick)
  return f
}

// OS SU6089SE: the chapel label is on the west of Thames Street.
// Its denomination and the appearance of its street gable are uncertain.
// The two long backs have a narrow open court between them.
function petersStreet(){
  const s=run(9865,17047.5,9885,17052.8)
  const chapel=streetRange({...spec('thames-chapel',5.2,5.13,2.45,red,slate),gableEnds:sides},s)
  const entry=chapel.ends[1]
  entry.door({id:'chapel-entry',width:1.54,height:2.39,paired:true,paint:oak})
  arch(entry,0,2.52,.86,.86,.23,.16,trim)
  entry.opening({id:'upper-light',kind:'fan',x:0,y:4.83,width:1.66,height:2.15,lights:3})
  for(const f of [chapel.front,chapel.rear])for(const x of [-7.5,-2.5,2.5,7.5]){
    f.opening({id:'arched-'+x,kind:'fan',x,y:2.83,width:1.39,height:3.06,lights:3})
    arch(f,x,3.665,.76,.76,.17,.13,brick)
  }
  house('thames-back',364,-142,383,-137,4.5,3.03,brick,6,[1,4],slate)
  house('thames-court',354,-146,359,-145,13,4.2,red,2,[0])
  house('peters-north',334,-118.75,363,-123.3,6.55,4.98,lime,10,[0,3,7])
  house('peters-north-east',365,-124,378,-126,5.8,4.59,red,4,[2])
  house('peters-west-wing',333,-124,331,-142,4.1,3.72,brick,5,[1,4])
  house('peters-corner',325,-111,311,-110,9,5.62,lime,5,[2],slate)
  house('peters-row',345,-113,325.5,-111,5.8,4.91,brick,7,[1,5])
  house('peters-pair',361,-115,350,-113.5,9,5.12,red,4,[0,3],slate)
  house('peters-east',376,-117,366,-116,12,5.28,lime,3,[1])
  house('peters-yard',353,-104,352,-82,6.7,3.9,brick,6,[1,5])
  // Wood Street: the opening into the garden south of the long house
  // and the return at the north side of the orchard remain distinct.
  house('wood-corner',308,-99,307,-85,8.8,5.52,brick,5,[0,3],slate)
  house('wood-house',306,-80,304,-61,8.3,6.79,red,5,[2])
  house('wood-house-back',324,-79,315,-79,5,4.64,brick,3,[1])
  house('wood-south',304,-61,302,-43,8.4,5.43,lime,6,[1,4])
  house('wood-return',302,-31,301,-24,11.5,5.33,red,3,[0])
  house('wood-orchard',309,-18.5,328,-15.5,4,3.22,brick,5,[0,4])
}

// The police station sits west of the narrow lane into the square.
// The foundry and maltings are distinct from the cottages along the bank.
function foundry(){
  works('malthouse',67.5,34.6,66,72,10.6,2,8,3.83)
  yard('malt-end',66,72.2,65.6,81.4,5.34)
  yard('malt-kiln',77,63.2,76.8,70,3.1,4.65)
  house('malt-north',67.8,.3,68,20,7.9,5.9,red,6,[0,3])
  yard('malt-store',76.5,20,79.8,20,6.6)
  yard('malt-west',58.8,37.4,59,25.9,5.42)
  yard('malt-west-back',57.05,75.4,57.5,69.2,8.5)
  house('foundry-lane',65.2,93.2,84,98.35,4.86,4.98,red,7,[0,4],slate)
  house('foundry-row',84,98.35,104,103.83,5.54,5.25,brick,7,[1,5])
  house('foundry-end',104,103.83,125.7,109.78,5.4,4.92,lime,8,[1,2,5,7])
  house('foundry-corner',125.7,109.78,143,114.52,8.9,5.65,red,5,[0,4])
  yard('foundry-lane-end',143.22,114.52,158.4,118.08,4.11)
  works('foundry',136.6,121.4,98.6,110.8,11.96,1,8,3.63)
  works('foundry-east',139.7,138.2,139.1,168.7,9.72,1,6,3.16)
  yard('foundry-lean',146.6,138,147.5,129.3,3.4)
  yard('foundry-south',137.6,181.3,149.8,182.3,4.37)
  yard('foundry-back',100.8,86.8,130,89,9.87,4.22)
  yard('foundry-back-east',131,83.5,144.1,84.1,4.96)
  yard('foundry-well',146.3,79.1,163.3,81.8,4.28)

  house('station',177.35,56.5,180.4,29,7.44,5.84,red,9,[1,7],slate)
  yard('station-north',152.6,36.4,171.4,38.7,4.17,3.84)
  yard('station-link',176.7,63.2,177.25,57.05,10.1)
  house('station-south',173.8,83.8,176.65,63.8,8.65,5.08,brick,6,[0,4])
  house('square-west',172,100,173.6,84.7,8.77,5.23,lime,5,[2])
  house('square-west-end',168.8,113.7,170.6,101,9.35,5.62,red,4,[1])
  yard('station-back',142.6,95.9,162.2,99.4,6.96)
  yard('station-stable',148,102,159.5,104.3,3.22)
  yard('station-boiler',159.7,32.5,167.8,33.3,4.44,3.48)
  yard('station-yard',120.2,21.5,120.1,28.4,3.53)
}

function yard(id,x,z,X,Z,d,h=3.15,c=brick){
  const s=run(9500+x,17200+z,9500+X,17200+Z)
  const {front}=streetRange(spec(id,d,h,Math.min(d*.32,2.14),c,slate),s)
  const u=s.w<5?0:-s.w/2+1.68
  front.door({id:'yard',x:u,width:1.55,height:2.17,sill:gradedSill(front,u,1.55),kind:'boarded',paired:true})
  for(let x=u+3.26;x<s.w/2-.85;x+=3.91)
    front.opening({id:'light-'+x,kind:'fixed',x,y:1.81,width:1.12,height:1.01,lights:3,rows:2})
}

function works(id,x,z,X,Z,d,levels,bays,rise,ends=sides){
  return industrialRange({...spec(id,d,0,rise,red,slate),from:[9500+x,17200+z],to:[9500+X,17200+Z],
    levels,bays,rise,ends,floor:levels===1?3.85:2.84,roof:slate,graded:true,doors:[1,bays-2],
    rearDoors:[1],segmental:1,windowWidth:1.58})
}

// No. 16, King's Arms, c.1910. SU6089SE PH at Hart Street. PubWiki,
// Kelly's 1907 and 1911 census (Tom Lucas), Stephen Harris's May 2013
// photograph for the blank overhanging gable, paired casements and
// the lower Hart Street range. SODC Character Area 5 identifies the
// C17 jetty. Pub glazing before retail conversion and signs inferred.
function kingsArms(){
  const s=run(9722.4,17206.42,9721.05,17214.89),w=s.w,d=6.1,h=5.12
  const data=spec('hart-corner',d,h,2.97,lime,tile,'Harris, KingsArms.jpg (2013), Kelly’s 1907')
  const m=building(s,{...data,width:w,period:1910})
  const c='#413331',wash='#e9dcbf',wine='#57242b',gold='#e2c279'
  const joist=material('paint',c),wall=data.wall
  // Split the corner vertically. Carry the upper gable out over both
  // pavements, with the side window returned below the overhang.
  const jet=.34,head=2.62,base=-1.22
  s.block(jet/2,-d/2,w-jet,d)
  s.box(jet/2,(base+head)/2,-d/2,w-jet-2*facingDepth,head-base,d-2*facingDepth,wall)
  const f=m.elevation('bar',face(s,jet/2,0),{width:w-jet,skin:true,base,top:head})
  const lane=m.elevation('hart',face(s,jet-w/2,-d/2,-pi/2),{width:d,skin:true,base,top:head})
  const upper=face(s,0,jet)
  s.box(0,(head+h)/2,(jet-d)/2,w,h-head,d+jet-2*facingDepth,wall)
  const room=m.elevation('chambers',upper,{skin:true,base:head})
  const back=m.elevation('rear',face(s,0,-d,pi),{skin:true,base:head})
  pitch(s,0,h,(jet-d)/2,w,d+jet,2.97,tile,wall)
  for(const k of sides){
    s.beam(-w/2-.073,h,(jet-d)/2+k*(d+jet)/2,-w/2-.073,h+2.98,(jet-d)/2,.114,c)
    room.opening({id:'casement'+k,x:k*2.15,y:4.26,width:k<0?2.09:1.63,height:1.36,
      kind:'casement',lights:k<0?4:3,rows:2,trim:joist,sill:joist})
    back.opening({id:'yard'+k,x:k*2.2,y:4.09,width:1.25,height:1.22,kind:'casement',lights:2})
  }
  for(const [side,x,width] of [[f,-2.41,2.57],[f,1.42,1.72],[lane,2.07,1.41]]){
    side.opening({id:'bar'+x,x,y:1.49,width,height:1.71,kind:'fixed',lights:width>2?4:3,rows:3,trim:joist,sill:joist})
    side.box(x,.41,.038,width,.36,.09,wine)
    for(const k of sides)side.box(x+k*(width/2+.04),1.42,.068,.09,2.39,.14,c)
  }
  for(const x of [-.34,3.13])f.door({id:'tap'+x,x,width:1.05,height:2.26,
    sill:gradedSill(f,x,1.05),paint:wine,trim:c,kind:'glazed'})
  for(const side of [f,lane]){
    side.course({y:.14,z:.02,height:.29,depth:.08,material:joist})
    side.box(0,head,.19,side.w+.77,.19,.5,c)
    for(const k of sides)side.beam(k*side.w*.34,head-.46,0,k*side.w*.34,head,.36,.11,c)
  }
  room.sign("KING'S ARMS",0,3.08,.09,4.19,.57,wine,gold)
  const blade=face(s,-3.52,1.13,pi/2)
  blade.box(0,4.17,0,1.81,.09,.085,c)
  blade.beam(.68,4.14,0,.1,4.6,0,.065,c)
  for(const k of sides){
    blade.box(-.23+k*.38,4.01,0,.034,.31,.034,c)
    blade.sign("KING'S ARMS",-.23,3.48,k*.056,1.23,.79,wine,gold,k>0?0:pi)
  }
  stack(s,3.63,7.76,-2.88,2,brick)
  const across=run(9739.28,17207.99,9728.37,17207.38)
  const {front:a,rear}=streetRange(spec('hart-tap',6.1,4.83,2.52,lime,tile,'Harris 2013, OS return'),across)
  for(const x of [-3.69,.14,3.81]){
    a.opening({id:'chamber'+x,kind:'sash',x,y:3.76,width:1.03,height:1.48,trim:joist})
    rear.opening({id:'rear'+x,kind:'casement',x:-x,y:3.68,width:1.17,height:1.12,lights:2})
  }
  a.door({id:'side',x:1.34,width:1.14,height:2.11,paint:oak,kind:'boarded'})
  a.box(0,2.51,.077,across.w,.16,.18,c)
  a.course({y:.19,height:.4,depth:.087,material:joist})
  stack(across,-3.82,7.11,-3,3,brick)
  path([[9722,17204],[9721.1,17210],[9719,17221]],3.9)
  path([[9718,17200],[9735,17200.3],[9755,17202.2],[9773,17203.4],[9791,17205.1]],4.5)
  path([[9721,17206.3],[9739,17207.9],[9759,17209.5],[9789,17212]],3.9)
}

// SU6089SE: follow the four separate lines facing Hart Street, Wood
// Street, New Road and the wider east fork of St Leonard's Square.
function hart(){
  house('square-fork',191.7,4.6,191.2,10,8.45,5.03,brick,2,[0])
  house('square-head',211.9,13,213.6,4,9.25,6.25,red,3,[1])
  house('square-north',206.55,38.12,211.7,13.23,11,6.17,red,8,[0,4,6],slate)
  yard('square-court',194.5,15,192.1,28,3.6)
  yard('square-window',194.6,14.4,200.1,15,3.78)
  yard('square-cross',187.15,31.7,195.7,33.4,4.38)
  house('square-island',185.5,39.4,184.36,43.85,17.45,4.97,brick,2,[0])
  house('square-police-side',193.4,46.56,190.1,61.15,13.52,5.87,lime,5,[2])
  yard('square-west-yard',184.6,53.7,183.4,60.9,4.98)
  house('square-middle',201.2,72.3,203,64.2,15,6.54,red,3,[1])
  house('square-end',197.6,81.6,199.3,72.65,9,5.65,lime,3,[1])
  house('square-island-west',181.2,81.4,179.2,99.35,7.64,5.63,brick,6,[1,4])
  house('square-island-east',194.72,102,198.26,82,8,5.51,red,7,[0,3,6])
  kingsArms()
  yard('hart-north',240.1,12.05,256.5,13.36,3.18)
  house('hart-wood',267.4,17.1,286.55,18.6,6.13,5.61,red,6,[1,4],slate)
  house('hart-west',220.8,15.4,219.2,27.75,11.6,6.45,brick,4,[1],slate)
  yard('hart-yard',233.1,22.7,255,24.7,4.18)
  yard('hart-through',258.51,14.3,257,24.36,5.76)
  yard('hart-link',263.4,29,270.3,29.64,3.72)
  house('hart-middle',219.22,28.12,217.65,43.88,12.54,5.34,lime,5,[0,4])
  yard('hart-hall',251.7,38.6,254,28.82,4.93)
  yard('hart-court',257.5,47.23,258.25,38.9,6.79)
  house('hart-south',217.31,45,216.45,51,17.23,5.52,brick,6,[2,5],slate)
  house('hart-back',237.4,47.48,236.28,54.83,18.45,5.13,red,2,[1])
  house('hart-south-yard',216,53.45,214.72,60.67,19.28,4.99,red,3,[0])
  yard('hart-last',213.7,67.7,229.4,70.1,4.53)
  house('wood-hart-north',285.5,33.84,287.4,19.38,7.17,5.75,brick,5,[0,3])
  house('wood-hart-centre',284.1,51.45,285.75,34,6.87,5.22,lime,5,[2])
  house('wood-hart-south',281.68,70.7,284,51.6,7.28,5.06,brick,6,[1,4],slate)
  yard('wood-west-store',268.2,57.51,272.61,58,3.35)
  yard('wood-west-yard',279.15,87.8,280.64,76.68,7.29)
  yard('wood-west-cross',253.26,93.66,276.74,97.31,5.49)
  house('new-west',212.22,75.38,210.72,85.51,13.61,5.43,red,4,[0])
  house('new-return',208.86,97.96,224.75,100.44,10.1,5.11,lime,5,[1,4])
  yard('new-return-store',225.1,100.5,231,101.4,3.4)
  house('new-east',239.44,101.46,247.53,102.4,16.71,5.8,brick,3,[1])
  yard('new-link',248.18,102,255.1,103,5.1)
  house('wood-east-north',296.63,30.7,294.4,47.4,5.96,5.04,brick,5,[0,3])
  yard('wood-east-wall',303,32.15,321,35,3.75)
  house('wood-east-centre',294.28,47.5,292.54,57.9,12,5.61,red,3,[1])
  house('wood-east-back',311.49,71.84,319.2,73.5,36.42,5.18,flint,3,[1],slate)
  yard('wood-east-yard',291.9,69.64,305,72,4.43)
  house('wood-east-end',289.63,75.48,288.33,89.3,4.39,5.58,lime,4,[2])
}

// Square and south fork. Keep the industrial yard open behind the
// southern range, with narrow dependencies perpendicular to the street.
function square(){
  house('square-south',191.6,128.5,154.2,125,8.54,5.48,brick,12,[0,3,8,10])
  yard('square-service',151.68,140.54,150.68,156.4,6.39)
  yard('square-stores',157.8,146.8,163.1,147.4,5.49)
  yard('square-left',169.37,135.22,168.8,151,5.19)
  yard('square-centre',178.51,136.63,178.08,149.56,4.73)
  house('square-corner',187.7,150.5,190.4,137.73,5.02,5.6,red,4,[2])
  yard('square-back-west',167.1,157.42,177,158.1,5.36)
  yard('square-back-east',180,155.42,186.69,156,4.35)
  house('gate-west',180.45,180.37,185.63,159.8,7.12,5.73,red,6,[1,4])
  yard('gate-west-back',169.7,165.9,176.28,166.9,5.29)
  yard('gate-west-rear',152.2,174.52,165.21,178.36,8.55)
  house('gate-west-end',176.86,189.4,178.9,180.7,9.82,5.21,lime,3,[1])
  yard('gate-west-well',166.55,185,169.75,177,3.32)
  house('gate-west-return',149.42,191.3,174.8,199.24,7.51,5.27,lime,8,[1,5])
  yard('gate-store',136.88,191.24,148.14,193,6.28)
  house('johns-east',152.5,209.62,160.34,211,10.77,5.52,red,3,[1])
  house('johns-court',133.2,206,145.58,208.46,12.12,5.34,brick,4,[1])
  house('johns-cottages',108.5,200.72,132.4,205.7,6.48,5.18,red,8,[1,3,4,7])
  house('johns-south',135.6,227.43,122,224.7,7.58,5.5,brick,5,[2])
  house('johns-south-back',132.81,246.5,134.23,235.37,10.47,5.24,lime,4,[2])
  yard('johns-south-wing',112.6,248.2,126.68,251.4,3.56)
  yard('johns-south-store',100.22,259.37,120.87,263.6,3.52)
}

// OS SU6089SE, west side. Party lines from the lane northwards.
// Surviving joinery opposite (NHLE 1048485, 1183042, 1387284, BLB
// photos 22383, 22386 and 22387) guides the palette. Individual doors,
// heights and the use of casements versus sashes here remain estimates.
function woodLane(){
  const plots=[
    ['wood-lane',262.06,208.22,262.78,199.72,6.57,5.08,lime,tile,-2.49,[-.37,2.47],[-2.18,2.21]],
    ['wood-lane-2',262.78,199.72,263.23,194.31,6.57,5.38,brick,tile,1.48,[-.95],[-.84]],
    ['wood-lane-3',263.23,194.31,263.89,187.52,6.57,5.42,red,tile,-1.87,[.98],[-1.38,1.37]],
    ['wood-lane-4',263.89,187.52,264.38,183.25,6.57,4.95,'#a87257',slate,-1.17,[.77],[.59]],
    ['wood-lane-5',264.38,183.25,265.06,175.42,6.57,5.68,brick,slate,.19,[-2.15,2.26],[-2.15,.19,2.26]]]
  for(const [i,[id,x,z,X,Z,d,h,c,cover,door,ground,up]] of plots.entries()){
    const s=run(9500+x,17200+z,9500+X,17200+Z),rise=cover===tile?2.83:1.88
    const {front:f,rear}=streetRange(spec(id,d,h,rise,c,cover),s)
    f.door({id:'entrance',x:door,width:.95,height:2.04,sill:gradedSill(f,door,.95),
      paint:['#464b41','#754238','#484f54','#533f31','#385046'][i],kind:i<2?'boarded':'panelled'})
    if(i===0||i===4)f.box(door,2.29,.21,1.43,.13,.5,trim)
    for(const x of ground){
      const w=[1.31,1.52,1.74,1.17,1.34][i]
      f.opening({id:'ground-'+x,x,y:1.55,width:w,height:1.44,kind:i<3?'casement':'sash',lights:i===2?3:2,rows:i<3?3:2})
      if(i===1||i===2)arch(f,x,2.34,w*.54,.126,.09,.161,'#ab6a49')
      else f.box(x,2.39,.05,w+.24,.17,.15,i===0?trim:red)
    }
    for(const x of up)f.opening({id:'upper-'+x,x,y:h-1.13,width:1.12,height:1.39,
      kind:i<3?'casement':'sash',lights:i===4?3:2,rows:i===4?4:3})
    rear.opening({id:'rear',x:0,y:h-1.18,width:1.16,height:1.33,kind:'casement',lights:2})
    if(i!==1)stack(s,(i===3?-1:1)*(s.w/2-.68),h+rise-.17,-d/2,i===0?3:2,brick)
  }
}

// OS SU6089SE, six divisions either side of the break in the ditch.
// Wallingford Conservation Area Appraisal Appendix A (2018), p20:
// 18–23 St Leonard's Lane and Sayer Milward Terrace. The spacing of
// the shared stacks follows the party lines. Rear lights are inferred.
function ditchCottages(){
  const row=run(9763.79,17415.59,9726.56,17406.12)
  const bay=row.w/6,d=6.51,h=2.91,rise=3.02
  for(let i=0;i<6;i++){
    const s=face(row,(i-2.5)*bay,0),bare=i===1||i===2
    const data=spec(i===0?'lane-end':i===1?'lane-south':'lane-south-'+i,d,h,rise,bare?brick:lime,slate,
      'Conservation Area Appraisal Appendix A p20, 18–23')
    // The street is at the upper floor. Follow the fall to the gardens
    // without lifting the lower windows up into the upper sills.
    const model=building(s,{...data,width:bay,base:-2.39})
    s.block(0,-d/2,bay,d)
    s.box(0,(h-2.39)/2,-d/2,bay,h+2.39,d-2*facingDepth,data.wall)
    pitch(s,0,h,-d/2,bay,d,rise,slate,data.wall,i===0?[-1]:i===5?[1]:[])
    const f=model.elevation('front',s,{skin:true})
    const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true})
    const door=i%2?.14:-.14
    f.door({id:'entry',x:door,width:.89,height:2.13,sill:gradedSill(f,door,.89),paint:i<3?'#465251':'#839594'})
    f.course({y:.06,height:.34,depth:.12,material:'#393838'})
    for(const k of sides){
      const x=k*1.92
      f.opening({id:'slider-'+k,x,y:1.61,width:1.27,height:1.22,kind:'casement',lights:2,rows:3})
      rear.opening({id:'upper-'+k,x,y:1.66,width:1.12,height:1.26,kind:'casement',lights:2,rows:3})
      if(bare)arch(f,x,2.29,.71,.1,.11,.15,red)
    }
    const sill=gradedSill(rear,1.48,1.18,.29)
    rear.opening({id:'lower',x:1.48,y:sill+.49,width:1.18,height:.98,kind:'casement',lights:2,rows:2})
    rear.door({id:'garden',x:-1.54,width:.88,height:1.87,kind:'boarded',sill:gradedSill(rear,-1.54,.88)})
    f.cyl(bay/2-.075,1.28,.09,.058,.058,3.2,'#373634',7)
    if(i%2===0)stack(s,bay/2,5.66,-3.27,3,brick)
    if(i!==5){
      const scullery=face(rear,-bay/2,.95)
      scullery.box(0,-.45,-.49,1.38,3.56,.98,data.wall)
      scullery.block(0,-.49,1.38,.98)
      scullery.box(0,1.37,-.52,1.52,.13,1.23,slate,0,0,.32)
    }
  }
}

// Six pairs of raised door and front room window. The alternating
// overhanging bays, gable struts and finials follow the p20 street view.
// The precise recess depths and joinery colours are estimates.
function milwardTerrace(){
  const s=run(9800.18,17423.51,9768.62,17417.13)
  const d=7.61,h=5.83,r=3.09,bay=s.w/6
  const data=spec('lane-graves',d,h,r,red,tile,'Sayer Milward Terrace, Conservation Area Appraisal Appendix A p20')
  const {front:f,rear,ends}=streetRange({...data,gableEnds:sides},s)
  const plaster=material('render','#e8dfc9'),dark='#4b3b32'
  for(const k of sides){
    const end=ends[k]
    end.opening({id:'attic',x:0,y:6.69,width:1.05,height:1.36,kind:'sash',lights:2,rows:3})
    for(const j of sides)end.beam(j*d/2,h+.05,.08,0,h+r+.11,.08,.18,trim)
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*bay,k=i%2?-1:1,u=x-1.39*k,v=x+.67*k
    const sill=gradedSill(f,u,1,.43)
    f.door({id:'door-'+i,x:u,width:1,height:2.2,sill,paint:i%3?'#3d4944':'#4e3630'})
    for(let j=0;j<3;j++)f.box(u,sill-.1-j*.143,.12+j*.227,1.22,.2,.29,stone)
    f.opening({id:'parlour-'+i,x:v,y:1.76,width:1.86,height:1.78,kind:'sash',lights:3,rows:4})
    f.box(v,2.76,.075,2.12,.17,.21,red)
    for(const y of [3.03,3.22])f.box(x,y,.075,bay,.103,.23,trim)
    if(i===0||i===2||i===3||i===5){
      const g=face(f,v,.2),w=3.72
      g.gable(0,h,-.16,.34,2.33,w,plaster,pi/2)
      pitch(face(g,0,-1.6,pi/2),0,h,0,3.23,w,2.33,tile,plaster,[])
      g.box(0,4.47,-.143,w,2.54,.25,plaster)
      for(const j of sides){
        g.beam(j*w/2,h,.065,0,h+2.36,.065,.16,trim)
        g.beam(j*1.64,h,.032,0,h+1.93,.032,.12,dark)
      }
      for(let j=-3;j<=3;j++){
        const height=2.09-Math.abs(j)*.52
        g.box(j*.42,h+height/2,.017,.096,height,.077,dark)
      }
      g.box(0,h,.039,w,.14,.14,dark)
      g.box(0,h+2.41,.064,.105,.78,.11,dark)
      g.ball(0,h+2.83,.064,.099,.116,.099,dark)
      f.bay({id:'oriel-'+i,x:v,width:1.95,frontWidth:1.21,projection:.71,base:3.58,top:5.55,
        y:4.59,height:1.58,lights:2,columns:2,rows:3,surround:trim,brackets:true})
    }else f.opening({id:'upper-'+i,x:v,y:4.56,width:1.69,height:1.49,kind:'casement',lights:3})
    for(const y of [1.45,4.43])
      rear.opening({id:'back-'+i+'-'+y,x:-v,y,width:1.31,height:1.56,kind:'sash',lights:2,rows:3})
    rear.door({id:'back-door-'+i,x:-u,width:.9,height:2,kind:'boarded',sill:gradedSill(rear,-u,.9)})
    if(i%2===0){
      stack(s,x+bay/2,8.71,-d/2,4,red)
      const shed=face(rear,-x-bay/2,1.12)
      shed.box(0,.01,-.56,2.23,3.92,1.12,data.wall)
      shed.block(0,-.56,2.23,1.12)
      shed.box(0,2.05,-.62,2.4,.16,1.48,slate,0,0,.32)
    }
  }
}

// OS plots flanking New Road. The name of the former church is
// printed across open land to the north of the rectory.
function newRoad(){
  house('chapel-west',242,112,209.12,110,6.69,5.68,brick,10,[0,3,7])
  house('chapel-east',270.18,113.16,261.2,112.25,9.25,6.19,red,3,[1])
  yard('chapel-store',250.1,121.41,260.3,121.96,3.52)
  house('square-east',207,117.36,203.71,139.66,8.74,5.29,lime,7,[1,5])
  yard('chapel-back',215.2,124.61,242.53,126.45,3.31)
  yard('chapel-shed',213.96,133.52,219,133.86,5.53)
  house('wood-new',266.43,136.34,268.31,123,6.94,5.19,brick,4,[1])
  house('wood-inn',264.94,152.9,266.21,138.75,6.55,5.53,lime,4,[2])
  yard('wood-inn-west',247.35,138.4,246.3,161.18,4.26)
  yard('wood-inn-stables',232.19,160.11,233,145.5,6.65,3.74)
  yard('wood-inn-shed',253.22,151.86,258.21,152.3,4.1)
  house('wood-middle',262.66,173.63,264.71,154.97,6.14,5.81,brick,6,[1,4],slate)
  yard('wood-middle-back',252.73,162.81,257.37,163.36,7.8)
  woodLane()
  yard('wood-lane-back',238.6,177.65,250.34,178.99,6.04)
  yard('wood-lane-back-end',250.34,175.89,255.35,176.45,3.38)
  house('gate-east',199.12,163.62,194.35,192.2,7.06,5.57,brick,9,[1,5,8],slate)
  house('gate-east-court',208.55,170.44,220.82,172.55,6.65,5.31,red,4,[0])
  yard('gate-east-wing',206.52,187.5,205.73,192.84,4.22)
  house('gate-corner',191.47,200.76,187.58,222.68,8.39,5.35,brick,7,[0,4,6])
  yard('gate-corner-back',199.2,211.84,197.46,222,3.6)
  // Four separate frontages and the three short returns behind Wood Street.
  for(let i=0;i<4;i++){
    const s=run(9727.48+i*3.56,17400.71+i*.84,9731.04+i*3.56,17401.55+i*.84)
    const h=i===3?5.14:4.96
    const {front:f,rear}=streetRange(spec(i?'lane-north-'+i:'lane-north',5.82,h,2.49,i===2?lime:red,tile),s)
    const u=i%2?1:-1
    f.door({id:'entry',x:u*1.04,width:.86,height:2.01,sill:gradedSill(f,u*1.04,.86),kind:'boarded',paint:oak})
    f.opening({id:'room',kind:'casement',x:-u*.59,y:1.54,width:1.31,height:1.35,lights:2})
    f.opening({id:'upper',kind:'casement',x:-u*.43,y:h-1.11,width:1.12,height:1.29,lights:2})
    rear.opening({id:'rear',kind:'casement',x:0,y:h-1.16,width:1.02,height:1.22,lights:2})
    if(i%2===0)stack(s,s.w/2,7.18,-2.91,2,red)
  }
  yard('lane-north-shed',234.1,194.37,237.31,195.04,1.64,2.69)
  yard('wood-lane-scullery',255.61,189.3,255.96,185.98,1.43,2.91)
  yard('wood-lane-wash',254.97,194.65,255.37,191.06,1.24,2.83)
  yard('wood-lane-store',254.37,199.89,254.78,196.35,1.23,2.79)
  ditchCottages()
}

// NHLE 1048487, no. 18 Wood Street, SU6078889169. The grey brick
// front has a contrasting band. The half hip and fan pattern are approximate.
function woodHouse(){
  const s=run(9781.74,17327.2,9780.04,17337.63)
  const data=spec('wood-18',8.73,5.75,3.16,'#96867a',tile,'NHLE 1048487')
  const {front:f,rear}=streetRange(data,s)
  f.door({id:'entrance',width:1.11,height:2.11,fanlight:'square',fanHeight:.49,paint:'#e6ded0'})
  f.box(0,2.83,.25,1.87,.15,.64,trim)
  // BLB 101048487-24127: rubbed red surrounds, broad string and
  // flat transom with a radiating fan. Left half-hip simplified.
  f.box(0,3.09,.055,s.w,.23,.17,red)
  f.box(0,.16,.04,s.w,.32,.12,material('brick','#71605b'))
  for(const k of sides){
    f.beam(.73*k,2.37,.11,.73*k,2.78,.55,.12,trim)
    f.box(.73*k,2.46,.09,.14,.47,.21,trim)
  }
  for(let i=-24;i<=24;i++)f.box(i*.21,5.46,.09,.11,.13,.15,red)
  for(const x of [-3.27,0,3.27]){
    for(const y of [1.64,4.21]){
      if(x===0&&y<3)continue
      f.opening({id:'sash-'+x+'-'+y,x,y,width:x===0?1:1.37,height:1.86,kind:'sash',lights:x===0?3:4,rows:5})
      const half=x===0?.5:.685
      f.box(x,y+1.056,.04,half*2+.44,.26,.13,red)
      for(const k of sides)f.box(x+k*(half+.135),y,.037,.19,1.91,.085,material('brick',red))
    }
    rear.opening({id:'rear-'+x,x,y:4.3,width:1.08,height:1.43,kind:'casement',lights:2})
  }
  stack(s,s.w/2-.73,8.61,-4.37,4,brick)
}

// SU6089SE PH and NHLE 1182543, before the modern replacement joinery.
// The half-dormer sits over the single cell beside the lower extension.
function rowBarge(){
  // BLB 101182543-24109: main cell at the western party line,
  // the gabled half-dormer central above a projecting upper floor.
  const s=run(9818.5,17425.7,9812.12,17424.78)
  const data=spec('row-barge',6.23,4.24,2.65,lime,tile,'NHLE 1182543')
  const {model,front:f,rear}=streetRange({...data,gableEnds:[-1]},s)
  f.door({id:'entry',x:-2.28,width:.96,height:2.07,paint:oak})
  f.opening({id:'taproom',x:1.28,y:1.63,width:2.13,height:1.44,kind:'casement',lights:3})
  f.opening({id:'entry-light',x:-1.31,y:1.63,width:.58,height:1.31,kind:'casement',lights:1})
  f.box(0,3.29,.106,s.w,1.62,.24,lime)
  for(const y of [2.49,3.37])f.box(0,y,.26,s.w,.1,.14,trim)
  for(const x of [-2.24,-1.5,1.5,2.24])for(const y of [2.98,3.75])f.box(x,y,.236,.69,.71,.038,'#d4c8aa')
  const dormer=face(s,0,.32)
  dormer.box(0,4.55,-.72,1.82,1.51,1.46,lime)
  pitch(face(dormer,0,-1.17,pi/2),0,5.29,0,2.45,1.91,1.13,tile,lime)
  const attic=model.elevation('dormer',dormer,{width:1.82,base:3.79,top:5.29,wall:data.wall})
  attic.opening({id:'attic',x:0,y:4.54,width:1.34,height:1.13,kind:'casement',lights:2})
  rear.opening({id:'rear',x:0,y:1.55,width:1.42,height:1.31,kind:'casement',lights:2})
  s.box(-2.66,3.29,-3.18,1.04,6.97,1.79,material('rubble',flint))
  stack(s,-2.66,6.67,-3.18,2,brick)
  const extension=house('barge-extension',328.4,227.44,318.91,226.06,6.23,3.18,brick,2,[])
  stack(extension,0,5.46,-3.11,2,red)
  yard('barge-west',312.08,224.79,309.11,224.35,6.17)
}

// NHLE 1182521 and BLB 101182521-22340. Garden elevation of 7–8
// faces east. Two-thirds limewashed, with the ridge stack on the break.
function lanePair(){
  const south=run(9816.56,17418,9817.22,17409.13)
  const north=run(9817.22,17409.13,9817.56,17404.47)
  for(const [s,id,c,upper,lower] of [[south,'lane-east',lime,[-2.37,2.26],[-2.37,.22,2.26]],
    [north,'lane-east-brick',red,[.52],[.52]]]){
    const data=spec(id,6.37,5.26,2.8,c,tile,'NHLE 1182521')
    const {front:f,rear}=streetRange({...data,wall:material('brick',c)},s)
    if(s===north)f.door({id:'entry',x:-1.24,width:.94,height:2.12,kind:'boarded',paint:'#344339'})
    for(const x of lower){
      f.opening({id:'lower-'+x,x,y:1.58,width:1.11,height:1.48,kind:'sash',lights:s===south?2:4,rows:s===south?2:4})
      arch(f,x,2.39,.64,.097,.087,.157,c===lime?trim:'#b4664a')
    }
    for(const x of upper){
      f.opening({id:'upper-'+x,x,y:4.02,width:1.03,height:1.4,kind:'sash',lights:4,rows:4})
      rear.opening({id:'rear-'+x,x:-x,y:3.94,width:.92,height:1.21,kind:'casement',lights:2})
    }
    for(let i=.16;i<s.w;i+=.245)f.box(i-s.w/2,4.99,.087,.13,.13,.15,c)
  }
  const front=face(north,0,0)
  front.box(-1.24,2.43,.27,1.65,.13,.66,trim)
  for(const k of sides)front.beam(-1.24+k*.62,2.06,.05,-1.24+k*.62,2.39,.51,.098,trim)
  stack(south,-4.04,7.94,-3.18,2,lime)
  stack(south,3.88,7.9,-3.18,1,brick)
  stack(north,1.79,7.99,-3.18,2,brick)
  // Low boundary wall, gate piers and ironwork as in the garden view.
  // Return breaks short of the projecting east corner on the OS plan.
  function fence(a,b,A,B){
    const s=run(a,b,A,B),brickwork=material('brick','#a5694e')
    s.box(0,-.04,0,s.w,.86,.28,brickwork)
    s.box(0,.41,0,s.w,.096,.33,stone)
    s.obstacle(0,0,s.w,.29)
    for(const k of sides)s.box(k*(s.w/2-.17),.51,0,.34,1.47,.34,brickwork)
    for(const y of [.57,1.04])s.box(0,y,0,s.w,.042,.043,'#393834')
    for(let i=.41;i<s.w-.33;i+=.19)s.box(i-s.w/2,.79,0,.029,.73,.029,'#393834')
  }
  fence(9816.66,17417.91,9818.86,17418.07)
  fence(9818.86,17418.07,9821.03,17416.79)
  fence(9821.03,17416.79,9821.05,17411.91)
  fence(9821.05,17410.21,9821.29,17404.88)
}

// OS SU6089SE and NHLE 1368480. BLB 101368480-207926 shows the
// canted bay, dormers inset in the slope and low wall before the house.
function anchorHouse(){
  const s=run(9797.11,17404.88,9786.4,17403.64)
  const data=spec('lane-yard',5.75,5.36,2.77,lime,tile,'NHLE 1368480')
  const {front:f,rear,model}=streetRange(data,s)
  f.door({id:'entry',x:-.08,width:1.07,height:2.18,paint:'#6f857c'})
  f.box(-.08,2.42,.31,1.67,.17,.74,trim)
  for(const k of sides)f.beam(k*.65-.08,2.11,.06,k*.65-.08,2.38,.54,.12,trim)
  f.bay({id:'cant',x:2.92,width:2.76,frontWidth:1.71,projection:.79,base:-.48,
    top:2.55,y:1.55,height:1.56,lights:1,columns:2,rows:2,surround:lime})
  f.obstacle(2.92,.38,2.76,.83)
  const cap=face(s,2.92,.4)
  hip(cap,2.76,.93,2.55,.57,tile)
  f.opening({id:'parlour',x:-3,y:1.58,width:1.44,height:1.73,kind:'sash',lights:2,rows:2})
  for(const x of [-3,2.92]){
    f.opening({id:'upper-'+x,x,y:4.05,width:1.37,height:1.54,kind:'sash',lights:2,rows:2})
    rear.opening({id:'rear-'+x,x:-x,y:3.97,width:1.16,height:1.48,kind:'casement',lights:2})
    const cheek=face(s,x,-.6)
    cheek.box(0,6.42,-.61,1.61,1.34,1.22,lime)
    cheek.box(0,7.28,-.76,1.78,.13,1.79,tile,0,0,.29)
    model.elevation('dormer-'+x,cheek,{width:1.61,base:5.75,top:7.09,wall:data.wall})
      .opening({id:'attic',x:0,y:6.47,width:1.23,height:1.02,kind:'casement',lights:2})
  }
  for(let i=-18;i<=18;i++)f.box(i*.28,5.03,.12,.13,.15,.19,trim)
  stack(s,4.91,8.15,-2.81,2,brick)
  house('anchor-east',296.52,210.6,304.43,211.54,5.75,5.18,brick,3,[1])
  yard('anchor-east-return',304.66,216.58,309.95,217.06,10.69,3.6,brick)
  const wing=run(9786.26,17404.08,9778.7,17403.34)
  const service=streetRange(spec('anchor-service',4.06,3.16,2.22,lime,tile,'NHLE 1368480'),wing)
  for(const x of [-2.45,0,2.45])service.front.opening({id:'light-'+x,x,y:1.64,width:1.13,height:1.41,kind:'casement',lights:2})
  for(const [a,b] of [[9781.1,9790.52],[9792.34,9794.95]]){
    const wall=run(a,17412.61+.13*(a-9781),b,17412.61+.13*(b-9781))
    wall.obstacle(0,0,wall.w,.24)
    wall.box(0,.38,0,wall.w,1.4,.24,material('brick','#924f3b'))
    wall.box(0,1.12,0,wall.w,.12,.32,tile)
  }
}

// St Boniface. NHLE 1183042, BLB 101183042-22386. The narrow
// windowed end faces Wood Street. The long rubble wall faces north.
function boniface(){
  const s=run(9790.1,17373.26,9774.88,17371.44)
  const data=spec('wood-cross-stores',3.67,5.36,2.19,red,tile,'NHLE 1183042')
  const {front:f,rear,right}=hippedRange(data,s)
  for(const y of [1.54,4.12])right.opening({id:'street-'+y,x:0,y,width:1.34,height:1.43,kind:'casement',lights:2,rows:3})
  f.door({id:'entry',x:-1.86,width:.93,height:2.05,paint:'#44544e'})
  for(const [x,w] of [[-5.18,1.62],[.56,1.17],[4.3,1.71]]){
    for(const y of [1.51,4.07])f.opening({id:'casement-'+x+'-'+y,x,y,width:w,height:y<2?1.33:1.21,kind:'casement',lights:w>1.4?3:2})
  }
  rear.box(0,2.17,.054,s.w,6.16,.13,material('rubble','#aba290'))
  for(const x of [-3.34,4.56])stack(s,x,7.37,-1.84,2,red)
}

// BLB 101284253-22372, 101048479-24125 and 101368475-26966.
// Light joinery on the cheeks, with a projecting bargeboard at each end.
function cottageDormer(model,s,x,h,finish,cover=tile){
  const t=face(s,x,-.52)
  t.box(0,h+1.21,-.72,1.44,1.56,1.44,finish)
  pitch(face(t,0,-.94,pi/2),0,h+1.97,0,2.04,1.6,.76,cover,finish)
  for(const k of sides)t.beam(k*.84,h+1.92,.18,0,h+2.74,.18,.104,trim)
  model.elevation('dormer-'+x,t,{width:1.44,base:h+.49,top:h+1.97,wall:finish})
    .opening({id:'attic',x:0,y:h+1.31,width:1.11,height:1.13,kind:'casement',lights:2,rows:3})
}

// NHLE 1284253 and 1048479. The latter's heading says east side.
// Its NGR SU6085489123 falls on the western range, as does the photograph
// with the church to the left of No.12. Omit the later garage doors.
function thamesCorner(){
  for(const pair of [true,false]){
    const s=pair?run(9851.37,17396.91,9853.53,17386.81):run(9853.54,17386.75,9856.13,17374.15)
    const h=pair?5.57:5.87,d=pair?6.1:5.74
    const data=spec(pair?'thames-bend':'riverside-cottage',d,h,pair?3.01:3.26,
      pair?'#947d6e':'#8e7d71',tile,pair?'NHLE 1284253':'NHLE 1048479')
    const {model,front:f,rear}=streetRange(data,s)
    f.box(0,.09,.035,s.w,.48,.1,material('rubble',flint))
    f.box(0,2.94,.052,s.w,.178,.14,red)
    for(let i=.15;i<s.w;i+=.217)f.box(i-s.w/2,h-.3,.095,.124,.096,.11,red)
    for(const x of pair?[-3.91,3.86]:[0]){
      f.door({id:'entry-'+x,x,width:1.05,height:2.13,paint:pair?'#d8d3c6':'#36587b',sill:gradedSill(f,x,1.05)})
      f.box(x,2.42,.26,1.76,.16,.71,trim)
      for(const k of sides)f.beam(x+k*.669,2.03,.12,x+k*.669,2.41,.53,.13,trim)
      if(pair){
        f.box(x,4.27,.034,1.13,1.64,.077,material('brick','#827063'))
        for(const k of sides)f.box(x+k*.62,4.23,.091,.13,1.76,.132,red)
        arch(f,x,5.07,.63,.12,.115,.145,red)
      }else f.opening({id:'landing',x,y:4.46,width:.78,height:1.36,kind:'casement',lights:1,rows:3})
    }
    for(const k of sides){
      const x=k*(pair?1.41:3.74),w=pair?1.37:1.89
      for(const up of [false,true]){
        const y=up?h-1.34:1.54,height=up?1.56:1.69
        f.opening({id:(up?'upper-':'lower-')+k,x,y,width:up&&pair?1.12:w,height,
          kind:pair?'sash':'casement',lights:pair&&!up?4:3,rows:pair?4:3})
        if(!pair&&!up)arch(f,x,y+.93,1.03,.16,.072,.173,red)
        else f.box(x,y+height/2+.12,.047,w+.28,.18,.103,red)
        for(const j of sides)f.box(x+j*((up&&pair?1.12:w)/2+.115),y,.045,.154,height,.113,red)
      }
      rear.opening({id:'rear-'+k,x:-x,y:h-1.42,width:1.08,height:1.35,kind:'casement',lights:2})
      cottageDormer(model,s,k*(pair?2.24:3.05),h,material('render',lime))
      if(!pair)stack(s,k*(s.w/2-.45),h+3.26,-d/2,2,brick)
    }
    if(pair)stack(s,0,h+2.48,-d*.64,4,brick)
    else{
      const pier=face(s,s.w/2+.41,.08)
      pier.box(0,.84,0,.57,2.97,.57,material('brick',brick))
      pier.box(0,2.37,0,.71,.16,.71,stone)
      pier.cyl(0,2.51,0,.142,.229,.16,stone,8)
      pier.ball(0,2.72,0,.208,.208,.208,stone)
      pier.obstacle(0,0,.57,.57)
    }
  }
  yard('thames-shed',343.48,178.08,349.04,178.22,3.65)
}

// NHLE 1368475, St Lucien's on Lower Wharf. Position and orientation
// from the hatched range beside the graveyard. Boarding extent estimated.
function lucien(){
  const s=run(9857.31,17457.58,9842.94,17454.41)
  const data=spec('churchyard-east',6.8,2.96,3.36,lime,tile,'NHLE 1368475')
  const {model,front:f,rear}=streetRange({...data,gableEnds:[-1]},s)
  f.box(0,.04,.047,s.w,.57,.127,material('rubble',flint))
  f.door({id:'entry',x:-2.23,width:1,height:2.06,kind:'boarded',paint:'#2e4967'})
  pitch(face(s,-2.23,.47,pi/2),0,2.36,0,1.02,1.69,.53,tile,lime)
  for(const k of sides)f.beam(-2.23+k*.64,1.76,.06,-2.23+k*.64,2.37,.83,.11,oak)
  for(const x of [-4.71,.12,4.29]){
    f.opening({id:'light-'+x,x,y:1.57,width:1.29,height:1.34,kind:'casement',lights:2,rows:4})
    arch(f,x,2.27,.72,.154,.09,.128,trim)
    for(const k of sides)f.box(x+k*.94,1.55,.125,.49,1.44,.067,'#39413e')
    cottageDormer(model,s,x,2.74,data.wall)
    rear.opening({id:'rear-'+x,x:-x,y:1.56,width:1.06,height:1.31,kind:'casement',lights:2})
  }
  for(let i=0;i<10;i++)f.box(5.63+i*.156,1.48,.065,.148,2.58,.106,'#554938')
  for(const x of [-6.8,-2.42,2.38,6.86])rear.box(x,1.44,.066,.169,2.85,.163,oak)
  rear.box(0,2.57,.086,s.w,.15,.17,oak)
  stack(s,-2.2,6.13,-3.4,3,brick)
}

// OS SU6089SE, Grave Yard between the aisle and Lower Wharf. A clear
// strip follows the dotted footpath to the east. Taunt POX0119855 (1890)
// for trees framing the tower, ACNY 2614 and Britain Express 5126 for
// the south grass and scattered stones. Individual monuments conjectural.
function leonardYard(g){
  parcel([[9828,17420],[9855,17410],[9862.5,17413.8],[9863.61,17454.81],
    [9826.93,17448.14],[9829.5,17435]],lawn)
  // Dotted footpath beyond the east wall. The shorter worn runs to
  // the two doorsteps are inferred from the gate and porch axes.
  path([[9856,17408],[9866.2,17412],[9867.3,17428],[9867.8,17455],[9867,17470]],1.45,gravel)
  path([[9840,17456],[9840.7,17450.7],[9841.04,17429.21]],1.46,gravel)
  path([[9836.3,17413.3],[9837.57,17417.98]],1.34,gravel)
  const rubble=material('rubble','#a99c85')
  function enclosure(a,b,A,B,h){
    const s=run(a,b,A,B)
    s.box(0,h/2-.39,0,s.w,h+.78,.34,rubble)
    s.box(0,h+.035,0,s.w+.075,.124,.423,'#bdb094')
    s.obstacle(0,0,s.w,.34)
  }
  enclosure(9829.5,17435,9826.93,17448.14,1.36)
  enclosure(9826.93,17448.14,9839.41,17450.52,.87)
  enclosure(9842.02,17451.01,9863.61,17454.81,.87)
  enclosure(9863.61,17454.81,9863.21,17430,.82)
  enclosure(9863.21,17430,9862.5,17413.8,.82)
  for(const [a,b] of [[9839.41,17450.52],[9842.02,17451.01]]){
    const p=run(a-.25,b,a+.25,b)
    p.box(0,.43,0,.54,1.86,.54,rubble)
    p.box(0,1.43,0,.64,.17,.64,stone)
    p.obstacle(0,0,.54,.54)
  }
  for(const [a,b,h,form] of [[9833.4,17432.1,1.09,0],[9833.5,17435.3,.88,1],
    [9833.46,17436.5,.78,1],[9836.4,17441.2,.85,0],[9836.47,17443.13,1.27,2],
    [9832.74,17443.3,.65,1],[9844.1,17433.5,.91,0],[9844.37,17436.39,.76,1],
    [9848.65,17439.6,.97,0],[9848.41,17440.78,.92,0],[9848.41,17444.8,1.45,2],
    [9853.4,17435.3,1.1,0],[9853.66,17438.78,.77,1],[9853.48,17445.01,1.08,0],
    [9857.64,17427.9,.68,1],[9857.7,17431.55,1.01,0],[9857.52,17440.69,.86,0]]){
    const s=run(a,b-.25,a+.021,b+.25),c=form===1?'#998f80':'#bfb197'
    s.box(0,.006,0,.73,.27,.41,c)
    if(form===2){
      s.box(0,.23,0,.47,.38,.34,c)
      s.box(0,h*.57,0,.136,h*.88,.147,c)
      s.box(0,h*.81,0,.62,.145,.142,c)
    }else{
      s.box(0,h*.45,0,.58,h*.86,.135,c)
      if(!form)s.cyl(0,h*.85,0,.287,.287,.134,c,12,0,pi/2)
    }
    s.obstacle(0,0,.73,.41)
  }
  for(const [a,b,h] of [[9830.37,17443.55,11],[9859.66,17447.98,13],[9861.08,17433.2,9.5]])
    broadleaf(g,a,b,h)
}

// OS plot divisions extend downhill to the ditch. Leave the Lane
// approaches and the narrow gate on the eastern garden return clear.
function laneGardens(){
  const wall=(a,b,A,B,h)=>{
    const f=run(a,b,A,B)
    f.box(0,h/2-.39,0,f.w,h+.78,.21,material('brick',red))
    f.box(0,h+.02,0,f.w,.12,.29,slate)
    f.obstacle(0,0,f.w,.23)
  }
  wall(9775.29,17411.6,9777.51,17411.97,1.37)
  wall(9778.68,17412.17,9781.06,17412.64,1.37)
  wall(9781.06,17412.64,9781.54,17407.78,1.37)
  for(const [a,b,A,B] of [[9724.7,17412.76,9722.39,17419.45],[9737.87,17416.74,9735.61,17423.41],
    [9749.66,17419.84,9747.68,17426.99],[9762.1,17422.42,9760.38,17430.13],
    [9766.82,17424.75,9764.94,17431.06],[9772.04,17427.11,9770.51,17432.37],
    [9777.34,17426.99,9775.94,17433.72],[9782.54,17429.12,9781.11,17434.91],
    [9787.86,17429.04,9786.47,17436.18],[9793.06,17431.21,9791.83,17437.51]]){
    wall(a,b,A,B,.98)
  }
  wall(9722.39,17419.45,9760.38,17430.13,1.11)
  wall(9764.94,17431.06,9796.83,17438.32,1.09)
}

function easternCourts(){
  woodHouse()
  rowBarge()
  house('rectory',284.91,116.14,282.9,126.8,10.59,6.56,red,4,[1],slate)
  house('wood-terrace',279.96,137.7,277.7,151.5,6.7,5.33,lime,5,[1,4])
  yard('wood-store',286.76,145.15,295.7,146.9,3.3)
  house('wood-east-row',277.55,151.82,276.29,159,5.75,5.37,brick,3,[1])
  house('wood-cross',276.18,159.26,275.32,164.73,28.92,4.86,red,2,[1])
  boniface()
  yard('wood-cross-return',299.53,154.12,304.97,155,4.19)
  house('lane-bend',272.63,176.68,271.33,189.7,7.39,5.07,lime,5,[0,3])
  house('lane-bend-pair',271.31,189.71,270.36,199.92,7.35,5.23,red,4,[1,3])
  // NHLE 1387284, BLB 101387284-22387: tall ridge stacks and a lower
  // return into the walled garden. Doors face the Lane, not Wood Street.
  const turn=run(9770.36,17399.93,9769.46,17410.35)
  const {front:wood,ends}=streetRange({...spec('lane-corner',5.79,5.1,2.54,red,tile,'NHLE 1387284'),gableEnds:[1]},turn)
  for(const x of [-1.79,2.52]){
    wood.opening({id:'room-'+x,kind:'casement',x,y:1.51,width:1.64,height:1.39,lights:3})
    arch(wood,x,2.27,.88,.14,.09,.14,brick)
    wood.opening({id:'upper-'+x,kind:'sash',x,y:3.9,width:1.12,height:1.39,lights:3})
  }
  for(const x of [-1.99,1.99])ends[1].door({id:'entry-'+x,x,width:.9,height:2.05,kind:'boarded',sill:gradedSill(ends[1],x,.9)})
  for(const y of [1.54,3.93])ends[1].opening({id:'lane-'+y,x:0,y,width:1.28,height:1.41,kind:'casement',lights:2})
  for(const x of [4.72,-1.61])stack(turn,x,7.72,-2.91,2,red)
  for(let x=-5.28;x<5.44;x+=.24)wood.box(x,4.84,.1,.12,.14,.16,brick)
  yard('wood-inner',278.32,200.72,288.14,201.64,3.73,3.62,red)
  yard('wood-inner-return',281.49,207.85,281.07,212.43,1.46,2.89,red)
  anchorHouse()
  yard('lane-inner',295.36,215.55,304.65,216.69,3.03)
  yard('wood-yard-rear',310.81,198.69,315.05,199.02,2.58)
  lanePair()
  // Geograph 642133. The pale corner with a three-light casement
  // under a two-light upper window, chimney set back from the eaves.
  const corner=run(9825.6,17413.39,9832.83,17410.71)
  const {front:street,left:lane}=hippedRange(spec('church-west',5.09,5.07,2.26,lime,tile,'Geograph 642133'),corner)
  for(const x of [-2.03,2.07]){
    street.opening({id:'triple-'+x,x,y:1.57,width:1.55,height:1.45,kind:'casement',lights:3,rows:3})
    street.opening({id:'pair-'+x,x,y:3.93,width:1.07,height:1.46,kind:'casement',lights:2,rows:3})
  }
  street.door({id:'entry',width:1.03,height:2.08,paint:'#2e4037'})
  street.box(0,2.23,.26,1.63,.13,.67,trim)
  lane.opening({id:'side',x:.36,y:3.86,width:1.12,height:1.42,kind:'casement',lights:2})
  stack(corner,-1.26,7.28,-2.71,3,red)
  house('church-west-wing',323.44,195.41,323.71,206.04,6.92,5.42,red,4,[1])
  house('church-west-back',333.18,206.03,342.88,205.84,11.27,5.19,brick,3,[1])
  house('church-west-end',344.49,204.96,348.28,203.25,4.69,5.38,red,2,[1])
  thamesCorner()
  yard('thames-stables',325.6,184.85,345.16,185.42,4.68)
  yard('thames-stables-back',330.84,187.49,344.3,187.9,2.43)
  house('thames-south',371.94,146.7,367.66,168.8,10.81,5.36,brick,7,[0,3,6])
  house('thames-south-end',367.52,169.2,361.94,191.7,8.16,5.19,lime,8,[1,4,7],slate)
  milwardTerrace()
  // Pale, lower run east of the villas. Appendix A p20, Nos.15–17.
  const cottages=run(9809.07,17425.04,9800.19,17423.52)
  const {front:low,rear:back}=streetRange(spec('lane-graves-end',6.55,4.82,2.58,lime,tile,'App. A p20, 15–17'),cottages)
  for(const x of [-3.63,-.27,2.91]){
    low.door({id:'door-'+x,x,width:.87,height:1.99,sill:gradedSill(low,x,.87),paint:x>0?oak:'#68827a'})
    low.box(x,2.22,.16,1.22,.1,.42,trim)
  }
  for(const x of [-2.34,1.22,3.82]){
    low.opening({id:'room-'+x,x,y:1.42,width:x>2?.64:1.23,height:1.32,kind:'casement',lights:x>2?1:2})
    low.opening({id:'upper-'+x,x:x>2?3.48:x,y:3.71,width:1.16,height:1.21,kind:'casement',lights:2})
    back.opening({id:'garden-'+x,x:-x,y:3.57,width:.89,height:1.13,kind:'casement',lights:2})
  }
  for(const x of [-1.12,3.81])stack(cottages,x,7.03,-3.21,2,red)
  yard('lane-barge-back',306.37,232.58,312.74,233.44,1.77,2.46)
  laneGardens()
  yard('churchyard-west',292.3,262.4,265.15,255.7,3.63)
  lucien()
  lowerWharfTerrace()
  lowerMalt()
}

// SODC Wallingford appraisal Appendix A (2018), p21 photographs.
// Brick and blue headers, braced plaster jetty, weatherboarded boathouse
// over rubble. The extent of the jetty and original loading openings
// are estimated. Omit the projecting glazed room in the modern view.
function lowerWharfTerrace(){
  const s=run(9867.35,17470.85,9878.08,17472.55)
  const pale='#e8e3d4',board='#c8c1a9',paint='#394e4c'
  const ref='SODC App A p21, 1 and 2 Lower Wharf and The Boat House'
  const {model,front,rear,ends}=streetRange({...spec('churchyard-barn',5.08,5.23,2.46,red,tile,ref),
    gableEnds:[-1]},s)
  const light=(f,id,x,y,width=1.26,h=1.33)=>f.opening({id,x,y,width,height:h,
    kind:'casement',lights:width>1.6?3:2,rows:3,trim:material('paint',pale)})
  const headers=material('brick','#695750')
  for(const f of [front,rear]){
    for(const y of [.49,2.57])f.course({y,height:.16,depth:.066,material:headers})
    f.course({y:.04,height:.55,depth:.14,material:material('rubble',flint)})
    for(const k of sides){
      light(f,'parlour-'+k,k*3.25,1.48,1.63)
      if(f===rear||k<0)light(f,'chamber-'+k,k*3.25,3.96)
      if(f===front){
        arch(f,k*3.25,2.13,.89,.19,.084,.11,brick)
        f.door({id:'door-'+k,x:k*.92,sill:gradedSill(f,k*.92,1.03),width:1.03,height:2.09,paint})
        f.box(k*.92,2.25,.05,1.44,.17,.22,headers)
      }
    }
    f.cyl(0,2.54,.13,.064,.064,5.2,'#342f2b',7)
  }
  light(ends[-1],'west',0,3.97)
  light(ends[-1],'ground',.42,1.51)
  stack(s,-.83,7.53,-2.54,3,red)
  const jetty=model.elevation('jetty',face(s,2.7,.67),{width:4.85,base:2.69,top:5.14,skin:true,
    wall:material('render','#c6ab82')})
  jetty.box(0,3.92,-.42,4.83,2.45,.51,lime)
  light(jetty,'chamber',0,4.09,1.93,1.47)
  for(const y of [2.72,3.26,5.08])jetty.box(0,y,.05,4.93,.11,.11,pale)
  for(const x of [-2.37,-1.08,1.08,2.37]){
    jetty.box(x,3.91,.05,.11,2.37,.11,pale)
    jetty.beam(x,2.22,-.64,x,2.66,-.09,.11,paint)
  }
  for(let i=0;i<6;i++)for(const k of sides)
    jetty.beam(i*.79-2.37,2.99-k*.27,.056,i*.79-1.58,2.99+k*.27,.056,.072,pale)
  jetty.box(0,5.32,-.39,5.04,.14,1.2,tile,0,0,.39)

  const boat=run(9877.05,17476.66,9889.48,17479.52)
  const d=10.04,h=5.36,r=3.83,w=boat.w
  const warehouse=building(boat,{...spec('churchyard-barn-back',d,h,r,flint,tile,ref),width:w})
  boat.block(0,-d/2,w,d)
  boat.box(0,h/2-.65,-d/2,w-.32,h+1.3,d-.32,material('rubble',flint))
  const walls=[boat,face(boat,w/2,-d/2,pi/2),face(boat,0,-d,pi),face(boat,-w/2,-d/2,-pi/2)]
  for(const [i,plane] of walls.entries()){
    const width=i%2?d:w
    const base=warehouse.elevation(['wharf','river','rear','west'][i],plane,{width,skin:true,base:-1.3,top:2.61})
    const loft=warehouse.elevation('loft-'+i,plane,{width,skin:true,base:2.61,wall:material('wood',board)})
    for(let j=0;j<14;j++)loft.course({y:2.64+j*.193,height:.029,depth:.063,material:'#9e9882'})
    loft.box(0,2.62,.033,width,.14,.15,oak)
    if(i<2){
      base.door({id:'store',width:2.55,height:2.26,paired:true,kind:'boarded',paint,sill:gradedSill(base,0,2.55)})
      loft.door({id:'hatch',width:1.97,height:2.06,paired:true,kind:'boarded',paint,sill:2.75})
      for(const k of sides){
        light(loft,'upper-'+k,k*width*.308,4.03,1.3,1.38)
        base.opening({id:'vent-'+k,x:k*width*.308,y:1.73,width:1.11,height:.78,kind:'fixed',rows:2})
      }
    }else for(const x of i===2?[-4.26,-.36,3.82]:[2.48]){
      light(loft,'upper-'+x,x,4.08)
      light(base,'lower-'+x,x,1.57)
    }
  }
  // Lower pitches run to both gables. A short hip closes the top half.
  for(const k of sides){
    boat.box(0,h+r/4,-d/2+k*d*.375,w+.24,.15,Math.hypot(d/4,r/2)+.17,tile,0,0,k*Math.atan2(2*r,d))
    const end=face(boat,k*w/2,-d/2,k*pi/2)
    const quad=mouldings(end,760),colour=new Color(board)
    quad(colour,[-d/2,h,0],[d/2,h,0],[d/4,h+r/2,0],[-d/4,h+r/2,0])
    for(let j=0;j<10;j++)end.box(0,h+j*r/20,.017,d*(1-j/20),.032,.047,'#9e9882')
  }
  hip(face(boat,0,-d/2),w,d/2,h+r/2,r/2,tile)
}

// OS SU6089SE, Malthouse south of the wharf approach. EA DSM–DTM
// ridges ~8 / 9 m, cross range ~8 m. SODC appraisal (2018) p62 names
// a kiln. Its placing, vent, malt-floor shutters and yard hatches inferred.
function lowerMalt(){
  const dark='#554536',iron='#393835'
  function range(id,s,d,h,r,outer,bays){
    const {front,rear,ends}=streetRange({...spec('lower-malt'+id,d,h,r,red,tile,
      'SODC appraisal p62'),gableEnds:[outer]},s)
    for(const f of [front,rear]){
      f.course({y:.19,height:.58,depth:.2,material:material('rubble',flint)})
      f.course({y:h-.29,height:.19,depth:.23,material:brick})
      f.box(0,h-.11,.17,s.w,.13,.15,iron)
      for(const k of sides)f.cyl(k*(s.w/2-.29),h/2,.15,.058,.058,h,iron,7)
      for(let i=0;i<bays;i++){
        const x=((i+.5)/bays-.5)*s.w
        if(f===rear&&(id?i===1:i>=1&&i<=4))continue
        const entry=i===(id?2:1)
        if(entry)f.door({id:'entry',x,width:2.14,height:2.26,sill:gradedSill(f,x,2.14),paired:true,kind:'boarded',paint:dark})
        for(const j of [0,1]){
          if(entry&&!j)continue
          const y=j?h-1.19:1.63
          f.opening({id:'vent-'+i+'-'+j,x,y,width:1.28,height:.81,kind:'fixed',lights:3,rows:2,bars:0})
          f.box(x,y+.54,.03,1.6,.16,.18,dark)
          for(const k of sides)f.box(x+.99*k,y,.072,.61,.96,.072,material('wood',dark))
        }
      }
    }
    const end=ends[outer]
    end.door({id:'loft',width:1.65,height:1.88,sill:h-.89,paired:true,kind:'boarded',paint:dark})
    end.box(0,h+1.14,.61,.18,.19,1.54,dark)
    for(const k of sides)end.opening({id:'vent-'+k,x:k*d*.24,y:1.7,width:1.23,height:.86,kind:'segmental',lights:3,rows:2})
  }
  range('-west',run(9838.52,17470.9,9806.67,17462.5),6.29,4.97,3.05,1,8)
  range('',run(9867.87,17477.55,9838.52,17470.9),7.49,5.47,3.46,-1,7)
  // Perpendicular to the east malt floor, ending at its rear face.
  const wing=run(9844.4,17494.01,9847.438,17480.601)
  const {front,ends}=streetRange({...spec('lower-malt-wing',5.73,5.43,2.72,red,tile),gableEnds:[-1]},wing)
  front.door({id:'yard',x:-1.73,width:1.92,height:2.29,paired:true,kind:'boarded',sill:gradedSill(front,-1.73,1.92)})
  for(const x of [-5.6,-2.13,1.25,5.17])front.opening({id:'vent-'+x,x,y:4.1,width:1.37,height:.92,kind:'fixed',lights:3,rows:2})
  ends[-1].opening({id:'light',x:0,y:4.37,width:1.26,height:1.41,kind:'segmental',lights:3})
  const kiln=face(wing,-4.09,-2.865)
  kiln.box(0,7.56,0,2.34,1.61,2.34,red)
  for(let i=0;i<4;i++){
    const side=face(kiln,0,0,i*pi/2)
    for(let j=0;j<5;j++)side.box(0,8.44+j*.154,1.08,2.19,.101,.22,dark,0,0,.43)
  }
  hip(kiln,2.48,2.48,9.15,1.03,tile)
  yard('lower-malt-stack',346.33,285.56,354.65,287.1,3.5,3.06,red)
  // Cross-hatching against the west rear indicates a covered bay.
  const lean=run(9810.58,17473.06,9817.63,17474.53)
  const hood=building(lean,{...spec('lower-malt-shed',3.02,2.82,1.08,red,slate),width:lean.w})
  const posts=hood.elevation('yard',lean)
  lean.footprint(0,-1.51,lean.w,3.02)
  lean.box(0,3.36,-1.51,lean.w+.26,.15,3.47,slate,0,0,.341)
  posts.box(0,2.68,0,lean.w,.21,.18,dark)
  for(const x of [-3.41,-1.62,3.41]){
    posts.box(x,1.29,0,.19,2.83,.19,dark)
    posts.obstacle(x,0,.19,.19)
  }
}

export function wallingfordSouth(g){
  bradfordBridge(g)
  lowerWharf(g)
  leonardYard(g)
  petersStreet()
  leonard()
  foundry()
  hart()
  square()
  newRoad()
  easternCourts()
  thamesMalt()
  readingRoad()
  // Lower Green and the almshouses.
  house('lower-green',166,263,144,259,8.7,5.34,red,9,[1,4,7])
  angiers()
  // OS SU6089SE. The green-facing range is separate from Angier's.
  // Ridge heights from the EA surface. Divisions and uses estimated.
  house('green-terrace',229,245.4,199.1,240.35,9.62,5.12,brick,10,[0,3,6,9])
  house('green-corner',197.4,236.9,183.46,234.5,13.3,7.13,red,5,[1,4],slate)
  yard('green-store',244.5,251.2,233.45,249.44,4.45,3.46)
  house('green-east',257.55,250.85,248.27,248.66,7.07,5.16,red,3,[1])
  yard('wharf-west',292.19,259.2,266.4,252.62,3.64,4.81)
}

// NHLE 1182971, 5–7 Thames Street, before conversion to boat clubs.
// OS SU6089SE: the south cross-wing continues back to the maltings.
// The later vehicle doors are omitted. End hips and porch details inferred.
function thamesMalt(){
  const malt=(name,d,h,r)=>spec('thames-'+name,d,h,r,red,tile,'NHLE 1182971')
  const s=run(9883,17268,9880,17282)
  const {front:f,rear,model}=streetRange(malt('cottages',7.4,3.15,3),s)
  for(const [i,x] of [-5.28,-1.76,1.76,5.28].entries()){
    const plane=face(s,x,-.34)
    plane.box(0,3.86,-.82,1.62,1.56,1.63,lime)
    pitch(face(plane,0,-.95,pi/2),0,4.64,0,2.02,1.66,.69,tile,lime)
    const dormer=model.elevation('dormer-'+i,plane,{width:1.62,base:3.08,top:4.64,wall:material('render',lime)})
    dormer.opening({id:'light',kind:'casement',x:0,y:3.92,width:1.18,height:1.17,lights:2})
    rear.opening({id:'rear-'+i,kind:'casement',x:-x,y:1.69,width:1.14,height:1.21,lights:2})
    if(i===1||i===3){
      f.door({id:'door-'+i,x,width:1.01,height:2.08,kind:i===1?'glazed':'panelled'})
      for(const k of sides)f.box(x+k*.78,1.14,1.12,.11,2.32,.11,oak)
      pitch(face(f,x,.62,pi/2),0,2.32,0,1.44,1.93,.55,tile,lime,[])
    }else f.opening({id:'light-'+i,kind:'segmental',x,y:1.72,width:1.42,height:1.49,lights:2,bars:0})
  }
  for(const x of [-3.53,0])stack(s,x,5.99,-3.7,2,brick)
  for(const north of [true,false]){
    const frame=north?run(9883,17268,9892.2,17269.97):run(9877.96,17291.5,9909.3,17298.22)
    const d=north?7.05:9.7
    const wing=streetRange({...malt(north?'north-wing':'malthouse',d,3.26,3.18),gableEnds:sides},frame)
    const g=wing.ends[-1]
    g.opening({id:'attic',kind:north?'sash':'segmental',x:0,y:4.39,width:1.15,height:1.38,lights:north?3:2,bars:0,rows:3})
    if(north){
      g.door({id:'entry',x:-1.65,width:1.04,height:2.17,kind:'glazed'})
      g.opening({id:'sash',kind:'sash',x:1.32,y:1.76,width:1.35,height:1.61,lights:3,rows:3})
      for(const k of sides)g.box(-1.65+k*.79,1.2,1,.11,2.4,.11,oak)
      pitch(face(g,-1.65,.54,pi/2),0,2.41,0,1.27,1.94,.6,tile,lime,[])
    }else{
      for(const x of [-2.96,0,2.96])g.opening({id:'casement-'+x,kind:'casement',x,y:1.65,width:1.14,height:1.36,lights:2})
      for(const side of [wing.front,wing.rear])for(let i=0;i<6;i++){
        const x=(i-2.5)*4.97
        if(side===wing.rear&&x>8)continue
        if(i===3)side.door({id:'loading',x,width:2.58,height:2.54,paired:true,kind:'boarded'})
        else side.opening({id:'vent-'+i,kind:'segmental',x,y:2.03,width:1.53,height:.84,lights:3,bars:0})
      }
      wing.ends[1].door({id:'yard',width:2.47,height:2.68,kind:'boarded',paired:true})
      for(let i=0;i<6;i++)frame.box(5,6.32+i*.17,-d/2,3.39,.1,2.1,oak)
      frame.box(5,6.71,-d/2,3.2,1.1,1.91,'#292728')
      pitch(frame,5,7.31,-d/2,3.64,2.23,.7,tile,red)
    }
  }
  house('castle-priory-south',392,9.23,385,48.72,10.74,6.13,red,11,[4])
  house('castle-priory-return',396,50.27,409,53.64,6.25,4.36,brick,4,[1])
  yard('priory-yard',406,62,408,54.35,4.33)
  yard('priory-service',407.6,77.48,410.6,63.63,4.34)
  yard('priory-front',382,40.58,380.1,49,3.79)
  house('priory-garden',336.59,5.49,333.86,21.1,8.67,5.3,lime,5,[2])
  yard('malt-back',389.13,80.31,410.6,84.3,4.94)
  house('wharf-south',377.4,113,377,125.61,11.72,5.41,lime,4,[2])
  yard('wharf-link',377,99,376.79,112,3)
  yard('wharf-store',390.36,124.5,398.32,124.92,4.76)
  yard('wharf-boat',420.17,99.35,419.42,109.65,4.4)
}

// SU6089SE and SU6088NE. EA DSM E460500 N189100: surviving roof groups
// down Reading Road. Hospital massing inferred from the L on the OS plan.
// League of Friends, History of Hospital: Reading Road site opened 1880.
function readingRoad(){
  function villa(id,x,z,X,Z,d,h,c,bays,door,cover=slate){
    const s=run(9500+x,17200+z,9500+X,17200+Z)
    const rise=d*(cover===slate?.34:.39)
    const {front,rear,ends}=streetRange({...spec(id,d,h,rise,c,cover),gableEnds:sides},s)
    function sash(f,x,y,w=1.15){
      f.opening({id:'sash-'+x+'-'+y,x,y,width:w,height:1.59,kind:'sash',lights:3})
    }
    for(let i=0;i<bays;i++){
      const u=s.w*((i+.5)/bays-.5)
      if(i===door){
        front.door({id:'entry',x:u,width:1.15,height:2.25,paint:'#33483e',sill:gradedSill(front,u,1.15)})
        front.box(u,2.62,.29,1.94,.17,.75,trim)
        for(const k of sides)front.box(u+k*.73,2.43,.16,.15,.33,.38,stone)
      }else sash(front,u,1.68)
      sash(front,u,h-1.25)
      if(i%2===0)for(const y of [1.65,h-1.29])sash(rear,-u,y)
    }
    for(const k of sides){
      sash(ends[k],k*.97,h-1.37,1.07)
      sash(ends[k],0,h+.51,.83)
      stack(s,k*(s.w/2-.74),h+rise-.41,-d/2,3,brick)
    }
  }
  villa('cottage-hospital',184,281,182,295,7.8,5.93,red,4,2)
  house('hospital-east',199,283,192,282,6.4,5.38,brick,2,[0],slate)
  villa('reading-north',161,322,164,306,8.9,6.47,lime,4,1,tile)
  house('reading-back',146,319,152,320,4.5,3.44,brick,2,[0])
  villa('reading-rectory',189,342,187.9,354.1,9.2,5.72,red,3,1,tile)
  house('reading-north-pair',155.33,367.24,158.3,352.14,10.3,5.31,red,6,[1,4],slate)
  house('parallel-north',134.37,335.12,132.09,346.6,9.04,5.18,lime,3,[1])
  house('parallel-pair',131.63,361.61,130.21,374,6.83,5.07,brick,4,[1,2])
  house('parallel-row',130.16,374.17,127.14,399.5,7.45,5.25,red,8,[0,3,4,7],slate)
  house('parallel-south',127.1,399.83,125.7,416.3,9.79,5.47,lime,8,[1,2,5,6],slate)
  yard('parallel-rear',122.21,406.2,122.12,414.82,3.17)
  yard('parallel-store',121.87,428.06,125,428.45,8.54)
  yard('parallel-court',122.95,436.2,129.8,437.52,3.32)
  yard('parallel-yard',122.61,454.03,128.7,454.94,2.7)
  yard('hospital-lane-west',25.85,315.04,38.91,316.55,5.56)
  yard('hospital-lane-east',52.14,319.71,69.41,320.95,5.17)
  yard('hospital-lane-end',29.1,319.41,28.24,333.72,4.33)
  villa('road-lodge',142,430,143,419.24,8.4,5.37,brick,3,1)
  villa('merton-lodge',139,455,141,440,10.22,5.18,red,4,1)
  house('merton-service',125,464,134,465,7.61,3.64,brick,3,[0])
  // The gardens to the east extend down to Bradford's Bridge.
  villa('bradford-west',96.81,599.76,99.21,587.38,10.91,5.13,lime,3,1,tile)
  villa('bradford-east',124,611,123,622,10.68,6.34,brick,3,1,tile)
  house('bradford-east-wing',149.67,615.5,136.41,613.72,5.43,4.26,red,4,[1])
  yard('brook-barn',47.98,615.34,45.6,635.9,4.5)
  yard('brook-shed',40.87,661.8,37.21,674.65,5.63)
  yard('brook-store',194.29,603.94,201.23,603.26,5.49)
  for(let i=0;i<3;i++){
    const x=114-i*1.56,z=634+i*10.25
    villa('reading-pair-'+i,x,z,x-1.5,z+9.95,11.21,6.06,red,4,i===1?2:1)
    house('reading-yard-'+i,x+16,z+4,x+12,z+3.4,4.7,3.34,brick,1,[0],slate)
  }
  house('south-end',119,699.74,108.37,698.62,7.33,5.34,lime,3,[1])
  house('west-yard',78,693,81,679,6.1,4.1,red,3,[1])
  house('west-yard-wing',65,674,79,677,4.7,3.43,brick,3,[1])
  villa('west-lodge',63,715.18,66,699.1,9.46,5.84,red,4,2,tile)
  yard('west-lodge-barn',29.01,696.36,52.59,701.19,7.94,4.06)
  yard('west-lodge-cross',25.3,696.14,28.3,696.82,5.3)
  yard('west-lodge-store',40.92,690.05,51.65,692.19,3.56)
  yard('end-store',121,709.84,129,710.77,5.75)
  // The OS marks the Nag's Head at the last bend. Occupancy of
  // individual wings, pub joinery and sign position are uncertain.
  villa('nags-head-north',97.13,714.93,96.2,725.3,9,5.98,red,3,1,tile)
  house('nags-head',95.9,725.36,94.28,740.18,8.07,5.34,lime,5,[2])
  yard('nags-head-wing',106.5,724.06,111.8,724.35,2.81)
  yard('nags-head-yard',104.28,731.52,111,732.31,2.31)
  yard('nags-head-back',122.68,720.2,122.31,726.21,3.42)
  yard('nags-head-stable',121.88,732.19,121.3,742,4.17)
  yard('nags-head-garden',98.96,752.13,109,753.51,3.9)
}
