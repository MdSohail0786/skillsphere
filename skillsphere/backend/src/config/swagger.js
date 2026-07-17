const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SkillSphere API',
      version: '1.0.0',
      description: 'Intelligent Hyperlocal Freelance Ecosystem REST API',
      contact: { name: 'SkillSphere Team', email: 'api@skillsphere.com' },
    },
    servers: [
      { url: 'http://localhost:5000/api', description: 'Development' },
      { url: 'https://your-backend.onrender.com/api', description: 'Production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['freelancer', 'client', 'admin'] },
            avatar: { type: 'string' },
            isEmailVerified: { type: 'boolean' },
            location: {
              type: 'object',
              properties: {
                city: { type: 'string' },
                state: { type: 'string' },
                country: { type: 'string' },
                pincode: { type: 'string' },
              },
            },
          },
        },
        Job: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            category: { type: 'string' },
            skills: { type: 'array', items: { type: 'string' } },
            budget: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['fixed', 'hourly'] },
                min: { type: 'number' },
                max: { type: 'number' },
              },
            },
            status: { type: 'string', enum: ['open', 'in-progress', 'completed', 'closed'] },
          },
        },
        Proposal: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            coverLetter: { type: 'string' },
            bidAmount: { type: 'number' },
            estimatedDays: { type: 'number' },
            status: { type: 'string', enum: ['pending', 'accepted', 'rejected', 'withdrawn'] },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
