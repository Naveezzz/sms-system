'use client';
import React from 'react';
import { Dialog } from '@headlessui/react';
import { FileText, FileImage, FileDown } from 'lucide-react';

const getFileType = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext)) return 'image';
  if (['pdf'].includes(ext)) return 'pdf';
  return 'other';
};

const FilePreviewModal = ({ isOpen, onClose, documentPaths = [] }) => {
  const baseUrl = 'http://localhost:5000/uploads/';

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl overflow-y-auto max-h-[90vh]">
          <Dialog.Title className="text-lg font-semibold mb-4">Document Preview</Dialog.Title>
          <div className="space-y-6">
            {documentPaths.map((file, idx) => {
              const fileType = getFileType(file);
              const fileUrl = `${baseUrl}${file}`;

              return (
                <div key={idx} className="border rounded-xl p-4 shadow-sm bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <p className="font-medium">{file}</p>
                    <a
                      href={fileUrl}
                      download
                      className="flex items-center gap-1 text-blue-600 hover:underline"
                    >
                      <FileDown className="w-4 h-4" />
                      Download
                    </a>
                  </div>

                  {fileType === 'image' ? (
                    <img src={fileUrl} alt={file} className="w-full h-auto rounded-xl border" />
                  ) : fileType === 'pdf' ? (
                    <iframe
                      src={fileUrl}
                      className="w-full h-[500px] rounded-xl border"
                      title={`PDF-${idx}`}
                    />
                  ) : (
                    <div className="flex items-center gap-2 text-gray-600">
                      <FileText className="w-6 h-6" />
                      <span>No preview available for this file type.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={onClose}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800"
            >
              Close
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default FilePreviewModal;
