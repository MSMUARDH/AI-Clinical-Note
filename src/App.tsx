/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ClinicDashboard from './components/ClinicDashboard';

export default function App() {
  return (
    <div className="h-screen w-screen bg-[var(--color-bg)] flex flex-col overflow-hidden">
      <ClinicDashboard />
    </div>
  );
}

