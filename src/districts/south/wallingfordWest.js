import {parcel,path,gravel} from '../../landscape/cover.js'
import {ironwork} from '../../architecture/railings.js'
import {run,brick,trim,slate,stack,wall,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {industrialRange,industrialFlue} from '../../architecture/industrial.js'

// OS 25-inch SU6089SE, western block at pixel 1300,1370 of the 4096px
// Wallingford sheet. Retain the passage beside the school and the gap
// into the rear of the Church Lane ranges.
const red='#874638',wash='#e0d4bc',tile='#834d40',dark='#38463d'
const point=(x,y)=>[9000+(1300+x)*1500/4096,16500+(1370+y)*1500/4096]
function plot(id,[x,y,X,Y],depth,c){
  return {id:'wallingford/west/'+id,period:1905,source:'OS 25-inch SU6089SE',
    inferred:'Storey heights, fenestration, trades, finishes and yard roof divisions',
    from:point(x,y),to:point(X,Y),depth,wall:material(c===wash?'render':'brick',c)}
}

// The Kinecroft historical marker (HMDB 231275) describes the skyline
// before the brewery closed in 1928. Stack positions and heights inferred.
function brewery(){
  function works(id,ends,d,levels,bays,rise,hoist,doors=[0]){
    return industrialRange({...plot('brewery-'+id,ends,d,red),levels,bays,rise,
      hoist,doors,graded:true,segmental:1,rearSegmental:false,rearDoors:[],windowWidth:1.45})
  }
  // POX0032720 (1876), employees in front of a louvred upper
  // storey. The particular side of the works is uncertain.
  const {front}=works('north',[105,148,191,146],13.8,2,8,3.9,1,[5])
  for(const bay of [2,3,4,5,6]){
    const x=front.w*((bay+.5)/8-.5)
    for(let j=0;j<8;j++)front.box(x,4.12+j*.26,.12,1.69,.2,.19,dark,0,0,.28)
  }
  works('east',[192,171,191,146],4.9,2,2,1.8)
  works('west',[138,187,138,148],12.1,3,4,3.2)
  works('hall',[194,191,101,191],9.6,3,9,3.4,3,[1,7])
  works('south',[101,241,196,241],8.5,2,10,3.2,5,[0,2,8])
  works('stores',[99,273,201,286],6.1,1,9,2.23,undefined,[0,3,6])
  for(const [x,y,h,r] of [[95,215,27,1.36],[147,178,22,1.06]]){
    const s=run(...point(x-1,y),...point(x+1,y))
    s.block(0,0,2*r,2*r)
    s.box(0,1.91,0,2*r,5.6,2*r,red)
    s.cyl(0,(h+4)/2,0,r*.59,r,h-4,brick,12)
    for(const dy of [.11,.78])s.cyl(0,h-dy,0,r*.68,r*.69,.24,red,12)
    industrialFlue(s,h+.04,r*.45,12)
  }
}

function school(){
  function room(id,ends,d,h,r,n){
    const {front,rear,ends:g}=streetRange({...plot('school-'+id,ends,d,brick),
      eaves:h,roof:{rise:r,cover:tile},gableEnds:[-1,1]})
    for(const f of [front,rear]){
      for(let i=0;i<n;i++){
        const x=f.w*((i+.5)/n-.5)
        if(i===0&&f===front){
          f.door({id:'entry',x,width:1.29,height:2.55,sill:gradedSill(f,x,1.29),kind:'boarded',paint:dark})
          f.box(x,2.94,.19,1.82,.19,.59,trim)
        }else{
          f.opening({id:'light-'+i,kind:'segmental',x,y:h*.56,width:1.91,height:h*.59,lights:3,rows:5})
        }
      }
    }
    for(const side of [-1,1]){
      const end=g[side]
      end.opening({id:'gable',kind:'fan',x:0,y:h-.97,width:d*.55,height:h*.69,lights:4,rows:6})
    }
  }
  room('lane',[88,389,167,390],4.72,4.41,2.54,8)
  room('west',[88,318,87,376],4.61,4.87,2.26,6)
  room('east',[200,377,202,319],6.79,5.62,3.31,6)
}

function houses(id,ends,depth,h,r,c,n,doors){
  const {front:f,rear}=streetRange({...plot(id,ends,depth,c),eaves:h,roof:{rise:r,cover:c===wash?slate:tile}})
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    for(const side of [f,rear]){
      if(side===f&&doors.includes(i))
        f.door({id:'entry-'+i,x,width:1.02,height:2.18,sill:gradedSill(f,x,1.02),paint:dark})
      else side.opening({id:'lower-'+i,x,y:1.59,width:1.13,height:1.68,kind:'sash',lights:3})
      if(h>5)side.opening({id:'upper-'+i,x,y:h-1.24,width:1,height:1.49,kind:'sash',lights:2})
    }
  }
  for(const i of doors)stack(f,(i+.5-n/2)*f.w/n,h+r-.32,-depth/2,2,brick)
}

