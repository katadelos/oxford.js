import {buttTerrace} from './thomasButt.js'
import {northBend} from './thomasJetties.js'
import {face,run,pitch,stack,wall,slate,brick,iron,cream,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {industrialRange} from '../../architecture/industrial.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {cartTrack} from './parkEndEagle.js'
import {portals} from '../../architecture/portal.js'
import {cornice,tallShop,lowShops,doubleShop,beerhouse} from './thomasShops.js'
import {field,spout,relievingArch,yardPlot} from './thomasJoinery.js'
import {rainwater,dressHead,airBrick,doorstep} from '../../architecture/terraceDetails.js'
import {flaggedPath} from '../../landscape/townGarden.js'
import {gradedSill} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'

const red=material('brick','#9d543d'),pale=material('render','#d0bea1'),grey=material('slate',slate)
const source='POX0081074, Taunt HT10577 (POX0105981, September 1907), POX0161191, Heritage Walks IV pp.23–24.'
const spec={period:1910,source,inferred:'Depth, plot joins and rear windows estimated. Colours and contents conjectural.'}
const timber='#5a4031',dress='#d4c3a4'
function sash(f,id,x,y,width=1.24,height=1.64,lights=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:4})
}

function bakery(){
  // HT10577: a brick range, low whitewashed cart throat with one
  // sash above, then a thin projecting gable before the tall shop.
  const left=[-268.97,338.62],mouth=[-264.08,338.77],jamb=[-260.29,338.88],right=[-255.96,339.01]
  const house=streetRange({...spec,id:'st-thomas/bakehouse',from:left,to:mouth,depth:10.27,
    wall:red,eaves:6.72,roof:{rise:3.08,cover:grey}})
  for(const y of [1.7,4.86])house.front.opening({id:'bake-'+y,x:-.62,y,width:2.56,height:1.84,kind:'fixed',lights:3,rows:2})
  house.front.door({id:'entry',x:1.51,width:.97,height:2.19,paint:'#363735'})
  for(const y of [2.93,5.93])house.front.box(0,y,.057,house.front.w,.195,.161,dress)
  const f=run(...mouth,...jamb),depth=10.27,eaves=5.72,base=3.25
  const b=building(f,{...spec,id:'st-thomas/bakery-gate',width:f.w,depth,eaves,base,wall:pale,roof:{rise:3.08,cover:grey}})
  f.box(0,(base+eaves)/2,-depth/2,f.w,eaves-base,depth-.32,pale)
  for(const k of sides){
    f.box(k*(f.w/2-.146),1.06,-depth/2,.292,4.41,depth,pale)
    f.block(k*(f.w/2-.146),-depth/2,.292,depth)
  }
  for(const [id,g] of [['front',f],['back',face(f,0,-depth,pi)]]){
    const top=b.elevation(id,g,{skin:true})
    sash(top,'loft',id==='front'?.439:0,4.684,.974,1.713,3)
    top.part('passage',{kind:'passage',x:0,y:base/2,width:f.w-.584,height:base,depth})
    top.box(0,3.41,.074,f.w,.557,.184,dress)
    for(const k of sides){
      const x=k*(f.w/2-.299)
      top.box(x,1.489,.028,.129,3.338,.097,timber)
      top.box(x-k*.057,1.49,.068,.014,3.339,.03,dress)
      top.box(x,3.087,.059,.19,.135,.164,dress)
      top.box(x,.261,.052,.169,.59,.133,'#64594e')
    }
  }
  for(let j=0;j<8;j++)f.box(0,3.138,-.143-j*1.423,f.w,.173,.215,timber)
  for(let i=-8;i<=8;i++)f.box(i*.196,3.228,-depth/2,.191,.043,depth,'#998161')
  for(const k of sides)for(let j=0;j<7;j++){
    const x=k*(f.w/2-.317),z=-.143-1.423*j
    f.box(x,3.041,z,.136,.082,.302,timber)
    f.beam(x,2.876,z+.04,x-k*.216,3.082,z+.04,.092,timber)
  }
  f.sign('G. H. COOPER',0,3.554,.172,3.671,.271,'#d6c8a9','#665241')
  f.sign('MACHINE  BAKERY',0,3.292,.172,3.671,.241,'#d6c8a9','#665241')
  for(const y of [3.143,3.71]){
    f.box(0,y,.112,f.w,.066,.245,'#89745d')
    f.box(0,y+.014,.229,f.w,.023,.047,dress)
  }
  spout(f,-f.w/2+.038,eaves)
  cartTrack(f,0,-.12,22.42,3.19)
  pitch(f,0,eaves,-depth/2,f.w,depth,3.08,grey,pale)
  const gable=streetRange({...spec,id:'st-thomas/baker-house',from:jamb,to:right,depth:9.94,wall:pale,eaves:6.69,
    roof:{rise:2.86,cover:grey}})
  gable.front.door({id:'door',x:-1.26,width:.89,height:2.26,kind:'boarded'})
  gable.front.opening({id:'shop',x:.63,y:1.66,width:2.29,height:1.91,kind:'fixed',lights:3,rows:3})
  field(gable.front,.628,.389,.051,2.317,.384,dress,cream)
  for(const x of [-.551,1.811])gable.front.box(x,1.548,.064,.081,2.54,.132,dress)
  cornice(gable.front,.629,2.681,.141,2.496,.117,dress,cream)
  sash(gable.front,'chamber',.52,4.39,1.29,1.92)
  spout(gable.front,2.071,6.676)
  const top=crossGable(gable.front,'loft',{x:0,width:4.31,eaves:6.69,rise:2.51,depth:5.01,wall:pale,cover:grey,coping:timber})
  sash(top,'loft',0,7.41,.94,1.28)
  const shop=streetRange({...spec,id:'st-thomas/bakery-shop',from:right,to:[-247.39,339.28],depth:10.27,
    wall:pale,eaves:9.36,roof:{rise:2.49,cover:grey}})
  tallShop(shop.front)
  for(const [y,centres] of [[4.923,[-2.79,.034,2.876]],[7.616,[-1.966,2.269]]]){
    for(const x of centres){
      sash(shop.front,'room-'+x,x,y,1.239,y<5?1.904:1.534)
      relievingArch(shop.front,x,y+(y<5?.958:.771),1.295,.106,.119,true)
    }
    for(const j of [-1,0,1])sash(shop.rear,'back-'+j+'-'+y,j*2.57,y,1.07,1.57)
  }
  spout(shop.front,4.13,8.695)
  stack(shop.front,2.67,11.89,-5.11,4,brick)
  const plots=[[-247.39,339.28],[-239.47,340.05],[-238.03,340.26],[-228.85,343.75]]
  for(const [i,n] of [[0,3],[2,2]]){
    const {front,rear}=mitredRange({...spec,id:'st-thomas/shops-'+i,from:plots[i],to:plots[i+1],
      depth:i?8.56:10.14,wall:i?red:pale,eaves:i?6.42:7.44,roof:{rise:2.71,cover:grey},next:i?[-222.31,345.34]:undefined})
    if(i)doubleShop(front)
    else lowShops(front)
    spout(front,-front.w/2+.059,i?6.42:7.44)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*front.w/n
      sash(front,'room-'+j,x,5.16,i?1.64:1.26,1.72)
      sash(rear,'rear-'+j,-x,4.81)
      if(i)crossGable(front,'dormer-'+j,{x,width:front.w/2,eaves:6.42,rise:2.41,depth:4.14,cover:grey,wall:pale,coping:timber})
        .opening({id:'room',kind:'casement',x:0,y:7.14,width:1.32,height:1.23,lights:2,rows:3})
    }
    rear.door({id:'entry',width:1.09,height:2.16})
  }
  // The ovens line one side of the open yard. Keep the centre clear
  // all the way past the cart throat and around to the rear range.
  for(const [id,from,to,d,n] of [
    ['ovens',[-257.6,315.89],[-257.6,328],6,3],
    ['mill',[-247.51,309.96],[-265.9,309.58],5.9,4],
    ['flour',[-267.88,327.92],[-267.49,315.59],4.92,3],
    ['rear-stores',[-230.02,333.32],[-225.69,312.71],5.44,5],
    ['backs',[-216.66,335.47],[-212.34,314.13],4.94,5]]){
    industrialRange({...spec,id:'st-thomas/'+id,from,to,depth:d,bays:n,levels:id==='ovens'?1:2,
      wall:material('brick','#a46148'),rise:2.12,hoist:id==='mill'?1:undefined,graded:true,segmental:true,doors:[1],rearDoors:[]})
  }
}

