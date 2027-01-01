// Taunt HT181 gives the projecting ground-floor window looking up
// the dray yard. Its use for waybills, the recorder sheltered beside
// it and everything beyond the glass are conjectural, set in 1907.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {gasPendant,halfCurtain,teaTable} from '../../architecture/sittingRoom.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {bottle} from '../../architecture/barStock.js'
import {slab} from './lionWorks.js'
import {cardRecorder} from './cooperRecorder.js'
import {crate} from './wharfHoist.js'

const green=material('paint','#354d40'),oak=material('wood','#5d3723'),edge=material('wood','#916046')
const brass=material('brass','#c3a056'),lime=material('render','#e1d6b8'),ink='#243433'
const iron=material('iron','#33352e'),paper='#efe3c2',red=material('brick','#8c4738')

// Overhang on three sides. The central sash slides behind the upper
// leaf, leaving the handing-out shelf continuous through the throat.
export function wicket(l){
  const x=-2.31,w=3.06,d=.619,level=l.floor
  const f=retain(placed(l,x,0,0,level),'lion-wicket')
  l.aperture({x,width:w,base:level+.895,top:level+2.49,part:'wicket'})
  l.part('wicket',{x,y:level+1.352,width:w,height:2.698,projection:d,kind:'bay'})
  f.box(0,.33,d/2,w,.987,d,red)
  f.obstacle(0,d/2,w,d)
  for(const [h,u,c] of [[.24,.062,red],[.817,.094,lime],[.879,.032,edge],[2.457,.082,green],[2.538,.135,green]]){
    f.box(0,h,.312,w+u*2,.074,d+u*2,c)
  }
  f.box(0,2.568,.301,w+.442,.086,.928,'#4f4d48',0,0,.117)
  f.box(0,.876,-.209,w+.071,.083,1.957,oak)
  f.box(0,.93,-.469,w-.09,.031,.836,edge)
  f.box(0,.933,-.88,w,.037,.044,brass)
  f.box(0,.41,-.817,w,.82,.095,green)
  f.obstacle(0,-.59,w,.623)
  for(const k of sides){
    f.box(1.446*k,.41,-.487,.171,.82,.684,green)
    f.box(1.446*k,.293,-.47,.074,.062,.913,oak)
    f.beam(1.446*k,.281,-.823,1.446*k,.809,-.34,.072,oak)
    f.box(1.493*k,1.683,.031,.074,1.545,.096,green)
    f.box(1.493*k,1.644,.307,.069,.068,d,green)
    clearPane(face(f,k*1.627,.306,k*pi/2),0,1.683,d-.06,1.48)
  }
  for(const j of [-1.5,-.5,.5,1.5]){
    const u=j*(w-.098)/3
    f.box(u,1.682,d-.028,.098,1.602,.138,green)
    f.box(u,1.682,d+.053,.066,1.598,.027,green)
    f.box(u,1.682,d+.066,.046,1.598,.019,'#496151')
  }
  for(const i of [-1,0,1]){
    const u=i*(w-.098)/3
    for(const high of [false,true]){
      const bottom=high?1.665:i?.918:1.433,y=bottom+.38,z=high?.608:.556
      clearPane(face(f,u,z+.13),0,y,.873,.709)
      for(const k of sides){
        f.box(u,y+k*.356,z,.878,.055,.047,green)
        f.box(u+k*.418,y,z,.039,.741,.047,green)
      }
      if(!high){
        f.cyl(u,bottom+.037,z-.048,.018,.018,.214,brass,9,pi/2)
        for(const k of sides)f.box(u+k*.091,bottom+.039,z-.025,.018,.034,.074,brass)
      }
    }
  }
  // Ledger and loose slips within reach of the clerk.
  for(const [x,z,yaw,kind] of [[-.459,-.607,.082,'ledger'],[.124,-.419,-.09,'card'],[.447,-.641,.093,'stationery']]){
    const g=face(f,x,z,yaw),w=kind==='ledger'?.417:.211,h=kind==='ledger'?.312:.143
    g.box(0,.958,0,w+.016,.026,h+.011,kind==='ledger'?oak:paper)
    tradePrint(g,kind,0,.972,0,w,h,0,{pitch:-pi/2})
  }
  f.cyl(-.922,.99,-.579,.048,.051,.093,ink,8)
  f.beam(-.922,1.016,-.579,-.991,1.177,-.541,.012,edge)
}

