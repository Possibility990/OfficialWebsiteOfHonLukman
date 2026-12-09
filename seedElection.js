
const mongoose = require('mongoose');
require('dotenv').config();

const Election = require('./models/Election');

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
};

const seedElection = async () => {
    try {
        await connectDB();

        const election = await Election.findOneAndUpdate(
            {
                name: '2027 General Election',
                year: 2027
            },
            {
                $setOnInsert: {
                    name: '2027 General Election',
                    year: 2027,
                    electionDate: new Date('2027-01-16'),
                    status: 'upcoming'
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        console.log('Election seeded successfully:');
        console.log(election);

    } catch (error) {
        console.error('Election seeding failed:', error);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('Database connection closed');
        }
    }
};

seedElection();
