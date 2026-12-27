import {row,stock,red,local} from './newHeadingtonPlots.js'

// POX0027659, Lime Walk (1916): gabled boxes, stock pairs with a red
// band, low walls and ironwork. Graham POX0202737–8 (1975) resolves
// paired arches and contrasting heads on the surviving east side.
// Use the 1911 plots, before the later church or wartime hospital.
// Individual bay types away from the junction and rear limits inferred.
const source='SP5406 OS 25-inch. POX0027659, POX0202737–8. Jenkins, Highfield estate and Headington post offices.'
const arch={wall:stock,style:'bay',depth:8.56,eaves:5.74,railing:true,paint:'#374654'}
const box={wall:red,style:'square',depth:8.51,eaves:5.55}
const angle={wall:local,style:'bay',depth:8.22,eaves:5.49,railing:true}
const gable={wall:red,style:'gable',depth:8.54,eaves:5.67,railing:true}
const brick={wall:local,style:'plain',depth:7.61,eaves:5.34}
const band={wall:red,style:'plain',depth:7.88,eaves:5.28,landing:false}

function houses(street,sites){
  for(const [name,a,b,A,B,n,type,setback,yard] of sites)
    row(street+'/'+name,[a,b],[A,B],n,{source,setback,yard,wing:type.style==='plain'?3.33:4.16,...type})
}
export function highfieldHouses(){
  houses('lime-walk',[
    ['north-west',3340.43,-423,3337.72,-433.07,2,angle,3.31,17],
    ['west-a',3347.03,-402.05,3344.61,-412.47,2,box,3.03,16],
    ['west-b',3350.71,-389.91,3347.8,-400.31,2,box,3.04,16],
    ['west-c',3354.59,-377.59,3351.58,-388.21,2,arch,3.28,16],
    ['west-d',3357.62,-366.21,3355.12,-376.33,2,arch,3.26,16],
    ['west-end',3362.72,-348.39,3360.52,-357.97,2,brick,3.19,14],
    ['north-east',3354.06,-457.8,3355.56,-451.43,1,box,3.12,15],
    ['east-a',3359.97,-440.72,3362.61,-430.29,2,arch,3.34,13],
    ['east-b',3363.61,-424,3366.33,-413.81,2,gable,3.28,14],
    ['east-c',3367.19,-411.38,3368.95,-404.58,1,angle,3.49,11],
    ['east-d',3370.8,-381.6,3373.74,-370.28,2,brick,2.38,13],
    ['chapel-west',3370,-306,3366,-325,4,band,2.59,16],
    ['chapel-east',3382,-325,3385,-313.69,2,gable,3.18,6],
    ['west-1',3375.68,-274,3374,-285,2,brick,2.57,16],
    ['west-2',3378.23,-254.45,3376.19,-268.32,2,arch,3.14,16],
    ['west-3',3380.74,-235.72,3379.29,-247.01,2,gable,3.16,15],
    ['west-4',3383,-217,3381.67,-227.87,2,brick,2.7,15],
    ['east-1',3390.14,-287.62,3391.49,-276.31,2,arch,3.21,9],
    ['east-2',3392.36,-274,3394.24,-257.14,3,brick,3.1,9],
    ['east-3',3395.04,-255.24,3396.37,-244.25,2,angle,3.32,9],
    ['east-4',3397.42,-237.68,3398.7,-226.51,2,arch,3.15,9],
    ['east-5',3399.26,-223.57,3400.65,-212.44,2,arch,3.06,9],
    // NW corner of New Road. Highfield sub-post office and baker's,
    // Jenkins, Headington post offices, 1911 census.
    ['74',3391.47,-171.44,3390.56,-179.81,1,{...brick,depth:10.07,eaves:6.14,
      shops:{0:{trade:'bread',entry:-1}},paint:'#414536',side:-1},0,11],
    ['south-w1',3393.63,-138.72,3391.43,-154.24,3,angle,2.81,8],
    ['south-w2',3395.98,-122.25,3394.36,-133.09,2,arch,2.88,9],
    ['south-w3',3398.06,-109.54,3396.77,-120,2,arch,2.81,12],
    ['south-w4',3401.24,-86.08,3398.41,-107.26,4,brick,2.54,14],
    ['south-e1',3406,-157,3408.28,-139.41,3,brick,2.84,11],
    ['south-e2',3411.63,-124.55,3413.33,-111.93,2,gable,3.21,13],
    ['south-e3',3413.87,-110.01,3416.49,-92.57,3,band,2.72,14],
    ['south-e4',3417.12,-90.45,3418.87,-79.93,2,box,3.05,12],
    ['lower-w1',3405.07,-62.44,3402.13,-80.42,3,brick,2.72,14],
    ['lower-w2',3407.09,-49.08,3405.39,-60.28,2,gable,3.17,13],
    ['lower-w3',3410.19,-26.19,3407.52,-44.67,3,brick,2.59,14],
    ['lower-w4',3414.29,-1.68,3410.52,-24.21,4,band,2.62,14],
    ['lower-w5',3417.29,16.3,3415.21,3.68,2,arch,3.19,16],
    ['lower-w6',3421.62,38.61,3418.14,19.58,3,brick,2.84,15],
    ['lower-e1',3420.06,-70.23,3422.12,-58.06,2,angle,3.37,9],
    ['lower-e2',3422.89,-53.3,3425.24,-37.41,3,brick,2.73,7],
    ['lower-e3',3426.06,-34.41,3428.96,-16.16,3,brick,2.92,6]
  ])
  // Stapleton Road: isolated pairs on the east beyond an open
  // middle stretch, short blocks and passages on the west.
  houses('stapleton-road',[
    ['upper-west',3328.72,-98.82,3324.63,-120.37,4,brick,3.05,16],
    ['upper-east',3355.21,-151.6,3356.74,-136.52,3,band,3.14,9],
    ['upper-pair',3357.46,-133.42,3358.57,-120.96,2,arch,3.34,9],
    ['west-a',3333.87,-43.15,3331.36,-70.04,5,band,3.1,16],
    ['west-b',3336.23,-11.06,3334.18,-38.91,5,brick,3.28,16],
    ['west-c',3339.07,12.23,3336.52,-9.46,4,band,3.15,16],
    ['west-d',3341.5,35.28,3339.28,14.08,4,brick,3.29,16],
    ['west-e',3343.04,51.04,3341.73,40.61,2,arch,3.33,14],
    ['west-f',3346.39,83.36,3343.34,54.02,5,brick,3.15,13],
    ['east-a',3357.5,-31,3359.02,-13.73,3,band,2.91,12],
    ['east-b',3360.16,.57,3361.28,11.98,2,angle,3.33,12],
    ['east-c',3362.94,34.81,3364.91,53.97,3,brick,2.96,12],
    ['east-d',3366.06,66.68,3367.54,77.69,2,arch,3.17,10]
  ])
}

