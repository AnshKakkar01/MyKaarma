import React, { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000"; // change if deployed

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setPdfFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!pdfFile) {
      alert("Please select a PDF first");
      return;
    }

    const formData = new FormData();
    formData.append("file", pdfFile);

    setUploadStatus("Uploading...");
    try {
      const res = await axios.post(`${API_BASE}/upload-pdf`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadStatus(`✅ Uploaded ${res.data.chunks_stored} chunks.`);
    } catch (err) {
      console.error(err);
      setUploadStatus("❌ Upload failed");
    }
  };

  const handleAsk = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setResponse("");

    try {
      const res = await axios.post(`${API_BASE}/ask`, { question });
      setResponse(res.data.response);
    } catch (err) {
      console.error(err);
      setResponse("❌ Something went wrong while fetching response.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">📄 PDF RAG Health Assistant</h1>

      {/* PDF Upload Section */}
      <div className="bg-white shadow-md p-6 rounded-2xl w-full max-w-md">
        <h2 className="text-lg font-semibold mb-2">Upload PDF</h2>
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="w-full border p-2 rounded-md"
        />
        <button
          onClick={handleUpload}
          className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Upload
        </button>
        {uploadStatus && <p className="mt-2 text-sm text-gray-600">{uploadStatus}</p>}
      </div>

      {/* Ask Section */}
      <div className="bg-white shadow-md p-6 rounded-2xl w-full max-w-md mt-8">
        <h2 className="text-lg font-semibold mb-2">Ask a Question</h2>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something about the uploaded PDF..."
          className="w-full border p-2 rounded-md h-24"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="mt-3 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Ask"}
        </button>
        {response && (
          <div className="mt-4 bg-gray-50 p-4 rounded-lg border">
            <p className="text-gray-800 whitespace-pre-line">{response}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
