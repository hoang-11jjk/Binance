import styled from "styled-components";

type NormalInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  className?: string;
};

const Wrapper = styled.div`
  .input {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto",
      "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans",
      "Helvetica Neue", sans-serif;
    font-weight: 500;
    font-size: 0.95rem;
    color: #e5e7eb; /* gray-200 */
    background-color: rgba(31, 41, 55, 0.6); /* gray-800/60 */
    box-shadow: 0 0 8px rgba(0, 0, 0, 0.5), 0 0 0 3px transparent;
    border-radius: 0.75rem;
    border: 1px solid rgb(55, 65, 81); /* gray-700 */
    outline: none;
    padding: 0.625rem 0.875rem;
    width: 100%;
    transition: box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
  }

  .input::placeholder {
    color: #6b7280; /* gray-500 */
  }

  .input:hover {
    border-color: rgba(234, 179, 8, 0.5); /* yellow-500/50 */
    background-color: rgba(31, 41, 55, 0.7);
  }

  .input:focus {
    box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.3);
    border-color: rgb(234, 179, 8);
  }

  .input:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background-color: rgba(17, 24, 39, 0.5); /* gray-900/50 */
  }
`;

export default function NormalInput({ className = "", ...props }: NormalInputProps) {
  return (
    <Wrapper>
      <input className={`input ${className}`.trim()} {...props} />
    </Wrapper>
  );
}
