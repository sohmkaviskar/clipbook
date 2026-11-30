use std::sync::{
    atomic::{AtomicBool, Ordering},
    Mutex,
};
use std::time::Duration;

use arboard::Clipboard;
use serde::{Deserialize, Serialize};
use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, State, WebviewWindow, WindowEvent,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt as AutostartExt};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;

const CLIPBOARD_MS_VISIBLE: u64 = 1200;
const CLIPBOARD_MS_HIDDEN: u64 = 4000;
const MAX_CLIPBOARD_LEN: usize = 100_000;

struct AppState {
    is_quitting: AtomicBool,
    is_fullscreen: AtomicBool,
    window_visible: AtomicBool,
    hide_on_blur: AtomicBool,
    always_on_top: AtomicBool,
    auto_clipboard: AtomicBool,
    last_clipboard: Mutex<String>,
    blur_seq: Mutex<u64>,
    tray_autostart: Mutex<Option<CheckMenuItem<tauri::Wry>>>,
    tray_hide_on_blur: Mutex<Option<CheckMenuItem<tauri::Wry>>>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            is_quitting: AtomicBool::new(false),
            is_fullscreen: AtomicBool::new(false),
            window_visible: AtomicBool::new(false),
            hide_on_blur: AtomicBool::new(false),
            always_on_top: AtomicBool::new(true),
            auto_clipboard: AtomicBool::new(false),
            last_clipboard: Mutex::new(String::new()),
            blur_seq: Mutex::new(0),
            tray_autostart: Mutex::new(None),
            tray_hide_on_blur: Mutex::new(None),
        }
    }
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct DialogFilter {
    name: String,
    extensions: Vec<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SaveFileOptions {
    title: Option<String>,
    default_path: Option<String>,
    content: Option<String>,
    filters: Option<Vec<DialogFilter>>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct OpenFileOptions {
    title: Option<String>,
    filters: Option<Vec<DialogFilter>>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct FileDialogResult {
    canceled: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    file_path: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    content: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<String>,
}

#[derive(Debug, Deserialize)]
struct NotifyOptions {
    title: Option<String>,
    body: Option<String>,
}

fn should_start_hidden() -> bool {
    std::env::args()
        .skip(1)
        .any(|a| a == "--hidden" || a == "--startup" || a == "--hide")
}

fn show_main_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.unminimize();
        let _ = win.show();
        let _ = win.set_focus();
        app.state::<AppState>()
            .window_visible
            .store(true, Ordering::Relaxed);
    }
}

fn hide_main_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.hide();
        app.state::<AppState>()
            .window_visible
            .store(false, Ordering::Relaxed);
    }
}

fn toggle_main_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let visible = win.is_visible().unwrap_or(false);
        let focused = win.is_focused().unwrap_or(false);
        if visible && focused {
            hide_main_window(app);
        } else {
            show_main_window(app);
        }
    }
}

fn set_fullscreen_state(win: &WebviewWindow, state: &AppState, enter: bool) {
    if enter {
        if !win.is_maximized().unwrap_or(false) {
            let _ = win.set_always_on_top(false);
            let _ = win.maximize();
        }
    } else if win.is_maximized().unwrap_or(false) {
        let _ = win.unmaximize();
        let _ = win.set_always_on_top(state.always_on_top.load(Ordering::Relaxed));
    }
}

fn sync_tray_checks(app: &AppHandle) {
    let state = app.state::<AppState>();
    if let Ok(guard) = state.tray_autostart.lock() {
        if let Some(item) = guard.as_ref() {
            let enabled = app.autolaunch().is_enabled().unwrap_or(false);
            let _ = item.set_checked(enabled);
        }
    }
    if let Ok(guard) = state.tray_hide_on_blur.lock() {
        if let Some(item) = guard.as_ref() {
            let _ = item.set_checked(state.hide_on_blur.load(Ordering::Relaxed));
        }
    };
}

#[tauri::command]
fn get_auto_start(app: AppHandle) -> bool {
    app.autolaunch().is_enabled().unwrap_or(false)
}

#[tauri::command]
fn set_auto_start(app: AppHandle, enabled: bool) -> bool {
    let mgr = app.autolaunch();
    if enabled {
        let _ = mgr.enable();
    } else {
        let _ = mgr.disable();
    }
    let actual = mgr.is_enabled().unwrap_or(enabled);
    sync_tray_checks(&app);
    actual
}

