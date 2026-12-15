# Campus Business Hub

A mobile-friendly web marketplace that centralizes the discovery, promotion, and management of student-owned businesses at and around **Addis Ababa University (AAU), 4 Kilo campus**.

Campus Business Hub helps students discover local products and services, while giving student entrepreneurs a platform to showcase their businesses, manage listings, and interact with potential customers.

<p align="center">
  <a href="https://campus-buisness-hub.vercel.app/">Live Application</a> ·
  <a href="https://campus-business-hub-api.onrender.com/api/v1/health">API Health</a>
</p>

---

## Project Status

**Status: Implemented and deployed — ongoing production verification.**

The project has progressed from its initial System Analysis and Design documentation into a working full-stack application.

The frontend and backend are deployed, the PostgreSQL database is connected, and cloud-based image storage is configured.

The application is undergoing production integration testing and further refinement. Deployment does not necessarily mean every planned feature has been fully verified.

## Live Deployment

| Component     | Technology     | Deployment                                              |
| ------------- | -------------- | ------------------------------------------------------- |
| Frontend      | React + Vite   | [Vercel](https://campus-buisness-hub.vercel.app/)       |
| Backend       | Flask REST API | [Render](https://campus-business-hub-api.onrender.com/) |
| Database      | PostgreSQL     | Neon                                                    |
| Image storage | Cloudinary     | Cloud-based image storage                               |

## Core Features

Campus Business Hub is designed around four main user roles:

- **Visitors:** Browse approved businesses, explore listings, view prices, and find business contact information.
- **Students:** Discover businesses, make bookings, submit reviews, and interact with the platform.
- **Business Owners:** Register businesses, manage business profiles, publish listings, and handle bookings.
- **Administrators:** Review business registrations and manage users, categories, and platform content.

The platform covers several business categories, including:

- Food and beverages
- Clothing and fashion
- Beauty and personal care
- Tutoring and academic support
- Digital services
- Other student-owned businesses

## Technology Stack

| Layer               | Technology                         |
| ------------------- | ---------------------------------- |
| Frontend            | React, JavaScript, Vite            |
| Backend             | Python, Flask                      |
| API                 | REST API                           |
| Database            | PostgreSQL                         |
| ORM                 | Flask-SQLAlchemy                   |
| Database migrations | Flask-Migrate                      |
| Authentication      | Flask sessions and CSRF protection |
| Image storage       | Cloudinary                         |
| Deployment          | Vercel and Render                  |
| Database hosting    | Neon PostgreSQL                    |
| Version control     | Git and GitHub                     |

## Repository Structure

| Path                              | Purpose                                                                           |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `frontend/`                       | React application, pages, components, API client, and frontend tests              |
| `backend/`                        | Flask application, API routes, models, services, configuration, and backend tests |
| `backend/migrations/`             | Database schema migrations managed by Flask-Migrate                               |
| `backend/scripts/`                | Backend maintenance and verification scripts                                      |
| `docs/01_Project_Overview/`       | Project overview, problem statement, objectives, scope, and stakeholders          |
| `docs/02_Requirements_Analysis/`  | Existing-system analysis, functional and non-functional requirements, and SRS     |
| `docs/03_System_Modeling/`        | Use cases, diagrams, and process models                                           |
| `docs/04_System_Design/`          | Architecture, technology stack, security, and validation                          |
| `docs/05_UI_UX_Design/`           | Visual identity, design system, page specifications, and components               |
| `docs/06_Database_Design/`        | ERD, data dictionary, and database constraints                                    |
| `docs/07_API_Specification/`      | REST API documentation                                                            |
| `docs/08_Testing/`                | Testing strategy and test cases                                                   |
| `docs/09_Deployment/`             | Deployment architecture and environment configuration                             |
| `docs/10_Implementation_Handoff/` | Implementation roadmap, traceability, and handoff documentation                   |
| `design/`                         | Design tokens, diagrams, and design resources                                     |

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/kalkidan404/campus_buisness_hub.git
cd campus_buisness_hub
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables using the backend environment example and deployment documentation.

Apply database migrations:

```bash
flask --app wsgi:app db upgrade
```

Start the development server using the project's configured Flask entry point.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variable:

```env
VITE_API_BASE_URL=http://127.0.0.1:5000
```

Start the development server:

```bash
npm run dev
```

The frontend API client uses the configured backend URL and communicates with the Flask REST API.

Refer to the deployment and implementation documentation for complete configuration requirements.

## Testing and Quality Assurance

The project includes automated tests and code-quality checks for the frontend and backend.

Backend verification includes:

- API and authentication tests
- Security and authorization tests
- Deployment configuration tests
- Cloud image storage tests

Frontend verification includes:

- API client tests
- ESLint checks
- Production build verification

Test results should be evaluated against the latest repository version rather than assumed from previous deployments.

## Security

Security measures implemented in the application include:

- Password hashing
- Session-based authentication
- CSRF protection
- Role-based access control
- Business ownership authorization
- Secure production cookies
- CORS origin restrictions
- Request rate limiting
- Upload validation
- Production security headers

Sensitive configuration values, including database credentials, secret keys, and Cloudinary credentials, must be stored in environment variables and must never be committed to Git.

## Documentation

The `docs/` directory contains the project's analysis, requirements, design, database documentation, API specifications, testing strategy, and deployment information.

These documents provide the foundation for understanding the system and its implementation.

## Academic Context

Developed as part of the **System Analysis and Design** course.

**Project:** Campus Business Hub  
**Institution:** Addis Ababa University  
**Campus:** 4 Kilo

---

_Campus Business Hub — Connecting students with student-owned businesses._
