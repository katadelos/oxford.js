import {face,sides} from '../../architecture/range.js'
import {range,light,entry,chimney,yard,fieldWall,dress,iron,oak} from './minsterVillage.js'
import {dormers,swept} from './minsterRoofs.js'

const source='SP3111–3211 OS 25 inch, WODC Character Appraisal pp.1,3,6 and Catesby DAS p.12 (1900)'

// Opening stations in each individual frontage. A single coordinate is
// a door. For the dwellings with no secure elevation surviving, use
// local casement sizes and infer the distribution from the party lines.
export function cottage(id,line,d,h,r,ground,upper,flues,options={}){
  const house=range(id,line,d,h,r,options.source??source,options)
  const {front,rear}=house
  for(const [i,[x,w,n=2]] of ground.entries()){
    if(w)light(front,'ground-'+i,x,1.46,w,1.15,n)
    else entry(front,'door-'+i,x,.946,2.01,'boarded',options.paint??'#455045')
  }
  for(const [i,[x,w,n=2]] of upper.entries())light(front,'upper-'+i,x,h-.93,w,1.096,n)
  for(const [x,n] of flues)chimney(front,x,h+r,-d/2,n,!options.straw)
  const service=options.service??front.w*.28
  if(service!==false){
    entry(rear,'scullery',service,.904,1.936)
    light(rear,'back',-front.w*.236,1.48,1.17,1.053)
    if(upper.length)for(const [i,x] of [service,-front.w*.29].entries())
      light(rear,'bed-'+i,x,h-.986,1.045,1.06)
  }
  return house
}

function causeway(){
  // NHLE 1053472: a single low street light under three half dormers.
  // Return access from plot 146, with a winder projection at the back.
  const c=range('causeway',[-19130.9,-4752.1,-19142.9,-4742.1],5.26,3.13,2.98,
    'SP3111 146, NHLE 1053472',{buildRoof:dormers([-4.61,-.31,4.62]),ends:[-1]})
  light(c.front,'street',-.45,1.42,1.66,1.16,3)
  chimney(c.front,-7.13,6.11,-2.63,2,false)
  chimney(c.front,2.37,6.11,-2.63,2,false)
  light(c.ends[-1],'attic',0,3.61,.73,.89,1)
  entry(c.rear,'garden',2.31)
  for(const x of [-5.6,.28,5.61])light(c.rear,'garden'+x,x,1.5,1.26,1.14)
  const turn=face(c.rear,-2.41,1.73)
  turn.w=2.26
  const stair=range('causeway/winder',null,1.73,3.76,1.16,'NHLE 1053472, turret. Depth inferred',{frame:turn})
  light(stair.front,'stair',0,2.47,.56,.83,1,'fixed')
  // P.O. letters on this enclosure. Counter, slot and paint inferred.
  const post=range('post-office',[-19142.9,-4742.1,-19154.3,-4732.6],4.98,4.58,2.41,'OS 25-inch SP3111 P.O. 146',{ends:[1]})
  const f=post.front
  light(f,'parlour',-4.76,1.42,1.13,1.42,3,'sash',4)
  light(f,'counter',2.75,1.455,2.93,1.657,4,'fixed',3)
  for(const k of sides)f.box(2.75+k*1.54,1.47,.075,.138,1.89,.201,'#414c41')
  f.sign('POST OFFICE',2.75,2.587,.104,3.49,.402,'#3d483e','#e2d4b5')
  entry(f,'public',.03,1.036,2.06,'glazed','#424e44',.232)
  f.box(-1.54,1.27,.07,.401,.67,.17,'#862f27')
  f.box(-1.54,1.445,.17,.301,.062,.042,iron)
  f.box(-1.54,1.51,.164,.36,.046,.136,'#762b22')
  f.box(-1.54,1.213,.162,.183,.212,.014,'#e9d9ad')
  for(const x of [-4.67,-.38,3.68])light(f,'bed'+x,x,3.681,1.24,1.112)
  light(post.ends[1],'end',.35,3.48,.91,1.221)
  chimney(f,6.64,6.99,-2.49)
  entry(post.rear,'kitchen',3.15)
  for(const x of [-3.73,.2])light(post.rear,'back'+x,x,1.56,1.12,1.13)
  fieldWall([[-19154,-4729],[-19130,-4717],[-19115,-4722],[-19108,-4733],[-19114,-4754]])
}

