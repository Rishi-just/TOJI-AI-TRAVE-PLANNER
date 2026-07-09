const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

content = content.replace(
`              </div>
            </section>

            </section>
            )}`,
`              </div>
            </section>
            )}`
);

content = content.replace(
`              </div>
            </section>

            </section>
            )}`,
`              </div>
            </section>
            )}`
);

content = content.replace(
`              </div>
            </section>

            </section>
            )}`,
`              </div>
            </section>
            )}`
);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
