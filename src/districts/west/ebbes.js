import {framedSash} from '../../core/sash.js'
import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'
import {tree} from '../../landscape/trees.js'
import {face,pitch,opening,stack,sash,door,slate,iron,oak,trim,ash,stone,brick,pane,sides,pi} from '../central/highSouthStone.js'

// OS town plan, 1:500, redrawn in Hassall et al., Oxoniensia 49
// (1984), pp.273–275 fig.62, checked against the adjoining 25-inch
// sheets. Follow the old lines before the clearance and Westgate.
const road=(w,...line)=>[line,w,true]
const path=(...line)=>[line,2.1,false]
export const ebbesRoads=[
  road(6.1,[60,450],[75,455.3],[100,459.7],[131,467.8],[155,466.5],[180,465.8],[207,464.7],[218,461]),
  road(5.5,[53,451.6],[47.5,480],[42,503],[36,542],[30,576]),
  road(5.1,[-14.1,495],[-18.6,523],[-23.9,565]),
  road(5.7,[-14.1,495],[9,498],[42,503],[68,507.3],[91,510]),
  road(5.1,[-23.9,565],[1,570],[30,576]),
  path([30,576],[62,581]),
  road(5.2,[102,460.1],[96,486],[91,510],[83.1,542]),
  road(4.6,[83.1,542],[100,548],[126,554],[141,558],[151,552.4],[179,561],[218,565]),
  road(4.1,[100,548],[93.5,578],[89,599],[84,629.5],[96,663]),
  path([126,554],[134,522],[155,529],[184,536],[219,543]),
  path([141,558],[134,571],[127,598]),
  path([73,506],[66,532],[62,561],[62,597]),
  path([124,510],[144,514],[170,522],[184,525],[219,532]),
  path([-53,576],[-37,590],[-17,602],[-6,607],[15,605],[46,601],[62,597],[89,592]),
  path([-61,496],[-44,481],[-20,462]),
  path([-43,501],[-16,505]),
  // The kink at Union Street separates Abbey Place from New Street.
  road(6.4,[-84,581],[-56,615],[-29,645],[-11,642],[28,637],[57,633.5],[84,629.5],[118,622],[166,614]),
  path([-10,642],[-6,669]),
  road(4.7,[179,561],[175,584],[169,604],[166,614],[170,645]),
  path([171,600],[194,604],[212,610]),
  road(5.7,[-29,645],[-26,668],[-10,710],[15,769],[42,824],[57,856]),
  road(6.7,[-76,737],[-42,724],[-10,710],[49,684],[96,663],[142,652],[170,645],[186,638]),
  road(6.4,[-86,815],[-37,793],[15,769],[67,746],[116,724],[157,703],[190,689]),
  road(4.5,[95,783],[137,759],[166,747],[195,731]),
  path([179,769],[198,768]),
  road(5.3,[-75,876],[-13,850],[42,824]),
  road(4.5,[-37,793],[-24,821],[-13,850],[0,879]),
  road(3.7,[0,879],[57,856]),
  road(4.5,[0,879],[12,905],[25,933]),
  road(4.6,[-60,938],[-24,922],[12,905],[22,900]),
  path([-60,938],[-71,916],[-87,882],[-75,876]),
  path([146,827],[171,821],[204,817])
]
const clay='#965742',buff='#b4976c',dark='#6d4839',tile='#825443',lime='#dbcbb0',roof='#54535a'
function plot(s,x,z,a){return placed(s.level(x,z),x,z,a,0)}
function line(s,x,z,X,Z){
  const f=plot(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function wall(s,x,z,X,Z,h=1.56,c=clay){
  const p=line(s,x,z,X,Z)
  p.box(0,h/2-.41,0,p.w,h+.82,.21,c)
  p.box(0,h,0,p.w,.11,.28,dark)
  p.block(0,0,p.w,.23)
}
function shell(p,w,d,h,r,c,slates=roof){
  masonry(p,0,h/2-.68,-d/2,w,h+1.36,d,c,0,c===stone?'rubble':'brick')
  p.block(0,-d/2,w,d)
  pitch(p,0,h,-d/2,w,d,r,slates,c)
  p.box(0,h-.088,0,w+.14,.168,.267,iron)
}
function light(f,x,y,w,h,c=lime){
  framedSash(f.box,x,y,0,w,h,pane,c,c,2)
}
// Lanes retain their differing plot widths and rear courts. Roof lines,
// window divisions, trades and most privies are interpretive. Divide
// longer ranges on party lines so the sills step with the street.
function row(s,x,z,X,Z,n,d,h,c,yard=0){
  const w=Math.hypot(X-x,Z-z),v=w/n
  const bearing=Math.atan2(z-Z,X-x)
  const count=Math.ceil(w/26)
  for(let j=0;j<count;j++){
    const start=Math.round(n*j/count),end=Math.round(n*(j+1)/count),len=v*(end-start)
    const k=(start+end)/(n*2),p=plot(s,x+k*(X-x),z+k*(Z-z),bearing)
    const rise=d*(c===clay?.3:.28),back=face(p,0,-d,pi)
    shell(p,len,d,h,rise,c,c===clay?tile:slate)
    for(let i=start;i<end;i++){
      const a=v*(i+.5-start)-len/2,t=i%2?1:-1,b=a+t*v*.212
      const paint=['#35473c','#583c31','#444343','#414a51','#713d34'][(i+n)%5]
      p.box(b,.92,.083,1.11,2.39,.22,paint)
      p.box(b,2.15,.163,1.37,.135,.31,c===buff?clay:trim)
      p.box(b,.04,.31,1.24,.21,.55,stone)
      p.box(b,1.87,.19,.89,.29,.066,pane)
      const u=a-t*v*.179
      light(p,u,1.42,Math.min(1.22,v*.29),1.31)
      light(p,h>7?u:a-t*.23,3.99,1.06,1.29)
      if(h>7)light(p,u,6.62,1.04,1.12)
      if(i%2===1||i===end-1){
        const q=i%2===1&&i>start?a-v*.43:a+.13
        p.box(q,h+rise-.09,-d/2,1.12,2.24,.69,clay)
        p.box(q,h+rise+1,-d/2,1.31,.167,.87,dark)
        for(const side of sides)p.cyl(q+side*.275,h+rise+1.36,-d/2,.11,.134,.57,'#98543b',7)
      }
      light(back,-a,3.88,.97,1.18)
      back.box(-b,1,.037,.98,2.14,.11,paint)
      if(yard>0){
        back.box(-a-v/2,.49,yard/2,.135,1.59,yard,clay)
        back.block(-a-v/2,yard/2,.14,yard)
        back.box(-a,.58,yard,v,1.86,.17,dark)
        back.block(-a,yard,v,.17)
        if(yard>4.2){
          const l=i%3===0?2.9:1.84,z0=i%3===0?l/2:yard-l/2
          back.box(-u,1.07,z0,1.91,3.01,l,c)
          back.box(-u,2.6,z0,2.12,.16,l+.19,slate,0,0,.141)
          back.block(-u,z0,1.91,l)
        }
      }
    }
    if(j===0||j===count-1){
      for(const side of sides)if(side<0?j===0:j===count-1)
        light(face(p,side*len/2,-d/2,side*pi/2),0,4.02,.86,1.13)
    }
  }
}
function churchLight(f,x,y,w,h,n=3){
  const r=w/2
  f.box(x,y,.068,w,h,.18,pane)
  f.cyl(x,y+h/2,.07,r,r,.174,pane,14,0,pi/2)
  for(const k of sides)f.box(x+k*(r+.08),y,.11,.188,h+.1,.26,trim)
  f.box(x,y-h/2,.12,w+.59,.17,.39,trim)
  for(let j=1;j<n;j++){
    const u=w*(j/n-.5),rise=Math.sqrt(r*r-u*u)
    f.box(x+u,y+rise/2,.18,.108,h+rise,.15,trim)
  }
  for(let j=0;j<10;j++){
    const t=pi*(j+.5)/10
    f.box(x+(r+.092)*Math.cos(t),y+h/2+(r+.092)*Math.sin(t),.142,.196,(r+.11)*.33,.239,trim,0,t)
  }
  if(w>1.6)f.box(x,y+h/2-.01,.184,w,.14,.183,trim)
}
function aisle(p,w,d,h,r,c,n){
  const a=face(p,0,d/2)
  shell(a,w,d,h,r,stone,c)
  for(const k of sides){
    const end=face(p,k*w/2,0,k*pi/2)
    churchLight(end,0,h*.618,d*.572,h*.587,d>6?4:3)
    for(const t of sides)end.box(t*d*.445,h*.4,.153,.388,h*1.32,.79,ash)
    const side=face(p,0,k*d/2,k>0?0:pi)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      churchLight(side,x,h*.57,Math.min(2.18,w/n*.53),h*.562)
      if(j)side.box(x-w/(2*n),h*.377,.183,.44,h*1.12,.71,ash)
    }
  }
}
function churches(s){
  // HE 1047355. Fisher's nave, Street's tiled south aisle and the
  // 1904–05 Mowbray belfry. Earth and EA DSM minus DTM, 13.3 m nave
  // ridge, 10–11 m aisle ridges, about 16 m to the parapet.
  const p=plot(s,199.4,476.2,.047)
  aisle(p,20.1,7.83,8.94,4.34,slate,0)
  aisle(face(p,.71,-6.56),26.9,5.38,7.54,3.12,slate,5)
  aisle(face(p,-.15,6.24),19.8,4.69,7.33,2.82,tile,4)
  aisle(face(p,12.1,-.24),4.52,7.38,8.4,3.43,slate,0)
  const tower=face(p,-8.15,-3.64)
  masonry(tower,0,7.12,0,4.46,16.2,4.3,stone)
  tower.block(0,0,4.46,4.3)
  for(const y of [10.48,14.95])tower.box(0,y,0,4.73,.21,4.63,trim)
  for(let j=0;j<4;j++){
    const f=face(tower,0,0,j*pi/2),b=face(f,0,2.24)
    for(const k of sides)churchLight(b,k*.612,12.31,.73,2.08,1)
    b.box(0,15.29,0,4.62,.7,.29,stone)
    for(let k=-2;k<=2;k++)b.box(k*.96,15.81,0,.53,.52,.37,ash)
  }
  const gate=face(p,-10.08,.49,-pi/2)
  churchLight(gate,0,1.29,2.24,2.68,1)
  door(gate,0,1.82,2.52)
  wall(s,183,485,183,500,1.19,stone)
  wall(s,183,500,216,499,1.19,stone)
  wall(s,216,499,214,482,1.19,stone)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=187+4.57*i,z=488+3.53*j
    s.box(x,.41,z,.17,1.18,.68,ash)
    s.box(x+.91,.08,z,1.7,.21,.82,stone)
  }
  // Oxford Illustrated, p.124, and Sharpe, Church Bells of Oxfordshire
  // p.324. Holy Trinity (1845), stone nave, side aisles and bell turret.
  const t=plot(s,34.34,781.21,-1.144)
  aisle(t,28.12,7.25,8.24,3.82,slate,0)
  for(const k of sides)aisle(face(t,0,k*5.29),26.91,3.61,5.32,2.21,slate,6)
  const turret=face(t,-12.69,0)
  turret.box(0,11.97,0,2.47,3.94,2.4,stone)
  for(let j=0;j<4;j++)churchLight(face(face(turret,0,0,j*pi/2),0,1.25),0,12.31,.86,1.33,1)
  turret.cyl(0,15.24,0,.05,2.21,2.89,slate,4,0,0,pi/4)
  turret.box(0,17.13,0,.07,1.21,.07,iron)
  turret.box(0,17.32,0,.72,.068,.079,iron)
  door(face(t,-14.19,0,-pi/2),0,1.71,2.99)
}
function terraces(s){
  // Paradise Square. The school, smithy and rectory interrupt the rows.
  for(const r of [
    [-38,443,-56,431,3,8,5.36,clay],[-20.8,454,-34,445,2,7.7,5.63,buff],
    [-53,479,-30,463,5,6.21,5.41,brick],[-26.4,475,-42,487,4,5.43,5.19,clay],
    [-20,502,-18,477,5,5.7,5.43,buff],[-54,499,-43,491,3,5.9,4.84,clay],
    [-25,537,-19.8,509,6,7.19,5.3,brick,10],[-31.1,568,-25.1,537,7,7.1,5.11,buff,13],
    [-56,508,-54,536,5,6.23,5.24,clay],[-62,482,-62,491,2,6,5.02,dark],
    [26,461.26,.1,462.1,5,8.4,5.61,buff],
    [46,458.83,27,461.2,3,11,7.5,clay],[40.2,493,44,472,4,8.1,5.46,buff],
    [-1,492,3,472,3,5.2,5.63,brick],[5,483,28,487,4,5.91,5.3,clay],
    [46.5,509,41.2,533,5,6.1,5.42,clay],[41,533,35.3,572,9,7.3,5.27,brick,7],
    [17,577.9,-20,570.25,8,7.34,5.41,brick,12],[59,586,17.4,578,9,6.75,5.24,buff,4.4],
    // Church Street and the turn into Penson's Gardens.
    [83,465.43,56.5,461,6,7.8,5.59,brick,5],[55.1,470,50,491.7,5,6.74,5.33,buff],
    [49.4,500,87,505.7,8,7.7,5.25,clay,5.3],[85,497,90,477,4,6.56,5.28,brick],
    [131,472.5,104,468,6,7.3,5.54,buff,5],[169,471,132,472.5,8,8.1,5.59,brick,10.1],
    [175,471,174.19,496,5,6.74,5.47,clay],[105.4,476,99,503,6,8.39,5.21,brick,5],
    [123,481,122,501,4,6.66,5.04,buff],[151,497,161,498,2,5.84,5.38,clay],
    [81.5,537,85,515,5,5,5.33,brick],[95,515,90.6,539.5,5,7,5.39,clay],
    [100,543,122,549,5,7.43,5.4,brick,5.7],[140.2,525,133.4,550,6,7.65,5.37,buff],
    [96,552,77,546,4,6.22,5.29,buff],[129,560,104,554,5,6.54,5.27,clay],
    [153,547,178.6,555.7,6,6.8,5.32,brick],[179.4,556,212.2,560.5,7,6.82,5.46,buff],
    [174,565,151,558,5,6.12,5.17,clay,5.2],[210,570,182,567.2,6,7.55,5.43,brick],
    [180,578,174.8,600,5,6.12,5.21,buff,5],[166,604,173,572,7,7.09,5.32,brick],
    [149,573,143,595,5,6.91,5.29,clay],[123.2,594,129,578,4,6.22,5.12,buff],
    [103,562,97,594,7,6.35,5.41,brick,8],[88,585,93,560,5,6.17,5.43,clay,7],
    [68,586.5,81,585,3,5.43,5.41,buff],[68,557,70,579,4,6.23,5.67,clay],
    [95,605,123,600,6,6.72,5.17,brick],[208.5,600,210.6,579,4,8.21,5.48,clay],
    [205,623,207,610,3,7.51,5.36,buff],[183,612,197.5,616,3,6.73,5.29,brick],
    // Lanes behind Church Street and the former Greyfriars site.
    [106.7,506,115,507.1,2,3.24,5.4,buff],[116,507,137,510,4,5.91,5.08,clay],
    [143,510,164,516,5,5.7,5.14,buff],[166,517,179,520,3,5.8,5.16,brick],
    [188,521,214,526,5,6.14,5.27,clay],[215.5,518,215,506,3,7.2,5.31,buff],
    [190,515,190,504,2,5.84,5.23,brick],[149,504,166,509,3,5.26,5.19,clay],
    [144,519.3,127,514.6,4,4.87,5.42,buff],[174,525.5,147,517.6,6,5.12,5.28,brick],
    [212,534,180,527,7,5.17,5.32,clay],[211,546,181,539,6,5.16,5.17,buff],
    [170,537,154,532,3,5.71,5.28,clay],[148,531,142,548,4,5.86,5.16,brick],
    [105,531,109,513,4,5.13,5.4,buff],[118,535,123,517,4,5.58,5.41,clay],
    [57,534,60,515,4,4.52,5.27,brick],[76,514,72,529,3,3.67,4.93,dark],
    [71,532,69,542,2,4.69,5.28,brick],[52,569,55,545,5,4.35,4.72,buff],
    [152,594,160,595,2,4.93,5.03,clay],[191,589,191,579,2,4.47,5.13,buff],
    // Abbey Place, New Street, Norfolk and Wood Street.
    [-76,584,-31,638,15,7.04,5.12,clay,9.65],[-62,616,-74,602,4,5.61,5.11,buff],
    [-26,639,-6,636.9,5,6.44,5.24,brick,11],[-5.8,636.9,30,632.6,8,7.37,5.4,clay,9],
    [30,632.6,66,628,8,7.83,5.3,buff,11.6],[68,627,80,625.5,2,8.34,7.44,brick],
    [34,640.9,2.6,645,7,7.03,5.4,clay,10],[77,635,35,640.8,9,6.8,5.48,brick,6],
    [92,623,127,616.2,8,6.92,5.45,clay],[127,616.2,162,610,7,8.09,5.37,buff],
    [119,626.4,90,631.7,6,6.75,5.31,brick,6.7],[162,619,119,626.4,9,7.44,5.61,clay,6.4],
    [172,619,174.4,630,3,7.08,5.34,buff],[182,635,201,628.8,4,7.46,5.64,brick],
    // Union and Friars Street, then Blackfriars Road down to the water.
    [-23.2,651,-10.2,693,10,5.77,5.34,clay],
    [-19,698,-25.1,687,3,4.75,5.13,brick],
    [-68,728,-19,709,11,6.96,5.2,brick,12],[-2,701,44,681.4,10,6.84,5.43,buff,8],
    [44,681.4,89.5,662.1,10,6.42,5.4,clay],[101,656,138,648,8,6.7,5.29,brick],
    [138,648,166,641.1,6,6.49,5.11,buff],[166,652,148,655.8,4,6.63,5.31,brick],
    [123,661.6,100,667,5,7.61,5.51,buff],[96,668.4,51,688,10,7.13,5.2,brick,11.45],
    [51,688,0,710.6,11,6.51,5.17,clay,13.43],[-15,718,-64,737,11,6.8,5.46,buff,15.14],
    [-78,808,-37,788,10,7.2,5.29,clay,15.11],[-37,788,8.6,767,10,7,5.48,brick,13.5],
    [-42,800.6,-84,819.1,9,7.84,5.42,buff,14.4],[12,775.7,-32,795.9,9,7.71,5.28,clay,10.8],
    [18.4,761.6,60,743.4,9,7.01,5.26,buff,12.7],[60,743.4,91,729.7,7,6.9,5.56,brick,11.4],
    [99,726,128,712.6,6,7.46,5.46,buff,10.1],[128,712.6,183.7,685.6,12,7.13,5.46,clay],
    [80,745.6,38.6,764.2,9,7.62,5.61,brick,9],[131,721,80,745.6,11,6.58,5.22,clay],
    [184,697.2,131,721,12,7.14,5.25,buff,9.2],
    // Dale Street at the end of the New Street spur. The long narrow
    // plots stop at the gas company's elevated railway (OS 25-inch).
    [-45,927,-19,915,6,6.21,5.19,clay,7.1],
    [-43,916,-53,893,5,5.52,5.16,brick],
    [-3,884,5,903,4,6.32,5.34,buff,7.9],
    [-2,916,-21,925,4,5.97,5.29,brick],
    [16,908,9,911,2,6.32,5.46,clay],
    // Commercial Road, Gas Street, Sadler and Bridport streets.
    [182,678,179.8,647,7,7.84,5.38,brick],[189,724,187,706,4,6.7,5.17,clay],
    [192,762,190,740,4,6.6,5.35,buff],[196,807,192,774,7,6.86,5.23,brick,9.6],
    [102,775,135,755,8,6.79,5.41,brick],[135,755,178,735,10,6.22,5.21,buff],
    [149,823,195,814.4,10,6.43,5.41,clay],
    [-68,868,-19,847,11,7.16,5.39,brick,9.38],[-10,843,33,823.1,9,7.4,5.21,buff],
    [-27,804,-15,836,7,5.84,5.2,clay],[31,813,16,783,7,6.5,5.44,brick],
    [-19,858,-62,876,9,6.73,5.34,clay,7],[41,829,-6,851,10,6.74,5.42,brick,12.24]
  ])row(s,...r)
}
function hall(s,x,z,X,Z,d,h,c=brick){
  const p=line(s,x,z,X,Z),n=Math.max(2,Math.round(p.w/4))
  shell(p,p.w,d,h,d*.417,c,slate)
  for(let i=0;i<n;i++){
    const a=p.w*((i+.5)/n-.5)
    if(i===0)door(p,a,1.39,2.66)
    else opening(p,a,h*.54,1.55,h*.49,3,2,ash)
  }
  for(const k of sides){
    const end=face(p,k*p.w/2,-d/2,k*pi/2)
    churchLight(end,0,h*.67,d*.44,h*.49)
  }
  return p
}
function schools(s){
  // G.E. Street's school and rectory, Taunt CC73/00299. Eaves and
  // gable proportions from the surviving rectory, Earth and the EA DSM.
  const rectory=hall(s,-10,519,4,521.4,11.9,5.62,clay)
  stack(rectory,3.7,9.41,-6,3,brick)
  pitch(face(rectory,-3.6,-2.98,pi/2),0,5.41,0,7.81,5.36,3.71,tile,clay)
  hall(s,-20,553,-3,556.3,8.51,5.55,brick)
  hall(s,5,564,8,548,7.66,5.37,clay)
  for(const r of [[-14,501,-6,503],[3,504,36,510],[36,510,25,569],[25,569,10,566],[-2,564,-19,560],[-19,560,-13,527]])wall(s,...r,1.14,stone)
  hall(s,129,690,124,671,9.55,5.64)
  hall(s,143,675,148,691,9.1,5.78,clay)
  wall(s,123,662,144,657)
  farmers(s)
  for(const [x,z,h] of [[9,528,9],[31,516,7],[-8,539,8],[20,547,11],[12,559,6],[111,490,7],[190,495,6],[208,489,8],[139,666,6],[52,790,7],[-56,545,7],[-56,561,9]])tree(s,x,z,h)
}
export function ebbes(s){
  terraces(s)
  churches(s)
  schools(s)
  works(s)
}

