// The shops framing the Golden Cross in early 1907. Taunt POX0104085
// before clearance, POX0089613 with the blind down, and Minn in Pantin
// pl V B with the same cases stripped. Keep the tailor's central lobby,
// the lower, unequal toy cases, and the four lettered blinds over the
// dining room's short window. The panes turn into THREE separate doors.
// Colours, shelving, labels in shadow and individual goods inferred.
import {behindLobby} from './goldenRooms.js'
import {carving} from '../../architecture/ornament/relief.js'
import {placed} from '../../core/placement.js'
import {lettering} from './goldenLettering.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {bracket,scroll,collar,ironBar} from '../../architecture/craft/wrought.js'
import {revolve,samples,loft} from '../../architecture/geometry/surfaces.js'
import {coat,hat,parcels} from '../../architecture/drapery.js'
import {clothRolls,hangingSample} from '../../architecture/shopDisplays.js'
import {bottle,china,dressPlate} from '../../architecture/shopVessels.js'
import {roast,links} from '../../architecture/foodDisplay.js'

const stone=material('ashlar','#cbbda3'),ivory=material('paint','#e0d6bb')
const oak=material('wood','#4d3427'),walnut=material('wood','#382822'),edge=material('wood','#79553d')
const brass=material('brass','#b69250'),iron=material('iron','#343633'),slate=material('slate','#5d5c58')
const navy='#293334',gilt='#ebd295',wine='#5f2d30',putty='#e3d5b9'
const mould=profile(-.011).projection(.041).astragal(.011).fillet(.013)
  .ovolo(.024,.029).fillet(.017).projection(.022).drip(.018,.009).fillet(.026).weather(.11,.024).points
const bead=profile(-.011).projection(.019).fillet(.011).astragal(.006).fillet(.008).points

function rail(p,w,y,z,colour,section=mould){
  runMoulding(p,{path:[[-w/2,y,z],[w/2,y,z]],colour,section})
}

function screw(p,x,y,z,c=brass,r=.005){
  p.cyl(x,y,z,r,r*1.11,.005,c,12,0,pi/2)
  p.box(x,y,z+.002,r*1.41,.0015,.003,iron,0,.61)
}

// Two split collars clamped against a shelf. The little table under
// the horn is interrupted at the front so the back has its own rail.
function collarShelf(p,x,y,z){
  revolve(p,brass,[[-.083,.017],[-.08,.023],[-.076,.023],[-.074,.021],
    [-.054,.025],[-.048,.034],[-.044,.034],[-.04,.014],[.002,.014],
    [.003,.028],[.007,.028],[.012,.019],[.017,.018]].map(([h,r])=>[y+h,r]),
    {x,z,steps:16,caps:true,range:95})
  p.box(x,y-.064,z+.022,.018,.023,.011,brass)
  screw(p,x,y-.064,z+.028,iron)
}

// A folded ticket with a pin, rule and border. No prices can be read
// in Taunt's picture. Put a few forward, against the labels on the rolls.
function ticket(p,x,y,z,w,h,colour){
  p.box(x,y,z,w,h,.005,colour)
  for(const k of sides){
    p.box(x+k*(w/2-.005),y,z+.003,.002,h-.008,.001,wine)
    p.box(x,y+k*(h/2-.005),z+.003,w-.008,.002,.001,wine)
    p.box(x,y+k*h*.108,z+.003,w*(k<0?.43:.67),.005,.002,navy)
  }
  screw(p,x,y+h/2-.009,z+.003,brass,.003)
}

function lobby(f,g,x,offset,width,depth,top,id,colour,w,room){
  const p=face(f,x,0)
  const y=Math.max(.138,groundLevel(p,0,.143)+.123)
  behindLobby(g,x+offset,width,y,top,id,colour,offset,w,room)
  const d=depth+.332
  p.box(0,y-.25,.332-d/2,width,.461,d,slate)
  const n=Math.round(width/.126),m=Math.round(d/.126)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    p.box(width*((i+.5)/n-.5),y-.01,.332-d*(j+.5)/m,width/n-.003,.019,d/m-.003,(i+j)%2?stone:slate)
  p.box(0,y-.007,.329,width,.018,.031,brass)
  for(const k of sides){
    const u=k*(width/2-.024)
    p.box(u,top/2,-depth+.035,.042,top,.111,colour)
    p.box(u-k*.018,top/2,-depth+.092,.016,top,.018,brass)
    for(const h of [.237,1.272,top-.23])screw(p,u-k*.018,h,-depth+.103)
    p.box(u-k*.047,top-.014,-depth/2,.038,.036,depth,brass)
  }
  for(let i=-3;i<=3;i++)
    p.box(i*width/7,top+.007,-depth/2,width/7-.002,.027,depth+.055,ivory)
  p.cyl(0,top-.017,-.696,.084,.081,.023,brass,20)
  p.cyl(0,top-.052,-.696,.046,.022,.123,iron,14)
  p.ball(0,top-.197,-.696,.091,.114,.091,{gas:'#ede0b5'})
}

