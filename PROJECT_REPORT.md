# VELLORE DISCOVER: A MULTIMEDIA-BASED LOCAL DISCOVERY SYSTEM
## Comprehensive Project Report & Technical Documentation

---

### **PROJECT DETAILS**
- **Project Title:** Vellore Discover — Multimedia-Based Local Discovery System
- **Domain:** Full-Stack Web Development, Multimedia Systems, Intelligent Information Retrieval
- **Developers:**
  - Chandru V (Student Developer · VIT Vellore)
  - Vansh (Student Developer · VIT Vellore)
  - Aniket Verma (Student Developer · VIT Vellore)
- **Institution:** Vellore Institute of Technology (VIT), Vellore
- **Academic Year:** 2026

---

## BONAFIDE CERTIFICATE

This is to certify that the project report entitled **"VELLORE DISCOVER — A MULTIMEDIA-BASED LOCAL DISCOVERY SYSTEM"** is the bonafide work carried out by **Chandru V, Vansh, and Aniket Verma** under supervision and guidance for the fulfillment of the academic requirements.

<br><br>
__________________________ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; __________________________
**Project Supervisor / Faculty Guide** &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Head of Department**

---

## DECLARATION

We hereby declare that the project entitled **"Vellore Discover — A Multimedia-Based Local Discovery System"** submitted to the Department is a record of original work done by us. All external data sources, libraries, frameworks, and image assets referenced in this report have been duly acknowledged.

- Chandru V
- Vansh
- Aniket Verma

---

## ACKNOWLEDGEMENT

We express our sincere gratitude to our project guide, faculty members, and the Department of Computer Science & Engineering for their constructive feedback and resources during the course of this project. We also thank the tourism and heritage preservation initiatives that inspired the curation of 41 unique historical and natural destinations across the Vellore district.

---

## ABSTRACT

In modern regional tourism and cultural preservation, local travelers and tourists frequently encounter fragmented, text-heavy, or incomplete information regarding historical, cultural, and recreational destinations. Standard web search platforms often prioritize high-traffic commercial hubs while neglecting lesser-known regional heritage sites, dams, waterfalls, and hillocks. Furthermore, static text directories lack accessibility features such as voice search, interactive audio narration, personalized itinerary creation, and social-first video status exports.

**Vellore Discover** is a comprehensive, full-stack, multimedia-based local discovery platform developed specifically for the historic and natural landscape of Vellore, Tamil Nadu. The system catalogues **41 curated destinations**, supported by **584 high-resolution official images**, and **39 synchronized online video streams**. The platform architecture combines an accessible, responsive frontend (HTML5, CSS3, ES6+ Vanilla JavaScript) with an Express.js/Node.js RESTful API, MongoDB database with Mongoose ODM, and Cloudinary media pipelines. 

Key innovative capabilities engineered into the platform include:
1. **Interactive Multi-Dimensional Filtering:** Querying by categories, locality, firka, and taluk.
2. **Accessible Voice Interface:** Browser-native Speech-to-Text (STT) for voice search and multi-speed Text-to-Speech (TTS) narration of structured heritage data.
3. **Dynamic AI Travel Story & Status Generator:** Generates ordered storytelling narratives, allows custom sequence arrangement, and compiles vertical (9:16) MP4 video shorts using a background FFmpeg rendering pipeline for direct sharing to WhatsApp Status and Instagram Reels.
4. **Community Participation & Moderation:** End-user ratings, experiential feedback, and community media uploads coupled with an administrative moderation workflow.
5. **Interactive Trip Planner:** Drag-and-drop itinerary construction with persistence.

The resulting platform bridges the gap between traditional tourism encyclopedias and contemporary short-form video discovery platforms, providing a fast, accessible, and community-driven regional tourism ecosystem.

---

## TABLE OF CONTENTS (INDEX)

| Section No. | Topic / Chapter Title | Page No. |
| :--- | :--- | :---: |
| | **Front Matter** | |
| &nbsp; | Bonafide Certificate | ii |
| &nbsp; | Declaration & Acknowledgement | iii |
| &nbsp; | Abstract | iv |
| &nbsp; | List of Figures | vii |
| &nbsp; | List of Tables | viii |
| **1.0** | **INTRODUCTION** | **1** |
| 1.1 | Background & Motivation | 1 |
| 1.2 | Problem Statement | 2 |
| 1.3 | Objectives of the System | 3 |
| 1.4 | Scope of the Project | 4 |
| 1.5 | Organization of the Report | 5 |
| **2.0** | **LITERATURE REVIEW & COMPARATIVE STUDY** | **6** |
| 2.1 | Survey of Existing Tourism Platforms | 6 |
| 2.2 | Limitations of Existing Systems | 7 |
| 2.3 | Proposed System Innovations | 8 |
| 2.4 | Comparative Analysis Table | 9 |
| **3.0** | **SYSTEM REQUIREMENTS & SPECIFICATIONS** | **10** |
| 3.1 | Hardware Requirements | 10 |
| 3.2 | Software Requirements | 10 |
| 3.3 | Technology Stack Breakdown | 11 |
| **4.0** | **SYSTEM ARCHITECTURE & DESIGN** | **13** |
| 4.1 | High-Level System Architecture | 13 |
| 4.2 | Multimedia Architecture & Delivery Pipeline | 15 |
| 4.3 | Data Flow Diagrams (DFD Level 0, Level 1, Level 2) | 17 |
| 4.4 | Entity-Relationship (ER) & Schema Design | 20 |
| 4.5 | Authentication & Role-Based Authorization Model | 23 |
| **5.0** | **SYSTEM MODULES & FUNCTIONAL DESCRIPTION** | **25** |
| 5.1 | Module 1: Place Exploration & Multi-Filter Engine | 25 |
| 5.2 | Module 2: Structured Heritage Showcase & Clean-Text Policy | 27 |
| 5.3 | Module 3: Accessibility Engine (Voice Search & Speech Playback) | 29 |
| 5.4 | Module 4: User Authentication, Likes & Saved Places | 32 |
| 5.5 | Module 5: Interactive Multi-Stop Trip Planner | 34 |
| 5.6 | Module 6: AI Travel Story & Vertical MP4 Video Generator | 36 |
| 5.7 | Module 7: Community Reviews, Uploads & Moderation | 40 |
| 5.8 | Module 8: Administrator Control & Analytics Dashboard | 42 |
| **6.0** | **METHODOLOGY & TECHNICAL IMPLEMENTATION** | **44** |
| 6.1 | RESTful API Design & Endpoints | 44 |
| 6.2 | Cloudinary CDN Asset Storage & Multer Pipelines | 47 |
| 6.3 | Browser Web Speech API Implementation | 49 |
| 6.4 | FFmpeg Server-Side Slideshow & Audio Encoding Pipeline | 51 |
| 6.5 | Frontend Responsive CSS Grid & State Architecture | 54 |
| **7.0** | **RESULTS, USER INTERFACE & SCREENSHOTS** | **57** |
| 7.1 | Overview of Generated Visual Results | 57 |
| 7.2 | Screenshots & Detailed Explanations (Fig 7.1 – Fig 7.12) | 58–72 |
| **8.0** | **TESTING & QUALITY ASSURANCE** | **73** |
| 8.1 | Testing Methodology | 73 |
| 8.2 | Detailed Test Cases & Execution Outcomes | 74 |
| 8.3 | Accessibility, Performance & Cross-Browser Verification | 78 |
| **9.0** | **CONCLUSION & FUTURE ENHANCEMENTS** | **80** |
| 9.1 | Summary of Achievements | 80 |
| 9.2 | Challenges Overcome | 81 |
| 9.3 | Future Work & Expansion Roadmap | 82 |
| **10.0** | **REFERENCES & BIBLIOGRAPHY** | **84** |

