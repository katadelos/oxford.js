import {run,face,door,shell,sash,stack,opening,wall,pitch,pi,sides,trim,slate,brick} from '../central/highSouthStone.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'

const ash='#c5b392',plaster='#e0d9c8',green='#314b43',tile='#867465'

// SP3510, 216–217. Savills, Rock House, 2 Puck Lane, ref.
// CLI230024, p.2: stuccoed front, sash and French windows, blue
// fanlight over double doors. The dotted walk faces Puck Lane.
// Omit the 2012 wing and later garage. EA 1 m DSM/DTM gives a
// ridge near 8 m. Opening proportions and original shutters inferred.
function rockHouse(g){
  const f=run(-15486.08,-3748.47,-15479.19,-3758.1)
  const rear=shell(f,8.08,5.99,2.28,plaster,slate)
  f.box(0,.18,.05,f.w,.51,.12,ash)
  f.box(0,5.8,.1,f.w+.31,.21,.33,trim)
  for(const k of sides){
    const x=k*3.68
    opening(f,x,1.39,1.64,2.57,4,4,trim)
    f.box(x,1.39,.07,.098,2.6,.13,trim)
    for(const j of sides){
      const u=x+j*1.24
      f.box(u,1.39,.078,.63,2.55,.09,green)
      for(const y of [.83,1.99])f.box(u,y,.13,.51,1.03,.035,'#475f50')
    }
    sash(f,x,4.38,1.49,1.96)
    sash(rear,x,4.38,1.26,1.74)
    sash(rear,x,1.57,1.32,1.86)
    stack(f,k*5.22,7.86,-4.04,3,ash)
    const end=face(f,k*f.w/2,-4.04,k*pi/2)
    for(const y of [1.58,4.41])sash(end,k*1.71,y,1.19,1.72)
    for(let i=0;i<5;i++)end.box(0,6.48+i*.094,.032,.76,.041,.091,slate)
  }
  sash(f,0,4.38,1.37,1.94)
  door(rear,0,1.17,2.4,green)
  for(const k of sides){
    f.box(k*.382,1.12,.054,.75,2.42,.12,green)
    for(const y of [.42,1.19,1.91])f.box(k*.38,y,.12,.559,.56,.059,'#213e35')
    f.ball(k*.117,1.13,.187,.053,.052,.047,'#ad8f59')
    f.box(k*.891,1.39,.123,.25,2.92,.26,trim)
    f.box(k*.891,2.79,.18,.36,.16,.36,trim)
  }
  f.box(0,2.57,.058,1.51,.46,.11,'#496f81')
  for(let i=-2;i<=2;i++)f.box(i*.25,2.57,.133,.038,.47,.044,trim)
  for(const y of [2.34,2.81])f.box(0,y,.148,1.61,.085,.134,trim)
  f.box(0,2.96,.24,2.44,.19,.62,trim)
  f.box(0,.044,.51,2.26,.18,1.11,ash)
  // Low links and a separate service range at the drive.
  const link=run(-15490.3,-3752.5,-15497.5,-3757.64)
  shell(link,2.74,2.91,1.13,ash,tile)
  door(link,-1.06,1.03,2.25,green)
  const yard=run(-15493.46,-3763.76,-15486.92,-3759.74)
  shell(yard,3.39,3.43,1.69,ash,slate)
  opening(yard,-1.23,1.68,1.32,1.54,2,1)
  door(yard,1.55,1.22,2.19,green)
  parcel([[-15489,-3776],[-15454,-3756],[-15470,-3738],[-15475,-3710],
    [-15490,-3711],[-15491,-3732],[-15507,-3745]],lawn)
  path([[-15465,-3743],[-15469,-3745.32],f.point(0,0)],1.53,gravel)
  path([[-15492,-3774],[-15498,-3764],[-15494,-3759],f.point(0,-8.1)],2.67,clay)
  for(const k of sides){
    const post=run(-15469+k*.64,-3745.32-k*.77,-15469+k*.64+.44,-3745.32-k*.77+.27)
    post.box(0,.62,0,.47,1.82,.48,ash)
    post.box(0,1.56,0,.57,.15,.57,trim)
    post.obstacle(0,0,.48,.48)
  }
  wall(-15468.14,-3746,-15455,-3758.5,1.34,ash)
  wall(-15469.53,-3744.46,-15474.4,-3737.21,1.4,ash)
  wall(-15474.4,-3737.21,-15476,-3724,1.42,ash)
  wall(-15455,-3758.5,-15486.9,-3777.27,1.36,ash)
  hedge([[-15476,-3724],[-15477,-3708],[-15490,-3708],[-15492,-3732],[-15506,-3745]])
  // The five orchard symbols in 216 are widely spaced. Keep the
  // foreground of the house open and place the larger crowns behind.
  for(const p of [[-15526.8,-3791.7,5.96],[-15534.4,-3780.1,5.38],[-15523.5,-3766.4,5.16],
    [-15509,-3753,5.67],[-15499,-3779.3,5.95],[-15485,-3723,8.63],[-15499,-3747,7.71]])broadleaf(g,...p,true)
  parcel([[-15531,-3797],[-15491,-3780],[-15508,-3747],[-15539,-3774]],lawn)
  hedge([[-15540,-3774],[-15531,-3797],[-15491.5,-3781]],1.27)
  hedge([[-15539,-3773],[-15508,-3746],[-15499,-3758]],1.56)
}

