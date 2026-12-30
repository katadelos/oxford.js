import {building} from '../architecture/building.js'
import {roof,dormerPediment} from './ladyMargaretWordsworthRoof.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {carving} from '../architecture/ornament/relief.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {sweep,samples} from '../architecture/geometry/surfaces.js'
import {retain} from '../core/placement.js'
import {fallPipe,eavesGutter} from '../architecture/roofs/eavesIron.js'
import {crown,portal,stairWidth,flight,endLanding,gardenLanding} from './ladyMargaretWordsworthDoor.js'
import {facingDepth} from '../core/facade.js'
import {brick,tile,stone,cream} from './norhamSite.js'

// The Builder, 1897, "Wordsworth Building, Lady Margaret Hall, Oxford"
// (Cosmo Books plate 32498188821). The older hall is visible at left.
// Contrary to the four Dutch gables in HE 1046693 the labelled photograph
// shows a hipped roof, segmental crowns and little triangular dormers.
const wall=material('brick',brick),dress=material('ashlar',stone),paint=material('paint',cream)
const width=29.4,depth=12.6,eaves=10.5,base=-1.25,rise=2.45
const centre=-2.55,breakWidth=9.6,offset=.89,upper=11.79
const axes=[-12.25,-9.63,5.43,8.55,11.56]
const floors=[2.98,6.78,10.03],heights=[2.11,2.21,1.59]

// At the nearer corner in The Builder the bars form four lights
// across. The narrow service sashes have only two (Taunt POX0110480).
// The box and slipping sashes use the measured timber sections. Carry
// a narrow quirk round the outer stone trim and die into the sill horns.
const cut=reliefColour(dress)
const surround=[[0,-.014],[0,.021],[.004,.027],[.011,.027],[.011,.023],
  [.015,.023],[.015,.031],[.021,.036],[.063,.036],[.071,.028],[.071,-.014]].map(([d,v])=>[-d,v])
function light(f,id,x,floor,w=1.24,y=floors[floor],height=heights[floor],lights=w<1?2:4){
  const rows=height<.7?2:height<2?4:6
  // The elevations give the room heights. Furnishing and use are
  // choices, with storage low down and chambers under the hips.
  f.opening({id,kind:'sash',x,y,width:w,height,lights,rows,trim:paint,sill:dress,
    chamber:{station:f.survey(x,0),use:y<1?'store':floor===2?'chamber':'college'}})
  const a=x-w/2,b=x+w/2,t=y+height/2,u=y-height/2+.004
  sweep(f,cut,[[a,u,0],[a,t,0],[b,t,0],[b,u,0]],surround,
    {closed:true,caps:true,up:[0,0,1]})
}

function quoins(f,count=27,returning=false){
  // Five brick courses to a stone, alternating long and short faces.
  const g=carving(f,{colour:dress,range:640})
  for(const k of sides)for(let i=-3;i<count;i++){
    const w=(i+Number(returning))%2?.284:.457
    g.block(k*(f.w/2-w/2+.017),.19+i*.38,-.009,w+.034,.376,.043,.005)
  }
}

export function belt(f,{around=[],from,to,mitres=[1,1]}={}){
  f.moulding({y:4.905,colour:dress,mitres,around,from,to,
    profile:[[-.012,-.162],[.032,-.162],[.036,-.154],[.046,-.154],[.05,-.162],
      [.062,-.162],[.068,-.156],[.068,.131],[.064,.137],[.035,.162],[-.012,.162]]})
}

// The eaves end at the face of each little gable. The gutter irons
// are let into the fascia. Keep the bends clear of the projecting belt.
const lip=profile(-.019,-.231).projection(.091).fillet(.016).cavetto(.028,.037)
  .fillet(.009).projection(.045).ovolo(.033,.037).fillet(.012)
  .projection(.037).drip(.017,.007).projection(.021).fillet(.083).weather(.253,.037)
