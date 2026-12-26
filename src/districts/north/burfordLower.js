import {run,wall,face,sides,trim,oak,iron,cream,slate,arch,pediment} from '../../architecture/range.js'
import {plots,house,light,alley} from './burfordPlots.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {honey,rubble,ashlar,wash,ochre,lake,blue,green} from './burfordStone.js'

// Gretton III and Taunt POX0117539 (1890), four half-gables, one
// door in the second bay. NHLE 1223797. The east stable turns away
// from the bridge. Only the date on Wysdom's panel is legible here.
function wisdom(){
  const f=run(-25809.15,-5966.13,-25792.07,-5967.26)
  const axes=[2.44,6.306,10.534,14.638]
  house(f,'lower/wysdom',6.05,3.57,3.45,rubble,
    [['s',2.44,1.666,1.45,1.52],['l',6.306,1.227],['s',10.534,1.679,1.45,1.52],['s',14.638,1.697,1.45,1.52]],[],
    {source:'POX0117539, Gretton III, NHLE 1223797',paint:oak,end:-1,
      gables:axes.map(x=>[x,3.471,1.876]),stacks:[[.61,2,1.24],[6.351,2,1.183],[16.179,2,1.386]],detail(f){
        for(const [j,u] of axes.entries()){
          const x=u-f.w/2
          f.aperture({x,width:1.867,base:3.19,top:3.57})
          const pane=f.elevation('dormer-'+j,face(f,x,.196),{width:1.89,base:3.123,top:4.616,wall:{role:'rubble',tint:rubble},skin:true})
          light(pane,'lights',0,3.828,1.565,1.085,'m')
          f.box(x,3.199,.112,2.076,.131,.299,trim)
        }
        f.box(-.207,2.476,.062,.881,.871,.164,ashlar)
        f.sign('1576',-.207,2.477,.151,.769,.271,ashlar,oak)
      }})
  plots(25792.62,5978.96,25791.95,5964.77,[
    [5964.77,'lower/wysdom-stable',5.98,4.47,2.87,rubble,[['l',2.23,1.199],['m',6.08,1.955],['g',11.192,2.51]],
      [['c',3.754,1.141],['c',11.144,1.223,3.674,.942]],{rear:false,stacks:[[1.017,2]],end:-1}]
  ])
}