---

## LIST OF FIGURES

| Figure No. | Figure Title | Page No. |
| :--- | :--- | :---: |
| Fig 4.1 | High-Level Three-Tier System Architecture | 14 |
| Fig 4.2 | Multimedia Processing and Delivery Pipeline | 16 |
| Fig 4.3 | Data Flow Diagram (DFD Level 0 — Context Level) | 18 |
| Fig 4.4 | Data Flow Diagram (DFD Level 1 — Core Operations) | 19 |
| Fig 4.5 | Entity-Relationship (ER) Diagram of Database Collections | 21 |
| Fig 4.6 | JWT Authentication and Role-Based Authorization Flow | 24 |
| Fig 5.1 | FFmpeg Video Synthesis Workflow (9:16 Video Generation) | 38 |
| Fig 7.1 | Screenshot: Vellore Discover Homepage & Hero Banner | 58 |
| Fig 7.2 | Screenshot: Voice Search & Speech Feedback in Search Bar | 60 |
| Fig 7.3 | Screenshot: Landmark Discovery Grid & Category Filter Pills | 61 |
| Fig 7.4 | Screenshot: Place Details View with Text-to-Speech Audio Controls | 63 |
| Fig 7.5 | Screenshot: Official Image Gallery Modal & Video Player | 64 |
| Fig 7.6 | Screenshot: User Login & JWT Authentication Interface | 66 |
| Fig 7.7 | Screenshot: Interactive Multi-Stop Trip Planner | 67 |
| Fig 7.8 | Screenshot: My Saved Places Bookmarking Dashboard | 68 |
| Fig 7.9 | Screenshot: AI Travel Story Creator & Photo Workspace | 69 |
| Fig 7.10 | Screenshot: Vertical 9:16 Story Preview & Caption Studio | 70 |
| Fig 7.11 | Screenshot: Story Export, Download & Social Media Share Modal | 71 |
| Fig 7.12 | Screenshot: Administrator Moderation & Content Management Panel | 72 |

---

## LIST OF TABLES

| Table No. | Table Title | Page No. |
| :--- | :--- | :---: |
| Table 2.1 | Comparative Analysis: Vellore Discover vs Existing Systems | 9 |
| Table 3.1 | Hardware and Operating Environment Specifications | 10 |
| Table 3.2 | Software Stack & Package Versioning | 11 |
| Table 4.1 | Database Collections and Relationship Summary | 22 |
| Table 6.1 | Key REST API Endpoints Specification | 45 |
| Table 8.1 | Functional and Integration Test Cases Execution Matrix | 75 |

---

# 1.0 INTRODUCTION

## 1.1 Background & Motivation
Tourism in historical regions plays a pivotal role in promoting local economies, educating citizens, and preserving tangible cultural heritage. Vellore, a prominent district situated in the northern part of Tamil Nadu, India, has a rich legacy spanning centuries. Renowned worldwide for the 16th-century granite **Vellore Fort**, the historic **Jalakandeswarar Temple**, and the modern **Sripuram Golden Temple**, Vellore also encompasses dozens of ecological gems, check dams, waterfalls, and hillocks across the Eastern Ghats.

Despite this heritage, visitors and residents frequently miss out on lesser-known natural attractions such as *Amirthi Zoological Park*, *Ponnai Dam*, *Poigai Check Dam*, *Mordhana Dam*, and religious hill sanctuaries. The primary obstacle is the lack of a unified, multimedia-first discovery system. Information is scattered across outdated government PDF notices, fragmented blog posts, unmoderated crowd-sourced maps, or text-heavy articles without verified visual records.

**Vellore Discover** was developed to bridge this gap by delivering a modern, multimedia-enriched web discovery application that combines verified photographic archives, online video streaming, voice-driven accessibility, interactive trip planning, and short-form video generation.

## 1.2 Problem Statement
Current regional tourism portals and general-purpose search platforms suffer from the following fundamental flaws:
1. **Visual & Multimedia Incompleteness:** Most platforms present walls of static text with missing, low-resolution, or broken image links.
2. **Accessibility Barriers:** Senior citizens, visually impaired users, or people with reading difficulties lack accessible voice interfaces to listen to place descriptions or search destinations using speech.
3. **Redundant & Missing Data Discrepancies:** Many tourism portals show empty placeholders (such as *"Historical Background: Not Available"* or *"Dimensions: None established"*), frustrating users.
4. **Lack of User Personalization:** Users cannot save their favorite landmarks, assemble custom multi-stop trip routes, or contribute personal visit logs in a single unified workflow.
5. **Absence of Social-First Multimedia Storytelling:** Modern travelers prefer sharing vertical (9:16) status videos and reels. Existing tourism websites offer no automated mechanism to compile gallery photos into formatted status videos for WhatsApp or Instagram.

## 1.3 Objectives of the System
The core objectives of the Vellore Discover project are:
- To catalogue **41 active tourist, historical, and ecological destinations** in Vellore with structured, verified metadata.
- To maintain a secure visual library comprising **584 official Cloudinary image records** and **39 synchronized video streams**.
- To enforce a **Clean-Text Policy** that automatically purges redundant placeholder sections (e.g., empty histories or missing dimensions) from user views.
- To implement **browser-native Speech-to-Text (STT)** for voice search and **Text-to-Speech (TTS)** for narration with play, pause, resume, stop, and speed controls.
- To build an **AI Travel Story & Status Generator** that allows users to assemble official and personal photographs into structured stories, generating downloadable **vertical (9:16) MP4 videos** via a server-side FFmpeg pipeline.
- To provide a secure **Community Contribution system** where registered users submit reviews, ratings, and media, moderated through an **Admin Dashboard**.
- To engineer a drag-and-drop **Trip Planner** allowing users to create, reorder, save, and export multi-stop itineraries.

## 1.4 Scope of the Project
The application is scoped to cover the entirety of Vellore district across its primary categories:
- **Heritage & Forts**
- **Temples & Religious Sites**
- **Nature, Waterfalls & Forests**
- **Dams, Lakes & Water Bodies**
- **Parks & Recreational Spaces**
- **Public Landmarks & Institutional Centers**

The project includes responsive web architecture accessible on mobile devices, tablets, and desktop workstations without requiring native app store downloads.

## 1.5 Organization of the Report
This report is organized into ten distinct chapters:
- **Chapter 2** presents the literature review and comparative study of existing solutions.
- **Chapter 3** outlines hardware, software, and stack requirements.
- **Chapter 4** describes system architecture, DFDs, ER diagrams, and security models.
- **Chapter 5** provides in-depth documentation of each functional module.
- **Chapter 6** details the technical implementation, API designs, and multimedia pipelines.
- **Chapter 7** showcases system screenshots, user interfaces, and result explanations.
- **Chapter 8** details the testing matrix, test cases, and validation results.
- **Chapter 9** concludes the report with achievements and future roadmaps.
- **Chapter 10** lists academic and technical references.

---

# 2.0 LITERATURE REVIEW & COMPARATIVE STUDY

