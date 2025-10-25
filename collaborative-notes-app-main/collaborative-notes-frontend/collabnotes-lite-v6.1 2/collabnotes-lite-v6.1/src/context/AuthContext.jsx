import React, { createContext, useState } from 'react'

export const AuthContext = createContext()

const API_BASE_URL = 'http://localhost:8081/api/auth'

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem('currentUser'))
  const [userId, setUserId] = useState(() => {
    const stored = localStorage.getItem('userId')
    return stored ? parseInt(stored, 10) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = async (username, password) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password
        }),
      })

      if (!response.ok) {
        throw new Error('Invalid credentials')
      }


      // Store JWT token and username

      const data = await response.json()
      const jwtToken = data.token
      const userId = parseInt(data.userId, 10) // make sure your backend returns this

      localStorage.setItem('token', jwtToken)
      localStorage.setItem('currentUser', username)
      localStorage.setItem('userId', userId) // store userId
      setToken(jwtToken)
      setCurrentUser(username)
      setUserId(userId) // add this state
      setLoading(false)

      return { token: jwtToken }
    } catch (err) {
      setLoading(false)
      setError(err.message)
      throw err
    }
  }

  const register = async (username, password) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password
        }),
      })

      if (!response.ok) {
        throw new Error('Registration failed')
      }

      const data = await response.json()
      setLoading(false)

      return data
    } catch (err) {
      setLoading(false)
      setError(err.message)
      throw err
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('currentUser')
    setToken(null)
    setCurrentUser(null)
    setError(null)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        currentUser,
        userId,
        login,
        register,
        logout,
        loading,
        error
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}