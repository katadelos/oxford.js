import {entrance,yardRoom} from './witneyNorthRanges.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {yardGate} from '../../architecture/yardGate.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,groundLevel,face,shell,wall,sash,door,opening,arch,stack,pitch,trim,slate,iron,oak,sides,pi} from '../../architecture/range.js'
import {parcel,path,lawn,gravel,clay,pasture} from '../../landscape/cover.js'
import {tree,standard} from '../../landscape/trees.js'

// West End, c.1905. OS 25-inch SP3510 and the 1 m EA composite
// DSM/DTM. Narrow burgage strips as in Witney & Cogges Conservation
// Area Character Appraisal §§10.1.2–4. Openings in rear cottages
// and outbuildings inferred. Present infill north of the old road
// and along both allotment frontages omitted.
const rubble='#baab90',ash='#d0bc9e',lime='#ddd3bd',weather='#807562'
const brick='#99553f',blue='#455257',pine='#435344'

function warehouseLight(f,x,y,w){
  f.opening({id:'mill-'+x+'-'+y,x,y,width:w,height:1.48,kind:'segmental',
    lights:3,rows:4,bars:0,rise:.21,trim:material('iron',iron),sill:material('ashlar',ash)})
  arch(f,x,y+.54,w/2+.08,.27,.076,.159,brick)
  f.box(x,y+.819,.112,.208,.27,.208,trim)
}

// Witney Wool Trail (2019), stop 22: Captain's Mill, the second
// West End blanket works, marked on the 1899 OS. Three storeys,
// segmental brick heads with stone keys, iron crane on the gable
// facing the entrance between 34A and 36. No power chimney.
function captainsMill(){
  const f=run(-15177.61,-4010.13,-15159.41,-3997.08)
  const mill={period:1905,source:'Witney Wool Trail stop 22, OS SP3510',
    wall:material('rubble',rubble),inferred:'Window spacing, rear lights and crane reach'}
  const {front,rear,ends}=streetRange({...mill,id:'witney/captains-mill',depth:7.56,
    eaves:8.51,roof:{rise:2.47,cover:slate},gableEnds:sides},f)
  for(const side of [front,rear]){
    for(let i=0;i<6;i++){
      if(side===front&&i<2)continue
      const x=f.w*((i+.5)/6-.5)
      for(const y of [1.49,4.24,6.97]){
        if(side===front&&i===4&&y<2)side.door({id:'workshop',x,width:1.49,height:2.31,paint:oak,kind:'boarded'})
        else warehouseLight(side,x,y,1.37)
      }
    }
  }
  // Wing axis points back to the northern range.
  const side=face(f,-3.87,5.17,pi/2)
  side.w=10.3
  const wing=streetRange({...mill,id:'witney/captains-mill-wing',depth:7.11,
    eaves:8.52,roof:{rise:2.48,cover:slate},gableEnds:[-1]},side)
  for(const s of [wing.front,wing.rear])for(const x of [-3.41,0,3.41])
    for(const y of [1.51,4.22,6.95])warehouseLight(s,x,y,1.35)
  // Stop 22 photograph. A single vertical stack of openings on
  // the projecting gable. The jib is offset to the left of the loft.
  const gable=wing.ends[-1]
  for(const y of [1.43,4.23])warehouseLight(gable,0,y,1.82)
  gable.door({id:'loading',width:1.94,height:2.27,sill:5.785,paint:oak,kind:'boarded',paired:true})
  for(const k of sides)gable.box(0,6.92+k*.81,.163,2.02,.101,.098,iron)
  arch(gable,0,8.08,1.03,.195,.125,.14,brick)
  gable.box(0,8.28,.163,.24,.23,.174,trim)
  const crane=face(gable,-1.12,0)
  crane.box(0,7.95,1.29,.127,.171,2.73,iron)
  crane.box(0,6.91,.14,.148,2.57,.151,iron)
  crane.beam(0,6.09,.14,0,7.93,2.47,.099,iron)
  crane.cyl(0,7.96,2.57,.21,.21,.11,iron,12,pi/2)
  crane.box(0,6.21,2.74,.029,3.51,.029,oak)
  for(const end of Object.values(ends))
    for(const x of [-1.61,1.61])for(const y of [1.51,4.22,6.95])warehouseLight(end,x,y,1.37)
  path([[-15194.31,-3975.53],[-15187,-3985],[-15179,-3996]],3.38)
  parcel([[-15187,-3986],[-15176,-4002],[-15160,-3993],[-15171,-3977]],gravel)
}

function range(a,b,A,B,d,h,r,n,c=rubble,style='store'){
  const f=run(-a,-b,-A,-B)
  const rear=shell(f,d,h,r,c,style==='store'?weather:slate)
  const w=f.w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*w-f.w/2
    if(style==='store'){
      if(j%3===0)door(f,x,1.86,2.36,oak)
      else opening(f,x,1.39,1.22,1.08,2,1,trim)
      if(h>4.21)opening(f,x,h-1.03,1.13,1.02,2,1,trim)
    }else if(style==='house'){
      if(j===Math.floor(n/2))door(f,x,1.07,2.38,blue)
      else sash(f,x,1.58,1.36,1.69,2)
      sash(f,x,h-1.19,1.19,1.51,2)
      if(j===0||j===n-1)stack(f,x,h+r-.43,-d/2,2,brick)
    }else{
      const k=j%2?1:-1
      door(f,x+k*w*.272,.86,2.14,j%3===0?blue:pine)
      const u=x-k*.184*w
      opening(f,u,1.43,1.22,1.27,2,1,trim)
      opening(f,u,h-1.13,1.13,1.12,2,1,trim)
      for(const y of [2.18,h-.467])f.box(u,y,.077,1.62,.161,.17,ash)
      f.box(x-w/2+.11,h/2,.154,.084,h,.069,iron)
      if(j%2===0)stack(f,x+w/2-.09,h+r-.41,-d/2,3,brick)
    }
    if(h>4.49)opening(rear,x,h-1.15,1.09,1.09,2,1)
  }
  return f
}

