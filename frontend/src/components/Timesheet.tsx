import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';
import { Plus, Edit, Trash2, Calendar } from 'lucide-react';
import { timesheetAPI, projectsAPI } from '../services/api';
import { TimesheetEntry, UpdateTimesheetEntryRequest } from '../types';

interface TimesheetFormData {
  projectId: number;
  entryDate: string;
  startTime: string;
  endTime: string;
  description: string;
}

const Timesheet: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimesheetEntry | null>(null);
  const queryClient = useQueryClient();

  const startOfCurrentWeek = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const endOfCurrentWeek = endOfWeek(currentWeek, { weekStartsOn: 1 });

  const { data: entries, isLoading } = useQuery(
    ['timesheet', 'week', startOfCurrentWeek, endOfCurrentWeek],
    () => timesheetAPI.getByDateRange(
      format(startOfCurrentWeek, 'yyyy-MM-dd'),
      format(endOfCurrentWeek, 'yyyy-MM-dd')
    )
  );

  const { data: projects } = useQuery('projects', projectsAPI.getActive);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<TimesheetFormData>();

  const createMutation = useMutation(timesheetAPI.create, {
    onSuccess: () => {
      queryClient.invalidateQueries(['timesheet']);
      toast.success('Timesheet entry created successfully!');
      setIsModalOpen(false);
      reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create entry');
    },
  });

  const updateMutation = useMutation(
    ({ id, data }: { id: number; data: UpdateTimesheetEntryRequest }) =>
      timesheetAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['timesheet']);
        toast.success('Timesheet entry updated successfully!');
        setIsModalOpen(false);
        setEditingEntry(null);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Failed to update entry');
      },
    }
  );

  const deleteMutation = useMutation(timesheetAPI.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries(['timesheet']);
      toast.success('Timesheet entry deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete entry');
    },
  });

  const onSubmit = (data: TimesheetFormData) => {
    if (editingEntry) {
      updateMutation.mutate({
        id: editingEntry.id,
        data: {
          entryDate: data.entryDate,
          startTime: data.startTime,
          endTime: data.endTime,
          description: data.description,
        },
      });
    } else {
      createMutation.mutate({
        projectId: data.projectId,
        entryDate: data.entryDate,
        startTime: data.startTime,
        endTime: data.endTime,
        description: data.description,
      });
    }
  };

  const openCreateModal = () => {
    setEditingEntry(null);
    reset();
    setIsModalOpen(true);
  };

  const openEditModal = (entry: TimesheetEntry) => {
    setEditingEntry(entry);
    setValue('projectId', entry.project.id);
    setValue('entryDate', entry.entryDate);
    setValue('startTime', entry.startTime);
    setValue('endTime', entry.endTime || '');
    setValue('description', entry.description);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    reset();
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      deleteMutation.mutate(id);
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentWeek(subWeeks(currentWeek, 1));
    } else {
      setCurrentWeek(addWeeks(currentWeek, 1));
    }
  };

  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfCurrentWeek);
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const getEntriesForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return entries?.filter(entry => entry.entryDate === dateStr) || [];
  };

  const getTotalHoursForWeek = () => {
    return entries?.reduce((total, entry) => total + (entry.totalHours || 0), 0) || 0;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Timesheet</h1>
            <p className="mt-2 text-gray-600">
              Week of {format(startOfCurrentWeek, 'MMM dd')} - {format(endOfCurrentWeek, 'MMM dd, yyyy')}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50"
              >
                <Calendar className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50"
              >
                <Calendar className="h-4 w-4 rotate-180" />
              </button>
            </div>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Entry
            </button>
          </div>
        </div>

        {/* Week Summary */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Week Summary</h3>
              <p className="text-sm text-gray-500">Total hours logged this week</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-primary-600">
                {getTotalHoursForWeek().toFixed(1)}
              </p>
              <p className="text-sm text-gray-500">hours</p>
            </div>
          </div>
        </div>

        {/* Week View */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="grid grid-cols-7 divide-x divide-gray-200">
            {getWeekDays().map((day, index) => {
              const dayEntries = getEntriesForDate(day);
              const dayTotal = dayEntries.reduce((total, entry) => total + (entry.totalHours || 0), 0);
              
              return (
                <div key={index} className="p-4">
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">
                      {format(day, 'EEE')}
                    </p>
                    <p className="text-lg font-bold text-gray-900">
                      {format(day, 'dd')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {dayTotal.toFixed(1)}h
                    </p>
                  </div>
                  <div className="mt-4 space-y-2">
                    {dayEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="bg-primary-50 rounded-md p-2 text-xs"
                      >
                        <p className="font-medium text-primary-900 truncate">
                          {entry.project.name}
                        </p>
                        <p className="text-primary-700">
                          {entry.startTime} - {entry.endTime || 'Ongoing'}
                        </p>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-primary-600">
                            {entry.totalHours?.toFixed(1)}h
                          </span>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => openEditModal(entry)}
                              className="text-primary-600 hover:text-primary-800"
                            >
                              <Edit className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleDelete(entry.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingEntry ? 'Edit Entry' : 'Add New Entry'}
                </h3>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Project
                    </label>
                    <select
                      {...register('projectId', { required: 'Project is required' })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">Select a project</option>
                      {projects?.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                    {errors.projectId && (
                      <p className="mt-1 text-sm text-red-600">{errors.projectId.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Date
                    </label>
                    <input
                      {...register('entryDate', { required: 'Date is required' })}
                      type="date"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.entryDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.entryDate.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Start Time
                      </label>
                      <input
                        {...register('startTime', { required: 'Start time is required' })}
                        type="time"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      />
                      {errors.startTime && (
                        <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        End Time
                      </label>
                      <input
                        {...register('endTime')}
                        type="time"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      {...register('description', { required: 'Description is required' })}
                      rows={3}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      placeholder="What did you work on?"
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={createMutation.isLoading || updateMutation.isLoading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                    >
                      {createMutation.isLoading || updateMutation.isLoading
                        ? 'Saving...'
                        : editingEntry
                        ? 'Update'
                        : 'Create'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Timesheet;
