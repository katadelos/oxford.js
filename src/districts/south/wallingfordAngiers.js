import {material} from '../../architecture/materials.js'
import {run,face,sides,pi,stack,brick,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {portals} from '../../architecture/portal.js'
import {parcel,lawn,path,gravel} from '../../landscape/cover.js'

// Angier's Almshouses, Reading Road c.1905. OS SU6089SE, NHLE 1284546.
// Walking in the Country, Almshouses of South Oxfordshire (March 2022),
// west view for the stepped gables, drip moulds and relief medallions.
// EA DSM minus DTM ridge ~8 m. Exclude the modern rear infill.
export function angiers(){
  const frame=run(9686.92,17453.5,9684.96,17471.48)
  const wall=material('render','#dfd7c2'),trim='#c6b99e',tile='#835240'
  const data={id:'wallingford/south/angiers',period:1905,depth:5.84,eaves:5.12,
    wall,roof:{rise:2.69,cover:tile},gableEnds:sides,
    source:'OS SU6089SE, NHLE 1284546, Walking in the Country March 2022',
    inferred:'Rear returns, original paint, cast-iron glazing pattern and garden wall'}
  const {front,rear,ends}=streetRange(data,frame)
  const paint=material('paint','#ded6bd')
  function light(f,x,y){
    f.opening({id:'light-'+x+'-'+y,x,y,width:1.86,height:1.44,kind:'casement',lights:3,rows:3,trim:paint})
    f.box(x,y+.849,.091,2.18,.116,.206,trim)
    for(const k of sides)f.box(x+k*1.029,y+.684,.088,.122,.28,.19,trim)
    for(const dx of [-.6,0,.6])for(const k of sides)
      f.beam(x+dx+k*.262,y+.277,-.046,x+dx,y+.651,-.046,.031,'#c9bc9e')
  }
  for(const x of [-6.79,-3.12,3.12,6.79])for(const y of [1.47,3.91])light(front,x,y)
  for(const y of [1.47,3.91])light(ends[1],0,y)
  front.course({y:.18,height:.52,depth:.17,material:material('ashlar','#968975')})
  for(const x of [-6.79,0,6.79]){
    const peak=crossGable(front,'gable-'+x,{x,width:x?4.45:4.1,eaves:5.12,rise:2.63,
      depth:2.91,z:.09,wall,cover:tile,coping:'#a99476'})
    if(x===0){
      peak.box(0,6.29,.035,1.17,1.24,.139,trim)
      peak.sign('1681',0,6.29,.113,.94,.53,'#cbbd9f','#615640')
    }else rose(peak,6.31)
  }
  function rose(f,y){
    f.cyl(0,y,.05,.32,.32,.105,trim,12,0,pi/2)
    for(let j=0;j<5;j++)f.ball(.155*Math.sin(j*pi*.4),y+.155*Math.cos(j*pi*.4),.127,.103,.109,.044,'#ae9c7f')
    f.ball(0,y,.143,.092,.092,.04,trim)
  }
  front.door({id:'plank',x:0,sill:gradedSill(front,0,1.17),width:1.17,height:2.15,kind:'boarded',paint:'#47352a'})
  const porch=crossGable(front,'porch',{x:0,z:2.06,width:2.88,eaves:2.47,rise:1.41,depth:2.1,wall,cover:tile})
  for(const k of sides){
    porch.box(k*1.062,.95,-1.03,.748,3.04,2.06,wall)
    porch.block(k*1.062,-1.03,.748,2.06)
    front.box(k*1.6,.82,.068,.69,.68,.083,'#695440')
    for(const y of [.615,1.016])front.box(k*1.6,y,.126,.69,.061,.051,'#322e28')
    stack(frame,k*4.59,7.63,-2.92,3,brick)
  }
  portals({stone:trim,trim})(porch,{id:'porch-arch',width:1.38,height:2.39,spring:1.7,depth:2.06})
  rose(porch,3.08)
  for(const x of [-2.42,2.42])light(rear,x,3.91)
  for(const k of sides){
    const r=face(frame,k*6.43,-10.25,pi)
    r.w=5
    const {front:f}=streetRange({...data,id:data.id+'-return-'+k,depth:4.41,roof:{rise:2.14,cover:tile}},r)
    for(const y of [1.47,3.91])light(f,0,y)
    stack(r,1.41,7.01,-2.21,2,brick)
  }
  parcel([[9683,17452],[9687,17453],[9685,17472],[9681,17471]],lawn)
  path([[9674,17461],[9685.95,17462.49]],1.37,gravel)
  for(const k of sides){
    const w=7.88,x=k*4.93
    frame.box(x,.25,4.44,w,1.32,.29,material('ashlar','#a39378'))
    frame.box(x,.95,4.44,w,.13,.39,trim)
    frame.obstacle(x,4.44,w,.32)
    frame.box(k*.99,.59,4.44,.44,1.86,.44,trim)
    frame.obstacle(k*.99,4.44,.44,.44)
  }
}
