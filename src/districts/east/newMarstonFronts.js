import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,sides,pi,trim,iron,oak,slate,stack,brickHead,gradedSill} from '../../architecture/range.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {frontGarden,boundary} from './newMarstonEdges.js'

const red=material('brick','#9e5139'),rust=material('brick','#874331'),buff=material('brick','#bf9268')
const paints=['#265044','#6d3a30','#273944','#553f33','#385055']
const plan='OS SP528070, Headington and Cherwell sheets. POX0081075, valuation plan 1910–12.'
const inferred='Door handing, kitchen heights, glazing divisions, garden use and paint.'
function range(id,f,depth,eaves,ridge,wall,source=plan){
  const from=f.survey(-f.w/2,0),to=f.survey(f.w/2,0)
  return streetRange({id,from,to,period:1913,source,inferred,depth,eaves,wall,gableEnds:sides,
    roof:{kind:'pitched',rise:ridge-eaves,cover:slate}},f)
}
function light(f,id,x,y,width,height,header,lights=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:2})
  if(header)brickHead(f,x,y+height/2+.023,width,header.tint)
}
function panel(f,id,x,width,paint){
  const sill=gradedSill(f,x,width,.104)
  f.door({id,x,width,sill,height:1.97,paint,trim,fanlight:'square',fanHeight:.314})
  brickHead(f,x,sill+2.304,width,rust.tint)
}
function gutter(f,h){
  f.box(0,h-.14,.166,f.w+.164,.137,.132,iron)
  for(const k of sides){
    const u=k*(f.w/2-.148)
    f.cyl(u,h/2-.129,.121,.048,.048,h,iron,7)
    for(const y of [.51,h*.53,h-.54])f.box(u,y,.104,.143,.062,.144,iron)
  }
}

// Kelly 1913 New Marston commercial list identifies Louisa Carter,
// grocer and post office. POX0081075 and OS P.O. locate the corner,
// not the fascia or the display. Keep a domestic bay next to the case.
export function postOffice(id){
  const f=run(1846.48,-529.09,1847.17,-514.85),paint='#284b3f'
  const {front,rear,ends}=range(id,f,8.39,6.08,8.85,buff,
    plan+' Kelly 1913, New Marston, commercial. Shop extent and stock interpreted.')
  front.shop({id:'grocery',x:2.63,width:8.47,tint:paint,trade:'tea',entry:0,return:'splay',lights:3})
  panel(front,'house',-2.57,1.062,paint)
  light(front,'parlour',-5.07,1.61,1.76,1.73,red)
  for(const x of [-5.07,-2.57,1.22,4.96])light(front,'bed-'+x,x,4.724,1.33,1.51,red)
  const side=ends[1]
  light(side,'store',1.57,1.597,2.73,1.84,red,4)
  side.box(1.57,.531,.073,3.11,.176,.316,trim)
  side.box(-1.18,1.203,.081,.522,1.024,.223,'#9c2921')
  side.box(-1.18,1.538,.21,.364,.071,.051,iron)
  side.box(-1.18,1.159,.209,.292,.37,.045,trim)
  for(const k of sides){
    light(side,'gable-'+k,k*1.84,4.64,1.11,1.49,red)
    stack(f,k*6.28,8.42,-4.195,3,rust)
    const wing=face(rear,4.35*k,6.22)
    wing.w=4.516
    const back=range('new-marston/post-office/wing-'+k,wing,6.22,4.85,7.12,red)
    light(back.front,'upper',0,3.746,1.001,1.34)
    light(back.front,'lower',-.79,1.485,1.053,1.29)
    panel(back.front,'store',.915,.94,paint)
  }
  light(rear,'landing',.78,3.94,1.21,1.48,red)
  panel(rear,'passage',-.7,1.07,oak)
  gutter(front,6.08)
  parcel([[1840.2,-531],[1846.44,-531],[1847.4,-514.4],[1840,-513.4]],gravel)
  parcel([[1855,-529],[1874,-530],[1875,-516],[1855,-514.95]],gravel)
  boundary([[1874.3,-530],[1875.4,-515.63],[1871.9,-515.35]],1.23)
  path([[1857,-513],[1858,-517],[1858,-521],[1855,-522]],1.62)
}

