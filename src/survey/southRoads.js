import {profiledStreet,frontagePavement} from './streetProfile.js'
import {boffinCorner,drapersCorner} from './marketSurvey.js'
import {tomPassage} from './tomSurvey.js'
import {axis,deckStart,deckEnd,kerbLine,walkWidth} from './folly.js'

// British National Grid metres from E451000 N206500, positive z south.
// Rotate into the High Street frame about the Carfax junction.
// atan2(.235,.972) and its cosine and sine in the original survey.
// A one-ulp difference between JS engines can put an exact grid sample
// on the other side of a stair or bridge edge after the round trip.
export const angle=.23721748013377716, C=.9719956260295243, S=.23499894250713807
export function world(a,b){
  return [-83+C*(a-336)-S*(b-326),58+S*(a-336)+C*(b-326)]
}
export function grid(x,z){
  return [336+C*(x+83)+S*(z-58),326-S*(x+83)+C*(z-58)]
}
// OS city north of Pembroke Street, college 25-inch south of the
// sheet join. Register the latter locally at Tom Gate, Speedwell
// Street, Thames Street and Salter's wharf. The tram is off centre.
// The ruled line at Tom and the lettered passages are interpolated.
// Minn POX0066232 (1900–10): pitching right up to the flags at Carfax.
export const aldatesStreet=profiledStreet([
  [336,326,10.7,3.14,3.16],[343.04,345,10.58,3.37,3.69],[355.6,374,10.11,4.96,6.28],
  [365.5,399,10.52,3.1,5.5],[372.8,418,10.24,3.96,7.57],[379.77,440,10.15,3.4,5.44],
  [387.83,465,10.17,4.31,2.76],[390.51,476.21,10.34,4.96,2.51],[393.36,491,10.04,5.8,3.5],
  [397,515,9.68,6.31,4.71],[400.06,543,9.66,5.6,4.49],
  [402.46,566,9.65,4.11,4.82],[405.15,591,9.56,4.07,4.61],
  [409,630.4,9.26,3.84,4.38],[410,640,9.14,3.38,3.07],[411,650.05,9.23,3.6,3.75],
  [413.63,675,9.57,4.68,3.42],[415.61,694.4,9.79,4.28,2.71],
  [417.71,718,9.92,4.65,2.84],[420.72,751,9.84,4.52,2.4],
  [423.78,779,9.51,3.62,2.38],[425.85,803.6,9.63,2.54,2.01],
  [428.2,837,9.97,4.58,2.33],[429.97,862.9,9.87,4.44,2.67],
  [432,900,9.54,4.92,1.74],[432.6,906,9.33,4.11,1.49],
  [axis(deckStart),deckStart,2*kerbLine,walkWidth,walkWidth],
  [axis(970),970,2*kerbLine,walkWidth,walkWidth],
  // The dashed kerbs draw in below the bridge, leaving a walk against
  // Salter's stable wall. Interpolate the returns at the two entrances.
  [axis(deckEnd),deckEnd,2*kerbLine,walkWidth,walkWidth],
  [441.35,1010,7.9,1.75,1.94],[442.8,1033,7.75,2.4,1.94],
  [444,1050,7.72,2.22,1.94],[445.25,1068,7.72,2.1,2],[446.36,1083,7.75,2.3,2.3],
  [448,1095,8.5,1.9,2.3]
],true,(_,z)=>z<deckStart?{left:'frontage',right:'frontage'}:undefined)
export const aldatesLine=aldatesStreet[0]

