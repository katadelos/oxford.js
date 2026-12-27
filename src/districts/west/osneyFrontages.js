import {streetRange,projection} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {retain} from '../../core/placement.js'
import {gradedSill,groundLevel} from '../../architecture/range.js'
import {run,face,pitch,arch,opening,sash,door,stack,wall,pi,sides,iron,stone,cream,pane,slate,brick,oak,gilt} from '../../architecture/range.js'
import {bay} from '../central/cornmarketWest.js'
import {frontage} from '../george/georgeSE.js'
import {material,masonry} from '../../architecture/materials.js'
import {range,worksLight,loading,lantern,dormer} from './thomasFabric.js'

// Round-headed iron lights with a radiating fan above the transom. The
// upper arcades at Osney repeat the heads over blind brick panels.
const blue='#493e39',buff='#c99c65',red='#a04c35'
function roundLight(f,x,y,w,h,frame,ring,blind=false){
  const r=w/2,top=y+h-r
  if(blind){
    masonry(f,x,y+(h-r)/2,.038,w,h-r,.133,'#a77854',0,'brick')
  }else{
    f.cyl(x,top,.079,r,r,.09,pane,24,0,pi/2)
    f.box(x,(y+top)/2,.088,w,h-r,.12,pane)
    for(const k of sides){
      f.box(x+k*r,(y+top)/2,.164,.087,h-r,.106,frame)
      f.beam(x,top,.172,x+k*r*.704,top+r*.704,.172,.04,frame)
      f.box(x+k*w*.233,(y+top)/2,.162,.046,h-r,.062,frame)
    }
    f.box(x,y+h/2,.16,.077,h,.094,frame)
    for(let j=0;j<=3;j++)f.box(x,y+j*(h-r)/3,.167,w,j===3?.095:.051,.076,frame)
  }
  arch(f,x,top,r+.071,r+.075,.153,.211,ring)
  f.box(x,y-.09,.163,w+.33,.169,.454,stone)
  f.box(x,y+h+.068,.214,.194,.283,.261,buff)
}

