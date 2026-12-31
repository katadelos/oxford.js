import {face,groundLevel,pi,sides,slate} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {rail} from './plainCases.js'

// Blomfield, School House. OS 1898 revision, NHLE 1369343 and MCS
// history (boarding house complete by 1894). Google Street View Sept
// 2024, 1245.8495 554.845 (principal), 1252.8015 547.5618 (right)
// and 1239.8576 563.5081 (left), June 2026 1261.667 518.6874 (end).
// The four lights read as two pairs. The heavy post is on the axis
// of a blind slit in each peak. There is a short drop in the lower
// sills at the entry. Omit the modern plaques and cable runs.
const source='OS 25-inch XXXIX.3, NHLE 1369343. Street View Sep 2024, gXi5fJ99Edp6JDQVBVUGOA, 6l5SGg14MgAe4C7JqbocBg, OFDPoxkgqfzxydPA577E7g. June 2026 OOrW51nYR9JUC1zF1ik-Nw.'
const inferred='Dimensions from foreshortened views. Earlier glazing and door, obscured return and yard openings, stacks, carved details and exact masonry sections conjectural.'
const width=20.296,depth=7.534,eaves=9.907
const wall=material('rubble','#bcad91'),ash=material('ashlar','#ceba94')
const weather=material('weatheredAshlar','#b8a583'),seat=material('ashlar','#9e8967')
const cast=material('iron','#34342f'),zinc=material('lead','#615e55')
const oak=material('wood','#563b27'),dark=material('wood','#37261d')
const brass=material('brass','#ae9256')
const rooms=[-6.782,-.944,5.041]
const hood=profile(-.019,0,.0004).projection(.102).drip(.014,.006).projection(.023)
  .fillet(.017).ovolo(.027,.032).fillet(.009).projection(.018).fillet(.043).weather(.132,.031).points
const slope=profile(-.024,0,.0004).projection(.089).drip(.014,.006).projection(.014)
  .fillet(.032).weather(.074,.028).points
const plinth=profile(-.024,0,.0004).projection(.12).fillet(.068).weather(.069,.034).points
const stones=['#cbba9d','#c4b292','#cab796','#beaf96','#c6b794','#c3af8f','#cfbe9e','#b9a682']
const faceStone=stockLoft('plain/school-rag',[[-.5,.5,.5],[.238,.5,.5],[.5,.489,.471]]
  .map(([z,x,y])=>[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]]))
const chips=stones.map(c=>faceStone(material('rubble',c)))

// The small rock faces come up to the quoins. Stop each course short
// of the exposed jambs. No dressed stones over the glass or behind it.
function coursing(f,span=f.w,foot=-.168,head=eaves,rise=0,peak=false){
  const n=Math.round((head-foot)/.127),step=(head-foot)/n
  const shift=((f.facing?.left??0)-(f.facing?.right??0))/2
  const cuts=f.cut.openings.map(({left,right,bottom,head})=>
    [left+shift-.161,right+shift+.161,bottom-.092,head+.156]).sort((a,b)=>a[0]-b[0])
  if(peak)cuts.push([-.229,.229,foot+.883,foot+2.257])
  const lengths=[.381,.264,.403,.524,.341,.309,.452,.287,.331,.474,.287]
  for(let j=0;j<n;j++){
    const low=foot+step*j,top=low+step
    const extent=span/2*(rise?Math.max(0,1-(top-foot)/rise):1)
    let start=-extent,idx=j*7+Math.floor(j/3)
    function course(end){
      while(end-start>.049){
        const w=end-start
        let len=lengths[idx%lengths.length]
        if(j%2&&start===-extent)len*=.61
        if(w-len<.156)len=w
        const tint=chips[(idx+2*j+Math.floor(idx/5))%chips.length]
        // A shallower cut at the head reduces hard shadows across the bed joints.
        const finish=(idx*7+j)%4,d=top>=6.734?.024+.0005*finish:.027+.0013*finish
        f.box(start+len/2,(low+top)/2,d/2-.022,len-.004,step-.003,d,tint)
        start+=len
        idx++
      }
    }
    for(const [left,right,bottom,head] of cuts){
      if(head<=low||bottom>=top||left>extent||right< -extent)continue
      course(left)
      start=Math.max(right,start)
    }
    course(extent)
  }
}
function rectangle(x,y,w,h){
  return [[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]]
}

