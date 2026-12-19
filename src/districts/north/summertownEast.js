import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {banburyExtension,hamilton,portland,lonsdale,victoria} from '../../survey/summertown.js'
import {lawn,parcel,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {lamp} from '../central/pavement.js'
import {run,face,shell,pitch,sash,door,stack,opening,arch,trim,slate,oak,brick,ash,sides,pi} from '../central/highSouthStone.js'
import {summerFields} from './summerFields.js'
import {summertownGardens} from './summertownGardens.js'
import {stMichael} from './summertownMichael.js'

export const eastViews=[
  ['Lonsdale Road',-205,-2719,75,1.7,5],
  ['St Michael and All Angels',-149,-2731,344,1.7,16],
  ['Portland Road',-162,-2839,69,1.7,6],
  ['Hamilton Road',-119,-2956,249,1.7,6],
  ['Sunnymead',-143,-3216,95,1.7,6],
  ['Harpes Road',15,-3227,256,1.7,5],
  ['Islip Road',-131,-3299,92,1.7,5],
  ['Hernes Road',-287,-3149,278,1.7,5],
  ['Summer Fields',-50,-2506,31,1.7,9],
  ['Mayfield Road',-178,-2601,69,1.7,6]
]
const tile='#864637',red='#a4533f',stock='#ad9164',white='#eee1c7'
const paint=['#304137','#393b47','#6e3831','#424e52']

// Compare the surviving double-height tile-hung bays just east of
// St Michael's with the lower slate-roofed pairs across Lonsdale Road.
// Earth SP 50880 09250, 330/18 and 166/21. EA 1 m DSM–DTM ~9 m
// over the nearest gables. Attic lights and joinery are reconstructed.
function bay(f,x,w,h,c,tall){
  const front=face(f,x,1.06),height=tall?h:3.08
  front.box(0,height/2-.35,-.56,w,height+.7,1.12,c)
  front.block(0,-.51,w,1.02)
  for(const y of tall?[1.79,4.79]:[1.79]){
    opening(front,0,y,w-.33,1.82,3,1,white)
    for(const k of sides)sash(face(front,k*w/2,-.51,k*pi/2),0,y,.64,1.76,1)
  }
  front.box(0,3,-.45,w+.38,.21,1.41,trim)
  if(!tall){
    front.box(0,3.24,-.49,w+.47,.15,1.53,slate,0,0,.28)
    return
  }
  for(let i=0;i<4;i++)front.box(0,3.18+i*.147,.06,w+.13,.135,.14,tile,0,0,.24)
  const cross=face(front,0,.14,pi/2)
  pitch(cross,2.28,h,0,4.56,w+.22,2.25,tile,c)
  for(const k of sides)front.beam(k*(w/2+.2),h,.29,0,h+2.34,.29,.135,white)
  sash(face(front,0,.19),0,h+.75,.75,1,2)
}
function garden(f,x,w,z,entry,c){
  const left=x-w/2,right=x+w/2
  parcel([f.point(left,0),f.point(right,0),f.point(right,z),f.point(left,z)],lawn)
  path([f.point(entry,0),f.point(entry,z+.2)],1.15)
  for(const [a,b] of [[left,entry-.71],[entry+.71,right]]){
    const width=b-a,u=(a+b)/2
    f.box(u,.02,z,width,1.13,.27,c)
    f.box(u,.63,z,width,.13,.36,ash)
    f.obstacle(u,z,width,.31)
    if(width>2){
      f.box(u,.99,z-.28,width-.14,.71,.56,'#455335')
      f.ball(u,1.32,z-.28,width*.48,.19,.28,'#59693b')
    }
  }
  for(const k of sides){
    f.box(entry+.71*k,.29,z,.34,1.68,.36,c)
    f.box(entry+.71*k,1.15,z,.44,.13,.46,trim)
    f.obstacle(entry+.71*k,z,.36,.36)
  }
  f.box(left,.1,z/2,.19,1.04,z,c)
  f.obstacle(left,z/2,.19,z)
}
function range(g,f,n,d,setback,style,c){
  const w=f.w/n,tall=style==='gable',plain=style==='cottage',villa=style==='villa'
  const roof=tall||villa?tile:slate,h=plain?5.56:villa?7.46:tall?6.47:6.21
  const rise=Math.min(d*.35,villa?3.93:plain?2.28:3.03)
  const back=shell(f,d,h,rise,c,roof)
  const seed=Math.abs(Math.round(f.point(0,0)[0]))
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),k=i%2?-1:1
    const entry=x+k*w*.291,bow=x-k*w*.155
    if(plain){
      sash(f,bow,1.63,1.27,1.55,3)
      for(const y of [.46,2.72,5.53])f.box(x,y,.04,w,.13,.17,red)
      for(const u of [bow,entry])for(const y of [2.55,5.28])
        f.box(u,y,.08,1.46,.18,.15,brick)
    }
    else bay(f,bow,Math.min(w*.51,3.67),h,c,tall||villa)
    door(f,entry,1.05,2.4,paint[(seed+i)%4])
    arch(f,entry,2.54,.78,.52,.18,.15,trim)
    sash(f,entry,4.48,1.02,1.48,2)
    if(!tall&&!villa)sash(f,bow,4.48,1.19,1.59,2)
    if(villa){
      for(const y of [1.91,5])sash(f,x+k*w*.053,y,1.21,1.8,2)
      const porch=face(f,entry,1.56)
      for(const hand of sides)porch.box(hand*1.27,1.36,0,.18,3.08,.18,oak)
      porch.box(0,2.97,-.72,3.07,.18,2.03,slate,0,0,.23)
      opening(f,x+k*w*.175,6.78,1.46,.73,2)
    }
    for(const y of [1.75,4.54])sash(back,-bow,y,1.1,1.52,2)
    const wing=face(back,-x-k*w*.25,plain?2.7:4.2)
    wing.w=w*.435
    shell(wing,plain?2.7:4.2,plain?2.78:5.53,1.47,c,slate)
    // The ground falls away under the return on Water Eaton Road.
    if(f.point(0,0)[0]>140)wing.box(0,-1.48,-2.1,wing.w+.16,.92,4.38,brick)
    door(wing,0,.84,2.1,oak)
    if(!plain)sash(wing,0,4.18,.93,1.29,2)
    if(i%2===0)stack(f,x+(n>1?w/2:0),h+rise-.15,-d/2,n>1?4:3,red)
    garden(f,x,w,setback,entry,c)
    if(setback>4.7&&(i+seed)%3===0)tree(g,...world(...f.point(bow,setback-1.22)),5.9+seed%4)
    if((i+seed)%4===0)tree(g,...world(...f.point(bow,-d-7.36)),6.1+seed%6)
    // The plots south of Harpes Road run well beyond the sculleries.
    // A. Noon, laundrymaid, at no.34 (1901 census, Oxford History,
    // St Sepulchre's, Charlotte Noon). OBR 415 p.16 on laundresses at
    // Sunnymead. Lines in selected yards, not attributed to individuals.
    if(plain&&i===seed%4){
      const a=x-w*.24,b=x+w*.28
      for(const u of [a,b])back.cyl(u,.87,6.7,.049,.071,2.52,oak)
      back.beam(a,1.94,6.7,b,1.94,6.7,.028,oak)
      for(const k of sides){
        const u=(a+b)/2+k*.65
        back.box(u,1.38,6.7,1.14,1.13,.046,k<0?'#eee9dc':'#d6d7d2',0,0,k*.08)
        for(const t of sides)back.box(u+t*.48,1.94,6.66,.046,.115,.041,oak)
      }
    }
    const fence=plain?19:11
    f.box(x-w/2,.17,-d-fence/2,.14,1.74,fence,'#795940')
    f.obstacle(x-w/2,-d-fence/2,.14,fence)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    sash(end,0,h+.84,.81,1.27,2)
    if(!plain)for(const y of [1.83,4.66])sash(end,-d*.24,y,1.05,1.61,2)
  }
}

