import * as T from 'three'
import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {arcade} from '../../colleges/magdalenCloister.js'
import {run,face,shell,pitch,sash,opening,door,pediment,arch,stack,pi,sides,
  ash,stone,trim,iron,oak,gilt,slate,lead,pane} from '../central/highSouthStone.js'

// Abingdon c.1910, Berkshire OS 25-inch SU 49 97. Survey dimensions
// and EA 1m DSM minus DTM, checked against Edwardian Postcards of
// Abingdon (www.fettle.org.uk/postcards, filenames below use postmark
// dates). Lost rear ranges and unattributed shop fittings estimated.
const pale='#ddcfb3',grey='#958875',white='#ece0c7',wash='#e0d4bc'
const red='#9a5040',brick='#935e4e',stock='#a88668',tile='#855d4d'
const green='#2c443b',wine='#612f2a',navy='#304049',glass='#324147'
const flags={colour:'#bcb095',height:0,priority:18}

// County Hall and Market House. NHLE 1199601, Town Council, County
// Hall, Market Place. Taunt & Co 159 and 19060416 from the square,
// 19070601 from the High Street. Giant order over the open market,
// carved heads of 1853 and deep modillion cornice renewed in 1896.
// The capitals, acanthus scrolls and masks are modelled in outline.
function pilaster(f,x){
  f.box(x,7.09,.15,.88,11.42,.35,ash)
  f.box(x,1.18,.22,1.16,1.78,.47,stone)
  for(const [y,w,h,d] of [
    [.46,1.34,.31,.64],[.72,1.22,.15,.55],[1.99,1.31,.22,.62],
    [2.15,1.21,.11,.54],[2.26,1.07,.15,.44],[12.15,1,.17,.41],
    [12.69,1.18,.26,.58],[13.03,1.39,.17,.69],[13.17,1.52,.12,.76]
  ])f.box(x,y,d*.44,w,h,d,trim)
  for(const k of sides){
    f.cyl(x+k*.47,12.79,.54,.17,.17,.21,trim,12,0,pi/2)
    f.cyl(x+k*.47,12.79,.66,.078,.078,.058,grey,10,0,pi/2)
  }
  for(let i=-2;i<=2;i++){
    f.beam(x+i*.145,12.21,.34,x+i*.223,12.57,.58,.136,pale)
    f.ball(x+i*.223,12.58,.58,.101,.105,.103,pale)
  }
}

// Round headed court windows. The rectangular glazing has a narrow
// flanking light either side of the centre sash and a fanlight above.
function sessions(f,x){
  const y=11.15,r=1.34
  f.cyl(x,y,.037,r,r,.073,pale,28,0,pi/2)
  f.cyl(x,y,.075,.76,.76,.078,stone,22,0,pi/2)
  f.box(x,9.52,.065,2*r,3.28,.074,glass)
  for(let i=-5;i<=5;i++)f.box(x+i*.231,9.5,.12,.032,3.29,.04,painted)
  for(let i=1;i<12;i++)f.box(x,7.87+i*.273,.128,2*r,.032,.04,painted)
  for(const k of sides){
    f.box(x+k*.777,9.52,.171,.107,3.31,.139,pale)
    f.box(x+k*1.427,9.52,.104,.185,3.55,.243,trim)
    f.box(x+k*1.415,11.12,.164,.264,.157,.299,pale)
    f.beam(x,11.15,.143,x+k*.51,11.68,.143,.062,painted)
  }
  f.box(x,y,.167,2.74,.121,.166,pale)
  f.box(x,7.82,.188,3.23,.186,.44,trim)
  arch(f,x,y,.77,.77,.17,.096,pale)
  arch(f,x,y,1.43,1.43,.155,.192,trim)
  arch(f,x,y,1.57,1.57,.089,.071,pale)
  f.box(x,12.62,.219,.39,.5,.35,trim)
  f.ball(x,12.68,.431,.21,.19,.146,pale)
}
const painted='#c7b997'

function marketBay(f,x,r){
  arch(f,x,4.26,r,r,.076,.17,trim)
  arch(f,x,4.26,r+.173,r+.173,.05,.095,grey)
  for(const k of sides){
    f.box(x+k*(r+.11),2.22,.048,.24,4.18,.206,ash)
    f.box(x+k*(r+.175),4.19,.125,.456,.17,.36,trim)
  }
  const y=4.26+r
  f.box(x,y+.23,.139,.51,.67,.31,trim)
  f.ball(x,y+.17,.327,.216,.292,.148,ash)
  f.ball(x,y+.153,.477,.057,.106,.069,pale)
  for(const k of sides)f.ball(x+k*.156,y+.352,.362,.111,.131,.108,trim)
  sessions(f,x)
}

function hallFace(f,count,bay,rear=false){
  const w=bay*count,r=(bay-1.21)/2
  // A continuous pierced spandrel, with the complete soffit left open.
  arcade(f,w,count,r*2,4.26,r,.98,6.97,true)
  f.box(0,6.56,-.52,w,.85,1.01,ash)
  for(let i=0;i<=count;i++)pilaster(f,bay*(i-count/2))
  for(let i=0;i<count;i++){
    const x=bay*(i+.5-count/2)
    if(rear&&i===1)continue
    marketBay(f,x,r)
    const d=face(f,x,.31)
    d.box(0,15.81,-1.48,1.92,1.66,2.96,ash)
    opening(d,0,15.86,1.51,1.33,2,4,pale)
    pediment(d,0,16.65,2,.54)
  }
  for(const [y,h,d,c] of [[13.35,.22,.53,trim],[13.61,.19,.62,grey],
    [13.98,.64,.45,stone],[14.31,.18,.61,trim],[14.71,.27,1.11,trim],[14.9,.13,1.24,pale]]){
    f.box(0,y,d*.32,w+1.27+d*1.57,h,d,c)
  }
  for(let j=0;j<count*9+1;j++)
    f.box(j*bay/9-w/2,14.5,.403,.191,.229,.731,grey)
}

