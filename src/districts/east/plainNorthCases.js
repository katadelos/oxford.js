import {retain} from '../../core/placement.js'
import {caseMoulding} from '../../architecture/shopJoinery.js'
import {doorway} from '../../architecture/door.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {material} from '../../architecture/materials.js'
import {produce,roast,links} from '../../architecture/foodDisplay.js'
import {goods} from '../../architecture/shopStock.js'
import {beerEngine,tankard} from '../../architecture/innFittings.js'
import {bottle} from '../../architecture/barStock.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {archBand,stockSection} from '../../architecture/geometry/stock.js'
import {face,gradedSill,iron,pi,sides,gilt} from '../../architecture/range.js'

// The Plain, c.1900. Donald Insall, Waynflete (2024), 2.23–24 for the
// light and dark cases on the bend. The closer views in 2.30, 2.40–42
// and 2.44 give the turns into the doorways, the narrow fascias and the
// stallboards at 9–13. The sections, finishes and stock are reconstructions.
const brass=material('brass','#ba9250'),oak=material('wood','#795238')
const lead=material('lead','#615f57'),shadow=material('paint','#31271f')
const sill=stockSection('plain/water-drip',[[-.5,-.5],[.22,-.5],[.25,-.42],[.32,-.42],
  [.34,-.5],[.47,-.5],[.5,-.42],[.5,.12],[.37,.34],[-.43,.5],[-.5,.5]])
const cap=stockSection('plain/cornice',[[-.5,-.5],[.06,-.5],[.06,-.43],[.13,-.43],
  [.16,-.36],[.16,-.31],[.11,-.24],[.11,-.19],[.19,-.18],[.21,-.04],
  [.24,.04],[.29,.105],[.39,.136],[.41,.22],[.47,.22],[.5,.27],[.5,.5],[-.5,.5]])
const scroll=stockSection('plain/console',[[-.5,-.5],[-.22,-.5],[-.18,-.42],[-.19,-.34],
  [-.235,-.30],[-.21,-.24],[-.105,-.18],[.18,-.061],[.37,.014],[.46,.08],
  [.5,.165],[.482,.231],[.37,.287],[.24,.304],[.16,.306],[.16,.5],[-.5,.5]])

export function hood(f,x,y,w,c){
  f.box(x,y+.031,.042,w+.21,.062,.119,c)
  f.box(x,y+.113,.087,w+.306,.102,.214,cap(c))
  f.box(x,y+.177,.087,w+.333,.026,.235,sill(lead))
}

// Low upright pianoforte below the great clear plates at Rembridge's.
// The white notes set out the sharps in groups of two and three.
function pianoforte(f,x,y,z){
  const walnut=material('wood','#573426'),keys=material('paint','#e7dbc6')
  f.box(x,y+.577,z-.224,1.41,1.154,.355,walnut)
  for(const k of sides){
    f.box(x+k*.668,y+.33,z+.198,.079,.66,.081,walnut)
    f.box(x+k*.662,y+.061,z-.056,.095,.122,.641,walnut)
    f.box(x+k*.068,y+.074,z+.028,.034,.021,.147,brass)
    f.box(x+k*.341,y+.956,z-.032,.606,.299,.046,oak)
  }
  for(const level of [.659,1.171])f.box(x,y+level,z-.112,1.454,.048,.621,walnut)
  for(let i=0;i<52;i++){
    const u=x+(i-25.5)*.0235
    f.box(u,y+.698,z+.092,.0222,.03,.229,keys)
    if(![1,4].includes(i%7)&&i<51)f.box(u+.01175,y+.725,z+.044,.013,.024,.127,iron)
  }
  f.box(x,y+.763,z+.042,.62,.044,.117,walnut)
  for(const k of sides){
    f.box(x+k*.128,y+.945,z+.024,.256,.32,.023,keys)
    tradePrint(f,'music',x+k*.128,y+.945,z+.037,.247,.304,k+1)
  }
}

