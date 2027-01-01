// Gravity plant inside Kinder's 1882 shell. The duties and fittings
// follow contemporary practice, not a surviving schedule of machinery.
// Malt descends through the mill and grist case to the mash tun. The
// copper feeds the coolers by pump and the squares receive cooled wort.
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {floors,towerLocal} from '../../survey/hanleyTower.js'
import {spindle,tunRadius,mashX,copperRadius,copperX,coolerOrigin,coolerPoint,coolerFloor,loft} from '../../survey/cityBrewery.js'
import {squareDatum} from '../../survey/hanleySquares.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

const pi=Math.PI,half=pi/2,both=[-1,1]
const oak=material('wood','#97613e'),dark=material('wood','#653a25'),brick=material('brick','#994831')
const red=material('paint','#973b2b'),green=material('paint','#325245'),iron=material('iron','#373934')
const steel=material('iron','#9f9f92'),brass=material('brass','#c09345'),copper=material('brass','#b6653a')
const stone=material('ashlar','#bcac93'),cloth='#c7ac81',belt='#664027'
const amber=material('brass','#cd8c3a'),black=material('iron','#222627')

function stud(f,x,y,z,r=.018){
  f.cyl(x,y,z,r*1.31,r*1.31,r*.32,black,12,0,half)
  f.cyl(x,y,z+r*.5,r,r,r*.87,steel,6,0,half)
  f.cyl(x,y,z+r,r*.515,r*.515,r*.24,iron,12,0,half)
}
function sleeve(f,x,y,z,r,c){
  f.cyl(x,y,z,r*1.55,r*1.55,r*.64,c,24)
  for(const k of both)f.cyl(x,y+k*.249*r,z,r*1.78,r*1.78,.206*r,c,24)
  for(let i=0;i<8;i++){
    const a=pi*i/4,u=x+r*1.445*Math.sin(a),v=z+r*1.445*Math.cos(a)
    f.cyl(u,y,v,r*.121,r*.121,r*1.141,steel,6)
  }
}
// Screw-down oil cups. The lower vessel is interrupted by its
// inspection slit, with the oil below a short length of clear glass.
function lubricator(f,x,y,z){
  for(const [h,r,l,c] of [[.018,.014,.06,brass],[.047,.024,.021,brass],[.07,.02,.036,'#89501e'],
    [.091,.02,.014,'#a8a18b'],[.102,.027,.012,brass],[.121,.006,.027,iron],[.136,.014,.008,amber]])
    f.cyl(x,y+h,z,r,r,l,c,14)
  for(const k of both)f.box(x+.02*k,y+.073,z,.005,.055,.008,brass)
}

// Cast sockets sit over the bends. Leave the joints visible against
// the whitewash even where the tube disappears into the floor.
export function pipe(f,r,colour,...line){
  line.forEach(([x,y,z],i)=>{
    if(i) {
      const [X,Y,Z]=line[i-1],u=x-X,v=y-Y,w=z-Z
      const run=Math.hypot(u,w),length=Math.hypot(run,v)
      const turn=Math.atan2(u,w),rise=Math.atan2(run,v)
      f.cyl(x-u/2,y-v/2,z-w/2,r,r,length,colour,12,0,rise,turn)
      if(length>6*r)for(const t of [r*1.4/length,1-r*1.4/length])
        f.cyl(x-u*t,y-v*t,z-w*t,r*1.42,r*1.42,r*.604,colour,14,0,rise,turn)
    }
    if(i&&i<line.length-1)f.ball(x,y,z,r*1.13,r*1.13,r*1.13,colour)
  })
}
export function gauge(f,x,y,z,r=.118){
  for(const [u,w,h,c] of [[0,r,.086,iron],[.047,r*.967,.026,brass],[.063,r*.84,.009,'#f2e2c5']])
    f.cyl(x,y,z+u,w,w,h,c,32,0,half)
  for(let i=-32;i<=32;i++){
    const a=i*3*pi/128,l=i%4?.075:i%8?.13:.21
    f.box(x-r*(.77-l/2)*Math.sin(a),y+r*(.77-l/2)*Math.cos(a),z+.069,i%4?.002:.004,r*l,.003,i< -24?red:iron,0,a)
  }
  for(let i=0;i<6;i++){
    const a=i*pi/3,u=x+r*.902*Math.sin(a),v=y+r*.902*Math.cos(a)
    f.cyl(u,v,z+.061,.004,.004,.005,steel,12,0,half)
    f.box(u,v,z+.064,.006,.001,.001,black,0,a)
  }
  f.cyl(x,y,z+.076,.011,.011,.008,brass,14,0,half)
}
export function valve(f,x,y,z,r=.143){
  f.cyl(x,y,z-.08,.026,.026,.21,brass,12,0,half)
  f.ball(x,y,z-.16,.062,.073,.063,brass)
  f.cyl(x,y,z-.102,.043,.043,.047,amber,6,0,half)
  for(let i=0;i<6;i++)f.cyl(x,y,z-.072+i*.008,.028,.028,.004,iron,16,0,half)
  for(let i=0;i<32;i++){
    const a=i*pi/16,b=.105+.007*Math.cos(8*a)
    f.box(x-r*Math.sin(a),y+r*Math.cos(a),z,.209*r,r*1.2*b,r*b,red,0,a)
    if(i<3)f.box(x,y,z,r*.116,r*1.98,.015,red,0,i*pi/3)
  }
  f.cyl(x,y,z,.037,.037,.041,red,14,0,half)
  f.cyl(x,y,z+.026,.022,.022,.016,brass,6,0,half)
  f.cyl(x,y,z+.037,.011,.011,.007,iron,12,0,half)
}
function mount(f,x,y,z,w,d){
  f.box(x,y+.044,z,w,.088,d,green)
  for(const k of both)for(const j of both){
    const u=x+k*(w/2-.058),v=z+j*(d/2-.084)
    f.cyl(u,y+.095,v,.043,.043,.016,iron,12)
    f.cyl(u,y+.118,v,.029,.029,.04,steel,6)
  }
}

