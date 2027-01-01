// The 1841 auction describes a front market or smoking room and a
// bar with an adjoining parlour. The panelling and fireplace in NHLE
// 1047097 aren't located by floor. Infer an older chimney on the party
// and a later grate. The front tables, game and lighting are staged.
import {face,pi,sides} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture} from '../../architecture/sittingRoom.js'
import {tankard} from '../../architecture/innFittings.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {luggage} from '../north/randolphRooms.js'
import {matchStand} from '../north/eagleRoomDetails.js'
import {shade} from '../north/lambRooms.js'
import {black,ebony,elm,nut,brass,old,steel,edge,frame,pipe,turned} from '../north/lambCabinet.js'
import {entry} from '../../survey/maidenhead.js'

const oak=material('wood','#67412b'),timber=material('wood','#523326')
const plaster=material('render','#f1dfbf'),ochre=material('paint','#b78446')
const green=material('tile','#28564a'),hearth=material('slate','#51473e')
const height=3.24,back=-6.92

function floor(f,l,r){
  const width=r-l,x=(l+r)/2
  f.box(x,-.321,-3.61,width,.598,6.62,timber)
  const wood=['#96663f','#ac7c54','#a8764d','#906340','#a9744c'].map(t=>material('floorboard',t))
  for(let i=0;i<42;i++){
    const w=6.62/42,z=-.3-w*(i+.5)
    for(let a=l,j=0;a<r-.001;j++){
      const b=Math.min(r,a+(j?3.43:.99+.585*(i%4)))
      f.box((a+b)/2,-.012,z,b-a-.002,.024,w-.002,wood[(i*3+j)%5])
      a=b
    }
  }
  // Encaustic inset with two courses of small checks at the threshold.
  const p=face(f,entry,-.3),red=material('tile','#a24b30'),cream=material('tile','#ddba87')
  p.box(0,.001,-.934,1.87,.003,1.87,black)
  for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
    const x=i*.124,z=j*.124-.934,d=Math.max(Math.abs(i),Math.abs(j))
    const c=d===7?red:d===6?(i+j)%2?cream:green:d===5?green:cream
    p.box(x,.003,z,.121,.004,.121,c)
    if(d<5&&(i+j)%2===0)p.box(x,.005,z,.069,.002,.069,i%2?red:green,pi/4)
  }
  f.box(x,height+.028,-3.61,width,.056,6.62,plaster)
  for(const z of [-.388,-3.596,-6.834]){
    f.box(x,height-.075,z,width,.151,.175,oak)
    for(const k of sides)f.box(x,height-.15,z+k*.069,width,.032,.033,timber,0,0,pi/4)
  }
  for(const u of [l+.094,0,3.434,r-.094]){
    f.box(u,3.131,-3.61,.19,.218,6.62,timber)
    for(const z of [-.461,-6.759]){
      f.box(u,3.021,z,.231,.249,.279,oak)
      f.beam(u,2.804,z,u,3.031,z+(z<-1?.409:-.409),.118,oak)
      for(const k of sides)f.cyl(u+k*.117,2.971,z,.014,.014,.012,elm,10,pi/2)
    }
  }
}

function dado(p,a,b,h=1.14){
  const x=(a+b)/2,w=b-a,n=Math.ceil(w/.535)
  for(let j=0;j<n;j++)
    panel(face(p,a+(j+.5)*w/n,.027),{width:w/n-.003,height:h,colour:oak})
  p.box(x,.064,.038,w,.128,.081,timber)
  p.box(x,h-.027,.044,w,.067,.097,oak)
  edge(p,x,h-.058,.085,w,nut)
  p.box(x,h+.016,.063,w,.031,.129,elm)
  if(h<1)return
  p.box(x,2.49,.021,w,.064,.054,timber)
  edge(p,x,2.477,.049,w,nut)
  p.box(x,2.598,.01,w,.021,.022,ochre)
}

function privateDoor(p,x){
  const g=face(p,x,0)
  g.box(0,1.101,.046,1.056,2.202,.089,timber)
  for(const k of sides){
    g.box(k*.568,1.123,.065,.108,2.246,.129,oak)
    for(const [v,h] of [[.066,.862],[.969,1.17]])
      panel(placed(g,k*.237,.104,0,v),{width:.468,height:h,colour:oak})
    g.cyl(-.515,1.09+k*.762,.137,.012,.012,.163,old,10)
  }
  g.box(0,2.243,.06,1.243,.113,.136,oak)
  edge(g,0,2.274,.124,1.329,nut)
  g.box(.429,1.018,.145,.074,.179,.018,old)
  g.ball(.429,1.066,.193,.042,.042,.048,brass)
  g.ball(.429,.97,.156,.009,.017,.004,black)
}

