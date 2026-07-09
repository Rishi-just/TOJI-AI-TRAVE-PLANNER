const fs = require('fs');
let content = fs.readFileSync('src/pages/Bookings.tsx', 'utf8');

content = content.replace('</>)}</div></main>', '</>)}</main>');
content = content.replace('</div>    </>)}</main>', '</>)}</div>    </main>');

fs.writeFileSync('src/pages/Bookings.tsx', content);