// A lead skirt around a flat roof. The stair head is offset to the
// west of the cupola. Omit the lift, stair enclosure and museum signs.
function roofDeck(f){
  const corners=[[-11.1,-6.84],[11.1,-6.84],[11.1,6.84],[-11.1,6.84]]
  const top=[[-7.09,-2.64],[7.09,-2.64],[7.09,2.64],[-7.09,2.64]]
  const verts=[]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const a=[corners[i][0],14.95,corners[i][1]],b=[corners[j][0],14.95,corners[j][1]]
    const c=[top[j][0],18,top[j][1]],d=[top[i][0],18,top[i][1]]
    verts.push(...a,...d,...c,...a,...c,...b)
    const n=i%2?12:22
    for(let k=0;k<n;k++){
      const t=k/n
      f.beam(a[0]+(b[0]-a[0])*t,a[1],a[2]+(b[2]-a[2])*t,
        d[0]+(c[0]-d[0])*t,d[1],d[2]+(c[2]-d[2])*t,.057,'#595e5b')
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#73736d',side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  f.add(roof)
  f.box(0,17.95,0,14.4,.21,5.5,lead)
  for(const k of sides){
    balustrade(face(f,0,k*2.55),14,18)
    balustrade(face(f,k*7,0,pi/2),5.1,18)
  }
  // Square lantern, moulded ogee cap, finial and weather vane.
  f.box(0,19.19,0,3.28,2.46,3.28,ash)
  for(let i=0;i<4;i++){
    const g=face(f,0,0,i*pi/2)
    g.box(0,19.24,1.673,2.73,1.67,.133,trim)
    g.box(0,19.24,1.752,2.39,1.39,.076,stone)
    g.box(0,20.32,1.751,3.81,.18,.34,pale)
    for(const k of sides)g.box(k*1.48,19.23,1.643,.26,2.16,.29,pale)
  }
  const curve=[[20.32,1.98],[20.54,1.95],[20.9,1.67],[21.14,1.34],[21.39,.71],[21.65,.36],[22.12,.19]]
  for(let i=1;i<curve.length;i++){
    const [a,A]=curve[i-1],[b,B]=curve[i]
    f.cyl(0,(a+b)/2,0,B*Math.SQRT2,A*Math.SQRT2,b-a,lead,4,0,0,pi/4)
  }
  f.ball(0,22.36,0,.34,.44,.34,lead)
  f.cyl(0,23.38,0,.037,.071,2.64,iron,8)
  f.box(0,23.86,0,1.43,.074,.069,iron)
  f.box(.51,23.86,0,.432,.32,.089,gilt)
  for(const k of sides)f.beam(-.41,23.86+k*.17,0,-.76,23.86,0,.063,gilt)
}

function balustrade(f,w,y){
  f.box(0,y+.11,0,w,.227,.29,trim)
  f.box(0,y+1.05,0,w+.27,.178,.327,trim)
  const n=Math.round(w/.38)
  for(let j=1;j<n;j++){
    const x=w*(j/n-.5)
    f.cyl(x,y+.39,0,.063,.115,.49,ash,7)
    f.cyl(x,y+.787,0,.11,.062,.343,trim,7)
  }
  for(const k of sides){
    f.box(k*w/2,y+.58,0,.355,1.18,.355,pale)
    f.ball(k*w/2,y+1.33,0,.17,.22,.17,trim)
  }
}

function countyHall(){
  const f=site(0,0,-1215.62,9449.55,-.106)
  for(let i=0;i<3;i++)f.box(0,.095*i-.46,0,22.19-i*.69,.966,13.67-i*.66,pale)
  // The upper outline covers the market floor, but only the piers
  // and stair obstruct the walk. Keep the two transverse routes free.
  f.footprint(0,0,20.32,11.55)
  f.box(0,10.73,0,20.22,7.96,11.46,ash)
  for(const k of sides){
    hallFace(face(f,0,k*5.73,k===1?0:pi),4,4.76,k===1)
    hallFace(face(f,k*10.11,0,k*pi/2),2,5.12)
    for(const x of [-9.52,-4.76,0,4.76,9.52]){
      f.box(x,1.88,k*5.12,1.21,4.8,1.22,ash)
      f.block(x,k*5.12,1.41,1.71,false)
    }
    f.box(k*9.52,1.88,0,1.21,4.8,1.22,ash)
    f.block(k*9.52,0,1.71,1.41,false)
  }
  f.box(-2.38,9.4,7.27,5.11,19.91,4.11,ash)
  f.block(-2.38,7.27,5.11,4.11)
  const stairs=face(f,-2.38,9.33)
  door(stairs,0,1.41,2.71)
  for(const y of [5.16,8.77,12.38,16.09])opening(stairs,0,y,1.42,2.23,2,4,trim)
  for(const y of [13.19,18.16,19.27])f.box(-2.38,y,7.2,5.62,.25,4.88,trim)
  for(const k of sides){
    f.box(-2.38+k*2.31,9.61,9.47,.44,19.42,.29,trim)
    for(const z of [5.32,9.12]){
      f.cyl(-2.38+k*2.29,19.87,z,.14,.25,.94,trim,8)
      f.ball(-2.38+k*2.29,20.38,z,.189,.25,.189,ash)
    }
  }
  f.cyl(-2.38,21.22,7.51,.049,.089,4.15,oak,9)
  for(let i=-4;i<=4;i++)f.box(i*2.12,6.59,0,.204,.382,9.64,oak)
  for(const k of sides)f.box(0,6.34,k*2.64,19.13,.27,.27,oak)
  f.cyl(0,5.63,0,.031,.031,1.81,iron,7)
  f.cyl(0,4.63,0,.322,.18,.69,'#e7d8a9',6)
  f.cyl(0,5.08,0,.04,.39,.24,iron,6)
  roofDeck(f)
}

export function abMarket(g){
  countyHall()
  square()
  prudential(g)
  highNorth()
  highSouth()
  stertEast()
  stertWest()
  queenStreet()
  buryStreet()
  lowerBath()
}

function statue(){
  // E. J. Trendell's marble gift for the Jubilee, 1887 (Town
  // Council, Edwin James Trendell). Enclosure and plinth as seen
  // looking east in 19030508, before removal to the Abbey Gardens.
  const f=site(0,0,-1219,9429.1,-.12)
  const marble='#eee6d4'
  f.box(0,.1,0,2.47,.38,2.47,stone)
  f.box(0,.38,0,2.08,.25,2.08,pale)
  f.box(0,1.42,0,1.61,1.88,1.61,trim)
  f.box(0,2.31,0,1.83,.2,1.83,ash)
  f.box(0,2.47,0,2.03,.17,2.03,pale)
  f.cyl(0,3.27,0,.38,.79,1.51,marble,14)
  f.ball(0,4.16,0,.456,.638,.316,marble)
  f.ball(0,4.89,-.046,.247,.298,.255,marble)
  f.cyl(0,5.16,-.052,.226,.184,.154,marble,10)
  for(const k of sides){
    f.beam(k*.326,4.43,0,k*.52,4.05,-.105,.215,marble)
    f.beam(k*.52,4.05,-.105,k*.21,3.98,-.36,.184,marble)
    f.ball(k*.38,3.28,.164,.23,.787,.387,marble)
    f.beam(k*.18,4.57,.09,k*.46,2.71,.715,.24,white)
  }
  for(let i=0;i<4;i++){
    const rail=face(f,0,0,i*pi/2)
    for(const y of [.23,.89])rail.box(0,y,2.39,4.86,.047,.074,iron)
    for(let j=-10;j<=10;j++)rail.box(j*.24,.52,2.39,.039,1.13,.044,iron)
  }
  f.block(0,0,4.87,4.87)
}

function oriel(f,x,y,w,col=trim){
  const p=face(f,x,.78)
  opening(p,0,y,w,1.61,2,1,col)
  for(const k of sides){
    opening(face(p,k*(w/2+.33),-.367,k*.94),0,y,.67,1.61,1,1,col)
    p.box(k*(w/2+.35),y-.96,-.37,.98,.21,.25,col,k*.94)
    p.box(k*(w/2+.35),y+.96,-.37,1.2,.2,.41,lead,k*.94)
  }
  p.box(0,y-.961,-.34,w+.32,.196,.96,col)
  p.box(0,y+1.05,-.27,w+.46,.21,1.26,lead)
}

function fascia(f,label,x,w,c){
  for(const y of [3.02,3.67])f.box(x,y,.191,w+.15,.137,.481,c)
  f.box(x,3.35,.135,w,.57,.274,c)
  if(label)f.sign(label,x,3.35,.285,w-.32,.48,c,gilt)
}

function shop(f,w,c,label='',entry=0){
  const x=entry*(w*.5-.93)
  door(f,x,1.18,2.66,c)
  for(const k of sides){
    const a=k<0?-w/2:x+.72,b=k<0?x-.72:w/2,d=b-a
    if(d<.62)continue
    const p=(a+b)/2
    f.box(p,.28,.109,d,.75,.231,c)
    f.box(p,1.81,.123,d,2.28,.109,{display:glass})
    const n=Math.max(1,Math.round(d/1.16))
    for(let i=0;i<=n;i++)f.box(a+i*d/n,1.79,.23,i%n===0?.134:.047,2.38,.11,c)
    for(const y of [.68,2.58])f.box(p,y,.219,d,.069,.108,c)
  }
  for(const k of sides){
    f.box(k*(w/2-.11),1.5,.22,.192,3.39,.21,c)
    f.box(k*(w/2-.11),3.24,.26,.284,.71,.32,c)
    f.box(k*(w/2-.11),.26,.26,.32,.61,.32,c)
  }
  fascia(f,label,0,w,c)
}

// A transverse roof for each mapped street gable, independent of
// the party wall behind it. The two outer faces meet on the ridge.
function gabled(f,d,h,r,col,roof,n){
  f.box(0,h/2-.69,-d/2,f.w,h+1.38,d,col)
  f.block(0,-d/2,f.w,d)
  for(let i=0;i<n;i++){
    const w=f.w/n,x=w*(i+.5)-f.w/2
    pitch(face(f,x,-d/2,pi/2),0,h,0,d,w,r,roof,col)
    for(const k of sides)f.beam(x+k*w/2,h,.131,x,h+r,.131,.141,trim)
  }
  return face(f,0,-d,pi)
}

function house(ends,d,h,r,n,col,roof,paint,label='',gables=0,entry=0){
  const f=run(...ends)
  const back=gables?gabled(f,d,h,r,col,roof,gables):shell(f,d,h,r,col,roof)
  const three=h>=8.38,w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2,sw=Math.min(1.28,w*.51)
    sash(f,x,three?5.24:h-1.32,sw,three?1.81:1.54)
    if(three)sash(f,x,h-1.13,sw,1.45)
    opening(back,-x,h-1.16,sw,1.29,2,1)
    if(!paint){
      if(i===Math.floor((n-1)/2))door(f,x,1.11,2.44,green)
      else sash(f,x,1.6,sw+.09,1.69)
    }
  }
  if(paint)shop(f,f.w,paint,label,entry)
  stack(f,f.w/2-.48,h+r-.45,-d*.54,2,brick)
  return f
}

