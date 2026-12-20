import {site} from '../../core/site.js'
import {run,face,opening,sash,arch,pitch,pi,sides,iron,oak,trim} from '../../architecture/range.js'
import {range,barn,boundary,rubble,tile,stoneSlate} from './wolvercotHouses.js'
import {masonry} from '../../architecture/materials.js'
import {hip} from './woodstockCentre.js'
import {hedge} from './duckWest.js'
import {cart} from './yarntonSands.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {cow} from '../../activity/cattle.js'
import {path,parcel,pasture,gravel,clay} from '../../landscape/cover.js'

const honey='#c8b38f',slab='#837c6c',board='#65503a',grey='#747567',dark='#2d271f'

// OS 25-inch, parcel 135, c.1905. The farm straddles two levels, the
// eastern threshing barn some 4 m below the house. EA 1 m SP3211
// surface minus terrain gives surviving ridges of 8.0, 8.3 and 8.7 m.
function planks(f,x,w,h,split=false){
  f.box(x,h/2-.24,.05,w,h+.48,.1,board)
  f.box(x,h+.088,.048,w+.56,.176,.21,oak)
  const n=Math.ceil(w/.18)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),h/2-.12,.106,.022,h+.24,.023,oak)
  const count=w>2?2:1
  for(let i=0;i<count;i++){
    const u=x+(i-.5*(count-1))*w/count,l=w/count
    for(const t of (split?[.11,.42,.59,.91]:[.2,.82])){
      f.box(u,h*t,.12,l*.93,.074,.032,iron)
      f.cyl(u-l*.4,h*t,.153,.044,.044,.06,iron,6,0,pi/2)
    }
    if(split)f.box(u,h*.5,.12,l,.063,.04,dark)
    if(i)f.box(x,h/2,.11,.044,h,.032,dark)
  }
}

// NHLE 1053432, Manor Farmhouse. South openings and attic lights
// after D. Hitchborne, Geograph 3692481, looking north across graves.
// Earlier stone slates and north eaves inferred beneath the C20 changes.
function farmhouse(){
  const f=range(-18610,-4901.4,-18594.8,-4906.4,7.65,5.03,2.96,honey,slab)
  for(const [x,y,w,h,n] of [
    [-5.16,1.63,1.41,1.24,3],[-5.16,3.92,1.36,.99,3],
    [-2.26,1.61,.83,1.09,2],[-.24,1.58,.53,1.02,1],[-.79,3.58,.87,.97,2],
    [1.37,2.92,.88,1.1,2],[4.74,1.57,1.42,1.24,3],[4.74,3.92,1.38,1.04,3],
  ])opening(f,x,y,w,h,n,1,grey)
  arch(f,-6.92,1.68,.67,.68,.049,.133,trim)
  for(const k of sides)f.box(-6.92+k*.67,.81,.05,.14,1.74,.14,trim)
  for(const x of [-4.85,-.67,3.55]){
    const p=face(f,x,-1.36)
    p.box(0,6.44,-.93,1.24,1.06,1.86,rubble)
    pitch(face(p,0,-.99,pi/2),0,6.97,0,2.14,1.33,.71,slab,honey)
    opening(p,0,6.49,.91,.74,2,1,grey)
  }
  for(const k of sides){
    const u=k*(f.w/2-.35)
    masonry(f,u,7.58,-3.83,.76,2.45,1.02,honey)
    if(k>0)masonry(f,u,8.58,-3.83,.71,.91,.91,'#975b44',0,'brick')
    f.box(u,k>0?9.04:8.84,-3.83,.92,.16,1.14,trim)
    f.cyl(u,9.23,-3.82,.15,.19,.61,'#986348',8)
    f.cyl(k*6.26,2.54,.14,.049,.05,5.1,iron,7)
  }
  const n=f.back
  const bay=face(n,-5.42,1.04)
  masonry(bay,0,2.1,-.56,3.86,5.84,1.12,honey)
  pitch(face(bay,0,-1.67,pi/2),0,5,0,3.52,3.88,1.61,slab,honey)
  for(const y of [1.64,3.79])sash(bay,0,y,1.36,1.63)
  for(const [u,v,w,m] of [[.63,1.47,1.41,3],[1.26,3.67,1.04,2],[4.97,1.46,1.85,3],[5.33,3.71,1.3,2]])
    opening(n,u,v,w,1.32,m,1,grey)
  const p=face(n,-1.8,0)
  planks(p,0,1.58,2.16)
  for(let i=-3;i<=3;i++)p.box(i*.212,1.08,.137,.057,2.12,.07,oak)
  for(const k of sides){
    masonry(p,k*1.12,1.01,1.66,.37,2.83,.39,honey)
    p.box(k*1.12,2.39,1.66,.53,.15,.54,trim)
    p.box(k*1.12,2.51,.97,.19,.14,2,oak)
    p.beam(k*1.12,1.91,1.64,k*.58,2.48,1.64,.11,oak)
  }
  hip(face(p,0,1.95),2.66,2.04,2.57,1.01,slab)
  p.box(0,.015,.55,2.27,.23,1.1,'#a89a81')
  // Attached low kitchen, then a dog-leg along the churchyard wall.
  const wing=range(-18594.8,-4906.4,-18587.4,-4909.3,5.35,3.21,2.04,honey,stoneSlate)
  opening(wing,-1.11,1.33,1.44,1.25,3,1,grey)
  planks(wing.back,-1.7,1,2.02)
  barn(-18591,-4905,-18589.14,-4899.46,4.23,2.81,stoneSlate)
  barn(-18588,-4896.2,-18581.9,-4898.9,3.34,2.26,stoneSlate)
}

