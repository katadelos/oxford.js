"""Resolve a workshop request before starting Chromium. Only production builders run."""

from collections import Counter
from contextlib import closing, contextmanager
import json
import os
import re
import sqlite3

from oxquery import extent
from oxsession import Session, lock
from oxauthor import current_survey
from oxregister import Registry, recorded_plot, source, validate

# An entry names a module, its public builder and optionally the plot ID list
# accepted by that builder (or "ground" for unrotated sites). A fourth
# field draws shared structures such as the High Street portals.
PLOTS = {}
NEAR = {}


def plots(path, fn, street, numbers, neighbours="", *, ground=False):
    unit = (path, fn, "ground") if ground else (path, fn)
    NEAR[fn] = neighbours.split()
    for number in numbers.split():
        key = street + "/" + number
        if key in PLOTS:
            raise ValueError("Duplicate workshop ID " + key)
        PLOTS[key] = unit


# A malformed chapel light must not block a section of the gate oriel.
plots("colleges/manchesterGate", "manchesterGate", "manchester", "gate vestibule professors")
plots("colleges/manchesterChapel", "manchesterChapel", "manchester", "chapel vestry")
plots("colleges/manchesterLibrary", "manchesterLibrary", "manchester", "library corridor stair")
plots("colleges/manchesterWest", "manchesterWest", "manchester", "kitchen boiler yard-store garden-house")
plots("colleges/manchester", "manchesterGrounds", "manchester", "garden-arch yard-arch")

plots("districts/east/cowleyNorth", "pembrokePairs", "cowley-road", "101-103 105-107 109 111-113 115-117", "princesSchool")
plots("districts/east/cowleyNorth", "princesSchool", "cowley-road", "princes-school", "pembrokePairs")
plots("districts/east/cowleyShops", "cowleyShops", "cowley-road",
      "94-100 102-104 108-116 118-126 128 130-134 136 138-142 144-150 152 154-158 160 162 "
      "164-166 168-170 172 174-180 182-184 186-188 119 121-123 125-129 131-137 139-143 145 147-151 153-157 159-161")
plots("districts/east/wesleyHall", "wesleyHall", "cowley-road", "wesley-hall")
plots("districts/west/osneyBridgeStreet", "bridgeCottages", "osney/bridge", "south-pairs north-row")
plots("districts/west/osneyWest", "westTerraces", "osney", "swan west/1885 west/stone west/tall west/lane")
plots("university/ruralEconomy", "ruralEconomy", "parks-road", "rural-economy rural-south rural-north rural-link")
plots("university/museumLabs", "museumLabs", "university-museum", "science-library")
plots("university/universityMuseum", "universityMuseum", "university-museum", "west north south pitt-rivers anatomy")
plots("university/danbyGate", "danbyGate", "botanic", "danby", "botanicRanges")
plots("university/botanicRanges", "botanicRanges", "botanic", "east west lodge cottage service", "botanicHouses")
plots("university/botanicRanges", "botanicHouses", "botanic", "north lodge-glass palm river link cross long south", "botanicRanges")
BROAD = "districts/broad/"
CENTRAL = "districts/central/"
plots(CENTRAL+"townHall", "townHall", "town-hall",
      "civic library judge arcade barrister police main chamber stair foyer-roof council-stair jury "
      "sessions drill witness yard store", "savingsBank blueBoarCorner upperShops")
plots(CENTRAL+"aldatesCivic", "savingsBank", "aldates", "shutters savings-bank", "townHall")
plots(CENTRAL+"aldatesCivic", "postOffice", "aldates", "post-office sorting-office post-shop",
      "upperShops newInnFront")
plots(CENTRAL+"aldatesShops", "upperShops", "aldates",
      "carfax-1 carfax-2 carfax-3 carfax-4 carfax-5 carfax-6 carfax-7 clock-house carfax-8 "
      "between old-tom south-shop",
      "townHall savingsBank newInnFront postOffice")
plots(CENTRAL+"aldatesShops", "blueBoarCorner", "aldates", "unicorn bull yard link", "townHall")
plots(CENTRAL+"lowerAldates", "lowerAldates", "lower-aldates", "old-anchor anchor-river harris dolphin")
plots(CENTRAL+"newInnOffice", "newInnOffice", "new-inn-yard",
      "office loft-link west-store east-store inn-return north-rooms north-west north-east "
      "back-west back-east roof-shop back-store", "newInnStables")
plots(CENTRAL+"newInnFront", "newInnFront", "new-inn-yard", "107 108", "newInnStables")
plots(CENTRAL+"newInnYard", "newInnStables", "new-inn-yard", "stables")
plots("districts/west/mill", "parkEnd", "park-end",
      "railway-hotel railway-wing rewley-house railway-tap north-82 north-88.7 north-94.1 north-99.3 north-104 "
      "north-109.6 north-116.8 north-122.5 north-127.2 north-133 north-138.2 north-143")
plots("districts/west/parkEndSouth", "parkEndSouth", "park-end", "cooper cooper-loft cooper-return cooper-boiling victoria-east victoria-west castle-hotel depository hollybush")
plots("districts/west/thomas", "thomasFronts", "st-thomas", "convent", "chequersRow")
plots("districts/west/thomas", "chequersRow", "st-thomas", "chequers west-pair court east woodbine", "thomasFronts")
plots("districts/west/bulstake", "earlStreet", "earl-street",
      "west-diaper west-plain west-stone west-double west-corbel west-red west-gauged "
      "east-stock east-pair east-red east-round east-single east-pointed east-double east-blue")
plots("districts/west/southWorks", "gasSheds", "gasworks", "spur east south west")
plots("districts/west/holyTrinity", "holyTrinity", "st-ebbes", "trinity-nave trinity-north trinity-south")
plots("districts/west/ebbes", "ebbes", "st-ebbes", "jolly-bargeman row-149-823-0 works-122-819")
plots(CENTRAL+"parish", "parishFront", "aldates-parish",
      "north south chancel nave west porch tower corner pembroke-1 pembroke-2 pembroke-3 "
      "pembroke-4 pembroke-5 pembroke-6 pembroke-7 pembroke-8 pembroke-9")
plots("districts/west/friars", "friars", "blackfriars", "isis-south wharf-house chapel")
plots(CENTRAL+"towerHill", "towerHill", "tower-hill", "palace palace-shop school playground clark brewer-1 brewer-2 malt")
plots("districts/west/abingdon", "abingdon", "grandpont", "house salter-west")
plots("districts/west/grandpont", "grandpont", "grandpont", "marlborough-208 st-matthew brook-shed-1 white-house-stand")
plots("districts/west/hinksey", "hinksey", "grandpont", "estate-55-79-1")
plots("colleges/pembroke", "pembroke", "pembroke",
      "gate square-west square-east old-east old-south crossing hall broadgates north-east west chapel",
      "towerHill parishFront")
