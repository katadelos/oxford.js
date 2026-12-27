import {building} from '../../architecture/building.js'
import {islandRow,islandGarden} from './osneyIslandRows.js'
import {gradedSill,groundLevel,run,face,pitch,door,sash,opening,arch,stack,pi,sides,iron,oak,gilt,cream,slate} from '../../architecture/range.js'
import {scullery} from './osneyWest.js'
import {range,worksLight,loading} from './thomasFabric.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {flatArch} from '../../architecture/masonry/brickwork.js'
import {material,masonry} from '../../architecture/materials.js'

const red='#8d4837',brick='#a1593d',stock='#ba9162',lime='#e8d7b9'

// c.1911. L. Woolley, History of the Hollybush Inn (2016), citing
// OHC B5/32, directories and the 1901 census for Piesley's no. 106.
// The West Street photograph on osneyisland.org.uk and Earth at
// -770,320 show the bar facing north, with three upper sashes. The
// bar joinery and lettering are inferred, omitting the modern flat roof.
function hollyBush(){
  const f=run(-775.05,304.1,-785.05,304.95),paint='#304239'
  const back=range(f,9.1,6.08,2.08,'#deceb4',slate,0,'ashlar')
  for(const u of [-3.38,-.53,2.31]){
    sash(f,u,4.55,1.04,1.7)
    sash(back,u,4.55,1.04,1.53)
  }
  f.box(0,1.47,.06,f.w,3.12,.18,paint)
  const bar=face(f,-.54,.15)
  door(bar,0,1.02,2.36,oak)
  for(const k of sides){
    opening(bar,k*1.09,1.81,.49,1.23,1)
    opening(bar,k*2.87,1.81,2.21,1.23,4)
    stack(f,k*4.58,8.01,-4.55,2,brick)
    const end=face(f,k*f.w/2,-4.55,k*pi/2)
    sash(end,0,6.23,.78,1.03,2)
    for(const u of [-2.35,2.35]){
      sash(end,u,4.33,1.06,1.59)
      if(k<0)sash(end,u,1.65,1.06,1.45)
    }
  }
  bar.sign('HOLLY BUSH INN',0,2.91,.083,8.68,.62,paint,gilt)
  for(const y of [2.56,3.27])bar.box(0,y,.09,8.85,.1,.25,oak)
  f.box(-2.09,4.95,.84,.082,.095,1.93,iron)
  f.beam(-2.09,4.41,0,-2.09,4.92,.87,.067,iron)
  f.box(-2.09,4.28,1.26,.13,1.11,.91,paint)
  for(const k of sides)f.sign('INN',-2.09+k*.071,4.29,1.26,.8,.48,paint,gilt,k*pi/2)

  // OS 25-inch PH, stepped return and oblique yard range. Clinch's
  // 1885 stable and 1886 coach house (Woolley). The identification
  // of the deeper building across the carriage entry is conjectural.
  const barReturn=run(-785.05,304.95,-788.27,305.22)
  range(barReturn,4.41,3.13,1.06,brick)
  worksLight(barReturn,0,1.72,1.36,1.36)
  const wing=run(-774.01,317.31,-774.32,313.34)
  range(wing,9.48,3.24,1.18,brick)
  worksLight(wing,0,1.67,1.58,1.4)
  const stable=run(-798.91,325.23,-787.27,312.99)
  range(stable,5.24,3.22,1.56,brick)
  for(const u of [-6,-2,2,6]){
    loading(stable,u-.51,0,1.66,2.39)
    worksLight(stable,u+1.07,1.96,.85,.76)
  }
  const coach=run(-771.12,336.05,-772.67,324.42)
  range(coach,7.54,4.89,2.18,red)
  for(const u of [-3.72,0,3.72]){
    loading(coach,u,0,2.89,2.76)
    worksLight(coach,u,3.92,1.06,.87)
  }
  const store=run(-778.6,336.92,-779.18,331.77)
  range(store,6.12,2.83,1.27,brick)
}

