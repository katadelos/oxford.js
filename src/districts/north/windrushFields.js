import {material} from '../../architecture/materials.js'
import {workingTenter,tenterPitch,tenterWalk} from '../../survey/witneyMill.js'
import {site} from '../../core/site.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {parcel,path,lawn,pasture,clay} from '../../landscape/cover.js'
import {windrushLevel,windrush,witneyLeat,woodfordReturn} from '../../survey/windrush.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {run,face,sides,pitch,shell,opening,door,stack,iron,trim,slate,pi} from '../../architecture/range.js'
import {hedge} from './duckWest.js'
import {cow} from '../../activity/cattle.js'

const oak='#63503c',weather='#88735c',lime='#b8a885',stone='#a59579'
const meadow={colour:'#899555',height:.32},hay={colour:'#a69d54',height:.41}
const wet={colour:'#6b7e42',height:.37}

// OS SP3410 plot 197, bathing place and weir. WODC Windrush in
// Witney §4.1.9; Worley, The Historical Archaeology of Post-medieval
// Oxfordshire, WO196. Reconstruct the bank-side huts in timber.
// Number of doors, landing, steps and stop boards are interpretive.
function baths(){
  const f=run(-15944,-4188,-15911,-4176),y=windrushLevel(-4182)-f.height+.86
  for(let i=0;i<12;i++){
    const x=(i-5.5)*2.36,bay=face(f,x,1.94,pi)
    bay.box(0,y+.99,-1.18,2.33,2.68,2.36,weather)
    for(let j=-6;j<=6;j++)bay.box(j*.18,y+1.13,.026,.018,2.28,.05,oak)
    bay.box(0,y+1.02,.048,.92,2.08,.081,i%3?'#485b50':'#5c6753')
    for(const k of sides)bay.box(.506*k,y+1.06,.091,.101,2.16,.087,trim)
    bay.box(0,y+2.14,.081,1.14,.1,.107,trim)
    for(let j=0;j<3;j++)bay.box(0,y+1.71+.068*j,.117,.58,.041,.057,oak)
    bay.ball(.34,y+1.01,.113,.044,.044,.038,iron)
  }
  pitch(f,0,y+2.37,3.12,28.7,2.71,.74,slate,weather)
  f.block(0,3.12,28.36,2.32)
  for(let i=-67;i<=67;i++)f.box(i*.229,y-.059,.52,.221,.13,2.91,i%3?weather:'#927d60')
  for(let i=-7;i<=7;i++){
    f.box(i*2.07,y-.97,-.78,.22,2.19,.21,oak)
    f.box(i*2.07,y-.97,1.69,.22,2.19,.21,oak)
  }
  for(const x of [-11.3,1.2,11.1]){
    for(let j=0;j<6;j++)f.box(x,y-.18*(j+1),-1.06-j*.252,1.68,.112,.29,weather)
    for(const k of sides){
      f.beam(x+k*.79,y+.81,-.85,x+k*.79,y-.17,-2.49,.075,iron)
      f.box(x+k*.79,y-.31,-.86,.081,2.21,.081,iron)
    }
  }
  for(const k of sides){
    const x=k*15.1
    for(let j=0;j<6;j++)f.box(x,y-.4,1.74+j*.43,1.56,.82,.46,weather)
  }
  const weir=run(-15923.8,-4204.9,-15914.6,-4199.6),h=windrushLevel(-4202)-weir.height
  for(const k of sides){
    weir.box(k*5.2,h-.18,0,1.48,2.63,5.1,stone)
    weir.box(k*5.2,h+1.19,0,1.57,.2,5.22,trim)
  }
  for(let i=-2;i<=2;i++){
    weir.box(i*2,h+.11,0,.24,3.44,.26,oak)
    weir.box(i*2,h+.08,.84,.24,3.56,.26,oak)
  }
  for(let i=-3;i<=3;i++)weir.box(0,h+.18*i,0,9.26,.172,.22,weather)
  weir.box(0,h+.93,.43,10.3,.17,1.35,oak)
  weir.box(0,h+1.83,.84,10.19,.091,.092,iron)
  for(const x of [-3,-1,1,3]){
    weir.cyl(x,h+1.27,.1,.043,.043,2.15,iron,8)
    weir.cyl(x,h+2.22,.1,.33,.33,.06,iron,12)
  }
  parcel([[-15947,-4181],[-15912,-4169],[-15918,-4151],[-15951,-4160]],lawn)
  path([[-15949,-4169],[-15945,-4180],[-15920,-4171],[-15913,-4170]],1.59)
}