// Church Lane opens out onto the Kinecroft. The dotted OS paths
// fork here towards West Gate, the footbridge and the recreation ground.
// Ironwork and the school gate are inferred from the enclosure lines.
function kinecroft(){
  const mouth=point(43,419)
  path([[9495,17153.7],mouth,point(-55,379),point(-159,314),point(-236,309)],2.06)
  path([mouth,point(87,402),point(-22,241),point(-121,80),[9431,17017]],1.71)
  path([mouth,point(-44,508),[9464,17201]],1.49)
  parcel([point(43,410),point(85,407),point(87,389),point(170,390),
    point(201,377),point(201,400),point(43,427)],gravel)
  parcel([point(102,318),point(182,319),point(181,376),point(102,376)],gravel)
  wall(...point(88,317),...point(88,275),2,brick)
  wall(...point(88,304),...point(111,306),1.68,brick)
  wall(...point(102,318),...point(181,319),1.48,brick)
  // Leave a four metre opening into the yard beyond the schoolhouse.
  const rail=run(...point(167,390),...point(171,389))
  ironwork(rail,{x:-rail.w/2,width:rail.w,height:1.22,rails:[.18,1.12]})
  const corner=run(...point(183,386),...point(200,377))
  ironwork(corner,{x:-corner.w/2,width:corner.w,height:1.22,rails:[.18,1.12]})
  for(const [x,y] of [[171,389],[183,386]]){
    const pier=run(...point(x-1,y),...point(x+1,y))
    pier.box(0,.65,0,.49,1.96,.49,red)
    pier.box(0,1.64,0,.61,.15,.61,trim)
    pier.block(0,0,.49,.49)
  }
}

export function wallingfordWest(g){
  kinecroft()
  stJohns()
  brewery()
  school()
  houses('opposite-brewery',[216,139,218,254],7.51,5.75,2.73,brick,14,[1,5,8,12])
  houses('opposite-stores',[219,259,220,319],5.93,5.4,2.64,wash,7,[0,3,6])
  houses('lane-corner',[225,385,264,385],6.62,5.56,2.55,red,5,[0,4])
  houses('lane-middle',[264,385,319,385],7.28,6.21,2.76,wash,7,[1,5])
  houses('lane-east',[326,386,422,387],6.97,5.61,2.94,brick,12,[0,3,6,9])
  houses('court',[244,249,292,249],5.45,3.71,1.96,brick,5,[0,3])
  houses('court-return',[282,309,288,364],4.74,4.68,2.21,red,6,[2,4])
  houses('south-west',[115,427,46,436],9.08,5.4,2.84,red,9,[1,4,7])
  houses('south-middle',[174,419,115,427],6.35,5.32,2.61,wash,9,[2,5,8])
  houses('south-turn',[206,518,190,412],5.71,5.81,2.43,brick,14,[1,5,8,12])
  houses('south-return',[229,429,241,502],5.11,5.36,2.22,wash,9,[0,4,7])
  houses('south-yard',[248,520,290,517],5.52,3.74,2.12,brick,5,[1,4])
}

