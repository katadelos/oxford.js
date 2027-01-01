import Foundation
import OxfordSimulation

struct SimulationConfig: Encodable {
    var seed: UInt64?
    var count: UInt32?
    var start: UInt64?
    var scenario: String?
    var weather: String?
}

struct SimulationCommand: Encodable {
    var verb: String
    var tick: UInt64 = 0
    var sequence: UInt64 = 0
    var actor: UInt32 = 0
    var x: Int32 = 0
    var z: Int32 = 0
    var target: UInt32 = 0
    var value: Int32 = 0
}

struct SimulationReceipt: Decodable {
    let tick: UInt64?
    let sequence: UInt64?
    let error: String?
}

struct SimulationStop: Encodable {
    let kind: String
    var id: UInt32 = 0
}

struct SimulationProgress: Decodable {
    let tick: UInt64
    let reason: String
}

struct SimulationEvent: Codable {
    let tick: UInt64
    let kind: String
    let id: UInt32
    let other: UInt32
}

// East, south and radius in survey millimetres.
struct SimulationInterest: Equatable {
    let x: Int32
    let z: Int32
    let radius: Int32
}

// Retaining this object until the Metal command buffer completes keeps its
// slot alive. Returning the last reference makes it available for another tick.
final class SimulationFrame {
    let tick: UInt64
    let generation: UInt32
    let poses: ContiguousArray<OxfordPose>
    private let recycle: ((ContiguousArray<OxfordPose>) -> Void)?

    fileprivate init(_ handle: OpaquePointer, storage: ContiguousArray<OxfordPose>,
                     recycle: ((ContiguousArray<OxfordPose>) -> Void)?) {
        tick = ox_tick(handle)
        generation = ox_generation(handle)
        var rows = storage
        rows.removeAll(keepingCapacity: true)
        rows.append(contentsOf: UnsafeBufferPointer(start: ox_poses(handle), count: Int(ox_count(handle))))
        poses = rows
        self.recycle = recycle
    }

    deinit { recycle?(poses) }
}

// One displayed sample, one awaiting display and one being filled. A busy
// main queue may skip samples, but cannot strand the producer's whole pool.
// Only this pointer exchange crosses queues. The pose arrays are immutable.
final class SimulationFrames: @unchecked Sendable {
    private let lock = NSLock()
    private var pending: SimulationFrame?

    fileprivate func offer(_ frame: SimulationFrame) {
        lock.lock()
        let old = pending
        pending = frame
        lock.unlock()
        withExtendedLifetime(old) {}
    }

    func take() -> SimulationFrame? {
        lock.lock()
        defer { lock.unlock() }
        let frame = pending
        pending = nil
        return frame
    }
}

private struct SimulationError: LocalizedError {
    let errorDescription: String?
    init(_ text: String) { errorDescription = text }
}

private extension Data {
    func input<T>(_ run: (UnsafePointer<UInt8>?, UInt32) throws -> T) throws -> T {
        guard let n = UInt32(exactly: count) else { throw SimulationError("Simulation input is too large") }
        return try withUnsafeBytes { try run($0.bindMemory(to: UInt8.self).baseAddress, n) }
    }
}

// All access to mutable state and to the native handle runs on queue.
final class SimulationClient: @unchecked Sendable {
    enum Rate: Int32 { case paused = 0, normal = 1, twice = 2, four = 4, eight = 8, maximum = -1 }
    private let queue = DispatchQueue(label: "org.katadelos.oxford.simulation", qos: .userInitiated)
    private let handle: OpaquePointer
    private let encoder = JSONEncoder()
    private let decoder = JSONDecoder()
    private let eventKinds: Set<String>
    private let onEvents: ([SimulationEvent], UInt32) -> Void
    private let onError: (Error) -> Void
    private var samples: SimulationFrames?
    private var onMinute: ((UInt64) -> Void)?
    private var minute: UInt64?
    private var interest: SimulationInterest?
    private var frames = Array(repeating: ContiguousArray<OxfordPose>(), count: 3)
    private var needsFrame = false
    private var timer: DispatchWorkItem?
    private var waiter: CheckedContinuation<SimulationProgress, Error>?
    private var rate: Rate = .paused
    private var suspended = false
    private var outstanding = 0
    private var last: UInt64 = 0
    private var displayed: UInt64 = 0
    private let timings = UserDefaults.standard.bool(forKey:"timings")
    private var measuredTicks: UInt64 = 0, workNanoseconds: UInt64 = 0

