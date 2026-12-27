import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facade,facingDepth} from '../../core/facade.js'
import {face,pitch,sides,pi,trim,cream,slate,iron,brick,stack,gradedSill} from '../../architecture/range.js'

// Park Town c.1910. OS 25-inch (northward), 11 + 11 front doors on
// the oval, two runs of eight separated by the dated arch in the east.
// March 2026 views at (240.48,-1323.25), (251,-1279.30), (368.69,-1348.46).
// A deep square recess cuts right down through the rustication. The yellow
// brick Terrace has a shorter upper floor and a plain low area wall.
// Fanlight divisions, cellar sills and stair lengths estimated. No.16 HIA
// p.10 for the plainer brick back. Rear additions stay on the survey.
const freestone=material('ashlar','#d4c3a1'),stock=material('brick','#c3ae82')
const common=material('brick','#a76b52'),pale='#eadcc0',lining='#e5dbc4'

function steps(f,x,east){
  const width=east?1.34:1.52,head=east?3.84:4.03
  const sill=east?.855:1.026,landing=.56,z=-1.26
  const y=gradedSill(f,x,width,.01,1.074)
  const n=Math.max(2,Math.round((sill-y)/.171)),rise=(sill-y)/n,going=1.774/n
  f.aperture({x,width,base:-.38,top:head})
  const porch=f.elevation('porch',face(f,x,z),{base:-.38,top:head,width,wall:lining,skin:true})
  porch.door({id:'entrance',sill,width:1.055,height:2.255,fanlight:'square',
    fanHeight:.415,paint:east?'#3b4a4c':'#342d29',trim:lining})
  porch.box(0,sill-.148,landing/2,width,.273,landing+.02,trim)
  for(const k of sides){
    f.box(x+k*(width/2-.013),head/2,z/2,.034,head,-z+.02,lining)
    if(east)f.box(x+k*(width/2+.076),head/2,.073,.158,head,.159,lining)
  }
  f.box(x,head-.021,z/2,width,.049,-z+.02,lining)
  if(east)f.box(x,head+.114,.064,width+.32,.23,.166,lining)
  // Build from the landing down so that the bottom riser, not a tall
  // projecting cheek, meets the area paving.
  for(let i=0;i<n;i++){
    const h=sill-(i+1)*rise,at=z+landing+(i+.5)*going
    f.box(x,(h-1.194)/2,at,width,h+1.086,going,freestone)
    f.box(x,h-.033,at+.018,width+.03,.066,going+.047,trim)
  }
}

function opening(f,id,x,y,w,h,lights=1,rows=2){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights,rows,trim:lining,sill:false})
}

function front(f,w,h,east,rail,mitres){
  const x=-w*.28,win=w*.166
  const rustication=material('ashlar',east?'#b6a589':'#b58e62')
  steps(f,x,east)
  // The lower triplet has narrow side boxes of a single pane per sash.
  const lower=east?2.58:2.724,scale=east?.835:1
  for(const j of [-1,0,1]){
    opening(f,'parlour-'+(j+1),win+j*.979*scale,lower,(j?.611:1.181)*scale,2.04,j?1:2)
    if(j){
      const u=win+j*.634*scale
      f.box(u,lower,.053,.118*scale,2.086,.175,lining)
      for(const s of sides)f.box(u,lower+s*.966,.085,.158*scale,.092,.202,pale)
    }
  }
  f.box(win,lower-1.085,.075,2.87*scale,.131,.283,pale)
  f.opening({id:'cellar',kind:'fixed',x:win,y:.302,width:2.31*scale,
    height:.824,lights:4,rows:2,trim:lining,sill:false})
  for(let j=-6;j<=6;j++)f.box(win+j*.168*scale,.293,.08,.032,.83,.04,iron)
  f.box(win,.773,.039,2.458*scale,.112,.192,trim)
  const line=(y,height,depth,colour)=>{
    const rise=height/2,reach=depth-.012
    f.moulding({y,colour,mitres,profile:[[0,-rise],[reach,-rise],[reach,rise-.024],[reach-.023,rise],[0,rise]]})
  }
  line(.986,.113,.174,trim)
  for(let i=0;i<11;i++)line(1.21+i*.301,.275,.108,rustication)
  line(4.51,.147,.223,pale)
  line(4.693,.108,.283,trim)
  for(const k of sides){
    const u=k*w*.226
    for(const [level,y,width,height] of [
      ['middle',6.14,east?1.136:1.294,2.287],
      ['upper',east?9.75:9.54,east?1.145:1.206,east?1.117:1.96]
    ]){
      const top=y+height/2,bottom=y-height/2
      opening(f,level+k,u,y,width,height,1,level==='middle'?3:2)
      for(const s of sides){
        f.box(u+s*(width/2+.068),y,.051,.146,height+.094,.151,freestone)
        if(!east){
          const a=u+s*(width/2-.101)
          f.box(a,bottom-.235,.121,.173,.26,.231,trim)
          f.box(a,bottom-.143,.158,.222,.1,.309,pale)
        }
      }
      f.box(u,top+.087,.033,width+.286,.186,.149,freestone)
      f.box(u,bottom-.067,.082,width+.393,.128,.292,trim)
      if(!east)f.box(u,top+.206,.091,width+.431,.079,.285,pale)
    }
  }
  if(!east){
    line(8.309,.107,.197,trim)
    f.box(0,h+.233,.024,w+.018,.48,.304,freestone)
    f.box(0,h+.538,.036,w+.035,.176,.432,pale)
    const n=Math.round(w/.213)
    for(let j=0;j<n;j++)f.box(((j+.5)/n-.5)*w,h-.292,.128,.109,.128,.179,trim)
  }
  const z=2.244
  for(const [u,v] of [[-w/2-mitres[0]*z,x-.884],[x+.884,w/2+mitres[1]*z]]){
    if(v-u<.126)continue
    if(!east)rail(f,(u+v)/2,z,v-u,1.203)
    else{
      f.box((u+v)/2,.025,z,v-u,.852,.374,'#b8956c')
      f.box((u+v)/2,.492,z,v-u+.016,.125,.411,trim)
    }
  }
  line(h-.136,.155,.354,pale)
  const pipe=-w/2+.094
  f.cyl(pipe,h*.495,.213,.053,.058,h+.11,iron,8)
  for(const y of [1.2,4.34,7.88,h-.382])f.cyl(pipe,y,.213,.071,.071,.078,iron,8)
  f.box(pipe,h-.316,.212,.214,.27,.203,iron)
}

