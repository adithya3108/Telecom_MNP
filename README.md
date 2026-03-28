# Telecom Number Portability (MNP) Management System

A Mobile Number Portability (MNP) system built with FastAPI, MongoDB, and Redis.

## Features

- Customer can request porting their mobile number
- Agents verify documents and process requests
- Admins manage operators and approve porting
- OTP verification for security
- Role-based access control

## Setup

1. Install dependencies: `pip install -r requirements.txt`
2. Start MongoDB and Redis
3. Run the app: `uvicorn app.main:app --reload`

## Docker

Use docker-compose to run the full stack:
`docker-compose up --build`