// The eccentric on the near journal drives a small double-valved
// feed pump. Keep the release cock below the delivery chamber.
function feedPump(f){
  const p=placed(f,-.785,2.237,0,1.23)
  p.cyl(0,0,0,.131,.131,.591,green,32,0,half)
  for(const k of both){
    p.cyl(0,0,k*.262,.157,.157,.039,green,28,0,half)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      p.cyl(.133*Math.cos(a),.133*Math.sin(a),k*.267,.015,.015,.067,brass,6,0,half)
    }
    p.box(.088,-.168,k*.216,.201,.142,.084,green)
    p.beam(.055,-.187,k*.213,.274,-.48,k*.213,.07,green)
  }
  for(const [z,r,w,c] of [[-.331,.086,.103,brass],[-.39,.102,.028,iron],[-.423,.061,.051,amber],
    [.288,.11,.053,green],[.323,.055,.071,brass]])p.cyl(0,0,z,r,r,w,c,20,0,half)
  pipe(p,.03,copper,[0,.42,.09],[0,.06,.09],[0,-.35,.09],[.094,-.35,.09],[.094,-1.27,.09])
  for(const y of [.174,-.18]){
    p.cyl(0,y,.09,.061,.061,.117,brass,16)
    sleeve(p,0,y,.09,.046,brass)
  }
  p.cyl(0,.398,.09,.084,.084,.228,copper,24)
  p.ball(0,.509,.09,.084,.082,.084,copper)
  p.cyl(0,.59,.09,.028,.028,.035,brass,6)
  pipe(p,.03,copper,[0,.302,.09],[-.268,.302,.09],[-.268,1.471,.09],[-5.977,1.471,.09])
  sleeve(p,-.268,.684,.09,.034,brass)
  const tap=placed(p,0,.09,-half,0)
  valve(tap,0,.673,.427,.096)
  pipe(p,.015,brass,[0,0,.354],[0,-.207,.354],[-.134,-.207,.354])
  p.cyl(0,-.108,.354,.036,.036,.041,brass,6)
}

function governorSeat(f){
  // The spindle is carried off the steam chest. A fork on the sliding
  // sleeve takes the throttle linkage, clear of both orbiting weights.
  const p=placed(f,.412,2.597,0,1.795)
  p.box(-.167,-.086,0,.593,.084,.244,green)
  for(const z of [-.087,.087]){
    p.beam(-.057,-.09,z,-.194,-.365,z,.047,green)
    p.cyl(.103,-.027,z,.016,.016,.036,brass,6)
  }
  for(const [h,r,w,c] of [[-.018,.107,.049,green],[.031,.08,.063,green],
    [.071,.093,.031,brass],[.186,.048,.075,brass]])p.cyl(0,h,0,r,r,w,c,24)
  p.box(-.205,.187,0,.298,.037,.045,steel)
  for(const k of both)p.box(-.031,.187,k*.046,.128,.018,.019,steel)
  p.cyl(-.171,.186,0,.031,.031,.104,brass,14,0,half)
  p.box(-.172,.061,0,.036,.251,.029,green)
  p.box(-.353,.063,0,.032,.293,.033,brass)
  p.cyl(-.355,.186,0,.021,.021,.066,black,10,0,half)
}

