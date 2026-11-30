# CloseUp V1 — Performance baseline

**Recorded:** 30 November 2026. **Status:** original backend unchanged, as confirmed by the developer. The standalone benchmark compares the existing linear lookup pattern with a proposed direct lookup; it does not invoke the actual Socket.IO server.

## Test environment and procedure

- Windows PowerShell, Node.js v22.19.0.
- 10 synthetic participants per room; 10,000 sequential lookups per run.
- Original representation: object of room IDs mapped to arrays of socket IDs; enumerate rooms and use `includes` until a match is found.
- Candidate representation: `Map` from socket ID to room ID.
- Both representations use identical deterministic lookup targets. The script checks the first 1,000 results and compares aggregate checksums during timing.
- Data structure construction is excluded from timed intervals. Linear is timed before direct. No systematic warm-up, randomized timing order, repeated trials, memory measurement or live load test was performed.

## Recorded results

| Run | Rooms | Participants | Iterations | Linear (ms) | Direct (ms) | Speedup |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Initial | 1000 | 10000 | 10000 | 200.4716 | 2.0857 | 96.11717888478805 |
| Sweep | 100 | 1000 | 10000 | 21.7408 | 1.9112 | 11.375470908329794 |
| Sweep | 500 | 5000 | 10000 | 93.1608 | 2.1050 | 44.25691211401446 |
| Sweep | 1000 | 10000 | 10000 | 217.2043 | 2.0857 | 104.13976123123975 |
| Sweep | 2000 | 20000 | 10000 | 2899.9203 | 2.9340 | 988.3845603272853 |
| Sweep | 5000 | 50000 | 10000 | 16192.2527 | 3.7526 | 4314.942359959803 |
| Sweep | 10000 | 100000 | 10000 | 40526.8915 | 5.8905 | 6880.0426958731605 |

The original 1,000-room run is retained separately rather than replaced by the sweep. Displayed times are rounded to four decimal places; speedup values are preserved from terminal output.

## Interpretation and limitations

For R rooms of K participants, the original lookup has worst-case O(RK) participant comparisons; hash-based lookup is expected O(1) on typical implementations. Broadcasting to K recipients still costs O(K). The measured speedup depends on runtime behavior and workload. The sharp increase in linear runtime after 1,000 rooms is unexplained; repeat trials are necessary before attributing it to a particular V8 behavior. The candidate Map uses additional memory and maintenance work that is not captured by the timing. Phase 1 will use socket-local room metadata and native room membership rather than necessarily the exact benchmark Map.

The synthetic participant counts are not live clients. These results do not establish server capacity, network latency, production throughput, video quality, or superiority over Google Meet.

## Next measurements

Preserve the original commit and benchmark script. Repeat each workload with warm-up and alternating algorithm order; report median and variability. Measure actual Socket.IO chat acknowledgement latency, join payload bytes, process CPU and heap under matched workloads before and after integration. Record video glass-to-glass latency separately on comparable devices and network conditions.

| System metric | V1 | V2 | Google Meet |
| --- | --- | --- | --- |
| Glass-to-glass video latency | Not measured | Not measured | Not measured |
| Meeting join latency | Not measured | Not measured | Not measured |
| Client CPU and RAM | Not measured | Not measured | Not measured |
| Live signaling throughput | Not measured | Not measured | Not comparable internally |
| Server heap under room churn | Not measured | Not measured | Not accessible |
