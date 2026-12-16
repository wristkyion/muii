use serde::Serialize;
#[allow(dead_code)]
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Source {
    Steam,
    Epic,
    Local,
}

#[derive(Debug, Clone, Serialize)]
pub struct Game {
    pub id: String,
    pub title: String,
    pub source: Source,
    pub install_dir: Option<String>,
    pub launch_uri: Option<String>,
    pub store_appid: Option<u32>,
}