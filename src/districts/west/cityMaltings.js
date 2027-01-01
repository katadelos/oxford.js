// Alfred Barnard, The Noted Breweries III, engraving reproduced in
// L. Woolley, Oxoniensia 75 (2010) p.82 fig.12, left. Six recessed
// panels facing the railway. Four rows of lights below two dormers,
// then the lower eight-bay return with two ventilating caps above.
// 1883, three malting floors and two barley lofts. Modelled c.1907,
// before the sorting office. POX0081074 parcel 381, graveyard to N.
import {pavedApron} from '../../survey/pavedApron.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {run,face,sides,brickHead,gradedSill,pi} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {stoneWash} from '../../architecture/pointedLights.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

const source='Barnard III, in Oxoniensia 75 (2010) p.82 fig.12. POX0081074, plot 381.'
const red=material('brick','#99563e'),rubber=material('brick','#8e402c')
const buff=material('brick','#c09863'),blue=material('brick','#594b46'),iron=material('iron','#343936')
const lead=material('lead','#686868'),slate=material('slate','#51575d')
const timber=material('wood','#69442e'),white=material('paint','#d4c7a8')
const pitch=3.04,eaves=13.75,body=9.49,depth=9.48,growing=25.91

function fenestration(f,x,i,level,narrow=false){
  const barley=level===3,y=1.397+pitch*level
  const w=narrow?1.014:barley?1.351:1.201,h=barley?1.543:1.204
  const sill=y-h/2
  f.opening({id:'floor-'+level+'-'+i,x,y,width:w,height:h,kind:'fixed',rows:barley?5:4,
    lights:narrow?3:4,sill:false,trim:iron,chamber:{station:f.survey(x,0),use:'works'}})
  brickHead(f,x,y+h/2,w,rubber)
  stoneWash(f,{x,sill:sill-.031,width:w,stone:'#c9b295'})
  // Pivoted ventilator occupying the upper two rows. Keep its irons
  // outside the glass and the outer guards clear of the sill's wash.
  const g=retain(f,'malt-ventilator')
  const top=y+h/2-.042,height=(h-.096)*2/(barley?5:4)
  for(const v of [top,top-height])g.box(x,v,-.026,w-.069,.031,.041,iron)
  for(const k of sides){
    const u=x+k*(w/2-.051),v=top-height/2
    g.box(u,v,-.024,.031,height,.043,iron)
    g.box(u,v,.004,.049,.124,.021,iron)
    for(const j of sides)g.cyl(u,v+j*.042,.017,.008,.008,.008,iron,6,0,pi/2)
  }
  if(level===0){
    for(let j=-2;j<=2;j++)g.cyl(x+j*w/5,y+.018,-.012,.009,.009,h-.061,iron,8)
    for(const k of sides)g.box(x,y+k*.399,.002,w+.047,.026,.021,iron)
  }
}

function pilasters(f,n,h,front=false){
  const step=(f.w-.496)/n,limit=front?h-1.913:h-.421
  for(let i=0;i<=n;i++){
    const x=(i-n/2)*step,w=i===0||i===n?.496:.397
    f.box(x,limit/2,.082,w,limit,.165,buff)
    f.box(x,.263,.094,w+.085,.532,.191,blue)
    f.box(x,.563,.098,w+.069,.079,.193,rubber)
    f.box(x,limit-.29,.095,w+.156,.418,.214,buff)
    f.box(x,limit-.531,.094,w+.225,.081,.264,rubber)
    f.box(x,limit-.049,.118,w+.281,.104,.283,blue)
    const tie=retain(f,'tie-rods')
    for(let j=1;j<(front?4:3);j++){
      const y=pitch*j-.121
      tie.box(x,y,.178,.176,.224,.028,iron)
      tie.cyl(x,y,.207,.042,.042,.049,iron,6,0,pi/2)
      tie.cyl(x,y,.238,.018,.018,.017,iron,12,0,pi/2)
    }
  }
  for(const [y,t,d,c] of [[.19,.38,.107,blue],[.427,.094,.133,rubber],
    [limit+.046,.095,.368,buff],[h-.229,.098,.248,rubber],[h-.113,.124,.377,buff]])
    f.course({y,height:t,depth:d,material:c})
  for(let j=1;j<(front?4:3);j++)
    for(const y of [pitch*j-.28,pitch*j-.071])f.box(0,y,.018,f.w,.074,.043,rubber)
  return step
}

