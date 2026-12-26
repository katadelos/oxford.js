import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {material} from '../../architecture/materials.js'
import {plots,light,alley} from './burfordPlots.js'
import {george,bull,oriels,tolsey,tallHouse,chapel} from './burfordCivic.js'
import {honey,rubble,ashlar,wash,ochre,green,lake,blue} from './burfordStone.js'
import {face,oak,iron,slate,trim,cream,pi,arch,pediment,sides} from '../../architecture/range.js'

// Taunt POX0117546 (1890), POX0117547 (1895) and Gretton IV.
// Two separate cellar gratings, the uphill light against the George,
// the downhill one under the shop. Packer POX0189105 has later lettering.
function cellar(f,x,w){
  f.opening({id:'cellar',x,y:.373,width:w,height:.472,kind:'fixed',lights:4,rows:1,trim:oak})
  for(let j=-3;j<=3;j++)f.box(x+j*w/8,.373,.024,.029,.487,.049,iron)
}

export function georgeRow(){
  plots(25870.51,5651.4,25859.35,5695.65,[
    // NHLE 1224598. Hip towards Sheep Street. Rendered jetty
    // and panelled screen under the pentice, before modern bay repairs.
    [5659.36,'high/124',7.96,6.56,3.57,wash,
      [['w',1.79,3.11,'bow'],['t',4.04,1.05],['s',5.38,1.01],['s',6.81,1.01]],
      [['s',2.03,1.43,4.66,2.037],['s',5.64,1.43,4.66,2.037]],
      {source:'NHLE 1224598',pent:[3.463,1.184],hip:[3.41,0],jet:.276,soffit:3.084,paint:green,trade:'drugs',
        stacks:[[1.22,3,1.87]],pipe:7.88,detail(f){
          f.sign('CHEMIST',-2.31,2.791,.678,2.97,.268,green,cream)
          for(let i=0;i<5;i++)f.box(.68+i*.655,.466,.059,.609,.563,.095,green)
          for(const x of [.51,1.991,3.32])f.box(x,1.421,.082,.082,2.913,.114,green)
        }}],
    // Red Lion House, NHLE 1266762. Octagonal shaft on the back pitch.
    [5666.57,'high/red-lion',8.59,8.23,2.79,ashlar,
      [['b',1.58,2.715,1.72,1.946],['p',3.92,1.481],['l',5.51,.883],['s',6.69,.835]],
      [['s',1.64,1.32,4.509,1.87],['s',5.66,1.32,4.509,1.87],['c',1.64,1.29,7.05,1.29],['c',5.66,1.29,7.05,1.29]],
      {source:'NHLE 1266762',parapet:true,paint:oak,bayPaint:trim,pipe:.205,detail(f){
        f.cyl(-1.47,10.41,-5.65,.46,.46,3.072,honey,8)
        for(const [y,r] of [[11.15,.511],[11.77,.558],[11.99,.598]])f.cyl(-1.47,y,-5.65,r,r,.135,trim,8)
      }}],
    [5672.18,'high/112',7.89,6.21,3.31,wash,
      [['t',.719,.971],['w',2.621,2.433,'square'],['s',4.877,1.081,1.77,1.425]],
      [['s',1.851,.84,4.612,1.692],['s',2.841,.84,4.612,1.692],['s',3.831,.84,4.612,1.692]],
      {source:'POX0117546, Gretton IV',gables:[[2.84,4.116,2.89,1.11]],jet:.228,soffit:3.07,barge:oak,cover:slate,
        trade:'cloth',paint:oak,sash:oak,stacks:[[1.19,2,1.61]],detail(f){
          cellar(f,2.011,1.124)
          f.box(0,2.913,.28,f.w,.189,.631,oak)
          f.box(0,3.072,.308,f.w,.119,.667,trim)
        }}],
    [5676.43,george],
    [5682.75,'high/fox',7.69,5.97,3.32,wash,
      [['d',1.057,.932,2.071,.254],['s',3.038,1.284,1.964,1.71],['s',4.478,1.284,1.964,1.71]],
      [['s',1.107,1.013,4.714,2.049],['s',3.236,1.013,4.714,2.049],['s',5.342,1.013,4.714,2.049]],
      {source:'Gretton IV, POX0117546',gables:[[3.25,6.463,3.25]],jet:.318,soffit:3.234,paint:blue,detail(f){
          cellar(f,.499,1.576)
          f.box(0,3.261,.328,f.w,.169,.166,oak)
          f.ball(0,9.373,.31,.109,.197,.109,trim)
        }}],
    [5689.11,'high/pearse',8.28,5.99,3.64,honey,
      [['w',1.65,2.934],['t',3.883,1.051],['w',5.41,1.616,'square']],
      [['s',1.389,1.11],['s',3.489,1.11],['q',5.547,1.85]],
      {source:'POX0117547, POX0189105',attic:[[1.49,1.53],[4.91,1.66]],cover:slate,paint:green,trade:'paper',pipe:.18,stacks:[[5.94,2,1.71,0,true]]}],
    // NHLE 1224530. Tripartite case, two outer doors.
    [5695.65,'high/98',8.86,5.42,3.31,rubble,
      [['t',.73,.937],['w',3.37,3.989,'square'],['t',6.061,.938]],
      [['s',1.07,1.079],['s',2.771,.966],['s',3.962,.966],['s',5.748,1.079]],
      {source:'NHLE 1224530, POX0117547',attic:[[1.04,1.49,.16],[3.39,1.59,.782],[5.76,1.49,.16]],blind:[3.37,4.28],paint:lake,cover:slate,stacks:[[.53,2,1.53,0,true],[6.16,2,1.34,0,true]]}]
  ])
}

