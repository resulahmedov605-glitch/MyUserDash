Here is a detailed description of the layout and content:

**Overall Layout:**
The interface has a clean, white design with a three-column layout: a 
sidebar on the left, a main content area in the center, and a floating 
panel on the right. The primary color accents are blue, green, and red.

**Left Sidebar:**
*   **Logo:** Top left shows a blue icon of people with the text 
"UserDash."
*   **Navigation:** There are four menu items:
    *   Dashboard (Home icon)
    *   **Users** (User icon, highlighted in light blue, indicating the 
current active page)
    *   Analytics
    *   Settings
*   **Footer:** At the bottom, there is a profile card for a user named 
"John Doe."

**Center Main Area (The "Users" Page):**
*   **Header:** The page is titled "Users" with the subtitle "Manage and 
monitor your users."
*   **Top Bar:** Contains a search bar (currently typed in "jan"), a 
notification bell with 5 alerts, and a purple button that says "+ Add 
User."
*   **Statistics Cards:** Three cards display metrics:
    *   **Total Users:** 1,240 (Purple icon, showing a +12.5% increase).
    *   **Active Users:** 1,068 (Green icon, showing a +8.2% increase).
    *   **Inactive Users:** 68 (Partially visible).
*   **Controls:** A row of tools includes a search input ("Search by name 
or email..."), dropdowns for "Role" and "Status," and a "Filters" button.
*   **Data Table:** A list of users is displayed with columns for User 
(with avatar), Email, Role, Status, Joined date, and Actions (Edit/Delete 
icons).
    *   The visible rows include: Jane Cooper, Floyd Miles, Esther Howard, 
Cameron Williamson, and Dianne Russell.
*   **Pagination:** At the bottom, it shows "Showing 1 to 5 of 20 results" 
with page navigation buttons.

**Active Search Dropdown:**
Hovering over the top search bar is a dropdown list titled "Users (3)" 
matching the search term "jan":
*   Jane Cooper
*   Janet Smith
*   James Anderson

**Right Panel (Edit User Modal):**
A panel overlaying the right side is open for editing a specific user:
*   **Title:** "Edit User"
*   **Avatar:** Shows a photo of Jane Cooper.
*   **Fields:**
    *   **Full Name:** Jane Cooper
    *   **Email:** jane.cooper@example.com
    *   **Role:** Admin (Dropdown selected)
    *   **Status:** Active (Dropdown selected)
    *   **Joined Date:** May 12, 2024
*   ** Buttons:** "Cancel" and a purple "Save Changes" button.

- Use this data:

API Data — JSONPlaceholder

Fetch ALL user data from JSONPlaceholder:

•⁠  ⁠Users list: GET https://jsonplaceholder.typicode.com/users
  → Map id, name, email, username, phone, website, company.name
  → Derive "role" and "status" locally from user index (cycle: Admin, Editor, Viewer)
  → Derive "joined" date locally from user index

•⁠  ⁠Edit user:  PUT https://jsonplaceholder.typicode.com/users/:id
  → Send updated name, email, role, status fields in the request body
  → JSONPlaceholder returns 200 with the updated object (mock response)

•⁠  ⁠Delete user: DELETE https://jsonplaceholder.typicode.com/users/:id
  → JSONPlaceholder returns 200 on success

All API calls must be wrapped in React Query:
•⁠  ⁠useQuery for fetching the users list
•⁠  ⁠useMutation for PUT (edit) and DELETE operations
•⁠  ⁠On mutation success: call queryClient.invalidateQueries(['users']) to refetch and show updated data

- Use React and tailwind classes.
- Use tostify for all notifications and alerts.
- Also, in the search bar, when we search for a user, it should show all users and other users should be with scroll bar, and the user's name and profile pictures also must be visible.
- This search bar which is in the users list's navbar, it must be the same as the search bar in the user dashboard.