function press(f,x,z,w,yaw){
  const p=retain(face(f,x,z,yaw),'lion-press')
  p.obstacle(0,0,w,.518)
  p.box(0,1.208,-.222,w,2.416,.038,oak)
  for(const y of [.082,.866,2.46])p.box(0,y,0,w+.105,.096,.498,edge)
  const n=Math.round(w/.562),bay=w/n
  for(let j=0;j<=n;j++){
    const u=(j-n/2)*bay
    p.box(u,1.261,0,.047,2.338,.467,oak)
    if(j===n)continue
    const a=u+bay/2
    for(const y of [.239,.469,.697]){
      p.box(a,y,.016,bay-.054,.222,.426,oak)
      p.box(a,y,.222,bay-.111,.162,.034,edge)
      p.box(a,y,.424,.097,.053,.007,brass)
      p.box(a,y,.246,.081,.041,.004,paper)
      p.cyl(a,y-.069,.272,.011,.011,.138,brass,8,pi/2)
      for(const k of sides)p.box(a+k*.057,y-.069,.253,.014,.018,.051,brass)
    }
    for(let i=0;i<4;i++){
      const y=.902+i*.378
      p.box(a,y,0,bay,.024,.499,edge)
      for(let m=0;m<2+(j+i)%4;m++){
        const b=u+.089+m*.081
        p.box(b,y+.17,.021,.075,.315,.321,['#42483a','#683429','#4d3e32'][(m+j)%3])
        tradePrint(p,'spine',b,y+.179,.183,.067,.296,m)
      }
    }
  }
}

const baize=material('paint','#274439'),bright=material('brass','#d6b270')
const half=pi/2,tau=2*pi

