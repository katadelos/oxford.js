import Foundation
import simd

// Both networks keep their own measured widths, link order and junction
// mouths. A narrow lane used by motorists can be absent from a cab round.
final class StreetNetwork {
    var edges = [Road]()
    private(set) var roads: [Int:[Int32]] = [:], nodes = [Node]()
    private var junctions: [Int:[SIMD3<Double>]] = [:]
    struct Node {
        let point: StreetPoint
        let links: [Int]
    }
    struct Road {
        let from, to: Int
        let a, delta: StreetPoint
        let first, last, cost, length, minimum: Double
        var uses: Int
        var eligible: Bool?
        func project(_ p: StreetPoint) -> Double {
            min(1,max(0,dot(p-a,delta)/length_squared(delta)))
        }
        func width(_ t: Double) -> Double { first+(last-first)*t }
    }

    static func visit(_ a: StreetPoint, _ b: StreetPoint, _ pad: Double, _ size: Double, _ add: (Int)->Void) {
        for z in Int(floor((min(a.y,b.y)-pad)/size))...Int(floor((max(a.y,b.y)+pad)/size)) {
            for x in Int(floor((min(a.x,b.x)-pad)/size))...Int(floor((max(a.x,b.x)+pad)/size)) { add(x+65536*z) }
        }
    }

    func install(_ edges: ArraySlice<Double>, _ graph: ArraySlice<Double>, motoring: Bool) {
        let strideSize = motoring ? 7 : 8
        self.edges.reserveCapacity(edges.count/strideSize)
        var k = graph.startIndex
        while k < graph.endIndex {
            let end = k+3+Int(graph[k+2])
            nodes.append(Node(point:.init(graph[k],graph[k+1]),links:graph[(k+3)..<end].map { Int($0) }))
            k = end
        }
        for i in stride(from:edges.startIndex,to:edges.endIndex,by:strideSize) {
            let from = Int(edges[i]), to = Int(edges[i+1])
            let a = nodes[from].point, b = nodes[to].point
            let road = Road(from:from,to:to,a:a,delta:b-a,first:edges[i+2],last:edges[i+3],cost:edges[i+4],
                            length:edges[i+5],minimum:motoring ? edges[i+6] : min(edges[i+2],edges[i+3]),
                            uses:motoring ? 0 : Int(edges[i+6]),eligible:motoring || edges[i+7] < 0 ? nil : edges[i+7] != 0)
            let id = Int32(self.edges.count)
            self.edges.append(road)
            Self.visit(a,b,max(road.first,road.last)/2+3,64) { roads[$0,default:[]].append(id) }
        }
        for (i,node) in nodes.enumerated() where node.links.count >= 3 {
            let p = node.point
            let width = node.links.reduce(0.0) { best, index in
                let edge = self.edges[index]
                return max(best,edge.from == i ? edge.first : edge.last)
            }
            let r = 3+width/2
            Self.visit(p,p,r,16) { junctions[$0,default:[]].append(.init(p,r)) }
        }
    }

    func kerbRoom(_ p: StreetPoint) -> Double {
        var best = Double.infinity, room = -Double.infinity
        let key = Int(floor(p.x/64))+65536*Int(floor(p.y/64))
        for index in roads[key] ?? [] {
            let road = edges[Int(index)]
            let t = road.project(p)
            let d = distance(p,road.a+t*road.delta)
            let gap = d-road.width(t)/2, score = max(0,gap)+0.01*d
            if score < best && gap <= 3 { best = score; room = -gap }
        }
        return room
    }

    func junction(_ p: StreetPoint) -> Bool {
        for q in junctions[Int(floor(p.x/16))+65536*Int(floor(p.y/16))] ?? [] where distance_squared(p,.init(q.x,q.y)) < q.z*q.z { return true }
        return false
    }

    private var plots: [Int:[SIMD4<Double>]] = [:]

    func loadMotorRoutes(_ directory: URL) throws {
        let bytes = try Data(contentsOf:directory.appendingPathComponent("drive.bin"),options:.mappedIfSafe)
        let table = bytes.withUnsafeBytes { Array($0.bindMemory(to:Double.self)) }
        guard table.count >= 2 else { throw CocoaError(.fileReadCorruptFile) }
        let links = 2+7*Int(table[0]), end = Int(table[1])
        guard end > links, end <= table.count, (table.count-end)%4 == 0 else { throw CocoaError(.fileReadCorruptFile) }
        install(table[2..<links],table[links..<end],motoring:true)
        for i in stride(from:end,to:table.count,by:4) {
            let a = StreetPoint(table[i],table[i+1]), b = StreetPoint(table[i+2],table[i+3])
            let box = SIMD4(a.x,a.y,b.x,b.y)
            Self.visit(a,b,0,64) { plots[$0,default:[]].append(box) }
        }
    }

    func openRoad(_ p: StreetPoint, _ width: Double) -> Double {
        guard width > 4.8, distance_squared(p,StreetPoint(-83,58)) >= 2400*2400 else { return 0 }
        let key = Int(floor(p.x/64))+65536*Int(floor(p.y/64))
        for q in plots[key] ?? [] where p.x>=q.x && p.y>=q.y && p.x<=q.z && p.y<=q.w { return 0 }
        return min(1,(width-4.8)/1.2)
    }
}
