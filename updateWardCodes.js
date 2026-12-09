
const mongoose = require('mongoose');
require('dotenv').config();

const geo = require('nigeria-inec-geo');

const Ward = require('./models/Ward');
const LGA = require('./models/LGA');

const stateCode = '29';

const targetLGAs = [
    { name: 'Iwo', code: '23' },
    { name: 'Ayedire', code: '04' },
    { name: 'Ola-Oluwa', code: '26' }
];


const wardNameOverrides = {
    'AYEDIRE': {
        'OLUPONNA 1': 'Oluponna I',
        'OLUPONNA 1I': 'Oluponna II',
        'OLUPONNA 1II': 'Oluponna III'
    }
};

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
};

const updateWardCodes = async () => {
    let updatedCount = 0;

    for (const lgaData of targetLGAs) {
        const lga = await LGA.findOne({
            name: new RegExp(`^${lgaData.name}$`, 'i')
        });

        if (!lga) {
            throw new Error(`${lgaData.name} LGA not found`);
        }

        const inecWards = geo.wards({
            state: stateCode,
            lga: lgaData.code
        });

        for (const inecWard of inecWards) {
        const wardName =
        wardNameOverrides[lgaData.name.toUpperCase()]?.[inecWard.name]
        || inecWard.name;

        const ward = await Ward.findOne({
            lga: lga._id,
            name: new RegExp(
                `^${wardName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                'i'
            )
        });

            if (!ward) {
                throw new Error(
                    `Ward not found: ${inecWard.name} in ${lgaData.name}`
                );
            }

            const fullCode =
                `${stateCode}/${lgaData.code}/${inecWard.code}`;

            ward.inecCode = fullCode;
            await ward.save();

            updatedCount++;

            console.log(`${ward.name} → ${fullCode}`);
        }
    }

    console.log(`\nTotal wards updated: ${updatedCount}`);
};

const run = async () => {
    try {
        await connectDB();
        await updateWardCodes();
        console.log('Ward code update completed successfully');
    } catch (error) {
        console.error('Ward code update failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('Database connection closed');
        }
    }
};

run();
