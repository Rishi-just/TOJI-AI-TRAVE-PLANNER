const fs = require('fs');
let content = fs.readFileSync('src/pages/Itineraries.tsx', 'utf8');

const target = `                  </div>
                </div>
              );
            })}
                  </div>
                </div>
              );
            })}`;

content = content.replace(target, `                  </div>
                </div>
              );
            })}`);

fs.writeFileSync('src/pages/Itineraries.tsx', content);
