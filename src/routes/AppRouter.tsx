import React, { lazy, Suspense, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
const StudentCatalog = lazy(() => import('../pages/student/StudentCatalog').then(m => ({ default: m.StudentCatalog })));
const WeeklyClassroom = lazy(() => import('../pages/shared/WeeklyClassroom').then(m => ({ default: m.WeeklyClassroom })));
const CampusAdministration = lazy(() => import('../pages/admin/CampusAdministration').then(m => ({ default: m.CampusAdministration })));
const AnnouncementsPanel = lazy(() => import('../components/academic/AnnouncementsPanel').then(m => ({ default: m.AnnouncementsPanel })));
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Auth Pages
const PortalSelector = lazy(() => import('../pages/auth/PortalSelector').then(m => ({ default: m.PortalSelector })));
const Login = lazy(() => import('../pages/auth/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('../pages/auth/Register').then(m => ({ default: m.Register })));

// Student Pages
const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard').then(m => ({ default: m.StudentDashboard })));
const StudentProfile = lazy(() => import('../pages/student/StudentProfile').then(m => ({ default: m.StudentProfile })));
const StudentCourses = lazy(() => import('../pages/student/StudentCourses').then(m => ({ default: m.StudentCourses })));
const StudentGrades = lazy(() => import('../pages/student/StudentGrades').then(m => ({ default: m.StudentGrades })));
const StudentAssignments = lazy(() => import('../pages/student/StudentAssignments').then(m => ({ default: m.StudentAssignments })));
const StudentForums = lazy(() => import('../pages/student/StudentForums').then(m => ({ default: m.StudentForums })));
const StudentMessages = lazy(() => import('../pages/student/StudentMessages').then(m => ({ default: m.StudentMessages })));
const StudentResources = lazy(() => import('../pages/student/StudentResources').then(m => ({ default: m.StudentResources })));

// Teacher Pages
const TeacherDashboard = lazy(() => import('../pages/teacher/TeacherDashboard').then(m => ({ default: m.TeacherDashboard })));
const GradeAttendanceMatrix = lazy(() => import('../pages/teacher/GradeAttendanceMatrix').then(m => ({ default: m.GradeAttendanceMatrix })));
const TeacherSyllabus = lazy(() => import('../pages/teacher/TeacherSyllabus').then(m => ({ default: m.TeacherSyllabus })));
const TeacherMessages = lazy(() => import('../pages/teacher/TeacherMessages').then(m => ({ default: m.TeacherMessages })));
const TeacherResources = lazy(() => import('../pages/teacher/TeacherResources').then(m => ({ default: m.TeacherResources })));
const TeacherForums = lazy(() => import('../pages/teacher/TeacherForums').then(m => ({ default: m.TeacherForums })));
const TeacherReports = lazy(() => import('../pages/teacher/TeacherReports').then(m => ({ default: m.TeacherReports })));

// Admin Pages
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers').then(m => ({ default: m.AdminUsers })));

function ScrollToTop() {
 const {pathname}=useLocation();
 useEffect(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});},[pathname]);
 return null;
}

function ProtectedPortal({role}:{role:'STUDENT'|'TEACHER'|'ADMIN'}) {
 const auth=useAuthStore();
 if(!auth.isAuthenticated)return <Navigate to="/login" replace/>;
 if(auth.role!==role)return <Navigate to={'/'+auth.role.toLowerCase()} replace/>;
 return <DashboardLayout/>;
}

export const AppRouter: React.FC = () => {
  return (
    <HashRouter>
      <ScrollToTop />
      <Suspense fallback={<div role="status" className="p-10 text-center text-utla-navy">Cargando / Loading…</div>}>
      <Routes>
        {/* Public & Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/" element={<PortalSelector />} />
          <Route path="/portal-select" element={<PortalSelector />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Student Portal Routes */}
        <Route path="/student" element={<ProtectedPortal role="STUDENT" />}>
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="classes" element={<StudentCourses />} />
          <Route path="catalog" element={<StudentCatalog />} />
          <Route path="class/:courseCode" element={<WeeklyClassroom />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="forums" element={<StudentForums />} />
          <Route path="grades" element={<StudentGrades />} />
          <Route path="messages" element={<StudentMessages />} />
          <Route path="resources" element={<StudentResources />} />
          <Route path="help" element={<StudentProfile />} />
        </Route>

        {/* Teacher Portal Routes */}
        <Route path="/teacher" element={<ProtectedPortal role="TEACHER" />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="grades" element={<GradeAttendanceMatrix />} />
          <Route path="classes" element={<TeacherDashboard />} />
          <Route path="class/:courseCode" element={<WeeklyClassroom />} />
          <Route path="students" element={<GradeAttendanceMatrix />} />
          <Route path="syllabus" element={<TeacherSyllabus />} />
          <Route path="announcements" element={<AnnouncementsPanel expanded />} />
          <Route path="messages" element={<TeacherMessages />} />
          <Route path="resources" element={<TeacherResources />} />
          <Route path="forums" element={<TeacherForums />} />
          <Route path="reports" element={<TeacherReports />} />
          <Route path="settings" element={<TeacherDashboard />} />
          <Route path="help" element={<TeacherDashboard />} />
        </Route>

        {/* Administrator Portal Routes */}
        <Route path="/admin" element={<ProtectedPortal role="ADMIN" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="students" element={<AdminUsers />} />
          <Route path="teachers" element={<AdminUsers />} />
          <Route path="programs" element={<CampusAdministration />} />
          <Route path="enrollments" element={<CampusAdministration />} />
          <Route path="grades" element={<CampusAdministration />} />
          <Route path="finances" element={<CampusAdministration />} />
          <Route path="reports" element={<AdminDashboard />} />
          <Route path="transcripts" element={<AdminDashboard />} />
          <Route path="archives" element={<AdminDashboard />} />
          <Route path="communication" element={<CampusAdministration />} />
          <Route path="library" element={<AdminDashboard />} />
          <Route path="settings" element={<AdminDashboard />} />
          <Route path="security" element={<AdminDashboard />} />
          <Route path="help" element={<AdminDashboard />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      </Suspense>
    </HashRouter>
  );
};