// Writing hand in the ledger clip reaches 500 mm ahead of the seated
// clerk and just clears the folded page at 801 mm. The high wicket has
// a separate, lower writing flap on two folding brass stays.
function clerksDesk(frame,x,z,counter=false){
  const p=retain(face(frame,x,z),'lion-writing-desk')
  // Low revolving stool with a leather pad, a threaded brass
  // spindle and three splayed, turned oak legs.
  const foot=reliefColour(oak),pad=reliefColour('#482d22','wood')
  revolve(p,foot,[[.342,.054],[.352,.067],[.373,.061],[.381,.052],
    [.395,.192],[.399,.209],[.421,.206],[.433,.191]],{steps:28,range:90,caps:true})
  revolve(p,pad,[[.428,.196],[.439,.202],[.458,.196],[.466,.167],[.47,.047]],{steps:36,range:90,caps:true})
  for(let i=0;i<24;i++){
    const a=i*tau/24
    p.ball(.202*Math.cos(a),.443,.202*Math.sin(a),.006,.006,.006,bright)
  }
  revolve(p,reliefColour(brass),[[.235,.048],[.269,.046],[.279,.031],[.369,.031]],{steps:20,caps:true,range:90})
  for(let i=0;i<3;i++){
    const g=face(p,0,0,i*tau/3)
    g.beam(.177,.017,0,.116,.274,0,.038,oak)
    g.beam(.116,.274,0,0,.251,0,.043,oak)
    revolve(g,foot,[[0,.024],[.016,.026],[.031,.019],[.069,.022]],{x:.177,steps:12,range:90,caps:true})
  }
  revolve(p,reliefColour(brass),[[.115,.154],[.124,.166],[.133,.154]],{steps:32,range:90})
  const width=counter?1.237:1.672,depth=counter?.508:.805
  const d=.356+depth/2
  // Leave the knee space and the swing of the flap free as the
  // clerks take their places. Only the fixed pedestals stop the walk.
  if(!counter)p.obstacle(0,d+.157,width,depth-.314)
  if(counter){
    for(const k of sides){
      p.box(k*.475,.695,.854,.044,.187,.185,brass)
      p.beam(k*.475,.504,.955,k*.475,.729,.373,.022,bright)
      p.cyl(k*.475,.615,.641,.027,.027,.055,brass,12,half)
    }
    p.box(0,.74,.901,width,.043,.12,oak)
  }else{
    for(const k of sides){
      const a=k*.602
      p.box(a,.417,d+.046,.433,.638,depth-.125,oak)
      for(let j=0;j<3;j++){
        const y=.213+j*.201
        p.box(a,y,.424,.395,.176,.047,edge)
        p.box(a,y,.40,.339,.115,.009,oak)
        for(const u of sides)p.cyl(a+u*.07,y,.381,.016,.016,.033,bright,10,0,half)
        p.cyl(a,y,.362,.011,.011,.169,brass,10,half)
      }
      p.box(a,.082,d,.457,.111,depth,edge)
      for(const t of sides)p.box(a,.028,d+t*.374,.421,.056,.097,oak)
    }
    // The pigeonholes face the seated clerk. Leave an empty slot
    // on the top row where the next batch can be filed.
    p.box(0,.974,1.12,width,.409,.067,oak)
    for(let j=0;j<=7;j++){
      const a=width*(j/7-.5)
      p.box(a,.969,1.003,.023,.393,.27,oak)
      if(j===7)continue
      const u=a+width/14
      for(let k=0;k<(2*j+1)%5;k++)p.box(u,.807+.021*k,.991,.167,.019,.233,k%2?paper:'#ae7953',.036*k)
      if(j%3===1)continue
      for(let k=0;k<4;k++)p.box(u,.999+.021*k,.988,.183,.019,.243,k===2?'#815637':paper,-.014*k)
    }
    for(const y of [.971,1.174])p.box(0,y,1.005,width+.066,.031,.303,edge)
    p.box(0,1.204,1.004,width+.112,.033,.322,oak)
  }
  p.box(0,.737,d,width,.063,depth,oak)
  p.box(0,.769,d,width+.022,.018,depth+.01,edge)
  p.box(0,.781,.595,width-.156,.008,.399,baize)
  for(const k of sides)p.box(0,.786,.595+.184*k,width-.191,.002,.003,bright)
  for(const k of sides)p.box(k*(width/2-.095),.786,.595,.003,.002,.36,bright)
  p.box(0,.788,.541,.564,.008,.339,'#672e22')
  for(const k of sides){
    for(let i=0;i<3;i++)p.box(.136*k,.793+i*.002,.541,.265,.002,.327-.004*i,paper)
    tradePrint(p,'ledger',k*.136,.8,.541,.264,.323,k>0?1:0,{pitch:-half,roll:pi})
    p.box(.003*k,.799,.541,.003,.002,.323,'#c6ad8c')
  }
  p.box(.414,.803,.643,.189,.036,.13,oak)
  for(const k of sides){
    const u=.414+k*.043
    p.cyl(u,.849,.642,.031,.038,.067,k<0?ink:'#762c29',8)
    p.cyl(u,.878,.642,.023,.028,.016,brass,10)
    p.cyl(u,.889,.642,.016,.016,.014,ink,10)
  }
  // Rocking blotter and loose slips. The handle is turned in three
  // steps from the foot where it enters the curved back.
  const rocker=face(p,-.409,.641,-.154)
  for(let j=-3;j<=3;j++)
    rocker.box(0,.797+.0012*j*j,.014*j,.154,.023,.015,oak,0,0,-j*.16)
  revolve(rocker,reliefColour(edge),[[.805,.021],[.819,.025],[.827,.013],
    [.843,.012],[.864,.026],[.879,.019],[.89,.003]],{steps:16,range:64,caps:true})
  const slip=face(p,-.403,.428,.132)
  slip.box(0,.792,0,.192,.012,.119,paper)
  tradePrint(slip,'card',0,.799,0,.19,.117,0,{pitch:-half,roll:pi})
}

export function countingHouse(q){
  const f=placed(q.left,0,0,0,q.floor),h=3.042
  slab(q.s,q.bed,q.floor+h+.187,.187,lime)
  // 650 mm from the backboard to the worker, the same reach as the
  // recorder at Victoria Works. The canopy keeps rain off the cards.
  const p=placed(q.left,0,.07,0,groundLevel(q.left,0,.712))
  p.box(0,1.35,-.04,1.146,1.12,.094,green)
  cardRecorder(p)
  p.obstacle(0,.119,1.127,.247)
  p.box(0,2.12,.167,1.288,.049,.578,'#52524c',0,0,.138)
  for(const k of sides){
    p.box(k*.542,2.072,.163,.053,.057,.426,green)
    p.beam(k*.542,1.776,-.053,k*.542,2.069,.296,.048,green)
  }
  for(const side of [q.right,q.rear]){
    for(const [y,t,z] of [[.095,.19,-.351],[.217,.05,-.336],[1.116,.075,-.365],[h-.081,.092,-.371]]){
      side.box(0,q.floor+y,z,side.w-.589,t,.111,green)
    }
  }
  // Keep the direct line from the doorway to the low wicket free.
  // The open end of the screen faces the main ledger desks.
  for(const [u,w] of [[-2.773,4.126],[3.469,2.324]]){
    const p=retain(face(f,u,-3.27),'lion-screen')
    p.box(0,.486,0,w,.972,.113,green)
    p.obstacle(0,0,w,.14)
    const n=Math.round(w/.792)
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*w
      p.box(a,h/2,0,.066,h,.108,green)
      if(i===n)continue
      p.box(a+w/(2*n),.473,.052,w/n-.099,.729,.041,oak)
      clearPane(face(p,a+w/(2*n),.13),0,1.956,w/n-.057,1.973)
    }
    for(const y of [.129,.963,2.261,h-.039])p.box(0,y,0,w+.07,.073,.13,green)
  }
  clerksDesk(f,-2.307,-1.799,true)
  clerksDesk(f,3.127,-6.529)
  clerksDesk(f,-2.053,-6.534)
  press(f,1.311,-9.931,4.054,0)
  press(f,-4.041,-7.084,2.873,pi/2)
  teaTable(f,1.33,-7.85,0,1)
  f.obstacle(1.33,-7.85,1.916,.942)
  for(const [x,z] of [[0,-1.451],[2.68,-5.074],[-2.06,-5.074],[.71,-8.28]])gasPendant(f,x,z,h,2.426)
  for(const u of [-q.front.w/4-1.31,-q.front.w/4+1.31])halfCurtain(q.front,u,.901,1.716,.555)
}