function hangingLight(f,x,z,y){
  const p=face(f,x,z)
  p.cyl(0,(y+height)/2,0,.014,.014,height-y,brass,12)
  p.ball(0,y,0,.16,.176,.16,{gas:'#ffdf9f',burner:3})
  shade(p,y,height)
}

export function maidenheadRoom(f,l,r){
  floor(f,l,r)
  const front=face(f,0,-.3,pi),rear=face(f,0,back)
  const south=face(f,l,0,pi/2),north=face(f,r,0,-pi/2)
  dado(front,-r,-entry-.844,.643)
  dado(front,-entry+.844,-l,.643)
  dado(south,.3,3.901)
  dado(south,5.759,6.92)
  dado(north,back,-.3)
  dado(rear,l,-2.472)
  dado(rear,-1.228,.12)
  dado(rear,4.72,5.051)
  dado(rear,6.295,r)
  privateDoor(rear,-1.85)
  privateDoor(rear,5.673)
  picture(south,1.93,1.783,.015,1,1.144,2.49)
  picture(north,-1.94,1.801,.015,3,1.208,2.49)
  porterRack(face(north,-4.763,0))
  chimney(face(south,4.83,0))
  table(f,-2.2,false)
  table(f,5.62,true)
  screen(face(f,-.245,0,pi/2))
  screen(face(f,3.748,0,pi/2))
  hangingLight(f,-2.2,-1.94,2.171)
  hangingLight(f,5.62,-1.94,2.171)
  hangingLight(f,1.8,-2.849,2.349)
  hangingLight(f,-1.164,-4.971,2.23)
}

