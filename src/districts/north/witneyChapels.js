import {Color} from 'three'
import {ironwork} from '../../architecture/railings.js'
import {path} from '../../landscape/cover.js'
import {placed,retain} from '../../core/placement.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {cuspedHead,roundel,piercedTracery} from '../../architecture/gothic/tracery.js'
import {gableFace} from '../../architecture/gable.js'
import {projection} from '../../architecture/stoneRange.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {glassFaces,openingContour} from '../../architecture/masonry/deepOpening.js'
import {section} from '../../architecture/profiles.js'
import {run,gradedSill,face,sides,pi,trim,oak,iron,pediment} from '../../architecture/range.js'
import {gableRange} from './witneyExchange.js'
import {light,entry,stone,wash} from './witneyShops.js'
import {ledge} from './witneyDressings.js'

const pale='#dac9ab',bed='#b5a284',grey='#46545a'

// Wilson, 1850. Taunt POX0116203 (1895), POX0118738 (1903) and
// POX0571968 (1974). The original tall finials are clear in Taunt.
// Four lights in two pairs, with pointed, opposed upper leaves.
// The small cusps and the lead spacing are interpretations.
function west(f,order){
  const sill=4.486,width=4.768,height=7.724,rise=3.248,spring=height-rise
  const holes=[]
  function cut(mouth,maxBevel=.038){holes.push({mouth,maxBevel})}
  for(const k of sides){
    for(const x of [.561,1.689]){
      const r=.491,u=k*x,y=x>1?4.096:4.369
      cut([[u-r,.128],...cuspedHead(u,y,r,.699,5),[u+r,.128]])
    }
    // The rising tails of the outer pair straddle the middle mullion.
    // Lay out a single side first. The nose turns in under the ogee.
    const leaf=[[.122,5.045],[.367,5.214],[.584,5.357],[.752,5.523],
      [.876,5.738],[.924,5.957],[.908,6.125],[.795,6.336],[.65,6.423],
      [.513,6.404],[.37,6.295],[.304,6.141],[.363,6.04],[.245,6.064],
      [.118,5.892],[.086,5.611]]
    const side=[[.754,5.156],[.984,4.865],[1.134,4.516],[1.317,4.852],
      [1.53,4.984],[1.776,5.014],[1.957,4.938],[2.212,4.595],[2.132,5.114],
      [1.974,5.585],[1.77,5.924],[1.494,6.283],[1.146,6.599],[1.19,6.278],
      [1.204,5.953],[1.09,5.595]]
    for(const path of [leaf,side])cut(path.map(([x,y])=>[k*x,y]),.021)
  }
  cut(roundel(0,6.937,.506,4),.026)
  f.opening({id:'west-light',x:0,y:sill+height/2,width,height,rise,kind:'tracery',lights:4,bars:0},
    ()=>piercedTracery(placed(f,0,0,0,sill),{width,height,spring,rise,holes},
      {stone:pale,trim,wall:stone,glass:grey,bevel:.034,pitch:.31,range:780}))
  order.label(f,{x:0,spring:sill+spring,rise:rise+.23,width:width+.412,drop:.164})
  ledge(f,sill-.147,width+.48,0,.044)
}

function rose(f,y){
  const x=0,r=1.736,draw=mouldings(f,560),trace=stoneTrace(draw)
  const glaze=stoneTrace(glassFaces(f,561)),mouth=roundel(x,y,r-.058)
  const pane=new Color('#48616c'),cut=new Color(bed)
  const holes=[roundel(x,y,.512,4)]
  for(let j=0;j<8;j++){
    const a=j*pi/4
    holes.push(roundel(1.103*Math.cos(a),y+1.103*Math.sin(a),.431,4,a))
  }
  f.opening({id:'rose',x,y,width:2*r,height:2*r,kind:'tracery',lights:8,bars:0},()=>{
    trace.plane(new Color(stone.tint),0,[[-r,y-r],[r,y-r],[r,y+r],[-r,y+r]],[mouth])
    trace.plane(new Color(pale),.024,mouth,holes)
    for(const hole of holes){
      const back=insetContour(hole,.041)
      trace.bevel(cut,hole,.024,back,-.123)
      glaze.plane(pane,-.123,back)
    }
    section([...mouth,mouth[0]],[[.032,.016],[.008,.121],[-.111,.121],[-.192,-.026]],
      (...q)=>draw(new Color(trim),...q))
  })
}