// SP3510 parcel 13. The sheet seam crosses the upper yard. The
// two offset ranges turn their ends to the road and the lane. The
// plot divisions and long arms follow the plan, the doors, finishes
// and stack positions are inferred. No trade assigned to the stores.
function poolCourt(){
  const source='OS SP3510 Canon Pool, plot 13',period=1905
  const stone=material('rubble',rubble),cap=material('ashlar',ash)
  function light(f,id,x,y,width=1.29){
    f.opening({id,kind:'casement',x,y,width,height:1.28,lights:2,rows:3,sill:cap})
    f.box(x,y+.748,.04,width+.31,.168,.17,oak)
  }
  for(const [id,from,to,eaves,depth,rise,k] of [
    ['road',[-15436.88,-4123.17],[-15430.17,-4135.16],5.06,5.93,2.38,-1],
    ['lane',[-15430.12,-4135.28],[-15424.56,-4146.91],5.33,6.28,2.49,1]
  ]){
    const {front,rear,ends}=streetRange({
      id:'witney/canon-pool-'+id,source,period,from,to,depth,eaves,
      wall:stone,roof:{rise,cover:slate},gableEnds:[k]
    })
    const end=ends[k]
    if(k<0){
      light(end,'road',-.91,1.42)
      light(end,'chamber',-.91,3.92)
      end.opening({id:'loft',kind:'fixed',x:0,y:5.83,width:.66,height:.69,lights:2,rows:2})
    }else light(end,'lane',1.13,4.17,.92)
    // The cross range abuts one bay of each yard face.
    const x=k*3.46
    front.door({id:'yard',x:x-k*1.56,width:1.01,height:2.14,paint:pine,kind:'boarded'})
    for(const y of [1.47,eaves-1.16])light(front,'court-'+y,x+k*.67,y)
    for(const j of sides){
      const u=j*front.w/4
      rear.door({id:'entry-'+j,x:u-j*1.89,width:.94,height:2.12,paint:blue,kind:'boarded'})
      for(const y of [1.47,eaves-1.16])light(rear,'rear-'+j+'-'+y,u+j*.51,y)
    }
    stack(front,k*.66,eaves+rise-.49,-depth/2,4,brick)
    front.box(k*(front.w/2-.19),eaves/2,.147,.093,eaves,.106,iron)
  }
  for(const [id,from,to,depth,eaves,rise] of [
    ['north',[-15424.39,-4146.91],[-15404.82,-4138.61],5.13,4.81,2.21],
    ['south',[-15429.98,-4135.13],[-15409.73,-4125.89],5.43,3.61,1.83]
  ]){
    const {front,rear,ends}=streetRange({
      id:'witney/canon-pool-'+id,period,source,from,to,depth,eaves,wall:stone,
      roof:{rise,cover:id==='south'?weather:slate},gableEnds:[1]
    })
    const north=id==='north'
    for(const x of [-7.43,-2.31,2.26,7.42]){
      if(x<0||!north&&x>6)front.door({id:'store-'+x,x,width:2.46,height:2.57,
        kind:'boarded',paired:true,paint:oak})
      else light(front,'work-'+x,x,1.57,1.53)
      if(north)light(front,'loft-'+x,x,3.77,1.14)
      if(x>0)light(rear,'rear-'+x,-x,1.61)
    }
    light(ends[1],'east',.44,1.54)
    if(north)ends[1].door({id:'hay',sill:3.07,height:1.94,width:1.41,kind:'boarded',paint:oak})
  }
  parcel([[-15436,-4123],[-15429,-4134],[-15410,-4125],[-15416,-4115]],gravel)
  parcel([[-15429,-4140],[-15424,-4147],[-15405,-4138],[-15408,-4132]],clay)
  wall(-15436.88,-4123.17,-15435,-4122,1.09,rubble)
  yardGate(run(-15435,-4122,-15416,-4113.7),{clear:3.78,x:.86,height:1.09,wall:stone,cap})
  path([[-15426,-4114],[-15424.7,-4117.55],[-15422,-4123],[-15419,-4126]],2.71)
  path([[-15407,-4135],[-15414,-4138],[-15424,-4142]],2.41)
}

// SP3510 and the first rows on SP3511. Retain separate doors on
// the uphill and yard sides, a shared flue on each party line. The
// narrow terminal cottages have no mate for their yard entrance.
const northSource='OS SP3510 and SP3511. WODC CAA §§10.1.2–4, West End'
function cottages(name,from,to,depth,eaves,rise,houses,colour,firstHand=1){
  const f=run(...from,...to)
  const {front,rear,plots}=pairedTerrace(f,{id:'witney/'+name,
    source:northSource,period:1905,inferred:'Rear entrances, casement sizes and flue positions',
    width:f.w,depth,eaves,wall:material('rubble',colour),base:-1.83,
    roof:{rise,cover:slate},houses,doorInset:.839,firstHand,windowFraction:.157})
  for(const {id,door:x,window:u,party,width} of plots){
    const paint=colour===ash?blue:pine
    const level=entrance(front,id+'-entry',x,.913,paint,{height:2.058,kind:'boarded'})
    front.box(x,level+2.153,.031,1.35,.166,.179,oak)
    entrance(rear,id+'-yard',-x,.872,oak,{height:1.939,kind:'boarded'})
    for(const side of [front,rear]){
      const back=side===rear,v=back?-u:u
      for(const [i,y] of [groundLevel(side,v)+1.446,eaves-1.083].entries()){
        const w=back?1.056:i?1.19:width>4.523?1.555:1.299
        side.opening({id:id+'-'+i,x:v,y,width:w,height:i?1.147:1.284,
          kind:'casement',lights:w>1.54?3:2,rows:back?2:3})
        if(!back)side.box(v,y+(i?.663:.729),.033,w+.281,.166,.165,colour===ash?trim:oak)
      }
    }
    if(party!==null){
      stack(front,party,eaves+rise-.43,-depth/2,3,brick)
      rear.cyl(-party,eaves/2-.18,.141,.056,.056,eaves+.361,iron,6)
    }
  }
  if(houses%2)stack(front,firstHand*(f.w/2-.704),eaves+rise-.43,-depth/2,2,brick)
}

function detached(name,from,to,depth,eaves,rise,count,colour){
  const {front,rear}=streetRange({id:'witney/'+name,source:northSource,period:1905,
    inferred:'Sill heights, panelled doors and case positions',
    from,to,depth,eaves,wall:material(colour===lime?'render':'rubble',colour),roof:{rise,cover:slate}})
  const step=front.w/count
  for(let i=0;i<count;i++){
    const x=(i+.5)*step-front.w/2
    if(i===Math.floor(count/2)){
      const sill=entrance(front,'hall',x,1.172,blue,{height:2.214,fanlight:'square',fanHeight:.342})
      front.box(x,sill+2.717,.209,1.743,.124,.571,trim)
      entrance(rear,'service',-x,.952,oak,{kind:'boarded'})
    }else front.opening({id:'lower-'+i,x,y:1.547,width:1.217,height:1.658,kind:'sash',lights:3,rows:4})
    front.opening({id:'upper-'+i,x,y:eaves-1.319,width:1.207,height:1.471,kind:'sash',lights:3,rows:4})
    rear.opening({id:'yard-'+i,x:-x,y:eaves-1.111,width:1.07,height:1.184,kind:'casement',lights:2,rows:2})
  }
  for(const k of sides)stack(front,k*(front.w/2-.659),eaves+rise-.361,-depth/2,2,brick)
}

