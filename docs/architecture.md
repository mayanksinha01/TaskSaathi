# Prodigy AI
## Architecture Document v1.0

---

# Project Overview

Prodigy AI is an autonomous AI productivity companion that helps users complete work before deadlines.

Unlike reminder applications, Prodigy AI actively plans work, predicts missed deadlines, schedules tasks, tracks progress, and continuously adapts the user's schedule.

---

# Primary Goal

Move from

Reminder AI

↓

to

Execution AI

The AI should think like a productivity coach.

---

# Target Users

- Students
- Developers
- Working Professionals
- Freelancers
- Startup Founders
- Researchers

---

# Tech Stack

## Frontend

Next.js 15

React 19

TypeScript

TailwindCSS

shadcn/ui

Framer Motion

TanStack Query

Zustand

React Hook Form

Zod

---

## Backend

FastAPI

Python

SQLAlchemy

Alembic

Pydantic

Celery

Redis

---

## Database

PostgreSQL

pgvector

Redis

---

## AI

OpenAI GPT-5.5

LangGraph

OpenAI Embeddings

Whisper

OCR

---

## Authentication

Firebase Authentication

JWT

Role Based Access

---

## Deployment

Frontend

Vercel

Backend

Railway

Database

Supabase PostgreSQL

Redis Cloud

Docker

GitHub Actions

---

# Monorepo

Prodigy-AI/

frontend/

backend/

docs/

docker/

.github/

README.md

LICENSE

.env.example

docker-compose.yml

---

# Frontend Structure

frontend/

app/

components/

components/ui/

components/dashboard/

components/tasks/

components/calendar/

components/chat/

components/analytics/

components/layout/

hooks/

services/

store/

lib/

types/

styles/

public/

assets/

utils/

middleware.ts

---

# Backend Structure

backend/

app/

api/

v1/

controllers/

services/

repositories/

models/

schemas/

database/

middleware/

auth/

ai/

langgraph/

prompts/

utils/

core/

config/

main.py

---

# AI Agents

Task Planner Agent

Priority Agent

Calendar Agent

Reminder Agent

Deadline Prediction Agent

Reflection Agent

Habit Coach

Memory Agent

Analytics Agent

OCR Agent

Voice Agent

Notification Agent

---

# AI Workflow

User Input

↓

Intent Detection

↓

Task Extraction

↓

Deadline Detection

↓

Task Breakdown

↓

Priority Calculation

↓

Calendar Scheduling

↓

Risk Prediction

↓

Notification Queue

↓

Dashboard Update

↓

Memory Update

---

# Core Features

Authentication

Dashboard

Tasks

Subtasks

Goals

Calendar

AI Chat

Task Breakdown

Priority Engine

Deadline Prediction

Context Memory

Daily Planner

Reminder Engine

Analytics

Momentum Score

Habits

Notifications

Screenshot Upload

Voice Commands

Dark Mode

Settings

Profile

---

# Pages

Landing

Login

Signup

Dashboard

Tasks

Task Details

Calendar

Analytics

AI Assistant

Habits

Goals

Notifications

Settings

Profile

404

---

# Dashboard Widgets

Today's Schedule

Today's Focus

Deadline Risk

Momentum Score

Productivity Chart

Upcoming Deadlines

Calendar Preview

Quick Add Task

AI Suggestions

Recent Activity

Notifications

---

# Database

Users

Tasks

Subtasks

Goals

Habits

CalendarEvents

Notifications

ChatHistory

Analytics

ReminderQueue

ProductivityLogs

AIMemory

Embeddings

---

# Relationships

User

↓

Tasks

↓

Subtasks

↓

Progress

User

↓

Goals

↓

Habits

User

↓

Calendar

↓

Events

User

↓

Analytics

---

# Backend Modules

Authentication Module

Task Module

Calendar Module

AI Module

Reminder Module

Analytics Module

Notification Module

Upload Module

Voice Module

Settings Module

---

# REST APIs

/api/auth

/api/users

/api/tasks

/api/subtasks

/api/calendar

/api/chat

/api/planner

/api/reminders

/api/analytics

/api/habits

/api/goals

/api/upload

/api/voice

/api/settings

---

# Notification System

Browser Notifications

Email

Push Notifications

Daily Summary

Deadline Warning

Emergency Mode

---

# AI Memory

Use pgvector.

Store

Conversation History

Task History

Working Hours

Preferences

Focus Pattern

Missed Deadlines

Average Completion Time

---

# LangGraph Workflow

Planner

↓

Priority

↓

Calendar

↓

Reminder

↓

Reflection

↓

Memory

---

# Folder Rules

Every module must have

controller

service

repository

schema

model

tests

---

# Coding Rules

Clean Architecture

SOLID

Repository Pattern

Dependency Injection

Reusable Components

Type Safety

No Duplicate Code

Strict Linting

Prettier

ESLint

---

# UI Theme

Minimal

Modern SaaS

Dark First

Glassmorphism

Blue Accent

Purple Gradient

Rounded Cards

Professional Charts

Responsive

---

# Security

JWT

HTTPS

Environment Variables

Input Validation

Rate Limiting

Helmet

CORS

SQL Injection Protection

Password Hashing

Firebase Authentication

---

# Performance

Lazy Loading

Image Optimization

Caching

Redis

Server Components

Streaming

Pagination

Debouncing

---

# Future Features

Slack Integration

Discord Integration

Google Tasks

Notion

Apple Calendar

AI Email Assistant

AI Meeting Summaries

Wearables

Browser Extension

Desktop App

---

# Build Order

Phase 1

Initialize Project

↓

Phase 2

Authentication

↓

Phase 3

Dashboard

↓

Phase 4

Task CRUD

↓

Phase 5

Calendar

↓

Phase 6

AI Chat

↓

Phase 7

Task Planner

↓

Phase 8

Priority Engine

↓

Phase 9

Reminder Engine

↓

Phase 10

Deadline Prediction

↓

Phase 11

Analytics

↓

Phase 12

OCR

↓

Phase 13

Voice

↓

Phase 14

Deployment

---

# Cursor Instructions

This document is the source of truth.

Never violate this architecture.

Never rename folders.

Never change technologies.

Always update affected modules.

Always explain generated files.

Generate production-ready code only.

If context becomes too large,

continue from the last generated file instead of restarting.

Always maintain consistency.