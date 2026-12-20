import * as T from 'three'
import {site} from '../../core/site.js'
import {masonry} from '../../architecture/materials.js'
import {light} from '../north/magdalen.js'
import {face,sides,pi,passage,arch,iron,gilt,lead,oak} from '../../architecture/range.js'

// Oxford History, Mayors / City Church / St Martin's. Jackson's Oxford
// Journal, 14 Oct 1899, clock and quarter-jacks. The 2025 elevation and
// close-ups give the setting, not the colours of the original figures.
const stone='#c4b396',trim='#d6c7ab',shade='#a39279',dark='#25252a'
function clock(f){
  const y=11.82
  f.box(0,y,.17,1.88,1.87,.42,shade)
  for(const k of sides){
    f.box(.87*k,y,.386,.13,1.88,.18,trim)
    f.ball(1.02*k,y-.72,.31,.251,.248,.153,stone)
    f.cyl(k*1.02,y-.72,.463,.099,.122,.066,shade,16,0,pi/2)
    f.beam(k*1.1,y+.92,.47,0,y+1.25,.47,.13,trim)
  }
  f.gable(0,y+.92,.22,.44,.33,2.2,stone,pi/2)
  f.box(0,y+.91,.25,2.12,.126,.56,trim)
  f.cyl(0,y,.498,.803,.803,.37,dark,48,0,pi/2)
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=512
  const g=sheet.getContext('2d')
  g.fillStyle='#faf6e7'
  g.fillRect(0,0,512,512)
  g.translate(256,256)
  g.lineWidth=7
  g.fillStyle=g.strokeStyle='#1d2229'
  g.beginPath()
  g.arc(0,0,167,0,2*pi)
  g.stroke()
  g.font='bold 84px "Times New Roman",serif'
  g.textAlign='center'
  for(const hour of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
    g.fillText(hour,0,-181,97)
    g.rotate(pi/6)
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  const dial=new T.Mesh(new T.CircleGeometry(.754,48),new T.MeshBasicMaterial({map}))
  dial.position.set(0,y,.689)
  f.add(dial)
  for(const [x,h] of [[-.34,.282],[.486,-.505]]){
    f.beam(-x*.21,y-h*.21,.717,x,y+h,.717,.055,dark)
    f.beam(0,y,.747,x,y+h,.747,.014,gilt)
  }
  f.ball(0,y,.742,.064,.064,.038,dark)

  for(const [h,w,d] of [[10.89,2.91,.77],[10.68,2.63,.61],[10.49,2.82,.73]])f.box(0,h,d/2,w,h===10.68?.38:.11,d,stone)
  f.sign('FORTIS EST VERITAS',0,10.685,.632,2.07,.252,shade,'#ffda80')
  f.box(0,10.36,.36,1.57,.105,.165,iron)
  for(const k of sides){
    const x=k*1.18,r=k<0?.185:.265
    f.cyl(x,9.51,.419,.092,.114,1.85,trim)
    for(const h of [8.57,10.39])f.box(x,h,.337,.34,.151,.68,trim)
    f.ball(x,8.37,.22,.144,.26,.206,shade)
    f.cyl(k*.256,10.06,.4,.105,r,.45,gilt,16)
    f.cyl(k*.256,9.84,.4,r,r+.031,.07,'#bc8747',16)
    f.ball(k*.256,9.76,.4,.048,.068,.048,dark)
    const q=k*.773
    f.box(q,9,.28,.28,.112,.58,trim)
    f.ball(q,8.89,.19,.094,.164,.156,shade)
    for(const j of sides){
      f.cyl(q+j*.056,9.23,.42,.047,.035,.35,trim,7)
      f.ball(q+j*.056,9.081,.45,.05,.055,.09,gilt)
      f.beam(q+j*.104,9.667,.396,q+j*.18,9.49,.451,.083,gilt)
    }
    f.cyl(q,9.38,.41,.102,.166,.168,'#873d32',8)
    f.ball(q,9.578,.412,.143,.177,.099,'#60554b')
    f.ball(q,9.825,.411,.092,.116,.096,trim)
    f.cyl(q,9.942,.406,.046,.132,.121,gilt,10)
    f.beam(q-k*.18,9.49,.45,q-k*.36,9.797,.453,.038,iron)
  }
}

// The gate is independent of the east doorway. Hare's bronze group
// over the arch is abbreviated to the rider, cloak and horse in relief.
function gateway(){
  const p=site(0,0,311.19,316.59,-.316)
  p.w=6.65
  passage(p,.81,3.44,1.49,2.34,.94,stone)
  for(const k of sides){
    p.box(k*2.09,1.44,.04,.55,3.39,.74,stone)
    p.box(k*2.09,.29,.15,.74,.7,.82,shade)
    p.box(k*2.09,2.74,.068,.68,.19,.86,trim)
    p.beam(k*2.1,3.43,.094,0,4.98,.094,.226,trim)
    p.box(k*2.715,3.46,-.31,1.3,.176,1.05,trim)
    for(let j=0;j<3;j++)p.ball(k*(.72+j*.37),3.418-j*.21,.146,.081,.087,.061,trim)
  }
  p.gable(0,3.42,-.392,.816,1.56,4.25,stone,pi/2)
  arch(p,0,2.34,1.67,1.123,.108,.125,trim)
  const patina='#50645b'
  p.box(0,4.62,.073,1.22,1.38,.41,trim)
  p.box(0,4.62,.288,1.04,1.2,.101,'#273933')
  for(const k of sides){
    p.beam(k*.495,4.852,.362,0,5.152,.362,.055,patina)
    p.box(k*.495,4.567,.366,.063,.651,.071,patina)
    p.ball(k*.281,3.872,.173,.141,.137,.14,shade)
  }
  p.ball(0,4.521,.362,.421,.174,.114,patina)
  p.beam(-.325,4.51,.36,-.408,4.8,.413,.145,patina)
  p.ball(-.45,4.78,.419,.126,.076,.078,patina)
  for(const k of sides)p.beam(k*.246,4.46,.372,k*.32,4.131,.392,.074,patina)
  p.ball(0,4.82,.411,.118,.211,.096,patina)
  p.ball(0,5.073,.415,.094,.101,.084,patina)
  p.beam(.029,4.974,.382,.404,4.689,.36,.154,patina)
}

// Post-demolition plan. EA 1 m DSM–DTM over the lead is 21.4–22.2 m,
// 24.5 at the stair. Earth L21 survey 317,315 looking west and NNW.
// The later OS sheet and modern survey differ by about a metre here.
export function carfax(){
  const t=site(0,0,306.25,322.05,-.316),r=3.19
  masonry(t,0,10.16,0,r*2,21.93,r*2,stone)
  t.block(0,0,2*r,2*r)
  for(const h of [.42,16.12,20.93,21.17])t.box(0,h,0,6.68,.153,6.68,h===20.93?shade:trim)
  t.cyl(0,21.654,0,.061,4.28,1.046,lead,4,0,0,pi/4)
  for(let j=0;j<4;j++){
    const f=face(t,r*Math.sin(j*pi/2),r*Math.cos(j*pi/2),j*pi/2)
    f.box(0,21.6,-.182,6.43,.868,.48,stone)
    f.box(0,21.998,-.192,6.52,.091,.54,trim)
    for(let i=-2;i<=2;i++){
      f.box(i*1.42,22.261,-.175,.924,.529,.478,stone)
      f.box(i*1.42,22.56,-.175,.994,.112,.567,trim)
      f.box(i*1.385,20.894,.172,.19,.252,.398,shade)
    }
    light(f,0,16.46,1.46,1.99,2,true)
    for(const k of sides){
      f.beam(0,18.11,.329,k*.48,18.974,.329,.087,trim)
      for(const h of [5.8,10.53,15,18.14]){
        for(const a of [0,pi/2])f.box(k*1.938,h,.041,.394,.077,.087,iron,0,a)
        for(const j of sides){
          f.ball(k*1.938+j*.159,h,.088,.059,.072,.046,iron)
          f.ball(k*1.938,h+j*.159,.088,.072,.059,.046,iron)
        }
      }
      if(j<2){
        const x=k*2.82
        for(const [lo,hi,d] of [[-.73,.84,1.53],[.84,5.49,1.31],[5.49,9.59,1.08]]){
          masonry(f,x,(lo+hi)/2,d/2-.039,.76,hi-lo,d,trim,0,'ashlar')
          f.box(x,hi,d/2,.89,.202,d+.21,stone,0,0,.165)
        }
        f.box(x,10.14,.489,.854,.186,1.517,trim,0,0,.826)
        f.gable(x,9.53,.493,.76,.662,1.03,stone)
        f.obstacle(x,.61,.83,1.39)
      }
    }
    if(j===1){
      clock(f)
      f.box(0,1.06,.041,1.998,2.77,.186,dark)
      f.cyl(0,2.4,.062,.99,.99,.158,dark,32,0,pi/2)
      for(const k of sides){
        f.box(k*.419,1.154,.173,.803,2.548,.077,oak)
        for(let i=0;i<4;i++){
          const x=k*(i+.5)*.212,h=2.389+Math.sqrt(.927-x*x)
          f.box(x,h/2-.137,.225,.198,h+.274,.078,i%2?'#513626':'#5b4032')
        }
        for(const h of [.44,1.99]){
          f.box(k*.43,h,.286,.76,.074,.036,iron)
          for(const j of sides)f.beam(k*.354,h,.296,k*.19,h+j*.126,.296,.031,iron)
        }
        f.ball(k*.178,1.164,.309,.069,.068,.045,gilt)
      }
      f.box(0,.036,.21,2.274,.184,.689,shade)
      for(const r of [1.06,1.257,1.435]){
        arch(f,0,2.37,r,r,.235,.177,r===1.257?shade:trim)
        for(const k of sides)f.box(k*r,1.047,.196,.187,2.66,.298,trim)
      }
    }else{
      for(const h of [4.31,11.35])light(f,0,h,.306,1.22,1)
    }
  }
  // Projecting octagonal vice on the north-east angle.
  const s=face(t,1.98,-3.96)
  s.cyl(0,11.62,0,1.352,1.352,24.92,stone,8,0,0,pi/8)
  s.block(0,0,2.53,2.53)
  for(const h of [16.12,20.97,23.72,24.09])s.cyl(0,h,0,1.439,1.439,.143,trim,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=i*pi/4,b=face(s,1.258*Math.sin(a),1.258*Math.cos(a),a)
    b.box(0,24.31,-.097,.569,.425,.392,trim)
    for(let h=4+i%4*1.4;h<23;h+=6.3)b.box(0,h,.03,.15,.593,.061,dark)
  }
  t.cyl(0,22.99,0,.031,.061,2.23,iron)
  t.box(0,23.66,0,1.063,.046,.062,iron)
  t.ball(.087,24.11,0,.273,.139,.094,gilt)
  t.ball(.288,24.272,0,.086,.126,.075,gilt)
  t.beam(-.12,24.13,0,-.33,24.3,0,.114,gilt)
  gateway()
}