## 2.1 Survey of Existing Tourism Platforms
1. **Government Tourism Portals (e.g., Tamil Nadu Tourism Development Corporation - TTDC):**
   Official state portals provide authoritative historical facts but often suffer from rigid UI/UX layouts, lack real-time community engagement, do not support voice search, and do not provide short-form video content generation.
2. **Commercial Aggregators (e.g., TripAdvisor, Google Travel):**
   These services excel in hotel bookings and flight pricing but prioritize high-revenue commercial businesses. Hidden rural check dams, forest preserves, and taluk-level heritage sites in Vellore are poorly represented or completely absent.
3. **Social Media & Microblogs (e.g., Instagram, YouTube Vlogs):**
   Provide rich visual perspectives but lack structured visitor guidance, curated entry timings, transport logistics, and organized route planning.

## 2.2 Limitations of Existing Systems
From our survey, four critical deficiencies were identified in existing platforms:
- **Lack of Multi-Modal Accessibility:** Less than 5% of regional tourism sites incorporate speech synthesis or recognition.
- **Fragmented User Workflows:** Users must consult one site for history, YouTube for videos, Google Maps for routes, and third-party video editors to create status updates.
- **Cluttered & Inaccurate Data Presentations:** Incomplete historical fields are often displayed as unsightly "N/A" placeholders.
- **No Direct Export to Social Status Formats:** No existing municipal or regional tourism platform compiles personalized itineraries directly into vertical MP4 video reels.

## 2.3 Proposed System Innovations
Vellore Discover solves these limitations by offering:
- **Zero-Dependency Voice Processing:** Utilizes the Web Speech API directly in the client browser, ensuring instantaneous voice search and narration without external paid API latency or cost.
- **Automated Video Synthesis Engine:** A server-side FFmpeg pipeline encodes selected high-resolution images, transitions, title cards, and musical timing into 1080x1920 MP4 files formatted specifically for smartphone status viewing.
- **Intelligent Information Pruning:** Algorithms detect and eliminate absent or placeholder heritage fields so that every rendered landmark page exhibits clean, authoritative prose.
- **Unified Triad Architecture:** Bridges structured heritage encyclopedias, multimedia libraries, and personalized social sharing tools in one web application.

## 2.4 Comparative Analysis Table

### **Table 2.1: Comparative Analysis — Vellore Discover vs. Conventional Systems**

| Feature / Dimension | Conventional State Portals | Commercial Aggregators | Social Media Vlogs | **Vellore Discover (Proposed)** |
| :--- | :---: | :---: | :---: | :---: |
| **Coverage of Lesser-Known Sites** | Poor | Very Poor | Moderate | **Exhaustive (41 Curated Sites)** |
| **Official Image Archive** | Low Resolution | Crowd-sourced Only | Unstructured | **584 Verified Records (Cloudinary)** |
| **Integrated Video Streaming** | Rare / Static | Links Only | Native Video Only | **39 Synchronized Video Streams** |
| **Voice Search (Speech-to-Text)** | ❌ No | ❌ Rare | ❌ No | **✅ Built-in (Web Speech API)** |
| **Text-to-Speech Audio Guide** | ❌ No | ❌ No | ❌ No | **✅ Built-in (Multi-Speed Controls)** |
| **AI Travel Story / Reel Generator**| ❌ No | ❌ No | ❌ External Only | **✅ Built-in (Vertical 9:16 MP4)** |
| **Clean-Text Policy (No Nulls)** | ❌ No | ❌ No | N/A | **✅ Automated Pruning Engine** |
| **Interactive Trip Planner** | ❌ No | Complex / Paid | ❌ No | **✅ Drag & Drop Multi-Stop Builder**|
| **Community Moderation Queue** | ❌ No | Automated/Commercial | ❌ No | **✅ Admin Review Workflow** |

---

# 3.0 SYSTEM REQUIREMENTS & SPECIFICATIONS

## 3.1 Hardware Requirements

### **Table 3.1: Hardware & Operating Environment Specifications**

| Component | Minimum Specification (Client) | Recommended Server Specification |
| :--- | :--- | :--- |
| **Processor (CPU)** | Dual-Core Intel/AMD @ 2.0 GHz | Quad-Core Intel Xeon / AMD Ryzen @ 2.8 GHz+ |
| **Primary Memory (RAM)** | 4 GB DDR4 | 8 GB – 16 GB DDR4 |
| **Storage Capacity** | 500 MB free browser cache space | 20 GB SSD storage (for temporary video render buffers) |
| **Display Resolution** | 360 x 640 (Mobile) / 1366 x 768 (Desktop) | Headless / Terminal |
| **Audio Hardware** | Standard Speaker / Headphone & Microphone | N/A |
| **Network Interface** | 1.5 Mbps broadband or 4G/5G mobile connection | 100 Mbps uplink dedicated connection |

## 3.2 Software Requirements
- **Client Operating System:** Windows 10/11, macOS, Linux, Android 10+, iOS 14+
- **Supported Web Browsers:** Google Chrome v90+, Microsoft Edge v90+, Mozilla Firefox v88+, Apple Safari v14+
- **Server Runtime:** Node.js v18.x or v20.x Long Term Support (LTS)
- **Database Engine:** MongoDB Server v6.0+ or v7.0+ (Local Community Edition or Atlas Cluster)
- **Media Transcoder:** FFmpeg v4.4+ (compiled with x264 and aac encoders)

## 3.3 Technology Stack Breakdown

### **Table 3.2: Technology Stack & Package Versioning**

| Architectural Layer | Technology / Package | Version | Purpose in Vellore Discover |
| :--- | :--- | :---: | :--- |
| **Frontend UI** | HTML5 / CSS3 (Custom Grid) | Living Standard | Responsive layout, semantic accessibility |
| **Frontend Scripting**| Vanilla JavaScript (ES6+) | Modern ECMAScript | DOM manipulation, state management, audio synthesis |
| **Voice Interface** | Browser Web Speech API | W3C Standard | SpeechRecognition (STT) and SpeechSynthesis (TTS) |
| **Backend Framework**| Express.js / Node.js | v4.19.x / v20.x | REST API routing, controller middleware, file streaming |
| **Database ODM** | Mongoose | v8.x | Object Data Modeling, schema validation, indexing |
| **Database Server** | MongoDB Community Server | v7.0.x | Document-oriented storage for places, users, stories |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) | v9.0.x | Stateless Bearer token verification and session security |
| **Password Security**| `bcryptjs` | v2.4.x | Salted cryptographic password hashing |
| **Media Cloud Storage**| Cloudinary SDK (`cloudinary`) | v2.11.x | Cloud image upload, on-the-fly transformations, CDN |
| **File Upload Engine**| `multer` | v1.4.x | Multipart/form-data ingestion for image contributions |
| **Video Transcoding** | `fluent-ffmpeg` / `@ffmpeg-installer` | v2.1.x / v1.1.x | Compilation of vertical 9:16 MP4 travel story videos |

---

# 4.0 SYSTEM ARCHITECTURE & DESIGN

## 4.1 High-Level System Architecture
The application employs a modular **Three-Tier Client-Server Architecture** designed for scalability, low-latency media delivery, and separation of concerns.