function cornice(f,open,pipes){
  f.moulding({y:eaves,colour:paint,mitres:[1,1],stopAt:open.map(([x,width])=>({x,width})),profile:lip.points})
  let start=-f.w/2-.311
  for(const [x,width] of [...open,[f.w/2+.311,0]]){
    const end=x-width/2
    eavesGutter(f,end-start,eaves+.013,.319,(end+start)/2)
    start=x+width/2
  }
  for(const x of pipes)fallPipe(f,x,eaves+.013,groundLevel(f,x,.246),.319,.128)
}

function dormer(f,id,x){
  const w=1.56
  f.aperture({x,width:w,base:9.08,top:eaves})
  const d=f.elevation(id,face(f,x,0),{width:w,base:9.08,top:11.03,skin:true,wall:paint})
  light(d,'sash',0,2,1.15)
  dormerPediment(d)
}

// POX0331920 confirms the west end repeats the central arched entrance
// and raised sash between dormers. The adjoining Talbot range dates that
// view later than the catalogue's 1895. Omit it for the detached phase.
function endWall(f,east){
  quoins(f,27,true)
  belt(f)
  for(const k of sides){
    const x=3.65*k
    for(let i=0;i<2;i++)light(f,'room-'+k+'-'+i,x,i)
    dormer(f,'dormer-'+k,x)
  }
  cornice(f,[[-3.65,1.56],[0,3.36],[3.65,1.56]],[-1.987])
  portal(f,true,base)
  light(f,'principal',0,1,1.56,6.79,2.32)
  f.aperture({x:0,width:3.36,base:8.56,top:eaves})
  const d=f.elevation('attic',face(f,0,0),{width:3.36,base:8.56,top:11.22,skin:true})
  const ends=retain(d,'crown-bed',380)
  for(const k of sides){
    d.box(k*1.61,10.904,-1.267,.14,.878,2.22,wall)
    d.box(k*1.61,11.175,.156,.14,.183,.312,wall)
    ends.box(k*1.286,11.206,.137,.81,.034,.304,dress)
    for(let i=0;i<4;i++)ends.box(k*(1.52-.17*i),11.124,.123,.079,.142,.277,dress)
  }
  light(d,'principal',0,2,1.54,9.891,2.18)
  // The upper key breaks the raking shadow above its taller sash.
  for(const [host,y,z] of [[f,8.014,.127],[d,11.046,.328]]){
    const g=carving(host,{colour:dress,range:380})
    g.slab([[-.154,y],[.154,y],[.238,y+.458],[-.238,y+.458]],-.011,z+.011,.011)
  }
  crown(d,11.22,3.72,.887,.288,-.164,wall)
  if(east){
    // Two black holes in the 1897 plate, low against the lawn under
    // the garden-side sash. Interpret as air bricks with a louvred face.
    const grille=retain(f,'air-bricks'),iron=material('iron','#443c34')
    for(const x of [-5.07,-3.649]){
      const y=groundLevel(f,x)+.382
      f.aperture({x,width:.206,base:y-.078,top:y+.078})
      grille.box(x,y,-.149,.208,.157,.025,iron)
      for(let i=-2;i<=2;i++)grille.box(x,y+i*.029,-.037,.207,.008,.044,iron,0,0,.44)
      for(const k of sides)grille.box(x+k*.094,y,-.064,.013,.157,.071,iron)
    }
  }
}

// Garden photograph. Two dormers to the west, three on the longer
// eastern arm. The three central axes rise intact through the eaves.
function garden(f){
  quoins(f)
  f.cut(centre,(eaves+base)/2,breakWidth,eaves-base)
  const breaks=axes.map(x=>[x,1.56])
  breaks.splice(2,0,[centre,breakWidth])
  cornice(f,breaks,[-13.34,-8.36,4.36,12.64])
  belt(f,{around:[{x:centre,width:breakWidth,projection:offset}]})
  axes.forEach((x,i)=>{
    for(let j=0;j<2;j++)light(f,'room-'+i+'-'+j,x,j)
    dormer(f,'dormer-'+i,x)
  })
}

