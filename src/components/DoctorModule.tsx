import React, { useState } from 'react';
import { Search, Plus, FileDown, Clock, Eye, Pencil, ChevronLeft, User, Stethoscope, Phone, Mail, Filter, MoreVertical, Download, ShieldCheck, ChevronRight, LogOut, X, Check, CheckCircle2, Trash2, MapPin, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Doctor, Status, Specialist, Qualification, Category, State, City, Headquarter, Territory, Area } from '@/src/types';
import { MOCK_DOCTORS } from '@/src/mockData';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { getDoctorSummary, getSpecialistList, getQualificationList, getDoctorCategoryList, getStateList, getCityList, getHeadquarterList, getTerritoryList, getAreaList } from '../services/doctorService';
import { GraduationCap } from 'lucide-react';

export default function DoctorModule() {
  const { user } = useAuth();
  const [view, setView] = useState<'list' | 'add' | 'view'>('list');
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [search, setSearch] = useState('');
  const [filterAreas, setFilterAreas] = useState<string[]>([]);
  const [areaSearch, setAreaSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(false);

  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [products, setProducts] = useState<{ProductID: number, ProductName: string}[]>([]);

  React.useEffect(() => {
    if (user?.userid) {
      fetchDoctors();
      fetchLookups();
    }
  }, [user]);

  const fetchLookups = async () => {
    if (!user?.userid) return;
    try {
      const [sData, qData, cData, stData, pData] = await Promise.all([
        getSpecialistList(user.userid),
        getQualificationList(user.userid),
        getDoctorCategoryList(user.userid),
        getStateList(user.userid),
        import('../services/doctorService').then(m => m.getProductList(user.userid))
      ]);
      setSpecialists(sData);
      setQualifications(qData);
      setCategories(cData);
      setStates(stData);
      setProducts(pData);
    } catch (error) {
      console.error("Failed to load lookups", error);
    }
  };

  const getSpecialistName = (idOrName: string) => {
    if (!idOrName) return '';
    const s = specialists.find(spec => {
      const sId = (spec as any).SpecialistId ?? (spec as any).Id;
      return sId?.toString() === idOrName.toString() || spec.Description === idOrName;
    });
    return s ? s.Description : idOrName;
  };

  const getQualificationName = (idOrName: string) => {
    if (!idOrName) return '';
    const q = qualifications.find(qual => {
      const qId = (qual as any).QualificationId ?? (qual as any).Id;
      return qId?.toString() === idOrName.toString() || qual.Description === idOrName;
    });
    return q ? q.Description : idOrName;
  };

  const getCategoryName = (idOrName: string) => {
    if (!idOrName) return '';
    const c = categories.find(cat => {
      const cId = cat.Id;
      return cId?.toString() === idOrName.toString() || cat.Category === idOrName;
    });
    return c ? c.Category : idOrName;
  };

  const fetchDoctors = async () => {
    if (!user?.userid) return;
    setLoading(true);
    try {
      const data = await getDoctorSummary(user.userid);
      setDoctors(data);
    } catch (error) {
      toast.error("Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  const [activeDoctorCities, setActiveDoctorCities] = useState<City[]>([]);
  const [activeDoctorHqs, setActiveDoctorHqs] = useState<Headquarter[]>([]);
  const [activeDoctorTerritories, setActiveDoctorTerritories] = useState<Territory[]>([]);
  const [activeDoctorAreas, setActiveDoctorAreas] = useState<Area[]>([]);

  const handleView = async (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setView('view');
    
    // Pre-fetch names for IDs if they are IDs
    const stateVal = doctor.StateId || doctor.state;
    let stateId: number | null = null;
    if (stateVal && /^\d+$/.test(stateVal.toString())) {
      stateId = parseInt(stateVal.toString());
    } else if (stateVal) {
      const found = states.find(s => s.StateName === stateVal);
      if (found) stateId = found.Id;
    }

    if (stateId) {
      try {
        const [cData, hqData] = await Promise.all([getCityList(stateId), getHeadquarterList(stateId)]);
        setActiveDoctorCities(cData);
        setActiveDoctorHqs(hqData);
        
        const hqVal = doctor.HeadquarterId || doctor.headquarter;
        let hqId: number | null = null;
        if (hqVal && /^\d+$/.test(hqVal.toString())) {
          hqId = parseInt(hqVal.toString());
        } else if (hqVal) {
          const found = hqData.find(h => h.HeadquarterName === hqVal);
          if (found) hqId = found.HeadquarterId;
        }

        if (hqId) {
          const tData = await getTerritoryList(hqId);
          setActiveDoctorTerritories(tData);
          
          const tVal = doctor.TerritoryId || doctor.territory;
          let tId: number | null = null;
          if (tVal && /^\d+$/.test(tVal.toString())) {
            tId = parseInt(tVal.toString());
          } else if (tVal) {
            const found = tData.find(t => t.TerritoryName === tVal);
            if (found) tId = found.TerritoryId;
          }

          if (tId) {
            const aData = await getAreaList(tId);
            setActiveDoctorAreas(aData);
          }
        }
      } catch (e) {
        console.error("Error fetching detail names", e);
      }
    }
  };

  const handleEdit = async (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setView('add');
    
    // Also pre-fetch name data for the edit form to ensure good fallbacks
    const stateVal = doctor.StateId || doctor.state;
    let stateId: number | null = null;
    if (stateVal && /^\d+$/.test(stateVal.toString())) {
      stateId = parseInt(stateVal.toString());
    } else if (stateVal) {
      const found = states.find(s => s.StateName === stateVal);
      if (found) stateId = found.Id;
    }

    if (stateId) {
      try {
        const [cData, hqData] = await Promise.all([getCityList(stateId), getHeadquarterList(stateId)]);
        setActiveDoctorCities(cData);
        setActiveDoctorHqs(hqData);
        
        const hqVal = doctor.HeadquarterId || doctor.headquarter;
        let hqId: number | null = null;
        if (hqVal && /^\d+$/.test(hqVal.toString())) {
          hqId = parseInt(hqVal.toString());
        } else if (hqVal) {
          const found = hqData.find(h => h.HeadquarterName === hqVal);
          if (found) hqId = found.HeadquarterId;
        }

        if (hqId) {
          const tData = await getTerritoryList(hqId);
          setActiveDoctorTerritories(tData);
          
          const tVal = doctor.TerritoryId || doctor.territory;
          let tId: number | null = null;
          if (tVal && /^\d+$/.test(tVal.toString())) {
            tId = parseInt(tVal.toString());
          } else if (tVal) {
            const found = tData.find(t => t.TerritoryName === tVal);
            if (found) tId = found.TerritoryId;
          }

          if (tId) {
            const aData = await getAreaList(tId);
            setActiveDoctorAreas(aData);
          }
        }
      } catch (e) {
        console.error("Error pre-fetching for edit", e);
      }
    }
  };

  const handleAdd = () => {
    setEditingDoctor(null);
    setView('add');
  };

  const areas = Array.from(new Set(doctors.map(d => d.area))).filter((a): a is string => !!a).sort();
  const statuses: Status[] = ['Pending', 'Approved', 'Rejected', 'Incomplete'];

  const filteredDoctors = doctors.filter(d => {
    const s = search.toLowerCase();
    const matchesSearch = (d.name?.toLowerCase() || '').includes(s) || 
                         (d.specialist?.toLowerCase() || '').includes(s) ||
                         (d.area?.toLowerCase() || '').includes(s);
    const matchesArea = filterAreas.length === 0 || filterAreas.includes(d.area);
    const matchesStatus = filterStatus === 'all' || d.status === filterStatus;
    
    return matchesSearch && matchesArea && matchesStatus;
  });

  if (view === 'view' && selectedDoctor) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="view-doctor"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="h-full"
        >
          <DoctorDetail 
            doctor={selectedDoctor}
            specialists={specialists}
            qualifications={qualifications}
            categories={categories}
            states={states}
            allProducts={products}
            cities={activeDoctorCities}
            hqs={activeDoctorHqs}
            territories={activeDoctorTerritories}
            areas={activeDoctorAreas}
            onBack={() => setView('list')}
            onEdit={() => handleEdit(selectedDoctor)}
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (view === 'add') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={editingDoctor ? `edit-${editingDoctor.id}` : 'add-doctor'}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="h-full"
        >
          <AddDoctor 
            initialData={editingDoctor}
            specialists={specialists}
            qualifications={qualifications}
            categories={categories}
            states={states}
            availableProducts={products}
            cities={activeDoctorCities}
            hqs={activeDoctorHqs}
            territories={activeDoctorTerritories}
            areas={activeDoctorAreas}
            onBack={() => {
              setView('list');
              setEditingDoctor(null);
            }} 
            onSave={async (d, labels) => {
              try {
                const savePayload = {
                  "DoctorId": editingDoctor ? (isNaN(Number(editingDoctor.id)) ? 0 : Number(editingDoctor.id)) : 0,
                  "DoctorName": d.name,
                  "SpecializationId": Number(d.specialist),
                  "QualificationIds": [Number(d.qualification)],
                  "MobileNumber": Number(d.mobile),
                  "EmailId": d.email,
                  "AddressLine1": d.address1,
                  "AddressLine2": d.address2,
                  "AddressLine3": d.address3 || "",
                  "DoctorCatogoryId": Number(d.category),
                  "PatientVisitId": 2, // As per user sample
                  "StateId": Number(d.state),
                  "CityId": Number(d.city),
                  "TerritoryId": Number(d.territory),
                  "HeadQuarterId": Number(d.headquarter),
                  "AreaId": Number(d.area),
                  "Pincode": Number(d.pincode),
                  "ProductId": d.products.map((p: any) => Number(p)),
                  "CreateBy": user?.userid || 11
                };
                
                console.log("[DoctorModule] Saving doctor with payload:", savePayload);
                const result = await import('../services/doctorService').then(m => m.saveDoctor(savePayload));
                console.log("[DoctorModule] Save Result:", result);

                if (result.result) {
                  toast.success(editingDoctor ? "Doctor updated successfully!" : "Doctor added successfully!");
                  fetchDoctors(); // Refresh the list
                  setView('list');
                  setEditingDoctor(null);
                } else {
                  toast.error(result.data || "Failed to save doctor");
                }
              } catch (error) {
                console.error("[DoctorModule] Save Error:", error);
                toast.error("An error occurred while saving the doctor");
              }
            }} 
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  const handleDelete = (id: string) => {
    setDoctors(prev => prev.filter(d => d.id !== id));
    toast.success("Doctor record deleted successfully");
  };

  return (
    <div className="flex flex-col min-h-full bg-slate-50/50 font-sans">
      {/* Premium Pharma Header */}
      <header className="bg-gradient-to-br from-[#004d35] via-[#005c41] to-[#006847] text-white p-6 pb-16 rounded-b-[3rem] shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <pattern id="corp-grid-list" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#corp-grid-list)" />
          </svg>
        </div>

        <div className="flex justify-between items-center relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 backdrop-blur-md">
              <Stethoscope size={24} className="text-emerald-300" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">Doctor Registry</h1>
              <p className="text-[10px] font-bold text-emerald-300/80 uppercase tracking-widest">Manage Medical Contacts</p>
            </div>
          </div>
          <div className="flex gap-2">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={fetchDoctors}
              disabled={loading}
              className={cn(
                "w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 backdrop-blur-md",
                loading && "animate-spin"
              )}
            >
              <RefreshCw size={18} />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 backdrop-blur-md"
            >
              <Download size={18} />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAdd}
              className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/20"
            >
              <Plus size={22} />
            </motion.button>
          </div>
        </div>
      </header>

      <div className="p-3 -mt-10 space-y-3 relative z-20 pb-8">
        {/* Search & Filter Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
            <Input 
              placeholder="Search 150+ doctors..." 
              className="pl-10 h-9 bg-white border-none shadow-lg rounded-xl text-xs font-medium focus-visible:ring-emerald-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <Popover>
            <PopoverTrigger
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "h-9 w-9 bg-white border-none shadow-lg rounded-xl flex items-center justify-center transition-colors outline-none",
                (filterAreas.length > 0 || filterStatus !== 'all') ? "text-emerald-600" : "text-slate-400"
              )}
            >
              <Filter size={16} />
              {(filterAreas.length > 0 || filterStatus !== 'all') && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              )}
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 bg-white rounded-2xl border-none shadow-2xl" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Filters</h3>
                  <Button 
                    variant="ghost" 
                    className="h-auto p-0 text-[10px] font-bold text-emerald-600 hover:text-emerald-700 hover:bg-transparent"
                    onClick={() => {
                      setFilterAreas([]);
                      setFilterStatus('all');
                      setAreaSearch('');
                    }}
                  >
                    Reset All
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Area</Label>
                  <Popover>
                    <PopoverTrigger className="h-8 w-full border border-slate-100 rounded-lg bg-slate-50/50 font-bold text-slate-800 text-[11px] justify-between flex items-center px-2 hover:bg-slate-100 transition-colors outline-none">
                      <span className="truncate">
                        {filterAreas.length === 0 ? "All Areas" : `${filterAreas.length} Selected`}
                      </span>
                      <ChevronRight size={12} className="rotate-90 text-slate-400 shrink-0" />
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-2 bg-white rounded-xl border-none shadow-2xl" align="start" side="right">
                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 h-3 w-3" />
                          <Input 
                            placeholder="Search area..." 
                            className="pl-8 h-8 text-[10px] bg-slate-50 border-none rounded-lg font-bold focus-visible:ring-emerald-500/20"
                            value={areaSearch}
                            onChange={(e) => setAreaSearch(e.target.value)}
                          />
                        </div>
                        <ScrollArea className="h-48 pr-2">
                          <div className="space-y-0.5">
                            {areas.filter(a => (a?.toLowerCase() || '').includes(areaSearch.toLowerCase())).map((area, idx) => (
                              <div key={`${area}-${idx}`} className="flex items-center space-x-2 p-1.5 hover:bg-slate-50 rounded-lg transition-colors group cursor-pointer" onClick={() => {
                                if (filterAreas.includes(area)) setFilterAreas(filterAreas.filter(a => a !== area));
                                else setFilterAreas([...filterAreas, area]);
                              }}>
                                <Checkbox 
                                  id={`area-${area}`} 
                                  checked={filterAreas.includes(area)}
                                  onCheckedChange={(checked) => {
                                    if (checked) setFilterAreas([...filterAreas, area]);
                                    else setFilterAreas(filterAreas.filter(a => a !== area));
                                  }}
                                  className="h-3.5 w-3.5 border-slate-200 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 rounded-sm"
                                />
                                <label htmlFor={`area-${area}`} className="text-[10px] font-bold text-slate-600 group-hover:text-slate-900 cursor-pointer flex-1 truncate">
                                  {area}
                                </label>
                              </div>
                            ))}
                            {areas.filter(a => (a?.toLowerCase() || '').includes(areaSearch.toLowerCase())).length === 0 && (
                              <p className="text-[10px] text-slate-400 text-center py-4 font-bold">No areas found</p>
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="h-8 border-slate-100 rounded-lg bg-slate-50/50 font-bold text-slate-800 text-[11px]">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-2xl">
                      <SelectItem value="all" className="text-[11px] font-bold">All Status</SelectItem>
                      {statuses.map(status => (
                        <SelectItem key={status} value={status} className="text-[11px] font-bold">{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </motion.div>

        {/* Doctor List - Ultra High Density */}
        <div className="space-y-1.5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <RefreshCw className="text-emerald-500 animate-spin" size={32} />
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Fetching Summary...</p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredDoctors.map((doctor, idx) => (
              <motion.div
                key={`${doctor.id}-${idx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.5) }}
                layout
              >
                <Card className="border-none shadow-sm rounded-xl bg-white overflow-hidden group hover:shadow-md transition-all duration-300 relative border border-slate-100/30">
                  {/* Status Indicator Bar */}
                  <div className={cn(
                    "absolute left-0 top-0 bottom-0 w-0.5 transition-all duration-300 group-hover:w-1",
                    doctor.status === 'Approved' ? "bg-emerald-500" : 
                    doctor.status === 'Rejected' ? "bg-rose-500" : 
                    "bg-amber-400"
                  )}></div>

                  <CardContent className="p-2 pl-4 relative">
                    {/* Status Badge - Absolute Top Right Corner */}
                    <div className={cn(
                      "absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[6px] font-black uppercase tracking-wider transition-all duration-300 z-10",
                      doctor.status === 'Approved' ? "bg-emerald-50 text-emerald-600 border border-emerald-100/30" : 
                      doctor.status === 'Rejected' ? "bg-rose-50 text-rose-600 border border-rose-100/30" : 
                      "bg-amber-50 text-amber-600 border border-amber-100/30"
                    )}>
                      {doctor.status}
                    </div>

                    <div className="flex flex-col gap-1">
                      {/* Info Section */}
                      <div className="flex items-start gap-2.5">
                        {/* Avatar Section */}
                        <div className="relative shrink-0">
                          <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-all duration-300">
                            <User size={18} strokeWidth={1.5} />
                          </div>
                          <div className={cn(
                            "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm",
                            doctor.status === 'Approved' ? "bg-emerald-500" : 
                            doctor.status === 'Rejected' ? "bg-rose-500" : "bg-amber-400"
                          )}></div>
                        </div>

                        <div className="min-w-0 flex-1 pr-12">
                          <div className="flex items-center gap-1">
                            <h3 className="text-[12px] font-black text-slate-800 truncate tracking-tight group-hover:text-emerald-700 transition-colors leading-tight">
                              {doctor.name}
                            </h3>
                            {doctor.status === 'Approved' && (
                              <ShieldCheck size={11} className="text-emerald-500 shrink-0" />
                            )}
                          </div>
                          
                          <p className="text-[8px] font-black text-emerald-600/90 uppercase tracking-wider mt-0.5 truncate">
                            {[getSpecialistName(doctor.specialist), getQualificationName(doctor.qualification)].filter(Boolean).join(' • ')}
                          </p>
                        </div>
                      </div>

                      {/* Bottom Row: Area and Action Buttons */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-slate-400 min-w-0">
                          <MapPin size={9} className="shrink-0" />
                          <p className="text-[9px] font-medium truncate">
                            {doctor.area}
                          </p>
                        </div>

                        {/* Action Buttons Container - Bottom Right */}
                        <motion.div 
                          initial={{ x: 10, opacity: 0, scale: 0.9 }}
                          animate={{ x: 0, opacity: 1, scale: 1 }}
                          transition={{ 
                            type: "spring",
                            stiffness: 400,
                            damping: 25,
                            delay: 0.1 
                          }}
                          className="flex gap-1 bg-slate-50/30 p-0.5 rounded-lg border border-slate-100/50 shrink-0"
                        >
                          <motion.button 
                            whileHover={{ scale: 1.15, y: -1, backgroundColor: '#f0f9ff' }}
                            whileTap={{ scale: 0.9 }} 
                            onClick={() => handleView(doctor)}
                            className="w-7 h-7 flex items-center justify-center text-blue-600 rounded-md transition-all bg-white shadow-sm border border-slate-100/50"
                            title="View Details"
                          >
                            <Eye size={14} strokeWidth={2} />
                          </motion.button>
                          
                          {doctor.status === 'Pending' && (
                            <motion.button 
                              whileHover={{ scale: 1.15, y: -1, backgroundColor: '#fffbeb' }}
                              whileTap={{ scale: 0.9 }} 
                              onClick={() => handleEdit(doctor)}
                              className="w-7 h-7 flex items-center justify-center text-amber-600 rounded-md transition-all shadow-sm border border-slate-100/50 bg-white"
                              title="Edit Record"
                            >
                              <Pencil size={14} strokeWidth={2} />
                            </motion.button>
                          )}

                          {(doctor.status === 'Pending' || doctor.status === 'Rejected') && (
                            <motion.button 
                              whileHover={{ scale: 1.15, y: -1, backgroundColor: '#fff1f2' }}
                              whileTap={{ scale: 0.9 }} 
                              onClick={() => handleDelete(doctor.id)}
                              className="w-7 h-7 flex items-center justify-center text-rose-600 rounded-md transition-all shadow-sm border border-slate-100/50 bg-white"
                              title="Delete Record"
                            >
                              <Trash2 size={14} strokeWidth={2} />
                            </motion.button>
                          )}
                        </motion.div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchableMultiSelect({ 
  options, 
  selected, 
  onChange, 
  placeholder,
  error
}: { 
  options: { label: string, value: string }[], 
  selected: string[], 
  onChange: (item: string) => void,
  placeholder: string,
  error?: string
}) {
  const [search, setSearch] = useState('');
  const filtered = options.filter(o => (o.label?.toLowerCase() || '').includes(search.toLowerCase()));

  return (
    <Popover>
      <PopoverTrigger 
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-full h-9 justify-between bg-slate-50/50 border-slate-100 px-3 rounded-lg text-[11px] font-bold text-slate-800 outline-none flex items-center",
          error && "border-red-500"
        )}
      >
        <span className="truncate">{selected.length > 0 ? `${selected.length} selected` : placeholder}</span>
        <ChevronRight size={14} className="rotate-90 opacity-50 text-slate-400 shrink-0" />
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 bg-white rounded-xl border-none shadow-2xl overflow-hidden" align="start">
        <div className="p-2 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
            <Input 
              placeholder="Search products..." 
              className="h-8 pl-7 text-[11px] border-none bg-transparent focus-visible:ring-0 font-bold"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <ScrollArea className="h-48">
          <div className="p-1">
            {filtered.map((opt, idx) => (
              <button
                key={`${opt.value}-${idx}`}
                onClick={() => onChange(opt.value)}
                className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors text-slate-700"
              >
                {opt.label}
                {selected.includes(opt.value) && <Check size={12} className="text-emerald-600" />}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-[10px] text-slate-400 text-center py-6 font-bold uppercase tracking-widest">No results</p>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function SearchableSelect({ 
  value, 
  onValueChange, 
  options, 
  placeholder, 
  disabled, 
  loading,
  error,
  fallbackLabel
}: { 
  value: string, 
  onValueChange: (v: string) => void, 
  options: { value: string, label: string }[], 
  placeholder: string,
  disabled?: boolean,
  loading?: boolean,
  error?: boolean,
  fallbackLabel?: string
}) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = options.filter(opt => 
    (opt.label?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const selectedOption = options.find(opt => 
    (opt.value != null && value != null) ? opt.value.toString().trim() === value.toString().trim() : false
  );

  // Determine display label
  const getDisplayLabel = () => {
    if (loading) return "Loading...";
    
    // 1. If we have a selected option and its label is not numeric, use it
    if (selectedOption && !(/^\d+$/.test(selectedOption.label.toString().replace('ID ', '').trim()))) {
      return selectedOption.label;
    }
    
    // 2. If we have a valid fallback label that contains text, use it
    if (fallbackLabel && /[a-zA-Z]/.test(fallbackLabel)) {
      return fallbackLabel;
    }
    
    // 3. Fallback to whatever label we have, or value, or placeholder
    return selectedOption?.label || value || placeholder;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled || loading}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-full justify-between h-9 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 border text-[11px] px-3",
          error && "border-red-500",
          !value && "text-slate-400 font-medium"
        )}
      >
        <span className="truncate">
          {getDisplayLabel()}
        </span>
        <Search className="ml-2 h-3 w-3 shrink-0 opacity-40" />
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0 rounded-xl border-none shadow-2xl overflow-hidden bg-white z-50">
        <div className="flex items-center border-b px-3 bg-slate-50/50">
          <Search className="mr-2 h-3 w-3 shrink-0 opacity-40" />
          <input
            className="flex h-9 w-full rounded-md bg-transparent py-2 text-[11px] outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50 font-bold"
            placeholder={`Search...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
        </div>
        <ScrollArea className="h-[200px]">
          <div className="p-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">Not found</div>
            ) : (
              filteredOptions.map((opt, idx) => (
                <div
                  key={`${opt.value}-${idx}`}
                  onClick={() => {
                    onValueChange(opt.value);
                    setOpen(false);
                    setSearchTerm("");
                  }}
                  className={cn(
                    "relative flex cursor-pointer select-none items-center rounded-lg px-3 py-2 text-[11px] font-bold outline-none transition-colors",
                    value === opt.value && value !== '' ? "bg-emerald-50 text-emerald-700" : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {opt.label}
                  {value === opt.value && value !== '' && <Check className="ml-auto h-3 w-3 text-emerald-600" />}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function AddDoctor({ 
  onBack, 
  onSave, 
  initialData,
  specialists,
  qualifications,
  categories,
  states,
  availableProducts = [],
  cities: initialCities = [],
  hqs: initialHqs = [],
  territories: initialTerritories = [],
  areas: initialAreas = []
}: { 
  onBack: () => void, 
  onSave: (d: any, labels?: any) => void, 
  initialData?: Doctor | null,
  specialists: Specialist[],
  qualifications: Qualification[],
  categories: Category[],
  states: State[],
  availableProducts?: { ProductID: number, ProductName: string }[],
  cities?: City[],
  hqs?: Headquarter[],
  territories?: Territory[],
  areas?: Area[]
}) {
  const { user } = useAuth();
  
  const [cities, setCities] = useState<City[]>(initialCities);
  const [loadingCities, setLoadingCities] = useState(false);
  const [hqs, setHqs] = useState<Headquarter[]>(initialHqs);
  const [loadingHqs, setLoadingHqs] = useState(false);
  const [territories, setTerritories] = useState<Territory[]>(initialTerritories);
  const [loadingTerritories, setLoadingTerritories] = useState(false);
  const [areas, setAreas] = useState<Area[]>(initialAreas);
  const [loadingAreas, setLoadingAreas] = useState(false);

  // Sync props to state if they change (e.g. after async load in parent)
  React.useEffect(() => { if (initialCities.length > 0) setCities(initialCities); }, [initialCities]);
  React.useEffect(() => { if (initialHqs.length > 0) setHqs(initialHqs); }, [initialHqs]);
  React.useEffect(() => { if (initialTerritories.length > 0) setTerritories(initialTerritories); }, [initialTerritories]);
  React.useEffect(() => { if (initialAreas.length > 0) setAreas(initialAreas); }, [initialAreas]);

  // Helper to resolve initial values for Select components
  const getInitialSelectValue = (value: string | number | undefined | null, list: any[]) => {
    if (value === undefined || value === null || value === '') return '';
    const valStr = value.toString().trim();
    
    // First, try to find by ID in the current list
    const foundById = list.find(item => {
      const itemId = (item.id || item.Id || item.CityID || item.CityId || item.Cityid || item.HeadquarterId || item.Headquarterid || item.TerritoryId || item.Territoryid || item.AreaId || item.Areaid || item.Areaid || item.StateId || item.Stateid || item.SpecialistId || item.QualificationId || item.DoctorCatogoryId);
      return itemId?.toString() === valStr;
    });
    
    if (foundById) {
       const id = (foundById.id || foundById.Id || foundById.CityID || foundById.CityId || foundById.Cityid || foundById.HeadquarterId || foundById.Headquarterid || foundById.TerritoryId || foundById.Territoryid || foundById.AreaId || foundById.Areaid || foundById.StateId || foundById.Stateid || foundById.SpecialistId || foundById.QualificationId || foundById.DoctorCatogoryId);
       return id.toString();
    }

    // Second, if it's not numeric, it might be a name. Try to find the matching Id from the list
    if (list.length > 0 && !/^\d+$/.test(valStr)) {
      const searchVal = valStr.toLowerCase();
      const foundByName = list.find(item => {
        const itemValues = [
          item.Description, item.Category, item.StateName, item.City, item.CityName, 
          item.TerritoryName, item.Areaname, item.AreaName, item.Area_Name, 
          item.Name, item.name, item.HeadquarterName, item.Headquarter
        ].filter(v => v != null).map(v => v.toString().toLowerCase());
        
        return itemValues.includes(searchVal);
      });
      
      if (foundByName) {
        const id = (foundByName as any).SpecialistId ?? 
                   (foundByName as any).QualificationId ?? 
                   (foundByName as any).Id ?? 
                   (foundByName as any).CityID ?? 
                   (foundByName as any).CityId ?? 
                   (foundByName as any).HeadquarterId ?? 
                   (foundByName as any).Headquarterid ?? 
                   (foundByName as any).TerritoryId ?? 
                   (foundByName as any).Territoryid ?? 
                   (foundByName as any).AreaId ??
                   (foundByName as any).Areaid;
        if (id != null) return id.toString();
      }
    }
    
    return valStr;
  };
  
  const getInitialName = (id: any, list: any[], fallback: string = "") => {
    if (!id && !fallback) return "";
    const searchVal = id ? id.toString().trim() : fallback.trim();
    
    if (list && list.length > 0) {
      const found = list.find(item => {
        const itemId = (item.Id || item.id || item.TerritoryId || item.Territoryid || item.HeadquarterId || item.Headquarterid || item.CityID || item.CityId || item.AreaId || item.Areaid || item._id || item.StateId)?.toString();
        const itemName = (item.Name || item.name || item.TerritoryName || item.HeadquarterName || item.City || item.CityName || item.Areaname || item.AreaName || item.StateName)?.toString().toLowerCase();
        
        return itemId === searchVal || itemName === searchVal.toLowerCase();
      });
      
      if (found) {
        return found.Name || found.name || found.TerritoryName || found.HeadquarterName || found.City || found.CityName || found.Areaname || found.AreaName || found.StateName || fallback;
      }
    }
    
    // If not found in list, and fallback is name, return fallback
    if (fallback && !/^\d+$/.test(fallback.toString())) return fallback;
    
    // If searchVal is not numeric, it might be the name string itself
    if (searchVal && !/^\d+$/.test(searchVal.toString())) return searchVal;
    
    return fallback || "";
  };

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    specialist: getInitialSelectValue(initialData?.SpecialistId || initialData?.specialist, specialists),
    qualification: getInitialSelectValue(initialData?.QualificationId || initialData?.qualification, qualifications),
    category: getInitialSelectValue(initialData?.DoctorCatogoryId || initialData?.category, categories),
    state: getInitialSelectValue(initialData?.StateId || initialData?.state, states),
    mobile: initialData?.mobile || '',
    email: initialData?.email || '',
    address1: initialData?.address1 || '',
    address2: initialData?.address2 || '',
    address3: initialData?.address3 || '',
    city: getInitialSelectValue(initialData?.CityId || initialData?.city, initialCities),
    headquarter: getInitialSelectValue(initialData?.HeadquarterId || initialData?.headquarter, initialHqs),
    territory: getInitialSelectValue(initialData?.TerritoryId || initialData?.territory, initialTerritories),
    area: getInitialSelectValue(initialData?.AreaId || initialData?.area, initialAreas),
    pincode: initialData?.pincode || '',
    products: initialData?.products || []
  });

  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  // Resolve initial IDs if we have lookup data already from parent
  React.useEffect(() => {
    if (initialData) {
      setFormData(prev => {
        const iData = initialData as any;
        
        const newSpecialist = getInitialSelectValue(iData.SpecialistId || iData.specialist || iData.Specialist, specialists);
        const newQualification = getInitialSelectValue(iData.QualificationId || iData.qualification || iData.Qualification, qualifications);
        const newCategory = getInitialSelectValue(iData.DoctorCatogoryId || iData.category || iData.Category, categories);
        const newState = getInitialSelectValue(iData.StateId || iData.stateid || iData.state || iData.State, states);
        const newCity = getInitialSelectValue(iData.CityId || iData.cityid || iData.CityID || iData.city || iData.City, cities);
        const newHq = getInitialSelectValue(iData.HeadquarterId || iData.headquarterid || iData.headquarter || iData.Headquarter, hqs);
        const newTerritory = getInitialSelectValue(iData.TerritoryId || iData.territoryid || iData.territory || iData.Territory, territories);
        const newArea = getInitialSelectValue(iData.AreaId || iData.areaid || iData.Areaid || iData.area || iData.Area, areas);
        
        let updated = false;
        const result = { ...prev };
        
        const isOriginal = (current: any, raw: any, resolved: any, fieldName?: string) => {
          if (!current || current === "") {
            if (fieldName && touchedFields[fieldName]) return false;
            return true;
          }
          const c = current.toString().toLowerCase().trim();
          const r = raw?.toString().toLowerCase().trim();
          const res = resolved?.toString().toLowerCase().trim();
          return c === r || c === res;
        };

        // Root fields
        if (newSpecialist && newSpecialist !== prev.specialist && isOriginal(prev.specialist, iData.SpecialistId || iData.specialist || iData.Specialist, newSpecialist, 'specialist')) {
          result.specialist = newSpecialist; updated = true;
        }
        if (newQualification && newQualification !== prev.qualification && isOriginal(prev.qualification, iData.QualificationId || iData.qualification || iData.Qualification, newQualification, 'qualification')) {
          result.qualification = newQualification; updated = true;
        }
        if (newCategory && newCategory !== prev.category && isOriginal(prev.category, iData.DoctorCatogoryId || iData.category || iData.Category, newCategory, 'category')) {
          result.category = newCategory; updated = true;
        }
        
        // State
        if (newState && newState !== prev.state && isOriginal(prev.state, iData.StateId || iData.stateid || iData.state || iData.State, newState, 'state')) {
          result.state = newState; updated = true;
        }
        
        // Dependency Check: Only sync children if parent is still "original" (matches initial data)
        const currentState = result.state || prev.state;
        const isStateMatch = isOriginal(currentState, iData.StateId || iData.stateid || iData.state || iData.State, newState, 'state');

        if (isStateMatch) {
          if (newCity && newCity !== prev.city && isOriginal(prev.city, iData.CityId || iData.cityid || iData.CityID || iData.city || iData.City, newCity, 'city')) {
            result.city = newCity; updated = true;
          }
          if (newHq && newHq !== prev.headquarter && isOriginal(prev.headquarter, iData.HeadquarterId || iData.headquarterid || iData.headquarter || iData.Headquarter, newHq, 'headquarter')) {
            result.headquarter = newHq; updated = true;
          }
        }

        const currentHq = result.headquarter || prev.headquarter;
        const isHqMatch = isOriginal(currentHq, iData.HeadquarterId || iData.headquarterid || iData.headquarter || iData.Headquarter, newHq, 'headquarter');

        if (isStateMatch && isHqMatch) {
          if (newTerritory && newTerritory !== prev.territory && isOriginal(prev.territory, iData.TerritoryId || iData.territoryid || iData.territory || iData.Territory, newTerritory, 'territory')) {
            result.territory = newTerritory; updated = true;
          }
        }

        const currentTerritory = result.territory || prev.territory;
        const isTerritoryMatch = isOriginal(currentTerritory, iData.TerritoryId || iData.territoryid || iData.territory || iData.Territory, newTerritory, 'territory');

        if (isStateMatch && isHqMatch && isTerritoryMatch) {
          if (newArea && newArea !== prev.area && isOriginal(prev.area, iData.AreaId || iData.areaid || iData.Areaid || iData.area || iData.Area, newArea, 'area')) {
            result.area = newArea; updated = true;
          }
        }
        
        return updated ? result : prev;
      });
    }
  }, [specialists, qualifications, categories, states, cities, hqs, territories, areas, initialData, touchedFields]);

  // Fetch Cities and HQs based on State ID
  React.useEffect(() => {
    const fetchData = async () => {
      if (formData.state) {
        let stateId = parseInt(formData.state);
        
        // If stateId is NaN, try to resolve it from the name
        if (isNaN(stateId) && states.length > 0) {
          const searchName = formData.state.toLowerCase();
          const found = states.find(s => s.StateName?.toLowerCase() === searchName);
          if (found && found.Id != null) {
            stateId = found.Id;
          }
        }

        if (isNaN(stateId)) {
          console.warn("[DoctorModule] Could not resolve state ID for state:", formData.state);
          return;
        }

        setLoadingCities(true);
        setLoadingHqs(true);
        try {
          console.log(`[DoctorModule] Fetching cities/hqs for stateId: ${stateId}`);
          const [cityData, hqData] = await Promise.all([
            getCityList(stateId),
            getHeadquarterList(stateId)
          ]);
          setCities(cityData);
          setHqs(hqData);
          
          // Resolve City if it's currently a name
          if (formData.city && !/^\d+$/.test(formData.city)) {
            const cityName = formData.city.toLowerCase();
            const found = cityData.find(c => c.City?.toLowerCase() === cityName);
            if (found) {
              const cId = (found as any).CityID ?? (found as any).CityId ?? (found as any).Id;
              if (cId != null) {
                setFormData(prev => ({ ...prev, city: cId.toString() }));
              }
            }
          }

          // Resolve HQ if it's currently a name
          if (formData.headquarter && !/^\d+$/.test(formData.headquarter)) {
            const hqName = formData.headquarter.toLowerCase();
            const found = hqData.find(h => h.HeadquarterName?.toLowerCase() === hqName);
            if (found) {
              const hId = (found as any).HeadquarterId ?? (found as any).Headquarterid ?? (found as any).Id;
              if (hId != null) {
                setFormData(prev => ({ ...prev, headquarter: hId.toString() }));
              }
            }
          }
        } catch (error) {
          console.error("Failed to fetch cities/hqs", error);
        } finally {
          setLoadingCities(false);
          setLoadingHqs(false);
        }
      }
    };
    fetchData();
  }, [formData.state, states.length]);

  // Fetch Territories based on HQ ID
  React.useEffect(() => {
    const fetchTerritories = async () => {
      if (formData.headquarter) {
        let hqId = parseInt(formData.headquarter);

        // Resolve HQ name if needed
        if (isNaN(hqId) && hqs.length > 0) {
          const searchName = formData.headquarter.toLowerCase();
          const found = hqs.find(h => (h.HeadquarterName || h.Headquarter)?.toLowerCase() === searchName);
          if (found) {
            const hIdVal = found.HeadquarterId ?? found.Headquarterid ?? found.Id;
            if (hIdVal != null) hqId = hIdVal;
          }
        }

        if (isNaN(hqId)) return;

        setLoadingTerritories(true);
        try {
          console.log(`[DoctorModule] Fetching territories for hqId: ${hqId}`);
          const territoryData = await getTerritoryList(hqId, user?.userid);
          console.log(`[DoctorModule] Received territories:`, territoryData.length);
          setTerritories(territoryData);
          
          if (territoryData.length === 0) {
            console.warn("[DoctorModule] No territories returned for hqId:", hqId);
          }
          
          // Resolve Territory if it's currently a name
          if (formData.territory && !/^\d+$/.test(formData.territory.toString())) {
            const terrName = formData.territory.toString().toLowerCase();
            const found = territoryData.find(t => t.TerritoryName?.toLowerCase() === terrName);
            if (found) {
              const tId = (found as any).TerritoryId ?? (found as any).Territoryid ?? (found as any).Id;
              if (tId != null) {
                console.log(`[DoctorModule] Resolved territory name "${formData.territory}" to ID: ${tId}`);
                setFormData(prev => ({ ...prev, territory: tId.toString() }));
              }
            }
          }
        } catch (error) {
          console.error("[DoctorModule] Error fetching territories:", error);
          toast.error("Failed to fetch territories");
          setTerritories([]);
        } finally {
          setLoadingTerritories(false);
        }
      }
    };
    fetchTerritories();
  }, [formData.headquarter, hqs.length, user?.userid]);

  // Fetch Areas based on Territory ID
  React.useEffect(() => {
    const fetchAreas = async () => {
      if (formData.territory) {
        let terrId = parseInt(formData.territory);

        // Resolve Territory name if needed
        if (isNaN(terrId) && territories.length > 0) {
          const searchName = formData.territory.toLowerCase();
          const found = territories.find(t => (t.TerritoryName || t.Territory)?.toLowerCase() === searchName);
          if (found) {
            const tIdVal = found.TerritoryId ?? found.Territoryid ?? found.Id;
            if (tIdVal != null) terrId = tIdVal;
          }
        }

        if (isNaN(terrId)) return;

        setLoadingAreas(true);
        try {
          console.log(`[DoctorModule] Fetching areas for terrId: ${terrId}`);
          const areaData = await getAreaList(terrId, user?.userid);
          setAreas(areaData);
          
          // Resolve Area if it's currently a name
          if (formData.area && !/^\d+$/.test(formData.area)) {
            const areaName = formData.area.toLowerCase();
            const found = areaData.find(a => a.Areaname?.toLowerCase() === areaName);
            if (found) {
              const aId = (found as any).AreaId ?? (found as any).Areaid ?? (found as any).Id;
              if (aId != null) {
                setFormData(prev => ({ ...prev, area: aId.toString() }));
              }
            }
          }
        } catch (error) {
          console.error("[DoctorModule] Error fetching areas:", error);
          setAreas([]);
        } finally {
          setLoadingAreas(false);
        }
      }
    };
    fetchAreas();
  }, [formData.territory, territories.length, user?.userid]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Required';
    if (!formData.specialist) newErrors.specialist = 'Required';
    if (!formData.qualification) newErrors.qualification = 'Required';
    if (!formData.category) newErrors.category = 'Required';
    if (!formData.mobile) newErrors.mobile = 'Required';
    else if (!/^\d{10}$/.test(formData.mobile)) newErrors.mobile = 'Invalid 10-digit number';
    if (!formData.email) newErrors.email = 'Required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email';
    if (!formData.address1) newErrors.address1 = 'Required';
    if (!formData.state) newErrors.state = 'Required';
    if (!formData.city) newErrors.city = 'Required';
    if (!formData.headquarter) newErrors.headquarter = 'Required';
    if (!formData.territory) newErrors.territory = 'Required';
    if (!formData.area) newErrors.area = 'Required';
    if (!formData.pincode) newErrors.pincode = 'Required';
    if (formData.products.length === 0) newErrors.products = 'Required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toggleProduct = (item: string) => {
    setFormData(prev => {
      const current = prev.products;
      if (current.includes(item)) {
        return { ...prev, products: current.filter(i => i !== item) };
      } else {
        return { ...prev, products: [...current, item] };
      }
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 25 }
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Simplified Corporate Header */}
      <header className="bg-gradient-to-r from-[#003d2a] to-[#005c41] text-white px-6 py-4 shadow-lg relative overflow-hidden shrink-0">
        <div className="flex items-center justify-between relative z-10">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack} 
            className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center border border-white/20 backdrop-blur-md"
          >
            <ChevronLeft size={18} />
          </motion.button>
          
          <div className="text-center">
            <h1 className="text-lg font-black tracking-tight uppercase">{initialData ? 'EDIT DOCTOR' : 'ADD DOCTOR'}</h1>
            <p className="text-[9px] font-bold text-emerald-200 uppercase tracking-widest">{initialData ? 'Update Doctor Details' : 'Doctor Registration'}</p>
          </div>

          <div className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center border border-white/20">
            <User size={16} className="text-emerald-300" />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-slate-50/50">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="p-3 space-y-3 max-w-xl mx-auto pb-24"
        >
          {/* Professional Details Section */}
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-3 bg-emerald-500 rounded-full"></div>
              <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-wider">Professional Details</h3>
            </div>
            
            <motion.div variants={itemVariants} className="space-y-1">
              <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="Dr. Name"
                className={cn(
                  "h-9 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-300 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px]",
                  errors.name && "border-red-500 focus-visible:border-red-500"
                )}
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
              {errors.name && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.name}</p>}
            </motion.div>

            <div className="grid grid-cols-2 gap-2">
              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialist <span className="text-red-500">*</span></Label>
                <Select 
                  value={formData.specialist} 
                  onValueChange={(v) => setFormData({...formData, specialist: v})}
                >
                  <SelectTrigger className={cn(
                    "h-9 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 border focus:ring-emerald-500/10 focus:border-emerald-500 text-[11px]",
                    errors.specialist && "border-red-500"
                  )}>
                    <SelectValue placeholder="Select">
                      {specialists.find(s => {
                        const sId = (s as any).SpecialistId !== undefined ? (s as any).SpecialistId : s.Id;
                        return sId?.toString() === formData.specialist;
                      })?.Description || formData.specialist}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl max-h-[300px]">
                    {specialists.map((s, idx) => {
                      const sId = (s as any).SpecialistId !== undefined ? (s as any).SpecialistId : s.Id;
                      const val = sId !== undefined ? sId.toString() : s.Description;
                      return (
                        <SelectItem key={`${val}-${idx}`} value={val} className="rounded-lg font-bold py-1.5 text-[11px]">
                          {s.Description}
                        </SelectItem>
                      );
                    })}
                    {specialists.length === 0 && (
                      <div className="p-4 text-center text-[10px] text-slate-400 font-bold uppercase">No specialists found</div>
                    )}
                  </SelectContent>
                </Select>
                {errors.specialist && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.specialist}</p>}
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Qualification <span className="text-red-500">*</span></Label>
                <Select 
                  value={formData.qualification} 
                  onValueChange={(v) => setFormData({...formData, qualification: v})}
                >
                  <SelectTrigger className={cn(
                    "h-9 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 border focus:ring-emerald-500/10 focus:border-emerald-500 text-[11px]",
                    errors.qualification && "border-red-500"
                  )}>
                    <SelectValue placeholder="Select">
                      {qualifications.find(q => {
                        const qId = (q as any).QualificationId !== undefined ? (q as any).QualificationId : q.Id;
                        return qId?.toString() === formData.qualification;
                      })?.Description || formData.qualification}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl max-h-[300px]">
                    {qualifications.map((q, idx) => {
                      const qId = (q as any).QualificationId !== undefined ? (q as any).QualificationId : q.Id;
                      const val = qId !== undefined ? qId.toString() : q.Description;
                      return (
                        <SelectItem key={`${val}-${idx}`} value={val} className="rounded-lg font-bold py-1.5 text-[11px]">
                          {q.Description}
                        </SelectItem>
                      );
                    })}
                    {qualifications.length === 0 && (
                      <div className="p-4 text-center text-[10px] text-slate-400 font-bold uppercase">No qualifications found</div>
                    )}
                  </SelectContent>
                </Select>
                {errors.qualification && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.qualification}</p>}
              </motion.div>
            </div>

            <motion.div variants={itemVariants} className="space-y-1">
              <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Category <span className="text-red-500">*</span></Label>
              <Select 
                value={formData.category} 
                onValueChange={(v) => setFormData({...formData, category: v})}
              >
                <SelectTrigger className={cn(
                  "h-9 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 border focus:ring-emerald-500/10 focus:border-emerald-500 text-[11px]",
                  errors.category && "border-red-500"
                )}>
                  <SelectValue placeholder="Select">
                    {categories.find(c => {
                      const cId = (c as any).DoctorCatogoryId !== undefined ? (c as any).DoctorCatogoryId : c.Id;
                      return cId?.toString() === formData.category;
                    })?.Category || formData.category}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl max-h-[300px]">
                  {categories.map((c, idx) => {
                    const cId = (c as any).DoctorCatogoryId !== undefined ? (c as any).DoctorCatogoryId : c.Id;
                    const val = cId !== undefined ? cId.toString() : c.Category;
                    return (
                      <SelectItem key={`${val}-${idx}`} value={val} className="rounded-lg font-bold py-1.5 text-[11px]">
                        {c.Category}
                      </SelectItem>
                    );
                  })}
                  {categories.length === 0 && (
                    <div className="p-4 text-center text-[10px] text-slate-400 font-bold uppercase">No categories found</div>
                  )}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.category}</p>}
            </motion.div>
          </div>

          {/* Contact Information Section */}
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-3 bg-blue-500 rounded-full"></div>
              <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-wider">Contact Info</h3>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={10} />
                  <Input 
                    placeholder="10-digit"
                    className={cn(
                      "h-9 pl-8 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-200 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px]",
                      errors.mobile && "border-red-500 focus-visible:border-red-500"
                    )}
                    value={formData.mobile}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setFormData({...formData, mobile: val});
                      if (errors.mobile) setErrors(prev => ({ ...prev, mobile: '' }));
                    }}
                  />
                </div>
                {errors.mobile && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.mobile}</p>}
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Email <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={10} />
                  <Input 
                    placeholder="Email ID"
                    className={cn(
                      "h-9 pl-8 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-200 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px]",
                      errors.email && "border-red-500 focus-visible:border-red-500"
                    )}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({...formData, email: e.target.value});
                      if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                    }}
                  />
                </div>
                {errors.email && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.email}</p>}
              </motion.div>
            </div>
          </div>

          {/* Location Details Section */}
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-3 bg-orange-500 rounded-full"></div>
              <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-wider">Location Details</h3>
            </div>

            <motion.div variants={itemVariants} className="space-y-1">
              <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Address 1 <span className="text-red-500">*</span></Label>
              <Textarea 
                placeholder="Enter Address"
                className={cn(
                  "min-h-[80px] border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-300 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px] resize-none",
                  errors.address1 && "border-red-500 focus-visible:border-red-500"
                )}
                value={formData.address1}
                onChange={(e) => setFormData({...formData, address1: e.target.value})}
              />
              {errors.address1 && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.address1}</p>}
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-1">
              <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Address 2 (Optional)</Label>
              <Textarea 
                placeholder="Enter Address"
                className="min-h-[80px] border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-300 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px] resize-none"
                value={formData.address2}
                onChange={(e) => setFormData({...formData, address2: e.target.value})}
              />
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-1">
              <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Address 3 (Optional)</Label>
              <Textarea 
                placeholder="Enter Address"
                className="min-h-[80px] border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-300 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px] resize-none"
                value={formData.address3}
                onChange={(e) => setFormData({...formData, address3: e.target.value})}
              />
            </motion.div>

            <div className="grid grid-cols-2 gap-2">
              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">State <span className="text-red-500">*</span></Label>
                <SearchableSelect
                  value={formData.state}
                  onValueChange={(v) => {
                    setFormData(prev => ({...prev, state: v, city: '', headquarter: '', territory: '', area: ''}));
                    setTouchedFields(prev => ({...prev, state: true, city: true, headquarter: true, territory: true, area: true}));
                    if (errors.state) setErrors(prev => ({ ...prev, state: '' }));
                  }}
                  options={states.map(st => ({ value: st.Id?.toString() || st.StateName, label: st.StateName }))}
                  placeholder="Select State"
                  error={!!errors.state}
                  fallbackLabel={touchedFields.state ? undefined : initialData?.state}
                />
                {errors.state && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.state}</p>}
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">City <span className="text-red-500">*</span></Label>
                <SearchableSelect
                  value={formData.city}
                  onValueChange={(v) => {
                    setFormData(prev => ({...prev, city: v}));
                    setTouchedFields(prev => ({...prev, city: true}));
                    if (errors.city) setErrors(prev => ({ ...prev, city: '' }));
                  }}
                  options={cities.map(c => ({ 
                    value: (c.CityID ?? c.City ?? "").toString(), 
                    label: c.City || `ID ${c.CityID}` 
                  }))}
                  placeholder="Select City"
                  disabled={!formData.state}
                  loading={loadingCities}
                  error={!!errors.city}
                  fallbackLabel={touchedFields.city ? undefined : getInitialName((initialData as any)?.CityID || initialData?.CityId || initialData?.city, cities, initialData?.city)}
                />
                {errors.city && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.city}</p>}
              </motion.div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">HQ <span className="text-red-500">*</span></Label>
                <SearchableSelect
                  value={formData.headquarter}
                  onValueChange={(v) => {
                    setFormData(prev => ({...prev, headquarter: v, territory: '', area: ''}));
                    setTouchedFields(prev => ({...prev, headquarter: true, territory: true, area: true}));
                    if (errors.headquarter) setErrors(prev => ({ ...prev, headquarter: '' }));
                  }}
                  options={hqs.map(h => ({ 
                    value: (h.HeadquarterId ?? h.HeadquarterName ?? "").toString(), 
                    label: h.HeadquarterName || `ID ${h.HeadquarterId}` 
                  }))}
                  placeholder="Select HQ"
                  disabled={!formData.state}
                  loading={loadingHqs}
                  error={!!errors.headquarter}
                  fallbackLabel={touchedFields.headquarter ? undefined : getInitialName(initialData?.HeadquarterId || initialData?.headquarter, hqs, initialData?.headquarter)}
                />
                {errors.headquarter && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.headquarter}</p>}
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Territory <span className="text-red-500">*</span></Label>
                <SearchableSelect
                  value={formData.territory}
                  onValueChange={(v) => {
                    setFormData(prev => ({...prev, territory: v, area: ''}));
                    setTouchedFields(prev => ({...prev, territory: true, area: true}));
                    if (errors.territory) setErrors(prev => ({ ...prev, territory: '' }));
                  }}
                  options={territories.map(t => ({ 
                    value: (t.TerritoryId ?? t.TerritoryName ?? "").toString(), 
                    label: t.TerritoryName || `ID ${t.TerritoryId}` 
                  }))}
                  placeholder="Select Territory"
                  disabled={!formData.headquarter}
                  loading={loadingTerritories}
                  error={!!errors.territory}
                  fallbackLabel={touchedFields.territory ? undefined : getInitialName(initialData?.TerritoryId || initialData?.territory, territories, initialData?.territory)}
                />
                {errors.territory && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.territory}</p>}
              </motion.div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Area <span className="text-red-500">*</span></Label>
                <SearchableSelect
                  value={formData.area}
                  onValueChange={(v) => {
                    setFormData(prev => ({...prev, area: v}));
                    setTouchedFields(prev => ({ ...prev, area: true }));
                    if (errors.area) setErrors(prev => ({ ...prev, area: '' }));
                  }}
                  options={areas.map(a => ({ 
                    value: (a.AreaId ?? a.Areaname ?? "").toString(), 
                    label: a.Areaname || `ID ${a.AreaId}` 
                  }))}
                  placeholder="Select Area"
                  disabled={!formData.territory}
                  loading={loadingAreas}
                  error={!!errors.area}
                  fallbackLabel={touchedFields.area ? undefined : getInitialName(initialData?.AreaId || initialData?.area, areas, initialData?.area)}
                />
                {errors.area && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.area}</p>}
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1">
                <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Pincode <span className="text-red-500">*</span></Label>
                <Input 
                  placeholder="6-digit"
                  className={cn(
                    "h-9 border-slate-100 rounded-lg bg-slate-50/50 focus:bg-white transition-all font-bold text-slate-800 placeholder:text-slate-200 border focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 text-[11px]",
                    errors.pincode && "border-red-500 focus-visible:border-red-500"
                  )}
                  value={formData.pincode}
                  onChange={(e) => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                />
                {errors.pincode && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.pincode}</p>}
              </motion.div>
            </div>
          </div>

          {/* Product Mapping Section */}
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-3 bg-purple-500 rounded-full"></div>
              <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-wider">Product Mapping</h3>
            </div>

            <motion.div variants={itemVariants} className="space-y-1">
              <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Products <span className="text-red-500">*</span></Label>
              <SearchableMultiSelect 
                options={availableProducts.length > 0 
                  ? availableProducts.map(p => ({ label: p.ProductName, value: p.ProductID.toString() })) 
                  : ['ALZINIC', 'ARIPIPRAZOLE', 'CEFPARATUM', 'CILEIMI', 'DRESIN', 'GLIMEPIRIDE', 'METFORMIN'].map(name => ({ label: name, value: name }))
                }
                selected={formData.products}
                onChange={toggleProduct}
                placeholder="Select Products"
                error={errors.products}
              />
              {formData.products.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {formData.products.map((p, idx) => {
                    const productObj = availableProducts.find(ap => ap.ProductID.toString() === p.toString());
                    const displayName = productObj ? productObj.ProductName : p;
                    return (
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        key={`${p}-${idx}`} 
                        className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md text-[8px] font-black border border-blue-100"
                      >
                        {displayName}
                        <button onClick={() => toggleProduct(p)} className="hover:text-blue-900">
                          <X size={8} />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
              {errors.products && <p className="text-[8px] text-red-500 font-bold ml-1">{errors.products}</p>}
            </motion.div>
          </div>

          {/* Sticky-style Bottom Button */}
          <motion.div variants={itemVariants} className="pt-2">
            <Button 
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-lg transition-all text-[10px] tracking-[0.1em] uppercase group"
              onClick={() => {
                if (validate()) {
                  toast.success("Processing Registration...", {
                    icon: <CheckCircle2 className="text-emerald-400" size={18} />
                  });
                  
                  // Get labels for the parent to use
                  const labels = {
                    specialistName: specialists.find(s => (s as any).SpecialistId?.toString() === formData.specialist || s.Id?.toString() === formData.specialist)?.Description,
                    qualificationName: qualifications.find(q => (q as any).QualificationId?.toString() === formData.qualification || q.Id?.toString() === formData.qualification)?.Description,
                    categoryName: categories.find(c => (c as any).DoctorCatogoryId?.toString() === formData.category || c.Id?.toString() === formData.category)?.Category,
                    stateName: states.find(st => st.Id?.toString() === formData.state)?.StateName,
                    cityName: cities.find(c => c.CityID?.toString() === formData.city)?.City,
                    hqName: hqs.find(h => h.HeadquarterId?.toString() === formData.headquarter)?.HeadquarterName,
                    territoryName: territories.find(t => t.TerritoryId?.toString() === formData.territory)?.TerritoryName,
                    areaName: areas.find(a => a.AreaId?.toString() === formData.area)?.Areaname
                  };
                  
                  onSave(formData, labels);
                } else {
                  toast.error("Please fill all required fields correctly");
                }
              }}
            >
              Confirm Registration
              <ChevronRight size={14} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

function DoctorDetail({ 
  doctor, 
  onBack, 
  onEdit,
  specialists,
  qualifications,
  categories,
  states,
  allProducts = [],
  cities = [],
  hqs = [],
  territories = [],
  areas = []
}: { 
  doctor: Doctor, 
  onBack: () => void, 
  onEdit: () => void,
  specialists: Specialist[],
  qualifications: Qualification[],
  categories: Category[],
  states: State[],
  allProducts?: { ProductID: number, ProductName: string }[],
  cities?: City[],
  hqs?: Headquarter[],
  territories?: Territory[],
  areas?: Area[]
}) {
  const getSpecialistName = (idOrName: string) => {
    if (!idOrName) return '';
    const s = specialists.find(spec => {
      const sId = (spec as any).SpecialistId ?? (spec as any).Id;
      return sId?.toString() === idOrName.toString() || spec.Description === idOrName;
    });
    return s ? s.Description : idOrName;
  };

  const getQualificationName = (idOrName: string) => {
    if (!idOrName) return '';
    const q = qualifications.find(qual => {
      const qId = (qual as any).QualificationId ?? (qual as any).Id;
      return qId?.toString() === idOrName.toString() || qual.Description === idOrName;
    });
    return q ? q.Description : idOrName;
  };

  const getCategoryName = (idOrName: string) => {
    if (!idOrName) return '';
    const c = categories.find(cat => {
      const cId = cat.Id;
      return cId?.toString() === idOrName.toString() || cat.Category === idOrName;
    });
    return c ? c.Category : idOrName;
  };

  const getStateName = (idOrName: string) => {
    if (!idOrName) return '';
    const s = states.find(st => st.Id?.toString() === idOrName || st.StateName === idOrName);
    return s ? s.StateName : idOrName;
  };

  const getCityName = (idOrName: string) => {
    if (!idOrName) return '';
    // If we have the cities list, try to find by ID
    if (cities.length > 0) {
      const found = cities.find(c => c.CityID?.toString() === idOrName || c.City === idOrName);
      if (found) return found.City;
    }
    return idOrName;
  };

  const getHeadquarterName = (idOrName: string) => {
    if (!idOrName) return '';
    if (hqs.length > 0) {
      const found = hqs.find(h => h.HeadquarterId?.toString() === idOrName || h.HeadquarterName === idOrName);
      if (found) return found.HeadquarterName;
    }
    return idOrName;
  };

  const getTerritoryName = (idOrName: string) => {
    if (!idOrName) return '';
    if (territories.length > 0) {
      const found = territories.find(t => t.TerritoryId?.toString() === idOrName.toString() || t.TerritoryName === idOrName);
      if (found) return found.TerritoryName;
    }
    // If it's a numeric ID but we have a text version from doctor object elsewhere, that's handled by parent
    return idOrName;
  };

  const getAreaName = (idOrName: string) => {
    if (!idOrName) return '';
    if (areas.length > 0) {
      const found = areas.find(a => a.AreaId?.toString() === idOrName || a.Areaname === idOrName);
      if (found) return found.Areaname;
    }
    return idOrName;
  };

  return (
    <div className="flex flex-col min-h-full bg-slate-50/50">
      <header className="bg-gradient-to-r from-[#003d2a] to-[#005c41] text-white px-6 py-4 shadow-lg shrink-0">
        <div className="flex items-center justify-between">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack} 
            className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center border border-white/20 backdrop-blur-md"
          >
            <ChevronLeft size={18} />
          </motion.button>
          
          <div className="text-center">
            <h1 className="text-lg font-black tracking-tight uppercase">Doctor Profile</h1>
            <p className="text-[9px] font-bold text-emerald-200 uppercase tracking-widest">Medical Professional Details</p>
          </div>

          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onEdit}
            className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg"
          >
            <Pencil size={16} />
          </motion.button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Profile Card */}
        <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                <User size={32} />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-black text-slate-800 leading-tight">{doctor.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-100/50">
                    {getSpecialistName(doctor.specialist)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-4 gap-x-2">
              <DetailRow icon={<GraduationCap className="text-blue-500" size={16} />} label="Qualification" value={getQualificationName(doctor.qualification)} />
              <DetailRow icon={<CheckCircle2 className="text-purple-500" size={16} />} label="Category" value={getCategoryName(doctor.category)} />
              <DetailRow icon={<Phone className="text-emerald-500" size={16} />} label="Mobile" value={doctor.mobile} />
              <DetailRow icon={<Mail className="text-pink-500" size={16} />} label="Email" value={doctor.email} />
              <DetailRow icon={<MapPin className="text-orange-500" size={16} />} label="Territory" value={getTerritoryName(doctor.territory)} />
              <DetailRow icon={<MapPin className="text-blue-500" size={16} />} label="H.Q." value={getHeadquarterName(doctor.headquarter)} />
              <DetailRow icon={<MapPin className="text-emerald-500" size={16} />} label="Area" value={getAreaName(doctor.area)} />
              <DetailRow icon={<Clock className="text-amber-500" size={16} />} label="Status" value={doctor.status} />
            </div>
          </CardContent>
        </Card>

        {/* Address Card */}
        <Card className="border-none shadow-sm rounded-2xl bg-white">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <div className="w-1 h-3 bg-blue-500 rounded-full"></div>
              Location Details
            </h3>
            
            <div className="space-y-3">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Full Address</span>
                <p className="text-xs font-bold text-slate-700 leading-relaxed">
                  {[doctor.address1, doctor.address2, doctor.address3].filter(Boolean).join(', ')}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">City</span>
                  <p className="text-xs font-bold text-slate-700">{getCityName(doctor.city)}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">State</span>
                  <p className="text-xs font-bold text-slate-700">{getStateName(doctor.state)}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Pincode</span>
                  <p className="text-xs font-bold text-slate-700">{doctor.pincode}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">HQ</span>
                  <p className="text-xs font-bold text-slate-700">{getHeadquarterName(doctor.headquarter)}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Territory</span>
                  <p className="text-xs font-bold text-slate-700">{getTerritoryName(doctor.territory)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Card */}
        <Card className="border-none shadow-sm rounded-2xl bg-white">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <div className="w-1 h-3 bg-purple-500 rounded-full"></div>
              Assigned Products
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {doctor.products.map((p, idx) => {
                const productObj = allProducts.find(ap => ap.ProductID.toString() === p.toString());
                const displayName = productObj ? productObj.ProductName : p;
                return (
                  <div key={`${p}-${idx}`} className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black border border-slate-100 uppercase">
                    {displayName}
                  </div>
                );
              })}
              {doctor.products.length === 0 && (
                <p className="text-xs font-bold text-slate-400 italic">No products assigned</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-slate-50/80 rounded-xl flex items-center justify-center shrink-0 border border-slate-100/50">
        {icon}
      </div>
      <div>
        <p className="text-[8px] font-black text-slate-400 uppercase tracking-wider leading-none mb-0.5">{label}</p>
        <p className="text-[11px] font-bold text-slate-800 leading-tight">{value || ''}</p>
      </div>
    </div>
  );
}