// Immediately south of the coach house the 25-inch plate shows two
// houses with long, staggered back buildings and a separate line of
// sheds nearly reaching West Street. Keep the gaps between these roofs.
function serviceYard(){
  const sheds=run(-800.31,354.49,-781.45,352.7)
  range(sheds,4.26,2.71,1.19,brick)
  for(const u of [-7,-2.42,2.42,7])loading(sheds,u,0,3.1,2.25)
  const outbuildings=[
    [-781.45,352.64,-774.95,352.03,3.77],
    [-774.01,351.94,-770.4,351.57,3.17],
    [-792.64,349.04,-784.52,348.19,3.64],
    [-784.31,348.15,-778.33,347.59,2.54],
    [-786.07,343.06,-778.68,342.43,2.49],
  ]
  for(const [a,b,A,B,d] of outbuildings){
    const shed=run(a,b,A,B)
    range(shed,d,2.52,d*.26,brick)
    worksLight(shed,-.64,1.49,.81,.87)
    door(shed,.72,.9,2.24)
  }
}

// Oxford City Council, Osney Town Conservation Area Appraisal pp 16–17,
// figs 33,35,38. The wide opening with five lights, door at right and
// glazed brick stall riser survive at 16. The fascia and wares are unknown.
function shop(){
  const f=run(-754.82,410.42,-754.02,416.02),blue='#37505a'
  const {front,rear:back}=streetRange({id:'osney/bridge/16',period:1914,
    source:'Osney Town appraisal fig 38. Kelly 1911 p 229 (Leicester 51934).',
    inferred:'Display contents, lettering and colour unknown.',storeys:2,depth:8.1,eaves:5.67,
    wall:material('render','#dccdb2'),roof:{type:'pitched',rise:2.13,cover:slate}},f)
  for(const k of sides){
    front.opening({id:'chamber-'+k,x:k*1.18,y:4.43,width:.92,height:1.54,kind:'sash',lights:3,rows:4})
    back.opening({id:'yard-'+k,x:k*1.18,y:4.29,width:1,height:1.39,kind:'sash',lights:2,rows:4})
  }
  front.opening({id:'case',x:-.67,y:1.72,width:3.72,height:1.72,kind:'fixed',lights:5,rows:1,trim:cream})
  front.door({id:'entry',x:1.84,width:.98,sill:.135,height:2.09,kind:'glazed',paint:blue,trim:cream,fanlight:'square',fanHeight:.35})
  front.course({y:.4,height:.83,z:.012,depth:.096,material:material('brick','#783f30')})
  front.box(0,2.96,.061,f.w,.54,.18,blue)
  for(const y of [2.67,3.26])front.box(0,y,.117,f.w+.1,.09,.23,oak)
  f.box(0,6.86,-2.29,1.36,1.21,1.89,slate)
  f.box(0,7.51,-2.29,1.54,.14,2.11,slate)
  sash(face(f,0,-1.345),0,6.91,.97,.84,2)
  stack(f,-2.42,7.58,-4.05,2,brick)
  const rear=run(-746.83,412.5,-746.38,415.12)
  range(rear,3.22,3.27,1.08,brick)
}

// OS cross over the rear access to South Street. Carry the upper
// floor across the opening, leaving the cartway clear to the yard.
function cartway(){
  const f=run(-745.24,501.61,-744.89,504.96)
  const depth=7.46
  for(const k of sides){
    const u=k*(f.w/2-.1)
    masonry(f,u,1.14,-depth/2,.2,3.26,depth,brick,0,'brick')
    f.block(u,-depth/2,.2,depth)
  }
  const wall=material('brick',brick)
  const model=building(f,{id:'osney/bridge/cartway',width:f.w,depth,eaves:5.57,storeys:2,period:1914,wall,
    source:'OS 25-inch Osney inset SP 502 059, crossed entry.',inferred:'Clear height and soffit framing.',
    roof:{type:'pitched',rise:2.14,cover:slate}})
  f.box(0,groundLevel(f,0,-depth/2)-.122,-depth/2,f.w-.4,.327,depth,'#978777')
  model.part('opening',{kind:'passage',x:0,y:1.325,width:f.w-.4,height:2.65})
  f.box(0,4.17,-depth/2,f.w,2.8,depth-.32,wall)
  for(const k of sides){
    const leaf=model.elevation(k>0?'street':'yard',k>0?f:face(f,0,-depth,pi),{base:2.77,skin:true})
    leaf.opening({id:'chamber',x:0,y:4.19,width:1.04,height:1.33,kind:'sash',lights:3,rows:4})
    leaf.box(0,5.52,.099,f.w,.12,.16,iron)
  }
  for(let i=1;i<=5;i++)f.box(0,2.726,-depth*i/6,f.w-.4,.103,.161,oak)
  f.box(0,2.79,.025,f.w,.24,.26,oak)
  pitch(f,0,5.57,-depth/2,f.w,depth,2.14,slate,brick)
}

