import {face,pi,slate,stack,trim,iron,sides} from '../../architecture/range.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material} from '../../architecture/materials.js'
import {rubbleCorners} from '../../architecture/masonry/rubble.js'
import {retain} from '../../core/placement.js'
import {covering} from '../../architecture/roofs/cover.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {gravel,parcel,path} from '../../landscape/cover.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {ashlar,rubble,honey,brick,wash,green,blue,umber,tile,reed,plot,light,entry,
  atticRoof,cottages,yard} from './bamptonFabric.js'

// Taunt POX0117365 (1890) and BCA 2018.1443 are the same view.
// Tall letters on a suspended board. Leave the changing publican's
// name off. The brewery board, hood and dormers belong to this end,
// not the next flush two-storey house along the row. Retain the dark
// plinth and the two projections over the door from Taunt. Depths,
// terminal blocks and the section behind the hood are inferred.
function newInn(){
  const source='POX0117365, POX0117371 (1890), BCA 2018.1443, NHLE 1053571'
  const {front:f,ends,rear}=plot('high/new-inn',[-19338.1,3316.7,-19350.36,3311.88],7.12,5.15,3.19,
    honey,tile,{source,ends:[-1,1],roof:atticRoof([-3.87,.09,3.96],[-5.45,5.45],1.73)})
  rubbleCorners({front:f,rear,ends:{[-1]:ends[-1]}},honey,5.15)
  for(const x of [-3.89,3.79]){
    light(f,'tap-'+x,x,1.41,2.11,1.39,'casement',3,3)
    light(f,'inn-'+x,x,3.94,1.87,1.37,'casement',3,3)
    f.box(x,2.204,-.032,2.487,.192,.172,trim)
    f.box(x,4.712,-.035,2.199,.171,.161,trim)
    light(rear,'court-'+x,x,3.86,1.32,1.33,'casement',2,3)
  }
  entry(rear,'yard',-2.53,umber,1.14,2.05,0,'boarded')
  light(ends[-1],'end',0,5.89,.88,1.1,'casement',2,3)
  const head=entry(f,'bar',0,green,1.21,2.32)
  const plinth=stockSection('inn-base',[[-.5,-.5],[.5,-.5],[.5,.443],[.455,.465],[.075,.5],[-.5,.5]])
  const bar=retain(f,'bar-hood'),lead=material('lead','#67655b')
  for(const k of sides){
    const run=f.w/2-.768
    f.box(k*(.768+run/2),.187,.031,run,.742,.166,plinth(material('weatheredAshlar','#84745f')))
    bar.box(k*.804,head-.095,.061,.148,.453,.142,umber)
    bar.box(k*.804,head+.089,.286,.152,.123,.636,umber)
    bar.beam(k*.804,head-.232,.102,k*.804,head+.072,.469,.106,umber)
  }
  bar.box(0,head+.186,.309,1.97,.092,.745,umber)
  bar.box(0,head+.24,.335,2.049,.059,.799,umber)
  bar.box(0,head+.296,.357,2.111,.047,.835,lead,0,0,.048)
  bar.box(0,head+.238,.768,2.111,.087,.027,lead)
  f.box(0,3.93,.051,5.031,1.815,.172,umber)
  f.sign("CLINCH'S ENTIRE",0,4.348,.148,4.93,.843,'#dfcead',iron)
  f.sign('EAGLE BREWERY · WITNEY',0,3.51,.148,4.93,.835,'#dfcead',iron)
  const bracket=face(f,-1.76,0)
  bracket.box(0,4.82,.98,.072,.077,2.01,iron)
  bracket.beam(0,3.96,0,0,4.82,1.09,.093,iron)
  bracket.cyl(0,4.983,1.317,.015,.123,.311,iron,6)
  bracket.box(0,3.816,1.317,.104,1.754,1.13,green)
  for(const k of sides){
    const panel=face(bracket,k*.057,1.317,k*pi/2)
    for(const [j,t] of ['THE','NEW','INN'].entries())panel.sign(t,0,4.31-.483*j,0,1.082,.457,green,'#ebdfbd')
    bracket.box(0,4.764,1.317+k*.391,.041,.282,.038,iron)
  }
  cottages('high/inn-neighbour',[-19350.36,3311.88,-19357.51,3309],7.11,5.78,2.56,[7],wash,slate,{hood:true,source})
  yard('high/inn-stable',[-19355.8,3348,-19353.9,3323],5.33,3.67,2.16,[-6.1,1.09,7.85])
  yard('high/inn-washhouse',[-19368,3331,-19374,3331],7.18,3.02,2.24,[0],honey,{stall:true})
  boundary([[-19336,3318.1],[-19340,3338],[-19342,3348]],1.52)
  path([[-19337,3315],[-19338,3321],[-19342,3326],[-19350,3331],[-19352,3346]],2.6)
  parcel([[-19353,3322],[-19342,3326],[-19344,3348],[-19354,3347]],gravel)
}

