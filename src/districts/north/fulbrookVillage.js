import {run,stack,oak,sides,slate} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {Color} from 'three'
import {parcel,path} from '../../landscape/cover.js'
import {dryWall} from './duckWalls.js'
import {range,step,light,house,shed,hovel} from './fulbrookPlots.js'
import {rubble,honey,ashlar,stoneRoof,wash,blue,green} from './burfordStone.js'

// Retain measured arrises and sections of the original Fulbrook survey.
// Divisions and sash/casement schedules are estimates except where noted.
// Named inns on the OS and Kelly p.96, no assumed sign lettering.
export function fulbrookHill(){
  // Packer POX0192377. White return with broad opening, recessed
  // public house, projecting bay, opposite signpost and hedge.
  const inn=house('fulbrook/carpenters',[-25470.3,-6316.9,-25487.43,-6305.72],6.09,4.53,2.27,
    'cc-dc','cccc',{attic:[-5.24,1.8],tint:wash,chimneys:[-6.89,5.67],evidence:'OS 126, POX0192377, Kelly p.96'})
  inn.bay({id:'tap',x:-.22,y:1.51,height:1.43,width:2.78,frontWidth:1.93,projection:.57,base:-.72,
    lights:3,joinery:'casement',rows:3,returnLights:1,roof:{ridge:[[0,2.61,0]],out:.12,colour:stoneRoof}})
  inn.obstacle(-.22,.28,2.71,.56)
  const garage=range('fulbrook/inn-west',[-25487.43,-6305.72,-25496.65,-6299.7],5.42,3.21,2.54,{tint:wash})
  step(garage.front,'service',-2.62)
  step(garage.ends[1],'cart',.24,3.32,oak,2.41)
  light(garage.front,'room',.25,1.44,1.09,1.18)
  stack(garage.front,-3.17,5.39,-2.71,2,rubble)
  house('fulbrook/hill-pair',[-25540.44,-6270.36,-25553.49,-6262.28],5.39,4.31,2.27,'ccddc','cccc',{lights:[[-1,0,1.35]],chimneys:[-5.97,.4]})
  house('fulbrook/hill-garden',[-25506.27,-6292.22,-25514.92,-6288.3],8.55,5.08,2.31,'sds','sss',{tint:honey,lights:[[1,.9,3.79]]})
  house('fulbrook/inn-east',[-25459.68,-6327.38,-25468.99,-6320.44],4.22,4.12,1.91,'dcc','cc')
  house('fulbrook/hill-yard',[-25544.41,-6212.74,-25528.32,-6215.61],10.23,5.13,3.08,'scdcs','sssss',{tint:honey,lights:[[1,-2.4,3.91],[1,2.4,3.91]]})
  house('fulbrook/westhall-court',[-25354.2,-6368.01,-25330.34,-6369.06],5.58,4.32,2.22,'cdcdccdccd','cccccccc',{chimneys:[-9,-2.3,5.8,11.23],rear:false})
  house('fulbrook/westhall-south',[-25349.96,-6350.48,-25323.34,-6350.7],6.62,4.54,2.52,'dccdcccdcc','cccccccc',{chimneys:[-10.22,-3.29,4.05,11.28],lights:[[-1,.6,1.36]]})
  house('fulbrook/westhall-end',[-25323.49,-6362.48,-25325.2,-6378.13],5.43,4.11,2.34,'ccdcc','ccc',{rear:false})
  house('fulbrook/orchard-cottage',[-25295.31,-6366.17,-25284.67,-6368.04],6.89,4.43,2.87,'dmc','cc')
  house('fulbrook/orchard-house',[-25272.24,-6389.06,-25283.66,-6385.91],9.48,5.21,2.82,'sds','sss',{tint:honey,cover:slate})
  house('fulbrook/road-east',[-25242.76,-6400.87,-25252.61,-6397.4],5.1,4.93,2.15,'cdc','ccc',{tint:honey})
  house('fulbrook/road-mid',[-25252.61,-6397.4,-25261.61,-6394.24],5.67,4.26,2.09,'dc','cc',{attic:[-.29]})
  house('fulbrook/road-west',[-25261.61,-6394.24,-25270.81,-6391.02],5.52,4.41,2.37,'ccd','ccc',{chimneys:[-3.68]})
  house('fulbrook/letter-box',[-25223.83,-6414.17,-25233.88,-6411.49],4.55,4.17,2.22,'cdc','cc',{attic:[-1.81,1.96]})
  shed('fulbrook/hill-store-1',[-25543.42,-6242.68,-25541.27,-6235.93],4.48)
  shed('fulbrook/hill-store-2',[-25546.53,-6229.71,-25537.47,-6231.38],4.72)
  shed('fulbrook/hill-store-3',[-25464.62,-6308.67,-25463.84,-6298.4],4.24)
  shed('fulbrook/hill-store-4',[-25328.51,-6333.84,-25322.67,-6333.71],7.97)
  shed('fulbrook/hill-store-5',[-25281.31,-6372.1,-25282.42,-6350.13],3.81)
  shed('fulbrook/hill-store-6',[-25277.04,-6345.88,-25277.58,-6322.05],4.62)
  shed('fulbrook/hill-store-7',[-25297.1,-6335.32,-25282.69,-6334.8],4.14)
  shed('fulbrook/hill-store-8',[-25236.62,-6375.32,-25237.11,-6352.15],6.37)
  shed('fulbrook/hill-store-9',[-25236.42,-6350.76,-25236.28,-6342.75],6.48)
  shed('fulbrook/hill-south',[-25570,-6194,-25559.7,-6195.6],4.28)
  shed('fulbrook/court-cart',[-25358.6,-6374,-25360.7,-6379.5],3.21,2.3,1.32)
  shed('fulbrook/orchard-end',[-25284.51,-6376.01,-25285.7,-6380.15],4.17)
}

