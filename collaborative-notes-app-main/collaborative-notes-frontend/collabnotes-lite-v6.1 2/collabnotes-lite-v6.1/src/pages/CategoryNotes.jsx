import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import NoteCard from "../components/NoteCard"; // ✅ import it

export default function CategoryNotes() {
  const { categoryName } = useParams();
  const { token } = useContext(AuthContext);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!categoryName) return;

    const fetchNotesByCategory = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(
          `http://localhost:8081/api/notes/category/name/${encodeURIComponent(categoryName)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setNotes(res.data);
      } catch (err) {
        console.error("❌ Failed to fetch notes by category:", err);
        setError("Failed to load notes for this category.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotesByCategory();
  }, [categoryName, token]);

  if (loading) return <p className="text-gray-500">Loading notes...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">{categoryName} Notes</h2>

      {notes.length === 0 ? (
        <p className="text-gray-400 italic">No notes found in this category.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onTogglePin={() => console.log("Toggle pin clicked for", note.id)}
              onDelete={() => console.log("Delete clicked for", note.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
