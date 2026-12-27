import {placed,retain} from '../../core/placement.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {groundLevel,gradedSill,face,pitch,brickHead,arch,slate,iron,stone,pi} from '../../architecture/range.js'
import {projection} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {standard} from '../../landscape/trees.js'
import {brick,lights} from './grandpontRanges.js'

// OS 25-inch Grandpont, SP 513 050 to 517 044. The streets cross
// three separate grids. Keep the measured runs, gaps and estate IDs.
// Woolley, Victorian development in South Oxford, dates Irish Mead to
// 1889 and Salter's sale to 1899. Farthing's 16 ft lots belong farther
// south on Norreys Avenue. Archer Street has no front gardens.
const evidence={
  estate:['1907','Google Jul 2023 Archer 300 1343, Chilswell 364 1319, Newton 407 1432 and 449 1419. Kineton 421 1342 Sep 2018.'],
  edith:['1910','Google Jul 2023 Edith 425 1514 and 472 1496, Chilswell 398 1482.'],
  lake:['1910','POX0113476 (1907), POX0251504 (1910), POX0250627 (1980). Google Sep 2024 Lake 474 1733, 512 1702, 543 1677, Gordon 533 1776. Summerfield 568 1720 Jul 2023.'],
  south:['1914','Woolley, Twentieth-century development in South Oxford. Google Norreys 588 1929 and 629 1901 Mar 2026, Sunningwell 635 1995 and 678 1966 Jul 2023.']
}

// Key each building campaign to its left end in the estate grid.
function campaign(street,[u,v,,,,h,c,,bays]){
  if(street==='south'){
    // The OS revision catches only the eastern part of Norreys. Woolley
    // records both avenues nearly built up in 1914. The last limits and
    // changes between the builders' lots are approximate.
    if(v<5)return {garden:u===28?2.9:u===60?3.8:4.68,form:u>=102?'stack':'hip',gable:u>=102,colour:'#bda075'}
    if(v<30)return {garden:3.24,form:'porch',gable:true,colour:'#a45a3e'}
    if(v<90)return {garden:3,form:'hip',gable:u===106,colour:'#bd9d72'}
    return {garden:4.5,form:'porch',gable:true,colour:'#ac6948'}
  }
  if(street==='lake'){
    // Waterworks side. One light upstairs, a braid of buff headers
    // between the sashes and a very shallow cap on each canted bay.
    if(bays)return {garden:u===83?1.63:1.35,form:'braid',colour:'#a45840',single:true}
    // Boffin's Summerfield returns have shallow hipped bays. Set the
    // bay fronts back from the footway, keeping the rear plot limit.
    if(u===173||u===182)return {garden:1.29,form:'hip',recess:u===173?1.77:.79}
    if(v===1||v===0)return {form:'hip',recess:2.38}
    if(v<=4&&u>=180)return {form:'striped',colour:'#b89967'}
    return {form:'plain',single:v>25}
  }
  if(u<=10)return {form:'striped',colour:u<0?'#b89a6b':c}
  if(street==='edith'){
    if(u===63)return {garden:1.14,form:'hip',arches:true}
    if(v<=242&&u>=76)return {garden:1.13,form:'stack',colour:'#b7986b'}
    return {garden:v<250?1.05:1.74,form:'hip',colour:v<250?c:'#b99869'}
  }
  if(h>7.5)return {garden:2.67,form:'attic',gable:true,colour:'#a0533d'}
  if(v===175)return {garden:3.1,form:'flat',arches:true}
  if(v===166||v===160)return {garden:v===166?1.68:2.03,form:'dress',colour:'#a25b46'}
  if(u>=94)return {garden:u===151?1.47:2.01,form:'stack',gable:true,colour:'#9b513e'}
  if(bays)return {garden:u===54?1.05:1.72,form:'hip'}
  return {form:'plain'}
}

function line(s,[x,z],[X,Z],recess){
  const a=(x+X)/2,b=(z+Z)/2,yaw=Math.atan2(z-Z,X-x)
  const p=placed(s.level(a,b),a,b,yaw,0,0,recess)
  p.w=Math.hypot(X-x,Z-z)
  p.site=placed(s,a,b,yaw,0,0,recess)
  return p
}

