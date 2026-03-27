export interface AccessPayload {
  sub: string;
  email: string;
}

export interface RefreshPayload extends AccessPayload {
  tokenId: string;
}
