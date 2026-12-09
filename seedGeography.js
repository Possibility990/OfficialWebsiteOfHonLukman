
const mongoose = require('mongoose');
require('dotenv').config();

const Constituency = require('./models/Constituency');
const LGA = require('./models/LGA');
const Ward = require('./models/Ward');
// const PollingUnit = require('./models/PolingUnit');

// ==========================================
// 1. GEOGRAPHICAL DATA
// ==========================================


const geographicalData = [
    {
        name: 'Iwo',
        wards: [
            'Isale Oba I',
            'Isale Oba II',
            'Isale Oba III',
            'Isale Oba IV',
            'Molete I',
            'Molete II',
            'Molete III',
            'Oke-Adan I',
            'Oke-Adan II',
            'Oke-Adan III',
            'Gidigbo I',
            'Gidigbo II',
            'Gidigbo III',
            'Oke-Oba I',
            'Oke-Oba II'
        ]
    },
    {
        name: 'Ayedire',
        wards: [
            'Oluponna I',
            'Oluponna II',
            'Oluponna III',
            'Oke-Osun',
            'Ileogbo I',
            'Ileogbo II',
            'Ileogbo III',
            'Ileogbo IV',
            'Kuta I',
            'Kuta II'
        ]
    },
    {
        name: 'Ola-Oluwa',
        wards: [
            'Telemu',
            'Asamu/Ilemowu',
            'Ogbaagba I',
            'Ogbaagba II',
            'Ikire Ile/Iwara',
            'Isero/Ikonifin',
            'Obamoro/Ile Ogo',
            'Bode-Osi',
            'Ajagba/Iwooke',
            'Asa Ajagunlase'
        ]
    }
];


// ==========================================
// 2. DATABASE CONNECTION
// ==========================================

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
};

// ==========================================
// 3. SEED CONSTITUENCY
// ==========================================

const seedConstituency = async () => {
    const constituency = await Constituency.findOneAndUpdate(
        { name: 'Ayiwola Federal Constituency' },
        {
            $setOnInsert: {
                name: 'Ayiwola Federal Constituency'
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true
        }
    );

    console.log('Constituency seeded successfully');

    return constituency;
};

// ==========================================
// 4. SEED LGAs
// ==========================================

const seedLGAs = async (constituencyId) => {
    for (const lgaData of geographicalData) {
        await LGA.findOneAndUpdate(
            {
                name: lgaData.name,
                constituency: constituencyId
            },
            {
                $setOnInsert: {
                    name: lgaData.name,
                    constituency: constituencyId
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );
    }

    console.log('LGAs seeded successfully');
};

// ==========================================
// 5. SEED WARDS
// ==========================================

const seedWards = async (constituencyId) => {
    for (const lgaData of geographicalData) {
        const lga = await LGA.findOne({
            name: lgaData.name,
            constituency: constituencyId
        });

        if (!lga) {
            throw new Error(`${lgaData.name} LGA not found`);
        }

            await Ward.deleteMany({
            lga: lga._id,
            name: /^Ward [1-3]$/
            });

        for (const wardName of lgaData.wards) {
            await Ward.findOneAndUpdate(
                {
                    name: wardName,
                    lga: lga._id
                },
                {
                    $setOnInsert: {
                        name: wardName,
                        lga: lga._id
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );
        }
    }

    console.log('Wards seeded successfully');
};

// ==========================================
// 6. VERIFY GEOGRAPHY
// ==========================================

const verifyGeography = async (constituencyId) => {
    const constituency = await Constituency.findById(constituencyId);

    if (!constituency) {
        throw new Error('Constituency verification failed');
    }

    const lgas = await LGA.find({
        constituency: constituencyId
    });

    if (lgas.length !== geographicalData.length) {
        throw new Error('LGA count does not match geographical data');
    }

    for (const lgaData of geographicalData) {
        const lga = lgas.find(
            item => item.name === lgaData.name
        );

        if (!lga) {
            throw new Error(`${lgaData.name} LGA verification failed`);
        }

        const wards = await Ward.find({
            lga: lga._id
        });

        if (wards.length !== lgaData.wards.length) {
            throw new Error(
                `${lgaData.name}: Ward count does not match expected data`
            );
        }

        const seededWardNames = wards.map(ward => ward.name);

        for (const wardName of lgaData.wards) {
            if (!seededWardNames.includes(wardName)) {
                throw new Error(
                    `${wardName} not found under ${lgaData.name}`
                );
            }
        }

        console.log(
            `${lgaData.name}: ${wards.length} wards verified`
        );
    }

    console.log('Geographical verification completed successfully');
};

// ==========================================
// 7. MAIN SEED FUNCTION
// ==========================================

const seed = async () => {
    try {
        await connectDB();

        const constituency = await seedConstituency();

        await seedLGAs(constituency._id);

        await seedWards(constituency._id);

        await verifyGeography(constituency._id);

        console.log('Geographical data seeded and verified successfully');

    } catch (error) {
        console.error('Geographical seeding failed:', error);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('Database connection closed');
        }
    }
};

// ==========================================
// 8. EXECUTE SEEDING
// ==========================================

seed();