// Museum of Oxford, City Stories 920, image 2, early 1900s.
// Two unequal cross gables over a dark painted, jettied ground floor.
function farmers(s){
  const p=line(s,-7.38,461.88,-9.34,471.42),w=p.w
  p.box(0,.91,-3.51,w,3.61,7.02,'#46372c')
  p.box(0,4.12,-3.29,w,2.97,7.39,'#c3ad88')
  p.block(0,-3.42,w,7.14)
  pitch(p,0,5.57,-3.28,w,7.43,2.56,tile,stone)
  for(const x of [-3.12,2.91]){
    pitch(face(p,x,-1.08,pi/2),0,5.52,0,3.39,3.25,2.21,slate,stone)
    opening(face(p,0,.61),x,6.17,1.05,.88,2,1,oak)
    opening(face(p,0,.42),x,4.19,1.35,1.4,3,1,oak)
  }
  opening(face(p,0,.42),-.13,4.22,.74,1.07,2,1,oak)
  opening(p,-3.12,1.48,2.03,1.37,4,1,oak)
  opening(p,2.9,1.44,1.26,1.24,3,1,oak)
  door(p,.63,1.04,2.22)
  p.sign('THE  JOLLY  FARMERS',-2,2.56,.372,5.31,.49,iron,trim)
  const side=face(p,w/2,-3.5,pi/2)
  opening(side,0,4.13,1.25,1.3,2,1,oak)
  side.sign('JOLLY   FARMERS',0,2.39,.123,4.9,.53,iron,trim)
  for(const k of sides)opening(side,1.57*k,1.35,1.39,1.14,3,1,oak)
  stack(p,-4.13,7.85,-3,3,dark)
  stack(p,4.3,7.64,-3.2,2,dark)
  p.box(3.95,2.42,.61,.09,.08,1.31,iron)
  p.cyl(3.95,2.19,1.17,.21,.16,.47,{gas:'#f0c27b'},4)
  p.cyl(3.95,2.54,1.17,.05,.31,.24,iron,4)
}
function works(s){
  // The Jolly Bargeman occupied the Gas Street corner. See Oxford
  // Drinker 127 (2025), pp.10–11. The sign lettering is conjectural.
  const pub=line(s,190.4,742,189.1,731.9)
  shell(pub,pub.w,7.63,6.34,2.59,brick)
  for(const x of [-3.44,0,3.44])sash(pub,x,4.96,1.12,1.49)
  for(const k of sides)opening(pub,k*3,1.73,2.23,1.84,4,1,oak)
  door(pub,0,1.32,2.56)
  pub.sign('THE   JOLLY   BARGEMAN',0,3.36,.31,9.6,.85,'#52362b',trim)
  stack(pub,3.9,8.72,-3.8,4)
  // North gasworks. Oxford History, St Ebbe's Gasworks: retorts on
  // this bank, additional holders across the river from the 1880s.
  // Shed outlines follow OS 25-inch; the stack heights are inferred.
  hall(s,168,751,131,768,9.58,5.54)
  hall(s,100,799,128,789,7.91,5.49,clay)
  hall(s,121,807,94,817,8.91,6.01,dark)
  hall(s,90,806,95,816,6.68,5.44,brick)
  hall(s,87,822,79,826,6.67,5.67,clay)
  // OS Grandpont plate. The outer shed stops at the yard return,
  // the other two at the oblique river wall, short of the channel.
  for(const [i,x,z] of [[0,132,841.5],[1,125.6,850.2],[2,118.2,856.5]])
    hall(s,122-i*8.7,819+i*3.44,x,z,9.01,9.43,clay)
  for(let i=0;i<3;i++)hall(s,90+i*3.25,846+i*8.48,21+i*3.25,873+i*8.48,8.87,8.91,brick)
  for(const [x,z,h] of [[116,831,24],[58,867,29],[105,810,15.5]]){
    const p=plot(s,x,z,0)
    p.cyl(0,h/2-.67,0,.93,1.97,h+1.34,'#854f3c',12)
    for(const y of [h-.67,h-.19])p.cyl(0,y,0,1.2,1.21,.31,dark,12)
    p.block(0,0,3.75,3.75)
  }
  wall(s,61,802,126,771.5,2.36)
  wall(s,143,785,154,813,2.49)
  for(let i=0;i<12;i++){
    const x=70+(i%6)*5.77,z=819-(i%6)*2.35+Math.floor(i/6)*6
    s.cyl(x,.98,z,.48,3.03,2.23,iron,9)
  }
}
