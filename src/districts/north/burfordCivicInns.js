import {Color} from 'three'
import {traceryWindow} from '../../architecture/gothic/tracery.js'
import {facingDepth} from '../../core/facade.js'
import {retain,placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {archPath,section} from '../../architecture/profiles.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {face,run,groundLevel,gradedSill,pitch,stack,pi,sides,trim,oak,iron} from '../../architecture/range.js'
import {stoneRoof,darkRoof,ashlar,honey,green} from './burfordStone.js'
import {plot,light,entry,timberOriel,cornice,stoneChimney,shutter,lime,gold,clay,walling,render,lead,putty} from './burfordCivicDetail.js'

function order(f,path,profile,tint=ashlar){
  const draw=mouldings(f,380),colour=new Color(tint)
  section(path,profile,(...p)=>draw(colour,...p))
}

function finial(base,x,y,z){
  const f=retain(base,'finial')
  f.box(x,y+.048,z,.233,.111,.263,lime)
  f.cyl(x,y+.193,z,.114,.064,.214,honey,8)
  for(const k of sides)f.ball(x+k*.088,y+.308,z,.064,.091,.084,trim)
  f.ball(x,y+.376,z,.083,.143,.083,honey)
}

// The medieval openings on opposite walls are visible from the old
// coach road. NHLE 1224560 records the blocking and the lower Tudor head.
function recess(f,x,width,spring,rise,colour){
  const head=archPath(x,spring,width/2,rise,true,9)
  const path=[[x-width/2,-.135],...head,[x+width/2,-.135]]
  order(f,path,[[0,0],[.014,.048],[.061,.094],[.098,.111],[.132,.069],[.203,.088],[.209,0]],colour)
}

// Taunt POX0117546 (1890) and Gretton pl.IV show paired sashes
// above the arch, retained here. POX0189105 shows later remullioning.
// The inn had closed by c.1837. Keep the rendered shops separate.
export function george(s){
  const w=s.w,d=8.27,h=7.022,r=3.194,span=3.037
  const spec=plot(s,'george',d,h,r,gold,'Gretton IV, POX0117546, NHLE 1224560',
    'Shaft profiles, court openings, depth of blocked internal arches')
  const b=building(s,spec)
  const [f,g]=jointedPassage(b,s,{...spec,id:'passage',width:span,spring:2.911,rise:.601,projection:.087,
    ring:{band:.29,depth:.246,count:13,key:false,rows:8,base:-.347,joint:.008,arris:.009}})
  const arc=archPath(0,2.903,span/2+.305,.885,false,13)
  order(f,arc,[[0,.02],[0,.145],[.033,.205],[.091,.205],[.115,.132],[.176,.102],[.181,.022]])
  for(const k of sides){
    const x=k*(span/2+.261)
    f.box(x,2.886,.087,.553,.128,.288,lime)
    f.box(x,.299,.077,.536,.936,.236,gold)
    f.box(x,.768,.097,.556,.096,.273,lime)
    light(f,'sash-'+k,k*.621,5.074,1.097,1.831)
    f.box(k*1.237,5.065,.055,.085,2.026,.164,lime)
    finial(s,k*(w/2-.091),h+.143,.072)
  }
  cornice(f,0,6.197,.054,2.631,ashlar,.773)
  const attic=crossGable(f,'attic',{x:0,width:w,eaves:h,rise:r,depth:d,wall:gold,cover:stoneRoof,coping:trim})
  light(attic,'chamber',0,7.858,1.704,1.113,'square',3,4,{bars:0})
  cornice(attic,0,8.544,.055,1.963,trim,.66)
  order(f,[[-w/2,h],[0,h+r],[w/2,h]],[[0,.062],[0,.222],[.067,.222],[.118,.154],[.127,.026]],trim)
  finial(f,0,h+r+.064,.086)
  g.gable(0,h,-.084,.189,r,w,gold,pi/2)
  light(g,'cross',0,5.154,1.681,1.707,'casement',2,4)
  for(const k of sides){
    const q=b.elevation(k>0?'passage-left':'passage-right',face(s,-k*span/2,-d/2,k*pi/2),
      {base:-.71,width:d,top:2.911})
    recess(q,-.84,1.622,1.691,1.083,honey)
    if(k<0){
      recess(q,1.232,1.416,1.883,.357,ashlar)
      shutter(q,1.232,1.141,.036,1.321,2.004)
    }
  }
  // The tall rectangular flue is tied by two projecting bands. No pots.
  const stackX=-w/2+.405
  s.box(stackX,9.041,-1.837,.807,4.234,.774,walling)
  for(const y of [9.245,10.246,11.162])s.box(stackX,y,-1.837,.904,.123,.881,lime)
  georgeYard()
}

// OS SP2512, Old George Yard. Two long rows turn away from the
// axis of the coachway. The gate end of the north side is jettied.
// The narrow loggia behind it is only 2 ft 6 in deep (NHLE 1224562).
function georgeYard(){
  const q=run(-25896.086,-5683.021,-25873.09,-5678.18),d=4.843,h=5.148
  const {front:f,rear}=streetRange(plot(q,'george-9-11',d,h,2.901,walling,
    'NHLE 1224562, SP2511412185','Jetty extent, door levels and rear braces'),q)
  const end=q.w/2,start=-4.284,len=end-start,c=(end+start)/2
  const u=f.elevation('jetty',face(f,c,.373),{width:len,base:2.374,top:h,skin:true,wall:render})
  f.box(c,(h+2.374)/2,.105,len,h-2.374,.217,render)
  u.box(0,2.369,-.121,len,.186,.581,oak)
  cornice(u,0,2.528,.038,len,ashlar,.633)
  cornice(u,0,h-.037,.041,len,ashlar,.581)
  for(const [i,x] of [-3.383,-.112,2.381,5.727,9.657].entries()){
    light(u,'first-'+i,x-c,3.753,i===1?1.859:1.389,1.334,i===1||i===4?'square':'casement',2,4,{bars:0})
  }
  for(const x of [-10.7,-8.568,-6.122])light(f,'first-'+x,x,3.789,1.206,1.292,'casement',2)
  for(const x of [-10.735,-3.519,6.23])entry(f,'door-'+x,x,.947,oak,1.968)
  for(const x of [-8.855,-6.384,-1.487,-.431,2.953,4.031,8.728,9.797])
    light(f,'sash-'+x,x,1.469,.937,1.377,'sash',2)
  q.box(-3.677,6.799,-d/2,1.657,1.831,.887,lime)
  stack(q,-3.677,8.14,-d/2,3,'#9c6046')
  // The inner wall is the rear skin. Set the lean-to walk outside
  // the skin, with braces returning to the plate at each joint.
  rear.box(-c,2.474,.381,len,.133,.93,stoneRoof,0,0,.317)
  rear.box(-c,2.218,.777,len,.177,.157,oak)
  for(let i=0;i<7;i++){
    const x=-(start+len*i/6)
    rear.box(x,.876,.764,.144,2.639,.159,oak)
    if(i<6)rear.beam(x,1.691,.764,x-.545,2.197,.764,.103,oak)
    if(i>0)rear.beam(x,1.691,.764,x+.545,2.197,.764,.103,oak)
    if(i<6){
      const a=x-len/12
      light(rear,'gallery-'+i,a,3.796,1.314,1.334,'casement',2)
      if(i===1||i===4)entry(rear,'return-'+i,a,.832)
      else light(rear,'low-'+i,a,1.37,1.128,1.197,'casement',2)
    }
  }
  rear.obstacle(-c,.386,len,.863)

  const w=run(-25918.72,-5694.983,-25896.19,-5683.08)
  const {front:g,rear:v,ends}=streetRange({...plot(w,'george-4-8',3.451,4.793,2.846,walling,
    'NHLE 1224561, SP2508912186','Spacing of five openings and three doors, older casements'),gableEnds:[-1]},w)
  for(const [i,x] of [-10.903,-6.166,-1.397,3.481,9.56].entries()){
    light(g,'upper-'+i,x,3.713,1.227,1.196,'casement',2)
    light(g,'low-'+i,x+(i<3?.657:-.526),1.363,1.218,1.309,'casement',2)
    light(v,'rear-'+i,-x,3.696,i===4?3.17:1.101,1.241,'square',i===4?6:2)
  }
  for(const x of [-7.778,.929,7.026])entry(g,'door-'+x,x,.956,green,1.996)
  const x=-12.089
  g.box(x,1.109,.01,.958,2.287,.055,gold)
  order(g,archPath(x,2.218,.602,.218,false),[[0,.027],[0,.132],[.119,.147],[.136,.022]])
  for(const k of sides)ends[-1].beam(k*1.671,4.769,.047,k*.373,6.734,.047,.115,oak)
  for(const x of [-10.26,1.885,11.927])stack(w,x,7.056,-1.725,2,honey)

  // Opposite cottages. Set each run on its own falling sill.
  const south=run(-25875.05,-5672.696,-25897.159,-5678.329)
  const {front:a}=streetRange(plot(south,'george-south',4.112,4.612,2.336,gold,
    'SP2512, opposite Nos 9–11','Cottage partitions and doors inferred from mapped divisions',darkRoof),south)
  for(const [i,x] of [-10.038,-7.882,-3.052,2.714,7.102,9.744].entries()){
    light(a,'upper-'+i,x,3.588,i===1?1.644:1.139,1.11,'casement',i===1?3:2)
    light(a,'low-'+i,x,1.374,1.212,1.25,'casement',2)
  }
  for(const x of [-5.23,-.35,5.133])entry(a,'door-'+x,x,.906,oak,2.005)
  for(const x of [-6.344,4.179])stack(south,x,6.568,-2.24,2,honey)
  const west=run(-25897.229,-5678.371,-25919.533,-5689.511)
  const {front:m}=streetRange(plot(west,'george-west',4.507,4.096,2.624,walling,
    'OS 25-inch Old George Yard','End stores, cottages and former stable use inferred'),west)
  for(const x of [-8.943,-4.848,1.44,6.433,10.823]){
    light(m,'loft-'+x,x,3.19,1.004,1.028,'casement',2)
    if(x<0)entry(m,'doors-'+x,x,2.396,oak,2.427,{paired:true,kind:'boarded'})
    else light(m,'yard-'+x,x,1.394,1.262,1.172,'casement',2)
  }
  entry(m,'end-door',4.028,1,green)
  stack(west,8.033,6.201,-2.24,2,honey)
}
// The Bull, exposed brick and stone before the 1982 fire. Taunt
// POX0117545: suspended lantern, hood brackets and narrow three-light
// ground sashes. Gretton XIII gives the punched parapet panels, aprons,
// double keys and square coachway. Door position on the far right NHLE.
function flatHead(f,x,y,w){
  const {block}=stoneBed(f)
  for(let j=-3;j<=3;j++){
    function joint(i,rise){
      const dx=(w+.188)*i/7,top=y+rise
      return [x+dx*(1+rise*.482),top]
    }
    const height=j?.324:.381
    const bed=[joint(j-.484,0),joint(j+.484,0),joint(j+.484,height),joint(j-.484,height)]
    const finish=j===0||Math.abs(j)===3?material('ashlar',trim):material('brick','#934e3e')
    block(bed,j===0?.113:.074,.126,finish,.007)
  }
}

function coachHood(f,x,y,w){
  f.part('hood',{kind:'hood',x,y,width:w,height:.214,projection:1.351})
  f.box(x,y,.627,w,.137,1.493,oak)
  f.box(x,y+.079,.631,w+.097,.065,1.547,lead)
  cornice(f,x,y+.019,1.333,w-.143,putty,.645)
  for(const k of sides){
    const a=x+k*(w/2-.33)
    f.box(a,y-.208,.562,.172,.173,1.247,putty)
    f.beam(a,y-.984,.029,a,y-.229,.956,.148,putty)
    f.box(a,y-.661,.082,.2,.998,.182,putty)
    f.box(x+k*.116,y-.267,.042,.186,.407,.244,lime,0,k*.104)
  }
  const p=retain(f,'hood')
  p.box(x,y-.189,1.141,.039,.376,.039,iron)
  p.cyl(x,y-.351,1.141,.041,.274,.138,iron,4)
  p.cyl(x,y-.631,1.141,.238,.146,.418,'#ddcda3',4)
  p.cyl(x,y-.869,1.141,.19,.039,.098,iron,4)
  for(const k of sides)for(const [h,u] of [[.412,.169],[.836,.114]]){
    p.box(x,y-h,1.141+k*u,2*u+.031,.034,.035,iron)
    p.box(x+k*u,y-h,1.141,.035,.034,2*u+.031,iron)
  }
  for(const k of sides)for(const l of sides)p.beam(x+k*.169,y-.416,1.141+l*.169,
    x+k*.114,y-.839,1.141+l*.114,.025,iron)
}

// Square-headed passages. Keep just the cheeks down to ground and
// carry the passage station through to the opposite face.
function carriage(s,spec,x,span,soffit,ground,entrance=false){
  const b=building(s,spec),{depth:d,eaves:h,wall}=spec
  const half=s.w/2,d0=d-2*facingDepth
  s.box(0,(h+soffit)/2,-d/2,s.w,h-soffit,d0,wall)
  const f=b.elevation('front',s,{base:soffit,skin:true})
  const v=b.elevation('court',face(s,0,-d,pi),{base:soffit,skin:true})
  const cheeks=[]
  for(const k of sides){
    const a=x+k*span/2,width=half-k*a,u=a+k*width/2
    const nib=k>0&&entrance?facingDepth:0
    s.box(u+nib/2,(soffit-1.398)/2,-d/2,width-nib,soffit+1.398,d0,ground)
    s.block(u,-d/2,width,d)
    const opt={base:-1.398,top:soffit,width,skin:true,wall:ground}
    const outer=b.elevation(k<0?'near':'far',face(s,u,0),opt)
    const inner=b.elevation(k<0?'near-rear':'far-rear',face(s,u,-d,pi),opt)
    cheeks.push({outer,inner,u,width})
  }
  const p={kind:'passage',x,y:soffit/2,width:span,height:soffit,depth:d}
  f.part('entry',p)
  v.part('exit',{...p,x:-x})
  for(const t of [.049,.31,.73,.951])s.box(x,soffit-.035,-t*d,span,.119,.18,oak)
  return {f,v,cheeks}
}

export function bull(s){
  const w=s.w,d=8.227,h=9.355,soffit=3.263,x=-w/2+2.159
  const spec=plot(s,'bull',d,h,1.394,clay,'Gretton XIII, Taunt POX0117545, NHLE 1223880',
    'Raised break and entrance, blue brick distribution and roof behind parapet')
  const {f,v,cheeks}=carriage(s,spec,x,3.167,soffit,lime,true)
  const {outer,inner,u,width}=cheeks[1]
  pitch(s,0,h,-d/2,w-.082,d-.739,1.394,stoneRoof,gold)
  f.box(0,9.932,-.164,w,1.164,.334,clay)
  f.box(0,10.542,-.144,w+.16,.143,.589,lime)
  for(const [i,a] of [-3.538,-1.188,1.223,3.595].entries()){
    for(const [j,y] of [4.915,7.739].entries()){
      light(f,'room-'+j+'-'+i,a,y,1.211,1.826)
      flatHead(f,a,y+.918,1.211)
      f.box(a,y-.962,.079,1.543,.113,.286,lime)
      for(const k of sides){
        f.box(a+k*.67,y,.011,.114,1.832,.053,material('brick','#884638'))
        if(j)f.box(a+k*.641,y-1.235,.07,.191,.27,.191,lime)
      }
      if(j)f.box(a,y-1.121,.073,1.491,.238,.201,lime)
      light(v,'court-'+j+'-'+i,-a,y,1.146,1.455,'sash',2)
    }
    f.box(a,9.919,.026,1.386,.337,.098,gold)
    for(const k of sides)f.box(a+k*.718,9.919,.079,.057,.462,.147,lime)
    for(const k of sides)f.box(a,9.919+k*.204,.079,1.491,.07,.146,lime)
  }
  for(const k of sides){
    const a=k*(w/2-.551)
    f.box(a,6.179,.061,.572,5.788,.327,lime)
    for(const y of [3.566,8.839])cornice(f,a,y,.229,.569,trim,.644)
    f.box(a,9.832,.091,.631,.902,.276,lime)
    for(let j=-2;j<=2;j++)f.ball(a+j*.101,8.98,.239,.047,.074,.063,trim)
    f.box(a,9.136,.182,.84,.187,.428,lime)
    f.box(a,3.653,.196,.76,.381,.382,lime)
    stoneChimney(s,k*(w/2-.48),10.817,-3.906,.792,.744)
  }
  cornice(f,0,9.444,.269,w+.025,trim,1.67)
  // The two uphill windows and the outer door stand proud of the first.
  light(outer,'bar',-1.157-u,1.819,1.071,1.943)
  const a=.053,l=width/2+u-a,b=outer.elevation('break',face(s,a+l/2,.263),
    {base:-1.185,top:soffit,width:l,skin:true,wall:lime})
  s.box(a+l/2,1.039,.052,l,4.421,.106,lime)
  s.obstacle(a+l/2,.128,l,.261)
  for(const station of [1.136,3.369]){
    const dx=station-a-l/2
    light(b,'room-'+station,dx,1.935,1.091,1.817)
    b.box(dx,2.966,.068,.211,.236,.157,trim)
  }
  entry(b,'hotel',5.122-a-l/2,1.021,oak,2.103,{fanlight:'square',fanHeight:.311})
  for(const k of sides)light(inner,'tap-'+k,k*1.961,1.598,1.256,1.541)
  const lane=f.elevation('coachway',face(s,x+1.5835,-d/2,-pi/2),
    {width:d-2*facingDepth,base:-1.398,top:soffit,wall:gold,skin:true})
  lane.door({id:'side',x:.551,width:1.116,sill:gradedSill(lane,.551,1.116),height:2.171,
    paint:green,kind:'glazed',fanlight:'square',fanHeight:.381})
  coachHood(f,x,soffit+.027,4.123)
  f.box(0,3.369,.12,w+.059,.193,.71,lime)
  f.sign('BULL HOTEL',1.105,3.156,.478,2.267,.413,green,putty)
  bullCourt()
}

function bullCourt(){
  // OS 25-inch SP2512, C17 gallery behind timber frame, transverse
  // carriageway and stable wing (NHLE 1223880). Follow the little
  // kink in the alley clear through both gates.
  const q=run(-25834.48,-5653.549,-25838.71,-5653.404)
  const {front:g}=streetRange(plot(q,'bull-gallery',7.047,5.807,2.319,render,
    'NHLE 1223880 rear wing','Return of gallery and infill dates'),q)
  for(const x of [-1.978,0,1.978]){
    g.box(x,4.01,.043,.142,3.116,.174,oak)
    if(x)light(g,'cross-'+x,x/2,4.26,1.551,1.698,'casement',2,4)
  }
  for(const y of [2.638,5.471])g.box(0,y,.068,g.w,.169,.188,oak)
  entry(g,'gallery-door',-1.131,1.141,oak)
  light(g,'service',.845,1.374,1.484,1.414,'casement',2)
  const cross=run(-25834.197,-5659.122,-25834.367,-5647.417)
  const h=5.762,d=4.257
  const spec=plot(cross,'bull-cross',d,h,2.347,walling,'NHLE 1223880 cross building','Alley width, frame position')
  const {f,v,cheeks}=carriage(cross,spec,-3.563,3.011,2.975,walling)
  pitch(cross,0,h,-d/2,cross.w,d,2.347,darkRoof,walling)
  for(const x of [-3.468,-.62,3.598]){
    light(f,'loft-'+x,x,4.313,1.416,1.431,'casement',2)
    light(v,'groom-'+x,-x,4.212,1.311,1.213,'casement',2)
  }
  const {inner,u}=cheeks[1]
  entry(inner,'stable-door',u-1.025,1.306,green,2.16,{kind:'boarded'})
  light(inner,'stable',u-4.067,1.469,1.592,1.244,'casement',3)
  // Hay doors above the stalls. Keep the passage open at the east end.
  const stable=run(-25815.61,-5653.36,-25829.946,-5654.33)
  const {front:t,ends}=streetRange({...plot(stable,'bull-stables',6.488,5.193,2.689,walling,
    'NHLE 1223880 C19 stables','Stall rhythm and hayloft lifting beam'),gableEnds:[1]},stable)
  for(const x of [-5.666,-2.143,1.98,5.422]){
    entry(t,'stall-'+x,x,1.723,green,2.493,{kind:'boarded',paired:true})
    if(x===-2.143){
      t.door({id:'hay',x,width:1.443,height:1.701,sill:3.146,paired:true,paint:oak,kind:'boarded'})
      t.box(x,5.02,.576,.161,.188,1.66,oak)
      t.beam(x,4.711,.071,x,4.948,.828,.114,oak)
      t.cyl(x,4.93,1.275,.057,.057,.197,iron,8)
    }else light(t,'stable-'+x,x,3.924,1.242,1.132,'casement',2,3)
  }
  for(const x of [-3.906,-.041,3.64])light(t,'vent-'+x,x,2.026,.94,.698,'fixed',3,2)
  light(ends[1],'gable-light',0,4.996,1.646,1.494,'casement',2,3)
}

// 111–113. POX0117541 and POX0117543, Gretton IX, AR LI p.87.
// Sash pair, narrow wicket, butcher's stall, plank door, glazed
// entrance, broad right-hand case. The pentice runs level above the
// raised threshold at the uphill end. Leave the name off: different
// proprietors in the two sets of plates.
function stalls(f){
  const w=f.w,h=2.661,y=3.455,z=1.354,paint='#96826a'
  f.part('pentice',{kind:'pentice',x:0,y:(h+y)/2,width:w,height:y-h,projection:z})
  f.box(0,(y+h)/2,z/2,w+.063,.121,Math.hypot(y-h,z)+.19,stoneRoof,0,0,Math.atan2(y-h,z))
  f.box(0,h-.036,z+.054,w+.075,.085,.128,lead)
  f.box(0,h-.12,.519,w,.172,1.188,paint)
  for(const k of sides){
    const u=face(f,k*(w/2-.067),.598,k*pi/2)
    u.box(0,.874,-.046,1.207,3.534,.149,render)
    u.gable(0,h,-.036,.124,.763,2.116,render,pi/2)
  }
  // Individually staged bases meet the pavement, while the head runs
  // unbroken through the darker recesses and the counter.
  const north=f.elevation('screen',face(f,-4.41,1.119),{width:2.36,base:-1.094,top:h,skin:true,wall:render})
  f.box(-4.41,.661,.464,2.363,3.543,.958,render)
  f.obstacle(-4.41,.53,2.386,1.138)
  for(const k of sides)light(north,'butchers-'+k,k*.553,1.58,.974,1.628,'sash',3)
  for(let i=-2;i<=2;i++)north.box(i*.428,.303,.021,.371,.734,.047,paint)
  const gate=-2.796,sill=entry(f,'wicket',gate,.801,oak,2.185,{kind:'glazed'})
  const q=retain(f,'pentice')
  for(let i=-4;i<=4;i++)q.box(gate+i*.098,sill+.42,.913,.034,.889,.047,oak)
  for(const a of [.058,.848])q.box(gate,sill+a,.913,.875,.056,.054,oak)
  q.obstacle(gate,.921,.901,.112)
  const shop=face(f,-1.146,.504)
  shop.box(0,.123,.244,2.326,1.246,.684,gold)
  shop.box(0,.711,.314,2.411,.108,.791,paint)
  shop.box(0,1.602,-.455,2.444,1.861,.124,'#393129')
  shop.obstacle(0,.021,2.347,1.147)
  for(let i=0;i<5;i++){
    const x=(i-2)*.449
    shop.box(x,.337,.566,.387,.581,.068,paint)
    if(i<4)shop.box(x+.224,1.426,.568,.04,1.367,.061,iron)
  }
  for(const k of sides)shop.box(k*1.125,1.638,.579,.098,1.808,.154,paint)
  // Low sliding screen, open strip and hanging bar above.
  shop.box(0,1.278,.512,2.197,1.019,.041,{inset:'#635e51'})
  shop.box(0,1.828,.553,2.291,.064,.079,paint)
  q.box(-1.152,2.336,.792,2.31,.038,.04,iron)
  for(const i of [-3,-2,1,3]){
    const x=-1.152+i*.296
    q.box(x,2.213,.796,.016,.237,.016,iron)
    q.beam(x,2.098,.796,x+.046,2.048,.796,.02,iron)
    q.beam(x+.046,2.048,.796,x+.094,2.127,.796,.021,iron)
  }
  // The plain door almost touches the glazed shop entry in plan.
  const middle=f.elevation('boarded',face(f,.566,1.022),{width:1.188,base:-.663,top:h,skin:true,wall:render})
  f.box(.566,.998,.427,1.188,3.322,.867,render)
  f.obstacle(.566,.511,1.188,1.022)
  entry(middle,'house',0,.936,oak,2.189,{kind:'boarded'})
  const start=2.244,end=w/2-.081,centre=(start+end)/2
  const level=gradedSill(f,1.731,.946,.037,.829)
  entry(f,'case-door',1.71,.908,green,2.132,{kind:'glazed',sill:level})
  const display=placed(f,centre,.481,0,level-.081)
  const width=end-start
  f.part('case',{kind:'display',x:centre,y:1.495,width,height:2.509,projection:1.116})
  display.box(0,.081,.149,width,1.013,.879,lime)
  display.box(0,.607,.251,width+.042,.117,.845,paint)
  display.obstacle(0,.042,width,1.132)
  display.box(0,1.426,.06,width,1.879,.068,'#342d27')
  const caseWidth=width-.137,plinth=face(display,0,.709)
  for(let i=0;i<=4;i++)display.box(caseWidth*(i/4-.5),1.39,.607,.058,1.61,.088,paint)
  for(let j=0;j<2;j++){
    display.box(0,.668+j*.632,.342,caseWidth,.049,.456,oak)
    const n=j?4:5
    for(let i=0;i<n;i++)goods(display,(i-(n-1)/2)*(j?.672:.562),.704+j*.632,i,j,{trade:'boots'})
  }
  // Cut the reflected sheet to the shorter uphill case. The remaining
  // thickness is finished against the boarded soffit of the pentice.
  for(const [x,y] of [[-1.066,1.914],[.027,1.342],[.803,1.896]])
    display.box(x,y,.548,.211,.144,.016,putty,0,.131)
  clearPane(plinth,0,1.401,caseWidth,1.401)
  display.box(0,2.134,.296,width,.134,.781,paint)
  f.box(-.942,3.039,1.291,4.211,.472,.097,putty)
  for(const k of sides){
    f.box(-.942,3.039+k*.232,1.294,4.298,.057,.199,oak)
    f.box(-.942+k*1.779,3.056,1.013,.082,.067,.603,iron)
  }
  f.sign('FAMILY   BUTCHER',-.942,3.039,1.346,3.913,.347,putty,'#634831')
}

// NHLE 1224037, rear wing. The cove runs from the five-light timber
// front onto the stonework. The C15 trefoil breaks it above the blocked
// doorway. Keep the ridge and the surveyed opening. Infer the lighter
// pitch over the jetty and the section of the lime cove from that head.
const cove=stockSection('burford-oriel-cove',[
  [-.5,-.5],[.018,-.5],[.043,-.438],[.05,-.36],[.077,-.216],
  [.135,-.079],[.217,.026],[.344,.112],[.465,.163],[.465,.218],
  [.5,.218],[.5,.324],[-.5,.5]
])(render)
function orielCover(f,{width,depth,eaves,rise,colour}){
  const half=width/2+.061,mid=-depth/2,y=eaves+.122,reach=.41
  const edge=(z,h)=>[[-half,h,z],[half,h,z]]
  const rear=edge(-depth-.116,y-.116*rise/(-mid)),ridge=edge(mid,y+rise)
  const plate=edge(0,y),tail=edge(reach,y-.208)
  roofPlanes(f,{colour,thickness:.124,seams:j=>j.kind==='ridge',faces:[
    [...rear,ridge[1],ridge[0]],[...ridge,plate[1],plate[0]],[...plate,tail[1],tail[0]]
  ]})
  f.gable(-width/2+.08,eaves,mid,.16,rise,depth,walling)
  f.box(0,eaves-.093,-depth-.042,width+.146,.184,.162,lime)
}

function orielYard(){
  const e=run(-25845.265,-5628.891,-25815.55,-5617.435)
  const h=5.389,axis=1.433
  const {front:f,ends}=streetRange({...plot(e,'oriel-north',3.694,h,7.219-h,walling,
    'NHLE 1224037, north wing','Timber and stone depths, cove, eaves level and blocked door position'),
    gableEnds:[1],eavesTrim:false},e,orielCover)
  const jetty=f.elevation('frame',face(f,-9.182,.152),{width:13.421,base:2.489,top:4.878,skin:true,wall:render})
  light(jetty,'pair',-4.539,3.895,1.018,1.407,'casement',2,4,{trim:oak})
  for(let i=-2;i<=2;i++)
    light(jetty,'wood-'+i,1.961+.509*i,3.895,.459,1.407,'segmental',1,4,{trim:oak,rise:.202,bars:0})
  for(const x of [-14.803,-9.763,-5.089,6.117,11.41]){
    light(f,'stone-'+x,x,1.398,1.484,1.298,'square',2,4,{bars:0})
    if(x>0)light(f,'rear-'+x,x,3.722,1.372,1.251,'casement',2)
  }
  entry(f,'service',-12.236,.958,oak)
  entry(f,'wing',-3.188,.971,green)
  f.box(1.433,1.007,.024,1.174,2.442,.109,gold)
  cornice(f,1.433,2.358,.061,1.512,trim,.627)
  traceryWindow(f,{id:'trefoil',x:axis,sill:3.224,width:.935,height:1.863,rise:.552,
    jamb:.073,design:{rise:.489,cusps:3},pitch:.21,stone:ashlar})
  for(const k of sides){
    const start=axis+k*.581,end=k*f.w/2
    f.box((start+end)/2,5.116,.156,Math.abs(end-start),.501,.353,cove)
  }
  f.box(axis,5.246,.147,1.162,.068,.364,render)
  const r=ends[1]
  light(r,'four',0,1.534,2.691,1.596,'square',4,5,{bars:0})
  cornice(r,0,2.457,.077,3.009,ashlar,.721)
  for(const k of sides)light(r,'sash-'+k,k*.579,3.967,1.058,1.763)
  order(r,archPath(0,4.746,1.227,.833,true),[[0,.035],[0,.108],[.153,.115],[.16,-.035]])
  finial(r,0,7.284,.029)
  const south=run(-25835.86,-5621.569,-25846.227,-5625.631)
  const {front:p}=streetRange(plot(south,'oriel-south',3.751,4.856,2.339,walling,
    'NHLE 1224037','South wing sash set-out and roof pitch'),south)
  for(const x of [-3.296,-.567,3.057])light(p,'window-'+x,x,1.451,1.412,1.272,'square',2)
  for(const x of [-2.647,1.968])light(p,'upper-'+x,x,3.712,1.611,1.315,'casement',3)
  entry(p,'end',-1.982,.916)
}

export function oriels(s){
  const d=7.29,h=5.739,w=s.w,r=3.369,u=w/3
  const spec=plot(s,'oriels',d,h,r,render,'Gretton IX, Taunt POX0117541, POX0117543 and AR LI p.87, NHLE 1224037',
    'Bargeboard cuts, boots and tickets in right case after AR p.87, shop finishes and counter depth')
  const b=building(s,spec),f=b.elevation('front',s,{base:-1.264,skin:true})
  s.box(0,(h-1.264)/2,-d/2,w,h+1.264,d-2*facingDepth,render)
  s.block(0,-d/2,w,d)
  const rear=b.elevation('rear',face(s,0,-d,pi),{base:-1.264,skin:true})
  light(rear,'court',0,4.244,1.343,1.468,'casement',2)
  entry(rear,'court-door',-.37,1.026)
  const wings=[{width:w,depth:d,y:h,z:-d/2,rise:r}],board=retain(f,'bargeboards')
  for(const k of sides)s.gable(k*(w/2-.088),h,-d/2,.172,r,d,render)
  for(const [i,rise] of [2.371,2.46,2.398].entries()){
    const x=(i-1)*u
    f.gable(x,h,-.067,.156,rise,u,render,pi/2)
    wings.push({width:d/2+.177,depth:u,x,y:h,z:-d/4+.0885,rise,yaw:pi/2})
    timberOriel(f,'oriel-'+i,x,4.612,2.642,1.587,.489,'casement',true)
    f.box(x,4.652,.485,2.177,.074,.116,oak)
    for(const k of sides){
      const length=Math.hypot(u/2,rise),angle=Math.atan2(rise,-k*u/2)
      f.beam(x+k*u/2,h,.151,x,h+rise,.151,.146,oak)
      // The outer boards are cut in short cusped lengths. Keep
      // the thin arris instead of a second heavy beam.
      if(i===2)continue
      for(let j=0;j<9;j++){
        const point=t=>[x+k*u/2+length*t*Math.cos(angle)+k*.062*Math.sin(angle),
          h+length*t*Math.sin(angle)-.061,.199]
        const a=point((j+.05)/9),mid=point((j+.5)/9),c=point((j+.95)/9)
        mid[0]-=k*.086
        mid[1]-=.063
        board.beam(...a,...mid,.042,'#8d7556')
        board.beam(...mid,...c,.042,'#8d7556')
      }
    }
    finial(f,x,h+rise-.035,.126)
  }
  const chimney=roofStack(f,{x:-w/2+.48,z:-3.75,width:.731,depth:.59,base:7.263,shoulder:8.011,sill:8.599,
    top:10.072,flues:1,colour:new Color('#904d3e'),pots:false})
  roofPlanes(f,{wings,colour:stoneRoof,thickness:.084,openings:[chimney]})
  stalls(f)
  orielYard()
}