export function crescentHouse(f,name,east,left,right,rail,stair,outshot){
  const w=f.w,d=east?10.17:10.04,h=east?10.82:11.53,rise=east?1.65:2.03
  const wall=east?stock:freestone,rear=east?stock:common
  const model=building(f,{id:'park-town/'+name,width:w,eaves:h,depth:d,wall,
    roof:{cover:slate,rise},period:'1910',source:'OS 25-inch, 16 Park Town HIA pp.7–10',
    inferred:'Recess depth, door paint, kitchen lights and rear window divisions'})
  const depth=1.26+facingDepth
  // Intersect consecutive party bisectors with the back wall. Three
  // overlapping steps close the hidden core without widening the street face.
  const delta=(right-left)/2,extra=left+right,span=w+extra
  f.footprint(0,-d/2,w,d)
  const hall=-w*.28,entryWidth=east?1.34:1.52
  f.obstacle(0,-(d+1.26)/2,w,d-1.26)
  for(const [u,v] of [[-w/2,hall-entryWidth/2],[hall+entryWidth/2,w/2]])f.obstacle((u+v)/2,-.63,v-u,1.26)
  for(const [a,b] of [[depth,3.5],[3.5,7],[7,d-facingDepth]]){
    f.box(delta*b/d,(h-1.42)/2,-(a+b)/2,w+extra*b/d,h+1.42,b-a,rear)
  }
  f.cut=facade(f,w,h,-1.42,wall,depth)
  const street=model.elevation('front',f,{base:-1.42})
  pitch(f,delta/2,h,-d/2,Math.max(w,span),d,rise,slate,rear)
  front(street,w,h,east,rail,[-left/d,-right/d])
  const back=model.elevation('rear',face(f,delta,-d,pi),{width:span,base:-1.42,wall:rear,skin:true})
  for(const a of sides)for(const [j,y] of [2.72,6.197,9.51].entries()){
    if((stair&&a===1)||(a===outshot&&j===0))continue
    const u=a*w*.219
    opening(back,'room-'+j+'-'+a,u,y,1.226,1.793,2,4)
    back.box(u,y+1.038,.049,1.47,.18,.128,'#8d513b')
    back.box(u,y-.955,.061,1.423,.113,.181,trim)
  }
  back.cyl(-span/2+.182,h/2-.11,.111,.065,.082,h+.33,iron,8)
  back.box(0,h-.086,.159,span+.063,.148,.228,iron)
  for(const k of sides)if((k===1?right:left)===0){
    const end=face(f,k*w/2,-d*.5,k*pi/2)
    for(const y of [.52,4.54,h-.17])end.box(0,y,.048,d,.149,.204,cream)
    end.cyl(d*.391,5.45,.136,.063,.071,11.713,iron,7)
  }
  stack(f,w*.424,h+2.161,-d*.49,3,brick)
  return {model,back}
}
