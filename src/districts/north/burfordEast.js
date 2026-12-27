import {Color} from 'three'
import {row,plot,entry,label,light,oval,archHead,fabric} from './burfordStreetsPlots.js'
import {face,wall,pediment,gradedSill,stack,oak,pi,trim,iron,sides} from '../../architecture/range.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {crossGable} from '../../architecture/gable.js'
import {honey,rubble,ashlar,ochre,wash,stoneRoof} from './burfordStone.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {broadleaf,standard} from '../../landscape/trees.js'

const stone=new Color(ashlar),dress=new Color(trim)
function edging(f,path){
  const draw=mouldings(f,380)
  section(path,[[0,-.013],[0,.071],[.031,.098],[.054,.098],[.068,.067],[.137,.067],[.137,-.023]],
    (...p)=>draw(dress,...p))
}

// Gretton pl.XII and POX0594441 looking east. The view from the
// cottages first catches the crenellated chimney above the return.
function greatHouse(){
  const source='Gretton 1920 pl.XII, Jourdain 1922 p.85, POX0594441, NHLE 1266237'
  const {front:f,rear,left,right}=plot('witney/great-house',[-25704.76,-5643.614,-25721.81,-5650.16],
    14.76,9.74,3.16,ashlar,{source,hip:true,
      inferred:'Basement levels, rear room divisions, vase profiles and entrance leaf'})
  const pitch=2.509
  for(const side of [f,rear,left,right]){
    for(const y of [1.009,7.728,9.277])side.moulding({y,colour:ashlar,mitres:[1,1],
      profile:[[0,-.123],[.118,-.123],[.128,-.058],[.184,-.026],[.184,.065],[0,.102]]})
    for(const k of sides)for(let j=0;j<19;j++){
      const w=j%2?.436:.69
      side.box(k*(side.w-w)/2,.313+j*.476,.018,w,.414,.095,fabric(ashlar))
    }
    const n=side===f||side===rear?14:11
    side.box(0,9.961,-.038,side.w,.732,.372,ashlar)
    for(let i=0;i<=n;i++){
      const x=(side.w-.59)*(i/n-.5)
      side.box(x,10.437,-.05,.622,.323,.357,ashlar)
      if((i%2===0&&side===f&&Math.abs(x)>2.69)||(i===0&&side===rear)){
        revolve(side,stone,[[10.587,.159],[10.672,.159],[10.711,.081],[10.869,.171],
          [10.974,.145],[11.029,.078],[11.085,.132]],{x,z:-.049,steps:10})
        if(i%4===0)side.cyl(x,11.19,-.049,.025,.119,.241,trim,7)
      }
    }
    side.box(0,9.528,.079,side.w+.394,.216,.349,trim)
  }
  const sill=gradedSill(f,0,1.49,.676)
  f.door({id:'entrance',width:1.49,height:2.783,sill,paint:oak})
  for(let j=0;j<4;j++){
    const radius=1.697-.169*j,depth=1.469-.268*j,y=sill-(3-j)*.166
    const plan=Array.from({length:15},(_,i)=>[radius*Math.cos(i*pi/14),depth*Math.sin(i*pi/14)])
    loft(f,stone,[j?y-.172:y-.689,y].map(h=>plan.map(([x,z])=>[x,h,z])),{caps:true,smooth:false})
  }
  for(let i=-3;i<=3;i++){
    const x=i*pitch
    if(i)oval(f,'cellar-'+i,x,.548,.781,.596)
    oval(f,'attic-'+i,x,8.472,1.076,1.076,i%2?24:8)
    for(const [id,y,h] of [['hall',2.383,2.236],['upper',6.011,2.244]]){
      const door=!i&&id==='hall',w=door?1.506:1.166
      if(!door)light(f,id+'-'+i,x,y,w,h,2,0,'sash',{rows:2})
      const head=door?sill+2.798:y+h/2,base=door?sill:y-h/2
      edging(f,[[x-w/2,base],[x-w/2,head],[x+w/2,head],[x+w/2,base]])
      f.box(x,head+.196,.046,w+.269,.166,.226,ashlar)
      if(id==='upper'||door){
        if(i%2===0)edging(f,archPath(x,head+.306,w*.707,.331,false))
        else pediment(f,x,head+.283,w+.336,.313)
        f.box(x,head+.292,.112,w+.532,.084,.275,trim)
      }else f.box(x,head+.322,.111,w+.547,.139,.321,trim)
    }
  }
  pediment(f,0,9.766,4.538,1.062)
  f.cyl(0,10.133,.267,.193,.193,.136,iron,12,0,pi/2)
  for(let j=0;j<8;j++)f.ball(.274*Math.cos(j*pi/4),10.133+.274*Math.sin(j*pi/4),.267,.102,.102,.096,trim)
  for(const side of [left,right]){
    for(const k of sides)oval(side,'end-'+k,k*5.827,8.494,1.03,.934)
    side.box(0,10.699,-1.263,3.131,4.899,2.941,fabric(ashlar))
    for(const h of [10.694,12.875])side.box(0,h,-1.26,3.478,.206,3.221,trim)
    for(const u of [-1.32,0,1.32])for(const v of [-2.43,-1.266,-.093])
      side.box(u,13.281,v,.593,.359,.57,ashlar)
    side.cyl(0,13.557,-1.266,.14,.167,.628,'#765d49',10)
  }
  for(const x of [-6.773,-3.393,0,3.393,6.773])for(const y of [2.543,6.084])
    light(rear,'garden-'+x+'-'+y,x,y,1.212,2.079,2,0,'sash')
  const {front:annex}=plot('witney/great-house/wing',[-25696.782,-5640.552,-25704.76,-5643.614],
    8.361,6.451,3.27,honey,{source})
  for(const x of [-2.489,.397]){
    light(annex,'upper-'+x,x,4.614,1.969,1.769,3)
    label(annex,x,5.661,2.455)
    light(annex,'lower-'+x,x,1.976,1.542,1.732,3,0,x<0?'square':'sash')
  }
  entry(annex,'side-door',2.841,1.121,2.38,oak,'panelled')
}

