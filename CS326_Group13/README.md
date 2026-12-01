# CS326_Group13

# Team

| Name          | Github Username |
| ------------- | --------------- |
| Minh Le       | Hanayuki19      |
| Long Tran Duy | ltranduy-boop   |
| Mahish Mistry | mahishmistry    |
| Chloe Le      | its-cle         |

- **Day-to-day communication:** We have decided to use discord for our quick questions, blockers, and status updates. We will be aiming to try to respond within 24 hours on weekdays. However anything related to specific code (design decisions, review feedback, bug details) goes in the relevant GitHub issue or pull request so it stays with the work instead of scrolling away in chat. However if we need help with some stuff we can always discuss and edit code on discord before pushing to github.

- **Definition of "done" for a PR:** It is done when it has an approving review from at least one teammate and is passing the automated checks, and it should also have a clear description of what and why, and that it has no unresolved review comments. Then the author will merge after approval and deletes the branch.

- **Branching and commits:** For branches, the work happens on a feature branch named `type/short-description` (for example `feat/login-form` or `fix/readme-typo`). Nobody pushes directly to `main` and the branch protection rule makes sure of this before getting approval from the team.

- **Resolving disagreements:** We first discuss about what is the disagreement, make a list of pros and cons of why we should do or not do it and then decide with that.

- **Availability and handoffs:** We have decided not to hold fixed working hours. Everyone's schedule is different, so people work when it suits their situation, as long as they keep the team updated in a timely manner, such as letting us know if they'll be unavailable for a stretch, or if something is blocking them, so work can be reassigned instead of stalling.

## Project Domain

Our project aims to support UMass students in managing their academic life more easily. Things such as planning a semester today means bouncing between SPIRE, which is slow and hard to read, and word of mouth or scattered sites to find out how heavy or difficult a course actually is, because none of that information lives in one place.
We want to build a student centered site to try fix part of this, whether that means a cleaner way to view and plan a semester schedule, or a space where students share course workload information and helpful resources with each other.
This benefits students who don't have easy access to advising or friends who have alredy taken the class, such as first year, transfer, and first generation students. We will narrow this to a specific set of features in the next sprint, but the goal is the same, which is to help reduce the difficulty that students face just trying to figure out their classes.

# Getting Started

## Prerequisites

Ensure you have Node.js installed.

## Installation

Clone the repository

- "git clone https://github.com/Hanayuki19/CS326_Group13.git"
  Install dependencies
- "npm install"
- "npm install bcrypt"
  Configure Environment Variables
- Follow instruction from .env.example file and make sure MONGODB_URI, SESSION_SECRET, Admin_password, and Student_password are configured
- "touch .env"
- Open the .env file and configs using instruction from .env.example

## Running the Server

Inside your Gantry docker development environment, run these in order:

- "dc-up mongo" (start the database)
- "npm start"
  Open your browser and go to "http://localhost:3000"

To verify that the server is responding:
Open your browser and go to "http://localhost:3000/health"

- To fill in our sample, first, create ".env" file with the directory "./CS326_Group13/.env".
- Inside the file, add values for MONGODB_URI, SESSION_SECRET, Admin_password, Student_password. Check our .env.example file for more details.
- The application requires all four values to be setup to use it, missing at least one of those will not allow the application to run.
- MONGODB_URI: environment variable about MongoDB connection string
- SESSION_SECRET:
- Admin_password: Password for admin account
- Student_password: Password for student account
Note: Our seed only accepts one admin and one student account at the start.

  Here is an example of .env:

```text
MONGODB_URI = "mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin"
SESSION_SECRET = "abc"
Admin_password = "1234"
Student_password = "1234"
```

- Then, "npm run seed" to insert our sample of accounts
- There are only two main accounts with different roles.
- To login as a student, we have "Username: remi, Password: 1234"
- To login as an admin, we have "Username: Administrator, Password: 1234"

## Running Jest test

