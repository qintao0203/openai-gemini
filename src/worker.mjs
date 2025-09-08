const BASE_URL = "https://generativelanguage.googleapis.com";
const API_CLIENT = "genai-js/0.21.0"; // from original file

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const handleOPTIONS = () => {
  return new Response(null, { headers: corsHeaders });
};

const handleError = (err) => {
  console.error(err);
  return new Response(JSON.stringify({ error: err.message }), {
    status: 500,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
};

export default {
  async fetch (request) {
    if (request.method === "OPTIONS") {
      return handleOPTIONS();
    }

    try {
      const { pathname, search } = new URL(request.url);

      const targetUrl = new URL(pathname + search, BASE_URL);

      const fwdHeaders = new Headers(request.headers);
      fwdHeaders.delete("host");
      fwdHeaders.set("x-goog-api-client", API_CLIENT);

      const auth = fwdHeaders.get("Authorization");
      if (auth) {
        const apiKey = auth.split(" ")[1];
        if (apiKey) {
          fwdHeaders.set("x-goog-api-key", apiKey);
        }
        fwdHeaders.delete("Authorization");
      }

      const response = await fetch(targetUrl, {
        method: request.method,
        headers: fwdHeaders,
        body: request.body,
        duplex: 'half',
      });

      const responseHeaders = new Headers(response.headers);
      Object.entries(corsHeaders).forEach(([key, value]) => {
        responseHeaders.set(key, value);
      });
      responseHeaders.set("Access-Control-Expose-Headers", "*");


      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
      });

    } catch (err) {
      return handleError(err);
    }
  }
};