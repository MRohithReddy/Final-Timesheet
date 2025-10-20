package com.timesheet.controller;

import com.timesheet.model.TimesheetEntry;
import com.timesheet.model.User;
import com.timesheet.service.TimesheetService;
import com.timesheet.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/timesheet")
public class TimesheetController {
    
    @Autowired
    private TimesheetService timesheetService;
    
    @Autowired
    private UserService userService;
    
    @GetMapping
    public List<TimesheetEntry> getUserTimesheetEntries() {
        User currentUser = getCurrentUser();
        return timesheetService.getUserTimesheetEntries(currentUser);
    }
    
    @GetMapping("/date/{date}")
    public List<TimesheetEntry> getUserTimesheetEntriesForDate(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        User currentUser = getCurrentUser();
        return timesheetService.getUserTimesheetEntriesForDate(currentUser, date);
    }
    
    @GetMapping("/range")
    public List<TimesheetEntry> getUserTimesheetEntriesInDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        User currentUser = getCurrentUser();
        return timesheetService.getUserTimesheetEntriesInDateRange(currentUser, startDate, endDate);
    }
    
    @GetMapping("/total-hours")
    public ResponseEntity<Double> getTotalHoursInDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        User currentUser = getCurrentUser();
        Double totalHours = timesheetService.getTotalHoursForUserInDateRange(currentUser, startDate, endDate);
        return ResponseEntity.ok(totalHours);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<TimesheetEntry> getTimesheetEntryById(@PathVariable Long id) {
        Optional<TimesheetEntry> timesheetEntry = timesheetService.getTimesheetEntryById(id);
        return timesheetEntry.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public TimesheetEntry createTimesheetEntry(@RequestBody TimesheetEntry timesheetEntry) {
        User currentUser = getCurrentUser();
        timesheetEntry.setUser(currentUser);
        return timesheetService.createTimesheetEntry(timesheetEntry);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<TimesheetEntry> updateTimesheetEntry(@PathVariable Long id, @RequestBody TimesheetEntry timesheetEntryDetails) {
        try {
            TimesheetEntry updatedTimesheetEntry = timesheetService.updateTimesheetEntry(id, timesheetEntryDetails);
            return ResponseEntity.ok(updatedTimesheetEntry);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTimesheetEntry(@PathVariable Long id) {
        try {
            timesheetService.deleteTimesheetEntry(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userService.getUserByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }
}

