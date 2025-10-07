// Invoice viewer component
'use client';

import { useInvoices } from '@/hooks/useApi';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Alert from '@/components/ui/Alert';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Receipt } from 'lucide-react';

export default function InvoiceViewer({ bookingId }) {
  const { data: invoiceData, isLoading, error } = useInvoices({ bookingId });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        type="error"
        message="Failed to load invoice"
      />
    );
  }

  const invoice = invoiceData?.data;

  if (!invoice) {
    return (
      <Alert
        type="info"
        message="No invoice found for this booking"
      />
    );
  }

  return (
    <div className="bg-white">
      {/* Invoice Header */}
      <div className="text-center mb-8 border-b pb-6">
        <div className="flex items-center justify-center mb-4">
          <Receipt className="w-8 h-8 text-blue-600 mr-2" />
          <h1 className="text-2xl font-bold text-gray-900">Hotel Lite PMS</h1>
        </div>
        <h2 className="text-lg font-semibold text-gray-700">INVOICE</h2>
        <p className="text-sm text-gray-500 mt-1">
          Invoice #{invoice.id}
        </p>
        <p className="text-sm text-gray-500">
          Generated on {formatDateTime(invoice.generatedAt)}
        </p>
      </div>

      {/* Invoice Details */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Invoice Details</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Booking ID:</span>
              <p className="text-sm font-medium text-gray-900">{invoice.bookingId}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Invoice ID:</span>
              <p className="text-sm font-medium text-gray-900">{invoice.id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Charges</h3>
        <div className="border rounded-lg overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Description
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoice.lineItems.map((item, index) => (
                <tr key={index}>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.description}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 text-right">
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="border-t pt-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal:</span>
            <span className="text-gray-900">{formatCurrency(invoice.baseAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">
              Tax ({(invoice.taxRate * 100).toFixed(0)}%):
            </span>
            <span className="text-gray-900">{formatCurrency(invoice.taxAmount)}</span>
          </div>
          <div className="border-t pt-2 flex justify-between text-lg font-semibold">
            <span className="text-gray-900">Total:</span>
            <span className="text-gray-900">{formatCurrency(invoice.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t text-center text-sm text-gray-500">
        <p>Thank you for staying with Hotel Lite PMS!</p>
        <p>This is a computer-generated invoice.</p>
      </div>
    </div>
  );
}