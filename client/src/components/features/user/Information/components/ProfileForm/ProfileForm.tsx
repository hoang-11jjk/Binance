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
        <h2 className="mb-8 text-center text-4xl font-semibold text-indigo-600">
          Manage Personal Information
        </h2>
        <p className="text-center text-slate-600">User information is unavailable.</p>
      </section>
    );
  }

  return (
    <section className="bg-transparent">
      <h2 className="mb-8 text-center text-4xl font-semibold text-indigo-600">
        Manage Personal Information
      </h2>

      <form className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label className="mb-2 block font-medium text-slate-700">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            value={user.fullName}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-slate-700">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={user.email}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-slate-700">
            Phone <span className="text-red-500">*</span>
          </label>
          <input
            value={user.phone}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-slate-700">
            Gender <span className="text-red-500">*</span>
          </label>
          <input
            value={user.gender ? 'Male' : 'Female'}
            readOnly
            aria-readonly="true"
            className="w-full cursor-default rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 shadow-sm focus:outline-none focus:ring-0"
          />
        </div>
      </form>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <button
          type="button"
          onClick={handleOpenModal}
          className="rounded-2xl border-2 border-indigo-500 bg-indigo-50 px-6 py-4 font-semibold text-indigo-600 transition hover:bg-indigo-100 active:scale-[0.99]"
        >
          Change Information
        </button>
        <button
          type="button"
          onClick={handleOpenPasswordModal}
          className="rounded-2xl border-2 border-indigo-500 bg-indigo-50 px-6 py-4 font-semibold text-indigo-600 transition hover:bg-indigo-100 active:scale-[0.99]"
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
