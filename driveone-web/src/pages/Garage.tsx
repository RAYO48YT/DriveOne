import { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  Car, Wrench, ArrowLeftRight, LogOut, Plus, DollarSign, 
  Gauge, Building2, Download, ShieldCheck, TrendingUp, Bell, CheckCircle, Copy,
  Search, Edit2, Trash2, FileText, X, Fuel, AlertTriangle, Calendar, Sun, Moon, FileSpreadsheet, Check, Info, Database, Share2, Calculator, Sparkles, Activity, Cpu, Zap
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface Vehicle {
  id: number;
  make: string;
  model: string;
  year: number;
  color: string;
  licensePlate: string;
  imageUrl?: string;
}

interface Maintenance {
  id: number;
  vehicleId: number;
  serviceType: string;
  category?: string;
  description: string;
  mileage: number;
  cost: number;
  workshopName: string;
  receiptUrl?: string;
  serviceDate: string;
}

interface Reminder {
  id: number;
  vehicleId: number;
  serviceType: string;
  targetMileage: number;
  isCompleted: boolean;
}

interface VehicleDocument {
  id: number;
  vehicleId: number;
  documentType: string;
  provider: string;
  expirationDate: string;
  cost: number;
  documentUrl?: string;
}

interface FuelLog {
  id: number;
  vehicleId: number;
  mileage: number;
  gallons: number;
  totalCost: number;
  fuelDate: string;
}

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function Garage({ onLogout }: { onLogout: () => void }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);

  // Pestaña Activa
  const [activeTab, setActiveTab] = useState<'maintenances' | 'fuel' | 'documents' | 'reminders'>('maintenances');

  // Modo Futurista por defecto (Claro / Neón)
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Sistema de Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  // Form Vehículo
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2024);
  const [color, setColor] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Form Mantenimiento
  const [serviceType, setServiceType] = useState('');
  const [category, setCategory] = useState('Preventivo');
  const [description, setDescription] = useState('');
  const [mileage, setMileage] = useState(0);
  const [cost, setCost] = useState(0);
  const [workshopName, setWorkshopName] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');

  // Form Documentos
  const [docType, setDocType] = useState('Seguro');
  const [provider, setProvider] = useState('');
  const [expDate, setExpDate] = useState('');

  // Form Combustible
  const [fuelMileage, setFuelMileage] = useState(0);
  const [gallons, setGallons] = useState(0);
  const [fuelCost, setFuelCost] = useState(0);

  // Modales
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [editingMaintenance, setEditingMaintenance] = useState<Maintenance | null>(null);
  const [showBrochure, setShowBrochure] = useState(false);

  // Alerta
  const [reminderService, setReminderService] = useState('');
  const [targetMileage, setTargetMileage] = useState(0);

  // Transferencia
  const [transferCodeInput, setTransferCodeInput] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/vehicles');
      setVehicles(res.data);
    } catch (err) {
      console.error('Error al cargar vehículos', err);
    }
  };

  const fetchMaintenances = async (vehicleId: number) => {
    try {
      const res = await api.get(`/maintenances/vehicle/${vehicleId}`);
      setMaintenances(res.data);
    } catch (err) {
      console.error('Error al cargar mantenimientos', err);
    }
  };

  const fetchReminders = async (vehicleId: number) => {
    try {
      const res = await api.get(`/reminders/vehicle/${vehicleId}`);
      setReminders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error al cargar alertas', err);
      setReminders([]);
    }
  };

  const fetchDocuments = async (vehicleId: number) => {
    try {
      const res = await api.get(`/vehicledocuments/vehicle/${vehicleId}`);
      setDocuments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error al cargar documentos', err);
      setDocuments([]);
    }
  };

  const fetchFuelLogs = async (vehicleId: number) => {
    try {
      const res = await api.get(`/fuellogs/vehicle/${vehicleId}`);
      setFuelLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error al cargar combustible', err);
      setFuelLogs([]);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleSelectVehicle = (v: Vehicle) => {
    setSelectedVehicle(v);
    setGeneratedCode(null);
    fetchMaintenances(v.id);
    fetchReminders(v.id);
    fetchDocuments(v.id);
    fetchFuelLogs(v.id);
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/vehicles', { make, model, year: Number(year), color, licensePlate, imageUrl });
      setMake(''); setModel(''); setColor(''); setLicensePlate(''); setImageUrl('');
      fetchVehicles();
      showToast('¡Vehículo sincronizado con el garaje!', 'success');
    } catch (err) {
      showToast('Error al registrar vehículo', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVehicle) return;
    try {
      await api.put(`/vehicles/${editingVehicle.id}`, editingVehicle);
      setEditingVehicle(null);
      fetchVehicles();
      if (selectedVehicle?.id === editingVehicle.id) {
        setSelectedVehicle(editingVehicle);
      }
      showToast('¡Datos del vehículo actualizados!', 'success');
    } catch (err) {
      showToast('Error al actualizar el vehículo', 'error');
    }
  };

  const handleDeleteVehicle = async (id: number) => {
    if (!confirm('¿Eliminar este vehículo de la red?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      if (selectedVehicle?.id === id) setSelectedVehicle(null);
      fetchVehicles();
      showToast('Vehículo eliminado del sistema', 'info');
    } catch (err) {
      showToast('Error al eliminar vehículo', 'error');
    }
  };

  const handleAddMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    try {
      await api.post('/maintenances', {
        vehicleId: selectedVehicle.id,
        serviceType,
        category,
        description,
        mileage: Number(mileage),
        cost: Number(cost),
        workshopName,
        receiptUrl
      });
      setServiceType(''); setCategory('Preventivo'); setDescription(''); setMileage(0); setCost(0); setWorkshopName(''); setReceiptUrl('');
      fetchMaintenances(selectedVehicle.id);
      showToast('¡Registro telemétrico de servicio guardado!', 'success');
    } catch (err) {
      showToast('Error al registrar mantenimiento', 'error');
    }
  };

  const handleUpdateMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMaintenance) return;
    try {
      await api.put(`/maintenances/${editingMaintenance.id}`, editingMaintenance);
      setEditingMaintenance(null);
      if (selectedVehicle) fetchMaintenances(selectedVehicle.id);
      showToast('¡Mantenimiento actualizado!', 'success');
    } catch (err) {
      showToast('Error al actualizar mantenimiento', 'error');
    }
  };

  const handleDeleteMaintenance = async (id: number) => {
    if (!confirm('¿Eliminar registro seleccionado?')) return;
    try {
      await api.delete(`/maintenances/${id}`);
      if (selectedVehicle) fetchMaintenances(selectedVehicle.id);
      showToast('Registro eliminado correctamente', 'info');
    } catch (err) {
      showToast('Error al eliminar registro', 'error');
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    try {
      await api.post('/vehicledocuments', {
        vehicleId: selectedVehicle.id,
        documentType: docType,
        provider,
        expirationDate: expDate,
        cost: 0
      });
      setProvider(''); setExpDate('');
      fetchDocuments(selectedVehicle.id);
      showToast('¡Documento digital registrado!', 'success');
    } catch (err) {
      showToast('Error al guardar documento', 'error');
    }
  };

  const handleDeleteDocument = async (id: number) => {
    if (!confirm('¿Eliminar este documento?')) return;
    try {
      await api.delete(`/vehicledocuments/${id}`);
      if (selectedVehicle) fetchDocuments(selectedVehicle.id);
      showToast('Documento eliminado', 'info');
    } catch (err) {
      showToast('Error al eliminar documento', 'error');
    }
  };

  const handleAddFuelLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    try {
      await api.post('/fuellogs', {
        vehicleId: selectedVehicle.id,
        mileage: Number(fuelMileage),
        gallons: Number(gallons),
        totalCost: Number(fuelCost)
      });
      setFuelMileage(0); setGallons(0); setFuelCost(0);
      fetchFuelLogs(selectedVehicle.id);
      showToast('¡Recarga de combustible guardada!', 'success');
    } catch (err) {
      showToast('Error al registrar combustible', 'error');
    }
  };

  const handleDeleteFuelLog = async (id: number) => {
    if (!confirm('¿Eliminar este registro de combustible?')) return;
    try {
      await api.delete(`/fuellogs/${id}`);
      if (selectedVehicle) fetchFuelLogs(selectedVehicle.id);
      showToast('Registro eliminado', 'info');
    } catch (err) {
      showToast('Error al eliminar registro', 'error');
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    try {
      await api.post('/reminders', {
        vehicleId: selectedVehicle.id,
        serviceType: reminderService,
        targetMileage: Number(targetMileage)
      });
      setReminderService(''); setTargetMileage(0);
      fetchReminders(selectedVehicle.id);
      showToast('¡Alerta de servicio activada!', 'success');
    } catch (err) {
      showToast('Error al programar alerta', 'error');
    }
  };

  const handleCompleteReminder = async (id: number) => {
    try {
      await api.put(`/reminders/${id}/complete`);
      if (selectedVehicle) fetchReminders(selectedVehicle.id);
      showToast('¡Alerta marcada como completada!', 'success');
    } catch (err) {
      showToast('Error al completar alerta', 'error');
    }
  };

  const handleInitiateTransfer = async () => {
    if (!selectedVehicle) return;
    try {
      const res = await api.post('/transfers/initiate', { vehicleId: selectedVehicle.id });
      setGeneratedCode(res.data.transferCode);
      showToast('¡Código de traspaso generado!', 'success');
    } catch (err: any) {
      showToast(err.response?.data || 'Error al generar traspaso', 'error');
    }
  };

  const handleAcceptTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferCodeInput) return;
    try {
      const res = await api.post('/transfers/accept', { transferCode: transferCodeInput.trim() });
      showToast(res.data.message, 'success');
      setTransferCodeInput('');
      setSelectedVehicle(null);
      fetchVehicles();
    } catch (err: any) {
      showToast(err.response?.data || 'Código no válido', 'error');
    }
  };

  // CSV Export
  const exportToCSV = () => {
    if (!selectedVehicle || maintenances.length === 0) {
      showToast('No hay datos para exportar', 'info');
      return;
    }

    const headers = ['Servicio,Categoria,Taller,Kilometraje,Costo,Fecha,Descripcion\n'];
    const rows = maintenances.map(m => 
      `"${m.serviceType}","${m.category || 'Preventivo'}","${m.workshopName || 'N/A'}",${m.mileage},${m.cost},"${new Date(m.serviceDate).toLocaleDateString()}","${m.description || ''}"\n`
    );

    const blob = new Blob([...headers, ...rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Historial_${selectedVehicle.make}_${selectedVehicle.model}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('¡Reporte exportado en formato CSV!', 'success');
  };

  // JSON Backup
  const downloadBackupJSON = () => {
    if (!selectedVehicle) return;
    const backupData = {
      vehicle: selectedVehicle,
      maintenances,
      documents,
      fuelLogs,
      reminders,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DriveOne_Telemetria_${selectedVehicle.make}_${selectedVehicle.model}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('¡Respaldo JSON descargado!', 'success');
  };

  // Rendimiento Combustible
  const calculateEfficiency = () => {
    if (fuelLogs.length < 2) return 'N/A';
    const sorted = [...fuelLogs].sort((a, b) => b.mileage - a.mileage);
    const totalKm = sorted[0].mileage - sorted[sorted.length - 1].mileage;
    const totalGallons = sorted.slice(0, -1).reduce((acc, log) => acc + Number(log.gallons), 0);
    return totalGallons > 0 ? (totalKm / totalGallons).toFixed(1) : 'N/A';
  };

  // Costo por KM
  const calculateCostPerKm = () => {
    if (maintenances.length === 0) return '0.00';
    const sorted = [...maintenances].sort((a, b) => b.mileage - a.mileage);
    const maxKm = sorted[0].mileage;
    const minKm = sorted[sorted.length - 1].mileage;
    const kmDiff = maxKm - minKm;

    if (kmDiff <= 0) return '0.00';

    const totalMaintCost = maintenances.reduce((acc, m) => acc + Number(m.cost), 0);
    const totalFuelCost = fuelLogs.reduce((acc, f) => acc + Number(f.totalCost), 0);
    const grandTotal = totalMaintCost + totalFuelCost;

    return (grandTotal / kmDiff).toFixed(2);
  };

  // Días vencimiento
  const getDaysToExpiration = (expDateStr: string) => {
    const exp = new Date(expDateStr);
    const today = new Date();
    const diffTime = exp.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const maxVehicleMileage = maintenances.length > 0 
    ? Math.max(...maintenances.map(m => m.mileage)) 
    : fuelLogs.length > 0 
      ? Math.max(...fuelLogs.map(f => f.mileage)) 
      : 0;

  // Filtros
  const filteredMaintenances = maintenances.filter(m => {
    const matchesSearch = m.serviceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.workshopName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Todas' || (m.category || 'Preventivo') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalSpent = filteredMaintenances.reduce((acc, m) => acc + Number(m.cost), 0);

  const chartData = [...filteredMaintenances].reverse().map(m => ({
    name: m.serviceType,
    costo: Number(m.cost)
  }));

  // Tema Futurista Dinámico (Cyan / Indigo / White)
  const bgMain = isDarkMode 
    ? 'bg-[#080d1a] text-slate-100' 
    : 'bg-gradient-to-br from-slate-100 via-indigo-50/40 to-cyan-50/50 text-slate-800';

  const bgCard = isDarkMode 
    ? 'bg-[#0f172a]/90 border-cyan-500/20 shadow-2xl backdrop-blur-xl' 
    : 'bg-white/80 border-cyan-200/80 shadow-xl shadow-cyan-900/5 backdrop-blur-xl';

  const bgInput = isDarkMode 
    ? 'bg-[#060b14] border-slate-800 text-slate-100 placeholder-slate-600 focus:border-cyan-400' 
    : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';

  const borderHeader = isDarkMode ? 'border-slate-800' : 'border-slate-200/80';

  return (
    <div className={`min-h-screen transition-colors duration-500 ${bgMain} selection:bg-cyan-400 selection:text-slate-950`}>
      {/* Luces Ambientales Creativas de Fondo */}
      <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-gradient-to-br from-cyan-400/20 to-blue-600/20 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-gradient-to-tl from-indigo-500/15 via-purple-500/10 to-transparent rounded-full blur-[160px] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto p-4 md:p-8 font-sans relative z-10">
        
        {/* HEADER FUTURISTA NÍTIDO */}
        <header className={`flex justify-between items-center pb-6 border-b ${borderHeader} print:hidden`}>
          <div className="flex items-center gap-4">
            <div className="relative p-3.5 bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-cyan-500/25">
              <Cpu className="w-7 h-7 text-white" />
              <div className="absolute inset-0 rounded-2xl border border-white/30 pointer-events-none" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                DriveOne <span className="text-[10px] font-black bg-gradient-to-r from-cyan-500 to-indigo-600 text-white px-3 py-1 rounded-full uppercase tracking-widest shadow-md">NEO DASHBOARD</span>
              </h1>
              <p className="text-slate-500 text-xs font-semibold">Telemetría de garaje e historial en vivo</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-3 rounded-2xl border transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-sm'}`}
              title="Alternar Modo Visual"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
            <button 
              onClick={onLogout} 
              className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-600 hover:text-white text-xs px-4 py-3 rounded-2xl font-bold transition-all shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>
        </header>

        {/* BANNER DE TRASPASO INTELIGENTE */}
        <div className="mt-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-cyan-500/30 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 print:hidden shadow-2xl relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-400/10 rounded-2xl text-cyan-300 border border-cyan-400/30">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-cyan-300 font-bold text-sm flex items-center gap-2">
                ¿Te transfirieron un vehículo?
              </h3>
              <p className="text-slate-300 text-xs">Conecta tu cuenta al historial completo con el token de traspaso.</p>
            </div>
          </div>
          <form onSubmit={handleAcceptTransfer} className="flex gap-2 w-full md:w-auto relative z-10">
            <input 
              type="text" 
              placeholder="TOKEN TRASPASO" 
              value={transferCodeInput} 
              onChange={e => setTransferCodeInput(e.target.value.toUpperCase())} 
              required 
              className="bg-slate-950/80 border border-cyan-500/40 text-xs rounded-2xl p-3 uppercase font-mono tracking-widest text-white focus:outline-none focus:border-cyan-400 w-full md:w-44"
            />
            <button 
              type="submit" 
              className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black text-xs px-5 py-3 rounded-2xl transition-all shadow-lg shadow-cyan-500/30 whitespace-nowrap"
            >
              Vincular Auto
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          
          {/* COLUMNA IZQUIERDA: FLOTA Y REGISTRO */}
          <div className="lg:col-span-4 space-y-6 print:hidden">
            
            <div className={`${bgCard} border rounded-3xl p-6 relative overflow-hidden`}>
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-cyan-500">
                <Plus className="w-4 h-4" /> Registrar Nuevo Auto
              </h3>
              <form onSubmit={handleAddVehicle} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text" 
                    placeholder="Marca" 
                    value={make} 
                    onChange={e => setMake(e.target.value)} 
                    required 
                    className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                  />
                  <input 
                    type="text" 
                    placeholder="Modelo" 
                    value={model} 
                    onChange={e => setModel(e.target.value)} 
                    required 
                    className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input 
                    type="number" 
                    placeholder="Año" 
                    value={year} 
                    onChange={e => setYear(Number(e.target.value))} 
                    required 
                    className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                  />
                  <input 
                    type="text" 
                    placeholder="Color" 
                    value={color} 
                    onChange={e => setColor(e.target.value)} 
                    className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                  />
                  <input 
                    type="text" 
                    placeholder="Placa" 
                    value={licensePlate} 
                    onChange={e => setLicensePlate(e.target.value)} 
                    className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                  />
                </div>
                <input 
                  type="text" 
                  placeholder="URL Imagen del Vehículo (Opcional)" 
                  value={imageUrl} 
                  onChange={e => setImageUrl(e.target.value)} 
                  className={`w-full ${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                />
                <button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/25"
                >
                  {loading ? 'Sincronizando...' : 'Guardar en Garaje Digital'}
                </button>
              </form>
            </div>

            {/* TARJETAS DE FLOTA */}
            <div>
              <h3 className="text-slate-400 font-black text-[11px] uppercase tracking-widest mb-3 px-1 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-cyan-500" /> Mi Cochera Virtual ({vehicles.length})
              </h3>
              {vehicles.length === 0 ? (
                <div className={`border border-dashed rounded-3xl p-8 text-center text-slate-400 text-xs ${isDarkMode ? 'border-slate-800' : 'border-slate-300'}`}>
                  No hay vehículos registrados aún.
                </div>
              ) : (
                <div className="space-y-3">
                  {vehicles.map(v => (
                    <div 
                      key={v.id} 
                      onClick={() => handleSelectVehicle(v)}
                      className={`p-4 rounded-3xl border transition-all cursor-pointer flex justify-between items-center relative group ${
                        selectedVehicle?.id === v.id 
                          ? 'bg-gradient-to-r from-cyan-500/15 via-blue-600/10 to-transparent border-cyan-400 shadow-xl' 
                          : `${bgCard} hover:border-cyan-300`
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        {v.imageUrl ? (
                          <img src={v.imageUrl} alt={v.model} className="w-12 h-12 object-cover rounded-2xl border border-cyan-500/30 shadow-md" />
                        ) : (
                          <div className={`p-3 rounded-2xl ${selectedVehicle?.id === v.id ? 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                            <Car className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold text-sm capitalize">{v.make} {v.model}</h4>
                          <span className="text-[11px] text-slate-400 font-medium">{v.year} • {v.color || 'N/A'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingVehicle(v); }}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-cyan-500 p-1.5 transition-all"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteVehicle(v.id); }}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 p-1.5 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <span className={`text-[10px] px-2.5 py-1 rounded-xl border font-mono font-bold ${isDarkMode ? 'bg-slate-950 border-slate-800 text-cyan-400' : 'bg-cyan-50 border-cyan-200 text-cyan-800'}`}>
                          {v.licensePlate || 'S/N'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* COLUMNA DERECHA: DASHBOARD DE NAVE */}
          <div className="lg:col-span-8">
            {selectedVehicle ? (
              <div className="space-y-6">
                
                {/* HERO CARD DE AUTO SELECCIONADO */}
                <div className={`${bgCard} border rounded-3xl p-6 relative overflow-hidden shadow-2xl`}>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                    <div className="flex items-center gap-5">
                      {selectedVehicle.imageUrl ? (
                        <img src={selectedVehicle.imageUrl} alt={selectedVehicle.model} className="w-22 h-22 object-cover rounded-3xl border-2 border-cyan-400/40 shadow-2xl" />
                      ) : (
                        <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-400/30 rounded-3xl text-cyan-500">
                          <Car className="w-10 h-10" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-3xl font-black capitalize tracking-tight">{selectedVehicle.make} {selectedVehicle.model}</h2>
                          <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-bold px-3 py-0.5 rounded-full flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Telemetría Activa
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-3 font-medium">
                          <span>Año: <strong className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedVehicle.year}</strong></span>
                          <span>•</span>
                          <span>Placa: <strong className="font-mono text-cyan-500">{selectedVehicle.licensePlate || 'N/A'}</strong></span>
                          <span>•</span>
                          <span>Odómetro: <strong className="font-mono text-indigo-500">{maxVehicleMileage} km</strong></span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 w-full md:w-auto print:hidden">
                      <button 
                        onClick={() => setShowBrochure(true)} 
                        className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-slate-950 text-xs px-3.5 py-2.5 rounded-2xl font-bold transition-all"
                      >
                        <Share2 className="w-4 h-4" /> Prospecto
                      </button>
                      <button 
                        onClick={downloadBackupJSON} 
                        className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 hover:bg-purple-600 hover:text-white text-xs px-3.5 py-2.5 rounded-2xl font-bold transition-all"
                      >
                        <Database className="w-4 h-4" /> Backup
                      </button>
                      <button 
                        onClick={exportToCSV} 
                        className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white text-xs px-3.5 py-2.5 rounded-2xl font-bold transition-all"
                      >
                        <FileSpreadsheet className="w-4 h-4" /> Excel
                      </button>
                      <button 
                        onClick={() => window.print()} 
                        className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs px-3.5 py-2.5 rounded-2xl font-bold transition-all shadow-md"
                      >
                        <Download className="w-4 h-4" /> PDF
                      </button>
                      <button 
                        onClick={handleInitiateTransfer} 
                        className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:opacity-90 text-white text-xs px-4 py-2.5 rounded-2xl font-black transition-all shadow-lg shadow-cyan-500/20"
                      >
                        <ArrowLeftRight className="w-4 h-4" /> Traspaso
                      </button>
                    </div>
                  </div>

                  {/* BLOQUE DE METRICAS MEDIDORAS */}
                  <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div className="bg-gradient-to-br from-cyan-500/10 to-transparent p-4 rounded-2xl border border-cyan-400/20">
                      <span className="text-slate-400 text-[10px] font-black block uppercase tracking-wider">Costo / Km</span>
                      <strong className="text-xl font-black font-mono text-cyan-500">${calculateCostPerKm()}</strong>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-500/10 to-transparent p-4 rounded-2xl border border-emerald-400/20">
                      <span className="text-slate-400 text-[10px] font-black block uppercase tracking-wider">Eficiencia</span>
                      <strong className="text-xl font-black font-mono text-emerald-500">{calculateEfficiency()} <span className="text-xs font-normal text-slate-400">Km/G</span></strong>
                    </div>
                    <div className="bg-gradient-to-br from-amber-500/10 to-transparent p-4 rounded-2xl border border-amber-400/20">
                      <span className="text-slate-400 text-[10px] font-black block uppercase tracking-wider">Gasto Total</span>
                      <strong className="text-xl font-black font-mono text-amber-500">${totalSpent}</strong>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/10 to-transparent p-4 rounded-2xl border border-purple-400/20">
                      <span className="text-slate-400 text-[10px] font-black block uppercase tracking-wider">Servicios</span>
                      <strong className="text-xl font-black font-mono text-purple-500">{maintenances.length}</strong>
                    </div>
                  </div>
                </div>

                {/* CÓDIGO DE TRASPASO ACTIVO */}
                {generatedCode && (
                  <div className="bg-emerald-950/90 border-2 border-emerald-500 p-5 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 animate-pulse print:hidden">
                    <div>
                      <span className="text-emerald-400 font-bold text-xs uppercase tracking-wider block">Token de Traspaso Generado:</span>
                      <span className="text-white font-mono text-2xl font-black tracking-widest">{generatedCode}</span>
                      <p className="text-emerald-300/80 text-xs mt-1">Comparte este código con el comprador para traspasar el auto.</p>
                    </div>
                    <button 
                      onClick={() => { navigator.clipboard.writeText(generatedCode); showToast('¡Código copiado!', 'success'); }} 
                      className="flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md whitespace-nowrap"
                    >
                      <Copy className="w-4 h-4" /> Copiar Token
                    </button>
                  </div>
                )}

                {/* NAVEGACIÓN PESTAÑAS */}
                <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-2 print:hidden overflow-x-auto">
                  <button
                    onClick={() => setActiveTab('maintenances')}
                    className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                      activeTab === 'maintenances' 
                        ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 rounded-t-2xl' 
                        : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                  >
                    <Wrench className="w-4 h-4" /> Mantenimientos ({maintenances.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('fuel')}
                    className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                      activeTab === 'fuel' 
                        ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded-t-2xl' 
                        : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                  >
                    <Fuel className="w-4 h-4" /> Combustible ({fuelLogs.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('documents')}
                    className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                      activeTab === 'documents' 
                        ? 'border-purple-500 text-purple-600 dark:text-purple-400 bg-purple-500/10 rounded-t-2xl' 
                        : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                  >
                    <Calendar className="w-4 h-4" /> Seguro & Marbete ({documents.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('reminders')}
                    className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                      activeTab === 'reminders' 
                        ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/10 rounded-t-2xl' 
                        : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                  >
                    <Bell className="w-4 h-4" /> Alertas ({reminders.length})
                  </button>
                </div>

                {/* TAB 1: MANTENIMIENTOS */}
                {activeTab === 'maintenances' && (
                  <div className="space-y-6">
                    <div className={`${bgCard} border rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between print:hidden`}>
                      <div className="relative w-full md:w-72">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input 
                          type="text" 
                          placeholder="Buscar por servicio o taller..." 
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          className={`w-full ${bgInput} border text-xs rounded-2xl pl-9 pr-3 py-2.5 outline-none`}
                        />
                      </div>
                      <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                        {['Todas', 'Preventivo', 'Correctivo', 'Modificación', 'Seguro/Papeleo'].map(cat => (
                          <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`text-xs px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap border ${
                              selectedCategory === cat 
                                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold border-transparent shadow-sm' 
                                : `${bgInput} text-slate-400 hover:text-slate-600 dark:hover:text-slate-200`
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredMaintenances.length > 0 && (
                      <div className={`${bgCard} border rounded-3xl p-5 print:hidden`}>
                        <h4 className="text-xs font-bold mb-4 flex items-center gap-2 text-slate-500 dark:text-slate-300">
                          <TrendingUp className="w-4 h-4 text-cyan-500" /> Curva de Inversión de Mantenimientos
                        </h4>
                        <div className="h-44 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                              <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#ffffff', borderColor: '#38bdf8', borderRadius: '16px', fontSize: '12px' }} />
                              <Area type="monotone" dataKey="costo" stroke="#0ea5e9" fillOpacity={0.25} fill="#0ea5e9" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    <div className={`${bgCard} border rounded-3xl p-5 shadow-lg print:hidden`}>
                      <h4 className="text-cyan-600 dark:text-cyan-400 font-bold text-xs mb-3 flex items-center gap-2">
                        <Wrench className="w-4 h-4" /> Registrar Nuevo Mantenimiento
                      </h4>
                      <form onSubmit={handleAddMaintenance} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input 
                            type="text" 
                            placeholder="Tipo Servicio (Ej: Aceite)" 
                            value={serviceType} 
                            onChange={e => setServiceType(e.target.value)} 
                            required 
                            className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                          />
                          <select
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                            className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`}
                          >
                            <option value="Preventivo">Preventivo</option>
                            <option value="Correctivo">Correctivo</option>
                            <option value="Modificación">Modificación</option>
                            <option value="Seguro/Papeleo">Seguro / Papeleo</option>
                          </select>
                          <input 
                            type="text" 
                            placeholder="Taller / Mecánico" 
                            value={workshopName} 
                            onChange={e => setWorkshopName(e.target.value)} 
                            className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                          />
                        </div>
                        <input 
                          type="text" 
                          placeholder="Descripción detallada del trabajo..." 
                          value={description} 
                          onChange={e => setDescription(e.target.value)} 
                          className={`w-full ${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                        />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input 
                            type="number" 
                            placeholder="Kilometraje" 
                            value={mileage || ''} 
                            onChange={e => setMileage(Number(e.target.value))} 
                            required 
                            className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                          />
                          <input 
                            type="number" 
                            placeholder="Costo Total ($)" 
                            value={cost || ''} 
                            onChange={e => setCost(Number(e.target.value))} 
                            required 
                            className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                          />
                          <input 
                            type="text" 
                            placeholder="URL Recibo (Opcional)" 
                            value={receiptUrl} 
                            onChange={e => setReceiptUrl(e.target.value)} 
                            className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                          />
                        </div>
                        <button 
                          type="submit" 
                          className="w-full bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:opacity-95 text-white font-black text-xs py-3.5 rounded-2xl transition-all shadow-lg shadow-cyan-500/20"
                        >
                          Guardar Registro de Servicio
                        </button>
                      </form>
                    </div>

                    <div className="space-y-3">
                      {filteredMaintenances.length === 0 ? (
                        <p className="text-slate-400 text-xs italic">No hay registros de mantenimiento para este auto.</p>
                      ) : (
                        filteredMaintenances.map(m => (
                          <div key={m.id} className={`${bgCard} border rounded-2xl p-4 space-y-2 hover:border-cyan-400 transition-all group`}>
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <span className="text-cyan-600 dark:text-cyan-400 font-bold text-sm flex items-center gap-2">
                                  <Wrench className="w-4 h-4" /> {m.serviceType}
                                </span>
                                <span className="text-[10px] px-2.5 py-0.5 rounded-full border border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                                  {m.category || 'Preventivo'}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-emerald-600 dark:text-emerald-400 font-mono text-sm font-black bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/20">
                                  ${m.cost}
                                </span>
                                <div className="flex gap-1 print:hidden opacity-0 group-hover:opacity-100 transition-all">
                                  <button onClick={() => setEditingMaintenance(m)} className="text-slate-400 hover:text-cyan-500 p-1">
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button onClick={() => handleDeleteMaintenance(m.id)} className="text-slate-400 hover:text-rose-500 p-1">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>

                            {m.description && <p className="text-xs text-slate-500 dark:text-slate-300">{m.description}</p>}

                            <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
                              <div className="flex gap-4">
                                <span className="flex items-center gap-1"><Gauge className="w-3.5 h-3.5 text-slate-400" /> {m.mileage} km</span>
                                <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-slate-400" /> {m.workshopName || 'N/A'}</span>
                              </div>
                              {m.receiptUrl && (
                                <a href={m.receiptUrl} target="_blank" rel="noreferrer" className="text-cyan-500 hover:underline flex items-center gap-1 font-semibold">
                                  <FileText className="w-3.5 h-3.5" /> Recibo Digital
                                </a>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: COMBUSTIBLE */}
                {activeTab === 'fuel' && (
                  <div className={`${bgCard} border rounded-3xl p-6 shadow-lg space-y-5`}>
                    <div className="flex justify-between items-center">
                      <h4 className="text-emerald-600 dark:text-emerald-400 font-bold text-sm flex items-center gap-2">
                        <Fuel className="w-5 h-5" /> Telemetría de Combustible
                      </h4>
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-mono font-bold px-3 py-1.5 rounded-full">
                        Rendimiento: {calculateEfficiency()} Km/Gal
                      </span>
                    </div>

                    <form onSubmit={handleAddFuelLog} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input 
                        type="number" 
                        placeholder="Km Actuales" 
                        value={fuelMileage || ''} 
                        onChange={e => setFuelMileage(Number(e.target.value))} 
                        required 
                        className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                      />
                      <input 
                        type="number" 
                        step="0.01"
                        placeholder="Galones" 
                        value={gallons || ''} 
                        onChange={e => setGallons(Number(e.target.value))} 
                        required 
                        className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                      />
                      <input 
                        type="number" 
                        placeholder="Costo ($)" 
                        value={fuelCost || ''} 
                        onChange={e => setFuelCost(Number(e.target.value))} 
                        required 
                        className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                      />
                      <button 
                        type="submit" 
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl p-3 transition-all shadow-md shadow-emerald-500/20"
                      >
                        Registrar Carga
                      </button>
                    </form>

                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {fuelLogs.length === 0 ? (
                        <p className="text-slate-400 text-xs italic">No hay recargas de combustible registradas.</p>
                      ) : (
                        fuelLogs.map(f => (
                          <div key={f.id} className={`p-3 rounded-2xl border flex justify-between items-center text-xs ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                            <div>
                              <span className="font-bold text-slate-700 dark:text-slate-200">{f.mileage} km</span>
                              <span className="text-slate-400 text-[11px] ml-3">• {f.gallons} Galones</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-emerald-500 font-mono font-bold text-sm">${f.totalCost}</span>
                              <button onClick={() => handleDeleteFuelLog(f.id)} className="text-slate-400 hover:text-rose-500 p-1">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: DOCUMENTOS */}
                {activeTab === 'documents' && (
                  <div className={`${bgCard} border rounded-3xl p-6 shadow-lg space-y-5`}>
                    <h4 className="text-purple-600 dark:text-purple-400 font-bold text-sm flex items-center gap-2">
                      <Calendar className="w-5 h-5" /> Seguro & Marbete Digital
                    </h4>
                    <form onSubmit={handleAddDocument} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <select 
                        value={docType} 
                        onChange={e => setDocType(e.target.value)} 
                        className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`}
                      >
                        <option value="Seguro">Seguro</option>
                        <option value="Marbete">Marbete / Inspección</option>
                        <option value="Licencia">Licencia Conducir</option>
                      </select>
                      <input 
                        type="text" 
                        placeholder="Aseguradora" 
                        value={provider} 
                        onChange={e => setProvider(e.target.value)} 
                        required 
                        className={`${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                      />
                      <div className="flex gap-2">
                        <input 
                          type="date" 
                          value={expDate} 
                          onChange={e => setExpDate(e.target.value)} 
                          required 
                          className={`flex-1 ${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                        />
                        <button 
                          type="submit" 
                          className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 rounded-2xl transition-all shadow-md"
                        >
                          Guardar
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2">
                      {documents.length === 0 ? (
                        <p className="text-slate-400 text-xs italic">No hay documentos cargados.</p>
                      ) : (
                        documents.map(d => {
                          const days = getDaysToExpiration(d.expirationDate);
                          const isWarning = days <= 30 && days > 0;
                          const isExpired = days <= 0;

                          return (
                            <div key={d.id} className={`p-3.5 rounded-2xl border flex justify-between items-center text-xs ${
                              isExpired 
                                ? 'bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-300' 
                                : isWarning 
                                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-300' 
                                  : isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                            }`}>
                              <div className="flex items-center gap-3">
                                {(isExpired || isWarning) && <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />}
                                <div>
                                  <strong className="block font-bold text-sm">{d.documentType} ({d.provider})</strong>
                                  <span className="text-[11px] opacity-80">
                                    Vence: {new Date(d.expirationDate).toLocaleDateString()} • {isExpired ? '¡VENCIDO!' : `Faltan ${days} días`}
                                  </span>
                                </div>
                              </div>
                              <button onClick={() => handleDeleteDocument(d.id)} className="text-slate-400 hover:text-rose-500 p-1">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 4: ALERTAS */}
                {activeTab === 'reminders' && (
                  <div className={`${bgCard} border rounded-3xl p-6 shadow-lg space-y-5`}>
                    <h4 className="text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center gap-2">
                      <Bell className="w-5 h-5" /> Alertas Preventivas de Servicio
                    </h4>
                    
                    <form onSubmit={handleAddReminder} className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Servicio (Ej: Cambio de Aceite)" 
                        value={reminderService} 
                        onChange={e => setReminderService(e.target.value)} 
                        required 
                        className={`flex-1 ${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                      />
                      <input 
                        type="number" 
                        placeholder="Km Meta" 
                        value={targetMileage || ''} 
                        onChange={e => setTargetMileage(Number(e.target.value))} 
                        required 
                        className={`w-36 ${bgInput} border text-xs rounded-2xl p-3 outline-none`} 
                      />
                      <button 
                        type="submit" 
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-5 py-3 rounded-2xl transition-all shadow-md"
                      >
                        Programar
                      </button>
                    </form>

                    <div className="space-y-2">
                      {reminders.length === 0 ? (
                        <p className="text-slate-400 text-xs italic">No hay alertas activas.</p>
                      ) : (
                        reminders.map(r => (
                          <div key={r.id} className={`p-3.5 rounded-2xl border flex justify-between items-center text-xs ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                            <div>
                              <strong className="text-amber-600 dark:text-amber-400 block text-sm">{r.serviceType}</strong>
                              <span className="text-slate-400 text-[11px]">Programado a los: {r.targetMileage} km</span>
                            </div>
                            <button 
                              onClick={() => handleCompleteReminder(r.id)} 
                              className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-xs font-bold"
                            >
                              <CheckCircle className="w-4 h-4" /> Listo
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className={`border-2 border-dashed rounded-3xl p-20 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-3 ${isDarkMode ? 'border-slate-800' : 'border-slate-300'}`}>
                <Car className="w-16 h-16 stroke-1 opacity-40 text-cyan-500" />
                <span className="text-sm font-semibold">Selecciona un auto para desplegar el panel de telemetría.</span>
              </div>
            )}
          </div>

        </div>

        {/* NOTIFICACIONES TOASTS */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full print:hidden">
          {toasts.map(t => (
            <div 
              key={t.id} 
              className={`p-4 rounded-2xl shadow-2xl border flex items-center justify-between gap-3 text-xs font-bold backdrop-blur-xl transition-all duration-300 ${
                t.type === 'error' 
                  ? 'bg-rose-950/90 border-rose-500 text-rose-200' 
                  : t.type === 'info' 
                    ? 'bg-cyan-950/90 border-cyan-500 text-cyan-200' 
                    : 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {t.type === 'error' && <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
                {t.type === 'info' && <Info className="w-4 h-4 text-cyan-400 shrink-0" />}
                {t.type === 'success' && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                <span>{t.message}</span>
              </div>
              <button onClick={() => removeToast(t.id)} className="opacity-60 hover:opacity-100 p-1">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* MODAL BROCHURE PROSPECTO */}
        {showBrochure && selectedVehicle && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex justify-center items-center p-4 z-50">
            <div className="bg-white dark:bg-[#0b1120] border border-cyan-500/30 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative text-slate-800 dark:text-white space-y-4">
              <button onClick={() => setShowBrochure(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-1 pb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-[10px] font-black px-3 py-1 rounded-full border border-cyan-500/20 uppercase tracking-widest">
                  Certificado Digital DriveOne Studio
                </span>
                <h3 className="text-2xl font-black capitalize">{selectedVehicle.make} {selectedVehicle.model}</h3>
                <p className="text-xs text-slate-400">{selectedVehicle.year} • {selectedVehicle.color || 'N/A'} • Placa: {selectedVehicle.licensePlate || 'N/A'}</p>
              </div>

              {selectedVehicle.imageUrl && (
                <img src={selectedVehicle.imageUrl} alt={selectedVehicle.model} className="w-full h-48 object-cover rounded-2xl border border-slate-200 dark:border-slate-700 shadow-md" />
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 dark:bg-slate-900/90 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Kilometraje Actual</span>
                  <strong className="text-sm font-bold">{maxVehicleMileage} km</strong>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/90 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Rendimiento Promedio</span>
                  <strong className="text-sm font-bold text-emerald-500">{calculateEfficiency()} Km/Gal</strong>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/90 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Total Servicios</span>
                  <strong className="text-sm font-bold text-cyan-500">{maintenances.length} Registros</strong>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/90 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Costo Operativo/Km</span>
                  <strong className="text-sm font-bold text-purple-500">${calculateCostPerKm()} / km</strong>
                </div>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-2xl text-center text-[11px] text-emerald-600 dark:text-emerald-300 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Historial 100% verificado por la plataforma DriveOne.</span>
              </div>

              <button 
                onClick={() => window.print()} 
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs py-3.5 rounded-2xl transition-all shadow-lg shadow-cyan-500/20"
              >
                Imprimir Prospecto
              </button>
            </div>
          </div>
        )}

        {/* MODAL EDITAR VEHÍCULO */}
        {editingVehicle && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex justify-center items-center p-4 z-50">
            <div className={`${bgCard} border rounded-3xl p-6 w-full max-w-md shadow-2xl`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm">Editar Vehículo</h3>
                <button onClick={() => setEditingVehicle(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <form onSubmit={handleUpdateVehicle} className="space-y-3">
                <input type="text" value={editingVehicle.make} onChange={e => setEditingVehicle({...editingVehicle, make: e.target.value})} placeholder="Marca" required className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <input type="text" value={editingVehicle.model} onChange={e => setEditingVehicle({...editingVehicle, model: e.target.value})} placeholder="Modelo" required className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <div className="grid grid-cols-3 gap-2">
                  <input type="number" value={editingVehicle.year} onChange={e => setEditingVehicle({...editingVehicle, year: Number(e.target.value)})} placeholder="Año" required className={`${bgInput} border text-xs rounded-2xl p-3`} />
                  <input type="text" value={editingVehicle.color} onChange={e => setEditingVehicle({...editingVehicle, color: e.target.value})} placeholder="Color" className={`${bgInput} border text-xs rounded-2xl p-3`} />
                  <input type="text" value={editingVehicle.licensePlate} onChange={e => setEditingVehicle({...editingVehicle, licensePlate: e.target.value})} placeholder="Placa" className={`${bgInput} border text-xs rounded-2xl p-3`} />
                </div>
                <input type="text" value={editingVehicle.imageUrl || ''} onChange={e => setEditingVehicle({...editingVehicle, imageUrl: e.target.value})} placeholder="URL Foto Vehículo" className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black py-3.5 rounded-2xl">Guardar Cambios</button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL EDITAR MANTENIMIENTO */}
        {editingMaintenance && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex justify-center items-center p-4 z-50">
            <div className={`${bgCard} border rounded-3xl p-6 w-full max-w-md shadow-2xl`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm">Editar Mantenimiento</h3>
                <button onClick={() => setEditingMaintenance(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <form onSubmit={handleUpdateMaintenance} className="space-y-3">
                <input type="text" value={editingMaintenance.serviceType} onChange={e => setEditingMaintenance({...editingMaintenance, serviceType: e.target.value})} placeholder="Servicio" required className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <select value={editingMaintenance.category || 'Preventivo'} onChange={e => setEditingMaintenance({...editingMaintenance, category: e.target.value})} className={`w-full ${bgInput} border text-xs rounded-2xl p-3`}>
                  <option value="Preventivo">Preventivo</option>
                  <option value="Correctivo">Correctivo</option>
                  <option value="Modificación">Modificación</option>
                  <option value="Seguro/Papeleo">Seguro / Papeleo</option>
                </select>
                <input type="text" value={editingMaintenance.description} onChange={e => setEditingMaintenance({...editingMaintenance, description: e.target.value})} placeholder="Descripción" className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={editingMaintenance.mileage} onChange={e => setEditingMaintenance({...editingMaintenance, mileage: Number(e.target.value)})} placeholder="Kilometraje" required className={`${bgInput} border text-xs rounded-2xl p-3`} />
                  <input type="number" value={editingMaintenance.cost} onChange={e => setEditingMaintenance({...editingMaintenance, cost: Number(e.target.value)})} placeholder="Costo ($)" required className={`${bgInput} border text-xs rounded-2xl p-3`} />
                </div>
                <input type="text" value={editingMaintenance.workshopName} onChange={e => setEditingMaintenance({...editingMaintenance, workshopName: e.target.value})} placeholder="Taller" className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <input type="text" value={editingMaintenance.receiptUrl || ''} onChange={e => setEditingMaintenance({...editingMaintenance, receiptUrl: e.target.value})} placeholder="URL Foto Recibo" className={`w-full ${bgInput} border text-xs rounded-2xl p-3`} />
                <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black py-3.5 rounded-2xl">Guardar Cambios</button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}