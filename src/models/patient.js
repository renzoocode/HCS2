"use strict";

const { Model } = require("sequelize");
const bcrypt = require("bcryptjs");

module.exports = (sequelize, DataTypes) => {
  class Patient extends Model {
    static associate(models) {
      Patient.hasMany(models.Appointment, {
        foreignKey: "patientId",
        as: "appointments",
        onDelete: "CASCADE",
      });
    }

    async validatePassword(password) {
      return bcrypt.compare(password, this.password);
    }

    toJSON() {
      const values = { ...this.get() };
      delete values.password;
      return values;
    }
  }

  Patient.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      fullName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          len: {
            args: [3, 100],
            msg: "Full name must be between 3 and 100 characters",
          },
        },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          msg: "Email already exists",
        },
        validate: {
          isEmail: { msg: "Must be a valid email address" },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          len: {
            args: [6, 100],
            msg: "Password must be at least 6 characters",
          },
        },
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      gender: {
        type: DataTypes.ENUM("male", "female", "other", "undisclosed"),
        allowNull: true,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      medicalHistory: {
        type: DataTypes.TEXT, // JSON string or free text
        allowNull: true,
      },
      notificationsEnabled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      preferredContactMethod: {
        type: DataTypes.ENUM("email", "sms", "none"),
        allowNull: false,
        defaultValue: "email",
      },
    },
    {
      sequelize,
      modelName: "Patient",
      hooks: {
        beforeCreate: async (patient) => {
          if (patient.password) {
            const salt = await bcrypt.genSalt(10);
            patient.password = await bcrypt.hash(patient.password, salt);
          }
        },
        beforeUpdate: async (patient) => {
          if (patient.changed("password")) {
            const salt = await bcrypt.genSalt(10);
            patient.password = await bcrypt.hash(patient.password, salt);
          }
        },
      },
    }
  );

  return Patient;
};
