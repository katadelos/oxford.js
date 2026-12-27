import {eastRow} from './cowleyEastAvenue.js'
import {cowleyEast as e} from '../../survey/eastStreetSurvey.js'

// The three on the nursery side and six nearer Randolph are separated
// by four unused numbers (204–210 in Kelly 1893). The OS shows three
// distinct pairs at the east end, with a clear strip behind the last.
// Avoid carrying modern shop extensions across those front gardens.
export function randolphCorner(){
  const evidence='Kelly 1893, 198–222, 224–272. Street View July 2026 looking towards Randolph, September 2024 over Green Street. Later cases disregarded.'
  eastRow(e,'cowley-road/198-202',[15,20.86],[-.2,20.37],3,'flush','stock',5.87,[1.76,1.39],14,{evidence,ends:[1]})
  eastRow(e,'cowley-road/212-214',[56.8,21.06],[46.5,20.72],2,'bay','stock',5.94,[1.5,1.3],18,{evidence,ends:[1]})
  eastRow(e,'cowley-road/216-218',[68.36,21.42],[58.22,21.08],2,'bay','stock',5.94,[1.7,1.5],18,{evidence})
  eastRow(e,'cowley-road/220-222',[79.92,21.81],[69.72,21.47],2,'flush','red',6.04,[1.96,1.77],16,
    {evidence,ends:[-1],shops:{0:{trade:'tailor',entry:-1}}})

  // Count back from the oblique wall at Leopold: 7 narrow plots,
  // 5 with almost no garden, 4 more, then the 9 at Randolph. Later
  // OS divisions are reconciled here to 25 directory entries.
  eastRow(e,'cowley-road/260-272',[209.3,26.18],[179.7,25.17],7,'single','stock',6.12,0,8,
    {evidence,ends:[-1],shops:{5:{trade:'chair',entry:-1,shelves:1},6:{trade:'tailor',entry:1}}})
  eastRow(e,'cowley-road/250-258',[179.7,25.17],[158.9,24.46],5,'single','red',5.85,0,12,{evidence})
  eastRow(e,'cowley-road/242-248',[158.9,24.46],[140.3,23.84],4,'bay','stock',6.14,[2.16,2.06],13,{evidence})
  eastRow(e,'cowley-road/234-240',[140.3,23.84],[120.48,23.18],4,'flush','red',6.19,[2.06,1.97],13,
    {evidence,shops:{1:{trade:'tailor',return:'square',entry:1}}})
  eastRow(e,'cowley-road/224-232',[120.48,23.18],[94.62,22.32],5,'flush','buff',6.19,[1.97,2.08],13,
    {evidence,ends:[1],shops:{4:{trade:'jars',entry:-1,awning:true}}})
}

// The boundary cuts through the Randolph plots. The houses carry
// round the turn, not across the tram shed yard. The short east row
// stops before the junction with Hawkins Street.
export function greenStreet(){
  const evidence='OS Headington: Randolph, Green, Hawkins and Leopold. Street View April 2026 from 2038/1002 and 2022/991. Projecting lower bays and shared brick stacks survive.'
  const options={evidence,wing:3.22}
  eastRow(e,'randolph-street/south',[74.3,176],[75.04,141],7,'bay','stock',5.89,2.59,19,{...options,ends:[-1]})
  eastRow(e,'randolph-street/depot',[75.04,141],[75.87,101.5],8,'bay','stock',5.89,2.59,19,options)
  eastRow(e,'randolph-street/north',[75.87,101.5],[76.78,58],9,'single','red',5.73,[2.59,3.04],19,{...options,ends:[1]})
  eastRow(e,'randolph-street/east',[91.57,96.9],[90.5,132.3],7,'bay','red',5.81,[2.57,2.15],8,{...options,ends:[-1,1]})
  eastRow(e,'green-street/south',[147.6,96.7],[123.8,95.48],5,'bay','buff',5.92,[3.17,3.26],6.4,options)
  eastRow(e,'green-street/turn',[123.8,95.48],[111.1,94.83],3,'single','stock',5.68,3.26,6.4,{...options,ends:[1]})
  eastRow(e,'green-street/north',[124,79.1],[145.1,80.29],4,'bay','stock',5.89,[3.08,3],14,options)
  eastRow(e,'green-street/east',[145.1,80.29],[180.4,82.28],7,'flush','red',5.92,3,9,{...options,ends:[1]})
  eastRow(e,'randolph-street/green',[93.08,48.4],[92.46,77.5],6,'single','buff',5.79,[2.29,2.82],18,{...options,ends:[1]})
  eastRow(e,'leopold-street/green',[191.1,76.4],[204.87,45.4],7,'single','stock',5.8,[2.28,2.18],9,{...options,ends:[-1]})
  eastRow(e,'leopold-street/depot',[169.5,134.8],[179.47,103.26],6,'single','red',5.87,[3.42,3.68],8.2,{...options,ends:[1]})
  eastRow(e,'magdalen-road/mission',[332.6,135.6],[343.5,102.9],6,'bay','stock',5.94,[3.71,7.7],15,{...options,ends:[-1]})
  eastRow(e,'magdalen-road/vicarage',[343.5,102.9],[350.36,82.32],4,'bay','stock',5.94,[7.7,7.97],15,{...options,ends:[1]})
}

// Kelly's University & City Arms (288), hairdresser (284), shopkeeper
// (282) and bat maker (280). No. 280 remains a house with a long wing.
// The printed PH and long narrow yard are clearer than its elevation.
export function cityArmsCorner(){
  const evidence='Kelly 1893, 278–288, between SS Mary & John and Magdalen Road. Earlier public house on the 25-inch PH plot. Fascia and shop fittings inferred.'
  eastRow(e,'cowley-road/278-280',[344.33,26.1],[333,26.1],2,'bay','red',6.12,1.89,19,{evidence,ends:[1],wing:6.65})
  eastRow(e,'cowley-road/282-286',[360.47,26.1],[344.33,26.1],3,'flush','stock',6.27,[2.16,1.98],15,
    {evidence,shops:{1:{trade:'barber',entry:1,return:'square'},2:{trade:'jars',entry:-1}}})
  eastRow(e,'cowley-road/288',[372.21,26.1],[360.47,26.1],1,'flush','red',6.87,0,9.3,
    {evidence,depth:12.1,ends:[-1],shops:{0:{trade:'pub',entry:'both',arched:true,name:'UNIVERSITY & CITY ARMS'}}})
}
