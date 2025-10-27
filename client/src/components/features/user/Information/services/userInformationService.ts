import apiRequest from '../../../../../api/apiRequest';
import type { UserType } from '../../../../../slices/user/userAuthSlice';

export type UpdateUserInformationPayload = {
  fullName: string;
  email: string;
  phone: string;
  gender: boolean;
};

export const getUserInformation = async (userId: string | number): Promise<UserType> => {
  const response = await apiRequest<UserType>(`users/${userId}`, 'GET');
  return response;
};

export const updateUserInformation = async (
  userId: string | number,
  payload: UpdateUserInformationPayload
): Promise<UserType> => {
  const response = await apiRequest<UserType>(`users/${userId}`, 'PATCH', payload);
  return response;
};

export default {
  getUserInformation,
  updateUserInformation,
};
