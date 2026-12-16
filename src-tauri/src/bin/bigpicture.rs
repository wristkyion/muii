#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    muii_lib::run(muii_lib::Mode::BigPicture);
}