// Taunt POX0117545, the clipped end facing the market beside the Bull.
// POX0117543 and Gretton IX show the two separate bands at London House.
function clipped(f,model,d,h,r){
  const half=f.w/2,top=h+r,flat=2.431
  const draw=mouldings(f),colour=new Color(wash)
  for(const [name,plane] of [['street',f],['lane',face(f,0,-d,pi)]]){
    const attic=model.elevation('attic-'+name,plane,{width:flat*2,base:h,top,skin:true,wall:lime})
    for(const k of sides){
      const x=k*flat
      draw(colour,[x,h,0],[k*half,h,0],[x,top,0])
      light(attic,'light-'+k,k*1.773,h+1.404,.872,1.694)
      plane.beam(k*half,h,.039,x,top,.039,.121,trim)
    }
    plane.box(0,top,.039,flat*2,.122,.117,trim)
  }
  const faces=[[[flat,top,.08],[-flat,top,.08],[-flat,top,-d-.08],[flat,top,-d-.08]]]
  for(const k of sides){
    const a=k*(half+.066),b=k*flat
    faces.push([[a,h,.08],[b,top,.08],[b,top,-d-.08],[a,h,-d-.08]])
  }
  roofPlanes(f,{faces,thickness:.09,colour:slate})
  f.box(-1.82,top,-4.813,.912,1.616,.714,honey)
  f.box(-1.82,top+.781,-4.813,1.055,.132,.856,trim)
}

function bullRow(){
  plots(25844.06,5667.57,25851.27,5634.55,[
    [5658.96,'high/witney-corner',8.08,5.89,3.02,wash,
      [['w',2.88,4.98,'square'],['t',6.095,1.064],['s',7.628,1.011]],
      [['m',1.784,1.61,4.492,1.81],['s',4.3,1.063,4.492,1.81],['m',6.775,1.76,4.492,1.81]],
      {source:'POX0117545, POX0117547',end:-1,paint:oak,roof:clipped,returnFace(f){
        light(f,'lane',-1.744,3.931,1.098,1.739)
        f.box(0,2.963,.063,f.w,.173,.198,oak)
      }}],
    [5647.12,bull],
    [5642.26,'high/bull-shop',7.39,6.28,3.49,wash,
      [['t',.844,1.057],['w',3.152,3.06]],[['s',1.416,1.16],['s',3.644,1.16]],
      {paint:lake,blind:[3.12,3.16],jet:.319,soffit:3.06,pipe:4.785,stacks:[[4.2,2]]}],
    [5634.55,'high/london-house',8.67,8.26,2.91,wash,
      [['w',1.786,3.105],['t',4.07,1.122],['w',6.1,2.686,'square']],
      [['s',1.688,1.26,4.515,1.707],['s',3.12,1.26,4.515,1.707],['s',4.552,1.26,4.515,1.707],
        ['s',5.984,1.26,4.515,1.707],['s',3.118,1.223,7.293,1.38],['s',4.543,1.223,7.293,1.38]],
      {source:'POX0117543, Gretton IX',name:'LONDON HOUSE',signZ:.331,signY:5.984,paint:oak,
        hip:[0,2.94],trade:'cloth',jet:.206,soffit:3.041,blind:[1.811,3.17],stacks:[[.881,3,1.48]],pipe:7.44}]
  ])
}
const lime=material('render',wash)