// A narrow lead came turns at every quarry. Horizontal saddle bars
// lie in front of the cames, which are caught to them by wire ties.
function leaded(f,x,y,w,h,columns,rows,open){
  const glass=material('glass',open?'#263135':'#3d4b54')
  f.box(x,y+h/2,-.148,w+.007,h+.007,.013,glass)
  for(let j=0;j<=columns;j++){
    const u=x+w*(j/columns-.5)
    f.box(u,y+h/2,-.135,.009,h,.009,zinc)
    for(const k of sides)f.box(u+k*.004,y+h/2,-.128,.002,h,.003,zinc)
  }
  for(let j=0;j<=rows;j++){
    const v=y+j*h/rows
    f.box(x,v,-.133,w,.008,.01,zinc)
    if(j&&j<rows&&j%3===0){
      f.cyl(x,v,-.116,.009,.009,w+.023,cast,10,pi/2)
      for(let i=1;i<columns;i++)f.cyl(x+w*(i/columns-.5),v,-.116,.012,.012,.006,zinc,10,pi/2)
    }
  }
  if(open){
    const c=rectangle(x,y,w,h),d=rectangle(x,y+.021,w-.042,h-.042)
    const cut=stoneTrace(mouldings(f,185))
    cut.plane(cast,-.103,c,[d])
    cut.bevel(cast,d,-.103,d,-.142)
    f.box(x,y+h*.62,-.099,w,.026,.029,cast)
    f.box(x+w/2-.034,y+.427,-.082,.025,.118,.024,brass)
  }
}

// Square external arrises, a broad splay, a raised flat and a
// second splay down to the lead. The paired mullions have a thinner
// flat than the centre mullion and both outer reveals.
function group(f,id,x,y,w,h,n,{hooded=true,rows=6,blind=false,small=false}={}){
  const mid=.264,bar=.123
  const pane=(w-(n===4?mid+2*bar:(n-1)*bar))/n
  const cut=stoneTrace(mouldings(f,380))
  f.opening({id,x,y:y+h/2,width:w,height:h,kind:'square',lights:n,bars:1,rows},()=>{
    const holes=[]
    let left=x-w/2
    for(let j=0;j<n;j++){
      const u=left+pane/2
      const ring=d=>rectangle(u,y+d,pane-2*d,h-2*d)
      holes.push(ring(0))
      const mould=small?[[0,.041],[.037,-.037],[.043,-.037],[.051,-.109]]:
        [[0,.041],[.031,.007],[.032,-.011],[.039,-.015],[.045,-.015],[.049,-.022],
          [.047,-.03],[.048,-.039],[.057,-.069],[.057,-.093],[.064,-.104],[.064,-.139]]
      for(let i=1;i<mould.length;i++){
        const [a,b]=mould[i-1],[c,d]=mould[i]
        cut.bevel(i===5?seat:ash,ring(a),b,ring(c),d)
      }
      const inset=mould.at(-1)[0]
      if(blind)cut.plane(weather,-.11,ring(inset))
      else leaded(f,u,y+inset,pane-2*inset,h-2*inset,pane>.497?3:2,rows,n>2&&j===1)
      if(n===4&&j===1)f.box(u+pane/2+mid/2,y+h/2,.043,.119,h-.016,.02,ash)
      left+=pane+(n===4&&j===1?mid:bar)
    }
    const surround=rectangle(x,y-.061,w+.343,h+.219)
    cut.plane(ash,.041,surround,holes)
    cut.bevel(ash,surround,.041,surround,-.014)
    for(const k of sides)for(let j=0;j<Math.floor(h/.363);j++){
      const high=y+.19+j*.37
      f.box(x+k*(w/2+.081),high,.043,.149,.005,.005,seat)
    }
  })
  if(hooded){
    rail(f,x,y+h+.057,.033,w+.386,weather,hood,.107)
    rail(f,x,y-.065,.033,w+.342,weather,slope,.067)
  }
}

