import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {entranceDepth,recessedEntrance} from '../../architecture/entrance.js'
import {crossGable} from '../../architecture/gable.js'
import {brace} from '../../architecture/craft/timber.js'
import {brickHead,face,gradedSill,groundLevel,iron,run,sides,slate,stack,trim} from '../../architecture/range.js'
import {cowleyEast as e} from './divinity.js'
import {cowleyWest as w} from './cowleyShops.js'

const red=material('brick','#a45742'),buff=material('brick','#b39870')
const stock=material('brick','#9d815d'),stone=material('ashlar','#d5c4a2')
const slateRoof=material('slate',slate),pipe={ornament:iron}
const sash={kind:'sash',lights:1,rows:2,sill:stone}
const walls={red,buff,stock}
const source='OS 25-inch Headington SP 52–53/05–06. Oxford History, Cowley Road north and south numbering tables (1891 census and Kelly 1893).'
const inferred='1905 occupation, break positions under continuous hatching, sash bars, low rear work, gates and paint. Roof groups are local identifiers.'

// Open gate between the short wall ends. Each leaf folds back inside
// the pier, not across the line of the flags. The fall is taken out in
// the flags between the pier and the step, not in the house frame.
function forecourt(f,x,span,door,z,sill,wall,slope,porch){
  const ground=groundLevel(f,door,z),rise=sill-.143-ground
  f.box(door,ground+rise/2-.04,(z+.28)/2,1.04,.13,Math.hypot(z-.28,rise),porch?red:stone,0,0,Math.atan2(rise,z-.28))
  const bed=door+Math.sign(x-door)*(.63+(span-1.69)/2)
  const back=z+(bed-door)*slope-Math.abs(slope)*(span-1.72)/2
  const high=groundLevel(f,bed,0),low=groundLevel(f,bed,back)
  f.box(bed,(high+low)/2-.036,back/2,span-1.72,.128,Math.hypot(back,high-low),porch?'#7f8354':'#907b58',0,0,Math.atan2(high-low,back))
  const height=porch?.51:.68,angle=-Math.atan(slope)
  for(const k of sides){
    const len=span/2+k*(x-door)-.61
    if(len<.19)continue
    const u=door+k*(.61+len/2),d=z+slope*(u-door),y=groundLevel(f,u,d),w=Math.hypot(len,len*slope)
    f.box(u,y+height/2-.19,d,w,height+.38,.21,wall,angle)
    f.box(u,y+height,d,w,.087,.27,stone,angle)
    f.obstacle(u,d,w,.245,angle)
  }
  const hinge=door+Math.sign(x-door)*.77
  f.box(hinge,ground+.38,z,.31,1.38,.31,wall)
  f.box(hinge,ground+1.1,z,.389,.111,.389,stone)
  f.obstacle(hinge,z,.31,.31)
  if(z>1.71){
    const u=door+Math.sign(x-door)*.63
    for(const y of [.26,.84])f.box(u,ground+y,z-.61,.054,.053,1.01,pipe)
    for(let i=0;i<7;i++)f.box(u,ground+.55,z-.16-i*.15,.035,.73,.037,pipe)
  }
}

