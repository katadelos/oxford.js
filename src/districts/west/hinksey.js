import {pairedTerrace} from '../../architecture/terrace.js'
import {brick,lights} from './grandpontRanges.js'
import {framedSash} from '../../core/sash.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {face,pitch,brickHead,opening,arch,slate,iron,oak,trim,stone,pane,sides,pi} from '../../architecture/range.js'

// OS 25-inch, Grandpont & New Hinksey, c.1900. Each estate has its own
// baseline. Use c.1910 for the later Salter plots, St John's and the
// southern estates. See South Oxford History, Victorian development,
// esp. 1899 sale of Roundabout Close and Farthing's 1891 16 ft lots.
const grand=(u,v)=>[293+.985*u+.172*v,1283-.172*u+.985*v]
const lake=(u,v)=>[398+.8*u+.6*v,1793-.6*u+.8*v]
const south=(u,v)=>[506+.86*u+.51*v,1971-.51*u+.86*v]
const street=(w,...p)=>[p,w,true]
const lane=(...p)=>[p,2.6,false]
export const hinkseyRoads=[
  street(6.2,[291.5,1284],grand(-4,55),grand(-4,104),grand(-2,174),grand(1,223),grand(3,266)),
  street(6.4,[355,1269],grand(63,82),grand(60,125),grand(62,174),grand(69,255)),
  street(6.9,grand(63,82),grand(123,81),[494,1333]),
  street(6.1,grand(62,174),grand(135,164),[516.3,1399]),
  street(6.4,grand(69,255),grand(160,243),[535,1480],[546.35,1478]),
  street(6.3,lake(0,2),lake(114,-2),lake(176,-5),lake(246,-7),[610.9,1623]),
  lane(lake(59,0),lake(59,-41),lake(134,-44)),
  street(4.2,lake(114,-2),lake(114,35),lake(114,126)),
  street(4.8,lake(176,-5),lake(177,48),lake(177,89)),
  lane(lake(14,35),lake(61,34),lake(114,35)),
  lane(lake(14,35),lake(13,82),lake(13,129)),
  lane(lake(62,128),lake(62,65)),
  lane(lake(164,89),lake(165,178)),
  street(4.3,lake(-22,130),lake(13,129),lake(114,126),lake(165,126),lake(235,125),[667,1744]),
  lane(lake(13,61),lake(-14,61),lake(-16,54),[404.5,1852]),
  lane(lake(-22,130),lake(-28,170),south(-10,-34)),
  street(5.4,south(-10,-34),south(-9,10),south(-5,91),south(-2,125)),
  street(6.3,south(-9,10),south(99,6.5),south(196,1),[712,1848]),
  street(6.3,south(-57,93),south(-5,91),south(123,86),south(221,83),[746,1931])
]
const red='#a4553f',brown='#935d49',buff='#bca078',stock='#b58c63',sand='#d7bc90',tile='#87493a'
function line(s,[x,z],[X,Z]){
  const a=(x+X)/2,b=(z+Z)/2
  const p=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  p.w=Math.hypot(X-x,Z-z)
  p.site=placed(s,a,b,Math.atan2(z-Z,X-x),0)
  return p
}
function range(p,d,h,r,c,roof=slate){
  masonry(p,0,h/2-.6,-d/2,p.w,h+1.2,d,c,0,'brick')
  p.block(0,-d/2,p.w,d)
  pitch(p,0,h,-d/2,p.w,d,r,roof,c)
  p.box(0,h-.08,0,p.w,.17,.23,iron)
}
function fence(s,a,b,h=1.5){
  const p=line(s,a,b)
  p.box(0,h/2-.44,0,p.w,h+.88,.25,brown)
  p.box(0,h,0,p.w,.12,.34,sand)
  p.block(0,0,p.w,.25)
}
function window(p,x,y,w,h=1.38,z=0){
  framedSash(p.box,x,y,z,w,h,pane,trim,sand,w>1.18?2:1)
}
function bay(p,x,c){
  p.box(x,.16,.39,1.96,1.26,.84,c)
  p.box(x,1.52,.4,1.94,1.52,.79,trim)
  window(p,x,1.55,1.52,1.4,.795)
  for(const k of sides)p.box(x+.98*k,1.54,.43,.024,1.36,.55,pane)
  p.box(x,2.39,.45,2.19,.17,1.07,sand)
  p.box(x,2.69,.47,2.23,.11,1.24,slate,0,0,.39)
  p.block(x,.42,1.95,.8)
}
// EA 1m DSM minus DTM and Earth (377,1400 and 460,1740):
// ridges 7–9m, rising to 10–11m on Newton Road. Surviving runs give
// plot divisions and bay projections. Rear additions, fences, colours
// and the precise extent of the last phase of building are estimates.
function terraces(s,map,rows){
  for(const [x,z,X,Z,n,h,c,back,bays=0] of rows){
    const w=Math.hypot(x-X,z-Z)/n,d=bays===0?6.65:7.56,r=d*(bays===2?.33:.295)
    const pt=i=>map(x+(X-x)*i/n,z+(Z-z)*i/n)
    const count=Math.ceil(w*n/29)
    for(let j=0;j<count;j++){
      const start=Math.round(n*j/count),end=Math.round(n*(j+1)/count)
      const p=line(s,pt(start),pt(end)),rear=face(p,0,-d,pi)
      range(p,d,h,r,c)
      const band=c===red?buff:red
      p.box(0,h-.31,0,p.w,.17,.16,band)
      p.box(0,2.56,0,p.w,.14,.13,band)
      for(let i=start;i<end;i++){
        const u=w*(i+.5-(start+end)/2),k=i%2?1:-1
        const a=u+k*w*.23,b=u-k*w*.15
        const paint=['#393c30','#63362d','#344443','#342e29','#34404a'][(i+n)%5]
        p.box(a,.92,.081,1.1,2.49,.21,paint)
        p.box(a,2.03,.195,.91,.29,.06,pane)
        p.box(a,2.27,.121,1.36,.17,.3,sand)
        p.box(a,.06,.26,1.21,.22,.49,stone)
        if(bays)bay(p,b,c)
        else window(p,b,1.52,1.24)
        window(p,b,4.17,1.22)
        if(w>=4.67)window(p,a,4.17,.87)
        if(h>=7.5)window(p,b,6.85,1.14,1.21)
        if(bays===2){
          pitch(face(p,b,-.97,pi/2),0,h-.3,0,2.21,2.63,1.87,slate,c)
          window(p,b,h+.14,.63,.61,.139)
        }
        if(i%2===1||i===n-1){
          const f=i%2?u-.46*w:u
          p.box(f,h+r-.04,-d/2,1.21,2.24,.71,red)
          p.box(f,h+r+1,-d/2,1.38,.173,.81,brown)
          for(const side of sides)p.cyl(f+side*.276,h+r+1.38,-d/2,.112,.14,.61,'#92533b',7)
        }
        window(rear,-a,4.06,1.13,1.18)
        rear.box(-a,.92,.04,1,2.27,.1,paint)
        yardAndRail(s,p,rear,i,u,k,a,b,w,d,c,back,bays)
      }
    }
  }
}
function yardAndRail(s,p,rear,i,u,k,a,b,w,d,c,back,bays){
  if(back>0){
    const l=Math.min(back,i%3?3.32:4.71)
    const yard=face(p.site,u,-d,pi)
    yard.box(0,-.14,back/2,w,.31,back,i%3?'#908966':'#818559')
    if(back>12&&i%4===1)tree(s,...p.site.point(u+k*.69,-d-.68*back),4.8+i%3)
    if(back>9&&i%3!==1){
      yard.box(k,.79,back-1,1.56,2.59,1.91,stock)
      yard.box(k,2.14,back-1,1.76,.13,2.12,slate,0,0,-.106)
    }
    rear.box(-b,1.1,l/2,2.29,3.18,l,c)
    rear.box(-b,2.84,l/2,2.44,.13,l+.28,slate,0,0,.081)
    rear.block(-b,l/2,2.29,l)
    rear.box(-u+w/2,.37,back/2,.135,1.91,back,brown)
    rear.block(-u+w/2,back/2,.15,back)
    rear.box(-u,.48,back,w,1.85,.14,brown)
    rear.block(-u,back,w,.14)
  }
  if(bays){
    p.site.box(a,-.11,1.27,1.02,.28,2.52,stone)
    p.box(b,.032,2.02,w*.65,1.27,.2,c)
    p.box(b,.68,2.02,w*.67,.127,.24,sand)
    for(const side of sides)p.box(b+side*w*.3,.44,2.02,.22,1.14,.255,c)
    p.box(b,.92,2.02,w*.625,.066,.059,iron)
    p.block(b,2.02,w*.65,.2)
  }
}

