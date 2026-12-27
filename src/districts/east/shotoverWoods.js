import {parcel,path} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {commonWay} from '../../survey/wheatleyApproach.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'

const heath={colour:'#888046',height:.36*current.growth,priority:2}
const bent={colour:'#827b47',height:.19*current.growth,priority:3}

// NLS 25-inch Shotover, SP 56 06, c.1910. Rough waste symbols, very
// little timber, on the long triangle (50) above Elder Stubs.
// POX0136508, c.1900, also shows a clear band below the skyline when
// seen across the Quarry. The isolated scrub and ages are estimates.
function heathSlope({wood,stand}){
  parcel([[5409,451],[5452,326],[5547,321],[5665,346],[5762,388],
    [5853,446],[5904,499],[5828,622],[5739,763],[5556,586]],heath)
  wood([[5560,550],[5597,580],[5596,607],[5567,588],[5544,563]],10,5,10,0,'birch')
  wood([[5683,699],[5711,690],[5738,712],[5731,731]],9,2,4,0,'blackthorn')
  for(const [a,b,h,species] of [
    [5463,385,5,'birch'],[5498,406,4,'birch'],[5610,375,8,'oak'],
    [5639,401,5,'birch'],[5677,430,3,'blackthorn'],[5783,477,6,'birch'],
    [5521,522,3,'blackthorn'],[5694,632,4,'birch'],[5715,662,6,'pine'],
    [5748,599,7,'pine'],[5753,597,4,'pine'],[5760,628,4,'blackthorn']
  ])stand(a,b,h,false,3,true,species)
}

// OS Shotover Park SP 58 06. Follow the pecked track on the west of
// the Common. Plot 14a interrupts the broadleaf symbols; a narrow ride
// reaches it from the far corner. The lighter lower tongue is mostly
// conifer. Density, species and the working state of the margins inferred.
export function shotoverWoods(s,planting){
  heathSlope(planting)
  const {close,reserve,wood}=planting
  const [cartway,width]=commonWay
  const ride=[[7200,512],[7226,497],[7261,491]]
  reserve(ride,2.2)
  farmlandV2(s,{parcels:[
    {id:'common-14',use:'wood',points:[[7054,650],[7149,352],[7260,491],
      [7225,531],[7186,502],[7165,527],[7199,557],[7156,600],[7119,625],[7077,638]]},
    {id:'common-14a',use:'pasture',points:[[7165,527],[7186,502],[7225,531],[7199,557]]}
  ],paths:[{points:cartway,width},{points:ride,width:2.2}]})
  parcel([[7043,684],[7054,650],[7077,638],[7119,625],[7156,600],[7199,557],
    [7225,531],[7249,506],[7134,678]],heath)
  path([[7054,650],[7077,638],[7119,625],[7156,600],[7199,557],[7225,531]],3.4,bent)

  // Give the first turn off Old London Road a low shady edge. Leave
  // the field across the lane completely open.
  for(const stem of [
    [7051,645,11,'birch',5],[7057,633,14,'pine',6],[7063,631,4.8,'hazel',3],
    [7059,620,16,'oak',8],[7069,618,12,'birch',4],[7066,612,3.2,'holly',2],
    [7065,603,14,'ash',6],[7074,598,16,'beech',7],[7067,595,4.1,'hazel',3],
    [7070,588,10,'birch',4],[7074,585,13,'birch',4],[7079,578,15,'pine',6]
  ])close(...stem)
  // Low stools at the mouth; the open grass across the wheel track
  // continues to the avenue. Keep the holly off the working shoulder.
  wood([[7055,640],[7070,630],[7083,632],[7071,639],[7062,645]],5.2,1.2,3,0,'hazel')
  wood([[7075,566],[7088,553],[7084,574],[7073,581]],5.5,1.4,3.5,0,'holly')
  // Unequal compartments, stopping at the ride and both sides of
  // the clearing. Allow shafts of light between age groups.
  wood([[7150,359],[7254,485],[7224,493],[7182,489],[7121,449]],12,11,19,.31)
  wood([[7121,449],[7182,489],[7193,504],[7161,525],[7106,561],[7092,540]],13,9,17,.12)
  wood([[7092,540],[7106,561],[7161,525],[7194,556],[7148,599],[7057,644]],13,9,16,.08)
  wood([[7205,511],[7235,501],[7248,500],[7225,525]],11,6,13,.47)
  wood([[7059,658],[7119,630],[7164,602],[7132,674],[7048,681]],17,5,12,.83)
  wood([[7178,586],[7236,530],[7183,605],[7153,641]],15,5,9,.68)
}

// Eyehill, Shotover sheet SP 59 06. The road separates the irregular
// inner lip in 66 from 69/70 with two islands of uncut ground. Preserve
// the marsh symbols in 71 above them. Spoil height, bare patches and
// species are inferred. Leave the track, turnpike and slope untouched.
export function eyeHill(s,{close}){
  for(const stem of [[8172,-239,8.4,'birch'],[8167,-245,11.6,'ash'],
    [8163,-243,7.8,'birch'],[8168,-236,3.2,'hazel'],[8159,-239,8.4,'birch']])close(...stem)
  const spoil={colour:'#9d8d67',height:.054*current.growth,priority:2}
  const bench={colour:'#b2a583',height:0,priority:3}
  const west=[[8042,-280],[8054,-289],[8068,-300],[8062,-333],[8070,-345],
    [8089,-343],[8105,-334],[8107,-322],[8118,-317],[8120,-294],
    [8109,-279],[8101,-270],[8093,-257],[8064,-250],[8052,-260]]
  const east=[[8206,-368],[8196,-359],[8195,-344],[8205,-322],[8213,-302],
    [8230,-273],[8227,-267],[8210,-260],[8201,-252],[8209,-232],
    [8202,-217],[8183,-235],[8174,-250],[8163,-305],[8154,-344],[8147,-375]]
  parcel(west,spoil)
  parcel(east,spoil)
  parcel([[8069,-314],[8074,-334],[8089,-324],[8106,-318],[8113,-301],
    [8093,-300],[8083,-293],[8075,-267],[8069,-277]],bench)
  parcel([[8162,-352],[8183,-342],[8195,-313],[8219,-275],[8202,-266],
    [8189,-254],[8183,-277],[8178,-321],[8161,-340]],bench)
  for(const points of [
    [[8050,-285],[8067,-298],[8075,-281],[8066,-273],[8056,-276]],
    [[8080,-338],[8088,-340],[8099,-328],[8092,-325],[8084,-328]]
  ])parcel(points,{...bent,priority:4})
  farmlandV2(s,{
    parcels:[{id:'eyehill-71',use:'marsh',points:[[8052,-326],[8114,-366],[8158,-400],
      [8192,-430],[8216,-424],[8154,-370],[8107,-349]]}],
    boundaries:[
      {id:'eyehill-70',kind:'bank',height:.52,width:3.7,points:west.slice(0,8)},
      {id:'eyehill-66',kind:'bank',height:.73,width:4.1,points:east.slice(0,11)},
      {id:'eyehill-lane',kind:'bank',height:.47,width:3.2,points:east.slice(11)}
    ]
  })
}
