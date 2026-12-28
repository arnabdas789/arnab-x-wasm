import assert from "node:assert/strict";
import { checkLinearAccess } from "../vm/memory_guard.js";

assert.equal(checkLinearAccess(0, 4, 1), true);
assert.equal(checkLinearAccess(65532, 4, 1), true);
assert.throws(() => checkLinearAccess(65533, 4, 1), /WASM_TRAP_OOB_MEMORY/);
assert.throws(() => checkLinearAccess(-1, 4, 1), /WASM_TRAP_OOB_MEMORY/);
console.log("✅ [PASS] arnab-x-wasm Issue #04 (Linear Memory OOB Sandbox Trap) Verified!");
