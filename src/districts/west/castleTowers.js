import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {face,pi} from '../../architecture/range.js'
import {skin,stone,dress,pale,grille,loop} from './castleStone.js'

// AHC/10019 fig A5.1 (Rhodes, p.80): two short registers then cross
// loops. The full-height glazing and pitched cap in the later photograph
// belong to the post-war rebuilding. Terminate both C faces on the diameter.
function round(){
  const s=site(0,0,-2.48,419.79,Math.atan2(8.19,33.64))
  const r=4.645,h=12.22,n=14,t=pi/n
  const arc=Array.from({length:n+1},(_,i)=>[-r*Math.cos(i*t),r*Math.sin(i*t)])
  const model=building(s,{id:'oxford-castle/round',width:2*r,depth:r,eaves:h,base:-2.5,wall:stone,
    period:'1907',source:'AHC/10019 figs A5.1–2, POX0582104, southern return on C wing.',
    inferred:'Spacing continued round hidden flank. Batter from surviving base. No upper hotel terrace.',
    outline:arc.map(p=>s.survey(...p))})
  s.footprintPolygon(arc)
  const foot=r+.62
  for(let i=0;i<12;i++){
    const z=(i+.5)*foot/12
    s.obstacle(0,z,2*Math.sqrt(foot*foot-z*z),foot/12)
  }
  for(let i=0;i<7;i++){
    const a=(i-3)*2*t,p=face(s,0,0,a),d=r*Math.cos(t),w=2*r*Math.sin(t)
    const f=skin(model,'bay-'+i,face(p,0,d),w,4.24,h,stone,.52)
    for(const [j,sill] of [4.47,7.1].entries())grille(f,'cell-'+j,0,sill+.395,1.14,.79,6,0)
    loop(f,'cross',0,10.54,1.19)
    for(const y of [4.34,6.97,h-.05]){
      f.box(0,y,-.026,w+.073,.18,.34,dress)
      f.box(0,y+.108,-.026,w+.046,.053,.28,pale)
    }
    if(i<6)for(const y of [4.91,7.55])f.box(w/2-.092,y,.002,.132,.714,.095,dress)
  }
  // Confine the batter to this half of the drum. A full cone would
  // mask the last windows and the basement entrance on the west.
  const cap=mouldings(s,1600),lead=new Color('#514d47')
  const deck=arc.map(([x,z])=>[x,12.159,z])
  for(let i=0;i<n;i++){
    const p=face(s,0,0,(i+.5)*t-pi/2)
    const slope=Math.atan2(.99,6.91)
    p.box(0,.85,(r+.495)*Math.cos(t/2)-.38,2*(r+1)*Math.sin(t/2),7.12,.8,stone,0,0,-slope)
    p.box(0,8.16,r-.923,.982,7.89,.72,'#443d32')
    cap(lead,[0,12.159,0],deck[i],deck[i+1])
  }
}

// NHLE 1369490. A pair of bands running into the jambs, a sill band
// higher up and two floors of half lights. The broad stair bay visible
// from the D court (Street View Aug 2024) breaks the radial sequence.
function debtors(){
  const s=site(0,0,-27.24,356.48,-Math.atan2(8.62,32.41))
  const r=4.47,h=14.79,n=16,t=pi/n
  const plan=Array.from({length:n},(_,i)=>[r*Math.sin(2*i*t),r*Math.cos(2*i*t)])
  const model=building(s,{id:'oxford-castle/debtors',width:2*r,depth:2*r,eaves:h,base:-2.4,wall:stone,
    period:'c.1907',source:'NHLE 1369490, POX0582104, POX0123301, D court panorama Aug 2024.',
    inferred:'Crenels and cells set radially. Stair lights facing motte and internal landings estimated.',
    outline:plan.map(p=>s.survey(...p))})
  s.footprintPolygon(plan)
  const d=r*Math.cos(t),w=2*r*Math.sin(t)
  s.cyl(0,6.16,0,r-.68,r-.68,17.17,'#372f28',n)
  for(let i=0;i<n;i++){
    const p=face(s,0,0,(i+.5)*2*t),f=skin(model,'radial-'+i,face(p,0,d),w,-2.4,h,stone,.53)
    if(i===0){
      f.door({id:'stair',x:0,sill:5.43,height:2.07,width:1.06,paint:'#473b32',kind:'boarded'})
      grille(f,'foot',0,2.6,.75,1.21,4,2)
    }else if(i===2||i===6||i===8){
      for(const [j,y] of [2.49,6.5].entries()){
        const high=i===6
        grille(f,'lower-'+j,0,y+(high?.29:0),1.04,high?.596:1.71,6,high?1:3)
      }
    }
    if(i%2===0)for(const [j,y] of [10.45,13.07].entries())grille(f,'upper-'+j,0,y,1.06,.584,6,1)
    for(const y of [2.49,6.5,9.985,h-.08])f.moulding({
      y,colour:dress,profile:[[0,-.088],[.121,-.088],[.121,.05],[0,.088]],
      mitres:[Math.tan(t),Math.tan(t)]})
    f.box(0,h+.205,-.2,w,.41,.524,stone)
    f.box(0,h+.448,-.196,w+.08,.1,.66,dress)
    f.box(0,h+.826,-.196,.91,.662,.526,stone)
    f.box(0,h+1.197,-.191,1.023,.106,.677,dress)
    p.obstacle(0,d/2,1.745,d)
  }
  s.cyl(0,h-.148,0,r-.24,r-.24,.174,'#585550',n)
}

export function castleTowers(){
  debtors()
  round()
}
