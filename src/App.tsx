import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StepNav } from '@/components/StepNav';
import ImportPage from '@/pages/ImportPage';
import RulesPage from '@/pages/RulesPage';
import MatchPage from '@/pages/MatchPage';
import DiscrepancyPage from '@/pages/DiscrepancyPage';
import ReportPage from '@/pages/ReportPage';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <StepNav />
        <main className="pb-16">
          <Routes>
            <Route path="/" element={<Navigate to="/import" replace />} />
            <Route path="/import" element={<ImportPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/match" element={<MatchPage />} />
            <Route path="/discrepancy" element={<DiscrepancyPage />} />
            <Route path="/report" element={<ReportPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
