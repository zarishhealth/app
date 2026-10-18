//! Desktop entry point for `zarish-app`.
//!
//! Everything shared with the mobile builds lives in `lib.rs`.
// Desktop only: do not open a console window with the binary on Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    zarish_app_lib::run();
}
