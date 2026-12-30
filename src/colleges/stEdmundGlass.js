// Yates, An Introduction to the College Chapel, whole window (1024 ×
// 1536), and The Morris Window, 2019. Work in the photograph seen from
// inside, reversing it once at the glass. Each light has its own
// control rectangle to correct for looking up at the roundels.
// The iron grid, interlacing and major areas of colour are visible.
// Reduced cartoons omit facial painting and small inscriptions.
import {Color} from 'three'
import {reliefColour} from '../architecture/materials.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'

const lead=reliefColour('#373531','lead')
const pearl='#c9c7aa',blue='#263348',sea='#437273',gold='#c19c50',ruby='#913e2b'
const ink='#2d2323',straw='#dbb976',cream='#ddd4ba'
const box=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]]
const oval=(x,y,r,h=r)=>samples(20,t=>[x+r*Math.cos(t*2*Math.PI),y+h*Math.sin(t*2*Math.PI)],true)

function cartoon(f,outline,[left,top,right,bottom],ground){
  const glass=stoneTrace(glassFaces(f,640)),draw=mouldings(f,185)
  glass.plane(new Color(ground),-.142,outline)
  const x=outline.map(p=>p[0]),y=outline.map(p=>p[1])
  const a=Math.max(...x),b=Math.max(...y)
  const sx=(a-Math.min(...x))/(right-left),sy=(b-Math.min(...y))/(bottom-top)
  const at=([u,v])=>[a-(u-left)*sx,b-(v-top)*sy]
  // The cap of the lead folds onto the panes from either side of the
  // joint. Painted contours within the figures have no raised cap.
  function line(points,width=.009,colour=lead,z=-.129){
    if(colour===lead&&width>=.009){
      const r=width/2
      const loop=points[0].every((v,i)=>v===points.at(-1)[i])
      const path=loop?points.slice(0,-1):points
      sweep(f,lead,path.map(p=>[...at(p),z]),
        [[-r,-.011],[-r,-.002],[-r*.7,0],[r*.7,0],[r,-.002],[r,-.011]],
        {up:[0,0,1],loop,range:90})
      return
    }
    let start
    for(const p of points){
      const end=at(p)
      if(start){
        const dx=end[0]-start[0],dy=end[1]-start[1],d=Math.hypot(dx,dy)
        const shift=([u,v],k)=>[u+k*dy*width/(2*d),v-k*dx*width/(2*d),z]
        if(d>.0001)draw(colour,shift(start,-1),shift(start,1),shift(end,1),shift(end,-1))
      }
      start=end
    }
  }
  function paint(c,points,layer=0,weight=.009){
    glass.plane(new Color(c),-.14+.002*layer,points.map(at))
    if(weight)line([...points,points[0]],weight)
  }
  // A silver-stained nimbus against the mantle. Reserve the face as
  // a much smaller piece of paler glass within it.
  function head(x,y,r,halo=gold){
    paint(halo,oval(x,y,r),2)
    paint(cream,oval(x,y+r*.153,r*.667,r*.737),3,.006)
  }
  function figure(x,y,r,h,robe,lean=0){
    const u=x+lean
    paint(robe,[[x-r*.53,y+r*.53],[x-r*1.31,y+r*1.71],[u-r*1.06,y+h*.73],
      [u-r*1.48,y+h],[u+r*1.241,y+h],[u+r*.925,y+h*.679],[x+r*1.16,y+r*1.49],[x+r*.52,y+r*.53]],1)
    line([[x-r*.84,y+r*1.53],[x+r*.52,y+h*.482],[u-r*.43,y+h*.81],[u-r*.74,y+h]],.006)
    head(x,y,r)
  }
  function border(){
    const narrow=insetContour(outline,.023)
    glass.plane(new Color(pearl),-.133,outline,[narrow])
    const inner=insetContour(narrow,.008)
    stoneTrace(draw).plane(lead,-.126,narrow,[inner])
  }
  return {line,paint,head,figure,border,at}
}

