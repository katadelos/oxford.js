import {placed,retain} from '../../core/placement.js'
import {costs} from '../../core/inspection.js'
import {face,gradedSill,sides,pi} from '../../architecture/range.js'
import {reliefColour} from '../../architecture/materials.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {stoneSteps,shellCourses} from '../../architecture/masonry/jointedStone.js'
import {samples,revolve} from '../../architecture/geometry/surfaces.js'
import {gate,scroll,hinge} from '../../architecture/craft/wrought.js'
import {carving,blade,flower} from '../../architecture/ornament/relief.js'
import {scroll as volute} from '../../architecture/ornament/heraldry.js'
import {arms,crest,coronet} from '../../architecture/ornament/sculpture.js'
import {ash,trim,base,iron,band,architrave,dress,cornice,foliage} from './townHallCivicWork.js'

// The ox and water on Payne's copper-gilt vane (Jackson's Oxford Journal,
// 18 May 1895, quoted in Oxford History, The third Town Hall). The relief
// below the election balcony is read in silhouette; carving conjectural.
export function ox(g){
  g.slab([[-.31,.15],[-.246,.192],[.041,.176],[.287,.145],[.313,.067],[.26,-.03],
    [.271,-.169],[.204,-.163],[.19,-.042],[.094,-.027],[-.102,-.031],[-.159,-.161],
    [-.215,-.163],[-.199,.009],[-.259,.041],[-.339,-.019],[-.407,.034],[-.33,.119]],0,.045,.006)
  g.tube([[-.29,.141,.024],[-.334,.207,.014],[-.329,.273,.027]],.024,{scale:t=>1-.87*t})
  g.tube([[.28,.114,.015],[.337,.081,.015],[.351,-.071,.019]],.017)
  for(const k of sides)g.tube([[.162*k,-.007,.025],[.097*k,-.081,.023],[.114*k,-.162,.02]],.023)
  for(const y of [-.165,-.222])g.tube(samples(18,t=>[(t-.5)*.625,y+.013*Math.sin(6*pi*t),.026]),.016)
}

function rusticatedPost(f,k){
  const p=retain(face(f,k*1.859,0),'hall-portal')
  p.obstacle(0,.342,.616,.684)
  p.box(0,.114,.332,.617,1.82,.663,base)
  p.box(0,1.496,.308,.543,.993,.616,ash)
  band(p,0,1.006,.614,.539)
  band(p,0,2.018,.711,.493,cornice)
  const profile=[[2.08,.302],[2.142,.302],[2.156,.273],[2.17,.266],[2.19,.283],
    [2.221,.272],[2.237,.249],[2.263,.247],[2.284,.236],[5.508,.199],[5.537,.215],
    [5.551,.224],[5.568,.225],[5.58,.199],[5.637,.199],[5.689,.259],[5.718,.275],
    [5.746,.277],[5.774,.302],[5.791,.307],[5.816,.305]]
  revolve(p,reliefColour(trim),profile,{z:.362,creases:[1,8,9,13,15],steps:32,caps:true})
  for(const y of [2.72,3.456,4.192]){
    p.box(0,y,.32,.486,.356,.518,ash)
    p.cyl(0,y,.39,.263,.265,.339,ash,12)
    for(const d of sides)p.cyl(0,y+d*.177,.39,.266,.266,.013,trim,12)
  }
  p.box(0,5.975,.309,.56,.328,.573,ash)
  band(p,0,6.166,.717,.568,cornice)
  foliage(p,[{y:5.91,z:.596},{y:5.654,z:.595}],.154)
}

