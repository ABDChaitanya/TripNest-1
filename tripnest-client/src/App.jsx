import { useEffect, useState } from 'react'
import { BrowserRouter,Route,Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Tours from './pages/Tours'
import TourDetails from './pages/TourDetails'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import Footer  from './../footer'
import Bookingsuccess from './components/Bookingsuccess'
import './App.css'
import './site-ui.css'
function App() {
const [token, setToken] = useState(() => sessionStorage.getItem('token') || '');
const [loginId, setLoginId] = useState(() => sessionStorage.getItem('loginId') || '');
const [isLogin, setIslogin] = useState(() => Boolean(sessionStorage.getItem('token')));
    const [wishlist,setWishlist] = useState([]);

  useEffect(() => {
    if (token && loginId) {
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('loginId', loginId);
    } else {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('loginId');
    }
  }, [token, loginId]);

  const logout = () => {
    setIslogin(false);
    setLoginId('');
    setToken('');
  };
  return (
    <BrowserRouter>
    <Navbar isLogin={isLogin} onLogout={logout}/>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/tours" element={<Tours wishlist={wishlist} setWishlist={setWishlist} loginId={loginId}/>} />
      <Route path="/tours/:id" element={<TourDetails loginId={loginId}/>} />  
      <Route path="/login" element={<Login isLogin={isLogin} setLoginId={setLoginId} setIslogin={setIslogin} token={token} setToken={setToken}/>} />  
      <Route path="/signup" element={<Signup/>} /> 
      <Route path="/profile" element={<Profile loginId={loginId} isLogin={isLogin} setToken={setToken} token={token}/>} /> 
      <Route path="/bookings/booking-success/:id" element={<Bookingsuccess/>}/>
    </Routes>
    <Footer/>
    <Analytics />
    </BrowserRouter>
  )
}

export default App