// Two quarry edges on the steep south slope. The hachures give
// the lip, not individual fractured courses or waste stone heaps.
function quarry(){
  const faces=[[-15946,-4089],[-15948,-4106],[-15944,-4116],[-15938,-4117],
    [-15936,-4105],[-15923,-4098],[-15926,-4085],[-15929,-4074],[-15926,-4057],
    [-15933,-4054],[-15935,-4067],[-15945,-4077],[-15946,-4089]]
  parcel(faces,clay)
  for(let i=1;i<faces.length;i++){
    if(i===4)continue // quarry entrance from the cart track
    const f=run(...faces[i-1],...faces[i])
    const n=Math.ceil(f.w/2.9)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      for(let k=0;k<4;k++){
        const r=Math.sin(i*14+j*5+k)
        f.box(x,.42*k-.65,.33*k+r*.16,f.w/n+.21,1.15+.36*r,1.55+.23*r,
          [stone,'#c2af88','#ab987b','#c6b79b'][k],.13*r)
      }
    }
    f.obstacle(0,.57,f.w,1.65)
  }
  const shed=run(-15944,-4090,-15944,-4082)
  shell(shed,3.18,2.44,1.42,stone,slate)
  door(shed,1.27,1.81,2.04,oak)
  opening(shed,-1.6,1.48,1.07,.89,2,1)
  for(let i=0;i<19;i++){
    const r=Math.sin(i*9.1)
    const p=site(0,0,-15941+3*r,-4104+i*.96,r)
    p.ball(0,.14,0,.67+.19*r,.41,.57,stone)
  }
}

// Long lines south-west of plot 101 and in 215, interpreted as
// tenter frames. Split into short lengths up the valley side.
// Taunt POX0117039–40 and POX0117055 (1893–1903). Long webs
// on pegged rails, narrow repeated end stripes and a high working
// walk behind the cloth. Rail heights and stripe colours inferred.
function tenter(a,b,A,B,seed){
  const n=Math.round(Math.hypot(A-a,B-b)/tenterPitch)
  const at=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
  const posts=Array.from({length:n+1},(_,i)=>site(0,0,...at(i)).datum)
  const web=material('paint',seed%3?'#e8e0cf':'#ddd1b8')
  const clips={ornament:'#4e493c'},stripe={ornament:seed%2?'#925647':'#555d6b'}
  for(let i=0;i<n;i++){
    const f=run(...at(i),...at(i+1)),edge=f.w/2
    const left=posts[i]-f.datum,right=posts[i+1]-f.datum,y=(left+right)/2
    const pitch=Math.atan2(right-left,f.w),span=Math.hypot(f.w,right-left)
    function rail(h,z,height,depth,paint){
      f.box(0,y+h,z,span+.008,height,depth,paint,0,pitch)
    }
    f.box(-edge,left+1.88,0,.154,4.53,.163,oak)
    if(i===n-1)f.box(edge,right+1.88,0,.154,4.53,.163,oak)
    for(const h of [.81,3.57,4.11])rail(h,0,.121,.107,weather)
    const active=seed===2&&i>=15&&i<=20
    if(active){
      rail(tenterWalk-.048,-.45,.096,.76,weather)
      for(const k of sides){
        const x=k*(edge-.07),h=k<0?left:right
        f.box(x,h+tenterWalk-.169,-.45,.11,.15,.9,oak)
        f.beam(x,h+tenterWalk-.988,0,x,h+tenterWalk-.208,-.78,.122,oak)
      }
    }
    if(active||(i+seed)%11<7){
      rail(2.19,.101,2.70,.043,web)
      for(const h of [.86,3.52])rail(h,.131,.043,.036,'#d8ceb9')
      for(const t of [.15,.22,.265,.33]){
        const x=edge-t
        f.box(x,2.19+right-t*Math.tan(pitch),.104,t===.22?.035:.019,2.68,.054,stripe)
      }
      if(active){
        for(const h of [.92,1.03,1.22,3.31,3.45])
          rail(h,.128,.054,.028,h<1.1?'#d6cbb5':'#f2ebda')
        for(let j=0;j<14;j++){
          const x=f.w*((j+.5)/14-.5),v=y+x*Math.tan(pitch)
          for(const k of sides){
            const h=v+2.19+k*1.371
            f.box(x,h,.107,.025,.029,.142,clips)
            f.box(x,h-k*.032,.172,.025,.078,.024,clips)
          }
        }
      }
    }
    f.obstacle(0,0,f.w,.24)
  }
}
function dryingGround(){
  parcel([[-15815,-3761],[-15624,-3807],[-15668,-3748],[-15779,-3697]],pasture)
  parcel([[-15783,-3881],[-15686,-3879],[-15635,-3821],[-15793,-3832]],lawn)
  for(const [i,line] of [
    // Stop each line on the drying ground side of the track to
    // the bathing place. The frames in POX0122153 run in groups.
    [-15738,-3896,-15697,-3881.74],[-15713,-3870,-15681,-3857.5],
    workingTenter,[-15765,-3858,-15645,-3815],
    [-15798,-3743,-15631,-3792],[-15783,-3728,-15624,-3779],
    [-15771,-3717,-15654,-3751],[-15756,-3701,-15680,-3737]
  ].entries())tenter(...line,i)
  for(const [x,z,X,Z,d,h] of [[-15794,-3775,-15783,-3775,5.26,3.12],
    [-15617,-3770,-15620,-3782,8.77,5.41],[-15664,-3803,-15661,-3804,4.13,2.57]]){
    const f=run(x,z,X,Z)
    shell(f,d,h,d*.38,lime,slate)
    door(f,0,1.43,2.27,oak)
    if(h>5){
      for(const k of sides)for(const y of [1.62,4.12])opening(f,k*3.76,y,1.36,1.61,3,2)
      stack(f,-4.93,h+2.86,-d/2,3,stone)
    }
  }
}