// NHLE 1266442. The windows belong to the burial ground, not the
// street. No 1981 extension or rooflights. Keep the half hips well
// above the little loft sashes and a clear walk down the west wall.
function meetingHouse(){
  const {front:f,rear,left,right}=plot('witney/meeting-house',[-25765.4,-5672.43,-25755.61,-5670.2],
    9.246,5.653,0,rubble,{hip:true,source:'OS SP2512 Meeting House, NHLE 1266442',
      inferred:'Half-hip angle and burial wall breaks'})
  const a=f.w/2,b=4.623,y=5.726,h=7.773,t=9.074
  const c=b*(t-h)/(t-y)
  const L=[-a+1.198,t,-b],R=[a-1.198,t,-b],faces=[]
  for(const k of sides){
    const z=-b+k*b,v=-b+k*c
    faces.push([[-a,y,z],[a,y,z],[a,h,v],R,L,[-a,h,v]])
    const end=k<0?left:right
    end.box(0,6.762,-.164,c*2,2.118,.328,fabric(rubble))
    const g=end.elevation('loft',face(end,0,.163),{width:c*2,base:y,top:h,skin:true})
    light(g,'loft-light',0,6.626,.942,1.253,3,0,'sash')
    for(const j of sides){
      const edge=[[j*c,y],[j*b,y],[j*c,h]]
      loft(end,new Color(rubble),[-.28,0].map(u=>edge.map(([x,v])=>[x,v,u])),{caps:true,smooth:false})
    }
    faces.push([[a*k,h,-b-c],[a*k,h,-b+c],k<0?L:R])
  }
  roofPlanes(f,{faces,colour:stoneRoof,thickness:.078})
  light(left,'west',0,3.334,1.799,2.774,3,0,'sash',{rows:6})
  right.box(0,3.338,.027,1.841,2.73,.09,fabric(honey))
  for(const x of [-2.976,2.976])light(rear,'meeting-'+x,x,2.73,1.941,3.384,4,0,'sash',{rows:6})
  const head=entry(rear,'entry',0,1.378,2.582)
  for(const y of [head-.394,head-2.111])rear.box(-.203,y,.023,.983,.078,.067,iron)
  edging(rear,[[-.729,head-2.582],[-.729,head],[.729,head],[.729,head-2.582]])
  wall(-25766.73,-5672.691,-25778.162,-5674.932,1.659,rubble)
  path([[-25765.86,-5670.56],[-25767.636,-5678.738],[-25766.652,-5684.635],[-25758.156,-5681.556]],1.216)
}