function crucifixion(f,edge){
  const {line,paint,figure,head,border,at}=cartoon(f,edge,[343,468,666,1490],blue)
  paint(ink,box(477,563,534,1107))
  paint(ink,box(379,590,628,631))
  // Last Supper below the dark text band.
  paint('#836446',box(352,1189,660,1435))
  paint(pearl,box(364,1234,646,1329),1)
  for(const x of [371,446,531,618]){
    paint(ink,box(x-3,1229,x+3,1402),1)
    paint(straw,box(x-6,1396,x+6,1403),3)
    line([[x,1401],[x-6,1411],[x-3,1421],[x-7,1432]],.005)
  }
  for(const [i,x] of [386,413,433,493,549,576,598,636].entries()){
    const r=i===3?19:12,y=1264+Math.abs(i-4)*3
    paint([ruby,sea,ink,blue,ink,sea,pearl,ink][i],
      [[x-r*.6,y+r*.81],[x+r*.6,y+r*.81],[x+r*1.32,y+22],[x+r*1.47,1317],[x-r*1.65,1317],[x-r*1.15,y+23]],2)
    head(x,y,r)
  }
  paint(cream,box(369,1317,623,1354),2)
  for(const x of [461,492,514,579])paint(straw,oval(x,1323,9,3),3,.004)
  for(const [i,x] of [397,427,550,581,635].entries()){
    const c=[straw,ink,cream,ink,ruby][i],u=i===4?x-16:x+6
    const y=1296+(i%2)*12
    paint(c,[[x-6,y+12],[x-17,y+21],[u-15,1349],[u-22,1382],[u-11,1394],
      [u+20,1395],[u+12,1386],[u+9,1356],[x+19,y+21],[x+9,y+11]],3)
    line([[x-4,y+26],[x+6,1356],[u-5,1386],[u+10,1395]],.005)
    head(x,y,13)
  }
  paint(ink,box(351,1142,656,1182))
  // The photograph reads TOLLIT. Set the Latin to face the altar.
  // Narrow Roman strokes stand in for the painted blackletter.
  const [,baseline]=at([504,1171])
  inscription(f,{text:'ECCE AGNUS DEI QUI TOLLIT PECCATA MUNDI',height:.0234,
    colour:reliefColour(pearl,'paint'),range:90,
    transform:([x,y,z])=>[-x,baseline+2.79*y,-.133+z]})
  figure(422,818,31,286,sea,-19)
  figure(603,828,29,276,cream,-19)
  for(const k of [-1,1]){
    const x=508+k*98
    paint(pearl,[[x,676],[x+k*38,625],[x+k*34,714],[x,734],[x-k*35,787],[x-k*26,704]])
    head(x,659,16)
    const u=508+k*34
    paint(cream,[[u,531],[u+k*36,492],[u+k*62,534],[u+k*26,557],[u,545]])
    head(u,516,16)
  }
  paint(straw,[[398,598],[413,599],[477,653],[508,649],[539,647],[606,597],[615,604],[553,685],
    [539,734],[531,795],[520,888],[527,944],[502,954],[494,943],[498,888],[478,793],[470,704]],1)
  paint(cream,[[477,753],[504,776],[533,760],[557,824],[516,803],[478,817]],2)
  head(479,637,25)
  line([[502,808],[517,842],[513,922],[520,941]],.006)
  border()
}

// The two narrow lights share an interlaced diaper at foot and centre.
// Each half-round at the edge is cut off on the straight lead border.
function scenes(f,edge,nativity){
  const {paint,line,figure,head,border}=cartoon(f,edge,[-121,495,121,1490],pearl)
  function ribbon(p){
    line(p,.034)
    // Silver stain in the narrow strip between the two leads.
    line(p,.017,new Color(gold),-.127)
    const [[u,v],[x,y]]=p
    for(let i=1;i<8;i++){
      const a=u+(x-u)*i/8,b=v+(y-v)*i/8
      line([[a-3,b+3*Math.sign(y-v)],[a+3,b-3*Math.sign(y-v)]],.005,lead,-.126)
    }
  }
  for(const y of [933,1371]){
    for(const k of [-1,1]){
      ribbon([[-112,y+k*98],[112,y-k*98]])
      for(const r of [40,48]){
        line(samples(16,t=>[k*(113-r*Math.sin(t*Math.PI)),y+r*Math.cos(t*Math.PI)]),.009)
        line(samples(16,t=>[r*Math.cos(t*Math.PI),y+k*(96-r*Math.sin(t*Math.PI))]),.009)
      }
      line([[-113,y+k*96],[113,y+k*96]],.019)
      line([[0,y+k*96],[0,y+k*28]],.009)
      line([[k*112,y-46],[k*78,y-27],[k*69,y],[k*78,y+27],[k*112,y+46]],.006)
      line([[k*36,y-62],[k*62,y-38],[k*86,y-41]],.007)
      line([[k*36,y+62],[k*62,y+38],[k*86,y+41]],.007)
    }
    paint(gold,oval(0,y,28))
    line([...oval(0,y,32),[32,y]],.012)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      paint(j%2?cream:sea,oval(23*Math.cos(a),y+23*Math.sin(a),3.7),2,.004)
    }
  }
  line(samples(14,t=>[51*Math.cos(t*Math.PI),600-44*Math.sin(t*Math.PI)]),.018)
  for(const k of [-1,1])ribbon([[k*93,581],[-k*21,512]])
  paint(nativity?ink:sea,box(-107,609,107,825))
  paint(nativity?'#8b7547':'#63736a',box(-107,1044,107,1259))
  if(nativity){
    for(let i=0;i<4;i++)figure(-77+50*i,641,17,118,[ruby,pearl,gold,ruby][i],9)
    figure(-24,737,18,75,straw,9)
    figure(-62,1073,17,85,cream)
    figure(29,1077,23,142,ink)
    figure(-29,1121,18,92,blue,-8)
    paint(cream,oval(24,1232,38,14),2)
    head(61,1232,14)
  }else{
    figure(-75,652,19,154,blue,6)
    figure(50,644,21,163,cream,-14)
    figure(87,646,14,158,straw)
    line([[-46,625],[-61,811]],.014)
    for(let i=0;i<4;i++)figure(-82+53*i,1079,17,162,[pearl,ruby,ink,gold][i],5)
  }
  border()
}

