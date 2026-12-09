
const geo = require('nigeria-inec-geo');

const stateCode = '29';

const targetLGAs = [
    { name: 'Iwo', code: '23' },
    { name: 'Ayedire', code: '04' },
    { name: 'Ola-Oluwa', code: '26' }
];

const inspectWards = () => {
    for (const lga of targetLGAs) {
        const wards = geo.wards({
            state: stateCode,
            lga: lga.code
        });

        console.log(`\n${lga.name.toUpperCase()}`);
        console.log(`Total wards: ${wards.length}`);

        console.table(wards);
    }
};



inspectWards();
