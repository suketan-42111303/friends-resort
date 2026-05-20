import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import OwnerRoute from './components/OwnerRoute'
import Home from './pages/Home'
import Rooms from './pages/Rooms'
import BookingForm from './pages/BookingForm'
import BookingSummary from './pages/BookingSummary'
import BookingConfirmation from './pages/BookingConfirmation'
import MyBooking from './pages/MyBooking'
import OwnerLogin from './pages/owner/OwnerLogin'
import OwnerDashboard from './pages/owner/OwnerDashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Owner portal (no guest nav/footer) ── */}
        <Route path="/owner/login"     element={<OwnerLogin />} />
        <Route path="/owner/dashboard" element={
          <OwnerRoute><OwnerDashboard /></OwnerRoute>
        } />

        {/* ── Guest site ── */}
        <Route path="/*" element={
          <>
            <Navbar />
            <Routes>
              <Route path="/"      element={<Home />} />
              <Route path="/rooms" element={<Rooms />} />
              <Route path="/book/:roomId"                    element={<BookingForm />} />
              <Route path="/booking/summary"                element={<BookingSummary />} />
              <Route path="/booking/confirmation/:bookingId" element={<BookingConfirmation />} />
              <Route path="/my-booking"                     element={<MyBooking />} />
            </Routes>
            <Footer />
            <ScrollToTop />
          </>
        } />
      </Routes>
    </BrowserRouter>
  )
}
