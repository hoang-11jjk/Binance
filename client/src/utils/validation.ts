const isRequired = (value: string): boolean => value.trim().length > 0;

const isValidEmail = (email: string): boolean => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email.trim().toLowerCase());
};

const hasMinLength = (value: string, minLength: number): boolean => value.trim().length >= minLength;

const hasUppercase = (value: string): boolean => /[A-Z]/.test(value);

const hasSpecialCharacter = (value: string): boolean => /[^A-Za-z0-9]/.test(value);

export { isRequired, isValidEmail, hasMinLength, hasUppercase, hasSpecialCharacter };
