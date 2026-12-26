import {face,run,sides,stack,slate,oak,iron,brickHead} from '../../architecture/range.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {yardGate} from '../../architecture/yardGate.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {houseBay,window,entry,pipe,walk,fence,mid,plot,os,red,brown,stock,lime,dress,blue,green,tile} from './castlePlots.js'

const source=os+'Oxfordshire Buildings Index p.42, VBI 161–2 and 167–9.'
const inferred='Tenement depths and garden divisions from OS. Fenestration, shed roof pitches, gates and trades conjectural.'

function pair(id,outline,h,wall,{casement=false,fan=false}={}){
  const q=plot(id,outline,h,wall,{source,inferred,pitch:casement?.783:.629,cover:casement?tile:slate})
  for(const k of sides){
    houseBay(q.front,'tenement-'+k,k*q.front.w/4,q.front.w/2,h,-k,fan?blue:green,{casement,fan})
    const x=k*q.rear.w/4
    entry(q.rear,'kitchen-'+k,x+k*.934,oak,.825,1.96,{kind:'boarded'})
    window(q.rear,'lower-'+k,x-k*.666,1.532,1.009,1.206,'casement',2,2)
    window(q.rear,'bed-'+k,x,h-1.266,1.039,1.33)
  }
  const depth=-(q.plan[2][1]+q.plan[3][1])/2
  stack(q.s,0,h+depth*(casement?.391:.31)-.253,-depth/2,4,red)
  pipe(q.front,.169-q.front.w/2,h)
  return q
}

function washHouse(id,a,b,c,d,h){
  const q=plot(id,[a,b,c,d],h,brown,{cover:tile,pitch:.496,source,inferred})
  entry(q.front,'boards',.613,oak,.808,1.835,{kind:'boarded'})
  window(q.front,'light',-.754,1.589,.766,.764,'fixed',2,2)
  return q
}

// Eastern bend. Six tenements on three different axes and a corner
// shop. The fourth and fifth separate at a yard entrance. The narrow
// white rectangles behind are open yards with privies at the far end.
function bend(){
  const a=[79.81,422.48],b=[75.03,429.12],c=[71.53,435.913],d=[70.68,437.72],e=[68.46,445.1],f=[66.539,452.911]
  const A=[83.894,425.512],B=[80.451,432.313],C=[77.776,438.196],D=[77.593,439.958],E=[76.16,447.069],F=[74.583,454.406]
  const upper=pair('slope/upper',[a,b,B,A],5.597,brown,{casement:true})
  for(const y of [1.555,4.289])window(upper.left,'flank-'+y,.516,y,1.051,1.311)
  const middle=pair('slope/middle',[b,c,C,B],6.139,red,{fan:true})
  window(middle.right,'alley',.557,4.593,1.025,1.328)
  pair('slope/lower',[d,e,E,D],5.85,stock)
  // Gate and rear yard divisions take their bearings from the rear
  // corners of the houses. The line out to Church Street stays open.
  walk(mid(c,d),mid(C,D),1.134)
  const shop=plot('slope/shop',[e,f,F,E],6.888,brown,{source,inferred,hip:true,pitch:.583})
  shop.front.shop({width:shop.front.w-.083,entry:1,tint:'#483328',lights:4,trade:'boots',style:'oak'})
  const end=shop.right
  end.shop({width:end.w-.139,entry:-1,tint:'#483328',trade:'boots',lights:3,style:'oak'})
  for(const g of [shop.front,end]){
    for(const x of [-2.356,0,2.356])window(g,'front-'+x,x,5.186,1.118,1.636)
    g.box(0,6.63,.088,g.w,.177,.287,dress)
  }
  entry(shop.rear,'back',1.84)
  window(shop.rear,'loft',-1.279,4.951,1.178,1.241)
  stack(shop.s,-.619,8.981,-3.986,3,red)
  const p=[83.464,441.602],q=[81.606,448.643],r=[80.457,455.776]
  for(const [i,[u,v,x,z]] of [[B,mid(B,C),[83.961,433.901],[82.473,436.981]],
    [mid(B,C),C,[82.473,436.981],[80.826,439.414]],[D,mid(D,E),p,mid(p,q)],[mid(D,E),E,mid(p,q),q],
    [E,mid(E,F),q,mid(q,r)],[mid(E,F),F,mid(q,r),r]].entries()){
    const backA=mid(u,x,i<2?.282:.654),backB=mid(v,z,i<2?.282:.654)
    fence([u,backA],1.379)
    washHouse('slope/store-'+i,backA,backB,z,x,i<2?3.193:2.622)
    if(i===1||i===5)fence([v,backB],1.447)
  }
  walk(mid(C,D),[91.566,443.58],1.114)
}

