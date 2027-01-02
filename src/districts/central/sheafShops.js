// Kingerlee's pair, High Street 1913. Taunt POX0102028 (1911) is
// almost square to the cigar shop. Read the five transom panels across
// both entrances, the three panels under the broad light and the one
// under the narrow island. The last doorway leads up to the lodgings.
// At left the end of Purnell's script fascia, MAKERS tablet, lamp and
// cloth display survive in the plate. The left entrance and narrow
// case follow the later Gill views POX0094658 and POX0600132. Peacock
// POX0216815 identifies Purnell, Phipps and Purnell in 1911. Display
// contents, hidden linings, lettering beyond the crop and colours inferred.
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {runMoulding,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {cigars} from '../../architecture/furnishings.js'
import {coat,hat,parcels} from '../../architecture/drapery.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'

const granite=material('ashlar','#b57f69'),stone=material('ashlar','#d7c3a4'),base=material('ashlar','#ab987e')
const brass=material('brass','#b69252'),walnut=material('wood','#432c21'),edge=material('wood','#7d5736')
const patina=material('iron','#45423a'),glass=material('glass','#82908b'),cream='#ebd5a6'
const rail=2.803,plate=.266,setback=1.267,sill=.471
const crown=profile(-.012).projection(.046).astragal(.012).cymaRecta(.059,.058)
  .projection(.028).fillet(.036).drip(.017,.011).fillet(.033).weather(.114,.019).points
const consoleBlock=stockSection('sheaf-console',[[-.5,-.5],[-.36,-.5],[-.27,-.46],[-.203,-.31],
  [-.146,-.218],[-.052,-.153],[.152,-.077],[.288,-.006],[.389,.077],[.442,.206],
  [.395,.339],[.5,.395],[.5,.5],[-.5,.5]])

function pier(f,x){
  const p=face(f,x,0)
  p.block(0,-.469,.457,1.595)
  p.box(0,1.577,-.496,.407,3.25,1.542,granite)
  p.box(0,.193,-.469,.467,.753,1.596,base)
  for(const [y,w,h,d] of [[.581,.454,.047,.309],[2.968,.424,.104,.293],
    [3.034,.482,.034,.328],[3.123,.51,.147,.362],[3.238,.452,.091,.319]]){
    p.box(0,y,(d-.213)/2,w,h,d+.213,stone)
  }
  p.box(0,3.608,.471,.412,.659,.453,consoleBlock(stone))
  for(const k of [-1,0,1])p.box(k*.115,3.612,.491,.076,.662,.477,consoleBlock(stone))
  p.box(0,4.001,.251,.438,.453,.86,stone)
  p.box(0,4.009,.691,.324,.276,.041,base)
  p.box(0,4.016,.723,.288,.229,.037,stone)
  p.gable(0,4.219,.249,.891,.196,.463,stone,pi/2)
  for(const k of sides){
    p.beam(k*.26,4.229,.706,0,4.454,.706,.055,stone)
    p.beam(k*.163,4.24,.696,0,4.379,.696,.018,base)
  }
  p.box(0,4.216,.342,.502,.058,.791,stone)
}

function fascia(f,span,tailor){
  const a=span/2,paint=tailor?'#3c322b':'#543728'
  f.box(0,3.504,-.413,span,1.402,1.711,walnut)
  f.box(0,3.725,.46,span,.624,.079,paint)
  runMoulding(f,{path:[[-a,4.024,.428],[a,4.024,.428]],section:crown,colour:walnut})
  for(const y of [2.8,3.408,3.994]){
    f.box(0,y,.464,span,.067,.113,edge)
    f.box(0,y+.023,.524,span,.014,.011,brass)
  }
  f.box(0,4.198,.231,span,.028,.749,patina)
  const letter=(name,x,y,w,h,font='roman')=>f.sign(name,x,y,.504,w,h,paint,cream,0,{style:'oak',font})
  if(tailor)letter('Purnell, Phipps & Purnell',0,3.711,span-.305,.536,'italic')
  else{
    letter('Fribourg & Treyer',0,3.702,3.311,.548,'italic')
    for(const [k,lines] of [[-1,['AND AT','34 HAYMARKET','LONDON S.W.']],[1,['ALSO AT','3 LEADENHALL ST','LONDON E.C.']]])
      for(const [i,line] of lines.entries())letter(line,k*2.065,3.869-i*.152,.759,.138)
  }
  const n=tailor?6:5
  for(let i=0;i<n;i++){
    const dx=span/n,x=dx*(i+.5-n/2),w=dx-.287
    f.box(x,3.102,.455,dx-.022,.487,.066,walnut)
    f.box(x,3.102,.497,w,.251,.026,glass)
    for(const k of sides){
      f.box(x+k*w/2,3.102,.508,.056,.314,.075,edge)
      f.box(x,3.102+k*.147,.513,w+.117,.051,.089,edge)
      f.box(x,3.102+k*.179,.482,w+.208,.024,.062,brass)
    }
    if(tailor)f.sign(['TAILORS','HATTERS','HOSIERS','OUTFITTERS','ROBE','MAKERS'][i],x,3.102,.516,w-.045,.192,paint,cream,0,{font:'roman'})
    else{
      for(let j=1;j<8;j++)f.box(x+(j/8-.5)*w,3.102,.517,.011,.244,.019,patina)
      for(const k of sides)f.box(x,3.102+k*.042,.517,w,.012,.019,patina)
    }
  }
}

// Alternating square tiles in the two lobbies die against the jambs.
// Leave the ground behind each display solid to the back panel.
function lobby(f,a,b,id,number,shop=true){
  const width=b-a,x=(a+b)/2,y=Math.max(.121,groundLevel(f,x,1.531)+.142)
  f.door({id,x,width:width-.111,height:2.202,sill:y,paint:walnut.tint,trim:walnut.tint,
    kind:shop?'glazed':'panelled',fanlight:'square',fanHeight:rail-y-2.287})
  f.box(x,y-.135,.781,width,.251,1.577,patina)
  const n=Math.round(width/.149),m=11
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    f.box(a+(i+.5)*width/n,y-.006,(j+.5)*1.548/m,width/n-.003,.013,1.548/m-.003,(i+j)%2?base:patina)
  f.box(x,y-.003,1.566,width,.019,.045,brass)
  if(number)f.sign(number,x,2.55,.051,width*.59,.245,walnut.tint,cream,0,{font:'roman'})
  for(const k of sides)f.box(x+k*(width/2-.017),rail/2,.044,.033,rail,.111,edge)
}

// A plate on three sides. The return at the right of the cigar island
// is visible all the way down the separate stair entrance.
function casework(f,a,b,panels,cheeks){
  const w=b-a,x=(a+b)/2,back=-1.191,d=plate-back,h=rail-sill
  const p=face(f,x,0)
  p.block(0,(back+plate)/2,w,d)
  p.box(0,.116,(back+plate)/2,w,.522,d,walnut)
  p.box(0,sill-.052,(back+plate)/2,w+.056,.104,d+.053,edge)
  p.box(0,(sill+rail)/2,back,w,h,.152,walnut)
  function side(q,width,n){
    clearPane(face(q,0,.13),0,sill+h/2,width,h)
    q.box(0,.071,.005,width,.089,.035,edge)
    q.box(0,.408,.033,width,.028,.039,brass)
    for(let j=0;j<n;j++){
      const dx=width/n,u=(j+.5-n/2)*dx
      q.box(u,.241,.01,dx-.065,.219,.019,edge)
      for(const k of sides){
        q.box(u+k*(dx/2-.035),.241,.026,.018,.247,.032,walnut)
        q.box(u,.241+k*.114,.026,dx-.089,.023,.032,walnut)
      }
    }
    for(const k of sides){
      q.box(k*(width/2-.024),sill+h/2,-.016,.047,h,.065,walnut)
      q.box(k*(width/2-.039),sill+h/2,.018,.011,h,.011,brass)
    }
    for(const y of [sill+.012,rail-.035])q.box(0,y,0,width,.026,.072,walnut)
  }
  side(face(p,0,plate),w,panels)
  for(const k of cheeks)side(face(p,k*w/2,(back+plate)/2,k*pi/2),d,3)
  const shelf=(y,z=-.253)=>{
    p.box(0,y-.021,z,w-.061,.042,.638,edge)
    p.box(0,y-.027,z+.322,w-.059,.019,.012,brass)
  }
  return {p,shelf,w}
}

// The loose tobacco jars stand higher than the cigar boxes.
// Pair a deep glazed body with a spun brass lid and turned knob.
function jar(f,x,y,n){
  const glaze=reliefColour(n%3===0?'#c9b589':n%3===1?'#4d6158':'#744034','glaze')
  const metal=reliefColour(brass)
  const turn=(c,rings)=>revolve(f,c,rings.map(([h,r])=>[y+h,r]),{x,z:-.082,steps:32,range:95,caps:true})
  turn(glaze,[[0,.079],[.008,.093],[.016,.095],[.029,.09],[.058,.104],[.071,.105],
    [.226,.105],[.251,.097],[.269,.078],[.273,.074],[.284,.074]])
  turn(metal,[[.281,.082],[.293,.082],[.299,.074],[.313,.067],[.332,.023],
    [.334,.014],[.341,.011],[.348,.016],[.357,.016],[.366,.009]])
  for(const h of [.078,.219])f.cyl(x,y+h,-.082,.106,.106,.008,brass,32)
  f.ball(x,y+.151,.021,.074,.048,.005,brass)
  f.ball(x,y+.151,.025,.065,.039,.004,cream)
}

function treyer(f,g,a,b){
  const left=casework(f,a,-.798,3,[1]),island=casework(f,.739,1.648,1,sides)
  lobby(g,-.798,.739,'tobacconist','129')
  lobby(g,1.648,b,'lodgings',null,false)
  for(const [bay,n] of [[left,4],[island,2]]){
    for(const k of sides)for(const z of [.03,-.554,-1.067]){
      bay.p.cyl(k*(bay.w/2-.081),1.574,z,.014,.014,2.217,brass,12)
    }
    for(const [j,y] of [.471,.981,1.487,2.017].entries()){
      if(j)bay.shelf(y)
      for(let i=0;i<n;i++){
        const x=bay.w*(i+.5-n/2)/(n+.42),station=i+2*j
        if(j===0||bay===island&&j<3)cigars(face(bay.p,0,-.426),x,y,station)
        else jar(bay.p,x,y,station)
      }
    }
    const returns=bay===island?sides:[1]
    for(let j=0;j<3;j++){
      const y=.471+j*.51
      if(j)bay.p.box(0,y-.021,-.84,bay.w-.051,.042,.531,edge)
      for(const k of returns)cigars(face(bay.p,k*(bay.w/2-.497),-.842,k*pi/2),0,y,j+2)
    }
  }
  for(let i=0;i<4;i++){
    const x=-.451+i*.303
    cigars(face(left.p,x,-.246,-.144),0,.471,i+4)
  }
  left.p.sign('FRIBOURG & TREYER',0,2.194,.269,1.338,.154,walnut.tint,cream,0,{font:'roman'})
}

function purnell(f,g,a,b){
  const narrow=casework(f,a,-1.784,1,[1]),wide=casework(f,-.441,b,3,[-1])
  lobby(g,-1.784,-.441,'tailor','127')
  for(const [j,y] of [.471,1.031,1.608,2.096].entries()){
    if(j)narrow.shelf(y)
    hat(face(narrow.p,0,-.382),0,y,j)
  }
  const stock=face(wide.p,0,-.356)
  for(let i=0;i<5;i++)parcels(stock,(i-2)*.568,sill,i,true)
  wide.shelf(.968)
  for(let i=0;i<4;i++)coat(stock,(i-1.5)*.688,.968,i)
  for(const k of sides)for(const z of [-1.089,-.528,.016])
    wide.p.cyl(k*(wide.w/2-.063),1.604,z,.015,.015,2.266,brass,12)
  for(const [j,y] of [.471,1.016,1.614].entries()){
    if(j)wide.p.box(0,y-.019,-.899,wide.w-.087,.038,.533,edge)
    const side=face(wide.p,-wide.w/2+.447,-.888,-pi/2)
    if(!j)parcels(side,0,y,3,true)
    else hat(side,0,y,j+1)
  }
  const lamp=face(wide.p,1.068,-.006)
  lamp.cyl(0,2.637,0,.016,.016,.336,brass,12)
  lamp.cyl(0,2.465,0,.055,.032,.073,brass,12)
  lamp.ball(0,2.338,0,.09,.106,.091,{gas:'#fff2bc'})
}

export function shopPair(model,f,w,shop,top){
  const x=w/2-.226,a=-x+.207,b=x-.207
  const g=model.elevation('shop',face(f,0,-setback),{skin:true,top,base:-.7,wall:walnut})
  g.part('display',{kind:'shopfront',x:0,y:rail/2,width:b-a,height:rail,projection:plate+setback,tint:shop.tint})
  for(const k of sides)pier(f,k*x)
  const tailor=shop.trade==='tailor'
  fascia(f,b-a,tailor)
  if(tailor)purnell(f,g,a,b)
  else treyer(f,g,a,b)
}
