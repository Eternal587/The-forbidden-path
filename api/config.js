export default function handler(req, res) {
  const allowedOrigin = "https://YOUR_GITHUB_USERNAME.github.io";

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Only return values that are safe to expose publicly in browser code
  const value = process.env.PUBLIC_CONFIG_VALUE ?? null;

  return res.status(200).json({
    publicConfigValue: value,
  });
}