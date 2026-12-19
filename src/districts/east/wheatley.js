import {run,face,pi,trim,oak,door,pitch} from '../central/highSouthStone.js'
import {house,outbuilding,sign,gable,shell,boundary,belt,stone,brick,buff,lime,red} from './oldHeadingtonFabric.js'
import {broadleaf} from '../../landscape/trees.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {parcel,lawn} from '../../landscape/cover.js'

export const wheatleyViews=[
  ['Wheatley High Street',8688,805,258,5],
  ['St Mary’s, Wheatley',8660,727,64,17],
  ['Crown Road, Wheatley',8898,879,123,6],
  ['King’s Arms, Wheatley',9097,769,275,4]
]

// St Mary the Virgin, G E Street, 1857. Parish history and South
// Oxfordshire Local Plan heritage assessment OA 546, p.96. Western
// tower and broach spire completed 1868. Heights and tracery inferred.
function church(s){
  parcel([[8663,685],[8734,699],[8728,737],[8659,720]],lawn)
  const nave=run(8688,718,8705,721)
  const rear=shell(nave,15,6.65,5.1,stone,'#805c50')
  for(const side of [nave,rear]){
    for(const x of [-6,-2,2,6])lancet(side,x,1.75,2.23,3.94,2,1.16)
    for(const x of [-8,-4,0,4,8]){
      side.box(x,2.42,.31,.69,6,.75,buff)
      side.box(x,5.41,.31,.83,.24,.93,trim)
    }
  }
  const chancel=run(8705.5,718,8713.7,719.45)
  shell(chancel,9.4,6.31,4.07,buff,'#805c50')
  for(const x of [-2,0,2])lancet(chancel,x,1.84,1.27,3.53,1,.76)
  lancet(face(chancel,4.1,-4.7,pi/2),0,1.67,4.35,5.36,3,1.76)
  const t=run(8683,712,8689,713.06)
  t.box(0,9,-3.05,6.1,20,6.1,stone)
  t.block(0,-3.05,6.1,6.1)
  for(const y of [5.3,11.6,18.46,18.92])t.box(0,y,-3.05,6.47,.25,6.47,trim)
  for(let i=0;i<4;i++){
    const side=face(face(t,0,-3.05,i*pi/2),0,3.05)
    for(const k of [-1,1]){
      lancet(side,k*1.1,13.15,1.59,4.28,2,1.03,true)
      side.box(k*2.69,5.37,.24,.68,12.4,.6,buff)
    }
    lancet(side,0,7,.94,2.51,1,.54)
    if(i===0||i===3)door(side,0,1.85,3.1,oak)
  }
  t.cyl(0,20.2,-3.05,2.52,4.29,2.45,buff,4,0,0,pi/4)
  t.cyl(0,28.3,-3.05,.11,2.98,17.17,buff,8,0,0,pi/8)
  t.box(0,37.39,-3.05,.088,1.7,.088,oak)
  t.box(0,37.73,-3.05,.92,.09,.088,oak)
  boundary([[8661,721],[8687,728]],.93)
  boundary([[8691,729],[8733,739],[8746,677]],.98)
  const gate=run(8687,729,8691,730)
  for(const x of [-1.57,1.57])gate.box(x,1,-1,.27,2.77,.32,oak)
  pitch(gate,0,2.33,-1,4.3,3.2,1.49,'#78574b',oak)
  for(const [a,b] of [[8670,687],[8726,710],[8719,704]])broadleaf(s,a,b,11)
}

// NLS OS 25-inch SP 59 05. Wheatley 1890–1910 (Village Archive
// 2679), figs 2.15–16, and 1910–11 trades, ch.3. Preserve the old
// church site, yards and Friday's Lane. Shop uses left unassigned.
// Bay counts, lost cottages, eaves and ancillary buildings estimated.
function highStreet(){
  house(8553,755,8574,762,7,5.16,2.49,stone,3)
  house(8580,763,8584,750,6.7,4.89,2.42,brick,2)
  house(8589,767,8599,771,7,5.53,2.54,lime)
  house(8600,771,8614,776,6.8,4.81,2.99,stone,2)
  house(8621,780,8634,785,5.8,5.27,2.4,buff)
  house(8636,786,8649,789,8,5.11,3,stone)
  house(8652,790,8674,795,7.4,4.64,2.6,lime,3)
  house(8676,796,8691,801,6.5,5.19,2.34,brick,2)
  house(8695,802,8713,808,8.5,5.45,2.93,stone,2)
  boundary([[8713,809],[8733,811]],1.12)
  house(8734,811,8756,811,8,5.47,2.62,buff,3)
  house(8762,811,8773,811.8,7,5.62,2.79,lime)
  house(8774,812,8784,813,8,4.84,2.76,stone)
  house(8792,813,8810,815,6.1,4.79,2.37,brick,3)
  house(8812,816,8819,817,7.2,5.2,2.52,stone)
  outbuilding(8792,791,8790,767,7.1)
  outbuilding(8801,806,8819,807,6)
  outbuilding(8756,801,8756,778,6)
  outbuilding(8683,783,8688,765,6.5)
  outbuilding(8605,746,8616,749,6)
  // South frontage, Bell Lane and the infant school.
  house(8553,799,8568,804,6,4.67,2.18,stone,2)
  house(8581,776,8556,767,6,5.26,2.45,buff,4)
  house(8588,780,8582,777,7,5.47,2.53,lime)
  house(8610,787,8603,784,6,5,2.61,stone)
  house(8627,794,8612,788,7,4.83,2.39,brick,2)
  outbuilding(8608,805,8591,799,6)
  shell(run(8611,828,8604,838),7,4,3.4,stone)
  house(8558,830,8531,825,6,4.89,2.26,stone,4)
  house(8690,812,8682,810,7,5.36,2.86,stone)
  house(8717,820,8695,814,7,4.68,2.49,brick,3)
  house(8732,821,8720,821,6,5.1,2.32,lime)
  house(8750,821,8733,821,8.1,5.51,2.72,stone,2)
  house(8771,821,8753,821,7.6,4.91,2.81,buff,3)
  house(8782,823,8772,822,9.4,5.6,2.86,lime)
  house(8809,826,8799,825,7.3,4.47,2.4,stone)
  outbuilding(8814,829,8811,845,6)
  outbuilding(8783,856,8803,853,5.7)
  outbuilding(8813,888,8809,923,6.4)
  outbuilding(8771,921,8795,918,6)
}

