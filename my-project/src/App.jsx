import { useState, useEffect } from 'react'
import { AuthService } from './services/AuthService'
import Login from './components/Login'
import UsersList from './components/UsersList'
import UserForm from './components/UserForm'
import './App.css'

function App() {
  const [view, setView] = useState('login')
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    username: null,
  })
  const [selectedUser, setSelectedUser] = useState(null)

  const authService = AuthService.getInstance()

  // Subscribe to auth changes
  useEffect(() => {
    const unsubscribe = authService.authChanged.subscribe((newAuthState) => {
      setAuthState(newAuthState)
      if (newAuthState.isAuthenticated) {
        setView('users')
      } else {
        setView('login')
      }
    })

    // Check initial auth state
    const initialState = authService.getAuthState()
    setAuthState(initialState)
    if (initialState.isAuthenticated) {
      setView('users')
    }

    return unsubscribe
  }, [])

  const handleLoginSuccess = () => {
    setView('users')
  }

  const handleAddUser = () => {
    setSelectedUser(null)
    setView('form')
  }

  const handleEditUser = (user) => {
    setSelectedUser(user)
    setView('form')
  }

  const handleSaveUser = () => {
    setSelectedUser(null)
    setView('users')
  }

  const handleCancelForm = () => {
    setSelectedUser(null)
    setView('users')
  }

  const handleLogout = () => {
    authService.logout()
  }

  return (
    <div className="app">
      {authState.isAuthenticated && (
        <header className="app-header">
          <div className="header-content">
            <h1 className="app-title">User Management System</h1>
            <div className="header-user-info">
              <span className="welcome-text">Welcome, {authState.username}</span>
              <button className="btn btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </header>
      )}

      <main className="app-main">
        {view === 'login' && (
          <Login onLoginSuccess={handleLoginSuccess} />
        )}

        {view === 'users' && (
          <UsersList
            onAddUser={handleAddUser}
            onEditUser={handleEditUser}
          />
        )}

        {view === 'form' && (
          <UserForm
            user={selectedUser}
            onSave={handleSaveUser}
            onCancel={handleCancelForm}
          />
        )}
      </main>
    </div>
  )
}

export default App
