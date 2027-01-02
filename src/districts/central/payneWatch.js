// The mastiff and fob in Taunt's 1911 view (HT13875, POX0102040).
// Graham POX0030197 and Oxford Archaeology OX131H21_0279, plate 13,
// for the angle of the head, how the bow is held and the tall pedestal.
// Keep the handless face and earlier lettering in Graham's photograph.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {crystal} from '../../architecture/plateGlass.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

const coat=material('paint','#e5dcc5'),inner=material('paint','#a58e79')
const black=material('iron','#252223'),gilt=material('brass','#d2aa64')
const white=reliefColour(coat),umbra=reliefColour(inner)
const tau=2*pi
function tube(p,path,r,colour,loop=false){
  sweep(p,reliefColour(colour),path,samples(10,t=>[r*Math.sin(t*tau),r*Math.cos(t*tau)],true),
    {closed:true,caps:!loop,loop,smooth:true,range:185})
}

function dial(p){
  const r=.333,y=.353
  for(const [z,R,h,tint] of [[-.032,.318,.041,black],[0,.344,.047,gilt],[.029,.341,.039,black],
    [.053,.328,.017,gilt],[.065,.321,.013,black]])p.cyl(0,y,z,R,R,h,tint,88,0,pi/2)
  // Graham D424451a shows the reflection across the numerals.
  // Return the rolled bezel over the lip of the crystal.
  const bezel=[[.344,.021],[.346,.036],[.345,.057],[.342,.069],[.336,.079],
    [.329,.084],[.323,.085],[.318,.083],[.316,.078]]
  loft(p,reliefColour(black),bezel.map(([radius,z])=>samples(85,t=>
    [radius*Math.sin(t*tau),y+radius*Math.cos(t*tau),z],true)),{range:185})
  crystal(p,{y,z:.079,radius:.317,sag:.026})
  for(let i=0;i<60;i++){
    const a=i*pi/30
    p.box(.309*Math.sin(a),y+.309*Math.cos(a),.073,.0034,i%5?.011:.019,.004,gilt,0,-a)
  }
  const roman=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(let i=0;i<12;i++){
    const a=i*pi/6
    inscription(p,{text:roman[i],x:.228*Math.sin(a),y:y+.228*Math.cos(a),z:.074,
      height:.063,angle:-a,advance:.659,colour:gilt})
  }
  for(const [t,dir,h] of [['PAYNE',1,.046],['SILVERSMITH',-1,.039]]){
    for(const [i,c] of Array.from(t).entries()){
      const a=(i-(t.length-1)/2)*.89*h/.155
      inscription(p,{text:c,x:.153*Math.sin(a),y:y+dir*.153*Math.cos(a),z:.074,
        angle:-a*dir,height:h,advance:1,colour:gilt})
    }
  }
  p.cyl(0,y+r+.009,0,.022,.028,.052,black,14)
  p.cyl(0,y+r+.033,0,.037,.041,.021,gilt,14)
  tube(p,samples(48,t=>[.079*Math.sin(t*tau),.784+.067*Math.cos(t*tau),-.018],true),.012,black,true)
}

function mastiff(p){
  // Torso widens over the haunches, then tightens below the collar.
  const skin=(g,tone,sections)=>loft(g,tone,sections.map(([y,x,z,w,d])=>
    samples(40,t=>[x+w*Math.sin(t*tau),y,z+d*Math.cos(t*tau)],true)),{caps:true,range:185})
  skin(p,white,[[.031,0,-.077,.143,.209],[.122,0,-.089,.192,.231],[.247,0,-.096,.185,.22],
    [.418,0,.004,.146,.188],[.527,0,.036,.163,.184],[.659,0,.066,.157,.146],
    [.743,0,.079,.13,.138],[.918,0,.093,.118,.134]])
  tube(p,[[0,.144,-.224],[-.137,.069,-.31],[-.249,.056,-.232],[-.26,.044,-.108],[-.201,.031,-.034]],.026,coat)
  for(const k of sides){
    p.ball(k*.134,.154,-.12,.092,.149,.142,coat)
    p.ball(k*.176,.05,-.018,.053,.046,.119,coat)
    skin(p,white,[[.032,k*.106,.177,.045,.058],[.133,k*.107,.151,.035,.04],[.245,k*.109,.126,.034,.042],
      [.32,k*.108,.125,.043,.044],[.432,k*.109,.127,.066,.083],[.564,k*.105,.117,.061,.09]])
    p.ball(k*.107,.043,.201,.055,.046,.082,coat)
    for(let j=-1;j<=1;j++)p.ball(k*.105+j*.031,.03,.262,.018,.027,.032,coat)
  }
  p.cyl(0,.736,.083,.132,.147,.049,black,28)
  for(let i=0;i<11;i++)p.ball(.138*Math.sin(i*tau/11),.738,.083+.14*Math.cos(i*tau/11),.009,.009,.009,gilt)
  const head=face(p,0,.102,.129)
  skin(head,white,[[.789,0,.029,.092,.131],[.826,0,.048,.139,.152],[.9,0,.035,.151,.153],
    [.977,0,.009,.135,.133],[1.019,0,.002,.111,.115],[1.042,0,.001,.049,.061]])
  head.ball(0,.882,.168,.099,.069,.093,coat)
  head.ball(0,.898,.239,.055,.036,.03,black)
  head.ball(0,.816,.167,.081,.039,.078,inner)
  for(const k of sides){
    head.ball(k*.053,.847,.199,.055,.044,.06,coat)
    head.ball(k*.067,.942,.134,.019,.014,.016,black)
    head.ball(k*.064,.946,.147,.004,.005,.004,coat)
    head.ball(k*.023,.903,.263,.012,.008,.005,inner)
    tube(head,[[k*.009,.982,.113],[k*.071,.968,.146],[k*.109,.952,.111]],.015,coat)
    for(const [tint,dx] of [[white,.022],[umbra,0]])skin(head,tint,[
      [.957,k*.102,.012,.057+dx,.043+dx],[1.029,k*.119,.007,.043+dx*.63,.051],
      [1.107,k*.147,-.003,.013+dx*.38,.021],[1.13,k*.146,-.005,.004,.006]])
  }
}

export function payneWatch(f){
  f.box(.472,.103,.499,.747,.206,.809,black)
  for(const y of [.019,.19])f.box(.472,y,.499,.788,.038,.847,black)
  const p=placed(f,.384,.471,pi*.239,.209)
  mastiff(p)
  dial(face(p,.019,.323,.129))
}
