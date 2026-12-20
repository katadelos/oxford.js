import {run,face,pitch,arch,stack,sash,opening,door,wall,iron,slate,oak,stone,trim,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'

const tile='#794835',rubble='#aca085',sand='#d3be93',red='#904f38',soot='#534339'
function range(a,b,A,B,d,h,r,c,roof=tile,cross=false){
  const f=run(a,b,A,B)
  masonry(f,0,h/2-.75,-d/2,f.w,h+1.5,d,c,0,c===rubble?'rubble':'brick')
  f.block(0,-d/2,f.w,d)
  if(cross){
    pitch(face(f,0,-d/2,pi/2),0,h,0,d,f.w,r,roof,c)
    for(const k of sides)f.beam(0,h+r+.1,.11,k*(f.w/2+.1),h,.11,.17,sand)
  }else{
    pitch(f,0,h,-d/2,f.w,d,r,roof,c)
    f.box(0,h-.1,.08,f.w+.12,.18,.23,soot)
  }
  return f
}
function mullions(f,x,y,n,h){
  const w=.58*n
  opening(f,x,y,w,h,n,0,sand)
  f.box(x,y+h*.14,.09,w,.125,.21,sand)
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,.09,.123,h,.21,sand)
  for(const k of sides)f.box(x+k*(w/2+.11),y,.045,.17,h+.23,.2,sand)
}
function chain(points,h){
  for(let j=1;j<points.length;j++)wall(...points[j-1],...points[j],h,rubble)
}

// St Ebbe's rectory, c.1901. Taunt CC73/00299 catalogue, NW corner
// in Geograph 1321325 (2009), Earth plan and SE-looking oblique centred
// on 6,488. EA 1m DSM–DTM has roof peaks around 10–11m. The OS 25-inch
// gives the earlier enclosure, without the modern parking entrance.
function rectory(){
  const main=range(-4.17,506.66,-11.64,505.21,10.41,6.33,4.24,rubble,tile,true)
  for(const k of sides){
    mullions(main,k*2.04,1.68,2,1.89)
    for(let i=0;i<4;i++)main.box(k*(.79+i*.26),9.62-i*.31,.12,.33,.35,.23,sand)
  }
  masonry(main,0,5.13,.19,1.52,13.22,.57,rubble)
  main.box(0,11.72,.18,1.71,.23,.82,sand)
  for(const k of sides)main.cyl(.4*k,12,.19,.16,.19,.5,soot,8)
  const west=face(main,main.w/2,-5.2,pi/2)
  mullions(west,-2.86,4.83,3,1.91)
  mullions(west,3.15,4.81,2,1.62)
  masonry(west,1.32,4.23,.21,1.08,10.89,.5,rubble)
  west.box(1.32,9.68,.23,1.31,.26,.69,sand)
  const porch=face(west,-1.67,2.14)
  masonry(porch,0,1.02,-1.07,3.14,3.64,2.14,rubble)
  porch.block(0,-1.07,3.14,2.14)
  pitch(face(porch,0,-1.07,pi/2),0,2.84,0,2.25,3.14,1.78,tile,rubble)
  door(porch,0,1.31,2.17,oak)
  arch(porch,0,2.13,.86,1.14,.22,.21,sand)
  for(const k of sides)porch.box(k*.86,1.04,.19,.21,2.17,.23,sand)
  const east=range(4.12,502.86,-1.54,501.77,15.47,5.88,3.24,rubble,tile,true)
  mullions(east,0,4.66,2,1.63)
  mullions(east,0,1.66,3,1.81)
  const garden=face(east,-east.w/2,-7.73,-pi/2)
  for(const x of [-5,-1,4.52])for(const y of [1.6,4.62])mullions(garden,x,y,2,1.55)
  stack(east,.5,8.93,-8.77,3,stone)
  const stair=range(-2.6,506.87,-4.08,506.59,9.91,5.79,1.26,rubble)
  stair.cyl(-.1,2.36,.38,1.32,1.32,6.47,rubble,8)
  stair.cyl(-.1,6.51,.38,.41,1.55,2.01,tile,8)
  opening(face(stair,-.1,1.71),0,4.46,.4,.89,1,0)
  const lodge=range(-.48,498.75,-11.19,496.84,3.31,2.18,1.53,rubble)
  door(face(lodge,0,-3.31,pi),1.47,.91,2.18)
  chain([[-11.19,496.84],[-12.51,497.86],[-13.54,503.11]],1.31)
  const fence=wall(-13.54,503.11,-14.12,506.93,.83,rubble)
  for(let i=-12;i<=12;i++)fence.box(i*.174,1.21,0,.035,.84,.035,iron)
  fence.box(0,1.51,0,fence.w,.065,.07,iron)
  chain([[-15.35,512.6],[-19.69,536.57],[-14.1,537.99]],1.89)
  chain([[-.48,498.75],[36.01,505.89],[34.61,514.31]],1.65)
  gate(34.61,514.31,34.13,517.18)
  chain([[34.13,517.18],[31.22,534.66],[3.59,529.34],[3.9,518.4]],1.65)
}

