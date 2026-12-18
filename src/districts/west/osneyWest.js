import {placed} from '../../core/placement.js'

// Osney Town c.1911. OS 25-inch, SP 501 060 and 501 061. Oxford City Council,
// Osney Town Conservation Area Appraisal pp 8–9 (building types), 15–19, figs 29–32,
// 39–40. Earth plan and both obliques at -827,420 and EA 1 m DSM–DTM:
// 9.7 m ridge over the four tall houses, 7–8 m to either side.
// The survey shows rear wings but not their storeys or garden finishes.
const brick='#a1593d',red='#8d4837',stock='#ba9162',cream='#e8d7b9',ash='#c9b596'

export function osneyWest({row,frontage,shell,sash,door,stack}){
  // Three short tangents on the inside of the bend. The exposed house
  // at the turn is No. 4. Bay joinery and colour inferred.
  row(-807.7,324.6,-810.8,328.8,1,brick,5.42,4.4)
  row(-812.1,331.1,-820.5,343.7,3,ash,5.52,10.3)
  row(-822.4,347.7,-828.5,363.8,3,cream,5.3,7.3,'',[-802,343,-800,362])
  const villa=frontage(-828.6,364.4,-828.9,372.8)
  shell(villa,8.4,7.6,5.64,2,cream)
  door(villa,0,'#25433d',true)
  sash(villa,0,4.26,0,.83,1.26)
  for(const k of [-1,1]){
    const x=k*2.6
    villa.block(x,.54,2.24,1.06)
    villa.box(x,1.34,.51,2.24,2.88,1.05,ash)
    villa.box(x,2.86,.53,2.53,.21,1.25,'#535353')
    sash(villa,x,1.57,1.04,1.47,1.52)
    for(const j of [-1,1])sash(placed(villa,x+j*1.12,.52,j*Math.PI/2,0),0,1.57,0,.51,1.52)
    sash(villa,x,4.27,0,1.28,1.39)
    stack(villa,k*3.63,7.64,-3.8,brick)
  }
  // Keep the side entry south of the villa and its detached garden range.
  const yard=frontage(-805.4,362.2,-804.2,372.8)
  shell(yard,10.66,4.7,2.91,1.14,brick)
  for(const x of [-3.1,0,3.1])yard.box(x,1.16,.07,2.53,2.38,.15,'#574638')
  row(-829.2,376,-825.8,414.1,8,brick,5.61,8.34,'',[-799,372,-795,410])
  // Nos 13–16 in render, 19–23 in yellow stone. The parapet-like
  // eaves and single sash on each upper floor follow fig 31.
  row(-825.8,414.1,-824.1,432,4,cream,8.02,8.12,'stone',[-795,410,-793.6,428])
  row(-824.1,432,-823.4,439.4,2,brick,5.42,8.74,'',[-793.6,428,-792.6,436])
  row(-823.4,439.4,-821.3,458.8,5,ash,5.44,7.84,'stone',[-792.6,436,-790.7,455])
  row(-821.3,458.8,-819.8,470.4,2,red,5.53,10.31,'',[-790.7,455,-789.4,467])
  row(-819.8,470.4,-817.5,489.7,5,brick,5.32,7.08,'',[-789.4,467,-787.7,486])
  row(-817.5,489.7,-815,516.1,6,stock,5.47,7.54,'',[-787.7,486,-785.7,507])

  // Outer bank. The narrow first plot stops at the stream. Leave the
  // break before the four houses facing the junction with Swan Street.
  row(-836.8,392.5,-837.6,387.5,1,stock,5.27,5.91)
  row(-835.6,404,-836.6,394,3,brick,5.51,8.14)
  row(-833,431.4,-835.6,404,5,stock,5.59,8.51,'',[-860.1,433.9,-849.6,405.6])
  row(-831.1,456.7,-832.9,437.2,4,stock,5.62,8.03,'',[-871,458.6,-862,439.7])
  datedGable(frontage(-831.1,456.7,-832.9,437.2))
  row(-828.3,483.1,-830.2,464.2,4,stock,5.33,7.34,'',[-845,484.1,-846.7,465.5])
  row(-826.5,515.2,-828,488.9,5,brick,5.54,7.42,'',[-849.8,516,-851,490.1])

  // Charles Bossom's 1892 terrace. Eight houses, four pairs of doors
  // and the corresponding pairs of projecting sculleries on the OS.
  row(-846.7,465,-879.4,467.8,8,brick,5.24,7.08,'swan',[-845.3,484.9,-878,486.7])
  // Detached ranges behind the rear lane, before West Court. Uses and
  // roof forms uncertain. Keep the open yard between them.
  for(const [x,z,w,d] of [[-868,498.6,7.7,6.2],[-868.8,516.8,9.1,8.6],[-849.2,497.7,3.9,7.7]]){
    const shed=frontage(x-w/2,z+.23,x+w/2,z-.23)
    shell(shed,w,d,3.13,1.49,red)
    shed.box(0,1.28,.05,2.6,2.66,.15,'#4e4438')
  }
  // Doyley Road postdates the southern strip of the mosaic. Appraisal
  // p 18 fig 39 and Earth -780,570. Omit the modern garden extensions.
  row(-764.7,564,-779.2,567.9,3,red,5.61,7.47,'',[-761.1,580,-775.7,583])
  const pair=frontage(-782.1,566.5,-783.7,557.2)
  shell(pair,9.44,7.74,5.66,2.19,brick)
  for(const k of [-1,1]){
    door(pair,k*.82,'#39342b',false)
    for(const y of [1.55,4.26]){
      for(const dx of [-.64,0,.64])sash(pair,k*2.96+dx,y,0,.56,1.34,false)
      pair.box(k*2.96,y+.82,.103,2.23,.17,.21,cream)
    }
    stack(pair,k*4.26,7.85,-3.87,brick)
  }
}

