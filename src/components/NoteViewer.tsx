import React from 'react';
import { X, Edit } from 'lucide-react';
import { motion } from 'framer-motion';
import { Note } from '../types/Note';
import { formatDate } from '../utils/dateUtils';

interface NoteViewerProps {
  note: Note;
  onClose: () => void;
  onEdit: (note: Note) => void;
}

const NoteViewer: React.FC<NoteViewerProps> = ({ note, onClose, onEdit }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white z-50"
    >
      {/* Header */}
      <div className="border-b border-gray-100 p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-medium text-gray-900">
                {note.title || 'Untitled'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {formatDate(note.createdAt)}
              </p>
            </div>
          </div>
          <button
            onClick={() => onEdit(note)}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm"
          >
            Edit
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="space-y-8">
          {/* Content */}
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg font-light">
              {note.content}
            </p>
          </div>

          {/* Tags */}
          {note.tags.length > 0 && (
            <div className="space-y-4 border-t border-gray-100 pt-8">
              <div className="flex flex-wrap gap-2">
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default NoteViewer;
