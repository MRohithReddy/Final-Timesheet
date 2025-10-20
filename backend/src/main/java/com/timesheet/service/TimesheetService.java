package com.timesheet.service;

import com.timesheet.model.TimesheetEntry;
import com.timesheet.model.User;
import com.timesheet.repository.TimesheetEntryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class TimesheetService {
    
    @Autowired
    private TimesheetEntryRepository timesheetEntryRepository;
    
    public TimesheetEntry createTimesheetEntry(TimesheetEntry timesheetEntry) {
        return timesheetEntryRepository.save(timesheetEntry);
    }
    
    public List<TimesheetEntry> getUserTimesheetEntries(User user) {
        return timesheetEntryRepository.findByUser(user);
    }
    
    public List<TimesheetEntry> getUserTimesheetEntriesInDateRange(User user, LocalDate startDate, LocalDate endDate) {
        return timesheetEntryRepository.findUserTimesheetEntriesInDateRange(user, startDate, endDate);
    }
    
    public List<TimesheetEntry> getUserTimesheetEntriesForDate(User user, LocalDate date) {
        return timesheetEntryRepository.findByUserAndEntryDate(user, date);
    }
    
    public Optional<TimesheetEntry> getTimesheetEntryById(Long id) {
        return timesheetEntryRepository.findById(id);
    }
    
    public TimesheetEntry updateTimesheetEntry(Long id, TimesheetEntry timesheetEntryDetails) {
        TimesheetEntry timesheetEntry = timesheetEntryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Timesheet entry not found with id: " + id));
        
        timesheetEntry.setEntryDate(timesheetEntryDetails.getEntryDate());
        timesheetEntry.setStartTime(timesheetEntryDetails.getStartTime());
        timesheetEntry.setEndTime(timesheetEntryDetails.getEndTime());
        timesheetEntry.setDescription(timesheetEntryDetails.getDescription());
        
        return timesheetEntryRepository.save(timesheetEntry);
    }
    
    public void deleteTimesheetEntry(Long id) {
        TimesheetEntry timesheetEntry = timesheetEntryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Timesheet entry not found with id: " + id));
        timesheetEntryRepository.delete(timesheetEntry);
    }
    
    public Double getTotalHoursForUserInDateRange(User user, LocalDate startDate, LocalDate endDate) {
        Double totalHours = timesheetEntryRepository.getTotalHoursForUserInDateRange(user, startDate, endDate);
        return totalHours != null ? totalHours : 0.0;
    }
    
    public List<TimesheetEntry> getAllTimesheetEntries() {
        return timesheetEntryRepository.findAll();
    }
}

