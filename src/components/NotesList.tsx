import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText } from 'lucide-react';
import { Note } from '../types/Note';
import { groupNotesByDate } from '../utils/dateUtils';
import NoteCard from './NoteCard';

interface NotesListProps {
  notes: Note[];
  onEditNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  onViewNote: (note: Note) => void;
}

const NotesList: React.FC<NotesListProps> = ({
  notes,
  onEditNote,
  onDeleteNote,
  onViewNote,
}) => {
  if (notes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <FileText className="w-12 h-12 text-gray-300 mb-6" />
        <h3 className="text-xl font-light text-gray-900 mb-2">No notes yet</h3>
        <p className="text-gray-500 text-sm max-w-md">
          Start writing your first note to capture your thoughts and ideas.
        </p>
      </motion.div>
    );
  }

  const groupedNotes = groupNotesByDate(notes);

  return (
    <div className="space-y-12">
      <AnimatePresence>
        {Object.entries(groupedNotes).map(([dateGroup, groupNotes]) => (
          <motion.div
            key={dateGroup}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
              {dateGroup}
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={onEditNote}
                  onDelete={onDeleteNote}
                  onClick={onViewNote}
                />
              ))}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotesList;