// POX0117539: the modillion cornice continues above the canted front.
// NHLE 1223724, 1223800. Low gateway between the house and tenements.
function riverside(){
  house(run(-25796.41,-5951.41,-25797.14,-5940.74),'lower/riverside',14.34,9.23,3.12,ashlar,
    [['s',1.286,1.157,1.938,2.064],['s',9.442,1.157,1.938,2.064]],
    [['s',1.286,1.157,5.194,2.064],['s',9.442,1.157,5.194,2.064]],
    {source:'NHLE 1223724, POX0117539',cover:slate,parapet:true,verge:-1,
      stacks:[[.941,3,1.36],[9.646,3,1.146]],detail(f){
        f.bay({id:'river-bay',x:0,width:5.33,frontWidth:3.551,projection:1.009,lights:3,columns:3,rows:4,
          tiers:[{y:1.938,height:2.184},{y:5.194,height:2.184}],surround:ashlar,base:-.691,top:6.931,courses:[3.461,6.619,6.931]})
        f.obstacle(0,.462,4.783,.974)
        for(const k of sides){
          for(const j of [-1,0,1])light(f,'top-'+k+'-'+j,k*2.644+j*.854,7.887,j?.651:.904,1.298)
          for(let j=0;j<17;j++)f.box(k*5.115,.279+j*.516,.033,j%2?.469:.311,.492,.126,trim)
        }
        for(const y of [3.461,6.619,8.972])f.box(0,y,.083,f.w,.152,.287,trim)
        for(let i=0;i<32;i++)f.box((i-15.5)*.331,8.806,.127,.115,.175,.226,trim)
      }})
  wall(-25798.02,-5965.26,-25797.7,-5961.21,1.97)
  wall(-25797.6,-5956.82,-25797.32,-5951.54,1.97)
  for(const z of [-5961.21,-5956.82]){
    const p=run(-25797.96,z,-25797.26,z)
    p.box(0,1.17,0,.71,2.93,.71,honey)
    p.box(0,2.619,0,.878,.162,.87,trim)
    p.ball(0,2.899,0,.21,.244,.21,ashlar)
    p.obstacle(0,0,.71,.71)
  }
  plots(25796.3,5940.53,25799.9,5915.9,[
    [5933.71,'lower/riverside-south',9.4,6.64,2.41,ashlar,
      [['p',1.157,1.283,2.32],['s',3.47,1.193,1.871,2.019],['s',5.698,1.193,1.871,2.019]],
      [['s',2.128,1.219,4.856,1.947],['s',5.241,1.219,4.856,1.947]],
      {parapet:true,cover:slate,paint:oak,detail(f){f.box(0,3.801,.042,f.w,.124,.213,trim)}}],
    [5926.67,'lower/cottages',6.9,5.03,2.12,rubble,[['c',1.42,1.122],['d',3.113,.946],['m',5.377,1.972]],
      [['c',1.641,1.084],['c',5.371,1.13]],{stacks:[[3.821,2,1.092]],pipe:.181}],
    // 15–17, NHLE 1223725. Before the metal casement. The three
    // raised lights belong to one roof and a shared central chimney.
    [5915.9,'lower/lawrence',8.21,3.14,3.302,rubble,
      [['t',1.014,1.012],['c',3.031,1.324],['s',6.19,1.169],['d',7.985,1.009],['s',9.579,1.183]],[],
      {paint:blue,source:'NHLE 1223725',attic:[[2.582,1.88,.13],[6.201,1.856,.13],[9.328,1.796,.13]],
        stacks:[[4.92,4,.732],[10.181,2,1.96]],end:1,pipe:7.42}]
  ])
}

// The 1672 wing of the vicarage, POX0005935 c.1905. Basement
// almost flush. The tall crosses, quoins, three blind ovals and
// triangular / segmental / triangular crowns all sit over the string.
function cob(){
  house(run(-25817.37,-5912.88,-25814.36,-5925.05),'lower/cob',6.64,6.92,3.29,ashlar,
    [['m',2.36,1.496],['m',6.26,1.496],['m',10.164,1.496]],[],
    {source:'NHLE 1224292, POX0005935',verge:-1,stacks:[[.786,2,1.461],[5.027,2,1.713,1.609],[11.8,3,1.287]],
      detail(f){
        f.box(0,2.758,.04,f.w,.098,.166,trim)
        for(const k of sides)for(let j=0;j<9;j++)f.box(k*6.014,3.03+j*.448,.067,j%2?.391:.613,.42,.179,trim)
        for(const x of [-3.9,0,3.9]){
          f.opening({id:'cross-'+x,x,y:4.793,width:1.787,height:2.583,lights:2,kind:'square',bars:1,rows:5})
          for(const k of sides)f.box(x+k*.949,4.793,.054,.114,2.756,.163,trim)
          for(const y of [3.432,6.282,6.407])f.box(x,y,.079,2.147,.107,.311,trim)
          f.box(x,6.981,.059,2.253,1.217,.313,ashlar)
          if(x)pediment(f,x,7.56,2.435,.51)
          else{
            f.ball(x,7.564,.036,1.259,.44,.216,ashlar)
            arch(f,x,7.487,1.253,.514,.239,.138,trim)
          }
          f.ball(x,6.993,.201,.491,.477,.096,honey)
          f.ball(x,6.993,.223,.424,.403,.099,ashlar)
          if(!x)f.sign('1672',0,6.998,.329,.598,.208,ashlar,oak)
        }
      }})
  plots(25814.07,5925.42,25813.91,5935.87,[
    [5935.87,'lower/coach',5.21,3.77,1.97,rubble,[['g',2.064,2.689],['c',5.47,1.06],['g',8.397,2.557]],[],{rear:false}]])
  house(run(-25838.68,-5917.69,-25824.66,-5914.14),'lower/vicarage',9.53,8.72,2.97,rubble,
    [2.72,7.226,11.73].map(x=>['s',x,1.283,1.91,2.3]),
    [4.783,7.357].flatMap(y=>[2.72,7.226,11.73].map(x=>['s',x,1.283,y,1.681])),
    {source:'NHLE 1266917',hip:[2.87,2.91],cover:slate,stacks:[[2.307,4,1.299],[11.58,3,1.443]]})
}

