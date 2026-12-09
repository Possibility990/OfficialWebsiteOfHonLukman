
const mongoose = require('mongoose');
require('dotenv').config();

const Contest = require('./models/Contest');
const Candidate = require('./models/Candidate');
const PollingUnit = require('./models/PolinUnit');
const User = require('./models/User');
const Result = require('./models/Result');

const seedResults = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Database connected');

        const contest = await Contest.findOne({
            name: 'Ayiwola Federal Constituency',
            office: 'House of Representatives'
        });

        if (!contest) {
            throw new Error('Contest not found');
        }

        const candidates = await Candidate.find({
            contest: contest._id
        });

        if (!candidates.length) {
            throw new Error('No candidates found for this contest');
        }

        const user = await User.findOne({
            role: 'media'
        });

        if (!user) {
            throw new Error('No media user found');
        }

        const pollingUnits = await PollingUnit.find()
            .limit(2);

        if (pollingUnits.length < 2) {
            throw new Error('At least two polling units are required');
        }

        const sampleResults = [
            {
                pollingUnit: pollingUnits[0],
                votes: [120, 85]
            },
            {
                pollingUnit: pollingUnits[1],
                votes: [95, 110]
            }
        ];

        const operations = sampleResults.map((item) => ({
            updateOne: {
                filter: {
                    contest: contest._id,
                    pollingUnit: item.pollingUnit._id
                },
                update: {
                    $setOnInsert: {
                        contest: contest._id,
                        pollingUnit: item.pollingUnit._id,
                        candidateResults: candidates.map((candidate, index) => ({
                            candidate: candidate._id,
                            votes: item.votes[index] ?? 0
                        })),
                        accreditedVoters: 210,
                        registeredVoters: 350,
                        rejectedVotes: 5,
                        submittedBy: user._id
                    }
                },
                upsert: true
            }
        }));

        const result = await Result.bulkWrite(operations);

        console.log('Sample result seeding completed');
        console.log(result);

    } catch (error) {
        console.error('Result seeding failed:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log('Database connection closed');
    }
};

seedResults();
