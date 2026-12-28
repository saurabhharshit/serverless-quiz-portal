# CloudPrep Portal — Serverless Tech & Cloud Assessment Platform

A full-stack, serverless skill assessment portal designed for tech & cloud interview preparation. Built with **React, Vite, and Tailwind CSS** on the frontend and powered by a 100% serverless backend on **AWS** (**Lambda, API Gateway, and DynamoDB** in `ap-south-1`).

## Live Demo
- **Web App:** https://serverless-quiz-portal.vercel.app
- **AWS Region:** Asia Pacific (Mumbai) — `ap-south-1`

## Architecture

```text
React + Vite Frontend (Vercel)
        │  HTTPS (REST / CORS)
        ▼
Amazon API Gateway (HTTP API — QuizPortalAPI)
   ├── GET  /questions    ──► AWS Lambda (quiz_get_questions)   ──► DynamoDB (QuizQuestions)
   ├── POST /scores       ──► AWS Lambda (quiz_submit_score)    ──► DynamoDB (QuizScores)
   └── GET  /leaderboard  ──► AWS Lambda (quiz_get_leaderboard) ──► DynamoDB (QuizScores)