function roundel(f,edge,centre){
  const {paint,line,figure,head,border}=cartoon(f,edge,[-100,-100,100,100],blue)
  if(centre){
    paint(ruby,box(-26,-65,26,-19))
    paint(cream,[[-34,-62],[-22,-72],[6,-71],[14,-83],[22,-80],[15,-69],[14,-51],[9,-44],[3,-56],[-23,-55]])
    for(const k of [-1,1]){
      paint(pearl,[[k*20,-37],[k*42,-69],[k*89,-14],[k*83,9],[k*21,-7]])
      line([[k*29,-11],[k*45,-37],[k*84,-19]],.007)
    }
  }
  // Yates identifies twenty-four kings. Approximate the distribution
  // of the second rank behind those broad white and yellow folds.
  const count=centre?8:4
  function crown(x,y,r){
    const points=[[-.85,0],[-1,-.85],[-.48,-.52],[0,-1.13],[.48,-.52],[1,-.85],[.85,0]]
    paint(straw,points.map(([u,v])=>[x+r*u,y+r*v]),3,.005)
  }
  for(let i=0;i<count;i++){
    const x=(i/(count-1)-.5)*139
    const h=Math.sqrt(87*87-x*x),r=centre?7:12
    const y=centre?12-.0015*x*x:-17
    figure(x,y,r,h-y,[gold,pearl,cream][i%3],-x*.19)
    crown(x,y-r*.85,r)
    if(centre){
      head(x*.88,y-18,5)
      crown(x*.88,y-22,5)
    }
    line([[x-r*.64,y+r*1.59],[x*.685,y+r*.89],[x*.705,y+r*2.48]],.006)
  }
  border()
}

// Philip Webb's hierarchy: three arched lights and three roundels.
// The four much smaller interstices each carry a single coloured knot.
export function morrisGlass(f,edge,i){
  if(i===0)crucifixion(f,edge)
  else if(i<=2)scenes(f,edge,i===2)
  else if(i<=5)roundel(f,edge,i===3)
  else{
    const x=edge.reduce((a,p)=>a+p[0],0)/edge.length,y=edge.reduce((a,p)=>a+p[1],0)/edge.length
    const g=stoneTrace(glassFaces(f,640))
    g.plane(new Color(pearl),-.142,edge)
    g.plane(new Color(i%2?blue:ruby),-.139,oval(x,y,.052))
  }
}

// Yates records pairs of saints by Clayton & Bell including the two
// hidden by the organ in 1931. Colour order, borders and the register
// of each figure relative to the transom are conjectural.
export function sideGlass(f,edge,light,upper){
  const {line,figure,paint,border}=cartoon(f,edge,[-50,0,50,300],pearl)
  for(const k of [-1,1])line([[k*38,0],[k*38,300]],.014)
  if(upper){
    paint(blue,[[-34,70],[0,24],[34,70],[34,284],[-34,284]])
    figure(0,102,18,174,[ruby,sea,straw,blue][light],4)
    line([[-34,76],[0,34],[34,76]],.018,new Color(gold))
  }else{
    for(let i=0;i<=4;i++){
      for(const k of [-1,1])line([[k*38,i*60],[0,i*60+30],[k*38,i*60+60]],.007)
    }
    for(const y of [72,222])paint(light%2?sea:ruby,oval(0,y,13))
  }
  border()
}