// Three narrow first-floor sashes over two display lights, a separate
// side door and a central hood. The annex has a much lower eaves line.
// The old and the thatched shop carry Pembrey's name in BCA 2018.1443.
// Retention of that lettering to 1905, paint and contents uncertain.
function pembreys(){
  const source='POX0117365, 1890. BCA 2018.1443. BCA 2023.6042 memorandum 1875.'
  const {front:f,rear}=plot('high/pembrey',[-19392,3286.7,-19380.4,3287.45],7.31,6.01,2.91,
    ashlar,tile,{source,previous:[-19401,3285.8],next:[-19366,3289.41]})
  for(const x of [-3.78,-.39,3.36])light(f,'sash-'+x,x,4.746,1.1,1.72)
  f.shop({id:'draper',name:'T. W. PEMBREY',x:-.98,width:8.98,style:'oak',trade:'cloth',
    tint:'#605344',entry:0,return:'square',lights:3,shelves:2})
  entry(f,'lodging',4.52,umber,1.09,2.36,.286)
  for(const k of sides){
    stack(f,k*5.14,8.97,-3.65,3,brick.tint)
    light(rear,'work-'+k,k*3,4.57,1.27,1.49)
  }
  entry(rear,'stock',-3.8,green,1.34,2.22,0,'boarded')
  const {front:g,ends}=plot('high/pembrey-thatch',[-19380.4,3287.45,-19366,3289.41],7.41,4.22,3.31,honey,reed,
    {source,previous:[-19392,3286.7]})
  for(const x of [-5.18,-1.66,1.67,5.29]){
    if(x===-1.66)entry(g,'counter',x,green,1.07,2.16,0,'glazed')
    else light(g,'case-'+x,x,1.426,1.726,1.612,'fixed',2,3)
    light(g,'attic-'+x,x,3.55,.906,.73,'casement',2,2)
  }
  g.box(0,4.197,.011,g.w+.07,.398,.54,covering(reed))
  g.sign('T. W. PEMBREY',-.73,4.472,.392,7.43,.774,umber,'#ebdcbe')
  for(const k of sides)g.beam(-.73+k*3.364,3.978,.053,-.73+k*3.364,4.67,.38,.079,iron)
  stack(g,-5.61,7.16,-3.72,4,brick.tint)
  light(ends[1],'hay-light',0,5.125,.731,.918,'fixed',1,2)
  // A cart can turn behind both shops from New Inn Lane.
  yard('high/draper-store',[-19394,3266,-19379,3265],5.01,3.44,2.12,[-2.8,4.73])
  yard('high/lane-stalls',[-19374,3266,-19360,3264],3.81,2.89,1.43,[2.18,-4.21],rubble,{stall:true})
  yard('high/long-wing',[-19392,3279,-19393,3266],5.35,4.55,2.14,[.47,-4.18],honey)
  path([[-19354,3276],[-19369,3272],[-19383,3271]],3.03)
}

