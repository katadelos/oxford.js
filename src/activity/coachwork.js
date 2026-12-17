// Francis Frith 45181, Oxford High Street (1905), hansoms at Queen's.
// National Trust Carriage Museum, Arlington Court guide pp. 6–8, Turrill
// single brougham and early 1900s Chevening Victoria. The latter two are
// private types. Their availability for hire, trim and dimensions are
// illustrative. +X faces the horse, +Z is the coachman's right.
const sides=[-1,1],iron='#202125',leather='#30251f',gold='#d8a651',oak='#956138'
const satin='#923538',wine='#5b1f24',trim='#b77f39'

export function axle(s,joint,x,r,paint){
  const {box,beam,cyl}=s
  box(x,r,0,.17,.16,1.92,iron)
  for(const d of sides){
    const z=d*.85
    cyl(x,r,z,.13,.13,.27,paint,12,0,Math.PI/2)
    cyl(x,r,d*.99,.071,.071,.045,paint===oak?iron:gold,10,0,Math.PI/2)
    joint(x===0?1:11)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,b=a+Math.PI/16
      const u=x+(r-.04)*Math.cos(a),v=r+(r-.04)*Math.sin(a)
      beam(u,v,z,x+(r-.04)*Math.cos(b),r+(r-.04)*Math.sin(b),z,.085,iron)
      if(i%2===0)beam(x,r,z,u,v,z,.047,paint)
    }
    joint(0)
  }
}

function seat(s,colour){
  const {box,ball}=s
  box(-.194,.955,0,.492,.29,1.16,leather)
  box(-.184,1.12,0,.497,.093,1.158,colour)
  box(-.436,1.355,0,.124,.663,1.153,colour,0,.15)
  for(let j=-4;j<=4;j++){
    ball(-.37,1.439,j*.118,.069,.242,.082,colour)
    ball(-.179,1.159,j*.12,.251,.044,.089,colour)
    for(const y of [1.38,1.54])ball(-.306-(y-1.38)*.18,y,j*.118,.012,.012,.012,trim)
  }
  for(const d of sides){
    box(-.146,1.353,d*.555,.51,.11,.087,colour)
    box(.043,1.224,d*.555,.054,.26,.072,oak)
    ball(.081,1.341,d*.552,.029,.041,.041,gold)
  }
}

function lamps(s,x,h){
  for(const d of sides){
    const z=d*.729
    s.beam(x,h-.159,d*.586,x,h-.13,z,.035,iron)
    s.cyl(x,h-.095,z,.038,.038,.143,gold)
    s.box(x,h,z,.121,.168,.126,iron)
    s.box(x+.064,h,z,.015,.122,.102,'#ffe4a2')
    s.box(x,h,z+d*.064,.095,.117,.014,'#e7bb75')
    s.box(x,h+.086,z,.156,.021,.16,gold)
    s.cyl(x,h+.121,z,.048,.048,.062,iron)
    s.ball(x,h+.164,z,.019,.023,.019,gold)
  }
}

// Enclosed compartment, open window apertures and bowed roof. The hansom
// has front half doors and the driver sits high behind the passengers.
function covered(s,body,hansom){
  const {box,beam,ball}=s
  const h=hansom?2.258:2.29
  box(-.499,1.54,0,.076,1.46,1.266,body)
  box(-.454,1.953,0,.035,.519,1.123,hansom?'#44392f':'#704835')
  for(let i=-3;i<=3;i++){
    const z=i*.204
    box(.126,h-.147*z*z,z,1.435,.068,.216,iron,0,0,.292*z)
    box(.126,h-.147*z*z-.044,z,1.272,.027,.216,'#805f45',0,0,.292*z)
  }
  // Pelmet over the forward opening, with the leather blind rolled up.
  box(.704,h-.115,0,.068,.079,1.21,body)
  s.cyl(.651,h-.135,0,.034,.034,1.145,leather,12,0,Math.PI/2)
  box(.623,h-.164,0,.018,.021,1.117,trim)
  for(const d of sides){
    const z=d*.609
    box(.11,1.188,z,1.213,.736,.059,body)
    box(.104,1.532,z,1.227,.051,.087,oak)
    box(.104,2.179,z,1.27,.069,.097,body)
    for(const x of [-.447,.692]){
      box(x,1.863,z,.081,.692,.072,body)
      box(x+.041,1.872,z,.009,.582,.074,trim)
    }
    for(const y of [.901,1.474])box(.098,y,z+d*.033,1.09,.012,.012,gold)
    if(hansom){
      // Folding apron, windows at the sides and front step.
      box(-.34,1.845,z,.212,.671,.049,body)
      box(.705,1.153,.296*d,.058,.662,.575,body)
      box(.705,1.493,.295*d,.067,.032,.568,trim)
      box(.736,1.147,.286*d,.018,.531,.471,leather)
      ball(.67,1.416,.064*d,.028,.031,.032,gold)
      box(.67,1.421,.155*d,.026,.026,.178,trim)
      for(const y of [.974,1.32])s.cyl(.659,y,.545*d,.019,.019,.092,gold,10)
      beam(.886,.459,d*.479,.587,.851,d*.491,.042,iron)
    }else{
      // The door's fixed quarter light, raised window sash, pull and step.
      box(.108,1.486,z,.055,1.373,.088,body)
      for(const y of [.924,1.45])box(.398,y,z+d*.036,.464,.021,.012,trim)
      for(const x of [.165,.632])box(x,1.187,z+d*.036,.016,.543,.012,trim)
      box(.496,1.379,z,.157,.029,.152,gold)
      ball(.496,1.384,z+d*.078,.092,.024,.019,gold)
      box(.82,.54,d*.782,.188,.057,.264,iron)
      box(.82,.572,d*.798,.164,.026,.227,oak)
      beam(.816,.514,d*.665,.513,.807,d*.46,.04,iron)
      box(.689,1.138,.309*d,.072,.667,.618,body)
      box(.641,1.486,.296*d,.085,.034,.591,oak)
      box(.603,1.457,.296*d,.016,.013,.591,trim)
    }
  }
  if(hansom){
    box(.87,.467,0,.288,.057,1.05,iron)
    box(.993,.498,0,.037,.022,1.044,trim)
    box(-.968,2.03,0,.428,.151,.929,leather)
    box(-.643,1.621,0,.243,.054,.858,iron)
    for(const k of sides){
      beam(-1.08,2.051,k*.409,-.448,.877,k*.417,.057,iron)
      beam(-.858,2.047,k*.411,-.51,1.959,k*.411,.057,iron)
    }
  }else{
    // Bell pull for the coachman, as in the Arlington Court brougham.
    beam(.089,2.145,.517,.104,1.846,.519,.013,trim)
    s.cyl(.104,1.826,.519,.026,.026,.062,gold,10)
    for(const d of [-1,0,1])beam(.104,1.798,.519,.11+d*.024,1.734,.519,.016,wine)
  }
  lamps(s,.722,1.713)
}

