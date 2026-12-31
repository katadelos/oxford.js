import {bridge,bridgeLength} from '../../survey/botanicSurvey.js'
import {grange} from '../../survey/eastStreetSurvey.js'
import {barPoint} from '../../survey/cape.js'

export const plainViews=[
  ['The Plain',...bridge(bridgeLength-9,1.07),128,1.7,3.7],
  ['Victoria Fountain',1247.21,494.38,129,1.68,13],
  ['St Clement’s Street',1247.62,502.41,76,1.7,5.2],
  ['Old St Clement’s churchyard',1296.32,534.11,309,1.7,2.4],
  ['The Half Moon',1309.95,506.94,25,1.7,12],
  ['Victoria Coffee House',1517.05,486.23,12,1.69,13],
  ['The Plain from above',1186.61,438.72,128,111,-38],
  ['The Plain plan',1348,577,0,555,-89.94]
]

export const plainWestViews=[
  ['Magdalen School House',1214.43,472.86,158,1.713,6.4],
  ['Cowley Place',1223.362,583.051,187,1.692,5.29],
  ['St Hilda’s Hall',1170.82,592.841,110,1.706,12],
  ['Milham Ford',1199.42,667.741,276,1.717,5.6],
  ['Cowley Grange',...grange(-39,5.67),32.1,1.712,11.21],
  ['Christ Church cricket ground',1264.3,804.21,337.9,1.679,4.439],
  ['Cowley Place from above',1296.43,743.92,327,130,-38]
]

export const plainSouthViews=[
  ['Cape of Good Hope',1271.56,546.81,126,1.68,8],
  ['Cape of Good Hope bar',...barPoint(-1.31,-2.37),150,1.65,-5,3.3],
  ['Cape of Good Hope beer engine',...barPoint(1.66,-6.56),56.4,1.58,-12,1.6],
  ['Cape of Good Hope parlour',...barPoint(-1,-10.1),174.8,1.65,-7,3.1],
  ['Cape of Good Hope club room',...barPoint(1.5,-17.15),26.6,1.65,-10,3.1],
  ['Iffley Road',1299.2,595.64,114,1.69,12],
  ['Circus Terrace',1414.4,615.63,134,1.7,8],
  ['Cricketers’ Arms',1369.37,714.96,41,1.7,11],
  ['Temple Street',1484.4,721.75,229,1.7,7],
  ['Cowley Road and Temple Street',1525.89,652.02,249,1.7,10],
  ['The Plain from the southeast',1416.41,679.79,312,97,-32]
]

export const plainEastViews=[
  ['Black Horse Inn',1368.1,510.47,185,1.66,8],
  ['St Clement’s shops',1419.15,506.9,115,1.69,7],
  ['Stone’s Almshouses',1496.9,484.9,167,1.69,7],
  ['Cowley Road',1316.92,565.62,104,1.71,6],
  ['Black Horse Yard',1375.22,553.1,18,1.68,6],
  ['William Street',1459.06,593.08,351,1.7,7]
]
