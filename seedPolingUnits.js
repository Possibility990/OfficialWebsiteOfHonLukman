
const mongoose = require('mongoose');
require('dotenv').config();

const geo = require('nigeria-inec-geo');

const Ward = require('./models/Ward');
const PollingUnit = require('./models/PolinUnit');
const LGA = require('./models/LGA');

const stateCode = '29';

const targetLGAs = [
    { name: 'Iwo', code: '23', expectedCount: 170 },
    { name: 'Ayedire', code: '04', expectedCount: 67 },
    { name: 'Ola-Oluwa', code: '26', expectedCount: 62 }
];

// DATABASE CONNECTION
const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
};

// RETRIEVE POLLING UNITS
const getPollingUnits = () => {
    const pollingUnits = [];

    for (const lga of targetLGAs) {
        const records = geo.pollingUnits({
            state: stateCode,
            lga: lga.code
        });

        if (records.length !== lga.expectedCount) {
            throw new Error(
                `${lga.name}: Expected ${lga.expectedCount} polling units, found ${records.length}`
            );
        }

        pollingUnits.push(...records);

        console.log(
            `${lga.name}: ${records.length} polling units retrieved`
        );
    }

    return pollingUnits;
};

// VALIDATE AND PREPARE DATA
const preparePollingUnits = async (pollingUnits) => {
    const wardCodes = [
        ...new Set(
            pollingUnits.map(
                unit => `${unit.state_code}/${unit.lga_code}/${unit.ward_code}`
            )
        )
    ];

    const wards = await Ward.find({
        inecCode: { $in: wardCodes }
    });

    const wardMap = new Map(
        wards.map(ward => [ward.inecCode, ward])
    );

    const preparedUnits = [];

    const seenCodes = new Set();

    for (const unit of pollingUnits) {
        const wardCode =
            `${unit.state_code}/${unit.lga_code}/${unit.ward_code}`;

        const ward = wardMap.get(wardCode);

        if (!ward) {
            throw new Error(
                `Ward not found for polling unit ${unit.name}: ${wardCode}`
            );
        }

        if (!unit.name || !unit.full_code) {
            throw new Error(
                `Invalid polling-unit record: ${JSON.stringify(unit)}`
            );
        }

        if (seenCodes.has(unit.full_code)) {
            throw new Error(
                `Duplicate polling-unit code in dataset: ${unit.full_code}`
            );
        }

        seenCodes.add(unit.full_code);

        preparedUnits.push({
            name: unit.name,
            code: unit.full_code,
            ward: ward._id
        });
    }

    return preparedUnits;
};

// SEED POLLING UNITS
const seedPollingUnits = async (preparedUnits) => {
    const operations = preparedUnits.map(unit => ({
        updateOne: {
            filter: { code: unit.code },
            update: {
                $setOnInsert: {
                    name: unit.name,
                    code: unit.code,
                    ward: unit.ward
                }
            },
            upsert: true
        }
    }));

    const result = await PollingUnit.bulkWrite(operations);

    console.log('\nPolling-unit seeding results:');
    console.log(`Records processed: ${preparedUnits.length}`);
    console.log(`New records inserted: ${result.upsertedCount}`);
    console.log(`Existing records matched: ${result.matchedCount}`);
};

// VERIFY POLLING UNITS
const verifyPollingUnits = async () => {
    const totalCount = await PollingUnit.countDocuments();

    console.log(`\nTotal polling units in database: ${totalCount}`);

    if (totalCount !== 299) {
        throw new Error(
            `Expected 299 polling units in database, found ${totalCount}`
        );
    }

    for (const lgaData of targetLGAs) {
       const lga = await LGA.findOne({
        name: new RegExp(`^${lgaData.name}$`, 'i')
        });

        if (!lga) {
            throw new Error(`${lgaData.name} LGA not found`);
        }

        const count = await PollingUnit.countDocuments({
            ward: {
                $in: await Ward.find({ lga: lga._id }).distinct('_id')
            }
        });

        if (count !== lgaData.expectedCount) {
            throw new Error(
                `${lgaData.name}: Expected ${lgaData.expectedCount}, found ${count}`
            );
        }

        console.log(`${lgaData.name}: ${count} polling units verified`);
    }

    console.log('Polling-unit verification completed successfully');
};

// MAIN FUNCTION
const seed = async () => {
    try {
        await connectDB();

        const pollingUnits = getPollingUnits();

        console.log(`\nTotal retrieved: ${pollingUnits.length}`);

        const preparedUnits = await preparePollingUnits(pollingUnits);

        console.log('All polling-unit records passed validation');

        await seedPollingUnits(preparedUnits);

        await verifyPollingUnits();

        console.log('\nPolling-unit seeding completed successfully');
    } catch (error) {
        console.error('\nPolling-unit seeding failed:', error);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('Database connection closed');
        }
    }
};

seed();
