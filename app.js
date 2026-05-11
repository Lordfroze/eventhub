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
