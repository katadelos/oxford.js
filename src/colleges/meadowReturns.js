import {Color} from 'three'
import {face,sides} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {site} from '../core/site.js'
import {range,pane,circle} from './houseStone.js'
import {stripes,meadowStone} from './meadowCrown.js'
import {oriel} from './houseOriel.js'

// Mike Peel, Meadow Building (2007), south-east view. POX0101672
// (Crawley, 1968) confirms the paired lights and bay beneath the ivy.
// The rearward bays and the mirrored west arrangement are inferred.
const sand=new Color('#d3b58c'),edge=new Color('#edd2a7'),shade=new Color('#936f50')
const slate=new Color('#56565e'),red='#ba815b',buff='#ddbb8f',base='#b0885b'
const eaves=12.31,peak=18.23

function lancet(f,id,x,b,s,r,rise,cut){
  const draw=mouldings(f),trace=stoneTrace(draw),head=archPath(x,s,r,rise,true,7)
  const mouth=[[x-r,b],...head,[x+r,b]]
  if(cut)cut.push(mouth)
  else for(const k of sides){
    const path=head.filter(([u])=>k*(u-x)>=0)
    trace.plane(sand,0,[[x+k*r,s+rise],...path])
  }
  const step=insetContour(mouth,.042),back=insetContour(mouth,.08)
  trace.bevel(edge,mouth,0,step,-.061)
  trace.bevel(shade,step,-.061,step,-.123)
  trace.bevel(sand,step,-.123,back,-.208)
  trace.bevel(shade,back,-.208,back,-.293)
  section(head,[[0,-.036],[.034,.076],[.082,.089],[.124,-.018]],(...p)=>draw(edge,...p))
  for(const k of sides)f.box(x+k*(r+.057),s-.023,.036,.172,.11,.226,buff)
  pane(f,id,x,(b+s+rise)/2,r*2,s+rise-b,rise,1,.292,4)
}

function gable(f,e){
  // The cross gable is on the meadow side of the main ridge. Its rear
  // closes against the slate pitch and its front projects past the eaves.
  f.gable(0,eaves,-.109,.218,peak-eaves,11.16,buff,Math.PI/2)
  const x=-e*2.61,r=2.97
  const g=f.elevation('gable',face(f,x,.47),{width:r*2,base:eaves,top:peak})
  const draw=mouldings(g,640),trace=stoneTrace(draw),holes=[]
  g.cut=()=>-.12
  for(const k of sides)lancet(g,'pair-'+k,k*.575,12.751,14.275,.459,.733,holes)
  const vent=circle(0,16.12,.197,16)
  holes.push(vent)
  trace.bevel(shade,vent,0,vent,-.24)
  trace.plane(slate,-.24,vent)
  const outline=[[-r,eaves],[0,peak],[r,eaves]]
  const at=y=>r*(peak-y)/(peak-eaves),a=15.513,b=15.667
  trace.plane(sand,0,[[-r,eaves],[-at(a),a],[at(a),a],[r,eaves]],holes.slice(0,2))
  trace.plane(new Color(red),0,[[-at(a),a],[-at(b),b],[at(b),b],[at(a),a]])
  trace.plane(sand,0,[[-at(b),b],[0,peak],[at(b),b]],[vent])
  trace.bevel(sand,outline,0,outline,-.48)
  trace.plane(shade,-.48,outline)
  trace.plane(sand,-3.085,outline)
  for(const k of sides){
    const end=[k*r,eaves],top=[0,peak]
    draw(slate,[...end,-.43],[...top,-.43],[...top,-3.085],[...end,-3.085])
    g.beam(...end,.074,...top,.074,.184,base)
    g.beam(...end,.119,...top,.119,.116,buff)
  }
  g.box(0,12.683,.034,2.448,.141,.37,base)
  for(const m of [-1,0,1]){
    g.cyl(m*1.083,13.51,.022,.058,.072,1.526,buff,8)
    g.cyl(m*1.083,14.23,.022,.131,.072,.162,base,8)
  }
  // Raised end stack, distinct from the long flue groups on the slopes.
  f.box(-1.01*e,15.192,-.769,1.306,7.222,1.417,buff)
  for(const y of [18.32,18.58])f.box(-1.01*e,y,-.769,1.518,.168,1.632,base)
  for(const k of sides)f.cyl((-1.01+.313*k)*e,18.975,-.769,.193,.238,.403,red,9)
}

