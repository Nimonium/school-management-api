const Joi = require('joi');
const db = require('../db');

// Add School API
const addSchool = async (req, res) => {
    const schema = Joi.object({
        name: Joi.string().required().min(1).messages({
            'string.empty': '"name" cannot be an empty field',
            'any.required': '"name" is a required field'
        }),
        address: Joi.string().required().min(1).messages({
            'string.empty': '"address" cannot be an empty field',
            'any.required': '"address" is a required field'
        }),
        latitude: Joi.number().required().min(-90).max(90).messages({
            'number.base': '"latitude" must be a valid number',
            'number.min': '"latitude" must be between -90 and 90',
            'number.max': '"latitude" must be between -90 and 90',
            'any.required': '"latitude" is a required field'
        }),
        longitude: Joi.number().required().min(-180).max(180).messages({
            'number.base': '"longitude" must be a valid number',
            'number.min': '"longitude" must be between -180 and 180',
            'number.max': '"longitude" must be between -180 and 180',
            'any.required': '"longitude" is a required field'
        })
    });

    const { error, value } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    const { name, address, latitude, longitude } = value;

    try {
        const query = 'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)';
        const [result] = await db.query(query, [name, address, latitude, longitude]);
        res.status(201).json({
            message: 'School added successfully.',
            schoolId: result.insertId
        });
    } catch (err) {
        console.error('Error adding school:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// List Schools API
const listSchools = async (req, res) => {
    const schema = Joi.object({
        latitude: Joi.number().required().min(-90).max(90).messages({
            'number.base': 'Query parameter "latitude" must be a valid number',
            'number.min': '"latitude" must be between -90 and 90',
            'number.max': '"latitude" must be between -90 and 90',
            'any.required': 'Query parameter "latitude" is required'
        }),
        longitude: Joi.number().required().min(-180).max(180).messages({
            'number.base': 'Query parameter "longitude" must be a valid number',
            'number.min': '"longitude" must be between -180 and 180',
            'number.max': '"longitude" must be between -180 and 180',
            'any.required': 'Query parameter "longitude" is required'
        })
    });

    // Query parameters are strings by default, Joi handles the casting to numbers
    const { error, value } = schema.validate(req.query);

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    const userLat = value.latitude;
    const userLng = value.longitude;

    try {
        const [schools] = await db.query('SELECT * FROM schools');

        // Haversine formula to calculate distance between two coordinates in kilometers
        const calculateDistance = (lat1, lon1, lat2, lon2) => {
            const toRad = (value) => (value * Math.PI) / 180;
            const R = 6371; // Radius of the Earth in km

            const dLat = toRad(lat2 - lat1);
            const dLon = toRad(lon2 - lon1);

            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);

            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const distance = R * c; // Distance in km

            return distance;
        };

        const schoolsWithDistance = schools.map(school => {
            const distance = calculateDistance(userLat, userLng, school.latitude, school.longitude);
            return {
                ...school,
                distance: distance
            };
        });

        // Sort by distance ascending (closest first)
        schoolsWithDistance.sort((a, b) => a.distance - b.distance);

        res.status(200).json(schoolsWithDistance);
    } catch (err) {
        console.error('Error listing schools:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

module.exports = {
    addSchool,
    listSchools
};