    private init(eventKinds: Set<String>, onEvents: @escaping ([SimulationEvent], UInt32) -> Void, onError: @escaping (Error) -> Void) throws {
        guard ox_abi() == OX_ABI, let handle = ox_create() else {
            throw SimulationError("Incompatible Oxford simulation library")
        }
        self.handle = handle
        self.eventKinds = eventKinds
        self.onEvents = onEvents
        self.onError = onError
    }

    deinit { timer?.cancel(); ox_destroy(handle) }

    static func open(city: URL, config: SimulationConfig = .init(),
                     eventKinds: Set<String>, onEvents: @escaping ([SimulationEvent], UInt32) -> Void,
                     onError: @escaping (Error) -> Void) async throws -> SimulationClient {
        let client = try SimulationClient(eventKinds: eventKinds, onEvents: onEvents, onError: onError)
        try await client.serial {
            let bytes = try Data(contentsOf: city, options: .mappedIfSafe)
            try bytes.input { p, n in
                try client.encoder.encode(config).input { q, m in
                    try client.check(ox_open(client.handle, p, n, q, m))
                }
            }
        }
        return client
    }

    private func serial<T>(_ run: @escaping () throws -> T) async throws -> T {
        try await withCheckedThrowingContinuation { continuation in
            queue.async { continuation.resume(with: Result(catching: run)) }
        }
    }

    private func output() -> Data {
        Data(bytes: ox_output(handle), count: Int(ox_length(handle)))
    }

    private func check(_ status: Int32) throws {
        if status < 0 { throw SimulationError(String(decoding: output(), as: UTF8.self)) }
    }

    func inspect(_ id: UInt32) async throws -> Data {
        try await serial { [self] in
            try check(ox_inspect(handle, id))
            return output()
        }
    }

    func bindSurfaces(to presentation: OpaquePointer) async throws {
        try await serial { [self] in
            try check(ox_present_surfaces(presentation,handle))
        }
    }

    func enqueue(_ commands: [SimulationCommand]) async throws -> [SimulationReceipt] {
        try await serial { [self] in
            try encoder.encode(commands).input { try check(ox_enqueue(handle, $0, $1)) }
            return try decoder.decode([SimulationReceipt].self, from: output())
        }
    }

    private func events() throws -> [SimulationEvent] {
        let status = ox_events(handle)
        try check(status)
        return status == OX_IDLE ? [] : try decoder.decode([SimulationEvent].self, from: output())
    }

    func advance(through: UInt64, stop: SimulationStop? = nil, maxWork: UInt32 = 8) async throws
        -> (progress: SimulationProgress, events: [SimulationEvent]) {
        try await serial { [self] in
            let bytes = try stop.map { try encoder.encode($0) } ?? Data()
            try bytes.input { try check(ox_advance(handle, through, maxWork, $0, $1)) }
            interrupt()
            let progress = try decoder.decode(SimulationProgress.self, from: output())
            let batch = try events()
            try publish()
            return (progress, batch)
        }
    }

    func sample(_ area: SimulationInterest) async throws -> SimulationFrame {
        try await serial { [self] in
            try check(ox_sample(handle, area.x, area.z, area.radius))
            return SimulationFrame(handle, storage: [], recycle: nil)
        }
    }

    func watch(_ area: SimulationInterest, into samples: SimulationFrames,
               onMinute: @escaping (UInt64) -> Void) async throws {
        try await serial { [self] in
            if self.samples !== samples { minute = nil }
            interest = area
            self.samples = samples
            self.onMinute = onMinute
            try publish()
        }
    }

    private func publish() throws {
        needsFrame = false
        guard let area = interest, let samples else { return }
        guard !frames.isEmpty else { needsFrame = true; return }
        try check(ox_sample(handle, area.x, area.z, area.radius))
        let frame = SimulationFrame(handle, storage: frames.removeLast()) { [weak self] rows in
            self?.queue.async { [weak self] in
                guard let self else { return }
                self.frames.append(rows)
                // A paused viewer cannot rely on the next timer to display a
                // final wait, restore or camera move that exhausted the pool.
                if self.needsFrame {
                    do { try self.publish() }
                    catch { DispatchQueue.main.async { [onError = self.onError] in onError(error) } }
                }
            }
        }
        displayed = DispatchTime.now().uptimeNanoseconds
        samples.offer(frame)
        let tick = frame.tick
        if let onMinute, minute != tick / (UInt64(OX_UNIT_HZ) * 60) {
            minute = tick / (UInt64(OX_UNIT_HZ) * 60)
            DispatchQueue.main.async { onMinute(tick) }
        }
    }

    private func interrupt() {
        rate = .paused
        timer?.cancel()
        timer = nil
        waiter?.resume(returning: SimulationProgress(tick: ox_tick(handle), reason: "interrupted"))
        waiter = nil
    }

