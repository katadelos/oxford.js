import {hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {stack,face,pi,trim,iron,oak,slate,brick} from '../../architecture/range.js'

const red=material('brick',brick),buff=material('brick','#ba9872'),lime=material('render','#e1d3bb')
const stone=material('rubble','#baa684'),dark=material('brick','#864e40')
const paints=['#39453a','#5e3931','#393f44',oak]
const source='OS Oxford 25-inch, St Aldate’s and Folly Bridge'
function light(f,id,x,y,width,height,lights=2,rows=4){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows})
}

// South Oxford History, Folly Bridge toll house (1907 view north)
// and Arthur Dolley (the roof advertisement). POX0070097 and
// POX0116624 across the bridge show the pale three-storey end,
// low hip, three bays to the water and chimney line behind it.
function inns(){
  for(const west of [true,false]){
    const depth=west?9.7:14,eaves=west?9.43:8.94
    const {front,rear,left,right}=hippedRange({
      id:west?'lower-aldates/old-anchor':'lower-aldates/dolphin',
      from:west?[427,918]:[441,888],to:west?[426,911]:[442,900],
      period:1907,source:source+'; South Oxford History, Folly Bridge toll house, 1907; POX0070097',
      inferred:'Bar joinery, rear openings and exact roof pitches',
      wall:west?lime:red,depth,eaves,roof:{kind:'hipped',rise:west?2.05:2.59,cover:slate}})
    const end=west?left:right,tint=west?'#3a423a':'#573831'
    for(const f of [front,end,rear]){
      const n=f===rear?2:3
      for(let i=0;i<n;i++){
        const x=f.w*((i+.5)/n-.5)
        light(f,'chamber-'+i,x,eaves-1.4,1.18,1.52,3)
        light(f,'parlour-'+i,x,eaves-4.06,1.31,1.83,3)
        if(i===1&&f!==end){
          f.door({id:'entry',x,width:1.34,height:2.23,fanlight:'square',fanHeight:.46,paint:tint,paired:true})
          f.box(x,.039,.17,1.63,.18,.53,trim)
        }else light(f,'bar-'+i,x,1.62,f===rear?1.14:1.87,1.88,3)
      }
      if(f===rear)continue
      f.box(0,eaves-.3,.091,f.w+.23,.135,.31,trim)
      f.box(0,3.56,.074,f.w,.119,.218,trim)
      f.cyl(f.w/2-.17,eaves/2,.191,.067,.067,eaves,iron,8)
    }
    front.sign(west?'OLD ANCHOR':'DOLPHIN & ANCHOR',0,3.118,.14,front.w-.63,.645,tint,trim)
    stack(face(front,0,-depth/2,pi/2),0,eaves+1.98,west?1.9:-1.9,4,dark)
    if(!west){
      // The notice faces travellers crossing the bridge.
      for(const k of [-1,1]){
        end.box(k*3,eaves+.7,-.43,.112,1.86,.112,iron)
        end.beam(k*3,eaves+1.4,-.43,k*3,eaves+.5,-2,.083,iron)
      }
      end.sign("HALL’S NOTED ALES & STOUT",0,eaves+1.06,-.34,7.84,.92,tint,trim)
    }
  }
}