function plate(p,width,sill,top,wood,front=true){
  const h=top-sill,y=sill+h/2
  clearPane(face(p,0,.13),0,y,width-.039,h)
  for(const k of sides){
    const x=k*(width/2-.022)
    p.box(x,y,0,.044,h,.082,wood)
    p.box(x-k*.018,y,.041,.011,h,.016,brass)
    p.box(x+k*.01,y,.047,.017,h,.017,wood)
    for(let j=0;j<4;j++)screw(p,x-k*.018,sill+.092+j*(h-.184)/3,.05,brass,.003)
    for(const u of [sill+.035,top-.035]){
      p.box(x,u,.054,.045,.065,.013,brass)
      screw(p,x,u,.062)
    }
  }
  for(const v of [sill,top]){
    p.box(0,v,.009,width,.046,.081,wood)
    p.box(0,v,.051,width,.014,.011,brass)
  }
  if(!front)return
  rail(p,width,sill-.124,.023,wood)
  rail(p,width,.084,.029,wood,bead)
}

// Shepherd's rank of labeled rolls, almost touching the brass at
// the front, and the dark rows of folded cloth stepping up behind.
function clothCase(f,a,b,k,depth){
  const w=b-a,centre=(a+b)/2,z=.217,sill=.548,top=2.991
  const p=face(f,centre,z),d=depth+z
  p.obstacle(0,-d/2,w,d)
  p.box(0,.063,-d/2,w,.902,d,walnut)
  p.box(0,sill-.023,-d/2,w,.046,d,edge)
  p.box(0,1.752,-d+.038,w,top-sill,.071,oak)
  plate(p,w,sill,top,walnut)
  const returnPane=face(p,k*(w/2-.024),-d/2,k*pi/2)
  plate(returnPane,d,sill,top,walnut)
  for(const [q,width,count] of [[p,w,3],[returnPane,d,2]]){
    const span=width/count
    for(let j=0;j<count;j++){
      const x=(j+.5-count/2)*span
      q.box(x,.265,.008,span-.122,.243,.028,oak)
      for(const hand of sides){
        q.box(x+hand*(span/2-.056),.264,.021,.029,.283,.031,edge)
        q.box(x,.264+hand*.135,.021,span-.079,.022,.032,edge)
      }
    }
  }
  const stand=face(p,0,-.61)
  // Shallow low table across the return. The last silk hat and folds
  // face the customer at the lobby rather than the pavement.
  const returnEnd=face(p,k*(w/2-.288),-1.059,k*pi/2)
  hat(face(returnEnd,0,-.356),-.17,sill,k<0?0:3)
  parcels(returnEnd,.218,sill,3,false,.297,.011)
  for(let i=0;i<5;i++){
    const x=w*(i-2)/5.19
    if(k<0)clothRolls(stand,x,sill,i)
    else if(i%2)hat(stand,x,sill,i===1?0:3)
    else parcels(stand,x,sill,i===2?3:i)
  }
  for(const u of [-w/2+.132,w/2-.132])for(const v of [-1.4,-.549]){
    p.cyl(u,(top+sill)/2,v,.013,.013,top-sill,brass,12)
    for(const y of [sill+.028,top-.028])p.cyl(u,y,v,.031,.031,.047,brass,12)
  }
  const levels=k>0?[.94,2.171]:[1.159,1.597,2.044,2.496]
  for(const [j,y] of levels.entries()){
    for(const u of [-w/2+.132,w/2-.132])for(const z of [-1.4,-.549])collarShelf(p,u,y,z)
    for(let b=0;b<5;b++)p.box(0,y-.024,-.965+(b-2)*.198,w-.127,.048,.196,oak)
    p.box(0,y-.024,-.46,w-.12,.032,.023,brass)
    for(const u of sides)p.box(u*(w/2-.064),y-.027,-.963,.039,.039,1.024,brass)
    for(let i=0;i<5;i++){
      const x=(i-2)*w/5.35
      const rear=face(p,x,-1.521)
      if(j===0&&k>0){
        if(i===0||i===3)hangingSample(face(p,x,-1.101),0,y,i)
        else coat(face(p,x,-1.078),0,y,i)
      }
      else if(k>0)hat(face(p,x,-1.07),0,y,i)
      else if(j===3&&(i===1||i===4))hat(face(p,x,-1.079),0,y,i)
      else parcels(p,x,y,i+j,(i+2*j)%3===0||(i+j)%3===2,.277,-.674)
      if(k<0&&j===3&&i%2===0)hat(rear,0,y,2)
      else parcels(rear,0,y,i+j+2,true)
      if(k<0){
        const u=x+(j===3&&i===1?.131:0)
        p.box(u,y+.035,-.506,.013,.088,.018,brass)
        ticket(p,u,y+.057,-.493,.149,.084,putty)
      }
    }
  }
}