export function meadowReturn(f,e){
  f.part('assembly',{x:0,y:8.4,width:11.16,height:20,kind:'assembly'})
  const x=-2.55*e
  for(const k of sides)lancet(f,'lower-'+k,x+k*1.682,2.054,3.245,.399,.633)
  lancet(f,'stair',2.698*e,5.014,6.92,.515,.763)
  lancet(f,'rear',1.175*e,9.353,11.082,.491,.649)
  for(const [y,h,col] of [[1.955,.127,base],[4.73,.156,base],[9.26,.157,buff]]){
    f.course({y,z:.025,height:h,depth:y===1.955||y===9.26?.21:.069,material:col})
    for(const k of sides)f.box(k*5.35,y,.025,.46,h,.069,col)
  }
  f.box(x,1.015,.035,.304,.37,.081,'#534435')
  f.box(2.698*e,4.953,.058,1.328,.128,.239,buff)
  f.box(2.981*e,12.222,.071,5.19,.168,.45,buff)
  for(let j=0;j<6;j++)f.box(e*(.891+j*.834),12.033,.115,.187,.294,.354,base)
  f.cyl(.39*e,5.99,.171,.079,.079,12.64,'#464341',8)
  for(const y of [1.462,4.543,8.26,11.787])f.box(.39*e,y,.104,.193,.103,.249,base)

  const bay=face(f,x,0)
  const plan=[[-1.847,0],[-.953,1.117],[.953,1.117],[1.847,0]]
  const facets=oriel(bay,f,{plan,base:4.612,top:8.658,roof:1.08,colour:sand,
    names:['bay-left','bay-centre','bay-right'],margin:[.241,.089,.241],
    tiers:[[5.411,8.19,.633,'pointed',[1,2,1]]],courses:[4.633,5.302,8.611],
    bracket:[[3.797,.387],[4.022,.516,sand,'cove'],[4.177,.73,sand,'roll'],
      [4.222,.716,shade],[4.283,.771,edge],[4.409,.896,sand,'roll'],
      [4.45,.874,shade],[4.537,.983,edge,'roll'],[4.612,1,sand]]})
  for(const p of facets){
    for(const k of sides)p.box(k*(p.w/2-.064),7.524,.027,.158,.094,.157,base)
    const double=p===facets[1]
    if(double)p.box(0,7.524,.027,.184,.094,.157,base)
    const draw=mouldings(p)
    for(const k of double?sides:[0]){
      const centre=k*.432,r=double?.295:.323
      for(let j=1;j<=3;j++){
        const v=5.411+j*.537
        draw(edge,[centre-r,v-.021,-.188],[centre+r,v-.021,-.188],
          [centre+r,v+.021,-.188],[centre-r,v+.021,-.188])
      }
    }
  }
  // Last leaded course climbs to a ridge against the backing wall.
  const roof=mouldings(bay)
  for(let i=1;i<plan.length;i++){
    const at=([x,z])=>[x*.55,9.738,z*.55]
    roof(slate,at(plan[i-1]),at(plan[i]),[0,10.531,0])
  }
  for(const [u,z] of plan){
    bay.cyl(u,6.448,z,.056,.079,2.19,buff,8)
    bay.cyl(u,7.497,z,.124,.076,.163,base,8)
  }
  gable(f,e)
}

export function returnWindow(){
  const s=face(site(0,0,562.68,598.56,-.104),43,0)
  // The assembly includes the host core and roof. Only individual
  // window components have a single backing plane.
  const g=range(s,'meadow/east',6,11.16,eaves,'Mike Peel, Meadow Building (2007), OHC POX0101672',{base:-1.5,wall:meadowStone,courses:{right:stripes}})
  meadowReturn(g.right,1)
}