// Short flight to the closed wrought gates, then the inner stair beneath
// the barrel. Keep the upper door and inner light visible through the bars.
function entrance(f){
  const grade=gradedSill(f,0,3.06,.05,.11)
  const step=.148,landing=grade+step*3,top=landing+step*6
  const width=3.1,spring=3.698,r=width/2
  const arch=(radius)=>openingContour({width:radius*2,sill:-.49,head:spring+radius,rise:radius,steps:22})
  f.aperture({width:3.72,base:-.49,top:5.795,part:'portal'})
  f.part('portal',{kind:'entrance',x:0,y:top/2+1.39,width,height:2.78+top,sill:top,depth:-3.87})
  const archFace=face(f,0,.318)
  wallOpening(archFace,{width:3.72,top:5.795,base:-.49,depth:.794,front:ash,
    layers:[[0,r+.032],[.038,r],[.352,r],[.427,r+.01],[.794,r+.01]].map(([depth,d])=>({depth,cut:arch(d)}))})
  architrave(archFace,0,spring,r+.004,r+.004,0,1.25)
  const g=carving(archFace,{y:spring,colour:trim})
  for(let j=-3;j<=3;j++){
    const sector=d=>samples(4,t=>[(r+d)*Math.sin((j-0.106+t*.212)*pi/8),
      (r+d)*Math.cos((j-0.106+t*.212)*pi/8)])
    g.slab([...sector(-.023),...sector(j===0?.373:.282).reverse()],-.014,.186,.008)
  }
  shellCourses(face(f,0,-.475),{radius:r+.01,length:3.4,spring,rows:15,bond:.628,joint:.008,tolerance:.002})
  for(const k of sides){
    const wall=face(f,k*(r+.01),-2.174,-k*pi/2)
    wall.box(0,spring/2-.278,-.174,3.4,spring+.556,.348,ash)
    band(wall,0,spring-.09,3.4,0,cornice)
    band(wall,0,1.672,3.4)
    band(f,k*1.662,spring-.09,.434,.304,cornice)
    rusticatedPost(f,k)
  }
  const steps={width,rise:step,going:.32,splay:0,nose:.029,bearing:.064}
  stoneSteps(placed(f,0,-.04,0,grade),{...steps,count:3})
  f.box(0,grade-.26,-.648,width,.52,1.274,base)
  f.box(0,landing-.151,-1.237,width,.302,.56,base)
  stoneSteps(placed(f,0,-1.49,0,landing),{...steps,count:6})
  f.box(0,landing-.116,-2.709,width,.232,2.434,base)
  f.box(0,top-.494,-3.628,width,.988,.523,base)
  const rear=f.elevation('vestibule',face(f,0,-3.88),{width:3.46,top:5.62,base:0,skin:true,wall:base})
  rear.door({id:'double-doors',width:2.19,height:2.476,sill:top,paired:true,kind:'panelled',
    paint:'#4c3526',trim:'#5e4332',fanlight:'plain',fanHeight:.627})
  // The transom separates two banks of glazed squares, either side
  // of a round centre in Jessop & Cook 2024 fig. 2.1.
  const light=costs?costs.part(rear,'double-doors'):rear
  const middle=top+2.476+(.627+2.476*.093/2.4)/2
  const centre=carving(light,{y:middle,z:-.032,colour:iron})
  centre.oval(0,0,0,.032,.032,.02,10)
  centre.tube(samples(40,t=>[.25*Math.cos(2*pi*t),.25*Math.sin(2*pi*t),0],true),.016,{loop:true})
  for(let j=0;j<8;j++){
    const a=j*pi/4
    centre.tube([[0,0,0],[.25*Math.cos(a),.25*Math.sin(a),0]],.008)
  }
  for(const k of sides){
    light.box(k*.674,middle,-.033,.836,.016,.027,iron)
    for(let j=0;j<4;j++)light.box(k*(.264+.207*j),middle,-.028,.017,.528,.023,iron)
  }
  const bars=placed(f,0,-1.1,0,landing+.027)
  gate(bars,{width:3.074,height:2.07,spacing:.152,colour:iron.tint})
  for(const k of sides){
    const stile=face(bars,k*1.53,.045,k>0?pi:0)
    for(const y of [.237,1.184])hinge(stile,{length:.323,y})
    for(let i=0;i<4;i++)for(const d of sides){
      const x=k*(.142+i*.303),y=.781+i*.051
      scroll(bars,{x:x+.069*d,y,z:.026,radius:.06,start:d<0?0:pi,hand:d,to:[x,y+.24,.026]})
    }
  }
}

