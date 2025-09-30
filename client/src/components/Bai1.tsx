import axios from "axios";
import { useState } from "react";

const CLOUD_NAME = import.meta.env.VITE_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_UPLOAD_PRESET;
const URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

export default function UploadMultipleFile() {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState([]);

  const handleChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    setFiles(selectedFiles);

    const previewsList = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );
    setPreviews(previewsList);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("Please select at least one file.");
      return;
    }

    setLoading(true);

    try {
      const uploadPromises = files.map((file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);
        formData.append("cloud_name", CLOUD_NAME);
        return axios.post(URL, formData);
      });

      const responses = await Promise.all(uploadPromises);
      const urls = responses.map((res) => res.data.secure_url);

      setUploadedUrls(urls);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Preview before upload</h2>
      {previews.map((src, i) => (
        <img key={i} src={src} alt={`preview-${i}`} width={200} />
      ))}

      <h2>Uploaded images</h2>
      {uploadedUrls.map((src, i) => (
        <img key={i} src={src} alt={`uploaded-${i}`} width={200} />
      ))}

      {loading && <p>Uploading...</p>}

      <input type="file" multiple onChange={handleChange} />
      <button onClick={handleUpload}>Upload</button>
    </div>
  );
}
