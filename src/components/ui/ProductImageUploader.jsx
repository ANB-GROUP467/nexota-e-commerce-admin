import { ImagePlus, Link2, Trash2, UploadCloud, X } from "lucide-react";

function ProductImageUploader({
  imageUrls,
  imageFiles,
  onUrlsChange,
  onFilesChange,
  onRemoveFile,
}) {
  const handleFiles = (event) => {
    const files = Array.from(event.target.files || []);
    onFilesChange(files);
    event.target.value = "";
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-black text-[#0D1B3E]">
            <ImagePlus size={18} />
            Product Images
          </h3>

          <p className="mt-1 text-xs font-bold text-slate-500">
            Upload images from your computer. They will be uploaded to
            Cloudinary by backend.
          </p>
        </div>

        <label className="relative inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#015DF0] px-4 text-sm font-black text-white transition hover:bg-[#0A4CD6] active:scale-[0.98]">
          <UploadCloud size={18} />
          Upload Images
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFiles}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>

      <label className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3">
        <Link2 size={18} className="mt-1 shrink-0 text-slate-400" />

        <textarea
          value={imageUrls}
          onChange={(event) => onUrlsChange(event.target.value)}
          placeholder="Optional image URLs, comma separated"
          className="min-h-20 w-full resize-none border-0 bg-transparent text-sm font-bold outline-none placeholder:text-slate-400"
        />
      </label>

      {imageFiles.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imageFiles.map((file, index) => {
            const preview = URL.createObjectURL(file);

            return (
              <div
                key={`${file.name}-${index}`}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <img
                  src={preview}
                  alt={file.name}
                  className="aspect-square w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => onRemoveFile(index)}
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white text-red-600 shadow-md transition hover:bg-red-50"
                  aria-label="Remove image"
                >
                  <X size={15} />
                </button>

                <div className="absolute inset-x-0 bottom-0 truncate bg-[#0D1B3E]/80 px-2 py-1 text-xs font-bold text-white">
                  {file.name}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {imageFiles.length > 0 && (
        <button
          type="button"
          onClick={() => imageFiles.forEach((_, index) => onRemoveFile(index))}
          className="mt-3 inline-flex items-center gap-2 text-sm font-black text-red-600"
        >
          <Trash2 size={16} />
          Clear selected images
        </button>
      )}
    </section>
  );
}

export default ProductImageUploader;
