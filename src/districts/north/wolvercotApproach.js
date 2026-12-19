import {tree,willow,broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {barn} from './wolvercotHouses.js'
import {hedge} from './summertownGardens.js'

export function wolvercotApproach(g){
  // OS 25-inch, Wolvercot inset, plot 94. Mixed tree symbols
  // inside the railway cottage garden north of the bridge. Keep the
  // approach and the gap between the two buildings clear.
  // The house is in upperWolvercot. The smaller northern footprint
  // reads as a detached service building. Offset its short return
  // west to clear the simplified Woodstock Road. Use and fabric inferred.
  barn(-1201,-3503,-1194,-3507,6.1,2.62)
  barn(-1198,-3501,-1195,-3502.7,2.56,2.15)
  parcel([[-1217,-3495],[-1194,-3498],[-1180,-3482],[-1186,-3470],
    [-1208,-3453]],lawn)
  path([[-1200,-3446],[-1206,-3451],[-1209,-3475],[-1210,-3490],
    [-1200,-3496],[-1199,-3503]],1.1)
  path([[-1209,-3475],[-1203,-3474],[-1198,-3476],[-1193.5,-3483]],1.22)
  for(const [a,b,h,conifer] of [
    [-1203,-3453,8,true],[-1197,-3459,7,false],[-1188,-3464,5,true],
    [-1183,-3473,9,false],[-1180,-3480,8,true]
  ])
    tree(g,a,b,h,0,conifer)

  // Kidlington inset, fields 172 and 174 west of Apsley Croft.
  // The division runs up to a small enclosure and detached shed.
  // Interpret it as low thorn with a few standards. Species, height
  // and breaks for access are inferred. Leave the shed end open.
  hedge(g,-1084,-2850,-1064,-2884,0,1.08)
  hedge(g,-1064,-2884,-1038,-2927,0,1.24)
  // Two hatched ranges, one in a narrow fold and one across the
  // southern boundary near the railway. The inset resolves their axes
  // better than their widths. Rubble, tile and door positions inferred.
  barn(-1020,-2947,-1013,-2963,4.6,2.84)
  hedge(g,-1019,-2946,-1015,-2944,0,.92)
  hedge(g,-1015,-2944,-1008,-2957,0,.92)
  barn(-1102,-2833,-1091,-2828,5.4,3.04)
  broadleaf(g,-1075,-2865,8)
  broadleaf(g,-1054,-2900,11)
  broadleaf(g,-1046,-2914,6)

  // Summertown inset, plot 63 east of the swing bridge. Follow the
  // marked trees round the hooked pond, keeping the west approach clear.
  // Willow and rank waterside grass inferred. Cover marks the bank only.
  parcel([[-721,-2321],[-716,-2325],[-706,-2290],[-695,-2282],
    [-689,-2290],[-694,-2334],[-691,-2341],[-685,-2290],
    [-691,-2278],[-703,-2268],[-710,-2279]],{colour:'#73854a',height:.49})
  willow(g,-716,-2317,7)
  broadleaf(g,-713,-2307,10,true)
  willow(g,-706,-2285,6)
  broadleaf(g,-700,-2277,9,true)
  willow(g,-692,-2282,5)
  broadleaf(g,-684,-2303,11)
  willow(g,-692,-2327,7)

  // South end of field 62 against 72. Stop short of the canal bank
  // and leave the dotted borough boundary north of the bridge open.
  hedge(g,-713,-2104,-691,-2117,0,.98)
  hedge(g,-691,-2117,-671,-2129,0,1.13)
  broadleaf(g,-689,-2118,8)
}