function rear(ends,d,h=3.51,r=1.81,col=stock,roof=slate){
  const f=run(...ends)
  shell(f,d,h,r,col,roof)
  const n=Math.max(1,Math.round(f.w/4))
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*f.w
    if(i===0)f.box(x,1.21,.083,Math.min(2.13,f.w*.69),2.64,.175,oak)
    else opening(f,x,1.51,1.27,1.16,2,1)
    if(h>4.61)opening(f,x,h-1.13,1.19,1.11,2,1)
  }
}

function parapet(f,h,col){
  f.box(0,h+.36,-.082,f.w,.91,.43,col)
  f.box(0,h+.84,-.04,f.w+.17,.131,.56,trim)
  f.box(0,h-.15,.175,f.w+.24,.186,.445,trim)
}

function lamp(a,b){
  const f=site(0,0,a,b)
  f.cyl(0,1.86,0,.053,.084,4.1,green,9)
  f.cyl(0,.37,0,.123,.206,1.19,green,9)
  for(const y of [.93,1.1,3.8,3.97])f.cyl(0,y,0,.159,.152,.107,green,9)
  f.cyl(0,4.36,0,.307,.177,.81,'#f5deb3',6)
  f.cyl(0,4.91,0,.09,.37,.34,green,6)
  f.ball(0,5.11,0,.075,.13,.075,green)
  for(let i=0;i<6;i++){
    const x=Math.cos(i*pi/3),z=Math.sin(i*pi/3)
    f.beam(.177*x,3.97,.177*z,.31*x,4.76,.31*z,.038,iron)
  }
}

// Demolished Corn Exchange: opened in 1886, between bank and
// hotel. The big arched opening, narrow gable and figure of Ceres
// follow the description of Francis Frith, Market Place 1924, 76198.
// Interior and rear hall inferred from the 25-inch glazed roof strips.
function exchange(){
  const f=run(-1247.46,9417.2,-1249.03,9404.8)
  gabled(f,14.5,10.46,4.12,red,slate,1)
  for(const k of sides){
    const x=k*5.22
    f.box(x,5.11,.191,1.14,10.27,.51,brick)
    for(const y of [1.22,4.64,8.59,10.47])f.box(x,y,.31,1.48,.26,.81,trim)
    f.beam(k*6.07,10.37,.244,0,14.51,.244,.36,trim)
    f.box(k*3.81,6.55,.093,.439,4.16,.246,trim)
    f.box(k*2.04,2.22,.071,3.62,4.72,.179,stone)
    arch(f,k*2.04,2.7,1.56,1.52,.272,.281,pale)
    f.cyl(k*2.04,2.69,.18,1.42,1.42,.142,pane,22,0,pi/2)
    door(f,k*2.04,2.46,2.73,oak)
  }
  f.cyl(0,8.34,.077,3.56,3.56,.141,pane,32,0,pi/2)
  f.box(0,6.99,.108,7.1,2.83,.147,pane)
  arch(f,0,8.34,3.65,3.65,.191,.332,trim)
  for(let i=-3;i<=3;i++){
    const h=2.78+Math.sqrt(3.56**2-(i*.91)**2)
    f.box(i*.91,5.56+h/2,.231,.133,h,.179,pale)
  }
  f.box(0,8.34,.236,7.44,.176,.175,trim)
  f.box(0,4.93,.186,11.91,.76,.58,trim)
  f.sign('CORN  EXCHANGE',0,4.96,.483,7.74,.496,stone,iron)
  f.box(0,14.61,0,1.04,.31,1.08,trim)
  f.cyl(0,15.43,0,.19,.368,1.42,trim,10)
  f.ball(0,16.26,0,.197,.246,.21,pale)
  f.beam(-.19,16.03,0,-.53,15.54,.08,.137,pale)
  const hall=run(-1276,9408,-1262,9395)
  shell(hall,30,7.42,4.28,brick,slate)
  for(const k of sides)for(let i=0;i<8;i++){
    const x=k*4.18
    hall.box(x,10.1,-6.87-i*2.57,3.86,.107,2.29,'#849292',0,0,k*.279)
  }
}