```text
+-----------------------------------------------------------------------------------+
|                                  CLIENT TIER                                      |
|  Responsive Web Browser (Mobile / Desktop)                                        |
|  HTML5 Semantic DOM | CSS3 Theme Engine | Vanilla JS Modular Controllers          |
|  Web Speech API (STT Voice Search & TTS Audio Player) | LocalStorage (JWT Auth)   |
+-----------------------------------------------------------------------------------+
                                         │  HTTP / HTTPS REST Requests (JSON)
                                         ▼
+-----------------------------------------------------------------------------------+
|                                 APPLICATION TIER                                  |
|  Node.js & Express.js Application Server (Port 5000)                               |
|  ├── Route Handlers: /api/places, /api/auth, /api/travel-stories, /api/admin...   |
|  ├── Auth Middleware: JWT Verification & Admin Role Guardian                      |
|  ├── Video Engine: FFmpeg Slideshow Compositor & Audio Overlay Generator           |
|  └── File Middleware: Multer Temporary Disk Storage Pipeline                      |
+-----------------------------------------------------------------------------------+
                   │                                         │
     Mongoose ODM  │                                         │ Cloudinary API
                   ▼                                         ▼
+------------------------------------+    +-----------------------------------------+
|           DATA TIER                |    |             CLOUD MEDIA CDN             |
| MongoDB Database                   |    | Cloudinary Asset Server                 |
| Collections:                       |    | - 584 Official High-Res Images          |
| - Users & Admin Roles              |    | - User-Contributed Moderated Photos     |
| - 41 Destination Documents         |    | - Transformed WebP Thumbnails           |
| - Travel Stories & Sequences       |    +-----------------------------------------+
| - Trips & Itineraries              |
| - Contributions & Likes            |
+------------------------------------+
```
*Figure 4.1: High-Level Three-Tier System Architecture of Vellore Discover.*

## 4.2 Multimedia Architecture & Delivery Pipeline
Because multimedia is the cornerstone of the system, image and video resources are categorized into two segregated pipelines:
1. **Official Verified Media Pipeline:** Curated by administrators; contains 584 official image records and 39 verified video streaming links. Images are hosted on Cloudinary with automatic format (`f_auto`) and quality (`q_auto`) delivery, guaranteeing rapid loading over mobile networks.
2. **Community Contributed Media Pipeline:** Uploaded via user contribution forms, ingested by Multer into temporary storage, transmitted to Cloudinary, and held in a `PENDING` state until approved by an administrator.

```text
[Landmark Image Assets] ──► [Cloudinary Cloud Ingestion] ──► [Auto WebP/JPEG CDN] ──► [Frontend Place Gallery]
[Online Streaming Video] ──► [Verified URL Collection]   ──► [IFrame Embed Engine] ──► [Frontend Cinema Modal]
[Story Image Selections]──► [FFmpeg Video Concat Pipe]   ──► [H.264 / AAC 9:16 MP4]──► [WhatsApp Status / Reels]
```
*Figure 4.2: Multimedia Processing and Delivery Pipeline.*

## 4.3 Data Flow Diagrams (DFD)

### 4.3.1 Level 0 DFD (Context Level)
The Context Diagram depicts the high-level boundary of the Vellore Discover system and its interactions with external entities.

```text
                     +---------------------------------------+
                     |                 USER                  |
                     +---------------------------------------+
                       │                ▲               ▲
     Search / Filter / │                │ Narration /   │ Downloaded
     Story Creation    │                │ Place Data    │ Story Video
                       ▼                │               │
                 +─────────────────────────────────────────────+
                 │                                             │
                 │              VELLORE DISCOVER               │
                 │                   SYSTEM                    │
                 │                                             │
                 +─────────────────────────────────────────────+
                       ▲                │               ▲
     Content Approval /│                │ Review Data / │ Moderation
     Place Management  │                │ Reports       │ Alerts
                       │                ▼               │
                     +---------------------------------------+
                     |             ADMINISTRATOR             |
                     +---------------------------------------+
```
*Figure 4.3: Data Flow Diagram (DFD Level 0 — Context Level).*

### 4.3.2 Level 1 DFD (Core System Decomposition)
Level 1 outlines how data traverses internal system processes:
- **Process 1.0:** Authentication & Session Management.
- **Process 2.0:** Place Discovery, Categorization & Clean-Text Filtering.
- **Process 3.0:** Accessibility & Speech Processing Engine.
- **Process 4.0:** Itinerary Construction & Trip Persistence.
- **Process 5.0:** AI Travel Story Sequencing & FFmpeg MP4 Compilation.
- **Process 6.0:** Contribution Ingestion & Moderation Lifecycle.

```text
+------+   Login Details    +───────────────+   Issue JWT Token   +---------------+
| User | ─────────────────► │ 1.0 Auth      │ ──────────────────► | LocalStorage  |
+------+                    +───────────────+                     +---------------+
   │                               │
   │ Place Search Query            ▼
   ├──────────────────────► +───────────────+   Read Places Data  +---------------+
   │                        │ 2.0 Discovery │ ◄─────────────────► | D1: Places DB |
   │                        +───────────────+                     +---------------+
   │                               │ Clean Place Text
   │                               ▼
   │                        +───────────────+   Browser Speech
   ├──────────────────────► │ 3.0 Voice API │ ──────────────────► User Speaker/Mic
   │                        +───────────────+
   │ Photos & Story Order
   └──────────────────────► +───────────────+   Render Video      +---------------+
                            │ 5.0 Story Gen │ ──────────────────► | D2: Stories   |
                            +───────────────+                     +---------------+
                                   │
                                   ▼
                            FFmpeg 9:16 Video File
```
*Figure 4.4: Data Flow Diagram (DFD Level 1 — Core Operations).*

## 4.4 Entity-Relationship (ER) & Schema Design
The MongoDB database uses five core Mongoose models:
1. **User Schema:** Stores username, email, hashed password, role (`user` vs `admin`), and profile timestamps.
2. **Place Schema:** Stores `placeId`, `name`, `category`, `locality`, `firka`, `taluk`, `description`, structured heritage fields (`historicalBackground`, `significance`, `physicalCharacteristics`, `visitorInformation`, `transportAccess`, `bestSeason`), official image links, and video URLs.
3. **Contribution Schema:** References `userId` and `placeId`, containing `rating`, `review`, `mediaUrl`, and `status` (`pending`, `approved`, `rejected`).
4. **Trip Schema:** References `userId`, containing trip title, ordered array of `placeId` references, and notes.
5. **TravelStory Schema:** Stores user-created status stories including title, sequence of images with custom captions, theme, transition effect, slide duration, and exported MP4 video stream paths.

### **Table 4.1: Database Collections & Cardinality Summary**

| Primary Collection | Associated Collection | Cardinality | Business Rule |
| :--- | :--- | :---: | :--- |
| **Users** | **Contributions** | 1 : N | A user can submit multiple reviews and photos. |
| **Users** | **Trips** | 1 : N | A user can construct multiple personalized trip plans. |
| **Users** | **TravelStories** | 1 : N | A user can generate and export multiple travel stories. |
| **Users** | **SavedPlaces** | N : M | Many users can save many different places (bookmarks). |
| **Places** | **Contributions** | 1 : N | A place accumulates multiple community ratings/reviews. |
| **Places** | **TravelStories** | N : M | A story can feature photos from one or more destinations. |