// A loading door runs up to the loft beneath a short cathead. Other
// rooms have broad, small-paned lights flush with the working bench.
function shopBack(id,outline,h,wall,bays,{loft=false,hip=false,hand=1,pitch=.56}={}){
  const q=plot('yards/'+id,outline,h,wall,{hip,pitch,source,inferred})
  const f=q.front,w=f.w/bays
  for(let i=0;i<bays;i++){
    const x=w*(i+.5-bays/2),end=i===(hand>0?bays-1:0)
    if(end)entry(f,'load',x,oak,Math.min(w-.579,2.098),2.417,{paired:true,kind:'boarded'})
    else{
      const width=Math.min(w-.586,2.153)
      window(f,'bench-'+i,x,1.769,width,1.458,'fixed',width>1.8?4:3,3)
      brickHead(f,x,2.498,width)
    }
    if(h<4.82)continue
    if(end&&loft){
      f.door({id:'loft',x,kind:'boarded',paired:true,width:1.528,height:1.916,sill:h-2.458,paint:oak})
      f.box(x,h-.43,.728,.164,.201,1.563,oak)
      f.beam(x,h-.46,1.14,x,h-1.231,1.14,.024,iron)
      for(const k of sides)f.beam(x,h-.446,.884,x+k*.806,h-.446,.041,.058,iron)
    }else window(f,'store-'+i,x,h-1.341,Math.min(w-.68,1.439),1.331,'casement',3,2)
  }
  pipe(f,-hand*(f.w/2-.132),h)
  return q
}

function lowerYard(){
  const west=shopBack('west',[[110.124,410.815],[109.873,418.387],[115.842,418.596],[115.49,409.546]],
    5.633,brown,2,{loft:true})
  window(west.right,'stair',.217,3.197,1.127,2.016)
  stack(west.s,-2.316,7.047,-2.794,2,brown)
  // The round end, beside the much narrower pair of outshots, is
  // distinct on the inset. Purpose lost. Light it as a workroom.
  const room=shopBack('round',[[116.429,418.608],[122.257,418.319],[121.95,412.121],[116.372,412.016]],
    5.434,stock,2,{hip:true})
  const r=2.949,plan=Array.from({length:8},(_,j)=>{
    const a=(j/7-.5)*Math.PI
    return [Math.sin(a)*r,j===0||j===7?0:Math.cos(a)*r]
  })
  const bay=projection(face(room.right,0,0),plan,3)
  const {leaves}=bay.storey(room.model,{id:'round',base:-1,top:3.354,wall:stock})
  for(const [i,g] of leaves.entries()){
    g.obstacle(0,-.134,g.w,.268)
    if(i%2)window(g,'light',0,1.953,.877,1.852,'fixed',2,4)
  }
  room.right.footprintPolygon([...plan].reverse())
  bay.weather({y:3.293,rise:.064,out:.092,thickness:.149,colour:dress})
  bay.roof({y:3.369,out:.122,bed:3.321,ridge:[[0,4.934,0]],colour:slate,thickness:.089})
  shopBack('north',[[124.047,406.896],[126.48,414.053],[130.112,413.01],[128.007,405.488]],
    6.191,brown,2,{hand:-1})
  const spine=shopBack('spine',[[133.633,417.479],[137.327,416.261],[133.768,403.884],[129.571,405.241]],5.984,red,1)
  for(const k of [-1,0,1]){
    window(spine.right,'loft-'+k,k*3.573,4.317,1.589,1.807,'fixed',3,4)
    window(spine.right,'floor-'+k,k*3.573,1.818,1.734,1.588,'fixed',4,3)
  }
  washHouse('yards/fuel',[114.356,422.083],[118.681,421.939],[118.539,418.698],[114.269,418.683],2.567)
  const a=[122.113,420.803],b=[122.479,425.479],c=[123.014,429.924]
  const A=[130.351,419.47],B=[131.209,423.987],C=[132.19,428.512]
  shopBack('middle',[a,b,B,A],4.989,brown,2,{hand:-1,pitch:.465})
  shopBack('middle-south',[b,c,C,B],4.712,brown,2,{hip:true,pitch:.465})
  washHouse('yards/store',[128.693,429.467],[124.341,430.186],[124.856,433.986],[128.997,433.647],2.774)
  const east=shopBack('east',[[135.667,417.677],[137.62,424.271],[145.671,422.134],[143.86,415.061]],
    5.351,stock,2,{loft:true,hip:true,pitch:.486})
  for(const x of [-2.148,1.684])window(east.right,'stair-'+x,x,3.122,1.223,2.288)
  fence([[137.62,424.271],[139.41,430.154],[147.482,428.648],[145.671,422.134]],1.939)
  walk([106.827,401.381],[107.824,419.801],1.533)
  walk([107.824,419.801],[113.252,422.959],1.317)
  walk([113.252,422.959],[120.602,423.103],1.271)
  walk([120.602,423.103],[121.87,433.161],1.219)
}

