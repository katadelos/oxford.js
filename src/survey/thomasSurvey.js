import {laneJunction} from './becketStreet.js'
import {profiledStreet,frontagePavement} from './streetProfile.js'
// OS control grid, metres east of E451000 and south of N206500.
// Road centrelines on the sheet. Widths exclude the footways.
export const thomasRoads=[
  // NLS OS city, SP 507 061. At the Hamel the dashed kerbs stop.
  // Infer narrow walks east of it between the converging front walls.
  profiledStreet([
    [-127,353,5,1.18,1.23],[-136,355.7,5,1.13,1.24],[-151,360,5.1,1.23,1.12],
    [-164,362,5.2,1.22,1.17],[-175,362.6,5.1,1.22,1.24],[-183.7,362.2,5.2,1.3,1.35],
    [-197,359.7,5.3,1.34,1.38],[-208.3,357.3,6,1.45,1.43]
  ],true),
  profiledStreet([
    [-208.3,357.3,6,1.45,1.43],[-221,352.3,6.2,1.56,1.64],[-234,347.3,6.6,1.54,1.74],
    [-245,345,6.8,1.92,1.98],[-257,344.3,7.1,2.01,1.86],[-269,344.7,7.13,1.83,2.4],
    [-280.7,345.7,7.4,1.95,2.42],[-304,348.3,7.8,2.11,2.47],[-321,350,8,2.24,2.46],
    [-343,351,8.1,1.72,2.14],[-360.3,351.3,7.8,1.76,1.89]
  ],true),
  // The paths divide around the chancel inside the churchyard.
  [[[-360.3,351.3],[-365,347.7],[-371,343],[-380,340],[-395,338.7],[-418,339.3],[-422,339.9],[-425,344.2],[-425,348.6]],1.45,false],
  [[[-360.3,351.3],[-367,353.3],[-377,355.3],[-389,356.3],[-410,357.3],[-422,355.7],[-425,353.75],[-425,348.6]],1.5,false],
  // Park End Street widens beyond the hotel. The solid edge is
  // the building line, with the dashed kerb several metres inside it.
  profiledStreet([
    [-172,234,11.2,2.31,2.22],[-193.3,235.9,11.5,2.26,2.19],[-214,237.6,11.5,2.32,2.1],
    [-243,239.7,11.3,2.26,2.21],[-265,241,11.5,2.45,2.2],[-302,244.7,10,1.95,2],
    [-323,246,10,1.95,2],[-337,246.7,11.2,2.75,2.31],[-351,248.3,13.2,3.11,2.4],
    [-364,249.3,13.9,4.8,2.61],[-394,250.6,15.1,4.71,2.66],[-425,251.7,15.7,4.41,2.41],
    // The broad station mouth narrows to the railway approach.
    // The path on its south side is mapped separately in canalSurvey.
    [-436,251.5,16.7,3.29,1.11],[-445,249.7,14.4,2.68,.74],[-454,247.1,9.4,1.42,.69]
  ],true),
  // Hollybush Row. Preserve the offset at the Eagle Brewery and
  // narrow the carriageway where the eastern terraces step forward.
  profiledStreet([
    [-337,246.7,9.3,1.82,2.08],[-336.1,258,9.1,1.93,2.35],[-335,266,9,1.88,2.33],
    [-333.1,280,8.8,1.86,2.14],[-331.2,294,8.4,1.81,2.03],[-329.3,302,7.6,1.79,1.97],
    [-326.8,306,7.1,1.67,1.77],[-324.5,318,6.2,1.66,1.68],[-323.2,336,5.9,1.57,1.48],
    [-321,350,6.2,1.65,1.62],[-318,363,6.7,1.65,1.76],[-317,389,7.1,1.74,1.83],
    [-316,422,7.7,1.85,1.84],[-314.7,439.7,7.7,1.85,1.84]
  ],true),
  // Osney Lane, Woodbine Place and the Hamel.
  // The school side has the broad walk. Woodbine narrows opposite
  // the crèche, opening past the garden wall (Street View, Mar 2026).
  profiledStreet([[...laneJunction,5.9,1.64,1.33],[-392,453,5.76,1.58,1.23],
    [-353,447,5.72,1.61,1.37],[-314.7,439.7,5.9,1.8,1.78],[-285,433,5.72,1.79,2.12],
    [-263,428.3,5.47,1.74,2.01],[-245,424.7,5.14,1.47,1.94],[-222.7,418.7,4.35,1.16,1.5]],false),
  profiledStreet([[-280.7,345.7,4.8,1.63,1.79],[-278.3,361,4.71,1.38,1.63],
    [-276.3,380.7,4.65,1.29,1.58],[-271.7,400.3,4.72,1.34,1.54],
    [-263,428.3,4.8,1.73,1.68]],false),
  [[[-208.3,357.3],[-217,374],[-221.7,384.3],[-222.7,394.3],[-222.7,418.7]],4.35,false],
  // Access to the convent, Hamel courts, school lane and brewery yards.
  [[[-358.47,351.3],[-358.47,357.12],[-358.65,369],[-357.74,382],[-357,387]],2.3,false],
  [[[-217,374],[-240,368],[-265,372],[-277,374]],1.9,false],
  [[[-222.7,418.7],[-219,444],[-213,473],[-199,512]],2.7,false],
  [[[-154,360.5],[-153.6,374],[-150,401],[-146,410]],4.3,false],
  [[[-222.7,418.7],[-205,410],[-201,385],[-200,359]],2.5,false],
  [[[-438.05,348.9],[-430.15,348.66],[-425,348.6],[-420.8,348.53]],1.66,false]
]

// Front and kerb separate on Woodbine Place. Carry the flagging
// between the terrace and the crèche along the garden wall.
const woodbine=thomasRoads[7]
frontagePavement(woodbine,'right',woodbine[0][0],woodbine[0][3],[
  null,[[-284.34,360.21],[-280.76,359.88]],[[-283.42,370.98],[-279.69,370.61]],
  [[-282.4,375.5],[-279.246,374.908]],[[-281.092,381.41],[-278.62,380.961]],
  [[-277.2,399],[-274.455,398.434]],null
])
// The broad stone apron below the depository windows continues to
// the door between the piers. The delivery passage has its own setts.
const parkEnd=thomasRoads[4]
frontagePavement(parkEnd,'left',parkEnd[0][1],parkEnd[0][3],[
  null,[[-204.29,246.68],[-204.576,242.6]],[[-207.45,246.914],[-207.74,242.87]],
  [[-212.91,247.316],[-213.21,243.285]],[[-217.625,247.665],[-217.93,243.625]],
  [[-232.46,248.76],[-232.72,244.65]],null
])

// The flagging and pedestrian survey use the same turns, particularly
// where the upper rooms bridge the way to the back cottages.
export const thomasPassages=[
  [[[-300.23,341.52],[-301.34,331.08],[-302.16,323.94],[-302.5,317.9]],1.47],
  [thomasRoads[9][0].slice(1,-1),1.78],
  [[[-342.48,344.36],[-342.47,339.8],[-342.85,334.41],[-345.35,321.58]],1.61],
  [[[-342.53,343.05],[-346.43,343.24],[-346.55,340.59]],1.52],
  [[[-399.56,357.08],[-399.56,353.35]],1.71],
  [[[-384.15,355.92],[-384.15,353.35]],1.19],
  [[[-399.56,338.82],[-399.56,340.45]],1.24],
  [[[-415,339.22],[-415,341]],1.16]
]
export const thomasWalks=[thomasRoads[2],thomasRoads[3],...thomasRoads.slice(8),
  ...thomasPassages.filter(([line],i)=>i!==1)]
