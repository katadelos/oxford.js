import {Color} from 'three'
import {face,run,pi,sides,pitch,stack,gradedSill,groundLevel,slate,iron,stone,cream} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {bondRun,flatArch} from '../../architecture/masonry/brickwork.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'
import {scullery} from './osneyWest.js'

// Survey direction is north to south (right to left facing the houses).
// OS divisions, including the large plot between 13 and the covered
// way, are independent of the visible paint breaks on later photographs.
const clay='#99553e',red='#a45539',pale='#dbcfb8',creamBrick='#c3a26e'
const green='#274337',brown='#65382d',blue='#293c45'
const source='OS 25-inch Osney inset SP 502 060. OCC Osney Town appraisal pp.12–13. Street View May 2026, East Street from North Street to the Waterman’s Arms.'
const inferred='Door leaves, original paint, replaced sashes, stack heights and garden finishes. Wing lengths from plan, rear openings conjectural.'
const mix=([a,b],[A,B],t)=>[a+(A-a)*t,b+(B-b)*t]

// Short masonry yard walls give way to timber divisions in the gardens.
function divide(a,b,height,masonry=false){
  const g=run(...a,...b),w=g.w,y=groundLevel(g,0,0)
  const fall=Math.atan2(groundLevel(g,w/2,0)-groundLevel(g,-w/2,0),w)
  const width=masonry?.208:.112
  g.box(0,y+height/2-.197,0,w,height+.394,width,masonry?material('brick',clay):'#705647',0,fall)
  if(masonry)g.box(0,y+height+.047,0,w+.029,.098,width+.086,'#914f39',0,fall)
  g.obstacle(0,0,w,width)
}

// Follow the ground separately from the level kitchen floor. On the
// bend the back of a plot is displaced from the axis of the house.
function path(a,b,width,tint,level){
  const g=run(...a,...b),draw=mouldings(g,380),colour=new Color(tint)
  const n=Math.ceil(g.w/2.72)
  const edge=(i,k)=>{
    const x=(i/n-.5)*g.w,z=k*width/2
    return [x,groundLevel(g,x,z)+level,z]
  }
  for(let i=0;i<n;i++)draw(colour,edge(i,1),edge(i+1,1),edge(i+1,-1),edge(i,-1))
}

function yard(f,model,id,x,w,d,k,length,left,right,tall=false,inset=.132){
  const width=length===0?0:tall?3.17:Math.min(w-.99,Math.max(1.78,w*.522))-(inset-.132)
  if(tall){
    const g=face(f,x+k*(w/2-width),-d-length/2,-k*pi/2)
    g.w=length
    const {front,ends}=streetRange({
      id:'osney/east/'+id+'-wing',period:1914,source,inferred,wall:material('brick',clay),
      depth:width,storeys:2,eaves:4.77,gableEnds:[-k],roof:{type:'pitched',rise:1.08,cover:slate}
    },g)
    front.door({id:'yard',x:k*(length/2-1.095),width:.899,sill:.149,height:1.936,kind:'boarded'})
    for(const y of [1.382,3.752]){
      light(front,y<2?'side':'back',-k*length*.191,y,1.08,1.23,2,4)
      light(ends[-k],y<2?'kitchen':'chamber',0,y,1.06,1.243,2,4)
    }
    front.box(0,4.698,.137,length,.131,.178,iron)
    pipe(front,-k*(length/2-.166),4.77)
  }else if(length){
    // Set the half-gable inside the party leaf. The far cheek must
    // stay behind the exposed render on the south end of no. 15.
    scullery(f,x,w-2*inset,d,x+k,{model,id,length,width,height:2.61,wall:clay})
  }
  const a=f.point(x-w/2,-d),b=f.point(x+w/2,-d)
  const edge=length?length+.49:4.84,centre=x-k*width/2
  path(f.point(centre,-d),f.point(centre,-d-edge),w-width,'#988675',.072)
  const ratio=k>0?.16:.84
  path(f.point(x+(ratio-.5)*w,-d-edge),mix(left,right,ratio),.676,'#a39072',.066)
  const mid=mix(a,b,.5),far=mix(left,right,.5)
  path(mix(mid,far,.55),mix(mid,far,.956),Math.min(1.67,w*.41),'#756048',.045)
  const joint=mix(a,left,.346)
  divide(a,joint,1.34,true)
  divide(joint,left,1.12)
  divide(left,right,1.18)
}