function gate(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const x=k*f.w/2
    masonry(f,x,.82,0,.62,3.14,.62,rubble)
    f.box(x,2.41,0,.78,.17,.78,sand)
    f.cyl(x,2.6,0,.14,.52,.28,stone,4)
    f.block(x,0,.62,.62,false)
    const inward=Math.sign(B-b)
    const leaf=face(f,x,.29*inward,-inward*pi/2)
    for(let i=0;i<8;i++)leaf.box(i*.14,.91,0,.053,1.68,.053,iron)
    for(const y of [.34,1.51])leaf.box(.49,y,0,1.11,.07,.08,iron)
    leaf.obstacle(.5,0,1.1,.09)
  }
}

// Parish school. Hassall et al., Oxoniensia 49 fig.62 (first OS)
// and OS 25-inch show the west range turning into the playground.
// The school is lost. Fenestration, ridge vents and gates inferred.
function school(){
  const hall=range(-17.65,548.72,-3.2,551.52,7.94,5.3,4.42,rubble)
  for(const f of [hall,face(hall,0,-7.94,pi)]){
    for(let j=-2;j<=2;j++){
      mullions(f,j*2.74,3.18,3,2.93)
      if(j!==2)f.box(j*2.74+1.37,1.88,.22,.49,5.27,.56,stone)
    }
  }
  const end=face(hall,-hall.w/2,-3.97,-pi/2)
  for(const k of [-1,0,1]){
    const y=k?5.14:6.29
    opening(end,k*1.77,(y+1.92)/2,1.23,y-1.92,2,3,sand)
    arch(end,k*1.77,y,.72,.87,.14,.16,sand)
    for(const j of sides)end.box(k*1.77+j*.71,(y+1.9)/2,.14,.14,y-1.9,.17,sand)
  }
  for(const k of sides){
    end.box(3.36*k,2.08,.24,.58,6.41,.72,stone)
    hall.cyl(k*4.8,10,-3.97,.48,.48,1.14,soot,8)
    hall.cyl(k*4.8,10.83,-3.97,.06,.71,.79,slate,8)
  }
  const wing=range(0.11,563.87,2.23,552.78,7.85,4.99,3.85,rubble)
  for(const f of [wing,face(wing,0,-7.85,pi)]){
    for(const x of [-4.23,-1.41,1.41,4.23])mullions(f,x,2.91,3,2.79)
  }
  const gable=face(wing,-wing.w/2,-3.92,-pi/2)
  mullions(gable,0,3.08,5,3.17)
  opening(gable,0,6.01,1.07,1.5,2,1,sand)
  const entry=range(-21.61,552.59,-18.18,553.26,7.8,3.22,2.26,rubble,tile,true)
  door(entry,0,1.32,2.54)
  arch(entry,0,2.49,.83,1.13,.19,.2)
  chain([[-22.88,554.61],[-23.91,559.88],[3.98,565.4],[6.37,551.94],[2.44,551.18]],1.39)
  chain([[7.38,566.12],[25.48,569.77],[27.91,554.86]],1.68)
  gate(27.91,554.86,28.39,551.97)
  wall(28.39,551.97,31.22,534.66,1.68,rubble)
}

// Each run steps at a change of party line on the OS college plate.
// The longer plots west of the square run back towards the mill stream.
// Sash divisions, door colours, eaves heights and finishes are conjectural.
function cottages(a,b,A,B,d,h,c,widths,corner=0){
  const roof=c===red?tile:slate
  const f=range(a,b,A,B,d,h,.31*d,c,roof),back=face(f,0,-d,pi)
  let x=-f.w/2
  for(let i=0;i<widths.length;i++){
    const w=widths[i],k=i%2?1:-1
    const u=x+w/2,v=u+k*w*.232,l=u-k*w*.168
    const paint=['#344137','#533729','#393f49','#5e2f22'][i%4]
    door(f,v,.925,2.27,paint)
    f.box(v,.075,.19,1.28,.163,.43,stone)
    sash(f,l,1.49,1.19,1.51)
    sash(f,l,4.08,1.08,1.33)
    sash(back,-l,3.9,.93,1.19)
    opening(back,-l,1.47,.93,1.04,2,1,trim)
    door(back,-v,.85,2.08,paint)
    if(c===red){
      for(const [p,y,r] of [[v,2.53,.66],[l,2.39,.73],[l,4.9,.66]]){
        for(let j=-4;j<=4;j++)f.box(p+j*r*.216,y-.005*j*j,.069,r*.182,.214,.128,j===0?sand:'#733322',0,j*-.049)
      }
    }else{
      f.box(l,2.45,.086,1.62,.148,.22,stone)
      f.box(v,2.57,.112,1.51,.145,.32,stone)
    }
    if(i%2===0){
      const chimney=Math.min(x+w-.07,f.w/2-.64)
      stack(f,chimney,h+d*.3,-d/2,3,red)
      f.cyl(x+.13,h/2,.112,.058,.058,h,iron,8)
    }
    x+=w
  }
  f.box(0,.24,.039,f.w,.37,.086,soot)
  if(corner){
    const g=face(f,corner*f.w/2,-d/2,corner*pi/2)
    sash(g,-1.21,4.01,.96,1.32)
    opening(g,1,1.46,1.55,1.44,3,2,trim)
    opening(g,0,h+.66,.52,.67,1,1,oak)
  }
}