// The long runs are split at the mouths of Speedwell, Thames and
// Isis streets and Floyd's Row. Plot widths within each run are
// proportional divisions of the surviving survey line. The stair
// light follows the door, the chimney sits against the party wall.
function shopsAndHouses(id,x,z,X,Z,depth,plots){
  const total=plots.reduce((sum,[w])=>sum+w,0)
  const point=t=>[x+(X-x)*t/total,z+(Z-z)*t/total]
  let edge=0
  plots.forEach(([span,h,wall,shop=false],i)=>{
    const from=point(edge),to=point(edge+=span),rise=wall===lime?2.82:2.31
    const {front:f,rear}=streetRange({
      id:'lower-aldates/'+id+'-'+(i+1),period:1907,source,from,to,depth,eaves:h,wall,
      inferred:'Plot subdivisions, use, colours, openings and roof heights',
      roof:{kind:'pitched',rise,cover:wall===lime?'#804e3b':slate}})
    const n=Math.max(2,Math.round(f.w/2.79)),levels=h>=8.02?2:1
    const tint=paints[i%paints.length],base=shop?3.77:3.02
    if(shop)f.shop({id:'case',tint,entry:span>=8?0:1})
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5)
      if(!shop){
        if(j===0){
          f.door({id:'entry',x:u,width:1.07,height:2.21,fanlight:'square',fanHeight:.34,paint:tint})
          f.box(u,.05,.185,1.33,.18,.54,trim)
        }else light(f,'room-'+j,u,1.64,1.29,1.77,3)
      }
      for(let k=0;k<levels;k++){
        const pitch=(h-base)/levels,y=base+pitch*(k+.5)
        const height=Math.min(k?1.42:1.86,pitch-.68)
        light(f,'floor-'+k+'-'+j,u,y,j?1.27:1.09,height,wall===lime?3:2)
        light(rear,'floor-'+k+'-'+j,-u,y,1.03,height*.86,2)
        f.box(u,y+height/2+.093,.045,j?1.52:1.33,.16,.159,wall===buff?dark:trim)
      }
    }
    rear.door({id:'yard',x:f.w*.24,width:.97,height:2.02,paint:oak})
    light(rear,'kitchen',-f.w*.23,1.54,1.14,1.36)
    stack(face(f,f.w/2-.53,-depth/2,pi/2),0,h+rise-.34,0,levels+1,dark)
    f.cyl(f.w/2-.11,h/2,.145,.052,.052,h,iron,7)
    f.cyl(0,h-.069,.15,.088,.088,f.w,iron,8,pi/2)
  })
}

// Mill stream courts, including the narrow sheds flanking Wyatt's
// Yard. The open ends to the river are deliberate. Loft hatches and
// the timber framing of the two wharf buildings are conjectural.
function store(id,x,z,X,Z,depth,h,n,wall,wharf=false){
  const rise=depth*.29
  const {front:f,rear,ends}=streetRange({id:'lower-aldates/'+id,
    from:[x,z],to:[X,Z],period:1907,source,depth,eaves:h,wall,
    inferred:'Roof profile, yard doors and fenestration',gableEnds:wharf?[-1,1]:undefined,
    roof:{kind:'pitched',rise,cover:slate}})
  for(let j=0;j<n;j++){
    const u=f.w*((j+.5)/n-.5)
    if(h>5.5){
      light(f,'loft-'+j,u,h-1.24,1.3,1.36,3)
      light(rear,'loft-'+j,-u,h-1.24,1.25,1.36,3)
    }
    if(j%3===0||wharf){
      const width=Math.min(wharf?3.59:2.62,f.w/n-.56),height=Math.min(h-.59,2.94)
      f.door({id:'cart-'+j,x:u,width,height,sill:.07,paired:true,paint:oak})
      for(const y of [.41,height-.32])f.box(u,y,.048,width-.08,.092,.095,iron)
    }else light(f,'workshop-'+j,u,1.68,1.56,1.47,3,3)
  }
  f.box(0,h-.08,.095,f.w,.145,.22,iron)
  if(wharf)for(const k of [-1,1]){
    const end=ends[k],width=depth*.59
    end.door({id:'boat',width,height:3.19,paired:true,paint:'#4b4438'})
    end.box(0,3.47,.107,width+.52,.245,.35,oak)
    for(const side of [-1,1]){
      light(end,'loft-'+side,side*depth*.18,h-1.28,1.69,1.51,3,3)
      end.beam(side*depth/2,h,.076,0,h+rise,.076,.193,trim)
    }
    end.box(0,h+.49,.28,.23,.3,1.71,oak)
    end.beam(0,h-.29,0,0,h+.45,.91,.15,oak)
    end.cyl(0,h+.29,1.02,.17,.17,.107,iron,10,pi/2)
  }
}