// The kerb round Boffin's turns before the shop. Share its last joint
// with Queen Street. The western walk opens out opposite the Town Hall.
frontagePavement(aldatesStreet,'right',[336,326],[355.6,374],[
  boffinCorner,[[330.02,335.01],[332.15,330.98]],[[331.22,337.21],[333.59,331.88]],
  [[332.17,339.3],[334.75,333.65]],[[335.67,345.23],[337.78,344.55]],
  [[336.5,353.5],[341.03,352.01]],[[340,364],[345.87,362.83]],null
])
// East flags turn out from the High. Meet the Buckeridge bank on its
// own skew and leave the whole width for Hare's entrance steps. The last
// joint north of Blue Boar Street lies on the straight part of the kerb.
frontagePavement(aldatesStreet,'left',[336,326],[355.6,374],[
  drapersCorner,[[345.01,333.38],[343.14,330.43]],
  [[348.6,344],[348.4,342.56]],[[357.7,351],[351.44,353.09]],
  [[360.77,359.28],[354.58,361.25]],null
])
export const broad=[[407,591],[441,598],[460,602],[487,620],[560,616],[693,612],[778,609],[878,580],[938,558]]
export const newWalk=[[564,615.88],[565,638],[571.5,699],[581.7,805],[591.2,924],[594.6,973],[597.4,1016]]
export const bankWalk=[[502,940],[511,950],[534,967],[571,992],[597.4,1016],[624,1032],[652,1050],[694,1075],[725,1101],[761,1128],[806,1148],[897,1170],[940,1148],[993,1152],[1032,1132],[1051,1035],[1032,995],[992,921],[962,870],[949,817],[956,773],[939,748],[912,719],[899,681],[930,621],[942,558]]
export const bankWalkWidth=3.4
export function southRoads(road){
  function line(points,width,sett=false){road([points,width,sett])}
  road(aldatesStreet)
  // Four ways down from the High to Bear Lane and Oriel Square.
  line([[466,314],[470,333.5],[475.4,349.4],[482.6,365.4]],4.1,true)
  // OS city inset. The two kerbs separate towards the Bear Lane junction.
  road(profiledStreet([
    [539.4,273,6,2,1.5],[541,280.5,6,2,1.5],[547.2,312,6,2,1.5],
    [550.4,327.7,6,2,1.5],[554.7,343.3,6,2,1.5],[560,353.4,6,1.8,1.5]
  ],true,{left:'frontage',right:'frontage'}))
  // OS city and POX0107720: a rounded lip below the library turret.
  // Deflect the lane past the stair before tightening at the Unicorn.
  // The width under the steps and across the courts is inferred.
  road(profiledStreet([
    [365.5,399,5.14,2.01,2.42],[372.45,399.67,4.47,2.48,2.36],
    [377.86,399.19,3.36,2.98,1.77],[382.93,398.33,3.14,3.05,1.21],
    [389,396.49,3.37,1.84,1.02],[397.71,395.34,3.94,1.32,1.42],
    [412.32,393.62,4.28,1.21,1.53],[420,392.5,4.8,1.17,1.37]
  ],true,{left:'frontage',right:'frontage'}))
  line([[420,392.5],[441.6,387.8],[465.7,376.9],[482.6,365.4],
    [487,362.3],[521.3,358.3],[551.2,353.6],[560,353.4],[572.8,359.2],[592,360]],4.8,true)
  line([[590,259.38],[593.3,288.5],[595.8,313],[596.4,317],[595.4,333],[592,360],
    [590.65,387.3],[590.24,414]],4.4,true)
  // Grove (Magpie) Lane. OS east sheet, Kybald Street turn to
  // Oriel chapel. The east wall steps back at the yard. POX0092126
  // (1911) shows the flagged return. No separate kerb lines on the
  // narrow stretch, so retain the setts and infer the two footways.
  road(profiledStreet([
    [627,249.65,2.09,.46,.37],[628.50,258.34,2.09,.38,.31],
    [630.74,267.98,2.09,.42,.36],[633.76,282.8,2.16,.38,.31],
    [637.72,300,2.25,.93,.44],[641.5,316,3.35,1.04,.74],
    [644.2,329,3.35,.81,.72],[652.4,356,3.35,3.64,1.65],
    [657.6,378,3.35,2.96,1.53],[662.9,402.4,3.35,2.02,1.03]
  ],true,{left:'frontage',right:'frontage'}))
  // Return across the two splayed jambs. The narrow continuation
  // beyond the last pair of cottages is a passage without kerbs.
  road(profiledStreet([
    [652.4,356,4.5,1.32,1.53],
    [664.7,351.5,4.5,1.33,1.28],[679,347.4,4.5,1.22,1.45],
    [696.4,342.75,4.5,1.13,1.32]
  ],true,{left:'frontage',right:'frontage'}))
  line([[696.4,342.75],[712.6,340.5]],1.7,true)
  // NHLE 1119637, the cobbled east-west part of Merton Street.
  // OS east plate paired dotted lines, POX0091791 (1909). The walk
  // fans out at the chapel, then narrows at the Fellows' garden wall.
  road(profiledStreet([
    [590.24,414,4.8,1.71,1.36],[614,414.3,4.8,1.77,1.81],
    [632,413,4.8,2.09,1.78],[662.9,402.4,4.8,2.42,2.26],
    [680,397.1,4.8,2.82,2.13],[700,391.6,4.8,2.55,2.05],
    [720,386.7,4.8,2.45,2.14],[742,381.2,4.8,2.29,1.96],
    [765,375.8,4.8,2.91,1.81],[791,370.8,4.8,2.83,1.58],
    [818,364.6,4.8,2.44,1.51],[836,361.9,4.8,2.38,1.42],
    [859,359.9,4.8,2.51,1.39],[883,356.8,4.8,2.53,1.54],
    [892,355.1,4.8,2.47,1.65]
  ],'cobbles',{left:'frontage',right:'frontage'}))
  line([[361,397.04],[342.06,403.79],[321.7,406.83],[302.2,410.83],[296.66,409.42]],3.13,true)
  line([[390.51,476.21],[362,472],[326,469],[265,464],[218,461]],5.2,true)
  line([[397,515],[374,517.4],[356,520],[348,519.12],[330,516],[326,506],[326,498],[326,469]],4.4,true)
  line([[326,498],[304,498],[278,499],[247,500],[222,502]],3.6,true)
  line([[402.46,566],[379,564],[341,560],[310,557],[267,553],[232,551]],3.4,true)
  line([[330,516],[327,525],[325,532]],2.9,true)
  road(tomPassage)
  line([[498,459],[497,453],[496,427],[502,421],[510,415],[529,413],[553,412],[560,419],[578.31,416.78],[590.24,414]],3)
  // Christ Church Archive drainage plan of 1893 (Library heritage
  // statement, p.25 fig.31). The private walk rounds the Deanery lawn.
  line([[502,421],[504,435],[506,440],[511,441],[518,443.7],[551.8,439.45],[552.61,430.48],[555.64,429.92],[561.1,419.33]],1.78)
  line([[511,441],[508,447],[508,449],[515,448],[518.38,447.46],[521.04,475.45],[524.2,479.34],[532.6,478.6],[538.9,476.5],[548.1,476.42],[559.3,473.77],[565.41,474.1],[565.58,459.4],[563.76,457.47],[556.4,453.31],[553.18,449.74],[551.8,439.45]],1.68)
  line([[518.38,447.46],[552.23,443.16]],1.63)
  line([[553.18,449.74],[559.81,447.61],[568.12,446.78],[575.06,446.3],[579.2,447.24],[580.39,451.2],[573.22,455.15],[566.21,455.53],[556.4,453.31]],1.44)
  line([[524.2,479.34],[519.33,481.96],[519.44,483.52],[519.55,485.43],[522.31,485.82],[523.5,487.91],[576.97,481.68],[580.11,484.7],[580.25,499.2],[578.3,510.15],[580.04,521.64],[579.22,531.37],[573,538.12],[559.38,540.58],[543.2,541.46]],1.51)
  // From the stair to the open arch of Meadow Building. The eastern
  // path skirts the walled gardens and links Broad Walk to Merton Field.
  line([[513,554],[515,573],[519,582],[525,586],[542,585],[557,586],[561.8,590],[564.5,616]],3.2)
  line([[557,586],[580,584],[588,584],[591,586.4],[592,588.42]],1.85)
  line([[616,614],[615,597],[611,589],[604,581],[601,578.2],[582,575],[573,559],[573.91,553.5],[576,544],[573,538.12]],1.85)
  line([[615,597],[645,598],[651,602],[657,605],[663,599],[664,587],[663,554],[660,506]],2.25)
  line([[486,619],[499,630],[508,641],[517,657],[523,679],[525,689],[526,701],[525,714]],3)
  // Rose Place and Clark’s Row on either side of Bishop King's Palace.
  line([[409,630.4],[398,630.57],[378,628.95],[340,624.02],[304,620.6],[277,618.33],[259,620.15],[245,624.2]],3.52,true)
  line([[411,650.05],[392,649.24],[352,647.75],[316,647.32]],3.27,true)
  // Gate axes from the covered plots in aldatesApproach and
  // lowerAldates. Infer pitched entrances up to the first yard,
  // leaving the narrow foot passages behind the continuous kerb.
  line([[402.5,594.2],[396.1,594.86],[382,596.32]],3.09,'coach-setts')
  line([[413,635.04],[417.72,634.59],[430,633.4]],3.04,'coach-setts')
  line([[415,656.3],[423.49,655.11],[429,654.34]],3.18,'coach-setts')
  line([[407.71,666.98],[405.1,667.17],[404.48,667.2],[389,668.23]],1.68,'passage')
  line([[421.51,701.78],[425.31,701.44],[436.7,700.44]],2.05,'passage')
  line([[411.52,722.42],[398.9,723.46]],1.91,'passage')
  line([[429.43,743.06],[441,742.23]],1.93,'passage')
  line([[420.71,822.52],[409.57,823.16],[409.38,820.81],[402.1,821.13]],1.96,'passage')
  line(broad,7.6)
  line(newWalk,6.8)
  line(bankWalk,bankWalkWidth)
  // Between Corpus and Merton Grove
  line([[655.6,404.9],[658.7,426.3],[659.55,442.5],[659.43,465.4],[659.3,483.1],[662.7,505.3]],2.2)
  // Merton Field, outside the wall and its projecting bastion.
  line([[603,516],[633,510],[660,506],[682,500],[705,492.8],[738,480.1],[775,467.5],
    [799,460],[808,459.4],[815,457.9],[819,456.8],[849,446.9],[882,437.8],[918,453],[940,466]],2.7)
}
