import Joi from "joi";
import dotenv from "dotenv";
dotenv.config();

const evnValidationSchema = Joi.object({
	NODE_ENV: Joi.string().valid("LOCAL", "DEV", "PROD").default("LOCAL"),
	PORT: Joi.number().default(6633),
	CORS_ORIGINS: Joi.string().required(),
})
	.unknown()
	.required();

const { error, value } = evnValidationSchema.validate({
	NODE_ENV: process.env.NODE_ENV,
	PORT: process.env.PORT,
	CORS_ORIGINS: process.env.CORS_ORIGINS,
});

if (error) {
	throw new Error(`Config validation error: ${error.message}`);
}

const config = {
	NODE_ENV: value.NODE_ENV,
	PORT: value.PORT,
	CORS_ORIGINS: value.CORS_ORIGINS.split(","),
};

export default config;