function canonPool(){
  // Canon Pool is named at the guidepost junction on the 25-inch
  // sheet. Open land to the east, no open-water outline here.
  poolCourt()
  cottages('pool-east',[-15477.76,-4148.43],[-15464.74,-4141.43],6.04,5.17,2.52,3,ash)
  cottages('pool-west',[-15502.47,-4163.35],[-15489.49,-4156.69],5.19,4.82,2.12,3,rubble,-1)
  cottages('pool-middle',[-15489.42,-4156.62],[-15478.93,-4151.09],5.11,4.83,2.14,3,rubble)
  detached('pool-house',[-15515.35,-4174.57],[-15505.68,-4168.15],7.16,6.47,2.97,3,lime)
  yardRoom('pool-store',[-15532.91,-4191.43],[-15519.26,-4184.44],4.34,3.24,2.12,'cwcd',{source:northSource})
  yardRoom('pool-back',[-15485.64,-4186.43],[-15475.53,-4181.68],3.66,2.79,1.78,'cdw',{source:northSource})
  yardRoom('pool-shed',[-15464.26,-4175.84],[-15455.74,-4171.47],3.47,2.86,1.67,'wd',{source:northSource})
  cottages('pool-south',[-15459.56,-4123.52],[-15462.76,-4118.02],6.23,5.21,2.41,1,ash)
  cottages('pool-bend',[-15463.31,-4117.52],[-15466.27,-4112.49],6.05,5.29,2.34,1,rubble,-1)
  cottages('pool-low',[-15484.64,-4136.78],[-15497.74,-4144.27],5.81,4.87,2.35,3,ash)
  // 25-inch plot 14. The side arm and detached kitchens sit
  // against the division with the allotments. The side lane
  // runs through to them from the well in front of the pair.
  cottages('pool-well',[-15536.98,-4187.42],[-15526.54,-4181.43],4.183,4.967,2.23,2,rubble)
  yardRoom('pool-kitchen',[-15528.68,-4197.18],[-15525.55,-4202.56],3.157,3.22,1.487,'dw',
    {source:northSource,chimney:-1})
  yardRoom('pool-return',[-15508.32,-4181.43],[-15510.39,-4177.34],4.67,4.19,1.772,'wd',
    {source:northSource})
  yardRoom('pool-east-kitchen',[-15472.06,-4168.18],[-15469.78,-4173.26],2.324,2.763,1.145,'wd',
    {source:northSource})
  yardRoom('pool-wall',[-15491.14,-4182.82],[-15485.29,-4180.11],1.81,2.612,1.002,'dd',
    {source:northSource})
  path([[-15507.18,-4159.32],[-15504.075,-4165.75],[-15500.92,-4171.08],
    [-15494.62,-4188.42],[-15484,-4206]],2.37)
  path([[-15457,-4132],[-15466,-4111],[-15477,-4098]],2.81)
  path([[-15446.6,-4120],[-15438.6,-4138.2],[-15432.7,-4150.3]],2.15)
  for(const [a,b,A,B,h] of [
    [15489,4188,15453,4170,1.71],[15453,4170,15460,4147,1.49],
    [15427.21,4156.27,15402.91,4145.03,1.62],
    [15478,4132,15489,4116,1.29],[15489,4116,15469,4099,1.39]
  ])wall(-a,-b,-A,-B,h,rubble)
}

function burgages(g){
  // Supplement the existing cross wings without closing the narrow
  // cart entries. Outlying stores follow the long rear boundaries.
  for(const [a,b,A,B,d,h,order,loft] of [
    [15250.5,4087.9,15257.3,4077.8,5.93,5.24,'cdw',0],
    [15257.4,4077.6,15263.4,4068.2,6.07,5.19,'wdc',2],
    [15253.1,4062.1,15259.3,4053.6,5.24,4.56,'wdw'],
    [15259.4,4053.5,15264.3,4046.8,5.23,4.27,'cw'],
    [15247,4043,15254,4033,4.61,4.08,'wwd'],
    [15241,4114,15220,4100,3.39,3.08,'cwwdwwc'],
    [15217,4099,15208,4093,6.13,4.12,'ddw'],
    [15193,4085,15177,4074,3.44,3.38,'cdw-wc'],
    [15210,4012,15204,4008,3.16,2.89,'dw'],
    [15336.1,4122.2,15329.7,4120.5,5.31,3.17,'wd'],
    [15386.8,4051.8,15381.2,4050.5,2.31,2.64,'wd'],
    [15292.4,4074.48,15281.23,4069.17,4.16,3.61,'wdcw'],
    [15228,3938.5,15218,3931.9,3.16,2.92,'wwd']
  ])yardRoom('burgage-'+Math.round(a)+'-'+Math.round(b),[-a,-b],[-A,-B],d,h,h*.44,order,
    {source:northSource,loft,ends:loft==null?[]:[1]})
  for(const [a,b,A,B,h] of [
    [15235,4026,15212,4058,1.28],[15242,4029,15218,4064,1.61],
    [15257,4060,15227,4041,1.81],[15225,4040,15203,4024,1.39],
    [15201,4022,15189,4014,1.44],[15191,4007,15200,3994,1.36],
    [15169,3992,15137,3971,1.31],[15121,3968,15136,3980,1.41],
    [15197,4089,15182,4067,1.43],[15212,4072,15189,4057,1.62],
    [15282,4045,15270,4067,1.21],[15301,4086,15319,4095,1.47],
    [15321,4098,15305,4105,1.39],[15334,4114,15317,4110,1.42],
    [15305,4049,15279,4103,1.36],[15204,3943,15217,3924,1.23],
    [15217,3924,15233,3934,1.25],[15199,3919,15216,3894,1.29],
    [15169,3910,15191,3881,1.42],[15344,4021,15378,4046,1.16]
  ])wall(-a,-b,-A,-B,h,rubble)
  // The passage at No.13 opens between the two rear wings.
  path([[-15126,-3899.6],[-15128.5,-3897.14],[-15133.85,-3891.76],[-15132.55,-3889.68],[-15137.35,-3880],[-15148,-3863]],1.51)
  parcel([[-15135,-3891],[-15131,-3887],[-15138,-3877],[-15143,-3881]],gravel)
  parcel([[-15147,-3889],[-15158,-3898],[-15167,-3885],[-15154,-3871]],lawn)
  parcel([[-15193,-3984],[-15182,-3999],[-15170,-3991],[-15181,-3978]],gravel)
  parcel([[-15170,-4015],[-15160,-4028],[-15148,-4021],[-15157,-4006]],pasture)
  path([[-15123,-3919],[-15113,-3932],[-15101,-3949]],2.17)
  parcel([[-15209,-4015],[-15230,-4042],[-15216,-4061],[-15192,-4045]],lawn)
  parcel([[-15159,-4004],[-15132,-3986],[-15116,-4011],[-15142,-4029]],lawn)
  for(const [x,z,h] of [[15139,3997,6],[15124,4004,5],[15107,3995,6],
    [15150,4010,5],[15164,4028,7],[15213,4041,5],[15206,4034,6],
    [15216,4083,8],[15270,4076,6],[15284,4097,7],[15171,3894,6],
    [15246,3928,7],[15219,3916,6],[15270,3951,6],[15339,4013,7]])
    tree(g,-x,-z,h,x)
}

