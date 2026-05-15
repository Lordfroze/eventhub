const express = require('express');
const app = express();
const mysql = require('mysql2');
const session = require('express-session'); // Import express-session middleware
const path = require('path'); // Import path module for file paths
require("dotenv").config(); // Load environment variables from .env file
const { Sequelize, DataTypes, Op } = require('sequelize');
const PORT = process.env.PORT;

// Middleware
app.use(express.urlencoded({ extended: true })); // menghandle form data yang dikirim via POST
app.use(express.json()); // menghandle JSON data yang dikirim via POST
app.use(express.static('public')); // menghandle static files (e.g., images, CSS, JS files) http://localhost:3000/style.css
app.use(session({
    secret: process.env.SESSION_SECRET, // Menggunakan session secret dari .env
    resave: false, // Tidak menyimpan session yang tidak diubah
    saveUninitialized: false, // Tidak menyimpan session yang belum melakukan login
}));

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        logging: false
    }
)

// set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views')); // set view directory  contoh /views/home.ejs

// dipindah ke fungsi startServer di bawah
// sequelize.authenticate()
//     .then(() => {
//         console.log("Database berhasil terhubung")
//     })
//     .catch((error) => {
//         console.log("Database gagal terhubung", error)
//     })

// Models
// User Model
const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    role: { type: DataTypes.STRING(10), defaultValue: 'user' },
    avatar: { type: DataTypes.STRING(255), allowNull: false },
},
    {
        tableName: 'users', // Table name in the database
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    }
)

// Category Model
const Category = sequelize.define('Category', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    icon: { type: DataTypes.STRING(255), allowNull: false },
},
    {
        tableName: 'categories', // Table name in the database
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false,
    }
)

// Model Event
const Event = sequelize.define('Event', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    image_path: { type: DataTypes.STRING(255), allowNull: false },
    venue: { type: DataTypes.STRING(255), allowNull: false },
    city: { type: DataTypes.STRING(255), allowNull: false },
    event_date: { type: DataTypes.DATE, allowNull: false },
    event_end_date: { type: DataTypes.DATE, allowNull: false },
    max_attendees: { type: DataTypes.INTEGER, allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    available_ticket: { type: DataTypes.INTEGER, allowNull: false },
    is_published: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
    tableName: 'events', // Table name in the database
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
})

// Model Orders
const Order = sequelize.define('Order', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    total_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    status: { type: DataTypes.ENUM('pending', 'paid', 'canceled', 'expired'), defaultValue: 'pending' },
    xendit_invoice_id: { type: DataTypes.STRING(255) },
    xendit_payment_url: { type: DataTypes.TEXT },
    xendit_expiry_date: { type: DataTypes.DATE },
    external_id: { type: DataTypes.STRING(255) },
}, {
    tableName: 'orders', // Table name in the database
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
})

// Model Ticket
const Ticket = sequelize.define('Ticket', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ticket_code: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    barcode_data: { type: DataTypes.TEXT, allowNull: false },
    attendee_name: { type: DataTypes.STRING(255), allowNull: false },
    attendee_email: { type: DataTypes.STRING(255), allowNull: false },
    attendee_phone: { type: DataTypes.STRING(20), allowNull: false },
    is_attended: { type: DataTypes.BOOLEAN, defaultValue: false },
    attended_at: { type: DataTypes.DATE },
}, {
    tableName: 'tickets', // Table name in the database
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
})

// model event_attachments
const EventAttachment = sequelize.define('EventAttachment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    file_path: { type: DataTypes.STRING(255), allowNull: false },
    file_type: { type: DataTypes.ENUM('image', 'document'), allowNull: false, defaultValue: 'image' },
}, {
    tableName: 'event_attachments', // Table name in the database
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
})

// Relasi

// Tabel user memiliki banyak event
User.hasMany(Event, {
    foreignKey: 'creator_id', // Foreign key creator_id  pada table Event
    onDelete: 'RESTRICT', // Menghindari penghapusan user jika ada event yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi user jika event diupdate
})

// Tabel event memiliki satu creator
Event.belongsTo(User, {
    foreignKey: 'creator_id', // Foreign key creator_id  pada table Event
    onDelete: 'RESTRICT', // Menghindari penghapusan event jika ada user yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi event jika user diupdate
})

// Tabel category memiliki banyak event
// contoh : category "Music" memiliki banyak event konser, music festival, dan lainnya
Category.hasMany(Event, {
    foreignKey: 'category_id', // Foreign key category_id pada table Event
    onDelete: 'RESTRICT', // Menghindari penghapusan category jika ada event yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi category jika event diupdate
})

// Tabel event memiliki satu category
// contoh : event "Music Event" memiliki category "Music",tidak boleh memiliki category lainnya
Event.belongsTo(Category, {
    foreignKey: 'category_id', // Foreign key category_id pada table Event
    onDelete: 'RESTRICT', // Menghindari penghapusan event jika ada category yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi event jika category diupdate
})

// Tabel user memiliki banyak order
User.hasMany(Order, {
    foreignKey: 'user_id', // Foreign key user_id pada table Order
    onDelete: 'RESTRICT', // Menghindari penghapusan user jika ada order yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi user jika order diupdate
})