function engine(f){
  // Crosshead slides above a pair of parallel beds. Keep the swept
  // disc of the near wheel clear right down to the flags.
  const y=1.23
  f.box(0,.204,1.14,1.61,.408,4.35,stone)
  f.box(0,.386,1.14,1.653,.058,4.39,stone)
  f.box(0,.046,1.14,1.717,.092,4.46,stone)
  f.box(0,.444,1.15,.775,.041,4.137,black)
  f.box(0,.468,1.15,.603,.016,3.53,'#503c23')
  for(const k of both){
    const x=k*.51
    mount(f,x,.408,1.17,.401,4.132)
    f.box(x,.605,1.19,.236,.237,3.98,green)
    f.box(x,.747,1.19,.302,.069,3.98,iron)
    for(const j of both)f.beam(x,.718,j*.519,x,y,j*.102,.134,green)
    f.box(x,y,0,.296,.282,.386,green)
    f.cyl(x,y,0,.137,.137,.319,brass,24,half)
    f.box(x,y+.171,0,.306,.083,.425,iron)
    for(const j of both){
      f.cyl(x,y+.221,j*.149,.036,.036,.062,steel,6)
      f.cyl(x,y+.254,j*.149,.019,.019,.024,black,12)
      f.cyl(x,y+.206,j*.149,.045,.045,.014,brass,12)
      f.box(x+.148*k,y+.002,j*.157,.019,.011,.069,brass)
    }
    f.cyl(x,y+.277,0,.027,.042,.122,brass,14)
    f.cyl(x,y+.355,0,.041,.038,.068,brass,14)
    for(const h of [-.105,.105])f.box(.115*k,y+h,1.177,.127,.051,1.114,steel)
    for(const z of [.701,1.669])f.beam(x,.723,z,.181*k,y+.137,z,.074,green)
    f.beam(x,.753,2.58,.292*k,1.17,2.58,.213,green)
    const q=placed(f,x,0,k*half,0)
    for(const h of [.517,.687])q.box(-1.19*k,h,.121,3.926,.009,.008,amber)
    for(let i=0;i<13;i++)stud(q,k*(i*.306-.632),.604,.122,.022)
    for(const z of [.712,1.661,2.335,2.867]){
      f.box(x,.824,z,.265,.092,.172,green)
      for(const j of both)f.cyl(x+k*.074,.887,z+j*.055,.022,.022,.038,brass,6)
    }
    for(const z of [.702,1.66]){
      f.box(k*.149,1.398,z,.212,.061,.144,green)
      for(const j of both)f.cyl(k*.149+j*.067,1.442,z,.022,.022,.032,steel,6)
      lubricator(f,k*.144,1.427,z)
    }
  }
  for(const [z,r,w,c] of [[2.575,.41,1.2,green],[2.02,.437,.092,iron],
    [3.134,.437,.092,iron],[1.956,.175,.155,brass],[3.206,.351,.062,green]])
    f.cyl(0,y,z,r,r,w,c,40,0,half)
  for(const z of [2.119,2.569,3.026]){
    f.cyl(0,y,z,.419,.419,.052,brass,48,0,half)
    f.cyl(0,y,z,.421,.421,.028,amber,48,0,half)
  }
  for(let i=0;i<36;i++){
    const a=i*pi/18
    f.box(.407*Math.sin(a),y+.407*Math.cos(a),2.57,.012,.014,1.008,black,0,-a)
  }
  for(let i=0;i<16;i++){
    const a=i*pi/8
    stud(f,.393*Math.cos(a),y+.393*Math.sin(a),3.184,.031)
    f.cyl(.393*Math.cos(a),y+.393*Math.sin(a),1.961,.028,.028,.055,brass,6,0,half)
  }
  for(const [z,r,l,c] of [[3.234,.314,.022,brass],[3.249,.301,.017,green],
    [3.259,.11,.022,green],[3.278,.086,.036,brass],[3.309,.044,.029,iron]])
    f.cyl(0,y,z,r,r,l,c,40,0,half)
  pipe(f,.026,copper,[0,.917,2.238],[0,.588,2.238],[-.204,.588,2.238],[-.204,.588,3.113],[-.204,.318,3.113])
  f.box(0,y+.412,2.579,.373,.21,.68,green)
  f.box(0,y+.514,2.579,.429,.044,.741,iron)
  for(const k of both){
    for(let j=-2;j<=2;j++)f.cyl(k*.182,y+.544,2.579+j*.148,.017,.017,.032,brass,6)
    lubricator(f,-.105,y+.537,2.579+k*.258)
  }
  feedPump(f)
  governorSeat(f)
  pipe(f,.071,copper,[0,y+.51,2.56],[0,2.609,2.56],[-6.634,2.609,2.56])
  pipe(f,.032,brass,[-.157,1.711,2.56],[-.434,1.711,2.56],[-.434,1.862,2.56])
  gauge(f,-.434,1.97,2.56)
  valve(f,0,2.16,2.706)
  for(const h of [1.824,2.288,2.476])sleeve(f,0,h,2.56,.071,brass)
  // Tangents to the 2:1 flat-belt pulleys.
  const a=(.346-.174)/(2.84-y),b=Math.sqrt(1-a*a)
  for(const k of both){
    const h=2.84-y-a*(.346-.174),d=-k*b*(.346-.174)
    f.box(1.08,y+a*.346+h/2,k*b*.346+d/2,.151,Math.hypot(d,h),.016,belt,0,0,Math.atan2(d,h))
  }
  f.cyl(-.25,2.84,0,.046,.046,3.66,steel,16,half)
  for(const x of [-1.71,.71,1.48]){
    f.box(x,2.84,0,.117,.197,.257,green)
    for(const k of both)f.beam(x,2.84,k*.077,x,3.647,k*.289,.049,green)
    f.box(x,3.616,0,.153,.044,.786,iron)
    f.cyl(x,2.84,0,.074,.074,.167,brass,18,half)
    f.cyl(x,2.84,0,.053,.053,.182,black,16,half)
    lubricator(f,x,2.938,0)
    for(const k of both)f.cyl(x,3.58,k*.337,.023,.023,.037,brass,6)
  }
  // Shut-off within reach of the driver on the safe side of the rim.
  const control=placed(f,-1.434,0,-half,0)
  pipe(control,.033,brass,[0,.01,0],[0,1.386,0],[0,1.386,-.127],[0,2.609,-.127],[2.56,2.609,-.127])
  valve(control,0,1.06,.16)
  sleeve(control,0,.896,0,.043,brass)
  sleeve(control,0,1.224,0,.043,brass)
  control.box(0,.043,0,.229,.079,.221,iron)
  for(const k of both)for(const j of both)control.cyl(k*.078,.089,j*.072,.019,.019,.032,brass,6)
}

