import {yardMouth} from './mitreYard.js'
import {turlPlot} from './turlPlots.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {streetRange,splayedShop} from '../../architecture/stoneRange.js'
import {run,face,arch,stack,pi,sides,brick,slate,iron} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'

// Minn, August 1908 POX0109270: four blank gables, then paired lit
// gables above the canted oriels. POX0070116 (1900–10) shows the lamps
// and POX0081749 (Shuffrey 1912) gives a later colour comparison.
// June 2022 Street View qjnqQ9ZMCcdw3Gvjy8T-TA northwards to
// F_0I_X9BvUk8tqSW-7Mpvw for sash patterns, returns and changes of plane.
const light='#ebe2cf',green='#243b32',wine='#5e312a',oak='#513225'
const painted=material('paint',light),sash={kind:'sash',lights:2,rows:2,trim:painted}
// The service wing at the market backs against both ranges.
export const turlBend=[[446.73,207.32],[445.4,202.66],[440.7,193.92]]
export const bendDepths=[7.7,12.54]
function house(line,no,depth,eaves,rise,tint,source,gables=0,frontDepth=facingDepth){
  const wall=material('render',tint),from=line.slice(0,2),to=line.slice(2)
  const site={from,to,id:'turl-street/'+no,period:1908,depth,eaves,wall,frontDepth,
    roof:{kind:gables?'cross-gabled':'pitched',rise,cover:slate},
    source:'OS 25-inch. Street View June 2022. '+source,
    inferred:'Wall finishes, roof depths, rear lights, shop cases and displays. Unknown tenants unsigned.'}
  const s=run(...line),{w}=s
  let f,rear
  if(gables){
    const model=building(s,{...site,width:w})
    s.box(0,eaves/2-.5,-depth/2,w,eaves+1,depth-2*facingDepth,wall)
    s.block(0,-depth/2,w,depth)
    f=model.elevation('front',s,{base:-1,skin:true})
    rear=model.elevation('yard',face(s,0,-depth,pi),{base:-1,skin:true})
    const span=w/gables,over=(no===14||no===10) ? .23 : 0
    for(let i=0;i<gables;i++){
      const x=span*(i+.5-gables/2)
      const attic=crossGable(f,'gable-'+i,{x,width:span,eaves,rise,depth:depth+over,
        wall,cover:slate,z:over,coping:no===10?tint:light})
      s.gable(x,eaves,-depth+.085,.17,rise,span,wall,pi/2)
      if(no!==10)attic.opening({...sash,id:'light',x:0,y:eaves+.825,width:1.22,height:.946})
      stack(f,x-span*.31,eaves+rise*.72,-depth*.66,2,brick)
    }
    if(over){
      f.upper=model.elevation('jetty',face(s,0,over),{base:6.39,skin:true})
      f.box(0,6.39,over/2,w,.174,over+.32,no===10?oak:light)
      for(const k of sides)f.box(k*(w/2-.068),(eaves+6.39)/2,over/2,.137,eaves-6.39,over,wall)
    }
  }else{
    // Keep the double gable at 14 square. Its inferred party carries
    // through the bend, narrowing the two yard bays of 13.
    const range=no===13?splayedShop(site,s,{end:1,along:turlBend[2]}):streetRange(site,s)
    f=range.front
    rear=range.rear
    stack(s,-w/2+.57,eaves+rise-.23,-depth/2,2,brick)
  }
  const count=Math.max(2,Math.round(rear.w/3.1))
  for(let i=0;i<count;i++){
    const x=rear.w*((i+.5)/count-.5)
    for(const [j,y] of [1.67,4.86,7.41].entries()){
      // The pitched service wing rises to the first-floor sills.
      if(j<2&&(no===13||no===14&&i===count-1))continue
      if(!i&&!j)rear.door({id:'entry',x,width:1.04,height:2.15})
      else rear.opening({...sash,id:'light-'+i+'-'+j,x,y,width:1.04,height:1.31})
    }
  }
  f.box(0,eaves-.065,f.upper ? .26 : .074,w,.154,.359,no===10?oak:light)
  f.cyl(no===14?0:w/2-.106,(eaves+3.76)/2,.346,.049,.049,eaves-3.76,iron,8)
  return f
}

function pair(f,y,width,height,lights=2,rows=2){
  for(const k of sides)f.opening({...sash,id:'sash-'+k+'-'+y,x:k*f.w*.231,y,width,height,lights,rows})
}

function rail(f,x,w,y,h){
  f=retain(f,'sash-guard')
  f.box(x,y,.208,w,.075,.514,iron)
  for(const k of sides)f.beam(x+k*.394*w,y-.22,-.029,x+k*.394*w,y,.354,.052,iron)
  f.box(x,y+h,.424,w,.046,.044,iron)
  for(const k of sides)f.box(x+k*w/2,y+h,.215,.043,.047,.44,iron)
  const n=Math.ceil(w/.2)
  for(let i=0;i<=n;i++)f.box(x+(i/n-.5)*w,y+h/2,.421,.026,h,.031,iron)
}

