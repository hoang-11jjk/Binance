export interface UserApiResponse {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: boolean;
  status: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  status: 'Active' | 'Deactivate';
}

export const mapUserApiToUser = (apiUser: UserApiResponse): User => ({
  id: String(apiUser.id ?? ''),
  name: apiUser.fullName ?? '',
  email: apiUser.email ?? '',
  phone: apiUser.phone ?? '',
  gender: apiUser.gender ? 'Male' : 'Female',
  status: apiUser.status ? 'Active' : 'Deactivate',
});

export const mapUsersApiToUsers = (apiUsers: UserApiResponse[]): User[] =>
  apiUsers.map(mapUserApiToUser);