// Inferred fittings of the two butchers either side of the Half Moon.
// Slab and bullnose are one section, below a removable iron hanging bar.
function butchery(f,x,width,y,z,pork){
  const marble=material('ashlar','#dcceb6')
  f.box(x,y+.04,z-.311,width,.08,.614,sill(marble))
  const n=Math.max(1,Math.floor(width/.387))
  for(let i=0;i<n;i++)roast(f,x+width*((i+.5)/n-.5),y+.08,z-.212,i)
  const rail=y+1.244
  f.cyl(x,rail,z-.326,.019,.019,width,iron,12,pi/2)
  for(const k of sides){
    const u=x+k*(width/2-.047)
    f.box(u,rail,z-.473,.042,.046,.311,iron)
    f.beam(u,rail-.227,z-.627,u,rail,z-.345,.027,iron)
  }
  for(let i=0;i<n;i++){
    const u=x+width*((i+.5)/n-.5),v=z-.326
    const cheek=face(f,u,v,pi/2)
    archBand(cheek,0,rail,.033,.032,.032,.009,iron)
    cheek.box(-.032,rail-.056,.033,.009,.112,.009,iron)
    archBand(cheek,0,rail-.111,.033,.032,-.032,.009,iron)
    if(!pork||i%2)continue
    for(const k of sides)for(let j=0;j<3;j++){
      const h=rail-.227-j*.174
      f.ball(u-.031,h,v+k*.062,.044,.087,.041,'#bd8059')
      f.box(u-.031,h+.086,v+k*.062,.009,.027,.009,'#d3be8e')
    }
    archBand(cheek,0,rail-.148,.031,.062,.039,.025,'#bd8059')
  }
  if(pork&&width>.743){
    f.box(x,y+.279,z-.5,.738,.086,.287,marble)
    f.box(x,y+.178,z-.5,.696,.177,.273,marble)
    links(f,x,y+.322,z-.488)
  }
}

function display(f,left,right,z,base,trade,offset=0){
  const span=right-left,x=(left+right)/2
  if(span<.37)return
  if(trade==='pork'||trade==='butcher')return butchery(f,x,span,base,z,trade==='pork')
  if(trade==='music'&&span>1.58){
    pianoforte(f,x,base,z-.287)
    if(span>2.691)for(const k of sides){
      const u=x+k*(span+1.44)/4
      const board=face(f,u,z-.629)
      for(const j of sides)board.box(.264*j,base+.572,.118,.047,1.141,.068,oak)
      for(let i=0;i<3;i++){
        board.box(0,base+.519*i,.312,.601,.037,.414,oak)
        goods(board,0,base+.519*i+.0185,(k+1)*2+i,0,{trade:'music'})
      }
    }
    return
  }
  if(trade==='frames'){
    const n=Math.max(1,Math.floor(span/.65))
    for(let i=0;i<n;i++){
      const u=left+span*(i+.5)/n
      for(let j=0;j<2;j++){
        const b=base+.824*j,a=Math.min(.61,span/n-.043),h=i%2?.766:.629
        const g=face(f,u,z-.212-.284*j)
        for(const k of sides){
          g.box(k*a/2,b+h/2,0,.047,h,.052,brass)
          g.box(0,b+(k+1)*h/2,0,a+.047,.047,.052,brass)
          g.box(k*(a/2-.029),b+h/2,.02,.009,h-.055,.012,oak)
          g.box(0,b+h/2+k*(h/2-.029),.02,a-.055,.009,.012,oak)
        }
        if(j)g.beam(0,b+h,0,0,2.614,0,.009,iron)
      }
    }
    return
  }
  const rows=trade==='boots'||trade==='iron'?3:trade==='music'||trade==='chair'?1:2
  const n=Math.max(1,Math.floor(span/(trade==='boots'?.441:trade==='fruit'?.51:.579)))
  const stock=face(f,0,z-.649)
  for(let j=0;j<rows;j++){
    const y=base+j*(rows===3?.49:.67)
    if(j){
      stock.box(x,y-.019,.301,span,.038,.522,oak)
      stock.box(x,y-.014,.562,span,.013,.009,brass)
      for(const k of sides){
        stock.box(x+k*(span/2-.06),y-.168,.055,.026,.31,.027,iron)
        stock.beam(x+k*(span/2-.06),y-.277,.055,x+k*(span/2-.06),y-.039,.409,.019,iron)
      }
    }
    for(let i=0;i<n;i++){
      const u=left+span*(i+.5)/n
      if(trade==='fruit')produce(stock,u,y,.318,i+offset,!!j,['#ac4c34','#c88943','#95a451'][(i+j)%3])
      else goods(stock,u,y,i+offset,j,{trade:trade==='bread'&&j?'confectioner':trade,spacing:span/n,shelves:rows})
    }
  }
}

