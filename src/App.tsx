import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { WorkList } from './pages/WorkList';
import { WorkForm } from './pages/WorkForm';
import { WorkDetail } from './pages/WorkDetail';
import { ComplianceCheck } from './pages/ComplianceCheck';
import { DailyTaskManager } from './pages/DailyTaskManager';
import { RoadmapManager } from './pages/RoadmapManager';
import { CompliancePage } from './pages/CompliancePage';
import { CompetitorList } from './pages/CompetitorList';
import { SalesManager } from './pages/SalesManager';
import { TemplateGenerator } from './pages/TemplateGenerator';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/works" element={<WorkList />} />
          <Route path="/works/new" element={<WorkForm />} />
          <Route path="/works/:id" element={<WorkDetail />} />
          <Route path="/works/:id/edit" element={<WorkForm />} />
          <Route path="/works/:id/compliance" element={<ComplianceCheck />} />
          <Route path="/daily" element={<DailyTaskManager />} />
          <Route path="/roadmap" element={<RoadmapManager />} />
          <Route path="/compliance" element={<CompliancePage />} />
          <Route path="/competitor" element={<CompetitorList />} />
          <Route path="/sales" element={<SalesManager />} />
          <Route path="/templates" element={<TemplateGenerator />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