function missionRow(){
  buttTerrace()
  // Carry the central light into the gable, stopping the eaves
  // course at each corner. The worship room is lit on the long sides.
  const f=run(-246.91,349.94,-248.04,363.89),base=-1.32,eaves=5.1,depth=7.66,rise=4.11
  const b=building(f,{...spec,id:'st-thomas/mission',width:f.w,depth,eaves,base,wall:red,roof:{rise,cover:grey}})
  f.box(facingDepth/2,(eaves+base)/2,-depth/2,f.w-facingDepth,eaves-base,depth-2*facingDepth,red)
  f.block(0,-depth/2,f.w,depth)
  pitch(f,0,eaves,-depth/2,f.w,depth,rise,grey,red,[1])
  const west=b.elevation('west',f,{skin:true}),east=b.elevation('east',face(f,0,-depth,pi),{skin:true})
  const entry=face(f,-f.w/2,-depth/2,-pi/2)
  gableFace(entry,{width:depth,base,eaves,rise,wall:red})
  const g=b.elevation('street',entry,{width:depth,base,top:eaves+rise})
  for(const side of [west,east])side.box(0,eaves-.08,.052,f.w,.18,.159,dress)
  portals({stone:dress,trim:cream})(g,{id:'mission-door',width:1.52,height:2.74,cut:true})
  g.opening({id:'west',x:0,y:4.94,width:2.65,height:2.68,kind:'tracery',pattern:'geometric',bars:0,lights:3,rise:1.27})
  for(const k of sides){
    g.opening({id:'side-'+k,x:k*2.56,y:2.51,width:1.07,height:2.27,kind:'pointed',bars:0,lights:1,rise:.63})
    g.beam(k*3.89,5.18,.157,0,9.34,.157,.196,dress)
    for(let j=-1;j<=1;j++)(k<0?west:east).opening({id:'room-'+j,x:j*4.01,y:2.96,width:1.61,
      height:2.85,kind:'pointed',bars:0,lights:2,rise:.91})
  }
  g.sign('BAPTIST  MISSION',0,3.28,.228,3.49,.48,dress,iron)
  // The mission wall determines the skew of the last room. Its
  // back light is closer to the stair than the other four.
  const corner=g.survey(-g.w/2,0)
  const line=mitredRange({...spec,id:'st-thomas/mission-row',from:[-213.58,359.39],to:corner,
    rightBoundary:east.survey(-east.w/2,0),depth:8.47,wall:material('brick','#a57856'),
    eaves:5.72,roof:{rise:2.71,cover:grey}})
  for(let i=0;i<5;i++){
    const k=i%2?-1:1
    for(const [f,hand,plot] of [[line.front,k,i],[line.rear,-k,4-i]]){
      const x=(plot-2)*f.w/5,u=x-hand*.94
      const door=x+hand*1.32,sill=gradedSill(f,door,1.142,.142)
      f.door({id:'door-'+i,x:door,width:.95,height:2.11,sill,paint:i<2?'#354339':'#65483b'})
      sash(f,'low-'+i,u,1.57,1.42,1.59,3)
      sash(f,'high-'+i,u,4.38,1.21,1.44,3)
      if(f===line.front){
        dressHead(f,u,2.367,1.42,{body:'#9a523d',key:'#b37153',rise:.106})
        dressHead(f,u,5.102,1.21,{body:'#a66042',key:'#b37153',rise:.087})
        dressHead(f,door,2.201+sill,1.014,{body:'#ad6446',key:'#af815b'})
        doorstep(f,door,sill,.955,hand,true)
        airBrick(f,u,.338)
        if(i%2===0)stack(f,x+(i<4?f.w/10:-.51),8.43,-4.235,i<4?4:2,brick)
      }else{
        const length=2.11+.236*i
        flaggedPath(f,door,.013,length,1.021,.082,.051)
        yardPlot(f,u,length/2+.103,1.718,length-.372,['frame','low','pear','low','frame'][i])
      }
    }
  }
  for(const p of [line.front,line.rear])rainwater(p,5.726,-p.w/2,p.w/2,[-.386*p.w,0,.386*p.w])
}