```text
+-------------------+             +-----------------------+             +-------------------+
|      USERS        | 1         N |     CONTRIBUTIONS     | N         1 |      PLACES       |
|-------------------|-------------|-----------------------|-------------|-------------------|
| _id (PK)          |             | _id (PK)              |             | _id (PK)          |
| name              |             | user (FK -> Users)    |             | placeId (ANAxxx)  |
| email             |             | place (FK -> Places)  |             | name              |
| password (bcrypt) |             | rating (1..5)         |             | category          |
| role (user/admin) |             | reviewText            |             | locality, taluk   |
+-------------------+             | mediaUrl              |             | officialImages[]  |
         │ 1                      | status (pending/appr) |             | videoUrl          |
         │                        +-----------------------+             +-------------------+
         │ N                                                                      │ 1
+-------------------+                                                             │
|      TRIPS        |                                                             │ N
|-------------------|                                                   +-------------------+
| _id (PK)          |                                                   |   TRAVELSTORIES   |
| user (FK -> Users)|                                                   |-------------------|
| tripName          |                                                   | _id (PK)          |
| places[] (FK)     |                                                   | user (FK)         |
| createdAt         |                                                   | title, captions[] |
+-------------------+                                                   | images[], theme   |
                                                                        | exportedVideoUrl  |
                                                                        +-------------------+
```
*Figure 4.5: Entity-Relationship (ER) Diagram.*

## 4.5 Authentication & Role-Based Authorization Model
Security is enforced using stateless JSON Web Tokens (JWT). When a user registers or logs in:
1. Passwords are encrypted using `bcryptjs` with a cost factor of 10 salts.
2. The server signs a JWT containing the user's `_id` and `role`.
3. The token is stored in the client's `localStorage`.
4. Subsequent requests to protected routes (`/api/contributions`, `/api/trips`, `/api/travel-stories/generate-video`) supply the token via the `Authorization: Bearer <token>` header.
5. Administrative endpoints (`/api/admin/*`) pass through an additional role-verification middleware confirming `user.role === 'admin'`.

```text
[Client Login Form] ──► [POST /api/auth/login] ──► [Bcrypt Compare Passwords]
                                                            │
    [Client Stores Token in LocalStorage] ◄── [Return Signed JWT Token]
               │
               ▼
[Authenticated Request] ──► [Verify Bearer Token] ──► [Check Role === 'admin'?] ──► [Grant Access]
```
*Figure 4.6: JWT Authentication and Role-Based Authorization Flow.*

---

# 5.0 SYSTEM MODULES & FUNCTIONAL DESCRIPTION

## 5.1 Module 1: Place Exploration & Multi-Filter Engine
The exploration engine enables users to rapidly discover landmarks across Vellore through combined query filters:
- **Free-Text Search:** Instant regex-based search indexing landmark titles, categories, and descriptions.
- **Category Filter Pills:** Rapid switching between *Heritage & Forts*, *Temples*, *Nature & Waterfalls*, *Hills*, *Dams & Lakes*, and *Parks*.
- **Geographical Locality & Taluk Selectors:** Narrows results to specific administrative boundaries such as *Anaicut Taluk*, *Vellore Taluk*, *Katpadi*, or *Gudiyatham*.
- **Dynamic Result Count:** Live indicators update how many destinations match the active criteria.

## 5.2 Module 2: Structured Heritage Showcase & Clean-Text Policy
When opening a destination page (`place.html`), information is partitioned into structured sections:
1. Primary Identity (Title, Tamil Name, Category, Locality)
2. Main Architectural / Natural Description
3. Historical Background & Origins
4. Primary Purpose & Cultural Significance
5. Physical Characteristics & Dimensions
6. Location Context & Geography
7. Visitor Information (Timings, Entry Tickets, Guidelines)
8. Access & Transport Routes (Nearest Railway, Bus, Road)
9. Optimal Season & Weather to Visit

### The Clean-Text Pruning Policy
A significant innovation of the project is the **Clean-Text Policy**. In early database iterations, several destinations contained placeholder notes such as *"No authoritative dimensions established"* or *"Historical background missing"*. 
The platform runs an automated sanitizer on both the backend and frontend that inspects every section. If a topic contains empty strings, null references, or boilerplate negative statements, **that entire section and its heading are removed completely from the rendered DOM**. The visitor experiences an authoritative, polished encyclopedic page without visual clutter.

## 5.3 Module 3: Accessibility Engine (Voice Search & Speech Playback)
To make the portal accessible to all users, the platform implements two browser-native speech features:

### 1. Voice Search (Speech-to-Text)
- Located prominently inside the homepage hero search bar with a microphone icon.
- Tapping the icon activates `webkitSpeechRecognition` configured for `en-IN` (Indian English).
- Spoken commands (e.g., *"Amirthi Zoo"* or *"Vellore Fort"*) are parsed into text, inserted into the search input, and instantly filter the landmarks grid.
- Includes error fallbacks for network interruptions, microphone permission denials, and privacy browser shields.

### 2. Text-to-Speech (Audio Narration of Place Details)
- Located on every destination page near the title.
- Comprises **Play/Listen**, **Pause**, **Resume**, **Stop**, and an interactive **Speed Selector** (0.75x, 1.0x, 1.25x, 1.5x).
- Reads only verified, visible content in a logical sequence, omitting image URLs, IDs, and internal administrative metadata.
- Automatically halts playback if the user navigates away or switches destinations.

## 5.4 Module 4: User Authentication, Likes & Saved Places
- **User Registration & Login:** Modal-based interfaces validated with custom responsive notifications.
- **Like Counter:** Real-time toggling of likes with persistence in the database.
- **My Saved Places (`saved-places.html`):** A bookmarking dashboard where logged-in explorers keep a repository of sites they plan to visit, accessible from any device.

## 5.5 Module 5: Interactive Multi-Stop Trip Planner
The Trip Planner module (`trip-planner.html` and `my-trips.html`) allows users to design multi-stop travel itineraries:
- **Search & Add:** Search all 41 destinations and add them to an itinerary basket.
- **Sequence Reordering:** Move stops up or down to optimize travel direction.
- **Trip Metadata:** Assign custom trip names (e.g., *"Weekend Nature Trail"*), travel dates, and vehicle notes.
- **Persistence & My Trips:** Itineraries are saved under the user's account with one-click opening of each destination.

## 5.6 Module 6: AI Travel Story & Vertical MP4 Video Generator
The **AI Travel Story & Status Generator** (`travel-story.html`) enables users to compile multimedia stories:
- **Photo Selection:** Users select from the 584 official Cloudinary gallery images or upload personal vacation photos.
- **Sequencing & Reordering:** Visual thumbnail tray with drag-and-drop or button-based ordering (min 3, max 10 photos).
- **AI Story Generator:** Automatically composes an evocative story title, opening introduction, contextual captions for each slide, and closing message based on selected destinations.
- **Customizable Themes & Transitions:** Selection of visual styling (*Heritage Warmth*, *Emerald Nature*, *Royal Fort*) and slide transitions (*Fade*, *Slide*, *Ken Burns Zoom*).
- **In-Browser Interactive Preview:** Live simulation inside a smartphone frame running at 3 seconds per slide.
- **Vertical 9:16 MP4 Video Export:** The backend server employs FFmpeg to stitch selected photos, render caption overlays, and output a **1080x1920 vertical MP4 video** ready for download and posting to WhatsApp Status and Instagram Reels.
- **Social Sharing Integration:** Direct file sharing on mobile via the Web Share API (`navigator.share({ files })`) and drag-and-drop desktop guidance.

