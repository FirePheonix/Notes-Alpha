import React, { useState, useMemo } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import { Note, NoteFilter } from './types/Note';
import { useLocalStorage } from './hooks/useLocalStorage';
import NoteEditor from './components/NoteEditor';
import NoteViewer from './components/NoteViewer';
import NotesList from './components/NotesList';

function App() {
  const [notes, setNotes] = useLocalStorage<Note[]>('journal_notes', []);
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | undefined>();
  const [viewingNote, setViewingNote] = useState<Note | undefined>();
  const [filter, setFilter] = useState<NoteFilter>({
    searchQuery: '',
    selectedTags: [],
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  });

  // Get all available tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    notes.forEach(note => {
      note.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [notes]);

  // Filter and sort notes
  const filteredNotes = useMemo(() => {
    let filtered = notes.filter(note => {
      const matchesSearch = filter.searchQuery === '' || 
        note.title.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(filter.searchQuery.toLowerCase());

      const matchesTags = filter.selectedTags.length === 0 ||
        filter.selectedTags.every(tag => note.tags.includes(tag));

      return matchesSearch && matchesTags;
    });

    // Sort notes
    filtered.sort((a, b) => {
      const aValue = new Date(a[filter.sortBy]).getTime();
      const bValue = new Date(b[filter.sortBy]).getTime();
      return filter.sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });

    return filtered;
  }, [notes, filter]);

  const handleSaveNote = (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date();
    
    if (editingNote) {
      // Update existing note
      setNotes(prevNotes =>
        prevNotes.map(note =>
          note.id === editingNote.id
            ? { ...note, ...noteData, updatedAt: now }
            : note
        )
      );
    } else {
      // Create new note
      const newNote: Note = {
        id: uuidv4(),
        ...noteData,
        createdAt: now,
        updatedAt: now,
      };
      setNotes(prevNotes => [newNote, ...prevNotes]);
    }
    
    setEditingNote(undefined);
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setShowEditor(true);
    setViewingNote(undefined);
  };

  const handleDeleteNote = (id: string) => {
    if (window.confirm('Delete this note?')) {
      setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
      if (viewingNote?.id === id) {
        setViewingNote(undefined);
      }
    }
  };

  const handleViewNote = (note: Note) => {
    setViewingNote(note);
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
    setEditingNote(undefined);
  };

  const handleTagSelect = (tag: string) => {
    if (!filter.selectedTags.includes(tag)) {
      setFilter(prev => ({
        ...prev,
        selectedTags: [...prev.selectedTags, tag],
      }));
    }
  };

  const handleTagRemove = (tag: string) => {
    setFilter(prev => ({
      ...prev,
      selectedTags: prev.selectedTags.filter(t => t !== tag),
    }));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-light text-gray-900">Notes</h1>
              <p className="text-gray-500 text-sm mt-1">{notes.length} {notes.length === 1 ? 'note' : 'notes'}</p>
            </div>
            <button
              onClick={() => setShowEditor(true)}
              className="w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="mb-12">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search notes..."
              value={filter.searchQuery}
              onChange={(e) => setFilter(prev => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 transition-colors"
            />
          </div>

          {/* Selected Tags */}
          {filter.selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filter.selectedTags.map((tag) => (
                <motion.span
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  {tag}
                  <button
                    onClick={() => handleTagRemove(tag)}
                    className="hover:bg-gray-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              ))}
            </div>
          )}

          {/* Available Tags */}
          {allTags.length > 0 && (
            <div className="mt-6">
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagSelect(tag)}
                    disabled={filter.selectedTags.includes(tag)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      filter.selectedTags.includes(tag)
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notes List */}
        <NotesList
          notes={filteredNotes}
          onEditNote={handleEditNote}
          onDeleteNote={handleDeleteNote}
          onViewNote={handleViewNote}
        />
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showEditor && (
          <NoteEditor
            note={editingNote}
            onSave={handleSaveNote}
            onClose={handleCloseEditor}
          />
        )}
        {viewingNote && (
          <NoteViewer
            note={viewingNote}
            onClose={() => setViewingNote(undefined)}
            onEdit={handleEditNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