// Jourdain p.87, one gable with a broad attic casement and the
// other narrow, both jettied in front of the old main wall.
function witneyCottage(){
  const {front:f,rear}=plot('witney/gabled-cottage',[-25730.71,-5653.08,-25740.81,-5655.14],
    6.78,4.568,3.127,wash,{source:'Jourdain, Architectural Review 1922 p.87, POX0594441',
      inferred:'Identification within the row, rear window positions'})
  for(const [x,w,n,r] of [[-1.419,4.222,3,2.821],[2.473,3.333,2,2.569]]){
    const top=4.879
    const g=crossGable(f,'jetty-'+n,{x,width:w,z:.387,eaves:top,rise:r,base:3.126,
      wall:fabric(wash),cover:stoneRoof,depth:3.696})
    light(g,'upper',0,3.951,n===3?2.576:1.781,1.41,n,0,'casement')
    g.box(0,3.072,-.198,w,.198,.567,oak)
    for(const k of sides)g.box(k*(w/2-.08),4.004,-.263,.164,1.796,.495,fabric(wash))
  }
  light(f,'lower',-3.505,1.532,1.207,1.397,2,0,'sash')
  entry(f,'door',-.646,1.111,2.137)
  f.bay({id:'stall',x:2.376,width:2.359,frontWidth:2.098,projection:.407,base:.476,top:2.227,
    lights:4,returnLights:1,joinery:'casement',rows:3,y:1.456,height:1.199,trim:oak,surround:oak})
  entry(rear,'yard',.594)
  stack(f,2.935,7.607,-2.902,2,ashlar)
}

// Baptist chapel after its 1886 repairs. NHLE 1266238.
function baptist(){
  const {front:f,ends}=plot('baptist',[-25653.16,-5622.69,-25664.89,-5627.88],
    7.13,6.03,2.49,rubble,{source:'OS SP2512, NHLE 1266238',gableEnds:[-1]})
  const east=ends[-1]
  const archedLight=(side,x,y,r,h)=>{
    light(side,'light-'+x,x,y+(h+r)/2,2*r,h+r,3,0,'segmental',{rise:r,rows:9})
    edging(side,[[x-r,y],...archPath(x,y+h,r,r,false),[x+r,y]])
  }
  for(const i of [-1.5,-.5,.5,1.5])archedLight(f,i*3.16,1.59,.73,2.69)
  const head=entry(east,'chapel',0,1.798,2.568,oak,'panelled')
  east.box(0,head+.287,.488,2.54,.193,1.12,trim)
  for(const k of sides){
    archedLight(east,k*2.21,1.57,.55,2.68)
    east.beam(k*.82,head-.336,.14,k*.82,head+.231,.92,.12,ashlar)
  }
  archedLight(east,0,3.61,.678,1.43)
  row('baptist/vestry',25658.41,5616.74,25664.09,5600.13,[[5600.13,4.64,3.09,1.83,'sdss',rubble,'','']])
  for(const k of sides){
    const x=k*1.59
    east.box(-2.81,1.12,4.31+x,.52,2.71,.52,ashlar,pi/4)
    east.cyl(-2.81,2.77,4.31+x,.11,.51,.66,trim,4)
    east.obstacle(-2.81,4.31+x,.59,.59)
  }
  path([[-25650,-5625],[-25651,-5617],[-25659,-5598],[-25669,-5566]],1.53)
  parcel([[-25651,-5618],[-25640,-5613],[-25659,-5551],[-25669,-5555]],lawn)
}

