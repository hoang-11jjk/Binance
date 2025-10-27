import { type ChangeEvent, type FC, type FormEvent, useEffect, useState } from "react";
import { Trash2, Upload, X } from "lucide-react";

export type FormCategoryPayload = {
  name: string;
  image: File | null;
  removeImage: boolean;
};

type FormCategoryModalProps = {
  onClose: () => void;
  onSubmit: (payload: FormCategoryPayload) => void;
  isSubmitting?: boolean;
  initialName?: string;
  initialImageUrl?: string;
  errorMessage?: string | null;
};

const FormCategoryModal: FC<FormCategoryModalProps> = ({
  onClose,
  onSubmit,
  isSubmitting = false,
  initialName = "",
  initialImageUrl = "",
  errorMessage = null,
}) => {
  const [name, setName] = useState(initialName);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initialImageUrl);
  const [isImageRemoved, setIsImageRemoved] = useState(false);

  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  useEffect(() => {
    setImageFile(null);
    setPreviewUrl(initialImageUrl);
    setIsImageRemoved(false);
  }, [initialImageUrl]);

  useEffect(() => {
    if (!imageFile) {
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSubmit({
      name: name.trim(),
      image: imageFile,
      removeImage:
        !imageFile && isImageRemoved && Boolean(initialImageUrl),
    });
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setPreviewUrl("");
    setIsImageRemoved(true);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    setIsImageRemoved(false);
    if (!file && !initialImageUrl) {
      setPreviewUrl("");
    }
  };

  const isSaveDisabled = isSubmitting || name.trim().length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">
            {initialName ? "Edit Category" : "Add Category"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            placeholder="Enter category name"
          />

          <label
            htmlFor="category-image"
            className="mb-4 flex h-12 cursor-pointer items-center justify-center rounded-md bg-orange-500 text-white transition-colors hover:bg-orange-600"
          >
            <Upload className="mr-2 h-5 w-5" />
            Upload image
            <input
              id="category-image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {previewUrl && (
            <div className="mb-6 flex items-center justify-between rounded-md bg-slate-50 p-2">
              <div className="flex items-center gap-3">
                <img
                  src={previewUrl}
                  alt="preview"
                  className="h-12 w-12 rounded border object-cover"
                />
                <span className="text-sm text-slate-700">
                  {imageFile?.name ?? "Current image"}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="rounded-full p-2 text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                aria-label="Remove image"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          )}

          {errorMessage && (
            <p className="mb-4 text-sm text-rose-500">{errorMessage}</p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaveDisabled}
              className={`rounded-md bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-orange-300 ${
                isSaveDisabled ? "cursor-not-allowed opacity-70" : "hover:bg-orange-600"
              }`}
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormCategoryModal;