function thatchedRow(){
  // End stack above a low outshot and closely paired doors. The
  // far end is partly covered by a climber on the 1900 photograph.
  const pair=range('main/thatched-pair',[-19096.1,-4781.35,-19079.41,-4788.18],5.55,3.09,3.61,
    source,{buildRoof:swept([-3.45,2.78,6.79]),ends:[-1]})
  for(const [x,w] of [[-6.44,1.14],[.09,1.11],[5.52,1.03]])light(pair.front,'window'+x,x,1.41,w,1.224)
  for(const [x,colour] of [[-3.95,'#473a2a'],[-2.21,'#584735']])entry(pair.front,'door'+x,x,.956,2.05,'boarded',colour)
  for(const x of [-6.34,2.61])entry(pair.rear,'back'+x,x,.923,1.947)
  for(const x of [-2.63,6.44])light(pair.rear,'back-light'+x,x,1.42,1.1,1.06)
  chimney(pair.front,-8.44,6.7,-2.775,3,false)
  chimney(pair.front,1.43,6.7,-2.775,2,false)
  const shed=face(pair.front,-10.845,-.33)
  shed.w=3.54
  const end=range('main/outshot',null,4.73,2.27,1.76,source,{frame:shed,ends:[-1],buildRoof:swept([])})
  entry(end.ends[-1],'store',0,.98,1.84)
  cottage('main/thatched-east',[-19079.41,-4788.18,-19070.49,-4791.82],5.55,3.03,3.48,
    [[-3.03,1.26],[.43],[2.84,1.1]],[],[[4.22,2]],{buildRoof:swept([.06]),straw:true})
  fieldWall([[-19070.49,-4791.82],[-19063,-4794.8]],.78)
  cottage('rosary',[-19062.3,-4795.5,-19047,-4801.8],5.66,3.32,3.21,
    [[-6.38,1.36,3],[-3.92],[-1.42,1.55,3],[3.44,1.24],[6.24]],[],[[-7.62,2],[.13,3]],
    {buildRoof:swept([-5.77,-1.61,4.66]),straw:true})
  fieldWall([[-19047,-4801.8],[-19039,-4804.3]])
  const t=cottage('tullochs',[-19039,-4808.55,-19029.8,-4811.66],5.22,3.02,3.14,
    [[-2.47,1.546,3],[2.36,1.076]],[],[[-4.41,2]],{ends:[-1],buildRoof:swept([-2.51,2.38]),
      straw:true,source:'NHLE 1367736, SP3111 167'})
  const side=t.ends[-1]
  entry(side,'stable',.36,.982,2.006)
  side.box(.36,1.12,.026,1.014,.084,.136,oak)
  for(const y of [.42,1.79])side.box(.069,y,.065,.484,.072,.043,iron)
}

// NHLE 1200464. The inner ground windows are tripartite. The outer
// pair are unequal. Omit the C20 porch and brick flue.
function oldHouse(){
  const h=range('old-house',[-18987.8,-4823.8,-18968.5,-4831.9],7.13,5.37,3.37,
    'OS SP3211 169, NHLE 1200464',{ends:[1]})
  const f=h.front
  entry(f,'front',-.19,1.14,2.24,'glazed','#384337')
  light(f,'left',-8.09,1.55,1.18,1.66,3,'sash',4)
  light(f,'right',8.07,1.55,1.48,1.66,4,'sash',4)
  for(const k of sides){
    const x=k*4.07
    for(const j of [-1,0,1])light(f,'sash'+k+'-'+j,x+j*.875,1.55,j?.491:1.17,1.66,j?1:3,'sash',4)
    f.box(x,2.483,.021,2.51,.194,.046,dress)
    f.box(x,.681,.053,2.42,.131,.224,dress)
  }
  for(const x of [-8.09,-4.07,-.19,4.07,8.07])light(f,'upper'+x,x,4.177,1.41,1.64,4,'sash',4)
  chimney(f,3.97,8.74,-3.56,3,false)
  light(h.ends[1],'loft',0,6.34,.847,1.12,2,'fixed')
  entry(h.rear,'rear',-5.73)
  for(const x of [-8.14,-2.6,3.33,7.95]){
    light(h.rear,'bed'+x,x,4.26,1.186,1.44,3,'sash',4)
    light(h.rear,'lower'+x,x,1.57,1.33,1.21)
  }
}

