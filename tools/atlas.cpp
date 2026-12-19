// Rasterise and compare one square of the atlas. All coordinates here are
// half-metre pixels. The two-pixel rim belongs to neighbouring squares.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

namespace {
using Byte = std::uint8_t;

double rounded(double x) { return std::nearbyint(x * 1e9) / 1e9; }

// Same half-open scanlines as heatmap.rasterise. Intersect each edge only
// with the rows it crosses. Sort cuts per row to handle concave plots.
void rasterise(Byte *model, int pitch, const double *points, const int *ends, int count) {
    std::vector<std::vector<double>> cuts(pitch);
    for (int i = 0; i < count; ++i) {
        int first = pitch, last = 0;
        for (int j = ends[i], k = ends[i+1]-1; j < ends[i+1]; k = j++) {
            double x = rounded(points[2*j] - .5), y = rounded(points[2*j+1] - .5);
            double u = rounded(points[2*k] - .5), v = rounded(points[2*k+1] - .5);
            int lo = std::max(0, int(std::ceil(std::min(y, v))));
            int hi = std::min(pitch, int(std::ceil(std::max(y, v))));
            first = std::min(first, lo);
            last = std::max(last, hi);
            for (int row = lo; row < hi; ++row)
                cuts[row].push_back(x + (row-y)*(u-x)/(v-y));
        }
        for (int row = first; row < last; ++row) {
            auto &xs = cuts[row];
            std::sort(xs.begin(), xs.end());
            for (size_t j = 1; j < xs.size(); j += 2) {
                int a = std::max(0, int(std::ceil(rounded(xs[j-1]))));
                int b = std::min(pitch, int(std::ceil(rounded(xs[j]))));
                if (a < b) std::fill(model + row*pitch+a, model + row*pitch+b, 1);
            }
            xs.clear();
        }
    }
}
}

// Reference codes are outside, clear ground, OS building and unresolved.
// Write palette indices directly. No full-colour intermediate images.
extern "C" void compare(int side, const Byte *map, const double *points,
                        const int *ends, int count, int (*totals)[9], Byte *overlay, Byte *errors) {
    const int pitch = side + 4;
    std::vector<Byte> model(pitch*pitch);
    rasterise(model.data(), pitch, points, ends, count);
    const int disc[] = {-2*pitch, -pitch-1, -pitch, -pitch+1, -2, -1, 0,
                        1, 2, pitch-1, pitch, pitch+1, 2*pitch};
    for (int y = 0; y < side; y += 50) for (int x = 0; x < side; x += 50, ++totals) {
        auto &[area, reference, overlap, covered, excluded, gaps, extra, complete, full] = *totals;
        for (int j = y; j < y+50; ++j) {
            int p = (j+2)*pitch+x+2, dst = j*side+x;
            for (int i = 0; i < 50; ++i, ++p, ++dst) {
                const bool m = model[p], s = map[p] == 2, unknown = map[p] == 3;
                area += m && !unknown;
                reference += s;
                overlap += m && s;
                covered += map[p] && !unknown;
                excluded += unknown;
                overlay[dst] = unknown ? 4 : map[p] ? m + 2*s : 0;
            }
        }
        // Empty squares need neither an erosion nor a discrepancy check.
        if (!area && !reference && !excluded) continue;
        for (int j = y; j < y+50; ++j) {
            int p = (j+2)*pitch+x+2, dst = j*side+x;
            for (int i = 0; i < 50; ++i, ++p, ++dst) {
                bool inside = true, resolved = true;
                for (int d : disc) {
                    inside &= map[p+d] != 0;
                    resolved &= map[p+d] != 3;
                }
                full += inside;
                complete += inside && resolved;
                if (map[p] == 3) errors[dst] = 4;
                if (!inside || !resolved) continue;
                if (overlay[dst] == 2) {
                    bool missing = true;
                    for (int d : disc) missing &= !model[p+d];
                    gaps += missing;
                    if (missing) errors[dst] = 2;
                } else if (overlay[dst] == 1) {
                    bool excess = true;
                    for (int d : disc) excess &= map[p+d] != 2;
                    extra += excess;
                    if (excess) errors[dst] = 1;
                }
            }
        }
    }
}
