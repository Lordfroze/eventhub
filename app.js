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