## 5.7 Module 7: Community Reviews, Uploads & Moderation
- **Experiential Reviews:** Registered users rate destinations on a 1-to-5 star scale and submit text feedback.
- **User Photo/Video Contribution:** Upload user photos via Multer/Cloudinary.
- **Moderation Workflow:** All submissions enter a `PENDING` state. Administrators review contributions in `admin.html`, choosing to **Approve** (making them visible to the public) or **Reject**.

## 5.8 Module 8: Administrator Control & Analytics Dashboard
The Admin Dashboard (`admin.html`) provides administrators with complete oversight:
- **Place Content Management:** Edit place descriptions, update visitor timings, and manage gallery links.
- **Media Moderation Queue:** Preview submitted visitor photos and approve them with one click.
- **Platform Analytics:** Total counts of registered users, active places, submitted contributions, and generated stories.

---

# 6.0 METHODOLOGY & TECHNICAL IMPLEMENTATION

## 6.1 RESTful API Design & Endpoints

### **Table 6.1: Key REST API Endpoints Specification**

| HTTP Method | Route Endpoint | Access Level | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/places` | Public | Retrieves all active places with category and taluk data |
| `GET` | `/api/places/:placeId` | Public | Returns complete structured data for a single place |
| `POST`| `/api/auth/register` | Public | Registers a new user with hashed password |
| `POST`| `/api/auth/login` | Public | Authenticates credentials and returns signed JWT token |
| `POST`| `/api/contributions` | Authenticated | Submits a new rating, review, and photo upload |
| `GET` | `/api/contributions/place/:id` | Public | Fetches approved community reviews for a place |
| `GET` | `/api/saved-places` | Authenticated | Retrieves all bookmarks for the logged-in user |
| `POST`| `/api/saved-places/:id` | Authenticated | Adds or removes a landmark from saved bookmarks |
| `POST`| `/api/trips` | Authenticated | Saves a newly created multi-stop trip itinerary |
| `GET` | `/api/trips/my` | Authenticated | Fetches all custom trips created by the user |
| `POST`| `/api/travel-stories` | Authenticated | Saves story metadata, selected photos, and captions |
| `POST`| `/api/travel-stories/generate-video` | Authenticated | Triggers FFmpeg compilation of vertical 9:16 MP4 video |
| `GET` | `/api/travel-stories/download/:id` | Public | Streams or downloads the compiled vertical MP4 video |
| `GET` | `/api/admin/pending-media` | Admin Only | Fetches all pending community contributions for moderation|
| `PUT` | `/api/admin/moderation/:id` | Admin Only | Sets contribution status to `approved` or `rejected` |

## 6.2 Cloudinary CDN Asset Storage & Multer Pipelines
Official image records are loaded with dynamic transformation parameters:
```javascript
// Example Cloudinary responsive URL generation
function getOptimizedImageUrl(cloudName, publicId, width = 800) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/w_${width},c_fill,g_auto,q_auto,f_auto/${publicId}.jpg`;
}
```
This ensures that high-resolution DSLR photographs are dynamically compressed and delivered in modern **WebP** formats according to the client browser's viewport.

## 6.3 Browser Web Speech API Implementation
Voice search initializes the speech engine without requiring external SDK downloads:

```javascript
// Web Speech API Voice Recognition Routine
function initVoiceSearch(searchInput, statusCallback) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        searchInput.value = transcript;
        searchInput.dispatchEvent(new Event("input")); // Trigger instant filtering
    };

    return recognition;
}
```

Text-to-Speech iterates over clean, displayed elements using `window.speechSynthesis`:

```javascript
// Text-to-Speech Playback Routine
function speakPlaceDetails(cleanTextArray, speed = 1.0) {
    window.speechSynthesis.cancel(); // Stop any previous playback
    const fullText = cleanTextArray.join(". ");
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.rate = speed;
    utterance.lang = "en-IN";
    window.speechSynthesis.speak(utterance);
}
```

## 6.4 FFmpeg Server-Side Slideshow & Audio Encoding Pipeline
When exporting a travel story as an MP4 short, the server writes a temporary FFmpeg filter-complex script. Each image is padded and scaled into a **9:16 aspect ratio (1080 x 1920 pixels)**, overlaid with the slide title and caption, and compiled into an H.264 video stream:

```bash
# Conceptual FFmpeg video compilation command executed by fluent-ffmpeg
ffmpeg -loop 1 -t 3 -i slide1.jpg \
       -loop 1 -t 3 -i slide2.jpg \
       -loop 1 -t 3 -i slide3.jpg \
       -filter_complex \
       "[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2[v0]; \
        [1:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2[v1]; \
        [v0][v1]xfade=transition=fade:duration=0.5:offset=2.5[outv]" \
       -map "[outv]" -c:v libx264 -pix_fmt yuv420p -r 30 story_output.mp4
```

This guarantees that the resulting video file plays on all mobile devices, WhatsApp Status, and Instagram Reels without letterboxing distortion.

---

# 7.0 RESULTS, USER INTERFACE & SCREENSHOTS

## 7.1 Overview of Generated Visual Results
The user interface has been tested across desktop monitors, laptops, and mobile screens. Each section below highlights a major screen of the system, complete with a **dedicated screenshot insertion placeholder**, exact figure numbering, and an in-depth explanation of the visual components shown.

---

### **FIGURE 7.1: HOMEPAGE & HERO SECTION WITH VOICE SEARCH**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.1_Homepage_Hero.png <<< ]                                    |
|   Capture: The top navigation bar, VelloreDiscover logo, hero background image (Vellore Fort),     |
|   hero title "Discover the Hidden Vellore", search bar with mic & speaker icons, and feature pills.|
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.1:** *Vellore Discover Homepage Hero Section and Unified Search Interface.*

#### **Detailed Explanation of Figure 7.1:**
- **Navigation Bar:** Displays the brand identity `VelloreDiscover`, navigation links (`Home`, `Explore`, `Categories`, `About`), fast-access feature buttons (`🔖 Saved Places`, `🗺️ My Trips`, `✨ Travel Story`), and the user authentication menu showing `Welcome, Chandru V`, `My Contributions`, and `Admin Dashboard`.
- **Hero Banner:** Features an immersive background photograph of Vellore Fort with a high-contrast gradient overlay.
- **Search Bar with Voice Controls:** Contains the search input with instant autocomplete, an interactive **Microphone (Voice Search)** icon, and an **Audio Speaker** icon.
- **Quick-Access Module Cards:** Below the search bar, three distinct rounded cards direct users to *AI Travel Story (Generate 9:16 Video)*, *Trip Planner (Personalized Itinerary)*, and *Saved Places (Your Bookmarked Spots)*.

---

### **FIGURE 7.2: VOICE SEARCH & SPEECH-TO-TEXT FEEDBACK**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.2_Voice_Search_Active.png <<< ]                              |
|   Capture: The search bar when the microphone is active (glowing green/red pulse) or displaying    |
|   the speech status message (e.g., "Listening... Speak clearly" or detected text "Vellore Fort").   |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.2:** *Voice Recognition Active Listening State and Dynamic Speech Status.*

#### **Detailed Explanation of Figure 7.2:**
- **Microphone Listening State:** When clicked, the microphone button transitions into an active pulsing state, accompanied by a soft audible chime.
- **Status Prompt:** Below the search bar, an accessible notification appears displaying *"🎙️ Listening. Speak clearly (e.g., 'Vellore Fort')"*.
- **Instant Result:** As soon as speech recognition completes, the transcribed string is automatically populated into the input field, and the place grid updates in real time.