plots(CENTRAL+"aldatesApproach", "aldatesApproach", "aldates-approach",
      "82 83 84 85 88 89 90 91 92-93 jobmaster almshouses stores dragon inn-yard stables dining saddler "
      "arch chemist wheatsheaf house corner shops pembroke-1 pembroke-2 pembroke-3 pembroke-4")
plots(CENTRAL+"follyBridge", "follyBridge", "folly-bridge", "isis backwater", "follyIsland")
plots(CENTRAL+"follyIsland", "follyIsland", "folly-bridge", "castle shirley pair salters wharf cottage hut office")
plots(CENTRAL+"hall", "marketHall", "covered-market", "hall",
      "marketStalls marketCorners marketRoofs marketFront marketSouth marketClock marketZero")
plots(CENTRAL+"marketZero", "marketZero", "covered-market", "zero", "marketHall")
plots(CENTRAL+"marketFront", "marketFront", "covered-market", "front", "marketHall marketRoofs")
plots(CENTRAL+"marketStalls", "marketStalls", "covered-market", "stalls", "marketCorners marketHall marketRoofs")
plots(CENTRAL+"marketRoof", "marketRoofs", "covered-market", "roofs", "marketHall marketFront marketClock")
plots(CENTRAL+"marketSouth", "marketSouth", "covered-market", "south", "marketHall marketCorners")
plots(CENTRAL+"marketCorner", "marketCorners", "covered-market", "corners", "marketStalls marketRoofs")
plots(CENTRAL+"marketClock", "marketClock", "covered-market", "clock", "marketHall marketRoofs")
plots(BROAD+"broadWest", "broadWest", "broad-street", "1 2 3 4-5 6 7-8", "broadCoxeter")
plots(BROAD+"broadCoxeter", "broadCoxeter", "broad-street", "9-10 11 12 13", "broadWest broadEast balliol")
plots(BROAD+"broadEast", "broadEast", "broad-street", "14 15 16 17 18 19-20 21 22", "broadCoxeter broadTurl turl balliol")
plots(BROAD+"broadTurl", "broadTurl", "broad-street", "23 24-25", "broadEast turl broadSankey")
plots(BROAD+"broadSankey", "broadSankey", "broad-street", "26 27", "broadTurl turl exeterBroad")
plots("university/oldAsh", "oldAsh", "university", "old-ashmolean", "exeterBroad theatreScreen sheldonianExterior blackwells")
plots("university/sheldonian", "sheldonianExterior", "university", "sheldonian", "theatreScreen clarendon oldAsh")
plots("districts/radcliffe/clarendon", "clarendon", "broad-street", "clarendon", "theatreScreen sheldonianExterior theatreHouses")
plots("districts/radcliffe/theatreScreen", "theatreScreen", "broad-street", "theatre-screen", "oldAsh sheldonianExterior clarendon theatreHouses")
plots(BROAD+"theatreHouses", "theatreHouses", "broad-street", "35 36 37 38 39-41 42 43 44 45 46 47 "
      "38/range acland/gable acland/study acland/library acland/north 43/gable 43/washhouse 45/return 45/chambers 47/cottage",
      "blackwells theatreScreen clarendon parksHouses")
plots(BROAD+"parksHouses", "parksHouses", "parks-road",
      "2 3 4 4/cottage tall-house lane-house south-pair north-pair yard-wing",
      "theatreHouses clarendon indianInstitute")
plots(BROAD+"holywellPress", "holywellPress", "broad-street", "29 30", "indianInstitute clarendon")
plots(BROAD+"indianInstitute", "indianInstitute", "broad-street", "indian-institute", "clarendon theatreHouses holywellPress")
plots(BROAD+"blissCourt", "blissYard", "broad-street", "bliss-yard bliss-shop-back bliss-rooms", "blackwells theatreHouses")
plots(BROAD+"blackwells", "blackwells", "broad-street", "48-49 50-51 52", "kettellHall exeterBroad oldAsh theatreHouses blissYard")
plots(BROAD+"kettellHall", "kettellHall", "broad-street", "53 54 54-wing", "blackwells trinityCottages broadGate exeterBroad")
plots(BROAD+"balliolCabStand", "balliolCabStand", "broad-street", "balliol-cab-stand", "balliol broadEast")
plots("colleges/mertonChapel", "mertonChapel", "merton", "chapel", "mertonFront mobQuad")
plots("colleges/mertonGrove", "mertonGrove", "merton", "grove grove-north grove-south")
plots("colleges/merton", "mertonFront", "merton", "front screens hall stairs east lodge chambers alban-west alban-east alban-return alban-wing", "mobQuad mertonFellows mertonChapel")
plots("colleges/mertonMob", "mobQuad", "merton", "mob mob-west mob-north mob-east treasury patey mob-service mob-return", "mertonFront mertonFellows mertonChapel")
plots("colleges/merton", "mertonFellows", "merton", "fellows fellows-west fellows-sw fellows-se fellows-east fellows-return fellows-street", "mertonFront mobQuad")
plots("colleges/orielGate", "orielGate", "oriel", "west-north gate west-south", "orielCourts")
plots("colleges/orielHall", "orielHall", "oriel", "hall chapel", "orielCourts orielService")
plots("colleges/orielLibrary", "orielLibrary", "oriel", "second-west second-east library", "orielCourts orielService")
plots("colleges/orielCourts", "orielCourts", "oriel", "south north staircase", "orielGate orielHall orielLibrary")
plots("colleges/orielService", "orielService", "oriel",
      "kitchen scullery lane lodge garden yard buttery wing", "orielHall orielLibrary")
plots("colleges/universityHigh", "universityHigh", "university-college",
      "great-west great-gate great-east radcliffe-west radcliffe-gate radcliffe-east",
      "universityCourts universityWest universityHall", ground=True)
plots("colleges/universityWest", "universityWest", "university-college",
      "shelley link library service memorial stair", "universityHigh universityCourts universityHall", ground=True)
plots("colleges/universityHall", "universityHall", "university-college",
      "hall chapel hall-porch hall-link", "universityCourts universityHigh universityWest", ground=True)
plots("colleges/universityCourts", "universityCourts", "university-college",
      "west-return great-return east-return annexe garden",
      "universityHigh universityHall universityWest", ground=True)
