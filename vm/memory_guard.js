export const PAGE_SIZE = 65536;

export function checkLinearAccess(offset, widthBytes, totalPages) {
  const maxBytes = totalPages * PAGE_SIZE;
  if (offset < 0 || widthBytes <= 0 || offset + widthBytes > maxBytes) {
    throw new RangeError(`WASM_TRAP_OOB_MEMORY: Access [${offset}..${offset + widthBytes}] exceeds ${maxBytes}B`);
  }
  return true;
}