// No legible trade on these cases. Infer plain lidded boxes and
// parcels on display boards, without identifying their contents.
function unsignedCase(f,spec){
  const {x=0,width=f.w,entry}=spec
  const shelves=spec.style==='oak'?2:1
  f.shop({...spec,shelves})
  const g=retain(f,'case-stock')
  for(const k of entry?[-entry]:sides){
    const outside=x+k*(width/2-.31)
    const turn=spec.return==='bow'?.27:.18
    const inside=x+k*((entry?-width/2+.777:0)+.68+turn)
    const span=Math.abs(outside-inside),n=Math.max(1,Math.floor(span/.517))
    for(let j=0;j<shelves;j++)for(let i=0;i<n;i++){
      const u=inside+k*span*(i+.5)/n,w=Math.min(.455,span/n-.066)
      const paper=['#b99b74','#6c4838','#d1b994','#40504d']
      let y=.675
      for(let m=0;m<1+(i+j)%3;m++){
        const h=m?.115:.173,c=paper[(i+2*j+m)%4],v=y+j*.684
        g.box(u,v+h/2,.352,w,h,.303,c)
        g.box(u,v+h+.009,.352,w+.014,.018,.317,c)
        g.box(u,v+h*.57,.507,w*.32,.048,.009,'#dfceae')
        y+=h+.018
      }
    }
  }
}

export function southern(){
  const two=turlPlot(2,9.32,1.98,'#cba995',.656,'Return beside the Mitre.')
  pair(two,5.14,1.33,2.13,3,4)
  pair(two,7.96,1.34,1.628,3,4)
  unsignedCase(two.cases,{tint:green,entry:1,lights:3,return:'bow'})
  const three=turlPlot(3,9.95,3.57,'#dbd7c1',.614,'NHLE 1047096. Three lights below two sashes and a broad attic.')
  for(const i of [-1,0,1])three.opening({...sash,id:'first-'+i,x:2.25*i,y:5.13,width:1.254,height:2.069,rows:4})
  pair(three,8.19,1.442,2.11,2,4)
  unsignedCase(three.cases,{tint:oak,entry:0,lights:2,style:'oak',return:'splay'})
  for(const no of [4,5]){
    const f=turlPlot(no,9.834,2.59,no===4?'#e4dbca':'#c1a087',no===4?.413:.368,
      'Paired pediments, left round head, right square. Street View MDQ-1Y6lY3TqkK9QNEcvmQ.')
    pair(f,5.283,1.165,2.216)
    pair(f,8.245,1.129,1.872)
    for(const y of [6.72,6.87,9.58])f.box(0,y,.079,f.w,.099,.25,light)
    for(let i=-4;i<=4;i++)f.box(i*f.w*.107,9.595,.14,.16,.286,.207,light)
    if(no===5)rail(f,f.w*.231,1.332,4.084,.316)
    unsignedCase(f.cases,{tint:no===4?'#412e23':'#252e37',entry:no===4?-1:1,
      style:no===4?'oak':'iron',lights:no===4?2:1})
    if(no===5)f.cases.sign('5',f.cases.w/2-.781,3.256,.755,.387,.273,'#252e37',light)
  }
}

export function ducker(){
  const f=turlPlot(6,9.86,2.28,'#cad2ce',.352,
    'NHLE 1369437. POX0216809 (Peacock c.1911) shows number 6 by DUCKER & SON, beside 5, despite catalogue title. June 2022 Vk8hFOVoxpB1Fjno0YqZSQ.')
  for(const k of sides){
    const x=k*f.w/4
    for(const j of [-1,0,1])f.opening({...sash,id:'first-'+k+'-'+j,x:x+j*.817,y:5.027,width:j?.421:.97,height:2.208,lights:j?1:2})
    rail(f,x,2.34,3.861,.771)
    arch(f,x,6.424,1.18,.244,.156,.128,light)
    f.box(x,6.353,.121,2.47,.158,.323,light)
    const n=k<0?4:2
    for(let i=0;i<n;i++)f.opening({id:'fan-'+k+'-'+i,kind:'fan',x:x+(i+.5-n/2)*.631,y:8.258,width:.536,height:1.775,lights:1,rows:4})
  }
  f.box(0,7.062,.04,f.w,.113,.185,light)
  const cornice=retain(f,'ducker-cornice')
  for(let i=-13;i<=13;i++)cornice.box(i*.272,9.62,.114,.141,.204,.268,light)
  // POX0216809, p.219, taken a few years after the chosen date. The
  // number is repeated at both ends and stock is set out in three ranks.
  // Assume that the case and the kickboard lettering were already here.
  const cases=f.cases,w=cases.w/2,paint='#362521'
  cases.shop({id:'ducker',x:-w/2,width:w,tint:paint,name:'DUCKER & SON',font:'roman',
    number:6,entry:1,trade:'boots',shelves:3,lights:1,spacing:.416})
  // Rebate for price tickets on the forward edge of the bottom shelf.
  cases.box(-w+.235+(w-1.776)/2,.672,.546,w-1.846,.023,.05,'#a38657')
  cases.sign('FOOTBALL    BOATING    TENNIS',-w+.235+(w-1.776)/2,.332,.659,w-1.88,.132,paint,light)
  unsignedCase(cases,{id:'north',x:w/2,width:w,tint:green,entry:1,lights:2,return:'bow'})
  const arm=retain(f,'gas-bracket')
  arm.box(0,6.913,.026,.149,.786,.156,iron)
  arm.beam(0,7.203,0,0,7.203,1.061,.047,iron)
  arm.beam(0,6.568,0,0,7.203,.986,.045,iron)
  arm.cyl(0,6.834,1.014,.226,.134,.433,{gas:'#f7deab'},8)
  arm.cyl(0,7.101,1.014,.079,.287,.177,iron,8)
}

