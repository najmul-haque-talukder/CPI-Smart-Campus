import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ComplaintSubmit from './pages/complaints/ComplaintSubmit'
import ComplaintAdmin from './pages/complaints/ComplaintAdmin'
import MyComplaints from './pages/complaints/MyComplaints'
import TeacherComplaints from './pages/complaints/TeacherComplaints'
import EventList from './pages/events/EventList'
import EventDetails from './pages/events/EventDetails'
import RegistrationConfirmation from './pages/events/RegistrationConfirmation'
import NoticeBoard from './pages/notices/NoticeBoard'
import RoutineView from './pages/routine/RoutineView'
import Profile from './pages/Profile'

// Placeholder components until real ones are implemented
function Placeholder({ title }) {
  return <div className="text-2xl font-bold text-gray-900">{title}</div>
}

import { ComplaintProvider } from './context/ComplaintContext'
import { EventProvider } from './context/EventContext'
import { AuthProvider } from './context/AuthContext'
import { GlobalProvider } from './context/GlobalContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import AuditLogs from './pages/AuditLogs'

export default function App() {
  return (
    <BrowserRouter>
      <GlobalProvider>
        <AuthProvider>
          <ComplaintProvider>
            <EventProvider>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }>
                  <Route index element={<Dashboard />} />
                  <Route path="complaints" element={<ComplaintSubmit />} />
                  <Route path="my-complaints" element={<MyComplaints />} />
                  <Route path="complaints/admin" element={
                    <ProtectedRoute roles={['teacher', 'admin', 'staff']}>
                      <ComplaintAdmin />
                    </ProtectedRoute>
                  } />
                  <Route path="complaints/teacher" element={
                    <ProtectedRoute roles={['teacher', 'admin', 'staff']}>
                      <TeacherComplaints />
                    </ProtectedRoute>
                  } />
                  <Route path="events" element={<EventList />} />
                  <Route path="events/:id" element={<EventDetails />} />
                  <Route path="events/:eventId/confirmation" element={<RegistrationConfirmation />} />
                  <Route path="notices" element={<NoticeBoard />} />
                  <Route path="routine" element={<RoutineView />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="logs" element={
                    <ProtectedRoute roles={['admin']}>
                      <AuditLogs />
                    </ProtectedRoute>
                  } />
                </Route>
              </Routes>
            </EventProvider>
          </ComplaintProvider>
        </AuthProvider>
      </GlobalProvider>
    </BrowserRouter>
  )
}
