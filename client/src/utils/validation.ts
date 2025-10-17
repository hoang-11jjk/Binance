const isRequired = (value: string): boolean => value.trim().length > 0;

const isValidEmail = (email: string): boolean => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email.trim().toLowerCase());
};

const hasMinLength = (value: string, minLength: number): boolean => value.trim().length >= minLength;

export { isRequired, isValidEmail, hasMinLength };