function pipe(f,x,h){
  f.cyl(x,(h-.021)/2,.081,.045,.045,h-.229,iron,7)
  f.cyl(x,h-.143,.103,.061,.084,.177,iron,7)
  for(const y of [.46,h*.53,h-.47])f.box(x,y,.045,.148,.052,.092,iron)
  f.beam(x,.132,.082,x,.069,.208,.09,iron)
}

function chimney(f,x,d,h,n){
  stack(face(f,x,-d/2,pi/2),0,h-.302,0,n,material('brick',clay))
}

function quoin(f,k,h){
  const n=Math.round(h/.301),g=h/n
  for(let i=0;i<n;i++){
    const w=i%2?.174:.312
    f.box(k*(f.w-w)/2,g*(i+.5),.009,w,g-.006,.054,creamBrick)
    f.box(k*(f.w/2+.009),g*(i+.5),-(.486-w)/2,.054,g-.006,.486-w,creamBrick)
  }
}

function head(f,x,y,width,field,finish,rows=3){
  flatArch(f,{positions:[{x,y}],width,field,brick:finish,rows,
    splay:finish===field?.071:.144,camber:finish===field?.054:0})
}

function light(f,id,x,y,width,height,lights=3,rows=4){
  f.opening({id,x,y,width,height,lights,rows,kind:'sash'})
}

function entry(f,id,x,paint,{width=.934,step=.16,leaf=2.045,fan=.276,z=-.122,round=false}={}){
  const sill=gradedSill(f,x,width+.116,step)
  f.door({id,x,z,width,sill,height:leaf,fanlight:round?'round':'square',fanHeight:fan,paint,trim:cream})
  const t=Math.ceil(step/.18),rise=step/t
  for(let i=0;i<t;i++)f.box(x,sill-i*rise-.168,.046+z/2+i*.253,width+.172,.321,.302-z,stone)
  return sill+leaf+fan
}

function fanHead(f,u,spring,r,depth,colours,n){
  const draw=mouldings(f,640),tones=colours.map(c=>new Color(c))
  const point=(i,r,z)=>[u-r*Math.cos(pi*i/n),spring+r*Math.sin(pi*i/n),z]
  for(let i=0;i<n;i++){
    const a=point(i,r,.048),b=point(i+1,r,.048),c=tones[i%tones.length]
    draw(c,a,b,point(i+1,r+.204,.048),point(i,r+.204,.048))
    draw(c,a,b,point(i+1,r,depth),point(i,r,depth))
    draw(tones[0],a,b,[b[0],spring+r,.002],[a[0],spring+r,.002])
  }
}

