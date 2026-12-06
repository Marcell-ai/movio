// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("proxy token gate", () => {
  it("allows visitors through when a server token is configured", () => {
    vi.stubEnv("TMDB_API_READ_ACCESS_TOKEN", `eyJ.${"a".repeat(40)}.signature`);

    const response = proxy(new NextRequest("http://localhost/"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
  });

  it("redirects visitors to setup when no token is configured", () => {
    vi.stubEnv("TMDB_API_READ_ACCESS_TOKEN", "");

    const response = proxy(new NextRequest("http://localhost/"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/setup");
  });
});
