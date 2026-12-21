import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {run,face,stack,pi,sides} from '../../architecture/range.js'
import {projection,stoneLight,streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {ironwork} from '../../architecture/railings.js'
import {ivy} from '../../landscape/shoots.js'

// Minn, POX0101368, 13 September 1904, looking along the north side.
// Oxford History /broad/buildings/north/54.html, 54_kettle.jpg and
// the 1834 engraving. Street View lzHgseEX-zb7Xr-nb3g9qg, April 2026.
// The west elevation steps back around the court on the 25-inch sheet.
const source='Minn POX0101368, 1904. Street View lzHgseEX-zb7Xr-nb3g9qg (April 2026). '
const stone=material('rubble','#b5a084'),dress=material('ashlar','#cbb38e')
const slate=material('slate','#675e56'),coping='#ae9571',trim='#d6be96'
const west=[446.52,34.47],party=[458.72,32.83],pub=[465.16,31.82]

function light(f,id,x,y,width,height,lights){
  stoneLight(f,id,x,y,width,height,lights,0,{trim:dress})
  hoodMould(f,{x,spring:y+height/2+.134,radius:width/2+.2,drop:.21,colour:coping})
}

function peak(f,id,x,width,h,rise,depth,wall){
  const g=crossGable(f,id,{x,width,eaves:h,rise,depth,wall,cover:slate,coping})
  const crown=h+rise
  g.box(0,crown+.155,0,.226,.258,.237,coping)
  g.box(0,crown+.283,0,.32,.087,.33,trim)
  g.cyl(0,crown+.39,0,.088,.147,.17,coping,6)
}

function court(f,n,h,depth){
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2)
    peak(f,'gable-'+i,x,w,h,2.47,depth,stone)
    light(f,'attic-'+i,x,h-1.026,1.89,1.41,3)
    light(f,'rooms-'+i,x,5.26,1.81,1.836,3)
    if(!i)f.door({id:'door',x,width:1.24,height:2.41,trim})
    else light(f,'ground-'+i,x,1.78,1.61,1.97,2)
    if(i){
      f.cyl(x-w/2,h/2,.16,.059,.059,h,'#544e47',8)
      f.box(x-w/2,h-.18,.15,.277,.36,.25,'#544e47')
    }
  }
}