export function mainStreet(){
  causeway()
  cottage('main/west',[-19114.2,-4774.6,-19105.6,-4777.57],5.62,4.92,2.49,
    [[-2.71,1.44,3],[.48],[2.76,1.22]],[[-2.73,1.21],[2.53,1.17]],[[-3.88,2]])
  yard('main/yard',[-19114.2,-4780.7,-19117.5,-4792.4],4.92,2.74,2.17,'stable')
  yard('main/shed',[-19120.2,-4801.4,-19112.1,-4803.6],2.46,2.37,1.41)
  fieldWall([[-19130,-4770],[-19123,-4772],[-19114.2,-4774.6]])
  fieldWall([[-19105.6,-4777.57],[-19101,-4779.44]])
  thatchedRow()
  cottage('main/stone',[-19014.1,-4815.3,-19000.4,-4819.95],5.57,4.45,2.74,
    [[-5.36,1.24],[-2.6],[.21,1.66,3],[4.92,1.19]],[[-4.14,1.27],[.36,1.17],[4.92,1.04]],
    [[.39,2],[6.54,2]])
  oldHouse()
  yard('old-house/harness',[-18975,-4837.13,-18980.6,-4853.1],4.28,3.61,2.48,'stable')
  yard('old-house/barn',[-19012.9,-4841.6,-18995,-4848.1],6.87,3.74,3.38,'loft')
  yard('old-house/east-shed',[-19021.1,-4855.6,-19024.2,-4866.8],4.42,2.65,1.81,'store')
  yard('old-house/north-shed',[-19027,-4862.3,-19043.6,-4857.9],2.21,2.49,1.67,'store')
  yard('old-house/hay',[-19042.7,-4861.5,-19047.8,-4877.4],6.53,3.49,2.93,'loft')
  yard('old-house/stall',[-19034,-4839,-19038.3,-4850],4.52,2.49,1.67,'stable')
  yard('old-house/upper-store',[-18993.6,-4876.3,-19001.1,-4895.9],3.66,2.49,1.67,'store')
  fieldWall([[-19026,-4808],[-19016,-4811.6],[-19013.7,-4813.2]])
  fieldWall([[-18999,-4821],[-18993,-4822]])
  // Plot 145. NHLE 1300733 specifies a left hip, right end stack
  // and only one swept light. Keep both neighbours independent.
  cottage('main/lower-west',[-19070,-4784.6,-19075.2,-4782.6],5.47,4.17,2.86,
    [[-1.66],[.95,1.45,3]],[[.96,1.19]],[[2.19,2]])
  const old=range('old-post-office',[-19060.2,-4788.31,-19070,-4784.6],5.25,3.11,3.17,
    'SP3111 plot 145, NHLE 1300733',{hip:-1,buildRoof:swept([2.88],1)})
  entry(old.front,'sash-door',0,1.04,2.04,'glazed','#536256')
  for(const x of [-3.02,2.93])light(old.front,'casement'+x,x,1.43,1.176,1.12)
  chimney(old.front,4.76,6.28,-2.63,2,false)
  entry(old.rear,'rear',-1.36)
  light(old.rear,'kitchen',2.66,1.43,1.17,1.145)
  cottage('main/lower-east',[-19051.9,-4791.48,-19060.2,-4788.31],5.14,4.31,2.72,
    [[-3.39],[-.97,1.23],[2.92,1.54,3]],[[-1.49,1.06],[2.93,1.08]],[[-3.88,2]])
  cottage('main/south-pair',[-19033.6,-4798.2,-19045.9,-4793.95],5.43,4.74,2.61,
    [[-4.78,1.29],[-1.94],[1.33],[4.94,1.39]],[[-4.71,1.31],[.14,.91],[4.91,1.26]],
    [[-5.71,2],[.22,3]])
  cottage('main/garden',[-19021.9,-4802.21,-19033.6,-4798.2],5.82,4.67,2.86,
    [[-4.42,1.17],[-1.34,1.35,3],[1.39],[4.18,1.28]],[[-3.26,1.24],[1.37,.93],[4.18,1.24]],
    [[-5.59,2]])
  for(const [i,row] of [[-19019,-4799,-19016,-4791],[-19051,-4785,-19048,-4780],
    [-19085,-4771,-19082,-4772],[-19057,-4750,-19051,-4752]].entries())
    yard('main/garden-store-'+i,row,2.71,2.39,1.25)
  fieldWall([[-19076,-4781],[-19083,-4778],[-19088,-4776]])
  easternRise()
}