// The eastern shop backs enclose two different courts. At their head
// the plots bear off along Queen Street. The long range facing the yard
// follows the line of St Ebbe's behind it (central/queen.js).
function upperYard(){
  const a=[147.639,399.04],b=[149.631,406.229],c=[155.302,404.961],d=[153.451,396.209]
  shopBack('west-tail',[a,b,c,d],4.922,brown,2,{hand:-1})
  washHouse('yards/coal',b,[150.533,409.445],[153.431,408.618],mid(b,c,.536),2.742)
  shopBack('east-tail',[[162.249,404.911],[167.417,403.582],[163.736,391.524],[158.504,394.153]],
    5.68,red,2,{loft:true,hip:true})
  fence([[141.838,408.579],[148.198,406.853],[145.171,396.386]],1.941)
  // Narrow east enclosure set behind the Queen Street gables.
  // The exit of the cartway passes on the west of these doors.
  shopBack('gate-store',[[171.422,392.207],[174.181,402.943],[180.639,401.384],[176.509,392.865]],
    5.767,brown,3,{loft:true,hip:true})
  const west=shopBack('long',[[163.011,407.693],[169.351,436.048],[179.341,435.558],[173.173,405.836]],
    6.543,red,7,{pitch:.482,loft:true})
  for(const [i,x] of [-9.815,-5.813,-1.738,2.521,6.603,10.623].entries()){
    if(i===0||i===5)entry(west.rear,'stair-'+i,x,green)
    else window(west.rear,'room-'+i,x,1.677,1.709,1.617,'casement',3,3)
    window(west.rear,'high-'+i,x,4.971,1.324,1.637)
  }
  for(const k of sides){
    window(west.left,'north-'+k,k*2.379,3.04,1.794,2.245,'segmental',3,5,{rise:.235})
    stack(west.s,k*9.72,8.585,-4.949,3,brown)
  }
  entry(west.left,'loading',0,oak,1.825,2.649,{paired:true,kind:'boarded'})
  window(west.left,'over',0,4.969,1.218,1.622)
  const stores=shopBack('st-ebbes',[[176.01,405.329],[181.326,426.728],[189.091,424.042],[181.535,403.018]],
    5.392,brown,5,{hand:-1,pitch:.551})
  window(stores.right,'stair',.51,3.06,1.137,1.836)
  shopBack('south-store',[[181.576,427.564],[183.525,435.406],[192.791,433.911],[189.504,425.248]],
    3.512,stock,3,{hip:true,pitch:.403})
  fence([[156.832,429.591],[167.296,426.863]],1.771)
  walk([169.16,400.251],[169.703,405.318],1.846)
  walk([169.703,405.318],[161.273,406.462],1.335)
  walk([161.273,406.462],[166.021,425.831],1.254)
  walk([174.509,404.313],[181.376,435.259],1.166)
}