// The detached villa survives in Headington History's c.1905 view north
// and the valuation, but not the later OS forecourt. Keep the beerhouse
// behind it, before its 1930s rebuild. Kelly 1913 confirms George Evans.
// No lettering assumed for either business.
export function somerset(s,id){
  const f=run(1821.23,-527.86,1822.81,-541.43),paint='#542f27'
  const {front,rear,ends}=range(id,f,9.43,6.31,9.367,red,
    plan+' Kelly 1913 commercial list. Oxford City 15/03001/FUL p.4. Pre-rebuild outline approximate.')
  front.shop({id:'bar',width:9.73,tint:paint,trade:'pub',entry:0,return:'square',lights:4,shelves:1})
  for(const k of sides){
    stack(f,k*5.79,9.07,-4.717,4,red)
    light(front,'outer-'+k,k*5.78,1.719,1.028,1.724,buff)
    for(const u of [1.64,5.06]){
      light(front,'chamber-'+k+'-'+u,u*k,4.916,1.34,1.651,buff)
      for(const y of [1.61,4.83])light(rear,'room-'+k+'-'+u+'-'+y,u*k,y,1.19,1.49)
    }
    for(const x of [-2.46,2.46])for(const y of [1.61,4.91])
      light(ends[k],'room-'+x+'-'+y,x,y,1.37,1.664,buff)
    light(ends[k],'attic',0,7.25,.94,1.22,buff)
    ends[k].course({y:3.417,height:.158,z:.024,depth:.113,material:buff})
  }
  panel(rear,'cellar-yard',0,1.134,oak)
  gutter(front,6.31)
  path([[1833,-533],[1829,-533.81],f.point(0,.47)],2.35)
  path([[1801,-514],[1802,-526],[1808,-534],f.point(0,-9.83)],2.23)
  parcel([[1811,-541],[1823,-541.8],[1827,-528.6],[1808,-527.9]],gravel)
  boundary([[1827.18,-529.28],[1828.69,-529.57],[1828.84,-532.18]],.62,true)
  boundary([[1829.3,-536.12],[1829.8,-541.62],[1823.75,-541.28]],.64,true)
  boundary([[1794,-517.51],[1799.1,-516.88]],1.34)
  boundary([[1804.15,-516.34],[1804.54,-523.3],[1814.51,-522.78]],1.27)
  for(const [a,b,h] of [[1797,-534,8],[1806,-540,7],[1809,-524,6],[1796,-525,9]])broadleaf(s,a,b,h)
  const villa=run(1825.18,-515.59,1826.44,-526.72)
  const v=range('new-marston/villa',villa,8.86,6.04,8.62,buff)
  panel(v.front,'entrance',0,1.157,paints[0])
  for(const u of [-3.237,0,3.237])light(v.front,'upper-'+u,u,4.609,1.376,1.64,red)
  for(const k of sides){
    const x=k*3.237
    v.front.bay({id:'parlour-'+k,x,width:2.53,frontWidth:1.578,projection:.965,
      lights:2,base:-.29,y:1.524,height:1.678,top:2.68,plinth:'#a26948',surround:trim})
    villa.obstacle(x,.49,2.27,.96)
    for(const y of [1.51,4.59]){
      light(v.ends[-1],'ferry-'+k+'-'+y,k*2.24,y,1.37,1.54,red)
      light(v.rear,'garden-'+k+'-'+y,k*3.31,y,1.19,1.51)
    }
    stack(villa,k*4.52,8.24,-4.43,3,rust)
  }
  for(const p of [v.ends[-1],v.front,v.ends[1]])for(const y of [.473,3.16,5.57])
    p.moulding({y,colour:red,profile:[[0,-.068],[.084,-.068],[.084,.046],[.062,.068],[0,.068]],
      mitres:[p===v.ends[-1]?0:1,p===v.ends[1]?0:1]})
  gutter(v.front,6.04)
  frontGarden(s,villa,0,villa.w,0,3.07,4)
  boundary([[1827.6,-514.93],[1816.6,-515.42],[1815.69,-524.67]],.58,true)
}

