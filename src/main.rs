mod scoring;

use std::io::{Read, Write};
use std::net::{Ipv4Addr, SocketAddr, TcpStream};
use std::time::Duration;

use axum::extract::Path;
use axum::http::{HeaderMap, HeaderValue, StatusCode, header};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use tower_http::compression::CompressionLayer;
use tower_http::set_header::SetResponseHeaderLayer;

const DEFAULT_PORT: u16 = 4280;

/// Serves a file from `static/`, built into the binary.
macro_rules! asset {
    ($path:literal, $type:literal, $cache:literal) => {
        get(|| async {
            (
                [
                    (header::CONTENT_TYPE, $type),
                    (header::CACHE_CONTROL, $cache),
                ],
                include_bytes!(concat!("../static/", $path)).as_slice(),
            )
        })
    };
}

/// The iPhone and iPad launch images in `static/splash/`, built into the binary.
macro_rules! launch_images {
    ($($name:literal),* $(,)?) => {
        &[$(($name, include_bytes!(concat!("../static/splash/", $name)).as_slice())),*]
    };
}

const LAUNCH_IMAGES: &[(&str, &[u8])] = launch_images!(
    "1080x2340.png",
    "1125x2436.png",
    "1170x2532.png",
    "1179x2556.png",
    "1206x2622.png",
    "1242x2688.png",
    "1260x2736.png",
    "1284x2778.png",
    "1290x2796.png",
    "1320x2868.png",
    "1488x2266.png",
    "1536x2048.png",
    "1620x2160.png",
    "1640x2360.png",
    "1668x2388.png",
    "1668x2420.png",
    "2048x1536.png",
    "2048x2732.png",
    "2064x2752.png",
    "2160x1620.png",
    "2266x1488.png",
    "2360x1640.png",
    "2388x1668.png",
    "2420x1668.png",
    "2732x2048.png",
    "2752x2064.png",
    "750x1334.png",
    "828x1792.png",
);

async fn launch_image(Path(name): Path<String>) -> Response {
    match LAUNCH_IMAGES.iter().find(|(n, _)| *n == name) {
        Some((_, bytes)) => (
            [
                (header::CONTENT_TYPE, "image/png"),
                (header::CACHE_CONTROL, "max-age=86400"),
            ],
            *bytes,
        )
            .into_response(),
        None => StatusCode::NOT_FOUND.into_response(),
    }
}

