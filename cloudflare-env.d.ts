declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    ADMIN_EMAIL?: string;
    ADMIN_EMAIL_ALT?: string;
    BREVO_STORAGE_KEY?: string;
    BUCKET?: R2Bucket;
  }
}