// A. P. Brevitt's 1892 electric lighting station and Herbert Quinton's
// 1904–05 extension. Woolley, Oxoniensia 75, fig 5, and Oxford Heritage
// Walks IV p 12 (OHC 1771A OS). The three river gables and north oriel
// follow the photograph. The roof ventilators, flues and rear elevations
// are interpretations of the earlier plant before the later turbine hall.
function electricWorks(s){
  const river=run(-671,382,-666.1,430)
  const d=22.9,h=9.63,w=(river.w-7.7)/3,body='#ac7954'
  const works=face(river,3.85,0)
  works.w=3*w
  const back=range(works,d,h,3.87,body,slate,3)
  // Continue the plinth down to the water line beneath the bank.
  masonry(river,0,-.71,-.461,river.w,3.16,1.14,'#73493a',0,'brick')
  for(const y of [1.01,4.58,8.26]){
    river.box(0,y,.098,river.w,.167,.301,blue)
    river.box(0,y+.16,.098,river.w,.106,.264,red)
  }
  for(let i=-1;i<=1;i++){
    const g=face(works,i*w,0),rear=face(back,-i*w,0)
    for(const k of sides){
      for(const [y,c] of [[0,blue],[.168,red]])g.beam(k*w/2,h-.16+y,.139,0,h+3.71+y,.139,.188,c)
      g.box(k*(w/2-.41),4.79,.113,.61,9.7,.331,body)
      g.box(k*(w/2-.41),8.27,.19,.786,.374,.42,blue)
    }
    for(let j=-2;j<=2;j++){
      const x=j*2.48,top=h+3.64-Math.abs(x)*7.7/w
      g.box(x,(top+8.87)/2,.113,.31,top-8.87,.22,blue)
      g.box(x,9.09,.175,.464,.217,.286,red)
      if(j===-2||j===2)g.cyl(x,4.93,.279,.071,.071,9.76,iron,7)
    }
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.48
      roundLight(g,x,1.48,1.57,3.68,cream,red)
      roundLight(g,x,6.48,1.53,2.28,cream,red,true)
      for(const y of [4.58,8.26])arch(g,x,y,1.207,1.18,.228,.194,blue)
      for(const k of sides){
        const a=x+k*1.06
        for(const y of [1.56,2.11,3.23,4.14,6.62,7.37,8.06])g.box(a,y,.108,.322,.174,.246,cream)
      }
      for(const y of [2.56,6.98])worksLight(rear,x,y,1.91,2.93,iron,red)
    }
    g.box(0,10.46,.118,7.91,.177,.258,blue)
    for(const k of sides)g.beam(k*4.11,10.47,.168,0,11.03,.168,.128,blue)
    g.box(0,11.71,.103,1.18,.844,.157,iron)
    for(let j=0;j<5;j++)g.box(0,11.41+j*.149,.229,1.24,.057,.144,oak)
    g.gable(0,12.12,.117,.214,.461,1.34,red,pi/2)
    for(const k of sides)g.beam(k*.74,12.12,.235,0,12.61,.235,.145,blue)
    lantern(face(g,0,-d/2,pi/2),d*.67,h+3.85,0,1.98)
  }
  // The two round outlets in the quay below the middle engine bay.
  for(const x of [2.91,4.54]){
    river.cyl(x,.281,.159,.416,.416,.15,iron,16,0,pi/2)
    arch(river,x,.281,.51,.51,.224,.152,blue)
  }
  const office=face(river,-river.w/2+3.85,0)
  office.w=7.7
  const end=range(office,18.77,8.71,.72,body,slate)
  masonry(office,0,8.784,-.126,7.76,.412,.37,body,0,'brick')
  end.box(0,4.56,.056,7.73,.15,.18,red)
  // Flat parapet and projecting engineer's bay, with narrow side lights.
  for(const y of [4.57,8.29,8.69]){
    office.box(0,y,.143,7.93,.215,.421,blue)
    office.box(0,y+.193,.117,7.84,.116,.337,red)
  }
  roundLight(office,0,1.44,1.66,3.73,cream,red)
  for(const k of sides){
    for(const y of [2.41,6.14])worksLight(end,k*1.68,y,1.88,2.61)
    office.beam(0,4.54,.116,k*2.11,5.57,1.31,.229,blue)
    office.box(k*3.51,4.37,.12,.51,8.86,.32,body)
  }
  office.box(0,6.86,.563,2.19,2.71,1.24,body)
  office.box(0,5.49,.798,3.06,.234,1.25,blue)
  office.box(0,8.28,.68,3.32,.19,1.52,blue)
  for(const k of sides)office.box(k*1.661,6.86,.561,1.618,2.73,.23,body,k*pi/4)
  for(const k of [-1,0,1])roundLight(face(office,k*1.655,k?.601:1.18,k*pi/4),0,5.68,k?1.11:1.59,2.34,cream,red)
  const north=face(office,-3.85,-9.39,-pi/2)
  for(let j=-2;j<=2;j++){
    if(j===-1)door(north,3.53*j,1.44,2.97)
    else worksLight(north,3.53*j,2.26,1.93,2.36,iron)
    worksLight(north,3.53*j,6.38,2.06,2.47,iron)
  }
  const south=face(works,works.w/2,-d/2,pi/2)
  for(let i=-2;i<=2;i++){
    if(!i)loading(south,0,0,3.41,4.2)
    else roundLight(south,i*4.29,1.37,2.26,4.26,iron,red)
    worksLight(south,i*4.29,7.34,2.46,1.79,iron)
  }
  // Lower service range down to the end of Arthur Street.
  const shed=run(-658.32,442.27,-657.29,450.58)
  range(shed,13.71,5.03,2.61,brick,slate,1)
  loading(shed,0,0,3.2,3.91)
  for(const k of sides){
    const side=face(shed,k*shed.w/2,-6.86,k*pi/2)
    for(let i=-1;i<=1;i++)worksLight(side,4.26*i,2.69,2.4,2.52,iron)
  }
  const stackBase=face(s.level(-659,437),-659,437,.11)
  masonry(stackBase,0,2.28,0,4.31,6.38,4.31,red,0,'brick')
  stackBase.block(0,0,4.31,4.31)
  for(const y of [1.23,5.01,5.51])stackBase.box(0,y,0,4.59,.248,4.59,blue)
  stackBase.cyl(0,17.84,0,1.07,1.974,24.84,red,12)
  for(const y of [8,13,18,22,25,27.81,29.31]){
    const r=2.034-(y-5.42)*.0364
    stackBase.cyl(0,y,0,r,r,.129,blue,12)
  }
  for(const [y,r,c] of [[29.65,1.33,blue],[29.96,1.31,red],[30.31,1.45,blue],[30.5,1.1,iron]])
    stackBase.cyl(0,y,0,r,r,.313,c,12)
}