function quoin(f,width,depth){
  const d=depth+.259
  f.box(0,1.442,.239-d/2,width-.022,3.793,d,stone)
  f.obstacle(0,.255-d/2,width,d)
  for(let i=0;i<11;i++){
    const y=.146+i*.277
    f.box(0,y,.237,width,.269,.039,stone)
    f.box(0,y+.124,.256,width-.009,.019,.013,ivory)
  }
  for(const y of [3.059,3.172,3.384]){
    f.box(0,y,.122,width+.043,.104,.497,stone)
    rail(f,width+.062,y+.026,.346,stone)
  }
  for(const k of sides)f.box(k*(width/2-.056),3.277,.264,.083,.417,.451,oak)
}

export function shepherd(f,g,offset,w,depth,room){
  const jamb=.825,left=-w/2+jamb,right=w/2-jamb,door=.721
  g.part('shepherd',{kind:'shopfront',x:offset,y:1.83,width:w,height:3.66,projection:depth+.259,tint:walnut.tint})
  for(const k of sides)quoin(face(f,k*(w/2-jamb/2),0),jamb,depth)
  clothCase(f,left,-door,1,depth)
  clothCase(f,door,right,-1,depth)
  lobby(f,g,0,offset,door*2,depth,2.966,'tailor',walnut,w,room)
  f.box(0,3.332,-.515,w-.035,.681,1.753,walnut)
  // The released roller hangs just below the narrow letter board.
  const span=w-.67
  f.box(0,3.268,.369,span,.288,.038,navy)
  lettering(f,'ARTHUR SHEPHERD',0,3.274,.388,span*.567,.225,gilt,{leaf:true,roman:true})
  rail(f,w-.067,3.43,.363,oak)
  f.cyl(0,3.044,.43,.081,.081,span+.11,ivory,24,pi/2)
  f.box(0,2.971,.482,span,.106,.016,ivory)
  for(const k of sides){
    const x=k*(span/2+.051)
    f.cyl(x,3.044,.421,.044,.044,.189,iron,16,pi/2)
    f.box(x,3.051,.388,.041,.187,.228,iron)
    f.beam(x,2.26,.303,x,2.956,.519,.022,iron)
    f.box(x,2.261,.271,.082,.203,.088,iron)
    f.cyl(x,2.273,.31,.029,.029,.084,brass,14,pi/2)
    for(const y of [2.193,2.323,3.115])screw(f,x,y,y<3?.316:.504)
    const p=face(f,x,0,k*pi/2)
    for(const a of [.047,.073])p.cyl(-k*.429,3.044,a,.052,.052,.012,brass,16,0,pi/2)
    p.cyl(-k*.429,3.044,.092,.022,.022,.042,iron,8,0,pi/2)
    for(let j=0;j<12;j++){
      const a=j*pi/6
      p.box(-k*.429+.052*Math.cos(a),3.044+.052*Math.sin(a),.064,.014,.012,.028,brass,0,a)
    }
  }
  // Short pierced crest above the cornice, continuous over both lights.
  const t=w-.455,n=Math.round(t/.154)
  for(const y of [3.595,3.798])f.box(0,y,.347,t,.029,.036,iron)
  for(let i=0;i<=n;i++){
    const x=t*(i/n-.5)
    f.box(x,3.718,.347,.017,.265,.019,iron)
    f.ball(x,3.862,.347,.023,.03,.023,iron)
    collar(f,{x,y:3.798,z:.347,r:.017,colour:iron})
    if(i<n){
      for(const hand of sides){
        const mid=x+t/n/2
        scroll(f,{x:mid+hand*.034,y:3.736,z:.347,radius:.039,start:hand>0?0:pi,
          hand:-hand,width:.009,depth:.013,to:[mid,3.609,.347]})
      }
    }
    if(!(i%6)){
      f.box(x,3.579,.347,.045,.089,.047,iron)
      screw(f,x,3.602,.372)
    }
  }
  // A pair of notices on the rusticated jamb adjoining the gateway.
  for(const [y,h] of [[1.224,.474],[1.914,.619]]){
    const x=(w-jamb)/2
    f.box(x,y,.286,.543,h,.064,walnut)
    f.box(x,y,.325,.493,h-.051,.013,y>1.5?ivory:brass)
    lettering(f,'ARTHUR',x,y+.062,.332,.321,.056,navy,{roman:true,depth:.002})
    lettering(f,'SHEPHERD',x,y-.017,.332,.419,.054,navy,{roman:true,depth:.002})
    lettering(f,y>1.5?'TAILOR':'HATTER',x,y-.108,.332,.261,.036,navy,{depth:.002})
    for(const k of sides){
      f.box(x,y+k*.15,.334,.391,.004,.003,navy)
      for(const m of sides)screw(f,x+k*.216,y+m*(h/2-.053),.334)
    }
  }
}