    private func start(_ speed: Rate, stop: SimulationStop? = nil) throws {
        let bytes = try stop.map { try encoder.encode($0) } ?? Data()
        try bytes.input { try check(ox_play(handle, speed.rawValue, $0, $1)) }
        interrupt()
        rate = speed
        if speed == .paused { try publish() }
        last = DispatchTime.now().uptimeNanoseconds
        schedule()
    }

    func play(_ rate: Rate) async throws {
        try await serial { [self] in try start(rate) }
    }

    func jump(to minute: UInt32) async throws -> UInt64 {
        try await serial { [self] in
            try check(ox_jump(handle, minute))
            interrupt()
            try publish()
            return ox_tick(handle)
        }
    }

    func wait(until stop: SimulationStop) async throws -> SimulationProgress {
        try await withCheckedThrowingContinuation { continuation in
            queue.async { [self] in
                do {
                    try start(.maximum, stop: stop)
                    waiter = continuation
                } catch { continuation.resume(throwing: error) }
            }
        }
    }

    func cancelWait() async throws { try await play(.normal) }

    func suspend(_ value: Bool) {
        queue.async { [self] in
            suspended = value
            last = DispatchTime.now().uptimeNanoseconds
            timer?.cancel()
            timer = nil
            schedule()
        }
    }

    private func schedule(after delay: Int = 0) {
        guard timer == nil, rate != .paused, !suspended, outstanding < 2 else { return }
        let work = DispatchWorkItem { [weak self] in self?.pump() }
        timer = work
        queue.asyncAfter(deadline: .now() + .milliseconds(delay), execute: work)
    }

    private func pump() {
        timer = nil
        do {
            let now = DispatchTime.now().uptimeNanoseconds
            let from = timings ? ox_tick(handle) : 0
            let status = ox_pump(handle, now - last, 8)
            last = now
            try check(status)
            if status != OX_IDLE {
                let end = status == OX_STOPPED ? try decoder.decode(SimulationProgress.self, from: output()) : nil
                // Keep the complete event stream on advance(). Live UI work
                // only needs events that change a control or show a notice.
                let batch = try events().filter { eventKinds.contains($0.kind) }
                if !batch.isEmpty {
                    outstanding += 1
                    let generation = ox_generation(handle)
                    DispatchQueue.main.async { [self] in
                        onEvents(batch, generation)
                        queue.async { [self] in outstanding -= 1; schedule() }
                    }
                }
                if end != nil || rate == .normal || now - displayed >= 16_000_000 { try publish() }
                if timings && rate == .normal {
                    // Include the event drain, observer sample and pose copy.
                    // Count committed ticks even when a pump catches up.
                    measuredTicks += ox_tick(handle) - from
                    workNanoseconds += DispatchTime.now().uptimeNanoseconds - now
                    if measuredTicks >= 180 {
                        let ms = Double(workNanoseconds)/Double(measuredTicks)/1e6
                        NSLog("Simulation %llu ticks %.3f ms/tick including sample",measuredTicks,ms)
                        measuredTicks = 0
                        workNanoseconds = 0
                    }
                }
                if let end {
                    waiter?.resume(returning: end)
                    waiter = nil
                    interrupt()
                    return
                }
            }
            schedule(after: rate == .maximum || status == OX_YIELD ? 0 : 8 / Int(rate.rawValue))
        } catch {
            waiter?.resume(throwing: error)
            waiter = nil
            interrupt()
            DispatchQueue.main.async { [onError] in onError(error) }
        }
    }

    func checkpoint() async throws -> Data {
        try await serial { [self] in
            try check(ox_checkpoint(handle))
            defer { ox_release_output(handle) }
            return output()
        }
    }

    func save(to url: URL) async throws {
        try await serial { [self] in
            try check(ox_checkpoint(handle))
            defer { ox_release_output(handle) }
            let pointer = UnsafeMutableRawPointer(mutating: ox_output(handle))!
            let data = Data(bytesNoCopy: pointer, count: Int(ox_length(handle)), deallocator: .none)
            try data.write(to: url, options: .atomic)
        }
    }

    private func load(_ bytes: Data, fork: UInt64?) throws {
        try bytes.input { try check(ox_restore(handle, $0, $1, fork == nil ? 0 : 1, fork ?? 0)) }
        interrupt()
        try publish()
    }

    func restore(_ bytes: Data, fork: UInt64? = nil) async throws {
        try await serial { [self] in try load(bytes, fork: fork) }
    }

    func restore(from url: URL, fork: UInt64? = nil) async throws {
        try await serial { [self] in try load(Data(contentsOf: url, options: .mappedIfSafe), fork: fork) }
    }
}
