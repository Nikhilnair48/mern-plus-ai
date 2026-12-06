import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import CataloguePage from './pages/customer/CataloguePage';
import CourseDetailsPage from './pages/customer/CourseDetailsPage';
import CartPage from './pages/customer/CartPage';
import LibraryPage from './pages/customer/LibraryPage';
import LearnPage from './pages/customer/LearnPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import CourseFormPage from './pages/admin/CourseFormPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
export default function App(){return <BrowserRouter><AuthProvider><Routes>
  <Route element={<CustomerLayout/>}>
    <Route index element={<Navigate to="/courses" replace/>}/>
    <Route path="courses" element={<CataloguePage/>}/><Route path="courses/:id" element={<CourseDetailsPage/>}/>
    <Route path="cart" element={<CartPage/>}/><Route path="login" element={<LoginPage/>}/><Route path="register" element={<RegisterPage/>}/>
    <Route element={<ProtectedRoute/>}><Route path="library" element={<LibraryPage/>}/><Route path="learn/:id" element={<LearnPage/>}/></Route>
  </Route>
  <Route element={<ProtectedRoute admin/>}><Route path="admin" element={<AdminLayout/>}><Route index element={<Navigate to="courses" replace/>}/><Route path="courses" element={<AdminCoursesPage/>}/><Route path="courses/new" element={<CourseFormPage/>}/><Route path="courses/:id/edit" element={<CourseFormPage/>}/><Route path="orders" element={<AdminOrdersPage/>}/></Route></Route>
  <Route path="*" element={<Navigate to="/courses" replace/>}/>
</Routes></AuthProvider></BrowserRouter>}
