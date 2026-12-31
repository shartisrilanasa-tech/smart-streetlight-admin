# Smart Street Light — Admin Portal

A cloud-connected **Admin Dashboard** built with **React** and **Firebase** for real-time street light monitoring, automated weather grid control, interactive mapping, and technician maintenance tracking across the Nizamabad region.

## Features
- **Admin Authentication:** Secure Login, Registration, and Google Sign-In stored in Firestore (dmins).
- **Live Analytics Dashboard:** Real-time metrics (Total Lights, Active Lights ON, Faulty Lights, Energy Usage in kWh), Zone Bar Graph, and Energy Trend Line Chart.
- **Street Light & Weather Control:** Monitors all 10 street lights (#90–#99) with software weather simulation (It is Gloomy) to automate ON/OFF grid states.
- **Technician & Task Tracking:** Tracks assigned repairs (Pending / DONE) and live updates submitted from the Technician Portal.
- **Interactive Map, Notifications & Reports:** Embedded Nizamabad street map, live fault/repair notifications, CSV report export, and editable Admin profile.

## Tech Stack
- **Frontend:** React.js
- **Backend & Database:** Firebase Authentication & Cloud Firestore (smart-streetlight-b3874)

## Run Locally
``bash
cd dashboard-with-login
npm install
npm start
``