// Narrow passage behind the schools. The closely set houses share a
// back wall. Take the end door and the shop case round onto Church St.
function alley(){
  const corner=[152.039,463.91],head=[151.34,441.9],foot=[157.02,463.506],top=[155.738,433.917]
  const party=z=>mid(top,foot,(z-top[1])/(foot[1]-top[1]))
  const turn=party(441.773)
  const first=plot('court/school',[head,corner,foot,turn],5.918,brown,{source,inferred,pitch:.752,cover:tile})
  const w=first.front.w/5
  for(let j=-2;j<=2;j++)houseBay(first.front,'house-'+j,w*j,w,5.918,j%2?1:-1,green)
  const g=first.right
  entry(g,'end',-1.159,blue)
  window(g,'ground',.812,1.617,1.201,1.391)
  window(g,'upper',0,4.418,1.214,1.523)
  for(const k of sides)stack(first.s,k*1.48*w,7.351,-2.379,4,brown)
  const second=plot('court/shops',[foot,[163.392,463.277],[162.872,453.961],party(454.188)],6.439,stock,
    {source,inferred,pitch:.673,hip:true})
  second.front.shop({width:second.front.w-.141,entry:1,tint:blue,lights:3,trade:'paper'})
  for(const k of sides)window(second.front,'over-'+k,k*1.421,4.937,1.197,1.418)
  const long=plot('court/row',[top,party(454.188),[162.872,453.961],[161.726,433.345]],5.598,stock,
    {source,inferred})
  houseBay(long.front,'passage',-6.994,5.211,5.598,-1,blue)
  for(const k of [-1,0,1])houseBay(long.rear,'court-'+k,k*4.412+.148,4.412,5.598,k===-1?-1:1,green)
  for(const k of sides)stack(long.s,k*5.413,7.421,-3.011,4,brown)
  pipe(second.front,-2.994,6.368)
  washHouse('court/kitchen',[149.606,440.016],[155.386,439.526],[155.147,435.381],[148.931,435.968],3.573)
  shopBack('return',[[150.328,433.756],[157.313,431.853],[156.268,428.667],[149.429,430.405]],
    4.227,red,2,{pitch:.678})
  walk([149.931,464.408],[149.052,440.559],1.446)
}