// The 1911 six-inch revision on p.10 of The Lodge Heritage Impact
// Statement (2022) shows short broken ranges, with far more open plots
// along Victoria and Hamilton than on Portland. Earth SP 50884 09310
// plan and 24/35 oblique for surviving ridges. Each pair of eastings
// locates one straight run against the kerb. Depth, rear sculleries,
// garden treatment and individual divisions are estimates.
function estate(g,street,side,plots){
  const [line,,,sections]=street
  function front(x,setback){
    const j=line.findIndex(([a])=>a>=x)
    const [a,b]=line[j-1],[A,B]=line[j],t=(x-a)/(A-a)
    const edge=p=>p.width/2+(side<0?p.left:p.right)
    const offset=setback+.56+edge(sections[j-1])*(1-t)+edge(sections[j])*t
    const len=Math.hypot(A-a,B-b)
    return [x-side*offset*(B-b)/len,b+t*(B-b)+side*offset*(A-a)/len]
  }
  for(const [a,A,n,d,z,style,c] of plots){
    const p=front(a,z),q=front(A,z)
    range(g,side<0?run(...p,...q):run(...q,...p),n,d,z,style,c)
  }
}
function hawkswell(g){
  estate(g,lonsdale,-1,[
    [-128,-116,1,10,6.4,'villa',red],[-113,-101,2,9.8,6.3,'gable',red],
    [-100,-87,2,10,6.2,'gable',red],[-84,-66,3,9.7,5.8,'gable',brick],
    [-64,-45,3,9.2,5.8,'bay',brick],[-42,-17,4,9.3,5.7,'gable',red],
    [-15,9,4,9.7,5.4,'bay',red],[12,24,2,9.5,5.4,'gable',red]
  ])
  estate(g,lonsdale,1,[
    [-166,-142,4,9.7,3.4,'bay',stock],[-141,-117,4,9.6,3.6,'bay',brick],
    [-115,-90,4,9.4,3.6,'bay',brick],[-88,-63,4,9.6,3.6,'bay',red],
    [-60,-35,4,9.5,3.5,'bay',stock],[-32,-7,4,9.3,3.3,'bay',brick],
    [-4,19,4,9.5,3.4,'bay',red],[21,32,2,9,3.4,'bay',brick]
  ])
  estate(g,portland,-1,[
    [-215,-192,4,8.9,3.7,'bay',red],[-190,-166,4,9.3,3.6,'bay',stock],
    [-164,-140,4,9.4,3.7,'bay',brick],[-138,-120,3,9.1,3.5,'gable',red],
    [-110,-87,4,9.2,3.1,'bay',brick],[-85,-61,4,9.25,3.4,'bay',red],
    [-59,-37,4,9.15,3.2,'bay',brick],[-35,-13,4,9.2,3.2,'bay',stock]
  ])
  estate(g,portland,1,[
    [-166,-143,4,9,3.2,'bay',stock],[-142,-118,4,9,3.3,'bay',red],
    [-116,-92,4,9.5,3.3,'bay',brick],[-58,-35,4,9.2,3.7,'bay',stock],
    [-33,-10,4,9.4,3.7,'bay',red]
  ])
  estate(g,hamilton,-1,[
    [-232,-220,1,11,7,'villa',red],[-201,-189,1,10.5,6,'villa',stock],
    [-169,-158,1,11,7,'villa',red],[-139,-128,1,10,6.6,'villa',brick],
    [-107,-96,1,11,6.9,'villa',red],[-82,-70,1,10.1,6.8,'villa',red],
    [-46,-34,1,10.5,7,'villa',stock],[60,73,2,9.5,3.4,'gable',brick],
    [77,89,2,9.5,3.4,'gable',red],[93,105,2,9.5,3.4,'gable',brick]
  ])
  estate(g,hamilton,1,[
    [-231,-213,3,9.5,4.3,'gable',red],[-209,-199,2,9,4.2,'bay',red],
    [-182,-170,2,9.3,4.1,'bay',brick],[-164,-152,2,9.3,4.3,'gable',brick],
    [-127,-116,1,10,4.8,'villa',red],[-82,-71,1,9.9,5.3,'villa',brick],
    [-53,-42,2,9.3,4.5,'bay',red]
  ])
  estate(g,victoria,-1,[[-270,-258,1,11,6.5,'villa',red],[-95,-84,1,10,7,'villa',brick],
    [-40,-27,2,9.3,5.5,'gable',stock],[12,26,2,9.5,5.5,'gable',brick]])
  estate(g,victoria,1,[[-195,-184,1,11,6.7,'villa',red],[-53,-42,1,10,7.2,'villa',brick]])
  stMichael(g)
}

