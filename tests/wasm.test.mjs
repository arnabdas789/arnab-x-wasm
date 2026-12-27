import test from 'node:test';
import assert from 'node:assert/strict';
import { WasmModuleBuilder, VALTYPE_I32, OP, i32, localGet, localSet, localTee } from '../wasm/emitter.mjs';

test('WasmModuleBuilder emits valid .wasm binary bytecode executed natively by V8 WebAssembly', async () => {
  const mod = new WasmModuleBuilder();

  // Exported function 1: hypotSq(a, b) => a*a + b*b
  mod.addFunction({
    name: 'hypotSq',
    params: [VALTYPE_I32, VALTYPE_I32],
    results: [VALTYPE_I32],
    instructions: [
      localGet(0), localGet(0), OP.I32_MUL,
      localGet(1), localGet(1), OP.I32_MUL,
      OP.I32_ADD,
    ],
  });

  // Exported function 2: factorial(n) using native Wasm block/loop control flow
  mod.addFunction({
    name: 'factorial',
    params: [VALTYPE_I32],
    results: [VALTYPE_I32],
    locals: [1], // local 1 = acc
    instructions: [
      i32(1), localSet(1),
      OP.BLOCK, 0x40,
        OP.LOOP, 0x40,
          localGet(0), i32(1), OP.I32_LE_S,
          OP.BR_IF, 0x01,
          localGet(1), localGet(0), OP.I32_MUL, localSet(1),
          localGet(0), i32(1), OP.I32_SUB, localSet(0),
          OP.BR, 0x00,
        OP.END,
      OP.END,
      localGet(1),
    ],
  });

  const binary = mod.build();
  assert.equal(WebAssembly.validate(binary), true);

  const { instance } = await WebAssembly.instantiate(binary);
  assert.equal(instance.exports.hypotSq(3, 4), 25);
  assert.equal(instance.exports.factorial(6), 720);
  assert.equal(instance.exports.factorial(10), 3628800);
});