// The gate in the cast insert sits ahead of the coal bed. The hood
// steps back between the green cheeks, inside a much wider fireplace.
function chimney(p){
  p.obstacle(0,.409,1.858,.818)
  p.box(0,1.56,.104,1.858,3.12,.213,plaster)
  p.box(0,.021,.513,1.742,.042,.612,hearth)
  const g=face(p,0,.191),stone=material('ashlar','#b49a73')
  g.box(0,.511,.047,1.253,.952,.113,hearth)
  g.box(0,.382,.108,.469,.694,.029,black)
  for(const k of sides){
    const x=k*.7
    g.box(x,.557,.14,.224,1.066,.303,stone)
    g.box(x,.141,.173,.269,.196,.339,stone)
    g.box(x,1.009,.169,.282,.139,.341,stone)
    for(const u of [.622,.676,.747])g.cyl(k*u,.602,.294,.019,.019,.711,stone,10)
    g.box(.459*k,.479,.178,.489,.878,.173,black)
    for(const t of [.219,.405,.554])g.box(k*t,.449,.273,.017,.811,.018,steel)
    for(let j=0;j<6;j++){
      const y=.106+.122*j
      g.box(.309*k,y,.273,.16,.117,.032,green)
      for(const i of sides)g.box(.309*k+.038*i,y,.29,.043,.043,.004,ochre,0,pi/4)
    }
  }
  for(const r of [.218,.235]){
    const path=Array.from({length:29},(_,i)=>{
      const a=i*pi/28
      return [r*Math.cos(a),.479+r*Math.sin(a),.311]
    })
    pipe(g,[[r,.048,.311],...path,[-r,.048,.311]],.009,steel,[0,0,1])
  }
  for(let i=0;i<28;i++){
    const a=(i+.5)*pi/28
    g.box(.237*Math.cos(a),.479+.237*Math.sin(a),.213,.064,.03,.181,black,0,a)
  }
  g.box(0,.798,.22,1.094,.219,.181,black)
  g.box(0,.858,.312,.887,.093,.019,hearth)
  g.box(0,1.015,.121,1.29,.224,.344,stone)
  g.box(0,.094,.277,.411,.085,.205,black)
  g.cyl(0,.094,.392,.02,.02,.048,old,12,0,pi/2)
  for(let i=0;i<4;i++)g.box(0,.145+i*.064,.392,.422,.021,.021,black)
  for(const k of sides){
    g.box(k*.211,.259,.392,.022,.274,.026,black)
    g.ball(k*.211,.404,.392,.024,.034,.024,old)
  }
  g.ball(0,.21,.329,.166,.056,.049,{gas:'#ff7625',burner:3})
  for(let i=-4;i<=4;i++){
    for(let j=0;j<3;j++)g.box(i*.041,.172+j*.061+.012*Math.sin(i),.274+.037*(j%2),
      .06,.051,.067,j===1?'#9c3713':black,i*.35,0,.39)
    g.ball(i*.042,.28+.032*Math.cos(i*2),.349,.023,.026,.018,i%2?'#ab431b':'#e17d2f')
  }
  for(const k of sides){
    const x=k*.521
    g.box(x,.077,.423,.029,.064,.269,black)
    g.cyl(x,.104,.536,.017,.017,.124,old,12)
    g.ball(x,.178,.536,.021,.029,.021,brass)
  }
  g.box(0,.075,.541,1.062,.058,.024,black)
  pipe(g,[[-.52,.144,.29],[-.52,.144,.54],[.52,.144,.54],[.52,.144,.29]],.011,brass)
  for(let j=-9;j<=9;j++)g.cyl(j*.052,.12,.541,.005,.005,.044,brass,8)
  pipe(g,[[-.57,.049,.511],[-.556,.423,.465],[-.55,.74,.348]],.011,steel,[1,0,0])
  turned(g,-.55,.731,.348,brass,[[0,.019],[.017,.021],[.031,.013],[.093,.017],[.108,.027],[.12,.018]])
  g.box(-.55,.713,.316,.041,.029,.103,old)
  g.box(-.57,.092,.503,.093,.102,.014,black,0,0,-.116)
  // The shelf has stepped ends under two return blocks. A clock
  // beneath the overmantel has individual black chapter strokes.
  for(const k of sides){
    g.box(k*.729,1.151,.161,.287,.136,.379,oak)
    g.box(k*.728,1.073,.338,.192,.199,.061,nut)
    g.ball(k*.728,1.074,.366,.061,.06,.017,elm)
  }
  g.box(0,1.193,.151,1.806,.134,.356,oak)
  edge(g,0,1.192,.318,1.811,nut)
  g.box(0,1.276,.18,1.879,.061,.426,nut)
  for(const k of sides)panel(placed(g,k*.428,.041,0,1.308),{width:.855,height:1.165,colour:oak})
  edge(g,0,2.459,.058,1.849,nut)
  const c=placed(g,0,.211,0,1.307)
  turned(c,.493,0,0,green,[[0,.064],[.015,.071],[.083,.069],[.129,.055],[.159,.062],[.163,.054],[.015,.05]])
  for(let i=0;i<11;i++){
    const u=Math.sin(i*2.4),v=Math.cos(i*2.4)
    c.beam(.493+.023*u,.024,.023*v,.493+.058*u,.247+.049*v,.056*v,.008,i%3?'#dec9a1':'#cd9057')
  }
  turned(c,-.493,0,0,brass,[[0,.074],[.009,.075],[.022,.051],[.038,.025],[.061,.034],
    [.074,.017],[.183,.014],[.212,.038],[.221,.031],[.246,.029],[.253,.044]])
  c.cyl(-.493,.297,0,.018,.018,.09,'#dfceaa',12)
  c.cyl(-.493,.346,0,.002,.002,.009,black,8)
  c.box(0,.029,0,.532,.058,.212,ebony)
  c.box(0,.174,0,.441,.244,.172,oak)
  c.cyl(0,.276,0,.219,.219,.173,oak,32,0,pi/2)
  c.cyl(0,.26,.086,.171,.171,.031,brass,36,0,pi/2)
  c.cyl(0,.26,.103,.154,.154,.009,'#e3d6b9',36,0,pi/2)
  for(let i=0;i<60;i++){
    const a=i*pi/30
    c.box(.137*Math.cos(a),.26+.137*Math.sin(a),.11,i%5?.008:.022,i%5?.002:.007,.004,black,0,a)
  }
  c.beam(0,.26,.113,-.074,.291,.113,.008,black)
  c.beam(0,.26,.117,.049,.362,.117,.006,black)
  c.ball(0,.26,.121,.012,.012,.006,brass)
}