// A lean-to shares the party side. Keep the rear light and exit on
// opposite sides of the same narrow court. Depth ends at the return.
function yard(f,id,x,span,k,depth,wall,wing){
  const width=Math.min(2.54,span*.47),u=x+k*(span-width)/2
  const kitchen=x-k*width/2
  f.opening({...sash,id:id+'-back',x:kitchen,y:4.24,width:1.01,height:1.32,lights:2})
  if(!wing){
    f.door({id:id+'-yard',x:u,sill:gradedSill(f,u,.9),width:.9,height:1.99,paint:'#594738'})
  }else{
    const d=Math.min(wing,depth-1.65),plane=face(f,u,d)
    const sill=gradedSill(plane,0,.88),top=Math.max(2.56,sill+2.24),base=Math.min(-.85,sill-.45)
    f.box(u,(base+top)/2,(d-.16)/2,width,top-base,d-.16,wall)
    f.block(u,d/2,width,d)
    const end=f.elevation(id+'-wing',plane,{skin:true,base,top,width,wall})
    end.door({id:'yard',x:0,sill,width:.88,height:1.99,paint:'#594738'})
    const pitch=Math.atan(.426/d)
    f.box(u,top,d/2,width,.45,d,wall,0,0,pitch)
    f.box(u,top+.27,d/2,width+.07,.114,d+.21,slateRoof,0,0,pitch)
    f.box(u,top-.04,d+.105,width+.065,.096,.114,iron)
  }
  const light=Math.max(1.52,gradedSill(f,kitchen,1.04,1.31))
  f.opening({...sash,id:id+'-kitchen',x:kitchen,y:light,width:1.04,height:1.28,lights:2})
  const y=groundLevel(f,x,depth)
  f.box(x,y+.41,depth,span,1.96,.17,stock)
  f.box(x,y+1.43,depth,span,.085,.22,red)
  f.obstacle(x,depth,span,.17)
  // Start the partition at the outside of a paired scullery.
  const start=k<0&&wing?Math.min(wing,depth-1.65):0,z=(start+depth)/2
  const y0=groundLevel(f,x,start),fall=y0-y
  f.box(x-span/2,y+fall/2+.35,z,.115,1.81,Math.hypot(depth-start,fall),stock,0,0,Math.atan2(fall,depth-start))
  f.obstacle(x-span/2,z,.115,depth-start)
}

function rainpipe(f,x,top){
  const foot=groundLevel(f,x)+.15
  f.box(x,(top+foot)/2,.092,.079,top-foot,.082,pipe)
  f.box(x,top-.145,.091,.171,.21,.16,iron)
  f.beam(x,foot+.06,.092,x,foot-.084,.213,.079,pipe)
  for(const y of [foot+.54,top-1.08])f.box(x,y,.076,.136,.059,.158,pipe)
}

function parlour(f,id,x,span,h,form,wall,rise,depth){
  const tall=form==='double'||form==='villa'||form==='square'
  const square=form==='square',plain=form==='flush'||form==='single'
  const width=Math.min(span*.51,tall?2.94:2.41)
  if(plain){
    f.opening({...sash,id:id+'-room',x,y:1.55,width:1.31,height:1.56,lights:2})
    brickHead(f,x,2.33,1.31,wall===red?'#b56746':'#994539')
  }
  else{
    const tiers=[{y:1.61,height:1.58}]
    if(tall)tiers.push({y:h-1.44,height:1.57})
    f.bay({id:id+'-bay',x,width,frontWidth:square?width:width*.556,lights:square?3:1,
      returnLights:square?0:1,projection:tall?.93:.78,base:-.78,tiers,top:tall?h-.23:2.685,
      surround:stone,plinth:wall.tint,courses:tall?[2.95]:[],
      roof:tall?undefined:{ridge:[[-.48,3.14,0],[.48,3.14,0]],out:.09,colour:slate,thickness:.081}})
    f.block(x,tall?.465:.39,width,tall?.93:.78)
    if(form==='double')f.box(x,h-.164,.504,width+.09,.151,1.04,slateRoof,0,0,.108)
    if(square)f.box(x,3.03,.948,width+.084,.482,.13,trim)
  }
  if(!tall)f.opening({...sash,id:id+'-chamber',x,y:h-1.43,width:1.12,height:1.52})
  if(form==='dormer'){
    const base=h+rise*1.34/depth
    const dormer=crossGable(f,id+'-dormer',{x,z:-.67,width:1.56,base,eaves:base+1.19,
      rise:.65,depth:1.84*depth/(2*rise),wall:buff,cover:slateRoof})
    dormer.opening({...sash,id:'attic',x:0,y:base+.621,width:1.04,height:1.065,lights:2})
    for(const k of sides)dormer.box(k*.733,base+.59,-.56,.091,1.18,1.17,slate)
  }
  if(form==='villa'||square){
    const g=crossGable(f,id+'-gable',{x,z:1,width:width+.2,eaves:h,rise:1.56,
      depth:1+1.56*depth/(2*rise),wall,cover:slateRoof})
    g.box(0,h-.129,-.48,width+.13,.245,1.11,stone)
    if(square){
      g.beam(-width*.29,h+.05,.07,0,h+1.08,.07,.081,trim)
      g.beam(width*.29,h+.05,.07,0,h+1.08,.07,.081,trim)
    }else g.opening({...sash,id:'loft',x:0,y:h+.48,width:.73,height:.83})
  }
}