export function highStreet(){
  // From Lavender Square to New Inn Lane. Eaves step down at the
  // stone row with the three nearly flush cottage doors.
  cottages('high/lavender-turn',[-19469,3276.3,-19461.7,3278.4],6.42,4.42,2.81,[-7])
  cottages('high/yard-pair',[-19461.1,3278.4,-19442,3281.7],8.1,5.57,2.91,[8.2,-10.9],honey,tile,
    {next:[-19429.7,3283.2],blind:[1]})
  cottages('high/long-house',[-19442,3281.7,-19429.7,3283.2],9.53,5.78,2.95,[12],ashlar,tile,
    {previous:[-19461.1,3278.4],next:[-19420.3,3284]})
  cottages('high/white-house',[-19429.7,3283.2,-19420.3,3284],11.22,5.46,2.61,[9],wash,slate,
    {previous:[-19442,3281.7],next:[-19401,3285.8],blind:[0]})
  cottages('high/stone-row',[-19420.3,3284,-19401,3285.8],8.2,5.22,2.87,[-6.5,5.2,-7.6],rubble,tile,
    {previous:[-19429.7,3283.2],next:[-19392,3286.7],sash:true})
  const twin=cottages('high/paired-lights',[-19401,3285.8,-19392,3286.7],10.21,5.71,2.68,[4.5,-4.5],honey,tile,
    {previous:[-19420.3,3284],next:[-19380.4,3287.45],stacks:[-3.88,3.86]})
  twin.box(0,2.47,.318,3.04,.15,.741,slate,0,0,.164)
  yard('high/walled-court',[-19436,3262,-19421,3263],4.68,2.95,1.85,[3,-4.59])
  yard('high/kitchen',[-19429,3272,-19428,3263],4,3.54,1.93,[1.16],honey,{stall:true})
  boundary([[-19414,3276],[-19412,3259],[-19401,3258],[-19402,3277]],1.41)
  pembreys()
  const lane=cottages('high/new-inn-lane',[-19347.2,3300.4,-19334.3,3305.2],8.41,5.56,2.91,[5.4,-8.2],rubble,
    tile,{ends:[-1],next:[-19321,3310]})
  // At the change of depth and eaves, infer a thicker lower lift
  // to the last house. Keep its upper work on the common line.
  lane.course({from:lane.w*(5.4/13.6-.5),y:1.075,height:2.61,z:-.049,depth:.178,
    material:material('rubble','#af9e84')})
  const bend=cottages('high/bend',[-19334.3,3305.2,-19321,3310],6.87,5.06,3.54,[13],honey,tile,{previous:[-19347.2,3300.4]})
  // Taunt POX0117365 and 371 show pipes marking changes of eaves.
  // Infer a separate outlet from the low gutter at this party line.
  const outlet=.14-bend.w/2
  downpipe(bend,{head:false,radius:.048,path:[[outlet,4.91,.137],[outlet,4.79,.137],
    [outlet,4.709,.081],[outlet,.771,.081],[outlet,.64,.123],[outlet,.171,.123],[outlet,.089,.209]]})
  yard('high/lane-barn',[-19345,3297,-19343,3288],5.77,3.71,2.06,[0])
  cottages('high/south-corner',[-19399.5,3300.6,-19422.7,3302.9],7.69,5.48,2.98,[7,-6.6,9.5],rubble,tile,{ends:[-1]})
  cottages('high/south-front',[-19372,3305.2,-19390,3303.1],8.18,5.67,2.9,[10,-8],wash,slate,{previous:[-19359.37,3308.1]})
  cottages('high/south-pair',[-19359.37,3308.1,-19372,3305.2],7.48,5.63,2.81,[6.2,-6.7],rubble,tile,{next:[-19390,3303.1]})
  yard('high/bakehouse',[-19410,3314,-19419,3315],4.69,3.37,1.97,[1,-3],honey)
  boundary([[-19398,3309],[-19396,3331],[-19421,3334]],1.54)
  newInn()
  cottages('high/chapel-turn',[-19314,3327.5,-19320.7,3323.8],6.9,5.12,3.26,[7])
  cottages('high/eastern-pair',[-19306.5,3304,-19294,3309.2],7.69,4.97,3.51,[6,-6.4],rubble,tile,{next:[-19282,3314.4]})
  cottages('high/eastern-thatch',[-19294,3309.2,-19282,3314.4],6.96,4.26,3.65,[12],honey,reed,{previous:[-19306.5,3304]})
}
