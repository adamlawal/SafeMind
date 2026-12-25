import { useState } from 'react';
import { MapPin, Search, Info } from 'lucide-react';

// Sample rows that show what an agency view could look like. No real reports are collected.
const SAMPLE_REPORTS = [
  { id: 1, type: 'Harassment', location: 'Yaba, Lagos', time: '2 hours ago', status: 'Verified' },
  { id: 2, type: 'Corruption', location: 'Lekki, Lagos', time: '5 hours ago', status: 'Pending' },
  { id: 3, type: 'Violence', location: 'Agege, Lagos', time: '1 day ago', status: 'Verified' },
];

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const rows = SAMPLE_REPORTS.filter((r) =>
    `${r.type} ${r.location} ${r.status}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto pt-6 px-4 pb-32">
      <h1 className="text-3xl font-bold text-slate-900">Agency view</h1>
      <p className="mt-3 mb-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
        Sample data. This page previews what an agency could see. SafeMind does not collect reports yet.
      </p>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center">
          <h2 className="text-xl font-bold text-slate-800">Sample incidents</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search incidents" aria-label="Search incidents" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Incident Type</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Reported</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-bold text-slate-800">{report.type}</td>
                  <td className="px-6 py-4 text-slate-600 whitespace-nowrap"><MapPin className="w-3 h-3 inline mr-1" aria-hidden="true" />{report.location}</td>
                  <td className="px-6 py-4 text-slate-600 whitespace-nowrap">{report.time}</td>
                  <td className="px-6 py-4">
                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      report.status === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {report.status}
                    </span>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">No incidents match “{query}”.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}