import {norhamEastViews} from '../districts/north/norhamEast.js'
import {bradmoreVillasViews} from '../districts/north/bradmore.js'
import {norhamNorthViews} from '../districts/north/norhamNorth.js'
import {norhamSouthViews} from '../districts/north/norhamSouth.js'
// British National Grid metres from SP 51000 06500. These are street views
// and rigid plot baselines. No model vertex is projected onto a control grid.
import {crossViews} from '../survey/stCrossSurvey.js'
import {mansfieldViews} from '../colleges/mansfield.js'
import {manchesterViews} from '../colleges/manchester.js'
import {somervilleViews} from '../colleges/somerville.js'
import {norhamViews} from '../districts/north/norham.js'
import {site} from '../core/site.js'

export const townViews=[
  ['Covered Market',400.63875,260.42925,347.567],
  ['Fish market',372,205,94,1.7,11],
  ['High Street',384,309,57],
  ['Carfax',333,323,341,1.7,10],
  ['Carfax Tower',337,323,270,1.7,19],
  ['Carfax clock',315.18,319.12,252,10.38,5],
  ['St Martin’s Gateway',314.12,325.47,342,1.7,12],
  ['Carfax from above',357,349,299,44,-31],
  ['Cornmarket',300,229,136],
  ['Northgate Tavern',272,136,289,1.7,18],
  ['The Plough',277,150,246,1.7,15],
  ['Morton and Cadena',285.1,175,252,4.14,15],
  ['Bocardo Chambers',296.3,206.5,299,2.87,17],
  ['Clarendon Hotel',304,228,277,1.7,15],
  ['Gillett’s Bank',313.7,244.8,236,2.31,17],
  ['Grimbly Hughes',316.4,254.1,232,2.69,17],
  ['The Crown passage',322,278,250.5,1.7,15],
  ['Frank East',337,323,307,1.7,17],
  ['Cornmarket from above',367,211,259,85,-42],
  ['St Michael at the North Gate',270,159,11,1.7,18],
  ['Ship Street',299,141.3,291,1.7,15],
  ['Zacharias and Harvey',268,144,127,1.7,16],
  ['Northgate from above',223,172,59,48,-32],
  ['New Inn Hall Street',155,266,336,1.72,11],
  ['Wesley Memorial',139.8,214,307,1.72,29],
  ['St Peter-le-Bailey',158.4,255.5,278,1.72,22],
  ['New Inn Hall from above',201,296,315,62,-33],
  ['Oxford Union',213,182,167,1.7,9],
  ['Union gate',214.8,161.5,161,1.7,4],
  ['Debating Chamber',204.14,198.17,253,1.71,6],
  ['Old Library',224.5,226.1,340,1.7,22],
  ['Writing Room',226.9,196.7,161,1.7,5],
  ['Frewin Court',275,211.3,248,1.7,6],
  ['Frewin Hall',192,249,20,1.7,9],
  ['Union from above',202,260,5,90,-54],
  ['Golden Cross',314,274,65],
  ['Pembroke College',329.1,508.8,188,1.7,20],
  ['Pembroke Old Quad',337,545,333,1.73,20],
  ['Pembroke Chapel Quad',271,535,54,1.73,12],
  ['Pembroke from above',288,580,7,93,-59],
  ['Turl Street',433,156,344],
  ['Jesus College',429.5,144.3,252,1.7,16],
  ['Jesus First Quad',405.92,154.2,263,1.7,15],
  ['Jesus Second Quad',370.12,163.73,163,1.7,13],
  ['Exeter College',425,136,74,1.7,17],
  ['Exeter Chapel',465,135,324,1.7,23],
  ['Lincoln College',441.2,184.63,73.5,1.7,18],
  ['Lincoln Front Quad',465,177.8,253,1.7,17],
  ['Lincoln Chapel Quad',472.9,203.7,163,1.7,13],
  ['The Grove',499,190,358,1.7,12],
  ['All Saints',453,293,38,1.7,28],
  ['Turl colleges from above',439,246,353,146,-59],
  ['Broad Street',316,70,98,1.7,9],
  ['Balliol back gate',237.74,-39.42,77.62,1.7,17],
  ['Balliol from above',178,24,68,67,-30],
  ['Balliol College',370.2,75.4,348,1.7,20],
  ['Balliol Front Quad',355,40,13,1.7,17],
  ['Balliol Chapel',333,-3,117,1.7,20],
  ['Balliol Garden Quad',307,1,1,1.7,11],
  ['Trinity College',403.94,59.5,345.4,1.7,8],
  ['Trinity Chapel',382,-9,336,1.7,25],
  ['Durham Quad',364.69,-48.36,336.74,1.7,14],
  ['Trinity Garden Quad',354,-87,335,1.7,13],
  ['Trinity gardens',406,-99.6,74,1.7,2],
  ['Broad Street shops',355,64,192,1.7,14],
  ['Exeter on the Broad',452,42,165,1.7,14],
  ['Blackwell’s',469,43,8,1.7,13],
  ['Old Ashmolean',483.6,40.3,166,1.7,14],
  ['Broad Street east',511,26,351,1.7,13],
  ['Indian Institute',549.3,7,61,1.7,21],
  ['Broad Street from above',396,169,350,180,-49],
  ['St John’s College',225.12,-129.59,79,1.7,17],
  ['St John’s Front Quad',263.38,-137.14,330,1.7,14],
  ['St John’s Canterbury Quad',311.44,-141.54,79,1.7,12],
  ['St John’s gardens',386,-190,253,1.7,5],
  ['St Giles',205,-128,279,1.7,13],
  ['Eagle and Child',164,-260.5,263,1.7,13],
  ['Lamb and Flag',190,-280,76,1.7,10],
  ['St Giles Church',144,-460,347,1.7,16],
  ['St Giles from above',216,-75,350,210,-48],
  ['Wadham College',524,-94,69,1.7,19],
  ['Wadham Front Quad',563.6,-110,69,1.7,15],
  ['Parks Road',499,-131,340,1.7,6],
  ['Museum Road',356,-324,65,1.7,9],
  ['University Museum',412,-402,69,1.7,16],
  ['Keble College',384.14,-460.49,252,1.7,18],
  ['Liddon Quad',326.58,-459.9,355,1.7,16],
  ['Pusey Quad',351.32,-412.17,302,1.7,12],
  ['University Parks',376,-485,85,1.7,6],
  ['Parks Road from above',497,-70,346,249,-46],
  ...mansfieldViews,
  ...crossViews,
  ...manchesterViews,
  ...somervilleViews,
  ...norhamViews,
  ...norhamEastViews,
  ...bradmoreVillasViews,
  ...norhamNorthViews,
  ...norhamSouthViews,
  ['Ship Street',284,144,74],
  ['Rooftops',392,350,5,83,-39]
]

// Each row of coordinates describes a straight run between bends. The
// station gives the division along that run in the architectural draught.
export function baseline(x,z,station,line){
  let i=1
  while(i<line.length-1&&line[i][0]<station)i++
  const [p,a,b]=line[i-1],[q,A,B]=line[i]
  const t=(station-p)/(q-p)
  return site(x,z,a+t*(A-a),b+t*(B-b),Math.atan2(B-b,A-a)-Math.PI/2)
}