// A little hand-wound gramophone. Oxford History 7 records the Civet
// Cat introducing it in 1903. The flared brass bell and split tone arm
// are an interpretation of stock in the dark upper part of the case.
function gramophone(p,x,y,z){
  const f=placed(p,x,z,-.291,y)
  f.box(0,.101,0,.399,.147,.36,oak)
  for(const h of [.023,.178]){
    f.box(0,h,0,.432,.044,.382,edge)
    f.box(0,h+.021,0,.42,.006,.372,brass)
  }
  f.cyl(0,.212,0,.145,.145,.023,iron,36)
  f.cyl(0,.226,0,.048,.048,.007,wine,18)
  f.cyl(0,.234,0,.004,.004,.013,brass,12)
  for(let j=0;j<6;j++){
    const r=.059+j*.013
    revolve(f,reliefColour('#56534c'),[[.224,r],[.225,r+.002]],{steps:36})
  }
  for(const k of sides){
    f.box(.136*k,.099,.184,.013,.121,.015,edge)
    for(const y of [.069,.137])screw(f,.136*k,y,.191)
  }
  f.box(0,.097,.183,.189,.072,.012,brass)
  f.box(0,.097,.19,.177,.062,.004,walnut)
  for(let j=-3;j<=3;j++)f.box(j*.022,.097,.194,.004,.064,.006,brass)
  f.beam(.203,.124,0,.268,.124,0,.012,brass)
  f.beam(.267,.124,0,.267,.05,0,.012,brass)
  f.cyl(.294,.051,0,.015,.015,.071,oak,12,pi/2)
  f.cyl(-.161,.341,-.124,.018,.018,.291,brass,16)
  f.beam(-.161,.309,-.124,.078,.26,-.067,.021,brass)
  f.cyl(.078,.249,-.067,.031,.031,.02,brass,12,0,pi/2)
  const mouth=samples(16,t=>{
    const r=.016+.193*t**2.38
    return samples(48,u=>{
      const a=2*pi*u,b=r*(1+.014*Math.cos(8*a))
      return [-.161+.175*t+Math.sin(a)*b,.486+.146*t+Math.cos(a)*b,-.124+.353*t-.308*b*Math.cos(a)]
    },true)
  })
  for(const [k,c] of [[1,'#cca153'],[.972,'#966632']]){
    loft(f,reliefColour(c,'brass'),mouth.map(row=>row.map(([x,y,z],i)=>{
      const u=row[(i+24)%48]
      return [x,y,z].map((v,j)=>v*k+u[j]*(1-k))
    })),{range:95})
  }
  const lip=mouth.at(-1)
  for(const [i,p] of lip.entries())f.beam(...p,...lip[(i+1)%48],.011,brass)
}

// Wind-up tinplate engine, its companion van and sprung coupling.
// The wheel rims run on the display board. Keep the far-side gear
// visible around the corner into the recessed entrance.
function train(f,x,y,z,tint){
  const p=placed(f,x,z,0,y)
  for(const [u,length] of [[-.287,.394],[.148,.441]]){
    p.box(u,.104,0,length,.037,.177,iron)
    for(const k of sides)for(const h of sides){
      const g=face(p,u+k*(length/2-.089),h*.093,h<0?pi:0)
      for(const [r,a,d,c] of [[.072,0,.018,iron],[.066,.012,.008,brass],[.059,.017,.009,wine],[.012,.027,.021,brass]])
        g.cyl(0,.073,a,r,r,d,c,24,0,pi/2)
      for(let i=0;i<5;i++){
        const a=pi*i/5,dx=.059*Math.sin(a),dy=.059*Math.cos(a)
        g.beam(-dx,.073-dy,.023,dx,.073+dy,.023,.008,edge)
      }
    }
    for(const h of sides)p.box(u,.053,h*.127,length-.17,.014,.009,brass)
  }
  p.box(-.286,.191,0,.357,.149,.166,edge)
  p.box(-.287,.275,0,.37,.028,.18,oak)
  for(const h of sides){
    for(let i=-2;i<=2;i++)p.box(-.288+.069*i,.192,.084*h,.061,.117,.013,tint)
    p.box(-.286,.179,.091*h,.342,.018,.011,brass)
    p.box(-.286,.207,.091*h,.342,.01,.011,brass)
  }
  p.box(-.076,.108,0,.123,.011,.034,brass)
  p.cyl(.208,.199,0,.086,.086,.272,tint,24,pi/2)
  for(const u of [.131,.226,.328])p.cyl(u,.199,0,.089,.089,.016,brass,24,pi/2)
  p.cyl(.351,.199,0,.082,.082,.027,iron,24,pi/2)
  p.cyl(.366,.199,0,.053,.053,.013,brass,24,pi/2)
  revolve(p,iron,[[.27,.036],[.325,.029],[.353,.047],[.365,.047],[.364,.036],[.293,.023]],
    {x:.274,steps:16})
  p.ball(.143,.283,0,.038,.037,.038,brass)
  p.box(.018,.205,0,.157,.177,.145,tint)
  for(const h of sides){
    p.box(.018,.248,h*.074,.109,.068,.016,iron)
    p.box(.018,.248,h*.085,.008,.068,.008,brass)
  }
  p.box(.018,.301,0,.177,.026,.197,walnut)
}

