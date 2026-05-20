import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Rooms from './pages/Rooms'
import BookingForm from './pages/BookingForm'
import BookingSummary from './pages/BookingSummary'
import BookingConfirmation from './pages/BookingConfirmation'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"                              element={<Home />} />
        <Route path="/rooms"                         element={<Rooms />} />
        <Route path="/book/:roomId"                  element={<BookingForm />} />
        <Route path="/booking/summary"               element={<BookingSummary />} />
        <Route path="/booking/confirmation/:bookingId" element={<BookingConfirmation />} />
      </Routes>
      <Footer />
      <ScrollToTop />
    </BrowserRouter>
  )
}
