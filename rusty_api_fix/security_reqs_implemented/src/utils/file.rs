use std::fs;
use std::io::{self, Write};
use std::path::{Path, PathBuf, Component};
use regex::Regex;
use urlencoding::decode;

fn normalize_sub_path(raw: &str) -> String {
    let decoded = decode(raw).unwrap_or_else(|_| raw.into());
    let mut s = decoded.replace('\\', "/");
    while s.starts_with('/') { s.remove(0); }  
    while s.contains("//") { s = s.replace("//", "/"); }
    s
}

pub fn secure_join_path(base: &Path, alias: &str, sub_path: &str) -> Option<PathBuf> {
    
    let alias_re = Regex::new(r"^[A-Za-z0-9_-]{1,64}$").ok()?;
    if !alias_re.is_match(alias) { return None; }

    let sub_norm = normalize_sub_path(sub_path);

    let sp = Path::new(&sub_norm);
    if sp.is_absolute() { return None; }
    for c in sp.components() {
        match c {
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => return None,
            _ => {}
        }
    }

    let base_canon = base.canonicalize().ok()?;
    let alias_root = base_canon.join(alias);
    let alias_anchor = if alias_root.exists() {
        let ac = alias_root.canonicalize().ok()?;
        if !ac.starts_with(&base_canon) { return None; }
        ac
    } else {
        alias_root
    };

    let full_path = if sub_norm.is_empty() { alias_anchor.clone() } else { alias_anchor.join(sp) };


    if full_path.exists() {
        if let Ok(fp_canon) = full_path.canonicalize() {
            if !fp_canon.starts_with(&alias_anchor) { return None; }
        }
    } else if let Some(parent) = full_path.parent() {
        if let Ok(pc) = parent.canonicalize() {
            if !pc.starts_with(&alias_anchor) { return None; }
        }
    }

    Some(full_path)
}
 

pub fn read_drop(alias: &str, path: &str) -> io::Result<String> {
    let full_path = secure_join_path(Path::new("uploads"), alias, path)
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path"))?;
    let contents = fs::read_to_string(full_path)?;

    Ok(contents)
}

pub fn upload_drop(alias: &str, path: &str, file_bytes: &[u8]) -> io::Result<String> {
    println!("[upload_drop] alias: '{}', path: '{}'", alias, path);

    let full_path = secure_join_path(Path::new("uploads"), alias, path)
        .ok_or_else(|| {
            println!("❌ secure_join_path failed!");
            io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path")
        })?;

    println!("[upload_drop] full path after canonicalization: {:?}", full_path);

    if let Some(parent) = full_path.parent() {
        println!("Creating parent dirs: {:?}", parent);
        fs::create_dir_all(parent)?;
    }

    let mut file = fs::File::create(&full_path)?;
    file.write_all(file_bytes)?;

    println!("[upload_drop] ✅ Write succeeded");
    Ok("file uploaded".to_string())
}



pub fn list_drop(alias: &str, path: &str) -> io::Result<String> {
    let full_path = secure_join_path(Path::new("uploads"), alias, path)
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path"))?;
    let mut results = vec![];

    for entry in fs::read_dir(full_path)? {
        let entry = entry?;
        let filename = entry.file_name();
        results.push(filename.to_string_lossy().to_string());

    }
    Ok(results.join("\n"))
    
}
pub fn root_list_drop(alias: &str) -> io::Result<String> {
    let full_path = secure_join_path(Path::new("uploads"), alias, "")
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path"))?;

    let mut results = vec![];

    for entry in fs::read_dir(full_path)? {
        let entry = entry?;
        let filename = entry.file_name();
        results.push(filename.to_string_lossy().to_string());
    }
    Ok(results.join("\n"))
}

pub fn export_drop(alias: &str, path: &str) -> io::Result<Vec<u8>> {
    let full_path = secure_join_path(Path::new("uploads"), alias, path)
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path"))?;

    let content = fs::read(full_path)?;

    Ok(content)

}
pub fn create_directory(alias: &str, path: &str) -> io::Result<String> {
    let full_path = secure_join_path(Path::new("uploads"), alias, path)
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path"))?;

    fs::create_dir_all(&full_path)?;

    Ok("Directory created".to_string())
}

pub fn delete_directory(alias: &str, path: &str) -> io::Result<String> {
    let full_path = secure_join_path(Path::new("uploads"), alias, path)
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "Invalid Path"))?;

    fs::remove_dir_all(&full_path)?;
    Ok(format!("Directory deleted {}", full_path.display()))
}