// Street furniture inferred along dotted kerbs. Old Oxford, Summertown
// c.1905, looking north towards Twining's. The conspicuous pole on the
// west footway carries staggered arms above the brick garden walls.
function avenue(){
  const [line,,,sections]=banburyExtension
  for(let i=1;i<line.length-1;i++){
    const [x,z]=line[i],[a,b]=line[i+1],side=i%2?-1:1
    const length=Math.hypot(a-x,b-z)
    if(length<24||z<=-3266)continue
    const r=side*((sections[i].width+sections[i+1].width)/4+.21)
    lamp([(x+a)/2-r*(b-z)/length,(z+b)/2+r*(a-x)/length])
  }
  for(const [x,z] of [[-203,-2526],[-211.4,-2573],[-224,-2618],[-235.5,-2662]]){
    const f=site(0,0,x,z,-.243)
    f.cyl(0,3.75,0,.116,.175,8.7,'#674c36',9)
    for(let i=0;i<6;i++){
      const w=i===5?1.13:1.78,y=5.81+.41*i
      f.box(0,y,0,w,.092,.123,oak)
      for(const k of sides)f.cyl(k*(w/2-.11),y+.11,0,.075,.058,.14,trim,6)
    }
    f.obstacle(0,0,.32,.32)
  }
}
// Sunnymead, SP 507 096 to SP 511 099. Follow the gaps as well as
// the hatching. The 1911 revision retains the two arms of Hernes Road,
// Harpes cottages, the detached plots on the north of Islip and the
// field gate onto Water Eaton Road. Earth SP 50938 09718, plan and
// south oblique, shows later infill and the surviving yellow brick row.
// Small wings, greenhouse, outbuildings and colours beyond it inferred.
function sunnymead(g){
  for(const [a,b,A,B,d,z,c] of [
    [-341,-3080,-350,-3075,10,6,stock],[-366,-3112,-355,-3118,11,9,red],
    [-341,-3121,-323,-3128,11,12,brick],[-372,-3161,-386,-3154,10,9,red],
    [-381,-3193,-369,-3193,16,10,stock],[-269,-3118,-283,-3113,10,8,red],
    [-217,-3158,-229,-3152,11,7,red],
    [-136,-3153,-147,-3148,10,8,stock],
    [-217,-3198,-206,-3204,10,7,red],[-190,-3211,-178,-3217,11,6,brick],
    [-250,-3230,-239,-3235,7,13,red],[-232,-3239,-225,-3243,7,14,brick],
    [-26,-3231,-16,-3233,10,6,brick]
  ])range(g,run(a,b,A,B),1,d,z,'villa',c)
  for(const [a,b,A,B,n,d,z,c] of [
    [-204,-3167,-213,-3163,1,11,7,red],[-190,-3173,-202,-3168,2,11,7,brick],
    [-210,-3114,-221,-3109,1,8,4,stock],[-192,-3122,-201,-3118,1,10,4,red],
    [-84,-3198,-106,-3194,4,9,3,stock],[-61,-3202,-83,-3198,4,9,3,stock],
    [-38,-3206,-60,-3202,4,9,3,stock],[-16,-3210,-37,-3206,4,9,3,stock],
    [7,-3216,-15,-3212,4,9,3,stock],[23,-3219,9,-3216,2,9,3,stock],
    [-92,-3220,-70,-3224,3,10,5,brick],[-68,-3225,-55,-3227,2,10,5,brick],
    [-154,-3307,-146,-3310,1,7,3,stock],[-144,-3310,-135,-3311,1,7,4,red],
    [-131,-3311,-121,-3311,1,9,4,stock],[-118,-3310,-100,-3309,3,10,4,red],
    [-98,-3309,-90,-3309,1,11,4,stock],[-90,-3287,-98,-3287,1,11,4,brick],
    [-64,-3286,-72,-3286,1,9,4,stock],[-47,-3285,-62,-3286,2,11,5,red],
    [-36,-3285,-44,-3285,1,11,4,brick],[-9,-3284,-22,-3284,2,11,4,brick],
    [-14,-3306,1,-3306,2,10,4,red],[3,-3306,23,-3308,3,10,4,red],
    [50,-3315,58,-3317,1,11,4,brick],[144,-3334,144,-3321,2,10,6,stock],
    [151,-3217,151,-3206,1,10,7,red]
  ])range(g,run(a,b,A,B),n,d,z,n===4?'cottage':'bay',c)
  for(const [x,z,h] of [[-385,-3131,10],[-365,-3098,11],[-307,-3146,8],[-241,-3134,10],
    [-213,-3136,11],[-188,-3138,9],[-111,-3250,10],[-31,-3254,11],[37,-3294,8],
    [111,-3278,9],[121,-3276,13],[-43,-3183,9],[-176,-3155,11],[-227,-3231,8],
    [-333,-3054,12],[-343,-3074,9],[-276,-3093,11],[-175,-3103,8]])tree(g,...world(x,z),h)
  for(const p of [[-153,-3214],[-123,-3295],[-59,-3210],[17,-3231],[-215,-3180]])lamp(p)
}

export function summertownEast(g){
  hawkswell(g)
  sunnymead(g)
  summerFields(g)
  summertownGardens(g)
  avenue()
}
