# Acadastra System Documentation

## Overview
Acadastra helps you improve your grades by turning your practice scores into a clear study plan. Track every quiz or activity across subjects to spot real weak areas—not just one-off mistakes. Instead of vague advice, Acadastra shows you exactly what to review next and why, backed by your own progress data.

## Architecture
- **Frontend Client**: SPA dashboard with score entry form, real-time SVG progress trend chart, metric cards, and personalized study cards.
- **Backend API**: Express REST server with `/api/scores` and `/api/analysis` endpoints.
- **Persistence**: File-backed JSON storage (`scores.json`).
- **Analysis Engine**: Deterministic classification logic (`analyzeScore`, `analyzeHistory`).

## Flowchart Logic
1. Start → Student submits Subject, Topic, Score, Total.
2. Input Validation → Integer check, bounds (0 ≤ score ≤ total).
3. Compute Percentage → `Math.round((score / total) * 100)`.
4. Save Record → Writes to `scores.json` with UUID and ISO timestamp.
5. Historical Trend Analysis → Groups attempts by subject/topic key, compares latest vs previous attempt.
6. Generate Recommendation → Prescribes targeted review or maintenance activities.
7. Update UI → Real-time graph and metric updates.
