const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

content = content.replace(
  /const \[messages, setMessages\] = useState<{sender: 'user'\|'assistant', text: string}\[\]>\(\[\s*{ sender: 'assistant', text: "Where are we heading\? Don't pick anywhere boring\." }\s*\]\);/,
  `const [messages, setMessages] = useState<{sender: 'user'|'assistant', text: string}[]>([\n    { sender: 'assistant', text: "Starting place and final destination?" }\n  ]);`
);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
