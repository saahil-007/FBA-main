import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import TeacherDashboard from "./pages/TeacherDashboard";
import NewAttendance from "./pages/NewAttendance";
import AttendanceSession from "./pages/AttendanceSession";
import CameraRecognition from "./pages/CameraRecognition";
import TeacherPastSessions from "./pages/TeacherPastSessions";
import SessionDetails from "./pages/SessionDetails";
import StudentListView from "./pages/StudentListView";
import StudentCapture from "./pages/StudentCapture";
import NiceTry from "./pages/NiceTry";
import NotFound from "./pages/NotFound";
import { useEffect, useState } from "react";
import { authApi, getToken } from "./lib/api";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthenticated(false);
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then(() => {
        setAuthenticated(true);
      })
      .catch(() => {
        authApi.logout();
        setAuthenticated(false);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) return null;
  if (!authenticated) return <Navigate to="/login" />;

  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route path="/teacher/dashboard" element={
            <ProtectedRoute>
              <TeacherDashboard />
            </ProtectedRoute>
          } />

          <Route path="/teacher/new-attendance" element={
            <ProtectedRoute>
              <NewAttendance />
            </ProtectedRoute>
          } />
          
          <Route path="/teacher/new-attendance/:sessionId" element={
            <ProtectedRoute>
              <AttendanceSession />
            </ProtectedRoute>
          } />
          
          {/* v1: Teacher capture mode (Handle Yourself) */}
          <Route path="/teacher/new-attendance/v1/:sessionId" element={
            <ProtectedRoute>
              <AttendanceSession />
            </ProtectedRoute>
          } />
          
          {/* v2: Student self-capture mode (Let Students Capture) */}
          <Route path="/teacher/new-attendance/v2/:sessionId" element={
            <ProtectedRoute>
              <AttendanceSession />
            </ProtectedRoute>
          } />

          <Route path="/student/camera/:sessionId" element={<CameraRecognition />} />
          <Route path="/student/view/:sessionId" element={<StudentListView />} />
          <Route path="/student-capture/:sessionId" element={<StudentCapture />} />
          <Route path="/student/nice-try" element={<NiceTry />} />
          
          <Route path="/teacher/past-sessions" element={
            <ProtectedRoute>
              <TeacherPastSessions />
            </ProtectedRoute>
          } />
          
          <Route path="/session/:sessionId" element={
            <ProtectedRoute>
              <SessionDetails />
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={<Navigate to="/teacher/dashboard" replace />} />
          <Route path="/past-sessions" element={<Navigate to="/teacher/past-sessions" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