plots("colleges/mansfieldTower", "mansfieldTower", "mansfield", "tower",
      "mansfieldNorth mansfieldChapel mansfieldLibrary", ground=True)
plots("colleges/mansfieldNorth", "mansfieldNorth", "mansfield", "west east",
      "mansfieldTower mansfieldChapel mansfieldLibrary", ground=True)
plots("colleges/mansfieldChapel", "mansfieldChapel", "mansfield", "chapel",
      "mansfieldNorth mansfieldTower", ground=True)
plots("colleges/mansfieldLibrary", "mansfieldLibrary", "mansfield", "library lodgings",
      "mansfieldNorth mansfieldTower", ground=True)
plots("colleges/mansfieldGrounds", "mansfieldGrounds", "mansfield", "lodge yard shed",
      "mansfieldChapel", ground=True)
plots("colleges/stJohns", "stJohns", "st-johns",
      "front/north-west front/gate front/south-west front/south chapel hall screens "
      "canterbury/west canterbury/east canterbury/north canterbury/south canterbury/wing "
      "north/scott north/gate north/7 north/8 north/east north/lodging north/kitchens "
      "north/service north/stable north/shop-yard north/court north/yard north/link north/return")
plots("colleges/balliol", "balliol", "balliol",
      "waterhouse/west-range waterhouse/east-range waterhouse/east-wing waterhouse/gate-tower "
      "fisher-south fisher-west bristol lodgings salvin/gate salvin/gate-south salvin/south salvin/north north-house "
      "kitchens lodgings-court garden-court hall-stair garden-east "
      "library old-library old-hall butterfield/chapel waterhouse/dining-hall", "balliolCabStand broadCoxeter broadEast")
plots("colleges/tomQuad", "quadChambers", "christ-church/tom-quad", "north-west south-west north buttery east", "tomTower")
plots("colleges/tomQuad", "greatHall", "christ-church", "great-hall hall-link", "quadChambers")
plots("colleges/tomQuad", "killcanon", "christ-church", "killcanon", "quadChambers")
plots("colleges/tomQuad", "bodleyTower", "christ-church", "bodley-tower", "greatHall quadChambers")
plots("colleges/tomQuad", "tomPavilions", "christ-church/st-aldate", "north-pavilion north-oriel south-pavilion south-return", "tomStreet")
plots("colleges/tomTower", "tomTower", "christ-church", "tom-tower", "tomStreet")
plots("colleges/houseCathedral", "cathedralRanges", "christ-church/cathedral",
      "nave choir latin-chapel lady-chapel south-aisle north-aisle south-choir-aisle north-choir-aisle "
      "transept transept-aisle slype crossing chapter-house cloister-north cloister-east cloister-south refectory south-lodgings")
plots("colleges/houseCourts", "peckwater", "christ-church/peckwater", "north west east")
plots("colleges/houseCourts", "libraryCourt", "christ-church", "library", "peckwater")
plots("colleges/houseCourts", "canterburyCourt", "christ-church/canterbury", "north south gate-north gate-south gate", "libraryCourt")
plots("landscape/meadow", "barn", "meadow-yard", "barn")
plots("colleges/meadowBuilding", "serviceCourt", "meadow-yard",
      "516-686 521.8-698 413-574 425-572 443-585 433-604 427-625 444.1-627.92 456-611 474.8-605 "
      "kitchen--12.4 kitchen-0.18 kitchen-12.37")
plots("colleges/meadowBuilding", "meadowRanges", "christ-church/meadow", "west east gate")
plots("colleges/houseOriel", "meadowOriel", "christ-church/meadow", "oriel")
plots("colleges/tomStreet", "tomStreet", "christ-church/st-aldate", "north south")
plots("colleges/exeterBroad", "exeterBroad", "exeter/broad", "west gate east", "broadSankey kettellHall blackwells")
plots("colleges/exeter", "exeter", "exeter/turl", "north gate south", "jesus turl lincolnTurl")
plots("colleges/jesus", "jesus", "jesus", "turl chapel", "shipSouth exeter lincolnTurl turl")
plots("colleges/lincolnTurl", "lincolnTurl", "lincoln", "front-north gate front-south chapel-west",
      "exeter jesus hedderly maidenhead")
plots("colleges/trinityGate", "broadGate", "trinity", "broad-gate", "trinityCottages kettellHall")
plots("colleges/trinityCottages", "trinityCottages", "trinity", "55 56-57 58 lodge-wing", "broadGate kettellHall")
plots(CENTRAL+"shipNorth", "shipRow", "ship-street", "1-2 3 4 5 6 8 9 10 11 12 13 14-15 16", "turl shipSouth northEnd")
plots(CENTRAL+"shipNorth", "turl", "turl-street", "16 17-19", "shipRow broadTurl broadEast broadSankey")
PLOTS["ship-street/turl-wing"] = PLOTS["turl-street/16"]
plots(CENTRAL+"shipSouth", "shipSouth", "ship-street",
      "st-michaels-mansions england-east england-gate england-west", "shipRow jesus northEnd")
plots(CENTRAL+"northgate", "northEnd", "ship-street", "return", "shipRow shipSouth")
plots(CENTRAL+"turlShops", "southern", "turl-street", "2 3 4 5", "ducker")
plots(CENTRAL+"turlShops", "ducker", "turl-street", "6", "southern maidenhead")
plots(CENTRAL+"turlShops", "maidenhead", "turl-street", "8 10", "ducker hedderly lincolnTurl")
plots(CENTRAL+"turlShops", "hedderly", "turl-street", "13 14", "maidenhead lincolnTurl")
plots("colleges/magdalenCloister", "magdalenChapel", "magdalen", "chapel", "magdalenChoir magdalenMuniment")
plots("colleges/magdalenCloister", "magdalenMuniment", "magdalen", "muniment", "magdalenChapel")
plots("colleges/magdalenCloister", "magdalenChoir", "magdalen", "choir-hall", "magdalenChapel")
plots("colleges/magdalenCloister", "magdalenQuad", "magdalen", "cloister", "magdalenChapel magdalenChoir magdalenMuniment")
plots("colleges/magdalenCollege", "magdalenNewBuilding", "magdalen", "new-building")
plots("colleges/magdalenCollege", "magdalenRiverside", "magdalen", "riverside")
plots("colleges/magdalenLodgings", "magdalenLodgings", "magdalen", "lodgings grammar-hall")
plots("colleges/magdalenEastGate", "magdalenEastGate", "magdalen", "st-swithuns/east-gate",
      "magdalenStreet magdalenLodgings")