function square(){
  parcel([[-1248,9403],[-1221,9389],[-1201,9388],[-1183,9420],[-1173,9427],
    [-1175,9435],[-1210,9467],[-1223,9468],[-1249,9451],[-1260,9437]],flags)
  path([[-1214,9394],[-1216,9410],[-1225,9436]],1.43,gravel)
  statue()
  exchange()
  // Bank on the return, brick over a round-arched stone arcade.
  // Visible behind International Stores in 19080207.
  const bank=house([-1246.2,9431.56,-1246.2,9419.7],8.82,10.96,2.4,5,brick,slate)
  parapet(bank,10.96,brick)
  for(let i=-2;i<=2;i++){
    const x=i*2.34
    arch(bank,x,2.43,1.01,1.35,.186,.211,trim)
    bank.box(x+1.15,1.33,.168,.317,3.21,.43,trim)
  }
  const south=face(bank,-bank.w/2,-4.41,-pi/2)
  for(const y of [1.7,5.41,9.52])for(const x of [-3.19,.16,3.49])sash(south,x,y,1.28,1.68)
  rear([-1256.7,9424.1,-1274.8,9424.26],4.76,5.09,2.38)
  // The Queen's Hotel at the head of the market, with the long
  // return along Bury Street. Colour and balcony detail inferred.
  const queens=house([-1237.22,9403.81,-1221.12,9394.61],10,10.08,2.36,6,wash,slate)
  parapet(queens,10.08,wash)
  for(const k of sides){
    oriel(queens,k*6.9,5.38,1.81,pale)
    queens.cyl(k*2.21,1.76,1.47,.183,.234,3.5,trim,10)
  }
  queens.box(0,3.69,.82,5.49,.19,2.12,lead)
  queens.sign('QUEEN’S   HOTEL',0,3.41,1.89,5.57,.57,green,gilt)
  const flank=face(queens,-queens.w/2,-5,-pi/2)
  for(const x of [-3,0,3])for(const y of [1.61,5.42,8.79])sash(flank,x,y,1.16,1.45)
  rear([-1218.9,9393.6,-1209.38,9391.1],6.91,7.21,2.54)
  // 19–21 Market Place, NHLE 1368314, 1048887. Windows, cornice,
  // bowed corner rail and paired frontage at left of Taunt 159.
  const shopFront=house([-1201.09,9418.47,-1191.69,9415.31],10.91,9.53,2.21,2,wash,slate,green)
  parapet(shopFront,9.53,wash)
  for(const x of [-4.53,-1.01,1.01,4.53]){
    shopFront.box(x,6.52,.071,.258,5.97,.215,trim)
    shopFront.box(x,9.23,.141,.41,.23,.31,pale)
  }
  for(const k of sides){
    const g=face(shopFront,k*shopFront.w/2,-5.46,k*pi/2)
    for(const y of [5.41,8.47])for(const x of [-3.37,.05,3.42])sash(g,x,y,1.11,1.55)
    shop(g,10.9,navy)
  }
  for(const q of [[-1228,9443],[-1201,9441],[-1231,9409],[-1184,9422]])lamp(...q)
}

function quoin(f,x,h,col=trim){
  for(let i=0;i<h/.41;i++)f.box(x,.19+i*.41,.045,i%2?.32:.59,.388,.187,col)
}

function awning(f,x,w,c=white){
  f.box(x,2.94,.91,w,.093,1.87,c,0,0,.35)
  f.box(x,2.58,1.79,w,.297,.055,c)
  for(const k of sides)f.beam(x+k*w*.47,2.1,.24,x+k*w*.47,2.68,1.73,.061,iron)
}

function dormer(f,x,h){
  const d=face(f,x,-.61)
  d.box(0,h+.52,-.76,1.54,1.18,1.51,pale)
  opening(d,0,h+.541,1.09,1.01,2,1,white)
  pitch(face(d,0,-.76,pi/2),0,h+1.09,0,1.84,1.6,.71,slate,pale)
}

// The red Prudential offices with the oriel on the corner of The
// Square. Fettle 19071007 and FS-TheSquareandHighStreet, before
// the war memorial replaced the trees. The Post Office, two plots
// eastwards on the 25-inch sheet, has a longer recessed service wing.
function prudential(g){
  const p=run(-1369.22,9430,-1358.05,9432.73)
  gabled(p,11.03,9.46,3.26,red,slate,2)
  const west=face(p,-p.w/2,-5.52,-pi/2)
  for(const [f,w] of [[p,p.w],[west,11.03]]){
    for(const k of sides){
      const x=k*w*.241
      opening(f,x,1.88,3.23,2.15,3,1,pale)
      f.box(x,3.42,.087,3.87,.21,.29,pale)
      for(const j of sides){
        sash(f,x+j*.99,5.69,1.07,1.76,2)
        arch(f,x+j*.99,6.71,.64,.323,.21,.121,trim)
      }
      opening(f,x,8.4,2.19,1.61,3,1,white)
      f.box(x,.46,.078,3.93,.49,.219,pale)
    }
    f.box(0,3.89,.031,w,.21,.153,trim)
    for(const k of sides)quoin(f,k*(w/2-.27),4.36)
    f.sign(f===p?'PRUDENTIAL':'ASSURANCE OFFICES',0,4.29,.083,w*.88,.498,red,trim)
  }
  for(const k of sides){
    const x=k*p.w*.25
    p.gable(x,9.46,.062,.11,3.08,p.w*.49,wash,pi/2)
    for(let i=-2;i<=2;i++)p.box(x+i*.77,9.47+(2.93-.81*Math.abs(i))/2,.15,.081,2.93-.81*Math.abs(i),.073,oak)
  }
  const corner=face(p,-p.w/2,0,-pi/4)
  oriel(corner,0,5.76,1.04,white)
  corner.cyl(0,7.27,.15,.12,1.27,1.1,slate,8)
  corner.ball(0,7.87,.15,.103,.184,.107,gilt)
  const porch=run(-1364.2,9409.5,-1367.1,9417.9)
  shell(porch,10.5,5.78,2.23,pale,slate)
  for(const x of [-2.98,0,2.98]){
    porch.cyl(x,2.55,.037,1.18,1.18,.089,pane,24,0,pi/2)
    door(porch,x,2.25,2.53)
    arch(porch,x,2.53,1.25,1.22,.203,.157,pale)
  }
  const post=house([-1357.96,9432.8,-1341.31,9436.2],12.71,7.37,3.24,4,brick,slate)
  for(const k of sides){
    const x=k*5.21
    pediment(post,x,7.27,4.51,1.99)
    sash(post,x,7.94,.82,1.03)
  }
  post.sign('POST  OFFICE',0,3.6,.135,7.12,.6,green,gilt)
  post.box(4.01,1.26,.215,.582,.97,.416,'#94281e')
  post.box(4.01,1.41,.452,.431,.11,.05,iron)
  rear([-1348.2,9419.4,-1346,9408.8],7.06,6.19,2.33,brick)
  house([-1341.02,9436.22,-1330.14,9437.13],10.7,7.61,2.68,3,wash,slate,green,'',2,1)
  for(const [a,b,h] of [[-1398,9419,11.5],[-1392,9421.9,12],[-1386.2,9425.1,11.2]])tree(g,a,b,h)
}