// Roof limits and local house counts, written from the pavement.
// The same house aliases survive a change to the spacing within a run.
export function eastRow(map,id,start,end,count,form,brick,h,garden,back,options={}){
  // The climb is sufficient to step the shared roof at each party
  // wall between pairs. The chimneys stay on the wall within a pair.
  const step=options.step
  if(step&&count>step){
    const point=i=>start.map((x,j)=>x+(end[j]-x)*i/count)
    for(let i=0;i<count;i+=step){
      const n=Math.min(step,count-i)
      eastRow(map,id+'-'+(1+i/step),point(i),point(i+n),n,form,brick,h,garden,back,{...options,hand:i%2?-1:1})
    }
    return
  }
  const from=map(...start),to=map(...end),s=run(...from,...to)
  const wall=walls[brick],depth=options.depth??(form==='single'?7.1:8.04)
  const span=s.w/count,rise=depth*(form==='villa'||form==='dormer'?.36:.289)
  // Depth to the private face of the footway. Follow its skew across
  // the plot even when the main wall and ridge are square to the row.
  const edge=i=>typeof garden==='number'?garden:garden.length===2?
    garden[0]+(garden[1]-garden[0])*i/count:garden[i]
  // The paired hoods and porch positions are visible on Southfield.
  // Setback and the bearing of the contrasting brick head are inferred.
  const setback=!options.ends&&(form==='villa'||form==='square'||form==='double')?.45:0
  const {front:f,rear,ends}=streetRange({id,from,to,depth,eaves:h,wall,period:1905,
    roof:{kind:'pitched',rise,cover:slateRoof},gableEnds:options.ends,frontDepth:entranceDepth(setback),
    source:source+' '+options.evidence,inferred},s)
  for(const [side,end] of Object.entries(ends??{})){
    end.opening({...sash,id:'stair',x:+side*1.51,y:3.59,width:.87,height:1.39})
    end.opening({...sash,id:'pantry',x:-side*1.59,y:1.51,width:.81,height:1.16,lights:2})
  }
  for(const plane of [f,rear])plane.box(0,h-.072,.095,s.w,.136,.167,iron)
  if(form!=='single')f.course({y:h-.281,height:.138,depth:.129,material:brick==='red'?buff:red})
  for(let i=0;i<count;i++){
    const x=span*(i+.5-count/2),k=(i%2?-1:1)*(options.hand??1),key='house-'+(i+1)
    const slope=(edge(i+1)-edge(i))/span,path=u=>edge(i)+(u-x+span/2)*slope
    const door=x+k*(span/2-1.015),centre=x-k*.172*span
    const sill=gradedSill(f,door,1.04,.152)
    const paint=brick==='red'?'#304a40':'#493731'
    const shop=options.shops?.[i]
    if(shop){
      const z=path(x)
      if(z>0){
        const a=groundLevel(f,x,0),b=groundLevel(f,x,z)
        f.box(x,(a+b)/2-.049,z/2,span,.14,Math.hypot(z,a-b),stone,0,0,Math.atan2(a-b,z))
      }
      f.shop({id:key+'-case',x,width:span-.041,tint:paint,...shop})
      f.opening({...sash,id:key+'-room',x:span>8?x:centre,y:h-1.4,width:1.08,height:1.41})
    }else{
      parlour(f,key,centre,span,h,form,wall,rise,depth)
      const leaf={id:key+'-door',width:1.01,height:2.025,sill,
        fanlight:form==='single'?'square':'round',fanHeight:.433,paint,trim}
      const contrast=brick==='red'?buff:red
      if(setback){
        recessedEntrance(f,{id:key+'-lobby',x:door,width:1.265,top:sill+2.473,setback,wall,door:leaf,
          threshold:{level:sill-.012,thickness:.126,material:stone},
          head:{height:.188,bearing:.065,projection:.115,material:contrast}})
      }else{
        f.door({...leaf,x:door})
        f.box(door,sill+2.555,.035,1.27,.188,.16,contrast)
      }
      f.box(door,sill-.136,.189,1.22,.238,.423,stone)
      if(form==='square'){
        // The hood is level within each house. Carry its posts down
        // to the sloping ground on either side of the path.
        const y=sill+2.69
        f.box(door,y+.134,.452,2.03,.12,1.09,slate,0,0,.18)
        f.box(door,y,.911,2.03,.152,.126,trim)
        for(const side of sides){
          const u=door+side*.786,foot=groundLevel(f,u,.868)-.045,top=y-.07
          f.box(u,(foot+top)/2,.868,.106,top-foot,.106,trim)
          brace(f,[u,y-.58,.868],[u-side*.01,y-.132,.868],[u-side*.52,y-.084,.868],
            {colour:trim,width:.072,depth:.074})
        }
      }
      if(path(door)>1)forecourt(f,x,span,door,path(door),sill,wall,slope,form==='square')
    }
    if(options.attic){
      const g=crossGable(f,key+'-peak',{x,z:.08,width:span-.12,eaves:h,rise:2.38,
        depth:2.38*depth/(2*rise)+.08,wall,cover:slateRoof})
      for(const k of sides)g.opening({...sash,id:'light-'+k,x:k*.43,y:h+.733,width:.68,height:1.245})
    }
    if(span>8){
      for(const j of [-1,1])f.opening({...sash,id:key+'-hall-'+j,x:x+j*span*.235,y:h-1.4,width:1.18,height:1.53})
    }else if(form!=='single')f.opening({...sash,id:key+'-landing',x:door,y:h-1.43,width:.85,height:1.43})
    if(i%2===0){
      const party=x+span/2
      stack(s,i===count-1?x:party,h+rise-.32,-depth/2,i===count-1?2:4,stock)
      rainpipe(f,party-.072,h-.063)
      rainpipe(rear,-party+.072,h-.063)
    }
    yard(rear,key,-x,span,-k,back,wall,options.wing??(back<5?0:3.74))
  }
}

