//! `score` takes a game as JSON and gives back `{"ok": results}` or `{"error": message}`, the
//! same JSON the server's POST /api/score answers with. static/local-scoring.js calls it.

#[path = "../src/scoring.rs"]
mod scoring;

use std::mem::ManuallyDrop;

/// Room for the page to write the game into.
#[unsafe(no_mangle)]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    ManuallyDrop::new(Vec::<u8>::with_capacity(len)).as_mut_ptr()
}

/// Frees what `alloc` or `score` handed out.
///
/// # Safety
/// `ptr` and `len` must come from `alloc` or from `score` and `result_len`, and be freed once.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    drop(unsafe { Vec::from_raw_parts(ptr, 0, len) });
}

static mut RESULT_LEN: usize = 0;

/// The length of the answer the last `score` call returned.
#[unsafe(no_mangle)]
pub extern "C" fn result_len() -> usize {
    unsafe { RESULT_LEN }
}

/// Scores the game the page wrote at `ptr` (and frees it). Returns where the answer is.
///
/// # Safety
/// `ptr` and `len` must come from `alloc`, with `len` bytes written.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn score(ptr: *mut u8, len: usize) -> *mut u8 {
    let input = unsafe { Vec::from_raw_parts(ptr, len, len) };
    let answer = serde_json::from_slice::<scoring::Game>(&input)
        .map_err(|e| e.to_string())
        .and_then(|game| scoring::score(&game))
        // Written straight from the results, so the JSON matches the server's exactly.
        .map(|results| format!(r#"{{"ok":{}}}"#, serde_json::to_string(&results).unwrap()))
        .unwrap_or_else(|error| serde_json::json!({ "error": error }).to_string());
    // A boxed slice is exactly as long as its contents, which `dealloc` relies on.
    let bytes = Box::leak(answer.into_bytes().into_boxed_slice());
    unsafe { RESULT_LEN = bytes.len() };
    bytes.as_mut_ptr()
}
