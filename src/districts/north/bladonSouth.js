import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {facade} from '../../core/facade.js'
import {run,face,pitch,pi,sides,arch} from '../../architecture/range.js'
import {framedSash,casements} from '../../core/sash.js'
import {masonry} from '../../architecture/materials.js'
import {parcel,gravel,pasture,path} from '../../landscape/cover.js'
import {tree,standard} from '../../landscape/trees.js'

// South Bladon c.1910. OS 25-inch, parcels 25–34, Providence Place,
// Hillcrest Bungalow and Bladon Heath Lodge. EA 1 m DSM and DTM,
// SP446–450 144–147: retain the older alignments, not the modern
// semis on the heath. Stone, tile, sash and casement arrangements are
// inferred from village fabric. Neither yard uses nor occupants certain.
const stone='#c0b08f',honey='#b5a281',pale='#cec2a4',slate='#5b5d60',clay='#87533f'
const ivory='#ebe1c9',glass='#414a4c',iron='#34332d',oak='#584332',green='#3b5144'

function structure(ends,d,h,r,roof=slate,wall=stone,cross=false){
  const f=run(...ends),w=f.w
  // Cut the uphill end into the bank and continue the masonry beneath
  // the lowest corner, keeping each range level.
  const base=Math.min(-1.26,...[-d,0].flatMap(z=>[-w/2,0,w/2].map(
    x=>heightAt(...world(...f.point(x,z)))-f.height-.38)))
  masonry(f,0,(h+base)/2,-d/2,w,h-base,d-.32,wall)
  f.block(0,-d/2,w,d)
  const rear=face(f,0,-d,pi)
  for(const side of [f,rear]){
    side.cut=facade(side,w,h,base,(...args)=>masonry(side,...args,wall))
    side.box(0,.18,.017,w,.49,.12,honey)
    if(!cross)side.box(0,h-.11,.071,w,.135,.19,iron)
  }
  if(cross)pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,roof,wall)
  else pitch(f,0,h,-d/2,w,d,r,roof,wall)
  f.rear=rear
  return f
}

function light(f,x,y,w=1.11,h=1.13,sash=false){
  const z=f.cut?.(x,y,w,h)??.036
  const frame=sash?framedSash:casements
  frame(f.box,x,y,0,w,h,glass,ivory,pale,sash?3:4,sash?4:3,1,z)
  f.box(x,y+h/2+.083,.018,w+.21,.163,.148,sash?pale:oak)
}

function entry(f,x,c=green,w=.91,h=2.03){
  const z=f.cut(x,h/2+.08,w,h)
  f.box(x,h/2+.08,z,w,h,.066,{inset:c})
  for(const k of sides){
    f.box(x+k*(w/2+.038),h/2+.08,.041,.079,h,.155,ivory)
    f.box(x+k*w*.227,.84,z+.049,w*.378,1.17,.04,iron)
    f.box(x+k*w*.227,.84,z+.066,w*.332,1.12,.057,c)
    f.box(x+k*w*.227,h-.19,z+.05,w*.36,.334,.033,{inset:glass})
  }
  f.box(x,h+.16,.033,w+.49,.188,.217,pale)
  f.ball(x+w*.36,1,z+.117,.048,.048,.048,'#b5904c')
  f.box(x,.034,.166,w+.24,.137,.439,pale)
}

function pots(f,x,z,y,n=2){
  const w=n*.346+.185
  masonry(f,x,y-.05,z,w,2.05,.706,'#96543e',0,'brick')
  for(const v of [.68,.94])f.box(x,y+v,z,w+.19,.132,.86,'#804733')
  for(let i=0;i<n;i++){
    const u=x+.346*(i-(n-1)/2)
    f.cyl(u,y+1.29,z,.109,.137,.569,'#ad6b50',9)
    f.cyl(u,y+1.56,z,.13,.13,.082,'#8e513e',9)
  }
}

