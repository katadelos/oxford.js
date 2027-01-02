// Occupiers in 1909 from Oxford History, The High, north 1–18 and south
// 116–143 (occupier tables, including the separate 1898 row for 127/129).
// Weights apportion each surveyed run. Heights and depths are in metres.
// The lettering and the arrangement of goods behind the glass are inferred.
const render=tint=>({role:'render',tint}),ashlar=tint=>({role:'ashlar',tint})

export const gillShops=[
  {id:'high-street/4-5',rearWindows:true,weight:11.2,depth:12.3,eaves:13.47,bays:5,levels:3,wall:ashlar('#b79e7c'),
    dentils:true,
    shop:{name:'GILL & CO.   •   IRONMONGERS',font:'grotesque',tint:'#263732',trade:'iron',style:'iron',entry:1}},
  {id:'high-street/6',rearWindows:true,weight:5.4,depth:14.5,eaves:12.86,bays:2,levels:3,wall:render('#d4c9b3'),
    shop:{name:'W. CLEAVER',tint:'#4d392f',trade:'boots',entry:-1}},
  {id:'high-street/7',rearWindows:true,weight:6.4,depth:15,eaves:12.86,bays:3,levels:3,wall:render('#d4c9b3'),
    shop:{name:'M. UNDERHILL & SONS',tint:'#314332',trade:'tea',entry:1,awning:'striped'}},
  {id:'high-street/8',rearWindows:true,weight:3.83,depth:20.4,eaves:12.22,bays:1,levels:3,wall:render('#beaa8c'),
    shop:{name:'S. KING & SON',tint:'#303e50',trade:'china',entry:-1}},
  {id:'high-street/9',rearWindows:true,weight:6.5,depth:17.1,eaves:13.02,bays:3,levels:3,wall:render('#d1b69b'),
    dormers:true,
    shop:{name:'A. R. MOWBRAY & CO.',tint:'#514239',trade:'books',entry:1,awning:true}}
]

// Each array occupies the full width between two passage party walls.
export const marketShops=[
  [
    {id:'high-street/10-12',rearWindows:true,eaves:13.04,bays:6,levels:3,wall:render('#ded7c8'),
      webber:true,
      shop:{name:'CHARLES  WEBBER',lights:3,font:'egyptian',tint:'#503432',trade:'cloth',style:'iron',return:'bow',entry:-1,awning:true}}
  ],
  [
    {id:'high-street/13',rearWindows:true,eaves:9.9,bays:2,levels:2,wall:render('#cab89a'),
      market:true,upperAwning:true,
      shop:{name:'JOHNSON BROS.    •    BRADBURY & HAY',tint:'#632f28',trade:'cloth',entry:1,awning:'striped'}},
    {id:'high-street/14',rearWindows:true,eaves:9.9,bays:2,levels:2,wall:render('#cab89a'),
      market:true,upperAwning:true,
      shop:{name:'G. T. JONES',font:'grotesque',tint:'#304052',trade:'beer',entry:-1,awning:true}}
  ],
  [
    {id:'high-street/15',rearWindows:true,eaves:9.9,bays:2,levels:2,wall:render('#cab89a'),
      market:true,
      shop:{name:'GREATBATCH',font:'italic',tint:'#534335',trade:'china',entry:1,awning:true}},
    {id:'high-street/16',rearWindows:true,eaves:9.9,lightWidth:.992,bays:3,levels:2,wall:render('#cab89a'),
      market:true,
      shop:{name:'SLATTER & ROSE',font:'roman',tint:'#303537',trade:'books',entry:0}}
  ]
]

// The south survey runs west to east. Shopframes face north.
// Kingerlee's pair and passage. The cheeks run 2 east for 9 south.
// The common sill line crosses the three plots without a step.
export const sheafWest=[425.14,311.43],sheafEast=[427.30,310.95]
export const sheafDepth=Math.hypot(3.26,14.67)
const lodging={south:true,paired:true,period:1913,weight:5.4,depth:sheafDepth,
  eaves:10.78,bays:1,levels:2,wall:ashlar('#c9b088'),gables:1,rise:3.27}