#[tauri::command]
fn set_always_on_top(app: AppHandle, state: State<AppState>, enabled: bool) -> bool {
    state.always_on_top.store(enabled, Ordering::Relaxed);
    if let Some(win) = app.get_webview_window("main") {
        if !win.is_maximized().unwrap_or(false) {
            let _ = win.set_always_on_top(enabled);
        }
    }
    enabled
}

#[tauri::command]
fn get_hide_on_blur(state: State<AppState>) -> bool {
    state.hide_on_blur.load(Ordering::Relaxed)
}

#[tauri::command]
fn set_hide_on_blur(app: AppHandle, state: State<AppState>, enabled: bool) -> bool {
    state.hide_on_blur.store(enabled, Ordering::Relaxed);
    sync_tray_checks(&app);
    enabled
}

#[tauri::command]
fn get_auto_clipboard(state: State<AppState>) -> bool {
    state.auto_clipboard.load(Ordering::Relaxed)
}

#[tauri::command]
fn set_auto_clipboard(state: State<AppState>, enabled: bool) -> bool {
    state.auto_clipboard.store(enabled, Ordering::Relaxed);
    if let Ok(mut cb) = Clipboard::new() {
        if let Ok(text) = cb.get_text() {
            if let Ok(mut last) = state.last_clipboard.lock() {
                *last = text.trim().to_string();
            }
        }
    }
    enabled
}

#[tauri::command]
fn write_clipboard(state: State<AppState>, text: String) -> bool {
    match Clipboard::new().and_then(|mut cb| cb.set_text(text.clone())) {
        Ok(()) => {
            if let Ok(mut last) = state.last_clipboard.lock() {
                *last = text.trim().to_string();
            }
            true
        }
        Err(_) => false,
    }
}

#[tauri::command]
fn enter_fullscreen(app: AppHandle, state: State<AppState>) {
    if let Some(win) = app.get_webview_window("main") {
        set_fullscreen_state(&win, &state, true);
    }
}

#[tauri::command]
fn exit_fullscreen(app: AppHandle, state: State<AppState>) {
    if let Some(win) = app.get_webview_window("main") {
        set_fullscreen_state(&win, &state, false);
    }
}

#[tauri::command]
fn toggle_fullscreen(app: AppHandle, state: State<AppState>) {
    if let Some(win) = app.get_webview_window("main") {
        let is_max = win.is_maximized().unwrap_or(false);
        set_fullscreen_state(&win, &state, !is_max);
    }
}

#[tauri::command]
fn get_fullscreen(state: State<AppState>) -> bool {
    state.is_fullscreen.load(Ordering::Relaxed)
}

#[tauri::command]
async fn save_file(app: AppHandle, options: SaveFileOptions) -> FileDialogResult {
    let mut builder = app.dialog().file();
    if let Some(title) = options.title.as_deref() {
        builder = builder.set_title(title);
    }
    if let Some(default_path) = options.default_path.as_deref() {
        builder = builder.set_file_name(default_path);
    }
    if let Some(filters) = options.filters.as_ref() {
        for f in filters {
            let exts: Vec<&str> = f.extensions.iter().map(|s| s.as_str()).collect();
            builder = builder.add_filter(&f.name, &exts);
        }
    }

    let picked = builder.blocking_save_file();
    let Some(file_path) = picked else {
        return FileDialogResult {
            canceled: true,
            file_path: None,
            content: None,
            error: None,
        };
    };

    let path_buf = match file_path.into_path() {
        Ok(p) => p,
        Err(e) => {
            return FileDialogResult {
                canceled: true,
                file_path: None,
                content: None,
                error: Some(e.to_string()),
            }
        }
    };

    let content = options.content.unwrap_or_default();
    match std::fs::write(&path_buf, content) {
        Ok(()) => FileDialogResult {
            canceled: false,
            file_path: Some(path_buf.to_string_lossy().into_owned()),
            content: None,
            error: None,
        },
        Err(e) => FileDialogResult {
            canceled: true,
            file_path: None,
            content: None,
            error: Some(e.to_string()),
        },
    }
}