plots("colleges/magdalenStreet", "magdalenStreet", "magdalen",
      "high-street/west high-street/east great-tower bodley-garner-gate st-swithuns/south "
      "st-swithuns/south-west st-swithuns/north-west st-swithuns/north st-swithuns/gate", ground=True)
plots("colleges/rhodes", "rhodes", "high-street/95-101",
      "east west gate oriel-street magpie-lane hall-west hall-east hall-south")
plots("university/ruskin", "delegacy", "high-street", "74-76", "examinationSchools")
plots("districts/radcliffe/radcliffeMary", "radcliffeMary", "st-mary",
      "nave chancel south-aisle north-aisle adam-de-brome congregation-house court-west vestry south-porch tower "
      "square-west square-east catte catte-south west-wall passage high-west high-centre high-east square-gate high-gate east-gate")
plots("districts/north/beaumont", "beaumont", "beaumont",
      " ".join(f"{side}-{n}" for side in ("nw", "sw") for n in range(1, 11)), "beaumontNorthEast beaumontEast")
plots("districts/north/beaumont", "beaumontNorthEast", "beaumont",
      "ne-1 ne-2 ne-3 ne-4", "beaumont beaumontEast stJohn")
plots("districts/north/beaumontEast", "beaumontEast", "beaumont",
      " ".join(f"se-{n}" for n in range(1, 12)), "beaumont beaumontNorthEast randolph")
plots("districts/north/randolph", "randolph", "north",
      "randolph randolph/shops-1 randolph/shops-2 randolph/shops-3 randolph/shops-4 randolph/coach randolph/service",
      "beaumontEast martyrsMemorial")
plots("districts/north/martyrsMemorial", "martyrsMemorial", "north", "martyrs-memorial", "randolph")
plots("districts/north/stJohnStreet", "stJohn", "st-john-street",
      " ".join(f"{side}-{n}" for side, a, b in (("east", 2, 33), ("west", 28, 33), ("west", 35, 63))
               for n in range(a, b+1)), "beaumont beaumontNorthEast")
plots("districts/north/blenheimPalace", "blenheimPalace", "blenheim",
      "palace tower-ne tower-nw tower-se tower-sw wing-east wing-west quadrant-east quadrant-west "
      "colonnade-east colonnade-west", "blenheimCourts")
plots("districts/north/blenheimCourts", "blenheimCourts", "blenheim",
      "courts-east-gate courts-west-gate courts-cistern courts-orangery courts-kitchen "
      "courts-east-north-flank courts-east-north-return courts-east-south-flank courts-east-south-return "
      "courts-west-north-flank courts-west-north-return courts-west-south-flank courts-west-south-return "
      "courts-cistern-north courts-cistern-south courts-stalls courts-stalls-west courts-stables courts-stables-west",
      "blenheimPalace")
plots("colleges/hertfordBridge", "hertfordBridge", "hertford", "bridge",
      "hertfordWest hertfordNorth radcliffeHertford", ground=True)
plots("colleges/hertfordNorth", "hertfordNorth", "hertford", "new-lane new-broad new-east",
      "hertfordBridge hertfordWest radcliffeHertford", ground=True)
plots("colleges/hertfordWest", "hertfordWest", "hertford", "catte-corner catte-gate catte-south",
      "hertfordBridge hertfordNorth radcliffeHertford", ground=True)
plots("colleges/radcliffeHertford", "radcliffeHertford", "hertford", "jackson-lane jackson-court old-hall hart-hall cottage library chapel",
      "hertfordWest hertfordNorth hertfordBridge", ground=True)
plots("colleges/allSoulsTowers", "allSoulsTowers", "all-souls", "towers",
      "allSoulsChapel allSoulsFront allSoulsScreen allSoulsEast wardensLodgings", ground=True)
plots("colleges/allSoulsChapel", "allSoulsChapel", "all-souls", "chapel codrington",
      "allSoulsTowers allSoulsFront allSoulsScreen allSoulsEast wardensLodgings", ground=True)
plots("colleges/allSoulsFront", "allSoulsFront", "all-souls", "high-gate high-west high-east catte east-range",
      "allSoulsTowers allSoulsChapel allSoulsScreen allSoulsEast wardensLodgings", ground=True)
plots("colleges/allSoulsScreen", "allSoulsScreen", "all-souls", "screen",
      "allSoulsTowers allSoulsChapel allSoulsFront allSoulsEast wardensLodgings", ground=True)
plots("colleges/allSoulsEast", "allSoulsEast", "all-souls", "hall-return kitchen garden-east garden-north garden-south garden-lodge garden-return",
      "allSoulsTowers allSoulsChapel allSoulsFront allSoulsScreen wardensLodgings", ground=True)
NORTH = "districts/north"
plots(NORTH+"/beaumontEast", "beaumontEast", "beaumont-wing", "1 2 3 4 5 6",
      "beaumont beaumontNorthEast randolph")
plots(NORTH+"/magdalenShops", "magdalenShops", "magdalen-shops",
      "elliston bazaar emberlin taphouse high-yard middle-yard lime-yard east-yard", "friarsEntry")
plots(NORTH+"/clarendonEnds", "woodstockCorner", "woodstock-road", "1 3", "gilesWest")
plots(NORTH+"/clarendonEnds", "waltonReturn", "walton-street", "123-126")
plots(NORTH+"/clarendonEnds", "instrumentShop", "little-clarendon", "acutt")
plots(NORTH+"/clarendonSouth", "clarendonSouth", "little-clarendon", "33-34 35-39 40-43 coachworks yard square-return scullery-0 scullery-1 scullery-2",
      "instrumentShop gilesWest")
plots(NORTH+"/clarendonNorth", "clarendonNorth", "little-clarendon",
      "1-2 3 4 5 6 7 8 9 10 11-12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 "
      "1-2/wing 3/wing 4/wing 5/wing 7/wing 8/wing 10/wing 11-12/wing 13/wing 16/wing 18/wing "
      "23/wing 25/wing 26/wing 27/wing",
      "woodstockCorner waltonReturn")
plots(NORTH+"/museumRoad", "museumStreet", "parks-road", "marcons 9")
plots(NORTH+"/gilesWest", "gilesWest", "st-giles",
      "31 32 33 33a 34 35 36 37 37a 38-39 39a 40 41 42 43 44 45-46 49 50 51 52 53-54 55 56")