export const westOfWheatsheaf=[
  {from:[318,339],to:[329,333],plots:[
    {id:'queen-street/boffin',weight:12,depth:13.93,eaves:10.26,bays:5,levels:2,wall:render('#c7af8f'),
      recess:.32,
      shop:{name:'BOFFIN',font:'block',tint:'#2b4740',trade:'bread',entry:-1}}
  ]},
  {from:[344.6,332],to:[369,324],plots:[
    {id:'high-street/143',weight:7.47,depth:12.65,eaves:12.88,bays:3,levels:3,wall:{role:'brick',tint:'#905d48'},
      corner:1,returnSign:'WYATT & JACKSON     •     DRAPERS',
      plate:'Taunt POX0103584 (1907), brick return and fascia. Bellamy POX0103621 (1902), High Street elevation.',
      shop:{name:'WYATT & JACKSON',tint:'#364339',trade:'cloth',entry:-1,awning:true,return:'bow'}},
    {id:'high-street/142',weight:3.94,depth:13,eaves:12.02,bays:2,levels:3,wall:render('#d0b797'),
      hangingSign:'MORRELL’S',
      shop:{name:'MORRELL’S',tint:'#413933',trade:'beer',entry:1,awning:true}},
    {id:'high-street/141',weight:7.47,depth:14,eaves:10.74,bays:3,levels:2,wall:render('#cebda1'),
      dormers:true,
      shop:{name:'H. ANDREWS',tint:'#5b382c',return:'bow',trade:'saddles',entry:-1}},
    {id:'high-street/140',weight:4.01,depth:12,eaves:12.81,bays:1,levels:3,wall:render('#aa9175'),
      plate:'Bellamy POX0103621 (1902), single bay, two segmental hoods and right-hand entrance.',
      shop:{name:'J. H. JESSOP',font:'roman',tint:'#304539',trade:'drugs',entry:1,lights:1,shelves:3}},
    {id:'high-street/139',weight:3.66,depth:15,eaves:12.81,bays:1,levels:3,wall:render('#e1cfae'),
      plate:'Bellamy POX0103621 (1902), sign, arched entrance and hoods.',
      shop:{name:'THE POST BOYS',tint:'#45332c'}}
  ]},
  {from:[369,324],to:[392,317],plots:[
    {id:'high-street/138',weight:4,depth:14,eaves:10.67,bays:2,levels:2,wall:render('#c5a47b'),
      shop:{name:'J. CLEMENCE',tint:'#34443f',trade:'tailor',entry:1,awning:true}},
    {id:'high-street/137',weight:4.9,depth:13.5,eaves:12.65,bays:1,levels:3,wall:render('#e5dfcd'),
      gables:1,oriels:3,
      shop:{name:'BELL & PARK',tint:'#372d2b',trade:'agent',entry:-1}},
    {id:'high-street/136',weight:5.9,depth:15,eaves:13.18,bays:3,levels:3,wall:render('#c0a57e'),
      dentils:true,oriels:2,
      shop:{name:'H. J. ALLEN',tint:'#372e29',trade:'tailor',entry:1}},
    {id:'high-street/135',weight:6.07,depth:15,eaves:10.43,bays:3,levels:2,wall:render('#dcd2c2'),
      dormers:true,
      shop:{name:'LOMMAN & PRESTON',tint:'#443a30',trade:'tailor',entry:-1,awning:true}},
    // Before the photographic dealer shared the address. Keep the party
    // lines of this run. The east return follows 133's change of bearing.
    {id:'high-street/134',weight:5.89,depth:16,eaves:10.49,bays:3,levels:2,wall:ashlar('#d9cbb2'),
      period:1901,shop:{name:'MARKET VAULTS HOTEL',tint:'#214339',trade:'pub',entry:1}}
  ]},
  // Oxford History, Mileways survey of 1772. The High end of the
  // Chequers tapers to 6 ft 6 in between two shops of 24 ft 7 in
  // and 14 ft 8 in. Hold No. 134 and both ends of the paired lodgings
  // fixed. The intervening widths at 133 and 130 are approximate.
  {from:[392,317],to:[398.764,316.52567],plots:[
    {id:'high-street/133',weight:2.69,depth:14,eaves:9.69,bays:2,levels:2,wall:render('#c6a181'),
      shop:{name:'SHERRATT T. SCOTT',tint:'#4d2d2b',trade:'agent',entry:-1}}
  ]},
  {from:[398.764,316.52567],to:[412.55,314.228],plots:[
    {id:'high-street/132',weight:7.39,period:1911,depth:8.49,eaves:11.727,bays:3,levels:2,wall:render('#e4dac4'),
      shop:{name:'OXFORD DRUG CO.',trade:'drugs'}},
    {id:'high-street/chequers-passage',weight:1.956,period:1911,depth:13.358,eaves:5.272,wall:render('#e4dac4')},
    {id:'high-street/131',weight:4.44,period:1911,depth:13.358,eaves:13.003,bays:1,levels:3,wall:render('#ddd0b6'),
      shop:{name:'PAYNE & SON',trade:'silver'}}
  ]},
  {from:[412.55,314.228],to:[419.74,312.63],plots:[
    {south:true,id:'high-street/130',weight:9,depth:15,eaves:7.08,rise:2.247,bays:4,levels:1,wall:render('#e5ddc6'),
      gables:2,
      shop:{name:'E. M. CARTER',tint:'#344339',trade:'fish',entry:1,style:'iron'}}
  ]},
  {from:[419.74,312.63],to:sheafWest,plots:[
    {...lodging,id:'high-street/129',
      shop:{name:'FRIBOURG & TREYER',tint:'#4b392c',trade:'cigars',style:'oak',entry:-1}}
  ]}
]