#[tauri::command]
async fn open_file(app: AppHandle, options: Option<OpenFileOptions>) -> FileDialogResult {
    let mut builder = app.dialog().file();
    if let Some(opts) = options.as_ref() {
        if let Some(title) = opts.title.as_deref() {
            builder = builder.set_title(title);
        }
        if let Some(filters) = opts.filters.as_ref() {
            for f in filters {
                let exts: Vec<&str> = f.extensions.iter().map(|s| s.as_str()).collect();
                builder = builder.add_filter(&f.name, &exts);
            }
        }
    }

    let picked = builder.blocking_pick_file();
    let Some(file_path) = picked else {
        return FileDialogResult {
            canceled: true,
            file_path: None,
            content: None,
            error: None,
        };
    };

    let path_buf = match file_path.into_path() {
        Ok(p) => p,
        Err(e) => {
            return FileDialogResult {
                canceled: true,
                file_path: None,
                content: None,
                error: Some(e.to_string()),
            }
        }
    };

    match std::fs::read_to_string(&path_buf) {
        Ok(content) => FileDialogResult {
            canceled: false,
            file_path: Some(path_buf.to_string_lossy().into_owned()),
            content: Some(content),
            error: None,
        },
        Err(e) => FileDialogResult {
            canceled: true,
            file_path: None,
            content: None,
            error: Some(e.to_string()),
        },
    }
}

#[tauri::command]
fn open_external(app: AppHandle, url: String) -> bool {
    let lower = url.to_ascii_lowercase();
    if !lower.starts_with("http://")
        && !lower.starts_with("https://")
        && !lower.starts_with("mailto:")
    {
        return false;
    }
    app.opener().open_url(url, None::<&str>).is_ok()
}

#[tauri::command]
fn notify(app: AppHandle, opts: NotifyOptions) -> bool {
    let title = opts.title.unwrap_or_else(|| "Clipbook".to_string());
    let body = opts.body.unwrap_or_default();
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .is_ok()
}

#[tauri::command]
fn quit_app(app: AppHandle, state: State<AppState>) {
    state.is_quitting.store(true, Ordering::Relaxed);
    app.exit(0);
}

fn start_clipboard_watcher(app: AppHandle) {
    std::thread::spawn(move || {
        let mut clipboard = Clipboard::new().ok();
        loop {
            let state = app.state::<AppState>();
            let visible = state.window_visible.load(Ordering::Relaxed);
            let sleep_ms = if visible {
                CLIPBOARD_MS_VISIBLE
            } else {
                CLIPBOARD_MS_HIDDEN
            };
            std::thread::sleep(Duration::from_millis(sleep_ms));

            if !state.auto_clipboard.load(Ordering::Relaxed) {
                continue;
            }

            if clipboard.is_none() {
                clipboard = Clipboard::new().ok();
            }
            let Some(cb) = clipboard.as_mut() else {
                continue;
            };

            let Ok(text) = cb.get_text() else {
                continue;
            };

            let trimmed = text.trim();
            if trimmed.is_empty() {
                continue;
            }

            let mut last = match state.last_clipboard.lock() {
                Ok(g) => g,
                Err(_) => continue,
            };

            if *last == trimmed {
                continue;
            }

            *last = trimmed.to_string();
            if trimmed.len() <= MAX_CLIPBOARD_LEN {
                let _ = app.emit("clipboard:changed", trimmed);
            }
        }
    });
}

