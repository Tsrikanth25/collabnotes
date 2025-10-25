import React, { useContext, useMemo, useEffect, useState } from 'react'
import { NotesContext } from '../context/NotesContext'
import { AuthContext } from '../context/AuthContext'
import { Link } from 'react-router-dom'

export default function Categories() {
  const { notes } = useContext(NotesContext)
  const { token } = useContext(AuthContext)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    if (!token) return

    fetch('http://localhost:8081/api/categories', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then(data => setCategories(data))
      .catch(err => console.error('Failed to fetch categories', err))
  }, [token])

  const counts = useMemo(() => {
    const m = {}
    notes.forEach(n => {
      const c = n.category || 'Other'
      m[c] = (m[c] || 0) + 1
    })
    return m
  }, [notes])

  return (
    <div>
      <h2>Categories</h2>
      <p>Click a category to view notes in that category.</p>
      {categories.map(c => (
        <div key={c.name}>
         <Link to={`/categories/${encodeURIComponent(c.name)}`}>

            📁 {c.name} ({counts[c.name] || 0})
          </Link>
        </div>
      ))}
    </div>
  )
}