// East Avenue, September 2024 near Cowley Road and March 2026
// opposite the workhouse. A single bedroom sash above the flush fronts
// gives way to a narrower light over the door beside the hipped bays.
export function eastAvenue(){
  const lower='East Avenue, Street View September 2024, 1992/813. Brick heads and ridge stacks.'
  const upper='East Avenue, Street View March 2026, 2064/722. Canted bays with hipped caps.'
  function row(id,a,b,n,form,c,h,z,d,evidence,ends){
    eastRow(e,'east-avenue/'+id,a,b,n,form,c,h,z,d,{evidence,ends})
  }
  row('west-lower',[-5,-84],[-2.75,-116],6,'bay','buff',6.12,[4.19,3.81],14,upper,[-1])
  // The kerb changes bearing opposite the fifth party wall. Only the
  // boundary turns. The eight houses share the same straight ridge.
  row('west-bend',[-2.75,-116],[.4,-160],8,'bay','buff',6.12,
    [3.81,3.73,3.65,3.57,3.48,3.39,3.59,3.79,4.01],14,upper)
  row('west-middle',[.7,-163],[5.1,-205],8,'bay','stock',6.11,4,20,upper)
  row('west-high',[5.1,-205],[9.6,-247],8,'bay','stock',6.11,[4,3.88],20,upper)
  row('west-end',[9.6,-247],[13.8,-285],7,'bay','stock',6.11,[3.88,3.59],20,upper,[1])
  row('east-lower',[14.9,-76],[13.1,-45],6,'single','stock',5.87,5.27,22,lower,[1])
  row('east-shared',[16.9,-108],[14.9,-76],6,'single','stock',5.87,5.27,22,lower)
  row('east-middle',[18.8,-142],[16.9,-108],6,'single','buff',5.98,5.27,22,lower)
  row('east-bays',[23.3,-187],[19,-145],8,'bay','buff',6.15,[5.08,5.21],20,upper)
  row('east-rise',[27.3,-228],[23.3,-187],8,'bay','buff',6.15,[4.9,5.08],20,upper)
  row('east-end',[32.9,-281],[27.3,-228],10,'bay','red',6.23,4.9,20,upper,[-1])
}

