import { useState } from 'react';
import ChangeInforform from '../../../../../forms/ChangeInforform';
import ChangePasswordForm, {
  type ChangePasswordPayload,
} from '../../../../../forms/ChangePasswordForm';
import { useAppDispatch, useAppSelector } from '../../../../../../hooks/useRedux';
import { setUser } from '../../../../../../slices/user/userAuthSlice';
import {
  updateUserInformation,
  updateUserPassword,
  type UpdateUserInformationPayload,
} from '../../services/userInformationService';

const  ProfileForm = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.userAuth.user);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [passwordSubmitError, setPasswordSubmitError] = useState<string | null>(null);

  const handleOpenModal = () => {
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!isSubmitting) {
      setIsModalOpen(false);
    }
  };

  const handleSubmit = async (payload: UpdateUserInformationPayload) => {
    if (!user) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const updatedUser = await updateUserInformation(user.id, payload);
      dispatch(setUser(updatedUser));

      setIsModalOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to update information. Please try again.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenPasswordModal = () => {
    setPasswordSubmitError(null);
    setIsPasswordModalOpen(true);
  };

  const handleClosePasswordModal = () => {
    if (!isPasswordSubmitting) {
      setIsPasswordModalOpen(false);
    }
  };

  const handlePasswordSubmit = async ({ oldPassword, newPassword }: ChangePasswordPayload) => {
    if (!user) {
      return;
    }

    if (user.password !== oldPassword) {
      setPasswordSubmitError('Current password is incorrect.');
      return;
    }

    try {
      setIsPasswordSubmitting(true);
      setPasswordSubmitError(null);

      const updatedUser = await updateUserPassword(user.id, { password: newPassword });
      dispatch(setUser(updatedUser));

      setIsPasswordModalOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to update password. Please try again.';
      setPasswordSubmitError(message);
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  if (!user) {
    return (
      <section className="bg-transparent">
        <h2 className="mb-8 text-center text-3xl font-bold text-yellow-500 tracking-wide">
          Manage Personal Information
        </h2>
        <p className="text-center text-gray-400">User information is unavailable.</p>
      </section>
    );
  }

  return (
    <section className="bg-transparent">
      <h2 className="mb-8 text-center text-3xl font-bold text-yellow-500 tracking-wide">
        Manage Personal Information
      </h2>

      <form className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label className="mb-2 block font-medium text-gray-300">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            value={user.fullName}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-gray-700 bg-gray-800/40 px-4 py-3 text-gray-200 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-gray-300">
            Email <span className="text-red-400">*</span>
          </label>
          <input
            type="email"
            value={user.email}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-gray-700 bg-gray-800/40 px-4 py-3 text-gray-200 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-gray-300">
            Phone <span className="text-red-400">*</span>
          </label>
          <input
            value={user.phone}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-gray-700 bg-gray-800/40 px-4 py-3 text-gray-200 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-gray-300">
            Gender <span className="text-red-400">*</span>
          </label>
          <input
            value={user.gender ? 'Male' : 'Female'}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-gray-700 bg-gray-800/40 px-4 py-3 text-gray-200 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>
      </form>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <button
          type="button"
          onClick={handleOpenModal}
          className="rounded-xl border-2 border-yellow-500/30 bg-yellow-500/10 px-6 py-4 font-semibold text-yellow-500 transition hover:bg-yellow-500/20 hover:border-yellow-500/50 active:scale-[0.98] shadow-lg shadow-yellow-500/10"
        >
          Change Information
        </button>
        <button
          type="button"
          onClick={handleOpenPasswordModal}
          className="rounded-xl border-2 border-yellow-500/30 bg-yellow-500/10 px-6 py-4 font-semibold text-yellow-500 transition hover:bg-yellow-500/20 hover:border-yellow-500/50 active:scale-[0.98] shadow-lg shadow-yellow-500/10"
        >
          Change Password
        </button>
      </div>

      {isModalOpen && (
        <ChangeInforform
          initialValues={{
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            gender: user.gender,
          }}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          errorMessage={submitError}
        />
      )}
      {isPasswordModalOpen && (
        <ChangePasswordForm
          currentPassword={user.password}
          onClose={handleClosePasswordModal}
          onSubmit={handlePasswordSubmit}
          isSubmitting={isPasswordSubmitting}
          errorMessage={passwordSubmitError}
        />
      )}
    </section>
  );
};

export default ProfileForm;
