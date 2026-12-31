import {face,run,sides,pi} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {border} from './beaumontBorders.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {divide,opening} from './beaumontGardens.js'

const brick=material('brick','#925744'),iron=material('iron','#30312b')
const clay=material('tile','#ad6041'),leaf='#53602f'
const clinker={colour:'#a2947e',height:0,priority:14}

// The two bright clumps on the Red Lion at left (POX0108327) sit
// just outside the lower rails. Keep the sash free to slide up past
// them. Planting colour and the shape of the small pots conjectural.
export function flowers(f,x,y,z,index){
  const g=retain(face(f,x,z),'window-garden')
  g.box(0,y,0,1.106,.042,.289,'#584333')
  for(const k of sides){
    g.box(k*.391,y-.027,0,.031,.027,.374,iron)
    g.beam(k*.391,y-.273,-z,k*.391,y-.029,.131,.015,iron)
    g.box(k*.391,y-.156,-z,.049,.308,.034,iron)
    g.ball(k*.391,y-.23,.021-z,.014,.014,.009,iron)
    g.box(k*.526,y+.092,0,.016,.171,.281,iron)
    g.box(k*.526,y+.092,.142,.024,.174,.023,iron)
  }
  for(const h of [.068,.174])g.box(0,y+h,.143,1.093,.013,.017,iron)
  for(let j=-2;j<=2;j++){
    const a=j*.203,b=y+.191,z=.016*Math.cos(j)
    g.cyl(a,y+.111,z,.089,.062,.181,clay,11)
    g.cyl(a,y+.183,z,.098,.097,.036,clay,11)
    g.cyl(a,y+.204,z,.087,.087,.008,'#392921',11)
    for(let i=0;i<7;i++){
      const angle=i*2.39+j*.176+index*.39
      const c=Math.cos(angle),s=Math.sin(angle)
      const h=b+.086+.15*(.5+.5*Math.sin(1.823*i+j*2.541+index))
      const u=a+.129*c,d=z+.139*s
      g.beam(a,b,z,u,h,d,.006,'#67703b')
      g.ball(u,h,d,.075,.031,.059,i%2?leaf:'#76834a')
      g.ball(a+.058*c,b+.092,z+.065*s,.061,.037,.072,'#42552f')
      if(i%2)continue
      g.beam(u,h,d,u+.01*c,h+.088,d,.004,leaf)
      for(let n=0;n<5;n++){
        const t=n*2*pi/5
        g.ball(u+.01*c+.024*Math.sin(t),h+.081+.017*Math.cos(t),d+.008*Math.cos(t),
          .024,.022,.02,j%2?'#a93825':index?'#e7c991':'#d75737')
      }
      g.ball(u+.01*c,h+.081,d+.018,.012,.014,.009,'#d79745')
    }
  }
}

