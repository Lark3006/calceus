import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import BerandaSementara from './pages/BerandaSementara'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute menuKey="dashboard" />}>
        <Route path="/" element={<BerandaSementara />} />
      </Route>
    </Routes>
  )
}

export default App