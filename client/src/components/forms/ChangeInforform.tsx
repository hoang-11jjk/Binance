import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { UpdateUserInformationPayload } from '../features/user/Information/services/userInformationService';
import FormInput from '../ui/Input/FormInput';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^0\d{8,10}$/;

type GenderOption = 'male' | 'female';

type ChangeInforFormProps = {
  initialValues: UpdateUserInformationPayload;
  onClose: () => void;
  onSubmit: (payload: UpdateUserInformationPayload) => void | Promise<void>;
  isSubmitting?: boolean;
  errorMessage?: string | null;
};

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  gender: GenderOption;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const mapInitialGender = (gender: boolean): GenderOption => (gender ? 'male' : 'female');

const ChangeInforform = ({
  initialValues,
  onClose,
  onSubmit,
  isSubmitting = false,
  errorMessage = null,
}: ChangeInforFormProps) => {
  const initialFormState = useMemo<FormState>(
    () => ({
      fullName: initialValues.fullName ?? '',
      email: initialValues.email ?? '',
      phone: initialValues.phone ?? '',
      gender: mapInitialGender(initialValues.gender),
    }),
    [initialValues]
  );

  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setFormState(initialFormState);
    setErrors({});
  }, [initialFormState]);

  const validate = (state: FormState): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedFullName = state.fullName.trim();
    const trimmedEmail = state.email.trim();
    const trimmedPhone = state.phone.trim();

    if (trimmedFullName.length === 0) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (!emailRegex.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!phoneRegex.test(trimmedPhone)) {
      nextErrors.phone = 'Phone number must start with 0 and contain 9-11 digits.';
    }

    if (!state.gender) {
      nextErrors.gender = 'Please select a gender.';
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

    const payload: UpdateUserInformationPayload = {
      fullName: formState.fullName.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      gender: formState.gender === 'male',
    };

    await onSubmit(payload);
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleInputChange = <Field extends keyof FormState>(field: Field, value: FormState[Field]) => {
    setFormState((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };

  const disableSubmit = isSubmitting;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0b0f1a]/95 shadow-2xl ring-1 ring-yellow-500/20 border border-yellow-500/10">
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-2xl font-semibold text-gray-200">Change Information</h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 text-gray-400 transition hover:bg-gray-800 hover:text-yellow-400"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 flex flex-col space-y-4">
          <div className="flex flex-col gap-5">
            <div>
              <FormInput
                label="Name *"
                type="text"
                value={formState.fullName}
                onChange={(event) => handleInputChange('fullName', event.target.value)}
                className="w-full"
              />
              {errors.fullName && <p className="mt-1 text-sm text-red-400">{errors.fullName}</p>}
            </div>

            <div>
              <FormInput
                label="Email *"
                type="email"
                value={formState.email}
                onChange={(event) => handleInputChange('email', event.target.value)}
                className="w-full"
              />
              {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
            </div>

            <div>
              <FormInput
                label="Phone *"
                type="tel"
                value={formState.phone}
                onChange={(event) => handleInputChange('phone', event.target.value)}
                className="w-full"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-400">{errors.phone}</p>}
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-300">
                Gender <span className="text-red-400">*</span>
              </label>
              <select
                value={formState.gender}
                onChange={(event) => handleInputChange('gender', event.target.value as GenderOption)}
                className="w-full rounded-xl border border-gray-700 bg-gray-800/60 px-4 py-3 text-gray-200 shadow-sm focus:border-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/30"
              >
                <option className="bg-gray-900" value="male">Male</option>
                <option className="bg-gray-900" value="female">Female</option>
              </select>
              {errors.gender && <p className="mt-1 text-sm text-red-400">{errors.gender}</p>}
            </div>
          </div>

          {errorMessage && <p className="mt-4 text-sm text-red-400">{errorMessage}</p>}

          <div className="mt-6 flex justify-end gap-3 border-t border-gray-800 pt-4">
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
              disabled={disableSubmit}
              className="rounded-md bg-yellow-500 px-5 py-2.5 font-semibold text-gray-900 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangeInforform;
