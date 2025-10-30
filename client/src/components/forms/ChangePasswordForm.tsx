import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import FormInput from '../ui/Input/FormInput';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#0b0f1a]/95 shadow-2xl ring-1 ring-yellow-500/20 border border-yellow-500/10">
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-2xl font-semibold text-gray-200">Change Password</h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 text-gray-400 transition hover:bg-gray-800 hover:text-yellow-400"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4 px-6 pb-6">
          <div>
            <FormInput
              label="Current Password *"
              type="password"
              placeholder="Enter your current password"
              value={formState.oldPassword}
              onChange={(event) => handleInputChange('oldPassword', event.target.value)}
              className="w-full"
            />
            {errors.oldPassword && <p className="mt-1 text-sm text-red-400">{errors.oldPassword}</p>}
          </div>

          <div>
            <FormInput
              label="New Password *"
              type="password"
              placeholder="Enter new password"
              value={formState.newPassword}
              onChange={(event) => handleInputChange('newPassword', event.target.value)}
              className="w-full"
            />
            {errors.newPassword && <p className="mt-1 text-sm text-red-400">{errors.newPassword}</p>}
          </div>

          <div>
            <FormInput
              label="Confirm New Password *"
              type="password"
              placeholder="Confirm new password"
              value={formState.confirmPassword}
              onChange={(event) => handleInputChange('confirmPassword', event.target.value)}
              className="w-full"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>
            )}
          </div>

          {errorMessage && <p className="text-sm text-red-400">{errorMessage}</p>}

          <div className="flex justify-end gap-3 border-t border-gray-800 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md border border-gray-700 bg-gray-900/60 px-5 py-2.5 text-gray-300 transition hover:bg-gray-800"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-yellow-500 px-5 py-2.5 font-semibold text-gray-900 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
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