- "npm test" (start the test)
- You should see 4 different tests and 40 test cases with all "passed" status

## System Diagram

```text
+------------------------------------+
|          Browser (Client)          |
| - HTMX handles requests & UI swaps |
| - Tailwind CSS styles interface    |
+------------------------------------+
           |                 ^
      HTTP Request     HTML Fragments &
       (via HTMX)       HX-Redirects
           v                 |
+------------------------------------+
|             server.js              |
| - Configures Express and EJS       |
| - Connects Mongoose to MongoDB     |
| - Serves static files, parses body |
| - Mounts routers and error handler |
+------------------------------------+
           |
           v
+------------------------------------+       +------------------------------------+
|          Middleware Layer          |       |           Session Store            |
| - express-session in server.js     |<----->| - connect-mongo in server.js       |
|   loads and saves req.session      |       | - Stores sessions in MongoDB       |
| - middleware/attachUser.js         |       | - Uses the same MONGODB_URI        |
|   reads session.userId, loads user  |       +------------------------------------+
|   through authRepository.js, then  |
|   sets req.user / res.locals.user  |
+------------------------------------+
           |
           v
+------------------------------------+       +------------------------------------+
|           Routes Layer             |       |       Route Middleware             |
| - Maps URL paths to controllers    |------>| - middleware/requireLogin.js       |
|                                    |       | - Checks req.user on protected     |
+------------------------------------+       |   routes; redirects or sends 401   |
           |                                +------------------------------------+
           | Public routes         If logged in | 
           |                 |------------------|
           v                 v
+------------------------------------+         +------------------------------------+
|         Controllers Layer          |         |        EJS and partials            |
|  - Calls services                  | ------->| - Generate pages, links,           |
|  - Renders EJS / partials          | renders |   login/register, and              |
|  - Start/end sessions cookies      |         |                                    |
|  created                           |         |   other functions for              |
+------------------------------------+         |   web rendering.                   |
           |                 ^                 +------------------------------------+
           |                 |                                                       
           v                 |
+------------------------------------+
|                DTOs                |
|  - Convert Mongo records into      |
  JSON-like object for application   |
|  - Map MongoDB _id to id           |
+------------------------------------+
           |                 ^
           v                 |
+------------------------------------+        +--------------------------------------------+
|           Service Layer            | <----- |         Test Suites (Jest)                 |
| - StudentService (Students & RBAC) | run    | - Tests service rules (with behavior)      |
| - ReviewService (Review logic)     | tests  | - Tests required-field business rules      |
|                                    |        | - Repositories replaced with               |
|                                    |        |    jest.unstable_mockModule                |
|                                    |        |  - Tests never reach MongoDB               |
| - AuthService (Auth & Login)       |        +--------------------------------------------+
| Hashing & create credentials       |
| - MainService (Create members page)|
+------------------------------------+
           |                 ^
           v                 |
+------------------------------------+
|   Repository / Credentials models  |
|    / Storage Layer                 |
| - Uses Mongoose models to read and |
|   write directly to MongoDB        |
+------------------------------------+
           |                 ^
           v                 |
+------------------------------------+
|       MongoDB (main database)      |
| - Stores members, credentials,     |
|   students, and reviews            |
+------------------------------------+
```

## Course Reviews

Go to `/reviews`. The form takes a course code, a workload rating from 1 to 5, and a comment. Submitting sends a POST to `/reviews`; the service validates the fields, the repository saves the review to MongoDB Review Schema, and the new review appears in the list below the form. If a field is missing or the rating is out of range, the server returns a 400 and the message is shown under the form.

## Tailwind restyle (Sprint 3)

**What changed.** The hand-written `public/style.css` is gone. Styling now lives as Tailwind utility classes directly in the markup of every view (`views/*.ejs`, `views/partials/header_auth.ejs`, `public/about.html`), and in the small class strings that `public/app.js` and `public/reviews.js` use for list items they build on the client. `src/input.css` is the Tailwind input file; `npm run build:css` compiles it into `public/style.css`, which the pages already link. `npm start` runs the build automatically first (via the `prestart` script), so a fresh clone needs no extra step. `npm run watch:css` rebuilds on save while developing.