function street(){
  // North side, including the meeting room and the corner of
  // Guildenford. Retain small passages to the adjoining plots.
  row('witney/corner',25829.7,5677.26,25810.52,5676.81,[[5677.04,5.81,5.69,2.84,'cdm',honey,'','cc'],
    [5676.81,5.69,4.53,2.76,'gdc',rubble,'attic','cc']])
  row('witney/row',25809.91,5676.79,25799.58,5677.68,[[5677.68,7.56,5.11,2.81,'cdm',rubble,'','cc']])
  row('witney/shops',25798.82,5677.88,25781.53,5675.55,[
    [5676.75,9.19,5.88,3.32,'mmm',ochre,'single','mm'],
    [5675.55,6.59,5.07,2.95,'dcm',rubble,'attic','cc']])
  meetingHouse()
  row('witney/north',25755.61,5670.2,25725.61,5663.37,[
    [5668.28,10.39,5.8,3.08,'sds',ashlar,'','sss'],
    [5666.44,7.34,5.09,2.97,'mdc',rubble,'attic','cc'],
    [5665.19,6.62,4.39,2.76,'cd',wash,'','cc'],
    [5663.37,6.91,4.89,2.74,'cdc',ochre,'','cm']])
  row('witney/chapel-row',25714.38,5660.89,25655.86,5637.08,[
    [5656.84,9.52,5.37,3.12,'mdm',rubble,'','mc'],
    [5653.67,12.4,5.11,3.18,'ccdc',ochre,'attic','cc'],
    [5649.14,10.29,6.17,3.04,'msdm',honey,'gable','mm'],
    [5645.44,9.97,4.98,2.83,'cdm',rubble,'','cc'],
    [5642.21,6.18,4.13,2.77,'cdc',wash,'','cc'],
    [5639.98,6.31,5.07,2.6,'dc',honey,'','cc'],
    [5637.08,6.82,4.64,2.97,'mdc',rubble,'attic','mc']])
  row('witney/leather-alley',25655.56,5636.98,25621.18,5620.22,[
    [5632.68,6.91,5.04,2.89,'dmc',rubble,'','cc'],
    [5628.01,7.36,5.39,2.41,'sds',ashlar,'slate','sss'],
    [5624.68,7.19,4.7,2.34,'cd',ochre,'','cc'],
    [5620.22,6.52,4.32,2.82,'ccdc',rubble,'attic','cm']])
  // South side. The medieval Bull Cottage range is still stabling
  // (NHLE 1225698). Nos.14 and its neighbours predate the removal
  // of the arch in Gretton pl.I. Its original position is uncertain.
  row('witney/bull',25799.21,5665.74,25834.52,5666.73,[
    [5666.08,5.31,3.26,2.32,'gccg',rubble,'',''],
    [5666.43,4.58,3.24,2.04,'cgg',honey,'',''],
    [5666.73,4.91,3.48,2.24,'cgdc',rubble,'','']])
  row('witney/court',25783.91,5663.95,25793.83,5665.37,[[5665.37,6.15,3.86,2.71,'gdc',rubble,'attic','c']])
  witneyCottage()
  row('witney/south',25740.81,5655.14,25783.81,5663.91,[
    [5657.29,6.96,5.13,3.13,'cdcd',rubble,'','mcc'],
    [5659.76,8.33,5.64,3.36,'dmsm',ochre,'attic','mcc'],
    [5662.09,9.62,5.78,3.31,'sdsd',ashlar,'','sss'],
    [5663.91,8.31,4.29,3.02,'cdc',rubble,'','cc']])
  row('witney/stable',25776.4,5652.64,25777.47,5644.7,[[5644.7,4.84,4.14,2.01,'cggc',rubble,'','cc']])
  row('witney/wing',25760.72,5649.1,25762.7,5643.05,[[5643.05,5.41,4.38,2.84,'ccdc',rubble,'','cc']])
  row('witney/yard',25756.18,5648.3,25753.81,5641.94,[[5641.94,5.21,4.67,2.28,'gcg',honey,'','cc']])
  row('witney/washhouses',25779.03,5636.53,25744.85,5630.5,[[5633.31,5.61,3.94,2.29,'ccgd',rubble,'',''],
    [5630.5,5.74,4.25,2.36,'ggcgc',rubble,'','cc']])
  greatHouse()
  row('witney/chapel-cottages',25673.66,5631.2,25688.74,5637.03,[[5637.03,5.86,4.31,2.61,'cdcc',ochre,'','mcc']])
  baptist()
}

