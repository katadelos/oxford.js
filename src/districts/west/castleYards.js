import {Color,Vector2,ShapeUtils} from 'three'
import {run,face,pi,groundLevel,sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {parcel} from '../../landscape/cover.js'
import {building} from '../../architecture/building.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {castleGrille} from './castleFortScreen.js'
import {stone,dress,pale,iron,grille,skin} from './castleStone.js'

const source='POX0582104, AHC/10019 fig.7, POX0102527 (Taunt 1907) from Castle Ditch, POX0089619.'
const baseStone=material('rubble','#92836c'),brick=material('brick','#93614a')
const southwest=[-51.9,393.12],northwest=[-60.42,346.16]
const south=[southwest,[-38.66,400.12],[-21.17,417.91],[-7.89,431.67],[2.14,437.71],
  [16.54,437.78],[27.59,433.91],[41.7,426.31],[54.93,412.77],[62.19,399.58],
  [64.25,392.36],[44.04,378.57],[39.46,374.43]]
const north=[northwest,[-47.69,343.18],[-33.34,341.16],[-19.35,338.82],[-6.19,342.4]]

// The wall steps, rather than following each local hollow. The two
// returns from the tower inherit the measured curtain's end datums.
function boundary(id,points,height=5.38){
  const high=height===5.38,depth=high?.81:height>2.5?.457:.372
  let datum
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),w=f.w
    if(i===1&&high){
      const last=id==='south'?[-56.36,388.03]:[-71.31,361.2]
      datum=run(...last,...points[0]).datum
    }else if(datum===undefined||Math.abs(f.datum-datum)>(high?.6:.316))datum=f.datum
    const y=height+datum-f.datum,base=Math.min(-1.49,groundLevel(f,w/2)-.74,groundLevel(f,-w/2)-.74)
    const p=face(f,0,depth/2)
    const model=building(p,{id:'oxford-castle/walls/'+id+'-'+i,width:w,depth,base,eaves:y+(high?1.1:0),wall:stone,
      period:'c.1907',source,inferred:'Wall steps, yard heights, pier depths and surviving stretches of the screen.'})
    model.elevation('outer',p)
    f.block(0,0,w,depth)
    f.box(0,(y+base)/2-.093,0,w+.064,y-base-.186,depth,stone)
    f.box(0,y-.095,0,w+.136,.19,depth+.183,dress)
    if(!high)continue
    for(const [v,h,d] of [[.55,.23,1.03],[2.49,.148,.98],[4.756,.194,1.061]])
      f.box(0,y-5.38+v,0,w+.161,h,d,dress)
    const count=Math.max(1,Math.round(w/4.39)),spacing=w/count
    for(let j=0;j<count;j++){
      const x=j*spacing-w/2
      f.box(x,(y+base)/2,0,.443,y-base,1.121,baseStone)
      f.box(x,y-.182,0,.537,.242,1.252,dress)
      f.box(x,y+.462,0,.248,1.05,.357,brick)
      f.obstacle(x,0,.458,1.118)
    }
    castleGrille(f,w,y)
  }
}

// Doorways between yards are offset, so that exercising and work
// parties could not see straight across the gaol. Keep the gap in the
// obstacles too. At the outer line only the staffed gates pierce it.
function division(id,from,to,height,station=.5,gap=1.334){
  const s=run(...from,...to),x=s.w*(station-.5)
  boundary(id+'-a',[from,s.survey(x-gap/2,0)],height)
  boundary(id+'-b',[s.survey(x+gap/2,0),to],height)
  for(const k of sides){
    const u=x+k*(gap/2+.17)
    s.box(u,height/2-.43,0,.347,height+1.02,.638,dress)
    s.box(u,height+.115,0,.481,.205,.755,pale)
    s.obstacle(u,0,.347,.638)
  }
  if(height>2.5)s.box(x,height-.26,0,gap+.45,.317,.538,dress)
}