// The Hall's IPA account in The Sun, Wheatley, Dead Brewers, p.4
// (af316b_d510ef60ca4c4385917ca2f572887302) gives a 165-barrel copper,
// a 17-foot, 50-quarter tun and an underback. Set the brickwork around
// a 4.06 m bowl: a little over two metres of liquor at that diameter.
function boiling(f){
  // Direct-fired copper in a circular brick setting with a cast
  // damper, ashpit, bolted manhole and vapour pipe at the crown.
  // Battered brick casing. Header courses close round the narrow
  // neck. The angle to each joint changes with the bond.
  f.cyl(0,1.017,0,2.122,copperRadius-.024,2.034,'#ad8c75',72)
  const rr=y=>copperRadius-.025*y
  const reds=['#8d4330','#964731','#a65639','#96452f','#92422f']
  for(let j=0;j<26;j++){
    const y=.039+j*.07825,r=rr(y),n=j%2?112:60
    for(let i=0;i<n;i++){
      const a=(i+(j%2?.5:0))*2*pi/n
      f.box(Math.sin(a)*(r-.026),y,Math.cos(a)*(r-.026),
        2*(r-.012)*Math.tan(pi/n)-.006,.072,.052,reds[(i*3+j)%5],a)
    }
  }
  for(const y of [.18,1.127,1.786,2.014]){
    const r=rr(y)+.017
    f.cyl(0,y,0,r,r+.002,.065,iron,64)
    for(let i=0;i<6;i++){
      const q=placed(f,0,0,pi*(i/3-.075),0)
      for(const k of both)q.box(k*.036,y,r+.038,.021,.076,.111,iron)
      q.cyl(0,y,r+.068,.012,.012,.178,steel,12,half)
      for(const k of both)q.cyl(k*.066,y,r+.068,.021,.021,.022,brass,6,half)
    }
  }
  for(let i=0;i<10;i++){
    const r=t=>2.032*Math.sqrt(1-(t/10)**2*.935)
    f.cyl(0,2.069+i*.07,0,r(i+1),r(i),.07,copper,48)
  }
  f.cyl(0,2.042,0,2.17,2.17,.099,brass,48)
  for(let j=0;j<52;j++)f.cyl(2.115*Math.sin(j*pi/26),2.112,2.115*Math.cos(j*pi/26),.027,.027,.046,iron,6)
  for(let j=0;j<12;j++){
    const q=placed(f,0,0,j*pi/6,0)
    for(let i=0;i<10;i++){
      const r=t=>2.032*Math.sqrt(1-(t/10)**2*.935)
      const y=2.069+i*.07
      q.beam(0,y,r(i),0,y+.07,r(i+1),.029,copper)
      q.ball(0,y+.025,r(i+.4),.018,.018,.018,amber)
    }
  }
  // An oblique fire front opens towards the stoker's bay. The two
  // short hinges are through-pinned into a separate cast-iron frame.
  const front=placed(f,0,0,-1.04,0)
  for(const [y,h,w] of [[.318,.251,.687],[.773,.516,.81]]){
    front.box(0,y,2.142,w+.094,h+.055,.142,iron)
    for(const k of both){
      const x=k*w*.232
      front.box(x,y,2.223,w*.447,h*.87,.049,green)
      front.box(x,y,2.249,w*.361,h*.695,.027,iron)
      for(const j of both){
        front.box(k*w*.362,y+j*h*.293,2.267,w*.309,.026,.033,iron)
        front.cyl(k*w*.487,y+j*h*.293,2.252,.025,.025,h*.29,black,16)
        stud(front,x*1.377,y+j*h*.293,2.282,.013)
        stud(front,k*(w*.5+.017),y+j*h*.382,2.213,.019)
      }
      for(let i=-2;i<=2;i++){
        const u=x+i*.049
        front.box(u,y,2.264,.023,h*.351,.011,black)
        front.box(u,y+.01,2.27,.006,h*.265,.006,'#a9441e')
      }
    }
    front.box(0,y+.061,2.286,w*.357,.03,.021,steel)
    front.cyl(.127,y+.06,2.3,.021,.021,.066,brass,12,0,half)
    front.beam(.127,y+.06,2.33,.191,y-.018,2.33,.018,iron)
    front.cyl(.194,y-.061,2.33,.015,.023,.099,dark,12)
  }
  pipe(front,.054,copper,[.61,.684,2.066],[.61,1.485,2.066],[.61,1.485,1.87])
  valve(front,.61,1.202,2.223)
  gauge(front,.61,1.652,2.106,.156)
  pipe(front,.025,brass,[.61,1.423,2.063],[.61,1.562,2.063],[.61,1.562,2.126])
  for(const h of [.759,1.071,1.318])sleeve(front,.61,h,2.066,.049,brass)
  // Pairs of test cocks share a graduated gauge glass.
  for(const y of [.62,1.613]){
    front.cyl(-.594,y,2.081,.036,.036,.318,brass,14,0,half)
    front.cyl(-.594,y,2.181,.061,.061,.124,brass,6)
    front.beam(-.594,y,2.238,-.706,y+.037,2.238,.019,black)
    front.ball(-.706,y+.037,2.238,.024,.024,.023,iron)
  }
  front.box(-.594,1.116,2.133,.122,.894,.017,'#decfad')
  for(let i=0;i<31;i++)front.box(-.553,1.116+(i-15)*.028,2.144,i%5?.021:.037,.003,.004,black)
  for(const k of both)front.cyl(-.594+k*.047,1.116,2.181,.007,.007,.961,brass,12)
  front.cyl(-.594,.961,2.181,.018,.018,.616,'#c08238',16)
  front.cyl(-.594,1.423,2.181,.018,.018,.308,'#b2c0b1',16)
  for(const y of [2.762,2.868])sleeve(f,0,y,0,.169,copper)
  pipe(f,.179,copper,[0,2.658,0],[0,2.918,0],[1.9,2.918,0],[1.9,2.918,-2.867])
  pipe(f,.075,copper,[0,.883,-1.983],[0,.883,-2.749],[-6.19,.883,-2.749])
}

