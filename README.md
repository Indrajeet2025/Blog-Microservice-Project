Blog Microservice Platform

A scalable microservice-based blog platform built with modern cloud-native technologies.
The system follows a microservices architecture where each core functionality is separated into independent services and communicates through APIs and messaging queues.

The project demonstrates real-world backend architecture concepts, including containerization, distributed services, authentication, message queues, caching, and cloud deployment.
Architecture Overview:
Frontend (Next.js - Vercel)
        |
        | REST API
        |
------------------------------------------------
|                Microservices                 |
|                                             |
|  User Service    Blog Service    Author Service
|  (Auth & Users)  (Blogs CRUD)    (Blog Authoring)
|                                             |
------------------------------------------------
        |
        | Message Queue (RabbitMQ)
        |
        | Caching Layer (Redis)
        |
------------------------------------------------
|               Databases                     |
|                                             |
| MongoDB → User Service                     |
| PostgreSQL (NeonDB) → Blog & Author        |
------------------------------------------------
        |
        | Cloud Storage
        |
   Cloudinary (Image Hosting)

/********************************************************************/   
   

**Features**

Authentication & Users

Google OAuth authentication

JWT-based authentication

User profile management

Secure middleware-based route protection

Blog Management

Create, update, delete blogs

Rich blog content with images

Cloudinary image upload integration

Blog listing and filtering

Author Service

Blog authoring tools

AI-assisted content generation using Google Gemini API

Event-driven blog processing via RabbitMQ

Performance & Scalability

Redis caching for faster API responses

RabbitMQ for asynchronous communication between services

Independent microservices for scalability

/****************************************************************************/
**Microservices**

**1. User Service**

Handles authentication and user management.

Responsibilities:

Google OAuth login

JWT authentication

User profile management

Cloudinary profile image upload

Database:

MongoDB

------------------------------------------------------------

**2. Blog Service**

Responsible for blog storage and retrieval.

Responsibilities:

Blog CRUD operations

Blog listing and searching

Redis caching

Communication with User Service

Database:

PostgreSQL (NeonDB)

------------------------------------------------------------------

**3. Author Service**

Handles advanced blog authoring features.

Responsibilities:

Blog creation pipeline

Image processing

AI-assisted content generation (Gemini API)

RabbitMQ event publishing

Database:

PostgreSQL (NeonDB)

----------------------------------------------

**Tech Stack**

**Frontend**

Next.js 16

React

Tailwind CSS

Deployed on Vercel

-------------------------------------------------

**Backend**

Node.js

Express.js

TypeScript

Microservices architecture

Databases

MongoDB Atlas

PostgreSQL (NeonDB)

Infrastructure

Docker

Render (microservice deployment)

Messaging & Caching

RabbitMQ

Redis (Upstash)

Storage

Cloudinary (image hosting)

Authentication

Google OAuth

JWT

AI Integration

Google Gemini API

---------------------------------------------------------------

**Deployment Architecture**

**Frontend → Vercel**

**Backend Microservices → Render (Docker Containers)**

**User Service → MongoDB Atlas**
**Blog Service → NeonDB (PostgreSQL)**
**Author Service → NeonDB (PostgreSQL)**

**Messaging → RabbitMQ**
**Caching → Redis (Upstash)**

**Media Storage → Cloudinary**






