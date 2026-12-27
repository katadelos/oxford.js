import {pairedTerrace} from '../../architecture/terrace.js'
import {material} from '../../architecture/materials.js'
import {bargeboard,brace} from '../../architecture/craft/timber.js'
import {crossGable} from '../../architecture/gable.js'
import {run,face,groundLevel,gradedSill,stack,slate,iron,sides,pi} from '../../architecture/range.js'

export const cowleyEast=(u,v)=>[1967+.849*u-.528*v,857+.528*u+.849*v]

// c.1905. Graham, The Suburbs of Victorian Oxford, p.98, citing City
// Engineer's Estates 6 (Bartlemas, March 1891) and 56 (Southfield,
// Feb 1903). The later OS 25-inch Headington mosaic gives plot limits,
// not dates of occupation. The upper estate is provisional, particularly
// above Minster Road. Oxon Buildings Index p.52 dates the NW-side
// semi at 67 (Moore & Warwick for C Clayton) to 1907. Its position
// in this sequence is unresolved. The inferred pairs may overstate
// occupation even on the lower road. Preserve the mapped vacancies.
//
// Local u, distance up the hill (-v), then the other end in the same
// order, written uphill on BOTH sides. Each line is one roof. The
// numbers in the IDs index these groups, not street addresses.
const red='#a9563f',stock='#b29a72',russet='#944e38'
const west=[
  [209,33,210,44,2,'attic',red],
  [210,44,211,55,2,'eaves',red],
  [211,55,212,66,2,'eaves',red],
  [212,66,213.15,79,2,'attic',stock],
  [213.15,79,214.2,90,2,'eaves',red],
  [214.8,92,215.8,102,2,'low',stock],
  [215.8,102,217,114,2,'attic',stock],
  [217,114,218.2,126,2,'attic',stock],
  [218.2,126,219.4,138,2,'attic',stock],
  [219.4,138,220.5,149,2,'eaves',red],
  [220.7,151,221.97,162,2,'attic',red],
  [221.97,162,223.35,174,2,'attic',stock],
  [223.35,174,224.73,186,2,'eaves',stock],
  [224.73,186,226.12,198,2,'eaves',stock],
  [226.12,198,227.5,210,2,'attic',stock],
  [228,212,229.4,224,2,'eaves',stock],
  [229.7,226,231.4,240,2,'gable',red],
  [232.2,243,233.6,254,2,'gable',red],
  [234,256,235.2,266,2,'flat',red],
  [235.5,268,237,280,2,'gable',red],
  [237.6,283,239,295,2,'gable',red],
  [240,301,244,310,2,'gable',red],
  [245,313,251,322,2,'gable',red],
  [253,325,260,334,2,'box',red],
  [267,347,275.6,356,2,'tree',red],
  [277.8,359,286.5,368,2,'tree',red],
  [293,375,300.5,383,2,'box',red],
  [305.9,389,309.7,400,2,'tree',red],
  [313,412,315.2,423,2,'box',red],
  [315.2,423,317.4,434,2,'box',red],
  [324,466,326.4,478,2,'box',red],
  [326.4,478,327.6,484,1,'box',red],
  [328.1,487,330.1,497,2,'box',red],
  [331.2,501,333.6,513,2,'box',red],
  [333.6,513,335.8,524,2,'box',red],
  [336.4,527,338.8,539,2,'tree',red],
  [338.8,539,341.2,551,2,'lace',red],
  [342,556,344.3,568,2,'box',red],
  [345.7,576,348.1,588,2,'box',red],
  [348.1,588,350.3,599,2,'box',red]
]
const east=[
  [228.2,32,229.1,43,2,'gable',red],
  [229.1,43,229.93,54,2,'eaves',stock],
  [229.93,54,230.82,66,2,'gable',stock],
  [230.82,66,231.71,78,2,'gable',stock],
  [231.71,78,232.6,90,2,'gable',red],
  [232.6,90,233.34,100,2,'attic',red],
  [233.6,102,234.1,107,1,'eaves',red],
  [234.9,112,236.1,123,2,'gable',red],
  [236.1,123,237.3,134,2,'attic',red],
  [237.3,134,238.5,145,2,'gable',red],
  [238.5,145,239.7,156,2,'eaves',red],
  [239.7,156,240.9,167,2,'box',red,-1],
  [240.9,167,242.1,178,2,'box',red,-1],
  [242.1,178,243.3,189,2,'gable',red],
  [243.9,194,245.32,206,2,'gable',red],
  [245.32,206,246.5,216,2,'gable',red],
  [246.5,216,247.7,226,2,'attic',red],
  [248.6,228,249.7,236.6,2,'eaves',red],
  [251.2,252,252.6,263,2,'gable',red],
  [252.6,263,254,274,2,'gable',red],
  [254,274,255.4,285,2,'gable',red],
  [256.5,289,257.7,299,2,'box',red],
  [267,309,274,320,2,'box',red],
  [294,342,301,351,2,'box',red],
  [304,354,311,363,2,'box',red],
  [319,367,323.9,379,2,'box',red],
  [324.8,381,329,393,2,'box',red],
  [329,393,331.5,405,2,'low',red],
  [332.5,409,334.7,420,2,'box',red],
  [334.7,420,336.9,431,2,'box',red],
  [336.9,431,339.1,442,2,'box',red],
  [339.5,444,341.9,456,2,'box',red],
  [341.9,456,344.3,468,2,'lace',red],
  [344.7,470,347.1,482,2,'lace',red],
  [347.1,482,348.3,488,1,'box',red],
  [351.2,502,353.6,514,2,'box',red],
  [353.6,514,356,526,2,'lace',red],
  [356.5,529,358.9,541,2,'lace',red],
  [358.9,541,361.3,553,2,'box',red],
  [362.1,557,364.5,569,2,'box',red],
  [364.5,569,366.9,581,2,'lace',red]
]

