import {run,face,pitch,door,sash,opening,arch,stack,pi,sides,iron,oak,gilt,cream,slate} from '../../architecture/range.js'
import {range,worksLight,loading} from './thomasFabric.js'
import {masonry} from '../../architecture/materials.js'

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
  const back=range(f,8.1,5.67,2.13,'#dccdb2',slate,0,'ashlar')
  for(const k of sides){
    sash(f,k*1.18,4.43,.92,1.54)
    sash(back,k*1.18,4.29,1,1.39)
  }
  masonry(f,0,1.34,.061,f.w,2.79,.16,'#783f30',0,'brick')
  const front=face(f,0,.15)
  opening(front,-.67,1.71,3.57,1.36,5)
  door(front,1.84,.92,2.24,blue)
  opening(front,1.84,2.49,.89,.29,3,0)
  front.box(0,2.96,.06,f.w,.54,.18,blue)
  for(const y of [2.67,3.26])front.box(0,y,.17,f.w+.1,.09,.23,oak)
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
  masonry(f,0,4.17,-depth/2,f.w,2.8,depth,brick,0,'brick')
  f.box(0,2.79,.025,f.w,.24,.26,oak)
  sash(f,0,4.19,1.04,1.33)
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

// NLS OS Osney inset, SP 502 060. Follow party lines at the deep
// shop plots and the irregular pitches near the yards. Earth obliques
// at -760,420 and EA 1 m DSM minus DTM give mostly 7–8 m ridges.
// The modern infill opposite the inn (fig 35) is left out. Individual
// finishes and the small rear extensions are interpretations.
export function osneyBridgeStreet(s,row){
  hollyBush()
  serviceYard()
  shop()
  school()
  cartway()
  row(-761.6,350.56,-760.24,364.94,3,brick,5.55,7.13,'',[-733.4,347.4,-731.9,361.8])
  row(-760.24,364.94,-757.73,387.5,5,stock,5.48,7.26,'',[-731.9,361.8,-729.3,384.3])
  row(-757.73,387.5,-756.43,400.06,3,brick,5.69,7.56,'',[-729.3,384.3,-727.7,396.8])
  row(-756.43,400.06,-754.82,410.42,3,stock,5.39,7.28,'',[-727.7,396.8,-726.8,407.1])
  row(-754.02,416.02,-753.3,422.01,1,lime,5.7,11.73,'',[-726.2,412.9,-725.7,418.9])
  row(-753.3,422.01,-750.99,445.1,5,brick,5.45,7.32,'',[-725.7,418.9,-723.8,442])
  row(-750.99,445.1,-749.01,462.45,3,stock,5.61,8.31,'',[-723.8,442,-722.2,459.3])
  row(-749.01,462.45,-746.54,486.12,5,brick,5.47,7.31,'',[-722.2,459.3,-720.6,483])
  row(-746.54,486.12,-745.24,501.61,3,stock,5.67,7.57,'',[-720.6,483,-719.5,498.5])

  row(-769.87,347.33,-771.12,336.05,2,red,6.23,8.48,'band')
  row(-768.21,363.88,-769.32,351.9,2,brick,5.52,6.71,'',[-799.7,367.2,-800.7,355.3])
  row(-765.99,386.68,-768.21,363.88,5,stock,5.52,7.31,'',[-797.1,389.8,-799.7,367.2])
  row(-763.23,410.74,-765.99,386.68,6,brick,5.55,7.16,'',[-794.7,413.8,-797.1,389.8])
  row(-760.88,433.24,-763.23,410.74,6,stock,5.43,7.36,'',[-792.4,436.5,-794.7,413.8])
  row(-758.74,453.41,-760.88,433.24,5,brick,5.55,7.75,'',[-790.6,456.7,-792.4,436.5])
  row(-756.58,474.1,-758.74,453.41,5,stock,5.48,7.36,'',[-788.8,477.3,-790.6,456.7])
  row(-754.69,490.18,-756.58,474.1,4,brick,5.48,7.71,'',[-787.1,493.4,-788.8,477.3])
  row(-754.25,495.48,-754.69,490.18,1,stock,5.69,8.94,'',[-786.6,498.6,-787.1,493.4])
  row(-753.5,504.87,-754.25,495.48,3,brick,5.35,7.98,'',[-785.7,508.1,-786.6,498.6])
  row(-753.25,508.54,-753.5,504.87,1,stock,5.48,12.39,'',[-785.4,511.8,-785.7,508.1])
}
