import {eastRow} from './cowleyEastAvenue.js'
import {cowleyEast as e} from '../../survey/eastStreetSurvey.js'

// The 1893 list ends with yards here. The later OS plots and surviving
// houses determine the paired divisions, not the date the last pair
// was occupied. Read 1905 as an estimate of building progress.
const estate='Graham, The Suburbs of Victorian Oxford p.98, Bartlemas plan 1891 and Southfield 1903. Occupation uncertain, particularly above Minster Road.'
const front=estate+' Cowley Road, Street View August 2026, at 2132/972, 2174/1000, 2226/1033 and 2253/1050. Use upper floors before modern case extensions.'
const lower=estate+' Bartlemas and Southfield Roads March 2026, 2255/965 and 2307/1019. Replacement roofs and infill omitted.'
const hill=estate+' Southfield Road March 2026, 2510/758. Square projections, paired timber porches. Side roads inferred from adjoining fabric.'

export function bartlemasFront(){
  // The workhouse rail ends at the turn. Allow room for the rail and
  // footpath alongside 207. Five narrow numbers, with a tailor at 209.
  eastRow(e,'cowley-road/207-215',[183.4,2.57],[207.63,3.47],5,'bay','stock',6.48,[4.06,3.86],13,
    {evidence:front,attic:true,ends:[-1,1],shops:{1:{trade:'tailor',entry:1,return:'square'},3:{trade:'paint',entry:-1}}})
  // Five on the first roof line, two breaks on the way to Bartlemas.
  // Opposite the church the pointed pairs give way to low dormers.
  eastRow(e,'cowley-road/217-225',[233.98,4.01],[263.37,4.98],5,'villa','buff',6.34,[3.91,3.37],17,{evidence:front})
  eastRow(e,'cowley-road/227-229',[265.14,5.03],[276.22,5.4],2,'villa','buff',6.34,3.21,17,{evidence:front})
  eastRow(e,'cowley-road/231-233',[277.68,5.46],[287.25,5.77],2,'double','stock',6.53,3.02,17,{evidence:front,ends:[1]})
  eastRow(e,'cowley-road/235-237',[303.48,5.51],[314.57,5.31],2,'villa','red',6.41,3.08,16,{evidence:front})
  eastRow(e,'cowley-road/239-241',[315.94,5.28],[327.24,5.08],2,'villa','stock',6.41,3.16,16,{evidence:front})
  eastRow(e,'cowley-road/243-245',[328.52,5.05],[340.31,4.84],2,'dormer','red',6.3,3.18,15,{evidence:front})
  eastRow(e,'cowley-road/247-251',[340.31,4.84],[359.34,4.49],3,'dormer','buff',6.3,3.28,15,{evidence:front,ends:[1]})
  // The earlier directory records five addresses before Bartlemas
  // Cottage. The two small pairs and the separate end are kept apart
  // where the plan breaks beyond the bend in the tramway.
  eastRow(e,'cowley-road/253-255',[377.36,5.6],[389.98,8.83],2,'double','buff',6.54,4.34,18,{evidence:front,ends:[-1]})
  eastRow(e,'cowley-road/257-259',[392.45,9.76],[404.32,14.79],2,'bay','stock',6.39,[4.28,4.57],16,{evidence:front})
  eastRow(e,'cowley-road/261',[408.38,16.52],[416.2,19.84],1,'villa','red',6.77,[4.66,4.86],17,{evidence:front,ends:[1]})
}

// Keep each group on one datum. The breaks widen up the hill, most
// markedly at the head of the east row and the vacant plot opposite.
export function bartlemasRoad(){
  const row=(id,a,b,n,form,c,h,back)=>eastRow(e,'bartlemas-road/'+id,a,b,n,form,c,h,id.startsWith('west')?3.61:5.06,back,{evidence:lower})
  row('west-foot',[290.36,-34],[294.94,-65.1],6,'double','buff',6.21,16)
  row('west-turn',[294.94,-65.1],[300.7,-104.7],8,'bay','red',6.12,16)
  row('west-middle',[301.35,-109],[305.35,-142.8],6,'villa','buff',6.34,17)
  row('west-pair',[305.7,-145.5],[307.1,-157],2,'double','buff',6.25,17)
  row('west-top',[308.42,-168.1],[310.98,-189],4,'bay','red',6.14,16)
  row('east-head',[329.75,-182.6],[327,-159.55],4,'double','stock',6.27,13)
  row('east-middle',[326.37,-154.15],[321.03,-109.1],8,'bay','buff',6.09,14)
  row('east-rise',[320.35,-104.4],[315.04,-67.63],7,'bay','red',5.97,15)
  row('east-foot',[315.04,-67.63],[310.04,-33],6,'bay','red',5.97,15)
}