const e=cowleyEast
export const divinityAxis=[
  e(215,16),e(221,-60),e(225,-114),e(230,-161),e(241,-244),
  e(247,-296),e(260,-318),e(271,-333),e(295,-358),e(312,-380),
  e(320,-396),e(333,-458),e(354,-566),e(361,-611),e(367,-642),[2618,462]
]

const ranges=new Map()
for(const [side,rows] of [['west',west],['east',east]]){
  rows.forEach((row,i)=>ranges.set('divinity-road/'+side+'-'+(i+1),{row,side}))
}
export const divinityPlots=[...ranges.keys()]
const stone=material('ashlar','#d6c49e'),slates=material('slate',slate)
const cream='#e8dfc7',brick=material('brick',russet)
const sash={kind:'sash',lights:1,rows:2,trim:material('paint',cream),sill:stone}

// In the lower estate the tall gable lights an attic. Further up the
// road a shallower roof comes right out over the square stone mullions.
// The branching struts follow the west pair by the bend (Street View
// 2026-03, 2403/708, 2449/689 and 2539/594). At 2504/632 the east
// pair has scalloped verges, with the apron left in red brick.
function crossRoof(f,x,h,w,form,wall){
  const attic=form==='attic',rise=attic?2.31:form==='gable'?1.36:1.64
  const end=form==='box'||form==='tree'||form==='lace'?1.01:.74
  const d=end+rise/.62
  const g=crossGable(f,'gable-'+(x<0?'left':'right'),{x,z:end,width:w,eaves:h,rise,depth:d,wall,cover:slates,coping:cream})
  f.box(x,h-.07,end/2,w,.15,end+.14,stone)
  if(form==='tree'){
    const lath={width:.082,depth:.072,colour:cream}
    g.box(0,h+rise*.48,.063,.084,rise*.94,.094,cream)
    for(const k of sides){
      brace(g,[0,h+.08,.062],[k*w*.205,h+rise*.3,.062],[k*w*.175,h+rise*.68,.062],lath)
      brace(g,[k*w*.3,h+.04,.062],[k*w*.235,h+rise*.34,.062],[k*w*.12,h+rise*.41,.062],lath)
    }
  }
  if(form==='lace')bargeboard(g,{width:w,base:h+.09,rise,z:.095,colour:cream})
  if(attic){
    g.opening({...sash,id:'attic',x:0,y:h+.77,width:1.06,height:1.18,lights:2})
    g.box(0,h+1.43,0,1.25,.15,.18,stone)
  }
}

