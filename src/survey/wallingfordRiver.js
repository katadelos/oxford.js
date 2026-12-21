// SU6089/6189 OS 25-inch, pool at the bridge from EA DTM (42.3–42.5 m).
export const wallingfordPool=-21.35
export function wallingfordWaters(add){
  // Follow both banks past the towpath, the castle and the coal wharf.
  // Cross-channel widths are normal to the reach at the diagonal quay.
  add([[10302,16500,38],[10282,16547,41],[10272,16560,52],[10258,16601,50],
    [10242,16636,43],[10227,16674,35],[10220,16702,36],[10210,16742,37],
    [10194,16777,38],[10178,16803,36],[10157,16833,43],[10141,16858,41],
    [10116,16891,39],[10091,16920,39],[10073,16943,43],[10056,16968,44],
    [10034,16986,49],[10005,17026,52],[10003,17034,51],
    [10005,17055,47],[10008,17076,41],[10000,17128,43],[9994,17179,43],
    [9984,17226],[9961,17286],[9948,17336],[9941,17402],[9931,17471],
    [9925,17505],[9918,17543],[9915,17570],[9912,17665],[9897,17742],[9887,17816],[9877,17900],
    [9872,18000]],50,()=>wallingfordPool)
  // SU6089SE, Lower Wharf. Follow the two solid banks to the F.B.
  // The wider stippled borough boundary continues inland beyond the head.
  add([[9837.7,17539.8,1.8],[9841.8,17542.1,3.4],[9848,17543.7,4.4],
    [9864,17546.6,4.9],[9880,17549.5,5.1],[9890.4,17551.35,5.4],
    [9900,17553.1,5.7]],5,()=>wallingfordPool)
}