export function southfieldRoad(){
  const row=(id,a,b,n,form,c,h,back)=>eastRow(e,'southfield-road/'+id,a,b,n,form,c,h,id.startsWith('west')?4.39:5.04,back,{evidence:lower})
  row('west-foot',[362.7,-37.3],[365.62,-66.52],6,'villa','stock',6.15,13)
  row('west-low',[365.62,-66.52],[368.72,-97.46],6,'bay','red',6.12,13)
  row('west-mid',[369.1,-101.51],[371.1,-121.24],4,'bay','red',6.12,12)
  row('west-turn',[371.66,-126.03],[375.85,-158.96],6,'double','buff',6.21,13)
  row('west-upper',[375.85,-158.96],[380.36,-194.6],6,'double','stock',6.29,13)
  row('east-head',[404.98,-223.3],[401.18,-193.67],6,'villa','buff',6.39,11)
  row('east-upper',[401.18,-193.67],[397.34,-163.5],6,'double','buff',6.23,11)
  row('east-bend',[397.34,-163.5],[393.6,-134.25],6,'bay','stock',6.17,11)
  row('east-mid',[392.62,-125.38],[388.25,-83.7],8,'double','red',6.29,10)
  row('east-pairs',[388.25,-83.7],[385.06,-53.12],6,'double','red',6.29,10)
  row('east-foot',[383.1,-34.67],[382.02,-23.45],2,'bay','buff',6.11,9)
}

// Warneford and Minster have a common rear boundary. Hold the narrow
// end of the gardens clear even as the two road bearings diverge.
export function minsterRoad(){
  const options={evidence:hill}
  eastRow(e,'warneford-road/west',[294.78,-251.98],[327.46,-250.26],6,'bay','buff',6.09,[6.51,7.09],14,options)
  eastRow(e,'warneford-road/centre',[327.46,-250.26],[360.18,-248.55],6,'bay','red',6.12,[7.09,6.29],13,options)
  eastRow(e,'warneford-road/east',[361.81,-248.48],[383.68,-247.32],4,'double','stock',6.26,[6.29,5.76],13,options)
  eastRow(e,'minster-road/south-east',[385.46,-302.34],[352.41,-308.33],6,'bay','red',6.15,4.56,14,options)
  eastRow(e,'minster-road/south-west',[350.6,-308.66],[318.1,-314.53],6,'bay','stock',6.22,4.56,14,options)
  eastRow(e,'minster-road/north',[351.92,-330.04],[383.03,-324.41],5,'double','stock',6.41,6.3,16,options)
  eastRow(e,'minster-road/beyond-southfield',[461.5,-291.39],[410.34,-298.7],9,'bay','buff',6.13,4.21,16,options)
  eastRow(e,'minster-road/north-east',[414,-318.91],[456,-312.91],7,'square','red',6.35,5.91,16,options)
}

export function hillTopRoad(){
  const opt={evidence:hill,wing:4.08,step:2}
  // The full gap is intentional at the turn in Southfield. East of
  // the higher road the OS shows separate pairs with open side walks.
  const row=(id,a,b,n,form,c,h,back)=>eastRow(e,'southfield-rise/'+id,a,b,n,form,c,h,id.startsWith('west')?4.43:5.26,back,opt)
  row('west-low',[396.43,-357.24],[400.86,-380.2],4,'double','buff',6.38,19)
  row('west-middle',[400.86,-380.2],[407.51,-414.61],6,'double','stock',6.38,19)
  row('west-turn',[407.51,-414.61],[411.96,-437.66],4,'square','red',6.46,19)
  // Almost a metre per pair here. The uphill kitchen sill and the
  // high end of each porch require an extra step in the ridge.
  eastRow(e,'southfield-rise/west-end',[412.68,-441.4],[420.21,-480.6],7,'square','red',6.46,4.43,19,{...opt,step:1})
  row('west-pair',[421.41,-488],[423.53,-500],2,'square','buff',6.3,19)
  row('west-rise',[425.28,-509.62],[431.35,-543.5],6,'square','buff',6.3,19)
  row('east-low',[423.16,-385.15],[416.62,-351.31],6,'square','red',6.51,18)
  row('east-mid',[430.41,-422.74],[423.71,-388.06],6,'square','red',6.51,18)
  row('east-pair',[436.06,-452.0],[433.94,-441.03],2,'square','stock',6.52,18)
  row('east-end',[441.82,-481.91],[437.52,-459.55],4,'square','red',6.51,18)
  row('east-rise',[450.94,-533.44],[444.7,-498.3],6,'square','buff',6.38,18)
  eastRow(e,'hill-top/north-west',[379,-617.8],[403,-612.4],4,'double','stock',6.27,5.48,12,opt)
  eastRow(e,'hill-top/north',[404.46,-612.07],[439.24,-604.25],6,'square','red',6.47,5.48,12,opt)
  eastRow(e,'hill-top/south',[425.7,-585.9],[402.31,-591.18],4,'square','stock',6.31,5.23,15,opt)
  eastRow(e,'hill-top/south-west',[400.38,-591.6],[377.1,-596.83],4,'double','buff',6.24,5.23,15,opt)
  eastRow(e,'hill-top/east',[514,-567],[460.5,-576.41],9,'bay','red',6.37,7.46,12,opt)
}