// The timber follows the plan of the glass from the door jamb out to the
// corner, along the street and back to the end pier. Turn the brass rule,
// drip and transom on that same line. Dimensions in the section are metres.
function window(f,path,{paint,bars,base,head,fan,arch,trade,shoes,offset}){
  const [a,b]=path.slice(1,3),span=b[0]-a[0],centre=(a[0]+b[0])/2,z=a[1]
  if(span<=0)return
  const mould=caseMoulding(f)
  const line=(h,shape,c=paint)=>mould(c,path,shape.map(([dy,d])=>[h+dy,d]))
  line(.2,[[-.23,.033],[-.042,.033],[-.036,.042],[-.013,.042],[0,.015]])
  line(base,[[-.111,.011],[-.108,.038],[-.098,.04],[-.096,.044],[-.09,.046],
    [-.082,.046],[-.076,.04],[-.071,.045],[-.065,.063],[-.064,.071],[-.057,.076],
    [-.031,.076],[-.019,.066],[.004,.018],[.016,.015],[.02,.009],[.02,-.007]])
  line(base,[[-.054,.077],[-.048,.078],[-.045,.077]],brass)
  line(head,[[-.071,.003],[-.068,.023],[-.049,.033],[-.039,.033],[-.037,.052],[.002,.052]])
  if(fan)line(head-fan,[[-.047,0],[-.045,.014],[-.038,.033],[-.03,.036],
    [-.026,.033],[-.022,.038],[.021,.038],[.031,.03],[.039,.004]])
  const backing=z-.882
  f.box(centre,(head+base)/2,backing,span,head-base,.041,shadow)
  f.box(centre,base-.041,z-.444,span,.083,.883,oak)
  const top=fan?head-fan:head-.035
  // POX0626470, postmarked March 1906. The two blinds are pulled
  // to different depths. Keep the keyboard visible below the hems.
  if(trade==='music'){
    const paper=material('paint','#cfc6a6')
    for(let j=1;j<=2;j++){
      const w=span/bars,u=a[0]+w*(j+.5),hem=base+(j===1?1.381:1.287)
      f.box(u,(top+hem)/2,z-.055,w-.063,top-hem,.009,paper)
      f.box(u,hem,z-.055,w-.044,.024,.026,oak)
      f.box(u+w*.463,top-.258,z-.051,.006,.513,.006,paper)
    }
  }
  for(let j=1;j<path.length;j++){
    const [l,d]=path[j-1],[r,e]=path[j],length=Math.hypot(r-l,e-d)
    const side=face(f,(l+r)/2,(e+d)/2,Math.atan2(d-e,r-l))
    const n=j===2?bars:1
    clearPane(face(side,0,.13),0,(base+head)/2,length,head-base)
    side.box(0,(base-.24)/2,-.024,length,base+.24,.047,paint)
    for(let i=0;i<n;i++){
      const w=length/n,u=w*((1-n)/2+i)
      if(w>.208&&base>.374){
        const h=base-.361
        side.box(u,.214+h/2,.006,w-.083,h,.016,paint)
        for(const k of sides){
          side.box(u+k*(w/2-.035),.214+h/2,.015,.018,h+.024,.024,paint)
          side.box(u,.214+(k+1)*h/2,.015,w-.052,.02,.026,paint)
        }
      }
      // A chamfered glazing bar and two planted beads close the rebate.
      const x=u-w/2,h=head-base,y=base+h/2
      side.box(x,y,.001,.037,h,.06,paint)
      for(const k of sides)side.box(x+k*.021,y,.009,.008,h,.016,paint)
      side.box(x,y,.033,.021,h,.008,shoes?brass:paint)
      if(arch==='round'){
        const rise=Math.min(.497,w*.489)
        archBand(side,u,top-rise-.012,.023,w/2,rise,.061,paint)
        for(const k of sides)side.box(u+k*(w/2-.024),top-rise-.038,.023,.101,.093,.111,cap(paint))
      }else if(arch&&j===2){
        const rise=Math.min(.292,w*.26)
        archBand(side,u,top-rise-.022,.023,w/2,rise,.042,paint)
        for(const k of sides)side.beam(u+k*(w/2-.011),top-.197,.015,u+k*(w/2-.167),top-.02,.015,.03,paint)
      }
    }
  }
  display(f,a[0]+.06,b[0]-.06,z,base,trade,offset)
  f.obstacle(centre,z/2,span,z)
}