// A symbol in an OS orchard indicates land use, not an exact tree
// count. Keep the direction and pitch of the printed rows. Ages,
// varieties and the division of the vegetable beds are inferred.
function orchard(g,bounds,rows){
  parcel(bounds,pasture)
  for(const [i,[a,b]] of rows.entries())
    standard(g,-a,-b,4.35+1.36*Math.cos(i*4.11)+.41*(i%3),'orchard',{spread:.7})
}

function gardens(g){
  // Plot 94, south of the old inn yards, with a lane down the
  // west side. The long garden walls end on this diagonal.
  orchard(g,[[-15236,-3907],[-15158,-3859],[-15180,-3827],[-15262,-3876]],[
    [15235,3903],[15222,3895],[15209,3887],[15195,3878],[15180,3868],[15168,3858],
    [15245,3889],[15231,3880],[15219,3871],[15190,3854],[15177,3846],
    [15252,3875],[15240,3868],[15227,3859],[15214,3852],[15199,3843],[15187,3835]
  ])
  fieldEdge([[-15237,-3906],[-15263,-3877],[-15181,-3827]])
  fieldEdge([[-15178,-3828],[-15161,-3854]])
  path([[-15230,-3917],[-15236,-3910],[-15265,-3875],[-15283,-3850]],1.62)
  for(const [a,b,A,B] of [
    [15235,3908,15164,3863],[15233,3910,15257,3953],
    [15205,3889,15220,3912],[15190,3880,15205,3904],
    [15172,3869,15189,3890],[15161,3863,15169,3873]
  ])fieldEdge([[-a,-b],[-A,-B]])
  for(const [a,b,A,B,d] of [
    [15176,3872,15196,3899,8],[15191,3881,15205,3901,7],
    [15205,3890,15225,3917,9],[15246,3919,15262,3944,7],
    [15252,3926,15266,3947,5],[15156,4007,15172,4020,11],
    [15229,4058,15244,4068,8],[15281,4079,15297,4086,10]
  ]){
    const f=run(-a,-b,-A,-B)
    parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,-d),f.point(-f.w/2,-d)],lawn)
    for(let j=1;j<4;j++)
      path([f.point(1-f.w/2,-d*j/4),f.point(f.w/2-1,-d*j/4)],d/4-.32,
        {colour:j===2?'#866b47':'#718248',height:j===2?.02:.23,priority:4})
  }

  // Orchard 106/12 continues across the sheet seam. The narrow
  // grass strips at either end separate it from sheds and beds.
  orchard(g,[[-15335,-4143],[-15320,-4179],[-15300,-4230],
    [-15265,-4219],[-15276,-4197],[-15281,-4148],[-15290,-4114],[-15326,-4125]],[
    [15323,4144],[15319,4161],[15314,4177],[15310,4190],[15305,4207],[15298,4221],
    [15322,4129],[15309,4126],[15302,4141],[15302,4172],[15289,4182],[15289,4219],
    [15294,4123],[15286,4144],[15286,4166],[15280,4184],[15281,4214]
  ])
  fieldEdge([[-15325,-4125],[-15290,-4114],[-15281,-4148],[-15276,-4197],[-15265,-4219]])
  fieldEdge([[-15330,-4155],[-15318,-4180],[-15300,-4230],[-15265,-4219]])
  fieldEdge([[-15281,-4143],[-15269,-4138],[-15239,-4116],[-15220,-4103]])
  fieldEdge([[-15208,-4094],[-15177,-4073],[-15120,-4029]])
  // Conifers appear on the east of the footpath across plot 11.
  for(const [x,z,h] of [[15211,4195,8],[15216,4206,9],[15221,4216,7],
    [15225,4227,10],[15230,4237,8],[15234,4247,9],[15238,4256,7]])
    tree(g,-x,-z,h,x,true)
  for(const [x,z,h] of [[15162,4241,9],[15157,4216,8],[15128,4217,9],
    [15177,4252,7],[15131,4327,8],[15193,4289,9],[15215,4268,10]])
    tree(g,-x,-z,h)
}