function west(f){
  const step=pilasters(f,6,eaves,true)
  for(let i=0;i<6;i++){
    const x=step*(i-2.5)
    for(let j=0;j<4;j++)fenestration(f,x,i,j)
    // Recessed oblongs in the broad frieze. Two courses of oversail
    // bring the eaves back out to the plane of the pilasters.
    for(const k of sides){
      f.box(x,12.718+k*.488,.052,step+.003,.308,.113,buff)
      f.box(x+k*(step/2-.146),12.718,.056,.298,.669,.115,buff)
      f.box(x,12.718+k*.318,.024,step-.29,.074,.068,rubber)
      f.box(x+k*(step/2-.326),12.718,.025,.082,.599,.067,rubber)
    }
  }
  eavesGutter(f,f.w+.33,eaves-.065,.201)
  for(const k of sides)fallPipe(f,k*(f.w/2-.629),eaves-.065,.12,.201)
}

// The raised lettering in the engraving sits ON the steep pitch.
// Keep the inscription in that plane, clear of the two dormer cheeks.
// Hanley's had passed to Hall's in 1896. Retention of old lettering
// by 1907 is uncertain. The tiny proprietor's initials are illegible.
function loftRoof(f,{width,depth:d,eaves:y}){
  const a=width/2+.176,z=.187,r=2.431,b=1.436
  const top=y+r+1.673
  const faces=[],openings=[]
  for(const k of sides){
    const start=k===1?z:-d-z,bend=start-k*b
    faces.push([[-a,y,start],[a,y,start],[a,y+r,bend],[-a,y+r,bend]],
      [[-a,y+r,bend],[a,y+r,bend],[a,top,-d/2],[-a,top,-d/2]])
    for(const u of [-a,a]){
      f.beam(u,y-.049,start,u,y+r-.049,bend,.113,lead)
      f.beam(u,y+r-.049,bend,u,top-.049,-d/2,.113,lead)
    }
    for(const x of [-4.72,4.72]){
      const foot=y+.429,w=1.82,h=1.248,rise=.614
      const front=start-k*.14,back=start-k*(foot+h-y)*b/r,peak=back-k*rise*b/r
      const host=face(f,x,front,k===1?0:pi)
      host.box(0,foot+h/2,-.153,w,h,.303,timber)
      host.gable(0,foot+h,-.153,.306,rise,w,timber,pi/2)
      for(const j of sides){
        const t=x+j*w/2
        faces.push([[t,foot+h,front+.102*k],[t,foot+h,back],[x,foot+h+rise,peak],[x,foot+h+rise,front+.102*k]])
        host.beam(j*.949,foot+h-.045,.041,0,foot+h+rise-.035,.041,.09,white)
        host.box(j*.876,foot+.55,-.437,.073,1.38,.892,lead)
        host.box(j*.756,foot+.53,.026,.119,1.329,.108,white)
      }
      openings.push([[x-.89,start-k*.253],[x+.89,start-k*.253],[x+.89,back],[x,peak],[x-.89,back]])
      host.box(0,foot+.568,.011,1.383,1.081,.027,iron)
      for(let j=-3;j<=3;j++)host.box(0,foot+.557+j*.149,.062,1.356,.028,.149,timber,0,0,.59)
      host.box(0,foot+.588,.124,.069,1.148,.079,white)
      host.box(0,foot-.029,.02,w+.088,.086,.224,lead)
      host.box(0,foot+1.166,.034,w,.095,.115,white)
    }
  }
  // Cut dormer openings solely through the main slopes. Their own
  // roofs close the cut, including the two little triangular valleys.
  const main=faces.splice(0,2).concat(faces.splice(4,2))
  roofPlanes(f,{faces:main,openings,colour:slate,thickness:.082})
  roofPlanes(f,{faces,colour:slate,thickness:.059})
  for(const k of sides){
    const end=face(f,k*width/2,-d/2,k*pi/2)
    const section=[[-d/2,y-.038],[-d/2+b-z,y+r],[0,top],[d/2-b+z,y+r],[d/2,y-.038]]
    loft(end,red,[0,-.295].map(v=>section.map(([x,h])=>[x,h,v])),{caps:true,smooth:false,range:640})
    for(const j of sides){
      const x=j*1.84
      end.box(x,y+.78,.021,.838,1.24,.042,iron)
      for(let r=-3;r<=3;r++)end.box(x,y+.783+r*.152,.058,.812,.036,.148,timber,0,0,.57)
      for(const k of sides)end.box(x+k*.45,y+.777,.046,.074,1.347,.094,timber)
      end.box(x,y+.124,.032,1.013,.083,.153,lead)
      brickHead(end,x,y+1.412,.887)
    }
  }
  for(const [text,h,v] of [['HANLEY',.693,1.352],['CITY BREWERY',.515,.482]])
    inscription(f,{text,height:h,range:640,colour:'#e2dbbe',transform:([u,t,w])=>{
      const c=Math.hypot(b,r)
      return [u,y+((v+t)*r+(w+.024)*b)/c,z+((w+.024)*r-(v+t)*b)/c]
    }})
}

