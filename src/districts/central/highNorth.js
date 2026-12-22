import {stPeter} from '../../colleges/stPeterEast.js'
import {layFlag} from '../../survey/streetProfile.js'
import {facade,facingDepth} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {world,angle} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {wardensLodgings,northShops} from './highNorthFronts.js'
import {queensCollege} from '../../colleges/queensCollege.js'

export const highNorthViews=[
  ['The Queen’s College',792.1,242.91,3,1.69,18],
  ['Queen’s Front Quad',792.95,218.12,3.5,1.72,17],
  ['Queen’s Back Quad',795.18,135.45,176,1.71,11],
  ['Queen’s Lane',828.15,230.3,4,1.73,10],
  ['High Street Post Office',827.31,243.49,42,1.67,13],
  ['St Edmund Hall',830.33,192,78,1.68,12],
  ['St Peter-in-the-East',831.71,166,16,1.68,18],
  ['Dee’s Passage',897.6,257.18,340,1.69,16],
  ['Queen’s from above',865,296,331,83,-41]
]
export const highNorthRoads=[
  [[[827.5,244.1],[827.5,236.1],[828.53,226.35],[830.66,206.73],[833.35,184.71],[833.83,178.95],[831.78,161.4],[831.33,156.25],[832.61,150.04],[831.55,143.4],[829.89,135.6],[827.25,131.83],[824.4,121.1]],4.66,true],
  [[[824.4,121.1],[807.51,121.23],[783.44,121.17],[762.5,122],[740.1,118.08],[719.41,114.05],[701.2,108.45]],3.27,true],
  [[[832.56,194.16],[847.82,197.97],[868.11,199.53]],1.84,false]
]