// OS 25-inch SU6089SE, crop at 960,2210. Only the diagonally hatched
// ranges east of the sheet join. The building labelled School is on
// the stippled sheet. Keep the passages through to the rampart open.
// Wallingford Conservation Area Appraisal (2018), pp.39–40: mirrored
// entrances, brick dressings and slate. Bay locations are conjectural.
function stJohns(){
  function row(id,x,y,X,Y,d,h,count,c,bays=false){
    const ends=[x-340,y+840,X-340,Y+840]
    const rise=Math.min(2.8,d*.38)
    const data=plot('johns-'+id,ends,d,c)
    data.source+='; Wallingford Conservation Area Appraisal (2018) pp.39–40'
    const {front:f,rear}=streetRange({...data,eaves:h,roof:{rise,cover:slate}})
    const w=f.w/count
    const buff='#c7ac80'
    f.box(0,2.97,.048,f.w,.16,.13,buff)
    for(let i=0;i<count;i++){
      const centre=(i+.5-count/2)*w,side=i%2?-1:1
      const u=centre+side*(w/2-.84),v=centre-side*.83
      f.door({id:'entry-'+i,x:u,width:.94,height:2.13,sill:gradedSill(f,u,.94),
        paint:side>0?dark:'#5a3025',fanlight:'square',fanHeight:.34})
      f.box(u,2.71,.19,1.45,.14,.49,buff)
      if(bays)f.bay({id:'bay-'+i,x:v,width:2.21,frontWidth:1.28,projection:.71,
        lights:2,height:1.59,y:1.57,base:-.41,top:2.63,surround:buff})
      else f.opening({id:'parlour-'+i,x:v,y:1.56,width:1.28,height:1.68,kind:'sash',lights:2})
      for(const [j,a] of [u,v].entries()){
        f.opening({id:'upper-'+i+'-'+j,x:a,y:h-1.24,width:j?1.12:.83,height:1.52,kind:'sash',lights:2})
        f.box(a,h-.37,.07,j?1.39:1.1,.19,.19,buff)
      }
      rear.opening({id:'rear-'+i,x:-v,y:h-1.27,width:1.12,height:1.44,kind:'casement',lights:2})
      if(i%2===0)stack(f,Math.min(f.w/2-.7,centre+w/2),h+rise-.29,-d/2,3,red)
    }
  }
  function back(id,x,y,X,Y,d,h,n){
    houses('johns-'+id,[x-340,y+840,X-340,Y+840],d,h,Math.min(2.45,d*.41),brick,n,[0])
  }
  // The first pair turns the corner; the narrower range beyond the
  // break is separated from the parallel cottages against the bank.
  row('bend',190,207,226.2,218.4,3.55,5.48,3,red)
  row('bend-east',228,219,272,225,3.9,5.51,3,brick)
  row('middle',277,226,326,230,3.67,5.37,4,red)
  row('end',326,230,376,233,4.51,5.86,3,brick)
  back('bank',215,195,273,200,5.16,5.23,7)
  back('bank-east',284,204,315,201,5.63,4.22,3)
  back('end-return',344,190,340,217.5,3.41,4.33,3)
  back('east-cottage',405,237,409,224,3.86,5.61,2)
  back('detached',455,244,462,220,7.11,5.82,3)
  // Croft Terrace, south of the iron foundry.
  row('croft',528,158,596,165,7.24,5.84,5,red,true)
  back('croft-end',602,133,600,165,6.63,5.68,4)
  back('foundry-shed',605,111,702,121,6.84,4.19,9)
  back('foundry-store',635,138,704,146,6.08,4.53,6)
  back('north-east',592,238,632,242,3.68,5.42,5)
  back('north-east-store',632,253,661,255,4.9,3.92,4)
  // South of the carriageway. Keep the open-sided yard and the gap
  // between the long west outbuilding and the south range.
  row('south',575,288,500,278,5.12,5.89,5,brick)
  back('yard-east',562,307,563,349,5.68,4.58,5)
  back('yard-south',579,351,520,354,6.53,4.74,6)
  back('yard-west',470,301,474,357,5.35,3.72,6)
  back('yard-store',498,360,480,362,3.77,3.61,2)
  back('lodge',663,298,648,296,4.31,5.38,2)
  back('house-wing',706,346,681,346,8.61,5.61,3)
}
