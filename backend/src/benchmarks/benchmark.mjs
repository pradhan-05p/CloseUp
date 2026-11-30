
import { performance } from "node:perf_hooks";

const roomCount = Number(process.argv[2] || 1000);
const members = 10;
const iterations = 10000;

// Original data structure
const rooms = Object.fromEntries(
    Array.from(
        { length: roomCount },
        (_, r) => [
            `room-${r}`,
            Array.from(
                { length: members },
                (_, i) => `socket-${r}-${i}`
            )
        ]
    )
);

// Optimized data structure
const lookup = new Map(
    Object.entries(rooms).flatMap(
        ([room, ids]) =>
            ids.map(id => [id, room])
    )
);

// Generate identical search targets
const targets = Array.from(
    { length: iterations },
    (_, i) =>
        `socket-${(i * 7919) % roomCount}-${i % members}`
);

// Original algorithm
function old(id) {
    for (const room in rooms) {
        if (rooms[room].includes(id)) {
            return room;
        }
    }
}

// Optimized algorithm
function modern(id) {
    return lookup.get(id);
}

// Verify correctness
for (const id of targets.slice(0, 1000)) {
    if (old(id) !== modern(id)) {
        throw new Error("Mismatch");
    }
}

// Measure execution time
function measure(fn) {
    let checksum = 0;
    const start = performance.now();

    for (const id of targets) {
        checksum += fn(id).length;
    }

    return {
        ms: performance.now() - start,
        checksum
    };
}

const a = measure(old);
const b = measure(modern);

if (a.checksum !== b.checksum) {
    throw new Error("Mismatch");
}

console.log(JSON.stringify({
    roomCount,
    members,
    iterations,
    linearLookupMs: a.ms,
    directLookupMs: b.ms,
    speedup: a.ms / b.ms
}, null, 2));