**How to see it.** Run `npm install`, then `npm start`, and open any page. At phone width (375 px) the header stacks the title above the nav links, the add forms stack their inputs vertically, and each list row stacks "View / name / Edit / Delete" top to bottom with full-width buttons. At desktop width (1280 px) the `sm:` breakpoint switches those to one row each (`sm:flex-row`, `sm:items-center`, `sm:justify-between`), and the whole page is centred in a `max-w-3xl` column. The accent colour is UMass maroon, defined once in `src/input.css` under `@theme` as `--color-maroon`.

## Sprint 3 Feature

We added a Student Profile feature which allows students to access, view, and edit their profile details, such as Name and Major.

## HTMX Migration

**What changed:** HTML files now use HTMX attributes for handling form submissions and button clicks. The Express controllers were updated so that the server renders small HTML snippets instead of sending JSON data back to the browser. We created new partials for list rows (`student_row.ejs`, `member_row.ejs`, `review_row.ejs`) so the server can generate a single new row when needed. We also moved the navigation menu and the <head> setup into their own partials so that every page has the same layout.

**How to see it:** Look at the [Getting Started](#Getting-Started) section for instructions on installation and running the application. Once you're on the application, open the browser's Network tab to watch the requests in the background. Fill out any of the forms or click a button and the expected action should occur without reloading the page.

## MongoDB integrated

**What changed:** Our applications uses MongoDB as a database to store the data for all of the requests that are sent or to process with the queries.

**Which routes and methods used it:**
Most routes, including but not limited to:
POST /login
POST /register
GET /members, POST /members, and DELETE /members/:name

GET /reviews and POST /reviews

GET /students
GET /students/student/:id
POST /students/:id
PUT /students/:id
DELETE /students/:id

### Exercising the Feature

Route/Navigation

- Successful login (`POST /login`) or registration (`POST /register`) should direct you to your profile page: `/students/student/:id`
- Navigate to `/students` to view all students or `/students/student/:id` to view a specific one

UI

- Header: Displays student's name and navigation links
- Profile Card: Display's student's name and major
- Editing: Clicking 'Edit' changes text fields into editable inputs

Submitting

- Submitting the edit form creates a `PUT /students/:id` request with an updated Name and Major. The backend will validate the request and update to MongoDB Student Schema. Then, the page will update to show the new information.

## Layered Authentication, Sessions, and Auth-Aware Navigation

**What changed:** Login and registration are now in their own auth layers (`models`, `repositories`, `services`, `controllers`, `routes`, and `dtos/userDto.js`) and we used session-based authentication with `express-session`, `connect-mongo`, and `bcrypt` password hashing. We chose server-side sessions so logins survive server restarts and logging out revokes access immediately. On each request, `attachUser` loads the signed-in user without exposing password hashes, and `requireLogin` blocks logged-out requests to private routes (`/students`, `POST /reviews`, and `POST`/`DELETE /members`). We also added `POST /logout` and `GET /me`, converted the Home page to `views/about.ejs`, and shared `partials/header_auth.ejs` so every page shows login status.

**How to see it:** Follow the [Getting Started](#Getting-Started) section to set up `.env`, seed the database, and start the server. Visit `/register` to create a student account (or `/login` to sign in) and confirm the header shows `Signed in as <Username>` and **Log out** on every page. Restart the server and refresh to see that your session persists in MongoDB, then click **Log out** to clear it. To test authorization, visit `/students` while logged out and it should redirect to `/login`. Next, log in as a `student` to confirm you can view and edit your own profile but get a `403` on `/students`, another student's ID, or `DELETE /students/:id`. Finally, log in as an `admin` to view the full student list and delete records.

## Design Decisions (Sprint 2)

**Central error middleware (Mahish Mistry).** Every async route handler is wrapped in `asyncHandler`, and all failures end in one error handling middleware in `server.js` that returns JSON with a status code; controllers never catch errors themselves. The credible alternative was a try/catch in each controller function. We shipped the middleware version because `app.js` and `reviews.js` read `{ error }` from every failed response, and one middleware is the only way to guarantee that shape for errors nobody anticipated, such as malformed JSON rejected by `express.json()` or a missing data file. Per controller try/catch would have duplicated the same error to JSON code in every controller, and any controller that forgot it would crash the server on a failed `await`.

**Layered architecture design (Minh Le).** I use the layered architecture design taught in class to separate the purposes of responsibility of each layer: what to see, what to handle, and what to return. The purpose of this is to makes the codebase easier to maintain, scale, and trace back errors, which follows the single-responsibility principle. The alternative to this would be to put all of the method like GET, POST, PUT, and everything else within server.js. For a smaller project or a smaller codebase, it would usually be faster to get started. However, when there are more routes and methods, it's hard for developers like us to keep track and applies changes consistently for every routes and trace back errors for debugging. Thus, a layered design allows us to make targeted changes (e.g: updating authentication & information should be separated) and keep track of new issues easily.

**Storing data inside JSON instead of database (MongoDB) (Minh Le).** I and my team use .json files to store and manage data like student information and credentials. Even though storing password in plain text is not great from a security perspective, .JSON allows us to iterate, debug faster because we can easily look into these and find out the errors. One alternative would be to store it inside a database. It would be better if we have more data, but I figure that JSON allows us to iterating faster, make feature works, and migrating will take less time than putting messy work (work in progress) into a real database. We'll migrate to database when we're fully confident that all features are working as intended.

**Login and Registration system (Minh Le)**. I created a login (username & password) with registration system (username, full name, password, and Major). I stored those credentials in a file and call to the existing studentService within Long's code to ensure consistency, specifically getting studentID to redirect to after login or register. One alternative would be to put all attributes within the same credential file from the start. However, that would duplicate the name validation check, and more. So my approach divides those responsbility for each layer & introduce dependency between services for consistent experience.

**Layered architecture design update (Long Tran).** After Minh Le separated our application into four layers, I organized each layer into separate modules for student profiles and team projects. A credible alternative was to keep all features together in one file per layer. That approach would have required fewer files and imports, but as we added features, we would have needed to navigate more unrelated code when making changes or debugging. As a result, I chose separate feature modules supporting instructors’ management of student profiles (One feature, implemented end-to-end) because they made the code easier to locate and maintain. This approach introduces more files and imports, but I considered that an acceptable cost for clearer organization.

**One feature, implemented end-to-end (Long Tran).** I followed the layered approach taught in class and placed student validation and CRUD rules in StudentService.js. A credible alternative was to perform these checks directly in StudentControllers.js, alongside handling requests and responses. Keeping the rules in the service allows different callers, including registration, to reuse student creation without duplicating validation. Putting them in controllers would initially require fewer function calls, but would couple the rules to HTTP handling and require duplicated checks when another workflow creates a student.

**Role-based access permissions (Chloe Le)** I implemented role-based permission checks directly within the service layer (`StudentService.js`). Such checks include restricting student access to their own profiles while granting admins full access to the entire student roster. The alternative option would be to handle the permission checks inline inside each controller function. We shipped the service-layer version because it keeps security logic centralized and independent of Express objects. However, it would have cost code duplication across multiple files and made access boundaries more difficult to maintain as the application grew.

## Design Decisions (Sprint 3)

**Trying all possible combinations on the test with mockUnstable to mock repository functions with controlled test data. (Minh Le)** I followed the sprint instruction and uses mockUnstable to create a repository functions with controlled test data, and I tried all possible combinations of input that I can think of. One credible alternative is using the real MongoDB and just tried some most popular & randoms combinations. One downside of calling right into the MongoDB is that it may alters the results of other person's work or make it less reproducible to catch those errors, and just trying the combinations by whatever comes to my mind risks missing out on details that users may type in. My specific approach will make the controlled testing of business logic & validation more reliable (easily reproducible), and preventing changes to the crucial saved data on MongoDB. For example, my mocked repository functions allow me to verify admin can make almost all changes, student profile and its update function, duplicate names, profile permissions without querying the actual MongoDB, which may includes active credentials and can be affected by such tests, making it easy for me to check every kind of invalid input. One tradeoff is that I must verify my mock test data are representative of what Mongo can do, and it does not verify actual MongoDB queries or whether those change persist.

**Building up MongoDB repository layer (Long Tran)** I followed the sprint 03 instruction to replace every file-based repository by MongoDB repository and updated the dto folder. The benefits for this replacement is that the methods of my repository layer are more diverse (from getAll and save to findById, updateById,...). My decision is to replace some service layers' structures by these methods. However, since some service's files use multiple repository files, I have spent a really long time struggling (traumatizing) to change the structures and debug code. Another alternative that I have come up with is to merge some unecessary repository files into one, such as merging credential schema and student schema into one. However, I did not do this because there are some methods that only use Credential model. This means that if I merge them, I have to change all the structures of layers. Thus, I decided to synchronize some information between student model and credential model. Since I worked with backend clients (Repository, Service layers), I did not interact with HTMX layers. In the repository layer, I added getAll(), delete(), and create() methods for Member MongoDB model and findById(), update(), and create() methods for Credential. i did same one for the Student MongoDB model on the Student repository as well. The schemas of Student and Credential are roughly similar, the former has name and major whereas the later has username, Fullname, password, major, and role. For the member schema, I added name and username fields.

**HTMX row deletion (Chloe Le)**. For the HTMX delete button, I decided to have the server return an empty response and use `hx-target="closest li"` with `hx-swap="outerHTML"` to remove that one specific row. A credible alternative would have been having the database gather all the remaining records and return a fully re-rendered `<ul>` list partial to swap out the entire container. Reloading the whole list guarantees the screen matches the database, but removing just the single row is better for performance. The alternative would have made the database run an extra search query and would have wasted network data every single time someone clicks delete.

**Tailwind utility classes in the markup instead of a stylesheet (Mahish Mistry).** For the restyle I put Tailwind utility classes directly on the elements in every view, and the same class strings in `app.js` and `reviews.js` for the rows they build on the client. The credible alternative was to keep a hand-written `public/style.css` (or Tailwind `@apply` component classes like `.btn` and `.row`) and give elements short class names. I shipped the utility version because the same student row is now produced in three places in this app: server-rendered in `students.ejs`, built by `app.js` after an add, and returned as the `student_row.ejs` partial after an HTMX request. With utilities, each of those carries its own complete styling, so a row looks identical whichever path made it, and the `sm:flex-row` breakpoint that stacks rows at 375 px and lines them up at 1280 px lives on the element it affects. The stylesheet alternative would have cost us a fourth place to keep in sync: a class name typo in `app.js` or `student_row.ejs` would silently produce an unstyled row, the responsive layout would need hand-written media queries, and every teammate touching a view would have to know which rules in `style.css` applied to it.

## Design Decisions (Sprint 4)

**Using Password Hashing for login/signup and initialize secrets in .env (Minh Le)**. I followed the instruction from Sprint 4 to add password hashing to login/signup layer with bcrypt instead of comparing stored plaintext passwords in MongoDB. I also moved some of the hard-coded configuration like MONGO_URI, session secret, and seed passwords from server.js and seed.js into environment variables .env, also requiring those to be initialized in .env before allowing the application to run. I then added password hashing to Long's seed.js to respect my decision of using Password Hashing in all layers. One credible alternative is to provide shared configurations defaults through environment variables .env.
One advantages of this approach is that it making fresh clone from Git faster to run and initialize. However, it's a nightmare from a security standpoint because "attacker" can just try those defaults and login into other server as a admin (and making tweaks that the admins didn't want) if we were to deploy this in production.
For my shipped version, the hashed password being used in the auth layer and seed.js with secrets created in .env making sure that none of the security problems should exists, given that the new admin that clone and use this app configure their custom database, port, password, and admin or student seed password creation correctly. Also, the hashed password means that other people who obtain database record can't just try to login as other users on their behalf, which is great.
  
**Building tests for service layer (Long Tran)**. I followed my friends' code logic to change and built tests to check if they satisfy our expectations. One alternative that I can do is to build tests for the controller. Technically, controller controls all services, meaning that testing this layer give a broader coverage. However, this approach is not a good idea in our case, since controller layer also connects to the HTMX, which we cannot fully test by jest (we need to include curl and testing on the browser as well). Another drawback is that each of our controller file contains imports from many files in repositories files (more that 2 services files). Hence, the time-cost for building every edge case is really high. Thus, I decided to build tests for service layer, which can only cover the service layer and repository layer, but the tests are easily comprehensive. For these tests, I mocked the repository, even a part of services, to control the resource that the services use and check if the status is appropriate based on our expectations.

**Using server-side sessions instead of tokens (Chloe Le)** I followed the unit's session setup (`express-session` and `connect-mongo`) without weighing other options at the time. The credible alternative was tokens (JWTs), which store a user's ID and role inside a signed browser token so the server skips a database check on each request. Sessions are the better fit for our app. Logging out deletes the session from MongoDB right away which cuts off access across every open tab. Checking the database on each request allows role changes and deleted accounts to take effect immediately while logins still survive server restarts. Tokens would have saved that lookup, but at the cost that a token stays valid until it expires. So, logging out or demoting an admin would not revoke access right away. Fixing that would require token refreshes or a list of blocked tokens in MongoDB, which adds more parts to test and maintain and brings back the database that lookup tokens were meant to avoid.

  
## Accessibility (Sprint 4)

**What changed.** Every page can now be used with the keyboard alone and read with a screen reader.

- **Labels.** Every input has a real `<label for>` (visually hidden with `sr-only`) and a matching `id`. In the edit form the ids include the student id (`edit-name-<id>`), so a label never points at another row. The View, Edit, and Delete controls carry the student's name in `aria-label`.
- **Contrast.** All text is at least 4.5:1 at rest and on hover. Placeholder text was the one failure (3.35:1) and is now stone-600 (7.6:1), set in `src/input.css`. Delete moved from red-600 to red-700 and Cancel from stone-500 to stone-600 for more margin.
- **Live status.** `views/partials/status.ejs` puts an empty `#status` (`role="status"`, `aria-live="polite"`) on every page from first load. The server appends an out-of-band copy (`partials/status_oob.ejs`, `hx-swap-oob="innerHTML"`) saying "Student added.", "Student saved.", or "Student deleted.". The `htmx-config` meta tag in `partials/head.ejs` routes 4xx/5xx response bodies into `#status`, so errors are announced too.
- **Focus.** `public/focus.js` remembers the focused element before each htmx request and afterwards restores focus to it, to its replacement with the same `id`, to the element named in its `data-focus-after` attribute, or to the `#entries` list (after a delete). Edit moves focus into the name field; Save and Cancel return it to that row's Edit button.
- **Shortcut.** Alt+Shift+N focuses the name field of the add-student form.
- **Edit form.** Edit, Save, and Cancel are server-rendered: `GET /students/:id/edit` returns `partials/student_edit.ejs` and `GET /students/:id/row` returns the row again.

**How to see it.** Log in as an admin, open `/students`, and put the mouse away: Alt+Shift+N, type a name and major, Enter; Tab to Edit, Enter, change the name, Enter; Tab to Delete, Enter. With a screen reader running, each step is announced from the status line under the form.