function mash(f){
  // Leave the top open. The submerged rake teeth rise to a bridge
  // below the sparger. The grist pipe comes down off centre.
  const r=tunRadius,n=84,step=2*pi/n
  f.cyl(0,.194,0,r,r,.386,iron,n)
  for(let j=0;j<n;j++){
    const a=j*step,u=placed(f,0,0,a,0)
    u.box(0,.679,r-.037,.187,.968,.074,j%3===2?dark:oak)
    u.box(0,1.154,r-.037,.192,.043,.085,oak)
    if(j%3===0)for(const y of [.423,1.114])u.cyl(0,y,r+.026,.016,.016,.029,brass,8,0,half)
    if(j%7===0)for(const y of [.323,.831,1.014]){
      const v=r+.034
      for(const k of both){
        u.box(k*.078,y,v,.027,.083,.063,iron)
        u.cyl(k*.105,y,v+.01,.018,.018,.025,brass,6,half)
      }
      u.cyl(0,y,v+.01,.009,.009,.27,steel,10,half)
    }
  }
  for(const y of [.323,.423,.831,1.014,1.113])
    for(let j=0;j<n;j++){
      const a=j*step
      f.box(Math.sin(a)*r,y,Math.cos(a)*r,.195,.062,.014,iron,a)
    }
  f.cyl(0,.956,0,r-.078,r-.078,.064,'#9a652c',n)
  // A pale high-water mark at the staves and small rafts of
  // broken malt. Keep the circles swept by the rake arms open.
  for(let j=0;j<73;j++){
    const a=j*pi*2/73,d=r-.152-.025*Math.cos(1.7*j)
    f.box(d*Math.sin(a),.993,d*Math.cos(a),.226,.019,.092,'#d4ae67',a)
    for(let i=0;i<4;i++){
      const b=a+.058*Math.sin(11*i+j),t=d-.061*i-.051*Math.sin(31*j+i)
      f.ball(t*Math.sin(b),.996,t*Math.cos(b),.083-.009*i,.019,.063,i%2?'#c19454':'#dab068')
    }
  }
  for(const [d,a,n] of [[2.24,1.3,15],[.82,1.98,8],[1.95,3.12,8],[1.62,4.24,12],[2.18,5.66,23]]){
    for(let j=1;j<=n;j++){
      const t=d+.073*Math.sin(3.71*j),b=a+j*.033
      f.ball(t*Math.sin(b),.99,t*Math.cos(b),.071,.014,.066,j%4?'#b98748':'#cea667')
    }
  }
  for(const k of both){
    f.box(0,1.46,k*(r-.105),.146,.593,.114,green)
    f.box(k*.089,1.746,0,.094,.127,2*r+.153,green)
    for(const h of [1.681,1.812])f.box(k*.104,h,0,.127,.014,2*r+.153,green)
    f.box(0,1.194,k*(r-.124),.389,.054,.224,green)
    for(const j of both){
      f.cyl(j*.14,1.233,k*(r-.096),.021,.021,.029,brass,6)
      f.beam(j*.089,1.283,k*(r-.117),j*.089,1.691,k*2.05,.051,green)
    }
    for(let j=-7;j<=7;j++){
      const u=j*.343
      f.box(k*.141,1.745,u,.014,.13,.036,iron)
      for(const h of [1.712,1.778])f.cyl(k*.154,h,u,.013,.013,.026,steel,8,half)
    }
    for(const z of [-1.957,-.858,.858,1.957]){
      f.box(k*.121,1.917,z,.033,.229,.037,green)
      f.cyl(k*.125,2.059,z,.055,.055,.051,brass,14,0,half)
    }
    for(let i=-12;i<=12;i++)f.cyl(k*.125,2.008,i*.18,.012,.017,.139,brass,10)
    pipe(f,.042,brass,[k*.125,2.059,-2.22],[k*.125,2.059,2.22])
  }
  f.cyl(0,1.621,0,.074,.074,.448,steel,20)
  f.cyl(0,1.869,0,.232,.232,.093,iron,24)
  for(let i=0;i<10;i++)f.cyl(.188*Math.cos(i*pi/5),1.926,.188*Math.sin(i*pi/5),.02,.02,.027,brass,6)
  f.cyl(0,2.055,0,.089,.089,.301,green,24)
  f.cyl(0,2.181,0,.103,.103,.041,brass,24)
  lubricator(f,0,2.204,0)
  f.cyl(-1.429,2.097,0,.035,.035,2.746,steel,18,half)
  for(const x of [-.369,-2.333,-2.71]){
    f.cyl(x,2.097,0,.078,.078,.119,brass,16,half)
    for(const k of both)f.beam(x,2.097,k*.044,x,3.84,k*.284,.033,green)
    lubricator(f,x,2.165,0)
  }
  const draw=placed(f,0,0,-1.215,0)
  draw.box(0,.564,r+.011,.702,.403,.081,green)
  draw.box(0,.564,r+.061,.606,.309,.033,iron)
  for(const k of both){
    for(const j of both)stud(draw,j*.312,.564+k*.151,r+.057)
    draw.box(k*.202,.56,r+.096,.174,.048,.035,black)
  }
  draw.cyl(0,.536,r+.12,.091,.091,.166,brass,20,0,half)
  draw.cyl(0,.536,r+.184,.109,.109,.028,amber,18,0,half)
  draw.cyl(0,.536,r+.201,.074,.074,.011,black,18,0,half)
  draw.box(0,.746,r+.148,.043,.454,.048,steel)
  draw.cyl(0,.94,r+.148,.026,.026,.248,dark,14,half)
  for(const k of both)draw.cyl(k*.113,.94,r+.148,.03,.03,.037,brass,14,half)
  pipe(f,.053,copper,[-.125,2.059,-2.22],[.125,2.059,-2.22],[2.13,2.059,-2.22],[2.13,2.059,-2.599])
  pipe(f,.134,iron,[.95,4.144,0],[.95,3.153,0],[1.392,2.573,0],[1.392,1.661,0])
  sleeve(f,.95,3.481,0,.131,iron)
  sleeve(f,1.392,2.122,0,.131,iron)
  f.cyl(1.392,1.734,0,.14,.238,.167,copper,28)
  // Drain through the floor into the pitched pipe above the underback.
  pipe(f,.053,copper,[.95,.149,0],[.95,-.609,0],[1.252,-.609,0],[1.252,-.686,.03])
}