// 115, NHLE 1224106, POX0117541. The bosses, capitals and frieze
// turn about the doors, leaving the two intervening shop cases bowed.
function wysdom(f){
  f.box(0,2.898,.271,f.w,.239,.581,trim)
  f.box(0,3.056,.296,f.w,.091,.746,ashlar)
  for(const [j,u] of [1.05,5.79,10.678].entries()){
    for(const k of sides){
      const x=u-f.w/2+k*(j===1?.928:.741)
      f.cyl(x,1.382,.162,.127,.166,2.6,honey,12)
      for(const [y,r,h] of [[.153,.212,.231],[.307,.187,.083],[2.534,.173,.074],[2.648,.194,.126]])
        f.cyl(x,y,.162,r,r,h,trim,12)
      f.box(x,2.734,.156,.431,.087,.457,trim)
    }
  }
  for(const x of [-4.677,-2.436,-.058,2.389,4.796]){
    f.box(x,3.411,.07,1.42,.322,.171,ashlar)
    f.box(x,3.59,.107,1.6,.096,.26,trim)
    for(const k of sides)f.box(x+k*.697,4.57,.041,.119,1.96,.121,trim)
    f.box(x,5.585,.061,1.51,.134,.171,trim)
  }
}

function eastAscent(){
  plots(25851.27,5634.55,25866.16,5579.18,[
    [5623.58,oriels],
    [5612.2,'high/115',8.59,6.17,3.47,honey,
      [['t',1.05,1.076],['w',3.341,2.811,'bow'],['t',5.79,1.342],['w',8.28,2.736,'bow'],['t',10.678,1.071]],
      [['s',1.215,1.23,4.581,1.771],['s',3.46,1.23,4.581,1.771],['s',5.835,1.23,4.581,1.771],
        ['s',8.28,1.23,4.581,1.771],['s',10.688,1.23,4.581,1.771]],
      {source:'NHLE 1224106, POX0117541',parapet:true,paint:blue,detail:wysdom,stacks:[[.833,3,1.5],[10.6,3,1.34]]}],
    // NHLE 1224038. No Horniman second floor (1922).
    [5602.52,'high/highway',7.82,5.904,3.19,wash,
      [['d',.803,1.097],['q',2.727,2.389,1.473,1.662],['q',5.21,2.315,1.473,1.662],['l',8.01,1.429,2.392]],
      [['b',1.327,2.42,4.339,1.87],['s',3.412,1.064,4.339,1.87],['s',5.036,1.064,4.339,1.87],['b',7.039,2.398,4.339,1.87]],
      {source:'NHLE 1224038, POX0117529',paint:oak,bayPaint:cream,jet:.338,soffit:2.818,pipe:9.166,
        stacks:[[8.852,2,1.521]],detail(f){
          arch(f,8.01-f.w/2,2.561,.847,.34,.21,.147,trim)
          f.box(-3.867,2.628,.036,1.642,.164,.222,oak)
        }}],
    [5596.41,'high/east-gable',9.02,6.67,3.66,rubble,
      [['w',2.27,4.093],['t',5.244,1.086]],[['m',1.653,1.781],['m',4.531,1.693]],
      {gables:[[3.15,6.235,3.59,1.21]],paint:green,stacks:[[.76,3,1.596]],pipe:6.099}],
    [5590.77,'high/east-jetty',8.08,6.32,3.53,wash,
      [['t',1.03,1.079],['w',3.773,3.687,'square']],[['s',1.112,1.18],['s',3.488,1.24],['s',4.911,1.24]],
      {jet:.407,soffit:3.05,paint:blue,blind:[3.7,3.83],pipe:.201}],
    [5585.33,'high/swan-pentice',6.34,5.27,2.88,honey,
      [['w',1.492,2.519],['d',3.395,.969],['s',4.786,1.068]],[['s',1.717,1.15],['s',3.821,1.15]],
      {paint:green,head:2.47,pent:[2.978,1.014],stacks:[[4.621,2,1.32]]}],
    [5579.18,'high/swan-corner',7.44,4.89,2.53,wash,
      [['l',.798,.966],['s',2.328,1.071],['d',4.048,1.059],['c',5.408,1.151]],
      [['s',1.71,1.117],['s',4.939,1.117]],{paint:blue,hip:[0,2.152],end:1,
        returnFace(f){light(f,'side',1.27,3.64,1.06,1.4,'c')},stacks:[[.624,2]]}]
  ])
}

