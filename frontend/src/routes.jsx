import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

import AuthPage from '@/pages/auth'
import Dashboard from '@/pages/dashboard'
import ProjectSettings from '@/pages/project-settings'
import Chat from '@/pages/chat'

const Protected = ({ children }) => {
  const isAuth = useSelector((s) => s.auth.isAuth)
  return isAuth ? children : <Navigate to="/auth" replace />
}

const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/projects/:id/settings" element={<Protected><ProjectSettings /></Protected>} />
      <Route path="/projects/:id/chat" element={<Protected><Chat /></Protected>} />
      <Route path="/projects/:id/chat/:conversationId" element={<Protected><Chat /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
)

export default AppRoutes