plots(NORTH+"/gilesSouth", "gilesSouth", "st-giles", "57 58-59 60 61 62 63 64 65 66 67 68 69 70 71 72 73")
plots(NORTH+"/gilesEast", "gilesEast", "st-giles/east", "2-4 11 12 13 14 15 16 17-19 20 21 21-wing 22-23 24-26 27 28-29 30")
plots(NORTH+"/gilesChurch", "gilesChurch", "st-giles/church", "nave south-aisle north-aisle chancel south-chapel tower")
plots(NORTH+"/gilesChurch", "gilesChurch", "st-giles/woodstock", "1 2 3 4")
plots("union/unionChamber", "unionChamber", "union", "chamber", "unionLibrary unionStreet unionCourts")
plots("union/unionLibrary", "unionLibrary", "union", "old-library", "unionChamber writingRoom")
plots("union/writingRoom", "writingRoom", "union", "writing-room frewin-entry", "unionLibrary unionCourts")
plots("union/unionCourts", "unionCourts", "union/courts",
      "scullery kitchen stalls stable north-traps south-traps cycle-works cutting-room cross-range "
      "lean-to north-store mews residence office-back stairs bottle-wash auction wine-store",
      "unionStreet writingRoom frewinSouth hallStreet")
plots("union/michaelsNorth", "michaelsNorth", "st-michaels/north",
      "34-36 west-dormer west-shop west-entry 26 west-narrow west-lodgings 24 22 20 chapel "
      "east-return yard 10 8 4-6", "unionStreet wesleyMemorial")
plots("union/hanningtonHall", "hanningtonHall", "new-inn-hall", "hannington-hall", "stPeterBailey hallStreet")
plots("union/unionStreet", "unionStreet", "st-michaels/south",
      "21 19 17 15 13-way 11 9-west 9-east 9-screen 9-lodge 5 3 1 cart",
      "michaelsNorth unionChamber unionCourts")
plots("union/wesleyMemorial", "wesleyMemorial", "st-michaels", "wesley", "innNorth unionStreet hallStreet")
plots("union/hallStreet", "hallStreet", "new-inn-hall",
      "lodgings-1 lodgings-2 lodgings-3 coach white-house frewin-pair frewin-gate 32-34 22 24",
      "unionStreet unionCourts wesleyMemorial wyaston stPeterBailey")
plots("union/hallStreet", "schoolNeighbours", "new-inn-hall",
      "school-north school-south school-lodgings workshop-end yard-pair")
plots(CENTRAL+"innNorth", "innNorth", "new-inn-hall",
      "school school-door reform-club mews shed mews-end side court", "wesleyMemorial michaelsNorth")
plots(CENTRAL+"innEast", "innEast", "new-inn-hall",
      "frewin-yard tool-shed workroom stone-store east-row 20 shoe-corner shoe-yard shoe-wing", "hallStreet unionWest")
plots("union/unionWest", "unionWest", "new-inn-hall", "central-girls linton-school", "innEast")
plots(CENTRAL+"innBacks", "innBacks", "bulwarks",
      "school return-wing classroom wing shed store", "stPeterBailey hanningtonHall")
plots("union/stPeterBailey", "stPeterBailey", "new-inn-hall-street", "st-peter-le-bailey", "wyaston hallStreet")
plots("union/wyaston", "wyaston", "new-inn-hall-street", "wyaston", "stPeterBailey hallStreet wesleyMemorial")
plots("colleges/frewinSouth", "frewinSouth", "clarendon",
      "stair lodge waiting robing garden garden-rear assembly west north over-drive west-return shoe-west shoe-east",
      "unionCourts")
UNITS = {unit[1]: unit for unit in PLOTS.values()}
UNITS["wardensLodgings"] = ("districts/central/highNorthFronts", "wardensLodgings")
UNITS["examinationSchools"] = ("university/highSouthSchools", "examinationSchools", "ground")


def entries(directory, names):
    return [(directory + "/" + name, name) for name in names.split()]


def builders(module, names):
    return [(module, name) for name in names.split()]