function westAscent(){
  plots(25875.5,5629.29,25872.11,5639.32,[[5639.32,tolsey]])
  // POX0117534 (1906) and 117529. Ranging south from the clock, a
  // continuous line of canvas below the taller houses, then broken eaves.
  plots(25891.85,5577.16,25876.36,5627.89,[
    [5587.72,'high/swan-west',9.21,6.21,3.16,rubble,
      [['s',1.676,1.209],['p',4.19,1.219],['s',6.564,1.27],['s',9.3,1.27]],
      [['s',1.671,1.211],['s',4.191,1.21],['s',7.562,1.21]],
      {attic:[[2.02],[7.691]],paint:green,stacks:[[.972,3],[10.27,2,1.936]],verge:-1,pipe:6.011}],
    [5594.92,'high/hill-shop',7.64,5.91,3.56,ashlar,
      [['w',1.914,3.41],['t',4.312,1.06],['w',6.047,2.266]],
      [['m',1.805,2.201],['s',5.497,1.34]],{paint:blue,stacks:[[1.304,2]],pipe:.214}],
    [5600.54,'high/hill-bay',7.58,6.08,3.2,wash,
      [['s',1.171,1.059],['w',3.078,2.251],['t',5.004,1.127]],[['s',1.206,1.223],['b',3.934,2.722]],
      {jet:.283,soffit:2.996,paint:oak,bayPaint:cream,gables:[[3.731,4.15,2.853,1.09]],barge:oak,pipe:5.66}],
    [5607.24,'high/canvas',8.48,6.29,3.34,honey,
      [['w',1.602,2.9],['t',3.887,1.148],['w',5.728,2.129]],
      [['s',1.394,1.19],['s',3.615,1.19],['s',5.819,1.19]],
      {paint:lake,blind:[3.526,6.642],attic:[[4.117,1.762]],stacks:[[.72,3,1.27]],trade:'cloth'}],
    [5614.26,'high/by-clock',8.97,6.24,3.32,rubble,
      [['w',2.34,4.209],['t',5.193,1.151],['s',6.465,1.013]],[['s',1.887,1.21],['s',5.001,1.21]],
      {paint:green,trade:'iron',blind:[2.79,5.47],stacks:[[6.567,3]],pipe:.136}],
    [5627.89,tallHouse]
  ])
}