function pier(f,x,h,z,paint,width,bracket){
  f.box(x,h/2-.158,z/2-.333,width,h+.316,z+.666,paint)
  f.box(x,.124,z/2,width+.039,.401,z+.114,paint)
  f.box(x,.357,z/2,width+.052,.085,z+.139,sill(paint))
  for(const k of sides){
    f.box(x+k*(width/2-.023),(h+.31)/2,z+.012,.018,h-.514,.024,paint)
    f.box(x+k*(width/2-.04),(h+.31)/2,z+.004,.006,h-.54,.008,brass)
  }
  f.box(x,h-.072,z-.019,width+.057,.144,.26,cap(paint))
  if(bracket){
    f.box(x,h+.15,z+.122,width-.018,.603,.326,scroll(paint))
    for(const k of sides)face(f,x+k*(width/2-.009),z+.213,k*pi/2)
      .cyl(0,h+.268,.002,.061,.061,.012,paint,16,0,pi/2)
    f.box(x,h+.459,z+.137,width+.048,.092,.338,cap(paint))
  }
}

// Entry is the station of the leaf. Door, reveal, opening and threshold all
// use that station even where the asymmetric return leaves only one case.
export function counter(front,{name='',trade,colour,x=0,width=front.w,entry=0,hand=0,
  leaf=1.016,splay=.266,setback=.614,projection=.258,base=.614,head=2.735,
  lights,fan=0,arch=false,bracket=true,blind=false,stile=.201,paired=false}){
  const f=face(front,x,0),w=width,paint=material('paint',colour)
  const d=hand?hand*(w/2-stile-leaf/2-.125):entry
  const z=projection,back=-setback
  front.part('case',{kind:'shopfront',name,x,y:(head+.504)/2,width:w,height:head+.504,projection:z+.35,trade})
  front.aperture({x,width:w,top:head+.499,base:-.233})
  const frame=retain(f,'case-frame')
  const surface=gradedSill(f,d,leaf,.117,.19)
  frame.box(0,head+.194,z/2-.392,w,.388,z+.982,paint)
  frame.box(0,head+.441,z/2-.304,w,.115,z+1.24,cap(paint))
  frame.box(0,head+.508,z/2-.304,w,.023,z+1.263,sill(lead))
  frame.box(0,head-.024,z/2-.352,w,.048,z+1.132,paint)
  for(const y of [head+.043,head+.341])frame.box(0,y,z+.104,w-.06,.008,.018,brass)
  if(name)f.sign(name,0,head+.192,z+.105,w-2*stile-.13,.276,colour,gilt)
  const lining=back-.097
  frame.box(0,head/2,lining,w,head,.104,shadow)
  const spread=leaf/2+splay+.16
  const left=Math.max(d-spread,stile-w/2),right=Math.min(d+spread,w/2-stile)
  frame.box((left+right)/2,(surface-.238)/2,(z+back)/2,right-left,surface+.238,z-back+.108,material('ashlar','#b0a084'))
  frame.box((left+right)/2,surface-.005,z+.073,right-left,.024,.034,brass)
  for(const k of sides){
    const edge=k*(w/2-stile),u=d+k*(leaf/2+.103)
    pier(frame,edge+k*stile/2,head,z+.043,paint,stile,bracket)
    if(hand===k)continue
    const a=[edge,-.671],b=[edge,z],j=[u+k*splay,z],l=[u,back+.034]
    const path=k<0?[a,b,j,l]:[l,j,b,a]
    const span=Math.abs(edge-u)-splay
    const bars=Array.isArray(lights)?lights[k<0?0:1]:lights??Math.max(1,Math.round(span/1.126))
    window(frame,path,{paint,bars,base,head,fan,arch,trade,shoes:trade==='boots',offset:k<0?0:4})
  }
  doorway(face(f,0,back),{x:d,width:leaf,z:0,sill:surface,height:2.091,kind:'glazed',paired,
    paint:colour,trim:colour,fanHeight:head-2.132-surface,fanlight:'square'})
  if(blind)shopBlind(front,{id:'canvas',x,width:w-.147,head:[head+.462,z+.389],
    rail:[2.315,z+1.731],pivot:[1.959,z+.089],striped:blind==='stripe',tint:colour,drop:.146})
}

