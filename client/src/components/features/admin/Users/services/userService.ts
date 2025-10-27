import apiRequest from '../../../../../api/apiRequest';
import type { User, UserApiResponse } from '../../../../../types/user';
import { mapUserApiToUser, mapUsersApiToUsers } from '../../../../../types/user';

const USER_ENDPOINT = 'users';

export const getAllUsers = async (): Promise<User[]> => {
  const users = await apiRequest<UserApiResponse[]>(USER_ENDPOINT, 'GET');
  return mapUsersApiToUsers(users);
};

export const updateUserStatus = async (userId: string, isActive: boolean): Promise<User> => {
  const updatedUser = await apiRequest<UserApiResponse>(`${USER_ENDPOINT}/${userId}`, 'PATCH', {
    status: isActive,
  });

  return mapUserApiToUser(updatedUser);
};

export default {
  getAllUsers,
  updateUserStatus,
};