// The long dressed range at Lawrence Lane in Taunt POX0117539
// has boxed sashes within raised margins, not separate stone gables.
function east(){
  const axes=[1.513,3.846,6.236,8.941,11.892,14.37,16.95,19.362]
  plots(25800.15,5908.99,25810.84,5846.38,[
    [5888.22,'lower/lawrence-south',9.342,6.17,3.566,ochre,
      axes.map((x,i)=>i===2||i===5?['d',x,1.161,2.38]:['s',x,1.189,1.627,1.915]),
      axes.map(x=>['s',x,1.189,4.662,1.914]),
      {source:'POX0117539 (1890)',paint:oak,stacks:[[.83,3,1.46],[10.317,4,1.911],[19.986,3,1.285]],pipe:20.793,end:-1,
        detail(f){
          for(const x of axes)for(const y of [1.627,4.662]){
            const u=x-f.w/2
            f.box(u,y+1.076,.045,1.524,.189,.207,ashlar)
            for(const k of sides)f.box(u+k*.672,y,.039,.139,2.039,.183,ashlar)
          }
        }}],
    [5880.87,'lower/smithy-east',9.6,6.45,3.07,rubble,[['c',1.157,1.127],['m',3.252,1.94],['g',5.93,2.387]],
      [['m',1.918,1.95],['m',5.756,1.78]],{stacks:[[2.793,3]],pipe:.133}],
    [5875.28,'lower/23',7.1,5.19,2.69,rubble,[['s',1.083,1.122],['d',2.761,.967]],
      [['s',1.151,1.14],['s',4.319,1.14]],{source:'NHLE 1223727',paint:blue,stacks:[[.561,2],[5.068,2,1.233]],
        detail(f){
          for(const x of [-1.678,1.482])f.box(x,4.876,.05,1.535,.194,.194,oak)
          f.box(.943,2.47,.039,3.406,.19,.172,oak)
          f.box(1.525,1.565,.026,1.301,1.399,.076,honey)
        }}],
    [5869.4,'lower/25',7.33,5.29,2.64,ashlar,[['c',1.309,1.145],['d',3.191,.98],['s',4.712,1.155]],
      [['s',1.852,1.064],['s',4.374,1.131]],{paint:blue,pipe:5.725}],
    [5863.6,'lower/27',7.38,5.08,2.37,honey,[['m',2.104,2.057],['d',4.369,1.049]],
      [['c',2.087,1.202],['c',4.509,1.103]],{stacks:[[4.917,2,1.462]]}],
    [5856.67,'lower/29',8.07,4.93,2.42,rubble,[['s',3.441,1.166],['d',5.677,1.123]],
      [['s',1.811,1.166],['s',4.986,1.166]],{source:'NHLE 1223729',paint:oak,stacks:[[.685,2,1.678,0,true]],
        detail(f){f.box(-2.34,2.451,.051,1.465,.15,.152,oak)}}],
    // NHLE 1223730. Projecting roughcast front, continuous dentils,
    // two doors, two boxes turning into Church Lane beyond the gable.
    [5846.38,'lower/31',10.76,5.39,2.86,rubble,
      [['w',1.788,3.141,'square'],['t',4.064,1.042],['w',6.758,3.969],['d',9.571,1.061]],
      [['c',2.371,1.431],['c',7.564,1.413]],{source:'NHLE 1223730',jet:.291,render:true,soffit:3.056,paint:lake,
        stacks:[[.672,2,1.636],[9.649,3]],end:1,detail(f){
          f.box(0,2.813,.347,f.w,.212,.693,lake)
          for(let i=0;i<47;i++)f.box((i-23)*.219,2.946,.676,.088,.113,.128,cream)
        },returnFace(f){
          for(const x of [-2.759,2.317]){
            f.bay({id:'oriel-'+x,x,width:1.987,frontWidth:1.987,projection:.511,y:3.981,height:1.396,
              lights:3,rows:3,brackets:true,joinery:'casement',surround:oak})
            light(f,'lane-'+x,x,1.48,1.214,1.397)
          }
          light(f,'loft',.193,6.491,.734,.881,'c')
        }}]
  ])
  plots(25812.22,5837.96,25817.38,5805.62,[
    // NHLE 1223866. Before the school gymnasium conversion.
    [5821.66,'lower/school-house',8.62,5.42,3.33,rubble,
      [['M',2.271,2.744],['l',6.641,1.145],['m',10.11,1.883],['M',14.206,2.792]],
      [2.271,6.449,10.191,14.206].map(x=>['m',x,1.974,4.129,1.482]),
      {paint:oak,source:'NHLE 1223866',hipDormers:true,attic:[[2.271],[6.449],[10.191],[14.206]],stacks:[[.863,3],[15.667,3]],
        end:-1,pipe:8.5,detail(f){arch(f,6.641-f.w/2,2.278,.688,.259,.126,.102,trim)}}],
    [5815.73,'lower/college-east',7.97,5.53,3.18,ashlar,[['w',2.254,4.093],['t',5.06,1.043]],
      [['s',1.721,1.24],['s',4.296,1.24]],{paint:green,jet:.233,soffit:3.019}],
    [5805.62,'lower/priory-opposite',8.65,5.73,2.89,honey,
      [['s',1.355,1.144],['p',3.761,1.149],['s',6.211,1.195],['w',8.469,2.78]],
      [['s',1.38,1.19],['s',4.622,1.19],['m',8.263,2.069]],{paint:green,attic:[[2.778],[7.168]],stacks:[[9.37,3]],pipe:.13}]
  ])
}

