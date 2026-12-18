import {entrance} from '../../activity/doors.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import {framedSash} from '../../core/sash.js'
import {osneyCemetery} from './osneyCemetery.js'
import {osneyFrontages} from './osneyFrontages.js'
import {frideswide} from './frideswide.js'
import {botleyWest,botleyRoads,botleyDeck,gradeBotley} from './botley.js'
import {osneyMill,millDeck} from './osneyMill.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'

// BNG offsets from SP 51000 06500. OS frontage runs, splits and service
// alleys. Oxford City Council, Osney Town Conservation Area Appraisal and
// West Oxford Character Study part 1. Heights based on EA surface profiles.
// The survey postdates the scene. Plot divisions and finishes are inferred.
const botley=[[-977,284],[-875,284],[-825,282.2],[-773,278.5],[-703,271.2],
  [-640,267.7],[-591,265.2],[-580,257.3],[-568,253],[-552,250.7],[-535,248.9]]
// NLS OS Osney inset, SP 502 060. Fit the terrace runs and the
// convex bank separately. The river walk widens below North Street.
// The footway split is inferred where the plate shows only plot lines.
export const eastStreet=profiledStreet([
  [-697.6,271,5.25,1.64,1.87],[-699.4,294.3,5.4,1.76,2.21],[-697.3,321,5.5,2.36,3.36],
  [-694.6,350,5.6,2.77,3.31],[-690.8,385,5.6,2.87,2.93],[-688.6,405,5.5,2.97,3.42],
  [-686.5,432,5.4,3.25,3.06],[-686.3,448,5.3,3.26,2.57],[-687.2,476,5.2,2.76,3.15],
  [-690.6,499,5.2,2.51,2.72],[-692.7,522.5,5.25,2.16,2.24]
],true)
export const bridgeStreet=profiledStreet([
  [-773,278.5,5.4,1.35,1.35],[-773,289,5.4,1.35,1.35],[-771.8,297.9,5.4,1.81,1.83],
  [-768.7,322,5.5,1.89,1.75],[-766.5,340,5.4,1.73,1.62],[-765.5,350,5.4,1.62,1.52],
  [-761.9,388,5.4,1.99,1.79],[-759,412,5.4,1.58,1.52],[-756.2,438,5.5,1.61,1.85],
  [-753.5,464,5.6,1.98,2.05],[-750.3,495,5.6,2.18,1.79],[-747,527.8,5.5,1.86,1.72],
  [-735.4,596.7,5.4,1.46,1.36]
],true)
const west=profiledStreet([
  [-771.8,297.9,5.5,1.7,1.6],[-787,298.6,5.5,1.65,1.23],[-794.2,303.5,5.4,1.7,1.26],
  [-813.7,327,5.3,1.61,1.39],[-822.9,340.1,5.2,1.46,1.44],[-830.2,354,5.2,1.51,1.46],
  [-833.9,366,5.3,1.85,1.61],[-833.2,386,5.4,1.98,1.67],[-830.7,420,5.7,1.69,2.09],
  [-826.7,461,5.8,1.78,1.61],[-824.4,486,5.8,2.16,1.6],[-822.4,512,5.6,2.86,1.54],
  [-822.4,537,5.4,1.86,1.52]
],true)
const mill=[[-601,265.7],[-595.1,302.4],[-590.1,338],[-584,365.9],[-578,404],[-565,486.5],[-561.1,514.5]]
const abbey=[[-640,267.7],[-644,230],[-655.9,153.4],[-656.5,134],[-650.1,104.2],
  [-635.8,70],[-618.3,43.8],[-616.5,25],[-621.3,-18],[-624.3,-59]]
