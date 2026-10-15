import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AgritracStore } from '@/lib/store';
import { TractorListing } from '@/types/database';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { EquipmentBadge } from '@/components/tractor/EquipmentBadge';
import {
  Tractor,
  Save,
  ChevronLeft,
  Upload,
  CheckCircle2,
  Gauge,
  MapPin,
  ShieldCheck,
  Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';

const ALL_IMPLEMENTS = [
  'Rotavator',
  'Cultivator',
  'MB Plough',
  'Trolley',
  'Heavy Trolley',
  'Disc Harrow',
  'Laser Leveller',
  'Multi-Crop Thresher',
  'Paddy Puddler',
  'Seed Drill'
];

export const AddEditTractorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id && id !== 'new');
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [brand, setBrand] = useState('Mahindra');
  const [model, setModel] = useState('575 DI XP Plus');
  const [horsepower, setHorsepower] = useState(47);
  const [yearOfMfg, setYearOfMfg] = useState(2024);
  const [regNumber, setRegNumber] = useState('HR 05 BA 4591');
  const [hourlyRate, setHourlyRate] = useState(650);
  const [dailyRate, setDailyRate] = useState(5200);
  const [hasDriver, setHasDriver] = useState(true);
  const [driverHourlyRate, setDriverHourlyRate] = useState(150);
  const [village, setVillage] = useState(user?.village || 'निसिंग');
  const [district, setDistrict] = useState(user?.district || 'करनाल');
  const [state, setState] = useState(user?.state || 'हरियाणा');
  const [pincode, setPincode] = useState('132024');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(25);
  const [selectedImplements, setSelectedImplements] = useState<string[]>(['Rotavator', 'Cultivator']);
  const [description, setDescription] = useState('शक्तिशाली और कम डीजल खाने वाला ट्रैक्टर। रोटावेटर और कल्टीवेटर के साथ तैयार।');
  const [imageUrl, setImageUrl] = useState(DEFAULT_TRACTOR_IMAGE);

  useEffect(() => {
    if (isEditing && id) {
      const existing = AgritracStore.getTractorById(id);
      if (!existing) {
        navigate('/owner/dashboard');
        return;
      }
      // Authorization guard: User must own this tractor or be an admin
      if (user && user.role !== 'admin' && existing.owner_id !== user.id) {
        alert(
          language === 'hi'
            ? 'अनधिकृत: आप केवल अपने स्वामित्व वाले ट्रैक्टर को ही संपादित कर सकते हैं।'
            : 'Unauthorized: You can only edit tractors that you own.'
        );
        navigate('/owner/dashboard');
        return;
      }

      setBrand(existing.brand);
      setModel(existing.model);
      setHorsepower(existing.horsepower);
      setYearOfMfg(existing.year_of_mfg);
      setRegNumber(existing.registration_number);
      setHourlyRate(existing.hourly_rate);
      setDailyRate(existing.daily_rate);
      setHasDriver(existing.has_driver);
      setDriverHourlyRate(existing.driver_hourly_rate);
      setVillage(existing.location_village);
      setDistrict(existing.district);
      setState(existing.state);
      setPincode(existing.pincode);
      setServiceRadiusKm(existing.service_radius_km);
      setSelectedImplements(existing.implements);
      setDescription(existing.description);
      if (existing.images.length > 0) {
        setImageUrl(existing.images[0]);
      }
    }
  }, [isEditing, id, user, language, navigate]);

  const handleImplementToggle = (imp: string) => {
    if (selectedImplements.includes(imp)) {
      setSelectedImplements(selectedImplements.filter(i => i !== imp));
    } else {
      setSelectedImplements([...selectedImplements, imp]);
    }
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const existing = isEditing && id ? AgritracStore.getTractorById(id) : null;
    if (isEditing && existing && user && user.role !== 'admin' && existing.owner_id !== user.id) {
      alert(
        language === 'hi'
          ? 'अनधिकृत: आपके पास इस ट्रैक्टर को सहेजने की अनुमति नहीं है।'
          : 'Unauthorized: You do not have permission to modify this tractor.'
      );
      navigate('/owner/dashboard');
      return;
    }

    const tractorData: TractorListing = {
      id: isEditing && id ? id : `tractor-${Date.now()}`,
      owner_id: existing ? existing.owner_id : (user?.id || 'user-owner-1'),
      owner_name: existing ? existing.owner_name : (user?.full_name || 'बलविंदर सिंह'),
      owner_phone: existing ? existing.owner_phone : (user?.phone || '+91 98123 45678'),
      brand,
      model,
      horsepower: Number(horsepower),
      year_of_mfg: Number(yearOfMfg),
      registration_number: regNumber,
      hourly_rate: Number(hourlyRate),
      daily_rate: Number(dailyRate),
      has_driver: hasDriver,
      driver_hourly_rate: hasDriver ? Number(driverHourlyRate) : 0,
      location_village: village,
      district,
      state,
      pincode,
      service_radius_km: Number(serviceRadiusKm),
      distance_km: 5.0,
      implements: selectedImplements,
      description,
      status: existing?.status || 'active',
      rating: existing?.rating || 4.8,
      total_reviews: existing?.total_reviews || 1,
      images: [imageUrl],
      created_at: existing?.created_at || new Date().toISOString(),
    };

    const saveResult = AgritracStore.saveTractor(tractorData, user);
    if (!saveResult.success) {
      alert(saveResult.error || 'Failed to save tractor listing');
      return;
    }

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {
      // Ignore
    }

    navigate('/owner/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF5] py-8 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-800"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t('common.back')}</span>
          </button>
          <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
            {language === 'hi' ? 'मालिक लिस्टिंग फॉर्म' : 'Owner Listing Form'}
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {isEditing
                ? (language === 'hi' ? 'ट्रैक्टर लिस्टिंग संपादित करें' : 'Edit Tractor Listing')
                : (language === 'hi' ? 'नया ट्रैक्टर जोड़ें और लिस्ट करें' : 'Add New Tractor Listing')}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'hi'
                ? 'अपने ट्रैक्टर और उपलब्ध उपकरणों की सही जानकारी भरें ताकि किसान तुरंत बुक कर सकें।'
                : 'Enter accurate machinery details and implement attachments to attract local farmers.'}
            </p>
          </div>

          <form onSubmit={handleSaveSubmit} className="space-y-6">
            {/* Section 1: Tractor Specifications */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                1. {language === 'hi' ? 'मशीन विवरण (Machine Specs)' : 'Machine Specs'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'ब्रांड (Brand)' : 'Brand'}
                  </label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Mahindra">Mahindra</option>
                    <option value="Swaraj">Swaraj</option>
                    <option value="John Deere">John Deere</option>
                    <option value="Sonalika">Sonalika</option>
                    <option value="Farmtrac">Farmtrac</option>
                    <option value="Massey Ferguson">Massey Ferguson</option>
                    <option value="New Holland">New Holland</option>
                    <option value="Eicher">Eicher</option>
                    <option value="Kubota">Kubota</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'मॉडल (Model)' : 'Model'}
                  </label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="e.g. 575 DI XP Plus"
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'हॉर्सपावर (Horsepower HP)' : 'Horsepower (HP)'}
                  </label>
                  <input
                    type="number"
                    required
                    min={20}
                    max={120}
                    value={horsepower}
                    onChange={(e) => setHorsepower(Number(e.target.value))}
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'निर्माण वर्ष (Year)' : 'Mfg Year'}
                  </label>
                  <input
                    type="number"
                    required
                    min={2005}
                    max={2026}
                    value={yearOfMfg}
                    onChange={(e) => setYearOfMfg(Number(e.target.value))}
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'पंजीकरण संख्या (Reg. No.)' : 'Registration Number'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    placeholder="HR 05 BA 4591"
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Pricing & Driver */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                2. {language === 'hi' ? 'किराया और ड्राइवर दरें (Rates)' : 'Rental Rates'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'प्रति घंटा किराया दर (₹ / hr)' : 'Hourly Rate (₹ / hr)'}
                  </label>
                  <input
                    type="number"
                    required
                    min={300}
                    max={2000}
                    step={10}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number(e.target.value))}
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl text-emerald-800 font-extrabold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'पूरे दिन का किराया दर (₹ / day)' : 'Daily Rate (₹ / day)'}
                  </label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={15000}
                    step={100}
                    value={dailyRate}
                    onChange={(e) => setDailyRate(Number(e.target.value))}
                    className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl text-emerald-800 font-extrabold"
                  />
                </div>
              </div>

              {/* Driver options */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasDriver}
                    onChange={(e) => setHasDriver(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-700"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    {language === 'hi' ? 'ट्रैक्टर के साथ ड्राइवर उपलब्ध है' : 'Driver included with tractor'}
                  </span>
                </label>

                {hasDriver && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'hi' ? 'ड्राइवर का अतिरिक्त प्रति घंटा शुल्क (₹)' : 'Driver Extra Hourly Charge (₹)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      step={10}
                      value={driverHourlyRate}
                      onChange={(e) => setDriverHourlyRate(Number(e.target.value))}
                      className="w-48 text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Section 3: Attachments / Implements */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                3. {language === 'hi' ? 'उपलब्ध कृषि उपकरण (Implements)' : 'Available Attachments'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'जो उपकरण आपके पास उपलब्ध हैं उन पर क्लिक करें:' : 'Select all implements you can provide:'}
              </p>

              <div className="flex flex-wrap gap-2">
                {ALL_IMPLEMENTS.map((imp) => (
                  <EquipmentBadge
                    key={imp}
                    name={imp}
                    selectable
                    selected={selectedImplements.includes(imp)}
                    onClick={() => handleImplementToggle(imp)}
                  />
                ))}
              </div>
            </div>

            {/* Section 4: Location & Image */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 border-b border-slate-100 pb-2">
                4. {language === 'hi' ? 'स्थान व फोटो (Location & Photo)' : 'Location & Photo'}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('common.village')}</label>
                  <input
                    type="text"
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('common.district')}</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t('common.state')}</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'hi' ? 'सेवा दायरा (किमी)' : 'Radius (km)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={60}
                    value={serviceRadiusKm}
                    onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'hi' ? 'ट्रैक्टर फोटो URL (Image Web Link)' : 'Tractor Image URL'}
                </label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('tractor.description')}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-4 bg-[#1F6B3B] hover:bg-[#12452A] text-white font-black text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{language === 'hi' ? 'ट्रैक्टर लिस्टिंग सहेजें' : 'Save & Publish Tractor'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
