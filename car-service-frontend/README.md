# AutoServe Pro — Car Service Management Frontend

React + Vite frontend for the Car Service Management System.

## Setup

```bash
npm install
npm run dev
```

Open: http://localhost:5173

## Prerequisites
- Backend running at http://localhost:8080
- Backend fix required: Create `LoginResponseDTO.java` (see below)
- Backend fix required: Fix `VehicleServiceImpl` package to `service.Impl` (capital I)

## Missing Backend File
Create this file: `src/main/java/com/carservice/car_service_management/dto/LoginResponseDTO.java`

```java
package com.carservice.car_service_management.dto;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LoginResponseDTO {
    private String token;
    private String email;
    private String role;
}
```

## Pages
- `/login` — Login
- `/register` — Register new user
- `/forgot-password` — Forgot password
- `/reset-password?token=...` — Reset password
- `/` — Dashboard with stats
- `/customers` — Customer management
- `/vehicles` — Vehicle management
- `/jobcards` — Job cards list + filters
- `/jobcards/:id` — Job card detail + tasks
- `/reports` — Reports (pending, completed, daily, monthly, mechanic)

## Roles
- ADMIN — Full access
- SERVICE_ADVISOR — Create/edit customers, vehicles, job cards
- MECHANIC — View only
- CASHIER — View only