// The five openings, cellar grate, dark dog-tooth string and arched
// lobby on POX0128805 (18 June 1976) and at -688.63,416.34 in May 2026.
function seventeen(front,id,w,x){
  const u=x+w*.318,top=entry(front,id+'-door',u,brown,{width:1.151,step:.351,leaf:2.056,fan:.571,z:-.609,round:true})
  const spring=top-.571
  fanHead(front,u,spring,.575,-.514,[red,'#553b35'],15)
  const detail=retain(front,'dogtooth-and-arch')
  for(const k of sides)detail.box(u+k*.687,spring-.03,.021,.314,.189,.155,cream)
  detail.box(u,top+.076,.074,.224,.247,.134,cream)
  for(const [i,offset] of [-.317,0,.318].entries()){
    const v=x+offset*w
    for(const upper of i===2?[true]:[true,false]){
      const y=upper?4.846:1.983,h=upper?1.399:1.591
      light(front,id+'-'+i+(upper?'-upper':'-lower'),v,y,.903,h,2,2)
      head(front,v,y+h/2,.903,red,pale,4)
    }
  }
  const mid=x-w*.317
  front.opening({id:'cellar',kind:'fixed',x:mid,y:.286,width:.844,height:.348,lights:5,rows:2,trim:iron,sill:false})
  front.box(mid,.502,.038,1.114,.122,.145,stone)
  front.course({from:x-w/2,to:x+w/2,y:.177,z:.016,height:.866,depth:.088,material:material('ashlar',stone)})
  front.box(x,3.39,.018,w,.101,.093,'#603f34')
  const n=Math.round(w/.16)
  for(let i=0;i<n;i++)detail.box(x-w/2+(i+.5)*w/n,3.237,.022,.111,.137,.111,'#553b35',pi/4)
}

// Either side of the turn between 23 and 24, carry the OS garden
// division back to the street joint. Each roof meets this same plane.
function turn(f,spec,side,boundary){
  const d=spec.depth,w=f.w/2,[a,b]=f.point(side*w,0)
  const u=boundary[0]-a,v=boundary[1]-b,c=Math.cos(f.yaw),s=Math.sin(f.yaw)
  const shift=-d*(u*c-v*s)/(u*s+v*c)
  const back=k=>f.point(k*w+(side===k?shift:0),-d)
  const q=quadRange([f.point(-w,0),f.point(w,0),back(1),back(-1)],spec)
  const gable={pitch:Infinity}
  roofOnPlan(q.s,{plan:q.plan,y:spec.eaves,pitch:2*spec.roof.rise/d,
    edges:[{},gable,{},gable],wall:spec.wall,colour:slate,thickness:.124})
  for(const g of [q.front,q.rear])g.box(0,spec.eaves-.147,.04,g.w,.23,.176,cream)
  return {...q,shift}
}