// William Drew & Sons, 1900. OHC 3391 OS via Oxford Heritage Walks IV,
// p 12. The two Dutch gables, canted first-floor oriels and the tall
// stack above Russell Street survive. Pub joinery and colours inferred.
function kite(){
  const f=run(-590.14,360.7,-591.96,350.77),paint='#4b3025'
  const rear=range(f,11.9,8.54,2.16,red,slate,2)
  frontage(f,[-f.w/2,0],[f.w/2,0]).shop('THE   KITE','grocer',paint,-1.04)
  for(const k of sides){
    const x=k*f.w/4,g=face(f,x,0)
    bay(f,x,4.95,2.96,1.85,stone,cream,3,.86)
    g.box(0,3.71,.45,2.94,.26,1.11,stone)
    g.box(0,6.13,.45,3.13,.164,1.24,slate)
    for(const j of [-1,0,1]){
      roundLight(g,j*.887,6.83,.673,j?1.56:1.99,cream,stone)
      sash(rear,x+j*1.36,4.62,1.01,1.56,2)
      sash(rear,x+j*1.36,7.48,1.01,1.42,2)
    }
    // Scrolled stone shoulders and the small square apex panel.
    for(const j of sides){
      const pts=[[2.5,8.46],[2.16,8.46],[2,8.94],[1.62,9.02],[1.49,9.43],[1.06,9.5],[.87,9.99],[.52,10.14],[.52,10.58],[0,10.76]]
      for(let i=1;i<pts.length;i++){
        const [a,b]=pts[i-1],[A,B]=pts[i]
        if(a>A)g.box(j*(a+A)*.5,(b+8.39)*.5,.061,a-A+.009,b-8.39,.194,red)
        g.beam(j*a,b,.234,j*A,B,.234,.167,cream)
      }
      g.cyl(j*1.79,8.95,.176,.218,.218,.224,stone,12,0,pi/2)
      g.cyl(j*1.79,8.95,.298,.087,.087,.04,blue,12,0,pi/2)
      roundLight(g,j*1.86,4.17,.649,1.77,cream,stone)
    }
    g.box(0,9.64,.102,.847,.936,.21,stone)
    g.box(0,9.64,.214,.681,.777,.073,cream)
    for(const j of sides)g.beam(0,9.61,.273,j*.284,9.83,.273,.098,blue)
    g.ball(0,9.61,.289,.084,.21,.054,blue)
  }
  const side=face(f,-f.w/2,-5.95,-pi/2)
  for(const y of [3.27,6.14,8.38])side.box(0,y,.093,11.92,.181,.339,stone)
  for(const x of [-4.51,-1.08,1.17,4.06]){
    sash(side,x,4.72,1.11,1.53,2)
    sash(side,x,7.36,1.03,1.39,2)
    if(x===1.17)door(side,x,1.15,2.63,paint)
    else opening(side,x,1.61,1.62,1.79,3,1,paint)
  }
  stack(f,-4.35,10.36,-3.44,5,red)
  stack(f,2.27,10.49,-9.02,3,red)
  const bracket=face(f,-4.35,0)
  bracket.box(0,5.29,.84,.114,.118,1.69,iron)
  bracket.beam(0,5.88,0,0,5.3,1.43,.081,iron)
  bracket.box(0,4.61,1.06,.142,1.23,1.02,paint)
  for(const j of sides){
    const sign=face(bracket,j*.084,1.06,j*pi/2)
    sign.sign('KITE',0,4.23,.03,.969,.389,paint,gilt)
    for(const a of sides){
      sign.beam(0,4.69,.043,a*.411,4.99,.043,.086,gilt)
      sign.beam(0,4.65,.043,a*.129,4.51,.043,.061,gilt)
    }
    sign.ball(0,4.79,.052,.09,.17,.046,gilt)
  }
}

