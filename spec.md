# MediRemind - Smart Medication Reminder for Elderly

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Dashboard showing today's medications and their status (taken/missed/upcoming)
- Medication management: add, edit, delete medications with name, dosage, frequency, and scheduled times
- Reminder log showing history of taken/missed doses
- Simple caregiver view showing patient's medication compliance

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- `Medication` type: id, name, dosage, unit, frequency, times (array of hour:minute), color, notes
- `ReminderLog` type: id, medicationId, scheduledTime, takenAt (optional), status (taken/missed/skipped)
- CRUD operations for medications
- Log taken/missed/skipped dose
- Query today's schedule with status
- Query log history (last 7 days)

### Frontend
- Landing/home: large-text, high-contrast UI suitable for elderly users
- Dashboard page: today's medication schedule, each dose shown as a card with time, name, dosage, mark as taken button
- Medications page: list of all medications, add/edit/delete
- History page: past 7 days of dose compliance
- Simple, accessible design: large fonts, high contrast, clear icons