// Open lantern above a two-pitch square kiln. Fold the hips over
// each break in the leadwork. The flared throat and the finial are
// visible in Barnard. Louver pitch and iron straps are inferred.
function kiln(f,x,z,span){
  const g=face(f,x,z)
  const neck=19.51,stages=[[body,span/2],[15.47,2.157],[neck,.714]]
  const ring=([y,w])=>[[-w,y,w],[w,y,w],[w,y,-w],[-w,y,-w]]
  const rows=stages.map(ring),faces=[]
  for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){
    const p=rows[i-1],q=rows[i],k=(j+1)%4
    faces.push([p[j],p[k],q[k],q[j]])
    g.beam(...p[j],...q[j],.093,lead)
  }
  roofPlanes(g,{faces,colour:slate,thickness:.075})
  g.box(0,neck+.01,0,1.55,.153,1.55,lead)
  g.box(0,neck+.47,0,.961,.991,.961,iron)
  const l=retain(g,'kiln-lantern',380)
  for(let i=0;i<4;i++){
    const side=face(l,0,0,i*pi/2)
    side.box(.627,neck+.5,.627,.126,.869,.126,white)
    for(let j=0;j<5;j++)side.box(0,neck+.187+j*.147,.626,1.147,.034,.162,timber,0,0,.61)
    side.box(0,neck+.943,.682,1.459,.126,.104,white)
  }
  roofPlanes(g,{wings:[{width:1.735,depth:1.735,y:neck+1.002,rise:.491,hip:.8675}],colour:lead,thickness:.047})
  g.cyl(0,neck+1.585,0,.049,.111,.443,iron,12)
  g.ball(0,neck+1.77,0,.108,.121,.108,lead)
}

