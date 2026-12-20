import {profiledStreet} from '../../survey/streetProfile.js'
import {framedSash} from '../../core/sash.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,stack,opening,arch,sash,door,trim,stone,iron,oak,slate,pane,gilt,pi,sides} from '../../architecture/range.js'

// OS 25-inch, SP5206/5205, before widening. Take c.1905, with Jeune
// Street and Wesley Hall but before the Co-op replaced the nursery.
// Two local bearings follow the turn at East Avenue.
const w=(u,v)=>[1579.7+.918*u-.396*v,675.69+.396*u+.918*v]
const e=(u,v)=>[1967+.849*u-.528*v,857+.528*u+.849*v]
const road=(width,...line)=>[line,width,true]
const path=(...line)=>[line,3,false]
export const cowleyRoads=[
  // NLS OS 25-inch Headington plate, SP 526 058 to SP 533 054.
  // Follow the tramway and the two changes of bearing at East Avenue.
  profiledStreet([
    [...w(0,0),8.8,2.1,2.5],[...w(20,1.6),8.7,2.3,2.4],
    [...w(54,4.3),8.5,2.1,2.3],[...w(87,5.6),8.3,2.5,2.6],
    [...w(171,8),8.2,2.8,2.5],[...w(194,9),8.3,2.8,2.6],
    [...w(247,11),8.6,2.7,2.8],[...w(262,11.6),8.6,2.7,2.8],
    [...w(302,13),8.8,3,2.7],[...w(342,14.8),8.9,3,2.7],
    [...w(377,17.7),9.1,3,2.6],[...w(405,21),9.2,3,2.8],
    [...w(425,24),9.3,3,2.9],[...e(85,12),9.5,3.3,2.9],
    [...e(109,13),9.6,3.6,2.8],[...e(215,16),9.8,3.3,2.8]
  ],true),
  profiledStreet([
    [...e(215,16),9.8,3.3,2.8],[...e(292,17),10,3,2.5],
    [...e(367,16),10.1,3,2.6],[...e(387,21),10.3,2.8,2.7],
    [...e(424,37),10,2.4,2.7],[...e(452,57),9.8,2.2,2.5]
  ],true),
  // Iffley Road bends past St John's at the foot of Marston Street.
  profiledStreet([
    [1433.4,819.6,8.7,2.7,2],[...w(-28,226),8.6,2.7,2],
    [...w(1,245),8.5,2.4,2.2],[...w(31,270),8.6,2.6,2.2],
    [...w(51,291),8.4,2.5,2],[...w(64,303),8.4,2.6,2],
    [...w(75,314),8.3,2.8,2],[...w(87,339),8.2,2.6,1.9],
    [...w(110,377),8.3,2.9,1.9],[...w(134,411),8.4,3,2.1],
    [...w(159,443),8.6,2.9,2.1],[...w(173,462),9,2.7,2.4],
    [...w(206,485),9,2.5,2.3]
  ],true),
  // Retain the short diagonal links and the T junctions at Regent
  // Street and Denmark Street. The dashed kerb is faint here, so the
  // division of the full width into footway and carriageway is inferred.
  road(6,w(87,5.6),w(88,100),w(85,118),w(79,131),w(1,245)),
  road(6.2,w(194,9),w(194,105),w(193,144),w(181,174),w(147,219),w(97,285),w(75,314)),
  road(5.8,w(262,11.6),w(261,100),w(256,113),w(247,127)),
  road(6.3,w(342,14.8),w(335,162),w(329,187),w(292,253),w(255,312),w(219,376),w(173,462)),
  road(5.5,w(194,105),w(218,112),w(247,127),w(329,187),w(383,213),w(478,257),w(535,285),w(666,351)),
  road(5.8,w(181,174),w(233,212),w(292,253),w(365,306),w(450,346),w(494,364),w(627,427)),
  road(5.6,w(97,285),w(152,324),w(219,376)),
  road(5.6,w(152,324),w(233,212)),
  road(5.6,w(365,306),w(307,406),w(255,501)),
  road(5.4,w(450,346),w(408,428),w(370,500)),
  road(5.8,w(535,285),w(494,364)),
  road(6,w(247,11),w(250,-128)),path(w(250,-128),w(178,-124)),
  road(6,w(342,14.8),w(345,-34)),
  // East Avenue, the drive to the guardians' premises, Divinity Road
  // and the estate descending from the Warneford boundary.
  road(6.6,w(425,24),e(8,-142),e(23,-286),e(28,-316)),
  path(e(109,13),e(123,-148),e(123,-169)),
  road(6.6,e(215,16),e(230,-161),e(241,-244),e(247,-296),e(271,-333),e(312,-386),e(327,-458),e(349,-566),e(367,-642),[2618,462]),
  road(6.5,e(292,17),e(310,-106),e(326,-238)),
  road(6.6,e(367,16),e(381,-119),e(396,-236),e(398,-310),e(426,-458),e(450,-591)),
  road(6,e(241,-244),e(326,-238),e(396,-236)),
  road(6,e(271,-333),e(398,-310),e(468,-300)),
  road(5.8,e(361,-611),e(450,-591),e(604,-564)),
  // Randolph, Green, Leopold and Magdalen Road.
  road(6.2,e(87,12),e(84,85),e(82,184)),
  road(5.8,e(84,85),e(193,91)),
  road(6.4,e(226,16),e(193,91),e(176,143),w(564,230),w(535,285)),
  road(6,e(82,149),e(176,175)),
  // Headington sheet, straight kerbs west of the depot.
  road(6.75,e(387,21),[2252.7,1103.4],[2203,1143.9],e(337,147),e(306,241),w(666,351),w(627,427),w(602,480)),
  path(e(337,147),e(189,111))
]
const red='#a4533f',clay='#955842',brown='#835442',buff='#bc9869',pale='#dbc8a5',cream='#d9ccae',tile='#87493b'
const paint=['#384b3d','#683833','#2d3c4b','#593f31','#353d3a']
function front(s,[x,z],[X,Z]){
  const a=(x+X)/2,b=(z+Z)/2,t=Math.atan2(z-Z,X-x)
  const f=placed(s.level(a,b),a,b,t,0)
  f.site=placed(s,a,b,t,0)
  f.w=Math.hypot(x-X,z-Z)
  return f
}
function shell(f,d,h,r,c,roof=slate){
  masonry(f,0,h/2-.77,-d/2,f.w,h+1.54,d,c,0,c===stone?'rubble':'brick')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  f.box(0,h-.086,.04,f.w,.164,.26,iron)
}
function wall(s,a,b,h=1.49,c=clay){
  const f=front(s,a,b)
  f.site.box(0,h/2-.32,0,f.w,h+.64,.25,c)
  f.site.box(0,h,0,f.w,.13,.31,stone)
  f.site.obstacle(0,0,f.w,.25)
}
function window(f,x,y,w,h=1.42,z=0){
  framedSash(f.box,x,y,z,w,h,pane,trim,pale)
}
function bay(f,x,y,c){
  f.box(x,.02,.41,2.08,1.54,.86,c)
  f.box(x,y,.43,2.04,1.75,.85,trim)
  window(f,x,y,1.75,1.47,.855)
  for(const k of sides){
    f.box(x+k*.43,y,.895,.057,1.47,.064,trim)
    f.box(x+k*1.037,y,.43,.046,1.49,.49,pane)
  }
  f.box(x,y+.98,.45,2.29,.17,1.07,pale)
  f.box(x,y+1.24,.46,2.32,.12,1.16,slate,0,0,.36)
  f.block(x,.46,2.07,.85)
}
// Infill follows individual rows and their breaks. Earth at 1830,790
// and EA DSM minus DTM give 8-10m ridges, taller at the shop corners.
// Side streets step on party walls. Glazing and rear plots inferred.
function terraces(s,map,rows){
  for(const [u,v,U,V,n,h,c,yard=0,bays=0] of rows){
    const a=Math.hypot(u-U,v-V)/n,d=bays?8:7,r=d*.302
    const pt=i=>map(u+(U-u)*i/n,v+(V-v)*i/n)
    const groups=Math.ceil(n/4)
    for(let j=0;j<groups;j++){
      const l=Math.round(n*j/groups),m=Math.round(n*(j+1)/groups)
      const f=front(s,pt(l),pt(m)),back=face(f,0,-d,pi)
      shell(f,d,h,r,c)
      f.box(0,2.78,.05,f.w,.18,.12,c===buff?red:buff)
      f.box(0,h-.26,.05,f.w,.16,.123,c===buff?clay:pale)
      for(let i=l;i<m;i++){
        const x=(i+.5-(l+m)/2)*a,k=i%2?1:-1
        const entry=x+k*a*.227,b=x-k*a*.16
        f.box(entry,.94,.068,1.09,2.59,.179,paint[(i+n)%5])
        f.box(entry,2.03,.182,.86,.33,.057,pane)
        f.box(entry,2.36,.128,1.37,.17,.28,pale)
        f.box(entry,.07,.27,1.22,.21,.48,stone)
        if(bays)bay(f,b,1.56,c)
        else window(f,b,1.56,1.26)
        window(f,b,4.36,1.16)
        if(a>4.7)window(f,entry,4.36,.88)
        if(h>7.4)window(f,b,7.02,1.15,1.18)
        if(bays===2){
          pitch(face(f,b,-1.26,pi/2),0,h-.17,0,3.04,2.8,1.91,tile,c)
          window(f,b,h+.22,.59,.64,.264)
        }
        if(i%2||i===n-1){
          const t=i%2?x-a*.445:x
          f.box(t,h+r,-d/2,1.21,2.24,.65,brown)
          f.box(t,h+r+1.1,-d/2,1.38,.18,.82,red)
          for(const side of sides)f.cyl(t+side*.265,h+r+1.47,-d/2,.11,.137,.62,red,7)
        }
        window(back,-x,4.12,1.12,1.31)
        if(yard){
          const g=face(f.site,x,-d,pi)
          g.box(0,-.101,yard/2,a,.24,yard,i%3?'#81855c':'#99865f')
          g.box(a/2,.51,yard/2,.152,1.56,yard,brown)
          g.box(0,.52,yard,a,1.67,.156,clay)
          g.obstacle(a/2,yard/2,.146,yard)
          g.obstacle(0,yard,a,.14)
          if(yard>4){
            back.box(-b,1.14,1.81,2.39,3.19,3.61,c)
            back.box(-b,2.8,1.82,2.52,.167,3.88,slate,0,0,.126)
            back.block(-b,1.83,2.38,3.64)
          }
          if(yard>10&&i%4===2)tree(s,...f.site.point(x,-d-yard*.71),5.6+i%3)
        }
        if(bays){
          f.site.box(b,.05,2.39,.65*a,1.18,.227,c)
          f.site.box(b,.67,2.39,.68*a,.13,.27,pale)
          f.site.box(entry,-.06,1.27,1.07,.187,2.5,stone)
          f.site.obstacle(b,2.39,.65*a,.25)
        }
      }
    }
  }
}
function store(f,name,c,awning){
  const width=f.w
  f.box(0,1.27,.11,width,3.36,.27,c)
  const x=.565-width/2
  f.box(x,1.24,.284,.91,2.63,.14,oak)
  f.box(x,1.75,.375,.69,1.34,.07,pane)
  f.box(.53,1.63,.26,width-1.58,1.91,.135,pane)
  const n=Math.max(2,Math.round(width-1.58))
  for(let j=0;j<=n;j++)f.box(.53+(width-1.58)*(j/n-.5),1.59,.39,.09,2.16,.13,c)
  f.box(.53,2.29,.391,width-1.49,.076,.17,pale)
  for(const k of sides){
    f.box(k*(width/2-.106),1.27,.25,.196,3.24,.379,c)
    f.box(k*(width/2-.106),2.63,.31,.3,.177,.54,trim)
  }
  f.box(0,3.01,.26,width,.625,.436,c)
  f.sign(name,0,3.03,.495,width-.17,.51,c,gilt)
  f.box(0,3.39,.271,width+.07,.138,.594,pale)
  f.box(.52,.63,.39,width-1.5,.114,.37,oak)
  for(let j=0;j<n;j++){
    const x=.53+(width-1.58)*((j+.5)/n-.5)
    if(/TAVERN|INN|COTTAGE|ARMS|CHEMIST/.test(name)){
      for(const k of sides){
        f.cyl(x+k*.13,.892,.388,.091,.096,.39,k>0?'#3d593e':'#70502b',7)
        f.cyl(x+k*.13,1.127,.388,.045,.062,.143,oak,6)
      }
    }else{
      for(let r=0;r<3;r++)f.box(x,.749+r*.127,.388,.51-r*.061,.116,.131,[clay,pale,paint[0]][(j+r)%3])
    }
  }
  if(awning){
    for(let j=0;j<11;j++)f.box(width*((j+.5)/11-.5),2.54,.97,width/11,.088,1.6,j%2?cream:'#c1aa7e',0,0,.24)
    for(const k of sides)f.beam(k*(width/2-.11),1.87,.3,k*(width/2-.11),2.34,1.68,.048,iron)
  }
}
function shops(s,x,z,X,Z,names,tall=false){
  const pt=i=>w(x+(X-x)*i/names.length,z+(Z-z)*i/names.length)
  names.forEach((name,i)=>{
    const f=front(s,pt(i),pt(i+1)),h=tall?9.14:6.38,d=8.8+i%3*.55
    const c=[clay,buff,red,cream,brown][(i+names.length)%5]
    shell(f,d,h,2.59,c)
    if(name)store(f,name,paint[(i+1)%5],i%5===3)
    else{
      door(f,-f.w*.261,1.03,2.49,paint[i%5])
      window(f,f.w*.165,1.62,1.48,1.59)
    }
    for(const k of sides){
      sash(f,k*f.w*.217,4.87,1.12,1.61,2)
      if(tall)window(f,k*f.w*.217,7.63,1.09,1.39)
    }
    if(i%2===0)stack(f,f.w/2-.44,h+2.24,-d/2,3,brown)
    window(face(f,0,-d,pi),0,4.37,1.16)
  })
}
// H. T. Hare's 1902 replacement, NHLE 1369344. Angled wings, rendered
// front, stone base, steep tile roofs and a single central dormer.
function elmTree(s){
  const f=front(s,w(31,-5),w(44,-4))
  shell(f,9.78,4.58,4.89,cream,tile)
  f.box(0,.12,.09,f.w,1.46,.21,stone)
  door(f,0,1.78,2.79)
  pitch(face(f,0,-.58,pi/2),0,3.23,0,3.41,3.54,1.36,tile,stone)
  f.sign('ELM TREE TAVERN',0,3.11,1.186,3.69,.421,paint[0],gilt)
  for(const k of sides){
    opening(f,k*3.86,2.24,3.98,2.16,5,1,stone)
    stack(f,k*4.43,9.26,-4.8,4,brown)
    const wing=k<0?front(s,w(25,-12),w(31,-5)):front(s,w(44,-4),w(52,-9))
    shell(wing,6.32,4.49,3.37,cream,tile)
    wing.box(0,.08,.073,wing.w,1.58,.19,stone)
    if(k<0)opening(wing,0,2.28,4.39,2.21,5,1,stone)
    else for(const j of sides)opening(wing,j*2.36,2.28,2.86,2.21,3,1,stone)
    const end=face(wing,k*wing.w/2,-3.15,k*pi/2)
    opening(end,0,2.28,3.39,2.11,4,1,stone)
  }
  const dormer=face(f,0,-.75,pi/2)
  dormer.box(0,5.17,0,2.29,1.87,3.81,cream)
  pitch(dormer,0,6.11,0,2.56,3.87,1.91,tile,cream)
  opening(face(f,0,.42),0,5.31,2.36,1.22,3,1)
}
// Oxford History, Cowley Rd renumbering tables, 1891 census vs 1893
// directory, NE 95-161 and SW 94-188. Trade fascias are indicative,
// without assuming each shopkeeper retained the lease. Oxford City
// Council, Our East Oxford, pp.19-20, Lyric music hall opened 1896.
function highStreet(s){
  elmTree(s)
  shops(s,178,-5,188,-4,['NEW INN'],true)
  shops(s,188,-4,242,1,['GENERAL STORES','','BOOTS','GROCER','BUTCHER','','','','DYER','PHOTOGRAPHER','','SCULPTOR'])
  shops(s,255,0,266,1,['BAKER','PLUMBER'])
  shops(s,304,3,326,4,['CORN MERCHANT','BOOT MAKER','SHOEING SMITH'])
  shops(s,37,11,7,9,['CONFECTIONER','TAILOR','CRICKET BALLS','FRUITERER','TAILOR','BAKER'])
  shops(s,77,13,54,11,['BUTCHER','','MILLINER','CONFECTIONER'])
  shops(s,149,16,96,14,['DRAPER','BOOTS','GLASS & CHINA','BUTCHER','PROVISIONS','GROCER','PROVISIONS','BUTCHER','CHEMIST'],true)
  shops(s,254,20,202,18,['IRONMONGER','TOBACCONIST','','TAILOR','','PRINTER','','PLUMBER','POST OFFICE'])
  shops(s,284,21,269,20,['CHEMIST','DRAPER','BAKER'],true)
  shops(s,307,22,284,21,['BULLINGDON ARMS','IRONMONGER'],true)
  shops(s,337,23,307,22,['AMPNEY COTTAGE','DECORATOR','PHOTOGRAPHER','NEWSAGENT','GROCER'])
  shops(s,392,30,351,25,['GENERAL STORES','PHOTOGRAPHER','','CROWN TAVERN','TAILOR','GREENGROCER','BUTCHER','BAKER'])
  const f=front(s,w(54,11),w(37,11))
  shell(f,27,9.56,3.31,red)
  for(const x of [-5.78,5.78]){
    opening(f,x,4.84,2.94,2.36,3,2)
    opening(f,x,7.97,2.83,1.79,3,1)
    door(f,x,1.7,2.68)
  }
  pitch(face(f,0,-1.29,pi/2),0,9.31,0,3.46,6.8,3.53,tile,red)
  door(f,0,3.26,3.42)
  opening(f,0,7.22,3.94,3.68,4,3)
  f.box(0,4.24,.27,7.68,1.16,.69,paint[1])
  f.sign('THE LYRIC',0,4.25,.63,7.34,.82,paint[1],gilt)
  arch(f,0,8.95,2.25,1.86,.27,.36,trim)
  for(const k of sides)f.box(k*3.7,4.69,.16,.56,10.35,.73,pale)
}
function sideStreets(s){
  terraces(s,w,[
    [95,-4,156,-3,8,6.15,buff,16,1],[156,-3,165,-2,1,7.36,red,13],
    [238,-23,240,-91,13,6.24,clay,15],[240,-94,243,-123,6,6.1,buff,12],
    [261,-68,258,-23,9,5.82,red,4],[351,-4,405,3,11,5.84,brown,14],
    // South side of Stockmore, Marston Street, James and Crown.
    [5,42,-1,97,10,5.52,buff,13],[80,95,80,33,12,6.14,clay,16],
    [95,57,94,114,11,6.25,red,17,1],[70,157,16,236,18,5.72,buff,12],
    [-4,239,67,136,24,5.63,brown,7],
    [186,101,186,54,10,5.61,brown,12],[185,144,186,119,5,5.67,buff,9],
    [202,55,201,96,8,5.94,buff,13],[253,97,254,49,10,6.17,red,14],
    [269,51,269,104,11,5.76,clay,19],[331,104,332,66,8,6.38,buff,16,1],
    [348,67,345,123,11,6.13,brown,22],[212,99,237,107,5,5.75,clay,7],
    [262,128,325,173,13,5.77,buff,8],
    [344,183,380,199,8,5.79,brown,13],[454,249,418,234,7,5.64,red,12]
  ])
  // Keep the diagonal junctions open and turn the houses with the
  // frontage. Distances are setbacks and the clear returns at each end.
  for(const [x,z,X,Z,left,right,c,d,fronts=sides] of [
    [181,174,147,219,13,4,red,7],[147,219,97,285,4,16,clay,9],
    [247,127,329,187,17,18,clay,12,[-1]],
    [329,187,292,253,14,15,clay,13],[292,253,255,312,17,6,buff,8],
    [255,312,219,376,6,16,red,8],[219,376,173,462,16,15,clay,13],
    [365,306,307,406,16,9,buff,13],[307,406,255,501,9,14,red,9],
    [450,346,408,428,16,9,clay,11],[408,428,370,500,9,13,clay,11],
    [535,285,494,364,16,18,brown,14],[494,364,627,427,17,19,buff,11],
    [1,245,-28,226,12,7,red,8,[-1]],[75,314,51,291,12,7,clay,6,[-1]],
    [159,443,110,377,11,14,red,14,[-1]],
    [181,174,233,212,18,17,buff,10],[233,212,292,253,18,18,red,11],
    [97,285,152,324,18,17,brown,9],[152,324,219,376,18,21,red,10],
    [152,324,233,212,15,18,buff,9],
    [292,253,365,306,18,18,clay,10],[365,306,450,346,19,18,buff,10],
    [383,213,478,257,17,16,red,11],[478,257,535,285,9,17,buff,12]
  ]){
    const len=Math.hypot(x-X,z-Z),a=(X-x)/len,b=(Z-z)/len
    const n=Math.round((len-left-right)/5)
    for(const side of fronts){
      const p=[x+left*a+side*b*7,z+left*b-side*a*7]
      const q=[X-right*a+side*b*7,Z-right*b-side*a*7]
      terraces(s,w,[[...(side>0?[...p,...q]:[...q,...p]),n,side>0?5.8:6.01,side>0?c:(c===red?buff:red),d,side>0?1:0]])
    }
  }
  terraces(s,e,[
    [7,-1,36,1,6,5.94,red,13],
    [20,-142,15,-45,18,6.17,buff,22,1],[31,-281,20,-145,25,6.22,red,21,1],
    [0,-163,14,-286,23,6.11,clay,20,1],[-5,-84,0,-161,14,6.12,buff,14,1],
    [185,3,207,4,3,6.46,clay,13,1],[234,4,285,6,9,6.28,buff,18,1],
    [303,5,357,4,10,6.22,red,16,1],
    [209,-34,218,-129,18,5.95,red,18,1],[218,-131,226,-217,16,6.15,buff,17,1],
    [226,-219,237,-294,14,6.11,clay,19,1],[257,-296,252,-251,9,6.14,red,19,1],
    [250,-236,244,-161,14,6.29,clay,20,1],[244,-158,233,-36,24,5.91,buff,19,1],
    [293,-34,300,-105,14,6.12,brown,18,1],[300,-107,315,-184,15,5.88,red,16,1],
    [332,-190,322,-108,16,5.91,buff,19,1],[322,-104,311,-33,14,5.72,clay,19,1],
    [363,-40,373,-122,16,5.93,red,15,1],[373,-126,381,-191,12,6.03,brown,16,1],
    [401,-225,393,-134,18,6.13,buff,11,1],[392,-126,383,-42,16,6.17,red,10,1],
    [239,-310,254,-334,5,6.23,brown,12,1],[267,-348,298,-385,8,6.35,red,12,1],
    [338,-453,324,-385,12,6.28,buff,21,1],[358,-575,338,-461,20,6.37,clay,20,1],
    [321,-469,339,-571,18,6.26,red,19,1],[310,-411,315,-445,6,6.59,buff,19,1],
    [383,-298,327,-308,10,6.18,red,15,1],[304,-252,382,-245,15,6.07,clay,16,1],
    [354,-329,384,-324,5,6.43,clay,19,1],[463,-291,411,-298,9,6.29,buff,19,1],
    [414,-321,456,-318,7,6.18,red,18,1],[397,-363,406,-438,14,6.38,buff,19,1],
    [408,-442,434,-579,25,6.15,red,20,1],[437,-479,415,-354,22,6.55,clay,20,2],
    [378,-623,455,-607,13,6.16,clay,11,1],[438,-584,376,-596,11,6.14,buff,16,1],
    [514,-567,461,-577,9,6.37,red,11,1],
    // South of Cowley, flanking the tramway approach.
    [64,21,49,20,3,5.81,brown,21],[202,26,132,23,14,5.73,red,16],
    [132,23,96,22,7,5.84,buff,15],[76,170,79,60,21,5.69,clay,17],
    [91,93,89,130,7,5.58,red,8],[148,97,99,95,10,5.55,buff,8],
    [127,78,184,81,11,5.81,brown,11],[191,76,210,39,8,6.04,buff,10],
    [161,137,172,105,6,5.81,red,12],[330,135,349,84,9,5.94,clay,17],[367,27,327,27,6,6.63,red,15,1]
  ])
}
function gothic(f,x,y,w,h,n){
  opening(f,x,y,w,h,n,2,trim)
  const r=w/2
  f.gable(x,y+h/2,.11,.12,r,w,pane,pi/2)
  for(const k of sides)f.beam(x+k*r,y+h/2,.19,x,y+h/2+r,.19,.19,trim)
  for(let i=1;i<n;i++){
    const b=w*(i/n-.5),l=r-Math.abs(b)
    f.box(x+b,y+(h+l)/2,.19,.09,l,.13,trim)
  }
}
function nave(f,d,h,r,c){
  masonry(f,0,h/2-.72,-d/2,f.w,h+1.44,d,c,0,c===stone?'rubble':'brick')
  f.block(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,f.w,r,tile,c)
  for(const k of sides)f.beam(k*f.w/2,h,.12,0,h+r,.12,.26,trim)
}
function rose(f,y,r){
  f.cyl(0,y,.18,r,r,.29,trim,20,0,pi/2)
  f.cyl(0,y,.34,.86*r,.86*r,.12,pane,20,0,pi/2)
  for(let i=0;i<10;i++){
    const a=i*pi/5
    f.beam(0,y,.44,r*Math.cos(a),y+r*Math.sin(a),.44,.097,trim)
  }
}
// Oxford History, Old Oxford: Wesley Hall postcard. NHLE 1047330.
// Salter's hall, opened 1904. Earth 1588,651 fixes the angle to Cowley
// Road, short return bays and school block. EA roof 14m, tower 17m.
function wesley(s){
  const p=front(s,[1577.2,665.4],[1592.5,663.5])
  nave(p,21,9.53,5.37,stone)
  opening(p,0,7.88,9.38,5.29,5,2,trim)
  arch(p,0,10.57,4.86,1.37,.28,.32,trim)
  for(const k of sides){
    p.box(k*2.97,4.37,.4,.64,9.56,1.16,stone)
    p.beam(k*2.97,4.75,1.66,k*2.97,8.32,.37,.58,trim)
    p.box(k*2.99,2.11,.83,.91,4.9,1.75,stone)
    opening(p,4.44*k,2.02,1.81,2.09,2,1,trim)
    const side=face(p,k*7.68,-10.58,k*pi/2)
    for(let j=-2;j<=2;j++){
      const x=4.12*j
      opening(side,x,2.96,2.39,2.84,3,1)
      opening(side,x,7.34,2.39,4.05,3,2)
      side.box(x+2.07,3.23,.34,.51,7.56,.99,stone)
      if(Math.abs(j)===1)pitch(face(side,x,-1.47,pi/2),0,9.32,0,3.81,3.86,2.22,tile,stone)
    }
    const h=k>0?14.92:12.28,r=k>0?2.06:1.19
    const t=face(p,k*7,-.44)
    t.cyl(0,h/2-.53,0,r,r,h+1.06,stone,8,0,0,pi/8)
    t.cyl(0,h+.09,0,r+.17,r+.17,.51,trim,8,0,0,pi/8)
    t.cyl(0,h+1.89,0,.12,r+.12,3.42,'#696971',8,0,0,pi/8)
    t.cyl(0,h+3.66,0,.08,.17,.92,trim,7)
    for(let i=0;i<8;i++){
      const a=i*pi/4,b=face(t,Math.sin(a)*r*.92,Math.cos(a)*r*.92,a)
      opening(b,0,h*.719,r*.42,h*.35,1,3)
      b.box(r*.36,h*.72,.09,.18,h*.454,.19,trim)
    }
  }
  rose(p,12.65,.58)
  door(face(p,0,1.09),0,3.56,3.54)
  arch(p,0,3.38,1.96,1.41,1.33,.33)
  p.gable(0,4.91,.36,2.21,1.33,4.97,stone,pi/2)
  const hall=front(s,[1573.2,637.1],[1588.4,635.21])
  nave(hall,12.1,5.18,3.49,red)
  for(const x of [-4,0,4])opening(hall,x,2.74,2.97,3.39,3,3)
  wall(s,[1576,666],[1582,668],.82,stone)
  wall(s,[1587,670],[1592,672],.82,stone)
}
function institutions(s){
  // Nazareth House, Cowley St John School and its replacement neighbours.
  for(const [a,b,A,B,d,h,c,n] of [[53,-8,81,-8,9,8.67,red,8],[74,-23,82,-23,21,8.76,red,2],
    [271,2,287,2,23,5.28,buff,4],[292,4,311,4,28,5.91,red,5],
    [260,-32,314,-30,8,5.11,clay,12],[372,-20,408,-16,8,4.29,red,8],
    [145,64,125,64,9,4.94,red,5],[152,97,143,94,23,4.47,buff,2],
    [137,150,145,127,8,4.61,red,6]]){
    const f=front(s,w(a,b),w(A,B))
    shell(f,d,h,2.71,c,tile)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(h>7){
        for(const y of [1.62,4.34,7.13])window(f,x,y,1.53,1.64)
      }else opening(f,x,h*.53,2.19,h*.61,3,3)
    }
  }
  // Old Oxford, postcard looking towards the Plain past the former
  // Congregational Church. Rose, boundary wall and corner spire.
  const f=front(s,w(186,19),w(171,19))
  nave(f,31,8.76,6.97,stone)
  rose(f,8.87,2.58)
  door(f,0,2.18,3.51)
  for(const k of sides){
    const v=face(f,7.52*k,-15.4,k*pi/2)
    for(let j=-2;j<=2;j++)gothic(v,j*5.78,4.27,2.11,4.43,2)
  }
  const t=face(f,-7.6,-1.33)
  t.box(0,7.93,0,4.53,17.54,4.53,stone)
  t.cyl(0,19.89,0,.08,3.19,6.67,slate,4,0,0,pi/4)
  for(let j=0;j<4;j++){
    const z=face(face(t,0,0,j*pi/2),0,2.26)
    gothic(z,0,14.26,1.77,2.39,2)
    z.gable(0,16.54,.03,.27,1.86,4.48,stone,pi/2)
  }
  wall(s,w(169,16),w(190,16),.92,stone)
}
// SS Mary & John. Earth at 2172,1038 and EA profiles give nave ridge
// 15m and 21m at the west tower. Grave markers and planting inferred.
function parish(s){
  const p=front(s,[2165.7,1031.7],[2165,1044])
  nave(p,22.9,8.55,6.54,stone)
  const chancel=front(s,[2197.1,1044.8],[2197.7,1035.4])
  nave(chancel,10,7.57,4.27,stone)
  for(const k of sides){
    const f=face(p,k*7.4,-11.4,k*pi/2)
    f.box(0,2.57,-1.33,22.82,6.86,3.11,stone)
    f.box(0,6.85,-1.58,23,.21,4.25,tile,0,0,.44)
    for(let j=-2;j<=2;j++){
      gothic(face(f,0,.261),j*4.45,3.11,1.76,2.62,2)
      f.box(j*4.45+2.15,2.51,.46,.49,6.05,.69,stone)
    }
  }
  gothic(chancel,0,4.86,3.86,3.72,4)
  const t=face(p,0,3.44)
  masonry(t,0,10,0,7.32,22.2,7.3,stone)
  t.block(0,0,7.34,7.34)
  for(const y of [6.6,13.9,19.64,21.09])t.box(0,y,0,7.68,.24,7.67,pale)
  for(let i=0;i<4;i++){
    const f=face(face(t,0,0,i*pi/2),0,3.69)
    for(const k of sides)gothic(f,k*1.28,16.64,1.68,2.94,2)
    f.box(-3.36,10.16,.08,.72,22.75,.8,stone)
    for(let j=-2;j<=2;j++)f.box(j*1.46,21.39,.06,.88,.69,.56,stone)
    gothic(f,0,9.46,2.11,3.3,2)
  }
  const gate=face(t,0,3.71)
  door(gate,0,2.56,3.98)
  arch(gate,0,4.02,1.44,1.69,.36,.29)
  wall(s,e(236,24),e(306,24),1.14,stone)
  wall(s,e(214,72),e(233,25),1.04,stone)
  for(let i=0;i<41;i++){
    const [a,b]=e(237+(i%9)*7,72+Math.floor(i/9)*8+Math.sin(i*2)*2)
    s.box(a,.37,b,.61,.99,.19,i%3?stone:trim,-.12)
  }
  for(const [a,b,h] of [[235,38,9],[252,68,11],[286,73,9],[303,52,12],[245,103,9],[209,97,11],[280,107,12]])tree(s,...e(a,b),h)
}
// Oxford Incorporation. OS paired court plan, infirmary, chapel and
// front block. Taunt 3739, First World War hospital postcard (Oxford
// History, Old Oxford) for the axial drive, paired gables and lantern.
// Compare P. Higginbotham, Oxford Workhouse, 1861 ground-floor plan.
// The long rear elevations, brick colour, heights and yards are estimates.
function workhouse(s){
  for(const [u,v,U,V,d,h,n,c] of [[91,-176,152,-170,9,8.83,14,buff],
    [85,-212,174,-203,11,10.11,18,red],[93,-254,171,-246,9,9.78,16,red],
    [85,-212,89,-251,7,8.67,8,clay],[172,-246,168,-208,7,8.76,8,clay],
    [134,-249,131,-218,12,9.37,6,buff],[118,-273,169,-268,10,8.6,10,buff],
    [145,-300,141,-277,9,7.08,5,red],[71,-307,91,-305,12,5.35,5,red],
    [39,-303,50,-302,11,5.74,2,clay]]){
    const f=front(s,e(u,v),e(U,V))
    shell(f,d,h,2.94,c,tile)
    for(const z of [f,face(f,0,-d,pi)]){
      for(let j=0;j<n;j++){
        const x=f.w*((j+.5)/n-.5)
        for(const y of h>7.8?[1.91,4.91,7.51]:[1.98,4.46])window(z,x,y,1.53,1.72)
        if(j%4===1&&z===f)stack(z,x,h+2.43,-d/2,3,red)
      }
    }
  }
  const centre=front(s,e(117,-170),e(131,-169))
  nave(centre,13,11,3.43,red)
  door(centre,0,2.98,3.12)
  arch(centre,0,3.21,1.68,1.52,.24,.33)
  for(const k of sides){
    const g=face(centre,k*4.66,.06)
    g.box(0,3.26,.28,4.07,7.51,1.06,red)
    pitch(face(g,0,-.35,pi/2),0,6.98,0,2.61,4.36,2.61,tile,pale)
    opening(face(g,0,.84),0,4.7,2.61,2.98,3,2)
  }
  rose(centre,6.82,.94)
  for(const k of sides){
    const wing=front(s,e(121+26*k-4,-170+2*k),e(121+26*k+4,-169+2*k))
    nave(wing,16,9.25,3.92,red)
    for(const y of [1.85,4.89,7.89])opening(wing,0,y,3.88,1.68,4,1)
    rose(wing,10.39,.74)
    for(const v of [-147,0]){
      const [x,z]=e((v===0?110:123)+k*5.88,v)
      s.box(x,1.12,z,1.13,3.1,1.11,clay,-.56)
      s.box(x,2.71,z,1.34,.19,1.34,pale,-.56)
    }
  }
  centre.cyl(0,14,-6,2.04,2.22,4.27,buff,8)
  centre.cyl(0,17.84,-6,.08,2.75,4.44,slate,8)
  const chapel=front(s,e(179,-232),e(181,-244))
  nave(chapel,18,6.78,4.32,stone)
  gothic(chapel,0,4.25,3.71,4.07,3)
  for(const [u,v,U,V] of [[42,-1,103,0],[117,1,179,2],[42,-1,56,-158],[56,-158,117,-151],[129,-150,189,-144],[179,2,189,-144],
    [74,-165,90,-295],[72,-161,116,-157],[131,-156,161,-153],[161,-153,167,-206]])wall(s,e(u,v),e(U,V),1.31)
  for(let j=0;j<9;j++){
    for(const k of sides)tree(s,...e(110+j*1.16+k*(18+5*Math.sin(j)), -14-j*17),9+j%4)
  }
}
// The OS shows the tramway depot in the triangle off Leopold Street
// and the nursery on the later Co-op site (1907). See Oxford History,
// Horse-drawn trams in Oxford, 1881–1915. Shed structure inferred.
function depot(s){
  const shed=front(s,e(145,136),e(150,117))
  shell(shed,33,4.47,2.9,brown)
  for(const x of [-6,0,6]){
    shed.box(x,1.58,.16,5.43,4.26,.38,oak)
    for(const k of sides){
      shed.box(x+k*1.21,1.64,.41,2.32,4.06,.15,paint[0])
      shed.beam(x+k*2.31,3.22,.52,x,.39,.52,.14,pale)
    }
  }
  shed.sign('OXFORD TRAMWAYS',0,4.82,.29,11.21,.88,paint[0],gilt)
  const stables=front(s,e(120,150),e(156,161))
  shell(stables,8.21,3.21,2.46,red)
  for(let i=-3;i<=3;i++){
    stables.box(i*5,1.09,.08,2.04,2.66,.17,oak)
    window(stables,i*5+1.82,1.77,1.05,.82)
  }
  for(let i=0;i<4;i++){
    const f=front(s,w(403+i*13,100),w(413+i*13,101))
    shell(f,39,2.33,2.15,clay,'#738589')
    f.box(0,4.52,-19.5,.17,.13,39,trim)
    for(const k of sides){
      opening(f,2.83*k,1.37,3.05,1.59,4,1)
      for(let j=0;j<12;j++)f.beam(0,4.51,-3.25*j,5*k,2.36,-3.25*j,.1,trim)
    }
  }
  for(const [u,v,U,V] of [[396,48,456,55],[397,49,393,144],[456,55,445,165],[393,144,445,165]])wall(s,w(u,v),w(U,V),1.19)
  for(const [u,v,h] of [[411,120,7],[423,145,6],[431,129,8],[426,51,6],[114,85,8],[126,98,9],[167,77,6],[356,47,6],[383,76,7],[318,-18,7],[417,-23,9],[390,-35,6]])tree(s,...w(u,v),h)
}
export function* cowley(s){
  depot(s)
  yield
  highStreet(s)
  yield
  sideStreets(s)
  yield
  wesley(s)
  yield
  institutions(s)
  yield
  parish(s)
  yield
  workhouse(s)
}
