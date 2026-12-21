import * as T from 'three'
import {ivy} from '../../landscape/shoots.js'
import {material} from '../../architecture/materials.js'
import {hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {face,stack,slate,iron,sides,brick,arch} from '../../architecture/range.js'
import {shopOverPassage} from './broadPassage.js'

// OS 25-inch street line. Oxford History, Broad Street north 48–51:
// aerial_blackwells.jpg and blackwells_shoredup.jpg distinguish the
// shuttered left half from the two houses lost in 1936. Blackwell took
// No. 51 in 1887, but did not take Chaundy's until 1919.
// Street View p-NB6fhiNSZft9CpDpxZAQ (April 2026), looking NNW, and
// the EA surface section N206474.5 for the surviving pair only.
const chalk='#e8e1ce',plaster=material('render','#dfd4b9')
const blue='#1d3240',sash={kind:'sash',lights:3,rows:4,trim:material('paint',chalk)}
// Shared bearing through the shops keeps the two sides of Bliss Court parallel.
const pub=[465.16,31.82],books=[469.35,30.96],court=[479.21,28.38],end=[490.24,25.49]
function premises(no,from,to,wall,depth,eaves,rise,source,inferred){
  return {id:'broad-street/'+no,period:1905,from,to,depth,eaves,wall,
    roof:{kind:no==='50-51'?'hipped':'pitched',rise,cover:slate},
    source:'Oxford History, Broad Street north '+no+', occupier tables. '+source,
    inferred:inferred+' Heights, rear windows, colours, lettering and stock estimated.'}
}

// The 1936 shoring photograph shows full-height louvres inside slim
// frames. Street View at 356° resolves about 30 blades per upper leaf.
// Filter the fine slats as one repeating bevel so their narrow edges
// do not flash across the street. Stiles and rails project in relief.
function shutterFaces(){
  const pixels=new Uint8Array(8*4)
  for(const [i,shade] of [.18,.4,.57,.72,.94,1,1,.12].entries())
    pixels.set([255*shade,255*shade,255*shade,255],i*4)
  const map=new T.DataTexture(pixels,1,8)
  map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return new T.MeshLambertMaterial({color:'#31504a',map})
}
const leaf='#203833',louvres=shutterFaces()
function shutters(f,x,y,h,panels){
  const w=.491,inside=w/2-.031
  const count=Math.round((h-.09)/.062)
  for(const k of sides){
    const u=x+k*.856
    f.box(u,y,.057,w,h,.073,'#131f20')
    for(const side of sides){
      f.box(u+side*(w/2-.017),y,.11,.034,h,.056,leaf)
      f.box(u,y+side*(h/2-.024),.11,w-.06,.048,.056,leaf)
    }
    const l=u-inside,r=u+inside,b=y-h/2+.046,t=y+h/2-.046
    const i=panels.vertices.length/3
    panels.vertices.push(l,b,.108,r,b,.108,r,t,.108,l,t,.108)
    panels.uv.push(0,0,1,0,1,count,0,count)
    panels.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
}

function bookseller(){
  const h=10.21,panels={vertices:[],uv:[],indices:[]}
  const {front:f,rear}=hippedRange(premises('50-51',books,court,plaster,9.1,h,3.44,
    'Aerial before 1936 and 1936 shoring photograph. Surviving upper windows, quoins and shutters in April 2026 Street View.',
    'Outer entrances and divided cases based on the aerial.'))
  f.shop({name:'B. H. BLACKWELL',entry:'both',number:'50–51',tint:blue,trade:'books',lights:4,spacing:.65})
  for(const [i,x] of [-3.41,-1.14,1.14,3.41].entries()){
    for(const [j,y] of [5.43,8.69].entries()){
      const id='light-'+i+'-'+j,height=j?1.84:2.12
      f.opening({...sash,id,x,y,width:1.19,height})
      rear.opening({...sash,id,x:-x,y,width:1.1,height:height*.85})
      if(!j){
        f.box(x,6.65,.108,1.59,.121,.328,chalk)
        f.box(x,6.74,.126,1.7,.067,.391,'#b6ab91')
      }
      shutters(f,x,y,height,panels)
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(panels.vertices,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(panels.uv,2))
  shape.setIndex(panels.indices)
  shape.computeVertexNormals()
  f.add(new T.Mesh(shape,louvres))
  for(const k of sides){
    for(let i=0;i<14;i++){
      const w=i%2?.45:.59
      f.box(k*(f.w-w)/2,3.94+i*.428,.032,w,.396,.113,chalk)
    }
    const d=crossGable(f,'attic-'+k,{x:k*2.04,width:1.73,eaves:11.52,rise:.708,base:h,
      z:-.06,depth:2.62,wall:plaster,cover:slate,coping:chalk})
    d.opening({...sash,id:'attic',x:0,y:10.934,width:1.24,height:1.065,rows:3})
    d.box(0,11.526,.074,1.81,.115,.264,chalk)
    for(const side of sides)d.box(side*.794,10.906,-1.22,.148,1.414,2.5,plaster)
  }
  for(const [y,d] of [[9.91,.328],[10.068,.487],[10.21,.649]])f.box(0,y,.11,f.w+.22,.13,d,chalk)
  stack(f,.48,13.15,-4.71,3,brick)
}

// The front was rebuilt in 1951. Keep the low public bar, decreasing
// lights and plain parapet as a reconstruction, without later signage.
function whiteHorse(){
  const wall=material('render','#dec39e'),oak='#432e24'
  const {front:f,rear}=streetRange(premises('52',pub,books,wall,9,9.19,1.47,
    'Jessie Harper, 1901–08. Oxford History 52_whitehorse_2022.jpg, pre-1936 aerial at 48–51.',
    'Oriel, public bar joinery and upper divisions extrapolated from the rebuilt front.'))
  const {box,w}=f
  f.door({id:'bar',x:-1.313,width:.928,sill:.05,height:2.11,kind:'glazed',paint:oak,trim:oak})
  const bar=material('paint',oak)
  for(const [x,width,lights] of [[-.484,.532,2],[.463,1.175,4],[1.412,.532,2]])
    f.opening({id:'bar-'+x,kind:'fixed',x,y:1.507,width,height:1.305,rows:4,lights,trim:bar,sill:false})
  box(.453,.37,.025,2.521,.827,.134,material('ashlar','#b9a486'))
  for(const x of [-.812,-.166,1.094,1.739])box(x,1.499,.048,.097,1.519,.149,oak)
  for(const k of sides)box(k*(w/2-.2),1.152,.056,.228,2.49,.219,oak)
  box(.453,.796,.072,2.63,.11,.21,oak)
  box(0,2.274,.05,w,.176,.38,oak)
  box(0,2.395,.09,w+.09,.086,.522,'#605749')
  f.sign('WHITE HORSE',0,2.724,.087,3.345,.539,'#6e312b',chalk)
  f.bay({id:'oriel',width:2.19,frontWidth:1.084,projection:.4,lights:1,columns:3,returnColumns:2,
    rows:4,y:3.954,height:1.543,base:3.024,top:4.887,surround:chalk,trim:chalk})
  arch(f,0,4.164,.457,.47,.432,.044,chalk)
  for(const k of sides)f.beam(0,4.17,.432,k*.28,4.52,.432,.022,chalk)
  for(const k of [-1,0,1])f.opening({...sash,id:'second-'+k,x:k*.77,y:6.25,width:k?.436:.943,height:1.546,lights:k?1:3})
  f.opening({...sash,id:'attic',x:0,y:8.408,width:.942,height:1.094,rows:3})
  for(const [i,y] of [3.95,6.25,8.4].entries())
    rear.opening({...sash,id:'yard-'+i,x:0,y,width:1.17,height:i===2?1.06:1.56})
  box(0,9.34,0,w,.557,.38,wall)
  box(0,9.624,0,w,.092,.431,'#84735f')
  box(0,9.081,.101,w,.126,.346,'#b9a88c')
  f.cyl(-1.93,5.743,.163,.049,.049,6.621,'#887760',8)
  stack(f,1.33,10.567,-4.53,2,brick)
}

// The aerial shows only two first-floor windows across both premises,
// each with a relieving arch, and two low dormers behind one parapet.
// In Sue Chaundy's detail the iron guard has diagonal lattices and
// the signboard bridges the brickwork above the French window.
function blissCourt(){
  const gap=1.57,wall=material('brick','#966047')
  const {front:f,rear,model,shopFace,centre}=shopOverPassage(premises('48-49',court,end,wall,10,9.864,2.48,
    'Oxford History 48–51, Sue Chaundy photographs 49_chaundy.jpg, aerial_blackwells.jpg and blackwells_shoredup.jpg.',
    'London’s case, court length and shop division inferred. Date of the picture-shop board uncertain.'),gap)
  const {w,box}=f
  const prints=4.785,post=shopFace.w-prints
  shopFace.shop({id:'chaundy',x:-post/2,width:prints,entry:1,name:'CHAUNDY',number:49,trade:'prints',tint:'#36332c',lights:4})
  shopFace.shop({id:'london',x:prints/2,width:post,entry:-1,name:'W. B. LONDON',number:48,trade:'paper',tint:'#572e25'})
  f.sign('BLISS COURT',centre,3.348,.076,1.46,.226,chalk,iron)
  box(0,10.23,0,w,.85,.33,wall)
  box(0,10.694,0,w,.091,.409,'#a5957c')
  for(const k of sides){
    const x=k*2.811
    f.opening({...sash,id:'lower-'+k,x,y:4.935,width:1.562,height:2.202,lights:2,rows:3})
    arch(f,x,6.087,.82,.523,.063,.177,'#774634')
    f.opening({...sash,id:'upper-'+k,x,y:8.389,width:1.591,height:2.018})
    for(let i=-3;i<=3;i++)box(x+i*.256,9.565,.037,.228,.28,.106,'#bc9271',0,-i*.046)
    for(const [j,y] of [4.93,8.39].entries())rear.opening({...sash,id:'rear-'+j+'-'+k,x,y,width:1.374,height:1.84})
    const d=model.elevation('dormer-'+k,face(f,x,-1.09),{width:1.92,base:10.19,top:11.49,skin:true})
    d.opening({...sash,id:'attic',x:0,y:10.881,width:1.546,height:.968,rows:2})
    box(x,10.89,-2.45,1.92,1.204,2.4,wall)
    box(x,11.53,-2.422,2.051,.133,2.913,slate,0,0,.08)
  }
  stack(f,0,12.41,-4.852,3,brick)
  const a=-2.811
  box(a,3.806,.237,2.26,.114,.592,iron)
  box(a,4.647,.506,2.232,.06,.076,iron)
  for(const k of sides){
    box(a+k*1.086,4.65,.237,.061,.06,.551,iron)
    box(a+k*1.086,4.222,.51,.059,.93,.057,iron)
    for(let i=-3;i<=3;i++)f.beam(a+i*.307+k*.15,3.86,.51,a+i*.307-k*.15,4.62,.51,.026,iron)
  }
  f.sign('Ye Olde Picture Shoppe',a,6.953,.143,3.962,.574,'#3c3027',chalk)
  ivy(f,[[a-1.47,5.952,.045,.435,.38],[a+1.72,5.098,.045,.414,.549]])
}

export function blackwells(){
  whiteHorse()
  bookseller()
  blissCourt()
}