// Each plot gives door hand, upper openings and length of wash-house.
// Numbering orders the houses from the north.
function cottages(first,from,to,d,eaves,field,plots,backN,backS,options={}){
  const f=run(...to,...from),n=plots.length,w=f.w/n,rise=d*.302
  const id='osney/east/'+first+(n>1?'-'+(first+n-1):'')
  const plaster=field===pale,wall=material(plaster?'render':'brick',field)
  const spec={
    id,period:1914,source,inferred,depth:d,eaves,storeys:2,wall,
    frontDepth:first===17?.773:first===22||first===24?.16:.291,roof:{type:'pitched',cover:slate,rise}
  }
  const {front,rear,model,shift=0}=first===22?turn(f,spec,-1,backS):
    first===24?turn(f,spec,1,backN):streetRange(spec,f)
  const rw=rear.w/n
  for(const g of [front,rear])g.box(0,eaves-.038,.139,g.w,.128,.162,iron)
  if(options.belt)front.box(0,options.belt,.023,f.w,.147,.096,cream)
  if(options.quoin)for(const k of sides)quoin(front,k,eaves-.225)
  if(first===24)front.course({y:.207,z:.016,height:.787,depth:.081,material:material('render',pale)})
  else if(first!==17&&first!==22)front.course({y:.079,z:.011,height:.392,depth:.073,material:stone})
  for(const [i,[k,count,length]] of plots.entries()){
    const no=first+i,name='house-'+no,x=(n/2-i-.5)*w
    const axis=x+k*(w/2-.785),v=x-k*w*.166
    const finish=options.rubbed?field:plaster?'#d3c19d':pale
    const upper=eaves-1.211
    model.part(name,{kind:'house',x,y:eaves/2,width:w,height:eaves})
    if(no===17)seventeen(front,name,w,x)
    else if(no===14){
      // Kelly 1911 p.235, 14 East Street, beer retailer. The central
      // doorway and flanking openings survive. No fascia is established.
      const top=entry(front,name+'-door',x,green,{width:1.076,leaf:2.159})
      head(front,x,top,1.076,field,field)
      for(const j of [-1,0,1]){
        const u=x+j*w*.298
        for(const y of j?[1.651,upper]:[upper]){
          light(front,name+'-'+(j+1)+(y===upper?'-upper':'-lower'),u,y,1.147,1.499)
          head(front,u,y+.7495,1.147,field,field)
        }
      }
    }else{
      const round=no===25,step=no===13?.093:.156
      const top=entry(front,name+'-door',axis,options.paint??green,{step,round,fan:round?.474:.278})
      if(round)fanHead(front,axis,top-.474,.467,-.055,[cream,finish],7)
      else head(front,axis,top,.934,field,finish)
      const width=no===24?1.612:w<4?.963:1.088
      for(const y of [1.644,upper]){
        const low=y===1.644,h=low?1.535:1.348,b=low?width:Math.min(width,1.129)
        const lights=no===19?4:options.rubbed||round?2:3
        light(front,name+(low?'-parlour':'-chamber'),v,y,b,h,lights,options.rubbed?2:4)
        head(front,v,y+h/2,b,field,finish)
      }
      if(count===2){
        const u=axis-k*.259
        light(front,name+'-landing',u,upper,.905,1.348)
        head(front,u,upper+.674,.905,field,finish)
      }
    }
    // Rear kitchen and chamber look across the path beside the wing.
    const hand=no===15?-1:k||1
    const rx=(n/2-i-.5)*rw,backLight=-rx+hand*rw*.259
    light(rear,name+'-kitchen',backLight,1.554,.901,1.266,2,4)
    light(rear,name+'-rear',backLight,upper,.901,1.266,2,4)
    if(w>5)light(rear,name+'-stair',-x-hand*w*.22,upper,.849,1.222,2,2)
    if(!length)rear.door({id:name+'-yard',x:-x,width:.983,sill:.14,height:2.06,kind:'boarded'})
    if(i===0||k<0&&plots[i-1][0]>0){
      const outlet=x+w/2-(i===0?.122:0)
      pipe(front,outlet,eaves)
      pipe(rear,-rx-rw/2+(i===0?.122:0),eaves)
    }
    if(i===0||k>0&&plots[i-1][0]<0)chimney(f,x+w/2-(i===0?.429:0)+Math.min(0,shift)/2,d,eaves+rise,w<4?2:4)
    const left=mix(backN,backS,(i+1)/n),right=mix(backN,backS,i/n)
    const inset=no===23?.152+shift*length/d:.132
    yard(f,model,name,rx+shift/2,rw,d,hand,length,left,right,false,inset)
  }
  // Pale headers in the two exposed fields at -685.21,446.76 and
  // -685.80,467.67. Leave the cut rubbed heads on their own beds.
  if(first===24||first===28){
    const beds=[]
    for(const [base,limit] of [[.61,2.398],[2.813,eaves-.54]])
      for(let y=base;y+.152<=limit;y+=.152)beds.push(y)
    bondRun([{f:front,left:-f.w/2+.11,right:f.w/2-.11}],{
      palette:{r:clay,p:'#b8926c'},pattern:['Rp','pR'],reveal:.063,beds})
  }
  if(options.first)divide(f.point(f.w/2,-d),backN,1.439,true)
}