// Each street elevation follows a measured range. The bay codes run
// from left to right: d door, w casement, s sash, - blank wall.
function house(ends,d,h,r,down,up,roof=slate,wall=stone){
  const f=structure(ends,d,h,r,roof,wall)
  for(const [level,row] of [[1.46,down],[h-.93,up]]){
    for(let i=0;i<row.length;i++){
      const x=f.w*((i+.5)/row.length-.5),kind=row[i]
      if(kind==='-')continue
      if(kind==='d')entry(f,x,i%2?green:oak)
      else{
        const sash=kind==='s'
        light(f,x,level,Math.min(sash?1.18:1.29,f.w/row.length-.55),sash?1.39:1.08,sash)
        if(level>2)light(f.rear,-x,level,.96,1.03)
      }
    }
  }
  const num=Math.ceil(f.w/11)
  for(let i=0;i<num;i++){
    const x=(i/num-.5)*f.w+.72
    pots(f,x,-d/2,h+r,up.length>3?3:2)
    f.cyl(x-.56,h/2,.125,.053,.053,h,iron,8)
    if(f.w/num>4.7)entry(f.rear,-x-1,oak)
  }
  if(f.w>8)pots(f,f.w/2-.64,-d/2,h+r)
  return f
}

function store(ends,d,h=2.46,r=1.14,roof=clay){
  const f=structure(ends,d,h,r,roof,honey)
  const n=Math.ceil(f.w/5.35)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n-.59,h>3?2.63:1.47)
    const z=f.cut(x,h/2-.03,w,h-.24)
    for(let j=0;j<8;j++)f.box(x+w*((j+.5)/8-.5),h/2-.03,z,w/8-.009,h-.24,.08,oak)
    for(const v of [.32,h-.49])f.box(x,v,z+.063,w,.083,.06,iron)
    f.box(x,h-.114,.047,w+.45,.196,.226,pale)
  }
}

// The Lamb, 33 Park Street (Lost Pubs, Bladon). The name and orientation
// follow the mapped inn. Surviving rear infill and pub sign are uncertain.
function lamb(){
  const f=house([-6201.33,-8189.06,-6206.1,-8178.96],6.44,5.49,2.67,'sds','sss',slate,honey)
  f.sign('THE LAMB',0,3.09,.114,4.86,.583,green,'#ecdba9')
  const south=face(f,f.w/2,-3.81,pi/2)
  for(const k of sides){
    light(south,k*1.84,1.53,1.19,1.41,true)
    light(south,k*1.84,4.41,1.1,1.3,true)
  }
  house([-6194.6,-8185.45,-6198.22,-8177.34],4.42,4.61,2.2,'wdw','ww',clay)
  store([-6187.97,-8179.05,-6191.5,-8174.91],3.87,3.46,1.66,slate)
  store([-6201.21,-8168.66,-6209.31,-8171.55],3.08,2.81,1.29)
  parcel([[-6217,-8175],[-6207,-8192],[-6199,-8189],[-6209,-8172]],gravel)
}

// My Primitive Methodists, Heath Lane, Keith Guyler's 1993 photograph
// looking into the plot. The gable survives behind the trees. VCH records
// the 1868 date. Fenestration and the earlier door are reconstructed.
function chapel(){
  const f=structure([-6064.62,-8105.47,-6070.02,-8109.68],4.38,4.49,2.15,slate,pale,true)
  entry(f,0,oak,1.36,2.36)
  f.sign('1868',0,4.27,.142,1.21,.483,pale,iron)
  for(const k of sides){
    const x=2.27*k
    light(f,x,2.21,.836,1.83)
    arch(f,x,3.11,.515,.44,.132,.152,stone)
    f.box(x,3.25,.017,.823,.32,.047,{inset:glass})
    const end=face(f,k*f.w/2,-2.19,k*pi/2)
    light(end,0,2.45,1.03,1.94)
    f.beam(0,6.6,.137,k*(f.w/2+.12),4.41,.137,.16,ivory)
  }
  path([[-6092,-8094],[-6089,-8107],[-6076,-8117],[-6069,-8114]],1.3)
  path([[-6088,-8108],[-6075,-8103],[-6067.24,-8107.56]],1.42)
}