// POX0108199, POX0135595. The two first-floor shop windows are as
// legible from the bridge as the ground floor. Light-coloured stock is
// stacked across them. Omit the skyline sign from the later exposure.
export function ironmonger(f){
  const paint=material('paint','#342c24'),white=material('paint','#ded0ad')
  for(const k of sides){
    const x=k*f.w*.217,w=f.w*.394,h=2.018,y=4.533
    f.aperture({x,width:w,base:y-h/2,top:y+h/2})
    f.box(x,y,-.696,w,h,.11,shadow)
    clearPane(face(f,0,.078),x,y,w,h)
    for(let j=0;j<=4;j++){
      const u=x+w*(j/4-.5)
      f.box(u,y,-.041,j&&j!==4?.052:.112,h,.145,paint)
      f.box(u,y,.036,.028,h,.013,white)
    }
    for(let j=0;j<=3;j++){
      const v=y+h*(j/3-.5)
      f.box(x,v,-.044,w,.059,.134,paint)
      if(j===3)continue
      f.box(x,v+.025,-.379,w,.051,.589,oak)
      for(let i=0;i<6;i++){
        const u=x+w*((i+.5)/6-.5)
        goods(face(f,0,-.716),u,v+.051,i,j,{trade:'china',spacing:w/6})
        if(!((i+j)%2))f.box(u,v+.153,-.156,.303,.132,.012,white)
      }
    }
    f.box(x,3.448,.081,w+.271,.16,.422,sill(paint))
    hood(f,x,y+h/2,w,paint)
  }
  f.box(0,4.61,.115,.095,2.466,.245,white)
  counter(f,{name:'EAGLESTON  &  SON',trade:'iron',colour:paint.tint,head:2.873,
    leaf:1.316,paired:true,lights:[3,3],arch:true,projection:.397,fan:.412,base:.474})
}

// A glimpse only, through the plate. Counter, motions and gas fittings
// inferred. Floor and dark veneered board continue below the sightline
// of someone right up against the sill.
function tap(f,x,half,head){
  const mahogany=material('wood','#59301f'),ivory=material('paint','#d7c3a1')
  const depth=f.cut.leaf,back=-depth+.052
  f.box(x,1.867,back,2*half,3.801,.109,mahogany)
  f.box(x,.082,-depth/2,2*half,.164,depth,oak)
  f.box(x,head+.026,-depth/2,2*half,.064,depth,ivory)
  for(const k of sides)f.box(x+k*(half-.033),head/2,-depth/2,.066,head,depth,mahogany)
  const top=1.274
  f.box(x,.618,-1.804,2*half,1.236,.547,mahogany)
  f.box(x,top-.025,-1.804,2*half,.05,.623,oak)
  f.box(x,top-.015,-1.486,2*half,.014,.021,brass)
  beerEngine(f,x+.193,top,-1.807,3)
  for(const u of [-.782,-.593,.918])tankard(f,x+u,top,-1.671,false,u)
  const racks=Math.floor(2*half/1.019)
  for(let i=0;i<racks;i++){
    const u=x+(i-(racks-1)/2)*1.019
    f.box(u,1.965,back+.082,.93,1.632,.088,shadow)
    for(const k of sides)f.box(u+k*.471,1.965,back+.147,.061,1.711,.165,mahogany)
    for(let j=0;j<3;j++){
      const y=1.348+.473*j
      f.box(u,y-.024,back+.216,.954,.048,.224,oak)
      f.box(u,y+.017,back+.324,.917,.008,.012,brass)
      for(let n=0;n<4;n++)bottle(f,u-.318+n*.201,y,back+.229,n+2*j+i,j===1?'wine':'beer')
    }
  }
  gasPendant(f,x-.386,-1.186,head,2.61)
  for(const k of sides){
    const u=x+k*(half+.027),width=f.w/2-k*u
    f.box(u+k*width/2,1.633,-depth/2,width,3.944,depth-.103,shadow)
  }
}

