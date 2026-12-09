
const mongoose = require('mongoose');
require('dotenv').config();

const Contest = require('./models/Contest');
const Candidate = require('./models/Candidate');

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
};

const candidates = [
    {
        name: 'Hon. Lukman Mudasiru Alani',
        party: 'Accord Party',
        partyAbbreviation: 'ACCORD'
    },
    {
        name: 'Hon. Adedabo Abeeb',
        party: 'All Progressives Congress',
        partyAbbreviation: 'APC'
    }
];

const seedCandidates = async () => {
    try {
        await connectDB();

        const contest = await Contest.findOne({
            name: 'Ayiwola Federal Constituency',
            office: 'House of Representatives'
        });

        if (!contest) {
            throw new Error('Ayiwola House of Representatives contest not found.');
        }

        const operations = candidates.map(candidate => ({
            updateOne: {
                filter: {
                    name: candidate.name,
                    contest: contest._id
                },
                update: {
                    $setOnInsert: {
                        ...candidate,
                        contest: contest._id
                    }
                },
                upsert: true
            }
        }));

        const result = await Candidate.bulkWrite(operations);

        console.log('\nCandidate seeding results:');
        console.log(`Candidates processed: ${candidates.length}`);
        console.log(`New candidates inserted: ${result.upsertedCount}`);
        console.log(`Existing candidates matched: ${result.matchedCount}`);

        const savedCandidates = await Candidate.find({
            contest: contest._id
        });

        console.log('\nCandidates registered for this contest:');
        console.log(savedCandidates);

    } catch (error) {
        console.error('\nCandidate seeding failed:', error);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('Database connection closed');
        }
    }
};

seedCandidates();