function westInns(){
  plots(25855.68,5730.23,25849.38,5752.14,[
    // NHLE 1224330. Keep two dormers and the mounting block. The
    // mullioned replacements and twin bays postdate the hiring fair.
    [5741.34,'high/mermaid',8.78,5.64,3.22,rubble,
      [['s',2.253,1.337],['d',5.56,1.12],['s',8.715,1.342]],
      [['s',2.242,1.28],['s',5.575,1.15],['s',8.714,1.28]],
      {source:'NHLE 1224330',cover:slate,attic:[[2.615,1.74],[8.744,1.74]],paint:green,
        stacks:[[.685,3,1.72],[10.762,3,1.507]],detail(f){
          arch(f,5.56-f.w/2,2.268,.667,.416,.16,.132,trim)
          for(let i=0;i<3;i++)f.box(2.421+i*.331,.091+i*.138,.478,.342,.624+i*.273,.733,rubble)
          f.obstacle(2.752,.478,1.012,.733)
        }}],
    [5748.26,'high/mermaid-north',7.76,5.48,3.06,ashlar,
      [['w',1.924,3.212],['d',4.367,1.046],['w',5.969,1.88]],
      [['s',1.638,1.15],['s',3.708,1.15],['s',5.872,1.139]],{paint:lake,pent:[3.094,.956],pipe:.11}],
    [5752.14,'high/school-turn',6.7,5.24,2.87,ochre,
      [['s',1.063,1.118],['l',2.877,.952]],[['c',1.137,1.055],['c',2.912,1.08]],
      {hip:[0,1.743],stacks:[[.678,2,1.132]],pipe:3.719}]
  ])
  plots(25859.06,5696.51,25855.68,5730.23,[
    // Rose and Crown before the 1915 studded door, NHLE 1224332.
    // POX0005939 c.1905 shows the open, pointed alley from the yard.
    [5703.55,'high/96',7.64,5.34,2.96,rubble,
      [['q',1.709,2.857],['q',5.028,3.56]],[['m',1.811,1.989],['s',5.037,1.228]],
      {source:'NHLE 1224332, POX0005939',paint:cream,attic:[[2.06],[5.319]],pent:[3.044,1.106],stacks:[[.664,2,1.84,1.916]]}],
    [5706.32,alley,'high/rose-entry',7.64,5.34,2.96,rubble,1.526,1.844],
    [5712.07,'high/94',7.71,5.82,3.17,honey,
      [['d',.862,1.05],['s',2.44,1.103],['w',4.514,2.104]],
      [['s',1.52,1.11],['s',4.26,1.267]],{paint:oak,stacks:[[5.208,2]],pipe:.18}],
    // NHLE 1266802. Paired cants before squaring the south case.
    [5722.99,'high/82',9.33,6.05,3.37,honey,
      [['p',1.27,1.113],['b',3.763,3.074],['b',7.213,3.116],['l',9.883,1.086]],
      [['s',1.277,1.04],['b',3.763,3.074],['b',7.213,3.116]],
      {source:'NHLE 1266802',paint:green,bayPaint:cream,parapet:true,stacks:[[5.483,3,1.304,0,true]],
        detail(f){pediment(f,0,6.657,4.953,.622)}}],
    [5730.23,'high/inn-south',7.52,6.17,3.02,honey,
      [['m',1.718,1.931],['d',3.732,1.001],['w',5.768,2.476]],
      [['m',2.29,1.71],['s',5.45,1.112]],{paint:green,attic:[[2.211,1.62]],stacks:[[6.622,2]],pipe:.143}]
  ])
}