// The projecting cage is on the short south return. Leave the whole
// six-bay west front uninterrupted. The sack doors open over a pair
// of heavy brackets and the weatherboards lap down over the joist ends.
function hoist(f,x){
  for(let i=0;i<4;i++){
    const sill=pitch*i+.131
    f.door({id:'sack-'+i,x,sill,width:1.989,height:2.45,kind:'boarded',paired:true,paint:'#553923'})
    f.box(x,sill+2.53,.029,2.36,.165,.206,timber)
    if(i>0)f.box(x,sill-.067,.122,2.217,.144,.346,iron)
  }
  const g=face(f,x,0),w=3.111
  for(const k of sides){
    g.box(k*1.311,8.43,.692,.19,.248,1.571,timber)
    g.beam(k*1.311,6.94,.028,k*1.311,8.39,1.297,.156,timber)
    g.box(k*1.431,10.367,1.327,.164,3.938,.157,timber)
    g.box(k*1.392,11.592,.659,.146,6.382,1.296,timber)
    g.box(k*1.243,11.302,1.296,.317,5.888,.129,timber)
    g.box(k*1.274,13.515,.604,.606,2.41,1.346,timber)
    g.box(k*.955,10.896,1.35,.128,4.922,.189,white)
    g.beam(k*1.586,14.53,1.526,0,15.264,1.526,.111,white)
  }
  g.box(0,8.506,.763,2.994,.17,1.549,timber)
  g.box(0,12.87,.681,w,.178,1.393,timber)
  g.box(0,13.756,.585,1.994,1.782,1.174,timber)
  g.gable(0,14.548,.662,1.422,.736,w,timber,pi/2)
  g.box(0,13.726,1.205,1.407,1.257,.078,iron)
  for(let i=-3;i<=3;i++)g.box(.229*i,13.726,1.244,.035,1.242,.046,white)
  for(let j=-2;j<=2;j++)g.box(0,13.726+j*.301,1.247,1.427,.041,.054,white)
  const details=retain(g,'sack-hoist')
  for(let i=0;i<33;i++)for(const k of sides)
    details.box(k*1.476,8.601+i*.181,.668,.033,.205,1.319,timber,0,.108*k)
  for(let i=0;i<6;i++){
    const y=8.738+i*.155
    details.box(0,y,1.388,2.815,.036,.04,iron)
  }
  for(let i=-4;i<=4;i++)details.box(i*.351,9.092,1.391,.029,1.046,.036,iron)
  g.box(0,12.602,1.293,.197,.201,2.613,timber)
  for(const k of sides){
    details.box(k*.074,12.515,2.427,.018,.426,.113,iron)
    details.cyl(k*.064,12.333,2.427,.118,.118,.034,iron,20,pi/2)
    details.cyl(0,11.181,2.427+k*.095,.011,.011,2.349,timber,9)
  }
  details.cyl(0,12.333,2.427,.098,.098,.116,lead,20,pi/2)
  details.cyl(0,10.013,2.427,.087,.087,.098,iron,20,pi/2)
  details.cyl(0,9.897,2.427,.027,.027,.232,iron,10)
  roofPlanes(g,{wings:[{width:w+.18,depth:1.783,z:.781,y:14.602,rise:.739,yaw:pi/2}],colour:slate,thickness:.09})
}

function stack(f){
  // The furnace chimney rises separately beyond the engine house.
  f.block(0,0,1.98,1.98)
  f.box(0,1.32,0,1.98,3.773,1.98,red)
  for(const [y,w,h,c] of [[3.19,2.12,.14,blue],[3.347,1.994,.183,buff],[3.512,1.825,.179,red]])
    f.box(0,y,0,w,h,w,c)
  f.cyl(0,8.32,0,.514,.852,9.592,red,8)
  for(const [y,r,h,c] of [[12.563,.541,.103,blue],[12.941,.603,.119,buff],
    [13.13,.647,.26,red],[13.321,.719,.126,buff],[13.422,.744,.077,blue]])
    f.cyl(0,y,0,r,r,h,c,8)
  f.cyl(0,13.467,0,.478,.478,.027,iron,16)
  f.flue(0,13.49,0)
}

