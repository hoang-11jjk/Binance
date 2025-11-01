import styled from "styled-components";

type FormInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id?: string;
  className?: string;
};

const Wrapper = styled.div`
  .inputGroup {
    font-family: "Segoe UI", sans-serif;
    margin: 0.5rem 0 0.5rem 0;
    position: relative;
    width: 100%;
  }

  .inputGroup input {
    font-size: 0.95rem;
    padding: 0.8rem 0.9rem;
    outline: none;
    border: 2px solid rgb(55, 65, 81); /* gray-700 */
    background-color: rgba(31, 41, 55, 0.4); /* gray-800/40 */
    color: #e5e7eb; /* gray-200 */
    border-radius: 0.75rem;
    width: 100%;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
  }

  .inputGroup input:hover {
    border-color: rgba(234, 179, 8, 0.5); /* yellow-500/50 */
    background-color: rgba(31, 41, 55, 0.55);
  }

  .inputGroup input:focus {
    border-color: rgb(234, 179, 8);
    box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.3);
  }

  .inputGroup label {
    font-size: 0.95rem;
    position: absolute;
    left: 0;
    padding: 0 0.5rem;
    margin-left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    transition: all 0.25s ease;
    color: #9ca3af; /* gray-400 */
    background-color: transparent;
  }

  /* Float label to top when focused or has value */
  .inputGroup input:focus ~ label,
  .inputGroup input:not(:placeholder-shown) ~ label {
    top: 0;
    transform: translateY(-50%) scale(0.85);
    color: rgb(234, 179, 8); /* yellow-500 */
    background: linear-gradient(to bottom, transparent 0%, transparent 40%, rgba(11, 15, 26, 0.95) 40%, rgba(11, 15, 26, 0.95) 100%);
    padding: 0 0.4rem;
  }
`;

export default function FormInput({ label, id, className = "", placeholder, ...props }: FormInputProps) {
  const inputId = id || props.name || `fi-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <Wrapper className={className}>
      <div className="inputGroup">
        <input id={inputId} placeholder={placeholder} {...props} />
        <label htmlFor={inputId}>{label}</label>
      </div>
    </Wrapper>
  );
}
