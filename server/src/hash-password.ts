import { hashPassword } from "./auth.js";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error("Gunakan: npx tsx src/hash-password.ts <kata-sandi-minimal-8-karakter>");
  process.exit(1);
}

console.log(`ADMIN_PASSWORD_HASH=${hashPassword(password)}`);