// The ends of the screens are behind the sweep of the door, with a
// full cross aisle at the second pair of chairs. Both faces are seen.
function screen(g){
  const a=.34,b=1.937
  for(const u of [a,(a+b)/2,b]){
    g.box(u,1.036,0,.081,2.072,.099,timber)
    g.box(u,.163,0,.112,.326,.142,oak)
    g.box(u,1.046,0,.107,.124,.138,nut)
    g.box(u,1.941,0,.116,.196,.144,nut)
    turned(g,u,2.046,0,oak,[[0,.069],[.037,.072],[.052,.046],[.089,.027],[.114,.044],[.157,.052],[.207,.02]])
    g.ball(u,2.277,0,.029,.038,.029,brass)
  }
  for(const [y,h,d] of [[1.047,.11,.126],[1.854,.067,.112],[2.025,.08,.136]])
    g.box((a+b)/2,y,0,b-a,h,d,oak)
  for(const u of [a+(b-a)/4,b-(b-a)/4]){
    const w=(b-a)/2-.071
    for(const k of sides){
      panel(face(g,u,k*.027,k<0?pi:0),{width:w,height:1.005,colour:oak})
      const p=face(g,u,k*.13,k<0?pi:0)
      clearPane(p,0,1.458,w,.737)
      frame(p,0,1.457,-.097,w-.032,.704,elm,.012)
      turned(g,u+k*.224,1.88,0,nut,[[0,.019],[.02,.027],[.04,.019],[.059,.011],
        [.078,.023],[.096,.021],[.11,.027]])
      for(const i of sides){
        g.box(u+k*(w/2-.068),1.458+i*.266,0,.065,.065,.014,green,0,pi/4)
        g.beam(u,1.458+k*.261,0,u+i*.161,1.458,0,.008,old)
      }
      g.box(u,1.458+k*.267,0,w-.14,.009,.01,brass)
      g.box(u+k*(w/2-.067),1.458,0,.009,.522,.01,brass)
    }
  }
  g.obstacle((a+b)/2,0,b-a+.106,.14)
}

// Leather seats on turned front legs. The incised line on the crest
// rail follows the same pitch as the splayed back sticks.
function chair(p){
  const leather=material('paint','#74352a')
  p.obstacle(0,0,.443,.416)
  for(const k of sides){
    const u=k*.18
    turned(p,u,0,.153,nut,[[0,.022],[.042,.022],[.059,.016],[.182,.024],[.21,.019],[.216,.027],
      [.242,.028],[.275,.019],[.304,.019],[.319,.028],[.338,.022],[.419,.026]])
    p.beam(u,.007,-.197,u,.411,-.159,.042,oak)
    p.beam(u,.411,-.159,u,.929,-.223,.041,oak)
    p.box(u,.398,0,.04,.068,.338,timber)
    p.beam(u,.201,-.183,u,.201,.153,.023,nut)
    p.box(0,.396,k*.158,.376,.069,.044,oak)
    p.ball(u,.947,-.224,.027,.029,.027,nut)
    for(let j=-3;j<=3;j++)p.ball(k*.211,.439,.051*j,.005,.005,.005,old)
  }
  p.cyl(0,.201,0,.014,.014,.369,nut,10,pi/2)
  p.box(0,.421,0,.432,.026,.399,oak)
  p.box(0,.441,0,.419,.03,.382,leather)
  p.box(0,.598,-.182,.367,.038,.026,nut)
  p.box(0,.889,-.211,.371,.089,.037,oak,0,0,-.122)
  p.box(0,.911,-.191,.319,.006,.006,elm)
  for(let j=-2;j<=2;j++)p.beam(j*.052,.611,-.183,j*.061,.852,-.215,.019,nut)
}

function draughts(p){
  const g=face(p,0,0,.084)
  g.box(0,.009,0,.401,.018,.401,oak)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=(i-3.5)*.046,z=(j-3.5)*.046
    g.box(x,.019,z,.046,.004,.046,(i+j)%2?ebony:'#eac08a')
  }
  const counter=(x,z,white,y)=>{
    const c=white?'#f1d298':'#38201b'
    g.cyl(x,y+.006,z,.017,.018,.012,c,20)
    g.cyl(x,y+.013,z,.014,.014,.003,c,20)
    g.cyl(x,y+.015,z,.011,.011,.002,white?'#dbb37c':'#54301c',20)
  }
  for(const j of [1,3,5,7,8,10,14,17,21,26,33,40,44,46,49,53,55,58,62]){
    const i=j%8,k=Math.floor(j/8)
    counter((i-3.5)*.046,(k-3.5)*.046,j>26,.021)
  }
  for(let j=0;j<5;j++)counter(j<2?-.269:.273,.057*(j%3)-.05,j>=2,0)
}

