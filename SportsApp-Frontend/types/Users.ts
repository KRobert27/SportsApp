export type UserInDTO = {
  username: string;
  email: string;
  password: string;
  fullname: string;
  birthDate: string;
  country: string;
  city: string;
};

export type UserOutDTO = {
  id: number;
  username: string;
  email: string;
  fullname: string;
  birthDate: string;
  country: string;
  city: string;
  avatarFilename: string;
  averageRating: number;
  reviewCount: number;
};

export type UserLogInDTO = {
  usernameOrEmail: string;
  password: string;
};

type UserLogInCredentials = {
  id: number;
  username: string;
  email: string;
};

export type UserLogInResponse = {
  access_token: string;
  refresh_token: string;
  user: UserLogInCredentials;
};

export type UserUpdateData = {
  fullname?: string;
  country?: string;
  city?: string;
};
