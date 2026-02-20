/**
 * Seed script — populates MongoDB with initial data
 * Run: npm run seed
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

dotenv.config();

const doctors = [
    {
        name: 'Dr. Sarah Sharma',
        specialty: 'Cardiologist',
        department: 'Cardiology',
        location: 'Mumbai',
        experience: '10+ years',
        availability: 'Mon–Fri',
        initials: 'SS',
        rating: 4.8,
    },
    {
        name: 'Dr. Rohan Kulkarni',
        specialty: 'Orthopedic Surgeon',
        department: 'Orthopedics',
        location: 'Pune',
        experience: '8+ years',
        availability: 'Tue, Thu, Sat',
        initials: 'RK',
        rating: 4.7,
    },
    {
        name: 'Dr. Aisha Patel',
        specialty: 'Dermatologist',
        department: 'Dermatology',
        location: 'Chennai',
        experience: '6+ years',
        availability: 'Mon, Wed, Fri',
        initials: 'AP',
        rating: 4.6,
    },
    {
        name: 'Dr. Meera Singh',
        specialty: 'Neurologist',
        department: 'Neurology',
        location: 'Delhi',
        experience: '12+ years',
        availability: 'Mon, Wed, Fri',
        initials: 'MS',
        rating: 4.9,
    },
    {
        name: 'Dr. Amit Kumar',
        specialty: 'Pediatrician',
        department: 'Pediatrics',
        location: 'Bangalore',
        experience: '9+ years',
        availability: 'Mon–Fri',
        initials: 'AK',
        rating: 4.7,
    },
];

const users = [
    {
        name: 'Admin',
        email: 'admin@hospital.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '9999999999',
    },
    {
        name: 'Test User',
        email: 'user@hospital.com',
        password: 'User@123',
        role: 'user',
        phone: '9876543210',
    },
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB connected');

        // Clear existing data
        await User.deleteMany();
        await Doctor.deleteMany();
        await Appointment.deleteMany();
        console.log('🗑️  Cleared existing data');

        // Insert users
        const createdUsers = await User.create(users);
        console.log(`👥 Seeded ${createdUsers.length} users`);
        console.log('   👑 Admin:    admin@hospital.com  /  Admin@123');
        console.log('   👤 User:     user@hospital.com   /  User@123');

        // Insert doctors
        const createdDoctors = await Doctor.create(doctors);
        console.log(`👨‍⚕️  Seeded ${createdDoctors.length} doctors`);

        console.log('\n✅ Database seeded successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed error:', err.message);
        process.exit(1);
    }
}

seed();