// NHLE 1367717 and RCHME SP 31 SW 43. Keep a cart-width route
// through the projecting midstrey and opposed doors. The sliding doors
// in the northern half postdate this reconstruction. Bay spacing inferred.
function threshingBarn(){
  const f=run(-18531.7,-4907,-18520.7,-4876.1),w=f.w,d=8.57,h=4.63,r=4.04
  const centre=4.13,gap=3.93
  const rear=face(f,0,-d,pi)
  for(const k of sides){
    const end=k*w/2,jamb=centre+k*gap/2,x=(end+jamb)/2,len=Math.abs(jamb-end)
    for(const z of [-.3,.3-d])masonry(f,x,h/2-.8,z,len,h+1.6,.6,rubble)
    masonry(f,end-k*.28,h/2-.8,-d/2,.56,h+1.6,d-.99,rubble)
    f.block(x,-d/2,len,d)
    for(const z of [-.24,.24-d])f.box(centre,h-.31,z,gap,.62,.49,board)
    const q=face(f,end,-d/2,k*pi/2)
    for(const u of [-2,0,2])for(const y of [1.86,3.72])
      q.box(u,y,.013,.14,.81,.064,dark)
    q.box(0,6.05,.016,.47,.89,.044,dark)
  }
  pitch(f,0,h,-d/2,w,d,r,slab,rubble)
  for(const s of [f,rear]){
    for(let i=-3;i<=3;i++){
      const u=i*w/7
      if(Math.abs((s===f?u:-u)-centre)<3)continue
      for(const y of [1.66,3.48])s.box(u,y,.006,.127,.73,.036,dark)
    }
    s.box(0,4.58,.023,w+.1,.19,.21,stoneSlate)
  }
  for(const k of sides)for(const u of [.31,.68])
    f.box(0,h+u*r-.21,-d/2+k*(d/2)*(1-u),w,.2,.21,oak)
  for(let i=1;i<7;i++){
    const x=(i/7-.5)*w
    f.box(x,6.16,-d/2,.18,.22,4.79,oak)
    for(const k of sides){
      const z=-d/2+k*(d/2-.36)
      f.beam(x,4.47,z,x,h+r-.22,-d/2,.2,board)
      f.beam(x,3.97,z,x,6.07,-d/2+k*1.44,.15,oak)
    }
  }
  for(const x of [-13.89,-9.41,-6.95,-1,7.12,11.63,15.46]){
    const early=x<0,b=early?1.21:.82
    masonry(rear,x,1.16,b/2,early?1.13:.85,3.37,b,honey)
    rear.box(x,2.91,b/2,.99,.18,b+.12,stoneSlate,0,0,.27)
    rear.obstacle(x,b/2,1.09,b)
  }
  const m=face(f,centre,4.64)
  for(const k of sides){
    const u=k*(gap/2+.25)
    masonry(m,u,1.62,-2.32,.5,5.2,4.64,honey)
    m.block(u,-2.32,.5,4.64)
    // Doors folded against the inside wall, iron straps on each face.
    for(const q of [face(m,k*1.81,-1.02,-k*pi/2),face(f,centre+k*1.81,1.08-d,-k*pi/2)]){
      planks(q,0,1.97,3.83)
      q.obstacle(0,0,1.97,.23)
    }
  }
  planks(face(m,-gap/2-.51,-2.68,-pi/2),0,1.02,2.07)
  m.box(0,4.05,-.19,gap+.44,.32,.4,oak)
  hip(m,gap+1,5.77,4.24,2.42,slab)
  barn(-18533.4,-4911.8,-18531.7,-4907,8.62,3.04,stoneSlate)
}

