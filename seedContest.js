
const mongoose = require('mongoose');
require('dotenv').config();

const Election = require('./models/Election');
const Constituency = require('./models/Constituency');
const Contest = require('./models/Contest');

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
};

const seedContest = async () => {
    try {
        await connectDB();

        // 1. Retrieve the election
        const election = await Election.findOne({
            name: '2027 General Election',
            year: 2027
        });

        if (!election) {
            throw new Error('2027 General Election not found. Seed the election first.');
        }

        // 2. Retrieve the constituency
        const constituency = await Constituency.findOne({
            name: 'Ayiwola Federal Constituency'
        });

        if (!constituency) {
            throw new Error('Ayiwola Federal Constituency not found.');
        }

        // 3. Create or retrieve the contest
        const contest = await Contest.findOneAndUpdate(
            {
                election: election._id,
                constituency: constituency._id,
                office: 'House of Representatives'
            },
            {
                $setOnInsert: {
                    name: 'Ayiwola Federal Constituency',
                    office: 'House of Representatives',
                    election: election._id,
                    constituency: constituency._id
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        console.log('\nContest seeded successfully:');
        console.log(contest);

    } catch (error) {
        console.error('\nContest seeding failed:', error);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('Database connection closed');
        }
    }
};

seedContest();