// Two tall pilasters share the same lower bed as the sill brackets.
// The joint under the saloon sill and the projecting capital are clear
// in the plate. Profiles, joints behind the pilasters and the underside
// of each console are inferred from the sequence of highlights.
function order(f,k){
  const g=face(f,k*1.58,0),a=.222
  g.box(0,8.201,.086,2*a,5.833,.224,dress)
  const plinth=profile(-.036,5.067).projection(.171).fillet(.116)
    .weather(.039,.012).fillet(.012).torus(.029,.058)
    .projection(-.017).fillet(.008).scotia(.022,.03).fillet(.01)
    .torus(.022,.044).weather(.025,.009).fillet(.009).cavetto(-.047,.028)
  const head=profile(-.038,10.84).projection(.061).fillet(.009)
    .torus(.018,.033).fillet(.009).projection(-.011).fillet(.083)
    .ovolo(.078,.066).fillet(.013).projection(.046).fillet(.06)
    .projection(.027).drip(.025,.009).projection(.037).fillet(.123)
    .weather(.263,.057)
  for(const shape of [plinth,head])course(g,cut,[[-a,0,-.012],[-a,0,.198],[a,0,.198],[a,0,-.012]],shape.points)
  const bracket=profile(-.024,5.067).projection(.148).fillet(.033).projection(.032)
    .fillet(.018).cavetto(.029,.05).cymaRecta(.108,.181).ovolo(.034,.064)
    .fillet(.008).projection(.017).fillet(.036)
  const x=k*.645
  course(f,cut,[[x-.133,0,0],[x+.133,0,0]],bracket.points)
}

function entablature(f){
  const g=retain(f,'garden-cornice',380),a=breakWidth/2
  const bed=profile(-.023,11.293).projection(.179).fillet(.089).projection(.026)
    .fillet(.018).ovolo(.044,.056).projection(.018).fillet(.012)
    .projection(-.029).fillet(.126).projection(.087).drip(.029,.007)
    .projection(.022).fillet(.073).projection(-.028).fillet(.022)
    .cymaReversa(.052,.073).projection(.012).fillet(.021).weather(.4,.014)
  course(g,cut,[[-a,0,-3.68],[-a,0,0],[a,0,0],[a,0,-3.68]],bed.points)
  // Turn the dentils round the cheek. The rising roof absorbs the
  // last few on either flank, just beyond the re-entrant wall angle.
  const size=.245
  for(let i=-19;i<=19;i++)g.box(i*size,11.52,.236,.117,.128,.116,dress)
  for(const k of sides)for(let j=0;j<12;j++)g.box(k*(a+.236),11.52,-j*size,.116,.128,.117,dress)
}

function saloon(f){
  const g=carving(f,{colour:dress,range:380})
  light(f,'saloon',0,1,1.53,6.76,2.231)
  light(f,'upper',0,2,1.34,10.2,1.59)
  const bed=profile(-.026,5.484).projection(.077).drip(.022,.008).projection(.024)
    .fillet(.071).weather(.024,.014).fillet(.028).weather(.099,.024)
  course(f,cut,[[-.923,0,0],[-.923,0,.286],[.923,0,.286],[.923,0,0]],bed.points)
  const hood=profile(-.016,7.938).projection(.06).fillet(.014).ovolo(.034,.037)
    .fillet(.012).projection(.054).fillet(.058).weather(.132,.008)
  course(f,cut,[[-.972,0,0],[-.972,0,.198],[.972,0,.198],[.972,0,0]],hood.points)
  crown(f,8.064,2.168,.517,.25,-.03,dress)
  // A central raised key interrupts the shadow of the hood.
  g.slab([[-.091,7.941],[-.156,8.529],[-.116,8.623],[.116,8.623],
    [.156,8.529],[.091,7.941]],-.009,.325,.007)
  for(const k of sides){
    const x=k*.252
    const path=samples(17,t=>{
      const angle=(t*1.325-.26)*pi,r=.14-.101*t
      return [x+k*r*Math.cos(angle),8.248+r*Math.sin(angle),.267]
    })
    g.tube(path,.028,{steps:10,caps:true})
  }
}

