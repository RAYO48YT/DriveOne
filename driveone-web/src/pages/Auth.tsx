import { useState } from 'react';
import api from '../api/axios';

export default function Auth({ onLoginSuccess }: { onLoginSuccess?: () => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      if (isLogin) {
        const res = await api.post('/auth/login', { email: email.trim(), password: password.trim() });
        localStorage.setItem('token', res.data.token);
        if (onLoginSuccess) onLoginSuccess();
      } else {
        await api.post('/auth/register', { fullName: fullName.trim(), email: email.trim(), password: password.trim() });
        setMessage('¡Registro exitoso! Ahora inicia sesión.');
        setIsLogin(true);
      }
    } catch (err: any) {
      setMessage(err.response?.data || 'Error en la conexión con el servidor');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-blue-500 tracking-tight">DriveOne</h1>
          <p className="text-slate-400 text-sm mt-1">El historial pertenece al vehículo</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nombre Completo</label>
              <input 
                type="text" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)} 
                required 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-blue-500" 
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-slate-400 mb-1">Correo Electrónico</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-blue-500" 
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Contraseña</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-blue-500" 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg transition-all shadow-lg shadow-blue-900/40"
          >
            {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </button>
        </form>

        {message && (
          <p className={`mt-4 text-xs text-center ${message.includes('exitoso') ? 'text-emerald-400' : 'text-rose-400'}`}>
            {message}
          </p>
        )}

        <button 
          onClick={() => setIsLogin(!isLogin)} 
          className="w-full mt-6 text-xs text-slate-400 hover:text-blue-400 text-center transition-colors"
        >
          {isLogin ? '¿No tienes cuenta? Regístrate gratis' : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </div>
    </div>
  );
}