// OS plot 99 and the three pairs opposite the orchard. EA heights
// distinguish the breaks between the houses. The projecting bays,
// tiled porches, garden walls and colouring are interpretive.
function millCottages(g){
  for(const [i,[a,b,A,B,d,r]] of [
    [-15488.62,-3790.42,-15479.24,-3787.24,7.31,3.16],
    [-15477.01,-3786.36,-15467.89,-3783.18,7.36,3.29],
    [-15466.09,-3782.45,-15457.06,-3779.24,7.87,3.07]
  ].entries()){
    const f=run(a,b,A,B)
    const rear=shell(f,d,5.51,r,ash,tile)
    for(const k of sides){
      const bay=face(f,k*f.w*.25,1.27)
      bay.w=f.w*.5-.19
      const x=k*1.05
      bay.box(0,1.17,-.64,bay.w,3.41,1.29,ash)
      bay.block(0,-.64,bay.w,1.28)
      pitch(bay,0,2.87,-.62,bay.w+.08,1.59,.67,tile,ash)
      door(bay,x,.94,2.22,i%2?'#523e32':green)
      opening(bay,-k*.76,1.42,1.67,1.43,3,1)
      opening(f,k*1.64,4.34,1.58,1.37,3,1)
      const back=face(rear,k*1.64,3.17)
      back.w=2.55
      shell(back,3.17,2.91,1.22,ash,slate)
      opening(rear,k*2.14,4.18,1.24,1.32,2,1)
      const u=k*(f.w*.25+1.05)
      path([f.point(u,1.27),f.point(u,5)],1.13)
      wall(...f.point(k*f.w/2,-d-4),...f.point(k*f.w/2,4.4),.72,ash)
      wall(...f.point(.11*k,4.38),...f.point(u-.7*k,4.38),.69,ash)
      broadleaf(g,...f.point(k*2.92,-d-9.91),4.78+.4*k,true)
    }
    stack(f,0,5.06+r,-d/2,4,brick)
    wall(...f.point(0,1.2),...f.point(0,4.47),.72,ash)
  }
  for(const line of [[[-15491,-3794],[-15485,-3818],[-15458,-3810],[-15450,-3807]],
    [[-15475,-3799],[-15471,-3814]],[[-15464,-3795],[-15461,-3810]],[[-15456,-3791],[-15451,-3806]]])hedge(line,1.09)
}
export function puckLane(g){
  rockHouse(g)
  millCottages(g)
}

// WODC, Witney & Cogges, §1.6.12. Witney Wool Trail p.19, stop 26,
// looking west from the power station. Bartlett's 22 workers' houses,
// c.1865. Keep the larger end plot at Puck Lane separate. Slate cheeks,
// sashes, rear washhouses and colours reconstructed. The low garden
// wall returns around the exposed eastern corner on SP3509.
export function capeTerrace(g){
  const end=run(-15489.89,-3626.62,-15482.5,-3625.38)
  shell(end,6.92,5.52,2.52,ash,slate)
  door(end,-2.4,1.08,2.32,green)
  for(const y of [1.52,4.11])sash(end,.99,y,1.43,1.58)
  stack(end,-2.75,7.71,-3.46,2,ash)
  const f=run(-15482.5,-3625.38,-15392.04,-3610.23)
  const back=shell(f,6.67,5.39,2.6,ash,slate)
  const bay=f.w/22
  for(let i=0;i<22;i++){
    const x=bay*(i-10.5),k=i%2?-1:1,u=x+k*.96,v=x-k*.79
    door(f,u,.95,2.22,[green,'#5a4536','#414849','#394a50'][i%4])
    sash(f,v,1.47,1.21,1.49,2)
    sash(f,v,4.07,1.13,1.39,2)
    const attic=face(f,x,-.49)
    attic.box(0,6.13,-.91,1.48,1.56,1.84,slate)
    opening(attic,0,6.16,1.12,1.09,2,1,trim)
    pitch(face(attic,0,-.93,pi/2),0,6.88,0,2.17,1.67,.51,slate,ash)
    if(i%2===0)stack(f,x+bay/2,7.49,-3.34,4,brick)
    if(i%2===1)f.cyl(x+bay/2-.07,2.58,.17,.059,.059,5.61,'#353634',6)
    sash(back,-v,4.13,1.01,1.36,2)
    door(back,-u,.94,2.18,green)
    const wash=face(back,-v,3.22)
    wash.w=2.03
    shell(wash,3.22,2.52,.94,ash,slate)
    opening(wash,0,1.46,.81,.91,2,1)
    path([f.point(u,0),f.point(u,2.63)],1.09,gravel)
    // Intermittent shrubs behind the low walls in the Wool Trail
    // view. Sizes and which households tended a garden are inferred.
    if([1,5,6,10,15,17,18].includes(i)){
      const shrub=face(f,v,1.08)
      for(const j of [-1,0,1])shrub.ball(.42*j,.61,.08*j,.48,.64+.16*Math.sin(i+j),.45,'#5b7236')
      if(i===5||i===17)broadleaf(g,...f.point(v,1.13),2.07)
    }
    for(const j of sides)wall(...f.point(u+.61*j,1.94),...f.point(x+j*bay/2,1.94),.72,ash)
    if(k>0)wall(...f.point(x-bay/2,0),...f.point(x-bay/2,1.94),.8,ash)
  }
  wall(...f.point(f.w/2,0),...f.point(f.w/2,1.94),.74,ash)
  path([f.point(-f.w/2,-10.67),f.point(f.w/2,-10.67)],1.39,clay)
}