export function fulbrookVillage(){
  // The short return towards the church stile, POX0171739 and POX0192360.
  shed('fulbrook/stile',[-25168.36,-6506.33,-25168.8,-6509.25],3.63,2.51,1.68,{width:1.03})
  shed('fulbrook/garnes-barn',[-25215.39,-6470.62,-25208.82,-6471.28],2.17,2.47)
  shed('fulbrook/garnes-court',[-25189.8,-6495.9,-25190.9,-6507.8],3.32,2.56,1.62)
  house('fulbrook/garnes-south',[-25215.3,-6458.49,-25206.21,-6459.41],11.57,4.63,2.49,'cdc','ccc',{lights:[[-1,-3.1,1.46],[-1,2.78,1.43],[-1,1.11,3.73]]})
  house('fulbrook/garnes-north',[-25215.81,-6489.4,-25206.92,-6490.51],8.27,4.46,2.63,'dccc','ccc')
  house('fulbrook/garnes-row',[-25202.46,-6491.68,-25205.42,-6514.54],4.09,4.26,2.29,'cdcccdcc','cccccc',{chimneys:[-10.32,-3.83,5.13,10.31],rear:false})
  house('fulbrook/church-west',[-25188.04,-6483.49,-25177.99,-6483.99],8.34,4.25,2.76,'cdc','cc',{endsCut:[-1]})
  house('fulbrook/church-house',[-25177.91,-6483.99,-25169.65,-6484.17],8.79,4.81,2.67,'scd','ssc',{lights:[[1,-2.2,3.7],[1,1.82,3.7]],tint:honey})
  house('fulbrook/church-end',[-25168.55,-6484.71,-25163.51,-6484.98],5.18,4.34,2.27,'dc','cc',{rear:false})
  house('fulbrook/chapel-lane',[-25175.52,-6466.5,-25163.43,-6469.21],5.75,4.23,2.38,'mcd','cc',{attic:[-2.22,2.69]})
  house('fulbrook/masons',[-25048.37,-6520.13,-25051.8,-6504.8],5.7,4.46,2.37,
    'ccdcc','cccc',{attic:[-2.69,3.12],paint:blue,lights:[[1,-.62,1.37],[1,.23,3.52]]})
  house('fulbrook/masons-yard',[-25061.14,-6472.03,-25049.64,-6471.44],7.34,4.47,2.37,'cdcc','ccc',{lights:[[-1,1.74,1.36],[-1,1.18,3.26]]})
  house('fulbrook/court-97-west',[-25029.85,-6475.22,-25034.11,-6483.89],5.3,4.49,2.48,'ccdc','ccc',{rear:false})
  house('fulbrook/court-97-mid',[-25023.97,-6474.25,-25027.31,-6484.92],5.3,4.75,2.53,'cds','ccc',{rear:false})
  house('fulbrook/court-97-east',[-25021.12,-6475.46,-25013.55,-6477.52],5.19,4.32,2.28,'dc','cc')
  house('fulbrook/road-end',[-25004.42,-6476.86,-24996.72,-6479.33],5.61,4.18,2.53,'cd','cc',{rear:false})
  house('fulbrook/road-south',[-24996.07,-6468.08,-25002.81,-6466.91],13.2,4.35,2.72,'cd','cc',{lights:[[1,-3.6,1.42],[1,1.93,1.41],[1,4.14,3.28]]})
  house('fulbrook/upper-row',[-25080.78,-6592.79,-25060.1,-6584.37],5.6,4.08,2.64,'ccdcdc','ccccc',{chimneys:[-9.5,-1.49,8.4]})
  house('fulbrook/benchmark',[-25030.55,-6607.24,-25034.96,-6598.26],4.79,4.31,2.37,'dc','cc')
  house('fulbrook/upper-east',[-25019.41,-6628.81,-25030.53,-6607.88],4.57,4.17,2.08,'ccdccdcd','cccccc',{chimneys:[-10.97,-4,3.54,10.99]})
  // Lower lane. POX0192358 shows a narrow beaten path climbing
  // between banks into the long backs of the eastern gardens.
  house('fulbrook/green-back',[-25147.18,-6418.95,-25158.44,-6416.23],5.44,4.13,2.44,'ccd','ccc')
  house('fulbrook/lower-row',[-25138.94,-6384.01,-25136.06,-6412.09],5.57,4.56,2.21,'cdccddccdc','cccccccc',{chimneys:[-13.89,-6.79,1.47,7.82,13.66],lights:[[-1,.15,1.38]]})
  house('fulbrook/east-row',[-25124.53,-6404.37,-25130.72,-6387.53],6.07,4.52,2.63,'ccdcs','cccc',{lights:[[1,.47,3.51]]})
  house('fulbrook/lower-house',[-25126.78,-6380.01,-25126.34,-6361.64],13.22,5.6,3.12,'sspss','sssss',{tint:honey,cover:slate,lights:[[1,-3.05,1.57],[1,2.18,4.21],[-1,2.26,4.21]]})
  house('fulbrook/lane-turn',[-25145.93,-6356.93,-25154.29,-6349.12],5.63,4.24,2.43,'cdcc','ccc')
  house('fulbrook/lane-west',[-25171.12,-6330.97,-25178.82,-6326.33],5.11,4.37,2.21,'cd','cc')
  house('fulbrook/lane-end',[-25156.24,-6316.69,-25156.78,-6324.9],6.41,4.58,2.47,'dsc','cc',{cover:slate})
  house('fulbrook/meadow-pair',[-25121.13,-6330.31,-25119.35,-6307.15],7.28,4.39,2.55,'cdccdcc','ccccc',{chimneys:[-9.44,-1.7,8.45]})
  house('fulbrook/lower-west',[-25125.42,-6294.33,-25125.91,-6307.26],7.65,4.77,2.91,'cdcc','ccc',{lights:[[-1,.51,3.47]]})
  house('fulbrook/last',[-25130.07,-6282.79,-25139.59,-6290.28],5.54,4.15,2.51,'dcc','cc')
  shed('fulbrook/low-store-1',[-25110.07,-6397.11,-25100.87,-6396.73],5.26,3.1,2.05)
  shed('fulbrook/low-store-2',[-25096,-6399.52,-25086.98,-6398.08],4.73,3.1,2.05)
  shed('fulbrook/low-store-3',[-25091.88,-6363.82,-25090.49,-6350.03],4.51,3.1,2.05)
  shed('fulbrook/low-store-4',[-25067.02,-6220.64,-25084.23,-6224.79],6.22,3.1,2.05,{terrace:true})
  shed('fulbrook/low-store-5',[-25079.04,-6224.28,-25076.06,-6236.95],4.21,3.1,2.05)
  shed('fulbrook/low-store-6',[-25068.86,-6240.52,-25072.93,-6221.98],4.02,3.1,2.05)
  shed('fulbrook/low-west',[-25154.9,-6347.7,-25159.1,-6342.9],5.06)
  shed('fulbrook/green-stores',[-25142.71,-6424.09,-25147.5,-6423.81],4.52,2.53,1.62)
  shed('fulbrook/green-wing',[-25151.57,-6411.72,-25158.21,-6410.15],5.36,3.2,1.69)
  shed('fulbrook/lower-fold',[-25105.4,-6394.89,-25106.97,-6381.24],5.53,3.24,2.04)
  shed('fulbrook/meadow-shed',[-25111.6,-6327.1,-25111.6,-6321.91],4.65,2.45)
  shed('fulbrook/low-return',[-25099.66,-6368.9,-25092.35,-6369.62],3.76)
  shed('fulbrook/lane-cross',[-25150.76,-6335.73,-25158.75,-6342.37],5.4)
  shed('fulbrook/lane-yard',[-25143.9,-6290.36,-25139.76,-6296.34],4.67)
  shed('fulbrook/church-court',[-25181.29,-6492.61,-25182.03,-6509.6],4.74)
  hovel('fulbrook/pytts-east',[-25094.61,-6482.21,-25070.16,-6486.17],3.85,2.6,1.66)
  shed('fulbrook/school-privies',[-25015.62,-6544.38,-25015.96,-6536.13],2.53,2.28,1.04,
    {bays:3,cover:slate,width:.88,evidence:'OS SP2513 98, POX0164828 and 30'})
}