// New Road Baptist Sunday school (1864–1922), Council appraisal p 6.
// The OS inset joins another sheet just below the Sunday school label.
// Infer the hall ends and its gable treatment from the available plot.
function school(){
  const hall=run(-754.71,514.35,-755.22,509.58)
  range(hall,29.9,4.03,1.92,brick,slate,1)
  door(hall,0,1.2,2.43,oak)
  arch(hall,0,2.58,.81,.55,.16,.17,cream)
  hall.sign('SUNDAY SCHOOL',0,3.58,.128,3.62,.43,iron,cream)
  for(const k of sides){
    worksLight(hall,k*1.55,1.94,.79,1.91)
    hall.beam(k*2.4,4.01,.129,0,5.95,.129,.15,cream)
    const side=face(hall,k*hall.w/2,-14.95,k*pi/2)
    for(let i=-3;i<=3;i++)worksLight(side,i*4.03,2.26,1.71,2.13)
  }
}

// OS 25-inch Osney inset SP 502 060. Six short pitches and separate
// back buildings above the break, then two pairs of deeper wings.
// Street View May 2026 (-755.72,441.20; -754.67,451.18; -753.61,461.39):
// 22 ends the left-handed row. At 23 the quoin turns into the entry,
// the belt continues through 24–26 but the little upper sash does not.
export function bridgeCottages(){
  shop()
  cartway()
  const plots=[]
  const north=run(-753.3,422.01,-751.12,443.86)
  const south=run(-750.99,445.1,-749.01,462.45)
  for(const f of [north,south]){
    const wide=f===south,n=wide?4:6,w=f.w/n,depth=wide?8.31:7.32
    const eaves=wide?5.61:5.45,rise=depth*.302,field=wide?'#a05b40':'#995b43'
    const {front,rear,model}=streetRange({
      id:'osney/bridge/'+(wide?'south-pairs':'north-row'),period:1914,
      source:'OS 25-inch Osney SP 502 060, Street View Bridge Street May 2026 at 22, 24 and 26.',
      inferred:'Party lines, gate depth, original colours, replaced sash divisions, wing heights and yard joinery.',
      depth,eaves,storeys:2,wall:material('brick',field),roof:{type:'pitched',rise,cover:slate}
    },f)
    const dress=wide?'#d8bd90':'#c89163'
    const head=(x,y,width)=>flatArch(front,{positions:[{x,y}],width,field,brick:dress,
      rows:wide?4:3,splay:wide?.19:.097})
    const end=i=>wide?[-723.8+1.6*i/n,442+17.3*i/n]:[-725.7+1.9*i/n,418.9+23.1*i/n]
    front.box(0,eaves-.035,.116,f.w,.12,.16,iron)
    if(wide){
      for(const y of [.29,2.97])front.course({y,z:.014,height:.153,depth:.067,material:material('brick',dress)})
      for(const k of sides)for(let j=0;j<18;j++){
        const width=j%2?.18:.34
        const y=.437+.287*j
        front.box(k*(f.w-width)/2,y,.012,width,.287,.043,dress)
        if(k===-1){
          const turn=.52-width
          front.box(-f.w/2-.012,y,-turn/2,.043,.287,turn,dress)
        }
      }
      for(let i=0;i<9;i++)front.box(-f.w/2+(i+.5)*w/9,eaves-.19,.078,.102,.17,.255,dress)
    }
    for(let i=0;i<n;i++){
      const u=(i+.5)*w-f.w/2,hand=wide&&i%2===0?1:-1
      const entry=u+hand*(w/2-.76),light=u-hand*w*.121,id='plot-'+(i+1)
      const sill=gradedSill(front,entry,1.06,.155)
      front.door({id:id+'-door',x:entry,width:.94,sill,height:2.04,fanlight:'square',fanHeight:.28,
        paint:wide?'#28453c':'#553933',trim:lime})
      front.box(entry,sill-.161,.058,1.135,.166,.303,'#a79479')
      head(entry,sill+2.32,.94)
      for(const upper of [false,true]){
        const y=upper?eaves-1.38:1.61,height=upper?1.36:1.57,width=wide?1.16:1.02
        front.opening({id:id+(upper?'-chamber':'-parlour'),kind:'sash',x:light,y,width,height,lights:3,rows:4})
        head(light,y+height/2,width)
        rear.opening({id:id+(upper?'-back':'-yard'),kind:'sash',x:-u+hand*w*.225,y,width:.93,height:1.27,lights:2,rows:4})
      }
      if(wide&&i===0){
        front.opening({id:'landing',kind:'sash',x:entry,y:eaves-1.27,width:.63,height:1.14,lights:2,rows:2})
        head(entry,eaves-.7,.63)
      }
      if(!wide||i%2===0){
        const x=u-w/2+.13
        stack(face(f,u-w/2+(i===0?.39:0),-depth/2,pi/2),0,eaves+rise-.3,0,wide?3:2,brick)
        front.cyl(x,eaves/2,.108,.045,.045,eaves,iron,7)
      }
      const length=wide?(i<2?4.48:5.1):2.56
      scullery(f,u,w,depth,entry,{model,id,length,width:wide?2.12:1.82,height:2.68,wall:field})
      plots.push([f,u,w,depth,entry,end(i),end(i+1),i===n-1,length])
    }
  }
  // The gate closes a private side entry. Leave the strip behind open.
  const gate=run(-751.12,443.86,-750.99,445.1)
  for(let i=0;i<9;i++)gate.box(((i+.5)/9-.5)*gate.w,.95,-.29,gate.w/9-.006,1.84,.059,'#475645')
  for(const k of sides)gate.box(k*(gate.w/2-.06),.94,-.26,.12,2,.14,oak)
  gate.obstacle(0,-.29,gate.w,.13)
  for(const plot of bridgeStreetRows())islandGarden(...plot)
  return plots
}