function bin(f,r,h){
  f.cyl(0,.633,0,r,.219,.779,oak,4,0,0,pi/4)
  const w=r*Math.SQRT2
  f.box(0,1.013+h/2,0,w,h,w,oak)
  f.box(0,1.023+h,0,w-.066,.03,w-.066,'#c1995a')
  for(const k of both){
    for(const j of both)f.box(k*(w/2-.011),(.99+h)/2,j*(w/2-.011),.091,.99+h,.091,dark)
  }
  for(let i=0;i<4;i++){
    const q=placed(f,0,0,i*half,0)
    const t=w/2
    for(let j=-3;j<=3;j++)q.box(j*w/8,1.013+h/2,t,.012,h,.018,dark)
    for(let j=-2;j<=2;j++)q.beam(.055*j,.264,.167,t*.296*j,1.013,t+.005,.018,dark)
    for(const k of both){
      q.beam(.148*k,.258,.16,(t-.021)*k,1.019,t,.061,oak)
      q.beam((t-.011)*k,.229,t,.172*k,.991,t,.06,dark)
      q.box(k*(t-.013),.083,t,.137,.139,.114,iron)
      stud(q,k*(t-.013),.091,t+.058,.017)
    }
    for(const y of [1.054,.977+h]){
      for(const k of both){
        q.box(k*(t-.094),y,t+.034,.283,.077,.02,iron)
        for(const u of [.011,.14,.204])stud(q,k*(t-u),y,t+.046,.012)
      }
      for(let j=-2;j<=2;j++)stud(q,j*t/3,y,t+.021,.011)
    }
    q.box(0,1.022+h,t,.034+w,.048,.068,oak)
  }
  for(const y of [1.054,.977+h])f.box(0,y,0,w+.041,.064,w+.041,iron)
  f.box(0,.061,0,.369,.417,.368,iron)
  // Slide cut-off below the hopper. It can be pulled from the
  // stair side without reaching over the gears.
  const gate=placed(f,0,0,-half,0)
  for(const k of both){
    gate.box(k*.192,.201,.277,.038,.063,.974,green)
    gate.box(k*.065,.204,.629,.024,.021,.199,steel)
    gate.box(k*.201,.692,.334,.037,.034,.496,iron)
    gate.box(k*.201,.676,.573,.052,.172,.051,green)
    stud(gate,k*.201,.692,.606)
  }
  gate.box(0,.201,.301,.379,.016,.594,steel)
  gate.cyl(0,.204,.722,.027,.027,.187,dark,14,half)
  gate.box(0,.723,.495,.394,.218,.057,green)
  gate.box(0,.723,.534,.311,.161,.036,brass)
  gate.box(0,.726,.558,.264,.125,.019,black)
  for(let i=-1;i<=1;i++)gate.box(0,.707+i*.029,.572,.239,.011,.012,steel)
  for(let j=0;j<39;j++){
    const a=j*2.4,b=.041*Math.sqrt(j),d=.129-.027*Math.sqrt(j)
    f.ball(Math.sin(a)*b,1.041+h+d,Math.cos(a)*b,.117,.051,.141,j%3?'#c59854':'#cea564')
  }
}
function mill(f){
  for(const k of both){
    const x=k*.846
    mount(f,x,0,0,.266,1.519)
    for(const j of both){
      f.beam(x,.067,j*.611,x,1.339,j*.347,.119,green)
      f.box(x,1.085,j*.174,.134,.194,.239,green)
      f.cyl(x,1.085,j*.174,.076,.076,.164,brass,18,half)
      f.box(x,1.192,j*.174,.171,.039,.209,green)
      for(const u of both)f.cyl(x,1.227,j*.174+u*.073,.016,.016,.049,steel,6)
      lubricator(f,x,1.212,j*.174)
      f.beam(x,.19,j*.603,x,.847,j*.067,.044,green)
      f.box(x,.205,j*.574,.138,.086,.173,green)
      for(const k of both)f.cyl(x+k*.077,.161,j*.574,.017,.017,.047,brass,6)
    }
    f.box(x,1.349,0,.162,.118,.847,iron)
    f.box(0,1.356,k*.378,1.707,.096,.093,green)
    f.box(0,.752,k*.349,1.518,.153,.049,green)
    for(const y of [.697,.803])f.box(0,y,k*.384,1.475,.009,.016,brass)
    // Roller gap screw and witness marks at both ends of the roll.
    const q=placed(f,x,.338,0,0)
    q.box(0,1.085,.092,.174,.191,.088,green)
    q.box(0,.929,.134,.143,.126,.013,brass)
    for(let j=-4;j<=4;j++)q.box(.01,.938+j*.011,.141,j%2?.042:.076,.002,.003,black)
    q.cyl(0,1.085,.078,.023,.023,.338,steel,14,0,half)
    q.cyl(0,1.085,.156,.049,.049,.055,brass,6,0,half)
    q.cyl(0,1.085,.232,.031,.031,.038,green,10,0,half)
    q.box(0,1.085,.248,.272,.018,.016,steel)
    for(const j of both)q.ball(j*.125,1.085,.248,.024,.024,.024,dark)
  }
  f.cyl(0,.541,0,.657,.196,.865,iron,4,0,0,pi/4)
  for(const y of [.147,.882]){
    const w=.316+(y-.147)*.722
    f.box(0,y,0,w,.039,w,green)
    for(const k of both)for(let i=-2;i<=2;i++)f.cyl(k*(w-.027)/2,y+.023,i*w*.185,.013,.013,.02,steel,6)
  }
  for(const k of both){
    const p=placed(f,0,k*.381,k>0?0:pi,0)
    p.box(0,1.104,.011,1.372,.291,.032,green)
    p.box(0,1.108,.029,1.271,.218,.014,iron)
    for(let i=-7;i<=7;i++){
      const x=.079*i
      p.box(x,1.113,.038,.029,.174,.014,black)
      p.box(x,1.113,.045,.008,.164,.008,steel)
    }
    for(const j of both){
      stud(p,j*.642,1.207,.044,.013)
      stud(p,j*.642,1.008,.044,.013)
      p.cyl(j*.423,1.259,.031,.017,.017,.16,brass,12,half)
    }
    p.box(0,.976,.065,.27,.039,.106,green)
    p.box(0,.994,.128,.315,.033,.034,brass)
  }
  bin(placed(f,0,0,0,1.222),.989,.652)
  f.box(0,3.676,0,.342,1.728,.346,dark)
  f.beam(-.862,1.338,-.41,-1.571,1.042,0,.037,steel)
  f.cyl(-1.606,1.042,0,.038,.039,.163,dark,14,half)
  valve(placed(f,-.815,0,-half,0),0,1.433,.223,.182)
  for(const k of both)f.box(1.107,2.189,-.174+k*.205,.126,2.21,.011,belt)
  f.cyl(.412,3.242,-.174,.039,.039,2.131,steel,16,half)
  for(const x of [-.383,1.422]){
    f.box(x,3.51,-.174,.078,.624,.132,green)
    f.cyl(x,3.242,-.174,.069,.069,.138,brass,18,half)
    f.box(x,3.831,-.174,.178,.1,.804,green)
    for(const j of both)f.beam(x,3.252,-.174,x,3.813,-.174+j*.323,.046,green)
  }
}

