import {Color} from 'three'
import {face,gradedSill,sides,trim} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {traceryWindow} from '../../architecture/gothic/tracery.js'
import {rosette,carving} from '../../architecture/ornament/relief.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'

const limestone='#cfbb99',stone=new Color(limestone),honey='#b39b77'
const tile='#996342',clay=new Color(tile)

// Azurea Villa, 1877. Headington History, The development of New
// Marston, identifies the tablet, with conflicting later numbering.
// Google Street View, May 2022 at (1967.92,-524.32) and from the east
// (1978.03,-525.46). Both pointed heads sit below one rounded label.
// The caps are at the spring, some way above the meeting rails. Keep
// the paler stone sill of the chamber on its two projecting feet.
// Profiles, colour and carving simplified. No later numerals or lamp.
export function azurea(f,h,depth,ridge){
  const w=f.w,door=w*.302,light=-w*.159
  const sill=gradedSill(f,door,.98,.126),spring=sill+1.922,head=spring+.534
  f.door({id:'villa-door',x:door,sill,width:.98,height:head-sill,z:-.091,kind:'boarded',paint:'#895135',trim:honey})
  const draw=mouldings(f,380),trace=stoneTrace(draw)
  const arch=archPath(door,spring,.49,.534,true)
  for(const k of sides)trace.plane(stone,.016,[...arch.filter(([x])=>k*(x-door)>=0),[door+k*.49,head]])
  section([[door-.49,sill],...arch,[door+.49,sill]],
    [[0,-.072],[0,.038],[.038,.109],[.074,.109],[.084,.077],[.108,.077],[.137,.144],[.179,.144],[.179,-.02]],
    (...p)=>draw(stone,...p))
  for(const k of sides)for(const y of [.92,spring,2.79])
    f.box(door+k*.591,y,.094,.243,.113,.252,honey)

  const lancet={tiers:[{head:1.016},{rise:.605}]}
  traceryWindow(f,{id:'parlour',x:light,sill:.702,width:1.438,height:1.979,rise:.708,
    design:{lights:[lancet,lancet]},jamb:.104,mullion:.13,rail:.056,stone:limestone,pitch:0,
    bevel:.018,glass:'#4b5556'})
  const pitch=.34,y=1.973
  for(const k of sides){
    section(archPath(light+k*pitch,y,pitch,.588,true),
      [[-.017,.013],[-.017,.068],[.003,.102],[.031,.109],[.054,.065],[.054,.012]],
      (...p)=>draw(stone,...p))
  }
  section(archPath(light,y,.731,.713,false),
    [[-.021,.049],[0,.147],[.045,.154],[.079,.11],[.079,-.012]],(...p)=>draw(stone,...p))
  for(const k of [-1,0,1]){
    const x=light+k*.662
    f.box(x,y,.088,.226,.134,.205,honey)
    f.box(x,y+.068,.105,.275,.042,.233,limestone)
    for(const j of [-1,0,1])f.box(x+.071*j,y,.195,.05,.05,.036,limestone,0,Math.PI/4)
  }
  f.box(light,.65,.074,1.638,.122,.278,honey)
  f.box(light,.707,.079,1.689,.049,.321,limestone)
  f.opening({id:'chamber',kind:'sash',x:light,y:4.438,width:.975,height:1.376,
    lights:1,rows:2,sill:false})
  for(const k of sides){
    f.box(light+k*.552,4.435,.022,.129,1.434,.118,limestone)
    const foot=light+k*.525
    f.box(foot,3.397,.087,.145,.457,.181,honey)
    rosette(f,{x:foot,y:3.446,z:.177,size:.147,petals:4,range:85})
    f.box(foot,3.594,.141,.209,.104,.261,limestone)
  }
  f.box(light,3.684,.12,1.435,.137,.353,honey)
  f.box(light,5.23,.034,1.318,.216,.15,limestone)
  for(const k of sides)for(let i=0;i<8;i++){
    const width=i%2?.16:.305
    f.box(k*(w/2-width/2),3.305+i*.28,.026,width,.275,.076,limestone)
  }
  f.box(0,2.985,.046,w,.305,.143,limestone)
  for(const y of [2.825,3.154])f.box(0,y,.074,w,.038,.171,honey)
  for(const [x,c] of [[light-1.016,'#985139'],[light,trim],[light+1.017,'#985139']])
    rosette(f,{x,y:2.988,z:.126,size:.224,petals:4,colour:c,range:90})
  const p=carving(f,{x:w*.229,y:4.438,z:.015,colour:limestone,range:90})
  p.block(0,0,0,.667,.446,.075,.022)
  const ring=Array.from({length:24},(_,i)=>[.207*Math.cos(i*Math.PI/12),.137*Math.sin(i*Math.PI/12),.087])
  p.tube(ring,.024,{loop:true})
  for(const k of sides)for(const j of sides)
    p.tube(Array.from({length:10},(_,i)=>[k*(.251+(.066-.004*i)*Math.cos(i*.71)),
      j*(.134+(.066-.004*i)*Math.sin(i*.71)),.084]),.016,{steps:4})
  f.sign('1877',w*.229,4.438,.097,.31,.123,limestone,'#605441')

  const n=Math.round(w/.219),g=face(f,0,-depth/2),crest=mouldings(g,185)
  g.box(0,ridge+.075,0,w,.077,.17,tile)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    section(archPath(x,ridge+.094,w/(2*n)-.018,.112,false,5),
      [[0,-.026],[0,.026],[.031,.026],[.031,-.026],[0,-.026]],(...pts)=>crest(clay,...pts))
  }
  for(const k of sides){
    const x=k*(w*.5-.111)
    downpipe(f,{path:[[x,h-.072,.139],[x,3.33,.139],[x,3.235,.24],[x,2.729,.24],
      [x,2.611,.121],[x,.178,.121],[x,.092,.223]],head:false,radius:.043})
  }
  return door
}

