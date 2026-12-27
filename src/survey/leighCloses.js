// North Leigh, 1904. NLS OS 25-inch SP3812–3913, North Leigh inset.
// Crops, gate widths and ages inferred. The dotted axes in 110 are
// crossing F.P.s. Leave them open right up to the churchyard wall.
// The spring kinks the 55/57 boundary. Orchard symbols in 54 and 49.
const spring=[[-12394,-6816],[-12339,-6810],[-12324,-6808],[-12240,-6781]]
const spur=[[-12240,-6781],[-12249,-6755],[-12314,-6662]]
const lane=[[-12397,-6814],[-12399,-6757],[-12398,-6692],[-12416,-6609],[-12426,-6571]]
const chapel=[[-12314,-6662],[-12329,-6647],[-12347,-6600],[-12354,-6551]]
const fold=[[-12314,-6662],[-12248,-6643],[-12206,-6643],[-12159,-6646],[-12133,-6650]]
export const fruit54=[[-12410,-6709],[-12406,-6685],[-12423,-6615],[-12451,-6632]]
const pasture80=[[-12504,-7179],[-12502,-7221],[-12469,-7252],[-12354,-7190],[-12317,-7184],
  [-12336,-7137],[-12358,-7138],[-12358,-7143],[-12431,-7159],[-12447,-7104],[-12504,-7119]]
export const closes=[
  {id:'80',use:'pasture',points:pasture80},
  {id:'110',use:'hay',cutDay:193,points:[...pasture80.slice(5).reverse(),[-12299,-7131],[-12296,-7102],
    [-12316,-7058],[-12344,-6998],[-12377,-6932],[-12433,-6942],[-12465,-6880],[-12413,-6859],
    [-12415,-6787],[-12541,-6842],[-12575,-6868],[-12575,-7066],[-12502,-7101]]},
  {id:'112',use:'pasture',points:[[-12537,-6838],[-12415,-6785],[-12410,-6709],[-12451,-6632],
    [-12465,-6613],[-12507,-6625],[-12573,-6655]]},
  {id:'54',use:'orchard',points:fruit54},
  {id:'55',use:'hay',edge:0,cutDay:175,points:[...spring,...spur.slice(1),...chapel.slice(1),
    [-12393,-6562],...lane.toReversed()]},
  {id:'57',use:'pasture',points:[...spring.slice(1),[-12174,-6771],[-12132,-6761],[-12132,-6808],
    [-12202,-6821],[-12168,-6878],[-12206,-6905],[-12319,-6967],[-12377,-6885],[-12347,-6866]]},
  {id:'58',use:'pasture',points:[...spur,...fold.slice(1),[-12131,-6691],[-12134,-6758],[-12174,-6771]]},
  {id:'48',use:'hay',edge:0,cutDay:186,points:[...fold,[-12131,-6548],[-12214,-6530],[-12312,-6541],
    [-12311,-6566],[-12339,-6571],...chapel.slice(1,3).reverse()]},
  {id:'47',use:'pasture',points:[[-12310,-6533],[-12214,-6522],[-12133,-6537],[-12141,-6460],
    [-12238,-6482],[-12255,-6484],[-12262,-6461],[-12317,-6474]]},
  // Harwood lane hedge, south side of 26 and returns along 25 in leighFields.
  {id:'26',use:'arable',edge:1,points:[[-12280,-6399],[-12134,-6393],[-12142,-6240],[-12282,-6240]]},
  {id:'25',use:'arable',edge:0,points:[[-12384,-6233],[-12139,-6234],[-12217,-6169],[-12394,-6200]]},
  {id:'22',use:'hay',cutDay:181,points:[[-12394,-6198],[-12220,-6166],[-12359,-6071],[-12415,-6080]]},
  {id:'27',use:'pasture',points:[[-12450,-6332],[-12399,-6316],[-12402,-6248],[-12492,-6269]]},
  {id:'24',use:'arable',edge:0,points:[[-12492,-6267],[-12402,-6246],[-12413,-6167],[-12537,-6195]]},
  {id:'23',use:'hay',cutDay:192,points:[[-12537,-6193],[-12413,-6165],[-12425,-6106],[-12555,-6134]]}
]

export const ridgeLines=[
  {id:'80',kind:'hedge',management:'laid',points:pasture80.slice(5),gaps:[[130,4.1]]},
  {id:'112',kind:'hedge',management:'overgrown',points:[[-12534,-6836],[-12469,-6803],[-12415,-6785]]},
  {id:'54',kind:'fence',points:[fruit54[0],fruit54[3],fruit54[2]],gaps:[[78,3.1]]},
  {id:'spring',kind:'ditch',points:spring},
  {id:'55',kind:'hedge',management:'laid',points:[...spur,...chapel.slice(1)],gaps:[[41,3.8]]},
  {id:'58',kind:'hedge',management:'trimmed',brush:-1,points:fold},
  {id:'47',kind:'wall',points:[[-12310,-6533],[-12214,-6522],[-12133,-6537]],gaps:[[54,3.5]]},
  {id:'27',kind:'hedge',management:'laid',points:[[-12492,-6268],[-12402,-6247]]},
  {id:'24',kind:'hedge',management:'trimmed',points:[[-12537,-6194],[-12413,-6166]],gaps:[[111,4.7]]},
  {id:'23',kind:'hedge',management:'laid',points:[[-12555,-6134],[-12425,-6106]]}
]

export const ridgeWalks=[
  {id:'church-west',width:1.36,points:[[-12570,-7011],[-12503,-7032],[-12467,-7051],[-12332,-7116],[-12315,-7127]]},
  {id:'church-south',width:1.24,points:[[-12540,-6838],[-12502,-6884],[-12421,-6981],[-12363,-7040],[-12315,-7127]]},
  {id:'croft',width:1.3,points:[[-12502,-7101],[-12469,-7050],[-12421,-6981],[-12382,-6928]]},
  {id:'chapel',width:1.45,points:[[-12295,-6584],[-12246,-6599],[-12173,-6631],[-12133,-6646]]},
  {id:'allotments',width:1.67,points:[[-12381,-6415],[-12369,-6408],[-12307,-6404],[-12317,-6241]]}
]
