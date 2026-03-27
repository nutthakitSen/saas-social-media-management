export interface AuthCredentialsRequestDto {
  email: string;
  password: string;
}

export interface AuthUserResponseDto {
  id: string;
  email: string;
}

export interface AuthSuccessResponseDto {
  user: AuthUserResponseDto;
}

export interface ErrorResponseDto {
  error: string;
}

export interface LogoutResponseDto {
  success: boolean;
}