const cream='#dfd1b4',rubbed='#a2533c',dark='#524139'
function gutter(f,h){
  f.box(0,h-.172,.02,f.w,.17,.16,dark)
  f.box(0,h-.08,.12,f.w,.115,.14,iron)
}
function discharge(f,x,h){
  const foot=groundLevel(f,x)+.12
  f.cyl(x,(foot+h)/2,.11,.047,.047,h-foot,iron,7)
  const shoe=retain(f,'cast-iron shoe')
  shoe.beam(x,foot,.11,x,foot-.094,.24,.092,iron)
  for(const y of [foot+.45,h-.44])shoe.cyl(x,y,.11,.067,.067,.075,iron,7)
}
// The paired Newton arches die into square-ended imposts. Farther
// east, the third floor sits under separate, nearly plot-wide gables.
function threshold(f,plot,arched){
  const {door:x,id,hand}=plot
  const sill=gradedSill(f,x,1.1,.162)
  const spring=sill+1.97
  f.door({id:id+'-entry',x,width:.94,sill,z:-.1,height:1.97,
    fanlight:arched?'round':'square',fanHeight:arched?.505:.34,paint:hand<0?'#324343':'#502e27'})
  f.box(x,sill-.26,.117,1.14,.52,.35,stone)
  if(arched){
    const ring=retain(f,'hood')
    arch(ring,x,spring,.534,.509,.055,.127,cream)
    ring.box(x,spring+.54,.078,.182,.23,.193,cream)
    for(const a of [x-.521,x+.521])ring.box(a,spring,.041,.236,.11,.19,cream)
  }else f.box(x,spring+.443,.032,1.25,.206,.13,cream)
}
function frontage(f,plot,wall,style,h,depth,rise){
  const {window:x,door:a,width,id}=plot
  const {form,gable,single}=style
  const attic=form==='attic',stacked=form==='stack',porch=form==='porch'
  const w=Math.min(width*.52,2.29),d=porch?.99:.79
  const upper=attic?4.19:h-1.26
  if(form==='plain'||form==='striped'){
    lights(f,id+'-parlour',x,1.51,1.13,1.39,2,2)
    brickHead(f,x,2.205,1.13,form==='plain'?rubbed:cream)
  }else{
    const flat=form==='braid'||form==='dress'||attic||form==='flat'
    const tiers=[{y:1.58,height:1.54}]
    if(stacked)tiers.push({y:upper,height:1.37})
    const top=stacked?h-.326:2.65
    const roof=flat?undefined:{out:.091,colour:slate,
      ridge:[[-.393,top+.422,0],[.393,top+.422,0]],thickness:.061}
    f.bay({id:id+'-bay',x,width:w,frontWidth:w*(porch?.86:.57),projection:d,lights:porch?2:1,
      columns:porch?1:2,tiers,top,base:-.83,plinth:wall.tint,roof,
      surround:cream,courses:stacked?[2.57,upper-.93,top-.09]:[2.57]})
    f.obstacle(x,d*.5,w,d)
    if(porch){
      const side=Math.sign(a-x),end=a+side*.68,join=x+side*.425
      f.box((join+end)/2,2.849,.54,Math.abs(join-end),.103,1.277,slate,0,0,.336)
      f.box(end-side*.11,1.237,.88,.12,2.84,.12,cream)
    }
  }
  if(!stacked){
    if(porch)f.opening({id:id+'-room',kind:'casement',x,y:upper,width:1.68,height:1.46,lights:3,rows:3})
    else lights(f,id+'-room',x,upper,1.07,1.47,form==='braid'?1:2,2)
    if(attic||form==='striped')f.box(x,upper+.846,.024,1.39,.204,.119,cream)
    else if(!porch)brickHead(f,x,upper+.735,1.07,form==='dress'?cream:rubbed)
  }
  if(!single&&!porch&&(width>=4.36||attic)){
    lights(f,id+'-landing',a,upper,.89,1.42,1,2)
    f.box(a,upper+.806,.026,1.113,.192,.113,cream)
  }
  if(gable){
    const centre=attic?plot.x:x
    const widthGable=attic?width-.29:w+.492
    const r=attic?2.195:1.145
    // Clear the main slate drip with the back of the attic reveal.
    const z=attic?.255:0
    const g=crossGable(f,id+'-gable',{x:centre,width:widthGable,eaves:h,rise:r,z,depth:z+r*depth/(2*rise),
      wall,cover:slate,coping:cream})
    if(attic){
      f.box(centre,h-.065,.111,widthGable,.148,.342,cream)
      lights(g,id+'-attic',0,h+.773,.937,1.15,1,2)
      g.box(0,h+1.422,.023,1.114,.143,.121,cream)
    }
  }
}
function frontGarden(f,plot,depth,wall,i,count){
  const {x,width,hand,door}=plot
  const edge=x-hand*width/2,post=door-hand*.73
  const span=Math.abs(post-edge),mid=(post+edge)/2
  const y=groundLevel(f,mid,depth)-.32
  f.box(mid,y+.35,depth,span,.93,.198,wall)
  f.box(mid,y+.86,depth,span,.09,.254,stone)
  f.obstacle(mid,depth,span,.2)
  function pier(a,w){
    f.box(a,y+.55,depth,w,1.32,.278,wall)
    f.box(a,y+1.25,depth,w+.044,.086,.322,stone)
    f.obstacle(a,depth,w,.278)
  }
  pier(post,.278)
  // One broad pier between paired gates, including pairs either
  // side of a change in the foundation datum.
  if(hand>0&&i+1<count)pier(x+width/2,.634)
  else if(!i||hand>0){
    const end=x+hand*(width/2-.13)
    pier(end,.26)
    f.box(end,y+.35,depth/2,.195,.93,depth,wall)
    f.box(end,y+.86,depth/2,.226,.09,depth,stone)
    f.obstacle(end,depth/2,.2,depth)
  }
  const rail=retain(f,'front rails')
  rail.box(mid,y+1.1,depth,span,.038,.044,iron)
  const bars=Math.floor(span/.19)
  for(let j=0;j<bars;j++)rail.box(edge+hand*span*(j+.5)/bars,y+1.04,depth,.022,.32,.022,iron)
  // A gate leaf folded into the forecourt. Shorter returns only
  // have space for an open pair of piers, clear of the bay cheeks.
  if(depth>1.52){
    const hinge=post+hand*.035,mid=depth-.68
    for(const h of [.45,1.16])rail.box(hinge,y+h,mid,.042,.041,1.064,iron)
    for(let i=-3;i<=3;i++)rail.box(hinge,y+.81,mid+i*.166,.024,.81,.023,iron)
    f.obstacle(hinge,mid,.048,1.06)
  }
  const run=depth-.24,h=groundLevel(f,door,depth)+.043
  const start=groundLevel(f,door,.25)+.045
  f.box(door,(h+start)/2-.14,.26+run/2,1.035,.28,run,stone,0,0,Math.atan2(start-h,run))
}
function flues(p,x,z,h,wall){
  p.box(x,h+.254,z,.69,1.63,1.33,wall)
  for(const y of [h+.79,h+1.025])p.box(x,y,z,.82,.11,1.48,wall)
  for(const d of [-.466,-.155,.155,.466]){
    p.cyl(x,h+1.356,z+d,.095,.128,.56,'#934631',8)
    p.cyl(x,h+1.611,z+d,.126,.126,.091,'#844630',8)
  }
  p.flue(x,h+1.636,z+.155)
}
// Pair the sculleries on their party wall. Leave the other half
// of each plot clear for the kitchen door and its run of flags.
function yards(p,model,rear,plot,depth,back,wall,first){
  if(!(back>0))return
  const {door:a,x,width:w,hand:k,id}=plot
  const width=Math.min(2.29,w*.46),centre=-x+k*(w-width)/2
  const length=Math.min(back-.58,back>16?4.31:3.28)
  const wing=projection(model,id+'-scullery',face(rear,centre,length),{
    width,depth:length,base:-1.08,top:2.43,wall
  })
  lights(wing,'kitchen',0,1.51,.98,1.02,2,2)
  pitch(face(rear,centre,length/2,pi/2),0,2.43,0,length,width,.59,slate,wall,[-1])
  rear.block(centre,length/2,width,length)
  const ground=face(p.site,x,-depth,pi)
  ground.box(0,-.141,back/2,w,.298,back,'#86815c')
  ground.box(x-a,-.11,length/2+.21,.98,.282,length+.42,'#ad987a')
  if(back>=12)ground.box(k*w*.16,-.087,back*.68,w*.59,.234,back*.47,'#756247')
  const divide=(u,z,w,d)=>{
    ground.box(u,.364,z,w,1.94,d,'#865f45')
    ground.box(u,1.351,z,w+.034,.081,d+.034,'#65503c')
    ground.obstacle(u,z,w,d)
  }
  if(first)divide(w/2,back/2,.119,back)
  divide(-w/2,back/2,.119,back)
  divide(0,back,w,.123)
}