const pi=Math.PI,both=[-1,1]
const ash='#bfad8d',stone='#d6c5a5',trim='#e1d6bd',old='#a9977a',brick='#965f48',roof='#5c5954'
const oak='#553929',pane='#39474d',gilt='#d5b577',red='#71362d'
function line(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  return {...site(w/2,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a)),w}
}
function wall(a,b,A,B,h){
  const {box,w,obstacle}=line(a,b,A,B)
  box(w/2,h/2-.38,0,w+.18,h+.76,.53,old)
  box(w/2,h,0,w+.19,.23,.71,stone)
  obstacle(w/2,0,w,.57)
}
function sash(s,x,y,z,w,h,n=2,col=trim){
  const depth=z===0?s.cut?.(x-s.w/2,y,w,h):undefined
  framedSash(s.box,x,y,z,w,h,pane,col,col,n,h>2.08?4:2,1,depth)
}
function gable(s,x,eave,z,w,h,c){
  s.gable(x,eave,z-1.71,3.82,h,w,c,pi/2)
  const L=Math.hypot(w/2,h)
  for(const k of both){
    s.box(x+k*w/4,eave+h/2,z-1.7,L+.17,.134,3.91,roof,0,-k*Math.atan2(2*h,w))
    s.beam(x+k*w/2,eave,z+.26,x,eave+h,z+.26,.174,stone)
  }
}
function pitched(s,d,h,r,c,slate=roof){
  for(const k of both){
    s.gable(s.w/2+k*(s.w/2-.12),h,-d/2,.24,r,d,c)
    s.box(s.w/2,h+r/2,(k-2)*d/4,s.w+.085,.17,Math.hypot(d/2,r)+.24,slate,0,0,k*Math.atan2(2*r,d))
  }
}
function shell(s,d,h,r,c,slate){
  s.box(s.w/2,h/2-.52,-(d+facingDepth)/2,s.w,h+1.04,d-facingDepth,c)
  s.cut=facade(placed(s,s.w/2,0,0,0),s.w,h,-1.04,c)
  s.block(s.w/2,-d/2,s.w,d)
  pitched(s,d,h,r,c,slate)
}
function stack(s,x,d,y,c){
  s.box(x,y-.33,-d,.74,2.94,1.25,c)
  s.box(x,y+1.19,-d,.91,.19,1.36,stone)
  for(const k of both)s.cyl(x,y+1.58,-d+k*.35,.155,.197,.68,brick,8)
}
function passage(s,x,d,h,r,spring,rise){
  const crown=spring+rise
  s.box(s.w/2,(h+crown)/2,-d/2,s.w,h-crown,d,ash)
  for(const k of both){
    const w=(k<0?x:s.w-x)-r,u=x+k*(r+w/2)
    s.box(u,crown/2-.48,-d/2,w,crown+.96,d,ash)
    s.block(u,-d/2,w,d)
    s.box(x+k*r,spring/2-.27,0,.3,spring+.54,.47,stone)
    for(let i=0;i<8;i++){
      const a=pi*i/16,b=a+pi/16,v=x+k*r*Math.cos(a),V=x+k*r*Math.cos(b)
      const y=spring+rise*Math.sin(a),Y=spring+rise*Math.sin(b)
      s.box((v+V)/2,(crown+(y+Y)/2)/2,-d/2,Math.abs(v-V)+.009,crown-(y+Y)/2+.012,d,ash)
      for(const z of [0,-d])s.beam(v,y,z,V,Y,z,.19,trim)
    }
  }
}
function range(a,b,A,B,d,h,r,n,levels=2,c=ash){
  const s=line(a,b,A,B)
  shell(s,d,h,r,c)
  const back=placed(s,s.w,-d,pi,0)
  for(const f of [s,back]){
    f.box(s.w/2,h-.16,.047,s.w,.21,.31,stone)
    f.box(s.w/2,.57,.057,s.w,.18,.28,old)
    for(let i=0;i<n;i++){
      const x=s.w*(i+.5)/n
      for(let j=0;j<levels;j++){
        const y=h*(j+.55)/levels
        if(j===0&&i===1)f.box(x,1.21,.074,1.19,2.63,.2,oak)
        else sash(f,x,y,0,Math.min(1.72,s.w/n*.51),Math.min(2.21,h/levels*.53),2,stone)
      }
    }
  }
  for(let i=2;i<n;i+=4)stack(s,s.w*i/n,d*.49,h+r,old)
  return s
}
function yard(ground,x,z,bearing,w,d){
  const [u,v]=world(x,z)
  ground.box(u,.019,v,w,.084,d,'#ae997e',-angle-bearing)
  ground.box(u,.066,v,w-4.95,.084,d-4.95,'#707d47',-angle-bearing)
}

// West of Queen's. The Warden's 1876–7 refacing has six first-floor
// windows. The garden gate separates No. 32 from the bookshop at 33.
function allSoulsEast(ground){
  wardensLodgings()
  range(721.8,205.69,713.59,163.11,6.59,7.14,2.37,10)
  range(716.22,167.38,686.4,172.53,7.46,7.12,2.41,8)
  range(692.07,183.17,714.95,178.69,6.01,7.4,1.97,6)
  range(693.19,166.24,699.19,165.33,5.37,4.63,1.49,2,1)
  range(700.57,149.47,704.14,165.93,7.65,7.79,2.49,4)
  range(719.61,153.92,721.11,132.02,5.93,7.43,1.58,5)
  range(703.06,132.02,708.87,132.08,9.41,5.91,1.84,2)
  range(704.44,139.86,714.25,139.95,4.66,5.24,1.98,2)
  for(const [a,b,A,B] of [[682.73,149.45,701.09,148.65],[701.09,148.65,703.49,115.01],
    [703.49,115.01,759.97,125.31],[759.97,125.31,766.87,125.32],[710.4,158.92,740.42,152.25],
    [740.42,152.25,765.73,157.57],[728.77,154.32,733.18,207.92],[729.22,210.13,725.55,188.92],
    [729.99,182.69,749.68,183.93],[749.68,183.93,756.84,193.41],[756.84,193.41,756.95,217.8]])
    wall(a,b,A,B,3.24)
  range(725.16,189.33,727.2,206.55,6.66,6.42,2.04,4)
  for(const [x,z,h] of [[719.28,214.72,14.6],[732.18,130.93,13.64],[754.58,178.8,11.82],[732.16,168,8.21]])
    tree(ground,...world(x,z),h)
}