// 8 Hollybush Row HIA, p.9. The three white fronts south of Allen's
// have sharply different roof lines: a short hooded gable, a full
// gable and a tall, plain eaves. All three doors sit to the south of
// their parlour lights. Plot widths recover the row within the OS line.
function southHollybush(){
  const s=run(-319.58,307.48,-317.41,333.92)
  const positions=[0,4.233,8.369,12.552,17.391,21.655,s.w]
  for(let i=0;i<6;i++){
    const w=positions[i+1]-positions[i],site=face(s,(positions[i]+positions[i+1]-s.w)/2,0)
    site.w=w
    const h=[5.682,5.455,5.738,6.682,5.712,8.288][i],rise=[2.527,2.438,2.775,2.465,3.069,2.232][i]
    const {front:f,rear}=streetRange({...spec,id:'st-thomas/hollybush-south-'+i,
      source:'POX0081074, 8 Hollybush Row Heritage Impact Assessment p.9, c.1906.',
      inferred:'Plot widths, rear openings and finishes. Northern two obscured by group in the roadway.',
      depth:8.03,eaves:h,wall:i===1?red:i===2?material('render','#b09677'):pale,roof:{rise,cover:grey}},site)
    const x=i===5?-.529:-.682,u=w/2-.797,sill=gradedSill(f,u,1.095,.128)
    f.door({id:'entry',x:u,width:.936,height:2.073,sill,paint:i%2?'#463632':'#2e3731',
      kind:i===5?'boarded':'panelled'})
    doorstep(f,u,sill,.946,1)
    f.opening({id:'parlour',x,y:1.528,width:i===4?1.683:1.362,height:1.475,kind:i===4?'casement':'sash',lights:i===5?3:2,rows:4})
    const y=i===5?4.398:4.174
    f.opening({id:'upper',x,y,width:i===3?1.932:1.458,height:1.586,kind:'casement',lights:i===3?3:2,rows:3})
    if(i===5){
      f.opening({id:'second',x,y:7.078,width:1.257,height:1.491,kind:'casement',lights:2,rows:3})
      const shutter=retain(f,'shutter')
      field(f,x-1.021,1.52,.029,.611,1.486,'#484533','#564d39')
      for(const j of sides){
        shutter.box(x-1.028,1.523+j*.481,.071,.567,.047,.009,iron)
        shutter.cyl(x-.738,1.523+j*.481,.068,.014,.014,.139,iron,9)
      }
    }
    if(i===3||i===4){
      const floor=h-.087
      const attic=crossGable(f,'gable',{x:0,width:w-.126,base:floor,eaves:h+.091,rise:rise-.099,depth:4.15,
        cover:grey,wall:pale,coping:'#6a5545'})
      attic.opening({id:'loft',x:0,y:h+.806,width:1.265,height:1.242,kind:'casement',lights:2,rows:2})
      spout(f,-w/2+.061,h)
    }else rainwater(f,h,-w/2,w/2,[-w/2+.144])
    if(i>2){
      f.box(0,2.657,.076,w,.148,.191,'#695441')
      f.box(0,2.746,.103,w,.041,.231,'#857058')
    }
    if(i<3)for(const [v,width] of [[2.277,1.368],[4.984,1.472]])
      dressHead(f,x,v,width,{body:i===1?'#a96349':dress,key:dress,ring:.157})
    rear.door({id:'service',x:-u,width:.928,height:2.067,kind:'boarded'})
    for(const v of [1.49,4.249])sash(rear,'rear-'+v,-x,v,1.144,1.37)
    if(i%2||i===0)stack(f,w/2-.563,h+rise,-4.015,2,brick)
  }
}

