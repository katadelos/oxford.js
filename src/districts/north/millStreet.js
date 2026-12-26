import {yardRoom} from './witneyNorthRanges.js'
import {face,stack,sides,pi,slate,trim,brick,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {path,gravel} from '../../landscape/cover.js'

const ash='#bfad8c',wash='#ddd9c9',tile='#857667',oak='#4d3d31',pine='#27433d'
const rubble=material('rubble',ash),plaster=material('render',wash),boards=material('wood','#705b46')
// Retain the two reconstructed rows here. The dating of the
// repair work at 1–4 and first occupancy of the south row is open.
const period=1905

// WODC, Witney & Cogges appraisal (2013), §1.6.15 fig.18 looking
// east. Bracketed oriels on a roughcast upper floor, a timber-faced
// cross gable and a second pale gable down the row. Retain the
// unequal SP3510SE divisions, paired flues and rear outshuts.
function millRow(){
  const spec={id:'mill-street/arts-and-crafts',period,
    from:[-15289.81,-3681.49],to:[-15349.35,-3699.75],depth:8.42,eaves:5.47,
    roof:{rise:3.17,cover:tile},wall:rubble,source:'OS SP3510SE and WODC Witney & Cogges appraisal (2013), fig.18',
    inferred:'Exact date, gable positions, central break, rear elevations and colours'}
  const {model,front:f,rear}=streetRange(spec)
  const divisions=[0,6.52,13.63,18.79,24.74,29.87,35.42,40.77,45.6,50.26,54.42,58.26,f.w]
  f.box(0,2.72,.109,f.w,.14,.22,oak)
  for(let i=0;i<divisions.length-1;i++){
    const w=divisions[i+1]-divisions[i],x=divisions[i]+w/2-f.w/2,k=i%2?1:-1
    const u=x+k*w*.246,v=x-k*w*.172,id='house-'+(i+1)
    f.door({id:id+'-entry',x:u,width:.91,height:2.17,paint:i%3?pine:'#71382b'})
    f.opening({id:id+'-parlour',kind:'casement',x:v,y:1.46,width:Math.min(2.05,w*.46),
      height:1.48,lights:4,rows:4})
    if(i===5||i===1){
      const wall=i===5?boards:plaster
      const gable=crossGable(f,id+'-gable',{x,z:.24,width:w,base:2.77,eaves:5.47,
        rise:2.23,depth:3.35,wall,cover:tile,coping:i===5?oak:trim})
      for(const j of sides)gable.opening({id:'pair-'+j,x:j*.84,y:4.18,
        kind:'casement',width:1.4,height:1.42,lights:3,rows:3})
      if(i===5)for(let y=2.92;y<5.47;y+=.19)
        gable.course({y,height:.018,depth:.052,material:oak})
    }else{
      const upper=projection(model,id+'-render',face(f,x,.185),
        {width:w,base:2.77,top:5.47,depth:.185,wall:plaster})
      upper.bay({id:'oriel',x:v-x,width:1.33,frontWidth:1.08,projection:.44,
        lights:2,returnLights:1,joinery:'casement',rows:3,y:4.27,height:1.38,
        surround:trim,brackets:true})
    }
    rear.opening({id:id+'-upper',x:-v,y:4.02,width:1.08,height:1.34,kind:'casement',lights:2,rows:3})
    rear.opening({id:id+'-kitchen',x:-v,y:1.48,width:1.14,height:1.35,kind:'casement',lights:2,rows:3})
    if(i%2===0){
      stack(f,x+w/2,8.23,-4.21,4,brick)
      f.cyl(x-w/2+.09,2.64,.267,.067,.067,5.59,iron,7)
    }
    const lean=face(rear,-u,2.52)
    lean.w=w*.46
    const shed=streetRange({...spec,id:'mill-street/outshut-'+(i+1),from:lean.survey(-lean.w/2,0),
      to:lean.survey(lean.w/2,0),depth:2.52,eaves:2.54,roof:{rise:.97,cover:slate}},lean)
    shed.front.door({id:'yard',width:.83,height:2.09,paint:oak,kind:'boarded'})
  }
  f.box(0,5.42,.269,f.w,.13,.15,iron)
  path([f.point(-f.w/2,-11.93),f.point(f.w/2,-11.93)],1.39,gravel)
}

// NHLE 1213529, SP35735 10197 and the British Listed Buildings
// photograph of 1–4 Mill Street. Early C20 restoration. The paired
// sashes flank the right door below six separate upper sashes. The
// forecourt today has a low retaining wall next to the river.
function riverside(){
  const spec={id:'mill-street/riverside',period,
    from:[-15291.52,-3693.58],to:[-15263.73,-3687.11],depth:6.14,eaves:6.08,
    roof:{rise:2.82,cover:tile},wall:plaster,gableWall:rubble,gableEnds:[1],
    source:'NHLE 1213529 and British Listed Buildings, Riverside Cottage Riverside House, front view',
    inferred:'Date of restoration, obscured left bays, paint, rear wing and stack spacing'}
  const {front:f,rear,ends}=streetRange(spec)
  f.course({y:.37,height:.57,depth:.084,material:trim})
  f.box(0,5.92,.096,f.w+.17,.23,.33,trim)
  for(const [i,x] of [-11.51,-7.33,-3.02,1.91,6.42,11.16].entries()){
    const id='bay-'+(i+1)
    f.opening({id:id+'-upper',kind:'sash',x,y:4.48,width:1.37,height:1.76,lights:3,rows:4})
    if(i!==1&&i!==4){
      const paired=i===3||i===5
      for(const u of paired?[-.676,.676]:[0])
        f.opening({id:id+'-lower-'+u,x:x+u,y:1.64,width:paired?1.22:1.37,height:1.76,
          kind:'sash',lights:3,rows:4})
      f.box(x,2.63,.082,paired?2.85:1.59,.129,.24,trim)
    }
    if(i<4)rear.opening({id:id+'-rear',x:-x,y:4.47,width:1.32,height:1.5,kind:'sash',lights:3,rows:2})
  }
  for(const x of [-7.33,6.42]){
    f.door({id:x>0?'house':'cottage',x,width:1.24,height:2.16,fanlight:'square',fanHeight:.47,
      paint:x>0?'#242523':oak})
    f.box(x,2.99,.123,2.14,.18,.47,trim)
    f.box(x,3.1,.13,2.32,.075,.54,trim)
    if(x>0){
      for(const k of sides){
        f.box(x+k*.86,1.36,.13,.235,2.94,.23,trim)
        for(const y of [.24,2.74])f.box(x+k*.86,y,.16,.36,.17,.32,trim)
      }
      for(let i=-6;i<=6;i++)f.box(x+i*.153,2.861,.295,.077,.12,.128,trim)
    }
  }
  for(const x of [-13.45,-3.79,5.24,13.39]){
    f.box(x,8.41,-3.07,1.28,2.31,.82,rubble)
    f.box(x,9.39,-3.07,1.48,.19,1.07,trim)
    for(const k of sides)f.box(x+k*.33,9.93,-3.07,.44,1.03,.44,brick,pi/4)
  }
  for(const y of [1.59,4.28])ends[1].opening({id:'return-'+y,x:0,y,width:1.68,
    height:1.61,kind:'square',lights:2,rows:4,bars:1})
  const flank=face(rear,-13.82,7.06,-pi/2)
  flank.w=14.12
  const wing=streetRange({...spec,id:'mill-street/riverside-wing',from:flank.survey(-7.06,0),
    to:flank.survey(7.06,0),depth:7.92,eaves:5.66,wall:rubble,roof:{rise:2.64,cover:tile}},flank)
  flank.box(3.7,-1.86,-3.96,6.77,1.12,7.92,ash)
  for(const x of [-4.62,0,4.62]){
    crossGable(wing.front,'river-gable-'+x,{x,width:4.45,depth:3.96,eaves:5.66,rise:2.11,wall:rubble,cover:tile})
    for(const y of [1.61,4.19])wing.front.opening({id:'mullions-'+x+'-'+y,
      x,y,width:2.12,height:1.63,kind:'square',lights:x?4:5,rows:4,bars:1})
  }
  for(const y of [1.64,4.22])wing.ends[1].opening({id:'rear-'+y,x:0,y,
    width:1.91,height:1.54,kind:'square',lights:3,rows:4,bars:1})
  stack(flank,6.48,7.72,-3.96,3,ash)
}

// OS SP3510, plots 99–100. The narrow double outline just east
// of the six-bay return faces the works yard. Keep a lane between
// the rib of stores and the long cross mill. Its two loading aprons
// and those under the leat range must remain open. OHC B1/8/1/2Y/2
// (1893-12-04, catalogue b8c68d70-d2db-e882-a561-ab24a6328b3e,
// plan not digitised) names departments without assigning this
// strip. East wall set back to pass the long ramp. Use and
// lights inferred. POX0441256, 1920, shows the
// gables behind the orchard pairs. Their heights in 1905 are open.
function eastYard(){
  const source='OS SP3510, plots 99–100. POX0441256, 1920'
  yardRoom('mill-yard-east',[-15489.16,-3823.35],[-15495.29,-3810.8],
    4.873,5.682,2.14,'wdwc',{source,wall:rubble,cover:slate,work:true,loft:3,ends:[1]})
  yardRoom('mill-yard-porch',[-15496.68,-3807.49],[-15492.67,-3805.52],
    3.541,3.587,1.869,'c',{source,wall:rubble,cover:slate,ends:[1]})
  yardRoom('mill-yard-leat',[-15489.2,-3832.81],[-15481.22,-3828.16],
    2.77,3.39,1.358,'wdw',{source,wall:rubble,cover:slate,work:true})
  path([[-15497.45,-3784.8],[-15494.32,-3793.67],[-15492.67,-3803.49],
    [-15499.41,-3807.58],[-15497.42,-3812.88],[-15490.74,-3823.78],
    [-15492.26,-3829.98],[-15486.41,-3826.86]],2.37,gravel)
  // Two detached service rooms behind the last orchard pair and
  // the separate house. The other outshuts belong to puckLane.
  yardRoom('mill-yard-wash',[-15457.14,-3795.48],[-15451.93,-3793.77],
    2.031,2.991,1.143,'wd',{source,wall:rubble,cover:slate,chimney:-1})
  yardRoom('mill-yard-99',[-15450.18,-3792.17],[-15447.19,-3791.16],
    3.62,3.218,1.34,'d',{source,wall:rubble,ends:[1]})
}

export function lowerMillStreet(){
  eastYard()
  millRow()
  riverside()
}