// Three distinct operations under the street windows. Set the bottle
// on a raised pad under the conical brass guide. The plunger is pinned
// to the long hand lever between the two cheeks of the iron casting.
function corkPress(p){
  const f=retain(placed(p,.557,0,0,.905),'lion-hand-corker')
  f.box(0,.017,0,.418,.034,.387,iron)
  for(const k of sides)for(const j of sides)f.cyl(.178*k,.037,.159*j,.014,.014,.014,bright,6)
  f.cyl(0,.047,-.069,.097,.114,.027,green,24)
  f.cyl(0,.068,-.069,.086,.086,.016,iron,24)
  bottle(f,0,.076,-.069,2,'beer')
  f.cyl(0,.332,.134,.038,.057,.618,green,18)
  for(const y of [.075,.414,.595])f.cyl(0,y,.134,.064,.064,.056,iron,18)
  for(const y of [.414,.595])f.box(0,y,.034,.083,.047,.233,green)
  for(const y of [.414,.595])f.cyl(0,y,-.069,.05,.05,.064,brass,20)
  revolve(f,reliefColour(brass),[[.368,.027],[.382,.029],[.441,.054],[.447,.058],[.454,.058],
    [.454,.049],[.391,.021]],{z:-.069,steps:20,range:90})
  f.cyl(0,.619,-.069,.016,.016,.266,'#b7b3a4',14)
  f.cyl(0,.487,-.069,.024,.024,.027,brass,16)
  for(const k of sides){
    f.box(k*.028,.643,.134,.018,.114,.038,green)
    f.beam(k*.024,.683,.134,k*.024,.766,-.136,.023,iron)
    f.cyl(k*.041,.683,.134,.013,.013,.018,bright,6,half)
    f.cyl(k*.041,.745,-.069,.014,.014,.018,bright,6,half)
  }
  f.beam(0,.766,-.136,0,.881,-.501,.026,iron)
  f.beam(0,.825,-.334,0,.881,-.506,.044,edge)
  f.ball(0,.881,-.506,.027,.027,.027,brass)
  for(let i=0;i<15;i++){
    const x=i%5*.029-.12,z=Math.floor(i/5)*.032-.298
    f.cyl(x,.021,z,.011,.012,.042,'#c39560',10)
    f.cyl(x,.036,z,.0115,.0115,.004,'#996436',10)
  }
}

function rinse(p){
  const f=retain(placed(p,.557,0,0,.905),'lion-bottle-wash')
  const tin=reliefColour('#8d887f','iron')
  revolve(f,tin,[[0,.19],[.012,.195],[.193,.237],[.198,.239],[.203,.234],
    [.199,.23],[.011,.188]],{steps:36,range:90,caps:true})
  f.cyl(0,.121,0,.212,.212,.008,'#68726a',36)
  for(const k of sides){
    f.box(k*.221,.157,0,.033,.061,.097,iron)
    f.beam(k*.225,.16,-.045,k*.286,.189,-.045,.009,iron)
    f.beam(k*.225,.16,.045,k*.286,.189,.045,.009,iron)
    f.cyl(k*.286,.189,0,.009,.009,.107,oak,12,0,half)
  }
  const brush=face(f,.073,0,.38)
  brush.beam(-.023,.055,0,.203,.436,0,.012,iron)
  brush.beam(.133,.314,0,.214,.452,0,.029,edge)
  for(let j=0;j<9;j++)brush.cyl(.01+.007*j,.105+j*.012,0,.036,.036,.01,'#ad8f56',12,-.506)
  brush.cyl(.154,.353,0,.016,.016,.025,brass,12,-.506)
}

