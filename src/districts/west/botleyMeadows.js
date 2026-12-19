// NLS OS 25-inch, Botley inset at 2 px/m. Use the mill and cemetery
// layout for c.1914. The plates change near b=530. Boundary treatments,
// pollarding, tree sizes and the field entrances are inferred.
export function botleyMeadows({hedge,standard,pollard,rail,gate}){
  // Five orchard symbols on 83, between the two mill channels. Pull
  // the last trunk back from the generalised bend in the eastern bank.
  for(const [a,b,h] of [[-1927,268,6],[-1938,284,5.4],[-1915,283,6.5],
    [-1924,290,5.8],[-1915,298,5.2]])standard(a,b,h)
  rail([[-1934,264],[-1937,272],[-1944,284],[-1939,288],[-1927,291],[-1916,296]])
  hedge([[-1956,259],[-1960,270],[-1964,282]],1.05)
  hedge([[-1966,286],[-1985,272],[-1997,267],[-2029,258]],1.16)

  // Drain on the west of 81 and the return from 79 to the lane.
  hedge([[-2027,304],[-2023,357],[-2015,376],[-1988,424],[-1971,435],[-1962,445]])
  hedge([[-2012,462],[-1992,451],[-1972,440]])
  hedge([[-1990,462],[-1972,453],[-1962,445]],.95)
  standard(-2026,334,9)
  standard(-1990,422,10.5)
  pollard(-1952,455,6.2)
  pollard(-1947,479,5.3)

  // North Hinksey Lane, the cemetery enclosure (439) and its two
  // lodges. Leave the path mouths and the bend at 446 unobstructed.
  hedge([[-2180,395],[-2156,382],[-2114,363],[-2102,352]],1.4)
  hedge([[-2096,372],[-2086,382],[-2069,410],[-2061,438],[-2041,473],[-2014,522]],1.52)
  rail([[-2014,522],[-2069,557],[-2116,592],[-2142,614]])
  hedge([[-2142,614],[-2176,565]],1.35)
  hedge([[-2053,390],[-2044,404],[-2035,426],[-2020,451]],1.06)
  hedge([[-2009,474],[-1989,511],[-1980,521],[-1936,551],[-1913,573],[-1904,589]],1.15)
  standard(-2062,435,11)
  standard(-2031,489,8.6)
  standard(-1951,542,10)

  // Narrow roadside enclosures 54 and 55. The long east and west
  // sides are already in the extracted field lines.
  rail([[-1696,244],[-1699,284],[-1704,347]])
  hedge([[-1816,455],[-1787,444],[-1754,436],[-1730,425],[-1695,425],
    [-1685,426],[-1642,459],[-1610,481],[-1550,514]],.96)
  pollard(-1825,458,5.8)
  pollard(-1810,502,6.6)

  // Keep the flood meadow open. Short groups at the elbows of the
  // backwater around 78, then below the confluence opposite 75.
  for(const [a,b,h] of [[-1831,548,6.5],[-1826,560,5.7],[-1808,568,6],
    [-1747,557,5.1],[-1737,580,6.3],[-1744,602,5.5],[-1762,645,6.6],
    [-1784,658,5.4],[-1800,672,6.2],[-1789,685,5.6],[-1712,781,7],
    [-1675,798,5.2],[-1612,869,6.3]])pollard(a,b,h)

  // Short paddock sides at the footpath fork, 75 and 77.
  rail([[-1873,648],[-1831,690],[-1818,680]])
  gate(-1818,680,-1815,677)
  rail([[-1815,677],[-1807,672]])
}