# Districts containing generated or data-driven IDs. Use the survey call
# stack as a lookup hint for individual units. Never replay the survey here.
HIGH_ROW = (CENTRAL+"high", "high", "highIds", "other")
HIGH = [
    (CENTRAL+"highBrasenose", "highBrasenose", "highBrasenoseIds"),
    HIGH_ROW,
    (CENTRAL+"highNorthFronts", "northShops", "northShopIds"),
    (CENTRAL+"highNorthFronts", "wardensLodgings"),
    *builders(CENTRAL+"highSouth", "kingEdward westShops cooper eastShops"),
    (CENTRAL+"allSaints", "allSaints"),
    ("colleges/radcliffeColleges", "radcliffeColleges", "ground"),
    ("districts/radcliffe/radcliffeMary", "radcliffeMary"),
    ("colleges/highSouthUniversity", "universityCollege", "ground"),
    UNITS["examinationSchools"], UNITS["delegacy"],
    ("colleges/queensCollege", "queensCollege", "ground"),
    ("colleges/magdalenStreet", "magdalenStreet", "ground"),
]
GROUPS = [
    (r"^alfred/", builders(NORTH+"/alfred", "alfred")),
    (r"^walton-east/", builders(NORTH+"/stJohnStreet", "walton")),
    (r"^beaumont-buildings/", builders(NORTH+"/stJohnStreet", "beaumontBuildings")),
    (r"^clarendon-institute/", builders(NORTH+"/stJohnStreet", "institute")),
    (r"^st-john-street/(coach|wing)-", builders(NORTH+"/stJohnStreet", "stJohnStreet")),
    (r"^wellington/", builders(NORTH+"/wellington", "wellington")),
    (r"^divinity-road/", [("districts/east/divinity", "divinity", "divinityPlots")]),
    (r"^old-schools/", entries("university", "oldSchools")),
    (r"^windmill/", builders("districts/east/newHeadingtonWindmill", "windmillHouses")),
    (r"^iffley-fields/", entries("districts/east", "iffleyNurseryStreets")),
    (r"^osney/north/", entries("districts/west", "osneyNorthTerraces")),
    (r"^botley-village/", entries("districts/west", "botleyVillage")),
    (r"^(walton-street|walton-back)/", entries("districts/west", "jerichoWalton")),
    # These two receive northOxfordSteps' world workshop for trees.
    (r"^kingston/", [(NORTH+"/kingston", "kingston", "world")]),
    (r"^summertown/(?:beech-croft|marston-ferry|staverton|lathbury|moreton)/",
     [(NORTH+"/summertownSouth", "summertownSouth", "world")]),
    (r"^oxford-castle/", entries("districts/west", "castle")),
    (r"^castle-mill/", builders("districts/west/castleMill", "fisherRow")),
    (r"^county-hall/", builders("districts/west/countyHall", "millQuarter")),
    (r"^castle-street/", entries("districts/west", "castleStreet")),
    (r"^new-road/", entries("districts/west", "newRoad")),
    (r"^canal-wharf/office$", builders("districts/west/worcester", "worcester")),
    (r"^canal-wharf/", builders("districts/west/canalWharf", "wharf")),
    (r"^tidmarsh/", entries("districts/west", "tidmarsh")),
    (r"^hythe/", entries("districts/west", "hythe")),
    (r"^gwr-station/", builders("districts/west/railStation", "gwrStation")),
    (r"^rewley/", entries("districts/west", "rewley")),
    (r"^lion-brewery/", entries("districts/west", "lion")),
    (r"^paradise/", entries("districts/west", "paradise")),
    (r"^paradise-square/", entries("districts/west", "paradiseSquare")),
    (r"^church-south/", entries("districts/west", "churchSouth")),
    (r"^ashmolean/", [("university/ashmolean", "ashmolean")]),
    (r"^trinity/", [("colleges/trinity", "trinity")]),
    (r"^lincoln/", [("colleges/lincoln", "lincoln")]),
    (r"^corpus-christi/", [("colleges/corpusChristi", "corpusChristi")]),
    (r"^new-college/", [("colleges/newCollege", "newCollege", "ground")]),
    (r"^keble/", [("colleges/keble", "keble")]),
    (r"^wadham/", [("colleges/wadham", "wadham")]),
    (r"^worcester-college/", [("colleges/worcesterCollege", "worcesterCollege")]),
    (r"^somerville/", [("colleges/somerville", "somerville")]),
    (r"^lady-margaret/", [("colleges/ladyMargaret", "ladyMargaret")]),
    (r"^st-hughs/", [("colleges/stHughs", "stHughs")]),
    (r"^st-hildas/", [("colleges/stHildas", "stHildas")]),
    (r"^(high-street|all-souls|brasenose|st-mary|university-college|magdalen|queens)/", HIGH),
    (r"^st-peter-east/", [("colleges/stPeterEast", "stPeter", "ground")]),
    (r"^st-edmund-hall/", [(CENTRAL+"highNorth", "stEdmund", "ground")]),
    (r"^carfax/", builders(CENTRAL+"carfax", "carfax")),
    (r"^(cornmarket|queen-street)/", [
        *builders(CENTRAL+"queen", "queenCarfax queenWest queenShops queenBrewery queenFork queenEbbes"),
        *builders(CENTRAL+"northgate", "michael traders northEnd"),
        (CENTRAL+"cornmarketHead", "cornmarketHead", "headIds"),
        (CENTRAL+"marketYards", "goldenEntrance"),
        *builders(CENTRAL+"cornmarketWest", "ploughRow banks crownRow eastCorner"),
        ("colleges/frewinGate", "frewinGate"),
        (CENTRAL+"cornmarketEast", "cornmarketEast", "cornmarketEastIds"),
        HIGH_ROW,
    ]),
    (r"^st-michaels/yards/", builders("districts/george/georgeSE", "michaelsYards")),
    (r"^george/south-east/([13579]|[12][13579])$", builders("districts/george/georgeSE", "georgeSE")),
    (r"^george/south-east/", builders("districts/george/georgeSE", "southEastShops")),
    (r"^george/south-west/49-57$", builders("districts/george/georgeSW", "southWestShops")),
    (r"^george/south-west/", builders("districts/george/georgeSW", "georgeSW")),
    (r"^george/high-school/", builders("districts/george/georgeHighSchool", "georgeHighSchool")),
    (r"^george/mews/", builders("districts/george/georgeMews", "georgeMews")),
    (r"^(gloucester-green/|friars-entry/|red-lion/|george/|george-corn-exchange$|worcester-)", [
        *entries("districts/central", "greenFront greenRanges"),
        *entries(NORTH, "friarsEntry redLionFront redLionYards redLionSouth"),
        *builders("districts/george/georgeNorth", "marketShops brigade chapels theatreHouses theatre row dairy returns stGeorgesHall"),
        ("districts/west/worcester", "dispensary"),
    ]),
    (r"^jericho/", entries("districts/west", "jerichoCourts")),
    (r"^st-ebbes/", entries("districts/west", "ebbes")),
    (r"^blackfriars/", entries("districts/west", "friars")),
    (r"^lower-aldates/", entries("districts/central", "lowerAldates")),
    (r"^tower-hill/", entries("districts/central", "towerHill")),
    (r"^grandpont/", entries("districts/west", "abingdon grandpont hinksey")),
    (r"^wallingford/", entries("districts/south", "wallingfordHigh wallingfordCrowmarsh wallingfordUnion "
                               "wallingfordCastle wallingfordStation wallingfordWest wallingfordMarket "
                               "wallingfordRiver wallingfordSouth")),
    (r"^woodstock/hensington-", [(NORTH+"/blenheimPark", "hensingtonGate")]),
    (r"^woodstock/station-", [("rail/northStations", "woodstockStation")]),
    (r"^woodstock/", entries(NORTH, "woodstockHigh woodstockMarket woodstockSouth woodstockGas "
                             "woodstockNorth woodstockSchool woodstockCentre")),
    (r"^bampton/", entries("districts/west", "bampton")),
    (r"^aston/", entries("districts/west", "aston")),
    (r"^burford/", entries(NORTH, "burford burfordLanes burfordFarms")),
    (r"^minster-lovell/", entries(NORTH, "minsterLovell minsterFarm minsterChurch minsterHall charterville")),
    (r"^ducklington/", entries(NORTH, "ducklington duckWest")),
    (r"^witney-market/", entries(NORTH, "witneyMarket")),
    (r"^witney-high/", [*entries(NORTH, "witneyHigh"), (NORTH+"/witneyLowerWest", "lowerWest")]),
    (r"^witney-lower-east/", [(NORTH+"/witneyLowerEast", "lowerEast")]),
    (r"^witney-corner/", entries(NORTH, "witneyCorner")),
    (r"^witney-corn/", entries(NORTH, "witneyCorn")),
    (r"^witney/church-green-(28-38|police|school|21|23-25|south-of-fleece|south-of-wychwood|garden-house)", builders(NORTH+"/witneyGreenSouth", "witneyGreenSouth")),
    (r"^witney/church-green-", builders(NORTH+"/witneyGreenWest", "churchGreenWest")),
    (r"^witney-east/", builders(NORTH+"/witneyGreenEast", "witneyGreenEast southIsland")),
    (r"^witney/(bridge-|staple-hall)", [*entries(NORTH, "witneyBridge witneyApproaches"),
                                        *builders(NORTH+"/witneyStaple", "millNeighbours stapleHall")]),
    (r"^witney/st-mary/", builders(NORTH+"/witneyMary", "parishChurch")),
    (r"^witney/(butter-cross|town-hall|holloways|market-square-)", entries(NORTH, "witneyGreen")),
    (r"^witney/(old-rectory|rectory-|mount-)", entries(NORTH, "witneyPalace")),
    (r"^witney/(blanket-hall|millins-yard-)", builders(NORTH+"/witneyHall", "blanketHall engineHouse")),
    (r"^(witney-goods/|witney/(passenger-station|signal-box|down-shelter))", entries(NORTH, "witneyStation")),
    (r"^(witney(-mills)?|mill-street)/", entries(NORTH, "witneyMills witneyWestEnd westEndYards woodGreen witneyNewland")),
]


