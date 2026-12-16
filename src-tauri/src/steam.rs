use std::{fs, path::PathBuf};

use crate::models::{Game, Source};

#[derive(Debug, Clone)]
enum Tok {
    Str(String),
    Open,
    Close,
}

// Valve KeyValues format (used by libraryfolders.vdf and appmanifest_*.acf)
#[derive(Debug)]
enum Vdf {
    Str(String),
    Obj(Vec<(String, Vdf)>),
}

fn tokenize(s: &str) -> Vec<Tok> {
    let mut out = Vec::new();
    let mut chars = s.chars().peekable();
    while let Some(c) = chars.next() {
        match c {
            '{' => out.push(Tok::Open),
            '}' => out.push(Tok::Close),
            '"' => {
                let mut buf = String::new();
                while let Some(ch) = chars.next() {
                    match ch {
                        '"' => break,
                        '\\' => {
                            if let Some(n) = chars.next() {
                                buf.push(n);
                            }
                        }
                        _ => buf.push(ch),
                    }
                }
                out.push(Tok::Str(buf));
            }
            '/' if chars.peek() == Some(&'/') => {
                for ch in chars.by_ref() {
                    if ch == '\n' {
                        break;
                    }
                }
            }
            _ => {}
        }
    }
    out
}

fn parse_block(toks: &[Tok], pos: &mut usize) -> Vec<(String, Vdf)> {
    let mut out = Vec::new();
    while *pos < toks.len() {
        match &toks[*pos] {
            Tok::Close => {
                *pos += 1;
                break;
            }
            Tok::Open => *pos += 1,
            Tok::Str(key) => {
                *pos += 1;
                match toks.get(*pos) {
                    Some(Tok::Open) => {
                        *pos += 1;
                        let kids = parse_block(toks, pos);
                        out.push((key.clone(), Vdf::Obj(kids)));
                    }
                    Some(Tok::Str(v)) => {
                        out.push((key.clone(), Vdf::Str(v.clone())));
                        *pos += 1;
                    }
                    _ => {}
                }
            }
        }
    }
    out
}

fn parse(text: &str) -> Vec<(String, Vdf)> {
    let toks = tokenize(text);
    let mut pos = 0;
    parse_block(&toks, &mut pos)
}

fn get<'a>(fields: &'a [(String, Vdf)], key: &str) -> Option<&'a Vdf> {
    fields
        .iter()
        .find(|(k, _)| k.eq_ignore_ascii_case(key))
        .map(|(_, v)| v)
}

fn get_str(fields: &[(String, Vdf)], key: &str) -> Option<String> {
    match get(fields, key)? {
        Vdf::Str(s) => Some(s.clone()),
        _ => None,
    }
}

fn children(v: &Vdf) -> &[(String, Vdf)] {
    match v {
        Vdf::Obj(c) => c,
        Vdf::Str(_) => &[],
    }
}

fn steam_root() -> Option<PathBuf> {
    #[cfg(windows)]
    {
        use winreg::{enums::HKEY_CURRENT_USER, RegKey};
        if let Ok(key) = RegKey::predef(HKEY_CURRENT_USER).open_subkey("Software\\Valve\\Steam") {
            if let Ok(p) = key.get_value::<String, _>("SteamPath") {
                let path = PathBuf::from(p);
                if path.exists() {
                    return Some(path);
                }
            }
        }
    }
    let fallback = PathBuf::from(r"C:\Program Files (x86)\Steam");
    fallback.exists().then_some(fallback)
}

pub fn scan() -> Result<Vec<Game>, String> {
    let root = steam_root().ok_or("Steam install not found")?;

    // Start with the main library, then add any extra library folders
    let mut libraries = vec![root.clone()];
    let vdf_path = root.join("steamapps").join("libraryfolders.vdf");
    if let Ok(text) = fs::read_to_string(&vdf_path) {
        let top = parse(&text);
        if let Some(lf) = get(&top, "libraryfolders") {
            for (_, entry) in children(lf) {
                if let Some(p) = get_str(children(entry), "path") {
                    let path = PathBuf::from(p);
                    if !libraries.contains(&path) {
                        libraries.push(path);
                    }
                }
            }
        }
    }

    // Read every appmanifest_*.acf in each library
    let mut games = Vec::new();
    for lib in &libraries {
        let apps_dir = lib.join("steamapps");
        let Ok(entries) = fs::read_dir(&apps_dir) else {
            continue;
        };
        for entry in entries.flatten() {
            let path = entry.path();
            let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("");
            if !(name.starts_with("appmanifest_") && name.ends_with(".acf")) {
                continue;
            }
            let Ok(text) = fs::read_to_string(&path) else {
                continue;
            };
            let tree = parse(&text);
            let Some(state) = get(&tree, "AppState") else {
                continue;
            };
            let fields = children(state);
            let (Some(appid), Some(title)) = (get_str(fields, "appid"), get_str(fields, "name"))
            else {
                continue;
            };
            let install_dir = get_str(fields, "installdir")
                .map(|d| apps_dir.join("common").join(d).to_string_lossy().into_owned());

            games.push(Game {
                id: format!("steam:{appid}"),
                title,
                source: Source::Steam,
                install_dir,
                launch_uri: Some(format!("steam://rungameid/{appid}")),
                store_appid: appid.parse().ok(),
            });
        }
    }

    games.sort_by(|a, b| a.title.to_lowercase().cmp(&b.title.to_lowercase()));
    Ok(games)
}