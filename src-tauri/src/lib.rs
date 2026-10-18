//! `zarish_app_lib` — the shared Tauri entry point for the desktop and mobile
//! builds.
//!
//! `main.rs` (desktop) and the mobile entry points both call [`run`]. The commands
//! and the embedded `zarish-server` wiring arrive with the application tasks; this
//! crate exists so the layout, the configuration and the capability file are in
//! place and the shell starts.

/// Start the application.
///
/// Returns nothing: if the windowing system cannot start, there is no window to
/// report to, so the message goes to standard error and the process exits
/// non-zero.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    if let Err(error) = tauri::Builder::default().run(tauri::generate_context!()) {
        eprintln!("zarish-app: could not start: {error}");
        std::process::exit(1);
    }
}