function grist(f){
  // Tied sacks on a low rack clear of floor damp, with the seam
  // running from the pinched shoulder to the folded foot.
  for(const k of both)f.box(k*1.207,.087,0,.136,.159,1.322,dark)
  for(let i=-3;i<=3;i++)f.box(0,.176,i*.197,3.411,.042,.191,oak)
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    const u=placed(f,i*.649,j*.612-.298,0,0)
    u.cyl(0,.449,0,.302,.258,.492,cloth,14)
    u.cyl(0,.804,0,.19,.302,.23,cloth,14)
    u.cyl(0,.997,0,.063,.19,.159,cloth,14)
    u.cyl(0,1.096,0,.122,.056,.099,cloth,14)
    u.cyl(0,1.063,0,.087,.079,.039,dark,12)
    u.beam(0,.215,.251,0,.691,.296,.014,oak)
    u.beam(0,.691,.296,0,1.071,.063,.014,oak)
    for(const k of both){
      u.beam(k*.08,.272,.257,k*.177,.697,.232,.037,cloth)
      u.beam(k*.177,.697,.232,k*.031,1.05,.071,.037,cloth)
      u.beam(k*.027,1.061,.071,k*.047,.966,.153,.008,dark)
      u.beam(k*.047,.966,.153,k*.103,.913,.158,.008,dark)
    }
    for(let m=0;m<15;m++)u.box(0,.307+m*.024,.266+m*.002,.033,.004,.009,dark,0,.34)
  }
}