// Lion Hotel. Nos. 15–17 before the 1936 redevelopment, per Culham
// Ticket Office, Victorian Photographers in Abingdon, and 19060922,
// 19070601-HighStreetAbingdon. Four gables followed by the former
// King's Head pair. The inn registration is on the projecting sign.
function lion(){
  const f=run(-1322.6,9439.03,-1301.21,9439.57)
  gabled(f,11.82,7.41,3.68,wash,tile,4)
  f.box(0,1.64,.089,f.w,3.86,.238,brick)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*f.w*.25
    opening(f,x,1.71,2.51,1.89,3,3,white)
    oriel(f,x,5.15,1.81,oak)
    opening(f,x,8.3,1.5,1.74,2,2,white)
    for(const k of sides)f.beam(x+k*f.w/8,7.41,.203,x,11.09,.203,.179,oak)
  }
  f.box(0,3.56,.18,f.w+.14,.226,.331,oak)
  door(f,5.2,1.21,2.52,green)
  for(const x of [-8,4.23])stack(f,x,10.42,-5.67,4,brick)
  const pair=house([-1301.2,9439.6,-1290.3,9439.5],11,7.15,3.27,2,wash,tile,green,'',2)
  for(const x of [-2.73,2.73]){
    opening(pair,x,8.07,1.44,1.67,2,1)
    pair.box(x,9.59,.156,.136,1.54,.146,oak)
  }
  pair.box(-4.33,6.83,1.29,.082,.086,2.82,iron)
  pair.beam(-4.33,5.69,0,-4.33,6.78,1.87,.088,iron)
  for(const k of sides)pair.sign('LION HOTEL',-4.33+k*.061,5.98,1.96,1.68,.981,green,gilt,k*pi/2)
  rear([-1322,9427.1,-1302,9427.6],7.82,5.57,2.39,brick)
  rear([-1296.87,9427.3,-1298.1,9409.1],4.27,6.31,2.54)
  rear([-1319,9407.6,-1306,9413.8],6.72,5.33,2.62)
  path([[-1328,9437],[-1325,9419],[-1305,9409]],2.02,gravel)
}

// Odd numbers face south. J. Chivers appears on the 19060521 and
// 19070719 photographs, with the small pointed oriel at 13 to its
// west. NHLE 1048872, 1048871 and 1048868. Exact fascia colours
// and the lower lights behind the awnings are interpretations.
function highNorth(){
  house([-1329.8,9437.19,-1323.24,9437.86],10.7,7.46,3.6,2,white,slate,navy,'',1,1)
  lion()
  const thirteen=run(-1290.2,9439.52,-1283.45,9439.43)
  gabled(thirteen,10.65,8.42,3.5,wash,tile,1)
  sash(thirteen,0,8.74,1.45,1.71)
  oriel(thirteen,0,5.31,1.82)
  shop(thirteen,thirteen.w,oak)
  const chivers=house([-1283.43,9439.4,-1274,9439.31],11.65,9.87,2.72,3,wash,slate,wine,'J. CHIVERS')
  parapet(chivers,9.87,wash)
  for(let j=0;j<10;j++){
    const x=-4.54+j*.91
    for(const k of sides)chivers.beam(x,3.69,.311,x+k*.45,4.1,.311,.052,iron)
  }
  house([-1274,9439.28,-1266.5,9439.21],10.24,8.87,2.17,2,white,slate,green,'',0,1)
  house([-1266.5,9439.17,-1260.7,9439],9.87,9.27,2.15,2,stone,tile,oak,'',0,-1)
  const five=house([-1260.69,9439,-1254.08,9438.4],7.35,10.76,2.41,2,red,slate,navy,'',0,1)
  parapet(five,10.76,red)
  for(const k of sides)quoin(five,k*2.98,10.34)
  arch(five,2.37,2.51,.79,.71,.235,.22,pale)
  for(const k of sides)five.box(k*1.67,6.38,.17,1.92,.214,.393,trim)
  const end=house([-1254,9438.51,-1246.39,9438.32],6.13,9.1,1.76,2,wash,slate,green,'INTERNATIONAL STORES')
  awning(end,0,6.96)
  const ret=face(end,end.w/2,-3.065,pi/2)
  shop(ret,6.13,green)
  for(const x of [-1.57,1.57])for(const y of [5.24,7.97])sash(ret,x,y,1.19,1.54)
  rear([-1282,9427.04,-1281,9419.1],9.46,5.29,2.18)
}

// The watchmaker's corner, insurance office's bowed glass and projecting
// HODNETT sign, Fettle 19060521, 19060922, 19070601-HighStreet.
// NHLE 1048874, 1368307, 1048877–78 and 1368308.
function highSouth(){
  const corner=house([-1245.65,9451.65,-1254.9,9453],6.21,10,2.59,2,wash,slate,green,'WATCHES  AND  JEWELLERY',0,-1)
  parapet(corner,10,wash)
  oriel(corner,2.39,5.39,1.52)
  const east=face(corner,-corner.w/2,-3.105,-pi/2)
  for(const x of [-1.52,1.52])for(const y of [5.24,8.7])sash(east,x,y,1.23,1.74)
  shop(east,6.21,green,'WATCHES')
  house([-1255,9453.12,-1262.7,9453.67],12.08,9.04,2.11,2,stock,slate,oak,'',0,1)
  house([-1262.77,9453.64,-1269.52,9453.7],10.23,8.81,2.51,2,wash,tile,wine,'',0,-1)
  house([-1269.6,9453.71,-1273.56,9453.7],10.8,10.1,2.46,1,brick,slate,green)
  const ten=run(-1273.61,9453.74,-1283.83,9453.87)
  shell(ten,11.88,9.61,3.39,wash,tile)
  for(const x of [-3.51,0,3.51])dormer(ten,x,9.58)
  for(const k of sides){
    sash(ten,k*2.54,8.25,1.22,1.63)
    for(const j of sides)sash(ten,k*2.61+j*1.11,5.48,1.17,1.84)
    oriel(ten,k*2.76,1.73,1.88,green)
  }
  door(ten,0,1.28,2.41)
  arch(ten,0,2.47,.87,.65,.26,.219,trim)
  fascia(ten,'COUNTY FIRE OFFICE LTD',0,ten.w,green)
  for(let i=-19;i<=19;i++)ten.box(i*.25,4.09,.18,.039,.83,.045,iron)
  ten.box(0,4.49,.18,9.84,.059,.083,iron)
  const twelve=house([-1283.88,9453.91,-1291.15,9453.94],10.8,9.23,2.31,2,white,slate,green)
  parapet(twelve,9.23,white)
  house([-1291.16,9453.91,-1297.61,9453.86],9.55,8.81,2.62,2,brick,tile,navy,'',0,-1)
  const hodnett=house([-1297.66,9453.8,-1304.71,9453.76],10.81,9.46,2.34,2,'#8c7c69',slate,wine)
  parapet(hodnett,9.46,'#8c7c69')
  for(const k of sides)quoin(hodnett,k*3.31,9.41,red)
  hodnett.box(1.56,5.71,.9,.082,.094,2.09,iron)
  for(const k of sides)hodnett.sign('HODNETT',1.56+k*.057,5.19,1.13,1.73,.639,navy,white,k*pi/2)
  const eighteen=house([-1304.78,9453.7,-1315.6,9453.62],11.3,9.45,3.18,2,red,slate,green)
  const helen=face(eighteen,eighteen.w/2,-5.65,pi/2)
  for(const x of [-3.73,0,3.73])for(const y of [1.63,5.16,8.1])sash(helen,x,y,1.29,1.68)
  // The short run in front of the yard opposite the new Post Office.
  house([-1331.97,9452.09,-1336.8,9451.4],9.38,8.84,2.34,2,wash,slate,oak,'',0,-1)
  house([-1336.86,9451.36,-1344.82,9449.83],11.96,9.12,2.77,2,brick,tile,navy)
  house([-1344.91,9449.82,-1353.71,9447.48],9.12,7.58,2.11,2,wash,slate,green)
  for(const [a,b,w,d] of [[-1304,9474,9,8],[-1294,9473,7,8],
    [-1286,9473,9,7],[-1273,9471,7,4],[-1265,9473,9,6],[-1254,9473,6,7]]){
    rear([a,b,a+w,b],d,4.27,2.04)
  }
  path([[-1317,9465],[-1306,9469],[-1288,9467],[-1262,9470]],2.19)
  lamp(-1288.7,9452.64)
  lamp(-1323.4,9438.84)
}