// Alfred Street is west of the bank. The OS south frontage bends back
// into the measured western corner of Rowell's at No.115.
export const eastOfWheatsheaf=[
  {from:sheafEast,to:[439,308.35],plots:[
    {...lodging,id:'high-street/127',
      shop:{name:'PURNELL, PHIPPS & PURNELL',tint:'#443831',trade:'tailor',entry:-1}},
    {south:true,id:'high-street/126',weight:6.3,depth:15,eaves:10.21,bays:3,levels:2,wall:render('#d9cbb1'),
      shop:{name:'MEADOWSWEET DAIRY CO.',tint:'#414d43',trade:'dairy',entry:-1,return:'bow'}},
    {south:true,id:'high-street/125',weight:5.96,depth:14,eaves:10.493,bays:3,levels:2,wall:ashlar('#c9b38d'),
      hangingSign:'WINES',
      shop:{name:'OXFORD WINE COMPANY',tint:'#4b3429',trade:'beer',entry:1}},
    {south:true,id:'high-street/124',weight:5.91,depth:14,eaves:10.493,bays:2,levels:2,wall:ashlar('#c9b38d'),
      shop:{name:'SYDNEY ACOTT & CO.',tint:'#403231',trade:'music',style:'oak',entry:-1}}
  ]},
  {from:[453,303],to:[458.65,301.4],plots:[
    {south:true,id:'high-street/123',weight:5.6,depth:11,eaves:12.79,bays:2,levels:3,wall:render('#b7a485'),
      corner:-1,returnSign:'FOSTER & CO.',
      shop:{name:'FOSTER & CO.',tint:'#403231',trade:'tailor',entry:1}}
  ]},
  {from:[465.79,298.29],to:[505.69,288.959],plots:[
    {south:true,id:'high-street/121-122',weight:10.38,depth:14,eaves:10.15,bays:2,levels:2,wall:ashlar('#c2a37c'),
      recess:.15,francis:true,corner:1,
      shop:{name:'LONDON & COUNTY BANK',tint:'#42413a',trade:'bank'}},
    {south:true,id:'high-street/120',weight:7.24,depth:14,eaves:10.15,bays:3,levels:2,wall:ashlar('#c2a37c'),
      recess:.56,francis:true,
      shop:{name:'J. RUSSELL & CO.',tint:'#423634',trade:'music',style:'oak',entry:-1}},
    {south:true,id:'high-street/119',weight:4.83,depth:14,eaves:10.39,bays:2,levels:2,wall:render('#e2d8be'),
      recess:.56,
      shop:{name:'OXFORD CHRONICLE',tint:'#473831',trade:'stationer',entry:1}},
    {south:true,id:'high-street/118',weight:5.05,depth:16,eaves:10.113,bays:2,levels:2,wall:render('#beac8a'),
      recess:.56,
      shop:{name:'C. BELLAMY   •   CHEMIST',tint:'#36483e',trade:'drugs',entry:-1,return:'bow'}},
    {south:true,id:'high-street/117',weight:5.99,depth:13,eaves:10.34,bays:2,levels:2,wall:render('#cec6b2'),
      recess:.74,
      shop:{name:'FRANK SMITH',tint:'#523932',trade:'stationer',entry:1}},
    {south:true,id:'high-street/116',weight:6.41,depth:14,eaves:10.34,bays:2,levels:2,wall:render('#cec6b2'),
      recess:.74,
      shop:{name:'CLARENDON PRESS DEPOSITORY',tint:'#2f4640',trade:'books',entry:-1,style:'oak'}}
  ]}
]
