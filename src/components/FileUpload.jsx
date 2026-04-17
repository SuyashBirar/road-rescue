import { useState } from 'react';
import { UploadCloud, X } from 'lucide-react';






export const FileUpload = ({ onFilesChange, maxFiles = 5 }) => {
  const [previews, setPreviews] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleFileChange = (e) => {
    if (!e.target.files) return;

    const filesArray = Array.from(e.target.files);

    // Check limit
    if (selectedFiles.length + filesArray.length > maxFiles) {
      alert(`You can only upload up to ${maxFiles} images.`);
      return;
    }

    const newFiles = [...selectedFiles, ...filesArray];
    setSelectedFiles(newFiles);
    onFilesChange(newFiles);

    const newPreviews = filesArray.map((file) => ({
      url: URL.createObjectURL(file),
      name: file.name
    }));

    setPreviews([...previews, ...newPreviews]);
  };

  const removeFile = (index) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    const updatedPreviews = previews.filter((_, i) => i !== index);

    setSelectedFiles(updatedFiles);
    setPreviews(updatedPreviews);
    onFilesChange(updatedFiles);
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors">
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          id="file-upload"
          onChange={handleFileChange} />
        
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
          <UploadCloud className="w-10 h-10 text-gray-400 mb-2" />
          <span className="text-sm font-medium">Click to upload images</span>
          <span className="text-xs text-gray-500 mt-1">JPEG, PNG up to 5MB</span>
        </label>
      </div>

      {previews.length > 0 &&
      <div className="flex gap-4 flex-wrap">
          {previews.map((preview, index) =>
        <div key={index} className="relative w-24 h-24 group">
              <img src={preview.url} alt={preview.name} className="w-full h-full object-cover rounded shadow-sm border border-gray-200" />
              <button
            type="button"
            onClick={() => removeFile(index)}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
            
                <X className="w-4 h-4" />
              </button>
            </div>
        )}
        </div>
      }
    </div>);

};