function providence(){
  // North side of Lamb Lane, keeping the individual plot recesses
  // and the four small units on the oblique return to Church Lane.
  house([-6198.42,-8197.52,-6193.53,-8195.08],6.21,4.56,2.14,'dw','ww')
  store([-6194.81,-8204.18,-6191.87,-8202.98],3.23)
  house([-6190.34,-8208.56,-6181.38,-8204.73],7.91,4.88,2.61,'wdwdw','www',slate,pale)
  house([-6179.6,-8203.41,-6175.14,-8201.47],4.91,4.42,2.11,'wd','ww',clay)
  house([-6161.57,-8200.14,-6161.1,-8214.07],4.7,4.28,1.87,'dwwddw','www',slate)
  house([-6160.8,-8207.49,-6147.47,-8206.82],6.29,4.93,2.34,'sdsdss','ssss')
  house([-6147.14,-8206.91,-6138.16,-8203.83],7,4.56,2.28,'wdw','ww',clay)
  house([-6138.08,-8204.27,-6129.44,-8200.99],7.61,4.63,2.46,'wdw','www')
  house([-6119.99,-8192.63,-6118.97,-8204.23],4.18,4.71,2.5,'dwwwd','www',slate,pale)
  store([-6177.21,-8186.37,-6173.24,-8184.31],2.93)
  store([-6158.48,-8186.89,-6154.52,-8185.15],2.82)
  house([-6137.44,-8150.65,-6132.9,-8156.31],7.23,4.78,2.34,'dw','ww',slate,honey)
  house([-6132.9,-8156.31,-6128.71,-8161.54],7.23,4.78,2.34,'wd','ww',slate,honey)
  house([-6128.71,-8161.54,-6122.13,-8169.74],7.23,4.78,2.34,'dwwd','www',slate,honey)
  store([-6128.27,-8179.31,-6121.64,-8176.12],4.09)
  house([-6217.17,-8182.66,-6212.14,-8194.22],4.01,4.32,2.2,'wdwd','www')
  store([-6227.13,-8186.1,-6220.58,-8183.92],4.43)
  house([-6219.3,-8203.81,-6216.02,-8214.38],8.12,4.99,2.52,'wdw','www')
  house([-6220.23,-8154.01,-6223.87,-8144.24],4.44,4.8,2.03,'wdw','ww',clay)
  store([-6218.71,-8139.63,-6215.73,-8134.02],2.32)
  store([-6191,-8146,-6183.72,-8142.22],3.4)
  store([-6192.37,-8130.86,-6197.25,-8126.17],3)
}

function heathLane(){
  house([-6127.97,-8126.12,-6141.33,-8139.31],6.47,5.18,2.76,'dwwdwdww','wwwwww')
  house([-6143.81,-8117.48,-6136.22,-8123.99],5.1,4.62,2.36,'wdw','ww',clay)
  house([-6156.45,-8104.32,-6144.22,-8115.97],5.39,4.69,2.13,'wdwdw','wwww')
  store([-6165.21,-8099,-6157.3,-8105.18],3.18)
  house([-6148.89,-8101.71,-6156.78,-8094.09],6.52,4.69,2.08,'dwwd','www')
  house([-6127.55,-8116.03,-6134.33,-8110.69],5.28,4.49,2.13,'wdw','ww')
  house([-6110.12,-8102.23,-6120.93,-8114.15],5.19,4.63,2.34,'wwddww','wwww',slate,honey)
  house([-6100.81,-8090.5,-6109.17,-8101.82],4.58,4.53,2.28,'wdwwd','www',clay)
  store([-6100,-8088.21,-6106.3,-8082.02],2.92)
  house([-6091.46,-8098.29,-6081.65,-8083.97],6.2,4.99,2.3,'wdwdw','wwww',slate,pale)
  house([-6086.66,-8106.21,-6076.58,-8100.67],5.82,4.27,1.88,'wdwd','www')
  store([-6079,-8113.81,-6075.67,-8115.14],3.61)
  chapel()
  house([-6081.23,-8062.81,-6089.59,-8074.94],5.51,4.62,2.33,'dwwwd','wwww')
  store([-6103.44,-8059.21,-6108.44,-8064.53],2.82)
  house([-6036.15,-8021.08,-6052.63,-8033.56],5.26,4.61,2.36,'wdwdwdw','wwwwww')
  store([-6052.31,-8040.27,-6055.01,-8036.11],3.02)
  store([-6020.87,-8028.18,-6010.36,-8021.53],2.74)
  store([-6130.26,-8080.2,-6133.77,-8073.7],4.9)
  store([-6134.58,-8072.78,-6137.13,-8067.97],2.74)
}