// Oxford History, Coat of arms of the City of Oxford. Left as seen
// from the street, elephant with its trunk curled back over the tusk.
// The beaver's tail returns into the cheek of the stone balcony.
function supporters(f){
  const g=carving(f,{y:6.486,z:.947,colour:trim,range:380})
  for(const k of sides){
    const creature=g.child(.456*k,0,-.046,.571)
    creature.oval(.106*k,-.061,0,.207,.426,.21)
    creature.oval(.069*k,-.308,.102,.184,.173,.179)
    for(const d of sides){
      creature.tube([[.076*k,.191*d,.049],[-.133*k,.263*d,.151],[-.311*k,.297*d,.178]],.081,
        {scale:t=>1-.4*t})
      for(let i=-1;i<=1;i++)creature.oval(-.313*k,.291*d+i*.041,.184,.046,.025,.051,7)
    }
    const head=creature.child(-.051*k,.369,.061)
    head.oval(0,0,0,.226,.197,.201)
    head.child(0,0,0,1,0,.54).oval(-.082*k,.018,.185,.026,.022,.023,7)
    if(k<0){
      head.oval(-.173,-.029,.163,.163,.191,.052)
      head.tube([[.128,.012,.087],[.233,-.112,.134],[.321,-.179,.153],
        [.343,-.113,.161],[.312,-.07,.159]],.076,{scale:t=>1-.59*t})
      head.tube([[.089,-.11,.189],[.166,-.172,.21],[.261,-.136,.211]],.027,{scale:t=>1-.96*t})
    }else{
      head.oval(-.159,-.069,.081,.133,.087,.117)
      head.oval(.081,.161,.121,.066,.069,.046)
      const tail=creature.child(.282,-.268,-.161,.9,-.41)
      tail.oval(0,.107,0,.111,.289,.103)
      for(let j=-1;j<=1;j++)head.tube([[-.159,-.093,.174],[-.294,-.071+j*.044,.184]],.009)
    }
  }
}

// Oxford History, 1906 declaration of Lord Valentia. The balustrade is
// concave in elevation either side of a little platform, deep enough for
// the returning officer. The dark central door replaces two lower lights.
function electionBalcony(f){
  band(f,0,5.91,3.94,.197)
  const c=reliefColour(trim)
  revolve(f,c,[[5.612,.037],[5.687,.257],[5.814,.461],[5.924,.552],[5.963,.604],
    [5.998,.569],[6.04,.615],[6.086,.612]],{z:.371,angle:pi,start:-pi/2,steps:27,caps:true})
  f.box(0,6.046,.183,1.21,.08,.397,trim)
  const gallery=carving(f,{colour:ash,z:.27,range:640})
  for(const k of sides){
    const arc=(u,v)=>samples(18,t=>[k*(.751+u*Math.cos(pi*t/2)),6.15+v*Math.sin(pi*t/2)])
    gallery.slab([[k*.75,6.15],...arc(1.129,.967)],-.266,.382,.014)
    const path=arc(1.093,.953)
    dress(f,k<0?path:path.reverse(),[[-.051,.369],[-.041,.449],[0,.449],[.025,.418],[.053,.462],[.094,.462],[.111,.261]])
    volute(gallery.child(k*.744,7.06,.107,.51),{side:k})
    for(let j=0;j<3;j++)blade(gallery.child(k*.812,6.284,.101,.697,-k*(.218+j*.483)),{curl:.104})
    flower(gallery.child(k*1.384,6.491,.112,.244),6)
    f.box(k*.667,6.537,.366,.194,.866,.694,ash)
    band(f,.667*k,6.173,.271,.706)
    band(f,.667*k,6.916,.275,.706)
  }
  revolve(f,c,[[6.062,.614],[6.106,.64],[6.197,.566],[6.792,.566],[6.827,.61],[6.891,.637]],
    {z:.351,angle:pi,start:-pi/2,steps:28})
  arms(f,{x:0,y:6.486,z:.945,size:.726,charge:ox,crest:null,colour:trim})
  crest(f,{x:0,y:6.91,z:.908,size:.463,colour:trim})
  coronet(carving(f,{y:7.343,z:.954,size:.228,colour:trim}))
  flower(carving(f,{y:7.103,z:1.031,size:.173,colour:trim}),5)
  supporters(f)
  for(const k of sides){
    f.box(.587*k,7.744,.049,.122,2.007,.153,ash)
    f.beam(.692*k,8.704,.122,0,9.058,.122,.127,trim)
  }
  band(f,0,8.693,1.38,.112)
  foliage(f,[{y:8.806,z:.116}],.216)
}

export function civicPorch(f){
  entrance(f)
  electionBalcony(f)
}
