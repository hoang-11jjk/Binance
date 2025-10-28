import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

export type ChangePasswordPayload = {
  oldPassword: string;
  newPassword: string;
};

type ChangePasswordFormProps = {
  onClose: () => void;
  onSubmit: (payload: ChangePasswordPayload) => void | Promise<void>;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  currentPassword: string;
};

type FormState = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const MIN_PASSWORD_LENGTH = 6;

const ChangePasswordForm = ({
  onClose,
  onSubmit,
  isSubmitting = false,
  errorMessage = null,
  currentPassword,
}: ChangePasswordFormProps) => {
  const [formState, setFormState] = useState<FormState>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const resetForm = () => {
    setFormState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setErrors({});
  };

  const handleClose = () => {
    if (!isSubmitting) {
      resetForm();
      onClose();
    }
  };

  const validate = (state: FormState): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedOld = state.oldPassword.trim();
    const trimmedNew = state.newPassword.trim();
    const trimmedConfirm = state.confirmPassword.trim();

    if (trimmedOld.length === 0) {
      nextErrors.oldPassword = 'Please enter your current password.';
    } else if (trimmedOld !== currentPassword) {
      nextErrors.oldPassword = 'Current password is incorrect.';
    }

    if (trimmedNew.length < MIN_PASSWORD_LENGTH) {
      nextErrors.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    } else if (trimmedNew === trimmedOld) {
      nextErrors.newPassword = 'New password must be different from the current password.';
    }

    if (trimmedConfirm.length === 0) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (trimmedConfirm !== trimmedNew) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(formState);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      oldPassword: formState.oldPassword.trim(),
      newPassword: formState.newPassword.trim(),
    });

    if (!isSubmitting) {
      resetForm();
    }
  };

  const handleInputChange = <Field extends keyof FormState>(field: Field, value: FormState[Field]) => {
    setFormState((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-2xl font-semibold text-slate-900">Change Password</h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4 px-6 pb-6">
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Current Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="Enter your current password"
              value={formState.oldPassword}
              onChange={(event) => handleInputChange('oldPassword', event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            {errors.oldPassword && <p className="mt-1 text-sm text-red-500">{errors.oldPassword}</p>}
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">
              New Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="Enter new password"
              value={formState.newPassword}
              onChange={(event) => handleInputChange('newPassword', event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            {errors.newPassword && <p className="mt-1 text-sm text-red-500">{errors.newPassword}</p>}
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={formState.confirmPassword}
              onChange={(event) => handleInputChange('confirmPassword', event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>
            )}
          </div>

          {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-slate-700 transition hover:bg-slate-100"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordForm;
