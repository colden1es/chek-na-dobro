import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './Layout'
import { DataProvider } from '../store/DataProvider'
import { ToastProvider } from '../components/ui'
import { DonorHome } from '../pages/donor/DonorHome'
import { DonorCertificates } from '../pages/donor/DonorCertificates'
import { DonorCertificate } from '../pages/donor/DonorCertificate'
import { DonorReport } from '../pages/donor/DonorReport'
import { FundDashboard } from '../pages/fund/FundDashboard'
import { FundRegistry } from '../pages/fund/FundRegistry'
import { FundIssue } from '../pages/fund/FundIssue'
import { FundRules } from '../pages/fund/FundRules'
import { FundAudit } from '../pages/fund/FundAudit'
import { FamilyWallet } from '../pages/family/FamilyWallet'
import { FamilyCheckout } from '../pages/family/FamilyCheckout'
import { About, Methodology } from '../pages/About'

export function App() {
  return (
    <DataProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/donor" replace />} />

              <Route path="/donor" element={<DonorHome />} />
              <Route path="/donor/certificates" element={<DonorCertificates />} />
              <Route path="/donor/certificates/:id" element={<DonorCertificate />} />
              <Route path="/donor/report" element={<DonorReport />} />

              <Route path="/fund" element={<FundDashboard />} />
              <Route path="/fund/registry" element={<FundRegistry />} />
              <Route path="/fund/issue" element={<FundIssue />} />
              <Route path="/fund/rules" element={<FundRules />} />
              <Route path="/fund/audit" element={<FundAudit />} />

              <Route path="/family" element={<FamilyWallet />} />
              <Route path="/family/checkout" element={<FamilyCheckout />} />

              <Route path="/about" element={<About />} />
              <Route path="/methodology" element={<Methodology />} />

              <Route path="*" element={<Navigate to="/donor" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </DataProvider>
  )
}