function separateYards(){
  // POX0582104: five wedge-shaped walks below a rounded observation
  // room. A change to the rear yard is possible by POX0640615 but that
  // exposure does not resolve these thin walls. Retain the earlier fan.
  const centre=[36.46,394.41],s=site(0,0,...centre,.396),r=2.063,h=4.549,n=10
  const vertices=Array.from({length:n},(_,i)=>[r*Math.sin(2*pi*i/n),r*Math.cos(2*pi*i/n)])
  const m=building(s,{id:'oxford-castle/b-wing/watch',width:r*2,depth:r*2,eaves:h,base:-1,wall:stone,
    period:'c.1907',source,inferred:'Observation room roof and sight slits. The former separate walks may be residual divisions.' ,
    outline:vertices.map(q=>s.survey(...q))})
  const w=2*r*Math.sin(pi/n),d=r*Math.cos(pi/n)
  for(let i=0;i<n;i++){
    const p=face(s,0,0,(i+.5)*pi*2/n),f=skin(m,'facet-'+i,face(p,0,d),w,-1,h)
    if(i<3||i>6)grille(f,'watch',0,3.286,.781,.716,3)
    else if(i===3)f.door({id:'warder',width:.945,height:2.18,sill:.105,paint:'#463724',kind:'boarded'})
    p.obstacle(0,d/2,w,d)
    f.box(0,h-.079,-.076,w+.12,.175,.409,dress)
  }
  s.footprintPolygon(vertices)
  s.cyl(0,h+.581,0,.117,2.253,1.207,'#50555b',n)
  s.cyl(0,h+1.286,0,.091,.089,.362,iron,7)
  const tips=[[23.38,397.27],[25.313,400.864],[28.39,403.712],[32.324,405.884],[36.76,406.914],[41.024,406.712]]
  // Access each pen separately off the outer walk. There is no
  // lateral opening between two prisoners on adjoining walks.
  for(const [i,tip] of tips.entries()){
    const ray=run(...centre,...tip),from=ray.survey(1.91-ray.w/2,0)
    boundary('spoke-'+i,[from,tip],2.403)
    if(i)division('walk-'+i,tips[i-1],tip,2.445,.498,1.126)
  }
}

function yards(){
  boundary('south',south)
  boundary('north',north)
  // The motte's west wall is in castleFort. The three different wall
  // heights at its foot belong to the drill ground, garden and gaol.
  boundary('motte-road',[[-49.38,264.71],[-22.34,277.19],[5.91,292.98]],1.29)
  boundary('drill-entrance',[[-49.38,264.71],[-48.04,275.58]],1.62)
  division('motte-staff',[-47.95,334.62],[-36.19,335.23],1.747,.438)
  boundary('motte-foot',[[-36.19,335.23],[-25.1,335.69],[-23.81,332.35]],1.747)
  boundary('garden-wall',[[-19.35,338.82],[-20.87,331.622]],1.682)
  division('mound-entrance',[-20.87,331.622],[-13.31,327.514],1.382,.465,2.77)
  boundary('garden',[[-13.31,327.514],[-3.1,313.16],[3.27,298.01]],1.382)
  division('garden-entrance',[-.52,332.59],[9.02,315.93],1.621,.295,2.406)
  boundary('garden-return',[[9.02,315.93],[19.88,315.95]],1.635)
  division('staff',[-47.95,334.62],[-47.69,343.18],1.864,.295)
  division('debtors',[-33.34,341.16],[-31.21,357.14],3.518,.415)
  division('debtors-east',[-14.82,340.26],[-24.77,353.13],3.432,.54)
  boundary('shoe-drill',[[-30.73,360.15],[-25.63,376.32],[-32.92,382.21]],3.167)
  division('debtors-south',[-36.41,364.14],[-27.11,377.43],2.914,.35)
  boundary('mill-yard',[[-65.772,373.78],[-57.31,371.77]],2.828)
  division('wheel-yard',[-51.71,377.24],[-47.23,376.61],2.828)
  boundary('wheel-return',[[-35.1,379.53],[-32.92,382.21]],2.828)
  division('work-yard',[-44.81,396.81],[-35.98,385.73],2.746,.255)
  division('ward-yard',[-25.63,376.32],[-17.25,369.98],2.813,.493)
  division('stores',[-34.61,404.25],[-27.93,399.57],3.344,.47)
  boundary('store-return',[[-21.18,394.14],[-21.92,392.04]],3.344)
  division('exercise',[-17.24,386.8],[-7.08,378.682],3.354,.514,1.64)
  boundary('crank',[[-9.68,414.83],[-9.34,418.47],[-12.09,423.82],[-24.731,413.77]],3.072)
  division('crank-north',[-21.18,394.14],[-17.56,399.36],3.072,.55)
  division('east', [9.25,391.61],[18.21,407.69],2.844,.695)
  division('east-airing',[18.21,407.69],[24.345,396.45],3.174,.48)
  division('office-entrance',[24.345,396.45],[30.48,385.21],3.174,.786,1.469)
  division('office-walk',[28.12,389.54],[33.13,391.42],2.427,.553)
  boundary('walk-return',[[33.13,391.42],[34.8,393.04]],2.427)
  division('women',[18.21,407.69],[38.46,412.33],3.234,.67)
  boundary('linen',[[38.46,412.33],[40.171,418.63],[41.7,426.31]],2.717)
  division('b-north',[39.46,374.43],[33.36,380.74],3.134,.53)
  division('service',[48.62,387.87],[50.61,382.93],2.77,.456)
  separateYards()
}

