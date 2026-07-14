import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app is a thin backend-for-frontend: every API call is proxied
  // server-side through route handlers in app/api/*, so there are no
  // rewrites and no CORS configuration to set here.

  // Dev-only: origins you load the dev server from on other devices (your
  // phone over the LAN). Next blocks cross-origin dev resources - HMR and
  // the refresh runtime - by default, and that block is what stops the page
  // from hydrating and breaks the demo when opened from another device.
  // Update this if your DHCP-assigned IP changes, or reserve a static IP.
  allowedDevOrigins: ["192.168.1.5"],
};

export default nextConfig;
