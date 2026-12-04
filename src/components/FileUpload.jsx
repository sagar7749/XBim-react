import { useState } from "react";
import axios from "axios";
import Xbimviewer from "./Xbimviewer";

// Backend URL: set VITE_API_URL on Vercel, falls back to the local .NET API
const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:5084").replace(/\/$/, "");

const SAMPLE_WEXBIM = "/sample/SampleHouse.wexbim";
const SAMPLE_IFC = "/sample/SampleHouse.ifc";

// When axios gets an error with responseType "blob", the JSON body arrives as a Blob
async function readErrorMessage(err) {
    const data = err?.response?.data;
    if (data instanceof Blob) {
        try {
            const json = JSON.parse(await data.text());
            if (json?.message) return json.message;
        } catch { /* not JSON */ }
    }
    if (err?.response?.status === 413) return "File is too large for this demo (max 25 MB).";
    if (!err?.response) return "Could not reach the conversion server. It may be waking up — try again in a minute.";
    return "Failed to upload and convert file. Please try again.";
}

function FileUpload() {
    const [file, setFile] = useState(null);
    const [model, setModel] = useState(SAMPLE_WEXBIM); // show the sample house on first load
    const [modelName, setModelName] = useState("Sample building (preloaded)");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleFileChange = (event) => {
        setFile(event.target.files[0] || null);
        setError("");
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select an .ifc file to upload.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        setLoading(true);
        setError("");
        try {
            // Backend converts IFC -> wexBIM and returns the file itself
            const response = await axios.post(`${API_URL}/api/bimconversion/convert`, formData, {
                responseType: "blob",
            });
            setModel(response.data);
            setModelName(file.name.replace(/\.ifc$/i, ".wexbim"));
        } catch (err) {
            console.error("Error uploading file:", err);
            setError(await readErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-bar">
            <h2>IFC → wexBIM converter &amp; 3D viewer</h2>
            <p className="hint">
                Upload an IFC file to convert it on the .NET backend and view it in 3D.
                No file handy? <a href={SAMPLE_IFC} download>Download the sample IFC</a>.
            </p>
            <input type="file" accept=".ifc" onChange={handleFileChange} />
            <button onClick={handleUpload} disabled={loading}>
                {loading ? "Converting…" : "Upload and Convert"}
            </button>

            {error && <p className="error">{error}</p>}
            <p className="hint">Showing: {modelName}</p>

            <Xbimviewer model={model} />
        </div>
    );
}

export default FileUpload;