// Farthing's 16-foot module continues across a bend. Keep the paired
// entrances handed across each change of level, including odd groups.
function grandpontTerraces(s,rows){
  for(const [x,z,X,Z,n,h,c,back,bays=0] of rows){
    const pt=i=>grand(x+(X-x)*i/n,z+(Z-z)*i/n)
    const w=Math.hypot(x-X,z-Z)/n,d=bays?7.56:6.65,r=d*.295,count=Math.ceil(w*n/29)
    for(let j=0;j<count;j++){
      const start=Math.round(n*j/count),end=Math.round(n*(j+1)/count)
      const p=line(s,pt(start),pt(end)),wall=brick(c),band=c===red?buff:red
      const {front,rear,plots}=pairedTerrace(p,{
        id:'grandpont/estate-'+x+'-'+z+'-'+(j+1),period:'1907',
        source:'OS Grandpont, EA DSM and Earth 377 1400. Woolley, Victorian Development, 1891 lots.',
        inferred:'Construction sequence, door colour, rear projections and gardens',
        houses:end-start,width:p.w,depth:d,base:-1.2,eaves:h,roof:{rise:r,cover:slate},wall,
        firstHand:start%2?1:-1,doorInset:w*.27,windowFraction:.15
      })
      for(const y of [2.68,h-.31])front.course({y,height:.14,depth:.14,material:band})
      for(const {id,index,x:u,hand:k,window:b,door:a} of plots){
        const i=index+start
        const paint=['#393c30','#63362d','#344443','#342e29','#34404a'][(i+n)%5]
        front.door({id:id+'-entry',x:a,width:.92,height:1.96,fanlight:'square',fanHeight:.27,paint})
        front.box(a,.046,.26,1.21,.15,.49,stone)
        brickHead(front,a,2.37,1.06,band)
        if(bays){
          const span=Math.min(2.11,w*.46)
          front.bay({id:id+'-bay',x:b,width:span,frontWidth:span,projection:.795,
            base:-.62,top:2.67,lights:1,columns:2,y:1.55,height:1.4,surround:wall,courses:[2.52]})
          front.obstacle(b,.397,span,.795)
        }else lights(front,id+'-parlour',b,1.52,1.24,1.38)
        lights(front,id+'-room',b,4.17,1.22,1.38)
        brickHead(front,b,4.87,1.22,band)
        if(w>=4.67)lights(front,id+'-landing',a,4.17,.87,1.38,1)
        if(h>=7.5)lights(front,id+'-attic',b,6.85,1.14,1.21)
        if(i%2===1||i===n-1){
          const f=i%2?u-.46*w:u
          p.box(f,h+r-.04,-d/2,1.21,2.24,.71,wall)
          p.box(f,h+r+1,-d/2,1.38,.173,.81,brown)
          for(const side of sides)p.cyl(f+side*.276,h+r+1.38,-d/2,.112,.14,.61,'#92533b',7)
        }
        lights(rear,id+'-back',-a,4.06,1.13,1.18)
        rear.door({id:id+'-yard',x:-a,width:.89,height:1.97,kind:'boarded',paint})
        yardAndRail(s,p,rear,i,u,k,a,b,w,d,c,back,bays)
      }
    }
  }
}
function grandpont(s){
  grandpontTerraces(s,[
    // Marlborough, east and west. Leave the school and footpath open.
    [-10,50,-6,2,10,5.63,red,18],[-10.6,99,-10.6,60,8,5.53,brown,5],
    [-8,158,-10.6,102,11,5.61,stock,4],[-5,202,-8,158,9,5.48,red,6],
    [2,41,1,88,10,5.56,brown,18],[1,93,2,122,6,5.63,buff,18],
    [2,122,4,171,10,5.58,red,18],
    // Chilswell and Kineton on Salter's land.
    [55,79,56,27,10,5.68,brown,14,1],[54,124,54,86,8,5.55,red,13,1],
    [70,28,70,76,9,5.93,red,12,1],[70,89,69,122,7,5.57,stock,13,1],
    [56,170,54,126,9,5.55,brown,14],
    [68,126,68,136,2,5.57,stock,6],
    [94,74,127,73,7,5.79,stock,18,1],[127,73,151,73,5,5.85,red,18,1],
    [151,89,115,89,8,5.71,brown,20,1],[115,89,94,90,4,5.84,red,20,1],
    // Newton Road.
    [70,166,113,160,9,5.73,stock,21,1],[113,160,157,153,9,5.89,red,20,1],
    [147,170,115,175,7,7.91,brown,21,1],[115,175,71,181,9,5.82,red,21,1],
  ])
  // South of Newton Road, continuing towards Edith Road.
  terraces(s,grand,[
    [-4,220,-4,214,1,5.44,brown,6],[-3,264,-4,226,8,5.41,stock,4],
    [8,200,9,218,4,5.52,brown,18],[9,218,10,263,9,5.64,stock,18],
    [63,260,56,183,16,5.61,red,14],
    [76,248,119,242,9,5.85,stock,20,1],[119,242,169,235,10,5.87,red,20,1],
    [130,254,101,258,6,5.78,red,17,2],[101,258,70,262,6,5.64,buff,9,2],
    [161,250,149,252,2,5.74,brown,14,1]
  ])
}
function newHinksey(s){
  terraces(s,lake,[
    [62,-6,71,-6,2,5.45,brown,7],
    [83,-8,115,-9,7,5.91,red,23,1],[115,-9,146,-10,7,5.79,stock,23,1],
    [154,-10,171,-11,4,5.55,brown,20],[172,-11,202,-12,6,5.81,red,18],
    [238,-13,251,-13,2,5.45,buff,7],
    [111,2,88,3,5,5.47,brown,20],[88,3,50,4,8,5.56,stock,20],
    [132,1,118,1,3,5.41,red,19],[171,0,134,1,8,5.46,brown,19],
    [219,-2,180,0,8,5.58,stock,20],[239,-3,219,-2,4,5.35,red,20],
    // Boffin's Summerfield cul-de-sac.
    [173,77,172,31,10,5.55,brown,17],[182,30,183,89,12,5.74,red,17],
    [110,72,110,36,8,5.18,stock,15],[110,101,110,74,6,5.13,brown,13],
    [118,78,118,95,4,5.18,red,14],[118,39,118,46,2,4.95,buff,11],
    [98,38,84,38,3,5.24,brown,6],[66,67,66,92,5,5.23,stock,13],
    [10,110,10,80,6,5.27,brown,12],
    [18,82,18,93,2,4.91,brown,0],[44,121,58,121,3,5.14,stock,0],
    [-22,125,10,125,7,5.39,buff,5],[66,123,99,122,7,5.16,brown,16],
    [118,122,148,122,6,5.29,stock,17],[150,122,161,122,2,5.52,red,13],
    [169,121,201,121,7,5.51,brown,16],
    [55,133,22,133,7,5.58,stock,20],[97,132,68,133,6,5.56,red,19],
    [111,132,99,132,2,5.22,brown,15],[161,131,140,132,4,5.34,stock,13],
    [196,130,169,131,6,5.23,brown,13]
  ])
  terraces(s,south,[
    [28,1,60,-1,7,5.65,red,16,1],[60,-1,100,-4,8,5.69,buff,16,1],
    [102,-4,150,-7,10,5.53,brown,20,1],[150,-7,198,-9,10,5.61,red,20,1],
    [195,10,146,13,10,5.6,stock,24,1],[146,13,98,15,10,5.74,brown,24,1],
    [98,15,55,17,9,5.55,red,24,1],[55,17,27,18,6,5.64,stock,24,1],
    [23,82,67,80,9,5.75,brown,21,1],[67,80,106,78,8,5.61,red,21,1],
    [106,78,151,76,9,5.64,stock,21,1],[151,76,192,75,8,5.66,red,21,1],
    [177,94,138,96,8,5.78,brown,19,1],[138,96,99,97,8,5.72,stock,19,1],
    [99,97,55,99,9,5.74,red,19,1],[55,99,16,100,8,5.55,brown,19,1]
  ])
}
// South Oxford History, Former vicarage, 41 Lake Street. It faces the
// lake across the garden, with a carriage entrance on the north side.
// By the late 1880s the vicar lived at the west end of Church Street.
function vicarages(s){
  const p=line(s,lake(18,14),lake(17,26))
  range(p,8.1,6.48,1.72,brown)
  p.box(0,2.99,.1,p.w,7.29,.26,'#cfbe9e')
  for(let j=1;j<9;j++)p.box(0,j*.34,.239,p.w,.024,.033,'#ae9774')
  p.box(0,3.24,.22,p.w+.17,.21,.41,trim)
  p.box(0,6.42,.16,p.w+.37,.23,.54,trim)
  for(const x of [-4,0,4]){
    opening(face(p,0,.24),x,4.89,1.28,1.79,2,2)
    p.box(x,5.96,.43,1.99,.13,.97,'#524739',0,0,.26)
    if(x)opening(face(p,0,.24),x,1.68,1.36,1.82,2,2)
  }
  p.box(0,1.19,.26,1.29,2.62,.24,oak)
  for(const x of [-1.31,1.31])p.cyl(x,1.39,1.94,.15,.19,3.29,trim,10)
  p.box(0,3.06,1.09,3.54,.35,2.31,stone)
  p.box(0,.03,1.18,3.6,.28,2.46,stone)
  for(const k of sides){
    const wall=face(p,k*p.w/2,-4,k*pi/2)
    for(const x of [-1.99,1.99])for(const y of [1.69,4.79])window(wall,x,y,1.17,1.53)
    p.box(k*4.87,7.53,-4.1,1.38,3.51,.72,brown)
    for(const x of [k*4.79,k*2])p.cyl(x,6.94,.16,.247,.131,.82,trim,9)
  }
  fence(s,lake(1,7),lake(8,7),1.12)
  fence(s,lake(12,7),lake(48,6),1.12)
  fence(s,lake(1,7),lake(0,31),1.09)
  fence(s,lake(0,31),lake(47,30))
  for(const x of [8,12]){
    const [a,b]=lake(x,7)
    s.box(a,.94,b,.67,2.34,.67,brown,.644)
    s.box(a,2.16,b,.87,.24,.87,stone,.644)
  }
  const v=line(s,lake(-30,141),lake(-30,119))
  range(v,8.8,6.39,2.83,brown,tile)
  for(const x of [-8,-4,0,4,8]){
    window(v,x,4.69,1.29,1.64)
    if(x)window(v,x,1.72,1.31,1.71)
    else v.box(x,1.19,.16,1.42,2.64,.34,oak)
    if(x%8===0)pitch(face(v,x,-1.39,pi/2),0,6.13,0,3.49,4.77,2.34,tile,brown)
  }
  for(const [x,z,h] of [[4,25,7],[38,13,8],[34,26,6],[-29,110,8],[-34,149,7]])tree(s,...lake(x,z),h)
}
function lancet(p,x,y,w,h,n){
  opening(p,x,y,w,h,n,1,stone)
  const r=w/2
  p.gable(x,y+h/2,.12,.09,r,w,pane,pi/2)
  for(const k of sides)p.beam(x+k*r,y+h/2,.24,x,y+h/2+r,.24,.19,trim)
  for(let j=1;j<n;j++){
    const a=w*(j/n-.5),b=r-Math.abs(a)
    p.box(x+a,y+(h+b)/2,.19,.11,b,.12,stone)
  }
}
// Comper & Bucknall, 1899–1900, St John the Evangelist. See South
// Oxford History, St John’s and New Hinksey School. By c.1910 the old
// chapel-school was gone. Omit the 1930s chancel work. Church footprint
// from Earth (484,1915), 14.8m measured ridge. Tracery simplified.
function church(s){
  const nave=line(s,lake(-17,153.9),lake(9,153.9))
  range(nave,7.8,10.7,4.1,red,tile)
  for(const k of sides){
    const west=k===1?-17:5,east=k===1?5:-17
    const z=k===1?159:141
    const p=line(s,lake(west,z),lake(east,z))
    const roof=k===1?1.92:.39
    masonry(p,0,4.24,-2.55,22,9.48,5.1,brown,0,'brick')
    p.block(0,-2.55,22,5.1)
    p.box(0,9.16+roof/2,-2.54,22.27,.24,Math.hypot(5.34,roof),slate,0,0,Math.atan2(roof,5.34))
    p.box(0,9.04,0,22,.24,.44,stone)
    for(let j=0;j<=4;j++){
      const x=j*5.5-11
      p.box(x,3.96,.32,.62,9,.94,red)
      p.box(x,8.5,.27,.76,.21,1.06,stone,0,0,.24)
      p.box(x,2,.51,.77,5,1,red)
      if(j<4)lancet(p,x+2.75,4.64,2.81,4.4,3)
    }
    const f=face(nave,-13,-3.9+k*6.47,-pi/2)
    lancet(f,0,4.93,3.05,4.2,3)
  }
  const front=face(nave,-13,-3.9,-pi/2)
  lancet(front,0,7.71,4.93,4.53,5)
  front.box(0,1.66,.17,2.99,4.05,.34,stone)
  front.box(0,1.49,.36,2.52,3.79,.12,oak)
  front.gable(0,3.41,.23,.5,1.64,3.83,stone,pi/2)
  for(const k of sides){
    front.box(k*3.74,5,.39,.7,11,1.02,red)
    front.box(k*3.74,10.57,.37,.8,.27,1.21,stone)
  }
  front.cyl(-3.76,12.49,.36,.09,.66,3.81,stone,8)
  const east=face(nave,13,-3.9,pi/2)
  arch(east,0,6,3.36,3.9,.21,.38,brown)
  for(const k of sides)east.box(k*3.36,2.81,.16,.42,6.62,.54,brown)
  fence(s,lake(-21,133),lake(-16,133),.93)
  fence(s,lake(-12,133),lake(18,133),.93)
  fence(s,lake(18,133),lake(18,169))
  const school=line(s,lake(20,112),lake(44,112))
  range(school,10.2,4.94,3.27,red,tile)
  for(const x of [-7.6,.1,7.8]){
    pitch(face(school,x,-4.44,pi/2),0,4.92,0,10.2,6.9,3.22,tile,red)
    opening(school,x,2.73,3.59,3.51,4,2,trim)
    opening(face(school,x,.68),0,5.74,1.63,1.38,2,1)
  }
  const wing=line(s,lake(46,99),lake(58,99))
  range(wing,15,4.42,3.4,brown,tile)
  for(const x of [-3.1,3.1])opening(wing,x,2.34,3.5,3,3,2)
  fence(s,lake(18,39),lake(18,74),1.3)
  fence(s,lake(18,39),lake(52,39),1.3)
  fence(s,lake(58,41),lake(58,82),1.3)
  for(const [x,z,h] of [[22,47,8],[48,57,6],[25,72,8],[12,159,9],[-24,159,8],[58,147,8],[135,153,7]])tree(s,...lake(x,z),h)
}
// South Oxford History, Oxford's waterworks. Jones's 1856 steam plant,
// Butterley, Davey & Worthington additions, 1883 octagonal filter beds.
// The four profiles are clear on the OS. Water level, chimney height
// and details of the engine house elevations are reconstructed.
function waterworks(s){
  for(const [a,b,x,h,d,n,col] of [[29,39,-5,10,13,2,brown],[39,49,-5,7.69,11,2,stock],
    [49,58,-5,6.87,16,2,brown],[29,42,-19,6.56,7,3,red],[29,40,-29,6.26,9,3,brown],
    [43,55,-29,5.22,9,3,red]]){
    const p=line(s,lake(a,x),lake(b,x))
    range(p,d,h,2.21,col)
    const rear=face(p,0,-d,pi)
    for(let j=0;j<n;j++){
      const u=p.w*((j+.5)/n-.5),y=h-2.29
      for(const f of [p,rear]){
        opening(f,u,(y+1.31)/2,1.92,y-1.31,3,3,stone)
        f.cyl(u,y,.1,.96,.96,.2,pane,16,0,pi/2)
        arch(f,u,y,1.05,1.05,.23,.21,col===red?iron:red)
        f.box(u,y+1.06,.24,.27,.39,.16,trim)
      }
    }
    const west=face(p,-p.w/2,-d/2,-pi/2)
    for(const k of sides)opening(west,k*d*.224,h*.51,1.9,h*.61,3,4)
  }
  const base=line(s,lake(50,-21),lake(54,-21))
  base.box(0,2,-2,4,5,4,brown)
  base.cyl(0,17.22,-2,1.11,1.91,27,red,12)
  base.cyl(0,30.31,-2,1.32,1.36,1.19,brown,12)
  base.cyl(0,31.01,-2,1.33,1.33,.21,stone,12)
  base.block(0,-2,4,4)
  for(const [u,v] of [[69,-135],[70,-94],[98,-137],[99,-96]]){
    const p=line(s,lake(u-1,v),lake(u+1,v))
    // The long sides are almost twice the length of the short ones.
    for(const [inset,h,c] of [[0,1.29,brown],[.32,1.41,stone],[1.13,1.48,u===70?'#b2946c':'#566e66']]){
      const w=12.56-inset,d=18.76-inset,b=6.22-inset*.42
      const outline=new T.Shape()
      outline.moveTo(w-b,d)
      for(const [x,z] of [[-w+b,d],[-w,d-b],[-w,-d+b],[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b]]){
        outline.lineTo(x,z)
      }
      outline.closePath()
      const g=new T.ExtrudeGeometry(outline,{depth:h+1.1,bevelEnabled:false})
      g.rotateX(-pi/2).translate(0,-1.1,0)
      p.add(new T.Mesh(g,new T.MeshLambertMaterial({color:c})))
    }
    p.block(0,0,24,36)
  }
  const storage=line(s,lake(66,-55),lake(107,-56))
  storage.box(0,-.31,-8,41,1.66,16,stone)
  storage.box(0,.57,-8,40.5,.11,15.5,'#808461')
  storage.block(0,-8,41,16)
  for(const [u,v,h] of [[22,-34,11],[26,-49,8],[47,-87,9],[48,-59,8],[123,-118,9],[122,-98,8],[121,-86,7],[201,-40,7],[215,-17,8],[228,-24,7],[221,-37,7],[137,-66,9],[153,-58,8],[177,-65,7]])tree(s,...lake(u,v),h)
  fence(s,lake(62,-41),lake(142,-44))
  fence(s,lake(72,-5),lake(82,-5))
  fence(s,lake(149,-10),lake(149,-42))
}
export function hinksey(s){
  grandpont(s)
  newHinksey(s)
  vicarages(s)
  church(s)
  waterworks(s)
}
