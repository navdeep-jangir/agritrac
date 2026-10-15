import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';
import { RoleSwitcherBanner } from '@/components/common/RoleSwitcherBanner';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import { MobileBottomNav } from '@/components/common/MobileBottomNav';
import { LanguageSelectorModal } from '@/components/common/LanguageSelectorModal';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

// Pages
import { Home } from '@/pages/Home';
import { FarmerAuth } from '@/pages/auth/FarmerAuth';
import { OwnerAuth } from '@/pages/auth/OwnerAuth';
import { LanguageSelectionPage } from '@/pages/onboarding/LanguageSelectionPage';
import { FarmerDashboard } from '@/pages/farmer/FarmerDashboard';
import { TractorSearchPage } from '@/pages/farmer/TractorSearchPage';
import { TractorDetailsPage } from '@/pages/farmer/TractorDetailsPage';
import { BookingCheckoutPage } from '@/pages/farmer/BookingCheckoutPage';
import { BookingTrackingPage } from '@/pages/farmer/BookingTrackingPage';
import { FarmerBookingsPage } from '@/pages/farmer/FarmerBookingsPage';
import { FarmerProfilePage } from '@/pages/farmer/FarmerProfilePage';
import { OwnerDashboard } from '@/pages/owner/OwnerDashboard';
import { AddEditTractorPage } from '@/pages/owner/AddEditTractorPage';
import { ManageBookingsPage } from '@/pages/owner/ManageBookingsPage';
import { OwnerEarningsPage } from '@/pages/owner/OwnerEarningsPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AboutPage } from '@/pages/public/AboutPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { PrivacyTermsPage } from '@/pages/public/PrivacyTermsPage';

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#F7FAF5] text-slate-800">
            {/* Quick Persona & Demo Role Switcher Banner */}
            <RoleSwitcherBanner />

            {/* Main Application Navbar */}
            <Navbar />

            {/* Mandatory First Login Language Modal */}
            <LanguageSelectorModal />

            {/* Page Routes */}
            <main className="flex-1">
              <Routes>
                {/* 1. Home / Landing Page */}
                <Route path="/" element={<Home />} />

                {/* 2. Farmer Registration & Login */}
                <Route path="/auth/farmer" element={<FarmerAuth />} />

                {/* 3. Farmer Language Selection (Onboarding Page) */}
                <Route path="/onboarding/language" element={<LanguageSelectionPage />} />

                {/* 4. Farmer Dashboard (Farmer or Admin) */}
                <Route
                  path="/farmer/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                      <FarmerDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* 5. Nearby Tractor Search */}
                <Route path="/tractors" element={<TractorSearchPage />} />

                {/* 6. Tractor Details Page */}
                <Route path="/tractors/:id" element={<TractorDetailsPage />} />

                {/* 7. Booking and Checkout */}
                <Route path="/book/:id" element={<BookingCheckoutPage />} />

                {/* 8. Booking Confirmation and Tracking */}
                <Route path="/booking/:id/track" element={<BookingTrackingPage />} />

                {/* 9. My Bookings (Farmer or Admin) */}
                <Route
                  path="/farmer/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                      <FarmerBookingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* 10. Farmer Profile and Settings */}
                <Route path="/farmer/profile" element={<FarmerProfilePage />} />

                {/* 11. Owner Registration and Login */}
                <Route path="/auth/owner" element={<OwnerAuth />} />

                {/* 12. Owner Dashboard (Owner or Admin) */}
                <Route
                  path="/owner/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* 13. Add/Edit Tractor Listing */}
                <Route
                  path="/owner/tractors/new"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <AddEditTractorPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/tractors/:id/edit"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <AddEditTractorPage />
                    </ProtectedRoute>
                  }
                />

                {/* 14. Manage Booking Requests */}
                <Route
                  path="/owner/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <ManageBookingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* 15. Earnings and Booking History */}
                <Route
                  path="/owner/earnings"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <OwnerEarningsPage />
                    </ProtectedRoute>
                  }
                />

                {/* 16. Admin Dashboard (Admin Only) */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* 16b. Clearly Labeled Demo Admin Dashboard (Faculty Evaluation Mode) */}
                <Route
                  path="/admin/demo"
                  element={<AdminDashboard isDemoMode={true} />}
                />

                {/* 17. About Us */}
                <Route path="/about" element={<AboutPage />} />

                {/* 18. How It Works */}
                <Route path="/how-it-works" element={<HowItWorksPage />} />

                {/* 19. Contact and Help */}
                <Route path="/contact" element={<ContactPage />} />

                {/* 20. Privacy Policy and Terms */}
                <Route path="/privacy-terms" element={<PrivacyTermsPage />} />

                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer */}
            <Footer />

            {/* Mobile Bottom Navigation Bar for Rural Farmers */}
            <MobileBottomNav />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
