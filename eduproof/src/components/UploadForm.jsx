import React from 'react';

const UploadForm = ({ onUpload }) => {
  return (
    <div className="glass" style={{ padding: '30px', maxWidth: '400px' }}>
      <h3>Upload Submission</h3>
      <div style={{ border: '2px dashed rgba(255,255,255,0.2)', padding: '40px', marginTop: '20px', textAlign: 'center', borderRadius: '10px' }}>
        <input type="file" id="file" hidden onChange={(e) => onUpload(e.target.files[0].name)} />
        <label htmlFor="file" style={{ cursor: 'pointer', color: '#94a3b8' }}>
          Select Document to Hash
        </label>
      </div>
      <button className="glass-button" style={{ width: '100%', marginTop: '20px', background: 'rgba(59, 130, 246, 0.2)' }}>
        Push to Blockchain
      </button>
    </div>
  );
};

export default UploadForm;