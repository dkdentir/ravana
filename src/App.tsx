import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import IntersectObserver from '@/components/common/IntersectObserver';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { RouteGuard } from '@/components/common/RouteGuard';
import NotFound from '@/pages/NotFound';

import { routes } from './routes';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <SettingsProvider>
          <CartProvider>
            <RouteGuard>
              <IntersectObserver />
              <div className="flex flex-col min-h-screen">
                <main className="flex-grow">
                  <Routes>
                    {routes.map((route, index) => (
                      <Route
                        key={index}
                        path={route.path}
                        element={route.element}
                      />
                    ))}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
              </div>
            </RouteGuard>
          </CartProvider>
        </SettingsProvider>
      </AuthProvider>
      <Toaster position="top-center" richColors />
    </Router>
  );
};

export default App;