---

### **FIGURE 7.3: LANDMARK DISCOVERY GRID & CATEGORY FILTERING**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.3_Landmark_Grid_Filters.png <<< ]                             |
|   Capture: The category selection pills (All, Heritage & Forts, Nature, Temples, etc.) and the    |
|   responsive 3-column place cards showing landmark photos, badges, locations, and view buttons.    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.3:** *Landmark Exploration Grid, Category Filter Pills, and Location Selectors.*

#### **Detailed Explanation of Figure 7.3:**
- **Filter Controls:** Horizontal scrolling pills allow instant filtering by categories: *All (41)*, *Heritage & Forts*, *Nature & Waterfalls*, *Temples*, *Hills*, and *Dams & Lakes*.
- **Dropdown Selectors:** Users can filter by geographical Taluk (*Anaicut*, *Vellore*, *Katpadi*, *Gudiyatham*) and sort by popularity or name.
- **Destination Cards:** Each card features an official Cloudinary photograph, category tag pill, landmark title, taluk indicator, like heart button, and an *"Explore Details"* action button.

---

### **FIGURE 7.4: PLACE DETAILS VIEW WITH TEXT-TO-SPEECH AUDIO CONTROLS**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.4_Place_Details_TTS.png <<< ]                                 |
|   Capture: The top of place.html showing place title, category badge, the "Listen to Place Details"|
|   voice control bar (Play, Pause, Stop, Speed selector), and the structured descriptive text.       |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.4:** *Destination Details Page Featuring the Text-to-Speech Audio Narration Bar.*

#### **Detailed Explanation of Figure 7.4:**
- **Voice Control Panel:** Positioned above the overview section, this bar includes the **Speaker Icon**, **"Listen to Place Details"** label, **Play / Read** button, **Pause**, **Resume**, **Stop**, and a speech speed dropdown (`1.0x`, `1.25x`, `1.5x`).
- **Structured Sections:** Renders verified metadata: *What Is It?*, *Historical Background*, *Primary Significance*, *Physical Characteristics*, *Visitor Information*, and *Access & Transport*.
- **Clean-Text Policy in Action:** Notice that missing or negative statements (such as unestablished dimensions) are completely pruned, presenting only verified prose.

---

### **FIGURE 7.5: OFFICIAL IMAGE GALLERY MODAL & VIDEO PLAYER**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.5_Gallery_Video_Modal.png <<< ]                               |
|   Capture: The interactive official image gallery carousel showing high-res Cloudinary images and   |
|   the online streaming video player section.                                                       |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.5:** *Official Image Gallery Showcase and Embedded Video Streaming Player.*

#### **Detailed Explanation of Figure 7.5:**
- **Official Image Carousel:** Users can browse multiple angles of the landmark with thumbnail strip navigation.
- **Streaming Video Embed:** For the 39 destinations with verified online video streams, an embedded high-definition player allows visitors to take a virtual tour of the destination.

---

### **FIGURE 7.6: USER LOGIN & JWT AUTHENTICATION INTERFACE**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.6_User_Login_Modal.png <<< ]                                  |
|   Capture: The user login modal or login.html page showing email, password fields, validation      |
|   messages, and the registration redirect link.                                                    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.6:** *User Authentication, Secure Login Form, and Validation State.*

#### **Detailed Explanation of Figure 7.6:**
- **Authentication Card:** Modern card interface requesting email and password with client-side regex format checking.
- **Session Feedback:** On successful login, the application issues a JWT token, stores it in `localStorage`, and updates the global navigation bar with user profile actions.

---

### **FIGURE 7.7: INTERACTIVE MULTI-STOP TRIP PLANNER**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.7_Trip_Planner.png <<< ]                                      |
|   Capture: The trip-planner.html workspace showing landmark search list on left, ordered itinerary |
|   tray on the right with stop numbers, trip name input, and "Save Itinerary" button.               |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.7:** *Interactive Multi-Stop Trip Planner & Itinerary Sequencing Tool.*

#### **Detailed Explanation of Figure 7.7:**
- **Destination Picker:** Users search and click landmarks to add them to their current journey.
- **Ordered Stop Cards:** Stops are sequentially numbered (`Stop 1`, `Stop 2`, `Stop 3`) with up/down arrows to reorder stops and remove unwanted destinations.
- **Save & Export:** Saves the itinerary to the user's MongoDB profile with one-click access under `my-trips.html`.

---

### **FIGURE 7.8: MY SAVED PLACES BOOKMARKING DASHBOARD**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.8_Saved_Places.png <<< ]                                      |
|   Capture: saved-places.html displaying cards of bookmarked destinations, total count badge, and   |
|   quick-action buttons to open place details or remove bookmarks.                                  |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.8:** *User Saved Places (Bookmarks) Dashboard.*

#### **Detailed Explanation of Figure 7.8:**
- **Saved Places Grid:** Displays all destinations the user has bookmarked using the heart icon.
- **Quick Links:** Direct navigation to each destination's full details or instant removal from the saved list.

---

### **FIGURE 7.9: AI TRAVEL STORY CREATOR & PHOTO WORKSPACE**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.9_Story_Creator_Studio.png <<< ]                              |
|   Capture: travel-story.html top section showing landmark dropdown selector, official gallery photo|
|   picker, personal photo drag-and-drop zone, and the ordered photo selection tray.                 |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.9:** *AI Travel Story Creator — Multi-Source Photo Selection Workspace.*

#### **Detailed Explanation of Figure 7.9:**
- **Dual Photo Sourcing:** Users choose between official gallery photographs or drag-and-drop personal vacation photos from their local computer.
- **Ordered Selection Tray:** Shows active photos (e.g., `4 / 10 selected`) with drag reordering, delete buttons, and position indicators.

---

### **FIGURE 7.10: VERTICAL 9:16 STORY PREVIEW & CAPTION STUDIO**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.10_Story_Preview_Captions.png <<< ]                           |
|   Capture: The middle section of travel-story.html showing smartphone frame preview on left, and   |
|   AI-generated story title, captions editor, theme selector, and transition picker on the right.   |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.10:** *Smartphone Frame Preview, AI Caption Editor, and Theme Selector.*

#### **Detailed Explanation of Figure 7.10:**
- **Interactive Smartphone Preview:** A live 9:16 vertical viewport displaying slides with simulated crossfade transitions, progress bars, and caption overlays.
- **AI Text Studio:** Displays editable generated title, opening statement, slide captions, and concluding message.
- **Customization Selectors:** Theme picker (*Heritage Warmth*, *Emerald Forest*, *Royal Fort*) and slide duration dropdown.

---

### **FIGURE 7.11: STORY EXPORT, DOWNLOAD & SOCIAL SHARE MODAL**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.11_Export_Share_Modal.png <<< ]                               |
|   Capture: The modal appearing after clicking "Share Story", showing the prominent green           |
|   "Download MP4 Video (Short)" button, WhatsApp share button, and drag-and-drop guidance.          |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.11:** *Exported MP4 Video Download and Social Media Share Modal.*

#### **Detailed Explanation of Figure 7.11:**
- **Vertical MP4 Download Card:** Prominent emerald green button: *"📥 Download MP4 Video (Short)"* which saves the 1080x1920 video directly to the user's device.
- **WhatsApp Sharing Options:** 
  - On mobile: Automatically invokes `navigator.share({ files })` to attach the MP4 video directly into WhatsApp as a status or chat message.
  - On desktop: Auto-downloads the MP4 and opens a modal with instructions to drag and drop the file into WhatsApp Web.