// NHLE 1200023 (SP2585612981). Keep the old grounded door to
// the right of the hall. Taunt POX0118238 (1906) looks across the
// feeding fold to the wood mullions behind it. The roof of the long
// byre is thatch, unlike the slated gable beyond the rick.
export function fulbrookPytts(){
  const {front:f,rear,ends}=range('fulbrook/pytts',[-25149.71,-6485.77,-25143.45,-6468.49],6.24,4.98,2.87,
    {evidence:'NHLE 1200023, Taunt POX0118238 (1906), POX0192384',estimate:'Position of individual front lights, flue heads'})
  for(const [j,x] of [-7.664,-4.12,-.86,2.44,7.49].entries()){
    if(j!==3)light(f,'hall-'+j,x,1.486,j===1?1.724:1.236,1.29,'c',j===1?3:2)
    if(j!==4)light(f,'chamber-'+j,x+.26,3.88,1.327,1.193)
  }
  const top=step(f,'hall',4.76,1.175,oak,2.092)
  const draw=mouldings(f,350),dress=new Color(ashlar)
  const head=archPath(4.76,top-.108,.681,.292,true)
  section([[4.079,top-2.06],...head,[5.441,top-2.06]],
    [[0,-.036],[0,.036],[.066,.119],[.148,.119],[.192,.068],[.192,-.015]],(...p)=>draw(dress,...p))
  for(const x of [-4.93,2.68]){
    light(rear,'wood-'+x,x,3.893,1.778,1.16,'c',3)
    rear.box(x,3.953,.027,1.813,.089,.108,oak)
  }
  step(rear,'fold',-4.77,.986,oak)
  light(rear,'yard',2.56,1.53,1.84,1.41,'c',3)
  light(ends[1],'side',.62,3.74,1.32,1.31)
  for(const x of [-8.47,1.45])stack(f,x,7.859,-3.13,2,rubble)
  shed('fulbrook/pytts-lean',[-25137.59,-6470.61,-25143.45,-6468.49],3.42,2.21,1.28)
  shed('fulbrook/pytts-cross',[-25134.54,-6485.77,-25130.31,-6486.74],4.81,3.3,2.17)
  shed('fulbrook/pytts-barn',[-25129.6,-6486.5,-25122.2,-6488.4],5.6,3.81,2.58)
  hovel('fulbrook/byre',[-25120.88,-6479.37,-25096.45,-6483.41],5.16,2.61,2.394,
    '#95815c','OS SP2512, POX0118238, POX0560639 and POX0192384')
  hovel('fulbrook/return',[-25125.72,-6485.8,-25124.09,-6479.2],3.11,2.47,1.69,'#95815c')
  parcel([[-25139,-6484],[-25092,-6489],[-25098,-6463],[-25135,-6462]],{colour:'#998550',height:.04,priority:9})
  path([[-25141,-6461],[-25111,-6464],[-25101,-6473],[-25112,-6483]],3.67,{colour:'#a5976b',height:0,priority:13})
  for(const [x,z] of [[-25108,-6476],[-25101,-6481]]){
    const t=run(x-1.55,z,x+1.55,z-.54)
    for(const k of sides){
      for(let j=0;j<3;j++)t.box(0,.42+j*.178,k*(.39+j*.067),3.08,.177,.066,'#856544',0,0,k*.294)
      for(const i of sides)t.beam(i*1.43,-.08,k*.75,i*1.43,1.187,-k*.57,.119,oak)
    }
    t.box(0,.36,0,3.09,.095,.81,'#74603b')
    t.obstacle(0,0,3.06,1.18)
  }
  dryWall([[-25139,-6470],[-25136,-6461],[-25103,-6464]],.95)
  dryWall([[-25103,-6464],[-25103,-6468]],.81)
  // The barn facing the memorial in the later POX0192372 and the
  // yard roof in POX0560639 precede the road widening. Turn the
  // boarded doors into the fold, keeping the lane elevation blind.
  shed('fulbrook/green-barn',[-25112.43,-6458.72,-25137.31,-6456.62],5.98,3.66,2.61,{bays:3})
  shed('fulbrook/green-east',[-25112.23,-6458.71,-25101.58,-6459.31],5.81,2.56,2.31,{bays:2})
  shed('fulbrook/corner-store',[-25090.34,-6459.72,-25079.31,-6465.74],5.01,3.01,2.43)
  shed('fulbrook/corner-wing',[-25099.3,-6468.88,-25094.08,-6460.64],2.85,2.83,1.93)
}