// SP 528 070, divided plots both sides of Main Road, including the
// very narrow single-storey return to Edgeway. End windows are omitted
// against party walls. Back wings stop below the parents' eaves.
function fence(a,b){
  const f=run(...a,...b),n=Math.ceil(f.w/2.55)
  for(let i=0;i<n;i++){
    const p=run(...f.point(f.w*(i/n-.5),0),...f.point(f.w*((i+1)/n-.5),0))
    p.box(0,.438,0,p.w,1.324,.052,'#806547')
    p.box(0,1.112,0,p.w,.069,.11,'#9d7958')
    p.box(-p.w/2,.518,0,.104,1.391,.125,oak)
    p.obstacle(0,0,p.w,.109)
  }
}

function cottages(s,rows){
  for(const [id,a,b,A,B,n,d,r,wing,z,back,c,bay=false] of rows){
    const f=run(a,b,A,B),w=f.w/n,h=r-Math.min(d*.347,r*.32)
    const {front,rear,ends}=range(id,f,d,h,r,c,id.includes('tilehurst')?
      'OS SP528074. Jack Straw’s Lane brickworks sale, 1911, six Tilehurst cottages.':plan)
    const header=c===buff?red:buff
    gutter(front,h)
    gutter(rear,h)
    for(const k of sides){
      const g=ends[k]
      for(const j of sides)g.beam(j*(d/2+.086),h,.092,0,r+.076,.092,.107,trim)
      if(id.endsWith('corner')&&k>0){
        // This single-storey return faces the long south kerb of
        // Edgeway. Reserve the West end for the neighbouring kitchens.
        for(const x of [-6.34,-2.28,1.82,5.96])light(g,'side-'+x,x,1.46,1.37,1.27,header)
      }
      if(id.endsWith('tilehurst')||id.endsWith('south-east')&&k>0){
        for(const y of [1.48,h-1.19])light(g,'return-'+y,.84,y,1.023,1.212,header)
      }
      if(d<10){
        g.box(0,h+.586,.024,.446,.564,.063,oak)
        for(let j=-2;j<=2;j++)g.box(0,h+.588+j*.108,.082,.477,.047,.084,header)
      }
    }
    for(const y of [.39,h-.319])front.course({y,z:.024,height:.123,depth:.087,material:header})
    for(let i=0;i<n;i++){
      const x=(i+.5)*w-f.w/2,k=i%2?1:-1,gate=x-k*w*.248,u=x+k*w*.168
      const seed=Math.abs(Math.round(a+3*b)+i)
      panel(front,'entry-'+i,gate,.944,paints[seed%paints.length])
      if(bay){
        front.bay({id:'bay-'+i,x:u,width:2.01,frontWidth:1.348,projection:.793,
          lights:2,base:-.196,y:1.464,height:1.482,top:2.479,surround:trim,plinth:c.tint})
        f.obstacle(u,.39,1.82,.794)
      }else light(front,'front-'+i,u,1.483,Math.min(1.435,w*.286),1.433,header)
      if(h>4.18){
        light(front,'room-'+i,w<4.61?x:u,h-1.247,1.121,1.29,header)
        if(w>4.853)light(front,'box-'+i,gate,h-1.22,.815,1.274,header)
      }
      if(i%2===0)stack(f,x+(i<n-1?w/2:.16*w),r-.45,-d/2,i<n-1?4:2,rust)
      if(h>4.18)light(rear,'bed-'+i,-gate,h-1.12,.965,1.249)
      light(rear,'back-'+i,-gate,1.483,.965,1.232)
      let door=u
      if(wing){
        const t=Math.min(w*.52,3.32)
        door=x+k*(w-t)*.5
        const p=face(rear,-door,wing)
        p.w=t
        const sill=gradedSill(p,0,.905),e=Math.max(wing>3.9?h-.977:2.57,sill+2.33)
        const kitchen=range(id+'/kitchen-'+i,p,wing,e,e+Math.min(wing*.304,1.19),c)
        kitchen.front.door({id:'coal',x:0,sill,width:.905,height:1.986,kind:'boarded',paint:paints[(seed+2)%5]})
        if(e>3.93)light(kitchen.front,'upper',0,e-.929,.924,1.047)
        casement(kitchen.ends[k],wing)
      }else panel(rear,'yard-'+i,-door,.907,oak)
      frontGarden(s,f,x,w,gate,z,seed)
      if(id.endsWith('tilehurst'))path([f.point(gate,z),f.point(gate,5.13)],1.04)
      if(back<2)continue
      const l=x-w/2,t=x+w/2,end=-d-back
      parcel([f.point(l,-d),f.point(t,-d),f.point(t,end),f.point(l,end)],lawn)
      fence(f.point(l,-d),f.point(l,end))
      fence(f.point(l,end),f.point(t,end))
      if(i===n-1)fence(f.point(t,-d),f.point(t,end))
      const lane=x-k*w*.246
      path([f.point(door,-d-wing),f.point(door,-d-wing-.91),f.point(lane,-d-wing-1.44),f.point(lane,end+.88)],.814)
      if(back-wing<5)continue
      const soil={colour:'#674a32',height:0,priority:4}
      for(let j=0;j<2;j++){
        const v=end+1.42+j*1.12
        path([f.point(x,v),f.point(x+k*w*.351,v)],.81,soil)
        for(let q=0;q<4;q++)f.ball(x+k*w*(q+.37)*.094,.188,v,.223,.218,.249,q%2?'#65743c':'#728043')
      }
      if(back-wing>10&&seed%3)broadleaf(s,...f.point(x+k*w*.198,end+4.94),4.27+seed%3,true)
    }
  }
}

