// Works out totals on the device, with the scoring rules compiled to WebAssembly (wasm/), for
// the App Store version, which has no server. Answers like the server's POST /api/score.

let rules;

export async function score(game) {
  rules ??= (await WebAssembly.instantiate(await (await fetch('/score.wasm')).arrayBuffer())).instance.exports;
  const input = new TextEncoder().encode(JSON.stringify(game));
  const at = rules.alloc(input.length);
  new Uint8Array(rules.memory.buffer, at, input.length).set(input);
  const out = rules.score(at, input.length);
  const len = rules.result_len();
  const answer = JSON.parse(new TextDecoder().decode(new Uint8Array(rules.memory.buffer, out, len)));
  rules.dealloc(out, len);
  if ('error' in answer) throw new Error(answer.error);
  return answer.ok;
}