// East side below Witney Street. Taunt POX0117525–26 (1890)
// distinguishes the jettied timber fronts and a long sloping eaves line.
// Use of the lesser shops and their window divisions is uncertain.
export function market(){
  plots(25817.38,5805.62,25829.51,5749.18,[
    [5797.7,'high/east-01',7.91,5.15,2.8,honey,[['c',1.395,1.22],['d',3.24,1.071],['w',5.823,3.46]],
      [['s',1.634,1.12],['c',3.759,1.06],['s',6.39,1.132]],{attic:[[4.31]],stacks:[[.653,2,1.163]],paint:oak,head:2.487}],
    [5792.31,'high/east-02',8.6,5.19,2.59,rubble,[['s',1.51,1.19],['d',3.861,1.103]],
      [['s',1.54,1.12],['s',3.873,1.117]],{stacks:[[4.93,2,1.17]],pipe:.13}],
    [5784.37,'high/east-03',8.02,4.96,2.57,wash,[['s',1.338,1.251],['p',3.712,1.13],['s',6.463,1.239]],
      [['s',1.36,1.21,3.804,1.42],['s',3.737,1.21,3.804,1.42],['s',6.484,1.21,3.804,1.42]],{paint:lake,parapet:true,pipe:7.886}],
    [5777.48,'high/east-04',7.75,6.11,3.49,honey,[['w',1.755,3.007],['t',4.05,1.043],['w',5.848,2.043]],
      [['m',1.941,2.031],['s',5.31,1.283]],{paint:blue,jet:.36,soffit:3.078,gables:[[3.531,6.992,3.481,1.448]],stacks:[[.746,3]]}],
    [5772.89,'high/east-05',8.03,5.21,2.86,rubble,[['w',1.653,2.892],['d',3.85,1.01]],
      [['s',1.53,1.127],['c',3.783,1.08]],{paint:oak,head:2.509,pipe:.122}],
    [5767.39,'high/east-06',7.11,5.29,2.37,ashlar,[['t',.914,1.038],['w',3.477,3.748]],
      [['s',1.498,1.189],['s',4.13,1.171]],{pent:[3.06,1.05],paint:green,stacks:[[4.873,2,1.735]]}],
    [5763.16,'high/east-07',7.68,5.17,2.64,wash,[['s',1.224,1.22],['d',3.02,1.03]],
      [['c',1.14,1.1],['c',3.057,1.09]],{jet:.314,paint:oak}],
    [5757.86,'high/east-08',8.01,5.53,2.88,honey,[['m',1.879,2.249],['l',4.028,1.071]],
      [['m',1.903,1.988],['c',4.216,1.079]],{stacks:[[.634,2]],pipe:5.20}],
    [5749.18,'high/east-09',8.72,5.39,2.64,rubble,[['s',1.304,1.21],['p',3.688,1.132],['s',5.76,1.17],['s',7.491,1.17]],
      [['s',1.593,1.223],['s',4.199,1.223],['s',7.22,1.223]],{paint:oak,cover:slate,stacks:[[8.12,3,1.532]],end:1}]
  ])
  plots(25823.77,5747.15,25826.74,5733.87,[[5733.87,chapel]])
  plots(25833.42,5733.81,25844.82,5677.73,[
    [5726.41,'high/chapel-south',7.98,5.76,3.05,rubble,[['s',1.341,1.19],['d',3.36,1.107],['s',5.715,1.24]],
      [['s',1.819,1.25],['s',5.689,1.25]],{attic:[[2.049],[5.47]],stacks:[[6.713,3]],end:-1}],
    [5718.9,'high/east-bay',8.21,5.92,3.21,honey,[['b',1.846,2.88],['t',4.166,1.05],['w',6.034,2.607]],
      [['s',1.814,1.19],['s',4.209,1.144],['s',6.305,1.141]],{paint:blue,pipe:.212}],
    [5714.62,alley,'high/east-inn-entry',6.8,5.91,2.93,honey,2.39],
    [5701.88,'high/east-inn',8.91,5.85,3.18,ashlar,[['s',1.433,1.21],['b',4.08,3.028],['d',6.49,1.179],['s',8.472,1.282],['b',11.012,2.837]],
      [['s',1.426,1.286],['s',4.236,1.286],['s',8.391,1.286],['s',11.19,1.286]],
      {paint:green,attic:[[3.15,1.89],[9.141,1.853]],stacks:[[.73,3],[12.201,3]],pipe:7.21}],
    [5697.82,'high/east-cross',6.74,6.23,3.61,wash,[['w',1.385,2.28],['t',3.31,.974]],
      [['s',1.042,1.047],['s',3.123,1.049]],{paint:lake,gables:[[2.066,4.122,2.603,1.06]],jet:.311,soffit:3.012}],
    [5693.49,'high/east-close',7.15,6.32,3.42,rubble,[['l',.808,1.091],['w',2.9,2.581]],
      [['s',1.163,1.18],['s',3.167,1.18]],{paint:oak,pipe:.112,stacks:[[.756,3]]}],
    [5688.81,'high/east-pair',8.27,6.08,3.28,honey,[['t',1.003,1.098],['w',3.151,2.744]],
      [['m',1.31,1.589],['s',3.747,1.129]],{paint:blue,blind:[3.167,2.91]}],
    [5677.73,'high/witney-north',8.16,5.77,3.49,wash,[['m',1.701,1.933],['m',4.667,1.909],['d',6.813,1.144],['w',9.379,3.319]],
      [['m',1.705,1.99],['m',4.533,1.99],['m',7.271,1.99],['m',9.856,1.99]],
      {source:'POX0117547, POX0117526',jet:.431,soffit:3.076,paint:oak,attic:[[3.941],[8.064]],stacks:[[1.134,3]],
        end:1,returnFace(f){light(f,'turn',2.014,3.965,1.31,1.751);light(f,'street',1.706,1.45,2.74,1.735,'M')}}]
  ])
  westInns()
  georgeRow()
  bullRow()
  eastAscent()
  westAscent()
}