// Taunt's sign is cut clear of the cornice, in front of the lower
// lights. Its two inclined groups are partly illegible. Keep the name
// and the first word of the display, omit the uncertain wording.
function civetIronwork(f,w){
  const z=.413
  f.box(0,3.638,z-.071,w-.02,.045,.283,oak)
  f.box(0,3.671,z-.059,w+.011,.029,.286,slate)
  for(const [x,y,b,rake] of [[0,3.829,w-.28,0],[-.796,4.642,1.29,.286]]){
    for(const k of sides){
      const u=x+k*b*.431,t=y+(u-x)*rake
      f.box(u,(t+3.645)/2,z-.147,.026,t-3.427,.035,iron)
      f.box(u,3.711,z-.13,.057,.047,.095,iron)
      f.box(u,t,z-.11,.025,.022,.097,iron)
      f.cyl(u,t,z-.045,.012,.012,.037,brass,12,0,pi/2)
      if(y>4){
        // Both braces turn back onto the pier between the sashes.
        const anchor=x+k*.084
        f.box(anchor,t+.064,.015,.048,.161,.031,iron)
        f.beam(anchor,t+.124,.035,u,t+.046,z-.132,.019,iron)
        f.beam(anchor,t+.02,.035,u,t-.078,z-.132,.019,iron)
        screw(f,anchor,t+.12,.034)
        screw(f,anchor,t+.02,.034)
      }
      f.box(x,y+k*.067,z-.062,b*Math.hypot(1,rake),.018,.026,iron,0,Math.atan(rake))
    }
  }
  lettering(f,'Goodall & Sherratt',0,3.854,z-.053,w-.223,.481,gilt,{leaf:true,hand:true,depth:.054})
  lettering(f,'Toys',-.796,4.663,z-.053,1.33,.601,gilt,{leaf:true,hand:true,depth:.054,rake:.286})
  for(const k of sides){
    const u=k*(w/2-.118)
    const p=face(f,u,0,-pi/2)
    p.box(.098,3.365,0,.058,.579,.089,oak)
    ironBar(p,[[.079,3.111,0],[.256,3.164,0],[.402,3.293,0],[.435,3.574,0]],
      {width:.042,depth:.067,colour:iron})
    scroll(p,{x:.278,y:3.459,radius:.122,width:.019,depth:.038,hand:-1,start:.187,to:[.431,3.607,0]})
    p.box(.268,3.608,0,.472,.039,.092,iron)
    p.cyl(.421,3.323,0,.036,.036,.097,brass,16,0,pi/2)
    p.ball(.431,3.323,.052,.021,.021,.022,brass)
    p.ball(.431,3.323,-.052,.021,.021,.022,brass)
  }
}

