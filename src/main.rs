mod scoring;

use std::io::{Read, Write};
use std::net::{Ipv4Addr, SocketAddr, TcpStream};
use std::time::Duration;

use axum::http::{HeaderValue, StatusCode, header};
use axum::response::IntoResponse;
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

fn app() -> Router {
    Router::new()
        .route(
            "/",
            asset!("index.html", "text/html; charset=utf-8", "no-cache"),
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
            "/assets/animal-fennec.webp",
            asset!(
                "assets/animal-fennec.webp",
                "image/webp",
                "max-age=31536000"
            ),
        )
        .route(
            "/fonts/grandstander.woff2",
            asset!("fonts/grandstander.woff2", "font/woff2", "max-age=31536000"),
        )
        .route(
            "/fonts/figtree.woff2",
            asset!("fonts/figtree.woff2", "font/woff2", "max-age=31536000"),
        )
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