// Stradling, No 1 North Street Heritage Statement (2021), pl. 7.
// POX0102536 (April 1967), OCC fig 24 and Street View -697.05,336.57:
// paired pilasters at 2–3 and 4–5, buff bands and paired lights stop
// before the plain red houses. The stone end looks into the villa garden.
function eastHead(){
  const f=run(-699.07,356.13,-702.24,328.73)
  const w=f.w/5,d=7.52,eaves=6.58,wall=material('brick',clay)
  const {front,rear,model,ends}=streetRange({
    id:'osney/east/1-5',period:1914,source:source+' POX0102536.',inferred,
    depth:d,eaves,storeys:2,wall,gableEnds:[1],gableWall:material('rubble','#baa581'),
    roof:{type:'pitched',cover:slate,rise:2.74}
  },f)
  light(ends[1],'side',2.04,4.62,.94,1.39)
  for(const g of [front,rear])g.box(0,eaves-.056,.139,f.w,.113,.161,iron)
  for(const y of [.76,5.36,5.59])front.course({from:-w*.5,y,z:.012,height:.112,depth:.08,material:creamBrick})
  front.course({y:.167,z:.018,height:.748,depth:.076,material:material('render',pale)})
  const yardN=[-732.91,331.09],yardS=[-730.9,359.2]
  for(let i=0;i<5;i++){
    const x=(2-i)*w,k=i%2?-1:1,u=x+k*(i?w/2-.776:1.54),v=x-k*.85
    const id='house-'+(i+1),porch=i?u+k*.776:u
    entry(front,id+'-door',u,i<3?green:brown,{width:1.034,leaf:2.341,step:.342,fan:.375})
    if(i%2===0){
      const span=i?3.563:2.031
      for(const p of i?[-1.429,0,1.429]:[-.786,.786]){
        const post=porch+p
        front.box(post,1.464,.181,.273,3.12,.392,pale)
        front.box(post,.33,.215,.368,.618,.489,pale)
        front.box(post,2.933,.227,.382,.169,.489,cream)
      }
      front.box(porch,3.134,.214,span,.257,.533,pale)
      front.box(porch,3.287,.244,span+.098,.089,.634,cream)
      front.box(porch,3.354,.214,span+.137,.068,.696,slate)
      chimney(f,x-w*.424,d,9.32,4)
    }
    if(i)light(front,id+'-landing',u,4.78,i<3?.655:.91,i<3?1.071:1.63,2,i<3?2:4)
    for(const y of [1.953,4.791]){
      const name=id+(y<3?'-parlour':'-chamber')
      if(i<3){
        for(const j of sides)light(front,name+(j===1?'-r':'-l'),v+j*.317,y,.568,1.793,1,4)
        head(front,v,y+.8965,1.224,clay,creamBrick)
      }else{
        light(front,name,v,y,1.224,1.739)
        head(front,v,y+.8695,1.224,clay,clay)
      }
      light(rear,name,-u+k*.285,y,1.04,1.45,2)
    }
    if(i<3){
      const g=face(f,v,-1.087),base=7.34
      const attic=model.elevation(id+'-attic',g,{width:1.459,base,top:8.591,wall:material('render',pale),skin:true})
      g.box(0,base+.619,-.847,1.459,1.247,1.371,pale)
      light(attic,'light',0,base+.594,1.039,.955,2,2)
      pitch(face(g,0,-.744,pi/2),0,8.591,0,1.849,1.636,.557,slate,pale)
      for(const j of sides)g.beam(0,9.19,.191,j*.887,8.589,.191,.101,cream)
    }
    if(i===0||i%2===1){
      const outlet=x+w/2-.138
      pipe(front,outlet,eaves)
      pipe(rear,-outlet,eaves)
    }
    yard(f,model,id,x,w,d,-k,[7.91,8.06,6.58,6.28,5.92][i],
      mix(yardN,yardS,(i+1)/5),mix(yardN,yardS,i/5),i<2)
  }
  divide([-725.5,330.9],yardN,1.47,true)
}

