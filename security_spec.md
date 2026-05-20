# Security Specification for Kodular Quiz Leadboard

This document specifies the security requirements, data invariants, and adversarial "Dirty Dozen" payloads for the Kodular Quiz ranking database.

## 1. Data Invariants
1. **Immutable Entries**: A score record, once created, can never be updated or deleted by anyone (`allow update, delete: if false;`). This ensures the leaderboard's historical integrity and prevents cheating or score tampering.
2. **Exact Schema Enforcement**: Every entry must contain exactly five fields (`name`, `score`, `timeTaken`, `answers`, `createdAt`). No ghost fields or shadow updates are permitted.
3. **Value Boundary Enforcement**:
   - `name`: Must be a string with a size of 1 to 30 characters.
   - `score`: Must be an integer between 0 and 10 (inclusive).
   - `timeTaken`: Must be an integer between 0 and 3600 seconds (1 hour).
   - `answers`: Must be a valid map of quiz choices.
   - `createdAt`: Must match the exact transaction time on the server (`request.time`).

---

## 2. The "Dirty Dozen" Auditing Payloads
The following payloads represents attacks attempting to hijack or corrupt the leaderboard. All of these must return `PERMISSION_DENIED`:

1. **The Ghost Field (Shadow Update)**: Adding additional flags to promote privileges.
   ```json
   { "name": "Maria", "score": 10, "timeTaken": 45, "answers": {}, "createdAt": "SERVER_TIMESTAMP", "isAdmin": true }
   ```
2. **Missing Field (Payload Underflow)**: Missing a required field like `answers`.
   ```json
   { "name": "John", "score": 8, "timeTaken": 40, "createdAt": "SERVER_TIMESTAMP" }
   ```
3. **The Sovereign Name (Oversized String)**: Injecting a 1MB name to blow up storage costs.
   ```json
   { "name": "SuperLongNameRepeatedAndOverThirtyCharsLimit...", "score": 9, "timeTaken": 50, "answers": {}, "createdAt": "SERVER_TIMESTAMP" }
   ```
4. **Negative Time Machine (Integer Underflow)**: Setting a negative time taken to cheat speed stats.
   ```json
   { "name": "Jose", "score": 9, "timeTaken": -5, "answers": {}, "createdAt": "SERVER_TIMESTAMP" }
   ```
5. **Score Booster (Integer Overflow)**: Submitting a score of 100 instead of maximum 10.
   ```json
   { "name": "Hacker", "score": 100, "timeTaken": 30, "answers": {}, "createdAt": "SERVER_TIMESTAMP" }
   ```
6. **Chronos Desync (Client Time Hijack)**: Submitting an historical or future client-provided timestamp.
   ```json
   { "name": "Alice", "score": 7, "timeTaken": 120, "answers": {}, "createdAt": "2020-01-01T00:00:00Z" }
   ```
7. **Score Type Poisoning (String in Integer)**: Submitting score as a string.
   ```json
   { "name": "Bob", "score": "10", "timeTaken": 100, "answers": {}, "createdAt": "SERVER_TIMESTAMP" }
   ```
8. **Malicious Document ID (Path Traversal attempt)**: Using special characters in the ID.
   ```
   ID: "scores/../other_doc"
   ```
9. **Tampering with score**: Attempting to UPDATE an existing score doc.
   ```json
   { "score": 10 }
   ```
10. **Leaderboard Wipeout**: Attempting to DELETE an existing score record.
    ```
    Operation: DELETE
    ```
11. **Blanket Query Scraping**: Attempting to read entries with an unconstrained query. (Our read allows list and get, but since database is fully public for leaderboard viewing, list reads are allowed securely for everyone).
12. **Malicious Map Injection (Spoofing types)**: Sending `answers` as a flat string instead of a Map.
    ```json
    { "name": "Ralf", "score": 5, "timeTaken": 60, "answers": "q1:A,q2:B", "createdAt": "SERVER_TIMESTAMP" }
    ```

---

## 3. Security Evaluation Matrix

| Threat | Risk Level | Defense Gate | Outcome |
| :--- | :--- | :--- | :--- |
| **Identity Spoofing** | None | No private user authentication required; users register scores under an arbitrary name, but once created, `allow update: if false;` prevents impersonation of existing scores or modification of past entries. | **Defeated** |
| **State Shortcutting** | Low | Scores are validated statically. `score` is constrained to range `0..10`. | **Defeated** |
| **Resource Poisoning** | High | `isValidId(scoreId)` enforces IDs with characters `^[a-zA-Z0-9_\-]+$`. Name length max 30. | **Defeated** |
| **Denial of Wallet** | Medium | No recursive DB requests inside queries or listings. Rapid static field type and size validation checks are processed before any write is accepted. | **Defeated** |

---

## 4. Security Rules Implementation
The rules are generated inside `/firestore.rules` and compiled/deployed accordingly.