fn app() -> Router {
    Router::new()
        .route("/", get(index))
        .route(
            "/manifest.webmanifest",
            asset!(
                "manifest.webmanifest",
                "application/manifest+json",
                "no-cache"
            ),
        )
        .route(
            "/sw.js",
            asset!("sw.js", "text/javascript; charset=utf-8", "no-cache"),
        )
        .route(
            "/icons/icon-192.png",
            asset!("icons/icon-192.png", "image/png", "max-age=86400"),
        )
        .route(
            "/icons/icon-512.png",
            asset!("icons/icon-512.png", "image/png", "max-age=86400"),
        )
        .route(
            "/icons/maskable-512.png",
            asset!("icons/maskable-512.png", "image/png", "max-age=86400"),
        )
        .route(
            "/icons/apple-touch-icon.png",
            asset!("icons/apple-touch-icon.png", "image/png", "max-age=86400"),
        )
        .route(
            "/share.jpg",
            asset!("share.jpg", "image/jpeg", "max-age=86400"),
        )
        .route(
            "/screenshots/scoring.webp",
            asset!("screenshots/scoring.webp", "image/webp", "max-age=86400"),
        )
        .route(
            "/screenshots/results.webp",
            asset!("screenshots/results.webp", "image/webp", "max-age=86400"),
        )
        .route(
            "/app.css",
            asset!("app.css", "text/css; charset=utf-8", "no-cache"),
        )
        .route(
            "/app.js",
            asset!("app.js", "text/javascript; charset=utf-8", "no-cache"),
        )
        .route(
            "/scene.js",
            asset!("scene.js", "text/javascript; charset=utf-8", "no-cache"),
        )
        .route(
            "/fireworks.js",
            asset!("fireworks.js", "text/javascript; charset=utf-8", "no-cache"),
        )
        .route(
            "/icon.svg",
            asset!("icon.svg", "image/svg+xml", "max-age=86400"),
        )
        .route(
            "/assets/logo.webp",
            asset!("assets/logo.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/sky-0.webp",
            asset!("assets/sky-0.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/sky-1.webp",
            asset!("assets/sky-1.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/sky-2.webp",
            asset!("assets/sky-2.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/sky-3.webp",
            asset!("assets/sky-3.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/card-0.webp",
            asset!("assets/card-0.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/card-1.webp",
            asset!("assets/card-1.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/card-2.webp",
            asset!("assets/card-2.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/card-3.webp",
            asset!("assets/card-3.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/card-4.webp",
            asset!("assets/card-4.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/card-5.webp",
            asset!("assets/card-5.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/assets/animal-bird.webp",
            asset!("assets/animal-bird.webp", "image/webp", "max-age=31536000"),
        )
        .route(
            "/fonts/grandstander.woff2",
            asset!("fonts/grandstander.woff2", "font/woff2", "max-age=31536000"),
        )
        .route(
            "/fonts/figtree.woff2",
            asset!("fonts/figtree.woff2", "font/woff2", "max-age=31536000"),
        )
        .route("/splash/{name}", get(launch_image))
        .route("/api/score", post(score))
        .route("/healthz", get(|| async { "ok" }))
        .layer(SetResponseHeaderLayer::overriding(
            header::CONTENT_SECURITY_POLICY,
            HeaderValue::from_static(
                "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
            ),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::X_CONTENT_TYPE_OPTIONS,
            HeaderValue::from_static("nosniff"),
        ))
        .layer(CompressionLayer::new())
}

/// The page, with this site's own address filled in: link previews need full URLs.
async fn index(headers: HeaderMap) -> impl IntoResponse {
    let public_url = std::env::var("HARMONIZE_PUBLIC_URL").ok();
    let page = include_str!("../static/index.html").replace(
        "__ORIGIN__",
        &escape(&origin(public_url.as_deref(), &headers)),
    );
    (
        [
            (header::CONTENT_TYPE, "text/html; charset=utf-8"),
            (header::CACHE_CONTROL, "no-cache"),
        ],
        page,
    )
}

/// The site's address, like `https://harmonize.example.com`. `HARMONIZE_PUBLIC_URL` wins when
/// set; otherwise it's the address the page was asked for, including through a reverse proxy.
fn origin(public_url: Option<&str>, headers: &HeaderMap) -> String {
    if let Some(url) = public_url.map(str::trim).filter(|u| !u.is_empty()) {
        return url.trim_end_matches('/').to_string();
    }
    let first = |name: &str| {
        headers
            .get(name)
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.split(',').next())
            .map(str::trim)
    };
    // Only a plain host name, so a made-up Host header can't put anything else in the page.
    let host = first("x-forwarded-host")
        .or_else(|| first("host"))
        .filter(|h| {
            !h.is_empty()
                && h.chars()
                    .all(|c| c.is_ascii_alphanumeric() || ".-:[]".contains(c))
        })
        .unwrap_or("localhost");
    let scheme = match first("x-forwarded-proto") {
        Some("https") => "https",
        _ => "http",
    };
    format!("{scheme}://{host}")
}

fn escape(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('"', "&quot;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
}

async fn score(Json(game): Json<scoring::Game>) -> impl IntoResponse {
    scoring::score(&game)
        .map(Json)
        .map_err(|e| (StatusCode::UNPROCESSABLE_ENTITY, e))
}

fn port() -> u16 {
    match std::env::var("PORT") {
        Ok(p) => p
            .parse()
            .unwrap_or_else(|_| panic!("PORT must be a port number, not {p:?}")),
        Err(_) => DEFAULT_PORT,
    }
}

/// The Docker image has no shell or curl, so the binary checks itself.
fn healthy() -> std::io::Result<bool> {
    let address = SocketAddr::from((Ipv4Addr::LOCALHOST, port()));
    let mut stream = TcpStream::connect_timeout(&address, Duration::from_secs(3))?;
    stream.set_read_timeout(Some(Duration::from_secs(3)))?;
    stream.write_all(b"GET /healthz HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n")?;
    let mut reply = String::new();
    stream.read_to_string(&mut reply)?;
    Ok(reply.starts_with("HTTP/1.1 200"))
}

/// As the container's first process it has to handle SIGTERM itself, or `docker stop` hangs.
async fn stopped() {
    use tokio::signal::unix::{SignalKind, signal};
    let mut term = signal(SignalKind::terminate()).expect("listen for SIGTERM");
    tokio::select! {
        _ = term.recv() => {}
        _ = tokio::signal::ctrl_c() => {}
    }
}

#[tokio::main]
async fn main() {
    if std::env::args().nth(1).as_deref() == Some("healthcheck") {
        std::process::exit(if healthy().unwrap_or(false) { 0 } else { 1 });
    }
    let port = port();
    let listener = tokio::net::TcpListener::bind((Ipv4Addr::UNSPECIFIED, port))
        .await
        .unwrap_or_else(|e| panic!("can't listen on port {port}: {e}"));
    println!("Harmonize is running at http://localhost:{port}");
    axum::serve(listener, app())
        .with_graceful_shutdown(stopped())
        .await
        .expect("server failed");
}

#[cfg(test)]
mod tests {
    use axum::http::HeaderMap;

    use crate::LAUNCH_IMAGES;

    fn headers(pairs: &[(&'static str, &str)]) -> HeaderMap {
        let mut map = HeaderMap::new();
        for (name, value) in pairs {
            map.insert(*name, value.parse().unwrap());
        }
        map
    }

    #[test]
    fn works_out_the_sites_address() {
        let origin = super::origin;
        assert_eq!(
            origin(None, &headers(&[("host", "192.168.1.178:4280")])),
            "http://192.168.1.178:4280"
        );
        let proxied = headers(&[
            ("host", "harmonize:4280"),
            ("x-forwarded-host", "games.example.com"),
            ("x-forwarded-proto", "https"),
        ]);
        assert_eq!(origin(None, &proxied), "https://games.example.com");
        assert_eq!(
            origin(Some("https://scores.example.com/"), &proxied),
            "https://scores.example.com"
        );
        assert_eq!(origin(Some(" "), &proxied), "https://games.example.com");
        let forged = headers(&[("host", "evil.com\"><script>")]);
        assert_eq!(origin(None, &forged), "http://localhost");
        assert_eq!(origin(None, &HeaderMap::new()), "http://localhost");
    }

    /// Every launch image the page names is built in, and every one built in is named.
    #[test]
    fn launch_images_match_the_page() {
        let page = include_str!("../static/index.html");
        let named: Vec<&str> = page
            .split("href=\"/splash/")
            .skip(1)
            .map(|rest| &rest[..rest.find('"').unwrap()])
            .collect();
        let built: Vec<&str> = LAUNCH_IMAGES.iter().map(|(n, _)| *n).collect();
        let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("static/splash");
        let mut files: Vec<String> = std::fs::read_dir(dir)
            .unwrap()
            .map(|e| e.unwrap().file_name().into_string().unwrap())
            .collect();
        files.sort();
        let mut sorted = named.clone();
        sorted.sort();
        assert_eq!(
            sorted, built,
            "index.html and LAUNCH_IMAGES name different launch images"
        );
        assert_eq!(
            files, built,
            "static/splash and LAUNCH_IMAGES have different launch images"
        );
    }

    /// Every file the page can load is saved for offline use, and every saved file exists.
    #[test]
    fn offline_list_matches_the_files() {
        let sw = include_str!("../static/sw.js");
        let list = &sw[sw.find("const FILES = [").unwrap()..];
        let list = &list[..list.find("];").unwrap()];
        let listed: Vec<&str> = list.split('\'').skip(1).step_by(2).collect();
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("static");
        for path in &listed {
            let file = if *path == "/" {
                "index.html"
            } else {
                &path[1..]
            };
            assert!(
                root.join(file).is_file(),
                "sw.js lists {path}, which isn't in static/"
            );
        }
        for dir in ["assets", "fonts", "icons"] {
            for entry in std::fs::read_dir(root.join(dir)).unwrap() {
                let name = entry.unwrap().file_name().into_string().unwrap();
                if name.ends_with(".txt") {
                    continue;
                }
                let path = format!("/{dir}/{name}");
                assert!(
                    listed.contains(&path.as_str()),
                    "sw.js doesn't save {path} for offline use"
                );
            }
        }
    }

    /// The shape the page sends, including fields it leaves out.
    #[test]
    fn reads_the_pages_json() {
        let game: super::scoring::Game = serde_json::from_str(
            r#"{"side":"A","players":[{"name":"Sam","trees":[1,0,2],"river":4,"cubes":null},{}]}"#,
        )
        .unwrap();
        let results = serde_json::to_value(super::scoring::score(&game).unwrap()).unwrap();
        assert_eq!(results["scores"][0]["total"], 23);
        assert_eq!(results["scores"][1]["rank"], 2);
    }
}