// No. 3 Stert Street. NHLE 1283172, Town Council history of No 3,
// compared against the older finish still visible on the northward
// postcard postmarked 19290505. The timberwork remains covered here.
function threeStert(){
  const f=run(-1184.9,9399.95,-1182.71,9407.98)
  gabled(f,9.71,7.21,2.32,'#b5aa94',tile,2)
  f.box(0,1.09,.03,f.w,3.83,.096,brick)
  f.box(0,5.06,.14,f.w,4.29,.302,'#b5aa94')
  f.box(0,2.97,.23,f.w+.18,.184,.537,oak)
  const upper=face(f,0,.31)
  for(const k of sides){
    const x=k*f.w*.25
    sash(upper,x,7.76,1.39,1.31)
    opening(face(upper,0,.169),x,4.72,1.83,1.83,3,3,pale)
    const hood=face(f,x,.83)
    pediment(hood,0,5.74,2.14,.91,wash)
    pitch(face(hood,0,-.37,pi/2),0,5.74,0,1.09,2.29,1.05,tile,oak)
    f.box(x,3.59,.417,2.4,.157,.74,oak)
    for(const j of sides){
      f.beam(x+j*.61,3.12,.248,x+j*.61,3.58,.69,.128,oak)
      f.beam(x+j*f.w/4,7.2,.318,x,9.55,.318,.183,oak)
    }
  }
  const base=face(f,0,.1)
  door(base,0,1.1,2.42,oak)
  opening(base,-2.25,1.62,1.95,1.61,3,3,white)
  sash(base,2.23,1.57,1.23,1.86)
  stack(f,0,8.73,-5.64,3,brick)
}

function stertEast(){
  // South from the station approach. No.35–39, brick and slate
  // with a bracketed shop cornice (NHLE 1048836). The lengths of
  // the narrow tradesmen’s courts follow the old property lines.
  const inn=house([-1221.77,9272,-1220.61,9282.7],11.36,8.91,2.76,3,red,slate)
  for(const y of [1.62,5.09,7.81])for(const x of [-3.5,0,3.5])
    sash(face(inn,-inn.w/2,-5.68,-pi/2),x,y,1.21,1.61)
  rear([-1207.69,9279,-1183.15,9273],6.98,5.56,2.47,brick)
  path([[-1221,9285],[-1205.69,9282],[-1179.15,9275]],2.91,gravel)
  rear([-1217.16,9292,-1181.15,9283],5.26,5.07)
  house([-1218.27,9292.98,-1217.0,9300.19],10.12,6.72,3.28,2,wash,tile,navy,'',1)
  house([-1216.96,9300.27,-1215.79,9308.44],9.54,8.93,2.67,3,brick,slate,oak,'',0,1)
  for(const z of [0,7]){
    const f=house([-1215.77+z*.25,9308.5+z,-1214.06+z*.25,9315.4+z],
      6.95,9.27,2.21,2,brick,slate,z?green:navy,'',0,-1)
    for(const x of [-1.77,1.77])arch(f,x,6.17,.721,.265,.129,.147,red)
    for(let i=-4;i<=4;i++)f.box(i*.739,3.834,.124,.143,.29,.31,trim)
  }
  house([-1212.28,9322.48,-1209.98,9330.88],10.82,7.61,3.52,2,wash,tile,wine,'',2,1)
  house([-1209.96,9330.9,-1207.42,9336.67],6.93,6.17,2.59,2,stock,slate)
  house([-1207.4,9336.73,-1205.14,9342.93],10.09,8.61,3.24,2,brick,tile,oak,'',1)
  const narrow=house([-1205.11,9343,-1203.15,9348.38],13.93,7.96,2.69,2,pale,slate,navy,'',0,-1)
  awning(narrow,0,5.21)
  house([-1203.12,9348.41,-1200.95,9354],9.57,6.34,2.54,2,white,tile,green)
  house([-1200.92,9354.04,-1199.21,9358.65],10.29,8.74,2.11,1,red,slate,wine,'',0,1)
  const pair=house([-1199.19,9358.68,-1195.89,9367.54],12.18,9.37,2.78,3,brick,slate,navy)
  parapet(pair,9.37,brick)
  awning(pair,1.83,4.69)
  const low=house([-1195.86,9367.61,-1192.41,9377.58],10.15,6.45,3.19,3,wash,tile,green,'',0,-1)
  dormer(low,2.81,6.45)
  dormer(low,-2.81,6.45)
  house([-1192.38,9377.62,-1190.25,9383.51],8.78,8.96,2.25,2,red,slate,oak,'',0,1)
  const nine=house([-1190.22,9383.52,-1187.69,9392.34],11.52,6.52,2.81,2,wash,tile)
  oriel(nine,1.88,5.03,1.37)
  // Blue brick, rusticated red architraves and two round-arched
  // fanlights, Nos. 5 and 7, NHLE 1048835.
  const blue='#776d63',five=run(-1187.66,9392.36,-1184.94,9399.94)
  shell(five,9.57,9.51,2.67,blue,slate)
  for(const k of sides){
    quoin(five,k*3.78,9.51,red)
    const x=k*2.22
    for(const y of [1.5,4.93,8.07]){
      five.box(x,y,.046,1.74,2.02,.112,red)
      sash(face(five,0,.107),x,y,1.21,1.69)
      five.box(x,y+1,.15,1.76,.17,.18,trim)
    }
    arch(five,k*.74,2.56,.591,.58,.16,.193,red)
    door(five,k*.74,.95,2.32,green)
  }
  stack(five,-3.7,11.8,-4.94,3,brick)
  threeStert()
  house([-1182.69,9408.05,-1181.35,9412.6],10.05,6.24,2.28,2,red,slate,green,'',0,-1)
  for(const [a,b,A,B,d] of [
    [-1206,9299,-1183,9293,5.73],[-1209,9312,-1196,9309,4.17],
    [-1204,9321,-1191,9317,5.12],[-1202,9325,-1189,9321,3.93],
    [-1200,9334,-1185,9330,6.18],[-1189,9342,-1180,9339,4.71],
    [-1191,9351,-1175,9345,5.29],[-1185,9361,-1161,9352,6.02],
    [-1183,9375,-1174,9372,8.23],[-1176,9388,-1163,9383,4.19],
    [-1172,9401,-1156,9395,4.63]
  ])rear([a,b,A,B],d,4.17,2.16)
  lamp(-1189.17,9389.42)
}