// The lower block returns to the entrance as a rolled stone elbow.
// Carry the upper string over both side lights. The oak leaf sits
// well back from them, behind a four-centred glazed fan.
function entry(f){
  const x=-5.438,w=1.056,foot=Math.max(.132,groundLevel(f,x,.01)+.143)
  const top=2.951
  f.aperture({x,width:w,base:foot,top,part:'entry'})
  f.part('entry',{kind:'entrance',x,y:(foot+top)/2,width:w,height:top-foot})
  const g=face(f,x,0)
  g.box(0,foot/2-.074,-.121,w+.361,foot+.134,.682,weather)
  const cut=stoneTrace(mouldings(g,380))
  const frame=rectangle(0,foot,w,top-foot)
  const after=rectangle(0,foot,w-.177,top-foot-.078)
  cut.bevel(ash,frame,.047,after,-.064)
  cut.bevel(weather,after,-.064,after,-.281)
  const clear=w-.177
  g.box(0,(top+foot)/2-.039,-.328,clear,top-foot-.078,.083,oak)
  for(const k of sides){
    g.box(k*(w/2+.096),1.612,.012,.201,2.806,.129,ash)
    g.box(k*(w/2+.116),.431,.066,.238,.861,.229,ash)
    const edge=[[-.071,-.046],[-.071,.012],[-.061,.024],[-.053,.023],[-.046,.029],
      [-.04,.039],[-.028,.039],[-.017,.028],[-.008,.035],[.039,.035],[.051,.023],[.051,-.046]]
    const elbow=samples(14,t=>[k*(.856-.169*Math.sin(pi*t/2)),1.154-.177*Math.cos(pi*t/2),.084])
    runMoulding(g,{path:[[k*1.058,.977,.084],...elbow,[k*.687,2.901,.084]],plane:'elevation',section:edge,colour:ash})
    for(const [base,h] of [[foot+.14,.765],[foot+1.052,.513]]){
      const a=rectangle(k*.182,base,.274,h),b=rectangle(k*.182,base+.042,.19,h-.084)
      cut.bevel(dark,a,-.277,b,-.26)
      cut.plane(oak,-.26,b)
    }
    group(f,'side-light-'+k,x+k*.966,1.637,.311,1.291,1,{hooded:false,small:true,rows:5})
    const u=k*1.265
    g.box(u,2.258,.038,.153,1.269,.211,ash)
    rail(g,u,2.238,.103,.191,weather,hood,.077)
    g.ball(u,2.678,.124,.074,.187,.059,weather)
    for(const j of sides)g.box(u+j*.076,2.676,.138,.022,.382,.021,ash)
  }
  g.box(0,3.061,.018,2.714,.233,.179,ash)
  rail(g,0,3.113,.095,2.741,seat,hood,.135)
  const arch=(x,rise)=>samples(20,t=>[x*Math.sin(pi*(t-.5)),2.237+rise*Math.cos(pi*(t-.5))])
  const fan=[[-.391,1.913],...arch(.391,.209),[.391,1.913]]
  cut.plane(material('glass','#303636'),-.276,fan)
  runMoulding(g,{path:fan.map(([a,b])=>[a,b,-.254]),section:[[-.042,-.014],[-.042,.01],[-.023,.018],
    [-.017,.011],[-.014,.004],[.008,.004],[.014,-.013]],loop:true,plane:'elevation',colour:dark})
  for(let i=-2;i<=2;i++){
    const u=.134*i,h=.322+Math.sqrt(1-(u/.391)**2)*.203
    g.box(u,1.914+h/2,-.251,.018,h,.021,dark)
  }
  for(let i=-1;i<=1;i++)g.box(i*.205,2.676,-.266,.192,.306,.037,material('glass','#34393b'))
  g.box(0,1.112,-.262,.262,.069,.037,brass)
  g.box(0,1.107,-.241,.209,.024,.006,dark)
  g.ball(.309,1.115,-.202,.037,.037,.042,brass)
  g.cyl(.309,1.115,-.251,.061,.061,.022,brass,22,0,pi/2)
}

