# Case Study No. 49 – NOTICEFEED – COMMUNITY NOTICE BOARD USING A REST API

## 1. Project overview
NoticeFeed is a responsive community notice board. It retrieves posts and user details from the JSONPlaceholder test API, matches each post to its author, and displays the notices in a paginated interface.

## 2. Technology information
- HTML5 and CSS3
- JavaScript Fetch API
- REST API `GET` requests
- JSON responses
- `async` / `await`, `try...catch`, and `Promise.all()`
- DOM rendering and JavaScript `Map`

## 3. API endpoints
- Posts: https://jsonplaceholder.typicode.com/posts
- Users: https://jsonplaceholder.typicode.com/users
- Posts filtered by author: https://jsonplaceholder.typicode.com/posts?userId=3

Each post includes `userId`, `id`, `title`, and `body`. Each user includes an `id` and `name`. JSONPlaceholder uses demonstration filler text for post titles and bodies, so this project displays readable English community notices in place of that filler. The post IDs and user IDs still come from the API, and author names are still matched from the users endpoint.

## 4. How to run the project
1. Download or clone this repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` in a browser. Recommended: use the VS Code **Live Server** extension and click **Go Live**.
4. Keep an internet connection active because the project retrieves data from JSONPlaceholder.
5. Use the author dropdown and the Browser/API mode buttons to test filtering.

No npm installation or build step is required.

## 5. Implementation summary
1. `loadData()` starts both GET requests together with `Promise.all()`.
2. It checks `response.ok` for both responses before calling `.json()`.
3. Posts and users are parsed, and a `Map` is built with user IDs as keys.
4. `renderNotices()` looks up each author's name using the post's `userId` and displays readable English community notice text.
5. Pagination displays 10 posts at a time.
6. The author dropdown supports two approaches:
   - **Browser:** downloads all posts and filters the array in JavaScript.
   - **API:** requests only the selected author's posts using `?userId=<id>`.
7. Loading, error, and empty states are displayed to the user. Technical errors are logged to the browser console.

## 6. Project screenshots
The following screenshots show the NoticeFeed interface in its loaded and loading states. They are stored in the `screenshots/` folder and embedded below so they are visible directly on GitHub.

### Loaded community notices
This screenshot shows the notice cards, author dropdown, API filter mode, and the community notice board after the data has loaded.

![NoticeFeed loaded community notices](screenshots/noticefeed-loaded.png)

### Loading state
This screenshot shows the loading indicator and message while NoticeFeed retrieves community updates from the API.

![NoticeFeed loading state](screenshots/noticefeed-loading.png)

Additional evidence that may be useful for submission includes an error-state screenshot and DevTools Network screenshots showing the `posts` and `users` requests and the `/posts?userId=3` API-filter request. To capture the loading state again, temporarily enable **Slow 3G** in DevTools → Network and reload the page. For the error state, select **Offline** in DevTools → Network and reload; then take a screenshot. Restore **No throttling** and reconnect afterward.

For Task 2, open DevTools → Network, reload the page, select the `posts` and `users` requests, and capture their status and size columns. The exact transferred sizes may vary by browser and compression.

## 7. Task 4 – browser filtering vs API filtering
**Browser filtering:** The browser downloads the complete posts collection and uses `Array.filter()` to select posts whose `userId` matches the selected author. This is simple and responsive after the initial download, but transfers records that may not be needed.

**API filtering:** The browser requests `/posts?userId=3`. The API returns only the posts for user 3. This can reduce network transfer and client-side work, especially for large datasets. In this demo, the users resource is still fetched so the author name can be displayed.

Try both modes using the same author in the dropdown. In API mode, confirm the query string in DevTools → Network.

## 8. Analytical questions

### Q1. Why does `fetch()` not reject on a 404 response, and how does `response.ok` help?
`fetch()` rejects for network-level failures, such as a connection problem or a request blocked by the browser. An HTTP 404 or 500 is still a valid HTTP response, so the promise normally resolves. The `response.ok` property is `true` for successful status codes in the 200–299 range and `false` for other status codes. Checking it lets the application throw an error before trying to use an unsuccessful response body.

### Q2. Compare fetching posts and users in parallel with fetching them one after the other.
With parallel fetching using `Promise.all()`, both requests start at almost the same time. The application waits for both to finish, so the total wait is approximately the duration of the slower request (plus small overhead). With sequential fetching, the second request starts only after the first finishes, so the waits are added together. Since posts and users do not depend on one another to be requested, parallel fetching is more efficient.

### Q3. When should filtering be done on the server rather than in the browser?
Server-side filtering is usually preferable when the dataset is large, the user needs only a small subset, bandwidth or device memory is limited, or access rules mean the client must not receive every record. It reduces the amount of data sent to the browser. Browser-side filtering is useful for small datasets that have already been downloaded, because changing a filter can be immediate without another request.

## 9. Testing and edge cases
- Initial loading state is shown before requests complete.
- Both API responses are checked before JSON parsing.
- If either request fails, a friendly error and Retry button appear.
- An empty filtered result displays a helpful empty state.
- Pagination buttons are disabled at the first and last pages.
- Unknown author IDs display `Unknown author` rather than breaking rendering.
- API-provided text is escaped before insertion into the page.

## 10. Outcome
A working community notice board is loaded from REST API resources. Related posts and users are combined by ID, with loading, error and empty-state handling, author filtering, pagination, and a comparison of client-side and API-side filtering.

## 11. Repository submission
Create a **public GitHub repository** named `noticefeed-community-board`, upload all project files, add the screenshots, and submit the repository URL.