// A low segment over the plate, flanked by a pair of narrow round-headed
// panes and square bosses. The door sits at the far left. Street View,
// Aug 2026, 1313.02,503.50. The tile palette and retention of this joinery
// in 1900 are estimates. Keep No.18's case independent of the public bar.
export function halfMoon(f){
  const black=material('paint','#292926'),cream=material('paint','#e4d5b5')
  const red=material('tile','#5f3025'),tile=material('tile','#dfbf83')
  const w=f.w,left=-w/2,right=w/2,door=left+1.004,x=.851,half=right-.386-x
  const centre=half*.613,head=3.239
  f.part('public-bar',{kind:'shopfront',name:'THE HALF MOON',x:0,y:1.875,width:w,height:3.75,projection:.421})
  f.aperture({width:w,top:3.79})
  tap(f,x,half,head)
  f.box(0,head+.236,.089,w,.481,.368,black)
  f.sign('THE HALF MOON',0,head+.232,.282,w-.449,.381,black.tint,cream.tint)
  hood(f,0,head+.434,w-.283,black)
  f.box(0,head,.155,w,.087,.381,cap(black))
  const bottom=1.214,top=2.643

  clearPane(face(f,0,.232),x,(head+bottom)/2,2*half,head-bottom)
  f.box(x,(bottom-.245)/2,.018,half*2,bottom+.245,.293,red)
  f.box(x,bottom-.033,-.053,half*2,.078,.432,sill(cream))
  const bars=retain(f,'bar-glazing')
  for(const y of [1.156,.476,.519])bars.box(x,y,.149,half*2,.068,.122,sill(red))
  function margin(u,y,w,h){
    for(const k of sides){
      bars.box(u+k*w/2,y,.162,.021,h,.038,cream)
      bars.box(u,y+k*h/2,.162,w,.021,.038,cream)
    }
  }
  for(const k of sides){
    const u=x+k*centre,side=(half-centre)/2
    bars.cyl(u,(head+bottom)/2,.152,.046,.056,head-bottom,cream,16)
    for(const h of [bottom+.084,top-.069,top+.021])bars.cyl(u,h,.152,.071,.071,.074,cream,12)
    bars.box(u+k*side,top,.139,2*side,.073,.096,cream)
    margin(u+k*side,top+.281,.168,.159)
    for(const d of sides){
      bars.box(u+k*side+d*(side+.084)/2,top+.281,.163,side-.084,.019,.032,cream)
      bars.box(u+k*side,top+.281+d*.179,.163,.019,.204,.032,cream)
      bars.box(u+k*side+d*(side+.139)/2,top-.407,.166,side-.139,.022,.035,cream)
    }
    archBand(bars,u+k*side,top-.407,.163,.139,.129,.026,cream)
    bars.box(u+k*side,top-.139,.163,.021,.25,.041,cream)
  }
  archBand(bars,x,top,.142,centre,.534,.079,cream)
  // Separate glazed tile panels under each of the three lights.
  for(const [u,size] of [[x-centre,centre-half],[x,2*centre],[x+centre,half-centre]]){
    const n=Math.max(2,Math.round((Math.abs(size)-.152)/.145))
    const pitch=(Math.abs(size)-.154)/n
    for(let i=0;i<n;i++)for(let j=0;j<3;j++)
      bars.box(u+(u===x?0:size/2)+pitch*(i+.5-n/2),.694+j*.125,.174,pitch-.004,.121,.028,tile)
  }
  // The outer door jamb sits back from the projecting window case.
  for(const [u,z] of [[left+.205,-.188],[x-half-.139,0],[right-.19,0]]){
    bars.box(u,1.407,z+.043,.354,3.486,.351,red)
    bars.box(u,2.166,z+.115,.257,2.108,.231,black)
    for(const h of [1.206,1.337,2.849,3.137])bars.box(u,h,z+.175,.319,.103,.221,cap(black))
    for(const i of [-1,0,1])bars.box(u+i*.062,2.083,z+.24,.023,1.258,.017,black)
    f.obstacle(u,(z+.262)/2,.354,z+.262)
  }
  f.obstacle(x,.102,2*half,.204)
  const width=1.029,sillHeight=gradedSill(f,door,width,.104)
  f.door({id:'bar-door',x:door,z:-.04,sill:sillHeight,width,height:top-sillHeight-.071,
    paint:'#253530',trim:cream.tint,fanHeight:.582,fanlight:'square'})
  margin(door,top+.274,.663,.246)
  const bracket=face(f,left+.721,.021,pi/2)
  bracket.box(-.842,4.692,0,1.718,.073,.074,iron)
  bracket.beam(0,3.85,0,-1.17,4.692,0,.061,iron)
  for(const u of [-1.54,-.89])bracket.box(u,4.572,0,.034,.238,.034,iron)
  bracket.box(-1.219,3.914,0,.921,1.147,.107,black)
  for(const k of sides){
    const board=face(bracket,-1.219,0,k<0?pi:0)
    board.cyl(0,3.921,.062,.353,.353,.021,brass,36,0,pi/2)
    board.cyl(.137,3.969,.076,.329,.329,.018,black,36,0,pi/2)
  }
}