function allotments(){
  // Plot 14 west of Hailey Road and 105 east of it, tapering
  // beside the orchard. Keep a headland and a path between rows.
  for(const [start,end,depth,count] of [
    [[-15453,-4163],[-15406,-4152],97,11],
    [[-15376,-4154],[-15336,-4142],81,10]
  ]){
    const f=run(...start,...end)
    parcel([start,end,f.point(f.w/2,-depth),f.point(-f.w/2,-depth)],lawn)
    const spacing=(f.w-2.46)/count
    path([f.point(0,0),f.point(0,-depth)],1.22,clay)
    for(let j=0;j<4;j++){
      const a=-depth*j/4-1.34
      path([f.point(-f.w/2,a+.9),f.point(f.w/2,a+.9)],.83,clay)
      for(let i=0;i<count;i++){
        const u=(i-(count-1)/2)*spacing
        const t=a-depth/4+2.65
        path([f.point(u,a),f.point(u,t)],spacing-.62,{colour:'#826e4d',height:.014,priority:4})
        if((i*3+j)%6===1)continue
        const rows=(i+j)%2?3:4
        for(let v=0;v<rows;v++){
          const x=u+((v+.5)/rows-.5)*(spacing-.6)
          path([f.point(x,a-.38),f.point(x,t+.38)],(spacing-.68)/rows-.15,
            {colour:['#7a853f','#8e9253','#687d45','#61703e'][(i+2*j)%4],height:.19+.064*((i+j)%3),priority:5})
        }
      }
    }
  }
  fieldEdge([[-15455,-4168],[-15463,-4207],[-15493,-4222]])
  fieldEdge([[-15448,-4187],[-15423,-4258],[-15395,-4341],[-15386,-4371]])
  fieldEdge([[-15402,-4153],[-15389,-4195],[-15376,-4232]])
  fieldEdge([[-15379,-4154],[-15362,-4200],[-15350,-4233]])
  fieldEdge([[-15486,-4231],[-15478,-4245],[-15453,-4267],[-15412,-4292]])
  // Canon Pool guide post. The arms and lettering are inferred.
  const post=run(-15416,-4111,-15414,-4110)
  post.box(0,1.54,0,.179,3.96,.179,oak)
  post.box(0,3.47,0,.223,.12,.223,trim)
  post.box(-.87,3.14,0,1.84,.294,.135,trim)
  post.sign('CRAWLEY',-.92,3.14,.081,1.68,.26,trim,iron)
  const turn=face(post,0,0,pi/2)
  turn.box(.91,2.78,0,1.84,.294,.135,trim)
  turn.sign('HAILEY',.92,2.78,.081,1.64,.26,trim,iron)
}
// The Crawley Road names are on the 25-inch sheet. Follow the
// paired plot widths rather than projecting today's longer terraces.
function outliers(g){
  // Osborne's Row and Osborne Cottage beside the quarry
  cottages('osborne-row',[-15589.41,-4274.42],[-15570.04,-4267.41],6.89,5.24,2.62,5,rubble)
  detached('osborne-cottage',[-15564.42,-4264.21],[-15549.05,-4259.83],7.31,5.83,3.07,3,ash)
  yardRoom('osborne-coach',[-15560.71,-4278.74],[-15545.91,-4274.31],4.75,3.42,1.98,'cwwd',{source:northSource})
  yardRoom('osborne-yard',[-15583.7,-4290.65],[-15576.21,-4288.01],3.43,2.47,1.38,'dw',{source:northSource})
  path([[-15600,-4235],[-15592,-4263],[-15580,-4292]],1.91)
  path([[-15575,-4219],[-15564,-4253],[-15554,-4272]],1.89)
  // Mount Pleasant
  cottages('pleasant-east',[-15793.15,-4385.41],[-15778.74,-4377.53],7.29,5.51,2.83,3,ash)
  detached('pleasant-house',[-15750.15,-4361.53],[-15742.02,-4357.14],6.17,5.32,2.64,2,lime)
  yardRoom('pleasant-barn',[-15774.45,-4389.36],[-15757.21,-4382.32],4.33,3.07,1.77,'wccw',{source:northSource})
  cottages('pleasant-row',[-15835.58,-4402.87],[-15848.76,-4412.64],6.43,5.63,2.31,3,rubble,-1)
  cottages('pleasant-pair',[-15854.53,-4417.25],[-15864.37,-4423.47],6.32,5.24,2.67,2,ash)
  yardRoom('pleasant-yard',[-15825.4,-4395.63],[-15832.41,-4400.61],4.71,3.67,1.98,'cd',{source:northSource})
  for(let i=0;i<5;i++)tree(g,-15795+4.58*i,-4404-14.22*i,4.98+i%2,370+i)
  // Hailey Fields: the long row faces the well in plot 42,
  // opposite the four cottages and pump in 48. OS SP3510/11.
  // Low rear outshuts from EA DSM. Pump design is inferred.
  cottages('hailey-fields-south',[-15224.86,-4419.86],[-15234.22,-4406.31],5.52,5.32,2.55,4,rubble,-1)
  cottages('hailey-fields-north',[-15234.29,-4406.21],[-15245.81,-4389.22],5.47,5.13,2.39,5,ash)
  yardRoom('fields-shed',[-15219.55,-4414.25],[-15217.21,-4411.26],2.58,2.52,1.22,'d',{source:northSource})
  yardRoom('fields-fuel',[-15227.16,-4402.29],[-15224.48,-4398.44],2.91,2.62,1.46,'d',{source:northSource})
  yardRoom('fields-west',[-15237.52,-4386.13],[-15234.94,-4382.19],2.47,2.46,1.36,'d',{source:northSource})
  yardRoom('fields-east',[-15244.19,-4378.07],[-15241.28,-4375.74],2.44,2.47,1.33,'d',{source:northSource})
  cottages('fields-three',[-15274.44,-4386.75],[-15259.89,-4376.42],4.92,4.99,2.43,3,ash)
  cottages('fields-two',[-15259.89,-4376.42],[-15250.18,-4369.53],4.92,4.99,2.43,2,ash,-1)
  cottages('fields-pump',[-15292.22,-4404.43],[-15285.39,-4422.99],8.19,5.69,2.86,4,rubble)
  detached('fields-lane',[-15283.71,-4430.24],[-15293.02,-4433.48],7,5.63,2.71,3,lime)
  yardRoom('fields-coach',[-15312.36,-4442.76],[-15304.27,-4440.04],4.21,3.25,1.82,'dwc',{source:northSource})
  yardRoom('fields-barn',[-15311.63,-4410.74],[-15308.11,-4419.01],4.06,3.39,1.84,'cw',{source:northSource})
  path([[-15275,-4397],[-15251,-4381],[-15235,-4406],[-15227,-4418]],1.89)
  parcel([[-15271,-4393],[-15250,-4380],[-15244,-4390],[-15261,-4405]],lawn)
  parcel([[-15279,-4403],[-15291,-4406],[-15283,-4428],[-15271,-4425]],lawn)
  for(const [a,b] of [[-15256,-4391],[-15257,-4372],[-15301,-4426]]){
    const pump=run(a-1,b,a+1,b)
    pump.cyl(0,.02,0,.79,.83,.22,ash,12)
    pump.cyl(0,.86,0,.094,.154,1.67,iron,10)
    pump.cyl(0,1.71,0,.081,.186,.194,iron,10)
    pump.beam(0,1.41,0,.46,1.39,0,.091,iron)
    pump.beam(.46,1.39,0,.48,1.24,0,.091,iron)
    pump.beam(0,1.55,0,-.64,.84,0,.059,iron)
    pump.obstacle(0,0,.27,.27)
  }
  fieldEdge([[-15248,-4367],[-15240,-4370],[-15210,-4410]])
  fieldEdge([[-15307,-4436],[-15301,-4449],[-15285,-4439]])
  fieldEdge([[-15290,-4403],[-15315,-4412],[-15308,-4435]])
  fieldEdge([[-15288,-4310],[-15273,-4333],[-15255,-4357]])
  fieldEdge([[-15401,-4441],[-15337,-4421],[-15306,-4408]])
  fieldEdge([[-15313,-4376],[-15351,-4358],[-15364,-4318]])
  for(const p of [[-15239,-4372,8],[-15231,-4383,7],[-15225,-4393,9],
    [-15219,-4404,8],[-15213,-4410,7]])tree(g,...p,92,true)
  path([[-15286,-4393],[-15316,-4405],[-15300,-4449]],2.48)
  for(const p of [[-15256,-4348,8],[-15264,-4335,8],[-15271,-4325,9],[-15279,-4313,7]])tree(g,...p)
}

