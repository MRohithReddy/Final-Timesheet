package com.timesheet.repository;

import com.timesheet.model.TimesheetEntry;
import com.timesheet.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TimesheetEntryRepository extends JpaRepository<TimesheetEntry, Long> {
    List<TimesheetEntry> findByUser(User user);
    List<TimesheetEntry> findByUserAndEntryDateBetween(User user, LocalDate startDate, LocalDate endDate);
    List<TimesheetEntry> findByUserAndEntryDate(User user, LocalDate entryDate);
    
    @Query("SELECT t FROM TimesheetEntry t WHERE t.user = :user AND t.entryDate >= :startDate AND t.entryDate <= :endDate ORDER BY t.entryDate DESC, t.startTime DESC")
    List<TimesheetEntry> findUserTimesheetEntriesInDateRange(@Param("user") User user, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Query("SELECT SUM(t.totalHours) FROM TimesheetEntry t WHERE t.user = :user AND t.entryDate >= :startDate AND t.entryDate <= :endDate")
    Double getTotalHoursForUserInDateRange(@Param("user") User user, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}

