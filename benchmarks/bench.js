import { checkLinearAccess } from "../vm/memory_guard.js";
const N = 250000;
const t0 = performance.now();
for (let i = 0; i < N; i++) { checkLinearAccess(1024, 8, 2); }
const dt = performance.now() - t0;
const ops = Math.round((N / dt) * 1000);
console.log(`⚡ [arnab-x-wasm] WASM 64KB Bounds Trap: ${ops.toLocaleString()} ops/sec (${dt.toFixed(2)}ms)`);