// William Street west of Azurea. A single pier between springers.
// The actual inset of the doors is uncertain.
export function roundHead(f,x,spring,width){
  const draw=mouldings(f,185),r=width/2+.009
  const head=archPath(x,spring,r,r,false,10),ring=archPath(x,spring,r+.172,r+.172,false,10)
  for(let i=0;i<head.length-1;i++){
    const tint=new Color(i%3===0?'#963f2c':'#a65034')
    const foot=head[i],crown=ring[i],end=head[i+1],outer=ring[i+1]
    draw(tint,[...foot,.055],[...end,.055],[...outer,.055],[...crown,.055])
    draw(tint,[...foot,.055],[...end,.055],[...end,-.043],[...foot,-.043])
    draw(tint,[...crown,.055],[...outer,.055],[...outer,-.015],[...crown,-.015])
  }
}

// The little timber attics carry two square-headed lights. Each
// cheek runs back only to the slate slope. The pentagon returned
// here cuts that slope, including the two short rising valleys.
export function attic(model,f,id,x,h,pitch){
  const z=-.334,y=h-z*pitch,a=.712,top=y+1.167,rise=.582
  const run=(top-y)/pitch,end=(top+rise-y)/pitch
  const g=face(f,x,z),edge=new Color('#594537'),roof=new Color('#504f52'),draw=mouldings(g,800)
  const light=model.elevation(id,g,{width:a*2,base:y,top,skin:true,wall:trim})
  light.opening({id:'loft',kind:'casement',x:0,y:(top+y)/2,width:a*2-.176,height:top-y-.169,
    lights:2,rows:2,sill:false})
  draw(edge,[-a,top,0],[a,top,0],[0,top+rise,0])
  for(const k of sides){
    const u=k*a
    draw(edge,[u,y,0],[u,top,0],[u,top,-run])
    draw(roof,[u,top,.14],[u,top,-run],[0,top+rise,-end],[0,top+rise,.14])
    g.beam(u,top,.134,0,top+rise,.134,.091,trim)
    for(let j=1;j<6;j++)g.box(u*(1-j/6),top+rise*j/6-.071,.115,.063,.082,.058,trim,0,Math.PI/4)
  }
  g.box(0,top+rise-.01,.136,.045,.475,.045,trim)
  return {plan:[[x-a,z],[x+a,z],[x+a,z-run],[x,z-end],[x-a,z-run]],apron:.094,upstand:.045}
}
