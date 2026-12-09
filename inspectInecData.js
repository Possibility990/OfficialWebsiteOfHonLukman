const geo = require('nigeria-inec-geo');

// 1. Find Osun State
const osun = geo.states().find(
    state => state.name.toLowerCase() === 'osun'
);

console.log('OSUN STATE:');
console.log(osun);

// 2. Find the three LGAs
const lgas = geo.lgas({ state: osun.code });

const targetLGAs = lgas.filter(lga =>
    ['iwo', 'ayedire', 'ola-oluwa'].includes(
        lga.name.toLowerCase()
    )
);

console.log('\nTARGET LGAs:');
console.log(targetLGAs);