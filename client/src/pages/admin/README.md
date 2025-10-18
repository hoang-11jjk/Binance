# Admin Pages Overview

| Page file | Responsibility | Notes |
| --- | --- | --- |
| `DashboardPage.tsx` | Overview metrics for administrators | Compose with widgets from `components/features/admin/Dashboard`. |
| `UsersPage.tsx` | Manage end-user accounts | Integrates list/detail components from the Users feature module. |
| `CategoryPage.tsx` | CRUD for spending categories | Shares layout chrome through `AdminLayout`. |
| `loginPage.tsx` | Entry point for admin authentication | Uses form components from `components/forms`. |

All admin pages should render inside `AdminLayout` for consistent header and navigation.
