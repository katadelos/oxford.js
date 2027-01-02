#pragma once

// lighting/grain.js packs noise, full relief sheets, four pigments per
// page, three road finishes and six pages of room art (1024² atlas).
constant constexpr uint scanCount=24;
constant constexpr uint pigmentBase=1+scanCount;
constant constexpr uint roadBase=pigmentBase+(scanCount+3)/4;
constant constexpr uint roomArtBase=roadBase+3;