// Underwood's 1850 toll house in its pub phase, including Wilkins's 1902
// single-storey bar (OHC 3223 OS). Bays, blocked lights and bar porch from
// Oxford History, Toll house on the Botley Road, 2016 view, and Earth plan.
function gatehouse(){
  const f=run(-627,258,-607.9,257),ash='#bca57f',paint='#4a3627'
  const rear=range(f,9.42,5.85,2.98,ash,slate,0,'ashlar')
  f.box(0,3.08,.083,f.w,.277,.29,stone)
  door(f,0,1.23,2.51,paint)
  sash(f,0,4.43,1.14,1.59)
  for(const k of sides){
    const x=k*4.22
    const b=face(f,x,0)
    b.box(0,2.72,.717,2.57,6.09,1.46,ash)
    b.block(0,.693,3.36,1.41)
    for(const j of [-1,0,1]){
      const light=face(b,j*1.91,j?.69:1.44,j*.805)
      const width=j?1.941:2.581
      if(j)light.box(0,2.71,-.092,width,6.09,.208,ash)
      for(const y of [3.08,5.67])light.box(0,y,.042,width+.06,.233,.201,stone)
      sash(light,0,1.69,j?.93:1.39,1.59,j?2:3)
      if(!j)sash(light,0,4.44,1.31,1.59)
      else light.box(0,4.44,.039,.98,1.54,.093,'#ab916b')
    }
    b.cyl(0,6.31,-.57,.073,2.92,1.42,slate,8,0,0,pi/8)
    b.box(0,5.81,1.41,2.76,.161,.32,iron)
    sash(f,k*7.82,4.46,1.29,1.62)
    opening(f,k*7.82,1.64,2.21,1.77,3)
    stack(f,x,8.62,-4.72,3,stone)
    for(let i=1;i<=3;i++)for(const y of [1.72,4.48])sash(rear,k*i*2.68,y,1.21,1.54)
    const end=face(f,k*f.w/2,-4.71,k*pi/2)
    for(const j of sides)sash(end,j*2.1,4.49,1.15,1.53)
  }
  f.sign('OLD  GATEHOUSE',4.22,3.03,1.612,2.57,.643,paint,gilt)
  const wing=run(-607.9,257,-601.56,256.68)
  range(wing,10.68,3.61,1.63,ash,slate,1,'ashlar')
  for(const k of sides)opening(wing,k*2.186,1.88,1.61,1.68,3)
  wing.box(0,1.63,.441,2.46,3.79,.914,ash)
  wing.block(0,.442,2.47,.919)
  door(face(wing,0,.898),0,1.22,2.63,paint)
  wing.cyl(0,4.03,-.25,.064,2.08,1.07,slate,8,0,0,pi/8)
  for(const k of sides){
    wing.box(k*1.056,1.64,.94,.29,3.52,.299,stone)
    wing.box(k*1.056,3.19,.948,.43,.277,.446,cream)
  }
  const side=face(wing,wing.w/2,-5.35,pi/2)
  for(let i=-1;i<=1;i++)opening(side,3.27*i,1.89,2.12,1.69,3)
}