// Foxburrow Barn, Highcroft, University, Downhill and Witheridge
// Farms. Yard wings and detached stores on OS. Roof pitches and
// stall openings are conjectural where the older ranges have gone.
function farms(g){
  range(15585.45,5234.55,15581.8,5246.24,9.81,4.53,4.2,3)
  range(15573.72,5217.71,15565.11,5216.27,6.16,3.47,2.21,2)
  range(15478.62,5151.17,15488.35,5164.32,7.7,6.14,2.82,3,ash,'house')
  range(15481.37,5171.74,15455.71,5176.39,4.98,3.41,2.24,5)
  range(15464.61,5158.29,15447.82,5166.6,5.91,4.11,2.76,4)
  range(15441.78,5169.28,15445.13,5175.91,6.2,3.59,2.89,1)
  range(15536.17,5171.31,15522.41,5171.44,6.49,3.22,2.02,3)
  path([[-15450,-5204],[-15446,-5188],[-15457,-5181],[-15483,-5176]],2.73)
  // University Farm, roadside groups and the long perpendicular ranges
  range(15525.42,5396.14,15531.24,5384.72,7.14,6.09,3.1,3,lime,'house')
  range(15509.61,5436.74,15514.43,5425.87,7.57,5.34,2.61,2,ash,'cottages')
  range(15504.73,5453.92,15487.42,5444.52,7.61,4.33,3.24,4)
  range(15485.03,5453.32,15464.74,5443.37,5.27,3.41,2.29,4)
  range(15504.44,5372.37,15463.73,5350.16,6.54,4.33,3.14,7)
  range(15503.71,5365.53,15488.18,5356.81,4.55,3.68,2.33,3)
  path([[-15537,-5372],[-15515,-5362],[-15480,-5345]],3.25)
  path([[-15515,-5449],[-15492,-5434],[-15474,-5430]],2.54)
  // Downhill Lane and its enclosed cattle yard
  range(15181.82,5212.42,15167.84,5212.36,8.21,5.72,3.46,3,rubble,'house')
  range(15174.13,5229.91,15151.21,5229.68,6.37,4.37,2.71,5)
  range(15150.81,5229.48,15136.42,5229.29,4.74,3.49,2.49,3)
  range(15136.44,5222.74,15136.65,5211.77,6.81,4.51,2.97,2)
  range(15149.54,5208.13,15164.12,5208.17,5.53,3.29,1.94,3)
  parcel([[-15176,-5229],[-15133,-5228],[-15135,-5206],[-15179,-5206]],clay)
  // Witheridge Cross
  range(15468.19,5687.68,15470.31,5704.47,6.44,5.77,2.51,3,ash,'house')
  range(15469.23,5677.82,15454.14,5682.92,5.24,3.45,2.27,3)
  range(15483.69,5685.02,15477.49,5682.66,5.2,3.17,2.13,1)
  path([[-15452,-5705],[-15482,-5702],[-15508,-5707]],2.55)
  for(const [x,z,n,m] of [[15464,5142,4,6],[15523,5363,5,2],[15173,5248,5,4]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const drift=x===15464?5.4:0
      standard(g,-x+i*11.74+j*drift,-z-i*drift+(x===15173?-1:1)*j*11.92,4.37+(j+i)%3,'orchard',{spread:.47})
    }
  }
}

