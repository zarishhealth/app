//! Tauri's build script.
//!
//! `tauri_build::build()` reads `tauri.conf.json`, the capability files and the
//! icons, and generates the Rust code and permissions the application links
//! against. It must run before `src/` is compiled.

fn main() {
    tauri_build::build();
}