function houseFront(f,plot,h,form,wall){
  const {window:x,door,id,width}=plot
  const square=form==='box'||form==='tree'||form==='lace',flat=form==='flat',low=form==='low'
  const w=Math.min(width-2.1,square?3.04:2.86)
  if(flat){
    for(const i of sides)f.opening({...sash,id:id+'-parlour-'+i,x:x+i*.52,y:1.76,width:.87,height:1.77})
  }else{
    const tiers=[{y:1.78,height:1.82}]
    if(!low)tiers.push({y:h-1.46,height:1.62})
    f.bay({id:id+'-bay',x,width:w,frontWidth:square?w:1.53,projection:.98,
      lights:square?3:1,returnLights:square?0:1,mullion:.127,tiers,
      aperture:square?(w-.66)/3:1.23,returnAperture:.76,base:-.88,
      top:low?3.04:h-.25,plinth:wall.tint,courses:[2.98],trim:cream,surround:stone,
      roof:low||form==='eaves'?{ridge:[[-.45,low?3.57:h+.37,0],[.45,low?3.57:h+.37,0]],
        colour:slate,out:.09,thickness:.085}:undefined})
    if(!low&&form!=='tree')f.box(x,3.46,.985,(square?w:1.53)-.14,.65,.022,wall)
    f.block(x,.49,w,.98)
  }
  if(low||flat){
    for(const k of sides)f.opening({...sash,id:id+'-chamber-'+k,x:x+.53*k,y:h-1.46,width:.87,height:1.62})
  }else if(form!=='eaves')crossRoof(f,x,h,w+.21,form,wall)
  f.opening({...sash,id:id+'-landing',x:door,y:h-1.46,width:square?.76:.88,height:1.62})
  f.box(door,h-.56,.016,1.12,.18,.15,stone)
  const sill=gradedSill(f,door,1.11,.17)
  f.door({id:id+'-door',x:door,width:1.03,height:2.04,sill,fanlight:'round',fanHeight:.53,
    paint:wall.tint===stock?'#344047':'#38493f',trim:cream})
  // POX0111542: pale arch over a dark transom, interrupted by
  // a projecting key. The coping and key sit proud of the doorway.
  if(!square){
    for(const k of sides){
      const u=door+k*.583
      f.box(u,sill+1.09,.042,.126,2.18,.144,stone)
      f.box(u,sill+2.084,.078,.21,.127,.217,stone)
      brace(f,[u,sill+2.094,.064],[door+k*.53,sill+2.628,.064],[door,sill+2.632,.064],
        {colour:stone.tint,width:.119,depth:.146})
    }
    f.box(door,sill+2.636,.102,.164,.209,.21,stone)
  }
  f.box(door,sill-.16,.26,1.23,.28,.56,stone)
  f.box(door,sill-.23,.61,1.32,.19,.24,stone)
}

// The forecourt depth varies as the road turns. Stop each wall inside
// its own boundary and leave the flagged approach clear beside the post.
function garden(f,{hand,x,width,door},lower){
  const [a,b]=f.survey(x,0)
  let distance=Infinity
  for(let i=1;i<divinityAxis.length;i++){
    const [p,q]=divinityAxis[i-1],[A,B]=divinityAxis[i],u=A-p,v=B-q
    const t=Math.max(0,Math.min(1,((a-p)*u+(b-q)*v)/(u*u+v*v)))
    distance=Math.min(distance,Math.hypot(a-p-t*u,b-q-t*v))
  }
  const z=distance-6.17,y=groundLevel(f,door,z),length=width-1.62
  const centre=x-hand*.81,post=centre+hand*(length/2-.16)
  // POX0111542: downhill, a substantial pier rises four courses
  // above the coping. Leave the fall of the flags visible at its foot.
  const coping=lower?.89:.65,cap=coping+(lower?.36:.42)
  f.box(centre,y+coping/2-.19,z,length,coping+.32,.216,brick)
  f.box(centre,y+coping,z,length,.101,.283,stone)
  f.box(post,y+cap/2-.1,z,.35,cap+.14,.35,brick)
  f.box(post,y+cap,z,.41,.12,.41,stone)
  f.obstacle(centre,z,length,.29)
  if(z>1.44){
    // The gate is folded back beside the pier. One slim iron leaf
    // and the exposed coping, with masonry below down to the fall.
    const u=post+hand*.15,bar={ornament:iron}
    for(const h of [.21,.84])f.box(u,y+h,z-.67,.044,.045,1.086,bar)
    for(let i=0;i<8;i++)f.box(u,y+.556,z-.17-i*.141,.029,.837,.032,bar)
    const garden=groundLevel(f,centre,1),lengthZ=z-1.03
    f.box(centre,(garden+y)/2-.056,(1+z)/2,length-.15,.169,Math.hypot(lengthZ,garden-y),
      '#787a50',0,0,Math.atan2(garden-y,lengthZ))
  }
  const fall=groundLevel(f,door,.5)-y
  f.box(door,y+fall/2-.028,z/2+.25,1.14,.102,Math.hypot(z-.5,fall),stone,0,0,Math.atan2(fall,z-.5))
}