function stertWest(){
  // Postcard sent 19240103 looking towards St Nicolas. Large
  // paired bays over the butcher's window, then the lower cottages.
  // Earlier tenants uncertain, so the later fascia names are omitted.
  house([-1230.16,9284.6,-1231.37,9273.13],11.21,7.79,3.32,3,white,tile)
  house([-1228.61,9292.3,-1230.11,9284.66],10.32,8.9,2.41,2,brick,slate,oak,'',0,-1)
  house([-1227.42,9299.56,-1228.59,9292.32],9.76,6.49,2.84,2,brick,tile)
  house([-1226.04,9307.52,-1227.39,9299.62],10.24,7.41,3.73,2,wash,tile,green,'',1)
  house([-1224.39,9314.65,-1226.04,9307.55],12.3,8.65,2.69,2,red,slate,navy,'',0,1)
  house([-1222.77,9321.32,-1224.39,9314.68],10.3,6.41,2.24,2,wash,slate,oak)
  const butcher=run(-1220.18,9331.1,-1222.75,9321.37)
  shell(butcher,9.98,7.21,2.79,brick,slate)
  shop(butcher,butcher.w,wine)
  for(const x of [-4.61,-3.23,3.23,4.61]){
    butcher.cyl(x,1.56,.37,.13,.188,3.03,pale,10)
    for(const y of [.39,2.92])butcher.box(x,y,.39,.47,.17,.46,trim)
  }
  for(const k of sides)oriel(butcher,k*2.43,5.43,2.38)
  parapet(butcher,7.21,brick)
  house([-1217.89,9337.56,-1220.16,9331.15],8.48,6.74,2.14,2,brick,slate,green,'',0,-1)
  house([-1214.12,9347.95,-1217.84,9337.59],9.18,6.1,2.47,4,red,slate)
  house([-1211.86,9353.9,-1214.11,9347.99],9.01,9.63,2.74,2,wash,slate)
  house([-1209.22,9360.81,-1211.85,9353.97],10.18,6.34,2.65,2,brick,tile,green,'',0,1)
  house([-1206.01,9369.15,-1209.19,9360.85],5.61,7.93,3.13,2,pale,tile,navy,'',1,-1)
  house([-1203.52,9376.65,-1206,9369.22],6.03,8.86,2.1,3,red,slate,oak)
  house([-1200.14,9386.59,-1203.51,9376.72],5.98,7.17,3.69,3,white,tile,wine,'',2)
  house([-1197.33,9394.87,-1199.88,9386.78],10.52,8.28,3.41,2,wash,tile,oak,'',1)
  house([-1194.2,9404.97,-1197.32,9394.92],9.62,8.87,2.85,2,brick,slate,green,'',0,1)
  rear([-1243,9298,-1253,9300],5.6,4.71)
  rear([-1238.6,9312,-1247,9314],6.29,5.64)
  rear([-1233.47,9321.52,-1240,9324],5.14)
  rear([-1228,9335,-1235,9337.2],4.71)
  lamp(-1214.02,9346.03)
}

// Queen Street and the short southern return of Broad Street. The
// redevelopment removed both edges. Width, courts and breaks from
// OS SU 49 97; roof forms, finishes and shop uses are provisional.
function queenStreet(){
  house([-1272.05,9279.53,-1282.92,9281.36],6.89,5.74,2.72,3,wash,tile)
  house([-1255.1,9276.21,-1264.83,9277.79],8.73,6.46,2.35,3,red,slate)
  house([-1242.83,9274.32,-1255.01,9276.2],5.19,5.97,2.1,4,brick,slate)
  // The little courts on either side run back in opposite directions.
  house([-1269.25,9293.61,-1270.67,9286.3],6.5,6.11,2.79,2,brick,tile)
  house([-1266.09,9306.6,-1269.19,9293.67],5.19,5.14,2.31,4,stock,slate)
  rear([-1266.07,9308.82,-1285.1,9320.58],6.46,4.98)
  path([[-1266,9307],[-1287,9320]],1.86)
  house([-1260.1,9326.12,-1261.5,9321.45],4.75,5.89,2.19,2,red,tile)
  rear([-1255.87,9343.58,-1260.12,9326.15],5.52,4.17,2.13)
  house([-1262.85,9287.21,-1260.41,9299.44],8.21,5.78,2.57,5,red,tile)
  house([-1260.38,9299.51,-1258.68,9306.42],7.17,6.42,2.71,2,white,slate)
  rear([-1257.51,9309,-1254.42,9319.02],4.97,4.86,2.03)
  house([-1254.4,9319.1,-1250.79,9330.83],5.86,5.12,2.48,4,brick,tile)
  rear([-1250.66,9330.91,-1247.7,9340.58],5.01,3.42)
  // Junction approaching the Queen's Hotel. Narrow wedges of
  // back-to-back buildings between Queen, Stert and Bury Streets.
  house([-1241.2,9360.54,-1252.38,9347.19],5.21,6.52,2.46,5,brick,tile)
  rear([-1232.65,9370.58,-1240.84,9360.7],6.71,4.81,2.08)
  house([-1229.41,9377.83,-1232.44,9370.64],7.88,7.16,2.54,2,pale,slate)
  rear([-1226.21,9385.4,-1229.2,9377.89],6.14,5.86)
  house([-1246.77,9343.71,-1239.91,9351.61],9.55,6.46,2.79,3,wash,tile)
  house([-1239.85,9351.68,-1231.63,9362.07],8.91,5.82,2.36,4,brick,slate)
  rear([-1231.6,9362.19,-1227.26,9368.08],9.65,4.89)
  house([-1226.03,9369.83,-1219.83,9383.44],7.74,6.22,2.71,4,red,tile)
  path([[-1227,9367],[-1216,9363],[-1211,9378]],1.96,gravel)
}

