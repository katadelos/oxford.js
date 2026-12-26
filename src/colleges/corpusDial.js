import {retain} from '../core/placement.js'
import {face,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {carving} from '../architecture/ornament/relief.js'

const iron='#302d28'
const buff='#ceb995',cream='#e0d1b1',dark='#9f896b',gold='#be944a'
// Taunt POX0113141 and 2754 (1908) have the ironwork down to the
// gravel, without the two broad steps visible in POX0112687 (1900).
// British Sundial Society SRN 0989: four reclining, four on the cube
// and one on the shaft. About six metres, pitches read from 2754.
// Badge colours, bird orientation and dial divisions are interpretive.
export function pelican(site){
  const axis=face(site,611.32,440.91)
  const model=building(face(axis,0,.82),{id:'corpus-christi/pelican',period:1908,
    source:'POX0113141, POX0112754, POX0112698, British Sundial Society 0989',
    width:1.64,depth:1.64,eaves:6.22,wall:buff})
  const f=retain(axis,'shaft')
  f.block(0,0,1.64,1.64)
  const square=(y,w,h,c)=>f.box(0,y,0,w,h,w,c)
  square(.09,.94,.26,dark)
  square(.247,.85,.092,cream)
  square(.676,.734,.79,buff)
  square(1.073,.837,.101,dark)
  square(1.146,.945,.075,cream)
  for(const [lo,hi,b,t,n] of [[1.18,1.29,.39,.32,16],[1.29,1.36,.34,.34,16],
    [1.36,1.92,.295,.295,8],[1.92,2.04,.295,.201,8],[2.04,3.91,.201,.177,20],
    [3.91,3.97,.214,.214,20],[3.97,4.12,.192,.294,16]])
    f.cyl(0,(lo+hi)/2,0,t,b,hi-lo,buff,n)
  model.part('shaft',{x:0,y:2.74,width:.41,height:2.76,kind:'dial'})
  square(4.148,.58,.067,cream)
  square(4.207,.631,.065,dark)
  square(4.625,.533,.787,buff)
  square(5.033,.68,.093,dark)
  square(5.105,.792,.069,cream)
  f.cyl(0,5.374,0,.111,.39,.482,buff,4,0,0,pi/4)
  square(5.634,.203,.054,cream)
  f.cyl(0,5.709,0,.072,.137,.112,dark,8)
  f.ball(0,5.86,0,.132,.132,.132,'#787465')
  for(let i=0;i<4;i++){
    const side=face(axis,0,0,i*pi/2)
    const p=retain(side,'dial'),r=retain(face(side,0,.82),'railing')
    const g=model.elevation(['south','east','north','west'][i],face(side,0,.2665),{width:.533,base:4.232,top:5.018})
    g.part('style',{kind:'gnomon',x:0,y:4.51,width:.018,height:.29})
    // Slender pickets, with a second, open, diamond rail under the points.
    r.box(0,.971,0,1.64,.028,.028,iron)
    r.box(0,1.112,0,1.64,.023,.023,iron)
    for(let j=0;j<12;j++){
      const x=(j/12-.5)*1.64,w=j?.017:.036
      r.box(x,.571,0,w,1.17,w,iron)
      r.cyl(x,1.18,0,.002,j?.027:.046,.092,iron,4)
      r.beam(x,.97,0,x+1.64/12,1.11,0,.012,iron)
      r.beam(x,1.11,0,x+1.64/12,.97,0,.012,iron)
    }
    for(const k of [-1,1]){
      p.box(.282*k,.67,.38,.045,.712,.045,cream)
      p.box(0,.67+k*.331,.38,.56,.044,.045,cream)
    }
    const badge=carving(g,{colour:['#895043','#545366','#886548','#465966'][i]})
    badge.slab([[-.165,4.91],[-.15,4.73],[0,4.608],[.15,4.73],[.165,4.91]],0,.045,.012)
    const relief=carving(g,{colour:gold})
    for(const x of [-.083,0,.083])relief.oval(x,4.836-Math.abs(x),.049,.023,.046,.014)
    const metal=carving(g,{colour:iron})
    for(let j=-4;j<=4;j++){
      const x=.052*j
      metal.tube([[.48*x,4.44,.006],[x,4.308,.006]],.005)
    }
    const style=retain(g,'style')
    style.beam(0,4.612,.012,0,4.364,.238,.019,iron)
    style.beam(0,4.373,0,0,4.364,.238,.015,iron)
    p.beam(0,5.534,.111,0,5.233,.374,.016,iron)
    p.beam(0,5.233,.374,0,5.233,.221,.012,iron)
  }
  f.beam(0,3.81,.177,0,3.582,.369,.016,iron)
  f.beam(0,3.582,.369,0,3.57,.179,.015,iron)
  for(let i=-5;i<=5;i++){
    const a=i*.236
    f.beam(.18*Math.sin(a),3.48,.18*Math.cos(a),.194*Math.sin(a),2.24,.194*Math.cos(a),.006,dark)
  }
  model.part('pelican',{kind:'finial',x:0,y:6.12,width:.36,height:.36})
  // The bill doubles back into the breast. Let daylight through the neck.
  const bird=carving(axis,{colour:gold,y:5.96,range:180})
  bird.oval(0,.11,0,.081,.104,.093)
  bird.tube([[0,.142,.05],[0,.219,.108],[0,.275,.099],[0,.292,.056]],.024)
  bird.oval(0,.287,.041,.036,.038,.046)
  bird.tube([[0,.281,.008],[0,.218,-.019],[0,.19,-.027]],.012)
  for(const k of [-1,1]){
    bird.tube([[k*.044,0,0],[k*.04,.089,0]],.013)
    for(let j=0;j<5;j++)
      bird.tube([[k*.054,.127,.038],[k*.126,.239,-.011],[k*(.19-j*.012),.19+j*.017,-.145+j*.025]],.019)
  }
}
