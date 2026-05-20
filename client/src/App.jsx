import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Rooms from './pages/Rooms'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"      element={<Home />} />
        <Route path="/rooms" element={<Rooms />} />
      </Routes>
      <Footer />
      <ScrollToTop />
    </BrowserRouter>
  )
}
