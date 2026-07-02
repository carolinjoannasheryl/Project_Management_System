export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
};

export type LoginResponse = {
  message: string;
  token: string;
  user: AuthUser;
};

export type RegisterResponse = {
  message: string;
  user: AuthUser;
};
