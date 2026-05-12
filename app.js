const express = require('express');
const app = express();
const mysql = require('mysql2');
require("dotenv").config(); // Load environment variables from .env file
const { Sequelize, DataTypes } = require('sequelize');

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

sequelize.authenticate()
    .then(() => {
        console.log("Database berhasil terhubung")
    })
    .catch((error) => {
        console.log("Database gagal terhubung", error)
    })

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
