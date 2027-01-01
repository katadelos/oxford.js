// A local round in 1914. Follow the St Ebbe's and Pembroke Street
// survey, setting down at the Royal Blenheim's long return. Turn off
// through Pembroke Square and take the narrow run of Beef Lane back
// to Littlegate Street (southRoads.js). Route and hours inferred.
const load=[228.6,418.9],pub=[228,462.93]
const throat=[[222.58,417.08],[207.75,422.15]]
export const hanley={
  name:"Hanley's City Brewery",pub:'Royal Blenheim',first:510,rounds:[510,840],
  out:[load,[225.64,418.9],...throat,[205.1,423.1],[207.35,426.5],
    [212.46,438.5],[216.92,452.6],[219.56,462.41],pub],
  back:[pub,[265,465.3],[311,469.4],[326.77,470.34],
    [326.86,486.26],[326.87,497.82],[304,497.76],[278,498.76],
    [247,499.76],[220.25,501.8],[219.12,488.3],[216.66,461.5],
    [214.37,453.24],[210.02,439.38],[205.24,426.19],[204.9,423.35],...throat.slice().reverse(),
    [224.2,416.56],[225,413.8],[226.6,410.1],[231.55,410],[233.6,413.25],[233.6,417.1],
    [232,418.9],load]
}