// Lantern on the masonry return and ivy over the wall behind it.
// Minn, POX0102770 and 71 (July 1913). Retain the standing work,
// omit the brick walls still going up in the foreground.
function lamp(f,x){
  const g=retain(face(f,x,0),'bracket-lantern')
  g.box(0,2.533,.045,.139,.704,.08,iron)
  for(const y of [2.249,2.756])g.cyl(0,y,.098,.022,.022,.042,iron,6,0,pi/2)
  g.box(0,2.78,.443,.063,.046,.839,iron)
  g.beam(0,2.313,.059,0,2.778,.723,.03,iron)
  g.cyl(0,2.92,.76,.071,.048,.24,iron,8)
  g.cyl(0,3.296,.76,.266,.141,.538,{gas:'#dacaa9'},4)
  for(const k of sides)for(const a of [0,pi/2])
    g.beam(k*.144*Math.cos(a),3.027,.76+k*.144*Math.sin(a),
      k*.266*Math.cos(a),3.563,.76+k*.266*Math.sin(a),.022,iron)
  g.cyl(0,3.568,.76,.287,.287,.049,iron,4)
  g.cyl(0,3.683,.76,.068,.31,.211,iron,4)
  g.cyl(0,3.839,.76,.041,.059,.091,iron,10)
  g.ball(0,3.911,.76,.044,.067,.044,iron)
}
export function stableGate(){
  const f=run(179.7,40.02,182.25,39.25)
  f.box(0,.985,0,f.w,2.882,.443,brick)
  f.box(0,2.487,0,f.w,.15,.542,'#b29b79')
  f.obstacle(0,0,f.w,.443)
  const a=[182.25,39.25],b=[184.3,38.31]
  opening(a,b,2.551)
  f.box(.667,2.393,-.027,.514,1.052,.531,brick)
  f.box(.667,2.944,-.027,.612,.127,.602,'#b29b79')
  lamp(face(f,.667,.239),0)
}
export function lionCourt(s){
  parcel([[98.87,51.12],[130.75,49.25],[131.25,46.75],[140.15,45.83],[145.75,45.25],[148.25,46.75],
    [158.8,45.53],[167.45,44.08],[179.7,40.02],[191.45,35.42],[207.74,26.39],[222.91,21.27],
    [223.69,27.59],[208.43,32.39],[206.93,35.81],[184.82,44.1],[175.72,45.88],[165.36,49.32],
    [159.58,50.04],[151.09,50.95],[129.01,52.806],[100.5,56.12]],clinker)
  parcel([[107.2,61.08],[130.163,57.39],[134.36,70.577],[123.47,78.03],[109.29,77.9]],clinker)
  parcel([[133.369,56.702],[170.947,48.73],[173.399,57.914],[151.879,67.047],[135.799,72.431]],clinker)
  parcel([[183.24,50.041],[212.328,39.25],[229.81,81.587],[197.396,93.911],[183.25,70.593]],clinker)
  parcel([[125.11,99.981],[158.11,85.08],[173.212,93.763],[139.735,115.41]],clinker)
  parcel([[111.532,61.006],[119.87,59.994],[120.263,62.996],[114.636,64.435],[114.08,66.008],[110.024,66.433]],lawn)
  path([[125.27,51.55],[127.26,61.73],[129.11,69.08],[128.38,73.978],
    [123.48,75.473],[118.561,74.934],[117.805,66.732],[115.659,62.185]],1.68,gravel)
  // The Victoria Place footway meets the back lane between the
  // two theatre stores and the old front range. Remain north of the
  // cart doors until the width opens out by the store gable.
  parcel([[156.48,75.863],[163.07,68.021],[174.011,60.652],[184.306,59.487],
    [190.882,63.154],[188.099,81.604],[177.024,83.443],[163.29,85.325]],clinker)
  path([[186.14,82.1],[184.59,73.39],[183.28,65.83],[181.72,61.852],[176.264,63.284],
    [170.29,65.825],[165.78,68.271],[161.088,70.362],[157.54,74.12]],1.681)
  path([[186.14,82.1],[182.966,80.626],[172.324,81.716],[165.797,83.02],[163.28,85.11],
    [163.08,85.727],[161.56,86.72],[155.31,90.38],[154.33,91.63],[151.41,97.12]],1.426)
  path([[163.28,85.11],[161.03,78.684],[160.628,74.226],[157.54,74.12]],1.083)
  path([[151.41,97.12],[150.976,93.092],[145.301,95.581],[136.824,98.624]],1.08)
  path([[186.14,82.1],[187.022,78.92],[194.96,78.338],[196.61,78.857],[199.717,80.17],
    [211.381,78.037],[218.66,77.922],[225.443,75.985]],1.352)
  path([[187.022,78.92],[189.4,69.72],[188.697,58.54],[185.352,51.745]],1.64)
  path([[189.4,69.72],[193.879,68.307],[208.664,63.987],[214.469,60.291],[212.237,54.211]],1.229)
  path([[225.443,75.985],[226.054,74.308],[224.72,70.654]],1.221)
  path([[214.469,60.291],[217.756,61.335],[220.308,59.832]],1.147)
  path([[173.06,64.933],[179.723,63.389],[186.648,61.822],[188.697,58.54],
    [196.137,59.377],[212.237,54.211]],1.323)
  // The pale passage behind the steep roof of the Lion. A
  // service gap between the two short walls opens into the court.
  divide([[114.884,75.142],[117.01,74.238]],1.966,true)
  opening([117.01,74.238],[119.666,73.299],2.216)
  divide([[119.666,73.299],[122.012,72.734]],2.112,true)
  divide([[136.73,68.98],[137.24,69.26]],2.011)
  divide([[141.65,68.38],[142.15,68.22]],2.041)
  divide([[130.613,49.277],[131.25,46.75]],2.474)
  divide([[206.93,35.81],[209.512,35.608]],2.17)
  const a=run(109.85,66.49,110.31,75.44)
  lamp(a,-3.704)
  const b=run(113.523,60.07,124.203,59.15)
  ivy(b,[[.491,1.376,.047,1.792,1.173],[-.38,2.447,.042,1.048,1.223],
    [1.24,2.645,.027,.51,.544]])
  // The pairs of doors behind the segmental heads open onto
  // flags, not bare strips between two unlike yard surfaces.
  const porch=run(159.58,50.04,151.09,50.95)
  for(const x of [2.75,6.45])pavedApron(porch,x-porch.w/2-.604,-2.723,1.208,3.72,2,5,.039,.047)
  const rear=run(159.91,53.72,151.42,54.63)
  pavedApron(rear,-3.934,0,7.796,.886,9,2,.068,.047)
  path([[128.41,62.38],[132.621,60.172],[137.107,59.714],[143.293,58.763]],1.015)
  path([[117.805,66.732],[113.258,64.115],[108.516,64.397],[108.743,72.717]],1.086)
  path([[128.38,73.978],[132.302,71.881],[138.306,70.693],[143.471,69.994]],1.124)
  border(s,[119.749,61.098],[121.595,71.663],1,1.153)
  border(s,[114.873,74.662],[114.523,67.862],1,.977)
  border(s,[116.71,60.277],[119.311,60.052],1,.936)
  border(s,[111.361,60.951],[113.292,60.638],1,1.108)
  border(s,[129.551,60.069],[129.122,55.377],-1,.746)
  border(s,[142.802,57.746],[137.46,58.01],-1,1.141)
  border(s,[176.202,72.954],[180.281,71.92],1,.927)
  border(s,[186.873,73.547],[186.071,67.391],1,1.132)
  border(s,[195.574,79.353],[192.262,80.286],1,.803)
  border(s,[209.131,62.015],[202.473,63.99],-1,.762)
  border(s,[223.317,70.042],[216.984,71.852],1,.841)
  border(s,[193.114,54.92],[199.992,52.462],-1,.851)
  border(s,[148.862,61.612],[149.261,64.269],-1,.71)
  border(s,[160.499,57.397],[163.135,56.99],1,.934)
  border(s,[190.984,33.603],[188.766,34.391],-1,.717)
  // Keep the paved yards lean. The green is largely concentrated in
  // the long house plots north of the lane on the 1900 OS.
  for(const [x,z,h,species] of [[114.277,62.418,4.297,'holly'],[142.742,60.161,3.664,'orchard'],
    [170.477,54.86,5.136,'maple'],[212.372,59.529,4.076,'yew'],[222.54,66.018,5.269,'lime'],[186.983,70.541,3.971,'holly'],[151.469,59.395,3.873,'orchard'],[196.96,68.571,3.914,'yew'],[131.443,63.33,3.714,'orchard']]){
    standard(s,x,z,h,species,{spread:.673})
    for(const angle of [0,.83,2.36,4.67,5.15])shrub(s,x+.49*Math.sin(angle),z+.52*Math.cos(angle),.8+.26*Math.sin(angle))
  }
}