@contextmanager
def snapshot_index():
    """Share one local index across work open, stock cuts, coverage and cost.

    The survey writer replaces complete files. Hold the opened file across
    indexing so the recorded version belongs to the bytes actually read.
    Keep large model records separate from the frequently scanned envelopes.
    """
    snapshot = Session().snapshot
    if not current_survey():
        yield None, None
        return
    cache = snapshot.with_name("workshop.sqlite")
    with lock(cache.with_suffix(".lock")), snapshot.open("rb") as source, closing(sqlite3.connect(cache)) as db:
        version = os.fstat(source.fileno()).st_mtime_ns
        db.execute("CREATE TABLE IF NOT EXISTS snapshot (version INTEGER)")
        if db.execute("SELECT version FROM snapshot").fetchone() != (version,):
            with db:
                db.execute("DELETE FROM snapshot")
                db.execute("INSERT INTO snapshot VALUES (?)", (version,))
                db.execute("DROP TABLE IF EXISTS plots")
                db.execute("DROP TABLE IF EXISTS models")
                db.execute("CREATE TABLE plots (id TEXT PRIMARY KEY, west, north, east, south, outline, kinds)")
                db.execute("CREATE TABLE models (id TEXT PRIMARY KEY, model)")
                for model in json.load(source)["architecture"]:
                    key, outline = model["id"], model["outline"]
                    stock = Counter(o["kind"] for f in model["elevations"] for o in f["openings"] if o.get("leaf"))
                    try:
                        db.execute("INSERT INTO plots VALUES (?,?,?,?,?,?,?)",
                                   (key, *extent(outline), json.dumps(outline), json.dumps(stock)))
                        db.execute("INSERT INTO models VALUES (?,?)", (key, json.dumps(model, separators=(",", ":"))))
                    except sqlite3.IntegrityError as exc:
                        raise ValueError(f"Duplicate building ID {key} in the last survey") from exc
        yield db, version


def model_for(db, building):
    row = db.execute("SELECT model FROM models WHERE id=?", (building,)).fetchone()
    return json.loads(row[0]) if row else None


def surveyed(building, *, with_neighbours=True):
    if not building or not re.fullmatch(r"[\w-]+(?:/[\w-][\w.-]*)*", building):
        raise ValueError("Choose an authored building ID")
    with snapshot_index() as (db, version):
        model = model_for(db, building) if db is not None else None
        if model:
            if not with_neighbours:
                return dict(version=version, model=model)
            bounds = extent(model["outline"])
            sql = ("SELECT id FROM plots WHERE east>=?-3 AND south>=?-3 "
                   "AND west<=?+3 AND north<=?+3 AND id<>? ORDER BY rowid")
            neighbours = [k for k, in db.execute(sql, (*bounds, building))]
            return dict(version=version, model=model, neighbours=neighbours, bounds=bounds)

    # A stock cut needs only its host. Never take opening dimensions
    # from a stale city or pay to measure an unrelated neighbour.
    if not with_neighbours:
        saved = recorded_plot(building, touch=True)
        return dict(version=None, model=saved[1] if saved else Registry().locate(building))
    registry = Registry()
    model = registry.locate(building)
    neighbours = registry.neighbours(building, extent(model["outline"], 3))
    return dict(version=None, model=model, neighbours=neighbours, bounds=extent(model["outline"]))


def surroundings():
    with snapshot_index() as (db, _):
        if db is None:
            return {}
        return {key: json.loads(outline) for key, outline in db.execute("SELECT id,outline FROM plots")}


def resolve(building, context=False, session="registry", touch=True):
    if not context and (saved := recorded_plot(building, touch)):
        return dict(units=[saved[0]], context=False)
    registry = Registry(session, touch)
    model = registry.locate(building)
    owner = registry.owners[building]
    units = [owner]
    if not context:
        return dict(units=units, context=False)
    from oxneighbours import street_context
    explicit = [registry.by_name[n] for n in registry.near.get(owner[1], [])]
    registry.record(explicit)
    spatial, _, coverage, infill = street_context(registry, extent(model["outline"], 12), current_survey())
    return dict(units=registry.selection(units + sorted(spatial) + explicit), context=True,
                spatial=[u[0] for u in spatial], coverage=coverage, infill=infill)


def inventory(query=None):
    query = (query or "").lower()
    registry = Registry()
    stock = Counter()
    available, pending = set(), set()
    with snapshot_index() as (db, version):
        if db is not None:
            # Avoid replaying a whole district when the fresh survey already
            # recorded its owner. A prefix alone still needs a measured hit.
            sql = ("SELECT id,kinds,json_extract(model,'$.owner.frames') FROM plots "
                   "JOIN models USING(id) WHERE instr(lower(id),?)")
            for key, kinds, frames in db.execute(sql, (query,)):
                stock.update(json.loads(kinds))
                if registry.survey_owner(key, json.loads(frames) if frames else []):
                    available.add(key)
                else:
                    pending.add(key)
    if version is None:
        registry.record(registry.search(query))
        for key in registry.owners:
            if query in key.lower():
                available.add(key)
                model = registry.locate(key)
                stock.update(o["kind"] for f in model["elevations"] for o in f["openings"] if o.get("leaf"))
    else:
        registry.measure(pending)
        available.update(pending.intersection(registry.owners))
    return dict(buildings=sorted(available), count=len(available), survey=version is not None,
                stockOpenings=dict(stock), unsupported=sorted(pending.difference(available)))


def workshop_units():
    return sorted(set(PLOTS.values()) | {unit for _, units in GROUPS for unit in units})


