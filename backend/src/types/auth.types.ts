export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface CredentialsInput {
  email: string;
  password: string;
}
