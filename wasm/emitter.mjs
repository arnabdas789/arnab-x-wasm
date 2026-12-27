import { encodeULEB128, encodeSLEB128, withVec, section } from './leb128.mjs';

export const OP = {
  BLOCK: 0x02,
  LOOP: 0x03,
  IF: 0x04,
  ELSE: 0x05,
  END: 0x0b,
  BR: 0x0c,
  BR_IF: 0x0d,
  LOCAL_GET: 0x20,
  LOCAL_SET: 0x21,
  LOCAL_TEE: 0x22,
  I32_CONST: 0x41,
  I32_EQZ: 0x45,
  I32_EQ: 0x46,
  I32_LT_S: 0x48,
  I32_GT_S: 0x4a,
  I32_LE_S: 0x4c,
  I32_GE_S: 0x4e,
  I32_ADD: 0x6a,
  I32_SUB: 0x6b,
  I32_MUL: 0x6c,
  I32_DIV_S: 0x6d,
};

export const VALTYPE_I32 = 0x7f;

export class WasmModuleBuilder {
  constructor() {
    this.types = [];
    this.funcs = [];
    this.exports = [];
    this.bodies = [];
  }

  addFunction({ name, params = [], results = [VALTYPE_I32], locals = [], instructions = [] }) {
    const typeIdx = this.types.length;
    this.types.push([0x60, ...withVec(params), ...withVec(results)]);

    const funcIdx = this.funcs.length;
    this.funcs.push(encodeULEB128(typeIdx));

    if (name) {
      const nameBytes = [...Buffer.from(name, 'utf8')];
      this.exports.push([...withVec(nameBytes), 0x00, ...encodeULEB128(funcIdx)]);
    }

    const localDecls = locals.map((count) => [...encodeULEB128(count), VALTYPE_I32]);
    const bodyBytes = [...withVec(localDecls), ...instructions.flat(), OP.END];
    this.bodies.push([...encodeULEB128(bodyBytes.length), ...bodyBytes]);
    return funcIdx;
  }

  build() {
    const header = [0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00];
    return Uint8Array.from([
      ...header,
      ...section(1, withVec(this.types)),
      ...section(3, withVec(this.funcs)),
      ...section(7, withVec(this.exports)),
      ...section(10, withVec(this.bodies)),
    ]);
  }
}

export const i32 = (n) => [OP.I32_CONST, ...encodeSLEB128(n)];
export const localGet = (idx) => [OP.LOCAL_GET, ...encodeULEB128(idx)];
export const localSet = (idx) => [OP.LOCAL_SET, ...encodeULEB128(idx)];
export const localTee = (idx) => [OP.LOCAL_TEE, ...encodeULEB128(idx)];