// Flood meadow above Woodford. Leave the interior open between the
// meandering river and the head race. The clumps are representative,
// following WODC Windrush in Witney §4 and OS meadow margins.
// At the split by 200 use the north bank, clear of both channels.
// The island at 87 and orchard 94 are in witneyMills and westEndYards.
// SP3510, rush symbols on the tongue below the works. POX0122151
// and POX0122153 show the channels in the 1920s. Infer the narrower
// waterline vegetation, leaving the weir and footbridge ends clear.
function millBanks(){
  const sedge={colour:'#7a823b',height:.52,priority:5}
  function fringe(line,width){
    path(line,width+3.6,wet)
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[A,B]=line[i],f=run(a,b,A,B)
      const y=windrushLevel((b+B)/2)
      for(const k of sides){
        const x=-f.w/2+2.5,X=f.w/2-2.5,z=k*width/2
        sedgeBank(f,y,z*.9,x,X)
        path([f.point(x,z+k*.53),f.point(X,z+k*.53)],1.61,sedge)
      }
    }
  }
  parcel([[-15456,-3834],[-15440,-3827],[-15424,-3823],[-15405,-3824],
    [-15412,-3830],[-15426,-3836],[-15440,-3831]],wet)
  fringe(witneyLeat,4)
  fringe(woodfordReturn.slice(1,5),8)
}

