
import { Routes, Route } from 'react-router-dom';
import './App.css';

import Navbar from './Components/Navbar';
import Home from './Pages/Home';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Dashboard from './Pages/Dashboard';
import UploadPDF from './Pages/UploadPDF';
import ProtectedRoute from './Components/ProtectedRoute';
import MCQ from './Pages/MCQ';
import Lectures from './Pages/Lectures';
import Summarize from './Pages/Summarize';
function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadPDF />} />
          <Route path="/mcq" element={<MCQ />} />
          <Route path="/summary" element={<Summarize />} />
          <Route path="/lectures" element={<Lectures />} />
          
        </Route>
      </Routes>
    </>
  );
}

export default App;