export function civetCat(f,g,offset,w,depth,room){
  const left=-w/2+.169,right=w/2-.163,top=2.84
  g.part('civet-cat',{kind:'shopfront',x:offset,y:1.792,width:w,height:3.584,projection:depth+.331,tint:wine})
  for(const k of sides){
    const x=k*(w/2-.081)
    f.box(x,1.533,-.513,.162,4.218,1.723,oak)
    f.obstacle(x,-.513,.162,1.723)
    for(const y of [.213,.42,2.598,2.791,3.373])f.box(x,y,.296,.188,.073,.177,brass)
  }
  lobby(f,g,-.266,offset,1.073,depth,top,'toys',oak,w,room)
  for(const [a,b,k] of [[left,-.8025,1],[.2705,right,-1]]){
    const p=face(f,(a+b)/2,.283),span=b-a,d=depth+.282
    p.obstacle(0,-d/2,span,d)
    p.box(0,.005,-d/2,span,.917,d,oak)
    p.box(0,1.632,-d+.081,span,2.385,.162,wine)
    plate(p,span,.446,top,edge)
    plate(face(p,k*(span/2-.021),-d/2,k*pi/2),d,.446,top,edge)
    for(const u of sides)for(const z of [-1.392,-.157])
      p.cyl(u*(span/2-.081),1.645,z,.014,.014,2.399,brass,12)
    for(const [j,y] of [.458,.965,1.47,1.993,2.465].entries()){
      if(j){
        for(const u of sides)for(const z of [-1.392,-.157])collarShelf(p,u*(span/2-.081),y,z)
        for(const u of sides)p.box(u*(span/2-.081),y-.061,-.769,.024,.042,1.31,brass)
        // The horn clears the broken shelf with a hand's breadth at
        // either cheek. The plate rack continues across the back.
        if(k<0&&j===3){
          p.box(0,y-.021,-1.232,span-.086,.041,.408,edge)
          p.box(0,y-.057,-1.049,span-.112,.034,.033,brass)
          for(const hand of sides){
            const dx=span/4-.056
            const ridge=hand*(span*.25+.029)
            p.box(ridge,y-.026,-.55,.022,.046,.974,brass)
            p.beam(ridge,y-.063,-1.046,ridge,y-.215,-1.394,.018,brass)
            p.box(ridge,y-.212,-1.443,.066,.069,.107,brass)
            screw(p,ridge,y-.227,-1.388)
            p.box(hand*(span*.375-.006),y-.021,-.55,dx,.041,.955,edge)
            p.box(hand*(span*.375-.006),y-.032,-.072,dx,.031,.023,brass)
          }
        }else{
          p.box(0,y-.021,-.759,span-.086,.041,1.353,edge)
          p.box(0,y-.032,-.072,span-.069,.031,.023,brass)
        }
      }
      const n=k<0?4:3
      if(j===0)train(p,-.077,y,-.326,k<0?'#375846':'#874344')
      for(let i=0;i<n;i++){
        const x=span*(i+.5-n/2)/(n+.21)
        if(j===2&&k<0&&(i===1||i===2)){
          if(i===1)gramophone(p,0,y,-.591)
        }else if(j===3&&k<0&&(i===1||i===2))continue
        else if(j===2||j===3)china(p,x,y,-.294,i+j,.933)
        else if(j===4){
          if(i%2)china(p,x,y,-.426,i,.825)
          else for(let m=-1;m<=1;m++)bottle(p,x+.105*m,y,-.298,i+j+m,'scent',.881)
        }
        else if(j===1){
          const board=i%2?'#754439':'#425166'
          p.box(x,y+.096,-.378,.336,.192,.243,board)
          p.box(x,y+.191,-.378,.353,.037,.254,edge)
          ticket(p,x,y+.091,-.253,.104,.077,putty)
          for(const hand of sides){
            p.box(x+hand*.116,y+.107,-.251,.016,.191,.018,brass)
            for(const h of [.025,.171])screw(p,x+hand*.116,y+h,-.24)
          }
          china(p,x,y+.211,-.384,i+1,.62)
        }else if(k<0&&i%3===0)china(p,x,y,-.262,i,.889)
        if(j<4){
          if((j+i)%3===0)china(p,x,y,-1.207,j+i+1,.864)
          else dressPlate(p,x,y,-1.19,j+i,.169)
        }
      }
    }
  }
  f.box(0,3.229,-.491,w,.829,1.766,walnut)
  // A pair of flanking lanterns has its own short return bracket.
  for(const k of sides){
    const x=k*(w/2-.211)
    f.box(x,3.197,.379,.078,.547,.084,brass)
    f.beam(x,3.361,.397,x,3.354,.666,.031,brass)
    f.beam(x,3.222,.4,x,3.354,.599,.021,brass)
    for(const y of [3.255,3.399])screw(f,x,y,.423)
    collar(f,{x,y:3.349,z:.667,r:.021,colour:brass})
    f.cyl(x,3.282,.67,.019,.019,.153,brass,10)
    f.cyl(x,3.168,.669,.062,.142,.109,iron,12)
    f.ball(x,3.03,.669,.119,.15,.119,{gas:'#f3deb9'})
  }
  f.box(0,3.055,.382,w-.193,.368,.083,wine)
  f.cyl(0,3.159,.449,.067,.067,w-.283,ivory,24,pi/2)
  const stops=18
  for(let i=0;i<stops;i++){
    const t=(i+.5-stops/2)*(w-.398)/stops
    f.box(t,3.104,.498,(w-.398)/stops,.123,.021,ivory)
    f.box(t,3.051,.508,(w-.398)/stops,.011,.005,wine)
    f.box(t,3.081,.508,(w-.398)/stops,.005,.005,wine)
  }
  civetIronwork(f,w)
  rail(f,w,3.312,.342,oak)
  for(const k of sides)bracket(placed(f,k*(w/2-.107),.086,-pi/2,2.296),{width:.365,height:.492})
}

