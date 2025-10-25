import React, { createContext, useContext, useEffect, useState } from 'react'
import { AuthContext } from './AuthContext'

const NotesContext = createContext()

const NotesProvider = ({ children }) => {
  const { token, userId } = useContext(AuthContext)
  const [notes, setNotes] = useState([])

  const fetchNotes = async () => {
    try {
      if (!userId) throw new Error('User ID is missing')

      console.log('Sending token:', token)
      console.log('Fetching notes for userId:', userId)

      const response = await fetch(`http://localhost:8081/api/users/${userId}/notes`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to fetch notes: ${errorText}`)
      }

      const userWithNotes = await response.json()

      // ✅ Extract notes array from response
      const notesArray = Array.isArray(userWithNotes.notes) ? userWithNotes.notes : []
      setNotes(notesArray)
    } catch (err) {
      console.error('Failed to fetch notes', err)
    }
  }


useEffect(() => {
   console.log('Token:', token)
   console.log('User ID:', userId)
   if (token && userId) fetchNotes()
}, [token, userId])

  const addNote = async (note) => {
    const noteWithUser = {
      ...note,
      collaboratorIds: [userId] // ✅ Ensure the creator is included
    }

    const response = await fetch('http://localhost:8081/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(noteWithUser)
    })

    const newNote = await response.json()
    setNotes(prev => [newNote, ...prev])
  }

  const updateNote = async (id, updates) => {
    const response = await fetch(`http://localhost:8081/api/notes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(updates)
    })
    const updatedNote = await response.json()
    setNotes(prev => prev.map(n => n.id === id ? updatedNote : n))
  }

  const deleteNote = async (id) => {
    await fetch(`http://localhost:8081/api/notes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  const togglePin = async (id) => {
    const note = notes.find(n => n.id === id)
    await updateNote(id, { pinned: !note.pinned })
  }

  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, togglePin }}>
      {children}
    </NotesContext.Provider>
  )
}
export { NotesContext, NotesProvider }