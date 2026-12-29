export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getEnv } = await import("./app/_lib/env");
    getEnv();
  }
}
