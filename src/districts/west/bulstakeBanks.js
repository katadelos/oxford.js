// NLS OS 25-inch, Botley and Osney insets. Use the c.1914 street
// limits from bulstake.js. Lines and water margins are mapped, but
// hedge versus rail, tree positions and pollarding are inferred.
export function bulstakeBanks({hedge,standard,pollard,rail}){
  // 45, west of Earl Street. Leave the Botley Road entrance open.
  standard(-1533,349,10)
  standard(-1512,366,8)

  // Small enclosures along the road in 58a. The western one returns
  // to the stream just below the pair of riverside works buildings.
  rail([[-1280,314],[-1256,317],[-1254,294]])
  rail([[-1215,296],[-1217,321],[-1205,323]])
  rail([[-1174,316],[-1172,300]])
  standard(-1211,325,8)
  pollard(-1278,333,6)
  pollard(-1277,353,7)
  pollard(-1278,359,5)
  pollard(-1279,405,7)
  pollard(-1307,427,6)
  pollard(-1307,455,5)
  pollard(-1320,484,7)
  pollard(-1301,502,6)

  // Existing extracted hedges follow the double line down to the
  // county boundary. Add pollards on the meadow side of the drain.
  pollard(-1484,555,5)
  pollard(-1446,581,6)
  pollard(-1362,638,7)
  pollard(-1333,648,5)

  // Plot 117 sweeps southwest, with 116 on the inside of the bend.
  // Leave both dotted tracks open through the junction and along it.
  standard(-1359,716,9)
  standard(-1448,820,11)
  pollard(-1495,869,6)
  rail([[-1300,684],[-1321,715],[-1333,731]])

  // East of Ferry Hinksey Road, divisions of 111 and 112. Stop
  // short of the footbridge and of the small shed by the footpath.
  hedge([[-1003,550],[-970,561],[-927,575]],1.18)
  hedge([[-1048,659],[-997,679],[-954,696],[-925,708]],1.3)
  standard(-993,683,9)
  pollard(-1042,772,6)
  pollard(-1008,775,5)
}
