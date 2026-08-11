# API Analysis Report: Employee Invitation & Onboarding Flow

This report outlines the API modifications and creations required to implement the new employee onboarding flow across the **Company (Admin)** and **Employee** applications.

## 📋 System Overview & New Flow Requirements

1. **Invitation**: On the Company side, the admin enters only the employee's email address. The backend creates an account, generates credentials, and emails them.
2. **First Login Form**: On the Employee side, upon first login, the employee fills in **First Name**, **Last Name**, and **Employee Type** (simplifying/replacing the current multi-step onboarding).
3. **Verification Request**: Submitting the form updates the employee's profile and puts their status to **Pending Verification**. A verification request is created on the Company side.
4. **Activation**: The admin views the pending onboarding verification requests (prefilled with Name and Email) and activates the account, launching the normal employee flow.

---

## 🔄 Interaction Flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Company Admin
    actor Employee as New Employee
    participant CompanyApp as Company App (Flutter)
    participant EmployeeApp as Employee App (Flutter)
    participant Backend as API Backend
    participant Firestore as Firestore / DB

    Note over Admin, CompanyApp: Flow 1: Invitation
    Admin->>CompanyApp: Enter Employee Email
    CompanyApp->>Backend: POST /employees/invite (email)
    Backend->>Backend: Generate temp password & create Auth User
    Backend->>Firestore: Create employee doc (status: pending, isFirstLogin: true)
    Backend->>Employee: Email credentials (email & password)

    Note over Employee, EmployeeApp: Flow 2: Onboarding Form & Submission
    Employee->>EmployeeApp: Log in for the first time
    EmployeeApp->>Employee: Present form (First Name, Last Name, Type)
    Employee->>EmployeeApp: Submit Form
    EmployeeApp->>Backend: PUT /employees/:id (update name, type)
    EmployeeApp->>Backend: PUT /employees/:id/complete-profile
    Backend->>Firestore: Update employee doc & create verification request (type: employee_activation)

    Note over Admin, CompanyApp: Flow 3: Admin Review & Activation
    Admin->>CompanyApp: Open Verification Requests list
    CompanyApp->>Backend: GET /verifications
    Backend->>CompanyApp: Return requests (Name & Email pre-filled)
    Admin->>CompanyApp: Click "Activate"
    CompanyApp->>Backend: PUT /verifications/:requestId/approve
    Backend->>Firestore: Update employee status to 'active' & profileCompleted to true
    Backend->>CompanyApp: Activation complete
```

---

## 🛠️ API Analysis

Here is the breakdown of the existing APIs that require modification and the new APIs that should be created.

### 1. Existing APIs to Modify

| Endpoint | Method | Current Purpose | Required Changes |
| :--- | :--- | :--- | :--- |
| `/employees/:id` | `PUT` | Updates employee profile (bank, PAN, Aadhaar, CV, etc.). | 1. Extend input validations to accept `firstName`, `lastName` (combined to populate `fullName` in the DB) and `employeeType`. <br>2. Ensure it does not force legacy profile fields (e.g. CV, PAN) if they are no longer required for this step. |
| `/employees/:id/complete-profile` | `PUT` | Marks employee profile as completed and activates the user. | **Modify behavior**: <br>1. Change the final user status to `'pending'` (or `'verification_pending'`) instead of `'active'`. <br>2. Automatically generate a new verification request document in the database with: <br>&nbsp;&nbsp;&nbsp;&nbsp;• `type`: `'employee_activation'` <br>&nbsp;&nbsp;&nbsp;&nbsp;• `employeeId`: `:id` <br>&nbsp;&nbsp;&nbsp;&nbsp;• `employeeName`: updated `fullName` <br>&nbsp;&nbsp;&nbsp;&nbsp;• `employeeEmail`: employee's email <br>&nbsp;&nbsp;&nbsp;&nbsp;• `status`: `'pending'` <br>&nbsp;&nbsp;&nbsp;&nbsp;• `adminId`: target admin owner <br>&nbsp;&nbsp;&nbsp;&nbsp;• `createdAt`: current timestamp |
| `/verifications` | `GET` | Fetches pending verification requests (primarily task hours). | Modify query filters to include verification requests of type `'employee_activation'`. Ensure that employee Name and Email fields are resolved and returned in the JSON payload. |
| `/verifications/:requestId/approve` | `PUT` | Approves a task hour request. | **Extend logic**: <br>If the verification request's `type` is `'employee_activation'`: <br>1. Update verification status to `'approved'`. <br>2. Find corresponding employee and update status to `'active'` and `profileCompleted: true`. |

---

### 2. New APIs to Create

You can choose between modifying the existing endpoints (Option A) or establishing new clean endpoints (Option B). Implementing Option B keeps the concerns separated.

#### Option A: Unified Invitation (Modified `/employees` Endpoint)
Instead of a new endpoint, you can modify `POST /employees` to accept only `email` and mark the rest as optional.
- **Payload**: `{"email": "employee@example.com"}`
- **Backend Behavior**: Generate temporary password, create Auth account, send email credentials, and save partial employee record (status: `pending`).

#### Option B: Dedicated Endpoints (Recommended)
This approach prevents cluttering the standard CRUD endpoints.

##### `POST /employees/invite`
- **Purpose**: Creates an empty employee profile shell and triggers the login credential email.
- **Request Headers**: `Authorization: Bearer <Admin Token>`
- **Request Body**:
  ```json
  {
    "email": "employee@company.com"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Employee invited. Login credentials email sent successfully.",
    "data": {
      "employeeId": "emp_abc123xyz",
      "email": "employee@company.com",
      "status": "pending"
    }
  }
  ```

##### `PUT /employees/:id/activate` (Alternative to reusing `/verifications/:id/approve`)
- **Purpose**: Allows the admin to activate the employee account directly.
- **Request Headers**: `Authorization: Bearer <Admin Token>`
- **Request Body**: Empty or optionally accepts `{"comment": "Admin approved activation"}`.
- **Response**:
  ```json
  {
    "success": true,
    "message": "Employee account activated successfully."
  }
  ```

---

## 📝 DB Model Schema Updates

### Employees Collection (`employees`)
- Ensure fields `fullName`, `phone`, `employeeType` are nullable on invitation.
- Add/update fields:
  - `status`: `'pending'` (set initially on invite and when onboarding form is submitted).
  - `isFirstLogin`: `true` (set on invite, changed to `false` when password is reset).
  - `profileCompleted`: `false` (turned `true` on admin approval).

### Verification Requests Collection (`verification_requests`)
- Ensure supporting `type`: `'employee_activation'` (or `'employee_onboarding'`).
- Ensure document includes `employeeName` and `employeeEmail` directly (or joins with employee profiles dynamically) to prefill the admin dashboard.