// NHLE 1053433. Four-bay tile shed, medieval barn and lofted stable,
// stepped down the diagonal side of the yard. NHLE 1367718 granary.
function stableYard(){
  const shed=range(-18580.1,-4952.3,-18571.15,-4940.65,4.31,2.82,1.62,rubble,tile)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*shed.w/4
    if(i===1)planks(shed,u,1.82,2.33)
    else opening(shed,u,1.51,1.22,1,2,1,board)
  }
  const n=range(-18572.65,-4939.6,-18565.1,-4929.2,7.23,4.54,3.68,honey,stoneSlate)
  for(const p of [n,n.back]){
    planks(p,0,3.33,3.86)
    for(const k of sides)for(const y of [1.72,3.39])p.box(4.2*k,y,.027,.14,.71,.07,dark)
  }
  const s=range(-18565.1,-4929.2,-18559.7,-4921.93,8.97,3.33,4.34,rubble,slab)
  planks(s,0,1.46,2.41,true)
  for(const k of sides)opening(s,k*2.81,1.64,1.14,1.03,2,1,board)
  const end=face(s,s.w/2,-4.48,pi/2)
  planks(end,0,1.16,1.31)
  end.box(0,4.14,.04,1.26,1.53,.15,board)
  for(const k of sides)end.box(0,4.14+k*.48,.124,1.19,.09,.05,oak)
  const g=range(-18563.1,-4914.1,-18556.51,-4916.88,5.36,3.35,2.81,honey,stoneSlate)
  planks(face(g,-g.w/2,-2.63,-pi/2),0,1.25,2.27)
  g.box(-1.45,1.84,.013,1.23,.87,.034,dark)
  for(const x of [-2.06,-1.45,-.84])g.box(x,1.84,.05,.091,.98,.166,board)
  g.box(-1.45,2.33,.04,1.66,.17,.17,oak)
}

// Missing ranges follow the stippled outlines. Open bays, doors, yard
// surfaces, loose equipment and the pump at P are interpretations.
function sheds(a,b,A,B,d,h){
  const p=run(a,b,A,B),w=p.w,n=Math.round(w/3.75)
  pitch(p,0,h,-d/2,w,d,d*.38,stoneSlate,rubble)
  masonry(p,0,h/2-.6,-d+.23,w,h+1.2,.46,honey)
  p.obstacle(0,-d+.23,w,.46)
  p.footprint(0,-d/2,w,d)
  p.box(0,h-.11,-.16,w,.26,.24,board)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.32)
    p.box(x,h/2-.43,-.16,.22,h+.86,.21,oak)
    p.obstacle(x,-.16,.24,.23)
    p.box(x,.11,-.16,.39,.52,.38,trim)
    for(const k of sides)if(i+(k+1)/2>0&&i+(k+1)/2<=n)
      p.beam(x,h-.9,-.16,x+.69*k,h-.18,-.16,.14,board)
  }
}
function pump(){
  const p=site(0,0,-18519.1,-4938,.99)
  p.cyl(0,.73,0,.139,.173,1.68,iron,10)
  for(const y of [.29,1.13,1.51])p.cyl(0,y,0,.18,.18,.08,grey,10)
  p.beam(0,1.45,0,-.48,1.36,0,.09,iron)
  p.beam(-.48,1.36,0,-.78,.93,0,.07,iron)
  p.cyl(.23,.98,0,.072,.072,.46,iron,9,pi/2)
  p.cyl(.44,.91,0,.081,.081,.21,iron,9)
  p.box(.94,.07,0,1.41,.53,.78,rubble)
  p.box(.94,.34,0,1.14,.03,.56,'#657971')
  p.obstacle(.49,0,2.39,.85)
}