export function hinkseyRows(s,map,rows,street){
  const [period,refs]=evidence[street]
  for(const row of rows){
    const [x,z,X,Z,n,eaves,c,back,bays]=row
    const style=campaign(street,row)
    const {form,colour=c,recess=0,garden}=style
    const h=form==='attic'?6.19:eaves,depth=bays?7.56:6.65
    const rise=depth*(form==='attic'?.421:style.gable?.324:.295),wall=brick(colour)
    const pt=i=>map(x+(X-x)*i/n,z+(Z-z)*i/n)
    const count=Math.ceil(Math.hypot(x-X,z-Z)/29)
    for(let j=0;j<count;j++){
      const start=Math.round(n*j/count),end=Math.round(n*(j+1)/count)
      const p=line(s,pt(start),pt(end),recess)
      const {building,front,rear,plots}=pairedTerrace(p,{
        id:'grandpont/'+street+'-'+x+'-'+z+'-'+(j+1),period,
        source:'OS 25-inch Grandpont. '+refs,
        inferred:'Later plot limits, original joinery, rear wings, boundaries, gardens and paint.',
        houses:end-start,width:p.w,depth,base:-1.26,eaves:h,roof:{rise,cover:slate},wall,
        firstHand:start%2?1:-1,doorInset:.95,windowFraction:.154
      })
      for(const f of [front,rear])gutter(f,h)
      for(const plot of plots){
        const {id,index,x:u,hand:k,door:a,width:w}=plot
        const i=index+start
        threshold(front,plot,style.arches)
        frontage(front,plot,wall,style,h,depth,rise)
        if(garden)frontGarden(front,plot,garden,wall,i,n)
        if(k===1){
          const party=u-w/2
          discharge(front,party,h)
          flues(p,party,-depth/2,h+rise,wall)
        }
        if(k===-1)discharge(rear,-u+w/2-.18,h)
        if(i===n-1&&k===-1)flues(p,u+w/2-.37,-depth/2,h+rise,wall)
        lights(rear,id+'-back',-a,4.06,1.13,1.18,2,2)
        rear.door({id:id+'-yard',x:-a,width:.89,height:1.97,
          sill:gradedSill(rear,-a,1.04,.1),kind:'boarded',paint:dark})
        // The three cross-lane cottages take a bite out of Gordon's
        // last three plots. Stop short of the return on Vicarage Road.
        let gardenBack=back-recess
        if(street==='lake'&&x===110&&z===72&&i>=5)gardenBack=4.98
        if(street==='lake'&&x===66&&z===123&&i>=5)gardenBack=14
        yards(p,building,rear,plot,depth,gardenBack,wall,i===0)
        // Retain the orchard trees in the long gardens, clear of the
        // kitchen flags and the service lane behind the waterworks.
        if(gardenBack>=18&&i%4===1)
          standard(s,...p.site.point(u+k*.69,-depth-.68*gardenBack),4.8+i%3,'orchard',{spread:.7})
      }
      if(form==='braid')bondRun([{f:front}],{
        palette:{r:colour,b:'#d8bc88'},pattern:['rRbbrrr','rrRbbrr','rrrRbbr'],beds:[h-1.47],reveal:.054
      })
      else if(form!=='plain'){
        const band=brick(colour==='#a4553f'||form==='dress'?'#c8a576':rubbed)
        for(const y of form==='striped'?[.73,2.59,h-2.02,h-.36]:[3.05,h-.36])
          front.course({y,height:y===3.05?.144:.099,depth:.042,material:band})
      }
    }
  }
}
