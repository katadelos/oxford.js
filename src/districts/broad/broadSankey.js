import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {crossGable} from '../../architecture/gable.js'
import {keyedSurround} from '../../architecture/hood.js'
import {arch,stack,slate,sides,iron} from '../../architecture/range.js'

// Oxford History, Broad Street south 26 & 27, 1901 and 1911 census.
// Both houses lost in 1964. April 2026 Street View kq9ExK71zGFm8i7b6zIb5A
// and sq6wR9jYZ-UwgAIeC2PhaQ locate only the adjoining college and corner.
const turl=[414.65,71.88],party=[426,69.12],exeter=[434.43,67.12]
const brick=material('brick','#974f39'),lime=material('render','#d1bd9c')
const pale='#decdb0',frame='#493329',wood='#3c3028',tile='#745044'
function plot(no,from,to,wall,depth,eaves,rise,cover,reference){
  return {id:'broad-street/'+no,period:1905,from,to,depth,eaves,wall,roof:{rise,cover},
    source:'OS 25-inch. Oxford History 26 & 27 Broad Street. '+reference,
    inferred:'Party division, heights, depth of bows, roof intersections, rear lights, colour and lettering.'}
}
function sash(f,id,x,y,w,h,lights=2,rows=3){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights,rows,trim:material('paint',wood)})
}

// The 1788 shop retains a domestic front with a hooded door under
// the second sash. POX0119375 (1880), POX0591122 (before 1929).
function parker(){
  const {front:f,rear}=mitredRange({...plot(27,exeter,party,lime,16.9,7.31,2.34,slate,
    'POX0119375 and POX0591122. James Parker & Co.'),
    leftBoundary:[437.39,77.98],rightBoundary:[428.76,80.8]})
  for(const [i,x] of [-3.17,-1.08,1.06,3.17].entries()){
    sash(f,'upper-'+i,x,5.18,1.14,2.06,3,4)
    sash(rear,'court-'+i,-x,5.18,1.06,1.81)
    if(i===1){
      f.door({id:'shop',x,width:1.19,height:2.41,sill:.12,kind:'glazed',
        paint:wood,trim:pale,fanlight:'round',fanHeight:.59})
      for(const k of sides){
        f.box(x+k*.753,1.41,.116,.193,2.94,.341,pale)
        f.box(x+k*.753,2.94,.191,.294,.241,.533,pale)
      }
      f.box(x,3.225,.216,2.04,.212,.62,pale)
      f.sign('JAMES PARKER & CO.',x,3.23,.54,1.92,.191,wood,pale)
    }else{
      sash(f,'books-'+i,x,1.91,1.22,2.35,3,4)
      f.box(x,.621,.055,1.49,.127,.258,pale)
    }
  }
  for(const y of [.38,6.85,7.26])f.course({y,z:.06,height:.163,depth:.296,material:pale})
  f.box(0,7.59,-.064,f.w,.568,.28,lime)
  f.box(0,7.916,0,f.w+.068,.113,.385,pale)
  stack(f,2.95,9.78,-8.42,3,brick)
}

// POX0591116 (before 1912), also Oxford History west.jpg. The
// half-timbered heads and both projecting bays belong to Symm's 1889
// surgeon's house. No shop case until Parker's expansion in 1937.
function sankey(){
  const h=10.32,d=17.64
  const {front:f,rear,ends}=streetRange({...plot(26,party,turl,brick,d,h,4.4,tile,
    'POX0591116, Barnett House POX0591107 & POX0591133, POX0062827 (1950s return). J. O. Sankey.'),gableEnds:[1]})
  const side=ends[1]
  for(const [i,x] of [-2.91,2.91].entries()){
    const width=i?5.61:5.23
    const attic=crossGable(f,'gable-'+i,{x,width,eaves:h,rise:i?3.61:3.25,
      depth:7.48,wall:lime,cover:tile,coping:frame,z:.094})
    for(const k of sides){
      for(let j=0;j<3;j++)
        attic.beam(k*(.765-j*.258)*width*.5,h+.114+j*.739,.044,0,h+1.219+j*.739,.044,.126,frame)
      attic.box(k*width*.4,h+.304,.038,.127,.608,.113,frame)
    }
    attic.box(0,h+1.47,.052,.142,2.91,.118,frame)
    attic.box(0,h+.095,.067,width,.196,.165,frame)
    const bay=f.bay({id:'oriel-'+i,x,width:4.41,frontWidth:2.35,projection:.744,
      base:3.57,top:10.265,lights:2,columns:1,rows:2,returnColumns:1,
      tiers:[{y:5.25,height:2.03},{y:8.63,height:1.88}],
      surround:frame,trim:pale,brackets:true,courses:[3.71,6.89,10.265]})
    for(const facet of bay){
      const n=facet===bay[0]?6:3
      for(let j=0;j<n;j++){
        const u=(facet.w-.19)*((j+.5)/n-.5)
        arch(facet,u,6.245,.146,-.242,.038,.038,pale)
      }
    }
    for(const y of [1.87,5.22,8.64])sash(rear,'rear-'+i+'-'+y,-x,y,1.43,1.85,3)
  }
  const x=-.46
  f.door({id:'surgery',x,width:1.51,height:2.32,paired:true,paint:'#34443e',trim:frame,
    fanlight:'round',fanHeight:.84,sill:.119})
  keyedSurround(f,{x,base:.09,width:1.61,spring:2.48,rise:.784,colour:pale})
  f.sign('J. O. SANKEY',x+1.141,1.69,.132,.49,.175,'#b59a56',iron)
  // POX0591107 shows a solid brick panel beneath the west oriel.
  for(let i=0;i<4;i++)f.box(2.91,3.427-i*.168,.083,3.92-i*.382,.169,.966-i*.173,brick)
  for(const [i,u] of [-4.72,-3.49,-2.26].entries())
    sash(f,'consulting-'+i,u,1.88,1,2.08)
  for(const b of [f,side])for(const y of [.47,3.27,5.94,7.13,8.49,10.06])
    b.course({y,height:y<1?.28:.116,z:.026,depth:.128,material:pale})

  // The Turl photograph shows the banded brick wall, deep stone
  // surrounds and a projecting upper sash. Southern bays estimated.
  for(const [i,u] of [-7.07,-5.53,-3.99,-.78,2.91,6.34].entries()){
    for(const [level,y] of [1.91,5.28,8.59].entries()){
      if(i<3&&level)continue
      sash(side,'turl-'+i+'-'+level,u,y,1.15,1.885)
      side.box(u,y+1.032,.073,1.42,.143,.267,pale)
    }
  }
  side.bay({id:'turl-bow',x:.99,width:2.28,frontWidth:1.32,projection:.496,base:4.09,
    top:9.899,lights:2,columns:1,rows:3,tiers:[{y:5.28,height:1.97},{y:8.59,height:1.84}],
    surround:frame,trim:pale,courses:[6.8],brackets:true})
  for(let i=-2;i<=2;i++)sash(side,'attic-'+i,i*1.035,11.564,.865,1.36)
  for(const y of [10.67,12.41])side.box(0,y,.039,y<11?13.6:7.48,.184,.185,frame)
  for(const k of sides){
    side.beam(k*7.71,10.43,.067,0,14.53,.067,.199,frame)
    side.beam(k*6.92,10.68,.065,k*3.46,12.39,.065,.143,frame)
    side.box(k*2.81,11.54,.07,.137,1.79,.187,frame)
  }
  stack(f,-3.38,14.84,-8.86,5,brick)
  stack(f,4.28,14.65,-8.83,3,brick)
}

export function broadSankey(){
  parker()
  sankey()
}