// Tabel order memiliki satu user
Order.belongsTo(User, {
    foreignKey: 'user_id', // Foreign key user_id pada table Order
    onDelete: 'RESTRICT', // Menghindari penghapusan order jika ada user yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi order jika user diupdate
})

// Tabel event memiliki banyak Order
Event.hasMany(Order, {
    foreignKey: 'event_id', // Foreign key event_id pada table Order
    onDelete: 'RESTRICT', // Menghindari penghapusan event jika ada order yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi event jika order diupdate
})

// Tabel order / 1 pesanan order hanya untuk satu event
Order.belongsTo(Event, {
    foreignKey: 'event_id', // Foreign key event_id pada table Order
    onDelete: 'RESTRICT', // Menghindari penghapusan order jika ada event yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi order jika event diupdate
})

// Tabel order memiliki banyak ticket
Order.hasMany(Ticket, {
    foreignKey: 'order_id', // Foreign key order_id pada table Ticket
    onDelete: 'RESTRICT', // Menghindari penghapusan order jika ada ticket yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi order jika ticket diupdate
})

// Tabel ticket memiliki satu order
Ticket.belongsTo(Order, {
    foreignKey: 'order_id', // Foreign key order_id pada table Ticket
    onDelete: 'RESTRICT', // Menghindari penghapusan ticket jika ada order yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi ticket jika order diupdate
})

// Tabel event memiliki banyak ticket
Event.hasMany(Ticket, {
    foreignKey: 'event_id', // Foreign key event_id pada table Ticket
    onDelete: 'RESTRICT', // Menghindari penghapusan event jika ada ticket yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi event jika ticket diupdate
})

// Tabel ticket memiliki satu event
Ticket.belongsTo(Event, {
    foreignKey: 'event_id', // Foreign key event_id pada table Ticket
    onDelete: 'RESTRICT', // Menghindari penghapusan ticket jika ada event yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi ticket jika event diupdate
})

// Tabel event memiliki banyak event_attachment
Event.hasMany(EventAttachment, {
    foreignKey: 'event_id', // Foreign key event_id pada table EventAttachment
    onDelete: 'RESTRICT', // Menghindari penghapusan event jika ada event_attachment yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi event jika event_attachment diupdate
})
// Tabel event_attachment memiliki satu event
EventAttachment.belongsTo(Event, {
    foreignKey: 'event_id', // Foreign key event_id pada table EventAttachment
    onDelete: 'RESTRICT', // Menghindari penghapusan event_attachment jika ada event yang terkait
    onUpdate: 'CASCADE', // Mengupdate relasi event_attachment jika event diupdate
})

// Membuat Controller untuk Home Page
app.get('/', async (req, res) => {
    try {
        const categories = await Category.findAll(); // Mengambil semua category dari Category Model diatas
        let cities = [];

        try {
            const citiesData = await Event.findAll({ // Mengambil semua city dari Event Model diatas
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('city')), 'city']], // Mengambil kolom city dari database Event
                where: { is_published: true },
                order: [['city', 'ASC']] // Mengurutkan city secara ascending
            })

            // Menampilkan Event berdasarkan city
            cities = citiesData.map(c => c.city).filter(city => city) // Map city ke array dan filter city yang kosong
        } catch (error) {
            console.error('Error fetching data cities:', error) // Log error ke console
            cities = ['Jakarta', 'Bandung', 'Surabaya'] // Jika ada error, gunakan data default
        }

        // Menampilkan Event terbaru
        const latestEvents = await Event.findAll({ // Mengambil semua Event dari Event Model diatas
            where: { is_published: true }, // Mengambil Event yang terbit
            include: [Category, User], // Mengambil data category dan user yang terkait
            order: [['created_at', 'DESC']], // Mengurutkan Event secara descending
            limit: 6 // Mengambil 6 Event terbaru
        })

        // Menampilkan Event yang akan datang
        const upcomingEvents = await Event.findAll({ // Mengambil semua Event dari Event Model diatas   
            where: {
                is_published: true,
                event_date: { [Op.gte]: new Date() } // Mengambil Event yang akan datang
            },
            include: [Category, User], // Mengambil data category dan user yang terkait
            order: [['event_date', 'ASC']], // Mengurutkan Event secara ascending
            limit: 6 // Mengambil 6 Event yang akan datang
        })

        // Menampilkan Home Page dengan data Event
        res.render('home', {
            user: req.session.user,
            categories,
            cities: cities,
            latestEvents,
            upcomingEvents,
        })
    } catch (error) {
        console.log(error);
        res.status(500).send('Internal Server Error');
    }
})


// buat fungsi syncDatabase
async function syncDatabase() {
    try {
        await sequelize.sync({ alter: true });
        console.log("Semua tabel model telah di sync :)");
    }
    catch (error) {
        console.log("Database gagal sinkronisasi :(", error)
    }
}

// Main server
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log("Database terhubung :)");

        // panggil fungsi syncDatabase
        await syncDatabase();

        app.listen(PORT, () => {
            console.log(`Server berjalan pada http://localhost:${PORT}`)
        });
    } catch (error) {
        console.log("Server gagal berjalan :(", error)
    }
}

startServer();
