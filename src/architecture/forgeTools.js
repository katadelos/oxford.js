// Science Museum Group 1971-156/1, Portslade forge, 1890–1930.
// 750 × 320 × 290 mm overall. London pattern, horn, hole positions,
// staking and block sections are interpretations. For the stock shoes
// see C. C. Sleffel, Working in Metals, pp. 219–222 (©1911, 1916 ed.).
import {placed} from '../core/placement.js'
import {material,reliefColour} from './materials.js'
import {loft,revolve,samples,sweep} from './geometry/surfaces.js'
import {hammer,tongs} from './workshopStock.js'

const sides=[-1,1],range=90
const fitting=(role,tint)=>({...material(role,tint),ornament:tint})
const oak=fitting('wood','#996438'),ash=fitting('wood','#bb8951')
const iron=fitting('iron','#4a4540'),worn=fitting('iron','#989582'),scale=fitting('iron','#292722')
const body=reliefColour('#58514b','iron'),edge=reliefColour('#8a8577','iron')

// The block has to resist splitting across the end grain. Drive staples
// over the projecting toes and belt the whole circumference in two places.
export function smithsAnvil(parent,height){
  const f=placed(parent,0,0,0,height-.32)
  const foot=height-.32
  revolve(f,reliefColour('#7f5636','wood'),[[-foot-.17,.344],[-foot,.335],[-.041,.301],[0,.295]],
    {range:185,steps:14,caps:true,faceted:true})
  for(const y of [-.078,-foot+.109]){
    const r=.301+.034*(-y-.041)/(foot-.041)
    revolve(f,body,[[y-.022,r-.003],[y-.021,r+.009],[y+.021,r+.008],[y+.022,r-.004]],
      {range,steps:14,faceted:true})
    for(const k of sides)f.cyl(k*.034,y,r+.006,.009,.009,.018,worn,8,0,Math.PI/2)
  }
  // Shouldered feet, the narrowed waist and the ledge under the face.
  const base=[[0,.183,.145],[.027,.183,.145],[.045,.172,.139],[.074,.137,.103],
    [.102,.096,.072],[.123,.084,.063],[.151,.083,.061],[.187,.096,.064],
    [.218,.13,.069],[.246,.175,.074],[.258,.182,.075]]
  loft(f,body,base.map(([y,x,z])=>{
    const a=Math.min(.026,x*.23)
    return [[x-a,z],[x,z-a],[x,a-z],[x-a,-z],[a-x,-z],[-x,a-z],[-x,z-a],[a-x,z]]
      .map(([u,v])=>[u,y,v])
  }),{range:185,smooth:false,caps:true})
  for(const k of sides){
    for(const j of sides){
      f.box(k*.126,.059,j*.128,.038,.018,.105,iron,-k*j*.16)
      f.cyl(k*.119,.037,j*.169,.012,.012,.083,worn,8)
    }
    f.box(.018,.159,k*.062,.049,.039,.005,scale)
  }
  // The horn drops below the step. Preserve the change from round to
  // flattened section at its spring, visible from the shoeing floor.
  loft(f,body,[[-.432,.244,.004,.004],[-.387,.241,.018,.014],[-.309,.235,.04,.031],
    [-.245,.228,.058,.044],[-.201,.219,.072,.061],[-.139,.224,.072,.062]]
    .map(([x,y,a,b])=>samples(18,t=>[x,y+b*Math.sin(t*2*Math.PI),a*Math.cos(t*2*Math.PI)],true)),
    {range:185,caps:true})
  f.box(-.185,.274,0,.079,.031,.146,iron)
  f.box(-.186,.29,0,.081,.006,.147,worn)
  loft(f,body,[[.098,.195,.068],[.17,.238,.074],[.196,.248,.074]]
    .map(([x,y,z])=>[[x,y,-z],[x,.272,-z],[x,.272,z],[x,y,z]]),{range:185,smooth:false,caps:true})
  // A square hardy socket through the heel, a smaller pritchel hole
  // behind it. Leave both clear through the working face.
  f.box(.0225,.28,0,.347,.052,.15,iron)
  f.box(.0225,.313,0,.347,.014,.149,worn)
  for(const [a,b] of [[.196,.217],[.249,.275],[.289,.318]]){
    f.box((a+b)/2,.285,0,b-a,.07,.149,worn)
  }
  for(const k of sides){
    f.box(.233,.285,k*.04525,.032,.07,.0585,worn)
    f.box(.282,.285,k*.04075,.014,.07,.0675,worn)
  }
}

function shoe(f,x,y,z,size){
  const path=samples(18,t=>{
    const a=(t-.5)*Math.PI*1.18
    return [x+.064*size*Math.sin(a),y+.073*size*Math.cos(a),z]
  })
  const d=.076*size
  sweep(f,edge,[[x-.048*size,y-d,z],...path,[x+.048*size,y-d,z]],
    [[-.009,-.006],[-.009,.006],[.009,.006],[.009,-.006]],{range,up:[0,0,1],closed:true,caps:true})
  for(const i of [1,3,5,7,11,13,15,17]){
    const [a,b]=path[i]
    f.box(a,b,z+.006,.005,.007,.003,scale)
  }
}

