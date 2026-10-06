import "dotenv/config";

// Stop right away, with a clear message, when a needed setting is missing.
// Without this the server starts fine and only fails later, on the first login.
const missing = ["DATABASE_URL", "JWT_SECRET"].filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing in .env: ${missing.join(", ")}. See .env.example.`);
  process.exit(1);
}

const { default: app } = await import("./app.js");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
