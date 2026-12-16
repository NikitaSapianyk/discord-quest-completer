use std::path::PathBuf;

fn main() {
    // The dummy "game" runner is embedded into the final binary with `include_bytes!`,
    // so it has to be built and copied to `src-tauri/resources/` BEFORE compiling the app.
    // (`pnpm sync:runner` does both steps.)
    let target_os = std::env::var("CARGO_CFG_TARGET_OS").unwrap_or_default();

    let runner_file = match target_os.as_str() {
        "windows" => Some("src-win.exe"),
        "linux" => Some("src-linux"),
        "macos" => Some("src-darwin"),
        _ => None,
    };

    if let Some(file) = runner_file {
        let path = PathBuf::from("resources").join(file);
        println!("cargo:rerun-if-changed={}", path.display());
        if !path.exists() {
            panic!(
                "\n\nEmbedded runner `{}` not found.\nRun `pnpm sync:runner` first to build it and copy it into src-tauri/resources/.\n",
                path.display()
            );
        }
    }

    tauri_build::build();
}