export function cityMaltings(){
  const base=run(-426.37,381.941,-425.918,401.438)
  function block(id,x,z,width,d,h,rise,buildRoof){
    const g=placed(base,x,-z,0,0)
    g.w=width
    return streetRange({id:'st-thomas/maltings/'+id,source,period:1907,depth:d,eaves:h,
      wall:red,gableEnds:sides,frontDepth:.257,endDepth:{'-1':.235,1:.235},
      roof:{kind:'hipped',rise,cover:slate},eavesTrim:false,
      inferred:'Proportions from Barnard. Internal division of the roof, east and north elevations, joinery and colours estimated.'},g,buildRoof)
  }
  const loft=block('lofts',0,0,base.w,depth,eaves,4.104,loftRoof)
  west(loft.front)
  for(const k of sides){
    const f=loft.ends[k]
    f.box(0,eaves-.197,.04,f.w,.144,.097,buff)
    const n=k<0?3:1
    for(let i=0;i<n;i++){
      const x=k===1?-2.68:(i-1)*2.99
      for(let j=0;j<4;j++)fenestration(f,x,i,j)
    }
    if(k===1){
      f.door({id:'yard',x:-.334,width:1.167,sill:gradedSill(f,-.334,1.167),height:2.419,kind:'boarded'})
      hoist(f,2.037)
      // A hard standing for the sack truck from the threshold to
      // the dray. Break the bond under the two lines of wheels.
      pavedApron(f,-4.71,0,9.422,5.712,13,8,.081,.048)
      for(const u of [-1.232,3.506]){
        const g=retain(f,'door-guards')
        g.cyl(u,.409,.278,.061,.096,.743,iron,14)
        g.cyl(u,.758,.278,.075,.075,.056,iron,14)
        g.ball(u,.782,.278,.068,.041,.068,iron)
        g.cyl(u,.136,.278,.106,.115,.082,iron,14)
        g.block(u,.278,.218,.227,false)
      }
    }
  }
  for(let i=-2;i<=2;i++)fenestration(loft.rear,i*3.174,i,3)
  eavesGutter(loft.rear,base.w,eaves-.061,.201)
  const floor=block('growing',0,depth,base.w,growing,body,7.41,(g,{width:w})=>{
    const r=growing/2
    // Eight bays beneath the lower south roof, with the two kilns
    // side by side on the churchyard half of the plan.
    roofPlanes(g,{wings:[{x:w/2-4.545,z:-r,width:growing+.118,depth:9.421,
      y:body,rise:3.59,hip:4.068,yaw:pi/2}],colour:slate,thickness:.117})
    const span=w-9.114
    for(const z of [-5.409,-17.294])kiln(g,-4.57,z,span+.21)
    for(const [z,d] of [[-11.343,1.55],[-24.243,3.36]])
      roofPlanes(g,{wings:[{x:-4.57,z,width:span+.19,depth:d,y:body,
        rise:.492,hip:.41}],colour:slate,thickness:.073})
  })
  for(const k of sides){
    const f=floor.ends[k],step=pilasters(f,8,body)
    for(let i=0;i<8;i++){
      const x=(i-3.5)*step
      for(let j=0;j<3;j++){
        // The south lean-to in the valuation plan backs against the
        // growing floor. Leave a blind wall up to its ridge.
        if(k===1&&i>0&&j===0)continue
        fenestration(f,x,i,j,true)
      }
    }
    eavesGutter(f,f.w,body-.053,.19)
    for(const x of [-3.31,.31,3.31])fallPipe(f,x*step,body-.053,k===1&&x>0?3.075:.079,.19)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    fenestration(floor.rear,-1.58-3.09*i,i,j)
  const engine=block('engine',-4.675,depth+growing,10.131,9.698,10.276,2.493)
  for(const f of [engine.left,engine.right,engine.rear]){
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      if(!j&&!i&&f!==engine.left)
        f.door({id:'boiler',x:0,width:2.316,height:2.687,kind:'boarded',paired:true,
          sill:gradedSill(f,0,2.316)})
      else fenestration(f,i*2.917,i,j)
    }
    eavesGutter(f,f.w,10.19,.18)
    fallPipe(f,f.w/2-.362,10.19,.12,.18)
  }
  stack(face(base,5.497,-43.89))
}
