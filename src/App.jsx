import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { DeviceProvider } from './context/DeviceContext';
import { ToastContainer } from './components/common/ToastNotification';

import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Monitoring from './pages/Monitoring';
import Tracking from './pages/Tracking';
import Cooling from './pages/Cooling';
import Components from './pages/Components';
import Devices from './pages/Devices';
import Features from './pages/Features';
import Analytics from './pages/Analytics';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Contact from './pages/Contact';
import About from './pages/About';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <DeviceProvider>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/monitoring" element={<Monitoring />} />
                <Route path="/tracking" element={<Tracking />} />
                <Route path="/cooling" element={<Cooling />} />
                <Route path="/components" element={<Components />} />
                <Route path="/devices" element={<Devices />} />
                <Route path="/features" element={<Features />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ToastContainer />
            </DeviceProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
