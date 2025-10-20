import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcrypt';
import { User, PhotographerModel, Bookings } from './Schema.js';

const app = express();

app.use(express.json());
app.use(bodyParser.json({ limit: "30mb", extended: true }));
app.use(bodyParser.urlencoded({ limit: "30mb", extended: true }));
app.use(cors());

const PORT = 6001;

mongoose.connect('mongodb://localhost:27017/BookMyShoot', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => {
    console.log("MongoDB connected!");

    // Register user
    app.post('/register', async (req, res) => {
        const { username, email, usertype, password } = req.body;
        if (!username || !email || !password || !usertype) return res.status(400).json({ message: 'All fields required' });

        try {
            const existingUser = await User.findOne({ email });
            if (existingUser) return res.status(400).json({ message: 'User already exists' });

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new User({ username, email, usertype, password: hashedPassword });
            const userCreated = await newUser.save();
            res.status(201).json(userCreated);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Server Error' });
        }
    });

    // Login user
    app.post('/login', async (req, res) => {
        const { email, password } = req.body;
        try {
            const user = await User.findOne({ email });
            if (!user) return res.status(401).json({ message: 'Invalid email or password' });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

            res.json(user);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Server Error' });
        }
    });

    // Fetch all photographers
    app.get('/fetch-photographer', async (req, res) => {
        try {
            const photographers = await PhotographerModel.find();
            res.json(photographers);
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Update photographer details
    app.post('/update-photographer-data', async (req, res) => {
        const { userId, photographerName, studio, address, fee, minBookingHours, experience, cameraname, availableFrom, availableTo } = req.body;
        try {
            let photographer = await PhotographerModel.findOne({ userId });
            if (photographer) {
                photographer.studio = studio;
                photographer.address = address;
                photographer.fee = fee;
                photographer.minBookingHours = minBookingHours;
                photographer.experience = experience;
                photographer.cameraname = cameraname;
                photographer.availableFrom = availableFrom;
                photographer.availableTo = availableTo;
                await photographer.save();
                res.json({ message: "Photographer updated" });
            } else {
                const newPhotographer = new PhotographerModel({ userId, photographerName, studio, address, fee, minBookingHours, experience, cameraname, availableFrom, availableTo });
                await newPhotographer.save();
                res.json({ message: "Photographer added" });
            }
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Approve photographer
    app.put('/approve-photographer', async (req, res) => {
        const { photographerId } = req.body;
        try {
            const photographer = await PhotographerModel.findById(photographerId);
            photographer.approval = 'approved';
            await photographer.save();
            res.json(photographer);
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Reject photographer
    app.put('/reject-photographer', async (req, res) => {
        const { photographerId } = req.body;
        try {
            const photographer = await PhotographerModel.findById(photographerId);
            photographer.approval = 'rejected';
            await photographer.save();
            res.json(photographer);
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Fetch all users
    app.get('/fetch-users', async (req, res) => {
        try {
            const users = await User.find();
            res.json(users);
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Fetch all bookings
    app.get('/fetch-bookings', async (req, res) => {
        try {
            const bookings = await Bookings.find();
            res.json(bookings);
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Book photographer with dynamic duration & pricing
    app.post('/book-photographer', async (req, res) => {
        const { userId, userName, photographerId, date, time, duration, durationType } = req.body;
        try {
            const photographer = await PhotographerModel.findById(photographerId);

            const startDateTime = new Date(`${date}T${time}:00`);
            let endDateTime = new Date(startDateTime);

            if (durationType === 'hours') endDateTime.setHours(endDateTime.getHours() + parseInt(duration));
            else if (durationType === 'days') endDateTime.setDate(endDateTime.getDate() + parseInt(duration));

            // Check overlapping bookings
            const overlapping = await Bookings.find({
                photographerId,
                date,
                time: { $lte: time }
            });

            if (overlapping.length > 0) return res.status(201).json({ message: 'Photographer already booked' });

            // Calculate price
            let fee = photographer.fee;
            if (durationType === 'hours' && duration > photographer.minBookingHours) {
                fee = Math.ceil((duration / photographer.minBookingHours) * photographer.fee);
            } else if (durationType === 'days') {
                fee = duration * photographer.fee * (24 / photographer.minBookingHours);
            }

            const booking = new Bookings({
                userId,
                userName,
                photographerId,
                photographerName: photographer.photographerName,
                studio: photographer.studio,
                address: photographer.address,
                cameraname: photographer.cameraname,
                date,
                time,
                duration,
                durationType,
                endDateTime,
                fee
            });

            await booking.save();
            res.json(booking);

        } catch (err) {
            console.log(err);
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    // Cancel booking
    app.post('/cancel-booking', async (req, res) => {
        const { bookingId, status } = req.body;
        try {
            const booking = await Bookings.findById(bookingId);
            booking.status = status;
            await booking.save();
            res.json(booking);
        } catch (err) {
            res.status(500).json({ message: 'Error occurred' });
        }
    });

    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
}).catch((e) => console.log(`DB connection error: ${e}`));