// A curved paper label, rolled on the shoulder below the neck, and
// the stack of unpasted stock at the end of the labelling bench.
function labels(p){
  const f=retain(placed(p,.557,0,0,.905),'lion-labels')
  for(let j=0;j<9;j++)f.box(-.108,.004+j*.006,-.121,.132,.006,.084,j%2?paper:'#e1d0ac',j*.006)
  tradePrint(f,'card',-.108,.055,-.121,.13,.081,1,{pitch:-half})
  f.cyl(.043,.051,.074,.072,.064,.102,'#826040',18)
  f.cyl(.043,.103,.074,.063,.063,.014,paper,18)
  f.beam(.045,.092,.074,.123,.32,.068,.021,oak)
  f.beam(.045,.092,.074,.063,.142,.073,.034,brass)
  bottle(f,.157,0,-.119,1,'beer')
  const g=face(f,.157,-.119,pi)
  revolve(g,reliefColour(paper),[[.061,.0376],[.139,.0376]],
    {steps:21,start:-1.231,angle:2.462,range:64})
  tradePrint(g,'card',0,.1,.0385,.079,.059,1,{radius:.0385})
}

// The three gables west of the counting house. Keep the incoming
// cases clear of the bench where the loose returns are sorted.
export function bottleStore(q){
  const f=placed(q.s,0,0,0,q.floor),h=3.299
  slab(q.s,q.bed,q.floor+h+.219,.219,material('wood','#87735a'))
  for(let i=-2;i<=2;i++){
    const u=q.s.w*i/6
    f.box(u,h-.13,-5.231,.152,.26,10.018,oak)
    if(i%2)for(const z of [-3.62,-7.56]){
      f.cyl(u,1.511,z,.071,.093,3.023,iron,14)
      f.cyl(u,2.911,z,.163,.082,.249,iron,14)
      f.cyl(u,.153,z,.109,.145,.306,iron,12)
      f.obstacle(u,z,.237,.237)
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)crate(f,-5.619+i*1.313,0,-9.344+j*1.216,1+(j+i)%2)
  for(const [j,x] of [-3.719,.06,3.935].entries()){
    const p=retain(face(f,x,-1.836),'lion-sorting-bench')
    p.box(0,.864,0,3.285,.081,.864,edge)
    p.obstacle(0,0,3.285,.864)
    for(const k of sides){
      p.box(0,.766,k*.342,3.125,.14,.04,oak)
      for(const j of sides)p.box(j*1.498,.426,k*.322,.096,.852,.094,oak)
    }
    for(let i=-2;i<=2;i++){
      if(i===1)continue
      const u=.557*i
      p.box(u,.93,0,.514,.051,.355,oak)
      for(const k of sides){
        p.box(u,.99,k*.177,.523,.111,.019,edge)
        p.box(u+k*.249,.99,0,.021,.111,.347,edge)
      }
      for(let m=0;m<4;m++)for(const k of sides){
        const a=u+(m-1.5)*.108,b=k*.074
        if(i===0&&m===1)continue
        bottle(p,a,.955,b,i<0?0:j===2?1:5,'beer')
        if(j===2&&i>=0)tradePrint(face(p,a,b,pi),'card',0,1.052,.0385,.079,.059,m%2,{radius:.0385})
      }
      for(const k of sides){
        p.box(u,.991,k*.179,.132,.03,.018,iron)
        for(const t of sides)p.cyl(u+t*.224,.985,k*.189,.006,.006,.012,brass,8,0,half)
      }
    }
    // The stock of empty cases sits on a second pair of bearers.
    for(const k of sides)p.box(0,.186,k*.295,3.071,.092,.066,oak)
    for(let i=-2;i<=2;i++){
      const g=face(p,.548*i,0)
      g.box(0,.243,0,.524,.026,.664,edge)
      for(const k of sides){
        for(let m=0;m<3;m++){
          g.box(k*.251,.298+m*.095,0,.025,.077,.661,oak)
          g.box(0,.298+m*.095,k*.318,.527,.077,.027,edge)
        }
        for(const t of sides)g.box(t*.221,.393,k*.281,.043,.291,.042,oak)
      }
    }
    ;[rinse,corkPress,labels][j](p)
  }
  for(const x of [-4.81,0,4.81])gasPendant(f,x,-4.49,h,2.48)
}