// Falkland Hall. Compare the lower, hooded doorway of the Bear with
// the blank pier under the oriel. POX0005936 c.1905, POX0117532
// (1906), POX0556051 c.1916. The south gable still has its hoist.
function falkland(f){
  const axes=[2.17,5.39,8.85,12.433,15.56]
  house(f,'lower/falkland-hall',9.39,8.847,3.639,ochre,
    [['d',.996,1.078],['s',4.432,1.254,1.727,1.993],['s',6.024,1.254,1.727,1.993],
      ['s',11.467,1.254,1.727,1.993],['s',13.059,1.254,1.727,1.993],['l',16.814,1.011]],
    axes.flatMap((x,i)=>[...(i===2?[]:[['s',x,1.319,4.726,1.875]]),['m',x,i===2?.656:1.142,7.621,1.095]]),
    {source:'NHLE 1224323, POX0005936, POX0117532',end:-1,verge:1,stacks:[[.611,2,1.048],[17.273,2,.934]],
      pipe:17.689,returnFace(g){
        g.door({id:'delivery',width:2.066,height:2.84,paint:oak,paired:true,kind:'boarded'})
        g.door({id:'loading',sill:3.156,width:2.066,height:2.536,paint:oak,paired:true,kind:'boarded'})
        light(g,'cross',0,7.262,1.318,1.216,'m')
        light(g,'attic',0,9.952,1.096,1.029,'m')
        g.box(0,3.045,.374,2.292,.142,.835,oak)
        for(const k of sides)g.box(k*1.103,3.571,.763,.071,1.043,.068,iron)
        for(const y of [3.307,4.064])g.box(0,y,.763,2.22,.067,.069,iron)
      },detail(g){
        g.bay({id:'oriel',x:0,width:2.271,frontWidth:1.225,projection:.793,y:4.894,height:1.594,
          base:3.44,top:5.937,joinery:'square',lights:2,rows:4,surround:ochre,trim:trim,bars:0,
          support:{strips:[[[2.627,.123],[2.741,.198],[2.911,.349],[3.043,.651]],[[3.144,.816],[3.239,.846]],
            [[3.261,.962],[3.357,1.065],[3.44,1]]]},roof:{out:.115,colour:honey,ridge:[[0,6.351,0]]}})
        g.cyl(0,6.496,.064,.047,.157,.315,trim,8)
        g.course({y:3.085,height:.108,depth:.261,material:trim})
        for(const u of [2.17,5.39,12.433,15.56]){
          const x=u-g.w/2
          g.box(x,5.772,.03,1.608,.188,.175,ashlar)
          g.box(x,5.781,.105,.244,.318,.151,trim)
        }
      }})
}