// No. 50, fig 30. The photograph looks across the south gable.
// The position at the Swan Street opening is inferred from the return.
function datedGable(g){
  const end=placed(g,-9.8,-4.015,-Math.PI/2,0)
  const pale='#e0c58c'
  for(const y of [.86,2.95,4.37,5.22]){
    const broad=y===2.95||y===5.22
    end.box(0,y,.045,8.03,broad?.39:.21,.095,red)
    for(let i=-9;i<=9;i++){
      end.box(i*.395,y,.103,.16,broad?.24:.075,.055,pale)
      if(broad)end.box(i*.395,y,.109,.24,.076,.06,pale)
    }
  }
  for(let i=-9;i<=9;i++)end.box(i*.395,1.87,.075,.18,.18,.13,red,0,Math.PI/4)
  for(const k of [-1,1]){
    end.box(k*3.88,2.8,.055,.26,5.6,.15,red)
    end.box(k*1.61,7.19,-.26,.84,2.67,.76,red)
    end.box(k*1.61,7.79,.14,.52,1.31,.07,pale)
    end.box(k*1.61,8.56,-.26,1.02,.19,.93,red)
    for(const dx of [-.21,.21])end.cyl(k*1.61+dx,8.99,-.26,.14,.17,.72,pale,8)
  }
  end.box(0,6.29,.064,3.13,1.25,.13,red)
  // Pick out the date in light headers, following the paired stacks.
  const digits=[['010','010','010','010','010','010','010'],['010','101','101','010','101','101','010'],
    ['010','101','101','010','101','101','010'],['111','100','100','111','001','001','110']]
  digits.forEach((rows,i)=>rows.forEach((line,j)=>{
    for(let n=0;n<3;n++)if(line[n]==='1')end.box((i-1.5)*.71+(n-1)*.153,6.76-j*.158,.146,.157,.142,.06,pale)
  }))
}