export function lowerAldates(){
  inns()
  // NHLE 1319913 places the single-storey stucco office at the
  // north-west abutment. South Oxford History identifies Harris here
  // in 1907. The paint and arrangement of the hire window are inferred.
  const office=hippedRange({id:'lower-aldates/harris',period:1907,
    source:'NHLE 1319913; South Oxford History, Folly Bridge toll house, 1907',
    inferred:'Roof pitch, side lights and fascia treatment',
    from:[427.6,923],to:[427,918],depth:6.3,eaves:3.51,
    wall:lime,roof:{kind:'hipped',rise:1.17,cover:slate}})
  office.front.door({id:'entry',x:1.21,width:1.01,height:2.24,fanlight:'square',fanHeight:.29,paint:paints[0]})
  light(office.front,'hire',-.91,1.68,1.86,1.69,3)
  for(const k of [-1,1])light(office.left,'light-'+k,1.46*k,1.68,1.48,1.71,3)
  office.left.sign('GEORGE HARRIS',0,2.97,.14,5.92,.53,paints[0],trim)
  // West side, seen from the carriageway looking towards Blackfriars.
  shopsAndHouses('speedwell-head',407,690,405,675,11,[[7,9.17,lime,true],[8,8.4,red,true]])
  shopsAndHouses('speedwell',413,748,409,699,10,[
    [8,8.3,buff],[4,6.71,red],[6,7.6,lime],[9,6.23,dark],[5,8.17,lime],[6,8.3,red],[7,6.71,buff]])
  shopsAndHouses('luther',419,800,414,754,10,[
    [5,9.45,red,true],[6,6.26,lime],[7,9.17,buff,true],[8,7.5,dark,true],
    [5,9.45,lime],[7,6.26,red],[8,9.17,buff,true]])
  shopsAndHouses('thames',422,859,419,807,9,[
    [8,8.9,lime],[6,7.61,red],[5,10.38,red],[7,7.3,buff],[5,8.9,lime],[6,7.61,buff],[9,10.38,dark],[8,7.3,red]])
  shopsAndHouses('isis',425.5,902,423,867,10,[
    [6,7.51,buff,true],[5,8.06,red],[11,6.9,lime,true],[7,9.12,red,true],[5,7.51,buff],[9,8.06,dark,true]])

  // East bank. Leave the transverse ways through to the mill stream.
  shopsAndHouses('floyd-north',424,680,427,714,10,[
    [9,8.3,dark],[6,7.91,lime],[8,6.46,red],[10,9.07,buff],[5,7.16,red]])
  shopsAndHouses('floyd-south',428,721,432,777,9,[
    [9,8.3,buff],[5,7.91,red],[7,6.46,lime],[6,9.07,dark],[8,7.16,red],[5,8.3,buff],[7,7.91,lime],[12,6.46,red]])
  shopsAndHouses('wyatt',433,782,438,834,10,[
    [7,8.35,buff],[8,7.31,dark],[5,7.77,lime],[6,9.01,red],[6,8.35,red],[9,7.31,buff],[7,7.77,lime]])
  shopsAndHouses('wharf',438,840,441,888,10,[
    [6,7.5,red,true],[5,8.61,lime],[8,6.85,dark,true],[11,9.3,buff],[8,7.5,buff],[10,8.61,red,true]])

  store('mill-north',436,687,482,681,11.5,6.32,9,stone)
  store('floyd-workshop',450,713,480,709,6.7,4.1,6,red)
  store('floyd-shed',444,733,500,727,3.1,3.26,11,red)
  store('floyd-store',452,741,484,738,5,4.05,7,stone)
  store('mill-shed',442,753,492,750,3.35,3.28,10,dark)
  store('mill-loft',464,776,488,776,8.86,6.3,6,buff)
  store('wyatt-north',445,791,481,791,7.1,5.74,7,red)
  store('wyatt-south',449,821,468,821,7.4,6.18,5,stone)
  store('wharf-store',458,859,483,856,11.07,6.44,6,red)
  store('wharf-shed',455,873,491,871,5.88,4.39,6,stone)
  store('boat-house',485,886,476,909,8.9,5.84,4,dark,true)
  store('crane-yard',456,895,458,922,12,6.06,5,red,true)
}