function bear(f){
  const g=alley(f,'lower/bear-entry',5.55,5.67,2.28,rubble,2.5,2.365)
  const order=gothicOrder(g,{stone:honey,trim,edge:ashlar})
  order.label(g,{width:3.114,spring:3.36,drop:.795})
  order.finish()
  g.box(0,3.214,.174,.296,.326,.252,trim)
  for(const k of sides){
    g.box(k*1.023,3.073,.058,.534,.222,.129,ashlar)
    g.box(k*1.023,3.073,.135,.429,.133,.043,honey)
  }
}

function west(){
  plots(25822.02,5898.47,25820.43,5903.42,[[5903.42,'lower/stable',4.14,4.63,2.34,rubble,
    [['g',1.332,2.144],['g',3.849,2.171]],[['c',2.612,1.054,3.716,.969]],{rear:false}]])
  plots(25833.62,5851.21,25822.99,5897.91,[
    [5859.49,'lower/forge-south',7.86,4.62,2.53,honey,[['s',1.698,1.07],['d',4.06,.982],['c',6.275,1.079]],
      [['s',1.681,1.163],['c',6.172,1.118]],{stacks:[[1.392,2]],pipe:8.23}],
    [5865.47,'lower/forge-house',7.25,4.82,2.7,rubble,[['c',2.086,1.283],['l',4.218,1.124]],
      [['c',1.494,1.092],['c',4.28,1.128]],{paint:oak}],
    [5871.84,'lower/forge',8.49,5.04,2.43,rubble,[['g',1.927,3.098],['c',4.369,1.23],['l',5.773,.915]],
      [['c',1.88,1.093],['c',4.961,1.145]],{paint:oak,stacks:[[4.96,3,1.824,1.92,true]],pipe:.14}],
    [5879.71,'lower/smithy-north',8.62,5.18,2.66,ashlar,[['s',1.54,1.163],['d',3.952,1.057],['s',6.446,1.16]],
      [['s',1.541,1.171],['s',6.446,1.171]],{stacks:[[.693,3]]}],
    [5890.25,'lower/coach-cottages',7.32,4.58,2.62,rubble,[['c',1.644,1.109],['c',4.04,1.134],['d',6.284,1.057],['m',8.707,2.03]],
      [['c',1.772,1.08],['c',4.648,1.06],['c',8.581,1.124]],{attic:[[3.849],[8.917]],paint:lake,stacks:[[5.444,3]],pipe:.17}],
    [5897.91,'lower/coach-gate',6.34,3.98,2.27,rubble,[['g',2.114,2.579],['c',5.673,1.212]],
      [['c',1.935,1.166,3.364,.974],['c',5.627,1.165,3.364,.974]],{end:1}]
  ])
  plots(25838.01,5819.33,25833.14,5851.08,[
    [5837.1,falkland],
    [5840.62,bear],
    [5851.08,'lower/bear',7.79,5.51,3.48,rubble,[['s',1.685,1.17],['w',4.796,4.209,'square'],['d',7.859,1.017],['m',9.43,1.441]],
      [['s',1.671,1.206],['s',4.314,1.24],['s',8.27,1.24]],
      {source:'NHLE 1224322, POX0117532',hipDormers:true,attic:[[2.187],[7.821]],paint:blue,trade:'pub',pipe:.143,stacks:[[9.713,2,1.587]]}]
  ])
  plots(25843.76,5774.69,25836.66,5806.63,[
    [5780.11,'lower/college-north',6.68,4.96,2.64,honey,[['w',1.951,3.413],['d',4.58,.991]],
      [['s',1.488,1.101],['c',4.078,1.09]],{paint:oak,head:2.433,stacks:[[.664,2]]}],
    [5784.4,'lower/college-neighbour',6.12,5.12,2.78,rubble,[['l',.836,1.041],['w',2.852,2.566]],
      [['c',1.338,1.139],['c',3.182,1.126]],{head:2.451,paint:oak,pipe:.163}],
    [5790.3,'lower/pentice',7.49,5.12,2.77,wash,[['s',1.303,1.16],['d',2.962,1.013],['w',4.826,2.142]],
      [['s',1.611,1.194],['s',4.47,1.171]],{pent:[3.06,.902],head:2.461,paint:blue,stacks:[[5.379,2,1.414,0,true]]}],
    [5796.3,'lower/priory-pair',7.88,5.18,2.95,rubble,[['w',1.728,2.919],['t',3.939,1.112],['s',5.319,1.134]],
      [['s',1.744,1.161],['s',4.461,1.144]],{paint:green,pipe:.141}],
    // NHLE 1224324. The door of the inn falls under the neighbour's light.
    [5800.33,'lower/inn-door',7.16,5.41,2.64,ochre,[['w',1.399,2.406],['l',3.316,1.131]],
      [['s',.997,1.163],['c',3.246,1.103]],{paint:oak,detail(f){arch(f,1.24,2.24,.712,.336,.174,.137,trim)}}],
    [5806.63,'lower/priory-inn',7.51,5.25,3.26,rubble,[['b',1.817,2.734],['s',4.781,1.268]],
      [['s',1.528,1.172],['s',3.752,1.201]],{source:'NHLE 1224324',paint:lake,end:1,stacks:[[5.759,2,1.647]],
        returnFace(f){light(f,'attic',0,6.238,1.164,1.16,'m');light(f,'lane',-.231,4.016,1.617,1.421,'m')}}]
  ])
  plots(25847.77,5757.9,25844.21,5774.57,[
    [5766.74,'lower/post',8.77,5.89,3.27,wash,[['w',1.952,3.339],['t',4.509,1.149],['w',6.998,3.393,'square']],
      [['s',1.78,1.178],['s',4.421,1.189],['s',7.171,1.18]],
      {name:'POST OFFICE',trade:'post',signW:3.511,paint:green,pent:[3.227,1.101],stacks:[[.823,3]],end:-1}],
    [5771.22,'lower/college-front',8.43,5.18,2.58,honey,[['c',1.174,1.18],['d',3.274,1.021]],
      [['c',1.266,1.132],['c',3.315,1.151]],{pipe:.131,stacks:[[3.884,2]]}],
    [5774.57,alley,'lower/college-arch',7.18,5.25,2.63,rubble,1.78,1.844]
  ])
}

export function lowerHigh(){
  wisdom()
  riverside()
  cob()
  east()
  west()
}