export function thomasStreet(cottages){
  bakery()
  northBend()
  missionRow()
  cottages('hollybush-north',[-326.68,266],[-324.71,282.24],4,9.26,6.29,'#b48f70',{attics:true})
  cottages('hollybush-pair',[-324.37,283.54],[-322.76,293.79],2,6.83,6.72,'#985638')
  // The party line turns at the back of the pair and continues down
  // the south wall of the Eagle stables, not normal to Hollybush Row.
  const albion=mitredRange({...spec,leftBoundary:[-316.09,295.73],id:'st-thomas/albion',from:[-322.67,294],to:[-320.91,303.78],depth:11.47,
    eaves:6.18,wall:pale,roof:{rise:3.27,cover:grey},gableEnds:[1],
    source:'8 Hollybush Row, Heritage Impact Assessment pp.9,11,14. Oxford Heritage Walks IV p.28. 1911 census, Allen.',
    inferred:'Pre-rebuilding frontage. Gables identified provisionally. Inferred bar joinery behind the cart.'})
  beerhouse(albion.front)
  for(const k of sides){
    const f=albion.front,x=k*f.w/4
    const attic=crossGable(f,'front-'+k,{x,width:f.w/2,eaves:6.18,rise:3.27,depth:5.74,cover:grey,wall:pale,coping:timber})
    attic.opening({id:'pair',kind:'casement',x:0,y:7.376,width:1.306,height:1.217,lights:2,rows:3})
    sash(f,'room-'+k,x,4.892,1.884,1.787,3)
    f.box(x,4.029,.248,2.145,.241,.359,'#56453a')
    f.box(x,4.151,.254,2.186,.038,.398,'#7f6851')
    for(const j of sides){
      f.box(x+j*.825,3.903,.212,.066,.057,.421,iron)
      f.beam(x+j*.825,3.622,.03,x+j*.825,3.923,.361,.037,iron)
    }
    f.box(x,6.167,.077,f.w/2,.149,.203,timber)
    stack(f,k*1.96+1.31,9.45,-5.74,3,brick)
    sash(albion.rear,'back-'+k,k*albion.rear.w*.235,5.09)
    sash(albion.ends[1],'gable-'+k,k*2.5,5.18)
  }
  albion.ends[1].door({id:'yard',width:1.23,height:2.42})
  southHollybush()
  cottages('west-court',[-309.77,311.31],[-293.86,310.64],4,6.21,5.32,brick)
  // Extend the Chequers passage through the inner court, keeping
  // the break one house in from the western party.
  cottages('court-west',[-309.37,332.02],[-302.25,331.19],2,6.82,5.44,'#b5805d')
  cottages('court-east',[-300.46,330.99],[-291.46,330],2,6.82,5.44,'#b5805d')
  wall(-309.39,319.78,-303.61,319.45,1.63,brick)
  wall(-278.9,330.54,-279.51,308,1.72,brick)
  // The back of the small shop plot is reached by the gap between
  // the two front ranges. Its west light looks into the bakery yard.
  const shopBack=streetRange({...spec,id:'st-thomas/shop-back',from:[-244,312.8],to:[-244,319.99],
    depth:3.92,eaves:3.09,wall:red,roof:{rise:1.48,cover:grey},gableEnds:[1]})
  for(const x of [-1.77,1.77])shopBack.front.opening({id:'high-'+x,x,y:2.21,
    width:1.51,height:.86,kind:'fixed',lights:3,rows:2})
  shopBack.ends[1].door({id:'yard',width:1.54,height:2.39,kind:'boarded',paint:timber})
  // Long and short ranges back onto the 1885 brewery. The OS
  // supplies their breaks in plan only. Keep the two narrow alleys.
  const yard={...spec,graded:true,levels:1,segmental:true,wall:material('brick','#96593f'),
    inferred:'Court divisions from OS and POX0081074. Inferred joinery, uses, roof falls and loading doors.'}
  industrialRange({...yard,id:'st-thomas/albion-store',from:[-308.9,301.79],to:[-293.84,301.16],
    depth:4.83,bays:4,doors:[0,1],rearDoors:[],ends:[1],rise:1.62})
  industrialRange({...yard,id:'st-thomas/court-workshop',from:[-292.28,304.62],to:[-291.62,322.21],
    depth:5.12,bays:5,doors:[1,3],rearDoors:[],ends:[-1],floor:3.56,rise:2.04})
  const loft=streetRange({...spec,id:'st-thomas/flour-store',from:[-266.21,309.56],to:[-248.26,309.94],
    depth:6.63,wall:yard.wall,eaves:4.13,roof:{rise:2.26,cover:grey},gableEnds:sides})
  for(const k of sides){
    const g=loft.ends[k]
    g.door({id:'cart',width:2.74,height:2.93,kind:'boarded',paired:true,paint:'#534c40'})
    g.opening({id:'fan',x:0,y:4.97,width:1.62,height:1.34,kind:'fan',lights:3,rows:3})
  }
  for(const i of [-2,-1,0,1,2])loft.rear.opening({id:'vent-'+i,x:i*3.17,y:3.24,
    width:1.49,height:.81,kind:'fixed',lights:4,rows:2})
}