function table(f,x,game){
  const p=face(f,x,-1.94)
  p.obstacle(0,0,.79,.79)
  for(let i=0;i<4;i++){
    const leg=face(p,0,0,pi/4+i*pi/2)
    leg.beam(0,.116,.039,0,.047,.276,.068,oak)
    leg.ball(0,.032,.285,.048,.032,.062,nut)
    leg.beam(0,.592,.049,0,.696,.214,.049,oak)
  }
  turned(p,0,.058,0,nut,[[0,.092],[.072,.094],[.099,.074],[.126,.083],[.139,.076],
    [.198,.042],[.346,.057],[.4,.087],[.421,.089],[.445,.062],[.492,.046],
    [.52,.063],[.54,.054],[.601,.063],[.644,.148]])
  turned(p,0,.689,0,oak,[[0,.326],[.017,.347],[.028,.341],[.039,.346],[.04,.384],
    [.047,.399],[.061,.399],[.069,.394]],48)
  const t=placed(p,0,0,0,.758)
  for(const k of sides){
    chair(face(p,0,k*.67,k<0?0:pi))
    tankard(t,k*.17,0,k*.27,k>0,k>0?0:pi)
  }
  if(game)draughts(t)
  else{
    const paper=face(t,-.086,-.023,-.28)
    paper.box(0,.005,0,.275,.011,.371,'#dbcaaa')
    tradePrint(paper,'paper',0,.012,0,.27,.368,1,{pitch:-pi/2})
    matchStand(t,.244,0,.041)
    const clay=material('tile','#e4d8ba')
    turned(t,.101,0,-.099,clay,[[0,.017],[.015,.021],[.05,.027],[.064,.03],[.064,.022],[.038,.021]])
    t.cyl(.101,.045,-.099,.021,.021,.004,black,14)
    t.beam(.103,.021,-.079,.136,.004,.151,.011,clay)
  }
}

// The hotel side of the bar. A slatted bench lets a traveller put
// down a trunk beside the stair without closing the narrow aisle.
function porterRack(p){
  p.obstacle(0,.368,1.887,.621)
  for(const k of sides){
    for(const z of [.169,.56]){
      p.box(k*.821,.182,z,.067,.364,.067,oak)
      p.box(k*.821,.052,z,.082,.104,.082,ebony)
      p.ball(k*.821,.307,z+.035,.011,.011,.007,old)
    }
    p.box(k*.821,.323,.368,.071,.079,.555,oak)
    p.box(0,.294,.368+k*.197,1.631,.074,.053,nut)
    p.beam(k*.821,.16,.371,k*.644,.318,.371,.042,nut)
    p.beam(k*.714,1.987,.041,k*.714,2.252,.315,.039,oak)
  }
  for(let j=-2;j<=2;j++)p.box(0,.384,.368+j*.11,1.872,.044,.096,nut)
  luggage(placed(p,-.314,.376,-.026,.412),.795,.358,.436,'#804a2b')
  luggage(placed(p,-.286,.358,.05,.781),.609,.197,.345,'#632f23')
  luggage(placed(p,.485,.358,.018,.412),.633,.265,.391,'#9b693c')
  p.box(0,1.862,.055,1.949,.182,.108,oak)
  edge(p,0,1.9,.104,1.956,nut)
  p.box(0,2.272,.187,1.964,.041,.38,nut)
  edge(p,0,2.245,.364,1.987,oak)
  for(let j=-2;j<=2;j++){
    const u=.378*j
    p.box(u,1.857,.115,.065,.092,.029,old)
    for(const k of sides)p.ball(u,1.857+.032*k,.131,.006,.006,.006,black)
    pipe(p,[[u,1.859,.114],[u,1.824,.182],[u,1.829,.219],[u,1.889,.241]],.012,brass,[1,0,0])
    p.ball(u,1.894,.242,.021,.024,.022,old)
  }
  // Hat box and its cord. A gap beneath the lid catches the light.
  const box=material('paint','#a27440')
  turned(p,.378,2.293,.212,box,[[0,.175],[.014,.179],[.021,.175],[.236,.175],
    [.238,.17],[.242,.17],[.243,.183],[.278,.183],[.282,.178]],32)
  pipe(p,[[.378,2.536,.392],[.378,2.314,.392],[.378,2.303,.334]],.004,timber,[1,0,0])
  tradePrint(p,'card',.446,2.399,.375,.099,.064,1,{radius:.175,roll:-.13})
}
