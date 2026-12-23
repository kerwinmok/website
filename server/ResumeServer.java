import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Executors;
import java.util.zip.GZIPOutputStream;

public class ResumeServer {
    // doubles as the allowlist, anything not in here (like .tex or .pdf) is a 404
    private static final Map<String, String> CONTENT_TYPES = new HashMap<>();
    private static final Set<String> COMPRESSED = Set.of(".html", ".css", ".js", ".json", ".svg", ".txt", ".xml");
    private static final int WORKER_THREADS = 4;

    static {
        CONTENT_TYPES.put(".html", "text/html; charset=utf-8");
        CONTENT_TYPES.put(".css", "text/css; charset=utf-8");
        CONTENT_TYPES.put(".js", "application/javascript; charset=utf-8");
        CONTENT_TYPES.put(".json", "application/json; charset=utf-8");
        CONTENT_TYPES.put(".png", "image/png");
        CONTENT_TYPES.put(".jpg", "image/jpeg");
        CONTENT_TYPES.put(".jpeg", "image/jpeg");
        CONTENT_TYPES.put(".webp", "image/webp");
        CONTENT_TYPES.put(".avif", "image/avif");
        CONTENT_TYPES.put(".svg", "image/svg+xml");
        CONTENT_TYPES.put(".xml", "application/xml; charset=utf-8");
        CONTENT_TYPES.put(".mp4", "video/mp4");
        CONTENT_TYPES.put(".woff2", "font/woff2");
        CONTENT_TYPES.put(".txt", "text/plain; charset=utf-8");
        CONTENT_TYPES.put(".ico", "image/x-icon");
    }

    // serves public/ by default, or another folder like dist/ when it's passed in
    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        Path siteDir = Paths.get(args.length > 0 ? args[0] : "public").toAbsolutePath().normalize();

        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.createContext("/", exchange -> handleRequest(exchange, siteDir));
        server.setExecutor(Executors.newFixedThreadPool(WORKER_THREADS));

        System.out.println("Resume site running at http://127.0.0.1:" + port);
        System.out.println("Serving files from " + siteDir);
        server.start();
    }

    private static void handleRequest(HttpExchange exchange, Path siteDir) throws IOException {
        try {
            Headers headers = exchange.getResponseHeaders();
            headers.set("X-Content-Type-Options", "nosniff");
            headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

            String method = exchange.getRequestMethod();
            if (!"GET".equals(method) && !"HEAD".equals(method)) {
                headers.set("Allow", "GET, HEAD");
                sendText(exchange, 405, "Method Not Allowed");
                return;
            }

            Path file = findFile(siteDir, exchange.getRequestURI().getPath());
            if (file == null) {
                sendNotFound(exchange, siteDir);
                return;
            }
            sendFile(exchange, file);
        } finally {
            exchange.close();
        }
    }

    private static void sendNotFound(HttpExchange exchange, Path siteDir) throws IOException {
        Path page404 = findFile(siteDir, "/404.html");
        if (page404 != null) {
            exchange.getResponseHeaders().set("Content-Type", CONTENT_TYPES.get(".html"));
            exchange.getResponseHeaders().set("Cache-Control", "no-cache");
            sendBytes(exchange, 404, Files.readAllBytes(page404), "HEAD".equals(exchange.getRequestMethod()));
            return;
        }
        sendText(exchange, 404, "Not Found");
    }

    // turn the url into a file we're willing to serve, or null
    private static Path findFile(Path siteDir, String urlPath) {
        String relative = urlPath == null ? "" : urlPath.replaceFirst("^/+", "");
        Path file;
        try {
            file = siteDir.resolve(relative).normalize();
        } catch (InvalidPathException e) {
            return null;
        }

        // Block path traversal by forcing all requests to remain under the site folder.
        if (!file.startsWith(siteDir)) {
            return null;
        }
        if (Files.isDirectory(file)) {
            file = file.resolve("index.html");
        }
        for (Path part : siteDir.relativize(file)) {
            if (part.toString().startsWith(".")) {
                return null;
            }
        }
        if (!CONTENT_TYPES.containsKey(extensionOf(file)) || !Files.isRegularFile(file)) {
            return null;
        }
        // Reject symlinks pointing outside the site root.
        try {
            if (!file.toRealPath().startsWith(siteDir.toRealPath())) {
                return null;
            }
        } catch (IOException e) {
            return null;
        }
        return file;
    }

    private static void sendFile(HttpExchange exchange, Path file) throws IOException {
        String extension = extensionOf(file);
        long size = Files.size(file);
        String etag = "W/\"" + Long.toHexString(size) + "-"
                + Long.toHexString(Files.getLastModifiedTime(file).toMillis()) + "\"";

        Headers headers = exchange.getResponseHeaders();
        headers.set("Content-Type", CONTENT_TYPES.get(extension));
        headers.set("ETag", etag);
        // pages and code are always rechecked so edits show up, photos and fonts can sit for an hour
        headers.set("Cache-Control", COMPRESSED.contains(extension) ? "no-cache" : "public, max-age=3600");

        if (etag.equals(exchange.getRequestHeaders().getFirst("If-None-Match"))) {
            exchange.sendResponseHeaders(304, -1);
            return;
        }

        boolean isHead = "HEAD".equals(exchange.getRequestMethod());
        if (COMPRESSED.contains(extension)) {
            headers.set("Vary", "Accept-Encoding");
            byte[] body = Files.readAllBytes(file);
            if (acceptsGzip(exchange)) {
                body = gzip(body);
                headers.set("Content-Encoding", "gzip");
            }
            sendBytes(exchange, 200, body, isHead);
            return;
        }

        if (isHead) {
            headers.set("Content-Length", Long.toString(size));
            exchange.sendResponseHeaders(200, -1);
            return;
        }
        // stream photos and clips straight from disk instead of holding them in memory
        exchange.sendResponseHeaders(200, size == 0 ? -1 : size);
        try (OutputStream os = exchange.getResponseBody()) {
            Files.copy(file, os);
        }
    }

    private static boolean acceptsGzip(HttpExchange exchange) {
        String accepted = exchange.getRequestHeaders().getFirst("Accept-Encoding");
        return accepted != null && accepted.toLowerCase().contains("gzip");
    }

    private static byte[] gzip(byte[] body) throws IOException {
        ByteArrayOutputStream compressed = new ByteArrayOutputStream(body.length / 3 + 64);
        try (GZIPOutputStream gzip = new GZIPOutputStream(compressed)) {
            gzip.write(body);
        }
        return compressed.toByteArray();
    }

    private static void sendText(HttpExchange exchange, int statusCode, String message) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
        sendBytes(exchange, statusCode, message.getBytes(StandardCharsets.UTF_8),
                "HEAD".equals(exchange.getRequestMethod()));
    }

    private static void sendBytes(HttpExchange exchange, int statusCode, byte[] body, boolean isHead) throws IOException {
        if (isHead) {
            exchange.getResponseHeaders().set("Content-Length", Integer.toString(body.length));
            exchange.sendResponseHeaders(statusCode, -1);
            return;
        }
        exchange.sendResponseHeaders(statusCode, body.length == 0 ? -1 : body.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(body);
        }
    }

    private static String extensionOf(Path file) {
        String name = file.getFileName().toString().toLowerCase();
        int dot = name.lastIndexOf('.');
        return dot < 0 ? "" : name.substring(dot);
    }
}
