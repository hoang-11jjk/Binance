type AddButtonProps = {
  label?: string;
  onClick?: () => void;
  className?: string;
};

export default function AddButton({
  label = 'Add',
  onClick,
  className = '',
}: AddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`bg-indigo-600 text-white font-medium px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors ${className}`}
    >
      {label}
    </button>
  );
}
