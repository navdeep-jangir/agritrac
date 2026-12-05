import React, { useEffect } from 'react';
import { Booking } from '@/types/database';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { X, Printer, Download, CheckCircle2, ShieldCheck, Tractor } from 'lucide-react';

interface BookingReceiptModalProps {
  booking: Booking;
  onClose: () => void;
}

export const BookingReceiptModal: React.FC<BookingReceiptModalProps> = ({ booking, onClose }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const receiptNumber = `AGR-${booking.id.toUpperCase().replace(/[^A-Z0-9]/g, '')}-${new Date(booking.created_at || Date.now()).getFullYear()}`;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReceipt = () => {
    const receiptEl = document.getElementById('printable-receipt');
    const htmlBody = receiptEl ? receiptEl.innerHTML : '';
    const fullHtml = `<!doctype html>
<html lang="${isHi ? 'hi' : 'en'}">
<head>
  <meta charset="utf-8" />
  <title>AgriTrac Receipt #${receiptNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; max-width: 760px; margin: 24px auto; padding: 24px; border: 1px solid #cbd5e1; border-radius: 16px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; font-size: 13px; }
    th { background: #f1f5f9; text-transform: uppercase; font-size: 11px; }
  </style>
</head>
<body>${htmlBody}</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AgriTrac-Receipt-${receiptNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="Booking Tax Receipt"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 my-4 sm:my-8 animate-in fade-in zoom-in-95 duration-200 print:max-h-none print:shadow-none print:border-0">
        {/* Sticky Modal Action Bar (Hidden in Print) */}
        <div className="sticky top-0 z-20 p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex items-center gap-2">
            <Tractor className="w-5 h-5 text-[#F4C542]" />
            <span className="font-black text-sm">
              {isHi ? 'बुकिंग रसीद / टैक्स इनवॉइस' : 'AgriTrac Booking Tax Receipt'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="px-3 py-1.5 bg-[#F4C542] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isHi ? 'रसीद डाउनलोड करें' : 'Download Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-[#143D24] hover:bg-emerald-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              title={isHi ? 'बंद करें' : 'Close'}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-red-600 text-white transition-all cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-800 bg-white" id="printable-receipt">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-[#143D24] tracking-tight">AgriTrac</span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                  Rural AgTech
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                AgriTrac Technologies India Pvt. Ltd.<br />
                Rural Agri-Equipment Marketplace & Logistics Network<br />
                GSTIN: 07AAACA0000A1Z5 • Udyam: UDYAM-DL-00-12345
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs font-black uppercase text-emerald-800 tracking-wider">
                {isHi ? 'टैक्स इनवॉइस / भुगतान रसीद' : 'ORIGINAL TAX INVOICE'}
              </span>
              <p className="text-sm font-black text-slate-900 font-mono mt-0.5">#{receiptNumber}</p>
              <p className="text-xs text-slate-500">
                {isHi ? 'दिनांक' : 'Date'}: {formatDate(booking.created_at || new Date().toISOString())}
              </p>
              <div className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>{booking.payment_status === 'paid' ? (isHi ? 'भुगतान सफल' : 'PAID') : (isHi ? 'भुगतान देय' : 'PAY ON DELIVERY')}</span>
              </div>
            </div>
          </div>

          {/* Parties Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                {isHi ? 'किसान विवरण (Farmer / Billed To)' : 'Billed To (Farmer):'}
              </span>
              <p className="font-black text-slate-900 text-sm">{booking.farmer_name || 'Farmer Client'}</p>
              <p className="text-slate-600 font-medium">{booking.farmer_village || booking.work_location}</p>
              <p className="text-slate-600 font-mono">{booking.farmer_phone || '+91 98765 43210'}</p>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                {isHi ? 'ट्रैक्टर एवं मालिक विवरण (Vehicle & Owner)' : 'Vehicle & Owner Details:'}
              </span>
              <p className="font-black text-slate-900 text-sm">
                {booking.tractor?.brand} {booking.tractor?.model} ({booking.tractor?.horsepower} HP)
              </p>
              <p className="text-slate-600 font-mono">
                {isHi ? 'पंजीकरण संख्या' : 'Reg No'}: {booking.tractor?.registration_number || 'RJ-14-EA-4521'}
              </p>
              <p className="text-slate-600">
                {isHi ? 'मालिक' : 'Owner'}: {booking.tractor?.owner_name || 'Fleet Operator'}
              </p>
            </div>
          </div>

          {/* Work Summary Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block">{isHi ? 'कार्य दिनांक' : 'Work Date'}</span>
              <span className="font-black text-slate-900">{formatDate(booking.work_date)}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block">{isHi ? 'समय' : 'Start Time'}</span>
              <span className="font-black text-slate-900">{booking.start_time}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block">{isHi ? 'कार्य अवधि' : 'Duration'}</span>
              <span className="font-black text-slate-900">{booking.duration_hours} {isHi ? 'घंटे' : 'hours'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block">{isHi ? 'ड्राइवर' : 'Driver Mode'}</span>
              <span className="font-black text-emerald-800">
                {booking.with_driver ? (isHi ? 'सहित (With Driver)' : 'With Driver') : (isHi ? 'सेल्फ-ड्राइव' : 'Self-drive')}
              </span>
            </div>
          </div>

          {/* Itemized Invoice Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 font-black text-[11px] uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">{isHi ? 'विवरण' : 'Item Description'}</th>
                  <th className="py-2.5 px-3 text-center">{isHi ? 'इकाई / समय' : 'Qty'}</th>
                  <th className="py-2.5 px-3 text-right">{isHi ? 'दर (₹)' : 'Rate'}</th>
                  <th className="py-2.5 px-4 text-right">{isHi ? 'कुल राशि (₹)' : 'Amount'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">
                      {booking.tractor?.brand || 'Tractor'} {booking.tractor?.model || 'Rental'} Base Rental
                    </p>
                    <p className="text-[11px] text-slate-500">{booking.tractor?.horsepower || 50} HP Agricultural Tractor</p>
                  </td>
                  <td className="py-3 px-3 text-center font-mono">{booking.duration_hours} hrs</td>
                  <td className="py-3 px-3 text-right font-mono">
                    ₹{Math.round(booking.base_rental_amount / (booking.duration_hours || 1))}
                  </td>
                  <td className="py-3 px-4 text-right font-black font-mono text-slate-900">
                    {formatCurrency(booking.base_rental_amount)}
                  </td>
                </tr>

                {booking.with_driver && booking.driver_charges > 0 && (
                  <tr>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">Certified Tractor Driver Allowance</p>
                      <p className="text-[11px] text-slate-500">Field operator services</p>
                    </td>
                    <td className="py-3 px-3 text-center font-mono">{booking.duration_hours} hrs</td>
                    <td className="py-3 px-3 text-right font-mono">
                      ₹{Math.round(booking.driver_charges / (booking.duration_hours || 1))}
                    </td>
                    <td className="py-3 px-4 text-right font-black font-mono text-slate-900">
                      {formatCurrency(booking.driver_charges)}
                    </td>
                  </tr>
                )}

                {booking.equipment_charges > 0 && (
                  <tr>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">
                        {isHi ? 'कृषि उपकरण किराया' : 'Agricultural Implement Add-on'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {booking.implements_requested.join(', ') || 'Rotavator / Cultivator'}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center font-mono">{booking.duration_hours} hrs</td>
                    <td className="py-3 px-3 text-right font-mono">
                      ₹{Math.round(booking.equipment_charges / (booking.duration_hours || 1))}
                    </td>
                    <td className="py-3 px-4 text-right font-black font-mono text-slate-900">
                      {formatCurrency(booking.equipment_charges)}
                    </td>
                  </tr>
                )}

                <tr>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">Platform Convenience & Road-Safety Escrow</p>
                    <p className="text-[11px] text-slate-500">Collision guard & 24/7 breakdown helpline</p>
                  </td>
                  <td className="py-3 px-3 text-center font-mono">1</td>
                  <td className="py-3 px-3 text-right font-mono">₹{booking.service_fee || 80}</td>
                  <td className="py-3 px-4 text-right font-black font-mono text-slate-900">
                    {formatCurrency(booking.service_fee || 80)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Total Calculation */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>
                  {isHi ? 'सभी कीमतें जीएसटी एवं कृषि उपकर सहित हैं।' : 'All taxes & local fuel surcharges included.'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Payment Mode: {booking.payment_method?.toUpperCase() || 'CASH ON DELIVERY'}
              </p>
            </div>

            <div className="w-full sm:w-64 p-4 rounded-2xl bg-slate-900 text-white flex justify-between items-baseline shadow-md">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                {isHi ? 'कुल देय राशि' : 'Total Amount'}:
              </span>
              <span className="text-xl sm:text-2xl font-black font-mono text-[#F4C542]">
                {formatCurrency(booking.total_amount)}
              </span>
            </div>
          </div>

          {/* Footer & Signature Stamp */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left gap-4 text-xs text-slate-500">
            <div>
              <p className="font-semibold text-slate-700">AgriTrac Digital Booking System</p>
              <p className="text-[11px]">This is an electronically generated valid tax invoice.</p>
            </div>

            <div className="text-center sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0">
              <div className="inline-block px-3 py-1 rounded-lg border-2 border-emerald-700 text-emerald-800 font-black text-[11px] uppercase tracking-wider -rotate-2">
                ✓ Digitally Verified
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Authorised Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