// Hailey, the Wesleyan chapel and cottages on the lanes towards
// Poffley End. Chapel shown on OS; worship also recorded in the
// 1859 account of Hailey. Elevations and roof lights conjectural.
function poffley(g){
  const chapel=run(-15500.69,-5957.88,-15486.13,-5953.37)
  shell(chapel,13.93,5.27,3.79,ash,slate)
  for(const x of [-5.04,-1.66,1.66,5.04]){
    opening(chapel,x,2.55,1.39,2.78,3,5,trim)
    arch(chapel,x,3.97,.81,.66,.127,.15,trim)
  }
  const end=face(chapel,-chapel.w/2,-6.96,-pi/2)
  door(end,0,1.72,2.61,pine)
  arch(end,0,2.73,1.13,.72)
  for(const x of [-4.17,4.17]){
    opening(end,x,2.48,1.48,2.91,3,5,trim)
    arch(end,x,4.01,.87,.63)
  }
  end.cyl(0,5.97,.091,.87,.87,.21,trim,16,0,pi/2)
  end.cyl(0,5.97,.196,.72,.72,.121,iron,16,0,pi/2)
  path([[-15519,-5968],[-15503,-5965]],2.53)
  wall(-15509,-5952,-15485,-5942,1.26,rubble)
  range(15562.88,5955.44,15545.33,5946.13,4.25,3.52,1.99,3)
  range(15553.62,5927.51,15547.16,5941.44,6.75,5.52,2.69,3,rubble,'cottages')
  range(15488.23,5880.77,15471.3,5869.14,5.95,5.31,2.59,3,rubble,'cottages')
  range(15483.55,5891.41,15468.94,5880.36,4.15,3.29,1.97,3)
  range(15470.24,5902.41,15463.24,5911.73,6.47,5.44,2.82,2,ash,'cottages')
  range(15407.66,5910.38,15430.31,5893.46,5.21,5.07,2.44,5,rubble,'cottages')
  range(15430.21,5955.04,15424.18,5965.56,6.43,5.31,2.43,2,lime,'cottages')
  range(15411.47,5969.88,15395.98,5959.99,4.64,3.31,2.13,3)
  range(15396.41,5954.71,15378.22,5943.79,5.42,5.24,2.39,4,ash,'cottages')
  range(15372.56,5944.18,15365.64,5950.62,6.17,5.46,2.75,2,rubble,'house')
  range(15302.24,5898.09,15291.57,5889.37,6.68,5.34,2.64,3,ash,'house')
  range(15286.89,5899.85,15277.24,5909.92,6.03,3.84,2.47,3)
  // OS SP3512, 344–348. Turn at the LB into Swanhill Lane.
  // EA 1 m DSM minus DTM for the surviving ranges. The two long
  // northern yards predate much of today's roadside development.
  range(15195.7,5978.4,15197.8,5991.2,4.43,3.21,2.08,3)
  range(15178.8,5988.6,15168.4,5997.7,7.69,5.14,2.68,2,ash,'house')
  range(15168.4,5997.7,15161.2,6003.8,10.26,5.21,2.84,2,rubble,'house')
  range(15140.8,5996,15162.5,5975.1,6.42,5.29,2.89,6,rubble,'cottages')
  range(15148.1,5980,15140.1,5972.3,5.78,4.61,2.54,2)
  range(15156.1,5961.1,15142.9,5972.1,3.52,2.44,1.47,4)
  range(15122.7,5970.4,15116,5977.7,4.76,3.4,2.4,2)
  range(15116.2,5971.6,15109.9,5965.3,6.3,3.3,2.32,2)
  range(15150,6024,15133.5,6013.8,6.44,4.63,2.68,3)
  range(15150.1,6028.7,15140.8,6040,13.2,4.27,3.31,3)
  range(15140.6,6040.4,15131.5,6053.1,10.42,4.58,3.33,3)
  range(15129,6058,15124,6070,5.6,3.5,2.51,2)
  range(15127.2,6071.9,15122.3,6085,5.4,3.7,2.69,3)
  range(15136,6090,15123,6086.4,5.85,3.34,2.41,2)
  range(15128.2,6025.5,15115.4,6040.3,8.55,4.32,2.58,3,ash,'house')
  range(15116.1,6040.4,15107.1,6036.2,5.33,4.27,2.36,2)
  range(15100.7,6031.8,15121.1,6013.7,6.04,5.21,2.74,4,ash,'cottages')
  range(15111.7,6005.5,15103,6012.6,3.29,2.6,1.32,2)
  range(15082.8,6047.2,15095.2,6035.2,5.19,5.16,2.76,3,rubble,'cottages')
  range(15073.6,6038.5,15066.6,6045.6,4.65,3.23,2.12,2)
  range(15092.8,6070.4,15085.9,6066.4,6.3,4.54,2.41,2,rubble,'house')
  range(15081.2,6074.9,15074.1,6086.8,7.81,5.38,2.78,3,ash,'house')
  range(15083.7,6086.8,15091.2,6091.2,6.65,4.53,2.63,2)
  for(const line of [
    [[-15168,-5994],[-15144,-6010],[-15115,-6033]],
    [[-15172,-6026],[-15146,-6003]],
    [[-15126,-6011],[-15105,-5990],[-15084,-5972]],
    [[-15095,-6033],[-15078,-6013],[-15056,-6028]],
    [[-15130,-6060],[-15117,-6053],[-15106,-6047]]
  ])fieldEdge(line)
  path([[-15129,-6008],[-15117,-5993],[-15117,-5977]],2.73)
  path([[-15106,-6028],[-15121,-6044],[-15130,-6050]],2.41)
  path([[-15153,-5995],[-15164,-6011],[-15163,-6029]],2.23)
  parcel([[-15165,-5980],[-15154,-5966],[-15141,-5979],[-15153,-5990]],clay)
  parcel([[-15093,-6033],[-15079,-6016],[-15059,-6030],[-15074,-6043]],lawn)
  for(const p of [[-15161,-6017,8],[-15124,-6021,6],[-15120,-6054,7],
    [-15113,-6084,8],[-15133,-6081,7],[-15083,-6019,6],[-15073,-6021,6]])tree(g,...p)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    standard(g,-15514+i*12.46,-6030-j*13.44-i*4.76,4.69+(i+j)%3,'orchard',{spread:.47})
  for(let j=0;j<4;j++)tree(g,-15465+j*9.03,-5924-j*4.53,5.82+(j%3),577+j)
}

// OS SP3612, Swanhill Farm, yards 240 and 242. NHLE 1283675
// (Swanhall Farmhouse): five cross windows, modillioned eaves,
// gabled dormers and paired stone and brick end stacks. Assume
// local stone slates before retiling. Omit the C20 porch and hood.
function swanhill(g){
  const f=run(-14880.74,-5886.31,-14889.31,-5873.48)
  const rear=shell(f,7.25,6.14,3.88,rubble,weather)
  for(let i=-2;i<=2;i++){
    const x=i*3.03
    if(!i)door(f,x,1.23,2.42,pine)
    else opening(f,x,1.63,1.46,1.71,2,1,trim)
    opening(f,x,4.61,1.42,1.63,2,1,trim)
    if(i>=0)opening(rear,-x,4.61,1.41,1.62,2,1,trim)
    for(const y of i?[2.57,5.51]:[5.51])f.box(x,y,.081,1.92,.19,.22,oak)
    if(i%2)continue
    const dormer=face(f,x,-.93)
    dormer.box(0,6.94,-.94,1.67,1.64,1.96,rubble)
    opening(dormer,0,7,1.11,1.06,2,1,trim)
    pitch(face(dormer,0,-1.07,pi/2),0,7.72,0,2.4,1.93,.9,weather,rubble)
  }
  for(let j=-13;j<=13;j++)f.box(.56*j,5.92,.19,.138,.21,.38,trim)
  for(const k of sides){
    const x=k*(f.w/2-.65)
    f.box(x,9.51,-3.62,1.2,2.64,1.4,ash)
    stack(f,x,10.39,-3.62,3,brick)
  }
  // West-facing house. One long return runs down the north side
  // of the yard. The large stippled shed is split at the ridge.
  range(14874.6,5877.1,14860.9,5868.4,5.9,5.04,2.56,4)
  range(14872.8,5852.3,14862.4,5868.4,6.29,4.43,3.57,3)
  range(14867,5859.8,14845,5845.2,8.91,3.91,2.83,5)
  range(14862,5867.4,14840,5852.8,8.91,3.91,2.83,5)
  range(14896.6,5848.7,14876.4,5835.8,5.34,3.13,2.48,5)
  range(14876.4,5835.7,14869.6,5831.35,7.35,3.81,2.61,2)
  range(14870.7,5914.5,14858.2,5904.9,6.61,4.49,2.62,3,rubble,'house')
  range(14853,5908.7,14843.7,5920.9,4.76,3.47,2.48,3)
  range(14842.1,5950.2,14831.2,5941.3,5.1,2.91,2.66,2)
  parcel([[-14887,-5866],[-14878,-5879],[-14864,-5869],[-14874,-5852]],gravel)
  parcel([[-14911,-5886],[-14903,-5896],[-14881,-5887],[-14894,-5863]],lawn)
  path([[-14916,-5878],[-14901,-5882],[-14885,-5880]],2.61)
  path([[-14864,-5894],[-14872,-5888],[-14880,-5887]],2.07)
  fieldEdge([[-14901,-5901],[-14880,-5896],[-14876,-5896]])
  fieldEdge([[-14867,-5903],[-14884,-5917],[-14866,-5941],[-14855,-5933]])
  fieldEdge([[-14873,-5829],[-14860,-5840],[-14846,-5832],[-14857,-5819]])
  // Orchard 218. Leave the farm track along its northern edge clear.
  parcel([[-14908,-5862],[-14831,-5814],[-14809,-5792],
    [-14826,-5707],[-14940,-5788]],pasture)
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
    const a=-14926+i*13.29-j*.78,b=-5854+j*15.42+i*.43
    if(b< -5866+.61*(a+14910)||b> -5786+.71*(a+14939)||a> -14826-.19*(b+5723))continue
    standard(g,a,b,4.41+((3*i+j)%4)*.56,'orchard',{spread:.47})
  }
  fieldEdge([[-14907,-5865],[-14941,-5794],[-14827,-5709],[-14774,-5791]])
  // Stonewall Farm at the end of the track from Middlefield, 213.
  range(14477.9,5498.9,14470.2,5509.1,9.65,5.04,3.13,3,ash,'house')
  range(14482.3,5497.4,14495.6,5506.4,3.67,2.83,1.79,3)
  path([[-14502,-5518],[-14495,-5513],[-14475,-5502]],2.12)
  fieldEdge([[-14506,-5500],[-14463,-5470],[-14448,-5490],[-14476,-5516]])
  for(const p of [[-14494,-5520,9],[-14492,-5529,8],[-14901,-5894,6],[-14878,-5902,5]])tree(g,...p)
}

