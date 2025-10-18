# User Pages Overview

| Page file | Responsibility | Notes |
| --- | --- | --- |
| `UserInformationPage.tsx` | Entry point for the main dashboard information tab | Compose summary cards, budget form, and profile components via `UserLayout`. |
| `UserCategoryPage.tsx` | User-defined category management | Will reuse shared sidebar/navigation from the layout. |
| `UserHistoryPage.tsx` | Transaction/history browsing | Hook into future history feature module. |

Each page should mount inside `UserLayout` to ensure a consistent header and sidebar.