export function stEdmund(ground){
  // Hall range and the small pedimented gate with the oriel on its right,
  // as in the early Queen’s Lane drawing reproduced by the Victorian Web.
  const s=line(843.98,180.14,836.04,211.98),d=7.73,g=16.38
  passage(s,g,d,10.35,1.07,2.51,.58)
  pitched(s,d,10.35,3.23,ash)
  for(const y of [.57,6.16,10.24])s.box(s.w/2,y,.04,s.w,.16,.37,stone)
  for(const x of [1.91,5.55,9.56,13.38,18.66,21.42,25.46,29.99]){
    sash(s,x,8.21,0,1.82,1.76,3)
    if(x<10)sash(s,x,3.74,0,1.67,3.94,3,stone)
    else{
      if(x!==21.42)sash(s,x,4.49,0,1.76,1.74,3,stone)
      sash(s,x,1.96,0,1.21,1.34,2)
    }
  }
  for(let i=0;i<7;i++){
    const x=s.w*(i+.5)/7
    gable(s,x,10.26,.07,2.72,2.54,ash)
    sash(s,x,11.01,.28,1.43,1.21,3)
    if(i%2===0)stack(s,x,4.4,13.41,old)
  }
  s.gable(g,3.69,.07,.57,1.29,3.61,ash,pi/2)
  for(const k of both){
    s.beam(g+1.87*k,3.69,.36,g,5.11,.36,.16,trim)
    s.box(g+1.37*k,1.74,.15,.36,3.81,.39,stone)
    s.box(g+1.37*k,2.42,.2,.57,.21,.55,trim)
  }
  s.box(g,3.52,.21,3.39,.27,.39,trim)
  s.ball(g,4.15,.43,.27,.39,.17,red)
  s.box(g,4.21,.62,.49,.081,.063,gilt)
  s.box(g,4.15,.62,.081,.46,.063,gilt)
  const origin=placed(s,s.w/2,0,0,0)
  const hall=building(origin,{id:'st-edmund-hall/queens-lane',width:s.w,depth:d,eaves:10.35,
    base:-.96,wall:material('ashlar',ash),period:1914,
    source:'Queen’s Lane drawing, Victorian Web. HE CC51/00325, May 1915 (catalogue caption).',
    inferred:'Oriel divisions, support profile, position and projection.'})
  hall.elevation('front',origin).bay({id:'oriel',x:21.03-s.w/2,y:4.86,width:2.74,height:2.17,
    projection:.93,joinery:'square',lights:4,rows:5,returnLights:1,surround:stone,trim,brackets:true})
  const north=range(848.76,186.69,883.42,187.72,6.93,7.13,3.22,9,2)
  for(let i=0;i<6;i++){
    const x=(i+.5)*north.w/6
    gable(north,x,7.04,0,2.86,2.13,ash)
    sash(north,x,7.9,.2,1.31,1.21)
  }
  range(881.23,207.51,843.29,200.74,5.94,7.62,2.51,9)
  const chapel=range(883.27,187.79,880.99,207.45,5.67,8.52,2.03,5,2)
  range(888.23,199.28,898.93,201.12,7.57,7.93,2.67,3,1)
  for(const k of both)chapel.cyl(6.72+1.31*k,1.97,.39,.23,.27,4.18,stone,10)
  chapel.gable(6.72,4.01,.36,.98,1.22,3.85,stone,pi/2)
  yard(ground,864.46,195.46,.09,36.45,16.56)
  // Vicarage garden wall, before the 1960s and 1970s college additions.
  wall(829.33,117.71,868.87,116.93,2.15)
  wall(868.87,116.93,889.35,122.37,2.15)
  wall(889.35,122.37,879.97,180.78,2.27)
  wall(895.5,195.61,933.84,200.16,2.41)
  stPeter(ground)
}
function eastHigh(){
  northShops()
  range(836.22,211.67,833.13,223.9,8.21,7.97,1.99,4)
  range(842.69,210.43,847.52,211.57,6.71,6.46,2.25,2)
  range(855.4,216.61,858.27,208.53,3.05,5.81,1.16,2)
  range(862.04,221.96,864.73,211.62,7.53,7.01,2.08,3,2,brick)
  range(874.49,226.05,879.01,214.93,4.52,5.28,1.47,3,2,old)
  // The two inn yards survive at this date. The rear ranges are conjectural
  // where the later Masonic Buildings (1906) cover the plots on the OS sheet.
  const inn=range(885.79,223.53,899.18,227.38,7.59,6.23,2.34,4)
  inn.sign('THE COACH & HORSES',inn.w/2,3.07,.3,7.43,.55,red,gilt)
  range(902.19,225.44,906.36,208.47,6.35,6.11,2.59,5,2,brick)
  range(897.59,205.93,919.04,211.89,5.71,5.94,1.96,6,2,old)
  range(916.97,231.08,920.84,216.45,6.12,6.11,1.91,4,2,brick)
  range(927.91,240.78,930.38,223.74,6.53,7.26,2.19,5)
  range(952.6,244.4,942.35,241.82,9.73,8.89,2.33,3,2,ash)
  wall(940.08,221.37,936.31,248.73,2.6)
}
// Follow each frontage independently. The paving stops at both sides of
// Queen's Lane and narrows against St Peter's churchyard.
function footways(ground){
  const stonework=['#b0a18e','#b9ad94','#c5b69e','#b7ac98','#b2a692']
  // Set out the High flags from the same datum as the lodge. Keep
  // the outer kerb straight past the projecting plinths and niches.
  const c=Math.cos(.0612),s=Math.sin(.0612)
  const edge=(x,z)=>[792.81+c*x-s*z,225.12+s*x+c*z]
  const queens=[]
  for(const k of both){
    for(const [lo,hi,setback] of [[0,1.62,0],[1.62,3.62,.67],[3.62,6.34,.39],[6.34,19.94,.16],[19.94,32.58,.16]]){
      const z=(3.58+setback)/2
      queens.push([...edge(k*lo,z),...edge(k*hi,z),3.58-setback])
    }
  }
  for(const [a,b,A,B,w] of [
    ...queens,[758.76,224.69,...edge(-32.58,1.87),3.42],
    [643.33,237.96,690.88,227.54,2.76],[690.88,227.54,727.42,224.25,3.48],
    [727.42,224.25,758.76,224.69,3.62],
    // The lower High profile supplies the paving east of Queen’s Lane.
    [826.24,228.67,829,181.23,1.04],[830.82,166.11,828.47,147.04,.91],
    [828.47,147.04,824.63,123.77,.93],[830.44,233.17,836.74,206.13,.99],
    [836.74,206.13,842.97,180.09,1.06]
  ]){
    const d=Math.hypot(A-a,B-b),yaw=-angle-Math.atan2(B-b,A-a)
    const n=Math.round(d/.93),rows=Math.ceil(w/1.47)
    for(let j=0;j<rows;j++){
      const side=w*((j+.5)/rows-.5)
      for(let i=0;i<n;i++){
        const t=(i+.5)/n
        const [x,z]=world(a+(A-a)*t-(B-b)*side/d,b+(B-b)*t+(A-a)*side/d)
        layFlag(x,z,yaw,d/n-.014,w/rows-.017,0,stonework)
        ground.box(x,-.063,z,d/n-.014,.27,w/rows-.017,stonework[(i+3*j)%5],yaw)
      }
    }
  }
}
export function highNorth(ground){
  footways(ground)
  queensCollege(ground)
  allSoulsEast(ground)
  stEdmund(ground)
  eastHigh()
}