// No.55, the Royal Oak (Lost Pubs, after Douglas Rudlin). Oxford City
// Council, St Clement’s & Iffley Road appraisal, notes the surviving
// pilasters and glazed tiles. Street View, September 2024 looking from
// 1512.41,480.17. Two doors, then the public room on the east. The
// left fanlight has twelve panes. Restore the blind side of each die
// in the same tile as the apron. Lettering, colours and fittings inferred.
export function royalOak(f){
  const dark=material('tile','#282020'),honey=material('tile','#cfa46b')
  const blue=material('paint','#232523'),leaf='#3e3126'
  const left=-f.w/2,right=f.w/2
  const x=1.525,half=right-.328-x,head=3.188
  f.part('public-bar',{kind:'shopfront',name:'ROYAL OAK',x:0,y:1.849,width:f.w,height:3.698,projection:.456})
  f.aperture({width:f.w,top:3.719})
  tap(f,x,half,head)
  const b=retain(f,'royal-oak-front')
  b.box(0,3.429,.142,f.w,.528,.412,blue)
  f.sign('THE  ROYAL  OAK',0,3.373,.358,f.w-.706,.308,blue.tint,gilt)
  b.box(0,3.696,.224,f.w,.114,.447,cap(blue))
  b.box(0,3.766,.224,f.w,.026,.473,sill(lead))
  for(let i=0;i<29;i++)b.box(f.w*((i+.5)/29-.5),3.586,.348,.096,.161,.108,blue)
  const piers=[left+.175,-1.347,x-half-.166,right-.165]
  for(const u of piers){
    b.box(u,1.492,.087,.326,3.436,.38,dark)
    b.box(u,.491,.251,.313,1.089,.084,dark)
    for(let i=0;i<6;i++)for(const k of sides)b.box(u+k*.076,.178+i*.146,.303,.15,.141,.026,dark)
    for(let i=0;i<10;i++){
      b.box(u,1.201+i*.172,.287,.266,.17,.129,honey)
      for(const k of sides)b.box(u+k*.107,1.201+i*.172,.358,.022,.17,.021,honey)
    }
    b.box(u,1.056,.298,.379,.119,.232,sill(honey))
    for(const y of [1.171,2.592,2.703])b.box(u,y,.299,.303,.039,.143,sill(honey))
    b.box(u,2.993,.309,.326,.374,.214,scroll(honey))
    b.box(u,3.15,.289,.402,.097,.258,cap(honey))
  }
  for(const index of [0,1]){
    const u=(piers[index]+piers[index+1])/2,w=piers[index+1]-piers[index]-.478
    const step=gradedSill(f,u,w,.115)
    doorway(face(f,u,.081),{width:w,z:0,height:2.172-step,sill:step,kind:index?'glazed':'panelled',
      trim:blue,paint:leaf,fanlight:'square',fanHeight:.929})
    if(!index){
      for(const j of [-1,0,1])b.box(u+j*w/4,2.647,.156,.024,.897,.046,blue)
      for(const k of sides)b.box(u,2.645+k*.147,.156,w,.024,.046,blue)
    }
  }
  clearPane(face(f,0,.292),x,2.048,2*half,2.212)
  b.box(x,.401,.078,2*half,1.157,.348,dark)
  const n=Math.round(2*half/.165),pitch=2*half/n
  for(let i=0;i<n;i++)for(let j=0;j<5;j++)
    b.box(x+(i+.5-n/2)*pitch,.191+j*.144,.261,pitch-.004,.141,.029,dark)
  b.box(x,.934,.188,2*half,.089,.302,sill(blue))
  for(const u of [x-half,x,x+half])b.box(u,2.056,.266,.061,2.211,.111,blue)
  for(const y of [1.489,2.033,2.577,3.115])b.box(x,y,.266,2*half,.051,.103,blue)
  // Both raised door sills run flush to the tiled dies.
  const doors=piers[2]-piers[0]
  f.box((piers[0]+piers[2])/2,.029,.163,doors,.147,.326,material('ashlar','#b2a48a'))
  f.obstacle(0,.163,f.w,.326)
}
