// NLS OS 25-inch, Botley inset at 2 px/m. Use the mill and cemetery
// layout for c.1914. The plates change near b=530. Boundary treatments,
// pollarding, tree sizes and the field entrances are inferred.
export function botleyMeadows({hedge,standard,pollard,rail,fruit,field}){
  // POX0633172, H.H. Crawley c.1900, looks north across a clear pool
  // to the existing yard tree and hurdles. Keep the five fruit symbols
  // on 83 on the opposite tongue of ground between the two leats.
  field('83','orchard',[[-1934,264],[-1927,264],[-1916,280],[-1912,300],
    [-1916,296],[-1927,291],[-1939,288],[-1944,284],[-1937,272]])
  for(const [a,b,h] of [[-1927,268,6],[-1938,284,5.4],[-1915,283,6.5],
    [-1924,290,5.8],[-1915,298,5.2]])fruit(a,b,h)
  rail([[-1934,264],[-1937,272],[-1944,284],[-1939,288],[-1927,291],[-1916,296]])
  hedge([[-1956,259],[-1960,270],[-1964,282]],1.05)
  hedge([[-1966,286],[-1985,272],[-1997,267],[-2029,258]],1.16,'laid',-1)

  // Drain on the west of 81 and the return from 79 to the lane.
  field('81','hay',[[-2031,262],[-1997,267],[-1966,286],[-1953,304],[-1948,418],
    [-1962,445],[-1971,435],[-1988,424],[-2015,376],[-2023,357],[-2027,304]])
  field('79','pasture',[[-2031,305],[-2027,358],[-2018,377],[-1991,424],
    [-1976,434],[-2015,455],[-2047,405],[-2065,366],[-2075,348]])
  hedge([[-2012,462],[-1992,451],[-1972,440]],1.25,'laid')
  hedge([[-1990,462],[-1972,453],[-1962,445]],.95)
  standard(-2026,334,9,'alder')
  standard(-1990,422,10.5,'elm')
  pollard(-1952,455,6.2)
  pollard(-1947,479,5.3)

  // North Hinksey Lane, the cemetery enclosure (439) and its two
  // lodges. Leave the path mouths and the bend at 446 unobstructed.
  hedge([[-2180,395],[-2156,382],[-2114,363],[-2102,352]],1.4)
  hedge([[-2096,372],[-2086,382],[-2069,410],[-2061,438],[-2041,473],[-2014,522]],1.52)
  rail([[-2014,522],[-2069,557],[-2116,592],[-2142,614]])
  hedge([[-2142,614],[-2176,565]],1.35,'overgrown',-1)
  hedge([[-2053,390],[-2044,404],[-2035,426],[-2020,451]],1.06)
  hedge([[-2009,474],[-1989,511],[-1980,521],[-1936,551],[-1913,573],[-1904,589]],1.15,'laid')
  standard(-2062,435,11,'elm')
  standard(-2031,489,8.6)
  standard(-1951,542,10,'oak')

  // Narrow roadside enclosures 54 and 55. The long east and west
  // sides are already in the extracted field lines.
  field('54','pasture',[[-1749,233],[-1696,238],[-1699,284],[-1704,347],[-1756,342]])
  field('55','hay',[[-1696,238],[-1670,240],[-1677,350],[-1704,347],[-1699,284]])
  rail([[-1696,244],[-1699,284],[-1704,347]])
  hedge([[-1816,455],[-1787,444],[-1754,436],[-1730,425],[-1695,425],
    [-1685,426],[-1642,459],[-1610,481],[-1550,514]],.96,'laid',-1)
  pollard(-1825,458,5.8)
  pollard(-1810,502,6.6)

  // Keep the flood meadow open. Short groups at the elbows of the
  // backwater around 78, then below the confluence opposite 75. Only
  // the inside of the loop is allowed to go to rush and long grass.
  field('78','hay',[[-1940,310],[-1916,310],[-1910,342],[-1863,393],
    [-1827,459],[-1807,507],[-1829,549],[-1839,557],[-1884,496],[-1935,422]])
  field('78-loop','marsh',[[-1815,569],[-1747,557],[-1735,580],
    [-1761,641],[-1787,663],[-1816,588]])
  field('77','pasture',[[-1965,458],[-1949,454],[-1906,518],[-1829,596],
    [-1804,660],[-1820,676],[-1853,639],[-1907,559],[-1958,518],[-1984,474]])
  field('75','pasture',[[-1873,648],[-1831,690],[-1852,711],[-1864,674]])
  for(const [a,b,h] of [[-1831,548,6.5],[-1826,560,5.7],[-1808,568,6],
    [-1747,557,5.1],[-1737,580,6.3],[-1744,602,5.5],[-1762,645,6.6],
    [-1784,658,5.4],[-1800,672,6.2],[-1789,685,5.6],[-1710,778,7],
    [-1675,798,5.2],[-1612,869,6.3]])pollard(a,b,h)

  // A taller bank tree above the junction, younger poles sheltered
  // behind the stools. The footpath holds the dry side of the drain.
  standard(-1825,565,9.2,'alder')
  standard(-1828,568,4.1,'hazel')
  standard(-1802,667,8.7,'willow')
  standard(-1798,667,4.9,'alder')
  standard(-1854,714,8.6,'ash')
  standard(-1858,717,3.4,'blackthorn')
}