// OS SP3211 plots 137 and 133. Dotted edges, small stools and marsh
// tufts west of the ruins. Reserve the clear water surface for the
// fishpond east of the brook. Species and fringe widths inferred.
function pondMeadow(g){
  parcel([[-18663,-4817],[-18590,-4846],[-18571,-4803],[-18615,-4781],[-18648,-4752]],pasture)
  parcel([[-18652,-4802],[-18650,-4808],[-18597,-4813],[-18590,-4807],[-18590,-4800],
    [-18643,-4781],[-18650,-4788]],{colour:'#687042',height:.44,priority:2})
  hedge([[-18650,-4753],[-18663,-4817],[-18616,-4835]],1.17)
  for(const p of [[-18655,-4813,9.7],[-18628,-4821,8],[-18601,-4837,8.2],[-18587,-4821,7.6],
    [-18582,-4798,7],[-18604,-4789,8.5],[-18624,-4775,7.9],[-18643,-4774,9.3],
    [-18636,-4780,5.5],[-18589,-4805,4.1],[-18476,-4845,6.7],[-18422,-4763,5.6]])broadleaf(g,...p,true)
  for(const p of [[-18633,-4807,5.8],[-18646,-4784,7.7],[-18486,-4811,6.2],
    [-18445,-4777,7.4],[-18387,-4762,6.2]])willow(g,...p)
  for(const [a,b,n] of [[-18637,-4793,9],[-18604,-4808,11],[-18631,-4806,8],
    [-18435,-4786,9],[-18434,-4769,13],[-18395,-4782,7],[-18390,-4764,8]]){
    for(let i=0;i<n;i++){
      const f=site(0,0,a+i*.52,b+1.18*Math.sin(i*2.4),i*1.6)
      const h=.8+.23*Math.sin(i*4)
      for(const k of sides){
        f.beam(0,-.32,0,k*.13,h,.18*k,.052,'#848043')
        f.beam(.12,-.24,.13,k*.36,h*.64,.37,.073,'#777937')
      }
      f.cyl(.13,h-.08,.18,.042,.045,.17,'#695235',5)
    }
  }
}

// OS 25-inch 117, 131–134 and 173–175. The drive crosses the
// orchard boundary at the bend. The double line of trees by Doctor's
// Ditch ends short of the footpath. Crops and grazing are illustrative.
function homeFields(g){
  const hay={colour:'#a19e60',height:.34,priority:-3}
  const meadow={colour:'#80934f',height:.26,priority:-2}
  parcel([[-18637,-5001],[-18583,-5038],[-18527,-4952],[-18581,-4947],
    [-18635,-4942]],meadow)
  parcel([[-18577,-5045],[-18530,-5087],[-18471,-5133],[-18330,-5217],
    [-18257,-5100],[-18349,-4966],[-18467,-4869]],hay)
  parcel([[-18464,-4867],[-18350,-4957],[-18253,-5093],[-18186,-5025],
    [-18244,-5015],[-18320,-4901],[-18387,-4871],[-18463,-4852]],meadow)
  parcel([[-18456,-4842],[-18423,-4846],[-18349,-4872],[-18313,-4894],
    [-18243,-5004],[-18184,-5012],[-18131,-4841],[-18245,-4801],
    [-18335,-4802],[-18470,-4838]],meadow)
  parcel([[-18773,-4750],[-18717,-4764],[-18653,-4732],[-18581,-4773],
    [-18403,-4726],[-18360,-4639],[-18495,-4601],[-18584,-4602],
    [-18766,-4571]],hay)
  for(const line of [
    [[-18578,-5045],[-18524,-4958]],
    [[-18466,-4867],[-18355,-4960],[-18255,-5094]],
    [[-18249,-5092],[-18190,-5022],[-18130,-4847]],
    [[-18772,-4570],[-18701,-4574],[-18587,-4599],[-18500,-4599],[-18359,-4634]],
    [[-18359,-4634],[-18390,-4738]],
    [[-18482,-5134],[-18508,-5152],[-18674,-5212]],
  ])hedge(line,1.09)
  for(let i=0;i<9;i++){
    const a=-18184+i*6.88,b=-5004+i*19.23
    broadleaf(g,a,b,10.7+1.8*Math.sin(i*4.1),true)
    tree(g,a+4.1,b+2.24,8.6+1.1*Math.cos(i*3.65))
  }
  for(let i=0;i<7;i++)broadleaf(g,-18518+i*7.14,-5113-i*5.54,8.3+2.8*Math.sin(i),true)
  for(const [i,[a,b]] of [[-18418,-4819],[-18410,-4816],[-18401,-4815],[-18393,-4820],
    [-18376,-4832],[-18367,-4830],[-18363,-4836]].entries())cow(g,a,b,1.64*i,823+i,.56*i)
}