export function westEndYards(g){
  millMeadows(g)
  canonPool()
  captainsMill()
  burgages(g)
  gardens(g)
  allotments()
  outliers(g)
  farms(g)
  poffley(g)
  swanhill(g)
}

// Between the New Mill lane and the Windrush: OS parcels 16–21
// and 29–37. Meadow colours, hedge growth and trees are illustrative.
// Watercourses are separate. Leave openings at both paths from 31.
function fieldEdge(points){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[X,Z]=points[j]
    const n=Math.ceil(Math.hypot(X-x,Z-z)/6.3)
    const at=t=>[x+(X-x)*t,z+(Z-z)*t]
    for(let i=0;i<n;i++){
      const f=run(...at(i/n),...at((i+1)/n))
      const v=Math.cos(i*1.97+z)
      f.box(0,.11,0,f.w+.18,1.37,1.03,'#4e5835')
      f.ball(0,.73,.08*v,f.w*.65,.49+.16*v,.79,v>0?'#606b3c':'#525d36')
      f.obstacle(0,0,f.w,.96)
    }
  }
}

function millMeadows(g){
  const hay={colour:'#9f985a',height:.29}
  const damp={colour:'#77894e',height:.33}
  const meadow={colour:'#8b954e',height:.32}
  parcel([[-16200,-4721],[-16011,-4567],[-16035,-4467],[-16200,-4446]],meadow)
  parcel([[-15999,-4564],[-15966,-4534],[-15988,-4460],[-16021,-4462]],pasture)
  parcel([[-15980,-4454],[-15956,-4527],[-15926,-4492],[-15867,-4428],
    [-15897,-4401],[-15984,-4444]],hay)
  parcel([[-16198,-4435],[-16032,-4456],[-15995,-4437],[-16002,-4381],
    [-16179,-4406]],pasture)
  parcel([[-16177,-4402],[-16002,-4377],[-16029,-4252],[-16091,-4266],
    [-16162,-4214],[-16168,-4262],[-16183,-4272]],damp)
  parcel([[-15991,-4432],[-15913,-4399],[-15920,-4353],[-15995,-4378]],meadow)
  parcel([[-15997,-4375],[-15922,-4346],[-15949,-4228],[-15987,-4255],
    [-16029,-4251]],hay)
  parcel([[-15918,-4345],[-15868,-4332],[-15802,-4303],[-15757,-4284],
    [-15737,-4240],[-15748,-4217],[-15711,-4188],[-15794,-4213],
    [-15843,-4220],[-15939,-4229]],pasture)
  parcel([[-15866,-4419],[-15813,-4382],[-15833,-4371],[-15851,-4366],
    [-15889,-4393]],lawn)
  parcel([[-15793,-4370],[-15756,-4349],[-15712,-4304],[-15629,-4246],
    [-15534,-4174],[-15556,-4153],[-15642,-4217],[-15752,-4296],
    [-15841,-4354]],hay)
  parcel([[-15839,-4348],[-15757,-4293],[-15646,-4208],[-15560,-4148],
    [-15610,-4104],[-15654,-4121],[-15707,-4153],[-15686,-4170],
    [-15740,-4215],[-15734,-4241],[-15764,-4285],[-15809,-4302]],meadow)
  parcel([[-15548,-4153],[-15484,-4141],[-15442,-4115],[-15477,-4089],
    [-15535,-4118]],pasture)
  parcel([[-15540,-4108],[-15403,-4048],[-15438,-4033],[-15463,-3995],
    [-15520,-4011],[-15583,-4031],[-15596,-4080]],damp)
  for(const line of [
    [[-16175,-4438],[-16180,-4406],[-16192,-4307],[-16191,-4270]],
    [[-16180,-4405],[-16100,-4392],[-16001,-4379]],
    [[-15997,-4437],[-16001,-4380],[-16028,-4250]],
    [[-16020,-4458],[-15994,-4457]],
    [[-15911,-4399],[-15920,-4350],[-15945,-4227]],
    [[-15894,-4401],[-15867,-4422]],
    [[-15891,-4399],[-15851,-4368],[-15828,-4390]],
    [[-15768,-4350],[-15739,-4330],[-15719.4,-4316.93]],
    [[-15646,-4218],[-15590,-4174],[-15551,-4143],[-15502,-4116]],
    [[-15545,-4140],[-15561,-4118]],
    [[-15495,-4112],[-15472,-4091],[-15454,-4109]],
    [[-15410,-4091],[-15407,-4056],[-15478,-4081],[-15532,-4105]]
  ])fieldEdge(line)
  // Sheet marks a small rectangular shelter above the drain
  // immediately south of Crawley Road, west of Osborne's Row.
  range(15724.03,4302.09,15721.66,4305.44,3.31,2.49,1.59,1)
  for(const [x,z,h] of [[16177,4414,7.2],[16113,4392,5.8],[16004,4381,7.6],
    [15923,4354,6.2],[15940,4267,7.3],[15883,4409,7.9],[15876,4400,5.1],
    [15832,4380,5.2],[15742,4329,6.7],[15558,4141,5.6],[15461,4095,5.9]])
    tree(g,-x,-z,h,x)
  // The spring-fed ditch crossing has a graded deck in coggesRiver.
}