// NLS OS Osney inset, SP 502 060. Follow party lines at the deep
// shop plots and the irregular pitches near the yards. Earth obliques
// at -760,420 and EA 1 m DSM minus DTM give mostly 7–8 m ridges.
// The modern infill opposite the inn (fig 35) is left out. Individual
// finishes and the small rear extensions are interpretations.
export function osneyBridgeStreet(s,row,backPlot){
  hollyBush()
  serviceYard()
  school()
  for(const plot of bridgeCottages())backPlot(...plot)
}

function bridgeStreetRows(){
  const plots=[]
  const rangePlots=(...args)=>plots.push(...islandRow(...args))
  rangePlots('osney/bridge/upper-east',[-761.6,350.56],[-760.24,364.94],3,brick,5.55,7.13,[-733.4,347.4,-731.9,361.8],[2.67,2.67,3.23],
    scullery,{windows:[0],hands:[1,-1,-1],dress:'stone'})
  rangePlots('osney/bridge/above-shop',[-760.24,364.94],[-757.73,387.5],5,stock,5.48,7.26,[-731.9,361.8,-729.3,384.3],[3.2,3.2,3.8,4.4,4.4],
    scullery,{render:true,dress:'stone',first:-1,windows:[1]})
  rangePlots('osney/bridge/middle-east',[-757.73,387.5],[-756.43,400.06],3,brick,5.69,7.56,[-729.3,384.3,-727.7,396.8],[4.6,4.6,3.33],
    scullery,{band:true,round:true})
  rangePlots('osney/bridge/narrow',[-756.43,400.06],[-754.82,410.42],3,stock,5.39,7.28,[-727.7,396.8,-726.8,407.1],[2.72,2.72,2.85],
    scullery,{first:-1,bars:2})
  rangePlots('osney/bridge/deep-east',[-754.02,416.02],[-753.3,422.01],1,lime,5.7,11.73,[-726.2,412.9,-725.7,418.9],[2.9],
    scullery,{windows:2,render:true,dress:'stone'})
  rangePlots('osney/bridge/east-lower',[-749.01,462.45],[-746.54,486.12],5,brick,5.47,7.31,[-722.2,459.3,-720.6,483],[3.85,4.4,4.4,3.77,3.77],
    scullery,{first:-1,bars:2,windows:[0,4],dress:'arch'})
  // Kelly 1911 p 229 (Leicester 51934) places the grocers at 34–36
  // here before the South Street turn. Shop extent and stock inferred.
  rangePlots('osney/bridge/grocery',[-746.54,486.12],[-745.24,501.61],3,stock,5.67,7.57,[-720.6,483,-719.5,498.5],[3.29,3.29,2.96],
    scullery,{shops:{0:'jars',1:'jars'},windows:[0,1],dress:'stone'})

  // Return up the opposite side. The first pair backs onto the coach yard.
  rangePlots('osney/bridge/coach-pair',[-769.87,347.33],[-771.12,336.05],2,red,6.23,8.48,null,[],
    scullery,{band:true,windows:2})
  rangePlots('osney/bridge/yard-pair',[-768.21,363.88],[-769.32,351.9],2,brick,5.52,6.71,[-799.7,367.2,-800.7,355.3],[4.41,4.41],
    scullery,{dress:'stone',bars:2})
  rangePlots('osney/bridge/upper-west',[-765.99,386.68],[-768.21,363.88],5,stock,5.52,7.31,[-797.1,389.8,-799.7,367.2],[2.88,3.34,3.34,4.14,4.14],
    scullery,{first:-1,windows:[3],bars:2})
  rangePlots('osney/bridge/west-six',[-763.23,410.74],[-765.99,386.68],6,brick,5.55,7.16,[-794.7,413.8,-797.1,389.8],[3.52,3.52,3.91,3.91,2.65,2.65],
    scullery,{band:true})
  rangePlots('osney/bridge/west-middle',[-760.88,433.24],[-763.23,410.74],6,stock,5.43,7.36,[-792.4,436.5,-794.7,413.8],[3.4,3.4,2.97,2.97,3.52,3.52],
    scullery,{dress:'stone',bars:2})
  rangePlots('osney/bridge/west-render',[-758.74,453.41],[-760.88,433.24],5,brick,5.55,7.75,[-790.6,456.7,-792.4,436.5],[3.41,4.15,4.15,4.29,4.29],
    scullery,{render:true,dress:'stone',first:-1})
  rangePlots('osney/bridge/west-lower',[-756.58,474.1],[-758.74,453.41],5,stock,5.48,7.36,[-788.8,477.3,-790.6,456.7],[3.65,3.65,2.92,2.92,3.92],
    scullery,{band:'red',bars:2})
  rangePlots('osney/bridge/west-cottages',[-754.69,490.18],[-756.58,474.1],4,brick,5.48,7.71,[-787.1,493.4,-788.8,477.3],[3.26,3.26,4.03,4.03],
    scullery,{dress:'stone',first:-1})
  // The wider opening at 69 survives (appraisal p 17). The exact
  // correspondence of the deeper plot with that shop is inferred.
  rangePlots('osney/bridge/deep-west',[-754.25,495.48],[-754.69,490.18],1,stock,5.69,8.94,[-786.6,498.6,-787.1,493.4],[4.72],
    scullery,{shops:{0:null},dress:'stone'})
  rangePlots('osney/bridge/school-cottages',[-753.5,504.87],[-754.25,495.48],3,brick,5.35,7.98,[-785.7,508.1,-786.6,498.6],[2.89,2.89,3.46],
    scullery,{dress:'stone',bars:2,hands:[1,1,1]})
  rangePlots('osney/bridge/school-end',[-753.25,508.54],[-753.5,504.87],1,stock,5.48,12.39,[-785.4,511.8,-785.7,508.1],[2.48],
    scullery,{dress:'stone',bars:2})
  return plots
}
