const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
`          </div>
          </div>
        </section>`,
`          </div>
        </section>`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
