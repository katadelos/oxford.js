import {workedField} from '../../landscape/v2/cultivation.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {path} from '../../landscape/cover.js'

// Blenheim, 1912. OS 25-inch Oxfordshire SP 43 17, 44 15–16.
// The ink gives the breaks of use and the paths. The length of bite,
// cutting for hay and the kinds of stock enclosure are interpretations.
// Keep the open combe across the North Park and the bare quarry tops.
// The wartime ploughing is later (Parkland Management Plan §3.12.12).
export function parkGrass({hedge}){
  // From the footpath past the Column to the two Queen Pool roundels.
  // The grass runs all the way up to the beech groups at the lake.
  workedField({use:'pasture',points:[
    [-7499,-10444],[-7435,-10458],[-7334,-10505],[-7220,-10553],[-7166,-10568],
    [-7173,-10461],[-7188,-10320],[-7193,-10231],[-7191,-10146],[-7179,-10075],
    [-7163,-10014],[-7164,-10002],[-7178,-10007],[-7210,-10029],[-7234,-10055],
    [-7266,-10071],[-7304,-10089],[-7358,-10100],[-7550,-10103],[-7697,-10139],
    [-7801,-10166],[-7550,-10393]]})
  // Park Farm 52a and the Paddocks 47/48. The map joint immediately
  // north of the farm cuts straight through 52a, with no hedge on it.
  workedField({use:'hay',points:[
    [-8884,-10555],[-8893,-10786],[-8868,-10863],[-8824,-10908],[-8738,-10964],
    [-8640,-11003],[-8624,-10951],[-8584,-10759],[-8557,-10683],[-8608,-10629],
    [-8683,-10619],[-8801,-10578]],edge:5})
  const paddock=[[-9181,-10332],[-9062,-10429],[-9028,-10431],[-9079,-10383],[-9167,-10309]]
  workedField({use:'pasture',points:paddock})
  hedge(paddock,1.16,.17,'fence')

  // Lower Park, closes 67 and 66 against the Woodstock road. The walk
  // passes OUTSIDE their south side. No thorn across the avenue.
  // Set the two roadside corners in from the simplified turnpike line.
  const west=[-6099,-9954],bend=[-6188,-9784],toe=[-6076,-9721],east=[-5984,-9870]
  const end=[-5822,-9721]
  workedField({use:'pasture',points:[west,bend,toe,east]})
  workedField({use:'hay',points:[east,toe,[-5891,-9618],end],edge:1})
  hedge([west,bend,toe,east],1.18,.16,'fence')
  hedge([[-6068,-9717],[-5891,-9618],end],1.18,.16,'fence')

  // Follow the park side of the turnpike. Leave the lodge, the gate
  // rails and the angle beside the road into Old Woodstock unencumbered.
  // High dry stone circuit, Management Plan §4.3.7. Heights estimated.
  hedge([[-7202,-11623],[-7152,-11584],[-7077,-11473],[-7023,-11403],
    [-6991,-11354],[-6973,-11310],[-6968,-11277],[-6967,-11165],
    [-6956,-11059],[-6950,-10994],[-6927,-10887],[-6905,-10773],[-6890,-10708]],
    2.13,.75,'wall')
  hedge([[-6211,-10042],[-6174,-10017],[-6147,-9997],west,east,
    [-5898,-9790],end],1.98,.73,'wall')
}

