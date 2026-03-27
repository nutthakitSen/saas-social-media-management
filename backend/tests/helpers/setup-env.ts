process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??=
  "postgresql://postgres:postgres@localhost:5432/auth_service?schema=public";
process.env.JWT_ACCESS_SECRET ??= "test_access_secret_123456";
process.env.JWT_REFRESH_SECRET ??= "test_refresh_secret_123456";