function buryStreet(){
  // Former Bury Street. The corner and north-west boundary at
  // Bath Street are part of abBath. The short lanes and the
  // schoolyard survive on the old plate behind the broken frontage.
  const bend=house([-1318.43,9328.13,-1309.36,9335.21],8.79,7.26,2.84,3,white,tile)
  const flank=face(bend,-bend.w/2,-4.39,-pi/2)
  for(const x of [-2.34,2.34])for(const y of [1.64,5.7])sash(flank,x,y,1.26,1.68)
  house([-1309.33,9335.26,-1300.88,9342.43],7.71,5.89,2.22,3,red,slate)
  house([-1300.83,9342.48,-1295.47,9346.79],8.15,6.53,2.66,2,wash,tile,oak)
  rear([-1310.1,9322.24,-1298.3,9314.16],5.26,5.1,2.18)
  rear([-1295,9336.76,-1289,9331.98],7.26,4.13,2.36)
  path([[-1297,9350],[-1294,9341],[-1270,9322]],1.78,gravel)
  // Edwin Dolby, church schools 1868–69. Town Council biography
  // of Archdeacon Alfred Pott: boys above girls, outside stair
  // and separate single-storey infants’ room. Elevations inferred.
  const school=run(-1290.4,9352.16,-1282.4,9359.23)
  gabled(school,11.16,8.12,3.17,red,slate,1)
  for(const x of [-3.27,0,3.27]){
    for(const y of [2.34,6.29]){
      opening(school,x,y,1.87,2.34,3,3,white)
      arch(school,x,y+1.19,1.06,.37,.18,.164,trim)
    }
  }
  school.cyl(0,8.94,.091,.66,.66,.165,trim,18,0,pi/2)
  school.cyl(0,8.94,.188,.47,.47,.069,iron,18,0,pi/2)
  for(let i=-2;i<=2;i++)school.box(0,8.94+i*.151,.244,.83-.039*i*i,.048,.081,oak)
  const stairs=face(school,school.w/2,-5.54,pi/2)
  door(stairs,3.21,1.18,2.5,green)
  stairs.box(-3.37,5.14,.12,1.3,2.56,.19,green)
  stairs.box(-3.37,3.8,.78,1.94,.22,1.63,stone)
  for(let i=0;i<22;i++){
    const x=4.26-i*.31,y=3.91*(i+1)/22
    stairs.box(x,y/2-.12,.75,.317,y+.24,1.51,stone)
    if(i%3===0)stairs.box(x,y+.454,1.41,.051,1.07,.051,iron)
  }
  stairs.beam(4.26,1.11,1.41,-2.25,4.86,1.41,.072,iron)
  const hall=run(-1284.91,9337.69,-1269.41,9324.92)
  shell(hall,6.89,5.18,2.45,brick,slate)
  for(let i=-2;i<=2;i++)opening(hall,i*3.91,2.76,1.96,2.91,3,4)
  rear([-1276.7,9339.91,-1273.34,9336.85],6.29,3.89)
  parcel([[-1290,9341],[-1263,9320],[-1259,9347],[-1272,9358]],gravel)
  path([[-1280,9359],[-1271,9351],[-1261,9343]],2.23)
  house([-1272.72,9368.26,-1265.28,9374.87],8.89,6.28,2.61,3,red,tile)
  house([-1264.94,9374.6,-1256.46,9382.36],8.34,7.86,2.28,3,wash,slate)
  house([-1256.42,9382.4,-1247.47,9390.94],9.71,6.52,3.31,3,brick,tile,green,'',2)
  house([-1247.38,9391.02,-1242.16,9396.3],10.86,8.71,2.2,2,pale,slate,wine,'',0,1)
  rear([-1258,9346,-1268,9355],6.02,6.16,2.59)
  rear([-1242,9369.32,-1249.4,9360.92],7.12,4.66)
  // Southern side and the smithy yard. Long glazed ranges shown
  // behind the shops are treated as covered market sheds.
  house([-1347.83,9338.75,-1359.1,9340.93],8.69,6.16,2.18,3,red,tile)
  house([-1338.49,9336.94,-1344.54,9338.12],8.31,6.61,2.83,2,brick,slate)
  house([-1332.93,9335.91,-1338.37,9336.92],9.23,5.87,2.69,2,stock,slate)
  house([-1325.86,9335.32,-1329.95,9335.74],5.41,6.24,2.29,2,white,tile)
  house([-1316.02,9340.19,-1323.1,9335.06],6.82,6.91,3.18,2,wash,tile,oak,'',1)
  house([-1309.91,9345.45,-1314.62,9341.48],10.38,5.86,2.52,2,brick,tile)
  rear([-1301.09,9353.17,-1307.51,9347.54],7.9,4.39)
  house([-1294.65,9359.13,-1301.01,9353.24],8.19,5.43,2.35,2,red,slate)
  rear([-1289.14,9364.31,-1294.58,9359.17],7.47,3.46)
  rear([-1285.52,9375.34,-1294.43,9367.03],9.32)
  rear([-1323.29,9372.9,-1319.43,9361.1],4.12,3.69)
  rear([-1332.41,9383.39,-1325.81,9366.76],4.15)
  path([[-1312,9341],[-1325,9358],[-1338,9394],[-1330,9401]],2.21,gravel)
  // The covered market lies in the open court north of the Lion.
  parcel([[-1325,9397],[-1308,9359],[-1265,9392],[-1276,9416]],gravel)
  for(const [x,z,w] of [[-1320,9388,13],[-1311,9380,14],[-1293,9402,10]]){
    const f=run(x,z,x+w*.73,z+w*.68)
    shell(f,4.71,3.31,1.35,stock,'#827b6d')
    for(const k of sides)for(let j=0;j<5;j++)
      f.box((j-2)*w*.18,4.18,-2.35+k*1.01,.162*w,.078,1.69,'#939c99',0,0,k*.52)
  }
}

function lowerBath(){
  // East side of Bath Street down to the Square. The 19071007
  // photograph barely catches the turn behind the trees. The
  // public house is marked on the plate, its height estimated.
  house([-1359.42,9349.4,-1359.47,9355.52],6.73,6.19,2.09,2,wash,tile,navy,'',0,1)
  house([-1359.47,9355.55,-1359.45,9360.09],5.79,5.97,2.66,1,brick,tile,green)
  house([-1359.47,9362.84,-1360.1,9370.92],8.69,7.91,2.61,2,red,slate,wine)
  house([-1360.11,9370.97,-1360.81,9378.19],8.16,6.46,2.74,2,brick,slate,oak,'',0,-1)
  house([-1360.68,9378.25,-1362.13,9385.67],7.52,7.57,3.09,2,pale,tile,green,'',1)
  const pub=house([-1362.26,9385.72,-1364.17,9398.68],12.74,9.47,2.58,4,wash,slate)
  parapet(pub,9.47,wash)
  for(const x of [-4.84,4.84])oriel(pub,x,5.32,1.38)
  house([-1364.19,9398.76,-1365.68,9404.16],12.66,6.26,2.68,2,red,slate,navy)
  rear([-1352,9357.42,-1339.94,9358.11],5.31)
  rear([-1334.46,9357.87,-1336.1,9345.84],4.52,4.22)
  rear([-1350.91,9374.51,-1340.15,9377.72],5.46,4.12)
  rear([-1347.31,9380.34,-1340.12,9382.38],4.37)
  rear([-1331,9394,-1325.64,9396.58],8.21)
  path([[-1360,9361],[-1336,9362],[-1321,9365]],2.43,gravel)
  path([[-1366,9405],[-1341,9407],[-1322,9411]],2.54,gravel)
}