// Retain the break just east of the paired cottages. On the OS the
// east side runs forward of the west and then slews back into St Ebbe's.
// The very short last plot stops against the backs of the existing row.
function church(){
  const a=[163.392,463.277],b=[174.169,462.839],c=[177.217,461.691],d=[186.379,461.497]
  const A=[162.872,453.961],B=[173.721,453.316],C=[176.737,452.16],D=[185.991,451.678]
  const west=pair('church/west',[a,b,B,A],6.281,stock,{fan:true})
  const east=pair('church/east',[c,d,D,C],5.832,brown,{casement:true})
  for(const g of [west.right,east.left]){
    window(g,'passage',.813,2.991,1.147,1.768)
    window(g,'high',-2.87,4.633,.904,1.11)
    pipe(g,g.w/2-.164,5.756)
  }
  // The way narrows beside the group of kitchen wings and opens
  // into the yard between the two long stores. Keep both ends open.
  yardGate(run(...mid(b,B,.091),...mid(c,C,.091)),{clear:1.942,pier:.401,height:1.574,wall:brown})
  walk(mid(b,c),mid(B,C),1.306)
  walk(mid(B,C),[175.063,437.018],1.219)
  const x=[167.824,452.029],y=[173.391,451.682]
  const wing=shopBack('lodgings',[x,y,[172.987,436.729],[167.332,437.132]],5.164,red,2)
  for(const g of [wing.left,wing.right]){
    for(const i of [-1,0,1]){
      if(!i)entry(g,'entry',0,oak)
      else window(g,'ground-'+i,i*4.454,1.562,1.316,1.193,'casement',3,2)
      window(g,'upper-'+i,i*4.454,3.991,1.097,1.138)
    }
  }
  const back=shopBack('cross',[[176.803,437.275],[177.164,449.621],[185.669,449.027],[185.283,437.328]],
    5.103,brown,3,{hand:-1})
  window(back.right,'end',-.621,3.463,1.495,1.911)
  walk([165.232,453.389],[164.528,435.962],1.077)
  const e=[199.581,460.918],E=[198.328,450.641]
  const shops=plot('church/shops',[d,e,E,D],8.672,red,{source,inferred,pitch:.588})
  for(const k of sides){
    const x=shops.front.w/4*k
    shops.front.shop({id:'shop-'+k,x,width:shops.front.w/2-.041,entry:-k,
      tint:k<0?blue:'#542f32',lights:k<0?2:3,trade:k<0?'cloth':'boots'})
    for(const j of sides){
      const u=x+j*1.594
      for(const [i,h] of [4.911,7.279].entries()){
        window(shops.front,'room-'+k+'-'+j+'-'+i,u,h,1.174,1.446)
        brickHead(shops.front,u,h+.723,1.174)
      }
    }
    stack(shops.s,k*3.332,11.437,-4.972,3,red)
    window(shops.rear,'work-'+k,-x,5.046,1.139,1.449)
    window(shops.rear,'loft-'+k,-x,7.271,1.122,1.328)
  }
  pipe(shops.front,-shops.front.w/2+.146,8.588)
  shopBack('shops',[[186.627,436.861],[187.294,449.849],[197.221,449.181],[193.256,436.212]],
    4.149,stock,3,{hip:true,pitch:.491})
  const end=plot('church/point',[e,[211.242,460.256],[211.879,453.796],[200.627,457.412]],
    7.315,lime,{hip:true,source,inferred})
  end.front.shop({width:end.front.w-.123,entry:0,tint:green,trade:'paper',lights:4})
  for(const x of [-4.283,-1.528,1.528,4.283])window(end.front,'over-'+x,x,5.426,1.236,1.799)
  for(const k of sides)window(end.right,'corner-'+k,k*1.565,5.426,1.434,1.799)
  end.right.shop({width:end.right.w-.214,entry:-1,tint:green,trade:'paper'})
  end.belt.moulding({y:7.089,colour:dress,profile:[[0,-.103],[.219,.018],[.236,.104],[0,.124]]})
  walk([186.392,462.698],[211.348,461.486],1.152)
}

export function castleCourts(){
  // Compacted courts and access lanes within the mapped boundaries.
  // Preserve the planted gap south of the hall and the house gardens.
  parcel([[79.81,422.48],[91.33,409.07],[108.93,399.99],[110.13,412.79],[102.18,426.36],[81.482,430.1]],gravel)
  parcel([[102.279,441.837],[134.791,442.032],[133.937,460.885],[99.389,453.216]],gravel)
  parcel([[106.8,408.23],[135.948,395.812],[145.712,423.09],[136.922,435.02],[118.127,433.213],[118.186,424.681],[106.211,422.028]],gravel)
  parcel([[161.453,385.322],[176.798,390.586],[192.813,442.599],[170.362,438.886],[157.033,415.323],[145.016,405.917]],gravel)
  path([[139.377,388.208],[144.217,404.273],[159.933,411.51]],4.951)
  path([[87.459,456.02],[89.393,439.725],[91.33,409.07]],2.344)
  path([[135.81,464.155],[136.434,434.102],[131.919,415.91]],2.055)
  bend()
  lowerYard()
  upperYard()
  alley()
  church()
}
