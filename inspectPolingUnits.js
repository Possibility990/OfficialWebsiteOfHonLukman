const geo = require('nigeria-inec-geo');

const stateCode = '29';

const targetLGAs = [
    { name: 'Iwo', code: '23' },
    { name: 'Ayedire', code: '04' },
    { name: 'Ola-Oluwa', code: '26' }
];

const inspectPollingUnits = () => {
    for (const lga of targetLGAs) {
        const pollingUnits = geo.pollingUnits({
            state: stateCode,
            lga: lga.code
        });

        console.log(`\n${lga.name.toUpperCase()}`);
        console.log(`Total polling units: ${pollingUnits.length}`);

        console.log('\nFirst polling-unit record:');
        console.log(pollingUnits[0]);

        console.log('\nAvailable fields:');
        console.log(Object.keys(pollingUnits[0] || {}));
    }
};

inspectPollingUnits();