export function paradiseSquare(s){
  rectory()
  school()
  cottages(-21.16,502.49,-20.09,490.38,6.53,5.74,red,[4.06,3.97,4.13],-1)
  cottages(-27.6,529.71,-23.31,508.46,6.83,5.61,red,[4.49,4.41,4.7,3.95,4.13],1)
  cottages(-31.44,549.57,-27.61,529.84,8.41,5.43,'#bf966c',[4.05,4.23,3.97,3.9,3.95])
  cottages(-34.58,569.34,-31.47,549.69,7.98,5.67,red,[4.02,4.35,4.09,3.84,3.59],-1)
  cottages(46.26,509.34,42.17,531.28,7.02,5.56,'#bd805d',[4.68,4.26,4.34,4.58,4.45],-1)
  cottages(42.15,531.36,38.18,550.43,7.32,5.61,red,[4.7,4.82,5.06,4.89])
  cottages(38.17,550.51,34.11,574.16,7.72,5.26,'#b57a57',[4.1,4,3.87,3.94,4.17,3.9],1)
  cottages(-1.61,574.21,-20.22,570.24,7.23,5.62,red,[4.83,4.98,4.45,4.76],1)
  cottages(20.36,578.68,-1.51,574.22,6.61,5.32,'#af7554',[4.36,4.54,4.6,4.44,4.35])
  cottages(58.8,586.61,20.48,578.69,7.5,5.41,red,[4.23,4.28,4,4.73,4.22,4.44,4.79,4.14,4.26],-1)
  cottages(-54.93,529.06,-54.91,509.08,8.88,5.07,red,[5.12,4.61,4.9,5.31],1)
  const store=range(-48.81,533.79,-59.53,535.41,4.66,3.46,1.61,rubble,slate)
  for(const x of [-3.86,-1.69,3.74])opening(store,x,2.16,1.12,1.34,3,2,oak)
  door(store,1.23,1.87,2.72,oak)
  for(const [a,b,A,B] of [[-30,508,-44,505.1],[-32,519.5,-48,516.3],[-33.65,525.8,-47,523.75],
    [-36.95,531.77,-54.91,528.54],[-39.1,543.06,-60.27,539.36],[-40.06,547.7,-59.61,544.59],
    [-40.38,551.69,-58.77,549.91],[-40.9,555.66,-58.32,554.97],[-42,564.34,-55.11,564.95],
    [-42.58,568.26,-53.58,569.15]])wall(a,b,A,B,1.61,red)
  for(const [a,b,A,B] of [[-37.1,511.87,-30.97,513.03],[-43.21,519.67,-33.51,521.68],
    [-46.64,533,-37.32,534.67],[-42.17,536.76,-38.34,537.47],[-44.39,541.8,-39.66,542.62],
    [-43.55,547.21,-40.68,547.66],[-44.76,561.28,-42.34,561.63]]){
    const wash=range(a,b,A,B,2.44,2.67,1.07,red,slate)
    door(wash,0,.88,2.06,oak)
    if(wash.w>5)opening(wash,-2,1.34,.98,.91,2,1,trim)
  }
  const service=range(-45.37,513.7,-44.39,508.06,2.97,2.51,.97,red,slate)
  door(service,-1.29,.88,2.14,oak)
  opening(service,.91,1.46,1.08,.91,2,1,trim)
  const wood=range(-8.83,540.04,-8.28,535.12,3.35,2.8,1.62,rubble)
  door(wood,.45,1.5,2.19,oak)
  for(const [x,z,h] of [[10,524,10],[30,516,8],[-10,527,8],[20,547,11],[12,559,7],[-55,545,7],[-55,561,9]])tree(s,x,z,h)
}