export const osneyRoads=[
  [botley,9.7,true],[[[-592,265.2],[-580,261.8],[-559,258.45],[-535,255.35]],2.45,false],
  // Access to the parish school, St Frideswide's and the vicarage.
  [[[-864,284],[-864.2,297],[-859,302],[-858,307]],2.12,false],
  [[[-948,431],[-928,432],[-922,432]],2.16,false],
  // The cemetery paths run past the lodge to Underwood's chapel.
  [[[-532,480],[-530.94,486.45],[-528,501],[-522.4,525],[-513,567],[-503,613]],2.36,false],
  [[[-523,525],[-494,525],[-467,604],[-513,615]],1.68,false],
  [[[-522.4,525],[-539,528],[-529,598],[-508,595]],1.73,false],
  [[[-494,525],[-483,554],[-464,546]],1.3,false],
  [[[-503,613],[-502,634]],1.3,false],
  [[[-522.4,525],[-524,515.4],[-507,515.4],[-506,525]],1.34,false],
  // Mill lane and branch into the wharf.
  [[[-561.1,514.5],[-572,522],[-581,548],[-591,568],[-602,587],[-611,598]],4.55,false],
  [[[-591,568],[-605,574],[-622,570]],2.8,false],
  // Riverside path, sluice and lock approaches on the Osney sheet.
  [[[-692.7,522.5],[-686.5,526],[-683,551],[-685,580],[-683.5,598.93]],1.84,false],
  [[[-735.4,596.7],[-716,598],[-705,597.5],[-684,599],[-666,593],[-664,606],[-662,620],[-643,640],[-631,656],[-631,666],[-642,684],[-639,693],[-607,724]],1.87,false],
  [[[-662,620],[-665,621],[-669,632]],1.58,false],
  [[[-622,594],[-637,599.3],[-641,595.2],[-648,585]],1.73,false],
  [[[-646,624],[-630,646],[-619,649],[-611,643]],1.81,false],
  eastStreet,bridgeStreet,west,
  [[[-771.8,297.9],[-735,296],[-699.4,294.3]],5.2,true],
  [[[-822.4,537],[-747,527.8],[-692.7,522.5]],6.3,true],
  [[[-826.7,461],[-853,462.2],[-883.5,464.2],[-899,462],[-958,452]],5.2,true],
  [mill,6.76,true],
  [[[-584,365.9],[-628.5,376.1],[-669.9,381.3]],5.44,true],
  [[[-628.5,376.1],[-621.4,420.2],[-616,462.1]],5.1,true],
  [[[-647,498.7],[-616,494.2],[-565,486.5],[-524,477.9],[-490,470]],5.72,true],
  [[[-455,464],[-425,459]],4.5,true],
  [[[-441.1,249.9],[-441,264],[-440.1,302],[-437.8,353],[-433.7,380],[-430,412],[-425,459],[-418,484]],6.65,true],
  // Rear access to the timber yards and the two breaks in Arthur Street.
  [[[-595.1,302.4],[-607,303.2],[-622.4,305.3],[-631.8,306.1]],2.38,false],
  [[[-616,462.1],[-628.2,464.1],[-655.3,468.1]],2.13,false],
  [[[-879.5,488.6],[-850.8,487.4],[-824.2,486]],1.69,false],
  [[[-797,280.6],[-798.9,225],[-803.5,116],[-809,-32]],2.15,false],
  [[[-743.3,275.6],[-746.5,207],[-752.2,81.5],[-739,-39]],2.15,false],
  [[[-752.2,81.5],[-718.4,82.2],[-709,-39]],1.92,false],
  [abbey,6.35,true],
  [[[-591,265.2],[-588.2,215.6],[-586.5,176],[-592.1,150],[-598.7,92.1],[-603.6,49],[-608,45],[-618.3,43.8]],6.7,true],
  [[[-655.9,153.4],[-592.1,150]],5.9,true],
  ...botleyRoads
]

