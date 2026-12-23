// private resume link for cloudflare pages: /api/resume?k=<token>
// stays off (404) until the pages project has both of these:
//   RESUME_TOKEN   secret, any long random string
//   PRIVATE_FILES  r2 bucket binding holding resume.pdf
const privateHeaders = {
    'Cache-Control': 'private, no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'self'",
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Robots-Tag': 'noindex, nofollow'
};

// a wrong token looks the same as a page that doesn't exist
function notFound() {
    return new Response('Not Found', { status: 404, headers: privateHeaders });
}

// compare hashes in full so the time taken says nothing about the token
async function isSameToken(given, expected) {
    const encoder = new TextEncoder();
    const [a, b] = await Promise.all(
        [given, expected].map((text) => crypto.subtle.digest('SHA-256', encoder.encode(text)))
    );
    const left = new Uint8Array(a);
    const right = new Uint8Array(b);
    let difference = 0;
    left.forEach((byte, index) => {
        difference |= byte ^ right[index];
    });
    return difference === 0;
}

export async function onRequestGet({ request, env }) {
    const given = new URL(request.url).searchParams.get('k');
    if (!given || !env.RESUME_TOKEN || !env.PRIVATE_FILES || !await isSameToken(given, env.RESUME_TOKEN)) {
        return notFound();
    }

    const file = await env.PRIVATE_FILES.get('resume.pdf');
    if (!file) {
        return notFound();
    }

    return new Response(file.body, {
        headers: {
            ...privateHeaders,
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'inline; filename="kerwin-mok-resume.pdf"'
        }
    });
}
