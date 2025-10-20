import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Clock, Calendar, TrendingUp } from 'lucide-react';
import { format, startOfWeek, endOfWeek, subWeeks } from 'date-fns';
import { timesheetAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [currentWeek, setCurrentWeek] = useState(new Date());
  
  const startOfCurrentWeek = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const endOfCurrentWeek = endOfWeek(currentWeek, { weekStartsOn: 1 });
  const startOfLastWeek = startOfWeek(subWeeks(currentWeek, 1), { weekStartsOn: 1 });
  const endOfLastWeek = endOfWeek(subWeeks(currentWeek, 1), { weekStartsOn: 1 });

  const { data: currentWeekEntries, isLoading: currentWeekLoading } = useQuery(
    ['timesheet', 'current-week', startOfCurrentWeek, endOfCurrentWeek],
    () => timesheetAPI.getByDateRange(
      format(startOfCurrentWeek, 'yyyy-MM-dd'),
      format(endOfCurrentWeek, 'yyyy-MM-dd')
    ),
    { enabled: !!user }
  );

  const { data: lastWeekEntries, isLoading: lastWeekLoading } = useQuery(
    ['timesheet', 'last-week', startOfLastWeek, endOfLastWeek],
    () => timesheetAPI.getByDateRange(
      format(startOfLastWeek, 'yyyy-MM-dd'),
      format(endOfLastWeek, 'yyyy-MM-dd')
    ),
    { enabled: !!user }
  );

  const { data: currentWeekTotal, isLoading: currentWeekTotalLoading } = useQuery(
    ['timesheet', 'current-week-total', startOfCurrentWeek, endOfCurrentWeek],
    () => timesheetAPI.getTotalHours(
      format(startOfCurrentWeek, 'yyyy-MM-dd'),
      format(endOfCurrentWeek, 'yyyy-MM-dd')
    ),
    { enabled: !!user }
  );

  const { data: lastWeekTotal, isLoading: lastWeekTotalLoading } = useQuery(
    ['timesheet', 'last-week-total', startOfLastWeek, endOfLastWeek],
    () => timesheetAPI.getTotalHours(
      format(startOfLastWeek, 'yyyy-MM-dd'),
      format(endOfLastWeek, 'yyyy-MM-dd')
    ),
    { enabled: !!user }
  );

  const currentWeekHours = currentWeekTotal || 0;
  const lastWeekHours = lastWeekTotal || 0;
  const hoursDifference = currentWeekHours - lastWeekHours;

  const stats = [
    {
      name: 'This Week',
      value: currentWeekHours.toFixed(1),
      unit: 'hours',
      icon: Clock,
      change: hoursDifference,
      changeType: hoursDifference >= 0 ? 'increase' : 'decrease',
    },
    {
      name: 'Last Week',
      value: lastWeekHours.toFixed(1),
      unit: 'hours',
      icon: Calendar,
      change: 0,
      changeType: 'neutral' as const,
    },
    {
      name: 'Entries This Week',
      value: currentWeekEntries?.length || 0,
      unit: 'entries',
      icon: TrendingUp,
      change: (currentWeekEntries?.length || 0) - (lastWeekEntries?.length || 0),
      changeType: ((currentWeekEntries?.length || 0) - (lastWeekEntries?.length || 0)) >= 0 ? 'increase' : 'decrease',
    },
  ];

  if (currentWeekLoading || lastWeekLoading || currentWeekTotalLoading || lastWeekTotalLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome back, {user?.firstName}! Here's your timesheet overview.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.name}
                className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
              >
                <dt>
                  <div className="absolute bg-primary-500 rounded-md p-3">
                    <Icon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <p className="ml-16 text-sm font-medium text-gray-500 truncate">
                    {stat.name}
                  </p>
                </dt>
                <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
                  <p className="text-2xl font-semibold text-gray-900">
                    {stat.value}
                  </p>
                  <p className="ml-2 text-sm text-gray-500">{stat.unit}</p>
                  {stat.change !== 0 && (
                    <p
                      className={`ml-2 flex items-baseline text-sm font-semibold ${
                        stat.changeType === 'increase'
                          ? 'text-green-600'
                          : stat.changeType === 'decrease'
                          ? 'text-red-600'
                          : 'text-gray-500'
                      }`}
                    >
                      {stat.changeType === 'increase' ? '+' : ''}
                      {stat.change.toFixed(1)}
                    </p>
                  )}
                </dd>
              </div>
            );
          })}
        </div>

        {/* Recent Entries */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Recent Timesheet Entries
            </h3>
            {currentWeekEntries && currentWeekEntries.length > 0 ? (
              <div className="flow-root">
                <ul className="-my-5 divide-y divide-gray-200">
                  {currentWeekEntries.slice(0, 5).map((entry) => (
                    <li key={entry.id} className="py-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                            <Clock className="h-4 w-4 text-primary-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {entry.project.name}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {entry.description}
                          </p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {entry.totalHours?.toFixed(1)}h
                          </p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(entry.entryDate), 'MMM dd')}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-center py-6">
                <Clock className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No entries</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by adding your first timesheet entry.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
