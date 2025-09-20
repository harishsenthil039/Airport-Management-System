package com.airport_management_system.AirportManagementSystem;

import com.airport_management_system.MNG.models.customExceptions.PilotUnavailableException;
import com.airport_management_system.MNG.models.dao.serviceImpl.PlaneAllocationServiceImpl;
import com.airport_management_system.MNG.models.dto.PlaneAllocationRequest;
import com.airport_management_system.MNG.models.pojo.PlaneAllocation;
import com.airport_management_system.MNG.models.pojo.PlaneAllocationId;
import com.airport_management_system.MNG.models.repositories.PlaneAllocationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AirportManagementSystemApplicationTests {

    @Mock
    private PlaneAllocationRepository repo;

    @InjectMocks
    private PlaneAllocationServiceImpl service;

    private PlaneAllocationRequest request;

    @Captor
    private ArgumentCaptor<PlaneAllocation> allocationCaptor;

    @BeforeEach
    void setUp() {
        request = new PlaneAllocationRequest();
        request.setPlaneId(1L);
        request.setPilotId(2L);
        request.setManagerUserId(3L);
        request.setFromDate(LocalDateTime.now());
        request.setToDate(LocalDateTime.now().plusHours(2));
    }

    @Test
    void testAllocatePlaneToPilotSuccess() {
        when(repo.existsOverlappingAllocation(anyLong(), any(), any())).thenReturn(false);
        when(repo.save(any(PlaneAllocation.class))).thenAnswer(invocation -> invocation.getArgument(0));

        String result = service.allocatePlaneToPilot(request);

        assertEquals("Plane successfully allocated to pilot!", result);

        verify(repo).save(allocationCaptor.capture());
        PlaneAllocation saved = allocationCaptor.getValue();
        assertEquals(request.getPlaneId(), saved.getPlaneId());
        assertEquals(request.getPilotId(), saved.getPilotId());
        assertEquals(request.getManagerUserId(), saved.getUserId());
        assertEquals(request.getFromDate(), saved.getFromDate());
        assertEquals(request.getToDate(), saved.getToDate());
    }

    @Test
    void testAllocatePlaneToPilotFailsDueToOverlap() {
        when(repo.existsOverlappingAllocation(anyLong(), any(), any())).thenReturn(true);
        assertThrows(PilotUnavailableException.class, () -> service.allocatePlaneToPilot(request));
    }

    @Test
    void testAllocatePlaneToPilotEdgeCaseExactBoundary() {
        when(repo.existsOverlappingAllocation(anyLong(), any(), any())).thenReturn(false);
        when(repo.save(any(PlaneAllocation.class))).thenAnswer(invocation -> invocation.getArgument(0));

        request.setFromDate(LocalDateTime.of(2024, 1, 1, 10, 0));
        request.setToDate(LocalDateTime.of(2024, 1, 1, 12, 0));

        String result = service.allocatePlaneToPilot(request);

        assertEquals("Plane successfully allocated to pilot!", result);
        verify(repo).save(any());
    }

    @Test
    void testGetAllocationsByManager() {
        PlaneAllocation allocation = new PlaneAllocation(1L, 2L, LocalDateTime.now(),
                LocalDateTime.now().plusHours(2), 3L);

        when(repo.findByUserId(3L)).thenReturn(Collections.singletonList(allocation));

        assertEquals(1, service.getAllocationsByManager(3L).size());
    }

    @Test
    void testGetAllAllocations() {
        PlaneAllocation allocation = new PlaneAllocation(1L, 2L, LocalDateTime.now(),
                LocalDateTime.now().plusHours(2), 3L);

        when(repo.findAll()).thenReturn(Collections.singletonList(allocation));

        assertEquals(1, service.getAllAllocations().size());
    }

    @Test
    void testDeleteAllocationSuccess() {
        LocalDateTime fromDate = LocalDateTime.now();
        PlaneAllocation allocation = new PlaneAllocation(1L, 2L, fromDate, fromDate.plusHours(2), 3L);
        PlaneAllocationId id = new PlaneAllocationId(1L, 2L, fromDate);

        when(repo.findById(id)).thenReturn(Optional.of(allocation));

        service.deleteAllocation(1L, 2L, fromDate);

        verify(repo).delete(allocation);
    }

    @Test
    void testDeleteAllocationNotFound() {
        LocalDateTime fromDate = LocalDateTime.now();
        PlaneAllocationId id = new PlaneAllocationId(1L, 2L, fromDate);
        when(repo.findById(id)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () ->
                service.deleteAllocation(1L, 2L, fromDate));
    }

    @Test
    void testDeleteAllocationWithWrongDataDoesNotDelete() {
        LocalDateTime fromDate = LocalDateTime.now();
        PlaneAllocation allocation = new PlaneAllocation(1L, 2L, fromDate, fromDate.plusHours(2), 3L);
        PlaneAllocationId id = new PlaneAllocationId(1L, 2L, fromDate);

        when(repo.findById(id)).thenReturn(Optional.of(allocation));

        assertThrows(RuntimeException.class, () ->
                service.deleteAllocation(1L, 999L, fromDate));
        verify(repo, never()).delete(any());
    }
}