// Leave the fuel bed unlit between heats.
export function fireBed(f,y,width,depth){
  const tuyere=placed(f,0,0,0,y)
  // The inner faces of the firebacks lie 336 and 356 mm behind
  // the nozzle. Bed both the tuyere and the shoe pins in the brick.
  tuyere.cyl(0,.104,-.198,.066,.074,.396,iron,12,0,Math.PI/2)
  tuyere.cyl(0,.104,.001,.049,.049,.007,scale,12,0,Math.PI/2)
  const level=r=>.126*(1-r*r)
  loft(tuyere,reliefColour('#36302c','iron'),[1,.818,.577,.333,.093].map(r=>
    samples(14,t=>[.33*r*Math.sin(2*Math.PI*t),level(r),.18+.255*r*Math.cos(2*Math.PI*t)],true)),
    {range,caps:true,smooth:false})
  for(let i=0;i<39;i++){
    const a=i*2.4,r=Math.sqrt(i/39),x=.33*r*Math.cos(a),z=.18+.255*r*Math.sin(a)
    const h=.056+.024*Math.cos(i*.7)
    tuyere.box(x,level(r)+h*.209,z,h*1.26,h,h,
      {ornament:['#3d3935','#60564a','#35322f','#75665a','#464641'][i%5]},a,.4*Math.sin(i),.36*Math.cos(i))
  }
  // Pair of lugs behind the rail project from the masonry. Tong reins
  // hang below the lip and the jaw ends come back over the bar.
  const lip=placed(tuyere,0,depth-.73,0,0)
  lip.box(0,-.096,.787,width,.034,.032,iron)
  for(const k of sides)lip.box(k*(width/2-.036),-.096,.709,.039,.042,.195,iron)
  for(let i=0;i<4;i++){
    const x=-width/2+.148+.132*i,z=.8,h=.426+.061*(i%3)
    for(const k of sides){
      const path=[[.027,-h,.792],[.015,-.19,z],[0,-.106,z+.006],
        [-.016,-.066,z],[-.019,-.05,.779],[-.01,-.073,.76]]
      sweep(lip,body,path.map(([u,v,d])=>[x+k*u,v,d+.007*k]),
        [[-.006,-.007],[.006,-.007],[.006,.007],[-.006,.007]],{range,closed:true,caps:true,up:[0,0,1]})
    }
    lip.cyl(x,-.106,.806,.014,.014,.039,worn,8,0,Math.PI/2)
  }
  for(let i=0;i<4;i++){
    const x=-.38+.242*i,h=.676+.042*(i%2)
    tuyere.cyl(x,h,-.226,.012,.012,.338,iron,8,0,Math.PI/2)
    const size=.83+.109*i
    for(let j=0;j<(i===2?1:3);j++)shoe(tuyere,x,h-.073*size+.02,-.122+j*.019,size)
  }
}

export function smithsBench(f){
  // Flat fixed jaw and floating screw jaw. The pivot bears on the foot
  // beneath the bench instead of hanging off the top board.
  f.box(.771,.966,.31,.181,.079,.33,iron)
  f.box(.771,.986,.164,.155,.197,.04,iron)
  f.box(.771,1.084,.164,.161,.016,.045,worn)
  for(const k of sides)f.cyl(.771+k*.061,1.014,.369,.012,.012,.021,worn,6)
  f.cyl(.771,.296,-.014,.033,.023,.938,iron,8)
  f.beam(.771,.701,-.014,.771,.973,.164,.066,iron)
  f.beam(.771,.498,-.014,.771,1.062,-.063,.051,iron)
  f.cyl(.771,.513,-.014,.025,.025,.087,worn,8,Math.PI/2)
  f.box(.771,1.047,-.055,.155,.087,.04,iron)
  f.box(.771,1.084,-.055,.161,.016,.045,worn)
  f.cyl(.771,1.019,.034,.021,.021,.317,worn,12,0,Math.PI/2)
  f.cyl(.771,1.019,-.12,.039,.039,.061,iron,12,0,Math.PI/2)
  f.beam(.629,.884,-.123,.847,1.091,-.123,.016,worn)
  for(const [x,y] of [[.629,.884],[.847,1.091]])f.ball(x,y,-.123,.017,.017,.017,worn)

  // Portable shoeing tray with open hand room above the divided well.
  const box=placed(f,-.729,.337,.12,.9265)
  box.box(0,.01,0,.62,.02,.349,oak)
  for(const k of sides){
    box.box(k*.298,.088,0,.024,.152,.349,oak)
    box.box(0,.062,k*.165,.572,.091,.02,ash)
    box.box(k*.267,.139,0,.037,.221,.044,oak)
    for(const j of sides)box.cyl(k*.311,.064,j*.141,.008,.008,.008,iron,8,Math.PI/2)
  }
  box.cyl(0,.225,0,.019,.019,.586,ash,10,Math.PI/2)
  box.box(.069,.056,0,.014,.074,.314,ash)
  for(let i=0;i<14;i++){
    const x=.123+.037*(i%4),z=.117-.071*Math.floor(i/4)
    box.box(x,.03,z,.064,.011,.006,worn,i*1.8)
    box.box(x+.03*Math.cos(i*1.8),.03,z-.03*Math.sin(i*1.8),.012,.017,.014,iron)
  }
  hammer(box,-.239,.02,.049)
  hammer(f,-.144,.9265,.272)
  tongs(f,.071,.9265,.648)
  f.box(.05,.937,.095,.334,.021,.044,worn)
  f.cyl(.275,.944,.095,.017,.019,.137,oak,10,Math.PI/2)
  for(let i=-10;i<=10;i++)f.box(.05+i*.014,.949,.095,.003,.003,.042,iron,.21)
}