def worker_scope(registry, units, coverage):
    if not os.environ.get("OXFORD_WORKER_JOB"):
        return
    from oxregister import dependencies
    inputs = dependencies(registry.modules, [source(u) for u in units])
    outside = sorted(k for k in registry.moved if k.startswith("src/") and k not in inputs)
    if outside:
        coverage["outsideBuilders"] = outside
    new = [list(u) for u in units if u[1] not in registry.modules[source(u)].get("baseSymbols", [u[1]])]
    if new:
        coverage["newBuilders"] = new


def street_units(bounds=None, *, building=None, session="registry", gap=3, touch=True):
    """Resolve by measured outlines in this scene, including generated IDs."""
    registry = Registry(session, touch)
    if building:
        model = registry.locate(building)
        bounds = extent(model["outline"])
    if bounds is None or len(bounds) != 4 or not all(bounds[i] < bounds[i+2] for i in (0, 1)):
        raise ValueError("Supply ordered street bounds or a building ID")
    window = [v+(-gap if i < 2 else gap) for i, v in enumerate(bounds)]
    from oxneighbours import street_context
    current = current_survey()
    units, hits, coverage, infill = street_context(registry, window, current)
    if not units and not infill:
        raise ValueError("No replayable workshop plots or obstacles in these bounds. Check the city survey.")
    worker_scope(registry, units, coverage)
    return dict(units=sorted(units, key=lambda u:u[:2]), context=True, ids=sorted(hits),
                bounds=bounds, surveyCurrent=current, coverage=coverage, infill=infill)


# The Schools' facade closures, changing floor datum and placed library
# frame belong to oldSchools. Replay those calls in situ, once per host.
SCHOOLS = ("university/oldSchools", "oldSchools")
CAMERA = ("districts/radcliffe/radcliffeCamera", "radcliffeCamera")
HOSTS = {
    ("university/fiveOrders", "fiveOrders"): SCHOOLS,
    ("university/divinitySchool", "divinitySchool"): SCHOOLS,
    ("university/dukeHumfrey", "dukeHumfrey"): SCHOOLS,
    ("districts/radcliffe/cameraRooms", "cameraRooms"): CAMERA,
}


def builder_frame(registry, builder):
    name, fn = source(builder), builder[1]
    if builder in (CAMERA, ("districts/radcliffe/radcliffeBroad", "radcliffeBroad"),
                   ("university/oldSchoolsCourt", "schoolWalks"),
                   ("university/oldSchoolsCourt", "schoolApproaches")):
        return "world"
    entry = registry.modules[name]["functions"].get(fn)
    if entry and entry[2] is None:
        return "none"
    registered = "ground" if entry and entry[2] == "ground" else "survey"
    for unit in registry.units.get(name, []):
        if unit[1] == fn and len(unit) >= 3:
            # A registered list of plot IDs is an optional filter. The city
            # calls the complete row without passing a workshop as the ID.
            if unit[2] not in ("ground", "world"):
                return "none"
            registered = unit[2]
    return registry.builders.get((name, fn), registered)


def production_units(builders, bounds, *, session="registry", touch=True, context=False, args=None, frame=None):
    """Select named exports in the active scene without requiring a plot ID or a survey."""
    if args is None:
        args = [[] for _ in builders]
    if not builders or len(args) != len(builders) or not all(isinstance(row, list) for row in args):
        raise ValueError("Supply one JSON argument array per --builder")
    if frame not in (None, "survey", "world", "ground", "none"):
        raise ValueError("Choose --frame survey, world, ground or none")
    json.dumps(args, allow_nan=False)
    registry = Registry(session, touch)
    if not (registry.city.root / "tools/oxproduction.js").is_file():
        raise ValueError("Sync this scene with ./oxford scene sync NAME --tools before using --builder")
    calls, units, targets = {}, [], []
    for spec, extra in zip(builders, args):
        match = re.fullmatch(r"(?:src/)?([\w-]+(?:/[\w-]+)*)(?:\.js)?:([\w$]+)", spec)
        if not match:
            raise ValueError("Choose a module:export under src, e.g. university/oldSchools:oldSchools")
        requested = match.groups()
        builder = HOSTS.get(requested, requested)
        deps = validate(registry.modules, builder)
        if builder != requested:
            validate(registry.modules, requested)
            if source(requested) not in deps:
                raise ValueError(f"{builder[1]} does not import {spec} in this scene")
        mode = frame or builder_frame(registry, builder)
        unit = (*builder, mode) if mode in ("ground", "world") else builder
        name, fn = source(unit), unit[1]
        call = dict(frame=mode, args=extra)
        if builder == CAMERA:
            if mode not in ("world", "ground"):
                raise ValueError("Radcliffe Camera records world footprints. Use --frame world.")
            if extra and (len(extra) != 3 or any(type(x) not in (float, int) for x in extra)):
                raise ValueError("Radcliffe Camera takes east, south and yaw in radians or uses the surveyed placement")
            if not extra:
                call["placement"] = "radcliffeSurvey"
        if builder == SCHOOLS and extra:
            raise ValueError("oldSchools sets out its own site and takes no arguments")
        targets.append(dict(requested=spec, source=name, function=fn, **call))
        key = name + "#" + fn
        if key in calls and calls[key] != call:
            raise ValueError(f"Conflicting arguments for {key} in one inspection")
        if key not in calls:
            calls[key] = call
            units.append(unit)

    coverage = dict(survey="isolated", builders=[u[1] for u in units], unresolved={}, infill=0)
    selection = dict(units=units, calls=calls, builders=targets, context=context, ids=[],
                     bounds=bounds, coverage=coverage, infill=[])
    if not context:
        worker_scope(registry, units, coverage)
        return selection

    # Seed the ordinary neighbourhood search with these exact calls. Never
    # persist an argument-specific result as the default workshop record.
    from oxneighbours import street_context
    measured = registry.browser.command("dev", action="register", touch=touch, id="workshop/production",
                                        selection=selection)
    for unit, models, sites in zip(units, measured["registration"], measured["sites"], strict=True):
        known = registry.units.setdefault(source(unit), [])
        known[:] = [u for u in known if u[1] != unit[1]] + [unit]
        registry.sites[unit] = sites
        registry.add(unit, models)
    window = [v+(-12 if i < 2 else 12) for i, v in enumerate(bounds)]
    current = current_survey()
    nearby, hits, coverage, infill = street_context(registry, window, current)
    selected = registry.selection(units + sorted(nearby))
    worker_scope(registry, selected, coverage)
    selection.update(units=selected, ids=sorted(hits), surveyCurrent=current, coverage=coverage, infill=infill)
    return selection


def routing():
    return dict(units=workshop_units(), plots=PLOTS, neighbours=NEAR, groups=GROUPS)