// A slice taken off the end of the joint. Match the cut through
// lean meat, fat, rind and bone, then follow it on to the loose slice.
function carvery(q,y){
  const p=placed(q,.016,-.341,.274,y)
  const dish=reliefColour('#d6d5bf')
  dish.finishId=26
  const rim=(r,t)=>samples(44,u=>[.264*r*Math.sin(u*2*pi),t,.19*r*Math.cos(u*2*pi)],true)
  loft(p,dish,[rim(.682,0),rim(.768,.006),rim(1,.032),rim(.993,.039),rim(.724,.014)],{caps:true})
  const path=samples(39,t=>{
    const u=2*t*pi,c=Math.cos(u)
    return [.12*Math.sin(u)*(1+.09*c),Math.max(-.092,.112*c)]
  },true)
  const ring=(z,a,t)=>path.map(([x,y])=>[x*a+t,.111+y*a,z])
  const skin=reliefColour('#8b4831'),salt=reliefColour('#e2b58e')
  loft(p,skin,[ring(-.124,.35,-.044),ring(-.106,.83,-.029),
    ring(-.073,1.028,-.021),ring(.006,1.021,-.015),ring(.088,1.015,-.009)],{caps:true})
  for(const [x,z,t,a] of [[-.009,.089,.111,1],[.154,.086,.078,.664]]){
    const g=carving(p,{x,y:t,z,size:a,colour:salt})
    g.slab(path,-.014,.019,.002)
    carving(p,{x,y:t,z:z+.005,size:a,colour:'#c5705b'}).slab(path.map(([u,v])=>[u*.922,v*.886-.009]),0,.002)
    g.oval(-.037,-.016,.009,.022,.019,.003,18)
    g.tube([[.039,-.073,.008],[.033,-.038,.008],[.01,-.011,.008],[-.005,.034,.008]],.003)
    g.tube([[-.083,.034,.008],[-.063,.027,.008],[.004,.035,.008],[.047,.062,.008]],.002)
  }
  // A matched carving pair put down on the forward edge of the slab.
  const knife=placed(q,0,-.151,0,y+.006)
  for(const u of sides){
    const z=u*.019
    knife.box(-.131,.012,z,.143,.021,.021,walnut)
    for(const x of [-.174,-.087])knife.cyl(x,.022,z,.003,.003,.004,brass,10)
    knife.box(-.061,.012,z,.018,.029,.027,brass)
    if(u<0)carving(knife,{colour:iron,y:.018,ceiling:true}).slab([[-.061,z-.008],[.156,z-.011],
      [.217,z+.008],[-.061,z+.008]],0,.004,.001)
    else{
      knife.box(-.014,.014,z,.102,.011,.013,iron)
      for(const k of sides)knife.beam(.037,.014,z,.148,.012,z+k*.012,.005,iron)
    }
  }
}

