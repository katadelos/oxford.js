import {west} from '../../survey/broadLine.js'
import {shopOverPassage} from './broadPassage.js'
import {hippedRange} from '../../architecture/hipped.js'
import {facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'
import {bowWindow} from '../../architecture/bow.js'
import {building} from '../../architecture/building.js'
import {crossGable} from '../../architecture/gable.js'
import {run,face,pi,sides,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {slateRoof,sash} from '../../architecture/streetHouse.js'

// Boxall's Passage to Saunders' Passage, south side, seen from Balliol.
// Oxford History /broad/buildings/south/14.html through 22.html, directory
// tables for 1905. Plot depths from the Broad South 25-inch tracing.
const honey='#c7ac84',pale='#e2d4b9',chimney=material('brick','#975940')
function plot(no,from,to,depth,eaves,wall,rise,source){
  return {id:'broad-street/'+no,period:1905,from,to,depth,eaves,wall,
    roof:{...slateRoof,rise,chimney,stacks:[]},
    source:'Oxford History, '+no+' Broad Street, directory table. '+source,
    inferred:'Heights and projections scaled by frontage. Rear openings, roof depth, colours, stock and fascia lettering estimated.'}
}

function backs(rear,levels){
  levels.forEach((y,i)=>rear.opening({...sash,id:'rear-'+i,x:0,y,width:1.15,height:i?1.55:1.92}))
}

// Oxford History 17_in_2026.jpg and June 2022 Street View meucybVOHSjMcF8BQuE9LQ.
// The left bay has a second course and roundels, the right a plain apron.
// The two street gables have different spring heights despite matching windows.
function jewellerAndBootmaker(site,no){
  const {depth:d,eaves:h,wall,roof}=site,s=run(...site.from,...site.to),w=s.w
  const b=building(s,{...site,width:w})
  s.block(0,-d/2,w,d)
  s.box(0,h/2-.6,(facingDepth-d)/2,w,h+1.2,d-facingDepth,wall)
  const f=b.elevation('front',s),left=no===18
  const g=crossGable(f,'attic',{x:0,width:w,eaves:h,rise:roof.rise,depth:d,wall,cover:roof.cover,coping:'#75644d'})
  s.gable(0,h,.12-d,.24,roof.rise,w,wall,pi/2)
  g.opening({id:'vent',kind:'fixed',x:0,y:11.08,width:.25,height:.86,lights:1,rows:1})
  for(const k of sides)g.box(k*.205,11.08,.036,.16,1.03,.124,honey)
  const courses=left?[4.19,6.98,7.52,10.21]:[4.19,7.08,10.21]
  for(const y of courses)f.box(0,y,.036,w,.115,.16,'#917b5c')
  f.bay({id:'oriel',x:0,width:2.39,frontWidth:1.44,projection:.612,
    base:3.98,top:10.21,tiers:[{y:5.56,height:2.2},{y:8.81,height:2.17}],
    lights:1,aperture:1.08,returnAperture:.43,columns:left?2:1,rows:2,
    surround:honey,trim:pale,courses})
  for(const [y,width] of [[3.86,1.2],[3.97,1.44]])f.box(0,y,.295,width,.13,.635,honey)
  if(left)for(const x of [-.43,0,.43]){
    f.cyl(x,7.25,.621,.156,.156,.029,'#846445',12,0,pi/2)
    f.cyl(x,7.25,.641,.115,.115,.021,'#bb9871',12,0,pi/2)
  }
  f.shop(left?{name:'E. W. DICKESON',trade:'boots',entry:-1,tint:'#5d3425'}:
    {name:'HOLLIDAY',number:'17',font:'block',entry:-1,style:'stone',trade:'optician',lights:1,tint:'#30271f'})
  // Taunt POX0105323, 6 May 1911. Eye sign hanging in the entrance.
  if(!left){
    const x=.777-w/2
    for(const k of sides){
      const u=x+k*.18
      f.box(u,2.74,.49,.019,.41,.02,'#896439')
      for(const [r,z,c] of [[.145,.5,'#ad8649'],[.124,.52,pale],[.081,.54,'#47362c'],[.05,.56,'#16191b']])
        f.cyl(u,2.53,z,r,r,.025,c,12,0,pi/2)
    }
    f.box(x,2.59,.5,.16,.027,.024,'#ad8649')
  }
  backs(b.elevation('rear',face(s,0,-d,pi),{skin:true,base:-1.2}),[1.86,5.56,8.81])
}

// A broad central sash between two very narrow boxes. The three lintels
// form one head even where the sidelights have only a single pane across.
function tripartite(f,id,x,y,w,h){
  for(const k of [-1,0,1])f.opening({...sash,id:id+'-'+(k+2),x:x+k*w*.39,
    y,width:k?w*.209:w*.54,height:h,lights:k?1:3})
  f.box(x,y+h/2+.049,.037,w+.12,.094,.17,pale)
}

function rendered(site,shop,levels,parapet=.53){
  const {front:f,rear}=streetRange(site),h=site.eaves
  f.shop(shop)
  backs(rear,[1.85,...levels])
  if(parapet){
    f.box(0,h+parapet/2,-.119,f.w,parapet,.278,site.wall)
    f.box(0,h+parapet,.01,f.w+.05,.081,.364,'#736b60')
  }
  f.box(0,h-.06,.064,f.w,.114,.28,pale)
  return f
}

function hermanToCarver(){
  // The 2022 panorama has scaffold here. Oxford History 14_in_2018.jpg
  // shows the three tripartites. Alden 1906 (14_Herman.jpg) puts the
  // door at right of three arched lights with framed pictures on show.
  const a=rendered(plot(14,west[15],west[14],11.14,12.48,material('render','#bd7969'),2.35,
    'Oxford History 14_in_2018.jpg, Alden 1906 W. Herman advert, District Valuation 1910.'),
    {name:'W. HERMAN',number:'14',entry:1,return:'square',trade:'photographs',lights:3,
      arched:true,tint:'#66432d',font:'block'},[5.18,8.23,11.14],.92)
  for(const [i,y,h] of [[1,5.18,1.99],[2,8.23,1.81],[3,11.14,1.55]])tripartite(a,'sash-'+i,0,y,1.94,h)
  stack(a,-1.38,14.4,-5.6,3,chimney)

  const src='Oxford History 15_16_in_2025.jpg and June 2022 Street View meucybVOHSjMcF8BQuE9LQ.'
  const b=rendered(plot(15,west[16],west[15],11,8.64,material('render','#ae907d'),2.37,src+' Alden 1906, Buol advert.'),
    {name:'BUOL   SWISS CAFÉ',trade:'confectioner',tint:'#542a25',return:'bow'},[4.88,7.51])
  tripartite(b,'lower',.69,4.88,2.12,1.94)
  tripartite(b,'upper',.69,7.51,2.12,1.78)
  b.box(.69,5.999,.05,2.31,.119,.304,pale)

  const c=rendered(plot(16,west[17],west[16],10.81,12.56,material('render','#c3c4b7'),2.18,src),
    {name:'W. S. CARVER',trade:'agent',entry:-1,tint:'#263438'},[5.58,8.65,11.44],.64)
  for(const [i,base,sill,head,top] of [[1,3.74,4.63,6.53,7.01],[2,7.01,7.75,9.5,10],[3,10,10.625,12.25,13.2]])
    bowWindow(c,{id:'bow-'+i,x:0,width:2.04,projection:.37,lights:5,rows:4,base,sill,head,top,paint:'#c3c4b7',frame:pale})
  stack(c,1.39,14.34,-5.46,3,chimney)
}

// One house above the two shops (List Entry 1185358), with a single
// cornice, one flue group and a different glazing pattern each side.
function huntAndFilsell(){
  const site=plot('19-20',west[21],west[19],8.91,8.73,material('render','#ded6bb'),2.09,
    'Oxford History 19 & 20, Street View meucybVOHSjMcF8BQuE9LQ, June 2022.')
  const {front:f,rear}=streetRange(site),w=f.w
  backs(rear,[1.8,5,7.46])
  f.box(0,8.68,.076,w,.219,.32,pale)
  f.box(0,8.44,.052,w,.084,.242,honey)
  stack(f,.18,10.64,-4.45,4,chimney)
  for(const k of sides){
    const x=k*1.53
    for(const [y,height] of [[4.98,1.92],[7.39,1.61]])
      f.opening({...sash,id:'sash-'+k+'-'+y,x,y,width:1.217,height,lights:k===1?2:3,rows:k===1?2:4})
    f.box(x,6.037,.081,1.516,.102,.287,pale)
  }
  const split=Math.hypot(west[21][0]-west[20][0],west[21][1]-west[20][1])
  const shop={width:split,x:(split-w)/2,entry:-1,shelves:0}
  f.shop({...shop,id:'flowers',name:'J. T. FILSELL',tint:'#344533'})
  f.shop({...shop,id:'typewriters',width:w-split,x:split/2,entry:1,name:'W. HUNT',tint:'#47282a'})
  // Model the distinctive displays behind the common plate glass.
  for(const [i,c] of ['#b85139','#dab759','#d2c4ac'].entries()){
    const x=-w/2+1.82+i*.568
    f.cyl(x,.834,.349,.164,.119,.335,'#994d37',8)
    for(let j=-1;j<2;j++){
      f.ball(x+.109*j,1.057,.354,.103,.187,.099,'#38442c')
      f.ball(x+.099*j,1.264-.09*Math.abs(j),.39,.107,.13,.087,c)
    }
  }
  for(const x of [.395,1.165]){
    f.box(x,.747,.343,.54,.169,.341,'#201f1d')
    f.box(x,.99,.277,.49,.37,.121,'#ebe2c7')
    f.cyl(x,.944,.326,.066,.066,.609,'#262424',8,pi/2)
    for(let j=0;j<3;j++)f.box(x,.839,.392+j*.05,.416,.021,.022,'#c9ae80')
  }
}

// Oxford History, Martyrs' Cross V167 and Broad Street 4418. J., plus
// POX0600053 (1949). No. 22 had one narrow sash per floor before the
// 1960s refronting. No. 21's tripartite survives below two smaller sashes.
function harvey(){
  const src='Oxford History cross_cabmen_broad.jpg and west.jpg, Picture Oxon POX0600053.'
  const site=plot(21,west[22],west[21],10.5,9.15,material('render','#ae6050'),1.62,src)
  const {front:f,rear}=hippedRange({...site,roof:{kind:'hipped',rise:1.62,cover:'#615958'}})
  const shop={trade:'books',tint:'#493428',style:'oak',font:'roman'}
  f.shop({...shop,name:'FRANK HARVEY',number:'21'})
  backs(rear,[1.87,5.35,8.07])
  tripartite(f,'first',0,5.26,1.96,1.68)
  for(const k of sides)f.opening({...sash,id:'upper-'+k,x:k*.79,y:8.09,width:.87,height:1.393})
  stack(f,-1.28,9.9,-5.23,2,chimney)
  // Oxford History 22 Broad Street, Jackson’s Oxford Journal 26 May 1877,
  // lot 6. The side entrance is under the house. POX0071382 (1931)
  // shows the continuous frontage and the recessed entry beside No. 23.
  const house=plot(22,west[23],west[22],10.4,8.87,material('render','#c3b49e'),1.98,
    src+' POX0071382. Saunders’ Passage width and covered length estimated from the 25-inch plan.')
  const gap=1.11,h=house.eaves
  const {front:g,rear:yard,shopFace,centre}=shopOverPassage(house,gap)
  shopFace.shop({...shop,entry:-1,name:'BOOKSELLER',number:'22'})
  g.box(centre,3.33,.31,gap,.66,.73,shop.tint)
  g.sign('22',centre,3.32,.69,.56,.35,shop.tint,'#dfbd75')
  g.box(0,h+.12,-.119,g.w,.24,.278,house.wall)
  g.box(0,h+.24,.01,g.w+.05,.081,.364,'#736b60')
  g.box(0,h-.06,.064,g.w,.114,.28,pale)
  backs(yard,[5.05,7.61])
  for(const [y,height] of [[5.05,1.83],[7.61,1.61]])
    g.opening({...sash,id:'sash-'+y,x:0,y,width:1.038,height,lights:2,rows:2})
}

export function broadEast(){
  hermanToCarver()
  const source='Street View meucybVOHSjMcF8BQuE9LQ, June 2022, and Oxford History 17_in_2026.jpg. Holliday shop after POX0105323 (1911).'
  jewellerAndBootmaker(plot(17,west[18],west[17],9.86,10.24,material('brick','#a48a65'),2.13,source),17)
  jewellerAndBootmaker(plot(18,west[19],west[18],10.27,10.62,material('brick','#b79871'),2.19,source),18)
  huntAndFilsell()
  harvey()
}