function passage(){
  // OS: keep the 1.72 m covered entry and the separate white plot to
  // the south open. Historic England 1466731 dates the garage on the
  // latter to 1926. The head and the cottage roof are inferred.
  const end=run(-693.66,410.27,-694.4,403.44),d=6.47
  const start=end.point(end.w/2-1.72,0),g=face(end,end.w/2-.86,0)
  cottages(15,start,[-693.66,410.27],d,5.31,pale,[[1,2,4.77]],[-725.3,406],[-724.6,413.4])
  g.footprint(0,-d/2,1.72,d)
  g.box(0,2.72,-d/2,1.72,.28,d,material('brick',clay))
  for(const z of [-.062,-d+.062])g.box(0,2.607,z,1.733,.205,.184,'#523b2a')
  pitch(g,0,2.86,-d/2,1.72,d,.86,slate,clay)
  g.box(0,.001,-d/2,1.718,.115,d,'#908577')
}

export function osneyEastTerraces(){
  eastHead()
  cottages(6,[-699.07,356.13],[-697.1,378.42],7.35,5.63,pale,
    [[-1,2,3.17],[-1,1,4.7],[1,1,4.68],[-1,1,4.19],[1,1,4.21]],
    [-730.9,359.2],[-728,381.5],{paint:blue})
  cottages(11,[-697.1,378.42],[-695.92,389.25],7.7,5.72,clay,
    [[1,2,4.64],[1,2,4.71]],[-728,381.5],[-726.67,392.5])
  cottages(13,[-695.92,389.25],[-695.33,394.66],7.7,5.39,'#b1714a',
    [[1,2,2.72]],[-726.67,392.5],[-726,398],{rubbed:true,paint:brown})
  cottages(14,[-695.33,394.66],[-694.4,403.44],7.09,5.43,red,
    [[0,3,0]],[-726,398],[-725.3,406])
  passage()

  cottages(17,[-692.95,416.21],[-692.346,421.74],7.54,6.18,red,[[1,3,3.18]],
    [-724,419.2],[-723.54,424.86],{first:true})
  cottages(18,[-692.346,421.74],[-689.93,443.86],7.54,5.67,clay,
    [[-1,1,3.45],[1,1,3.44],[-1,2,3.33],[1,1,3.32]],
    [-723.54,424.86],[-721.7,447.5],{paint:brown,belt:2.994})
  cottages(22,[-689.93,443.86],[-688.67,450.82],8.26,5.72,red,
    [[1,1,3.08],[-1,1,3.14]],[-721.7,447.5],[-721.2,454],{rubbed:true})
  cottages(24,[-688.67,450.82],[-688.465,455.41],7.84,5.64,clay,
    [[-1,1,3.64]],[-721.2,454],[-720.95,458.5])
  cottages(25,[-688.465,455.41],[-688.26,460],7.84,6.23,pale,
    [[-1,2,3.97]],[-720.95,458.5],[-720.7,463],{paint:blue,belt:3.158})

  // Keep each step back round the bend. The projecting end of a pair
  // is blank even where its chamber wall stands clear of the next pair.
  cottages(26,[-689.05,460.07],[-689.51,468.61],6.39,5.38,pale,
    [[-1,1,2.92],[1,1,2.94]],[-720.7,463],[-720.4,471.7])
  cottages(28,[-690.42,468.71],[-690.95,477.34],6.76,5.57,clay,
    [[-1,1,4.93],[1,1,4.88]],[-720.4,471.7],[-720.2,480.5],{paint:brown})
  cottages(30,[-691.33,477.36],[-691.57,486.05],6.43,5.41,'#a76041',
    [[-1,1,4.23],[1,1,4.26]],[-720.2,480.5],[-719.6,489],{quoin:true})
  cottages(32,[-692.86,486.11],[-692.58,494.49],7.94,5.56,pale,
    [[-1,1,4.45],[1,1,4.45]],[-719.6,489],[-719.1,497.4],{paint:blue})
  cottages(34,[-694.1,494.59],[-694.2,498.54],7.28,5.26,red,
    [[-1,1,4.78]],[-719.1,497.4],[-718.6,501.6],{rubbed:true})
}