---

### **FIGURE 7.12: ADMINISTRATOR MODERATION & CONTENT MANAGEMENT PANEL**

```text
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   [ >>> PASTE SCREENSHOT HERE: Fig_7.12_Admin_Dashboard.png <<< ]                                  |
|   Capture: admin.html displaying moderation cards of submitted community reviews and photos, with  |
|   "Approve" and "Reject" buttons, place management controls, and system statistics.                |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
**Figure 7.12:** *Administrator Moderation Queue and Platform Management Panel.*

#### **Detailed Explanation of Figure 7.12:**
- **Moderation Cards:** Displays incoming visitor reviews, star ratings, and uploaded images with quick **Approve** and **Reject** buttons.
- **Analytics Metrics:** Shows real-time database counts for active places, registered users, and total contributions.

---

# 8.0 TESTING & QUALITY ASSURANCE

## 8.1 Testing Methodology
The application was subjected to rigorous verification using **Unit Testing**, **Integration Testing**, **Cross-Browser Verification**, and **Accessibility Audits**.

## 8.2 Detailed Test Cases & Execution Outcomes

### **Table 8.1: Test Execution Matrix**

| Test ID | Test Scenario | Input Data / Action | Expected Result | Status |
| :---: | :--- | :--- | :--- | :---: |
| **TC-01** | Place Search Filtering | Type "Fort" into search bar | Landmark grid instantly filters to display *Vellore Fort* | **PASSED** |
| **TC-02** | Category Filtering | Click "Nature & Waterfalls" pill | Grid shows only waterfalls, zoological parks, and dams | **PASSED** |
| **TC-03** | Clean-Text Policy Pruning | Open place with missing dimensions | Negative statement is pruned; section header is hidden | **PASSED** |
| **TC-04** | Voice Search (STT) | Click mic, say "Amirthi Zoo" | Search input receives "Amirthi Zoo"; filters grid | **PASSED** |
| **TC-05** | Text-to-Speech (TTS) | Click "Listen to Place Details" | Browser reads place name, category, and clean sections | **PASSED** |
| **TC-06** | TTS Speed Adjustment | Change speed to `1.5x` | Speech synthesis rate increases accordingly | **PASSED** |
| **TC-07** | User Authentication | Submit valid login credentials | Server issues JWT token; navbar shows username | **PASSED** |
| **TC-08** | Trip Planner Reorder | Add 3 stops, move stop 3 to top | Sequence array updates to [Stop 3, Stop 1, Stop 2] | **PASSED** |
| **TC-09** | AI Story Sequence | Select 4 gallery photos, generate story | AI creates title, introduction, captions, and ending | **PASSED** |
| **TC-10** | Vertical MP4 Video Export | Click "Export MP4 Video" | Server renders 1080x1920 video with captions in <15s | **PASSED** |
| **TC-11** | Community Moderation | User submits review; Admin approves | Review transitions from PENDING to approved public view | **PASSED** |
| **TC-12** | Mobile Responsiveness | Viewport resized to 375x667 (iPhone) | Navigation collapses to burger menu; 1-column layout | **PASSED** |

## 8.3 Accessibility, Performance & Cross-Browser Verification
- **Lighthouse Performance:** Achieved 94+ on desktop and 89+ on mobile through Cloudinary `q_auto,f_auto` WebP image compression.
- **Cross-Browser Testing:** Verified operational parity across Google Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari.
- **Zero-Dependency Robustness:** If browser speech recognition is blocked by privacy shields (such as Brave Shields), the UI gracefully presents informative guidance while keeping keyboard search 100% operational.

---

# 9.0 CONCLUSION & FUTURE ENHANCEMENTS

## 9.1 Summary of Achievements
The **Vellore Discover** project successfully accomplished all initial engineering objectives:
1. Developed a production-ready, full-stack discovery application cataloguing **41 active tourist landmarks** across Vellore district.
2. Integrated an official visual repository of **584 verified Cloudinary photographs** and **39 synchronized video streams**.
3. Enforced an automated **Clean-Text Policy** that purges placeholder or missing heritage fields, ensuring authoritative presentation.
4. Implemented accessible **Voice Search (Speech-to-Text)** and **Place Narration (Text-to-Speech)** with playback speed controls without external paid APIs.
5. Engineered an automated **AI Travel Story & Status Generator** compiling selected photos and captions into vertical (9:16) MP4 videos via server-side FFmpeg.
6. Deployed comprehensive user personalization tools including **Likes**, **Saved Places**, a multi-stop **Trip Planner**, and an **Admin Moderation Queue**.

## 9.2 Challenges Overcome
- **Audio-Visual Aspect Ratio Alignment:** Standard landscape DSLR photos required dynamic intelligent letterbox padding (`1080x1920`) in FFmpeg to ensure distortion-free rendering for vertical phone screens.
- **Cross-Browser Speech Standardization:** Web Speech API quirks between Chromium, WebKit, and Gecko were unified using defensive initialization and graceful fallbacks.
- **Elimination of Data Discrepancies:** Developed automated text scanning routines to remove negative statements (e.g., *"No dimensions established"*), leaving clean visitor information.

## 9.3 Future Scope & Roadmap
Future iterations of Vellore Discover can expand upon the existing platform:
- **Multilingual Tamil & Hindi Voice Engines:** Adding native Tamil speech recognition and narration for regional tourists.
- **Offline Progressive Web App (PWA):** Caching landmark text and audio guides for offline access in remote forest trails with limited cellular reception.
- **Augmented Reality (AR) Landmark Wayfinding:** Using smartphone cameras to overlay historical annotations and directions onto physical ruins inside Vellore Fort.
- **Crowdsourced GPS Walking Tours:** Allowing local guides to publish narrated walking trails through historic streets.

---

# 10.0 REFERENCES & BIBLIOGRAPHY

1. Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based Software Architectures*. Doctoral dissertation, University of California, Irvine.
2. W3C Web Speech API Specification. (2020). *SpeechRecognition and SpeechSynthesis Community Group Report*. World Wide Web Consortium. [https://wicg.github.io/speech-api/](https://wicg.github.io/speech-api/)
3. Chodorow, K. (2013). *MongoDB: The Definitive Guide: Powerful and Scalable Data Storage*. O'Reilly Media, Inc.
4. Crockford, D. (2008). *JavaScript: The Good Parts*. O'Reilly Media, Inc.
5. FFmpeg Development Team. (2024). *FFmpeg Multimedia Framework Documentation & Filter Complex Reference*. [https://ffmpeg.org/documentation.html](https://ffmpeg.org/documentation.html)
6. Cloudinary Documentation. (2024). *Image and Video Optimization and Transformation Best Practices*. [https://cloudinary.com/documentation](https://cloudinary.com/documentation)
7. Tamil Nadu Tourism Development Corporation (TTDC). (2023). *Historical and Heritage Monuments of Vellore District*. Government of Tamil Nadu.
8. Archaeological Survey of India (ASI). (2022). *Monuments of National Importance in Chennai Circle: Vellore Fort and Jalakandeswarar Complex*. ASI Publications.
9. MDN Web Docs. (2024). *Web APIs: Navigator.share(), MediaRecorder, and Web Audio API*. Mozilla Developer Network.

---
*Report Compiled and Generated for Vellore Discover — A Multimedia-Based Local Discovery System.*