// Six small north plots before the long gap, OS SP5406. Jenkins,
// Old Road at Highfield (pre-war postcard description) locates the
// next group by the lanes. Elevations use Lime Walk as an analogue.
export function oldRoadHouses(){
  houses('old-road',[
    ['ridge-1',3155.2,95.8,3164.07,94.51,1,angle,1.78,11],
    ['ridge-2',3166.12,94.93,3175.31,94.63,1,angle,1.67,11],
    ['ridge-3',3177.39,93.01,3187.92,92.73,1,box,2.29,13],
    ['ridge-4',3189.24,92.41,3198.17,92.33,1,box,2.6,14],
    ['ridge-5',3203.87,94.46,3212.43,94.72,1,arch,1.22,14],
    ['ridge-6',3214.73,94.78,3224.71,95.21,1,angle,2.32,15],
    ['bickerton',3267.41,98.74,3279.75,99.19,1,box,2.75,11],
    ['lane-west',3301.27,98.08,3311.68,99.38,1,angle,5.48,16],
    ['stapleton',3332.97,106.84,3348.48,108.46,2,arch,3.65,9],
    ['lime-west',3408.38,117.52,3418.25,118.86,1,angle,3.18,13],
    ['lime-east',3429.2,119.18,3438.13,120.57,1,box,3.17,12],
    ['vicarage-lane',3460.72,128.77,3471.41,127.93,1,arch,4.44,14],
    ['park-east',3502.45,157.19,3485.39,157.71,2,angle,6.31,11],
    ['south-1',3520.2,166.19,3510.22,166.68,1,box,9.17,11],
    ['south-2',3547.06,166.14,3535.11,166.53,1,angle,9.43,11],
    ['south-3',3580.72,166.06,3561.32,166.82,2,box,10.36,11],
    ['south-4',3600.13,166.82,3590.66,167.19,1,angle,10.06,11],
    ['south-5',3643.88,168.12,3629.22,168.48,2,arch,11.15,11],
    ['south-6',3674.25,171.63,3661.08,171.78,1,angle,12.48,9],
    ['south-7',3700.12,171.82,3686.45,171.88,1,box,12.56,9],
    ['south-8',3740.37,166.32,3728.46,166.55,1,angle,9.31,12]
  ])
}