function casement(p,w){
  p.opening({id:'scullery',kind:'casement',x:0,y:1.417,width:Math.min(w*.54,1.32),height:1.012,lights:2,rows:3})
}

const mainRoadRows=[
    ['new-marston/north-east',1846.24,-551.34,1846.78,-547.07,1,9.51,7.76,5.98,1.36,21,buff],
    ['new-marston/pair',1847.01,-545.63,1846.62,-536.23,2,8.54,8.07,3.37,1.7,21.4,red,true],
    ['new-marston/workshop',1854.17,-534.84,1854.68,-529.95,1,16.6,6.78,0,5.75,6.13,rust],
    ['new-marston/hall-row',1846.64,-487.89,1847.32,-472.91,3,8.86,7.91,4.32,1.33,22.6,red],
    ['new-marston/south-east',1848.22,-470.02,1849.18,-462.23,2,8.57,7.74,3.44,1.5,22.8,buff],
    ['new-marston/west-pair',1827.31,-470.5,1826.16,-479.7,2,8.88,7.76,3.17,2.08,23.72,red],
    ['new-marston/west-house',1825.9,-480.57,1825.14,-484.99,1,13.6,8.34,0,1.8,16,buff],
    ['new-marston/west-cottage',1825.09,-491.16,1824.56,-495.83,1,9.48,8.24,0,1.71,19.92,rust],
    ['new-marston/north-pair',1824.65,-542.39,1825.36,-552.52,2,8.81,7.88,0,1.54,14.29,red],
    ['new-marston/edgeway-row',1828.37,-552.78,1830.01,-572.13,5,8.23,7.78,4.42,1.34,8.63,buff],
    ['new-marston/corner',1830.24,-572.41,1830.55,-575.83,1,18.9,5.76,0,1.32,0,red]
  ]
export function mainRoad(s){
  cottages(s,mainRoadRows)
}

// Headington History, Jack Straw's Lane, 1911 sale. Six cottages
// beside the brickworks, two further roofs on the nursery approach.
const tilehurstHousesRows=[
    ['new-marston/tilehurst',1880.98,-978.63,1876.01,-943.34,6,6.83,6.94,2.06,2.3,14.42,rust],
    ['new-marston/nursery',1899.48,-1000.59,1908.61,-1000.93,1,5.97,7.52,0,3.31,10,red,true],
    ['new-marston/nursery-pair',1915.2,-1000.42,1930.88,-1000.83,2,7.25,7.88,0,2.57,9,buff,true]
  ]
export function tilehurstHouses(s){
  cottages(s,tilehurstHousesRows)
}