// St Frideswide's Terrace (c.1873), nos 3–15 and Bridge House, formerly
// T. H. Kingerlee's home. Oxford Heritage Walks IV pp 13–14. The later
// newsagent and hotel names are omitted. Street bays and gabled attic
// windows measured from Earth, rear additions and paint are conjectural.
// Kelly 1911 p 228 (Leicester 51933) lists the grocer and post
// office at 3. July 2022 panorama from -627.60,263.30 shows basement
// sashes below the canted parlours, then two flat pairs under the rake.
function frideswideTerrace(prefix){
  const street=run(-603.5,277.3,-642,281),w=street.w/7,d=10.7
  const source='OS 25-inch SP 503 062. Kelly 1911 p 228. Oxford Heritage Walks IV pp 13–14. Street View July 2022.'
  const inferred='Basement levels, original door colours, kitchen openings and shop case.'
  const light=(f,id,x,y,width,height,lights=2)=>f.opening({id,x,y,width,height,lights,kind:'sash',rows:2})
  for(let i=0;i<7;i++){
    const f=face(street,(i-3)*w,0)
    f.w=w
    const h=i===0?8.99:8.41,c=i>3?'#b29e7d':i===0?'#d3c39d':'#a57a57'
    const wall=material('brick',c)
    const {front,rear,ends}=streetRange({id:prefix+(3+2*i),period:1914,source,inferred,
      depth:d,eaves:h,storeys:3,wall,gableEnds:i===0?[-1]:undefined,frontDepth:.34,
      roof:{type:'pitched',rise:i===0?3.29:3.65,cover:slate}},f)
    if(i===0){
      front.shop({id:'post-office',entry:1,width:w-.12,trade:'jars',lights:3,tint:'#303c44'})
      for(const y of [4.87,7.44])for(const j of sides)light(front,'light-'+y+j,j*1.28,y,1.16,1.61)
      for(const y of [1.76,4.87,7.44])for(const j of sides)light(ends[-1],'return-'+y+j,j*2.74,y,1.29,1.51)
    }else{
      const k=i%2===0?1:-1,x=.81*k,entry=-k*1.66
      const sill=gradedSill(f,entry,1.16,1.32)
      front.door({id:'raised-door',x:entry,z:-.232,width:1.072,sill,height:2.127,fanlight:'round',
        fanHeight:.513,paint:k>0?oak:'#33443d',trim:cream})
      arch(f,entry,sill+2.13,.637,.584,.129,.16,stone)
      const step=(sill-groundLevel(f,entry,2.49))/8
      for(let j=0;j<8;j++){
        const top=sill-j*step-.021
        f.box(entry,top/2-.27,.027+j*.299,1.273,top+.54,j?.316:.562,stone)
      }
      f.block(entry,1.132,1.31,2.264,false)
      const bars=retain(f,'raised-stair')
      for(const side of sides){
        const a=entry+side*.655
        bars.beam(a,sill+.823,.082,a,sill+.823-7*step,2.19,.055,iron)
        for(let j=0;j<=7;j++)bars.box(a,sill+.38-j*step,.082+j*.299,.039,.889,.038,iron)
      }
      f.box(entry,groundLevel(f,entry,4)-.087,3.946,1.35,.266,3.359,'#a28d78')
      front.aperture({x,width:3.04,base:-.495,top:4.165,part:'parlour'})
      front.bay({id:'parlour',x,width:3.04,frontWidth:2.1,projection:1.09,lights:2,columns:1,base:-.495,
        top:4.165,plinth:c,surround:cream,trim:cream,tiers:[{y:.793,height:1.02},{y:2.91,height:1.906}],
        courses:[1.584],roof:{out:.093,y:4.21,ridge:[[-.81,4.639,0],[.81,4.639,0]],colour:slate}})
      f.block(x,.545,3.04,1.09,false)
      light(front,'landing',entry,5.338,1.022,1.715)
      for(const y of [5.43,7.54]){
        for(const j of sides)light(front,'pair-'+y+j,x+j*.592,y,1.02,y>6?1.376:1.633,1)
        f.box(x,y+(y>6?.78:.916),.038,2.562,.173,.139,stone)
      }
      const gable=crossGable(front,'attic',{x,width:3.736,eaves:h,rise:2.15,depth:3.31,wall,cover:slate,coping:cream})
      gable.box(0,h+.853,.055,.311,.431,.127,stone)
      if(i%2)stack(f,w/2-.36,h+3.69,-5.34,5,brick)
      const edge=face(f,x,5.63),rail=retain(edge,'forecourt')
      const y=groundLevel(f,x,5.63)
      edge.box(0,y+.28,0,3.47,.944,.326,wall)
      edge.box(0,y+.78,0,3.58,.154,.414,cream)
      edge.block(0,0,3.47,.311,false)
      for(let j=-9;j<=9;j++)rail.box(j*.172,y+1.09,0,.035,.647,.039,iron)
      rail.box(0,y+1.29,0,3.42,.051,.067,iron)
      for(const j of sides)edge.box(j*1.718,y+.513,0,.342,1.51,.352,stone)
      f.cyl(k*(w/2-.179),h/2,.118,.051,.054,h,iron,7)
    }
    for(const y of [1.86,4.77,7.51])for(const j of sides)light(rear,'back-'+y+j,j*1.23,y,1.18,1.42)
    for(const z of [.12,-d-.12])f.box(0,h-.043,z,w,.126,.172,iron)
    const end=10.58
    f.box(-w/2,.382,-d-end/2,.153,1.63,end,'#735441')
    f.block(-w/2,-d-end/2,.153,end,false)
    f.box(0,.393,-d-end,w,1.674,.145,wall)
    f.block(0,-d-end,w,.145,false)
  }
}