// Pike's City Restaurant. The boy in POX0089613 stands to one side
// of the barred basement light, between the two raised stall panels.
export function cityDining(f,g,w,depth,room){
  const left=-w/2+.112,right=w/2-1.048,x=(left+right)/2
  const width=right-left,sill=.754,railY=1.929,head=3.101
  const z=.312,d=depth+z-.119,p=face(f,x,z)
  g.part('dining',{kind:'shopfront',x:0,y:1.82,width:w,height:3.644,projection:d,tint:oak.tint})
  const doorEdge=w/2-.065,entry=(doorEdge+right)/2
  lobby(f,g,entry,0,doorEdge-right,depth-.151,head,'restaurant',oak,w,room)
  p.obstacle(0,-d/2,width,d)
  p.box(0,.117,-(d+.117)/2,width,1.167,d-.117,walnut)
  p.box(0,.726,-d/2,width,.056,d,oak)
  const slot=.563
  for(const k of sides){
    const a=k*(width+slot)/4
    p.box(a,.458,-.065,(width-slot)/2,.536,.134,oak)
    p.box(a,.432,.006,(width-slot)/2-.126,.336,.036,edge)
    for(const h of [.238,.608])p.box(a,h,.021,(width-slot)/2-.091,.034,.046,walnut)
    for(const hand of sides)p.box(a+hand*((width-slot)/4-.054),.425,.022,.031,.341,.048,walnut)
    p.box(a,-.051,-.079,(width-slot)/2,.527,.26,stone)
  }
  p.box(0,.182,-.044,slot,.076,.184,stone)
  p.box(0,.698,-.044,slot,.081,.186,oak)
  for(let j=-3;j<=3;j++)p.cyl(j*.078,.441,-.032,.012,.012,.486,iron,10)
  p.box(0,1.892,-d+.071,width,2.407,.135,oak)
  const step=width/4,shade=material('paint',navy)
  for(let j=0;j<4;j++){
    const u=step*(j-1.5)
    const q=face(p,u,0)
    plate(q,step,sill,railY,ivory,false)
    plate(q,step,railY,head,ivory,false)
    q.box(0,2.512,-.039,step-.036,1.137,.021,shade)
    const lines=[
      [['BASS’S',2.83],['ALES',2.623],['TEA',2.283],['& COFFEE',2.12]],
      [['DINING',2.156]],[['ROOMS',2.156]],
      [['GUINNESS',2.832],['STOUT',2.609],['CHOPS',2.242],['& STEAKS',2.083]]
    ]
    for(const [label,y] of lines[j]){
      const small=label.startsWith('&')||y===2.242||y===2.283
      lettering(q,label,0,y,-.02845,Math.min(step-.124,label.length*.102),small?.078:.119,putty,
        {depth:.0018,arc:y>2.7?.084:y>2.5?-.043:small?.019:.037})
    }
    q.box(0,sill+.023,-.322,step-.121,.039,.421,ivory)
    if(j===2)links(q,0,sill+.05,-.304)
    else if(j===0)china(q,0,sill+.043,-.323,3,1.32)
    else if(j===3)carvery(q,sill+.044)
    else roast(face(q,0,-.321,-.467),0,sill+.044,0,j)
    if(j===1||j===2)dressPlate(q,0,sill,-.861,j,.218)
    else china(q,.024,sill,-.871,j+1,.99)
    ticket(q,.192,sill+.078,-.097,.116,.067,putty)
    q.beam(.192,sill+.068,-.101,.192,sill+.041,-.135,.006,brass)
    q.box(.192,sill+.046,-.135,.038,.008,.017,brass)
    if(j===0||j===3){
      q.box(0,1.143,-.913,step-.022,.032,.573,edge)
      q.box(0,1.126,-1.177,step-.046,.062,.048,oak)
      for(const hand of sides){
        const a=hand*(step/2-.052)
        q.cyl(a,.955,-.776,.012,.012,.411,brass,12)
        q.cyl(a,1.164,-.776,.022,.022,.028,brass,12)
        q.cyl(a,.768,-.776,.026,.026,.029,brass,12)
        q.beam(a,1.128,-.646,a,.965,-.776,.015,brass)
      }
      for(let n=0;n<3;n++)bottle(q,(n-1)*.139,1.159,-.821,n+j,'beer')
    }
  }
  rail(p,width,sill-.123,.016,ivory)
  rail(p,width,railY,.021,brass,bead)
  const turn=face(p,width/2-.023,-d/2,pi/2)
  plate(turn,d,sill,railY,ivory,false)
  plate(turn,d,railY,head,ivory,false)
  turn.box(0,2.496,-.036,d-.052,1.142,.024,shade)
  rail(turn,d,sill-.123,.018,ivory)
  for(const k of sides){
    const u=k*(w/2-.053)
    f.box(u,1.508,-.461,.107,3.619,1.588,oak)
    f.box(u,1.832,.342,.083,3.102,.033,ivory)
    f.obstacle(u,-.461,.107,1.588)
    for(const y of [.319,.443,2.976,3.105,3.422])f.box(u,y,.299,.133,.057,.219,brass)
  }
  f.box(0,3.381,-.423,w,.578,1.635,oak)
  f.box(0,3.29,.397,w-.116,.327,.077,ivory)
  lettering(f,'The City Restaurant',0,3.292,.436,w-.233,.338,wine,{hand:true})
  rail(f,w,3.504,.379,walnut)
  const sign=placed(f,-w/2+.089,0,-pi/2,4.028)
  bracket(sign,{width:1.344,height:.574})
  sign.box(.827,0,0,.962,.594,.078,oak)
  for(const k of sides){
    sign.box(.827,.292*k,0,1.017,.037,.111,edge)
    sign.box(.827+.478*k,0,0,.053,.589,.116,edge)
    sign.cyl(.827+.411*k,.43,0,.01,.01,.311,iron,12)
    const q=face(sign,.827,k*.039,k>0?0:pi)
    lettering(q,'The City',0,.119,0,.743,.228,putty,{hand:true})
    lettering(q,'Restaurant',0,-.117,0,.846,.181,putty,{hand:true})
  }
}