function churchRoad(s){
  house(8570,565,8583,549,8.4,6.1,3.41,buff,1,'villa')
  outbuilding(8556,572,8570,575,6)
  belt(s,[[8557,543],[8572,504],[8594,521],[8642,551],[8690,589]],12,13)
  belt(s,[[8582,648],[8628,665],[8666,681]],9,12)
  house(8551,680,8574,688,7,5.31,2.21,brick,4)
  const school=run(8597,684,8615,691)
  shell(school,10,4.86,3.58,stone)
  for(const x of [-6,-2,2,6])lancet(school,x,1.09,2.34,3.08,3,.76)
  outbuilding(8609,676,8611,669,6)
  house(8789,743,8803,746,8,5.18,2.81,buff)
  house(8806,746,8816,748,7,4.97,2.31,stone)
  house(8829,729,8839,731,12,5.6,3.26,lime)
  house(8579,705,8564,699,6,4.91,2.46,buff,2)
  house(8622,720,8614,717,11,5.18,2.79,stone)
  house(8659,732,8651,730,7,4.92,2.53,brick)
  house(8709,745,8701,743,7,4.86,2.37,lime)
  house(8753,755,8741,752,6,4.84,2.79,stone)
  house(8784,761,8765,757,6.6,5.08,2.52,brick,3)
  house(8805,766,8789,762,7,4.53,2.16,stone,2)
  house(8822,769,8812,767,8,5.23,2.76,buff)
  house(8818,661,8811,657,5,4.58,2.14,stone)
  house(8840,674,8824,666,6,4.51,2.51,brick,2)
  belt(s,[[8844,654],[8861,639],[8880,633]],13,10)
  // King's Arms in the fork. Keep the narrow yard beside the guidepost.
  house(8996,775,9003,775,15,4.45,2.43,stone)
  house(9015,771,9022,771,11,4.63,2.68,lime)
  house(9032,750,9022,746,6,4.91,2.46,buff)
  house(9048,756,9033,750,6,4.79,2.27,brick,2)
  sign(house(9053,773,9066,771,5.6,5.44,2.72,stone),'KING’S ARMS',5.31)
  const post=run(9086,773,9087,773)
  post.box(0,1.46,0,.15,3.09,.15,oak)
  for(const [x,y,label] of [[-.83,2.8,'OXFORD'],[.83,2.46,'LONDON']]){
    post.box(x,y,0,1.61,.32,.12,lime)
    post.sign(label,x,y,.067,1.47,.26,lime,oak)
  }
}

function crownRoad(){
  // College Farm opposite the Sunday school.
  house(8829,819,8840,820,9,5.12,2.91,stone)
  outbuilding(8847,821,8856,811,12,4.32)
  outbuilding(8847,806,8830,805,7)
  outbuilding(8869,835,8920,838,7,3.77)
  outbuilding(8878,862,8889,844,9)
  house(8860,862,8845,854,6,5.25,2.65,buff,2)
  house(8856,877,8825,882,7,4.99,2.72,stone,4)
  house(8890,879,8868,865,6.7,4.94,2.5,brick,3)
  house(8908,892,8891,880,6.1,5.28,2.7,stone,2)
  house(8887,924,8911,920,14,5.41,3.16,buff,1,'villa')
  outbuilding(8936,946,8952,923,7)
  outbuilding(8944,966,8935,962,6)
  house(8993,952,8957,927,7,4.77,2.41,stone,5)
  // Crown Inn, NHLE 1369279. Five sash bays, central passage in the
  // earlier three, paired roof dormers and a deep return to the yard.
  const crown=house(8932,896,8946,906,8,5.86,3.26,stone)
  crown.box(-3.45,1.38,.23,2.49,2.88,.27,oak)
  for(let i=-5;i<=5;i++)crown.box(-3.45+i*.21,1.39,.38,.033,2.76,.04,'#644a37')
  for(const x of [-5.9,.4]){
    crown.box(x,6.28,-.52,1.76,1.32,1.24,buff)
    crown.box(x,6.31,.13,1.16,.89,.12,'#374246')
    gable(crown,x,1.92,6.94,.66,buff,2.1)
  }
  sign(crown,'CROWN INN',4.45,3.2,3.48)
  outbuilding(8949,898,8956,888,7,4.33)
  outbuilding(8978,907,9011,926,6)
  house(8977,926,8992,936,6,4.91,2.69,lime,2)
  house(9015,952,9025,959,6.6,4.63,2.29,stone)
  house(9038,972,9045,980,8,5.12,2.56,buff)
  house(9059,997,9067,1003,7,5.21,2.4,brick)
  outbuilding(9146,1071,9159,1077,6)
}

export function wheatley(s){
  church(s)
  highStreet()
  churchRoad(s)
  crownRoad()
}