function victoria(s,body){
  const {box,beam,ball}=s
  // Folded leather head and hinged stays above the sprung seat.
  for(let i=0;i<4;i++){
    const x=-.702+i*.061,h=1.489+i*.066
    box(x,h,0,.141,.082,1.29,leather,0,-.23)
    for(const k of sides)beam(x,h,.634*k,-.022,1.246,.623*k,.072,leather)
  }
  for(const d of sides){
    const z=.638*d
    box(-.173,1.093,z,.781,.54,.067,body)
    box(-.175,1.337,z,.813,.061,.103,wine)
    beam(-.642,1.677,z,-.077,1.258,z,.026,gold)
    beam(-.44,1.701,z,-.077,1.258,z,.027,gold)
    ball(-.077,1.258,z+d*.048,.042,.042,.026,gold)
    beam(.17,1.32,z,.316,.9,z,.067,body)
    beam(.634,.887,z,.868,1.355,z,.067,body)
    box(.478,.658,z,.729,.066,.252,iron)
    box(.478,.696,z,.651,.022,.224,trim)
    beam(.193,1.265,z+d*.045,.346,.862,z+d*.045,.02,gold)
    beam(.346,.862,z+d*.045,.643,.862,z+d*.045,.02,gold)
    beam(.643,.862,z+d*.045,.875,1.285,z+d*.045,.02,gold)
  }
  lamps(s,.93,1.562)
}

export function coachwork(s,joint,kind){
  const hansom=kind==='hansom',open=kind==='victoria'
  const body=hansom?'#223830':open?wine:'#1c3046'
  const {box,beam}=s
  axle(s,joint,0,.73,open?'#ac492a':body)
  box(.13,.792,0,1.442,.107,1.256,body)
  box(.315,.86,0,.738,.031,1.119,hansom?'#625146':'#733634')
  for(const d of sides){
    const z=d*.571
    // The spring leaves rise clear of the rear axle.
    for(let i=0;i<3;i++){
      const y=.921+i*.037
      beam(-.488,y,z,0,y-.102,z,.034,iron)
      beam(0,y-.102,z,.631,y,z,.034,iron)
    }
  }
  seat(s,open?satin:hansom?'#664432':'#773a39')
  if(!hansom){
    axle(s,joint,1.38,.47,open?'#ac492a':body)
    box(1.133,1.092,0,.589,.511,1.134,body)
    box(1.162,1.384,0,.506,.098,1.158,leather)
    box(1.516,.947,0,.429,.074,1.166,iron)
    box(1.713,1.071,0,.046,.342,1.18,leather,0,.09)
    box(1.707,1.237,0,.061,.03,1.205,gold)
    for(const d of sides){
      beam(.362,.759,.54*d,1.403,.47,.54*d,.083,iron)
      beam(1.378,.47,.54*d,1.149,.966,.54*d,.069,iron)
      box(1.133,1.276,.569*d,.53,.022,.024,trim)
    }
  }
  if(open)victoria(s,body)
  else covered(s,body,hansom)
}
