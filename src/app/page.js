'use client';

import Layout from '@/components/Layout';
import { useBookings } from '@/hooks/useApi';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Badge from '@/components/ui/Badge';
import { formatCurrency, getStatusDisplay } from '@/lib/utils';
import { BOOKING_STATUS } from '@/lib/types';
import Link from 'next/link';

export default function Home() {
  const { data: bookingsData, isLoading } = useBookings();

  const bookings = bookingsData?.data || [];

  // Calculate dashboard stats
  const stats = {
    totalBookings: bookings.length,
    confirmedBookings: bookings.filter(b => b.status === BOOKING_STATUS.CONFIRMED).length,
    checkedInGuests: bookings.filter(b => b.status === BOOKING_STATUS.CHECKED_IN).length,
    totalRevenue: bookings
      .filter(b => b.status === BOOKING_STATUS.CHECKED_OUT)
      .reduce((sum, booking) => sum + booking.totalAmount, 0)
  };

  // Recent bookings (last 5)
  const recentBookings = bookings
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (isLoading) {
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
      <div className="px-4 sm:px-6 lg:px-0">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">
            Overview of your hotel operations
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6 sm:mb-8">
          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-base font-semibold">B</span>
                  </div>
                </div>
                <div className="ml-4 flex-1 min-w-0">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Bookings
                    </dt>
                    <dd className="text-xl sm:text-2xl font-bold text-gray-900">
                      {stats.totalBookings}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-base font-semibold">C</span>
                  </div>
                </div>
                <div className="ml-4 flex-1 min-w-0">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Confirmed
                    </dt>
                    <dd className="text-xl sm:text-2xl font-bold text-gray-900">
                      {stats.confirmedBookings}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-base font-semibold">I</span>
                  </div>
                </div>
                <div className="ml-4 flex-1 min-w-0">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Checked In
                    </dt>
                    <dd className="text-xl sm:text-2xl font-bold text-gray-900">
                      {stats.checkedInGuests}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-base font-semibold">$</span>
                  </div>
                </div>
                <div className="ml-4 flex-1 min-w-0">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Revenue
                    </dt>
                    <dd className="text-xl sm:text-2xl font-bold text-gray-900">
                      {formatCurrency(stats.totalRevenue)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white shadow-sm rounded-lg border border-gray-200">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Recent Bookings
              </h3>
              <Link
                href="/bookings"
                className="text-sm text-blue-600 hover:text-blue-500 font-medium"
              >
                View all
              </Link>
            </div>
            
            {recentBookings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No bookings yet</p>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-hidden">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left text-sm font-medium text-gray-500 pb-2">
                          Guest
                        </th>
                        <th className="text-left text-sm font-medium text-gray-500 pb-2">
                          Room
                        </th>
                        <th className="text-left text-sm font-medium text-gray-500 pb-2">
                          Dates
                        </th>
                        <th className="text-left text-sm font-medium text-gray-500 pb-2">
                          Status
                        </th>
                        <th className="text-right text-sm font-medium text-gray-500 pb-2">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {recentBookings.map((booking) => {
                        const statusDisplay = getStatusDisplay(booking.status);
                        return (
                          <tr key={booking.id}>
                            <td className="py-3">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {booking.guest.firstName} {booking.guest.lastName}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {booking.guest.email}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 text-sm text-gray-900">
                              Room {booking.room.number} ({booking.room.type})
                            </td>
                            <td className="py-3 text-sm text-gray-900">
                              {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                            </td>
                            <td className="py-3">
                              <Badge variant={statusDisplay.color}>
                                {statusDisplay.text}
                              </Badge>
                            </td>
                            <td className="py-3 text-sm text-gray-900 text-right">
                              {formatCurrency(booking.totalAmount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {recentBookings.map((booking) => {
                    const statusDisplay = getStatusDisplay(booking.status);
                    return (
                      <div key={booking.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-gray-900 truncate">
                              {booking.guest.firstName} {booking.guest.lastName}
                            </h4>
                            <p className="text-sm text-gray-600 truncate">
                              {booking.guest.email}
                            </p>
                          </div>
                          <Badge variant={statusDisplay.color} className="ml-2 flex-shrink-0">
                            {statusDisplay.text}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-500 font-medium">Room:</span>
                            <p className="text-gray-900 mt-1">
                              {booking.room.number} ({booking.room.type})
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500 font-medium">Amount:</span>
                            <p className="text-gray-900 font-semibold mt-1">
                              {formatCurrency(booking.totalAmount)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <span className="text-gray-500 font-medium text-sm">Dates:</span>
                          <p className="text-gray-900 text-sm mt-1">
                            {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