function guildenford(){
  // NHLE 1223723, Nos.1–2 with gabled dormers, and the cottage
  // ranges facing Castle's Almshouses across the wider northern bend.
  row('guildenford/pair',25717.71,5681.15,25712.82,5694.76,[
    [5687.8,6.7,4.5,2.68,'cd',rubble,'attic','cc'],
    [5694.76,6.52,4.56,2.83,'dc',honey,'attic','cc']])
  row('guildenford/west',25712.72,5694.86,25705.18,5715.21,[[5705.1,6.76,4.32,2.78,'dcm',rubble,'','mc'],
    [5715.21,6.62,4.73,2.86,'cdc',ochre,'','cc']])
  row('guildenford/bend',25699.3,5722.25,25675.17,5763.62,[
    [5732.11,6.46,4.81,2.71,'cdcd',honey,'','ccc'],
    [5745.13,5.92,5.08,2.77,'ccddcm',rubble,'','cmcc'],
    [5754.36,6.63,5.22,2.7,'cdcd',wash,'','mcc'],
    [5763.62,6.16,4.97,2.73,'mcd',honey,'','ccc']])
  row('guildenford/east',25706.63,5687.36,25711.91,5671.15,[[5678.72,6.28,4.8,2.74,'cdm',rubble,'','cc'],
    [5671.15,6.02,5.26,2.69,'dcm',honey,'attic','mc']])
  row('guildenford/castle',25665.72,5730.16,25675.23,5705.86,[[5718.1,5.23,4.14,2.41,'dcdc',rubble,'','cc'],
    [5705.86,5.17,4.22,2.37,'cdcd',rubble,'','cc']])
  row('guildenford/houses',25654.61,5744.14,25659.86,5733.51,[[5733.51,8.04,4.75,2.71,'mddm',honey,'','cc']])
  path([[-25682,-5740],[-25672,-5735],[-25669,-5722]],1.49)
  row('guildenford/store',25710.83,5790.33,25728.6,5800.39,[[5800.39,5.64,4.12,2.63,'gcgcd',rubble,'','cc']])
  row('guildenford/cottage',25702.51,5785.52,25710.5,5790.16,[[5790.16,9.71,5.02,2.73,'mdc',ochre,'','cc']])
  row('guildenford/gates',25662.61,5790.59,25651.96,5784.94,[[5784.94,9.47,4.81,3.21,'cdc',honey,'','cc']])
}

