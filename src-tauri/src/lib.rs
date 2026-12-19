#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    use tauri::{
        Manager, WindowEvent,
        tray::{TrayIconBuilder, MouseButton, MouseButtonState, TrayIconEvent},
        menu::{MenuBuilder, MenuItemBuilder},
    };
    use tauri_plugin_store::StoreExt;
    use std::sync::atomic::{AtomicBool, Ordering};
    static FORCE_QUIT: AtomicBool = AtomicBool::new(false);

    #[derive(serde::Serialize, serde::Deserialize, Clone, Default)]
    struct Settings {
        run_at_startup: bool,
        run_at_startup_in_tray: bool,
        close_to_tray: bool,
    }

    const STORE_FILE: &str = "settings.json";

    fn load_settings(app: &tauri::AppHandle) -> Settings {
        if let Ok(store) = app.store(STORE_FILE) {
            if let Some(v) = store.get("settings") {
                if let Ok(s) = serde_json::from_value::<Settings>(v) {
                    return s;
                }
            }
        }
        Settings::default()
    }

    fn save_settings(app: &tauri::AppHandle, s: &Settings) {
        if let Ok(store) = app.store(STORE_FILE) {
            store.set("settings", serde_json::to_value(s).unwrap_or_default());
            let _ = store.save();
        }
    }

    #[tauri::command]
    fn get_settings(app: tauri::AppHandle) -> Settings {
        load_settings(&app)
    }

    #[tauri::command]
    fn set_settings(app: tauri::AppHandle, settings: Settings) -> Result<(), String> {
        let mut s = settings;
        if s.run_at_startup && s.run_at_startup_in_tray {
            s.run_at_startup = false;
        }
        use tauri_plugin_autostart::ManagerExt;
        let enabled = s.run_at_startup || s.run_at_startup_in_tray;
        if enabled {
            let _ = app.autolaunch().enable();
        } else {
            let _ = app.autolaunch().disable();
        }
        save_settings(&app, &s);
        Ok(())
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::Builder::new().arg("--autostart").build())
        .plugin(tauri_plugin_store::Builder::default().build())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let handle = app.handle().clone();

            let show_item = MenuItemBuilder::with_id("show", "Show").build(app)?;
            let quit_item = MenuItemBuilder::with_id("quit", "Quit").build(app)?;
            let menu = MenuBuilder::new(app)
                .items(&[&show_item, &quit_item])
                .build()?;

            let tray_icon = app.default_window_icon().cloned().unwrap();
            let _tray = TrayIconBuilder::with_id("main")
                .icon(tray_icon)
                .menu(&menu)
                .on_menu_event(move |app, event| {
                    match event.id().as_ref() {
                        "show" => {
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.set_focus();
                            }
                        }
                        "quit" => {
                            FORCE_QUIT.store(true, Ordering::SeqCst);
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                })
                .build(app)?;

            let settings = load_settings(&handle);
            let autostart = std::env::args().any(|a| a == "--autostart");
            if autostart && settings.run_at_startup_in_tray {
                if let Some(w) = handle.get_webview_window("main") {
                    let _ = w.hide();
                }
            }

            let main_window = app.get_webview_window("main").unwrap();
            let handle2 = handle.clone();
            main_window.on_window_event(move |event| {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    let s = load_settings(&handle2);
                    if s.close_to_tray && !FORCE_QUIT.load(Ordering::SeqCst) {
                        api.prevent_close();
                        if let Some(w) = handle2.get_webview_window("main") {
                            let _ = w.hide();
                        }
                    }
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_settings, set_settings])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