function stackyard(){
  cart(-18550,-4893,-18549.3,-4891)
  cart(-18594,-4928,-18592,-4927.9)
  // Circular ricks set back from the north entrance of the barn.
  for(const [x,z,h,r] of [[-18542,-4916,3.6,2.27],[-18537,-4918,2.84,1.75]]){
    const f=site(0,0,x,z)
    f.cyl(0,h*.38,0,r,r*.91,h*1.24,'#aa884d',15)
    f.cyl(0,h+.97,0,.36,r+.22,2.14,'#997345',15)
    f.obstacle(0,0,r*1.75,r*1.75)
    for(let j=0;j<10;j++){
      const u=Math.cos(j*pi/5),v=Math.sin(j*pi/5)
      f.beam(.29*u,h+2.09,.29*v,(r+.25)*u,h-.09,(r+.25)*v,.043,board)
    }
  }
}

export function minsterFarm(g){
  farmhouse()
  threshingBarn()
  stableYard()
  homeFields(g)
  pondMeadow(g)
  stackyard()
  sheds(-18604,-4940.5,-18598.65,-4927.5,4.4,2.97)
  barn(-18611.6,-4938.7,-18604.9,-4940.8,5.01,2.82,stoneSlate)
  barn(-18615.2,-4937.6,-18611.6,-4938.7,3.41,2.31,tile)
  barn(-18592.6,-4939.1,-18584.4,-4942.5,4.03,2.7,tile)
  sheds(-18577.8,-4905.6,-18568.1,-4909.6,4.23,2.86)
  barn(-18568.1,-4909.6,-18562.4,-4911.7,5.01,3.88,slab)
  barn(-18562.4,-4911.7,-18557.2,-4914,2.46,2.87,slab)
  barn(-18573.6,-4895.4,-18559.4,-4900.4,4.18,2.42,tile)
  sheds(-18526,-4950,-18511.9,-4926.8,4.41,2.83)
  pump()
  parcel([[-18598,-4927],[-18581,-4947],[-18560,-4920],[-18579,-4906],[-18598,-4908]],clay)
  parcel([[-18560,-4901],[-18531,-4909],[-18521,-4876],[-18545,-4867]],pasture)
  parcel([[-18556,-4950],[-18529,-4951],[-18513,-4926],[-18535,-4914]],pasture)
  path([[-18618,-4907],[-18608,-4915],[-18593,-4920],[-18581,-4925],[-18569,-4934]],3.17)
  path([[-18624,-5009],[-18601,-4975],[-18584,-4949],[-18581,-4925],[-18576,-4917],[-18553,-4910],
    [-18543,-4881],[-18529,-4886.1],[-18513,-4891.9]],3.21,{...gravel,colour:'#ac9874'})
  path([[-18609,-4916],[-18603,-4912]],1.47)
  path([[-18544,-4880],[-18528,-4886.4],[-18515,-4891]],3.87,clay)
  path([[-18554,-4910],[-18543,-4912],[-18528,-4924],[-18519,-4937]],2.42)
  boundary([[-18636,-4940],[-18615,-4940]],1.23)
  hedge([[-18636,-4940],[-18637,-4971],[-18640,-4999]],1.21)
  boundary([[-18619,-4910.2],[-18624,-4926],[-18601,-4936]],1.32)
  boundary([[-18615,-4940],[-18587,-4948]],1.43)
  boundary([[-18598.7,-4927],[-18593.7,-4915]],1.44)
  boundary([[-18588,-4896.2],[-18573.9,-4860.5]],1.56)
  boundary([[-18573.6,-4895.4],[-18570.5,-4887],[-18568.4,-4860.6]],1.48)
  boundary([[-18559.4,-4900.4],[-18545,-4867],[-18521,-4876]],1.14)
  boundary([[-18566.4,-4946],[-18545,-4958.2],[-18540,-4949.9]],1.21)
  boundary([[-18533,-4947],[-18526,-4950]],1.15)
  boundary([[-18511,-4926],[-18525,-4917],[-18525,-4913]],1.11)
  hedge([[-18522,-4953],[-18466,-4867],[-18466,-4831]],1.14)
  hedge([[-18521,-4899],[-18493,-4908]],1.1)
  hedge([[-18516,-4884],[-18484,-4896]],1.2)
  for(const p of [[-18635,-5002,9],[-18631,-5004,7],[-18625,-4974,6],[-18630,-4960,6],
    [-18623,-4948,5],[-18546,-4948,6],[-18529,-4916,7],
    [-18491,-4899,7],[-18489,-4903,5],[-18467,-4855,8]])tree(g,...p)
}
