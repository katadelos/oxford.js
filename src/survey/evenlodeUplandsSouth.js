// OS 25-inch, northleigh inset SP3813–14. Field Farm also appears on
// Oxfordshire XXVI.SW (1898 revision). At 1909 keep the open approach
// round the east of the yards, before the large sheds north of the barn.
// Dotted tracks, widths inferred. The south fork runs to the house.
const fork=[-12541,-7340]
export const evenlodeSouthRoads=[
  [[[-12474,-7259],[-12495,-7271],fork,[-12576,-7368],[-12606,-7388],
    [-12644,-7449],[-12671,-7471],[-12688,-7480],[-12703,-7473],[-12752,-7518]],2.94,false],
  [[[-12495,-7271],[-12530,-7259],[-12553,-7239],[-12572,-7240],[-12587,-7248],
    [-12609,-7266],[-12625,-7325],[-12668,-7418],[-12672,-7429]],2.72,false],
  [[[-12688,-7480],[-12697,-7476],[-12718,-7464],[-12713,-7448],[-12708,-7444],[-12702,-7442]],2.8,false]
]
export const evenlodeSouthPlaces=[
  ['Field Farm, North Leigh',-12693,-7375,13,5]
]

// Close the western ends of the two church paths in leighCloses.
// At plot 170 four paths cross short of the kink in the boundary.
const crossing=[-12852,-6954],saddle=[-12685,-6922],stile=[-13325,-6698]
export const leighWalks=[
  {id:'field-east',width:1.28,points:[[-12476,-7500],[-12519,-7464],[-12543,-7396],[-12546,-7371],fork]},
  {id:'field-west',width:1.23,points:[[-12974,-7500],[-12988,-7458],[-13033,-7367],
    [-13007,-7250],[-12986,-7171],[-12985,-7105]]},
  {id:'church-new-yatt',width:1.36,points:[[-13371,-6633],[-13335,-6674],stile,
    [-13224,-6772],[-13136,-6833],[-13061,-6886],[-12950,-6930],crossing,
    [-12783,-6961],[-12715,-6969],[-12646,-6980],[-12625,-6990],[-12570,-7011]]},
  {id:'field-south',width:1.35,points:[[-12697,-7397],[-12692,-7352],[-12689,-7287],
    [-12689,-7214],[-12675,-7100],[-12678,-6974],saddle]},
  {id:'field-cut',width:1.25,points:[crossing,[-12827,-6978],[-12765,-7101],[-12689,-7214]]},
  {id:'woodman',width:1.33,points:[[-12974,-7500],[-12804,-7270],[-12779,-7160],[-12771,-7138],[-12755,-7050],[-12744,-7034],
    [-12732,-7000],saddle,[-12656,-6885],[-12632,-6804],[-12609,-6658]]},
  {id:'woodman-church',width:1.24,points:[[-12609,-6658],[-12577,-6742],[-12540,-6838]]},
  {id:'yatt-east',width:1.28,points:[stile,[-13313,-6707],[-13268,-6709],[-13250,-6692]]},
  {id:'heath',width:1.3,points:[[-13250,-6494],[-13145,-6459],[-12969,-6440],[-12789,-6422],
    [-12665,-6410],[-12574,-6392],[-12443,-6411],[-12381,-6399]]}
]