export function maidenhead(){
  const row=house([452.62,227.24,450.61,220.5],8,7.27,8.62,1.79,'#ded5bd','NHLE 1049042, Street View NaPEH2nhggIq7H-u4WX9Kg.')
  for(const k of sides){
    const x=k*row.w/4
    row.shop({id:'case-'+k,x,width:row.w/2,entry:k,tint:k>0?oak:green})
    row.opening({...sash,id:'first-'+k,x,y:4.968,width:k<0?1.744:1.173,height:2.006,lights:k<0?3:2})
    row.opening({...sash,id:'second-'+k,x,y:7.465,width:1.457,height:1.321,lights:3,rows:3})
  }
  const f=house([450.61,220.5,446.73,207.32],10,7.24,8.743,2.218,'#dfd5bf',
    'POX0109270, POX0070116. Oxford History The Turl, Nos. 11–12 closed 1911. Hotel division inferred.',4)
  const {w}=f
  for(let i=0;i<4;i++){
    const x=(i-1.5)*w/4
    f.opening({...sash,id:'lower-'+i,x,y:5.026,width:i<2?1.312:2.252,height:2.015,lights:i<2?2:4,rows:4})
    f.upper.opening({...sash,id:'upper-'+i,x,y:7.561,width:1.958,height:1.602,lights:4,rows:4})
  }
  f.shop({id:'south',x:-w*.375,width:w*.25,tint:oak,entry:-1})
  f.shop({id:'inn',x:w*.125,width:w*.75,tint:wine,trade:'pub',name:'MAIDENHEAD HOTEL',entry:0,lights:4})
  for(const k of sides){
    const x=w*.125+k*2.26
    f.beam(x,4.09,0,x,4.09,.89,.066,iron)
    f.cyl(x,3.742,.856,.201,.152,.534,{gas:'#f8dba1'},6)
    f.cyl(x,4.06,.856,.08,.253,.158,iron,6)
    f.cyl(x,3.436,.856,.13,.17,.112,iron,6)
  }
}

export function hedderly(){
  const next=house([...turlBend[0],...turlBend[1]],13,bendDepths[0],8.68,1.63,'#bc8470','POX0109270, two sash axes and parapet.')
  next.shop({entry:1,arched:true,tint:green,lights:4})
  pair(next,5.12,1.127,1.987)
  pair(next,7.587,1.073,1.44,3,4)
  next.box(0,8.975,0,next.w,.791,.31,'#bc8470')
  next.box(0,9.381,0,next.w,.085,.402,slate)

  const f=house([...turlBend[1],...turlBend[2]],14,bendDepths[1],9.106,2.791,'#dcd8c5',
    'POX0109270. Oxford History, Hedderly at 14 Turl Street, Wilkinson & Moore 1881, Kelly’s 1899 and census 1901.',2)
  f.shop({name:'W. HEDDERLY',tint:'#28312e',entry:0,lights:1,trade:'cigars',arched:true})
  for(const k of sides){
    const x=k*f.w*.25
    f.bay({id:'oriel-'+k,x,width:2.814,frontWidth:1.555,projection:.548,lights:1,columns:3,
      returnColumns:2,rows:4,y:4.973,height:1.992,base:3.756,top:6.147,trim:light,surround:'#78634a'})
    for(const j of sides)f.upper.opening({...sash,id:'pair-'+k+'-'+j,x:x+j*.651,y:7.697,width:1.139,height:1.898,rows:4})
  }
}

export function turlShops(){
  southern()
  ducker()
  yardMouth()
  maidenhead()
  hedderly()
}
