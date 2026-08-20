use tauri_plugin_sql::{Migration, MigrationKind};

const DB_URL: &str = "sqlite:timetracker.db";

fn migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "create_time_entries_and_settings",
            sql: include_str!("../migrations/001_init.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "add_export_fields",
            sql: include_str!("../migrations/002_export_fields.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "add_date_format",
            sql: include_str!("../migrations/003_date_format.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "add_sound_enabled",
            sql: include_str!("../migrations/004_sound_enabled.sql"),
            kind: MigrationKind::Up,
        },
    ]
}

#[tauri::command]
fn write_export_file(path: String, contents: String) -> Result<(), String> {
    std::fs::write(&path, contents).map_err(|e| e.to_string())
}

#[tauri::command]
fn read_import_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations(DB_URL, migrations())
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![write_export_file, read_import_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