// Give the carriageway, stone footways and handrails one level over the river.
const deckLevel=58.65-64,turn=.079,cos=Math.cos(turn),sin=Math.sin(turn)
// Short spans over the backwater at Bridge Street and Swan Street.
// Deck heights and simple timber parapets are inferred from the approaches.
const spans=[[-773,289,Math.PI/2,16,6.3,-6.85],[-886,465,.052,19,5.6,-7.15]]
export function osneyDeck(a,b){
  const deck=botleyDeck(a,b)??millDeck(a,b)
  if(deck!=null)return deck
  for(const [x,z,t,length,width,h] of spans){
    const u=a-x,v=b-z,c=Math.cos(t),s=Math.sin(t)
    if(Math.abs(u*c-v*s)<=length/2&&Math.abs(u*s+v*c)<=width/2)return h
  }
  const x=a+688,z=b-270
  if(Math.abs(x*cos-z*sin)>17)return null
  const v=Math.abs(x*sin+z*cos)
  return v<=5.325?deckLevel+(v>3.865?.12:0):null
}
export function gradeOsney(){
  gradeBotley()
  gradeTerrain(-725,250,-650,290,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const u=Math.abs(a+688),v=Math.abs(b-270+.079*(a+688))
    if(u>36||v>15)return h
    const blend=Math.max(0,(u-21)/15,(v-9.6)/5.4,Math.min(1,(15-u)/5))
    return h+(deckLevel-.004-h)*(1-blend)
  })
}
const brick='#a1593d',red='#8d4837',stock='#ba9162',cream='#e8d7b9',ash='#c9b596',iron='#303335',slate='#565459',glass='#394849'
const paint=['#303d38','#513029','#32424c','#774438','#405147','#53322f']
const both=[-1,1],pi=Math.PI
export function osney(s){
  frideswide(s)
  osneyCemetery(s)
  osneyFrontages(s)
  osneyMill(s)
  botleyWest(s)
  let seed=1851
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // A left-to-right baseline viewed from the street, positive v outwards.
  function frontage(a,b,A,B){
    const x=(a+A)/2,z=(b+B)/2
    return placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  }
  function shell(g,w,d,h,r,c){
    g.block(0,-d/2,w,d)
    if(c===cream||c===ash)g.box(0,(h-1.1)/2,-d/2,w,h+1.1,d,c)
    else masonry(g,0,(h-1.1)/2,-d/2,w,h+1.1,d,c,0,'brick')
    g.gable(0,h,-d/2,w,r,d,c)
    for(const k of both)g.box(0,h+r/2,-d/2+k*d/4,w+.17,.16,Math.hypot(r,d/2)+.24,slate,0,0,k*Math.atan2(2*r,d))
    g.box(0,h+r,-d/2,w+.12,.18,.23,red)
    g.box(0,h-.07,.04,w,.17,.26,iron)
  }
  function sash(g,u,y,v,W=1.03,H=1.38,bar=true){
    framedSash(g.box,u,y,v,W,H,glass,cream,ash,bar?2:1)
    g.box(u,y+H/2+.175,v+.037,W+.42,.166,.152,ash)
  }
  function stack(g,u,y,v,c){
    g.box(u,y+.31,v,.69,1.87,1.21,c)
    for(const H of [1.02,1.23])g.box(u,y+H,v,.82,.124,1.38,red)
    for(const k of both)g.cyl(u,y+1.557,v+k*.288,.121,.169,.558,'#b76948',8)
  }
  function door(g,u,col,arch){
    const {box}=g
    entrance(box,u,.14,1,2.08,col,ash,.18)
    box(u,2.483,.062,1.23,.324,.17,ash)
    box(u,2.488,.178,.97,.213,.064,glass)
    box(u,.062,.25,1.31,.236,.62,ash)
    if(arch)for(let j=0;j<9;j++){
      const a=(j+.5)*pi/9
      box(u+.607*Math.cos(a),2.43+.327*Math.sin(a),.132,.214,.168,.204,cream,0,Math.atan2(-.327*Math.cos(a),.607*Math.sin(a)))
    }
  }
  // A ruled plot between the rear wall and the surveyed parcel boundary.
  // Keep both ends independently located where plots fan out on the bends.
  // The paving, cinders, garden paths and planting beds share one mesh.
  const positions=[],colours=[],indices=[]
  const mix=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t]
  const lengths=([x,z],[X,Z])=>Math.hypot(x-X,z-Z)
  const earth=['#856849','#816749','#716044','#8f7859','#746346']
  const greens=['#78804b','#727840','#657441','#727044','#838953']
  const paving=['#a29177','#998268','#978973','#8b8069']
  const boundary=['#745643','#795643','#785449','#645240','#705448']
  const sample=list=>list[Math.floor(rand()*list.length)]
  function surface(a,b,c,d,y,tint){
    const count=Math.max(1,Math.ceil(Math.max(lengths(a,c),lengths(b,d))/2.9))
    const col=new T.Color(tint)
    for(let i=0;i<=count;i++){
      const base=positions.length/3
      const [x,z]=mix(a,c,i/count),[X,Z]=mix(b,d,i/count)
      positions.push(x,y,z,X,y,Z)
      colours.push(col.r,col.g,col.b,col.r,col.g,col.b)
      if(i)indices.push(base-2,base-1,base,base,base-1,base+1)
    }
  }
  function divide([x,z],[X,Z],h,w,col,solid=true){
    const yaw=Math.atan2(z-Z,X-x),L=Math.hypot(X-x,Z-z)
    s.box((x+X)/2,h/2-.16,(z+Z)/2,L,h+.32,w,col,yaw)
    if(solid)s.obstacle((x+X)/2,(z+Z)/2,L,w,yaw)
  }
  function backPlot(g,u,pitch,depth,entry,c,d,last){
    const a=g.point(u-pitch/2,-depth),b=g.point(u+pitch/2,-depth)
    const len=lengths(mix(a,b,.5),mix(c,d,.5))
    if(len<1.45)return
    const point=(r,t)=>mix(mix(a,b,r),mix(c,d,r),t)
    const section=(x,X,t,T,y,col)=>surface(point(x,t),point(X,t),point(x,T),point(X,T),y,col)
    const yard=Math.min(1,(4.42+rand()*2.32)/len)
    section(0,1,0,yard,.058,sample(paving))
    if(yard<1){
      section(0,1,yard,1,.048,sample(greens))
      const left=entry>u?.12:.77
      section(left,left+.135,yard,.99,.081,sample(paving))
      const lo=entry>u?.32:.11,hi=lo+.56
      if(len>9){
        const count=len>15?3:1
        for(let i=0;i<count;i++){
          const t=yard+(1-yard)*i/count
          section(lo,hi,t+.024,t+(1-yard)*.82/count,.073,rand()>.45?sample(earth):sample(greens))
        }
      }
    }
    // Close-boarded divisions thin out into low hedges at the far end.
    const h=1.02+rand()*.28,edge=mix(a,c,yard)
    divide(a,edge,h,.135,sample(boundary))
    if(yard<.94)divide(edge,c,h*.79,.29,sample(['#475431','#55613a','#615b3a','#506036']))
    divide(c,d,.89,.16,sample(boundary))
    if(last)divide(b,d,1.04,.16,sample(boundary))
    if(len>4.2){
      const extension=Math.min(len*.56,2.1+rand()*2.73)
      const w=Math.min(pitch*.48,2.38),H=rand()>.82?4.66:2.64+rand()*.46
      const U=u+Math.sign(entry-u)*(pitch-w-.2)/2
      g.box(U,H/2-.49,-depth-extension/2,w,H+.98,extension,sample([brick,red,stock]))
      g.box(U,H+.098,-depth-extension/2,w+.22,.16,extension+.29,slate,0,0,-.115)
      g.box(U,H-.43,-depth-extension-.051,.787,.617,.104,glass)
      g.obstacle(U,-depth-extension/2,w,extension)
      if(H>4)g.box(U,1.12,-depth-extension-.08,.95,2.23,.14,sample(paint))
    }
    if(len>9&&rand()<.42){
      const [x,z]=point(entry>u?.7:.3,1-1.26/len)
      const yaw=Math.atan2(c[1]-d[1],d[0]-c[0])
      s.box(x,.868,z,1.72,2.12,1.9,sample(boundary),yaw)
      s.box(x,1.956,z,1.92,.127,2.12,sample([slate,'#665f54']),yaw,0,-.139)
      s.obstacle(x,z,1.72,1.9,yaw)
    }
    if(len>12&&rand()<.21){
      const [x,z]=point(.49,.63+rand()*.13)
      tree(s,x,z,3.65+rand()*2.26,seed)
    }
  }
  function row(a,b,A,B,n,c=brick,h=5.57,d=7.11,style='',rear){
    const L=Math.hypot(A-a,B-b),w=L/n
    const pair=style==='pair',bay=pair||style==='bay',band=style==='band'
    // Step longer rows at party walls to follow the fall to the south.
    for(let i=0;i<n;){
      const m=pair?Math.min(2,n-i):n-i>8?6:n-i
      const start=i/n,end=(i+m)/n
      const g=frontage(a+(A-a)*start,b+(B-b)*start,a+(A-a)*end,b+(B-b)*end)
      const {box}=g,W=w*m-(pair&&m===2?.66:0),pitch=W/m,r=.302*d
      shell(g,W,d,h,r,c)
      const accent=c===stock?red:stock
      if(style)box(0,2.94,.049,W,.154,.15,accent)
      if(band||pair)for(const y of [2.32,h-.47])box(0,y,-.054,W,.103,.14,accent)
      for(let j=0;j<m;j++){
        const u=(j+.5)*pitch-W/2,k=(j+i)%2?-1:1,win=u-k*pitch*.19,entry=u+k*pitch*.26
        const colour=paint[Math.floor(rand()*paint.length)],tall=h>7.6
        door(g,entry,colour,style!=='')
        for(const [l,r] of [[u-pitch/2,entry-.5],[entry+.5,u+pitch/2]]){
          box((l+r)/2,.271,.019,r-l,.294,.107,red)
          if(band||pair)box((l+r)/2,1.12,-.054,r-l,.103,.14,accent)
        }
        if(bay){
          box(win,1.51,.396,1.89,3.06,.861,ash)
          box(win,3.107,.462,2.088,.204,1.159,slate)
          for(const t of both)sash(placed(g,win+t*.945,.45,t*pi/2,0),0,1.643,0,.439,1.41,false)
        }
        sash(g,win,1.647,bay?.8265:0,bay?1.312:1.086,1.484)
        for(let l=1;l<=(tall?2:1);l++){
          const y=l*(tall?h/3:h/2)+1.383
          sash(g,win,y,0,1.047,l===2?1.17:1.361)
          if(pitch>4.75||style==='pair')sash(g,entry,y,0,.801,1.17)
        }
        if(band||pair)for(let l=-2;l<=2;l++)
          box(win+.26*l,5.232-.022*l*l,.133,.222,.173,.106,accent,0,-l*.095)
        if(j%2===0)stack(g,u+pitch*.37,h+r,-d*.52,brick)
        if(j%2===0)g.cyl(u-pitch*.48,h/2,.145,.043,.053,h,iron,6)
        for(const y of [1.53,4.08]){
          box(win,y,-d-.054,1.036,1.298,.139,cream)
          box(win,y,-d-.136,.88,1.133,.062,glass)
          box(win,y,-d-.18,.91,.066,.079,cream)
        }
        if(rear){
          const index=i+j
          const end=t=>[rear[0]+(rear[2]-rear[0])*t/n,rear[1]+(rear[3]-rear[1])*t/n]
          backPlot(g,u,pitch,d,entry,end(index),end(index+1),index===n-1)
        }
        if(bay){
          box(win,.347,2.31,pitch*.55,.83,.173,c)
          box(win,.816,2.31,pitch*.55+.11,.123,.26,ash)
          for(const t of both)box(win+t*pitch*.267,.503,2.31,.279,1.088,.29,c)
        }
      }
      if(band&&i===0){
        const endWall=placed(g,-W/2,-d/2,-pi/2,0)
        for(const y of [1.12,2.32,4.18,h-.47,h+.11])endWall.box(0,y,.019,d,.13,.12,accent)
        for(let t=-1;t<=1;t++)endWall.box(t*1.25,h+.689,.061,.651,.651,.09,accent,0,pi/4)
      }
      i+=m
    }
  }
  // The last four numbers, when present, are the two rear boundary corners.
  // Osney Town. Bridge Street, East Street and West Street run with
  // the bend of the cut. Keep the breaks for stabling and the river steps.
  const houses=[
    [-730,300,-748.6,301.5,4,stock,5.87,7.66,'band',[-728,331,-747,333]],
    [-753.8,303,-766.7,303.5,2,ash,6.24,10.58,'',[-752,334,-764,335]],
    [-704.4,320.8,-705.7,303.1,1,cream,8.5,11.4,'bay',[-718,324,-719,304]],
    [-696.5,389.6,-700.7,351,8,stock,5.51,7.9,'',[-727,392,-731.2,354]],
    [-701.1,350.7,-701.7,329.5,4,red,5.67,7.11,'band',[-731.2,354,-733,332]],
    [-695.6,405.3,-696.4,390.1,3,cream,5.6,6.41,'',[-725.5,409,-727,392.4]],
    [-691.6,447.8,-694.1,417.4,6,brick,5.67,7.2,'band',[-722.1,451,-724.9,420.7]],
    [-693,460.4,-692,448.2,2,stock,5.67,7.93,'',[-721.4,463,-722.1,451]],
    [-693.6,475,-693.4,464.3,2,ash,5.81,7.1,'',[-720.2,477,-721.3,466]],
    [-696.1,499.6,-693.9,475.2,5,red,5.69,7.9,'',[-718.5,501,-720.2,477]],
    // Bridge Street east, including the narrow yards behind East Street.
    [-761.4,349.3,-757.1,388.5,8,stock,5.83,7.17,'',[-733.5,346,-728.4,385.5]],
    [-757,388.5,-754.8,411.5,5,brick,5.63,7.7,'',[-728.4,385.5,-726.6,408.6]],
    [-754.6,411.8,-753.1,418.2,1,ash,5.93,11.2,'',[-726.6,408.6,-726.1,415.2]],
    [-753.1,418.2,-751.4,447.2,6,red,5.79,7.67,'band',[-726.1,415.2,-723.7,444]],
    [-751.2,447.3,-748.6,462.7,3,brick,5.73,8.9,'',[-723.7,444,-722.4,459.9]],
    [-748.5,462.8,-745.3,501.2,8,stock,5.73,7.5,'',[-722.4,459.9,-719.9,498.1]],
    // West frontage and the exposed side of the school plot.
    [-770.6,339.6,-772.6,325.1,3,red,5.5,7.4,'',[-801.5,343,-802.8,330]],
    [-769.5,353.5,-770.6,339.6,3,cream,5.6,7.73,'',[-800.4,357,-801.5,343]],
    [-766.4,388.2,-769.4,353.5,7,stock,5.64,7.8,'',[-796.8,391.2,-800.4,357]],
    [-763,411.6,-766.4,388.2,5,brick,5.59,7.54,'',[-794.5,415.4,-796.8,391.2]],
    [-761.1,428.2,-763,411.6,4,stock,5.5,7.4,'',[-793.2,431.6,-794.5,415.4]],
    [-758,454.6,-761,428.2,5,red,5.88,8.26,'band',[-790.4,458.4,-793.2,431.6]],
    [-755.3,480.5,-758,454.6,5,brick,5.75,7.58,'',[-788,483.6,-790.4,458.4]],
    [-753.7,505.1,-755.3,480.5,5,stock,5.61,7.6,'',[-785.7,508,-788,483.6]],
    // West Street. Narrow triangular lots at the northern bend.
    [-811.1,329.4,-819.7,342,3,ash,5.54,7.8],
    [-820,342.3,-829.1,364.2,5,brick,5.69,8,'',[-801.8,338.1,-799.8,361.4]],
    [-829.1,364.3,-826.2,394.5,6,red,5.75,8.2,'',[-799.8,361.4,-796.7,391.2]],
    [-826.2,394.6,-823.6,428.5,7,stock,5.7,8.14,'',[-796.7,391.2,-793.6,425.3]],
    [-823.6,428.5,-820.5,458.5,6,brick,5.62,7.44,'',[-793.6,425.3,-791,455.5]],
    [-820.5,458.5,-818.3,478.8,4,cream,5.66,9,'',[-791,455.5,-788.9,475.8]],
    [-818.2,478.8,-814.9,512.3,7,stock,5.53,7.61,'',[-788.9,475.8,-786.3,509.6]],
    [-833.1,434,-836.2,396,8,stock,5.87,8.81,'band',[-862,436.3,-848.3,398]],
    [-831.1,456.7,-832.8,437.3,4,red,5.89,9.53,'band',[-872.4,458.6,-862,439.7]],
    [-828.4,483.3,-830.6,464.6,4,stock,5.65,9.14,'band'],
    [-826.8,514.7,-829.3,488.3,5,brick,5.76,9.37,'band',[-850.5,516,-850.6,489.8]],
    [-847.7,465.1,-878.8,467,6,red,5.55,8.46,'',[-846.4,485.8,-879.7,487]],
    // South Street and its continuation towards the weir.
    [-817.8,530.2,-754.3,522.9,13,ash,7.94,8.51,'band'],
    [-744.2,521.4,-713.8,517.3,6,cream,7.89,8.82],
    [-753.6,533.4,-816.3,540.2,13,brick,5.78,8.93,'band',[-748.2,557.9,-813.7,561.5]],
    [-697.4,527.6,-742.5,532.7,9,stock,5.48,8.24,'',[-700.4,542,-738.7,548.9]],
    [-739,591.2,-745,563.7,6,red,5.42,8.82,'',[-752.5,594.1,-759.9,566.7]],
    [-738.7,559.6,-731.2,590,6,brick,5.61,8.73,'',[-723.4,555.6,-717.2,586.6]],
    // Castle's Mill Street houses and the railway-facing ends.
    [-590,279.3,-585.4,312.2,7,stock,5.5,7.89,'',[-555.7,276.7,-548.8,307.2]],
    [-585.4,312.2,-580.8,340.6,6,red,5.54,7.56,'',[-548.8,307.2,-542.3,334.3]],
    [-580.7,340.7,-574.4,384.1,9,brick,5.53,7.81,'',[-542.3,334.3,-533.8,375.9]],
    [-574.4,384.1,-568.4,420.7,8,brick,5.56,7.74,'',[-533.8,375.9,-528.7,414]],
    [-568.4,420.8,-563,453.6,7,red,5.63,7.74,'',[-528.7,414,-521.3,446]],
    [-563,453.7,-559.8,481.6,6,brick,5.63,7.17,'',[-521.3,446,-516.9,473.2]],
    [-593.6,350.1,-600.6,305.3,9,brick,5.63,8.1,'',[-617.6,354,-622.7,308.8]],
    [-581.1,411.8,-587.9,370.5,8,red,5.67,7.17,'',[-599.2,414.9,-605.9,373.3]],
    [-575.1,453.8,-581.1,411.8,9,stock,5.63,7.75,'',[-592.6,456.1,-599.2,414.9]],
    [-570.1,481.6,-574.9,453.8,5,brick,5.72,9.16,'',[-588.9,484.3,-592.6,456.1]],
    [-565.2,512.8,-567.95,490.6,5,brick,5.83,8.87,'',[-579.8,514.9,-581.7,492.8]],
    [-670.4,375.1,-614,363.5,12,brick,5.8,8,'',[-670.6,361.6,-615.9,351]],
    [-622.1,378.4,-608.3,456.1,17,brick,5.73,7.33,'',[-604.9,375.8,-590.5,453.8]],
    [-621.2,446.7,-631.7,379.3,14,red,5.76,8.24,'',[-639.4,449.6,-647.5,381.6]],
    [-649.3,495.3,-587.9,484.3,12,brick,5.84,8,'',[-653,468.1,-591.9,457.8]],
    [-580.1,492.7,-646.7,503.1,13,stock,5.64,8.63,'',[-578.4,522,-645.2,530.7]],
    // Botley Road: larger front rooms above the shopfronts.
    [-571.1,271.8,-589.4,273.5,3,brick,7.92,7.33,'band'],
    // 1877–86 Cripley estate. East and west faces of Abbey Road.
    [-617.1,-58.5,-611,35.5,18,brick,6.1,9.31,'pair',[-601,-58.8,-594.7,34.9]],
    [-623.1,22.6,-629.4,-57.1,16,stock,6.02,8.87,'pair',[-639,19.1,-644.6,-56.1]],
    [-640.5,66,-623.1,22.6,8,red,6.05,9.43,'pair',[-660.8,57.7,-639,19.1]],
    [-645.3,78.7,-640.8,66.4,2,ash,6.03,10.32],
    [-662.5,126.9,-650.1,93.4,6,brick,6.18,9.81,'pair',[-687,121.2,-672,84.2]],
    [-661.8,150.5,-662.5,128.1,4,stock,6.16,9.33,'pair',[-688,151.7,-687,122.8]],
    [-659,170.1,-661.6,156.1,2,red,6.27,10.75,'pair',[-684.9,172.3,-687.1,158.9]],
    [-630.6,77.2,-641.7,102.5,5,brick,5.98,9.73,'pair',[-620.2,80.4,-623.2,108.4]],
    [-641.7,102.5,-649.9,133,6,brick,6.05,8.83,'pair',[-623.2,108.4,-622.4,131]],
    [-649.9,133.3,-649.3,147.7,2,stock,6.19,10.41,'pair',[-622.4,131,-621.3,145.4]],
    [-644.1,163.1,-640.6,194.7,6,brick,6.16,9.97,'pair',[-628.9,161.7,-624.4,193.6]],
    [-640.6,194.7,-637.1,228.3,6,red,6.23,9.73,'pair',[-624.4,193.6,-619.6,226]],
    [-596.7,144.8,-608.3,52.6,18,stock,6.03,9.61,'pair',[-620.2,146.2,-621,62.7]],
    [-594.6,171.9,-596,159.2,2,red,6.1,9.86,'pair',[-626.3,175,-627.4,161.5]],
    [-596.7,203.5,-594.5,175.6,5,brick,6.03,9.81,'pair',[-621.5,205.5,-626.1,178.6]],
    [-598.5,224.3,-596.8,203.5,4,brick,6.12,10.26,'pair',[-618.7,225.4,-621.5,205.5]],
    // Beckett Street returns to the edge of the St Thomas plate.
    [-435.2,265.3,-434.4,284.8,3,brick,6.05,8.79],
    [-434.9,297.4,-433.6,320.8,4,stock,5.87,9.19]
  ]
  for(const house of houses)row(...house)
  // Twenty Pound Meadow, allotted from 1890. The three track boundaries
  // are on the survey. The vegetable strips and timber huts are inferred.
  function allotments(a,b,c,d,n){
    for(let i=0;i<n;i++){
      const near=mix(a,c,(i+.04)/n),far=mix(a,c,(i+.94)/n)
      const right=mix(b,d,(i+.04)/n),end=mix(b,d,(i+.94)/n)
      const m=3+Math.floor(rand()*4)
      for(let j=0;j<m;j++){
        const lo=(j+.04)/m,hi=(j+.96)/m
        surface(mix(near,right,lo),mix(near,right,hi),mix(far,end,lo),mix(far,end,hi),.06,rand()<.54?sample(greens):sample(earth))
      }
      const [x,z]=mix(mix(near,far,.54),mix(right,end,.54),i%2?.087:.91)
      if(rand()<.23){
        s.box(x,.826,z,2.83,2.41,2.55,sample(boundary),.05)
        s.box(x,2.071,z,3.17,.152,2.85,slate,.05,0,.177)
        s.obstacle(x,z,2.83,2.55,.05)
      }else if(rand()<.14)tree(s,x,z,3.44+rand()*2.61,seed)
    }
  }
  allotments([-841,272],[-801,269],[-855,-22],[-813,-27],35)
  allotments([-795,269],[-747,265],[-801,86],[-755,86],22)
  allotments([-801,80],[-755,80],[-805,-27],[-742,-32],14)
  allotments([-748,79],[-722,79],[-736,-34],[-713,-33],14)
  allotments([-746,264],[-703,260],[-749,143],[-713,143],15)
  allotments([-749,141],[-713,141],[-749,86],[-699,86],7)
  // The hedgerow follows the outer ditch, leaving the field entrances open.
  for(const line of [[[-858,-25],[-854,63],[-850,151],[-845,274]],
    [[-749,-36],[-785,-32],[-854,-25]],[[-717,139],[-709,190],[-704,252]],
    [[-846,399],[-857,424],[-873,458]],[[-737,601],[-782,580],[-809,565]]]){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],n=Math.ceil(lengths(a,b)/5)
      for(let j=0;j<n;j++){
        const [x,z]=mix(a,b,(j+.5)/n)
        s.ball(x,.67,z,3.17,.75+rand()*.53,1.16,sample(['#50592e','#536132','#4c592c']),Math.atan2(a[1]-b[1],b[0]-a[0]))
      }
    }
  }
  const soil=new T.BufferGeometry()
  soil.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  soil.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  soil.setIndex(indices)
  soil.computeVertexNormals()
  const gardens=new T.Mesh(soil,new T.MeshLambertMaterial({vertexColors:true}))
  gardens.receiveShadow=true
  s.add(gardens)

  function inn(a,b,A,B,d,h,name,paint){
    const g=frontage(a,b,A,B),W=Math.hypot(A-a,B-b)
    shell(g,W,d,h,d*.289,ash)
    g.box(0,1.63,.06,W-.08,3.31,.25,paint)
    door(g,0,paint,false)
    const n=W>14?3:2
    for(const k of both){
      for(let i=0;i<n;i++){
        const u=k*(.9+(W/2-1.1)*(i+.5)/n)
        sash(g,u,1.664,.19,(W/2-1.1)/n-.38,1.72)
        sash(g,u,4.589,.038,1.24,1.57)
        if(h>8)sash(g,u,7.39,.038,1.18,1.27)
      }
      stack(g,k*(W/2-.71),h+d*.289,-d*.5,brick)
      const end=placed(g,k*W/2,-d/2,k*pi/2,0)
      for(const u of [-d*.23,d*.23])for(const y of [1.62,4.56])sash(end,u,y,0)
      end.box(0,3.13,.09,d,.39,.29,paint)
    }
    g.box(0,3.22,.261,W+.16,.751,.369,paint)
    for(const y of [2.837,3.62])g.box(0,y,.307,W+.24,.111,.429,cream)
    g.sign(name,0,3.235,.469,Math.min(W-.39,8.26),.687,paint,'#ecd094')
    g.box(-W*.39,4.4,.886,.082,.109,1.92,iron)
    g.box(-W*.39,3.68,1.28,.128,1.132,.939,paint)
    for(const k of both)g.sign('ALES',-W*.39+k*.074,3.69,1.28,.919,.534,paint,cream,k*pi/2)
  }
  inn(-773.78,317.56,-774.94,304.31,9.31,6.19,'HOLLY BUSH INN','#2c4433')
  inn(-711.96,516.62,-697.31,515.47,9.02,6.43,'THE WATERMAN','#484155')
  row(-665.36,261.84,-649.83,260.05,2,ash,6.24,10.76,'band')
  function works(a,b,A,B,d,h,n,material=red){
    const g=frontage(a,b,A,B),w=Math.hypot(A-a,B-b)
    shell(g,w,d,h,d*.277,material)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      for(const k of both){
        const p=placed(g,k*u,k>0?0:-d,k>0?0:pi,0)
        if(i===0){
          p.box(0,1.62,.08,2.48,3.39,.21,'#504232')
          for(let j=-4;j<=4;j++)p.box(j*.267,1.57,.19,.047,3.14,.047,'#382f26')
          for(const y of [.44,2.58])p.box(0,y,.215,2.44,.102,.067,iron)
        }else{
          const y=h*.565,H=h*.51
          p.box(0,y,.081,1.85,H,.19,glass)
          for(let t=-1;t<=1;t++)p.box(t*.443,y,.199,.058,H,.058,iron)
          for(let j=1;j<5;j++)p.box(0,y+H*(j/5-.5),.204,1.86,.055,.059,iron)
          p.box(0,y-H/2,.169,2.08,.159,.29,ash)
        }
        p.box(w/n*.48,h/2,.113,.313,h,.371,material)
      }
    }
    return g
  }
  // Two builders' yards north of Russell Street and the Abbey Road timber yard.
  works(-669,352.9,-619.3,345.1,7.25,4.09,10)
  works(-676.1,318.9,-632.1,312.5,6.89,4.36,9,brick)
  works(-618.4,344.6,-622.47,312.2,5.49,4.66,6)
  works(-671.62,232.3,-677.21,174,7.36,4.21,10,brick)
  for(let j=0;j<6;j++){
    const g=placed(s.level(-661,183+j*7),-661+j*.84,183+j*7,.128,0)
    for(let i=0;i<7;i++)g.box(0,.11+i*.186,0,8.16-rand(),.158,1.434,'#ad7951')
  }
  // Baptist Sunday school on Bridge Street (1864).
  const school=works(-754.46,514.3,-755.38,505.72,20.81,4.46,3,brick)
  school.sign('SUNDAY SCHOOL',0,4.17,.249,4.76,.594,iron,cream)
  for(const k of both){
    const side=placed(school,k*4.32,-10.41,k*pi/2,0)
    for(let i=-2;i<=2;i++)sash(side,i*3.65,2.32,0,1.74,2.71)
  }
  works(-804.7,518.51,-784.89,516.42,4.21,2.59,4)
  // The sorting office on the later sheet replaced the industrial plots
  // in 1930. Oxford Preservation Trust, Heritage Walks 4, p.25 describes
  // Hanley’s 1883 maltings, three working floors and two barley lofts.
  const malt=frontage(-428,382.7,-427.4,401.18)
  malt.block(0,-22.91,18.49,45.82)
  masonry(malt,0,6.08,-22.91,18.49,14.16,45.82,red,0,'brick')
  // Five parallel roof spans, with vents in the storage lofts.
  for(let i=0;i<5;i++){
    const v=-4.58-i*9.16
    malt.gable(0,13.16,v,18.49,3.44,9.16,brick)
    for(const k of both)malt.box(0,14.88,v+k*2.29,18.8,.17,5.89,slate,0,0,k*.644)
  }
  for(const k of both){
    const side=placed(malt,k*9.24,-22.91,k*pi/2,0)
    for(let j=-7;j<=7;j++){
      const u=j*2.91
      if(j%3===0)side.box(u+1.43,6.47,.11,.381,13.09,.275,brick)
      for(let i=0;i<5;i++){
        const y=1.56+i*2.51
        side.box(u,y,.082,1.34,1.09,.19,iron)
        side.box(u,y+.61,.097,1.57,.179,.232,stock)
        for(const t of both)side.box(u+t*.26,y,.204,.046,1.09,.072,ash)
      }
    }
  }
  for(let j=-2;j<=2;j++)for(let i=0;i<5;i++){
    const y=1.6+i*2.51
    if(!j){
      malt.box(0,y,.14,2.09,2.39,.26,'#453129')
      malt.box(0,y,.291,.07,2.29,.074,iron)
    }else sash(malt,j*3.41,y,0,1.35,1.23)
  }
  malt.box(0,12.89,.9,.25,.29,2.51,iron)
  malt.sign('CITY  MALTINGS',0,10.31,.343,9.36,.823,'#423229',cream)
  for(const [x,z,t,length,width,h] of spans){
    const base=s.level(x,z),f=placed(base,x,z,t,h-base.height)
    f.box(0,-.12,0,length,.24,width,'#95866e')
    for(const k of both){
      const v=k*width/2
      for(let i=-4;i<=4;i++)f.box(i*length/8,.37,v,.145,1.19,.145,'#524638')
      for(const y of [.45,.93])f.box(0,y,v,length+.13,.105,.12,'#766650')
      f.obstacle(0,v,length,.16)
    }
  }
  const base=s.level(-688,270)
  const deck=placed(base,-688,270,turn,deckLevel-base.height-.133)
  // W. H. White's 1888 arch. ADS 1004829 (2021–22 survey) records
  // six ribs on dressed abutments. Macfarlane's loop casting and the
  // Local Board tablet follow Oxford History, Town and Gown, Osney
  // Bridge. The small armorial devices are simplified at this scale.
  const metal='#696b68',rim='#8a877c'
  for(const k of both){
    masonry(deck,k*13.5,-1.34,0,7,2.89,10.64,'#897e70',0,'ashlar')
    deck.box(k*13.5,-1.15,0,7.52,.4,10.88,ash)
    deck.box(k*13.5,-.14,0,7.28,.32,10.91,ash)
  }
  for(let i=0;i<6;i++){
    const z=(i-2.5)*1.94
    const arch=x=>-.248-.0113*x*x
    for(let j=-10;j<10;j++){
      deck.beam(j,arch(j),z,j+1,arch(j+1),z,.27,iron)
      if(Math.abs(j)>2)deck.box(j,arch(j)/2,z,.109,-arch(j),.186,iron)
    }
    deck.box(0,-.137,z,20.31,.228,.368,metal)
  }
  deck.box(0,.067,0,34,.14,10.65,'#94846c')
  for(const k of both){
    const z=5.26*k
    deck.box(0,.142,k*4.58,34,.23,1.43,ash)
    deck.box(0,.258,z,34,.4,.34,ash)
    deck.obstacle(0,z,34,.38)
    for(const y of [.49,1.38])deck.box(0,y,z,34,.092,.127,metal)
    for(let j=-4;j<=4;j++){
      const x=j*4.18
      deck.box(x,.87,z,.147,1.16,.149,metal)
      for(const y of [.62,1.29])deck.box(x,y,z,.196,.092,.201,rim)
      deck.ball(x,1.48,z,.099,.122,.1,metal)
    }
    for(let j=-40;j<40;j++){
      const x=(j+.5)*.418
      for(const m of both){
        const h=.933+m*.218
        for(let i=0;i<6;i++){
          const t=i*pi/6,T=t+pi/6
          deck.beam(x+.193*Math.cos(t),h+m*.186*Math.sin(t),z,
            x+.193*Math.cos(T),h+m*.186*Math.sin(T),z,.055,metal)
        }
        for(const l of both)deck.beam(x+.193*l,h,z,x+.06*l,.933,z,.053,metal)
      }
      deck.cyl(x,.933,z,.076,.076,.122,rim,10,0,pi/2)
      deck.cyl(x,.933,z,.052,.052,.139,'#9d4832',8,0,pi/2)
    }
    const plate=placed(deck,0,z,k<0?0:pi,0)
    plate.box(0,.946,.121,.714,.623,.116,'#927d50')
    for(const n of both){
      const u=n*.153
      plate.box(u,1.036,.193,.242,.303,.043,n<0?'#293b58':cream,0,n*.18)
      plate.box(u,1.036,.222,.18,.102,.023,n<0?cream:red,0,n*.18)
    }
    plate.sign('OXFORD LOCAL BOARD',0,.798,.194,.649,.1,cream,iron)
    plate.sign('1888',0,.696,.194,.24,.081,'#927d50',iron)
  }
  // Keep the island promenade unobstructed along the inside of the bend.
  for(const [a,b] of [[-694,311],[-691.6,338],[-689,360],[-685,386],[-683.7,429],[-684.9,454],[-688.6,493],[-688.7,520],[-682,561],[-723,309],[-737,323],[-788,332],[-809,355],[-790,469],[-879,410],[-867,432],[-707,195],[-713,139],[-706,112],[-699,78],[-675,35],[-667,-4]])tree(s,a,b,8+rand()*6)
}
