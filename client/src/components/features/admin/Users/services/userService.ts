import apiRequest from '../../../../../api/apiRequest';
import type { User, UserApiResponse } from '../../../../../types/user';
import { mapUsersApiToUsers } from '../../../../../types/user';

const USER_ENDPOINT = 'users';

export const getAllUsers = async (): Promise<User[]> => {
  const users = await apiRequest<UserApiResponse[]>(USER_ENDPOINT, 'GET');
  return mapUsersApiToUsers(users);
};

export default {
  getAllUsers,
};