function hall(){
  const s=run(...west,...party),w=s.w,d=7.78,h=10.04,v=w/3,p=1.18
  const b=building(s,{id:'broad-street/54',period:1905,width:w,depth:d,eaves:h,wall:stone,
    source:source+'Oxford History 54_kettle.jpg and 1834 engraving. POX0563743 for court windows.',
    inferred:'Heights scaled by frontage, west opening positions, valley intersections, door panels, ivy extent and chimney profiles.',
    outline:[[-w/2,0],[-v/2,0],[-v/2,p],[v/2,p],[v/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(a=>s.survey(...a))})
  const t=facingDepth
  s.block(0,-d/2,w,d)
  s.block(0,p/2,v,p)
  s.box(t/2,(h-1)/2,-d/2,w-t,h+1,d-2*t,stone)
  const front=b.elevation('street',s,{base:-1,skin:true})
  const centre=projection(b,'porch',face(s,0,p),{width:v,base:-1,top:h+.46,depth:p,wall:dress})
  s.box(0,h+.23,-d/2,v,.46,d,dress)
  centre.door({id:'oak',width:1.66,height:2.49,paired:true,paint:'#412e25',trim:coping,sill:.14})
  hoodMould(centre,{spring:2.4,radius:.891,rise:.28,drop:2.34,colour:coping})
  hoodMould(centre,{spring:3.01,radius:1.31,drop:.71,thickness:.197,colour:trim})
  for(const i of [-1,0,1]){
    const f=i?front:centre,x=v*i,top=i?h:h+.46,r=i?2.64:2.76
    peak(f,'peak-'+i,x,v,top,r,i?d:d+p,i===-1?stone:dress)
    s.gable(x,top,-d+.08,.16,r,v,stone,pi/2)
    f.box(x,top+.89,.018,.57,.55,.079,coping)
    f.box(x,top+.89,.061,.46,.437,.018,dress)
    if(i){
      f.opening({id:'ground-'+i,x,y:1.94,width:1.98,height:2.14,kind:'sash',lights:4,rows:4})
      hoodMould(f,{x,spring:3.14,radius:1.181,drop:.23,colour:coping})
      ironwork(f,{x:x-v/2,z:p-.084,width:v,height:1.44,rails:[.18,1.24]})
      f.box(x,.064,p-.084,v,.202,.24,coping)
    }
    light(f,'first-'+i,x,i?5.29:5.57,2.08,2.32,3)
    light(f,'upper-'+i,x,top-1.086,2.06,1.49,3)
  }
  // Exposed west end. Two gables in front of the three on the return.
  const end=b.elevation('west',face(s,-w/2,-d/2,-pi/2),{width:d,base:-1,skin:true})
  court(end,2,h,2.04)
  const rear=b.elevation('rear',face(s,0,-d,pi),{base:-1,skin:true})
  for(const y of [1.78,5.23,8.86])light(rear,'stair-'+y,3.76,y,1.49,1.83,2)
  stack(s,-2.33,12.26,-4.94,3,stone)
  stack(s,2.21,12.28,-5.64,3,stone)
  ivy(front,[[5.64,5.22,.15,.43,4.91],[3.04,7.43,.22,.76,2.27],[4.48,6.97,.21,1.23,.59],
    [-2.61,3.37,.15,.49,3.03],[-4.55,4.07,.18,1.06,.48]])
  ivy(centre,[[-1.58,4.42,.19,.34,2.46],[1.64,6.63,.17,.39,3.58]])
  ivy(end,[[3.39,2.55,.16,.57,2.29],[1.03,3.64,.19,1.84,.78]])

  // Continue along the east edge of the garden to the old rear service range.
  const wing=face(s,w/2-6.14,-d-5.81,-pi/2),width=11.62,depth=6.14
  const model=building(wing,{id:'broad-street/54-wing',width,depth,period:1905,eaves:h,wall:stone,
    source:source+'OS 25-inch plan and POX0563743 (2011), court side.',
    inferred:'North end, stack, lower openings and rear slope.'})
  wing.block(0,-depth/2,width,depth)
  wing.box(0,(h-1)/2,-(depth+t)/2,width,h+1,depth-t,stone)
  const wall=model.elevation('court',wing,{base:-1,skin:true})
  court(wall,3,h,depth)
  for(const x of [-1,0,1])wing.gable(x*width/3,h,-depth+.08,.16,2.47,width/3,stone,pi/2)
  stack(wing,-1.8,12.27,-3.3,3,stone)
}

// Robert Doyne, ophthalmic surgeon (Oxford History 53, 1901–09).
// The college rebuilt behind this frontage in 1964. Minn shows the
// canted upper sashes, dark joinery and deep cornice before conversion.
function doyne(){
  const wall=material('render','#d8c6a6'),paint='#483e33'
  const {front:f,rear}=streetRange({
    id:'broad-street/53',from:party,to:pub,period:1905,eaves:12.29,depth:12,wall,
    roof:{kind:'pitched',rise:2.39,cover:slate,parapet:true},
    source:source+'Oxford History /broad/buildings/north/53.html, census and directories.',
    inferred:'Door handing, ground sashes, roof behind the parapet, rear, paint and projection depths.'
  })
  f.door({id:'entrance',x:-2.42,sill:.145,width:1.22,height:2.41,fanlight:'square',fanHeight:.483,
    trim,paint:'#2b352f'})
  f.box(-2.42,3.18,.142,1.67,.131,.41,trim)
  f.box(-1.539,1.59,.094,.322,.236,.042,'#b39658')
  f.box(.976,.483,.051,4.39,.91,.158,paint)
  for(let i=0;i<4;i++)f.box(-1.15+i*1.418,2.075,.057,.148,2.371,.15,paint)
  for(const x of [-.441,.977,2.395]){
    f.opening({id:'surgery-'+x,x,y:1.993,width:1.15,height:1.984,kind:'sash',lights:3,rows:4,
      trim:material('paint',paint)})
  }
  f.box(0,3.374,.143,f.w,.165,.487,trim)
  f.box(0,12.626,-.098,f.w,.692,.271,wall)
  f.box(0,12.247,.076,f.w,.198,.36,trim)
  f.box(0,12.993,.012,f.w,.091,.312,coping)
  for(const k of sides){
    f.bay({id:k<0?'west':'east',x:k*1.346,width:2.09,frontWidth:1.21,projection:.373,
      base:3.48,top:12.28,lights:1,columns:3,returnColumns:1,rows:4,brackets:true,
      aperture:1.044,returnAperture:.301,trim:paint,surround:wall.tint,courses:[6.523,9.573,12.28],
      tiers:[{y:5.09,height:2.35},{y:8.231,height:1.98},{y:11.061,height:1.59}]})
    for(const [i,y] of [1.94,5.09,8.231,11.061].entries())
      rear.opening({id:'rooms-'+i+'-'+k,x:k*1.49,y,width:1.16,height:i===3?1.43:1.871,kind:'sash',lights:3,rows:4})
  }
  stack(f,2.4,14.16,-5.92,5,material('brick','#8b5741'))
}

export function kettellHall(){
  const fence=run(439.66,35.43,...west)
  fence.box(0,-.29,0,fence.w,1.02,.44,stone)
  fence.box(0,.215,0,fence.w,.127,.53,dress)
  ironwork(fence,{x:-fence.w/2,width:fence.w,height:1.98,rails:[.41,1.71]})
  fence.block(0,0,fence.w,.44)
  hall()
  doyne()
}