function heath(){
  // Three distinct arms of the working yard in parcel 31. Follow the
  // irregular road bend north of the orchard rather than aligning all
  // three roofs with the larger range.
  house([-6204.1,-8090.45,-6212.41,-8080.96],7.18,5.22,2.64,'sds','sss',slate,pale)
  house([-6199.3,-8079.71,-6201.68,-8075.18],9.32,4.08,1.96,'dw','w')
  store([-6187.1,-8082.08,-6196.28,-8087.43],4.52)
  store([-6215.18,-8079.45,-6236.29,-8061.43],4.22,3.11,1.56)
  store([-6225.21,-8053.21,-6232.96,-8060.13],4.12,3.44,2.01,slate)
  store([-6204.48,-8066.94,-6222.33,-8051.76],5.81,3.58,2.24)
  store([-6214.49,-8048.41,-6207.73,-8042.59],4.42)
  store([-6211.96,-8042,-6225.11,-8031.4],4.51)
  store([-6243.11,-8029.31,-6238.01,-8033.93],5.2)
  store([-6259.7,-8005.07,-6250.53,-8012.36],5.57)
  house([-6304.11,-8043.45,-6298.73,-8032.09],7.56,3.08,2.28,'wdww','',clay,pale)
  store([-6277.11,-8044.08,-6282.02,-8050.41],5.63)
  store([-6270.74,-8046.8,-6272.37,-8049.03],2.72)
  house([-6280.71,-7988.68,-6285.23,-7993.22],7.38,3.63,2.75,'dw','',slate)
}

export function bladonSouth(g){
  lamb()
  providence()
  heathLane()
  heath()
  // Low closes and orchard walls. Shorter runs follow the steep
  // change of grade between Lamb Lane and the old rectory lane.
  for(const points of [
    [[-6210,-8165],[-6199,-8161],[-6185,-8151]],
    [[-6201,-8192],[-6192,-8188],[-6186,-8180],[-6190,-8173]],
    [[-6187,-8195],[-6177,-8190],[-6166,-8185]],
    [[-6161,-8199],[-6154,-8195],[-6143,-8190],[-6131,-8184]],
    [[-6207,-8072],[-6194,-8060],[-6169,-8045]],
    [[-6172,-8045],[-6154,-8075],[-6148,-8091]],
    [[-6111,-8077],[-6097,-8065],[-6085,-8060]],
    [[-6077,-8093],[-6064,-8103],[-6061,-8108]],
    [[-6054,-8035],[-6044,-8027],[-6034,-8019]],
    [[-6317,-8038],[-6307,-8025],[-6291,-8036]]
  ]){
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[A,B]=points[i],n=Math.ceil(Math.hypot(A-a,B-b)/3.6)
      const at=j=>[a+(A-a)*j/n,b+(B-b)*j/n]
      for(let j=0;j<n;j++){
        const wall=run(...at(j),...at(j+1))
        masonry(wall,0,.042,0,wall.w,1.7,.37,honey)
        wall.box(0,.928,0,wall.w,.12,.457,stone)
        wall.obstacle(0,0,wall.w,.37)
      }
    }
  }
  parcel([[-6183,-8081],[-6140,-8058],[-6166,-8019],[-6205,-8042]],pasture)
  for(const [x,z] of [[-6151,-8077],[-6160,-8071],[-6169,-8061],[-6182,-8055],
    [-6172,-8043],[-6163,-8031],[-6152,-8050],[-6150,-8065],[-6141,-8054],
    [-6163,-8080]])standard(g,x,z,4.61+Math.abs(x+z)%4,'orchard',{spread:.47})
  for(const [x,z] of [[-6185,-8137],[-6222,-8131],[-6245,-8045],[-6235,-8034],
    [-6029,-8065],[-6044,-8072],[-6062,-8077],[-6055,-8058],[-6043,-8049],
    [-6032,-8044],[-6024,-8055],[-6072,-8104],[-6078,-8107],[-6174,-8180]])
    tree(g,x,z,4.61+Math.abs(x+z)%4,x)
}