function east(g){
  // Tannery yards and the mill stables, before conversion. NHLE
  // 1225592 for the gables, oculus, loft doors and mounting block.
  row('tannery/west',25566.91,5590.83,25545.46,5630.94,[
    [5604.48,4.75,3.62,2.23,'ccgd',rubble,'',''],
    [5619.72,6.28,4.81,2.49,'ggccc',rubble,'','ccc'],
    [5630.94,5.09,4.34,2.24,'gdc',honey,'','cc']])
  row('tannery/east',25523.75,5609.34,25510.17,5600.06,[[5600.06,6.88,4.01,2.94,'ggcd',rubble,'','cc']])
  row('tannery/south',25548.23,5599.21,25528.47,5587.41,[[5587.41,5.66,3.43,2.76,'cggcc',ochre,'','']])
  row('mill/house',25497.27,5558.18,25476.69,5547.05,[[5554.39,7.64,4.07,2.71,'cgc',rubble,'','cc'],
    [5547.05,10.94,5.67,3.11,'sps',ashlar,'slate parapet','sss']])
  const {front:f}=plot('mill/coach-house',[-25462.21,-5529.06,-25448.41,-5520.25],8.42,4.47,3.12,rubble,
    {source:'SP2512 and NHLE 1225592',inferred:'Pre-conversion boarding and pent lobby'})
  for(const k of sides){
    const x=k*5.34,w=5.618
    const g=crossGable(f,'loft-'+k,{x,width:w,z:1.271,eaves:4.47,rise:3.217,depth:5.468,
      base:-1.31,wall:fabric(rubble),cover:stoneRoof})
    f.box(x,1.572,.559,w,5.796,1.118,fabric(rubble))
    f.block(x,.636,w,1.271)
    g.door({id:'loft',x:0,width:1.481,height:1.71,paint:oak,sill:3.218,kind:'boarded',paired:true})
    for(const y of [3.516,4.654])g.box(0,y,.019,1.341,.062,.051,iron)
    g.ball(0,7.944,.046,.141,.183,.141,trim)
    if(k<0){
      oval(g,'oculus',0,5.987,.957,.957)
      light(g,'stable',0,1.524,2.349,1.729,3,1,'segmental',{rise:.347})
    }else for(const j of sides){
      const head=entry(g,'cart-'+j,j*1.249,1.963,2.653)
      archHead(g,j*1.249,head,1.963,.611)
    }
  }
  entry(f,'lobby',-1.213,1.215,2.279)
  f.box(0,3.076,.712,5.28,.157,1.723,stoneRoof,0,0,.414)
  for(let i=0;i<3;i++)f.box(2.33+i*.31,.129*i-.13,1.709,.33,.89+i*.19,.76,ashlar)
  f.obstacle(2.644,1.709,.971,.76)
  for(const [a,b,A,B,d] of [[25448,5530,25429,5562,5.92],[25432,5564,25424,5559,6.32],
    [25467,5542,25451,5569,6.97],[25457,5573,25448,5589,7.72],[25448,5594,25430,5594.6,5.62]])
    row('mill/fold-'+a+'-'+b,a,b,A,B,B-b>24?[[b+(B-b)*.43,d,4.61,2.64,'gcc',rubble,'','cc'],[B,d,4.39,2.78,'gcdcg',rubble,'','ccc']]:[[B,d,4.6,2.78,'ggccg',rubble,'','ccc']])
  path([[-25468,-5519],[-25453,-5547],[-25440,-5572]],3.19)
  for(const [a,b,h] of [[-25525,-5581,9],[-25510,-5575,8.8],[-25497,-5566,7.9],
    [-25681,-5800,6.2],[-25669,-5790,7],[-25643,-5805,6.6]])
    broadleaf(g,a,b,h,true)
}

function swan(g){
  // Back lane, orchards and Lease Farm. SP2511. Rows deliberately
  // broken at the cottage gardens and across the three field gates.
  row('swan/west',25823.16,5548.32,25861.38,5564.55,[
    [5554.17,7.67,4.47,2.68,'cggc',rubble,'','cc'],
    [5564.55,6.59,3.98,2.47,'ccdgccg',honey,'','ccc']])
  row('swan/lodge',25765.07,5547.45,25752.83,5545.08,[[5545.08,7.12,4.67,2.58,'cdm',rubble,'','cc']])
  row('swan/cottages',25660.91,5522.79,25703.68,5528.27,[
    [5524.13,5.35,4.19,2.46,'dcdc',rubble,'','cc'],
    [5525.61,5.59,4.67,2.64,'cddc',honey,'','ccc'],
    [5526.89,5.68,4.82,2.72,'cdc',ochre,'','cc'],
    [5528.27,4.92,3.81,2.28,'gcd',rubble,'','']])
  row('swan/wing',25703,5521.3,25705.66,5509.81,[[5509.81,7.19,4.44,2.69,'cdm',rubble,'','mc']])
  row('lease/west',25770.4,5440.21,25772.07,5430.4,[[5430.4,10.42,4.75,3.18,'mdc',rubble,'','mm']])
  row('lease/house',25760.97,5429.18,25740.4,5424.22,[[5424.22,7.94,5.06,3.09,'mdmcc',honey,'','cmc']])
  row('lease/barn',25754.82,5449.73,25731.24,5446.82,[[5446.82,4.31,3.39,2.04,'ggccdg',rubble,'','']])
  path([[-25777,-5446],[-25752,-5441],[-25739,-5435]],2.69)
  for(let i=0;i<17;i++)for(let j=0;j<5;j++){
    if(j<3&&i>2&&i<9)continue
    const a=-25750+i*18.44-j*2.41,b=-5528+i*3.14+j*16.3
    if(b< -5507+(a+25750)*.21&&a> -25602)continue
    standard(g,a,b,4.47+(i*7+j)%5*.43,'orchard',{spread:.7})
  }
}

export function burfordEast(g){
  street()
  guildenford()
  east(g)
  swan(g)
}