function bridgeHouse(id){
  // Detached western house, with a projecting pair of gabled end bays.
  const house=run(-642.84,282.96,-659.7,284.31)
  const {model,front,rear,ends}=streetRange({id,period:1914,
    source:'Oxford Heritage Walks IV pp 13–14. OS SP 503 062.',inferred:'Bay sections and rear joinery.',
    depth:10.25,storeys:3,eaves:8.67,wall:material('brick','#ab825f'),gableEnds:sides,
    roof:{type:'pitched',rise:3.61,cover:slate}},house)
  for(const k of sides){
    const g=face(house,k*5.64,1.14),brickwork=material('brick','#a57852')
    // Only the first 1.14 m projects. The gabled roof continues back
    // to the main pitch, with no second solid shell inside the house.
    const wing=projection(model,'wing-'+k,g,{width:5.64,base:-1.12,top:8.91,depth:1.14,wall:brickwork})
    g.block(0,-.57,5.64,1.14)
    crossGable(wing,'rake',{x:0,width:5.74,depth:5.97,eaves:8.91,rise:3.34,wall:brickwork,cover:slate,coping:cream})
    wing.aperture({x:0,width:3.24,base:-.3,top:6.47,part:'bay'})
    wing.bay({id:'bay',x:0,width:3.24,projection:.937,frontWidth:2.316,base:-.3,top:6.47,
      lights:3,columns:1,tiers:[{y:1.87,height:2.04},{y:5.21,height:2.04}],courses:[3.226,3.831],surround:stone,trim:cream})
    g.block(0,.469,3.24,.937,false)
    wing.opening({id:'attic',x:0,y:8.107,width:2.01,height:1.478,kind:'sash',lights:2,rows:4})
    for(const y of [1.94,5.18,7.71])for(const j of sides)
      ends[k].opening({id:'end-'+y+j,x:2.46*j,y,width:1.37,height:1.66,kind:'sash',lights:3,rows:4})
    stack(house,k*7.14,12.38,-5.11,4,brick)
    for(const y of [1.87,5.13,7.74])for(let i=0;i<3;i++)
      rear.opening({id:'back-'+y+k+i,x:k*(1.26+i*2.5),y,width:1.41,height:1.62,kind:'sash',lights:2,rows:4})
  }
  front.door({id:'entrance',x:0,width:1.51,height:2.28,paired:true,fanlight:'square',fanHeight:.4})
  front.opening({id:'hall',x:0,y:5.05,width:2.44,height:1.91,kind:'sash',lights:3,rows:4})
  dormer(house,0,8.67,3.61,10.25)
  wall(-659.86,278.34,-652.42,277.83,.83)
  wall(-649.77,277.51,-643.27,276.67,.83)
}

export function osneyFrontages(s){
  electricWorks(s)
  kite()
  gatehouse()
  frideswideTerrace('botley-road/frideswide-')
  bridgeHouse('botley-road/bridge-house')
}