// The south gate aligns with the narrow way between the fruit ground
// and the return of the glasshouses. The two diagonals cross *beyond*
// the carriage sweep. OS SP4415, 18, 24, 8, 9, 10. Track widths and
// wear inferred. Use the existing drive where the farm way crosses it.
export function farmWays({walk,reserve,hedge,close},p){
  const crossing=[-6221,-8956]
  const track=(points,width)=>{
    reserve(points,width)
    farmTrack(points,width)
  }
  // The house, gate and glasshouses sit to either side of the long
  // work path. At BM 295 the path joins the double avenue to Eagle
  // Lodge. Use that drive's centre line for both junctions.
  // Keep the work path within the three-metre gap between the lights.
  walk([p(0,-40),p(0,-44),p(-1.5,-50),p(-1.5,-101),[-6224,-9254],[-6218.5,-9373.23]],2.2)
  walk([[-6032,-9132],[-6025,-9148],[-6023,-9171],[-6029,-9206],[-6019,-9219]],2.4)
  walk([p(177,0),[-6050,-9122]],3)
  walk([p(-166,0),[-6401,-9137]],3)
  track([p(0,40),[-6232,-9074],[-6233,-9036]],2.5)
  track([[-6233,-9033],[-6233,-8990],
    [-6228,-8970],crossing,[-6203,-8937],[-6148,-8891],[-6108,-8848],
    [-6054,-8805],[-6016,-8765]],2.85)
  // Finish at the north abutment of New Bridge. No implied crossing.
  track([[-6594,-8774],[-6584,-8790],[-6555,-8803],[-6449,-8844],[-6391,-8870],[-6348,-8893],
    [-6291,-8928],[-6268,-8940],crossing,[-6176,-8970],[-6094,-8993],[-6067,-9003]],2.25)
  workedField({use:'orchard',points:[[-6226,-9079],[-6096,-9074],[-6100,-9027],[-6227,-9037]]})
  workedField({use:'orchard',points:[[-6145,-8651],[-6025,-8744],[-6007,-8726],
    [-6000,-8691],[-6060,-8644],[-6090,-8664],[-6101,-8650]]})
  // No barrier along the dotted parish line across the grass. Follow
  // the belt of trees above the Home Farm orchard instead.
  hedge([[-6234.2,-8551.1],[-6200,-8599],[-6175,-8627],[-6145,-8651],
    [-6025,-8744]],1.73,.66,'wall')
  workedField({use:'pasture',points:[
    [-6449,-8844],[-6391,-8870],[-6348,-8893],[-6291,-8928],crossing,[-6108,-8848],
    [-6139,-8760],[-6176,-8690],[-6246,-8569],[-6378,-8686],[-6471,-8761],[-6512,-8818]]})
  // The two sides of the fork have a different rhythm. Detached pairs
  // beside the cross track, a short staggered rank towards Middle Lodge.
  for(const [a,b,h] of [[-6280,-8943,17],[-6268,-8950,19],[-6252,-8941,16],
    [-6217,-8967,18],[-6193,-8958,15],[-6175,-8978,20]])close(a,b,h,'elm',6)
}

// SP 43 15, High Park. Mixed-age wood pasture on the high clay, not
// closed forest (Management Plan §§2.2.7, 4.8). Follow the small knots
// of symbols round the elbow below the quarry. The open space to the
// east, between the ride and the pits, is as distinctive as the oaks.
export function highPark({close,stand},ride){
  workedField({use:'pasture',points:[
    [-8021,-9465],[-7949,-9404],[-7869,-9366],[-7813,-9349],[-7756,-9414],
    [-7652,-9419],[-7599,-9364],[-7663,-9222],[-7727,-9219],[-7812,-9162],
    [-7890,-9164],[-7970,-9206]]})
  for(const [a,b,h] of [[-7922,-9312,17],[-7903,-9304,21],[-7901,-9276,16],
    [-7878,-9284,14],[-7866,-9295,21],[-7865,-9258,18],[-7839,-9251,15],
    [-7819,-9279,20],[-7800,-9267,15],[-7776,-9232,17],[-7747,-9237,19]]){
    close(a,b,h,'oak',9)
  }
  // A pocket of underwood on the uphill lip, away from the grazed
  // hollow. Exact stools and the extent of the worn verge are inferred.
  close(-7872,-9287,4.8,'holly')
  close(-7856,-9294,5.2,'hazel')
  for(const [a,b] of [[-7852,-9296],[-7847,-9294],[-7845,-9299],[-7837,-9293]]){
    stand(a,b,3.6,false,2.3,true,'hazel')
  }
  path(ride,5.8,{colour:'#92834980',height:.069,priority:2})
}