// Keep the survey falls. Subdivide the metalling on the long sides of
// each triangle to catch the hollow below the staff house.
function paving(){
  const s=site(0,0,0,350),draw=mouldings(s,640)
  const court=new Color('#9b8f7c'),shale=new Color('#918776'),walk=new Color('#b4a58a')
  function patch(plan,tint,lift=.046){
    const at=plan.map(([x,z])=>[x,groundLevel(s,x,z-350)+lift,z-350])
    function lay(a,b,c,depth){
      if(depth<16){
        const length=(p,q)=>(p[0]-q[0])**2+(p[2]-q[2])**2
        const ab=length(a,b),bc=length(b,c),ca=length(c,a)
        if(ab>=ca&&ab>=bc)[a,b,c]=[c,a,b]
        else if(ca>=bc)[a,b,c]=[b,c,a]
        const x=(b[0]+c[0])/2,z=(b[2]+c[2])/2,y=groundLevel(s,x,z)+lift
        if(length(b,c)>21||Math.abs(y-(b[1]+c[1])/2)>.016){
          lay(a,b,[x,y,z],depth+1)
          lay(a,[x,y,z],c,depth+1)
          return
        }
      }
      draw(tint,a,c,b)
    }
    for(const [a,b,c] of ShapeUtils.triangulateShape(plan.map(p=>new Vector2(...p)),[]))
      lay(at[a],at[b],at[c],0)
  }
  // Register the same ground outlines for the city's grass cover.
  function gravel(plan,tint,lift){
    parcel(plan,{colour:'#'+tint.getHexString(),height:0,priority:21})
    patch(plan,tint,lift)
  }
  gravel([[35.03,310.49],[41.6,314.24],[40.54,322.32],[29.93,348.74],[46.28,361.65],
    [41.39,369.41],[24.63,365.87],[1.07,350.33],[-.19,341.08],[6.8,321.8],[24.93,315.75]],court,.054)
  gravel([[2.23,334.383],[-.52,332.59],[-1.36,333.88],[-4.57,331.79],[-5.26,332.85],
    [-10.37,329.52],[-19.43,334.43],[-21.13,331.04],[-9.66,322.16],
    [3.38,302.77],[22.66,310.32],[18.94,315.4],[6.8,321.8]],walk)
  // Two parallel garden plots and a narrow central path from the
  // governor's porch. Leave the drive and the gate towards the well.
  const turf=new Color('#7a8147'),soil=new Color('#776047')
  function bed(a,b,width,tint){
    const f=run(...a,...b),w=f.w/2
    patch([[-w,-width/2],[w,-width/2],[w,width/2],[-w,width/2]].map(q=>f.survey(...q)),tint,.083)
  }
  bed([-.83,321.31],[7.11,306.44],5.153,turf)
  bed([4.55,320.818],[11.46,308.142],2.753,turf)
  bed([7.04,321.939],[13.91,309.472],1.634,soil)
  for(let i=0;i<4;i++)bed([8.53+3.707*i,416.389+1.461*i],[12.97+3.707*i,407.317+1.461*i],2.818,soil)
  gravel([[23.53,398.88],[31.11,387.17],[48.61,388.04],[56.55,395.83],[47.07,406.34],
    [38.34,412.07],[18.67,407.45]],court,.067)
  gravel([[-65.39,365.75],...north,[-6.19,344],[40.86,374.76],[61.43,393.36],
    [51.41,411.81],[36.62,417.28],[18.21,407.69],[5.47,398.6],[.48,424.2],
    [-11.14,425.79],[-35.84,400.99],[-51.8,391.85],[-62.68,380.91]],shale,.037)
  // The dotted oval in Court Yard and the shoe drill track. Positions
  // of planted margins, footings and paving materials are interpreted.
  function oval(x,z,rx,rz,a,tint){
    const c=Math.cos(a),t=Math.sin(a)
    const ring=Array.from({length:24},(_,i)=>{
      const u=Math.cos(i*pi/12)*rx,v=Math.sin(i*pi/12)*rz
      return [x+c*u-t*v,z+t*u+c*v]
    })
    patch(ring,tint,.095)
    for(let i=0;i<24;i++){
      const f=run(...ring[i],...ring[(i+1)%24])
      f.box(0,.061,0,f.w+.045,.158,.139,dress,0,Math.atan2(groundLevel(f,f.w/2,0)-groundLevel(f,-f.w/2,0),f.w))
    }
  }
  oval(24.67,333.18,4.28,9.284,.484,new Color('#717846'))
  oval(-35.84,370.23,.93,5.207,-.779,walk)
  const slab=new Color('#ad9e88')
  for(const [a,b] of [[[28.53,359.97],[22.34,361.01]],[[22.34,361.01],[-6.19,342.4]],
    [[43.83,368.51],[28.53,359.97]],[[30.48,385.21],[42.18,392.76]],
    [[4.57,335.91],[-10.37,329.52]],[[-57.9,369.1],[-29.1,361.43]]]){
    const f=run(...a,...b),n=Math.ceil(f.w/1.18)
    for(let j=0;j<n;j++){
      const x=f.w*(j/n-.5),u=x+f.w/n-.023
      patch([[x,.013],[u,.013],[u,.792],[x,.792]].map(q=>f.survey(...q)),j%2?walk:slab,.081)
    }
  }
}

export function castleYards(){
  yards()
  paving()
}
