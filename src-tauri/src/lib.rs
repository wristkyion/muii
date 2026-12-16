use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};
mod models;
mod steam;


#[tauri::command]
fn scan_steam_library() -> Result<Vec<models::Game>, String> {
    steam::scan()
}

#[derive(Clone, Copy)]
pub enum Mode {
    Desktop,
    BigPicture,
}

pub fn run(mode: Mode) {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![scan_steam_library])
        .setup(move |app| {
            // If a "main" window already exists (for example from the config), don't create another
            if app.get_webview_window("main").is_some() {
                return Ok(());
            }

            let (url, title) = match mode {
                Mode::Desktop => ("index.html?mode=desktop", "muii"),
                Mode::BigPicture => ("index.html?mode=bigpicture", "muii Big Picture"),
            };

            let builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::App(url.into()))
                .title(title);

            let builder = match mode {
                Mode::Desktop => builder
                    .inner_size(1200.0, 800.0)
                    .min_inner_size(900.0, 600.0),
                Mode::BigPicture => builder.fullscreen(true).decorations(false),
            };

            builder.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}