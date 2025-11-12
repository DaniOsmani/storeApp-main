import { Box, useColorModeValue} from "@chakra-ui/react";
import {  Route, Routes } from "react-router-dom";

import CreatePage from "./pages/CreatePage";
import HomePage from "./pages/HomePage";
import Navbar from "./components/Navbar";
import CartPage from "./pages/CartPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import AdminUserManagementPage from "./pages/AdminUserManagementPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import EditProductPage from "./pages/EditProductPage";



function App() {
 

  return (
  <Box minH={"100vh"} bg={useColorModeValue("gray.100", "gray.900")}>
     <Navbar />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/create" element={<CreatePage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/orders" element={<OrderHistoryPage />} />
      
      <Route path="/admin/user-management" element={<AdminUserManagementPage />} />
      <Route path="/product/:id" element={<ProductDetailPage />} />
      <Route path="/product/:id/edit" element={<EditProductPage />} />
    </Routes>
  </Box>
  )
}

export default App