// Studded leaves and a solid oak tympanum behind the same arch.
function westDoor(f,order){
  const sill=gradedSill(f,0,2.306,.146),spring=2.353,head=3.99
  const cut=openingContour({width:2.306,sill,head,rise:head-spring,pointed:true})
  f.aperture({width:2.306,base:sill,top:head})
  f.part('west-door',{kind:'entrance',x:0,y:(head+sill)/2,width:2.306,height:head-sill,sill})
  const draw=mouldings(f),trace=stoneTrace(draw),timber=new Color(oak),dress=new Color(pale)
  trace.plane(timber,-.107,cut)
  for(const k of sides){
    const cheek=cut.slice(1,-1).filter(([x])=>k*x>=0)
    trace.plane(new Color(stone.tint),0,[...cheek,[k*1.153,head]])
  }
  section(cut,[[-.04,-.13],[0,.024],[.053,.093],[.088,.088],[.144,.028],[.179,.121],
    [.253,.121],[.313,-.011]],(...q)=>draw(dress,...q))
  order.label(f,{spring,width:2.971,rise:1.994})
  const door=retain(f,'west-door')
  for(let i=-6;i<=6;i++){
    const x=.168*i,h=spring+1.622*Math.sqrt(Math.max(0,1-(Math.abs(x)/1.154+.502)**2/2.256))-.03
    const end=Math.min(h,head-1.32*Math.abs(x))
    door.box(x,(sill+end)/2,-.079,.161,end-sill,.052,i%2?oak:'#553829')
    for(const y of [.531,1.374,2.142])door.ball(x,y,-.035,.027,.026,.032,iron)
  }
  for(const k of sides)for(const y of [.539,2.144])door.box(k*.699,y,-.028,.873,.072,.039,iron)
  door.box(0,sill-.144,.173,2.68,.285,.691,trim)
}

