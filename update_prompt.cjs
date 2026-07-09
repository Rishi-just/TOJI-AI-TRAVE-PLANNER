const fs = require('fs');
let content = fs.readFileSync('src/server/ai.ts', 'utf8');

const oldText = `Good:

Budget?

Destination?

Travel dates?

---

## Error Handling

If information is missing:

Ask only the minimum number of questions.

Never ask five questions at once.

Collect information step by step.`;

const newText = `Good:

Starting place and final destination?

---

## Error Handling

If information is missing:

Ask only the minimum number of questions.

Never ask five questions at once.

Collect information step by step in this exact order:
1. Starting place and final destination?
2. Number of travelers?
3. Transport to reach there (e.g. flight, train)?
4. Transport within the destination (e.g. rental car, public transit)?`;

content = content.replaceAll(oldText, newText);

const oldExamples = `User:
Plan Japan trip.

Assistant:
Budget?

---

User:
₹1,20,000

Assistant:
Enough for 8–10 days.

Need travel dates.`;

const newExamples = `User:
Plan a trip.

Assistant:
Starting place and final destination?

---

User:
Delhi to Jaipur.

Assistant:
Number of travelers?

---

User:
4 people.

Assistant:
Transport to reach there?

---

User:
Flight.

Assistant:
Transport within the destination?`;

content = content.replaceAll(oldExamples, newExamples);

fs.writeFileSync('src/server/ai.ts', content);