fn setup_tray(app: &AppHandle) -> tauri::Result<()> {
    let show_hide = MenuItem::with_id(app, "toggle", "Show / Hide  (Alt+D)", true, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;
    let autostart_enabled = app.autolaunch().is_enabled().unwrap_or(false);
    let run_at_startup = CheckMenuItem::with_id(
        app,
        "autostart",
        "Run at startup",
        true,
        autostart_enabled,
        None::<&str>,
    )?;
    let hide_on_blur = CheckMenuItem::with_id(
        app,
        "hide_on_blur",
        "Hide when I switch apps",
        true,
        false,
        None::<&str>,
    )?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "quit", "Quit Clipbook", true, None::<&str>)?;

    let state = app.state::<AppState>();
    if let Ok(mut g) = state.tray_autostart.lock() {
        *g = Some(run_at_startup.clone());
    }
    if let Ok(mut g) = state.tray_hide_on_blur.lock() {
        *g = Some(hide_on_blur.clone());
    }

    let menu = Menu::with_items(
        app,
        &[
            &show_hide,
            &sep1,
            &run_at_startup,
            &hide_on_blur,
            &sep2,
            &quit,
        ],
    )?;

    let mut builder = TrayIconBuilder::new()
        .menu(&menu)
        .tooltip("Clipbook (Alt+D to toggle)")
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "toggle" => toggle_main_window(app),
            "autostart" => {
                let mgr = app.autolaunch();
                let next = !mgr.is_enabled().unwrap_or(false);
                if next {
                    let _ = mgr.enable();
                } else {
                    let _ = mgr.disable();
                }
                sync_tray_checks(app);
            }
            "hide_on_blur" => {
                let state = app.state::<AppState>();
                let next = !state.hide_on_blur.load(Ordering::Relaxed);
                state.hide_on_blur.store(next, Ordering::Relaxed);
                sync_tray_checks(app);
                let _ = app.emit("hideOnBlur:changed", next);
            }
            "quit" => {
                app.state::<AppState>()
                    .is_quitting
                    .store(true, Ordering::Relaxed);
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                toggle_main_window(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon().cloned() {
        builder = builder.icon(icon);
    }

    builder.build(app)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let shortcut_alt_d = Shortcut::new(Some(Modifiers::ALT), Code::KeyD);

    tauri::Builder::default()
        .manage(AppState::default())
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--hidden", "--startup"]),
        ))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, shortcut, event| {
                    if shortcut == &shortcut_alt_d && event.state() == ShortcutState::Pressed {
                        toggle_main_window(app);
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            get_auto_start,
            set_auto_start,
            set_always_on_top,
            get_hide_on_blur,
            set_hide_on_blur,
            get_auto_clipboard,
            set_auto_clipboard,
            write_clipboard,
            enter_fullscreen,
            exit_fullscreen,
            toggle_fullscreen,
            get_fullscreen,
            save_file,
            open_file,
            open_external,
            notify,
            quit_app,
        ])
        .setup(move |app| {
            let handle = app.handle().clone();
            setup_tray(&handle)?;
            let _ = app.global_shortcut().register(shortcut_alt_d);
            start_clipboard_watcher(handle.clone());

            if let Some(win) = app.get_webview_window("main") {
                let win_clone = win.clone();
                let app_handle = handle.clone();
                win.on_window_event(move |event| {
                    let state = app_handle.state::<AppState>();
                    match event {
                        WindowEvent::CloseRequested { api, .. } => {
                            if !state.is_quitting.load(Ordering::Relaxed) {
                                api.prevent_close();
                                hide_main_window(&app_handle);
                            }
                        }
                        WindowEvent::Resized(_) => {
                            let is_max = win_clone.is_maximized().unwrap_or(false);
                            let prev = state.is_fullscreen.swap(is_max, Ordering::Relaxed);
                            if prev != is_max {
                                let _ = app_handle.emit("fullscreen:changed", is_max);
                            }
                        }
                        WindowEvent::Focused(false) => {
                            if !state.hide_on_blur.load(Ordering::Relaxed) {
                                return;
                            }
                            let seq = {
                                let mut g = match state.blur_seq.lock() {
                                    Ok(g) => g,
                                    Err(_) => return,
                                };
                                *g = g.wrapping_add(1);
                                *g
                            };
                            let app_for_blur = app_handle.clone();
                            let win_for_blur = win_clone.clone();
                            std::thread::spawn(move || {
                                std::thread::sleep(Duration::from_millis(150));
                                let st = app_for_blur.state::<AppState>();
                                let current_seq = st.blur_seq.lock().map(|g| *g).unwrap_or(0);
                                if current_seq == seq
                                    && st.hide_on_blur.load(Ordering::Relaxed)
                                    && !win_for_blur.is_focused().unwrap_or(false)
                                {
                                    hide_main_window(&app_for_blur);
                                }
                            });
                        }
                        WindowEvent::Focused(true) => {
                            if let Ok(mut g) = state.blur_seq.lock() {
                                *g = g.wrapping_add(1);
                            }
                        }
                        _ => {}
                    }
                });
            }

            if !should_start_hidden() {
                show_main_window(&handle);
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Clipbook");
}