function rearPlot(f,{id,x,hand,width,window},length){
  const wing=width*.46,offset=-x-hand*(width-wing)/2
  f.opening({...sash,id:id+'-bedroom',x:-window,y:4.59,width:1.06,height:1.47,lights:2})
  f.opening({...sash,id:id+'-kitchen',x:-window,y:1.62,width:1.03,height:1.42,lights:2})
  // Sculleries share a party wall. Both roofs fall towards the yard.
  const d=length>10?5.2:3.8
  const plane=face(f,offset,d),sill=gradedSill(plane,0,.93,.126)
  const base=Math.min(-.76,sill-.46),top=Math.max(2.74,sill+2.26)
  f.box(offset-hand*.08,(base+top)/2,(d-.16)/2,wing-.16,top-base,d-.16,brick)
  f.block(offset,d/2,wing,d)
  f.box(offset,top,d/2,wing,.48,d-.05,brick,0,0,.08)
  f.box(offset,top+.30,d/2,wing+.04,.16,d+.24,slates,0,0,.08)
  f.box(offset,top+.19-d*.04,d+.13,wing,.083,.112,iron)
  const end=f.elevation(id+'-yard',plane,{width:wing,top,base,wall:brick,skin:true})
  end.door({id:'exit',x:0,sill,width:.91,height:2.02,paint:'#584c3b',kind:'boarded'})
  end.box(0,sill-.118,.145,1.11,.223,.344,stone)
  const side=face(f,offset+hand*wing/2,(d-.16)/2,hand*pi/2)
  const flank=f.elevation(id+'-scullery',side,{width:d-.16,top,base,wall:brick,skin:true})
  flank.opening({...sash,id:'light',x:0,y:1.63,width:1.05,height:1.22,lights:2})
  const fence=-x-hand*width/2
  const y=groundLevel(f,-x,length)
  f.box(-x,y+.49,length,width,1.93,.16,brick)
  f.box(-x,y+1.484,length,width,.088,.221,stone)
  f.obstacle(-x,length,width,.16)
  if(hand===1){
    f.box(fence,y+.34,(length+d)/2,.16,2.18,length-d,brick)
    f.obstacle(fence,(length+d)/2,.16,length-d)
  }
}

export function divinity(only){
  for(const [id,{row,side}] of ranges){
    if(only&&id!==only)continue
    const [u,v,U,V,houses,form,tint,firstHand=1]=row
    const start=e(u,-v),end=e(U,-V)
    const f=side==='west'?run(...start,...end):run(...end,...start)
    const wall=material('brick',tint),depth=v<302?8.4:9.1
    const eaves=form==='attic'?6.44:form==='flat'?6.13:6.32
    const rise=depth*.31
    const {front,rear,plots}=pairedTerrace(f,{id,width:f.w,houses,firstHand,depth,eaves,wall,
      storeys:form==='attic'?3:2,period:1905,base:-1.4,doorInset:.94,windowFraction:.155,
      roof:{type:'pitched',rise,cover:slates},
      source:'OS 25-inch Headington SP 53 05/06. Graham, Suburbs of Victorian Oxford p.98. Google Street View May 2022 and March 2026, Divinity Road.',
      inferred:'Completion by 1905, roof breaks between photographed groups, sash divisions, finishes, rear wings and yard fittings.'})
    for(const z of [0,-depth])f.box(0,eaves-.104,z,f.w,.166,.26,iron)
    const pipe=houses===2&&firstHand===1?0:-f.w/2+.114
    const foot=groundLevel(front,pipe)+.163
    front.box(pipe,(foot+eaves)/2,.134,.081,eaves-foot,.088,iron)
    front.box(pipe,eaves-.24,.129,.18,.228,.148,iron)
    front.beam(pipe,foot,.134,pipe,foot-.113,.277,.083,iron)
    front.course({y:2.98,height:.16,depth:.09,material:stone})
    // Minster Road cuts across the first two gardens. The house at
    // the bend has a particularly short return behind the scullery.
    const shortYard=(v>=300&&v<400)||v>575
    const yard=side==='east'&&v===342?5.9:shortYard?8:14
    for(const plot of plots){
      houseFront(front,plot,eaves,form,wall)
      garden(front,plot,v<151)
      rearPlot(rear,plot,yard)
    }
    stack(f,firstHand>0?-f.w/2+.63:0,eaves+rise-.19,-depth/2,3,brick)
  }
}