function easternRise(){
  // Lily Cottage or Old Bakehouse, WODC 19/104. Six stations
  // in one attic range with three dormers and two ridge stacks.
  const lily=cottage('lily',[-18897.9,-4854.4,-18920.2,-4844.3],5.98,3.31,2.96,
    [[-10.25,1.24],[-6.27,1.43,3],[-2.44,1.22],[1.76],[4.61,1.56,3],[9.29,1.36]],[],
    [[-5.63,2],[4.11,3]],{source:'SP3211, WODC 19/104',buildRoof:dormers([-8.48,-.49,7.87])})
  light(lily.rear,'bake',1.25,1.81,1.13,.87,2,'fixed')
  yard('lily/bakehouse',[-18925.9,-4823.8,-18914.8,-4828.4],5.44,3.13,2.5,'stable')
  yard('lily/fuel',[-18917.14,-4833.4,-18918.82,-4838.48],3.55,2.84,2.18)
  cottage('main/bend',[-18924.6,-4842.2,-18939.2,-4836.19],4.16,4.65,2.41,
    [[-6.13,1.22],[-3.53],[-1.09,1.21],[2.27],[5.88,1.68,3]],
    [[-5.23,1.13],[-1.07,1.11],[5.84,1.29]],[[-7.26,2],[7.2,2]])
  cottage('main/rise',[-18873.2,-4868.55,-18890.7,-4858.26],4.89,4.47,2.57,
    [[-8.27,1.22],[-5.48],[-1.64,1.43,3],[4.28,1.17],[7.44]],
    [[-7.61,1.26],[-1.62,1.24],[5.56,1.26]],[[.57,2],[9.47,2]])
  yard('main/rise-workshop',[-18877.4,-4861.24,-18874.4,-4856.15],5.19,3.45,2.61,'stable')
  cottage('main/top-east',[-18839.4,-4889.21,-18851.6,-4881.73],4.91,4.97,2.49,
    [[-4.83,1.34],[-.88],[3.74,1.61,3]],[[-4.83,1.3],[-.86,.96],[3.7,1.11]],[[6.29,3]])
  cottage('main/top-middle',[-18851.6,-4881.73,-18860.75,-4876.25],4.78,4.76,2.44,
    [[-3.21,1.26],[.23],[3.21,1.23]],[[-3.18,1.11],[3.22,1.19]],[[-4.72,2]])
  cottage('main/top-west',[-18860.75,-4876.25,-18869.9,-4870.77],4.78,4.96,2.44,
    [[-3.64,1.33],[.81],[3.63,1.21]],[[-3.64,1.16],[2.92,1.23]],[[-4.78,2]])
  cottage('locks',[-18901.1,-4860.47,-18891.41,-4866.09],4.39,3.32,3.03,
    [[-3.43,1.18],[0],[3.48,1.19]],[],[[-5.09,2],[5.09,2]],
    {source:'NHLE 1367735, OS Locks Cottage. No later door hood.',buildRoof:dormers([-3.41,3.43],true)})
  cottage('locks/east',[-18891.41,-4866.09,-18879.16,-4873.23],4.88,4.12,2.68,
    [[-4.87,1.45,3],[-.93,1.18],[4.23]],[[-4.84,1.12],[1.23,1.27]],[[.17,2]])
  yard('upper/barn',[-18855,-4899.36,-18863.8,-4915.5],9.12,3.62,3.29,'loft')
  yard('upper/yard',[-18856.3,-4912.9,-18845.7,-4918.3],3.73,2.36,1.98)
  fieldWall([[-18960,-4836],[-18931,-4847],[-18900,-4862]])
  fieldWall([[-18876,-4876],[-18858,-4889],[-18852,-4893]])
  fieldWall([[-18848,-4895],[-18835,-4903],[-18844,-4917]])
  fieldWall([[-18838,-4890],[-18822,-4871],[-18847,-4854],[-18857,-4868]])
}
