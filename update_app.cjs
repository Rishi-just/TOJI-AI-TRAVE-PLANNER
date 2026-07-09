const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace("import React, { useState } from 'react';", "import React, { useState, useEffect } from 'react';");
content = content.replace("const [activePage, setActivePage] = useState('Dashboard');", "const [activePage, setActivePage] = useState('Dashboard');\n\n  useEffect(() => {\n    const handleNavigate = (e) => {\n      if (e.detail) {\n        setActivePage(e.detail);\n      }\n    };\n    window.addEventListener('navigate', handleNavigate);\n    return () => window.removeEventListener('navigate', handleNavigate);\n  }, []);\n");

fs.writeFileSync('src/App.tsx', content);