function hopper(f,x){
  const g=face(f,x,0),head=8.936
  downpipe(g,{radius:.061,colour:cast,head:false,path:[[0,head,.178],[0,.324,.178],[0,.178,.324]]})
  for(const [v,a,b,h] of [[0,.096,.08,.089],[.072,.148,.096,.076],[.159,.283,.146,.107],
    [.297,.283,.281,.171],[.383,.311,.311,.044],[.417,.328,.328,.023]]){
    g.cyl(0,head+v,.095,a,b,h,cast,10)
  }
  for(let j=-2;j<=2;j++){
    const a=.475*j
    g.box(.275*Math.sin(a),head+.302,.095+.275*Math.cos(a),.037,.162,.038,cast,a)
  }
  for(let j=0;j<5;j++){
    const y=.461+j*1.992
    for(const k of sides){
      g.box(k*.091,y,.052,.103,.071,.064,cast)
      g.cyl(k*.12,y,.096,.015,.015,.031,zinc,6,0,pi/2)
    }
    g.cyl(0,y,.178,.083,.083,.074,cast,16)
    g.cyl(0,y+.041,.178,.089,.089,.018,cast,16)
  }
}

function vent(f,x){
  f.box(x,.507,.029,.194,.207,.042,ash)
  for(const k of sides)for(const j of sides){
    f.cyl(x+k*.032,.507+j*.031,.053,.021,.021,.009,cast,12,0,pi/2)
    f.beam(x+k*.032,.507+j*.031,.058,x+k*.05,.507+j*.05,.058,.019,cast)
  }
}

function north(f){
  // OOrW51nYR9JUC1zF1ik-Nw: the gable is blank as far down as
  // the hedge. The chimney grows straight out of the ridge.
  coursing(f)
  for(const y of [.797,1.554,3.153,5.352,8.114])rail(f,0,y,.032,f.w,weather,y<1?plinth:slope)
  f.box(0,12.562,-.78,.988,5.62,1.554,ash)
  for(const k of sides){
    f.box(k*.444,13.232,-.732,.112,4.218,1.624,ash)
    for(const z of [-1.423,-.774,-.126])f.box(k*.52,13.47,z,.119,3.673,.127,ash)
  }
  for(const [y,a,h] of [[13.311,.581,.092],[15.103,.613,.128],[15.216,.66,.108],[15.318,.705,.126]]){
    f.box(0,y,-.779,a*2,h,.657+a*2,weather)
    rail(f,0,y+h/2-.036,a-.462,a*2,weather,slope,.168)
  }
  for(const k of sides)f.box(0,15.392,-.779+k*.368,.518,.021,.479,cast)
  for(const k of sides)downpipe(f,{head:false,path:[[k*3.524,eaves,.158],[k*3.524,.274,.158],[k*3.524,.16,.272]]})
}
function south(f){
  // Low, short pair to the left of the corner, longer lights above,
  // and a single higher stair light. The service pipes crowd this side.
  group(f,'small',2.332,1.927,1.822,.855,2,{rows:3})
  group(f,'double',2.312,4.997,1.809,1.517,2)
  group(f,'landing',1.115,8.054,1.272,1.263,2,{rows:5})
  for(const y of [.797,1.554,3.153,5.352,8.114])
    f.course({y:y+.044,z:.031,height:.107,depth:.164,material:weather})
  for(const x of [-3.228,-.803,.473])downpipe(f,{radius:.046,head:false,path:[[x,9.848,.113],[x,.274,.113],[x,.148,.297]]})
  coursing(f)
}