// At the north end the return path meets a court. Keep the two breaks
// between the ranges and the space for the school entrance opposite.
// The single upstairs sash and paired street doors survive at the bend.
export function unionStreet(){
  const evidence='Union Street, Street View March 2026, 1824/740. East side more conjectural.'
  eastRow(w,'union-street/south',[238,-23],[239.22,-64],8,'single','stock',5.92,[4.58,4.29],14,{evidence,ends:[-1]})
  eastRow(w,'union-street/middle',[239.22,-64],[239.8,-83.6],4,'single','stock',5.92,[4.29,4.08],14,{evidence})
  eastRow(w,'union-street/north',[240.12,-87.5],[241.1,-108.1],4,'single','buff',6.04,[3.87,3.28],13,{evidence})
  eastRow(w,'union-street/court',[241.8,-112.1],[242.4,-123],2,'flush','red',6.15,[2.68,2.41],12,{evidence,ends:[1]})
  eastRow(w,'union-street/school',[260.76,-69],[259.02,-46],5,'single','red',5.73,[6.86,5.69],6,{evidence,ends:[1]})
  eastRow(w,'union-street/yard',[258.7,-39],[257.7,-24],3,'single','red',5.73,[5.46,4.77],3.6,{evidence,depth:6.51})
}

// Looking past Chapel Street from the tramway. Attic pairs on the
// long run, then an interruption at the corner. Ignore the later
// extended cases. Soame and Bridgwater's *trades* come from Kelly,
// the arrangement of goods is inferred. No assumption of lettering.
export function chapelCorner(){
  const evidence='Cowley Road from Chapel Street and East Avenue, Street View July 2026. Gables, dormers and bay positions only.'
  eastRow(w,'cowley-road/169-175',[351,4.28],[370.75,6.48],4,'flush','stock',6.35,[3.58,2.91],9,
    {evidence,ends:[-1],shops:{2:{trade:'tailor',entry:1,return:'square'}}})
  eastRow(w,'cowley-road/177-183',[370.75,6.48],[390.85,8.83],4,'bay','buff',6.41,[2.91,2.68],12,
    {evidence,attic:true,shops:{2:{trade:'photographs',entry:-1,return:'bow'}}})
  eastRow(w,'cowley-road/185-193',[390.85,8.83],[415.63,11.92],5,'bay','stock',6.41,2.67,12,
    {evidence,attic:true,ends:[1]})
  eastRow(e,'cowley-road/195-201',[7,-1],[26.65,.18],4,'dormer','buff',6.02,[4.37,3.26],13,{evidence,ends:[-1]})
  eastRow(e,'cowley-road/203-205',[26.65,.18],[36.55,.77],2,'dormer','red',6.23,[3.26,2.66],13,{evidence,ends:[1]})
}
