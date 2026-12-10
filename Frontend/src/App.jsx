
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'

import Home from './pages/Home'
import Marketplace from './pages/Marketplace'
import ProductDetails from './pages/ProductDetails'
import Login from './pages/Login'
import Register from './pages/Register'
import FarmerDashboard from './pages/FarmerDashboard'
import BuyerDashboard from './pages/BuyerDashboard'

import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>

          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Farmer Protected Route */}
          <Route element={<ProtectedRoute allowedRole="Farmer" />}>
            <Route
              path="/farmer-dashboard"
              element={<FarmerDashboard />}
            />
          </Route>

          {/* Buyer Protected Route */}
          <Route element={<ProtectedRoute allowedRole="Buyer" />}>
            <Route
              path="/buyer-dashboard"
              element={<BuyerDashboard />}
            />
          </Route>

        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