function riverBanks(g){
  for(const [x,z,h] of [[-16269,-4234,8],[-16229,-4201,7],[-16185,-4183,9],
    [-16118,-4200,7],[-16062,-4229,9],[-15976,-4234,6],[-15945,-4211,8],
    [-15884,-4193,7],[-15858,-4194,7],[-15820,-4160,8],[-15779,-4199,6],
    [-15758,-4122,9],[-15721,-4092,7],[-15692,-4033,8],[-15640,-4019,6],
    [-15586,-4036,7],[-15529,-3997,8],[-15555,-3957,8],[-15532,-3945,7],
    [-15482,-3905,8],[-15443,-3854,9],[-15389,-3839,7],
    [-15327,-3766,9],[-15293,-3741,7],[-15279,-3715,6]])willow(g,x,z,h)
  const wetland=[[-16286,-4224],[-16237,-4200],[-16177,-4181],[-16141,-4177],
    [-16119,-4183],[-16069,-4210],[-16015,-4218],[-15947,-4199],[-16022,-4192],
    [-16142,-4161],[-16217,-4135],[-16291,-4147]]
  parcel(wetland,wet)
  parcel([[-15823,-4160],[-15760,-4111],[-15716,-4080],[-15671,-4021],
    [-15612,-4007],[-15567,-4016],[-15566,-3985],[-15561,-3940],
    [-15523,-3920],[-15492,-3895],[-15619,-3945],[-15664,-3975],[-15734,-4090]],meadow)
  parcel([[-15471,-3893],[-15469,-3934],[-15389,-4023],[-15339,-3991],
    [-15296,-3959],[-15397,-3854]],hay)
  parcel([[-15388,-3842],[-15292,-3950],[-15258,-3924],[-15342,-3809]],pasture)
  parcel([[-16293,-4123],[-16127,-4136],[-16121,-3946],[-16288,-3852]],meadow)
  parcel([[-16118,-4134],[-15957,-4141],[-15966,-3957],[-16110,-3935]],hay)
  parcel([[-16090,-3916],[-15911,-3944],[-15887,-3811],[-16055,-3822]],pasture)
  parcel([[-15900,-3945],[-15891,-4108],[-15764,-3960],[-15691,-3867],[-15865,-3799]],hay)
  // Leave the weir and the bathing steps clear of rushes.
  for(let i=1;i<windrush.length;i++){
    const [x,z,w=10]=windrush[i-1],[A,B,W=10]=windrush[i]
    if(A> -15274)break
    const n=Math.hypot(A-x,B-z),u=(A-x)/n,v=(B-z)/n
    if(i%4===0||n<9||A< -15901&&A> -15955)continue
    const k=i%3===0?1:-1
    for(let j=2;j<n-1;j+=1.2){
      if(Math.sin(i+j*.52)<-.2)continue
      const d=k*((w+(W-w)*j/n)/2-.21+.33*Math.sin(j*8))
      const a=x+u*j-v*d,b=z+v*j+u*d
      const f=site(0,0,a,b),y=windrushLevel(b)-f.height
      for(let r=0;r<6;r++){
        const t=r*2.4+i
        f.beam(.23*Math.sin(t),y-.19,.22*Math.cos(t),.51*Math.sin(t),y+.49+.34*Math.cos(t*9),.47*Math.cos(t),.042,r%2?'#898537':'#647039')
      }
    }
  }
  for(const line of [
    [[-16294,-4128],[-16234,-4118],[-16151,-4139]],
    [[-16111,-4128],[-16119,-4078],[-16113,-3972],[-16101,-3916],[-16062,-3824]],
    [[-16100,-3917],[-16063,-3931],[-15908,-3952],[-15883,-3809]],
    [[-15906,-3956],[-15911,-4013],[-15904,-4076],[-15886,-4121]],
    [[-15944,-4162],[-15928,-4151]],[[-15882,-4146],[-15818,-4092],[-15767,-4046]],
    [[-15746,-4014],[-15708,-3955],[-15660,-3914]],
    [[-15661,-4170],[-15637,-4118],[-15592,-4110],[-15563,-4119]],
    [[-15484,-3974],[-15427,-4042],[-15407,-4053]],
    [[-15387,-4024],[-15350,-4002],[-15307,-3960],[-15395,-3852]],
    [[-15292,-3941],[-15319,-3909],[-15352,-3862],[-15338,-3818]],
    [[-15239,-3903],[-15284,-3850],[-15302,-3824],[-15328,-3785]]
  ])hedge(line,1.14)
  for(const [x,z,h] of [[-16202,-4131,11],[-16115,-4140,9],[-16082,-4144,8],
    [-15962,-4147,11],[-15931,-4124,8],[-15946,-4106,9],[-15916,-4096,7],
    [-15890,-4115,12],[-15845,-4138,7],[-15811,-4099,11],[-15749,-4054,8],
    [-15731,-3990,12],[-15661,-3906,9],[-15638,-3930,8],[-15517,-3881,7],
    [-15411,-4053,8],[-15451,-4010,8],[-15398,-3902,11],[-15311,-3833,8],
    [-15374,-3821,12]])broadleaf(g,x,z,h)
  for(let i=0;i<8;i++)cow(g,-15675+i*11,-4003+17*Math.sin(i*8),i*.71,i+415,.5*i)
  for(let i=0;i<6;i++)cow(g,-15418+i*9,-3952+14*Math.cos(i*4),i*2.3,i+703,1.1*i)
}

export function windrushFields(g){
  baths()
  quarry()
  dryingGround()
  riverBanks(g)
  millBanks()
}
