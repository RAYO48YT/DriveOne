import { useState } from 'react';
import Auth from './pages/Auth';
import Garage from './pages/Garage';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  if (!token) {
    return <Auth onLoginSuccess={() => setToken(localStorage.getItem('token'))} />;
  }

  return <Garage onLogout={handleLogout} />;
}

export default App;