function pavilion(model,s){
  const h=upper
  const f=model.elevation('garden-entrance',s,{skin:true,width:breakWidth,top:h})
  s.block(0,-offset/2,breakWidth,offset)
  // Quoins turn onto the two short flanks. Carry the high wall up
  // through the parent roof until the tiles close against the return.
  for(const k of sides){
    s.box(k*(breakWidth-facingDepth)/2,(h+base)/2,-(offset+facingDepth)/2,
      facingDepth,h-base,offset-facingDepth,wall)
    const cheek=face(s,k*breakWidth/2,-offset/2,k*pi/2)
    const g=carving(cheek,{colour:dress,range:640})
    for(let i=-3;i<30;i++){
      const w=i%2?.457:.284
      g.block(-k*((offset-w)/2+.017),.19+i*.38,-.009,w+.034,.376,.043,.005)
    }
    s.box(k*(breakWidth-facingDepth)/2,(h+eaves)/2,-2.65,facingDepth,h-eaves,3.52,wall)
  }
  quoins(f,30)
  for(const k of sides){
    const x=3.14*k
    for(let i=0;i<3;i++)light(f,'room-'+k+'-'+i,x,i,1.27,i===2?10.2:floors[i])
    carving(f,{colour:dress}).block(x,8.181,-.009,.173,.472,.162,.007)
    carving(f,{colour:dress}).block(x,4.205,-.009,.173,.372,.148,.007)
    order(f,k)
  }
  portal(f,false,base)
  saloon(f)
  entablature(f)
  crown(f,h,5.16,1.53,.159,-1.406,wall)
}

// POX0110480 (catalogued 1895, despite the 1896 opening) looking west:
// plain cornice over flush attic sashes. The first narrow light starts
// above a basement vent. The service wing obscures the rest of this side.
function approach(f){
  quoins(f)
  cornice(f,[],[-12,-9.935,2.5,11.36])
  // Return into the two re-entrant angles of the service wing.
  belt(f,{to:-8,mitres:[1,-1]})
  belt(f,{from:2,mitres:[-1,1]})
  for(const [i,x] of [-13.12,-10.89,-9.021,3.61,6.53,9.66,12.98].entries()){
    const narrow=i===0||i===2
    for(let j=0;j<3;j++){
      light(f,'court-'+i+'-'+j,x,j,narrow?.86:1.253,
        j===2?9.254:floors[j],narrow?[1.184,1.24,1.103][j]:[2.096,2.175,1.468][j],narrow?2:3)
    }
    if(narrow)light(f,'cellar-'+i,x,0,.767,.573,.555)
  }
}

export function wordsworth(p){
  const s=face(p,0,depth/2)
  const w=width/2,d=depth/2,step=stairWidth/2,foot=w+endLanding+flight
  const front=d+offset,apron=front+gardenLanding+flight
  const model=building(s,{id:'lady-margaret/wordsworth',period:1898,width,depth,base,eaves,wall,
    outline:[[-w,-d],[w,-d],[w,-step],[foot,-step],[foot,step],[w,step],[w,d],
      [centre+breakWidth/2,d],[centre+breakWidth/2,front],[centre+step,front],
      [centre+step,apron],[centre-step,apron],[centre-step,front],
      [centre-breakWidth/2,front],[centre-breakWidth/2,d],[-w,d],[-w,step],
      [-foot,step],[-foot,-step],[-w,-step]].map(q=>p.survey(...q)),
    roof:{kind:'hipped',cover:tile,rise},
    source:'1898 OS inset, Wright & Wright 17 Norham Gardens p.12. The Builder 1897 Wordsworth Building (32498188821), POX0110480, POX0331920, HE 1046693.',
    inferred:'Plate proportions, west doorway detail, rear beyond first bays and stack depths.'})
  s.block(0,-depth/2,width,depth)
  // Four cut skins close the shell. Leave the volume behind them hollow.
  garden(model.elevation('garden',s,{skin:true}))
  pavilion(model,face(s,centre,offset))
  approach(model.elevation('approach',face(s,0,-depth,pi),{skin:true}))
  for(const k of sides){
    const plane=face(p,k*width/2,0,k*pi/2)
    endWall(model.elevation(k<0?'west':'east',plane,{width:depth,skin:true}),k>0)
  }
  roof(p,model,{width,depth,eaves,rise,centre,breakWidth,offset,axes,upper})
}