function underback(f){
  // Open collecting back under the tun spout. The pitched gutter
  // falls into the first corner between the supporting legs.
  for(const k of both){
    for(const j of both){
      const x=k*1.208,z=j*.558
      f.box(x,.277,z,.133,.553,.108,green)
      f.box(x,.036,z,.247,.072,.196,iron)
      f.beam(x,.079,z,k*.937,.369,z,.051,green)
      for(const i of both)f.cyl(x+i*.091,.078,z,.019,.019,.031,brass,6)
    }
    f.box(k*1.329,.939,0,.072,1.129,1.319,copper)
    f.box(0,.939,k*.634,2.66,1.129,.067,copper)
    for(const y of [.501,1.407])f.box(0,y,k*.679,2.771,.064,.044,iron)
    for(const y of [.501,1.407])f.box(k*1.373,y,0,.044,.064,1.372,iron)
    f.box(0,1.504,k*.638,2.771,.035,.095,brass)
    f.box(k*1.335,1.504,0,.099,.035,1.222,brass)
    for(const v of [-.545,0,.545]){
      f.box(k*1.372,.953,v,.026,1.023,.042,green)
      for(let i=0;i<6;i++)f.cyl(k*1.392,.523+i*.173,v,.014,.014,.022,brass,12,half)
    }
    for(let j=-3;j<=3;j++){
      f.box(j*.389,.949,k*.691,.044,1.157,.029,green)
      for(const y of [.501,1.407])f.cyl(j*.389,y,k*.72,.015,.015,.026,brass,8,0,half)
    }
  }
  f.box(0,.392,0,2.648,.114,1.276,iron)
  f.box(0,1.172,0,2.585,.031,1.212,'#733e22')
  // Two open rows of sample taps. The draws are individually
  // throttled above a removable, slotted straining tray.
  pipe(f,.037,copper,[1.231,1.662,0],[-1.16,1.662,0])
  for(const z of [-.186,.186])f.box(0,1.313,z,2.386,.127,.03,copper)
  for(let i=-18;i<=18;i++)f.box(i*.064,1.277,0,.052,.018,.379,brass)
  for(let i=-2;i<=2;i++){
    const x=.468*i
    f.cyl(x,1.549,0,.021,.021,.252,brass,16)
    f.cyl(x,1.59,0,.043,.043,.071,brass,6)
    f.cyl(x,1.592,0,.013,.013,.152,steel,12,0,half)
    f.box(x+.019,1.592,.08,.116,.012,.017,black)
    f.cyl(x,1.429,0,.033,.029,.034,amber,16)
  }
  for(const x of [-1.14,1.14]){
    f.box(x,1.386,0,.047,.043,1.35,green)
    f.box(x,1.538,0,.034,.249,.036,green)
    f.cyl(x,1.662,0,.054,.054,.043,iron,16,half)
  }
  for(const h of [1.891,2.761])sleeve(f,1.231,h,0,.044,copper)
  pipe(f,.048,copper,[1.231,2.914,-3.783],[1.231,2.914,0],[1.231,1.605,0])
  pipe(f,.054,copper,[-1.121,.404,0],[-1.121,.18,0],[-1.121,.18,-2.357])
  pipe(f,.039,brass,[-.927,.439,.567],[-.927,.439,.681],[-.927,.961,.681],[-.927,.961,.582])
  valve(f,-.927,.889,.844)
}

export function hanleyPlant(tower){
  const f=retain(tower,'city-brewery-plant')
  for(const [n,[x,draw]] of [[spindle[0],engine],[copperX,boiling],[mashX,mash],
    [spindle[0],mill],[spindle[0],p=>bin(p,1.072,1.197)]].entries())
    draw(placed(f,x,spindle[1],0,floors[n]))
  underback(placed(f,1.371,-1.987,0,floors[1]))
  for(const n of [3,4])grist(placed(f,1.546,-1.764,0,floors[n]))
  for(const [x,z,r,c] of [[3.48,-8.45,.057,copper],[3.69,-8.45,.061,brass],[3.6,-8.667,.084,iron]]){
    pipe(f,r,c,[x,.223,z],[x,16.773,z],[2.972,16.773,z])
    for(const y of floors){
      f.box(x,y+.281,-8.791,.091,.052,.766,iron)
      sleeve(f,x,y+.284,z,r,iron)
      sleeve(f,x,y+.737,z,r,c)
    }
  }
  const [u,v]=towerLocal(242.33,435.57),h=heightAt(...world(...squareDatum))+7.5-tower.datum
  const delta=heightAt(...world(...coolerOrigin))-tower.datum
  const elbow=(x,y,z)=>{
    const [a,b]=towerLocal(...coolerPoint(x,z))
    return [a,delta+y,b]
  }
  pipe(f,.063,copper,elbow(7.93,coolerFloor+6.33,-2.696),[-4.177,h,-2.62],[u,h,-2.62],[u,h,v])
  pipe(f,.071,copper,elbow(7.871,coolerFloor+2,-3.24),[-4.334,floors[0]+2.609,-3.24])
  pipe(f,.075,copper,[copperX-6.19,floors[1]+.883,-8.549],elbow(-2.841,loft-2.381,-8.143))
  // A narrow vertical receiver fits below the hip of the loft.
  const t=placed(f,2.8,-8.253,-.81,15.84)
  t.cyl(0,.565,0,.535,.535,1.123,green,48)
  for(const y of [.095,.832,1.123]){
    t.cyl(0,y,0,.549,.549,.041,iron,48)
    for(let i=0;i<36;i++)t.ball(.547*Math.sin(pi*i/18),y,.547*Math.cos(pi*i/18),.012,.012,.012,brass)
  }
  t.cyl(0,1.148,0,.204,.542,.066,green,36)
  t.cyl(0,1.193,0,.213,.22,.037,iron,28)
  t.cyl(0,1.219,0,.167,.182,.026,green,28)
  pipe(t,.015,steel,[-.073,1.22,0],[-.073,1.278,0],[.073,1.278,0],[.073,1.22,0])
  pipe(t,.034,brass,[0,.276,.472],[0,.276,.593],[0,.703,.593],[0,.703,.462])
  valve(t,0,.492,.733,.103)
  gauge(t,0,.901,.552)
}