export function methodist(){
  // SP3509N, yard west of the marked chapel. The two corners are
  // behind the shop returns. The gate flanks, not the nave, meet the street.
  const s=run(-15339.38,-3404.06,-15344.23,-3389.13)
  const rail=run(-15349.63,-3408.12,-15358.45,-3389.82)
  const gap=2.72
  for(const k of sides){
    const width=rail.w/2-gap/2
    ironwork(rail,{x:k<0?-rail.w/2:gap/2,width,height:1.454,spacing:.171,rails:[.26,1.266]})
    for(const x of [k*gap/2,k*(rail.w/2-.18)]){
      rail.box(x,.62,0,.38,2.05,.419,stone)
      rail.box(x,1.593,0,.484,.165,.542,trim)
      rail.ball(x,1.857,0,.164,.194,.164,trim)
    }
  }
  path([rail.survey(0,2.5),rail.survey(0,0),s.survey(0,5.5),s.survey(0,1.15)],2.174)
  const {front:f,rear,returns}=gableRange(s,{id:'wesleyan',depth:31.5,eaves:9.73,rise:5.86,wall:stone,
    source:'NHLE 1213152, Taunt POX0116203 (1895), POX0118738 (1903), POX0571968',
    inferred:'Pinnacle sections, small cusps, railings and rear rose.'})
  const order=gothicOrder(s,{style:'decorated',stone:'#c9b99c',trim:pale,edge:bed})
  const p=projection(f,'west',face(f,0,1.16),{base:-1.12,top:12.87,width:8.37,depth:1.19,wall:stone})
  f.obstacle(0,.58,8.37,1.16)
  p.gable(0,12.87,-.67,1.02,3.6,8.37,stone,pi/2)
  const apex=face(p,0,0)
  gableFace(apex,{base:12.87,eaves:12.87,rise:3.6,width:8.37,wall:stone})
  const g=p.elevation('gable',apex,{width:8.37,base:12.87,top:16.47})
  for(const k of sides){
    p.beam(k*4.284,12.806,.073,0,16.603,.073,.245,trim)
    p.beam(k*4.284,12.806,-1.032,0,16.603,-1.032,.245,trim)
  }
  west(p,order)
  westDoor(p,order)
  order.buttresses(p,{id:'inner',axes:[-3.811,3.811],base:-.728,stages:[
    {top:1.29,width:1.05,depth:1.04},{top:4.298,width:.936,depth:.911},
    {top:8.59,width:.802,depth:.704},{top:12.92,width:.707,depth:.559}],
    pinnacle:{width:.627,shaft:1.596,height:1.832,crockets:2,z:.263}})
  order.buttresses(f,{id:'outer',axes:[-7.427,7.427],base:-.739,stages:[
    {top:1.299,width:.95,depth:1.34},{top:5.471,width:.787,depth:1.06},{top:9.721,width:.671,depth:.794}],
    pinnacle:{width:.549,shaft:1.09,height:1.216,crockets:1,z:.348}})
  order.pinnacle(p,{y:16.296,z:-.07,width:.49,shaft:.729,height:.91,crockets:2})
  // Taunt shows the pointed light above the four-light head.
  order.window(g,{id:'apex',sill:13.04,width:.891,height:1.63,rise:.735,
    design:{rise:.591,cusps:3},pitch:0})
  const aisle={tiers:[{head:4.12,arch:1.142,rise:1.115,cusps:5},
    {lights:[{rise:.55},{rise:.55}],mullion:.089}]}
  for(const k of sides){
    const x=k*5.67
    order.window(f,{id:'aisle-'+k,x,sill:1.679,width:1.596,height:6.182,rise:1.617,design:aisle,pitch:.311})
    order.label(f,{x,spring:6.244,width:2.019,rise:1.841})
  }
  for(const side of returns){
    for(const i of [-2,-1,0,1,2]){
      const x=i*6.195
      order.window(side,{id:'lancet-'+i,x,sill:1.607,width:1.868,height:6.139,rise:1.581,
        design:{rise:1.92,cusps:5},pitch:.361})
      order.label(side,{x,spring:6.165,rise:1.832,width:2.301})
    }
    order.buttresses(side,{axes:[-9.292,-3.097,3.097,9.292],base:-.581,stages:[
      {top:1.229,width:.876,depth:.939},{top:5.227,width:.696,depth:.74},{top:8.56,width:.658,depth:.42}]})
    ledge(side,9.501)
  }
  rose(rear,10.617)
  // The lower late-C19 range returns across the south aisle. Leave
  // daylight to the rose and a path to the separate school on plot 75.
  const hall=gableRange(run(-15281.76,-3363.65,-15277.49,-3378.08),{
    id:'wesleyan-room',depth:30.68,eaves:5.313,rise:2.961,wall:stone,
    source:'OS SP3509N, NHLE 1213152',inferred:'Allocation and fenestration of the rear range.'})
  entry(hall.front,'exit',2.32,1.531,2.244,oak,'round')
  for(const side of hall.returns)for(const x of [-10.83,-5.415,0,5.415,10.83])
    light(side,'side-'+x,x,2.77,1.497,3.17,3,5,'fan')
  order.finish()
}

// The 1828 Congregational chapel, replaced in 1993 (OHCT, All
// Around the Town, Witney). SP3509N sets the setback and gabled
// rectangle. Gallery lights, pediment and entrance are conjectural.
export function congregational(){
  const s=run(-15402.83,-3303.99,-15399.61,-3314.21)
  const {front:f,returns,rear}=gableRange(s,{id:'congregational',depth:16.28,eaves:7.48,rise:2.91,wall:stone,
    source:'OS SP3509N, OHCT All Around the Town, Witney',inferred:'Gallery, pilasters and openings.'})
  pediment(f,0,7.48,f.w,2.83,wash)
  ledge(f,7.183,f.w+.31,0,.15,true)
  entry(f,'doors',0,1.91,2.434,oak,'round')
  for(const x of [-3.29,0,3.29]){
    light(f,'gallery-'+x,x,5.27,1.49,2.67,3,5,'fan')
    if(x)light(f,'lower-'+x,x,1.863,1.49,2.01,3)
  }
  for(const k of sides){
    f.box(k*(f.w/2-.32),3.499,.083,.591,7.49,.294,trim)
    entry(rear,'service-'+k,k*3.461,1.132)
  }
  for(const side of returns)for(const x of [-5.69,-1.89,1.89,5.69])
    light(side,'hall-'+x,x,4.04,1.629,4.621,3,7,'fan')
}