// Three groups of four on both upper floors. The uppermost lights
// sit directly on the continuous string. One course lower down breaks
// against each of the first-floor reveals instead of crossing them.
export function boardingRange(site){
  const host=face(site,-10.434,-.85,-pi/2)
  host.w=width
  const spec={id:'plain/school-house',depth,eaves,period:1900,source,inferred,wall,
    roof:{kind:'pitched',rise:3.558,cover:slate},frontDepth:.33,gableEnds:sides,
    rearDepth:.33,endDepth:{'-1':.253,'1':.253},eavesTrim:false}
  const peaks=rooms.map((x,i)=>joinedGable(spec,{id:'peak-'+i,x,z:.014,width:i===2?5.466:5.422,rise:3.431,coping:weather}))
  spec.roof.crossings=peaks.map(p=>p.wing)
  const {front:f,left,right,rear}=streetRange(spec,host)
  for(const [i,x] of rooms.entries()){
    group(f,'first-'+i,x,4.923,2.897,1.626,4,{rows:6})
    group(f,'second-'+i,x,8.242,2.897,1.621,4,{rows:6})
    const g=peaks[i].build(f)
    group(g,'slit',0,11.173,.246,.638,1,{rows:2,blind:true,hooded:false,small:true})
    coursing(g,g.w,eaves,eaves+3.431,3.431,true)
    for(const [z,y,h] of [[.09,.001,.052],[.083,.124,.062]]){
      const path=[[-g.w/2,eaves+y,z],[0,eaves+3.431+y,z],[g.w/2,eaves+y,z]]
      runMoulding(g,{path,plane:'elevation',section:[[-h,-.116],[-h,.017],[-h+.013,.024],
        [h-.012,.024],[h,.014],[h,-.116]],colour:weather})
    }
    if(!i)continue
    const a=rooms[i-1]+1.637,b=x-1.637
    rail(f,(a+b)/2,5.334,.034,b-a,weather,slope,.061)
  }
  const start=-width/2,stop=width/2
  for(const [a,b] of [[start,rooms[0]-1.637],[rooms[2]+1.637,stop]])rail(f,(a+b)/2,5.334,.034,b-a,weather,slope,.061)
  group(f,'south-slender',-7.997,1.879,.536,1.062,1,{rows:4})
  entry(f)
  group(f,'ground-centre',-.944,1.635,2.897,1.498,4,{rows:5})
  group(f,'ground-north',5.041,1.635,2.014,1.498,3,{rows:5})
  group(f,'north-slender',7.641,1.635,.647,1.498,1,{rows:5})
  for(const [y,p] of [[.796,plinth],[1.559,slope]]){
    for(const [a,b] of [[start,-6.067],[-4.809,stop]])rail(f,(a+b)/2,y,.035,b-a,weather,p,.052)
  }
  for(const y of [3.132,8.116])rail(f,0,y,.04,width,weather,y>6?hood:slope)
  for(const x of [-3.247,-1.735,-.223,1.289])vent(f,x)
  for(const x of [-3.821,1.957,9.792])hopper(f,x)
  coursing(f)
  for(const k of sides){
    for(let j=0;j<24;j++){
      const y=.209+j*.411,d=j%2?.264:.434
      f.box(k*(width/2-d/2),y,-.133,d,.407,.341,ash)
    }
  }
  south(left)
  north(right)
  gutter(rear,{path:[[-width/2,eaves-.076,.127],[width/2,eaves-.076,.127]]})
  for(const [i,x] of [-6.108,-.232,5.751].entries()){
    for(const y of [5.083,8.403])group(rear,'court-'+i+'-'+y,x,y-.323,1.793,1.394,3,{rows:5})
  }
  const chimney=face(f,-8.586,-depth/2)
  chimney.box(0,13.146,0,1.431,3.754,.853,ash)
  for(const y of [13.578,14.874,15.004])chimney.box(0,y,0,1.628,.134,1.048,weather)
}
