/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Keep optimised Hotel-Spider photos in Vercel's image cache for 31 days instead of the 60-second
    // default, so visitors (and lab tests) are not left waiting while the original is fetched and resized again.
    minimumCacheTTL: 2678400,
remotePatterns: [
{
protocol: "https",
  hostname: "multimedia.hotel-spider.com",
  },
{
protocol: "https",
  hostname: "bs-image.myhostex.com",
  },
  ],
  },
  // No stays in Agra; send old links to the destinations list.
  async redirects() {
    return [{ source: "/destinations/agra", destination: "/destinations", permanent: true }];
  },
  // Open Agentic Web bundle at /open-agent/: public agent files need CORS so
  // other agent sites can read them. No business endpoint gets this header.
  async headers() {
    const cors = [{ key: "Access-Control-Allow-Origin", value: "*" }];
    return [
      { source: "/open-agent/agent-manifest.json", headers: cors },
      { source: "/open-agent/ritumbhara_booking.network.json", headers: cors },
      { source: "/open-agent/links.json", headers: cors },
      { source: "/open-agent/agent-mcp.json", headers: cors },
      { source: "/open-agent/.well-known/nsdeploy.json", headers: cors },
      { source: "/open-agent/.well-known/nsdeploy-agent.json", headers: cors },
      {
        source: "/open-agent/runtime/sandbox-worker.js",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'",
          },
        ],
      },
    ];
  },
  };
module.exports = nextConfig;
