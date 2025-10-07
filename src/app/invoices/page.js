'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useInvoices, useBookings } from '@/hooks/useApi';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import InvoiceViewer from '@/components/InvoiceViewer';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { FileText, Eye } from 'lucide-react';

export default function InvoicesPage() {
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const { data: invoicesData, isLoading: invoicesLoading } = useInvoices();
  const { data: bookingsData } = useBookings();

  const invoices = invoicesData?.data || [];
  const bookings = bookingsData?.data || [];

  // Create a map of booking details for easy lookup
  const bookingMap = {};
  bookings.forEach(booking => {
    bookingMap[booking.id] = booking;
  });

  if (invoicesLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-0">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="mt-1 text-sm text-gray-600">
            View and manage hotel invoices
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <FileText className="w-6 h-6 text-blue-500" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Invoices
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {invoices.length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-6 h-6 bg-green-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-xs font-medium">$</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Revenue
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(invoices.reduce((sum, inv) => sum + inv.totalAmount, 0))}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-6 h-6 bg-purple-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-xs font-medium">Avg</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Average Invoice
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {invoices.length > 0 
                        ? formatCurrency(invoices.reduce((sum, inv) => sum + inv.totalAmount, 0) / invoices.length)
                        : formatCurrency(0)
                      }
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {invoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No invoices found</p>
              <p className="text-sm text-gray-400">
                Invoices are automatically generated when guests check out
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Invoice ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Room
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Generated
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {invoices.map((invoice) => {
                    const booking = bookingMap[invoice.bookingId];
                    return (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            #{invoice.id.slice(-8)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {booking ? (
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {booking.guest.firstName} {booking.guest.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {booking.guest.email}
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-400">
                              Guest information unavailable
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {booking ? (
                            <div>
                              <div className="text-sm text-gray-900">
                                Room {booking.room.number}
                              </div>
                              <div className="text-sm text-gray-500">
                                {booking.room.type}
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-400">
                              Room information unavailable
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDateTime(invoice.generatedAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {formatCurrency(invoice.totalAmount)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedInvoice(invoice)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Invoice Detail Modal */}
        <Modal
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          title="Invoice Details"
          size="lg"
        >
          {selectedInvoice && (
            <InvoiceViewer bookingId={selectedInvoice.bookingId} />
          )}
        </Modal>
      </div>
    </Layout>
  );
}